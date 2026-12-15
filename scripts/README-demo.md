# Phonon demo recordings

Four prerecorded voices supplement the [Kokoro sample library](README-voices.md).
The [catalog](../web/src/app/phonon.json) pairs each sentence with its speaker.
The browser fetches a clean mono 24 kHz PCM16 WAV when selected and mixes
the chosen noise at playback preparation time. The web build never runs TTS.

| Locale | Speaker | File |
| --- | --- | --- |
| Mexican Spanish | Regina | es-mx.wav |
| European Spanish | Iker | es-es.wav |
| German | Anton | de.wav |
| English | Default Phonon voice | demo.wav |

The [scenario library](../web/src/app/scenarios.json) adds two Regina takes
(`es-stream`, `es-street`) and Iker (`es-game`). The Ximena call uses ZONOS3-Mini.
Import its dry WAV with `scripts/prepare_studio_takes.py /path/to/takes --only es-call`.

## Regeneration

Use Python 3.12 or later from the repository root. Tested on Linux with Python 3.14.

```sh
python3 -m venv .cache/phonon/env
.cache/phonon/env/bin/python -m pip install -r scripts/requirements-demo.txt
.cache/phonon/env/bin/python scripts/generate_demo.py
```

The last command replaces all seven Phonon WAVs. To update only one, edit its
sentence in the catalog and pass `--id es-mx`, `--id es-es`, `--id de` or
`--id demo`. Spell out numbers. Each recording has half a second of silence
at both ends. Refresh the [dashboard preview](../docs/comparison.md)
after changing the English sample.

The first run downloads about 195 MiB to the ignored `.cache/phonon/`
directory and verifies SHA-256 digests. Later runs work offline with the
same assets. Keep the inference graphs and Python environment out of web assets.

## Credits

- Regina, Iker and Anton use speaker embeddings from [Gradium Phonon Voices](https://huggingface.co/gradium/phonon-voices/tree/0ee17205f254b5abc43b266c8a0f215565c352f7).
- Gradium created [Phonon 40M Multilingual](https://huggingface.co/gradium/phonon-40m-multilingual), the tokenizer and the default voice.
- [melser’s ONNX conversion](https://huggingface.co/melser/phonon-40m-multilingual-onnx/tree/9375004a11378f4631b8df4b0f2f6dad79b2981b) provides the FP32 inference graphs and assets. The [model card](https://huggingface.co/melser/phonon-40m-multilingual-onnx) lists [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) for the model and voice. Use these weights only for noncommercial purposes.
- The decoder uses [Gradium Phonon Mimi](https://huggingface.co/gradium/phonon-mimi) (Apache-2.0). The host inference follows the [modelsuite Phonon example](https://github.com/nglmercer/modelsuite-onnx/blob/main/examples/phonon/run_onnx.py).
