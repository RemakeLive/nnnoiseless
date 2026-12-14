"""Compare the noise-only probes from npm run test:scenes against the field mixes."""
from pathlib import Path
import sys
import wave

import numpy as np


RATE = 48000
FRAME = 8192
EDGES = 31.25 * 2 ** np.arange(10)
SEEDS = [731, 732, 12791, 12792, 423663, 423664, 999998, 999999]


def profile(path):
    with wave.open(str(path), 'rb') as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getnframes()) != (1, 2, RATE, 8 * RATE):
            raise ValueError(f'Unexpected format or duration: {path}')
        x = np.frombuffer(wav.readframes(wav.getnframes()), '<i2').astype(float)
    if not x.any() or np.max(abs(x)) >= 32767:
        raise ValueError(f'Silent or clipped: {path}')
    x /= np.sqrt(np.mean(x**2))
    windows = np.lib.stride_tricks.sliding_window_view(x, FRAME)[::FRAME // 2]
    spectrum = np.mean(abs(np.fft.rfft(windows * np.hanning(FRAME)))**2, axis=0)
    power, _ = np.histogram(np.fft.rfftfreq(FRAME, 1 / RATE), EDGES, weights=spectrum)
    bands = 10 * np.log10(power / spectrum.sum())

    # Compare distributions rather than synchronizing individual cars or keystrokes.
    levels = []
    for ms in (20, 250):
        energy = np.mean(x.reshape(-1, ms * RATE // 1000)**2, axis=1)
        levels.extend(np.percentile(10 * np.log10(energy + 1e-12), [10, 50, 90]))
    return bands, np.array(levels), 20 * np.log10(np.max(abs(x)))


def compare(folder):
    print('Mean absolute differences from field mixes (dB), legacy -> synthetic')
    print('Scene          Octave bands    Window levels   Peak/RMS')
    failures = []
    for scene in ('fan', 'typing', 'rain', 'traffic'):
        errors = []
        for seed in SEEDS:
            ref, old, new = [profile(folder / 'probes' / f'{scene}-{seed}-{r}.wav')
                             for r in ('recorded', 'legacy', 'synthetic')]
            errors.append([[np.mean(abs(x - y)) for x, y in zip(ref, candidate)]
                           for candidate in (old, new)])
        results = np.mean(errors, axis=0)
        print(f'{scene:10}', '   '.join(f'{old:5.2f} -> {new:4.2f}' for old, new in results.T))
        old, new = results
        if not (np.all(new < 3) and np.all(new[:2] < old[:2])):
            failures.append(scene)
    if failures:
        raise SystemExit('Acoustic regression in ' + ', '.join(failures))


if __name__ == '__main__':
    compare(Path(sys.argv[1]))
