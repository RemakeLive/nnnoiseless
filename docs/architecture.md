# Backend architecture

The workspace has two crates. The default member `nnnoiseless` provides
RNNoise, FastEnhancer, and the fixed-plan engine. The private
[`nnnoiseless-hush`](hush.md) crate depends on it for resampling and the
shared web bindings. Only the private crate depends on DeepFilterNet from Git.

## The two levels

**Frame-level backends** own a fixed-size frame contract and expose it directly:

- `DenoiseState` (RNNoise family, 48 kHz, 480-sample frames) — the original signal path,
  including the pitch analysis the gains depend on.
- `nnnoiseless_hush::HushDenoiser` (16 kHz, 160-sample frames) — DeepFilterNet-SE weights running on tract.

**Streaming backends** hide the frame geometry behind the [`Stream`] lifecycle: the caller
pushes chunks of any length and receives audio aligned to the input timeline, delayed by
`latency_samples`. `FastEnhancer` (48 kHz, hop 320 or 512 depending on the preset) is the
reference implementation, running the pinned FastEnhancer Students ONNX exports through
ONNX Runtime.

```rust
use nnnoiseless::{FastEnhancer, FastEnhancerPreset, Stream};

# fn example() -> Result<(), nnnoiseless::FastEnhancerError> {
let mut stream = FastEnhancer::from_path(FastEnhancerPreset::I10, "weights/i10.onnx")?;
let mut output = Vec::new();
stream.process(&vec![0.0; 1000], &mut output)?; // any chunk length
stream.finish(&mut output)?;                    // drains exactly the delayed input
# Ok(())
# }
```

## Why `Stream` exists

The browser runtime and the native CLI both need the same causal-streaming contract, and
two implementations must satisfy it interchangeably:

1. **ONNX Runtime reference backend** (`fastenhancer` feature, native only) — the
   correctness reference. Pinned SHA-256 per preset, validated cache shapes, exact-duration
   drain.
2. **Custom engine** (`engine` feature, in progress) — hand-written kernels for the same
   graphs, verified bit-exact against the reference. It targets wasm32 where ONNX Runtime
   is a multi-megabyte runtime the web app currently ships to every visitor.

Anything implementing `Stream` can serve the web worker protocol and the CLI without
either knowing which backend is behind it.

## Preset registry

`FastEnhancerPreset` is the single source of truth for the FastEnhancer Students family:
twelve pinned models — the nine v1.4.0 exports plus the v1.5.0 speaker-isolation trio
`i10`, `rb50`, `rc05` — each with its SHA-256, hop, delay, and cache count. The web app
discovers stream geometry from the ONNX metadata at load time, so no constants are
duplicated into TypeScript; only the file names list lives there, because the browser
fetches weights as static assets.

## What is deliberately not unified

- RNNoise and Hush keep frame-exact APIs: their consumers (the `nnnoiseless` CLI,
  `dasp` integration, the wasm `Denoiser`) are written against frame geometry, and
  buffering adapters would only obscure it.
- Attenuation limits, VAD thresholds, and L-SNR reporting are backend-specific knobs and
  stay on the concrete types rather than a lowest-common-denominator trait.
