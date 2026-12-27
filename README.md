# LeapStep

**Learning to Reduce Recurrent Computation in Looped Transformers**

Xuanqi Zhang · Yushu Li · Xiaoxiao Li<br>
University of British Columbia · Vector Institute

[Project page](https://leapstep-loop.github.io/leapstep/) · [Watch the 102-second video](https://github.com/LeapStep-Loop/leapstep/raw/refs/heads/main/assets/leapstep.mp4) · [English captions](assets/leapstep.vtt)

[![LeapStep video cover showing native and corrected trajectories](assets/poster.jpg)](https://leapstep-loop.github.io/leapstep/#video)

LeapStep uses the change produced by each early pass to steer the next one. On Huginn, the full-rank method with an updated warm start reduces decoding depth **33.9%** across 5,078 math problems.

| Method | Layers per token ↓ | Speedup at batch 1 ↑ | Speedup at batch 16 ↑ | Pooled accuracy ↑ |
| --- | ---: | ---: | ---: | ---: |
| Native | 47.49 | 1.00× | 1.00× | 55.83% |
| LeapStep | 31.37 | 1.51× | 1.95× | 56.01% |

The interactive page compares methods by task and compute budget. It also shows a separate experiment on 400 GSM8K development problems that tests what happens when two predictors are applied repeatedly.

## Preview the project page

Serve this directory as a static site. For local video seeking, use a server that supports byte ranges.

```sh
python3 -m pip install rangehttpserver
python3 -m RangeHTTPServer 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). The page loads its scripts, fonts, diagrams, captions and video locally. The trajectory drawings are schematic.

## Rebuild the explainer

The animation uses Canvas and the same trajectory drawing as the site. The English voice is synthesized locally with Kokoro (af_heart). The video includes no live model inference.

With Python 3.10, Chrome and FFmpeg installed, put [Kokoro's ONNX model and voices](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) in a working directory outside this repository as `kokoro-v1.0.onnx` and `voices-v1.0.bin`. Set `WORK` to that directory. Set `CHROME` if the browser is installed outside `/usr/bin/google-chrome`.

```sh
python3 -m pip install kokoro-onnx==0.7.0 soundfile playwright
python3 studio/narration.py "$WORK"
python3 studio/render.py "$WORK" --preview
python3 studio/render.py "$WORK"
ffmpeg -y -ss 6 -i assets/leapstep.mp4 -frames:v 1 -q:v 2 assets/poster.jpg
```

The narration script produces the voice track, captions and cue timings. The render script produces the MP4. The project uses [DM Sans](assets/dm-sans-LICENSE.txt) under the SIL Open Font License.
