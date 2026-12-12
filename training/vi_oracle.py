"""Noncausal box-constrained 22-band oracle, including overlap-add.

Minimize ||A g - s||² in waveform space. For the tight window, synthesis
is a contraction in Parseval units. Jensen on the interpolation weights
then bounds A.T A by diag(power @ B). This gives a diagonal FISTA step.
A supporting hyperplane of the convex objective gives a lower bound on
the minimum error, hence an upper bound on SNR for this simplified DSP.
"""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import sys

import numpy as np
from scipy.fft import rfft, irfft
from scipy.signal import lfilter

from spectral import BANDS, WINDOW


def analysis(x):
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(x, 480), 960)[::480]
    return rfft(frames*WINDOW)[:, :400]


def operator(mix, highpass=True):
    hp = lfilter([1., -2., 1.], [1., -1.99599, .99600], np.pad(mix, (0, 480)))
    x = analysis(hp.astype("f"))[:-1] if highpass else analysis(mix)
    adj = x.conj() / 480
    adj[:, 0] *= 0.5
    majorant = (x*adj).real @ BANDS

    def synth(g):
        y = irfft(x*(g @ BANDS.T), n=960)*WINDOW
        return (y[:-1, 480:]+y[1:, :480]).ravel()

    def transpose(y):
        return (analysis(y)*adj).real @ BANDS

    return synth, transpose, majorant


def solve(mix, clean, steps=40, highpass=True):
    a, at, d = operator(mix, highpass)
    inv = 1/np.maximum(d, 1e-10)
    g = np.clip(at(clean)*inv, 0, 1)
    z = g
    for k in range(steps):
        new = np.clip(z-inv*at(a(z)-clean), 0, 1)
        z = new + (k/(k+3))*(new-g)
        g = new
    y = a(g)
    e = y-clean
    grad = 2*at(e)
    gap = np.sum(grad*g-np.minimum(grad, 0), dtype=np.float64)
    error = np.sum(e**2, dtype=np.float64)
    power = np.sum(clean**2, dtype=np.float64)
    return y, dict(steps=steps, error=error, dual_gap=gap,
                   snr_float=10*np.log10(power/error) if power else None,
                   snr_upper=10*np.log10(power/(error-gap)) if error > gap and power else None)


def run(folder, highpass=True):
    name = "oracle" if highpass else "raw-oracle"

    def one(record):
        i = record["index"]
        mix, clean = [np.fromfile(folder/f"{i}-{c}.pcm", "<i2").astype("f")
                      for c in ("mix", "clean")]
        y, bounds = solve(mix, clean, highpass=highpass)
        y.astype("<f4").tofile(folder/f"{i}-{name}.f32")
        return dict(index=i, **bounds)

    with ThreadPoolExecutor(4) as pool, (folder/f"{name}.jsonl").open("x") as log:
        for row in pool.map(one, json.loads((folder/"cases.json").read_text())):
            print(json.dumps(row, allow_nan=False), file=log, flush=True)
            if row["index"] % 12 == 0:
                print(row, flush=True)


if __name__ == "__main__":
    run(Path(sys.argv[1]), "--raw" not in sys.argv)
