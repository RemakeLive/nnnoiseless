"""Build the bilingual narration banks. Wording and editorial timing live in script.json."""
import argparse
import hashlib
import json
import subprocess
import wave

from generate_voices import CACHE, MODEL, RATE, TOKENIZER, WEB, asset, np, ort, render

NAMES = {
    "es": {"Inworld": "Ín güorld", "tono9": "tono nueve", "sala75": "sala setenta y cinco",
           "mix90": "mix noventa", "v9": "uve nueve", "RTS": "erre te ese", "CPU": "ce pe u",
           "431": "cuatrocientas treinta y una", "278": "doscientos setenta y ocho", "289": "doscientos ochenta y nueve",
           "0,19": "cero coma diecinueve", "68 %": "sesenta y ocho por ciento", "44": "cuarenta y cuatro",
           "233": "doscientos treinta y tres", "small": "esmol", "tiny": "táini", "dry": "drái", "base y": "beis y",
           "Xeon": "Xeón", "Rust": "Rast"},
    "en": {"tono9": "tono nine", "sala75": "sala seventy five", "mix90": "mix ninety", "v9": "vee nine",
           "RTS": "R T S", "CPU": "C P U", "431": "four hundred and thirty one",
           "278": "two hundred and seventy eight", "289": "two hundred and eighty nine",
           "0.19": "zero point one nine", "68%": "sixty eight percent", "44": "forty four",
           "233": "two hundred and thirty three", "Xeon": "zee on"},
}


def phrase(session, vocab, cue, lang):
    spoken = cue[lang].replace("|", " ").replace("¿", "")
    for name, pronunciation in NAMES[lang].items():
        spoken = spoken.replace(name, pronunciation)
    voice = ("es", "alex") if lang == "es" else ("en-us", "heart")
    if lang == "en" and cue["id"] == "sample":
        voice = ("en-gb", "george")
    key = hashlib.sha256(str((spoken, voice)).encode()).hexdigest()
    path = CACHE / "tour" / (key + ".wav")
    if not path.exists():
        render(session, vocab, {"id": voice[0], "voice": voice[1], "text": spoken}, path)
    with wave.open(str(path)) as src:
        x = np.frombuffer(src.readframes(src.getnframes()), "<i2")[9600:-9600]
    length = cue["seconds"] * RATE
    tempo = max(1, len(x) / (length - int(.34 * RATE)))
    if tempo > 1:
        raw = subprocess.check_output([
            "ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-i", "-",
            "-af", f"atempo={tempo}", "-f", "s16le", "-",
        ], input=x.tobytes())
        x = np.frombuffer(raw, "<i2")
    if len(x) > length:
        raise ValueError(cue["id"])
    lead = min(int(.24 * RATE), (length - len(x)) // 2)
    print(f"{lang} {cue['id']:12} tempo {tempo:.2f}  tail {(length - len(x) - lead) / RATE:.2f}", flush=True)
    return np.pad(x, (lead, length - len(x) - lead))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=NAMES)
    parser.add_argument("--only", help="regenerate a single cue")
    args = parser.parse_args()
    script = json.loads((WEB / "src/tour/script.json").read_text(encoding="utf-8"))
    vocab = json.loads(asset("tokenizer.json", TOKENIZER).read_text())["model"]["vocab"]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    session = ort.InferenceSession(str(asset("onnx/model.onnx", MODEL)), options,
                                   providers=["CPUExecutionProvider"])
    for lang in [args.lang] if args.lang else NAMES:
        dest = WEB / "public/tour" / lang
        dest.mkdir(exist_ok=True, parents=True)
        for cue in script:
            if cue["id"] == "before":  # Rendered as an aligned pair by render_wave_examples.py.
                continue
            if args.only and cue["id"] != args.only:
                continue
            x = phrase(session, vocab, cue, lang)
            path = dest / (cue["id"] + ".flac")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE),
                            "-i", "-", "-compression_level", "8", str(path)], input=x.tobytes(), check=True)


if __name__ == "__main__":
    main()
