"""Measure the optional local Voice Isolator on the existing platform fixture."""
import hashlib
import json
from pathlib import Path
import resource
from statistics import median
import sys
from time import perf_counter

import numpy as np
import onnxruntime as ort

from isolator import BLOCK_FRAMES, CACHE, HASHES, REVISION, load_model


def main(source):
    root = Path(__file__).resolve().parents[2]
    reference = json.loads((root / "docs/benchmarks/platforms.json").read_text())
    raw = Path(source).read_bytes()
    if hashlib.sha256(raw).hexdigest() != reference["inputSha256"]:
        raise ValueError("Expected the noisy p257_001 clip in 48 kHz f32le")
    samples = np.frombuffer(raw, dtype="<f4")
    model = load_model(len(samples), threads=1)
    times = []
    for run in range(4):
        start = perf_counter()
        output = model.isolate(samples, block_frames=BLOCK_FRAMES)
        elapsed = round((perf_counter() - start) * 1000, 3)
        if output.shape != samples.shape or not np.isfinite(output).all() or not np.any(output):
            raise ValueError("Invalid model output")
        if run:
            times.append(elapsed)
        print(run, elapsed, "ms", file=sys.stderr, flush=True)

    cpu = Path("/proc/cpuinfo").read_text().split("model name")[1].splitlines()[0].split(":")[1].strip()
    report = {key: reference[key] for key in ("clip", "inputSha256", "rate", "frames")}
    report.update(cpu=cpu, runtime=ort.__version__, threads=1, blockFrames=BLOCK_FRAMES,
                  revision=REVISION, modelSha256=HASHES["fp16/model.onnx"],
                  bytes=(CACHE / "model.onnx").stat().st_size,
                  ms=times, medianMs=median(times),
                  peakKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main(sys.argv[1])
