"""Evaluate the demo's 48 kHz models on the VoiceBank–DEMAND p257 test split."""
import argparse
import io
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import wave
from zipfile import ZipFile

import numpy as np

from compare import NATIVE_SHA, checked_sha, native, sisdr

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000


def audio(archive, path):
    with wave.open(io.BytesIO(archive.read(path))) as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (RATE, 1, 2):
            raise ValueError(path)
        return np.frombuffer(wav.readframes(wav.getnframes()), '<i2').astype('f') / 32768


def pairs(archive, upstream):
    paths = {(name.split('/')[0].split('_')[0], Path(name).stem): name
             for name in archive.namelist() if Path(name).name.startswith('p257_') and name.endswith('.wav')}
    rows = json.loads((upstream / 'docs/strict-p257.json').read_text())['rows']
    if len(rows) != 431 or len(set(row['file'] for row in rows)) != 431:
        raise ValueError('Expected 431 distinct p257 pairs')
    for row in rows:
        key = row['file']
        clean, noisy = (audio(archive, paths[kind, key]) for kind in ('clean', 'noisy'))
        if len(clean) != len(noisy) or abs(sisdr(clean, noisy) - row['input']) > 0.002:
            raise ValueError('Input SI-SDR mismatch on ' + key)
        yield key, clean, noisy


def evaluate(args, run):
    """Score the same enhancement against full-band and matched 16 kHz references."""
    if args.paired:
        from scipy.signal import resample_poly

    scores = {}
    with ZipFile(args.archive) as archive:
        for key, clean, noisy in pairs(archive, args.students):
            out = run(noisy)
            if out.shape != clean.shape or not np.isfinite(out).all():
                raise ValueError(key)
            full = round(sisdr(clean, out), 6)
            if args.paired:
                narrow = sisdr(resample_poly(clean, 1, 3), resample_poly(out, 1, 3))
                scores[key] = [full, round(narrow, 6)]
            else:
                scores[key] = full
            if len(scores) % 25 == 0:
                print(args.model, len(scores), flush=True)
    print(args.model, np.mean(list(scores.values()), axis=0), flush=True)
    return scores


def rms(x):
    return np.sqrt(np.mean(x.astype('d') ** 2))


def rooms(args, run):
    """Small, paired synthetic room test. No upstream room scores enter this run."""
    import onnxruntime as ort
    from scipy.signal import fftconvolve, resample_poly

    checked_sha(args.rooms, '269fbebdb513aa23cddfbb593542ecc540284a91849ac50516870e1ac78f6edd')
    options = ort.SessionOptions()
    options.intra_op_num_threads = options.inter_op_num_threads = 1
    dns = ort.InferenceSession(str(args.rooms), options, providers=['CPUExecutionProvider'])
    rng = np.random.default_rng(93161215)
    records = {}
    end, length = 2 * RATE, int(2.6 * RATE)
    pause = slice(end + RATE // 10, end + RATE // 2)
    with ZipFile(args.archive) as archive:
        for key, clean, noisy in pairs(archive, args.students):
            if len(clean) < length or rms(clean[end - RATE // 20:end]) < .5 * rms(clean[:end]):
                continue
            i = len(records)
            snr = [-5, 0, 5, 10, 15, 20][i % 6]
            rt60 = [.3, .5, .7, .9][(i + i // 6) % 4]
            # Direct path plus a diffuse, exponentially decaying reflection field.
            time = np.arange(RATE) / RATE
            impulse = rng.standard_normal(RATE) * 10 ** (-3 * time / rt60)
            impulse[:240] = 0
            impulse *= .7 / np.linalg.norm(impulse)
            impulse[0] = 1
            dry = np.zeros(length)
            dry[:end] = clean[:end]
            dry[end - 240:end] *= np.linspace(1, 0, 240)
            dry *= .08 / rms(dry[:end])
            room = fftconvolve(dry, impulse)[:length]
            noise = (noisy[:length] - clean[:length]).astype('d')
            noise *= rms(room[:end]) * 10 ** (-snr / 20) / rms(noise[:end])
            inputs = [dry, room, room + noise]
            gain = min(1, .95 / max(abs(x).max() for x in inputs))
            clean_out, room_out, mix_out = outputs = [run((x * gain).astype('f')) for x in inputs]
            if not all(len(x) == length and np.isfinite(x).all() for x in outputs):
                raise ValueError(key)
            # Microsoft DNSMOS P.835, one 9.01 s window after repetition.
            window = np.tile(resample_poly(room_out, 1, 3), 4)[:144160]
            sig, _, ovrl = dns.run(None, {'input_1': window[None, :]})[0][0]
            records[key] = dict(
                snr=snr, rt60=rt60, tail=round(float(rms(room_out[pause])), 10),
                pause=round(float(rms(mix_out[pause])), 10),
                clean=round(sisdr(dry * gain, clean_out), 6),
                sig=round(float(np.polyval([-.08397278, 1.22083953, .0052439], sig)), 6),
                ovrl=round(float(np.polyval([-.06766283, 1.11546468, .04602535], ovrl)), 6),
                clip=sum(int(np.count_nonzero(np.abs(x) >= 1)) for x in outputs))
            print(args.model, key, len(records), flush=True)
            if len(records) == 12:
                return records
    raise ValueError('Need 12 eligible pairs')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('students', type=Path)
    parser.add_argument('archive', type=Path)
    parser.add_argument('model')
    parser.add_argument('output', type=Path)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--paired', action='store_true', help='Score 48 kHz and 16 kHz output bands')
    group.add_argument('--rooms', type=Path, help='Run the separate synthetic room test with this DNSMOS ONNX file')
    args = parser.parse_args()
    checked_sha(args.archive, '7b3c4d259d6e62194ccc31de9347efe2603a6fb663e60907dc488d3e40fda056')
    checked_sha(args.students / 'docs/strict-p257.json',
                '64723e667aeddc9029dd27db19b7b2af4f2a0ff7c2db027cea7c0fed5aa4b04b')
    checked_sha(args.students / 'scripts/streaming.py',
                '78d82361bcac74991e089cd572a08e49cbebcea76df9b7f5381bd7c6d87744d2')
    sys.path.insert(0, str(args.students.resolve() / 'scripts'))
    from streaming import Stream

    evaluate_set = rooms if args.rooms else evaluate
    if args.model == 'Hush':
        from probe import probe
        checked_sha(ROOT / 'web/public/models/hush.bin',
                    '45632ccaa82b71bb743d6caa7c78e983fe2f2790a3af7f6ec48e6ed7ba085df6')
        with probe('Hush') as (_, process):
            result = evaluate_set(args, lambda x: process(x)[0])
    elif args.model == 'RNNoise':
        checked_sha(ROOT / 'src/weights.rnn', NATIVE_SHA)
        with TemporaryDirectory() as temp:
            probe = native(ROOT / 'benchmarks/target/release/native_probe', Path(temp))
            result = evaluate_set(args, lambda x: probe(x)[0])
    else:
        graph = ROOT / 'web/public/models' / (args.model + '.onnx')
        if graph.read_bytes() != (args.students / 'weights' / graph.name).read_bytes():
            raise ValueError('Web graph differs from the pinned upstream model')
        result = evaluate_set(args, Stream(graph))
    if args.paired:
        lines = [f'  {json.dumps(key)}: {json.dumps(values, allow_nan=False)}'
                 for key, values in result.items()]
        args.output.write_text('{\n' + ',\n'.join(lines) + '\n}\n')
    else:
        args.output.write_text(json.dumps(result, allow_nan=False, indent=2) + '\n')
