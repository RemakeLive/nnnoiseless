# FastEnhancer Students

Three research models for streaming speech denoising and dereverberation at
48 kHz. They use the [FastEnhancer](https://github.com/aask1357/fastenhancer)
architecture and were trained using
[Inworld Voice Isolator](https://github.com/inworld-ai/voice-isolator) as a
distillation teacher.

## Choose a model

| Model | Start here if… |
| --- | --- |
| `medium-speech-v9` | Your main problem is additive noise on close-miked speech. This model led the reported VoiceBank–DEMAND p257 comparison among the students. |
| `rts` | You want to shorten room reverberation while retaining more natural decay. It was the best-balanced variant on the internal reverberation set. |
| `dry` | You want the strongest dereverberation and can tolerate more speech attenuation and peaks above full scale. |

Each variant ships as an approximately 2 MB ONNX graph for inference and a
PyTorch `.pth` checkpoint for training or export work. These are FastEnhancer
artifacts, **not** RNNoise-format `.rnn` models. They cannot be loaded by
`nnnoiseless --model` and do not replace its embedded model.

## Run the ONNX models

From the bundle root:

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install numpy onnxruntime soundfile
sha256sum -c SHA256SUMS
python scripts/enhance_file.py weights/rts.onnx input.wav output.wav
```

Use a 48 kHz WAV. The example downmixes multichannel input to mono by averaging
channels and writes a mono 48 kHz WAV. It does not resample. It uses the graph
one hop at a time, zero-pads the tail, and removes the graph delay so the output
has the same sample count as the input. The graph has no limiter or fixed
output gain. Out-of-range samples may clip when written to integer PCM.

### Streaming contract

- Input and output: float32 mono waveform, shaped `[1, 320]` per hop at
  48 kHz (6.67 ms).
- Analysis window: 1,024 samples. Graph delay: 704 samples (14.67 ms), excluding
  audio buffers, I/O, and runtime overhead.
- Six float32 state tensors: two `[1, 704]` and four `[1, 72, 72]`. Start with
  zero state for each stream and feed each state output into its matching state
  input on the next hop.
- ONNX IR 10, default-domain opset 20. The example uses the ONNX Runtime CPU
  provider with one intra-op and one inter-op thread.

Prefer ONNX for inference. Treat `.pth` files as trusted-source-only artifacts;
do not load them with unrestricted Python deserialization.

## Reported evaluation

The figures below were recorded in the
[original student model README](https://github.com/hernan-lc/fastenhancer-students/blob/19170318047a4a26860a0024a7b76313d1b5bcc1/README.md).
Per-file scores are available as [strict-p257.json](https://github.com/hernan-lc/fastenhancer-students/releases/download/v1.0.0/strict-p257.json) (431 rows).
They were not rerun for this bundle. The original training and full benchmark
inputs, manifests, and raw results are not included.

### Internal reverberation set (140 cases)

| System | Late-tail RMS ↓ | Direct-speech gain ↑ | Clean-speech SI-SDR ↑ | Samples at or above full scale |
| --- | ---: | ---: | ---: | ---: |
| Input | 0.00592 | — | — | 0 |
| Medium Speech v9 | 0.00520 | +2.57 dB | 35.99 dB | 0 |
| Voice Isolator (streaming) | 0.00003 | +4.84 dB | 27.76 dB | 677 |
| RTS | 0.00030 | +4.66 dB | 38.56 dB | 0 |
| Dry | 0.00011 | +9.15 dB | 35.94 dB | 47 |

Dry exceeded or reached full scale in three cases. RTS showed no such samples
on this set, which is not a general clipping guarantee. For reverberant speech,
the reported mean change to speech level was −3.49 dB with RTS and −4.55 dB
with Dry (−0.89 dB with Voice Isolator).

### VoiceBank–DEMAND p257 (431 files, one reported pass)

| System | Mean SI-SDR ↑ | 5th percentile | Median |
| --- | ---: | ---: | ---: |
| Noisy input | 8.39 dB | 0.36 dB | 7.35 dB |
| Medium Speech v9 | 18.28 dB | 13.39 dB | 18.78 dB |
| Voice Isolator (streaming) | 18.12 dB | 13.43 dB | 18.35 dB |
| RTS | 17.18 dB | 12.32 dB | 17.47 dB |
| Dry | 16.06 dB | 11.55 dB | 16.39 dB |

The reported paired bootstrap put the mean difference between Medium Speech v9
and Voice Isolator at +0.16 dB (95% CI +0.08 to +0.25 dB). The small difference
does not establish a perceptual advantage or general superiority. The stronger
dereverberation variants scored lower on this mostly dry test set. No formal
blind listening or PESQ/DNSMOS measurements were reported.

## Training and validation

RTS and Dry were reported to start from distilled v9 and run 10,000 AdamP
steps at a learning rate of `2e-4`, using batches of 16 one-second clips. The
reported training corpus had 95.4 hours of speech, 34.4 hours of noise, and
1,414 room impulse responses. RTS used an exponentially shortened 150 ms
reverberation target; Dry used a direct-path impulse target. The source reported
less than `1e-3` absolute ONNX/PyTorch difference on 24 clips. The complete
training recipe, exact checkpoint revisions used as inputs, and full noise/RIR
provenance cannot be reconstructed from this bundle.

All three exported ONNX graphs passed ONNX validation and a CPU inference smoke
test on Linux (Python 3.14.10, ONNX 1.23.2, ONNX Runtime 1.32.0). The smoke test
checked finite and length-aligned output on a synthetic clip, deterministic
reset, and exact zero output on zero input from fresh state. This does not
validate the reported quality metrics or PyTorch parity.

To rerun the graph and streaming checks without loading PyTorch checkpoints:

```sh
python -m pip install onnx
python scripts/verify_onnx.py
```

## Licenses and attribution

- The [source repository](https://github.com/hernan-lc/fastenhancer-students/tree/19170318047a4a26860a0024a7b76313d1b5bcc1)
  credits [nglmercer](https://github.com/nglmercer) with training these student
  models and declares the student weights available under MIT.
- The FastEnhancer project is MIT licensed; see
  [LICENSE-fastenhancer](LICENSE-fastenhancer) and the
  [upstream license](https://github.com/aask1357/fastenhancer/blob/85d98a689a85b956dec384f258b075859ca50263/LICENSE).
  The source does not identify the exact initialization checkpoint revision.
- The Inworld Voice Isolator teacher code and weights are Apache-2.0. See
  [LICENSE-voice-isolator](LICENSE-voice-isolator),
  [NOTICE-voice-isolator](NOTICE-voice-isolator), and the
  [upstream teacher model card](https://huggingface.co/inworld/voice-isolator/tree/9b0285b3fe8403aa8e2f1dbb2165a80a4294c970).
- Student training sources reported in the original README include
  [LibriTTS](https://www.openslr.org/60) (CC BY 4.0) and
  [VCTK](https://datashare.ed.ac.uk/handle/10283/2119) (ODC-By 1.0).
  No datasets or teacher weights are bundled.

These research artifacts are not endorsed by Inworld or the FastEnhancer authors.
