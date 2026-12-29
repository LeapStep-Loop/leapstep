"""Voice track, WebVTT captions and sentence timings from the deck's speaker notes.
Usage: narration.py <work dir with deck.json, kokoro-v1.0.onnx, voices-v1.0.bin>   (run from the repo root)"""
from pathlib import Path
import json, re, sys, textwrap
import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

SAY = {'LeapStep': 'Leap Step', 'Huginn': 'Hoo ghin', 'LoopUS': 'Loopus', 'TAPS': 'taps'}
LEAD, GAP, TAIL, END = 0.35, 0.2, 0.45, 1.3

def stamp(t):
    ms = round(t * 1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}"

def chunks(line, limit=80):
    """Split a sentence into captions of at most two 42-character lines, at a comma where possible."""
    if len(line) <= limit and len(textwrap.wrap(line, 42)) <= 2:
        return [line]
    mid, cuts = len(line) / 2, [m.end() for m in re.finditer(r'[,:] ', line)]
    good = [c for c in cuts if 0.25 < c / len(line) < 0.75] or [m.end() for m in re.finditer(' ', line)]
    k = min(good, key=lambda c: abs(c - mid))
    return chunks(line[:k].strip(), limit) + chunks(line[k:].strip(), limit)

work = Path(sys.argv[1])
opt = ort.SessionOptions(); opt.intra_op_num_threads = 8
engine = Kokoro.from_session(ort.InferenceSession(str(work/'kokoro-v1.0.onnx'), opt, providers=['CPUExecutionProvider']), str(work/'voices-v1.0.bin'))
sr, pieces, scenes, cues = 24000, [], [], ['WEBVTT\n']
now = lambda: sum(map(len, pieces)) / sr
def quiet(s): pieces.append(np.zeros(round(sr * s), dtype='float32'))
slides = json.loads((work/'deck.json').read_text())['slides']
for i, slide in enumerate(slides):
    start, sentences = now(), []
    quiet(LEAD)
    for line in re.split(r'(?<=[.?!]) (?=[A-Z])', slide['notes']):
        spoken = line
        for a, b in SAY.items(): spoken = spoken.replace(a, b)
        samples, rate = engine.create(spoken, voice='af_heart', speed=1.03)
        assert rate == sr
        t0 = now(); pieces.append(samples); t1 = now()
        sentences.append([round(t0 - start, 3), round(t1 - start, 3)])
        left = t0
        for part in (parts := chunks(line)):
            right = left + (t1 - t0) * len(part) / sum(map(len, parts))
            cues.append(f"{stamp(left)} --> {stamp(right)}\n{textwrap.fill(part, 42)}\n")
            left = right
        quiet(GAP)
    quiet(END if i == len(slides) - 1 else TAIL)
    scenes.append({'start': round(start, 3), 'dur': round(now() - start, 3), 'sentences': sentences})
audio = np.concatenate(pieces)
sf.write(work/'speech.wav', audio * (.9 / np.abs(audio).max()), sr)
(work/'leapstep.vtt').write_text('\n'.join(cues))
(work/'timing.json').write_text(json.dumps(scenes))
print(f'{now():.1f} s', [s['dur'] for s in scenes])
