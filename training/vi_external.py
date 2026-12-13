"""Predefined external grid. Decode only after freezing the models."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
from io import BytesIO
import subprocess
import tarfile

import numpy as np
from scipy.signal import resample_poly
import soundfile as sf

from prepare import rms
from suite import cases, digest
from vi_data import write

LIBRI = "39fde525e59672dc6d1551919b1478f724438a95aa55f874b576be21967e6c23"
ESC = "33c8ce9eb2cf0b1c2f8bcf322eb349b6be34dbb6"
METADATA = "ca660da60191a97de289983a05821c9382d852a38a2ba8428980816b68cf6246"
URL = f"https://raw.githubusercontent.com/karolpiczak/ESC-50/{ESC}"
N = 5*48000


def noise_plan(metadata):
    rng = np.random.default_rng(8912)
    groups = defaultdict(list)
    used = set()
    for row in csv.DictReader(metadata.open()):
        if row["esc10"] == "True" and row["src_file"] not in used:
            used.add(row["src_file"])
            groups[row["category"]].append(row)
    for values in groups.values():
        rng.shuffle(values)

    def draw(names, count):
        result = []
        while len(result) < count:
            for name in rng.permutation(names):
                if groups[name]:
                    result.append(groups[name].pop())
                if len(result) == count:
                    break
            else:
                if not any(groups[n] for n in names):
                    raise ValueError("Insufficient ESC-10 sources")
        rng.shuffle(result)
        return result

    bg = draw(["rain", "sea_waves", "crackling_fire", "helicopter", "clock_tick"], 78)
    fg = draw(["dog", "rooster", "sneezing", "chainsaw", "crying_baby"], 39)
    return bg, fg


def speech_plan(archive):
    rng = np.random.default_rng(3021)
    groups = defaultdict(list)
    with tarfile.open(archive, "r|gz") as tar:
        for entry in tar:
            if entry.name.endswith(".flac"):
                raw = tar.extractfile(entry).read()
                if sf.info(BytesIO(raw)).frames >= 80000:
                    groups[entry.name.split("/")[-3]].append((entry.name, raw))
    out = []
    for group in groups.values():
        rng.shuffle(group)
    for _ in range(2):
        for speaker in rng.permutation(sorted(groups)):
            out.append(groups[speaker].pop())
    if len(out) < 78:
        raise ValueError("Insufficient speakers")
    return out[:78]


def fetch(folder, row):
    path = folder/row["filename"]
    if not path.exists():
        tmp = path.with_suffix(".part")
        subprocess.run(["curl", "-fsSL", "--retry", "4", f"{URL}/audio/{path.name}",
                        "-o", tmp], check=True)
        tmp.rename(path)
    return path


def decode(raw, rate):
    x, sr = sf.read(BytesIO(raw), dtype="float32")
    if sr != rate or x.ndim != 1 or len(x) < 5*rate:
        raise ValueError("Unexpected audio format")
    x = resample_poly(x[:5*rate], 48000, rate)
    if not rms(x) > 0:
        raise ValueError("Empty stem")
    return x/rms(x)


def mix(i, case, s, n, stems):
    kind, snr, fg, pause, level = case
    if pause:
        lo, hi = 96000, 144000
        s[lo-480:lo] *= np.linspace(1, 0, 480)
        s[lo:hi] = 0
        s[hi:hi+480] *= np.linspace(0, 1, 480)
    if n.any():
        n /= rms(n)
    if kind == "mixed":
        n *= rms(s)*10**(-snr/20)
    pair = np.stack((s, s+n), axis=1)
    scale = min(level, 31000/max(abs(pair).max(), 1))
    pair = np.rint(pair*scale).astype("<i2")
    return pair, dict(index=i, kind=kind, snr_db=snr, foreground=fg, pauses=pause,
                      level=level, scale=float(scale), stems=stems,
                      sha256=hashlib.sha256(pair.tobytes()).hexdigest())


def prepare(archives, folder):
    archive, metadata = archives/"test-clean.tar.gz", archives/"esc50.csv"
    if digest(archive) != LIBRI or digest(metadata) != METADATA:
        raise ValueError("External corpus mismatch")
    bg, fg = noise_plan(metadata)
    with ThreadPoolExecutor(4) as pool:
        jobs = [pool.submit(fetch, archives, r) for r in bg+fg]
        voices = speech_plan(archive)
        for job in jobs:
            job.result()

    def pairs():
        for i, case in enumerate(cases()):
            stems = {}
            s, n = np.zeros(N), np.zeros(N)
            if case[0] in ("mixed", "clean"):
                name, raw = voices.pop()
                stems["speech"] = name
                s = decode(raw, 16000)
            if case[0] in ("mixed", "noise"):
                for key, rows in [("background", bg), ("foreground", fg)]:
                    if key == "foreground" and not case[2]:
                        break
                    row = rows.pop()
                    path = archives/row["filename"]
                    stems[key] = dict(filename=path.name, category=row["category"],
                                      sha256=digest(path))
                    n += decode(path.read_bytes(), 44100)
            yield mix(i, case, s, n, stems)
        if voices or bg or fg:
            raise ValueError("Incomplete grid")

    write(folder, pairs())
