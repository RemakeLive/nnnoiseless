# Hush backend

[Documentation index](README.md)

The private workspace crate `nnnoiseless-hush` provides a Hush backend built on the released DeepFilterNet 0.5.3
Tract runtime. It loads Hush's `advanced_dfnet16k_model_best_onnx.tar.gz`
bundle at runtime and keeps the existing RNNoise path unchanged. Hush accepts
normalized mono `f32` samples at 16 kHz in 160-sample frames, while the
RNNoise API continues to use the crate's 48 kHz, signed-16-bit-scaled contract.
Hush reports 320 samples of model algorithmic latency, while its 160-sample
overlap-add synthesis delay is the alignment delay used by the streaming and
complete-buffer adapters.

## Use Hush from Rust

Use `nnnoiseless-hush` from the local `hush/` directory and pass the archive to
`HushModel::from_path`. The [pinned artifact][bundle] and SHA-256 below
are the ones used in this repository’s CI.

```rust
use nnnoiseless_hush::{HushModel, HUSH_FRAME_SIZE};

let model = HushModel::from_path("advanced_dfnet16k_model_best_onnx.tar.gz")?;
let mut hush = model.denoiser()?;
let input = [0.0f32; HUSH_FRAME_SIZE];
let mut output = [0.0f32; HUSH_FRAME_SIZE];
let lsnr_db = hush.process_frame(&mut output, &input)?;
# let _ = lsnr_db;
```

## Run the Hush CLI

The root package still builds the regular `nnnoiseless` CLI. The separate
Hush CLI reads a mono 16-bit PCM WAV and writes a new file at the input
sample rate. From the workspace root, run

```bash
cargo run --release -p nnnoiseless-hush -- web/public/models/hush.bin input.wav output.wav
```

## Verify and benchmark

Use the bundled `web/public/models/hush.bin` or download the [pinned Hush archive][bundle].
For the linked archive, the expected SHA-256 is
`45632ccaa82b71bb743d6caa7c78e983fe2f2790a3af7f6ec48e6ed7ba085df6`.
Set `HUSH_MODEL` to its local path. Without it, model-dependent tests skip
their inference checks.

```bash
HUSH_MODEL="$PWD/web/public/models/hush.bin" \
  cargo test -p nnnoiseless-hush
HUSH_MODEL="$PWD/web/public/models/hush.bin" \
  cargo bench -p nnnoiseless-hush --bench hush
```

## Use Hush in the browser

The web and worklet builds use the Hush crate's `wasm` feature, which also
enables the RNNoise bindings. To build the combined web module directly, run

```bash
wasm-pack build hush --target web --out-name nnnoiseless --out-dir ../web/src/pkg --no-default-features --features wasm
```

Select Hush in the [audio demo](../web/README.md#engines) to load
the pinned archive automatically from `models/hush.bin`.
The Tract runtime is compiled into WebAssembly.
Pass the archive to `HushDenoiser.fromModelBytes`; use its `push` and
`finish` methods for a finite stream or `denoiseHushBuffer` for a complete
clip. The [browser guide](../web/README.md) covers build commands and the
engine selector.

[bundle]: https://huggingface.co/weya-ai/hush/resolve/e4ce7721d519438e8c2fa0b1f7cc27e1868fff99/onnx/advanced_dfnet16k_model_best_onnx.tar.gz?download=true
