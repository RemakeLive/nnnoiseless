#!/usr/bin/env python3
"""Make chart data from the pinned FastEnhancer Students release; no audio."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import statistics

UPSTREAM = "https://github.com/hernan-lc/fastenhancer-students"
REVISION = "19170318047a4a26860a0024a7b76313d1b5bcc1"
VALIDATION_URL = f"{UPSTREAM}/releases/download/v1.0.0/strict-p257.json"
VALIDATION_SHA = "64723e667aeddc9029dd27db19b7b2af4f2a0ff7c2db027cea7c0fed5aa4b04b"
README_URL = f"{UPSTREAM}/blob/{REVISION}/README.md"
README_SHA = "e0311e7cfac8e870ea718d24260ffd9cb375823c2ad907c04f2662b7136361f9"
STUDENTS = {
    "input": "Noisy input",
    "v9": "Medium Speech v9",
    "vi": "Voice Isolator (streaming)",
    "rts": "RTS",
    "dry": "Dry",
}
SOURCE_LABELS = {
    "Entrada": "input",
    "Speech v9": "v9",
    "Voice Isolator streaming": "vi",
    "RTS": "rts",
    "Seco (dry)": "dry",
}


def pinned_text(path, expected):
    data = path.read_bytes()
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f"{path}: SHA-256 {actual} does not match {expected}")
    return data.decode("utf-8")


def percentile(values, fraction):
    pos = (len(values) - 1) * fraction
    low, high = math.floor(pos), math.ceil(pos)
    return values[low] + (values[high] - values[low]) * (pos - low)


def validation(raw):
    rows, summary = raw["rows"], raw["summary"]
    n = len(rows)
    if n != 431 or len({row["file"] for row in rows}) != n:
        raise ValueError("expected 431 distinct p257 evaluation files")

    chart_rows = []
    for key, label in STUDENTS.items():
        values = sorted(row[key] for row in rows)
        result = summary[key]
        checks = (statistics.mean(values), percentile(values, 0.05), statistics.median(values))
        fields = ("mean", "p5", "median")
        if result["n"] != n or not all(
            math.isclose(result[field], computed, abs_tol=0.00051, rel_tol=0)
            for field, computed in zip(fields, checks)
        ):
            raise ValueError(f"{key}: published summary differs from the per-file rows")
        chart_rows.append({"id": key, "label": label, **{f: result[f] for f in fields}})

    pair = summary["deltas"]["vi-v9"]
    observed = [row["v9"] - row["vi"] for row in rows]
    if not math.isclose(-pair["mean"], statistics.mean(observed), abs_tol=0.00051, rel_tol=0):
        raise ValueError("paired mean differs from the per-file rows")
    return {
        "source": VALIDATION_URL,
        "sha256": VALIDATION_SHA,
        "clips": n,
        "rows": chart_rows,
        "pairedV9VsVoiceIsolator": {
            "mean": -pair["mean"],
            "ci95": [-pair["ci95"][1], -pair["ci95"][0]],
            "wins": sum(value > 0 for value in observed),
            "clips": n,
        },
    }


def numeric(cell):
    raw = cell.replace("dB", "").strip()
    return None if raw == "—" else float(raw.replace(",", "."))


def reverberation(readme):
    table = readme.split("### Banco interno de reverberación (140 casos, corpus v2)", 1)[1]
    table = table.split("### ", 1)[0]
    chart_rows = []
    for line in table.splitlines():
        if not line.startswith("|"):
            continue
        name, tail, gain, sisdr, clipped = (
            cell.replace("**", "").strip() for cell in line.strip("|").split("|")
        )
        if name not in SOURCE_LABELS:
            continue
        key = SOURCE_LABELS[name]
        chart_rows.append({
            "id": key,
            "label": STUDENTS[key],
            "tailRms": numeric(tail),
            "dryGain": numeric(gain),
            "cleanSisdR": numeric(sisdr),
            "clipped": int(clipped),
        })
    if len(chart_rows) != len(STUDENTS) or {row["id"] for row in chart_rows} != set(STUDENTS):
        raise ValueError("internal reverb table has unexpected systems")
    return {
        "source": f"{README_URL}#banco-interno-de-reverberación-140-casos-corpus-v2",
        "cases": 140,
        "rows": chart_rows,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("validation", type=Path, help="pinned strict-p257.json")
    parser.add_argument("readme", type=Path, help="upstream README.md at the pinned commit")
    parser.add_argument("output", type=Path, help="destination for chart-ready JSON")
    args = parser.parse_args()
    report = {
        "validation": validation(json.loads(pinned_text(args.validation, VALIDATION_SHA))),
        "reverberation": reverberation(pinned_text(args.readme, README_SHA)),
    }
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
