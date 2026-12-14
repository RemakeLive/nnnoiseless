"""Generate deterministic Float32 fixtures with the pinned upstream reference."""
import argparse
from pathlib import Path
import sys

import numpy as np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("students", type=Path, help="FastEnhancer Students v1.3.0 checkout")
parser.add_argument("output", type=Path)
args = parser.parse_args()
sys.path.insert(0, str(args.students.resolve() / "scripts"))
from streaming import Stream

args.output.mkdir(parents=True, exist_ok=True)
n = 24_013
time = np.arange(n, dtype=np.float64) / 48_000
envelope = (1.0 - np.cos(2 * np.pi * 4.5 * time)) * 0.5
signal = (0.23 * np.sin(2 * np.pi * 173 * time) +
          0.085 * np.sin(2 * np.pi * 519 * time)) * envelope
signal += 0.035 * np.random.default_rng(12).uniform(-1, 1, n)
samples = signal.astype("<f4")
samples.tofile(args.output / "input.f32")
for graph in sorted((args.students / "weights").glob("*.onnx")):
    stream = Stream(graph)
    result = stream(samples).astype("<f4")
    stream(samples[:17]).astype("<f4").tofile(args.output / (graph.stem + "-short.f32"))
    result.tofile(args.output / (graph.stem + ".f32"))
    print(graph.stem, len(result), f"peak {np.max(np.abs(result)):.6f}")
