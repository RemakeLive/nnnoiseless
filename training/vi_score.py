"""Score fixed-length clips on one PCM16 scale without searching for alignment."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
from scipy.fft import rfft, irfft, next_fast_len

from suite import BASE, CLI, Model, digest, metrics, summarize

BASES = dict(original=BASE, fast=Path("training/variant-small.rnn"),
             balanced=Path("training/candidate-balanced.rnn"), best=Path("training/variant-large.rnn"))
VI = ("offline", "streaming")
ROOT = Path("training/results/vi")


def lag(clean, estimate, radius=4800):
    # Diagnostic only. Zero-pad enough to exclude circular wrap within ±100 ms.
    if not clean.any() or not estimate.any():
        return None
    n = next_fast_len(len(clean)+radius)
    cross = irfft(rfft(estimate-estimate.mean(), n)*rfft(clean-clean.mean(), n).conj(), n)
    return int(np.r_[cross[-radius:], cross[:radius+1]].argmax())-radius


def pcm(x):
    return np.fromfile(x, "<i2").astype("d")


def quantize(x):
    return np.copysign(np.floor(abs(x)+0.5), x).clip(-32768, 32767)


def read_log(path):
    return [json.loads(line) for line in path.read_text().splitlines()]


def score(folder, records, name, path=None, diagnostic=True):
    if path:
        model = Model(path)
        params = list(model.parameters())
        meta = dict(path=str(path), sha256=digest(path), bytes=path.stat().st_size,
                    params=sum(p.numel() for p in params), descriptors=model.descriptors,
                    macs=sum(p.numel() for p in params if p.ndim == 2))
    else:
        log = read_log(folder/f"{name}.jsonl")
        meta = log.pop(0) if name in VI else {}
        if len(log) != len(records):
            raise ValueError(f"Incomplete {name}")

    def one(record):
        i = record["index"]
        source = folder/f"{i}-mix.pcm"
        clean = pcm(folder/f"{i}-clean.pcm")
        if path:
            with TemporaryDirectory() as tmp:
                out = Path(tmp)/"result.pcm"
                opts = [] if path == BASE else ["--model", path]
                subprocess.run([CLI, *opts, source, out], check=True)
                y = pcm(out)
        else:
            raw = folder/f"{i}-{name}.f32"
            if name in VI and (log[i]["input_sha256"] != digest(source)
                               or log[i]["output_sha256"] != digest(raw)):
                raise ValueError(f"Hash mismatch {name} {i}")
            floating = np.fromfile(raw, "<f4").astype("d")*(32768 if name in VI else 1)
            y = quantize(floating)
        if y.shape != clean.shape or not np.isfinite(y).all():
            raise ValueError(f"Invalid render {name} {i}")
        row = dict(index=i, **metrics(clean, y))
        if diagnostic:
            row.update(lag=lag(clean, y), pcm_sha256=hashlib.sha256(y.astype("<i2")).hexdigest())
        if not path:
            row.update(float_metrics=metrics(clean, floating), render=log[i])
        return row

    with ThreadPoolExecutor(5) as pool:
        rows = list(pool.map(one, records))
    return dict(name=name, **meta, scores=rows)


def table(paths, output):
    records, *results = read_log(paths[0])
    for path in paths[1:]:
        header, *rows = read_log(path)
        if header != records:
            raise ValueError("Different input manifests")
        results.extend(rows)
    data = {r["name"]: [{k: s[k] for k in ("si_sdr", "snr", "pause_dbfs")}
                         for s in r["scores"]] for r in results}
    with output.open("x") as f:
        writer = None
        for ref in ("best", *VI):
            for system, rows in data.items():
                summary = summarize(records["cases"], rows, data[ref])
                for group, stats in summary.items():
                    for metric, values in stats.items():
                        if values is None:
                            continue
                        line = dict(reference=ref, system=system, group=group, metric=metric, **values)
                        if writer is None:
                            writer = csv.DictWriter(f, line, lineterminator="\n")
                            writer.writeheader()
                        writer.writerow(line)


def measure(folder, output, models):
    records = json.loads((folder/"cases.json").read_text())
    for i, record in enumerate(records):
        pair = np.stack([np.fromfile(folder/f"{i}-{c}.pcm", "<i2") for c in ("clean", "mix")], 1)
        if record["index"] != i or hashlib.sha256(pair.tobytes()).hexdigest() != record["sha256"]:
            raise ValueError(f"Input mismatch {i}")
    with output.open("x") as log:
        print(json.dumps(dict(cli=digest(CLI), cases=records)), file=log)
        for name, path in models.items():
            result = score(folder, records, name, path)
            print(json.dumps(result, allow_nan=False), file=log, flush=True)
            mixed = result["scores"][:72]
            print(name, *[np.mean([r[k] for r in mixed if r[k] is not None])
                          for k in ("si_sdr", "snr", "pause_dbfs")], flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("systems", nargs="+")
    args = parser.parse_args()
    paths = {name: BASES[name] if name in BASES else None for name in args.systems}
    measure(args.folder, args.output, paths)
