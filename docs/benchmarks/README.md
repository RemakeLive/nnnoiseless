# Local speech and room measurements

[Dashboard](https://nglmercer.github.io/nnnoiseless/comparison.html#frontier) · [Chart definitions](../comparison.md) · [Aggregate data](../../web/src/comparison/studio.json)

## VoiceBank–DEMAND p257

We processed the same 431 pairs for each model on an AMD BC-250. Each file has
equal weight. The mean input SI-SDR is 8.39 dB. The JSON files contain scores
by recording ID, rounded to six decimal places. No recordings are included.

| Model | Mean SI-SDR | Per-file scores |
|---|---:|---|
| small | 17.93 dB | [431 scores](small.json) |
| base | 17.71 dB | [431 scores](base.json) |
| tiny | 17.37 dB | [431 scores](tiny.json) |
| RNNoise | 13.63 dB | [431 scores](RNNoise.json) |

The [VoiceBank–DEMAND corpus](https://doi.org/10.7488/ds/2117) is credited to
Cassia Valentini-Botinhao. We used the [48 kHz test archive](https://www.kaggle.com/datasets/quanninhhoang/voicebank-demand)
and checked every pair against the IDs and input SI-SDR in the
[published manifest](https://github.com/hernan-lc/fastenhancer-students/blob/ce43457df4972d99a1b379c1e97b5c6000712c89/docs/strict-p257.json)
within 0.002 dB. One speaker cannot establish performance across languages.

The native Rust default and the pinned FastEnhancer ONNX graphs process
mono float32, resetting and flushing state for each file. Scores use
zero-mean SI-SDR after compensating the known algorithmic delay. The
upstream report mentions per-file cross-correlation. We apply no extra
delay search. As a cross-check, every 43rd recording starting at index
zero (11 files) reproduced the published tono9 score to 0.01 dB.
The dashboard labels the four local means and retains six published means.
CPU speeds remain reference figures from the original comparison, including
an estimate for RNNoise. They do not measure browser speed. The default
RNNoise file contains 87,521 bytes including six three-byte layer headers.

## Local room test

The original room test inputs were unavailable. We ran an independent
diagnostic on nine models. Compare these results only with other rows in
the local room table. Voice Isolator appears in the published room table.
The two tables use different recordings, impulse responses and sample counts.

- Each `*-room.json` contains 12 cases, each with three 2.6-second inputs.
  In manifest order, take the first 12 recordings long enough with RMS in
  the last 50 ms of the two-second excerpt at least half the excerpt RMS.
  Apply a 5 ms fade, normalize speech RMS to 0.08 and append 600 ms of silence.
- Simulate a direct path and diffuse reflections with a 5 ms gap, seed
  93161215 and decay times of 0.3 to 0.9 seconds. The noisy variant adds
  the paired noisy-minus-clean residual at −5 through +20 dB SNR. A shared
  gain caps all three inputs at 0.95 peak.
- Score clean speech with SI-SDR. Measure RMS 100–500 ms after speech ends
  in the room-only output for late echo, and the noisy output for pauses.
  Lower RMS can also reflect stronger suppression of speech.
- Score room-only output with [Microsoft DNSMOS P.835](https://github.com/microsoft/DNS-Challenge/blob/785ab12275d5cf9341c5e946b0eee9f8825ece3b/DNSMOS/dnsmos_local.py).
  Resample to 16 kHz, repeat four times and calibrate SIG and OVRL on the
  first 9.01 seconds. These are predictions on repeated short clips.
- Average per-case scores equally. Sum output samples with absolute value
  at least one across all 36 renders per model before PCM conversion.

## Reproduce

Run from the repository root with Python 3.14 and a release Rust toolchain.
The scripts verify the input archive, upstream scoring manifest, streaming
helper and DNSMOS model. Downloaded audio and models stay outside Git.

```sh
work=$(mktemp -d)
python -m venv "$work/venv"
. "$work/venv/bin/activate"
python -m pip install -r benchmarks/requirements.txt scipy==1.18.1
git clone https://github.com/hernan-lc/fastenhancer-students "$work/students"
git -C "$work/students" checkout ce43457df4972d99a1b379c1e97b5c6000712c89
curl -fL https://www.kaggle.com/api/v1/datasets/download/quanninhhoang/voicebank-demand -o "$work/test.zip"
curl -fL https://raw.githubusercontent.com/microsoft/DNS-Challenge/785ab12275d5cf9341c5e946b0eee9f8825ece3b/DNSMOS/DNSMOS/sig_bak_ovr.onnx -o "$work/dns.onnx"
cargo build --locked --release --manifest-path benchmarks/Cargo.toml
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
for model in small base tiny RNNoise; do
  python benchmarks/studio.py "$work/students" "$work/test.zip" "$model" "docs/benchmarks/$model.json"
done
for model in tono9 sala75 mix90 medium-speech-v9 rts small base tiny RNNoise; do
  python benchmarks/studio.py "$work/students" "$work/test.zip" "$model" "docs/benchmarks/$model-room.json" --rooms "$work/dns.onnx"
done
python benchmarks/summarize_studio.py
```

To regenerate the dashboard data from checked-in scores alone, run
`python benchmarks/summarize_studio.py`. Refresh the README chart with
`npm run screenshot:readme` in `web/`.
