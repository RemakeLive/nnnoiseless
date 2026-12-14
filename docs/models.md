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
be loaded by `nnnoiseless --model`, `RnnModel`, or the Hush backend.
Use the [FastEnhancer feature and CLI](fastenhancer.md) to run the nine
pinned ONNX exports, including `tono9` and `sala75`. The research weights
below remain separate from the crate.

| Model | Choose it for | Watch out for |
| --- | --- | --- |
| **`tono9`** | Recommended for noisy speech, echo tails and pauses | Voice Isolator still scores higher on room DNSMOS |
| `sala75` | Previous generation of room dereverberation | Higher CPU cost than tiny/base/small |
| `mix90` | Earlier strong room dereverberation | More attenuation of reverberant speech than sala75 |
| `medium-speech-v9` | Noisy speech from a close microphone | Leaves more reverberation than sala75 or mix90 |
| `tiny`, `base`, `small` | Lower CPU use | Less room dereverberation |
| `rts` | A balance of speech preservation and reverberation reduction | Lower mean SI-SDR than v9 on the dry VoiceBank-DEMAND test split |
| `dry` | Stronger reverberation reduction | Can attenuate speech more and exceed full scale |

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

## Hush (separate 16 kHz runtime)

Use the optional [Hush backend](hush.md) with its matching DeepFilterNet
ONNX archive. It expects normalized mono float32 samples at 16 kHz and
uses 160-sample frames. The [audio demo](../web/README.md#engines) fetches the
bundled archive on demand. Native users supply its path. Hush requires
its own archive format.

[student-source]: https://github.com/hernan-lc/fastenhancer-students/tree/ce43457df4972d99a1b379c1e97b5c6000712c89

[student-release]: https://github.com/nglmercer/nnnoiseless/releases/tag/fastenhancer-students-48k-v1
[p257]: https://github.com/hernan-lc/fastenhancer-students/releases/download/v1.0.0/strict-p257.json
