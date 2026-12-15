"""Create a noisy/filtered pair per model, using the same fan at the same level."""
from pathlib import Path
import subprocess
import sys

import numpy as np
from tour_examples import TRACKS, WEB, enhance, isolator

RATE = 48000
COUNT = int(2.5 * RATE)
PCM = ["-ar", str(RATE), "-ac", "1", "-f", "f32le"]
FF = ["ffmpeg", "-nostdin", "-v", "error", "-y"]


def speech(path):
    def read(*effects):
        data = subprocess.check_output([*FF, "-i", path, *effects, *PCM, "-"])
        x = np.frombuffer(data, dtype="<f4")
        active = np.flatnonzero(np.abs(x) > .002 * np.max(np.abs(x)))
        return x[max(0, active[0] - 960):active[-1] + 961]

    x = read()
    # Leave some room tone on either side of each sentence.
    speed = np.clip(len(x) / (RATE * 2.13), .89, 1.3)
    x = read("-af", f"atempo={speed}")
    if len(x) > COUNT - int(.24 * RATE):
        raise ValueError(f"{path} needs a shorter take")
    result = np.zeros(COUNT, dtype="<f4")
    offset = int(RATE * .16)
    result[offset:offset + len(x)] = x
    return result


def opening(source, lang):
    # Center the filter ramp in a gap between phrases, away from consonants.
    voice = np.zeros(4 * RATE, dtype="<f4")
    for i, (start, stop) in enumerate(((.24, 1.98), (2.36, 3.82))):
        path = source / f"{lang}-before-{i}.wav"
        data = subprocess.check_output([*FF, "-i", path, *PCM, "-"])
        x = np.frombuffer(data, dtype="<f4")
        active = np.flatnonzero(np.abs(x) > .002 * np.max(np.abs(x)))
        x = x[max(0, active[0] - 480):active[-1] + 481]
        if len(x) > int((stop - start) * RATE) + 1440:
            raise ValueError(f"{path} exceeds the opening slot")
        offset = int(stop * RATE) - len(x) if i == 0 else int(start * RATE)
        voice[offset:offset + len(x)] = x
    return voice


def render(source, lang, model):
    voice = opening(source, lang) if model == "before" else speech(source / f"{lang}-{model}.wav")
    mixed = subprocess.check_output(["node", "scripts/mix-tour.mjs", "--fixed-fan"],
                                    input=voice.tobytes(), cwd=WEB)
    noisy = np.frombuffer(mixed, dtype="<f4")
    if model == "inworld":
        filtered = isolator.load_model(COUNT, 3).isolate(noisy, block_frames=48)
    else:
        filtered = enhance(noisy, "tono9" if model == "before" else model)
    pair = np.concatenate([noisy, filtered])
    if len(filtered) != len(voice) or not filtered.any() or not np.isfinite(pair).all() or np.abs(pair).max() >= 1:
        raise ValueError(f"Invalid output for {lang}/{model}, peak {np.max(np.abs(pair))}")
    folder = WEB / "public/tour" / lang / "examples"
    folder.mkdir(exist_ok=True)
    subprocess.run([*FF, *PCM, "-i", "-", "-sample_fmt", "s16", "-compression_level", "8", folder / f"{model}.flac"],
                   input=pair.astype("<f4").tobytes(), check=True)
    print(lang, model, round(float(np.max(np.abs(pair))), 3), flush=True)


if __name__ == "__main__":
    for name in sys.argv[2:] or ["before", *TRACKS[1:]]:
        for language in ("es", "en"):
            render(Path(sys.argv[1]), language, name)
