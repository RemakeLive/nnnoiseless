# nnnoiseless

Real-time speech denoising in Rust. The default RNNoise-style backend runs
on the CPU without the C RNNoise library. Use it from Rust, from the
WAV/PCM CLI, or in the browser through WebAssembly.

## Quick start

From a checkout of this repository:

```sh
cargo run --locked --release -- input.wav output.wav
```

The CLI defaults to the original model and writes 48 kHz, 16-bit audio.
For Rust integration, PCM input, and denoising controls, start with the
[Rust and CLI guide](docs/usage.md).

## Model comparison

[![Two separate benchmarks: Speech v9 leads the published student speech scores, and RNNoise is fastest on the simulated fan test on the BC-250. Published speech scores do not include RNNoise.](docs/assets/model-comparison.svg)](docs/comparison.md)

See the [comparison guide](docs/comparison.md) for the interactive dashboard and methodology.

## Explore

- [Documentation index](docs/README.md): usage, development, and research.
- [Model catalog](docs/models.md): native RNNoise presets, optional Hush,
  and the [optional FastEnhancer Students backend](docs/fastenhancer.md).
- [Browser demo and comparison](web/README.md): try the denoiser or inspect model results.

The Rust crate is BSD-3-Clause ([COPYING](COPYING)). Model terms and
publication status are documented separately in the [model catalog](docs/models.md).
