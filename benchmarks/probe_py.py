"""Pure-python onnxruntime probe with the same interface as probe.py."""
from contextlib import contextmanager
from pathlib import Path
import sys
import time

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
# streaming.py lives in the fastenhancer-students repository. The caller
# verifies it by sha256 and adds it to sys.path before importing this module.


@contextmanager
def probe(name):
    from streaming import Stream
    graph = str(ROOT / 'web/public/models' / f'{name}.onnx')
    import onnxruntime as ort

    def run(samples):
        st = Stream(graph)
        x = samples.astype(np.float32)
        t0 = time.perf_counter()
        out = np.asarray(st(x), dtype=np.float32)
        if len(out) != len(x):
            out = np.resize(out, len(x))
        # probe.py yields elapsed milliseconds; match that interface.
        elapsed_ms = (time.perf_counter() - t0) * 1000
        if not np.isfinite(out).all():
            raise ValueError('Invalid output from ' + name)
        return out, elapsed_ms

    yield 0, run
