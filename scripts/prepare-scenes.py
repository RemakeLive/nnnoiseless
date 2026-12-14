"""Rebuild the 48 kHz mono recordings with ffmpeg, NumPy, SciPy and SoundFile."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

target = Path(__file__).resolve().parents[1] / 'web/public/noise'
rate = 48000
# Source, first and last second, edge ramp in ms, crossfade at wrap in ms.
edits = {
    'desk': (814917, 23, 36, 0, 450),
    'laptop': (523928, 22, 35, 0, 450),
    'key': (766625, .015, .209, 2, 0),
    'switch': (813211, .115, .355, 3, 0),
    'space': (421582, 0, .167, 2, 0),
    'return': (627647, 0, .18, 2, 0),
    'shower': (50060, 3, 17, 0, 600),
    'window': (73027, 28, 42, 0, 600),
    'drop': (877437, 1.02, 1.24, 24, 0),
    'drip': (877437, 3.40, 3.62, 24, 0),
    'road': (776263, 24, 38, 0, 650),
    'pass': (465397, 3.2, 7.4, 180, 0),
    'engine': (841294, 1.35, 9.85, 220, 0),
    'brake': (456764, .57, 1.68, 95, 0),
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    manifest = target / 'credits.json'
    data = json.loads(manifest.read_text())
    clips = {}
    for name, (key, start, end, fade, overlap) in edits.items():
        source = data['sources'][str(key)]
        path = cache / f'{key}.mp3'
        if not path.exists():
            subprocess.run(['curl', '-fsSL', '--retry', '2', source['download'], '-o', path], check=True)
        if sha(path) != source['sha256']:
            raise ValueError(f'Changed source {key}')
        audio = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1',
                                         '-ar', str(rate), '-t', str(end), '-f', 'f32le', '-'])
        x = np.frombuffer(audio, '<f4')[round(rate * start):]
        x = sosfilt(butter(2, 35, 'highpass', fs=rate, output='sos'), x)
        if fade:
            ramp = np.sin(np.linspace(0, np.pi / 2, fade * 48)) ** 2
            x[:len(ramp)] *= ramp
            x[-len(ramp):] *= ramp[::-1]
        x *= min(.86 / np.max(abs(x)), .105 / np.std(x))
        output = target / f'{name}.flac'
        sf.write(output, x, rate, subtype='PCM_16')
        clips[name] = dict(source=key, trimSeconds=[start, end], fadeMs=fade, frames=len(x),
                           loopFrames=[0, len(x)] if overlap else None,
                           crossfadeMs=overlap, sha256=sha(output))
    data['clips'] = clips
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        build(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tmp))
