# Offline comparison tools

`compare.py` creates the measured BC-250 report shown under
[Model comparison](../docs/comparison.md). It does not capture, upload,
or retain audio. Its input files are downloaded separately.
`prepare-published.py` prepares a distinct report of the published
VoiceBank and internal room tests.

For the dashboard's four additional p257 scores and nine-model room
comparison, see the [studio runner and results](../docs/benchmarks/README.md).

## Method

- Four two-second excerpts of recorded English utterances from a single
  speaker in the pinned LibriSpeech dev-clean excerpt, CC BY 4.0.
  LibriSpeech is credited to Vassil Panayotov, Guoguo Chen, Daniel Povey,
  and Sanjeev Khudanpur. FFmpeg resamples to 48 kHz,
  peak normalization is applied, and 250 ms is added for the room tail.
- Four identical conditions for each model: clean, fan-like noise at
  0 dB SNR, keyboard-like transients at 5 dB SNR, and a six-tap simulated
  room. Noise and echoes are generated with deterministic Python code.
  This is a diagnostic fixture, not a real microphone session.
- The native probe uses the default release-mode Rust model. It times
  calls to `process_frame` using 48 kHz, PCM16-scale float frames, and
  converts back to normalized floats before quality measurement. The
  student probe uses the published stateful ONNX exports with one CPU
  execution thread and validates the file hashes. The native probe was built
  with Rust 1.100.1; the fixture was resampled with FFmpeg 9.1.
- Wall times measure processing loops only, after model initialization and
  decoding. They include runtime overhead; input and output file I/O is
  excluded. Each model gets a short warm-up. For each condition, the report takes a median across clips
  of the per-clip median of the repeated runs. RTF is that clip's wall
  time divided by its duration before aggregation. Frame percentile
  timings pool the actual calls across clips, conditions, and repeats.
- Model output is aligned by each algorithm's declared delay, then
  compared to the dry reference with zero-mean SI-SDR. No additional delay
  search or output normalization is done. An exact match has no finite
  SI-SDR; use `null` instead of an artificial improvement number. Reported
  clipping counts samples at or above full scale, before PCM export.
- The BC-250 run used one logical CPU on a shared desktop. Timings
  are indicative. Reported delays are algorithmic, not capture-to-playback
  latency. No microphone was accessed and no blind listening test was run.

See the [commands](../docs/comparison.md#reproduce-the-local-report) to
regenerate the JSON. Use `python -m unittest discover -s benchmarks` for
the lightweight fixture and metric tests.
