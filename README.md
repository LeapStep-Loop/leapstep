# LeapStep

**Learning to Reduce Recurrent Computation in Looped Transformers**

Xuanqi Zhang · Yushu Li · Jiaqi Liu · Xiaoxiao Li<br>
University of British Columbia · Vector Institute

[Paper](https://arxiv.org/abs/2612.45988) · [Project page](https://leapstep-loop.github.io/leapstep/) · [Watch the 71-second video](https://github.com/LeapStep-Loop/leapstep/raw/refs/heads/main/assets/leapstep.mp4) · [English captions](assets/leapstep.vtt)

[![LeapStep video cover showing native and corrected trajectories](assets/poster.jpg)](https://leapstep-loop.github.io/leapstep/#video)

How much of a looped Transformer's computation can be predicted and avoided? A single hidden-state update can anticipate how the trajectory will turn, yet more accurate predictions can sometimes make inference slower. LeapStep learns linear corrections from the model's own trajectories, without labels or backpropagation. On Huginn, it uses **4.2× fewer layers per token** than running all 32 passes and is up to **3.5× faster end to end**, at comparable accuracy.

| Huginn, 5,078 math problems | Layers per token ↓ | Speedup at batch 1 ↑ | Speedup at batch 16 ↑ | Accuracy ↑ |
| --- | ---: | ---: | ---: | ---: |
| All 32 passes | 132.00 | 1.00× | 1.00× | 56.38% |
| Early exit | 47.49 | 2.34× | 1.80× | 55.83% |
| LeapStep | 31.37 | 3.51× | 3.17× | 56.01% |

The project page walks through the paper's three questions, the method, the results and the video.

## Preview the project page

Serve this directory as a static site. For local video seeking, use a server that supports byte ranges.

```sh
python3 -m pip install rangehttpserver
python3 -m RangeHTTPServer 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). The page loads its figures, captions and video locally. The animation at the top (`anim.js`) runs a two-dimensional toy system, not model states; add `?t=<milliseconds>` to the URL to freeze it at one moment.

## Rebuild the explainer

The video animates the six slides of `studio/deck/make_video_deck.js` with Canvas; `studio/film.js` holds the timing. `studio/deck/make_deck.js` builds a longer 12-slide deck. The narration is the deck's speaker notes. The English voice is synthesized locally with Kokoro (af_heart). The video includes no live model inference.

With Python 3.10, Node.js, Chrome and FFmpeg installed, put [Kokoro's ONNX model and voices](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) in a working directory outside this repository as `kokoro-v1.0.onnx` and `voices-v1.0.bin`. Set `WORK` to that directory. Set `CHROME` if the browser is installed outside `/usr/bin/google-chrome`.

```sh
python3 -m pip install kokoro-onnx==0.7.0 soundfile playwright
npm install --prefix "$WORK" pptxgenjs
NODE_PATH="$WORK/node_modules" node studio/dump_deck.js "$WORK/deck.json"
python3 studio/narration.py "$WORK"
python3 studio/render.py "$WORK" --preview
python3 studio/render.py "$WORK"
cp "$WORK/leapstep.mp4" "$WORK/leapstep.vtt" assets/
ffmpeg -y -ss 8 -i assets/leapstep.mp4 -frames:v 1 -q:v 2 assets/poster.jpg
```

The narration script produces the voice track, captions and cue timings. The render script produces the MP4.
