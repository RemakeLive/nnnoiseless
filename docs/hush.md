# Hush backend

[Documentation index](README.md)

The crate provides a Hush backend built on the released DeepFilterNet 0.5.3
Tract runtime. It loads Hush's `advanced_dfnet16k_model_best_onnx.tar.gz`
bundle at runtime and keeps the existing RNNoise path unchanged. Hush accepts
normalized mono `f32` samples at 16 kHz in 160-sample frames, while the
RNNoise API continues to use the crate's 48 kHz, signed-16-bit-scaled contract.
Hush reports 320 samples of model algorithmic latency, while its 160-sample
overlap-add synthesis delay is the alignment delay used by the streaming and
complete-buffer adapters.

## Use Hush from Rust

Enable the Cargo feature `hush` and pass the original model archive to
`HushModel::from_path`. The [pinned artifact][bundle] and SHA-256 below
are the ones used in this repository’s CI.

```rust
use nnnoiseless::{HushModel, HUSH_FRAME_SIZE};

let model = HushModel::from_path("advanced_dfnet16k_model_best_onnx.tar.gz")?;
let mut hush = model.denoiser()?;
let input = [0.0f32; HUSH_FRAME_SIZE];
let mut output = [0.0f32; HUSH_FRAME_SIZE];
let lsnr_db = hush.process_frame(&mut output, &input)?;
# let _ = lsnr_db;
```

## Verify and benchmark

Download the [pinned Hush archive][bundle] before running integration tests.
For the linked archive, the expected SHA-256 is
`45632ccaa82b71bb743d6caa7c78e983fe2f2790a3af7f6ec48e6ed7ba085df6`.
Set `HUSH_MODEL` to its local path. Without it, model-dependent tests skip
their inference checks.

```bash
HUSH_MODEL=/path/to/advanced_dfnet16k_model_best_onnx.tar.gz \
  cargo test --features hush --test hush
HUSH_MODEL=/path/to/advanced_dfnet16k_model_best_onnx.tar.gz \
  cargo bench --features hush --bench hush
```

## Use Hush in the browser

Select Hush in the [audio demo](../web/README.md#engines) to load
the pinned archive automatically from `models/hush.bin`.
The Tract runtime is compiled into WebAssembly.
Pass the archive to `HushDenoiser.fromModelBytes`; use its `push` and
`finish` methods for a finite stream or `denoiseHushBuffer` for a complete
clip. The [browser guide](../web/README.md) covers build commands and the
engine selector.

[bundle]: https://huggingface.co/weya-ai/hush/resolve/e4ce7721d519438e8c2fa0b1f7cc27e1868fff99/onnx/advanced_dfnet16k_model_best_onnx.tar.gz?download=true
