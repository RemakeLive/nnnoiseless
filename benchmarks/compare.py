"""Repeatable, no-microphone offline comparison of four 48 kHz denoisers."""
from __future__ import annotations

import argparse
from collections import defaultdict
from collections.abc import Callable
from datetime import datetime, timezone
import hashlib
import io
import json
import os
from pathlib import Path
import platform
import statistics
import subprocess
import tempfile
from time import perf_counter_ns

import numpy as np
import onnxruntime as ort
import pyarrow.parquet as pq
import soundfile as sf

RATE = 48_000
DATASET_URL = (
    "https://huggingface.co/datasets/hf-internal-testing/librispeech_asr_dummy/resolve/"
    "9bdb584900393a31cdaf379d9eab732d1f3370ac/clean/librispeech_asr_dummy-validation.parquet"
)
DATASET_SHA = "fd11276386797f22ccd59b7e6e438fea37681795e08e767d85c2d069fe8ddeb6"
RELEASE_URL = "https://github.com/RemakeLive/nnnoiseless/releases/tag/fastenhancer-students-48k-v1"
STUDENT_SHA = {
    "nano": "e1cbd1ee493dd5ee3a2168925b197769d8a287cc5bfd403a1961bf92769af81e",
    "base": "1875884b9643d5e41024cd108cf180a6223e7a499d3252f03fd9afa9d8ea703d",
    "mini": "02986810bd4ecfa0b1faf3d69cf874739068ab8579f6e8ebf0671cd102f0bf86",
    "large": "1eefebfee4f1f2ce1c8227649d2f4b2873e61323b7c03128cf44762cad828000",
}
NATIVE_SHA = "e6de5fbfadf7ec91d1b24d6a6ccfd0290cb4d8bf555c5eab3ce41506f67a58b1"
CLIPS = ("1272-128104-0000", "1272-128104-0001", "1272-128104-0002", "1272-128104-0003")
SCENARIOS = {
    "clean": "Clean speech",
    "fan": "Fan-like hum",
    "keyboard": "Keyboard-like clicks",
    "reverb": "Simulated room",
}
SINGLE_THREAD = 1
SEED = 20261213
CLIP_SECONDS = 2


def checked_sha(path: Path, expected: str) -> str:
    with path.open("rb") as stream:
        actual = hashlib.file_digest(stream, "sha256").hexdigest()
    if actual != expected:
        raise ValueError(f"SHA-256 mismatch for {path.name}: {actual}")
    return actual


def sisdr(reference: np.ndarray, candidate: np.ndarray) -> float | None:
    """Zero-mean SI-SDR; exact matches have infinite score, reported as null."""
    r, y = reference.astype(np.float64), candidate.astype(np.float64)
    r -= r.mean()
    y -= y.mean()
    power = np.dot(r, r)
    if power == 0:
        return None
    projected = r * (np.dot(y, r) / power)
    residual = y - projected
    a, b = np.dot(projected, projected), np.dot(residual, residual)
    return float(10 * np.log10(a / b)) if a > 0 and b > a * 1e-15 else None


