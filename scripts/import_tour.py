"""Fit dry studio WAVs at <folder>/<lang>/<cue>.wav to the tour clock."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np

WEB = Path(__file__).resolve().parents[1] / 'web'
RATE = 24000
FF = ['ffmpeg', '-nostdin', '-v', 'error', '-y']
PCM = ['-ar', str(RATE), '-ac', '1', '-f', 'f32le']


def prepare(path, seconds, sample):
    raw = subprocess.check_output([*FF, '-i', path, *PCM, '-'])
    x = np.frombuffer(raw, '<f4')
    peak = np.max(np.abs(x))
    if not np.isfinite(peak) or peak < 1e-5:
        raise ValueError(path)
    active = np.flatnonzero(np.abs(x) >= .002 * peak)
    x = x[active[0]:active[-1]+1]
    count = seconds * RATE
    margin = .16 if sample else .32
    tempo = max(1., len(x) / (count - round(margin * RATE)))
    if tempo > 1.35:
        raise ValueError(f'{path} needs a shorter reading ({tempo:.2f}x)')
    if tempo > 1:
        # Preserve the last consonant across FFmpeg's overlap window.
        raw = subprocess.check_output([*FF, *PCM, '-i', '-', '-af', f'atempo={tempo}', *PCM, '-'],
                                      input=np.pad(x, (0, 1440)).tobytes())
        x = np.frombuffer(raw, '<f4')
    if len(x) > count or not x.any():
        raise ValueError(path)
    lead = min(int(.16 * RATE), (count - len(x)) // 2)
    # Match speech energy across takes, reserving headroom for the score.
    gain = min(.83 / np.max(np.abs(x)), .098 / np.sqrt(np.mean(x ** 2)))
    print(path.name, round(tempo, 2), 'x', round(len(x) / RATE, 2), 's')
    return np.pad(x * gain, (lead, count - len(x) - lead)).astype('<f4')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--lang', choices=['es', 'en'])
    parser.add_argument('--only')
    args = parser.parse_args()
    script = json.loads((WEB / 'src/tour/script.json').read_text())
    cues = [c for c in script if c['id'] != 'before' and (not args.only or c['id'] == args.only)]
    if not cues:
        parser.error('Unknown cue')
    for lang in [args.lang] if args.lang else ['es', 'en']:
        for cue in cues:
            name = cue['id']
            x = prepare(args.folder / lang / (name + '.wav'), cue['seconds'], name == 'sample')
            subprocess.run([*FF, *PCM, '-i', '-', '-sample_fmt', 's16', '-compression_level', '8',
                            WEB / 'public/tour' / lang / (name + '.flac')], input=x.tobytes(), check=True)
