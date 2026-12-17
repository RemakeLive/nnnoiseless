# i10 streaming engine

The opt-in `engine` feature runs the FastEnhancer Students **v1.5 duo i10**
ONNX export in Rust on CPU or WebAssembly. It adds no Cargo dependencies.
Weights are supplied at runtime. Only the published i10 weights have been
verified against the reference audio and recurrent state.

The [native ONNX Runtime backend](fastenhancer.md) remains independently
selectable with `fastenhancer`. Both features can be enabled together. The
existing native preset list, CLI, and browser app are unchanged. The app
still uses ONNX Runtime Web for i10.

## Native streaming

Enable `engine` and use one instance per 48 kHz mono stream. The constructor
takes a path or ONNX bytes. There is no preset argument. The buffered calls
have the same shape as FastEnhancer and return `std::io::Result`.

```rust
use nnnoiseless::engine::Engine;

fn enhance(input: &[f32]) -> std::io::Result<Vec<f32>> {
    let mut stream = Engine::from_path("web/public/models/i10.onnx")?;
    let mut output = Vec::with_capacity(input.len());
    for chunk in input.chunks(128) {
        stream.process(chunk, &mut output)?;
    }
    stream.finish(&mut output)?;
    assert_eq!(output.len(), input.len());
    Ok(output)
}
```

Use normalized floating-point PCM, nominally −1 to 1. Output is unclipped.
The model consumes 320 new samples per hop (6.67 ms). Its 1024-sample
analysis window includes 704 samples of history. The first 704 raw output
samples (14.67 ms) precede the input. After three complete hops the stream
can append 256 aligned samples. Partial hops stay buffered. `finish`
zero-pads until the tail has drained and is idempotent. Call `reset` after
finishing or after an inference failure to reuse the weights.

For direct graph comparisons, `FrameEngine::process_frame` takes and emits
one `[f32; HOP]` without allocation, alignment or clipping. To render a
finite clip manually, pad to a multiple of 320 covering at least the input
length plus 704, discard the first 704 outputs and retain the input length.
`state.caches()` borrows the six tensors in ONNX order. Cloning the state
for replay allocates. Resetting it clears all caches in place.

## What the plan executes

* **Loader.** `src/engine/graph/onnx.rs` decodes the required protobuf fields
  directly. It checks IR 10, the default-domain opset 20 import, and an
  FNV-1a signature over serialized nodes and INT64 initializers. It loads
  inline FLOAT data by name and checks shape, length and finiteness.
  The signature protects the plan assumptions, but does not authenticate
  the weights. Use a trusted file. The verified `i10.onnx` SHA-256 is
  `1eefebfee4f1f2ce1c8227649d2f4b2873e61323b7c03128cf44762cad828000`.
* **Analysis and encoder.** The 230-node plan in `src/engine/graph/`
  windows in fp32, computes the forward FFT in fp64, keeps bins 0–511,
  and compresses their magnitudes. It folds padding and layout changes
  into the first convolution. The encoder produces 96 channels at 128
  positions and preserves four skip connections.
* **Recurrent and attention blocks.** The plan projects to 72 frequencies
  with 72 hidden values each. Four GRUs update independent temporal states
  per frequency using ONNX gate order and linear-before-reset. Each block
  also attends across frequency with four 18-component heads. The first
  block adds positional encoding.
* **Decoder and synthesis.** The decoder joins the skips in reverse order.
  A transposed convolution produces a complex mask. Synthesis expands the
  masked spectrum, performs an fp32 inverse FFT with Nyquist and negative
  bins zeroed, corrects DC and overlap-adds the windowed result. Input
  history and synthesis overlap each occupy 704 samples. The other four
  caches each hold a 72 × 72 GRU state.
* **Kernels.** `src/engine/kernels/` contains row-major GEMM, transposes,
  radix-2 transforms and SIMD activations. x86-64 detects AVX-512F or
  AVX2 with FMA for GEMM. Scalar code covers unsupported targets. The
  crate's `reference` feature disables the engine's explicit SIMD paths.

