# nnnoiseless

Real-time speech denoising in Rust. The default RNNoise-style backend runs
on the CPU without the C RNNoise library. Use it from Rust, from the
WAV/PCM CLI, or in the browser through WebAssembly.

[Open the audio studio](https://nglmercer.github.io/nnnoiseless/) ·
[Try FastEnhancer tono9](https://nglmercer.github.io/nnnoiseless/?engine=tono9) ·
[Compare models](https://nglmercer.github.io/nnnoiseless/comparison.html)

## Quick start

From a checkout of this repository:

```sh
cargo run --locked --release -- input.wav output.wav
```

The CLI defaults to the original model and writes 48 kHz, 16-bit audio.
For Rust integration, PCM input, and denoising controls, start with the
[Rust and CLI guide](docs/usage.md).

## Model comparison

[![CPU cost vs. speech fidelity on 431 VoiceBank–DEMAND p257 files. tono9 scores 18.32 dB, mix90 and v9 score 18.28 dB, and Voice Isolator scores 18.12 dB.](docs/assets/model-comparison.png)](https://nglmercer.github.io/nnnoiseless/comparison.html)

See [local scores for small, base, tiny and RNNoise](docs/benchmarks/README.md).
Read the [benchmark methodology](docs/comparison.md) or listen to the
[same recording through different engines](https://nglmercer.github.io/nnnoiseless/).
The studio includes 13 voices in nine languages, simulated backgrounds,
local file processing and live microphone monitoring. Select Hush or one
of the nine FastEnhancer presets to load the model automatically.

Download [tono9, sala75 and mix90 on Hugging Face](https://huggingface.co/melser/fastenhancer-students-onnx)
for the [optional native ONNX backend](docs/fastenhancer.md). These 48 kHz
FastEnhancer students use Inworld Voice Isolator as their distillation teacher.

## Explore

- [Documentation index](docs/README.md): usage, development, and research.
- [Model catalog](docs/models.md): native RNNoise presets, optional Hush,
  and the [optional FastEnhancer Students backend](docs/fastenhancer.md).
- [Browser guide](web/README.md) for building, testing and publishing the demo.

The Rust crate is BSD-3-Clause ([COPYING](COPYING)). Model terms and
publication status are documented separately in the [model catalog](docs/models.md).
