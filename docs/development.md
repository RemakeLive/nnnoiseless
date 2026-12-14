# Development checks

[Documentation index](README.md)

Run these commands from the repository root. Native tests do not require
training data or a microphone.

```sh
cargo fmt --all -- --check
cargo test --locked --lib --tests
cargo test --locked --doc
cargo test --locked --no-default-features
```

The default Cargo features are `bin` (WAV/PCM CLI) and `dasp` (the
`DenoiseSignal` adapter). Optional features have their own validation paths:

| Feature | Purpose | Check |
| --- | --- | --- |
| `reference` | Portable scalar kernels | `cargo test --locked --no-default-features --features reference` |
| `low-memory` | Quantized weights retained in memory | `cargo test --locked --no-default-features --features low-memory` |
| `mic-example` | CPAL capture example | `cargo check --locked --example mic_denoise --features mic-example` |
| `hush` | Optional 16 kHz DeepFilterNet-based inference | [Checks with the real archive](hush.md#verify-and-benchmark) |
| `fastenhancer` | Optional 48 kHz CPU ONNX inference | [Reference tests with pinned models](fastenhancer.md#reproduce-the-reference-tests) |
| `wasm` | JavaScript and WebAssembly bindings | [Install and build the browser demo](../web/README.md#build-and-run) |

The CPAL example may require platform audio headers (for example, ALSA
development headers on Linux). Running it also requires an input device
and permission to record.

When changing a model, report the exact artifact hash, keep validation
separate from final evaluation, and document failure cases along with
averages. A successful format or inference smoke test does not establish
acoustic quality. Use the [training guide](training.md) and
[model catalog](models.md) for provenance requirements.

## Where to update documentation

Keep the root README focused on starting the CLI and finding a guide.
Put API and CLI behavior in [usage](usage.md), topology and downloads in
the [catalog](models.md), and benchmark conditions and full results in the
research guides. Keep measured results alongside their evidence; do not
reuse results from another platform or model as a compatibility claim.
