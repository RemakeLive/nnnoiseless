# Multilingual demo recordings

The demo ships nine clean Kokoro voice clips in [web/public/audio](../web/public/audio).
Their transcripts, languages and speaker names live in [voices.json](../web/src/app/voices.json).
The recordings contain speech only. The browser adds the selected background sounds
and denoises the resulting mix locally. Opening the demo does not download a TTS model.

| Locale | Kokoro voice | Voice |
| --- | --- | --- |
| American English | `af_heart` | Female |
| Spanish | `em_alex` | Male |
| Brazilian Portuguese | `pf_dora` | Female |
| French | `ff_siwis` | Female |
| Italian | `im_nicola` | Male |
| Japanese | `jf_alpha` | Female |
| Mandarin | `zf_xiaobei` | Female |
| Hindi | `hm_omega` | Male |
| British English | `bm_george` | Male |

## Regeneration

Use Python 3.12 or later from the repository root. Tested on Linux with Python 3.14.
The Japanese text dependencies may require a C++ compiler to build.

```sh
python3 -m venv .cache/kokoro/env
.cache/kokoro/env/bin/python -m pip install -r scripts/requirements-voices.txt
.cache/kokoro/env/bin/python scripts/generate_voices.py
```

The final command replaces all nine Kokoro recordings. To change just one sentence,
edit its text in `voices.json` and run the generator with `--only pt-br` or the
appropriate locale ID. Use short sentences and spell out numbers. The generator
prints the phonemes and duration for review. If changing the voice, update the
voice prefix and pinned SHA-256 in the generator as well.

The first run fetches about 315 MiB of verified FP32 model and voice assets into
the ignored `.cache/kokoro/` directory. Subsequent runs can use that cache offline.
Every WAV is 24 kHz mono signed 16-bit PCM, with 400 ms of digital silence at
each end. The speech peak is 27000 to leave headroom for mixing. The ONNX
runtime, machine and pronunciation dictionaries can affect the exact samples.

## Credits

- [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M) and its
  [voices](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)
  are by hexgrad. The [ONNX Community FP32 conversion](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231)
  is published under Apache-2.0.
- [Misaki](https://github.com/hexgrad/misaki) provides pronunciation
  processing with eSpeak NG, Cutlet for Japanese and its Mandarin frontend.
- The other recordings have a [separate Phonon generator and credits](README-demo.md).
