"""Build dashboard aggregates from studio.py per-recording JSON files."""
import json
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'docs/benchmarks'
OUT = ROOT / 'web/src/comparison'
models = json.loads((OUT / 'students.json').read_text())
summary = {'quality': {}, 'rooms': {}}
ids = None
conditions = None
for model in models:
    name = model['name']
    if name == 'Voice Isolator':
        continue
    engine = 'medium-speech-v9' if name == 'v9' else name
    if model['quality'] is None:
        scores = json.loads((DATA / f'{engine}.json').read_text())
        if len(scores) != 431 or (ids is not None and ids != scores.keys()):
            raise ValueError(f'{name} needs the same 431 p257 recordings')
        ids = scores.keys()
        summary['quality'][name] = round(mean(scores.values()), 2)
    records = json.loads((DATA / f'{engine}-room.json').read_text())
    cases = {key: (r['snr'], r['rt60']) for key, r in records.items()}
    if len(cases) != 12 or (conditions is not None and conditions != cases):
        raise ValueError(f'{name} needs the same 12 room conditions')
    conditions = cases
    values = {key: round(mean(r[key] for r in records.values()), precision)
              for key, precision in [('clean', 2), ('tail', 9), ('pause', 9), ('sig', 2), ('ovrl', 2)]}
    values['clip'] = sum(r['clip'] for r in records.values())
    summary['rooms'][name] = values
(OUT / 'studio.json').write_text(json.dumps(summary, allow_nan=False, indent=2) + '\n')
