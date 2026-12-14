"""Regenerate the English tour audio with the studio's pinned Kokoro models."""
import json

from generate_voices import MODEL, TOKENIZER, WEB, asset, ort, render


def main():
    script = json.loads((WEB / "src/tour/script.json").read_text(encoding="utf-8"))
    vocab = json.loads(asset("tokenizer.json", TOKENIZER).read_text())["model"]["vocab"]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    session = ort.InferenceSession(str(asset("onnx/model.onnx", MODEL)), options,
                                   providers=["CPUExecutionProvider"])
    for cue in script:
        locale, speaker = ("en-gb", "george") if cue["id"] == "sample" else ("en-us", "heart")
        render(session, vocab, {"id": locale, "voice": speaker, "text": cue["text"]},
               WEB / "public/tour" / (cue["id"] + ".wav"))


if __name__ == "__main__":
    main()
