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

## Explore

- [Documentation index](docs/README.md): usage, development, and research.
- [Model catalog](docs/models.md): native RNNoise presets, optional Hush,
  and the separately runnable 48 kHz FastEnhancer Students models.
- [Browser demo and comparison](web/README.md): try the denoiser or inspect model results.

The Rust crate is BSD-3-Clause ([COPYING](COPYING)). Model terms and
publication status are documented separately in the [model catalog](docs/models.md).
