# Model catalog

[Documentation index](README.md)

## Native RNNoise

The default Rust and CLI runtime is a 48 kHz RNNoise-style model.
`--model file.rnn` loads a compatible v1 or v2 file. The CLI also exposes
three opt-in presets. Omit both flags to use the original model.

| Preset | Intended trade-off | In-tree file |
| --- | --- | --- |
| Default (no flag) | Compatibility and the original model | `src/weights.rnn` |
| `fast` | Smaller suppression GRU and lower compute | `src/presets/variant-small.rnn` |
| `balanced` | Validation-selected compromise | `src/presets/candidate-balanced.rnn` |
| `best` | Highest mean SI-SDR in the internal variant comparison, at higher cost | `src/presets/variant-large.rnn` |

The native candidates in Git are research evidence, not new release
assets. Their training used byte-range subsets of Xiph source audio
whose component attribution and redistribution terms are incomplete.
The crate's BSD-3-Clause license does not establish rights for those
derived weights. Do not mirror or repackage them until that review is
complete. Provenance and holdout results live in the
[nnnoiseless-training](https://github.com/RemakeLive/nnnoiseless-training) repo.

## FastEnhancer Students (opt-in 48 kHz backend)

These are speech enhancement models trained on the
[FastEnhancer architecture](https://github.com/aask1357/fastenhancer), with
[Inworld Voice Isolator](https://github.com/inworld-ai/voice-isolator) as the
distillation reference. They are **not** native RNNoise models. They cannot
be loaded by `nnnoiseless --model` or `RnnModel`.
The [FastEnhancer CLI](fastenhancer.md) loads ONNX files you supply by
path (a copy ships with the `nnnoiseless-apps` web demo). The four main
presets below are ordered by file size.

| Preset | Original student / parameters | Choose it for |
| --- | --- | --- |
| `nano` | Tiny (v5), 28,078 | Lowest CPU use |
| `base` | Base (v5), 101,078 | Intermediate compute |
| `mini` | Small (v5), 207,282 | Higher-capacity lightweight model |
| **`large`** | Duo i10 (v1.5), 516,147 | Competing-speaker isolation; balances suppression and speech preservation |

The remaining two 516,147-parameter research exports are `rb50` and `rc05`.
All six deployment aliases match the published student files at [the pinned
student revision](https://github.com/nglmercer/fastenhancer-students/tree/071b363850232ee03ba1744c6c3545408fb3929b/weights).
`large` is i10, not the earlier tono9 dereverberation model. See the [real
competing-speaker benchmark](https://github.com/nglmercer/fastenhancer-students/blob/071b363850232ee03ba1744c6c3545408fb3929b/docs/benchmarks/krisp-real.md) for the quality trade-offs; those results are not measured on all audio or a blanket quality guarantee.

The [training repository](https://github.com/RemakeLive/nnnoiseless-training) documents native fine-tuning and the separate FastEnhancer teacher/student lineage. The original student training scripts live on its [training-code branch](https://github.com/nglmercer/fastenhancer-students/tree/training-code).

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
| Apps/web/benchmark code (sibling `nnnoiseless-apps` repo) | MIT | Preserve copyright + permission notice (credit) |
| Training code (sibling `nnnoiseless-training` repo) | Apache-2.0 | Retain `NOTICE` (credit) and license |
| FastEnhancer student ONNX, trained by nglmercer (shipped with `nnnoiseless-apps`) | MIT via nglmercer/fastenhancer-students | Retain the bundled FastEnhancer MIT notice; teacher Voice Isolator (Apache-2.0) not distributed |
| Native weights trained here, of nglmercer's authorship (`src/presets/*.rnn` here; training-repo results) | **None granted yet** — neither MIT nor Apache-2.0 | Provenance/redistribution review incomplete — do not mirror or repackage (see Native RNNoise above) |
| Legacy research bundle checkpoints (`.pth` in the release) | Per-bundle notices | Checkpoints, not deployment models; do not deserialize untrusted files |
| Generated demo voices/audio (`nnnoiseless-apps` script outputs) | Upstream per-asset terms, some CC BY-NC | See that repo's script READMEs; not MIT/Apache-2.0 |

[student-source]: https://github.com/nglmercer/fastenhancer-students/tree/ce43457df4972d99a1b379c1e97b5c6000712c89

[student-release]: https://github.com/RemakeLive/nnnoiseless/releases/tag/fastenhancer-students-48k-v1
[p257]: https://github.com/nglmercer/fastenhancer-students/releases/download/v1.0.0/strict-p257.json
