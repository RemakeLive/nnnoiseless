"""Explore steeper gain sigmoids by rescaling only the i8 output layer."""
import argparse
from pathlib import Path

import torch

from model import Model
from waveform import sweep


@torch.no_grad()
def calibrate(folder, paths, scales):
    folder.mkdir(parents=True)
    for path in paths:
        for scale in scales:
            model = Model(path)
            for p in model.layers[4]:
                p.mul_(scale)
            dest = folder / f"{path.parent.name}-{path.stem}-{scale}.rnn"
            model.export(dest)
            yield dest


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("models", nargs="+", type=Path)
    parser.add_argument("--scales", nargs="+", type=float, default=[1.05, 1.1, 1.2])
    args = parser.parse_args()
    sweep(list(calibrate(args.folder, args.models, args.scales)), args.output)
