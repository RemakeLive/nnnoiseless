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

[![CPU cost vs. speech fidelity on 431 VoiceBank–DEMAND p257 files. tono9 scores 18.32 dB, mix90 and v9 score 18.28 dB, and Voice Isolator scores 18.12 dB.](docs/assets/model-comparison.png)](docs/comparison.md)

Explore the [interactive comparison](docs/comparison.md) or [listen to the audio demo](web/README.md).
Download [tono9, sala75 and mix90 on Hugging Face](https://huggingface.co/melser/fastenhancer-students-onnx)
for the [optional native ONNX backend](docs/fastenhancer.md). These 48 kHz
FastEnhancer students use Inworld Voice Isolator as their distillation teacher.

## Explore

- [Documentation index](docs/README.md): usage, development, and research.
- [Model catalog](docs/models.md): native RNNoise presets, optional Hush,
  and the [optional FastEnhancer Students backend](docs/fastenhancer.md).
- [Browser demo and comparison](web/README.md): try the denoiser or inspect model results.

The Rust crate is BSD-3-Clause ([COPYING](COPYING)). Model terms and
publication status are documented separately in the [model catalog](docs/models.md).
