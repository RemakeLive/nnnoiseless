# nnnoiseless

Real-time speech denoising in Rust. The default RNNoise-style backend runs
on the CPU without the C RNNoise library. Use it from Rust, from the
WAV/PCM CLI, or in the browser through WebAssembly.

[![CI](https://github.com/RemakeLive/nnnoiseless/actions/workflows/web.yml/badge.svg)](https://github.com/RemakeLive/nnnoiseless/actions/workflows/web.yml)

[Open the audio studio](https://remakelive.github.io/nnnoiseless/) ·
[Try FastEnhancer large](https://remakelive.github.io/nnnoiseless/?engine=large) ·
[Compare models](https://remakelive.github.io/nnnoiseless/comparison.html)

## Quick start

From a checkout of this repository:

```sh
cargo run --locked --release -- input.wav output.wav
```

The CLI defaults to the original model and writes 48 kHz, 16-bit audio.
For Rust integration, PCM input, and denoising controls, start with the
[Rust and CLI guide](docs/usage.md).

## Model comparison

[![Speech fidelity versus Xeon processing time for four FastEnhancer students and Voice Isolator, with RNNoise hidden by default, in the nnnoiseless comparison dashboard.](docs/assets/model-comparison.png)](https://remakelive.github.io/nnnoiseless/comparison.html#frontier)

Compare [the benchmarks](docs/benchmarks/README.md) at 48 kHz or in a
shared 16 kHz band. Switch between native Rust and Chromium WebAssembly
to see speed and peak memory on the same BC-250.
Read the [benchmark methodology](docs/comparison.md) or listen to the
[same recording through different engines](https://remakelive.github.io/nnnoiseless/).
The studio includes 27 recordings in nine languages, [four recorded backgrounds](docs/noise-scenes.md),
local file processing and live microphone monitoring. Listen to the noise
on its own or [share a repeatable mix](https://remakelive.github.io/nnnoiseless/?voice=es-mx&scene=traffic&mix=recorded&snr=6&seed=732).
Select a FastEnhancer preset to load the model automatically.
Both pages start in English and support [nine interface languages](docs/i18n.md).
For file processing on a local CPU, [set up Voice Isolator](web/README.md#local-voice-isolator).

See the [Krisp Voice Isolation Benchmark](docs/benchmarks/krisp.md) for transcription accuracy across 265 recordings.

The FastEnhancer lineup includes **nano**, **mini**, **base** and **large**.
Start with large for noisy speech or nano for the lowest CPU use.
The optional rb50 and rc05 research presets target competing voices.
The [optional native ONNX backend](docs/fastenhancer.md) uses the same
[model files](web/public/models) as the studio.

## On Linux: denoise-tray

[![denoise-tray, the Linux tray app, on its General tab: system-default microphone, rnnoise model, Start button and gain slider.](docs/assets/denoise-tray.png)](app/README.md)

`denoise-tray` is a PipeWire desktop app for calls: it publishes a denoised
virtual microphone and independent virtual outputs (with monitoring) that any
call application can select, with up to six slots, a live output meter, and a
−6 to +6 dB gain slider. All five models (RNNoise and the four FastEnhancer
students) run embedded in Rust — no external runtime or model files needed.

Download the Linux build from the
[denoise-tray v0.3 release](https://github.com/RemakeLive/nnnoiseless/releases/tag/denoise-tray-v0.3),
or build from source with `cargo build --release -p denoise-tray`. See the
[denoise-tray guide](app/README.md) for setup, devices, and verification.

## Explore

- [Documentation index](docs/README.md): usage, development, and research.
- [Model catalog](docs/models.md): native RNNoise presets
  and the [optional FastEnhancer Students backend](docs/fastenhancer.md).
- [Browser guide](web/README.md) for building, testing and publishing the demo.
- [Linux tray app](app/README.md): PipeWire virtual microphone and outputs for calls.

## Licensing

Code (Linux tray app, web app, scripts) is MIT and training code is
Apache-2.0 — © 2026 nglmercer (RemakeLive); please retain the [NOTICE](NOTICE)
for credit. The Rust crate remains BSD-3-Clause ([COPYING](COPYING), upstream
notices intact), FastEnhancer student models trained by nglmercer are MIT, and
the native weights trained in this repository have no redistribution license
yet. The full per-asset map is in the [model catalog](docs/models.md#license-map).