def clean_clips(parquet: Path) -> dict[str, np.ndarray]:
    checked_sha(parquet, DATASET_SHA)
    table = pq.read_table(parquet, columns=["id", "audio"])
    result = {}
    for row in table.to_pylist():
        id_ = row["id"]
        if id_ not in CLIPS:
            continue
        with io.BytesIO(row["audio"]["bytes"]) as wav:
            source, sr = sf.read(wav, dtype="float32")
        if sr != 16_000 or source.ndim != 1 or len(source) < CLIP_SECONDS * sr:
            raise ValueError(f"unexpected input layout: {id_}")
        converted = subprocess.check_output(
            [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-threads", "1",
                "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
                "-ar", str(RATE), "-f", "f32le", "pipe:1",
            ],
            input=source.astype("<f4").tobytes(), timeout=30,
        )
        x = np.frombuffer(converted, dtype="<f4")[:RATE * CLIP_SECONDS].copy()
        if not len(x) or not np.isfinite(x).all():
            raise ValueError(f"invalid speech: {id_}")
        x *= 0.70 / np.max(np.abs(x))
        # Give the simulated RIR equal-length output without truncating its tail.
        result[id_] = np.pad(x, (0, RATE // 4))
    if set(result) != set(CLIPS):
        raise ValueError("pinned speech rows missing")
    return {key: result[key] for key in CLIPS}


def inputs(clean: dict[str, np.ndarray]) -> dict[str, dict[str, np.ndarray]]:
    cases: dict[str, dict[str, np.ndarray]] = {key: {} for key in SCENARIOS}
    for index, (clip, ref) in enumerate(clean.items()):
        rng = np.random.default_rng(SEED + index)
        t = np.arange(len(ref)) / RATE
        white = rng.normal(size=len(ref))
        kernel = np.hanning(173)
        low = np.convolve(white, kernel / kernel.sum(), mode="same")
        fan = (
            np.sin(2 * np.pi * 110 * t)
            + 0.5 * np.sin(2 * np.pi * 220 * t)
            + 0.18 * np.sin(2 * np.pi * 330 * t)
            + 5.0 * low
        )
        keyboard = np.zeros(len(ref))
        burst = (np.arange(RATE // 40) / RATE).astype(float)
        for start in range(RATE // 3, len(ref) - len(burst), RATE // 4):
            ringing = np.sin(2 * np.pi * rng.uniform(750, 2400) * burst)
            keyboard[start:start + len(burst)] += (
                ringing + 0.8 * rng.normal(size=len(burst))
            ) * np.exp(-burst * 235.0)

        def add(noise: np.ndarray, snr: float) -> np.ndarray:
            scale = (np.linalg.norm(ref) / np.linalg.norm(noise)) * 10 ** (-snr / 20)
            return ref + noise * scale

        room = ref.copy()
        for ms, gain in [(27, 0.48), (49, -0.33), (83, 0.28), (107, 0.20), (151, -0.14), (201, 0.10)]:
            taps = RATE * ms // 1000
            room[taps:] += ref[:-taps] * gain

        for case, x in {"clean": ref, "fan": add(fan, 0.0),
                        "keyboard": add(keyboard, 5.0), "reverb": room}.items():
            # Keep mixtures below full scale. SI-SDR is insensitive to this scalar.
            cases[case][clip] = (x / max(1, float(np.max(np.abs(x))) / 0.95)).astype(np.float32)
    return cases


TimedOutput = tuple[np.ndarray, float, list[float] | np.ndarray, int, int]
TimedModel = Callable[[np.ndarray], TimedOutput]


def native(binary: Path, directory: Path) -> TimedModel:
    src, dst = (directory / n for n in ("input.f32le", "output.f32le"))

    def run(x: np.ndarray) -> TimedOutput:
        x.astype("<f4").tofile(src)
        raw = subprocess.check_output([binary, src, dst], text=True, timeout=60)
        header, *samples = raw.splitlines()
        ns, hop, delay = map(int, header.split())
        measured = np.asarray(samples, dtype=np.float64) / 1e6
        return np.fromfile(dst, dtype="<f4"), ns / 1e6, measured, hop, delay
    return run


def student_path(weights: Path, name: str) -> Path:
    """Accept current filenames and the original published bundle."""
    graph = weights / f"{name}.onnx"
    if graph.exists():
        return graph
    archive_ids = json.loads(Path(__file__).with_name("archive-ids.json").read_text())
    return weights / f"{archive_ids.get(name, name)}.onnx"


def student(graph: Path, id_: str) -> TimedModel:
    checked_sha(graph, STUDENT_SHA[id_])
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = opts.inter_op_num_threads = SINGLE_THREAD
    session = ort.InferenceSession(str(graph), opts, providers=["CPUExecutionProvider"])
    ins, outs = session.get_inputs(), session.get_outputs()
    if len(ins) < 2 or len(ins) != len(outs):
        raise ValueError("expected waveform plus matching state tensors")
    if any(a.type != "tensor(float)" or a.shape != b.shape for a, b in zip(ins, outs)):
        raise ValueError("input/output state ABI mismatch")
    hop, delay = ins[0].shape[1], ins[1].shape[1]
    keys = [value.name for value in ins]
    zeros = [np.zeros(value.shape, dtype=np.float32) for value in ins[1:]]

    def run(x: np.ndarray) -> TimedOutput:
        length = len(x) + delay
        frames = np.pad(x, (0, delay + (-length % hop))).reshape(-1, 1, hop)
        by_frame = []
        output = np.empty_like(frames)
        cache = zeros
        start = perf_counter_ns()
        for index, chunk in enumerate(frames):
            feed = dict(zip(keys, (chunk, *cache), strict=True))
            t = perf_counter_ns()
            emitted, *cache = session.run(None, feed)
            by_frame.append((perf_counter_ns() - t) / 1e6)
            output[index] = emitted
        wall_ms = (perf_counter_ns() - start) / 1e6
        return output.ravel()[delay:length], wall_ms, by_frame, hop, delay
    return run


def average(values: list[float]) -> float | None:
    return round(statistics.mean(values), 6) if values else None


def measure(model: TimedModel, clean: dict[str, np.ndarray],
            cases: dict[str, dict[str, np.ndarray]], repeats: int) -> dict:

    rows = defaultdict(list)
    hops_ms = []
    hop, delay = 0, 0
    # Warm each runtime once. Native's model initialization and process overhead
    # are separately excluded by the probe timer, not subtracted from timings.
    model(next(iter(clean.values()))[:RATE // 2])
    for scenario, clips in cases.items():
        for clip, x in clips.items():
            durations = []
            first = None
            for _ in range(repeats):
                y, ms, hop_ms, hop, delay = model(x)
                if y.shape != x.shape or not np.isfinite(y).all():
                    raise ValueError(f"{scenario}: output length or finiteness mismatch")
                if first is None:
                    first = y.copy()
                elif not np.array_equal(first, y):
                    raise ValueError(f"{scenario}: output not deterministic")
                durations.append(ms)
                hops_ms.extend(hop_ms)
            assert first is not None
            rows[scenario].append(
                (statistics.median(durations), len(x), sisdr(clean[clip], x),
                 sisdr(clean[clip], first), float(np.max(np.abs(first))),
                 int(np.count_nonzero(np.abs(first) >= 1.0)))
            )
    out = []
    for scenario, data in rows.items():
        baseline = [r[2] for r in data if r[2] is not None]
        scores = [r[3] for r in data if r[3] is not None]
        deltas = [r[3] - r[2] for r in data if r[2] is not None and r[3] is not None]
        walls = [r[0] for r in data]
        ratios = [r[0] / (r[1] * 1000 / RATE) for r in data]
        out.append({
            "scenario": scenario, "clips": len(data),
            "elapsedMs": round(statistics.median(walls), 6),
            "rtf": round(statistics.median(ratios), 8),
            "clippedSamples": sum(r[5] for r in data), "peak": round(max(r[4] for r in data), 6),
            "inputSiSdrDb": average(baseline), "siSdrDb": average(scores),
            "deltaSiSdrDb": average(deltas),
        })
    return {
        "hopSamples": hop, "alignmentSamples": delay,
        "hopP50Ms": round(float(np.quantile(hops_ms, 0.50)), 6),
        "hopP99Ms": round(float(np.quantile(hops_ms, 0.99)), 6),
        "results": out,
    }


def main() -> None:
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--speech", type=Path, required=True, help="pinned LibriSpeech parquet")
    args.add_argument("--assets", type=Path, required=True, help="unpacked published model bundle")
    args.add_argument("--native", type=Path, required=True, help="compiled release native_probe")
    args.add_argument("--output", type=Path, required=True)
    args.add_argument("--repeats", type=int, default=3, choices=range(1, 11))
    ns = args.parse_args()
    weights = Path(__file__).resolve().parents[1] / "src" / "weights.rnn"
    checked_sha(weights, NATIVE_SHA)
    # Set OPENBLAS_NUM_THREADS=1 and OMP_NUM_THREADS=1 before startup for
    # single-threaded metrics and preprocessing.
    clean = clean_clips(ns.speech)
    cases = inputs(clean)
    timings = []
    started = perf_counter_ns()
    load_start = os.getloadavg()
    with tempfile.TemporaryDirectory(prefix="denoise-compare-") as tmp:
        specifications = [
            ("rnnoise", "RNNoise (native default)", lambda: native(ns.native.resolve(), Path(tmp)), NATIVE_SHA),
            *((key, key, lambda key=key: student(student_path(ns.assets / "weights", key), key), value)
              for key, value in STUDENT_SHA.items()),
        ]
        for key, label, factory, fingerprint in specifications:
            timings.append({"id": key, "label": label, "sha256": fingerprint,
                            **measure(factory(), clean, cases, ns.repeats)})
            print(f"Measured {label}", flush=True)
    cpu = next(
        (line.partition(":")[2].strip() for line in Path("/proc/cpuinfo").read_text().splitlines()
         if line.startswith("model name")),
        platform.processor() or platform.machine(),
    )
    output = {
        "schemaVersion": 1,
        "provenance": {
            "host": platform.freedesktop_os_release().get("PRETTY_NAME", platform.system()),
            "cpu": cpu, "platform": platform.machine(),
            "cpuAffinity": sorted(os.sched_getaffinity(0)),
            "loadAverageStart": [round(value, 2) for value in load_start],
            "loadAverageEnd": [round(value, 2) for value in os.getloadavg()],
            "benchmarkSeconds": round((perf_counter_ns() - started) / 1e9, 3),
            "generated_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "corpus": "LibriSpeech dev-clean excerpt (four two-second utterance excerpts, one speaker)",
            "license": "CC BY 4.0", "licenseUrl": "https://www.openslr.org/12",
            "inputUrl": DATASET_URL, "inputSha256": DATASET_SHA, "sourceClipIds": list(clean),
            "modelReleaseUrl": RELEASE_URL,
            "workload": "Human-read English speech with simulated acoustics",
            "notes": "Native release inference and ONNX Runtime CPU (one thread); no microphone, device I/O or listening panel.",
            "onnxRuntime": ort.__version__, "numpy": np.__version__,
            "python": platform.python_version(),
            "ffmpeg": subprocess.check_output(["ffmpeg", "-version"], text=True, timeout=10).splitlines()[0],
            "nativeProbeSha256": hashlib.sha256(ns.native.read_bytes()).hexdigest(),
            "clipSeconds": CLIP_SECONDS, "clipTailSamples": RATE // 4,
            "sampleSeconds": round(sum(map(len, clean.values())) / RATE, 5),
        },
        "sampleRate": RATE, "repeats": ns.repeats, "seed": SEED,
        "scenarios": [{"id": key, "label": value} for key, value in SCENARIOS.items()],
        "models": timings,
        "limitations": [
            "One recorded speaker; fan-like noise, keyboard-like clicks and room echoes are simulated, not hardware recordings.",
            "SI-SDR measures similarity to dry speech, not listening preference. Clean input has no finite baseline; its delta is omitted.",
            "Clip time is median across clips of the median of repeated offline processing loops; RTF is clip processing time divided by clip duration.",
            "Per-hop values time inference calls and include language/runtime overhead, not input/output device scheduling.",
            "Algorithmic alignment delay is not measured end-to-end microphone latency.",
            "Clipping counts pre-PCM samples at or above full scale once per clip, before export.",
            "Shared desktop under other workloads; these timings are indicative, not an idle-host throughput baseline.",
            "No acoustic ranking across different corpora; training-data overlap was not assessed.",
        ],
    }
    ns.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        dir=ns.output.parent, prefix=".bc250-", suffix=".tmp", delete=False,
        mode="w", encoding="utf-8",
    ) as stream:
        staged = Path(stream.name)
        try:
            stream.write(json.dumps(output, indent=2, allow_nan=False) + "\n")
            stream.close()
            staged.replace(ns.output)
        finally:
            staged.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
