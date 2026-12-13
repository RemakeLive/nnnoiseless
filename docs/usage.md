# Rust and CLI usage

[Documentation index](README.md)

## Input and output files

Use `cargo run --locked --release -- input.wav output.wav` for WAV files.
The CLI infers WAV from the extension (or from `--wav-in`/`--wav-out`).
For raw input, it expects interleaved signed 16-bit little-endian PCM.
Pass its sample rate and channel count explicitly:

```sh
cargo run --locked --release -- \
  --sample-rate 48000 --channels 1 --wav-out input.raw output.wav
```

WAV input can be multichannel and can use another sample rate. The CLI
resamples to 48 kHz, preserves the input channel count, and writes
16-bit WAV or raw PCM. Resampling can change the sample count; output
duration is aligned to the input.

## Native RNNoise audio

The native runtime uses 48 kHz, 480-sample (10 ms) frames. It takes
`f32` samples on the signed 16-bit PCM scale (about −32,768…32,767).
Multiply normalized floating-point audio by 32,768 before processing;
clamp when converting back to integer PCM. Keep one denoising state per
stream and feed frames in order. Account for the initial output delay
reported by `latency_frames()`. To retain the tail, feed that many silent
frames after the final input frame and trim any input padding, or use
the complete-buffer API.

```rust
use nnnoiseless::{DenoiseState, FRAME_SIZE};

let mut state = DenoiseState::new();
let input = [0.0; FRAME_SIZE];
let mut output = [0.0; FRAME_SIZE];
let speech_probability = state.process_frame(&mut output, &input);
assert!((0.0..=1.0).contains(&speech_probability));
```

Use `denoise_offline` to return a complete, aligned mono buffer:

```rust
use nnnoiseless::{denoise_offline, DenoiseParams};

let audio = vec![0.0f32; 48_000];
let cleaned = denoise_offline(DenoiseParams::default().lookahead(2), &audio);
assert_eq!(cleaned.len(), audio.len());
```

For separate channel buffers, `MultiDenoiser` supports independent,
maximum-linked, and mean-linked gains. Each channel retains its own
signal state. `Resampler::to_denoiser_rate` handles input at another rate;
call `flush` at the end of a complete input buffer. The `dasp` feature
also exposes the `DenoiseSignal` adapter.

## Tuning the CLI

```sh
cargo run --locked --release -- --max-attenuation 12 --lookahead 2 speech.wav filtered.wav
```

| Flag | Effect |
| --- | --- |
| `--max-attenuation <DB>` | Limit how much signal can be removed. |
| `--vad-threshold <PROB>` | Attenuate frames below the speech-probability threshold. |
| `--lookahead <FRAMES>` | Trade extra latency for better preservation of speech onsets. |
| `--pitch-interval <N>` | Run pitch search once every N frames. |
| `--link-channels <MODE>` | Choose `independent`, `max` (default), or `mean`. |
| `--phase-compensation` | Opt in to experimental high-pass phase correction. Off by default. |
| `--preset <NAME>` | Use the native `fast`, `balanced`, or `best` model. |
| `--model <PATH>` | Load a compatible `.rnn` file instead of an embedded model. |

Preset names describe experimental trade-offs, not universal rankings.
Omitting both `--preset` and `--model` keeps the original model. See
the [model catalog](models.md) and [model evaluation](model-results.md).

## Load a custom native model

```rust
use nnnoiseless::{DenoiseState, RnnModel};

let data = std::fs::read("my-model.rnn")?;
let model = RnnModel::from_bytes(&data).ok_or("invalid native RNNoise model")?;
let mut state = DenoiseState::from_model(model);
# Ok::<(), Box<dyn std::error::Error>>(())
```

The loader recognizes v1 and v2. V1 uses signed 8-bit dimensions; v2
uses a header and wider dimensions. Both require 42 input features,
22 band-gain outputs, one VAD output, and compatible layer connections.
Use `RnnModel::from_static_bytes` for models embedded in your app.

FastEnhancer ONNX and PyTorch files cannot be loaded through this API.
Hush has a [different streaming contract](hush.md).

## Record and process a microphone sample

```sh
cargo run --locked --release --features mic-example --example mic_denoise -- \
  10 microphone.wav microphone-denoised.wav
```

This example needs microphone permission and a supported platform audio
backend. It records from the default input, downmixes to mono, resamples
to 48 kHz, and writes a denoised WAV.

## Practical limits

Listen on representative material before changing production settings.
The native VAD can mistake noise-only input for speech. Near-clean inputs
can also lose objective waveform fidelity even when the remaining noise is
reduced. The reported latency is algorithmic and excludes device buffering
and scheduling.
