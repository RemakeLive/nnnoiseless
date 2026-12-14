"""Install or run a pinned, CPU-only Voice Isolator on mono 48 kHz f32le."""
import hashlib
import importlib.util
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import venv

BLOCK_FRAMES = 48
HOP = 480
CACHE = Path(__file__).resolve().parents[2] / ".cache" / "voice-isolator"
REPO = "https://huggingface.co/moonbox-dev/voice-isolator-realtime-ONNX/resolve/"
REVISION = "8035e2f264016717b8d10538780fd1e966749d90"
HASHES = {
    "fp16/model.onnx": "40e39ef5c9a761bdc3629bda545ab41649cb062e4c3c10898128b8ef0025d24d",
    "fp16/pipeline.py": "42cafebab42fb002abf307c76489faba693576c74e149887f0ca8d8adbe28778",
    "LICENSE": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
    "NOTICE": "762b8a4f9e56f55fa72fa4227020b90813a7992e3e70d407c7c0f70963b15d31",
}


def verify(path, expected):
    with path.open("rb") as file:
        if hashlib.file_digest(file, "sha256").hexdigest() != expected:
            raise ValueError(f"SHA-256 mismatch for {path}")


def install():
    CACHE.mkdir(parents=True, exist_ok=True)
    for name, expected in HASHES.items():
        target = CACHE / Path(name).name
        if target.exists():
            verify(target, expected)
            continue
        with tempfile.TemporaryDirectory(dir=CACHE) as folder:
            partial = Path(folder) / target.name
            subprocess.run(["curl", "-fL", "--retry", "3", "-o", partial,
                            f"{REPO}{REVISION}/{name}"], check=True)
            verify(partial, expected)
            partial.replace(target)
    python = CACHE / "venv/bin/python"
    if not python.exists():
        venv.create(CACHE / "venv", with_pip=True)
    subprocess.run([python, "-m", "pip", "install", "--only-binary=:all:",
                    "numpy==2.5.5", "onnxruntime==1.32.0"], check=True)
    print(f"Voice Isolator ready in {CACHE}")


def load_model(length, threads):
    import onnxruntime as ort

    for name in ("fp16/model.onnx", "fp16/pipeline.py"):
        verify(CACHE / Path(name).name, HASHES[name])
    spec = importlib.util.spec_from_file_location("pipeline", CACHE / "pipeline.py")
    pipeline = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pipeline)
    # The centered STFT produces one frame per hop plus a final flush frame.
    pipeline.CAPACITY = min(pipeline.CAPACITY, length // pipeline.HOP + 1)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = threads
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    return pipeline.VoiceIsolator(CACHE, session_options=opts)


def isolate(size):
    import numpy as np

    raw = sys.stdin.buffer.read(size)
    samples = np.frombuffer(raw, dtype="<f4")
    if len(raw) != size or not np.isfinite(samples).all():
        raise ValueError("Invalid audio input")

    model = load_model(len(samples), min(5, os.cpu_count() or 1))
    block = BLOCK_FRAMES
    stream = model.stream(block)
    step = block * HOP

    def emit(chunk):
        if not np.isfinite(chunk).all():
            raise ValueError("Invalid audio output")
        sys.stdout.buffer.write(chunk.astype("<f4", copy=False).tobytes())
        sys.stdout.buffer.flush()
        return len(chunk)

    count = 0
    for start in range(0, len(samples), step):
        count += emit(stream.push(samples[start:start + step]))
    count += emit(stream.flush())
    if count != len(samples):
        raise ValueError("Output duration changed")


if __name__ == "__main__":
    if sys.argv[1:] == ["--install"]:
        install()
    else:
        isolate(int(sys.argv[1]))
