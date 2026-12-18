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


def studio_take(path, seconds):
    """Remove synthesis noise before fitting the voice to the timeline."""
    from tour_examples import enhance

    rate = 48000
    pcm = ['-ar', str(rate), '-ac', '1', '-f', 'f32le']
    raw = subprocess.check_output([*FF, '-i', path, *pcm, '-'])
    x = enhance(np.frombuffer(raw, '<f4'), 'tono9')
    # Leave space around consonants but exclude synthesized room tone.
    active = np.flatnonzero(np.abs(x) > .009 * np.max(np.abs(x)))
    if not active.size:
        raise ValueError(f'No speech in {path}')
    x = x[max(0, active[0] - 2400):active[-1] + 3840]
    count = int(rate * seconds)
    tempo = max(1., len(x) / (count - int(.32 * rate)))
    if tempo > 1.35:
        raise ValueError(f'{path} needs a shorter reading ({tempo:.2f}x)')
    effects = ['highpass=f=70', 'agate=threshold=.003:ratio=1.7:range=.05:attack=2:release=120']
    if tempo > 1:
        effects.append(f'atempo={tempo}')
    data = subprocess.check_output([*FF, *pcm, '-i', '-', '-af', ','.join(effects), *pcm, '-'],
                                   input=np.pad(x, (0, 2400)).tobytes())
    x = np.frombuffer(data, '<f4').copy()
    if not np.isfinite(x).all() or not x.any() or len(x) > count:
        raise ValueError(f'Invalid take for {path}')
    # Feather the edges and retain headroom for music.
    fade = np.linspace(0, 1, 480)
    x[:480] *= fade
    x[-480:] *= fade[::-1]
    x *= min(.62 / np.max(np.abs(x)), .082 / np.sqrt(np.mean(x ** 2)))
    lead = min(7680, (count - len(x)) // 2)
    print(path.name, round(tempo, 2), 'x', round(len(x) / rate, 2), 's', flush=True)
    return np.pad(x, (lead, count - len(x) - lead))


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
    parser.add_argument('--narration', action='store_true', help='Skip the matched sample and retired listening cue')
    parser.add_argument('--studio', action='store_true', help='Clean narration with tono9 and export at 48 kHz')
    args = parser.parse_args()
    if args.studio and not args.narration:
        parser.error('--studio requires --narration')
    script = json.loads((WEB / 'src/tour/script.json').read_text())
    skip = {'before', 'sample', 'listen'} if args.narration else {'before'}
    cues = [c for c in script if c['id'] not in skip and (not args.only or c['id'] == args.only)]
    if not cues:
        parser.error('Unknown cue')
    for lang in [args.lang] if args.lang else ['es', 'en']:
        for cue in cues:
            name = cue['id']
            path = args.folder / lang / (name + '.wav')
            if args.studio:
                x = studio_take(path, cue['seconds'])
                pcm = ['-ar', '48000', '-ac', '1', '-f', 'f32le']
            else:
                x = prepare(path, cue['seconds'], name == 'sample')
                pcm = PCM
            subprocess.run([*FF, *pcm, '-i', '-', '-sample_fmt', 's16', '-compression_level', '8',
                            WEB / 'public/tour' / lang / (name + '.flac')], input=x.tobytes(), check=True)
