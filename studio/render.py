"""Render the video with local Chrome and FFmpeg. Usage: render.py <work dir> [--preview]   (run from the repo root)
--preview writes contact sheets' source frames (preview-<slide>-<k>.jpg) instead of video."""
import base64, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

work, fps, preview = Path(sys.argv[1]).resolve(), 30, '--preview' in sys.argv
scenes, deck = json.loads((work/'timing.json').read_text()), json.loads((work/'deck.json').read_text())

def render(job):
    i, part, first, last = job
    home = work/f'chrome-{i}-{part}'; home.mkdir(exist_ok=True)
    s = scenes[i]
    with sync_playwright() as p:
        browser = p.chromium.launch(env=dict(os.environ, HOME=str(home), XDG_CONFIG_HOME=str(home)), executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'),
                                    args=['--disable-dev-shm-usage', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files'])
        page = browser.new_page()
        page.goto(Path('studio/film.html').resolve().as_uri())
        page.evaluate('d => load(d)', deck)
        frame = lambda t: base64.b64decode(page.evaluate('a => { draw(...a); return canvas.toDataURL("image/jpeg", .95).split(",")[1]; }', [i, t, s['sentences']]))
        if preview:
            for k, (a, b) in enumerate(s['sentences']): (work/f'preview-{i+1:02}-{k}.jpg').write_bytes(frame(a + .6 * (b - a)))
            (work/f'preview-{i+1:02}-end.jpg').write_bytes(frame(s['dur'] - .05))
        else:
            cmd = f'ffmpeg -loglevel error -y -f image2pipe -framerate {fps} -vcodec mjpeg -i - -pix_fmt yuv420p -vcodec libx264 -preset medium -threads 3 -crf 18'.split()
            with subprocess.Popen(cmd + [str(work/f'part-{i:02}-{part}.mp4')], stdin=subprocess.PIPE) as pipe:
                for j in range(first, last): pipe.stdin.write(frame(j / fps - s['start']))
            if pipe.returncode: raise RuntimeError('encoder failed')
        browser.close()

jobs = []
for i, s in enumerate(scenes):
    a, b = round(fps * s['start']), round(fps * (s['start'] + s['dur']))
    n = 1 if preview else max(1, round((b - a) / 330))
    jobs += [(i, k, a + (b - a) * k // n, a + (b - a) * (k + 1) // n) for k in range(n)]
with ThreadPoolExecutor(max_workers=12) as pool: list(pool.map(render, jobs))
if not preview:
    (work/'playlist').write_text(''.join(f'file part-{i:02}-{k}.mp4\n' for i, k, *_ in jobs))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-i', work/'playlist', '-i', work/'speech.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '48000',
                    '-c:a', 'aac', '-b:a', '160k', '-c:v', 'copy', '-movflags', '+faststart', work/'leapstep.mp4'], check=True)
