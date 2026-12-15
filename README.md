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

[![Speech fidelity versus Xeon processing time for eight FastEnhancer students and Voice Isolator, with RNNoise hidden by default, in the nnnoiseless comparison dashboard.](docs/assets/model-comparison.png)](https://nglmercer.github.io/nnnoiseless/comparison.html#frontier)

Compare [all 11 engines](docs/benchmarks/README.md) at 48 kHz or in a
shared 16 kHz band. Switch between native Rust and Chromium WebAssembly
to see speed and peak memory on the same BC-250.
Read the [benchmark methodology](docs/comparison.md) or listen to the
[same recording through different engines](https://nglmercer.github.io/nnnoiseless/).
The studio includes 27 recordings in nine languages, [four recorded backgrounds](docs/noise-scenes.md),
local file processing and live microphone monitoring. Listen to the noise
on its own or [share a repeatable mix](https://nglmercer.github.io/nnnoiseless/?voice=es-mx&scene=traffic&mix=recorded&snr=6&seed=732).
Select Hush or one
of the nine FastEnhancer presets to load the model automatically.
Both pages support [all nine interface languages](docs/i18n.md).
For file processing on a local CPU, [set up Voice Isolator](web/README.md#local-voice-isolator).

See the [Tiny and Tono9 results on the Krisp Voice Isolation Benchmark](docs/benchmarks/krisp.md) for transcription accuracy across 265 recordings.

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
