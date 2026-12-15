"""Render one level-matched listening reel with the studio graphs and local teacher."""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
import onnxruntime as ort

WEB = Path(__file__).resolve().parents[1] / "web"
sys.dont_write_bytecode = True
sys.path.insert(0, str(WEB / "local"))
import isolator

TRACKS = json.loads((WEB / "src/tour/tracks.json").read_text())


def enhance(samples, name):
    model = "medium-speech-v9" if name == "v9" else name
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    session = ort.InferenceSession(str(WEB / f"public/models/{model}.onnx"), opts,
                                   providers=["CPUExecutionProvider"])
    wave, *states = session.get_inputs()
    hop, delay = wave.shape[1], states[0].shape[1]
    cache = [np.zeros(i.shape, dtype=np.float32) for i in states]
    padded = np.pad(samples, (0, delay + hop))
    output = []
    for i in range(0, len(samples) + delay, hop):
        feeds = {state.name: value for state, value in zip(states, cache, strict=True)}
        feeds[wave.name] = padded[i:i + hop].reshape(wave.shape)
        frame, *cache = session.run(None, feeds)
        output.append(frame.ravel())
    return np.concatenate(output)[delay:delay + len(samples)]


def render(language):
    folder = WEB / "public/tour" / language
    ffmpeg = ["ffmpeg", "-v", "error", "-y"]
    clean = subprocess.check_output([*ffmpeg, "-i", folder / "sample.flac",
                                     "-ar", "48000", "-f", "f32le", "-"])
    mixed = subprocess.check_output(["node", "scripts/mix-tour.mjs"], input=clean, cwd=WEB)
    original = np.frombuffer(mixed, dtype="<f4")
    if len(original) != 96000:
        raise ValueError("Expected a two-second sample")
    tracks = []
    for name in TRACKS:
        if name == "original":
            audio = original
        elif name == "inworld":
            audio = isolator.load_model(len(original), 4).isolate(original, block_frames=48)
        else:
            audio = enhance(original, name)
        if audio.shape != original.shape or not np.isfinite(audio).all() or not audio.any():
            raise ValueError(name)
        print(language, name, len(audio), np.max(np.abs(audio)), flush=True)
        tracks.append(audio)
    # One gain across the entire reel preserves the differences in output levels.
    reel = np.concatenate(tracks)
    reel *= min(1, .92 / np.max(np.abs(reel)))
    subprocess.run([*ffmpeg, "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-",
                    "-sample_fmt", "s16", "-compression_level", "8", folder / "listening.flac"],
                   input=reel.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    for lang in ("es", "en"):
        render(lang)
