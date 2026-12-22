# CPU performance and numerical parity

[Documentation index](README.md)

These measurements do not predict device latency. A frame contains 480
samples per channel at 48 kHz. Real-time factor (RTF) is processing time
divided by audio duration; lower is better. The
[GPU benchmark](gpu-benchmark.md) covers a separate Vulkan experiment.

## CPU optimization on Windows

Revisions 2a1ea16 and 93892a were compared on Windows Server 2022, Intel
Xeon Platinum 8559C, Rust 1.100.1 (MSVC), default features, AVX2 + FMA, and
one processing thread. Both used the same model and input.

| Measurement | Before | After | Time reduction |
| --- | ---: | ---: | ---: |
| Default mono frame, built-in benchmark | 32.02 µs | 25.63 µs | 20.0% |
| Default mono frame, Criterion estimate | 30.668 µs | 25.175 µs | 17.9% |
| Features, Criterion estimate | 14.418 µs | 10.945 µs | 24.1% |
| 16 → 48 kHz, built-in benchmark | 93.27 µs | 69.42 µs | 25.6% |
| 44.1 → 48 kHz, built-in benchmark | 94.27 µs | 67.93 µs | 27.9% |
| WAV CLI, median of nine 60 s runs | 254.748 ms | 218.613 ms | 14.2% |

The built-in benchmark processes 20 seconds of synthetic audio and keeps
the fastest of three runs. Criterion uses a separate crate and measures
already-initialized processing. For mono, the 95% interval of relative time
reduction was 16.59–21.37%. CLI timing includes process startup and I/O.
See the [baseline logs][baseline] and [full comparison][comparison].

The 16-bit mono output SHA-256 matched across both revisions:
`ddeafbe63a79a2718239defb8cd289cdf4b1896625410c602766c228709cb6c1`.
Fourteen additional comparisons matched byte for byte. Those cases covered
different sample rates, multiple channels, a partial final frame, and
nondefault settings. This does not guarantee identical intermediate
floating-point values, other inputs, architectures, or unrelated releases.

## Earlier AMD BC-250 reference

A separate AMD BC-250 (AVX2) benchmark with 20 seconds of synthetic voiced
audio measured 73.3 µs/frame on 0.1.0 with default compiler settings,
50.2 µs/frame on 0.1.0 targeting the local CPU, and 45.9 µs/frame with
runtime dispatch in this lineage. Do not compare these directly with
the Xeon results. FFT and floating-point evaluation order changed since
0.1.0. The [regression suite](../tests/regression.rs) checks tolerances
against that signal path; `reference` selects portable scalar kernels.

## Run locally

```sh
cargo bench --locked
cargo build --locked --release
python3 benches/cli.py target/release/nnnoiseless
cargo bench --manifest-path benches/criterion/Cargo.toml --locked --bench frames
cargo bench --manifest-path benches/criterion/Cargo.toml --locked --bench io
```

Use the `.exe` suffix on Windows. Run one benchmark at a time, keep
settings fixed across revisions, and report the active instruction set. Use
[held-out evaluation](model-results.md) to measure acoustic quality.

[baseline]: https://github.com/RemakeLive/nnnoiseless/blob/42aee03a247060f7180c9184dd4e865ddf233a80/BASELINE.md
[comparison]: https://github.com/RemakeLive/nnnoiseless/blob/42aee03a247060f7180c9184dd4e865ddf233a80/COMPARATIVA.md
