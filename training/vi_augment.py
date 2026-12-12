"""Augment only the training blocks. Store features beside scratch audio, outside Git."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

from prepare import SEED, SAMPLES, rms, sources
from spectral import quadratic
from suite import FEATURES
from waveform import manifest

COUNT = 1536
TEACH = 128


def example(inputs, i):
    rng = np.random.default_rng([SEED, 202612, i])
    channels, ids = [], []
    for pcm, parts in inputs:
        b = int(rng.choice(parts["train"]))
        ids.append(b)
        x = pcm[b*SAMPLES:(b+1)*SAMPLES].astype("f")
        if channels:
            x = np.roll(x, rng.integers(SAMPLES))
        if rng.random() < .35:
            cutoff = rng.uniform(3200, 15000)
            x = sosfilt(butter(4, cutoff, fs=48000, output="sos"), x).astype("f")
        channels.append(x/max(rms(x), 1))
    s, bg, fg = channels
    for start in rng.choice([1, 6, 11, 16], size=rng.integers(5), replace=False):
        j = int(rng.uniform(start, start+1)*48000)
        k = j + int(rng.uniform(.25, 2.5)*48000)
        s[j:k] = 0
        s[j-480:j] *= np.linspace(1, 0, 480)
        s[k:k+480] *= np.linspace(0, 1, 480)
    weight = rng.uniform(.3, 1.8) if rng.random() < .6 else 0
    n = bg + weight*fg
    n /= max(rms(n), 1e-6)
    snr = rng.uniform(-8, 24)
    kind = "mixed"
    if i >= TEACH and i % 20 == 0:
        s.fill(0)
        kind, snr = "noise", None
    elif i >= TEACH and i % 20 == 1:
        n.fill(0)
        kind, snr = "clean", None
    else:
        n *= rms(s)*10**(-snr/20)
    pair = np.stack([s, s+n], 1)
    scale = min(10**rng.uniform(1.9, 3.8), 31000/max(1, abs(pair).max()))
    pair = np.rint(pair*scale).astype("<i2")
    return pair, dict(index=i, kind=kind, blocks=ids, fg=weight, snr_db=snr, scale=float(scale),
                      sha256=hashlib.sha256(pair.tobytes()).hexdigest())


def build(folder):
    inputs = list(sources())
    for j, (_, parts) in enumerate(inputs):
        allowed = set(parts["train"])
        if allowed.intersection(parts["val"]) or allowed.intersection(parts["test"]):
            raise ValueError("Overlapping blocks")
        if any(r["blocks"][j] not in allowed for r in manifest("train")):
            raise ValueError("Old training cache contains foreign blocks")
    folder.mkdir(parents=True)
    rows = np.lib.format.open_memmap(folder/"extra.npy", mode="w+", dtype="<f4",
                                     shape=(COUNT, 2000, 131))

    def one(i):
        pair, info = example(inputs, i)
        raw = subprocess.run([FEATURES], input=pair.tobytes(), stdout=subprocess.PIPE,
                             check=True).stdout
        rows[i, :, :65] = np.frombuffer(raw, "<f4").reshape(2000, 65)
        rows[i, :, 65:] = quadratic(pair)
        if not np.isfinite(rows[i]).all():
            raise ValueError(f"Nonfinite example {i}")
        if i < TEACH:
            pair[:, 1].tofile(folder/f"{i}-mix.pcm")
        return info

    records = []
    with ThreadPoolExecutor(5) as pool, (folder/"extra.jsonl").open("x") as log:
        for i, row in enumerate(pool.map(one, range(COUNT)), 1):
            records.append(row)
            print(json.dumps(row), file=log)
            if i == TEACH:
                (folder/"cases.json").write_text(json.dumps(records))
            if i % 128 == 0:
                print(i, flush=True)
    rows.flush()


if __name__ == "__main__":
    build(Path(sys.argv[1]))
