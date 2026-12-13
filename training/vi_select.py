"""Validation-only selection on exact CLI waveforms, followed by i8 parity checks."""
import argparse
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

import numpy as np
import torch

from calibrate import calibrate
from model import Model, parity
from suite import digest, prepare_suite
from vi_score import ROOT, read_log, score
from vi_train import OUT, STEPS

RUNS = ("control256", "vi256", "vi384", "vi512")


def stats(rows):
    def mean(key, subset):
        return np.mean([r[key] for r in subset if r[key] is not None])
    return dict(si=mean("si_sdr", rows[:72]), snr=mean("snr", rows[:72]),
                clean=mean("snr", rows[72:78]), noise=mean("pause_dbfs", rows[78:84]),
                pause=mean("pause_dbfs", rows[:72]))


def ranking(v, ref):
    # Combined mixed quality, with penalties for regressions beyond guard bands.
    return ((v["si"]+v["snr"])/2 - max(0, ref["clean"]-v["clean"]-.2)
            - .1*max(0, v["pause"]-ref["pause"]-1)
            - .1*max(0, v["noise"]-ref["noise"]-1))


def select(folder, name):
    header, *base = read_log(ROOT/"val-base.jsonl")
    records = header["cases"]
    if json.loads((folder/"cases.json").read_text()) != records:
        raise ValueError("Requires original validation set")
    ref = stats(next(r for r in base if r["name"] == "best")["scores"])
    run = OUT/name
    with (ROOT/f"{name}-sweep.jsonl").open("x") as log:
        def evaluate(path, step, scale):
            result = score(folder, records, name, path, diagnostic=False)
            summary = stats(result["scores"])
            rank = ranking(summary, ref)
            result.update(step=step, scale=scale, summary=summary, rank=rank)
            print(json.dumps(result, allow_nan=False), file=log, flush=True)
            print(name, step, scale, round(rank, 4), json.dumps(summary), flush=True)
            return result

        rows = [evaluate(run/f"step-{n}.rnn", n, 1.) for n in STEPS]
        first = max(rows, key=lambda r: r["rank"])
        source = Path(first["path"])
        for path in calibrate(run/"scales", [source], [1.1, 1.2]):
            rows.append(evaluate(path, first["step"], float(path.stem.split("-")[-1])))
        winner = max(rows, key=lambda r: r["rank"])
        shutil.copyfile(winner["path"], f"training/candidate-{name}.rnn")
        shutil.copyfile(source, ROOT/f"{name}-unscaled.rnn")
        shutil.copyfile(run/"train.jsonl", ROOT/f"{name}-train.jsonl")


def verify():
    from concurrent.futures import ThreadPoolExecutor

    with TemporaryDirectory() as tmp, ThreadPoolExecutor(5) as pool:
        folder = Path(tmp)
        records, rows = prepare_suite(folder, "val", pool)
        if records != read_log(ROOT/"val-base.jsonl")[0]["cases"]:
            raise ValueError("Inconsistent validation suite")

        def verify_one(name):
            selected = max(read_log(ROOT/f"{name}-sweep.jsonl"), key=lambda r: r["rank"])
            path = Path(f"training/candidate-{name}.rnn")
            rebuilt, = calibrate(folder/name, [ROOT/f"{name}-unscaled.rnn"], [selected["scale"]])
            if digest(path) != selected["sha256"] or path.read_bytes() != rebuilt.read_bytes():
                raise ValueError(f"Reconstruction failed for {name}")
            Model(path).export(rebuilt)
            if digest(rebuilt) != digest(path):
                raise ValueError(f"Roundtrip failed for {name}")
            check = parity(path, "val", rows, folder, folder/name)
            print(name, check, flush=True)
            # Preserve the actual scores used for selection, without rendering again.
            selected.update(path=str(path), parity=check)
            return selected

        results = list(pool.map(verify_one, RUNS))
        with (ROOT/"val-candidates.jsonl").open("x") as log:
            print(json.dumps(read_log(ROOT/"val-base.jsonl")[0]), file=log)
            for selected in results:
                print(json.dumps(selected, allow_nan=False), file=log)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("run", choices=(*RUNS, "verify"))
    parser.add_argument("folder", nargs="?", type=Path)
    args = parser.parse_args()
    torch.set_num_threads(1)
    if args.run == "verify":
        verify()
    else:
        select(args.folder, args.run)
