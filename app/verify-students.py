"""Compare aligned float PCM from the Rust stream and CPU ONNX Runtime."""
from pathlib import Path
import subprocess
import sys

import numpy as np
import onnxruntime as ort

pcm = subprocess.check_output([
    "ffmpeg", "-loglevel", "error", "-i", sys.argv[1],
    "-ac", "1", "-ar", "48000", "-f", "f32le", "-"
])
audio = np.frombuffer(pcm, "<f4")
options = ort.SessionOptions()
options.intra_op_num_threads = 1
print("ORT", ort.__version__, len(audio), "samples")
for name in ("tiny", "base", "small", "i10"):
    model = Path(__file__).parent / "models" / (name + ".onnx")
    session = ort.InferenceSession(str(model), options, providers=["CPUExecutionProvider"])
    wav, *states = session.get_inputs()
    hop = wav.shape[-1]
    delay = states[0].shape[-1]
    caches = [np.zeros(i.shape, np.float32) for i in states]
    padded = np.pad(audio, (0, delay + (-(len(audio) + delay) % hop)))
    frames = []
    for frame in padded.reshape(-1, 1, hop):
        feeds = {i.name: x for i, x in zip(states, caches, strict=True)}
        out, *caches = session.run(None, {wav.name: frame, **feeds})
        frames.append(out)
    expected = np.concatenate(frames, axis=None)[delay:delay + len(audio)]
    raw = subprocess.check_output(["target/release/examples/student_pcm", model], input=pcm)
    actual = np.frombuffer(raw, "<f4")
    assert actual.shape == expected.shape == audio.shape
    error = np.abs(actual.astype(np.float64) - expected).max()
    identical = np.count_nonzero(actual.view("<u4") == expected.view("<u4"))
    print(f"{name}: max_abs={error:.9g} identical={identical}/{len(audio)}", flush=True)
    assert error < 1e-5
