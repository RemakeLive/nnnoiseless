"""Import clean TTS takes named <recording id>.wav into the studio."""
import argparse
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

WEB = Path(__file__).resolve().parents[1] / "web"
RATE = 24000


def convert(path):
    audio = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"
    ])
    samples = np.frombuffer(audio, "<f4")
    peak = np.abs(samples).max(initial=0)
    if not np.isfinite(peak) or peak <= 0:
        raise ValueError(f"Silent or invalid take: {path}")
    active = np.flatnonzero(np.abs(samples) > peak * .002)
    speech = samples[active[0]:active[-1] + 1]
    # Retain the natural delivery. Match the peak and pause length of the
    # original Kokoro recordings before the studio calibrates active SNR.
    pcm = np.round(np.pad(speech, int(.4 * RATE)) * (27000 / peak)).astype("<i2")
    with wave.open(str(WEB / "public/audio" / path.name), "wb") as dest:
        dest.setparams((1, 2, RATE, len(pcm), "NONE", ""))
        dest.writeframes(pcm.tobytes())
    print(f"{path.name}: {len(pcm) / RATE:.2f} s")


if __name__ == "__main__":
    takes = json.loads((WEB / "src/app/takes.json").read_text(encoding="utf-8"))
    takes += [row for row in json.loads((WEB / "src/app/scenarios.json").read_text()) if row["engine"] == "zonos"]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--only", choices=[row["id"] for row in takes])
    args = parser.parse_args()
    for row in takes:
        if args.only is None or args.only == row["id"]:
            convert(args.directory / (row["id"] + ".wav"))
