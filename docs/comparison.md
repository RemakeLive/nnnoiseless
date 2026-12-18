# Comparing 48 kHz denoisers

[Documentation index](README.md)

The [Comparison page](https://nglmercer.github.io/nnnoiseless/comparison.html#frontier)
opens on the Xeon reference for the studio's engines. Choose **Rust** or
**WebAssembly** for measured AMD BC-250 processing time, or **Xeon** for the
older reference including Voice Isolator. The [local report](benchmarks/README.md)
includes per-file scores, memory measurements and reproduction commands.

Open **Visible models** to search by name, family or size. Select several
models without closing the menu. **Show all** and **Hide all** apply to
the current chart, even when the search narrows the list. **Reset** restores
the starting selection. RNNoise starts hidden unless requested with
`?engine=rnnoise`.

Select a name in the colored legend to inspect that model. The Pareto line
and measurement bars follow the visible models. Switching metric, platform
or language preserves your filters. Open **All reported values**
to switch between five full tables, including the RNNoise baseline used to
count wins.

The chapter bar follows the section in view. Scrolling updates `section` in
the URL without filling browser history. Copy the address to share a view.
For example, `comparison.html?section=frontier&platform=wasm&score=narrow&model=small`
opens the 16 kHz speech comparison with small selected. The link also
preserves hidden models in `hide` and test bench choices in `condition` and
`metric`. Existing links such as `#frontier` still work.

**Watch tour** opens the comparison with English narration and subtitles
in the interface language. Choose a separate voice or subtitle track in
the player. Open `comparison.html?tour=wide&cut=tech&voice=en&sub=es&chapter=listen`
to hear ten FastEnhancer models and Inworld with Spanish subtitles.
Each sentence changes from noisy to filtered at the same point. The fan
recording and voice stay fixed within each language while the sentence changes. Use `cut=samples`
for just the eleven examples. The **FastEnhancer × Inworld** panel uses the
same utterance for each model so you can compare them directly. Its SI-SDR labels refer to the 431 p257 pairs, separately
from the two-second listening sample. The three compact scores are local.
The dry score comes from the older published validation. No Xeon time was
reported for dry. See the [video instructions](../web/README.md#narrated-tour-and-video-export)
to render the edits or regenerate the samples.

At 48 kHz both BC-250 views also show a hollow Voice Isolator marker. Its
horizontal position uses a separate [local ONNX CPU run](benchmarks/README.md#voice-isolator-overlay)
and its vertical position uses published speech fidelity. It is excluded
from both local Pareto rankings and the Rust and WebAssembly measurement
bars. The Xeon selector shows the original published comparison.

The first chart plots processing seconds per second of audio on a
logarithmic scale. Divide one by throughput to get this cost. Choose mean
p257 speech fidelity at 48 or 16 kHz, room DNSMOS SIG or room DNSMOS OVRL.
Lower costs lie to the left and better scores lie higher. A point is on
the Pareto frontier when no other model matches or beats it on both metrics
with at least one strict improvement. Each view uses only models tested
for that metric. The bar charts follow the platform selector.

The [local results](../web/src/comparison/studio.json) use one quality
evaluation across both runtimes. The [Xeon reference](../web/src/comparison/students.json)
uses six published p257 means and four locally measured means, an estimate
for RNNoise speed and a separate 48-room test. At its reported precision,
mix90 and v9 share a point. The published comparison of tono9 and Voice
Isolator uses the reference speeds (2.5× and 0.12×, about 21× apart).
The [paired p257 result](https://github.com/hernan-lc/fastenhancer-students/blob/39c341edfb2421464078110bf912e22dcb89bd4b/docs/strict-p257-tono9.json)
uses unrounded scores. DNSMOS percentages compare model scores, not
percentages of listeners. Select any model by keyboard or pointer and open
**All reported values** for the underlying data.

In the Test Bench, choose a condition and compare real-time factor,
output SI-SDR, or the change in SI-SDR relative to unprocessed input.
The speed-versus-quality plot shows both measurements for each model on
the same axes. Select a model to highlight its marker and zoom in when
nearby points overlap. Open **Exact measurements** or **Frame timing and alignment**
for the underlying values. Hop percentiles pool all conditions and timed
passes. The two legacy published charts use different test
sets and are shown separately.

The header shows the actual input and tono9 output from the English
[Phonon demo](../scripts/README-demo.md) with the [desk fan recording](noise-scenes.md) at +6 dB
SNR and default settings. **Listen** opens that same example. Playwright
exports the demo canvases as transparent PNGs, so browsing the dashboard
requires no inference, model weights or audio downloads. From `web/`,
run `npm run screenshot:waveforms` with the WASM packages built and Chromium
installed after changing the voice, noise synthesis, denoiser or rendering.
This example is independent of the benchmark data.

The optional animation respects the operating system's
reduced-motion preference. Tailwind is used only on the comparison page;
Anime.js loads separately and is not fetched when reduced motion is on.

```sh
cd web
npm ci
npm run dev
```

Open **`/comparison.html`** on the localhost address Vite prints.
The comparison has no WebAssembly, model download, microphone permission,
or server requirement beyond the Vite development server. The separate
listening demo needs the [WebAssembly build](../web/README.md). For a static
build of the entire demo, including the comparison page, use the same
browser-guide commands.

## What is measured

- **Published quality:** VoiceBank–DEMAND p257 has 431 examples with
  per-file SI-SDR. The internal reverberation report has 140 examples.
  The latter's late-tail RMS and full-scale sample counts describe only
  those test signals. Neither set provides a native RNNoise baseline.
- **Local speech and rooms** cover 431 p257 pairs and 12 synthetic room cases
  per engine across RNNoise and the four FastEnhancer presets in the dashboard.
- **Test bench quality:** The same four licensed speech excerpts and deterministic
  corruptions are passed to all four models. The recorded speech is real;
  the added fan/keyboard noise and reverberation are simulated. A small
  fixture is a diagnostic, not a population-level conclusion or a
  blinded listening test.
- **Local speed:** Wall time and real-time factor describe the measured
  in-memory workload. Hop measurements describe compute per invocation.
  Alignment delay is an algorithmic property. None includes
  microphone capture, device buffering, I/O, or playback scheduling.

The [model catalog](models.md) lists the formats and downloads.
The dashboard displays precomputed scores. Run the ONNX models in the
[audio studio](../web/README.md#engines) or via the [native Rust backend](fastenhancer.md).

## Decision gate for a TikTools integration

Keep the native default. First repeat the comparison with multiple
recordings and rooms, evaluate speech preservation at normal and low
input levels, and measure capture-to-playback delay on the actual target.
Then prototype the best candidate as an opt-in local audio path. Do not
treat the benchmark dashboard as a microphone backend or add a
dependency to TikTools before validating that path.

## Reproduce the local report

Use Linux, Rust, FFmpeg and a Python version supported by the pinned wheels.
The run below uses the public [LibriSpeech sample][speech] (CC BY 4.0) and
the published [FastEnhancer bundle][release]. It checks corpus and model
hashes before inference. The Python runner does not deserialize PyTorch
checkpoints and does not open a microphone.

```sh
python3 -m venv /tmp/nnnoiseless-comparison-venv
. /tmp/nnnoiseless-comparison-venv/bin/activate
python -m pip install -r benchmarks/requirements.txt
cargo build --locked --release --manifest-path benchmarks/Cargo.toml

# Replace the paths below with your downloaded parquet and extracted bundle.
# Pick an allowed logical CPU; the checked-in run used CPU 6.
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 \
taskset -c 6 python benchmarks/compare.py \
  --speech /path/to/librispeech_asr_dummy-validation.parquet \
  --assets /path/to/fastenhancer-students-48k-v1 \
  --native benchmarks/target/release/native_probe \
  --output web/src/comparison/bc250.json
```

The precomputed report is versioned so the dashboard also works without
running the benchmark. Record the machine and workload when regenerating
it, and do not compare runtimes from different systems as if they were a
controlled test. To regenerate the compact published summaries, pass the
pinned upstream evaluation JSON and README to
`python3 benchmarks/prepare-published.py EVALUATION_JSON UPSTREAM_README web/src/comparison/published.json`.

[speech]: https://huggingface.co/datasets/hf-internal-testing/librispeech_asr_dummy/resolve/9bdb584900393a31cdaf379d9eab732d1f3370ac/clean/librispeech_asr_dummy-validation.parquet
[release]: https://github.com/nglmercer/nnnoiseless/releases/tag/fastenhancer-students-48k-v1

## Update the README screenshot

Playwright captures the published chart directly from the comparison page
using Chromium, local fonts and the default speech metric. After changing
the data or the page, regenerate the PNG from the repository root.

```sh
cd web
npm ci
npx playwright install chromium
npm run screenshot:readme
```
