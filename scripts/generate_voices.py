"""Generate the clean multilingual voice clips for the web audio demo."""
import argparse
import hashlib
import json
from pathlib import Path
from types import SimpleNamespace
import urllib.request
import wave

import numpy as np
import onnxruntime as ort
from misaki import espeak

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache/kokoro"
WEB = ROOT / "web"
RATE = 24000
REVISION = "1939ad2a8e416c0acfeecc08a694d14ef25f2231"
URL = f"https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/{REVISION}"
MODEL = "8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb"
TOKENIZER = "77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34"
# Locale: Kokoro voice prefix, speech rate, SHA-256 of the style vectors.
VOICES = {
    "en-us": ("af", 1.0, "d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b"),
    "es": ("em", 0.91, "27809e9eafdcbcfff90a3016c697568676531de2a2c39cee29c96c7bd6b83e95"),
    "pt-br": ("pf", 0.91, "3da7b5b2d91847ebf5646f57631af6ececae3c29a89cd300f06edf9aa6cfe9ee"),
    "fr": ("ff", 0.91, "a35f5675ad08948e326ae75fd0ea16ba5d0042e4f76b5f3d1df77d0a48c54861"),
    "it": ("im", 1.0, "bc578e510d52a96d6940d46f12e96d7b3df00905dbea075113226d100e6e1ab0"),
    "ja": ("jf", 1.0, "56b479360aad9f367aeb8cef908f9201cf48b4555e488c5f4590c9dfcd978bb6"),
    "zh": ("zf", 1.0, "5dde6e1c9c4f12c8b327bc29c0cee361a23b52b952c04636858ba637ec66e640"),
    "hi": ("hm", 1.0, "b02d9222d9ed00ce26b302173a862c2c93f96cc40b5c422b8d14910b9ff34137"),
    "en-gb": ("bm", 1.0, "c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc"),
}


def asset(name, expected):
    path = CACHE / name
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        urllib.request.urlretrieve(f"{URL}/{name}", path)
    with path.open("rb") as data:
        if hashlib.file_digest(data, "sha256").hexdigest() != expected:
            raise ValueError(f"Checksum mismatch. Remove {path} and retry.")
    return path


def phonemes(locale, text):
    if locale == "ja":
        from misaki.cutlet import Cutlet
        return Cutlet()(text)[0]
    if locale == "zh":
        from misaki.zh import ZHG2P
        return ZHG2P()(text)[0]
    if locale in ("en-us", "en-gb"):
        converter = espeak.EspeakFallback(british=locale == "en-gb")
        return converter(SimpleNamespace(text=text))[0]
    language = "fr-fr" if locale == "fr" else locale
    return espeak.EspeakG2P(language)(text.replace("।", "."))[0]


def render(session, vocab, row, output=None):
    locale = row["id"]
    prefix, speed, sha = VOICES[locale]
    speaker = f"{prefix}_{row['voice'].lower()}"
    styles = np.fromfile(asset(f"voices/{speaker}.bin", sha), dtype="<f4").reshape(-1, 256)
    phones = phonemes(locale, row["text"])
    if not 0 < len(phones) <= len(styles) or set(phones) - vocab.keys():
        raise ValueError(f"{locale}: check phoneme length or unknown symbols in {phones!r}")
    tokens = [vocab[p] for p in phones]
    waveform, = session.run(None, {
        "input_ids": np.array([[0, *tokens, 0]], np.int64),
        "style": styles[[len(tokens) - 1]],
        "speed": np.array([speed], np.float32),
    })
    speech = waveform[0]
    peak = np.max(np.abs(speech))
    if not np.isfinite(peak) or peak == 0:
        raise ValueError(f"Invalid synthesis for {speaker}")
    # Keep the same quiet lead-in and tail on every sample despite varying
    # punctuation pauses from the model. Leave headroom for browser mixing.
    indices = np.flatnonzero(np.abs(speech) > peak * 0.002)
    speech = speech[indices[0]:indices[-1] + 1]
    pcm = np.round(np.pad(speech, int(RATE * 0.4)) * (27000 / peak)).astype("<i2")
    output = output or WEB / "public/audio" / f"{locale}.wav"
    output.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(output), "wb") as audio:
        audio.setparams((1, 2, RATE, len(pcm), "NONE", ""))
        audio.writeframes(pcm.tobytes())
    print(f"{locale}: {speaker}, {len(pcm) / RATE:.2f} s, {phones}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--only", choices=VOICES, help="regenerate one locale")
    args = parser.parse_args()
    rows = json.loads((WEB / "src/app/voices.json").read_text(encoding="utf-8"))
    vocab = json.loads(asset("tokenizer.json", TOKENIZER).read_text())["model"]["vocab"]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    session = ort.InferenceSession(str(asset("onnx/model.onnx", MODEL)), options,
                                   providers=["CPUExecutionProvider"])
    for row in rows:
        if not args.only or row["id"] == args.only:
            render(session, vocab, row)


if __name__ == "__main__":
    main()
