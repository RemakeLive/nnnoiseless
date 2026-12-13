"""Reconstruct the selected v2 file directly from the lowest validation checkpoint."""
import argparse
import json
from pathlib import Path

import torch

from model import Model

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("run", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    records = (json.loads(line) for line in (args.run / "metrics.jsonl").read_text().splitlines())
    best = min((r for r in records if "step" in r), key=lambda r: r["validation"])
    path = args.run / f"step-{best['step']}.pt"
    saved = torch.load(path, map_location="cpu", weights_only=True)
    if saved["validation"] != best["validation"] or saved["step"] != best["step"]:
        raise ValueError("Checkpoint does not match the metrics log")
    model = Model(descriptors=saved.get("descriptors"))
    model.load_state_dict(saved["model"])
    model.export(args.output)
    print(path, saved["validation"], "->", args.output)