A graph with identical structure and different weights may load, including
other duo exports. There is no parity claim for rb50, rc05 or other presets.
Even an equivalent re-export can change the serialized signature. Supporting
another revision requires auditing its operators, attributes, initializer
names and shapes. For another architecture, adapt the hop, FFT and masking
rules, convolution widths, recurrent and attention layouts, SIMD tile and
tail assumptions, and cache shapes. Verify the new plan against its own
reference before adding it to the supported set.

## WebAssembly

Build a separate package from the repository root. The existing web scripts
continue building their usual bundles.

```sh
RUSTFLAGS="-C target-feature=+simd128,+relaxed-simd" \
  wasm-pack build --target web --out-dir target/i10-relaxed \
  --no-default-features --features wasm,engine
```

The package exports `I10Denoiser`. Its constructor takes a `Uint8Array`
of ONNX bytes. `push(Float32Array)` and `finish()` return aligned
`Float32Array` chunks. Use `reset()` for another stream and `free()`
when done. Model loading, worker selection and browser fallback remain
application work.

The optimized build requires **both** SIMD features. The 6 × 8 GEMM tile
uses 12 vector accumulators and explicit `f32x4_relaxed_madd`. Enabling a
compiler flag alone left separate multiplications and additions in the
original kernel. Relaxed SIMD allows fused multiply-add where available,
so rounding can vary. Plain `+simd128` uses separate operations. Omitting
both flags selects portable kernels.

For Safari and other browsers, check support for the actual module before
instantiating it. Some installations can run SIMD128 but lack relaxed SIMD.
A module containing unsupported instructions fails validation before any
Rust fallback can run. Build a separate package with only `+simd128` or
without SIMD, or retain ONNX Runtime Web as the fallback. Safari was not
tested in this port.

## Previously verified performance

These are historical results from the standalone engine. No timings were
collected for this port. Each row reports the median of three runs over
336 hops of the padded `p257_001` clip.

| Source | Implementation | Median | Per hop |
|---|---|---:|---:|
| `engine/README.md` | Native Rust, Xeon Platinum 8259CL, AVX-512 | 468.11 ms | 1.39 ms |
| `verify-codex/wasm-final.md` | ONNX Runtime Web | 2731.4 ms | 8.129 ms |
| `verify-codex/wasm-final.md` | Initial Rust wasm | 2951.1 ms | 8.783 ms |
| `verify-codex/wasm-final.md` | Optimized Rust wasm with relaxed SIMD | 1671.2 ms | 4.974 ms |

The native README reports a 1.429× speedup against its supplied 668.77 ms
ORT reference. It used one thread, release mode and `-C target-cpu=native`.
The original verification found that omitting this flag inhibited inlining
of small SIMD kernels. Use it only for builds intended for the local CPU.
The wasm report gives a 1.63× speedup against ORT-Web. These results do
not establish browser callback latency or throughput on other hardware.

## Reproduce correctness checks

```sh
cargo test --features engine --lib
export FASTENHANCER_MODELS="$PWD/web/public/models"
export ENGINE_FIXTURES=/path/to/standalone/engine
RUSTFLAGS="-C target-cpu=native" cargo test --release --no-default-features \
  --features engine --test engine -- --ignored --nocapture --test-threads=1
cargo test --release --no-default-features --features engine,reference \
  --test engine -- --ignored --nocapture --test-threads=1
```

The unit tests use synthetic data. The ignored tests read `i10.onnx` from
the model directory and `reference.bin` and `p257_001.f32` from the fixture
directory. They need no installed ONNX Runtime.

* The reference test regenerates the seeded input and checks every sample
  bit for bit. It compares all 106,560 raw outputs over 333 consecutive
  hops from zero state, without flushing. The file contains only the six
  **final** caches. Audio and each cache must be finite with maximum
  absolute error below `1e-4`. Outputs can differ in floating-point
  rounding. The exact match applies to the input.
* The speech test compares chunked output with manually trimmed raw hops
  for all 106,539 samples, including the last partial hop. It also checks
  short streams, silence, rejection of non-finite input and repeated finish.
* The state test checks replay, reset and zero Rust allocations across
  five raw hops, including the first.
