"""Recreate the Spanish report rows from the six unmodified benchmark logs."""
import csv
from pathlib import Path
from statistics import median
import sys


def read(path):
    with path.open() as f:
        lines = f.readlines()
    checks = {}
    for line in lines:
        if line.startswith("# check="):
            fields = dict(token.split("=") for token in line.split()[1:])
            checks[fields["check"]] = (int(fields["outputs"]), float(fields["max"]), float(fields["mae"]))
    samples = {}
    for row in csv.DictReader(line for line in lines if not line.startswith("#")):
        key = row["mode"], int(row["streams"])
        assert int(row["frames"]) == 128
        runs = samples.setdefault(key, [])
        assert int(row["round"]) == len(runs)
        assert bool(row["parallel_ns"]) == (key[1] > 1)
        runs.append([int(row[k]) for k in ("cpu_ns", "parallel_ns", "gpu_ns") if row[k]])
    assert list(samples) == [("offline", b) for b in (1, 8, 32, 128)] + [("stream", 1)]
    for (mode, b), rows in samples.items():
        assert len(rows) == 15
        assert checks[f"{mode}-{b}-round0"] == checks[f"{mode}-{b}-round17"]
    return samples, checks


def table_row(*cells):
    def localize(value):
        s = str(value)
        return s.translate(str.maketrans(".,", ",.")) if s[:1].isdigit() else s

    print("| " + " | ".join(map(localize, cells)) + " |")


def scientific(x):
    mantissa, exponent = f"{x:.4e}".split("e")
    exp = str(int(exponent)).translate(str.maketrans("-0123456789", "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"))
    return f"{mantissa} × 10{exp}"


def summarize(paths, name, version):
    data, checks = zip(*(read(p) for p in paths))
    assert all(c == checks[0] for c in checks)
    for mode, b in data[0]:
        trials = [d[mode, b] for d in data]
        # Milliseconds per batch, or microseconds per synchronized frame.
        scale = 128_000 if mode == "stream" else 1_000_000
        values = [median(v) / scale for v in zip(*(row for run in trials for row in run))]
        cpu, reference, gpu = values[0], values[-2], values[-1]
        if mode == "stream":
            table_row(name, f"{cpu:.3f}", f"{gpu:.3f}", f"{offline_us:.3f}",
                      f"{gpu-offline_us:.3f}", f"{gpu/cpu:.2f}×")
            continue
        if b == 1:
            offline_us = gpu * 1000 / 128
        ratios = []
        for run in trials:
            *cpus, device = map(median, zip(*run))
            ratios.append(cpus[-1] / device)
        table_row(name, b, f"{cpu:.3f}", f"{reference:.3f}" if b > 1 else "—",
                  f"{gpu:.3f}", f"{cpu/gpu:.2f}", f"{reference/gpu:.2f}",
                  f"{min(ratios):.2f}–{max(ratios):.2f}")
    for case, label in [("full", "secuencias completas"), ("offline-128-round17", "B=128"),
                        ("stream-1-round17", "mono por trama")]:
        n, maximum, mean = checks[0][case]
        table_row(f"{name} {version}, {label}", f"{n:,}", scientific(maximum), scientific(mean))


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    for model, name, version in [("base", "Base", "v1"), ("large", "Grande", "v2")]:
        summarize([folder / f"{model}-{i}.csv" for i in range(1, 4)], name, version)
