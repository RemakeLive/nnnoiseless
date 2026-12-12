"""Cache a quadratic approximation to the CLI's waveform error on training only."""
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy.signal import lfilter
from scipy.fft import rfft

from prepare import CACHE, mixture, sources
from waveform import manifest

SPECTRA = CACHE / "balance-train.npy"


def interpolation():
    centers = 4*np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16,
                          20, 24, 28, 34, 40, 48, 60, 78, 100])
    return np.stack([np.interp(np.arange(400), centers, row)
                     for row in np.eye(22)], axis=1).astype('f')


BANDS = interpolation()
DIAG = BANDS**2
CROSS = 2*BANDS[:, 1:]*BANDS[:, :-1]
WINDOW = np.sin(np.pi/2*np.sin(np.pi*(np.arange(960)+.5)/960)**2).astype('f')


def spectrum(samples):
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(samples, (480, 0)), 960)[::480]
    spec = rfft(frames.astype('f')*WINDOW)[:, :400]
    spec[:, 0] *= np.sqrt(0.5)
    return spec


def quadratic(pair):
    # ||X * (B g) - S||² with triangular interpolation B, ignoring the pitch filter
    # and cross-frame synthesis. B.T @ diag(|X|²) @ B is tridiagonal.
    s = spectrum(pair[:, 0])
    x = spectrum(lfilter([1., -2., 1.], [1., -1.99599, .99600], pair[:, 1]))
    power = x.real**2 + x.imag**2
    match = x.real*s.real + x.imag*s.imag
    clean = (s.real**2 + s.imag**2).sum(1, keepdims=True)
    return np.concatenate((power @ DIAG, power @ CROSS, match @ BANDS, clean), axis=1)


def build():
    inputs = list(sources())
    records = manifest("train")
    if SPECTRA.exists():
        raise FileExistsError(SPECTRA)
    out = np.lib.format.open_memmap(SPECTRA, mode="w+", dtype="<f4",
                                    shape=(len(records), 2000, 66))

    def write(i):
        pair, info = mixture("train", i, inputs)
        if info != records[i]:
            raise ValueError(f"Training manifest mismatch at {i}")
        out[i] = quadratic(pair)

    with ThreadPoolExecutor(5) as pool:
        for i, _ in enumerate(pool.map(write, range(len(records))), 1):
            if i % 128 == 0:
                print(i, flush=True)
    out.flush()


if __name__ == "__main__":
    build()
