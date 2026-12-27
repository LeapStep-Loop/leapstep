"""Build a local voice track, WebVTT captions and scene timings. Run from repo root."""
from pathlib import Path
import json, sys, textwrap
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
import soundfile as sf

# Each paragraph is a scene. Each line is a spoken utterance.
script = """A looped Transformer runs the same block over and over to generate a token.
Can one pass tell us how to finish sooner?

Each pass moves a hidden state. We call that change the residual.
Across eight models, the first residual predicts between 23 and 83 percent of the variation in the next update.

But look where the trajectory bends.
Making a step longer keeps it on the same line.
On Huginn, 90 percent of the remaining squared displacement after pass two lies perpendicular to that line.

What if we learn to change direction?
We tried two linear predictors. One reads the block output, and one reads the residual.
Both get closer to the target in a single step.

Use them repeatedly, and the picture changes.
With the same warm start and exit rule, the state predictor adds about seven layers per token.
The residual predictor saves about eight.

LeapStep learns a matrix for each early pass from the frozen model’s own trajectories.
We run the corrected decoder and update the maps twice, using each rollout’s own endpoint.
This needs no answer labels or backpropagation.

At decoding time, the matrix turns the residual into a correction.
The next pass sees the corrected state and gives us a fresh residual.
When the block stops moving the state, the correction vanishes too.

On just over five thousand math problems, LeapStep with an updated warm start cuts Huginn’s decoding depth by a third.
Accuracy stays close to 56 percent.
At batch size sixteen, the model runs nearly twice as fast.

The key is to steer, then measure again.
That’s LeapStep."""
def stamp(t):
    ms = round(t * 1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}.{ms%1000:03}"

def captions(start, end, line):
    parts = [line]
    for split in ('predicts between', 'after pass two', 'One reads', 'the state predictor',
                  'from the frozen', 'using each', 'LeapStep with'):
        if split in line:
            k = line.index(split)
            parts = [line[:k].strip(),line[k:]]
            break
    left = start
    for j, part in enumerate(parts):
        right = end if j==len(parts)-1 else start+(end-start)*len(part)/len(line)
        yield f"{stamp(left)} --> {stamp(right)}\n{textwrap.fill(part,42)}\n"
        left = right

if __name__ == '__main__':
    work = Path(sys.argv[1])
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 6
    session = ort.InferenceSession(str(work/'kokoro-v1.0.onnx'), opt, providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(work/'voices-v1.0.bin'))
    sr = 24000
    pieces, scenes, cues = [], [], ['WEBVTT\n']
    def time():
        return sum(map(len, pieces))/sr
    def gap(seconds):
        pieces.append(np.zeros(round(sr*seconds), dtype='float32'))
    for i, para in enumerate(script.split('\n\n')):
        start = time()
        cuts = []
        gap(.48 if i == 0 else .28)
        for line in para.splitlines():
            begin = time()
            cuts.append(round(begin-start,3))
            spoken = line.replace('LeapStep','Leap Step').replace('Huginn','Hoo ghin')
            samples, rate = engine.create(spoken, voice='af_heart', speed=1.025)
            assert rate == sr
            pieces.append(samples)
            cues.extend(captions(begin, time()+.11, line))
            gap(.2)
        gap(1.8 if i == 8 else .38)
        scenes.append([round(start,3),round(time()-start,3),cuts])
        print(i,scenes[-1],flush=True)
    audio = np.concatenate(pieces)
    sf.write(work/'speech.wav', audio*(.90/np.abs(audio).max()), sr)
    Path('assets/leapstep.vtt').write_text('\n'.join(cues))
    (work/'timing.json').write_text(json.dumps(scenes))
    print(time())
