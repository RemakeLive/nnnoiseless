# FastEnhancer Students backend

[Documentation index](README.md) · [Model catalog](models.md)

FastEnhancer is an optional speech-enhancement backend for native Rust
and the CLI. It uses the CPU build of [ONNX Runtime](https://onnxruntime.ai/).
RNNoise remains the default; enabling this feature does not make it load
the runtime or download a model until FastEnhancer is explicitly selected.
The browser demo in the sibling `nnnoiseless-apps` repo uses the same model files in a worker.

## Setup

1. Get the CPU shared library from [ONNX Runtime 1.24 or later](https://github.com/microsoft/onnxruntime/releases)
   for your OS and architecture. Set ORT_DYLIB_PATH to the absolute path of
   the trusted library: onnxruntime.dll on Windows, libonnxruntime.so on Linux,
   or libonnxruntime.dylib on macOS.
2. Supply the ONNX files yourself (a copy ships with the `nnnoiseless-apps` web demo under `web/public/models`).
   The loader verifies the selected file against the pinned SHA-256. Weights
   are not distributed with this crate and .pth checkpoints are not supported.

## CLI

Enable the fastenhancer feature and choose a matching preset and model path:

~~~sh
cargo run --locked --release --features fastenhancer -- \
  --fastenhancer large --fastenhancer-model models/large.onnx input.wav output.wav
~~~

Start with `large` (the duo i10 student) when competing voices matter. Try
`nano`, `base` or `mini` for lower CPU use. The research presets are `rb50`
and `rc05`. See the [model catalog](models.md) for exact source identities
and the limitations of the competing-speaker benchmarks. The older tono9
results below are historical and do not describe today's `large` alias.
The existing --preset, --model, and other RNNoise controls remain separate.

The CLI accepts mono WAV or mono PCM and resamples to 48 kHz when needed.
Output is 16-bit WAV or PCM; it is clipped to the integer range at export.
The Rust API leaves floating-point output unclipped. Silence is exact from
a fresh state, not forcibly gated after a speech or noise frame.

## Streaming API

The API accepts normalized mono f32 audio at 48 kHz. It buffers incomplete
hops, drops delayed startup samples, and zero-pads at finish to recover
the tail. After finish, the output contains exactly one sample per input
sample. When continuing with a new stream, call reset.

~~~rust,no_run
use nnnoiseless::{FastEnhancer, FastEnhancerPreset};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut model = FastEnhancer::from_path(FastEnhancerPreset::Large, "models/large.onnx")?;
    let mut output = Vec::new();
    for chunk in [0.0_f32; 1379].chunks(480) {
        model.process(chunk, &mut output)?;
    }
    model.finish(&mut output)?;
    assert_eq!(output.len(), 1379);
    model.reset();
    Ok(())
}
~~~

| Presets | Hop | Output alignment delay | Hop + delay |
|---|---:|---:|---:|
| nano, base, mini | 512 samples | 512 samples (10.67 ms) | 1024 samples (21.33 ms) |
| large, rb50, rc05 | 320 samples | 704 samples (14.67 ms) | 1024 samples (21.33 ms) |

The last column is the model's latency budget including one hop, not
a measured device latency. Callback scheduling, buffering, audio drivers,
and per-hop inference add their own costs.

## Reproduce the reference tests

The following historical reference-test instructions used a v1.4.0 student checkout pinned to ce43457df4972d99a1b379c1e97b5c6000712c89. The present registry includes v1.5.0 duo models; obtain their exact pinned files from the apps checkout and check SHA-256 against `src/fastenhancer.rs` before testing.
Install numpy==2.5.5 and onnxruntime==1.32.0 in an isolated Python environment, then
generate synthetic reference fixtures with the upstream streaming runner:

~~~sh
cp /path/to/models/*.onnx /path/to/fastenhancer-students/weights/  # e.g. nnnoiseless-apps/web/public/models/
python scripts/verify_fastenhancer.py /path/to/fastenhancer-students /tmp/fastenhancer-fixtures
export FASTENHANCER_MODELS=/path/to/fastenhancer-students/weights
export FASTENHANCER_FIXTURES=/tmp/fastenhancer-fixtures
cargo test --locked --features fastenhancer --test fastenhancer
cargo test --locked --release --features fastenhancer --test fastenhancer -- --ignored --nocapture --test-threads=1
~~~

The last command checks every pinned graph against the upstream Python
runner (peak absolute error below 1e-5), including partial hops, reset, causal prefix output, silence, and
peak bounds on the synthetic fixture. It reports median and p95 per-hop
time with one inference thread. This does not replicate the training
corpus benchmarks or guarantee that arbitrary input will never clip.

### Linux reference run

AMD BC-250, Linux x86-64, release build, ONNX Runtime 1.32.0 CPU,
one inference thread. Each graph matched Python exactly on 24,013 samples.
These are synthetic steady-state timings on a shared machine, with 16
warm-up hops and 144 timed hops. Speed divides the hop duration by median
processing time. It excludes startup, final flush and device I/O.

| Preset | Median per hop | p95 per hop | Speed vs real time |
|---|---:|---:|---:|
| nano | 0.850 ms | 1.080 ms | 12.55× |
| base | 1.493 ms | 1.977 ms | 7.14× |
| mini | 1.694 ms | 2.387 ms | 6.30× |
| tono9 | 3.663 ms | 4.154 ms | 1.82× |
| sala75 | 3.596 ms | 4.276 ms | 1.85× |
| mix90 | 3.595 ms | 3.891 ms | 1.85× |
| medium-speech-v9 | 3.540 ms | 3.747 ms | 1.88× |
| rts | 3.633 ms | 4.403 ms | 1.84× |
| dry | 3.740 ms | 4.245 ms | 1.78× |

### Earlier Windows reference run (v1.3.0)

AMD BC-250, Windows 11 x64, Rust release build, ONNX Runtime 1.32.0 CPU
provider, one inference thread. Each row measures 144 hops after 16
warm-up hops. All eight model outputs matched the Python runner exactly on
the 24,013-sample synthetic fixture in this run.

| Preset | Median per hop | p95 per hop |
|---|---:|---:|
| nano | 0.54 ms | 0.70 ms |
| base | 1.10 ms | 1.52 ms |
| mini | 1.65 ms | 1.85 ms |
| sala75 | 3.46 ms | 3.92 ms |
| mix90 | 3.52 ms | 3.75 ms |
| medium-speech-v9 | 3.59 ms | 3.95 ms |
| rts | 3.72 ms | 4.30 ms |
| dry | 3.71 ms | 4.12 ms |

These timings do not include audio capture, resampling, or device playback.
