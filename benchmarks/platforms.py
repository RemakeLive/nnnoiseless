"""Profile the same in-memory 48 kHz clip in native Rust and headless Chromium."""
import argparse
import hashlib
import json
import os
from pathlib import Path
from statistics import median
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import numpy as np
import onnxruntime as ort

from probe import ROOT, probe
from studio import RATE, pairs

MODELS = ['RNNoise', 'Hush', 'tiny', 'base', 'small', 'tono9', 'sala75',
          'mix90', 'medium-speech-v9', 'rts', 'dry']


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
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('students', type=Path)
    parser.add_argument('archive', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with ZipFile(args.archive) as archive:
        key, _, samples = next(pairs(archive, args.students))
    checksum = hashlib.sha256(samples.tobytes()).hexdigest()
    if (key != 'p257_001' or len(samples) != 106539 or
            checksum != '14da0c094f712e16198cbb66dd93b3f21d4062f47a81cec4f0f2bf1f65470d38'):
        raise ValueError('Unexpected timing fixture')
    report = dict(cpu=Path('/proc/cpuinfo').read_text().split('model name')[1].splitlines()[0].split(':')[1].strip(),
                  affinity=sorted(os.sched_getaffinity(0)), clip=key, frames=len(samples), rate=RATE,
                  inputSha256=checksum,
                  ortNative=ort.__version__, models={})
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
    args.output.write_text(json.dumps(report, indent=2, allow_nan=False) + '\n')


if __name__ == '__main__':
    main()
