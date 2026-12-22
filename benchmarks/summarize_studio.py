"""Build the dashboard from paired scores, room measurements and platform runs."""
import json
from math import isclose, isfinite
from pathlib import Path
from statistics import mean, median

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/benchmarks'
OUT = ROOT / 'web/src/comparison'


def summarize():
    models = json.loads((OUT / 'students.json').read_text())
    engines = [m['name'] for m in models if m['name'] != 'Voice Isolator']
    timings = json.loads((DATA / 'platforms.json').read_text())
    if timings['clip'] != 'p257_001' or timings['rate'] != 48000 or timings['frames'] != 106539:
        raise ValueError('Unexpected timing workload')
    summary = {'wins': {}, 'mb': {}, 'quality': {}, 'narrow': {}, 'rooms': {}, 'rust': {}, 'wasm': {}}
    ids = json.loads((DATA / 'RNNoise.json').read_text()).keys()
    baseline = json.loads((DATA / 'bands/RNNoise.json').read_text())
    conditions = None
    archive_ids = json.loads(Path(__file__).with_name('archive-ids.json').read_text())
    for name in engines:
        engine = archive_ids.get(name, name)
        model = ROOT / 'web/public/models' / (name + '.onnx')
        if name == 'RNNoise':
            model = ROOT / 'src/weights.rnn'
        summary['mb'][name] = round(model.stat().st_size / 1e6, 4)
        scores = json.loads((DATA / 'bands' / f'{engine}.json').read_text())
        if len(scores) != 431 or scores.keys() != ids:
            raise ValueError(f'{name} needs the same 431 p257 recordings')
        full, narrow = zip(*scores.values(), strict=True)
        summary['quality'][name] = round(mean(full), 2)
        summary['narrow'][name] = round(mean(narrow), 2)
        if not all(isfinite(v) for v in (*full, *narrow)):
            raise ValueError(f'Invalid SI-SDR for {name}')
        summary['wins'][name] = [
            sum(values[i] > baseline[key][i] for key, values in scores.items()) for i in (0, 1)
        ]
        prior = DATA / f'{engine}.json'
        if prior.exists():
            for key, value in json.loads(prior.read_text()).items():
                if not isclose(scores[key][0], value, abs_tol=0.0001):
                    raise ValueError(f'Unexpected full-band change in {name} on {key}')

        records = json.loads((DATA / f'{engine}-room.json').read_text())
        cases = {key: (r['snr'], r['rt60']) for key, r in records.items()}
        if len(cases) != 12 or (conditions is not None and conditions != cases):
            raise ValueError(f'{name} needs the same 12 room conditions')
        conditions = cases
        values = {key: round(mean(r[key] for r in records.values()), precision)
                  for key, precision in [('clean', 2), ('tail', 9), ('pause', 9), ('sig', 2), ('ovrl', 2)]}
        values['clip'] = sum(r['clip'] for r in records.values())
        summary['rooms'][name] = values

        if engine not in timings['models']:
            # Models without platform runs (e.g. large, timed separately)
            # omit the Rust and WebAssembly entries only.
            continue
        for platform in ('rust', 'wasm'):
            run = timings['models'][engine][platform]
            ms = run['ms']
            if len(ms) != 3 or not all(isfinite(t) and t > 0 for t in ms) or run['peakKiB'] <= 0:
                raise ValueError(f'Invalid {platform} run for {name}')
            if platform == 'wasm' and not 0 <= run['peakError'] < .001:
                raise ValueError(f'Unexpected output difference for {name}')
            elapsed = median(ms)
            speed = round(timings['frames'] * 1000 / timings['rate'] / elapsed, 3)
            summary[platform][name] = dict(speed=speed, ms=elapsed, mib=round(run['peakKiB'] / 1024, 1))
    return summary


if __name__ == '__main__':
    (OUT / 'studio.json').write_text(json.dumps(summarize(), allow_nan=False, indent=2) + '\n')
