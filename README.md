# nnnoiseless

A Rust implementation of RNNoise-style speech denoising. The default library
runs on the CPU without the C RNNoise library or an FFI bridge. This repository
also includes a WAV/PCM CLI, a WebAssembly demo, optional Hush support, and
training tools for compatible RNNoise models.

## Quick start

From a checkout of this repository:

```sh
cargo run --locked --release -- input.wav output.wav
```

The CLI accepts WAV or interleaved, signed 16-bit little-endian PCM. It
resamples WAV input to 48 kHz if needed and writes 16-bit audio. WAV input
keeps its channel count. For raw input, pass its sample rate and channel count:

```sh
cargo run --locked --release -- \
  --sample-rate 48000 --channels 1 --wav-out input.raw output.wav
```

The default uses the original embedded model. Use `--preset balanced` to try
an experimental native preset, or `--model path/to/model.rnn` for an explicit
RNNoise model. These options are mutually exclusive. Use `--help` to see
attenuation, lookahead, channel linking, and experimental phase controls.

## Use the Rust library

Each native RNNoise call takes one mono frame of **480 samples at 48 kHz**.
Samples are `f32` on the signed 16-bit PCM scale, not normalized to −1…1.

```rust
use nnnoiseless::{DenoiseState, FRAME_SIZE};

let mut state = DenoiseState::new();
let input = [0.0f32; FRAME_SIZE];
let mut output = [0.0f32; FRAME_SIZE];

let speech_probability = state.process_frame(&mut output, &input);
assert!((0.0..=1.0).contains(&speech_probability));
```

Streaming output has at least one frame (10 ms) of algorithmic delay.
`latency_frames()` includes optional lookahead. For in-memory mono audio,
`denoise_offline` aligns the output with the input and preserves its length.
Use `MultiDenoiser` for linked multichannel gains and `Resampler` for other
sample rates. See the [Rust and CLI guide](docs/usage.md) for examples.

## Models and backends

| Family | Format | How to run it |
| --- | --- | --- |
| Native RNNoise | `.rnn` v1/v2 | Built-in Rust and CLI runtime at 48 kHz |
| Hush | DeepFilterNet ONNX archive | Optional `hush` backend at 16 kHz; supply the archive separately |
| FastEnhancer Students | Streaming `.onnx` and research `.pth` weights | Separate ONNX Runtime/PyTorch workflow at 48 kHz; not a `--model` input |

The [model catalog](docs/models.md) explains which model to choose, download
and verification steps, and the separate licensing and publication status of
each family. The built-in model remains the default. The documented quality
measurements are specific to their evaluation sets; they are not general
quality rankings or a substitute for listening tests.

## Documentation

- [Rust library and CLI usage](docs/usage.md)
- [Browser build and demo](web/README.md)
- [Hush setup and API](docs/hush.md)
- [Native training and reproducibility](docs/training.md)
- [Native model results](docs/model-results.md)
- [Voice Isolator comparison](docs/voice-isolator.md)
- [CPU performance and numerical parity](docs/performance.md)
- [Experimental GPU benchmark](docs/gpu-benchmark.md)

## Development

```sh
cargo fmt --all -- --check
cargo test --locked --lib --tests
cargo test --locked --doc
cargo test --locked --no-default-features
```

Defaults enable the CLI (`bin`) and the `dasp` adapter. Optional features:
`mic-example` (CPAL capture), `reference` (scalar kernels), `low-memory`
(keep model weights quantized), `wasm` (JavaScript bindings), and `hush`
(Tract runtime). Hush integration checks need an external model. On Linux the
CPAL example may need ALSA development files.

## License

The Rust crate is licensed under BSD-3-Clause. See [COPYING](COPYING).
See the [model catalog](docs/models.md) for model-specific terms.
