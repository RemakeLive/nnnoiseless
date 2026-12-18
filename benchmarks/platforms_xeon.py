"""Unified Xeon re-measurement: all models, one machine, one session.
Variant of platforms.py that reads the pinned timing fixture directly instead
of extracting it from the VoiceBank archive (not retained locally)."""
import hashlib
import json
import os
from pathlib import Path
from statistics import median
import subprocess
from tempfile import TemporaryDirectory

import numpy as np

from probe import ROOT, probe
RATE = 48000

MODELS = ['RNNoise', 'Hush', 'tiny', 'base', 'small', 'tono9', 'sala75',
          'mix90', 'medium-speech-v9', 'rts', 'dry', 'i10']
FIXTURE = Path('/home/ubuntu/xeon-i10/engine/p257_001.f32')


def profile(samples, model, folder):
    with probe(model) as (pid, run):
        run(samples)  # warm up
        measurements = []
        for _ in range(3):
            output, elapsed = run(samples)
            measurements.append(round(elapsed, 3))
        status = Path(f'/proc/{pid}/status').read_text()
        peak = int(status.split('VmHWM:')[1].split()[0])
    output.tofile(folder / (model + '.f32'))
    return {'ms': measurements, 'peakKiB': peak}


def main():
    samples = np.fromfile(FIXTURE, dtype='<f4')
    assert len(samples) == 106539 and np.isfinite(samples).all()
    checksum = hashlib.sha256(samples.tobytes()).hexdigest()
    report = dict(cpu=Path('/proc/cpuinfo').read_text().split('model name')[1].splitlines()[0].split(':')[1].strip(),
                  affinity=sorted(os.sched_getaffinity(0)), clip='p257_001', frames=len(samples), rate=RATE,
                  inputSha256=checksum, models={})
    print('cpu:', report['cpu'], 'sha:', checksum[:12], flush=True)
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        samples.tofile(folder / 'input.f32')
        for model in MODELS:
            result = profile(samples, model, folder)
            report['models'][model] = {'rust': result}
            print(model, 'Rust', result, flush=True)
        subprocess.run(['node', 'tests/platforms.mjs', tmp, *MODELS], cwd=ROOT / 'web', check=True)
        browser = json.loads((folder / 'browser.json').read_text())
        report.update(chromium=browser['chromium'], ortWeb=browser['ortWeb'])
        for name, row in report['models'].items():
            row['wasm'] = browser['models'][name]
            for timing in row.values():
                ms = median(timing['ms'])
                timing.update(medianMs=ms, speed=round(len(samples) * 1000 / RATE / ms, 3))
    out = ROOT / 'docs/benchmarks/platforms.json'
    out.write_text(json.dumps(report, indent=2, allow_nan=False) + '\n')
    print('written', out, flush=True)


if __name__ == '__main__':
    main()
