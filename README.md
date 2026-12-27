# nnnoiseless

Real-time speech denoising in Rust. The default RNNoise-style backend runs
on the CPU without the C RNNoise library. Use it from Rust, from the
WAV/PCM CLI, or in the browser through WebAssembly (see the sibling
`nnnoiseless-apps` repo for the browser demo).

[![CI](https://github.com/RemakeLive/nnnoiseless/actions/workflows/ci.yml/badge.svg)](https://github.com/RemakeLive/nnnoiseless/actions/workflows/ci.yml)

## Quick start

```sh
cargo run --locked --release -- input.wav output.wav
```

The CLI defaults to the original model and writes 48 kHz, 16-bit audio.
For Rust integration, PCM input, and denoising controls, start with the
[Rust and CLI guide](docs/usage.md).

## Backends and models

- **RNNoise family (default)** — `DenoiseState`, 48 kHz frame-exact API,
  plus `fast` / `balanced` / `best` CLI presets shipped in `src/presets/`.
  See the [model catalog](docs/models.md).
- **FastEnhancer Students (opt-in)** — ONNX Runtime inference behind the
  `fastenhancer` feature; supply the model files yourself. See
  [FastEnhancer backend](docs/fastenhancer.md).
- **Fixed-plan engine (opt-in)** — pure-Rust graph kernels behind the
  `engine` feature, and the `wasm` feature for JavaScript/WebAssembly
  bindings. See [engine](docs/engine.md) and [architecture](docs/architecture.md).

A microphone example is included:

```sh
cargo run --release --example mic_denoise --features mic-example -- 5 recorded.wav denoised.wav
```

## Related repositories

This crate is one of three repositories split from the original monorepo:

- [nnnoiseless-training](https://github.com/RemakeLive/nnnoiseless-training) — native training, model lineage, distillation provenance and evaluation (Apache-2.0 code).
- [nnnoiseless-apps](https://github.com/RemakeLive/nnnoiseless-apps) — web demo, `denoise-tray`, desktop GUI and benchmarks (MIT code).
- [FastEnhancer student weights and research](https://github.com/nglmercer/fastenhancer-students) — the separate ONNX family, trained with Inworld Voice Isolator as teacher.

## Documentation

- [Documentation index](docs/README.md)
- [Rust and CLI usage](docs/usage.md)
- [Architecture](docs/architecture.md)
- [Development checks](docs/development.md)

## Licensing

The Rust crate is BSD-3-Clause (see [COPYING](COPYING), upstream notices
intact). FastEnhancer student models are distributed separately by their
authors; the native preset weights in `src/presets/` have no redistribution
license yet (see the [license map](docs/models.md#license-map)). Please
retain the [NOTICE](NOTICE) for credit.
