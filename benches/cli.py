"""Genera la entrada fija y mide el ejecutable de publicación con la biblioteca estándar."""
import array
import hashlib
import math
from pathlib import Path
import statistics
import subprocess
import sys
import time
import wave

RATE = 48000
SECONDS = 60
TARGET = Path("target")
SOURCE = TARGET / "input.wav"


def generate():
    samples = array.array("h")
    seed = 12345678
    for i in range(RATE * SECONDS):
        seed = (1664525 * seed + 1013904223) & 0xffffffff
        noise = (seed >> 20) - 2048
        t = i / RATE
        phase = math.tau * (165 * t + 6 * math.sin(t * 4))
        voice = math.sin(phase) + 0.4 * math.sin(2 * phase) + 0.25 * math.sin(3 * phase)
        samples.append(round(5000 * (1 + math.sin(17 * t)) * voice) + noise)
    if sys.byteorder == "big":
        samples.byteswap()
    TARGET.mkdir(exist_ok=True)
    with wave.open(str(SOURCE), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", ""))
        wav.writeframes(samples.tobytes())


def measure(exe):
    dest = TARGET / "output.wav"
    times = []
    fingerprints = set()
    for _ in range(10):
        start = time.perf_counter_ns()
        subprocess.run([exe, SOURCE, dest], check=True)
        times.append((time.perf_counter_ns() - start) / 1e6)
        with wave.open(str(dest), "rb") as wav:
            assert wav.getparams()[:4] == (1, 2, RATE, RATE * SECONDS)
            fingerprints.add(hashlib.sha256(wav.readframes(wav.getnframes())).hexdigest())
    assert len(fingerprints) == 1
    print("SHA-256 PCM de salida:", fingerprints.pop())
    print("Tiempos en ms (sin calentamiento):", *[round(t, 3) for t in times[1:]])
    print("Mediana en ms:", statistics.median(times[1:]))


def compare(reference, candidate):
    with wave.open(str(SOURCE), "rb") as wav:
        source = wav.readframes(RATE)
    short = TARGET / "short.wav"
    dest = TARGET / "check.wav"
    options = ["--lookahead", "2", "--pitch-interval", "3", "--link-channels", "mean"]
    formats = [(ch, RATE) for ch in (1, 2, 8, 9)] + [(1, 16000), (2, 44100), (1, 96000)]
    for channels, rate in formats:
        with wave.open(str(short), "wb") as wav:
            wav.setparams((channels, 2, rate, 0, "NONE", ""))
            wav.writeframes(source[:2 * channels * 5011])
        for args in ([], options):
            subprocess.run([reference, short, dest, *args], check=True)
            expected = dest.read_bytes()
            subprocess.run([candidate, short, dest, *args], check=True)
            assert dest.read_bytes() == expected, (channels, rate, args)
    print("Coincidencia byte a byte en las 14 comparaciones adicionales.")


if __name__ == "__main__":
    generate()
    print("SHA-256 WAV de entrada:", hashlib.sha256(SOURCE.read_bytes()).hexdigest())
    if len(sys.argv) == 3:
        compare(sys.argv[1], sys.argv[2])
    elif len(sys.argv) == 2:
        measure(sys.argv[1])
