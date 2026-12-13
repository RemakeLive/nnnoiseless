"""Interleave release CLI runs on one CPU, using validation audio exclusively."""
import argparse
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import time

import numpy as np

from suite import BASE, CLI, digest
from waveform import validation


def benchmark(models, rounds):
    cpu = min(os.sched_getaffinity(0))
    os.sched_setaffinity(0, [cpu])
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        validation(folder)
        audio = folder / "joined.pcm"
        with audio.open("wb") as dest:
            for i in range(6):
                dest.write((folder / f"{i}-mix.pcm").read_bytes())

        def run(path):
            opts = [] if path == BASE else ["--model", path]
            out = folder / "out.pcm"
            start = time.perf_counter()
            proc = subprocess.run(["/usr/bin/time", "-f", "%M", CLI, *opts, audio, out],
                                  stderr=subprocess.PIPE, check=True)
            elapsed = time.perf_counter() - start
            if out.stat().st_size != audio.stat().st_size:
                raise ValueError("Unexpected output length")
            return dict(seconds=elapsed, rss_kib=int(proc.stderr))

        for path in models:
            run(path)
        samples = []
        for i in range(rounds):
            j = i % len(models)
            order = models[j:] + models[:j]
            samples.append({str(path): run(path) for path in order})
        stats = {}
        for path in models:
            stats[str(path)] = {}
            for key in ("seconds", "rss_kib"):
                a, b = [np.array([s[str(p)][key] for s in samples]) for p in (BASE, path)]
                stats[str(path)][key] = dict(mean=b.mean(), median=np.median(b),
                                             min=float(b.min()), max=float(b.max()),
                                             median_pct=100*(np.median(b)/np.median(a)-1),
                                             paired_pct=100*np.median(b/a-1))
        return dict(cpu=cpu, audio_seconds=audio.stat().st_size/96000,
                    sha256={str(p): digest(p) for p in [CLI, audio, *models]},
                    stats=stats, samples=samples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("models", nargs="+", type=Path)
    parser.add_argument("--rounds", type=int, default=10)
    args = parser.parse_args()
    with args.output.open("x") as log:
        result = benchmark([BASE, *args.models], args.rounds)
        json.dump(result, log, indent=2, allow_nan=False)
        print(json.dumps(result["stats"], indent=2))
