"""Render the animated explainer with local Chrome and FFmpeg."""
import json, subprocess, base64, sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from concurrent.futures import ThreadPoolExecutor
work = Path(sys.argv[1]).resolve()
timings = json.loads((work/'timing.json').read_text())
fps = 30
def render(i):
    start,d,cues = timings[i]
    chrome_home=work/f"chrome-{i}"
    chrome_home.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(env=dict(os.environ,HOME=str(chrome_home),XDG_CONFIG_HOME=str(chrome_home)),executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),args=['--disable-dev-shm-usage','--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        page=browser.new_page()
        page.goto(Path('studio/film.html').resolve().as_uri())
        page.evaluate("async()=>{await Promise.all([460,560,680,780].map(w=>document.fonts.load(w+' 40px DM')))}")
        def frame(t):
            data=page.evaluate('a=>{draw(a);return canvas.toDataURL("image/jpeg",.965).split(",")[1]}',[i,t,d,cues])
            return base64.b64decode(data)
        if '--preview' in sys.argv:
            (work/f'scene{i}.jpg').write_bytes(frame(d-.64))
        else:
            cmd=f'ffmpeg -loglevel error -y -threads 2 -f image2pipe -framerate {fps} -vcodec mjpeg -i - -pix_fmt yuv420p -vcodec libx264 -preset veryfast -threads 4 -crf 16'.split()
            with subprocess.Popen(cmd+[str(work/f'{i}.mp4')],stdin=subprocess.PIPE) as pipe:
                for j in range(round(fps*(start+d))-round(fps*start)):
                    pipe.stdin.write(frame(j/fps))
            if pipe.returncode:raise RuntimeError('encoder failed')
        browser.close()
    print('Scene',i+1,flush=True)

with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(render,range(len(timings))))
if '--preview' not in sys.argv:
    (work/'playlist').write_text(''.join(f'file {i}.mp4\n' for i in range(len(timings))))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-i',work/'playlist','-i',work/'speech.wav',
        '-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','aac','-b:a','160k','-c:v','copy',
        '-movflags','+faststart','assets/leapstep.mp4'],check=True)
