# Documentation

Start with the [repository quick start](../README.md) if you want to
denoise a file. The guides below separate supported usage from model research.

## Use nnnoiseless

| Goal | Guide |
| --- | --- |
| Process WAV or raw PCM, integrate the Rust API, or use a microphone | [Rust and CLI usage](usage.md) |
| Choose a model and verify its format, downloads, and terms | [Model catalog](models.md) |
| Run the optional 48 kHz ONNX presets | [FastEnhancer backend](fastenhancer.md) |
| Run the WebAssembly demo | [Browser demo](../web/README.md) |
| Mix recordings and run a blind listening test | [Studio noise scenes](noise-scenes.md) |
| Run or restyle the desktop GUI | [Desktop GUI](../gui/README.md) and [its design system](../gui/DESIGN.md) |
| Compare model quality and CPU cost | [Comparison dashboard](comparison.md) |
| Validate a change or update the docs | [Development checks](development.md) |

## Training and evaluation

| Goal | Guide |
| --- | --- |
| Prepare data and reproduce the native experiment | [Training](training.md) |
| Compare native presets and inspect held-out failures | [Native model results](model-results.md) |
| Inspect the separate distillation experiment and its external test | [Voice Isolator comparison](voice-isolator.md) |
| Reproduce CPU throughput or check numerical parity | [CPU performance](performance.md) |
| Review the standalone batch inference prototype | [GPU benchmark](gpu-benchmark.md) |

FastEnhancer Students use a different architecture from native RNNoise.
Do not pass their ONNX graphs or PyTorch checkpoints to the Rust `--model`
loader. For those models, start at the [catalog download instructions](models.md#fastenhancer-students-opt-in-48-khz-backend).
