# Local speech and room measurements

[Dashboard](https://nglmercer.github.io/nnnoiseless/comparison.html#frontier) · [Chart definitions](../comparison.md) · [Aggregate data](../../web/src/comparison/studio.json)

## VoiceBank–DEMAND p257

We processed the same 431 pairs for each model on an AMD BC-250. Each file has
equal weight. The mean input SI-SDR is 8.39 dB. The JSON files contain scores
by recording ID, rounded to six decimal places. No recordings are included.

Each [paired result](bands/) maps the recording ID to two scores in dB,
`[48 kHz, 16 kHz]`. The first compares the engine output and the clean
recording at the original rate. The second resamples both signals with
SciPy `resample_poly(1, 3)` before scoring. This isolates the effect of
bandwidth on the comparison. Every engine processes the same 48 kHz input.
Hush converts to 16 kHz internally and returns to 48 kHz. The older
single-band reports for small, base, tiny and RNNoise are regression checks.

A win means a strictly higher per-file SI-SDR than RNNoise at the selected
bandwidth before rounding the displayed means. For example, Hush beats
RNNoise on 245 of 431 recordings at 48 kHz. Its median paired change is
+0.47 dB, but larger losses on some files bring its mean change to −0.33 dB.

The [VoiceBank–DEMAND corpus](https://doi.org/10.7488/ds/2117) is credited to
Cassia Valentini-Botinhao. We used the [48 kHz test archive](https://www.kaggle.com/datasets/quanninhhoang/voicebank-demand)
and checked every pair against the IDs and input SI-SDR in the
[published manifest](https://github.com/hernan-lc/fastenhancer-students/blob/ce43457df4972d99a1b379c1e97b5c6000712c89/docs/strict-p257.json)
within 0.002 dB. One speaker cannot establish performance across languages.

Rust runs RNNoise and Hush. The upstream streaming helper runs the nine
pinned FastEnhancer graphs on ONNX Runtime CPU. Each file uses mono float32,
fresh state, delay compensation and a flushed tail. Scores use
zero-mean SI-SDR after compensating the known algorithmic delay. The
upstream report mentions per-file cross-correlation. We apply no extra
delay search. As a cross-check, every 43rd recording starting at index
zero (11 files) reproduced the published tono9 score to 0.01 dB.
The Xeon reference retains the six published means and four earlier local
scores. The i10 paired scores and room measurements come instead from an
Intel Xeon Platinum 8259CL at 2.50 GHz running ONNX Runtime 1.32.0 with one
thread per stream; its ONNX weights are byte-identical to the
[fastenhancer-students v1.5.0 release](https://github.com/hernan-lc/fastenhancer-students/releases/tag/v1.5.0),
with the streaming helper pinned at commit ce43457df4972d99a1b379c1e97b5c6000712c89.
The same procedure reproduced the published tono9 mean on that machine
before measuring i10. The default RNNoise file contains 87,521 bytes including six
three-byte layer headers. Local model sizes use decimal MB.

## Native Rust and WebAssembly

[Raw measurements](platforms.json) cover a noisy 2.22 s p257_001 excerpt
(106,539 samples at 48 kHz). Every model, including i10, was timed in one
session on an Intel Xeon Platinum 8259CL at 2.50 GHz: each engine runs in a
fresh native process and a fresh headless Chromium instance on Linux. One
warm-up and three timed runs use the same in-memory samples. Throughput is
the clip duration divided by median elapsed time. Inference runs on CPU with
one thread per stream. Browser scheduling and compilation can use other cores.
Earlier runs used an AMD BC-250; the platforms were re-measured together on
the Xeon so that every row is comparable within one machine and one session,
and the dashboard labels were updated to match. The timing excerpt is
byte-identical across models within a run but is not the original archive
member (its SHA-256 differs from the VoiceBank-derived fixture); timing is
insensitive to clip content because no model has data-dependent control flow.
The i10 browser figure exercises the production worker, which runs the
hand-written WebAssembly engine with the ONNX Runtime fallback; the rest run
ONNX Runtime Web. Use the individual timings to inspect variability. CPU load
can change the ranking of models with similar speeds.

- Timers exclude downloads, file I/O, decoding and playback. FastEnhancer
  uses an initialized ONNX session and includes frame processing and flush.
  Each browser render starts a new production worker as in the demo.
  RNNoise and Hush use the buffer APIs. Hush includes model initialization
  from bytes and both sample rate conversions on each call.
- Peak RSS is Linux `VmHWM` for the native process or the highest renderer
  peak in the isolated browser instance. It includes runtime overhead and
  test buffers. Browser totals also include processes outside this figure.
- The quality measurements above are shared by both views. We compare every
  browser render of the timing clip to Rust and reject a length mismatch,
  nonfinite samples or peak absolute error of 0.001 or more on normalized PCM.
- Algorithmic delays are model specifications, rounded to milliseconds.
  [Hush](../../hush/src/lib.rs) reports 20 ms algorithmic delay and compensates
  a 10 ms synthesis offset. Timing one clip cannot predict microphone latency
  or guarantee uninterrupted real-time operation. Repeat on the target device.

## Voice Isolator overlay

The [separate timing report](../../web/src/comparison/isolator.json) uses
the same SHA-256 checked p257_001 input. The FP16 export runs on one
CPU thread in ONNX Runtime 1.32.0 through the pinned Python streaming
helper with 48-frame blocks. Each run has fresh state and includes the
final flush. We warm up once and exclude model loading and file I/O.
On the AMD BC-250 the three runs took 45.292, 42.729 and 43.693 seconds.
The median corresponds to 0.051× real time. The peak RSS includes Python
and ONNX Runtime. The interactive studio allows more threads.

The 18.12 dB score comes from the [published comparison](../../web/src/comparison/students.json)
for the teacher across 431 files. The local timing run does not verify
that mean for the FP16 export. This point is shown for context on the
48 kHz chart. Neither its throughput nor its fidelity is used to rank
the Rust or WebAssembly engines. The original Xeon chart keeps its own
throughput and room scores.

To repeat the timing after downloading the archive in the reproduction
steps below, run these commands from the repository root.

```sh
(cd web && npm run setup:isolator)
PYTHONPATH=benchmarks python - "$work" <<'PYTHON'
from pathlib import Path
import sys
from zipfile import ZipFile
from studio import pairs

folder = Path(sys.argv[1])
with ZipFile(folder / 'test.zip') as archive:
    _, _, noisy = next(pairs(archive, folder / 'students'))
    noisy.tofile(folder / 'input.f32')
PYTHON
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 .cache/voice-isolator/venv/bin/python -B \
  web/local/benchmark.py "$work/input.f32" > "$work/isolator.json"
```

## Local room test

The original room test inputs were unavailable. We ran an independent
diagnostic on all 11 engines. Compare these results only with other rows in
the local room table. Voice Isolator appears in the published room table.
The two tables use different recordings, impulse responses and sample counts.

- Each `*-room.json` contains 12 cases, each with three 2.6-second inputs.
  In manifest order, take the first 12 recordings long enough with RMS in
  the last 50 ms of the two-second excerpt at least half the excerpt RMS.
  Apply a 5 ms fade, normalize speech RMS to 0.08 and append 600 ms of silence.
- Simulate a direct path and diffuse reflections with a 5 ms gap, seed
  93161215 and decay times of 0.3 to 0.9 seconds. The noisy variant adds
  the paired noisy-minus-clean residual at −5 through +20 dB SNR. A shared
  gain caps all three inputs at 0.95 peak.
- Score clean speech with SI-SDR. Measure RMS 100–500 ms after speech ends
  in the room-only output for late echo, and the noisy output for pauses.
  Lower RMS can also reflect stronger suppression of speech.
- Score room-only output with [Microsoft DNSMOS P.835](https://github.com/microsoft/DNS-Challenge/blob/785ab12275d5cf9341c5e946b0eee9f8825ece3b/DNSMOS/dnsmos_local.py).
  Resample to 16 kHz, repeat four times and calibrate SIG and OVRL on the
  first 9.01 seconds. These are predictions on repeated short clips.
- Average per-case scores equally. Sum output samples with absolute value
  at least one across all 36 renders per model before PCM conversion.

## Reproduce

Run from the repository root on Linux with Python 3.14, Rust and the
[web build prerequisites](../../web/README.md).
The scripts verify the input archive, upstream scoring manifest, streaming
helper and DNSMOS model. Downloaded audio and models stay outside Git.

```sh
work=$(mktemp -d)
python -m venv "$work/venv"
. "$work/venv/bin/activate"
python -m pip install -r benchmarks/requirements.txt scipy==1.18.1
git clone https://github.com/hernan-lc/fastenhancer-students "$work/students"
git -C "$work/students" checkout ce43457df4972d99a1b379c1e97b5c6000712c89
curl -fL https://www.kaggle.com/api/v1/datasets/download/quanninhhoang/voicebank-demand -o "$work/test.zip"
curl -fL https://raw.githubusercontent.com/microsoft/DNS-Challenge/785ab12275d5cf9341c5e946b0eee9f8825ece3b/DNSMOS/DNSMOS/sig_bak_ovr.onnx -o "$work/dns.onnx"
cargo build --locked --release --manifest-path benchmarks/Cargo.toml
cargo build --release --locked -p nnnoiseless-hush --features fastenhancer --example platform_probe
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
export ORT_DYLIB_PATH="$(python -c 'import onnxruntime as ort, pathlib; print(next((pathlib.Path(ort.__file__).parent / "capi").glob("libonnxruntime.so.*")))')"
for model in tono9 sala75 mix90 medium-speech-v9 rts dry small base tiny RNNoise Hush; do
  python benchmarks/studio.py "$work/students" "$work/test.zip" "$model" "docs/benchmarks/bands/$model.json" --paired
  python benchmarks/studio.py "$work/students" "$work/test.zip" "$model" "docs/benchmarks/$model-room.json" --rooms "$work/dns.onnx"
done
(cd web && npm ci && npx playwright install chromium && npm run build)
python benchmarks/platforms.py "$work/students" "$work/test.zip" docs/benchmarks/platforms.json
python benchmarks/summarize_studio.py
```

To regenerate the dashboard data from checked-in scores alone, run
`python benchmarks/summarize_studio.py`. Refresh the README chart with
`npm run screenshot:readme` in `web/`.
