"""Render the opening and listening takes with Kokoro, independently of narration."""
import argparse
import json
from pathlib import Path

from generate_voices import MODEL, TOKENIZER, VOICES, WEB, asset, ort, render


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    args = parser.parse_args()
    vocab = json.loads(asset("tokenizer.json", TOKENIZER).read_text())["model"]["vocab"]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    session = ort.InferenceSession(str(asset("onnx/model.onnx", MODEL)), options,
                                   providers=["CPUExecutionProvider"])
    tour = WEB / "src/tour"
    script = json.loads((tour / "script.json").read_text())
    opening = next(c for c in script if c["id"] == "before")
    examples = json.loads((tour / "examples.json").read_text())
    VOICES["es"] = ("ef", .95, "f66ec66bd295acb18372e37008533a9a3228483ccd294e7538d5d9294ac9a532")
    for index, (lang, locale, voice) in enumerate([("es", "es", "dora"), ("en", "en-us", "heart")]):
        lines = {f"before-{i}": text for i, text in enumerate(opening[lang].split("|"))}
        lines.update({name: pair[index] for name, pair in examples.items()})
        for name, text in lines.items():
            render(session, vocab, {"id": locale, "voice": voice, "text": text.replace("¿", "")},
                   args.folder / f"{lang}-{name}.wav")


if __name__ == "__main__":
    main()
