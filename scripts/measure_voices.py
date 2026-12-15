"""Measure the dry takes used for same-sentence comparison, in integrated LUFS."""
import json
import re
import subprocess
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / 'web'
APP = WEB / 'src/app'
takes = json.loads((APP / 'takes.json').read_text())
levels = {}
for name in sorted({t[key] for t in takes for key in ('script', 'id')}):
    log = subprocess.run([
        'ffmpeg', '-nostdin', '-hide_banner', '-i', WEB / 'public/audio' / (name + '.wav'),
        '-af', 'ebur128', '-f', 'null', '-',
    ], capture_output=True, text=True, check=True).stderr
    levels[name] = float(re.findall(r'I:\s+(-?\d+\.\d+) LUFS', log)[-1])
(APP / 'voiceLevels.json').write_text(json.dumps(levels, indent=2) + '\n')
