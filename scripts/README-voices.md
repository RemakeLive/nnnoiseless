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

## Alternate takes

The studio uses [takes.json](../web/src/app/takes.json) to pair each new
recording with its original sentence. A script can have one preferred take.
Without a preferred take, the original plays first. The tour has separate narration.

| Generator | Presets | Preferred locales |
| --- | --- | --- |
| [ZONOS3-Mini ONNX](https://huggingface.co/melser/ZONOS3-Mini-onnx) FP32 | Savannah, Imogen, Ximena, Meilin, Thiago | en-US, en-GB, es, zh |
| [Reverb TTS ONNX](https://huggingface.co/melser/Reverb-TTS-onnx) FP16 | it_male_expressive, fr_female_standard, es_male_standard_1, de_male_standard | it |
| [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) | F1, 8 steps | ja |

These are offline renders with seed 731. The browser downloads only WAVs.
Check the model terms before generating new material, particularly Reverb's
CC BY-NC 4.0 license. No generator weights are included.

Export the dry takes as WAV files named by recording ID. With NumPy and
FFmpeg installed, import one file from the repository root with
`python3 scripts/prepare_studio_takes.py /path/to/takes --only ximena`.
Omit the last two arguments to import all alternate takes. The importer
converts to mono 24 kHz PCM16, trims silence, matches the original peak and
adds 400 ms at each end. When editing a script, regenerate all its variants.
Verify the words, then compare clean speech and the same seeded noise mix.
Automatic transcription alone cannot establish accent or naturalness.
