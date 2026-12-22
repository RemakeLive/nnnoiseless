# Model catalog

[Documentation index](README.md)

## Native RNNoise

The default Rust and CLI runtime is a 48 kHz RNNoise-style model.
`--model file.rnn` loads a compatible v1 or v2 file. The CLI also exposes
three opt-in presets. Omit both flags to use the original model.

| Preset | Intended trade-off | In-tree file |
| --- | --- | --- |
| Default (no flag) | Compatibility and the original model | `src/weights.rnn` |
| `fast` | Smaller suppression GRU and lower compute | `training/variant-small.rnn` |
| `balanced` | Validation-selected compromise | `training/candidate-balanced.rnn` |
| `best` | Highest mean SI-SDR in the internal variant comparison, at higher cost | `training/variant-large.rnn` |

The native candidates in Git are research evidence, not new release
assets. Their training used byte-range subsets of Xiph source audio
whose component attribution and redistribution terms are incomplete.
The crate's BSD-3-Clause license does not establish rights for those
derived weights. Do not mirror or repackage them until that review is
complete. See [training](training.md) for provenance and
[model results](model-results.md) for holdout results and failure cases.

## FastEnhancer Students (opt-in 48 kHz backend)

These are speech enhancement models trained on the
[FastEnhancer architecture](https://github.com/aask1357/fastenhancer), with
[Inworld Voice Isolator](https://github.com/inworld-ai/voice-isolator) as the
distillation reference. They are **not** native RNNoise models. They cannot
be loaded by `nnnoiseless --model` or `RnnModel`.
The [FastEnhancer CLI](fastenhancer.md) loads the ONNX files in
`web/public/models`. The four main studio presets below are ordered by file size.

| Model | Choose it for |
| --- | --- |
| `nano` | Lowest CPU use |
| `base` | Higher speech fidelity than nano at a lower CPU cost than mini |
| `mini` | Best clean-speech preservation |
| **`large`** | Flagship for noisy speech and room echo |

The CLI and studio also accept the research exports `rb50` and `rc05` for
experiments with competing voices. Their evaluation is documented in the
[Krisp benchmark](benchmarks/krisp.md).

### Earlier research models

Use ONNX Runtime for inference. The three legacy bundle graphs process mono float32
audio at 48 kHz in 320-sample hops, with six explicit state tensors per
instance and an alignment delay of 704 samples (about 14.7 ms). Keep
input and output state paired. Reset it on stream boundaries. The
`.pth` files are training checkpoints, not deployment models; do not
deserialize untrusted checkpoints.

The older [three-model research bundle][student-release] is available for comparison. It includes
the three ONNX graphs, their PyTorch checkpoints, a Python inference example,
a model card, the license notices, and SHA-256 checksums. From the extracted
bundle, verify the weights and run inference:

```sh
sha256sum -c SHA256SUMS
python -m venv .venv
. .venv/bin/activate
python -m pip install numpy onnxruntime soundfile
python scripts/enhance_file.py weights/medium-speech-v9.onnx input.wav output.wav
```

Use a 48 kHz WAV. The example downmixes multichannel input to mono and
aligns the output; it does not resample. It resets the streaming state
at the start of each file. The ONNX graphs can be used hop by hop by a
separate host that owns the state. PCM output may clip when peaks exceed
full scale.

See the [pinned source][student-source] and
[per-file VoiceBank-DEMAND scores][p257].
The source declares MIT terms for the students and identifies the
FastEnhancer MIT license and Inworld Apache-2.0 teacher. Preserve the
upstream notices. The source does not provide a complete per-file
training-data manifest. Its acoustic quality figures are not independently
reproduced by the inference smoke tests.

## License map

Code and training are licensed separately (© 2026 nglmercer,
RemakeLive; retain the root `NOTICE` for credit). Model weights are not
covered by either grant except where the table says so — the training
code license does not license the weights it produces.

| Asset | License | Redistribution |
|---|---|---|
| Rust crate (`src/`, incl. default `src/weights.rnn`) | BSD-3-Clause (upstream) | Retain `COPYING` notices |
| Code: `app/` (denoise-tray), web app (`web/src`), `scripts/`, `benchmarks/`, `gpu/`, `benches/` | MIT — `app/LICENSE`, `web/LICENSE` | Preserve copyright + permission notice (credit) |
| Training code (`training/*.py`, `training/*.rs`) | Apache-2.0 — `training/LICENSE` | Retain `NOTICE` (credit) and license |
| FastEnhancer student ONNX, trained by nglmercer (`web/public/models/`, `app/models/`) | MIT via nglmercer/fastenhancer-students | Retain `web/public/licenses/FastEnhancer-MIT.txt`; teacher Voice Isolator (Apache-2.0) not distributed |
| Native weights trained here, of nglmercer's authorship (`training/*.rnn`, `training/results/**/*.rnn`) | **None granted yet** — neither MIT nor Apache-2.0 | Provenance/redistribution review incomplete — do not mirror or repackage (see Native RNNoise above) |
| Legacy research bundle checkpoints (`.pth` in the release) | Per-bundle notices | Checkpoints, not deployment models; do not deserialize untrusted files |
| Generated demo voices/audio (`scripts/` outputs) | Upstream per-asset terms, some CC BY-NC | See `scripts/README-demo.md` / `scripts/README-voices.md`; not MIT/Apache-2.0 |

[student-source]: https://github.com/nglmercer/fastenhancer-students/tree/ce43457df4972d99a1b379c1e97b5c6000712c89

[student-release]: https://github.com/RemakeLive/nnnoiseless/releases/tag/fastenhancer-students-48k-v1
[p257]: https://github.com/nglmercer/fastenhancer-students/releases/download/v1.0.0/strict-p257.json
