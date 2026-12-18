"""Synthesize dry tour narration with Supertonic 3 (supertonic==1.3.1)."""
import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from supertonic import TTS

LANGUAGES = ("es", "en")
SPOKEN = {
    "es": {"tono9": "tono nueve", "sala75": "sala setenta y cinco", "mix90": "mix noventa",
           "v9": "uve nueve", "RTS": "erre te ese", "CPU": "ce pe u",
           "431": "cuatrocientas treinta y una", "278": "doscientos setenta y ocho",
           "289": "doscientos ochenta y nueve", "0,19": "cero coma diecinueve",
           "68 %": "sesenta y ocho por ciento", "44": "cuarenta y cuatro",
           "233": "doscientos treinta y tres", "small": "esmol", "tiny": "táini",
           "dry": "drái", "base y": "Béis y", "Xeon": "Síon", "Rust": "Rast", "i10": "y diez"},
    "en": {"tono9": "tono nine", "sala75": "sala seventy five", "mix90": "mix ninety",
           "v9": "vee nine", "RTS": "R T S", "CPU": "C P U", "431": "four hundred and thirty one",
           "278": "two hundred and seventy eight", "289": "two hundred and eighty nine",
           "0.19": "zero point one nine", "68%": "sixty eight percent", "44": "forty four",
           "233": "two hundred and thirty three", "Xeon": "zee on", "two-megabyte": "two megabyte", "i10": "I ten"},
}


def narration(lang):
    script = Path(__file__).resolve().parents[1] / "web/src/tour/script.json"
    for cue in json.loads(script.read_text(encoding="utf-8")):
        if cue["id"] in {"before", "sample", "listen"}:
            continue
        text = cue[lang].replace("|", " ")
        for term, pronunciation in SPOKEN[lang].items():
            text = text.replace(term, pronunciation)
        if cue["id"] in ("tono9", "compact"):
            text = text[0].upper() + text[1:]
        if lang == "en" and cue["id"] == "sala":
            text = text.replace("Inworld. tono", "Inworld, Tono")
        yield cue["id"], text


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_dir", type=Path, help="Local Supertonic 3 model folder")
    parser.add_argument("output", type=Path)
    parser.add_argument("--lang", choices=LANGUAGES)
    parser.add_argument("--only", help="Generate a single cue")
    args = parser.parse_args()
    model = TTS(model_dir=args.model_dir, auto_download=False, intra_op_num_threads=3)
    style = model.get_voice_style("F5")
    for lang in [args.lang] if args.lang else LANGUAGES:
        folder = args.output / lang
        folder.mkdir(parents=True, exist_ok=True)
        lines = dict(narration(lang))
        if args.only and args.only not in lines:
            parser.error("Unknown narration cue")
        for name in [args.only] if args.only else lines:
            # Rebuilding an individual line should match the full batch.
            np.random.seed(761)
            audio, _ = model.synthesize(lines[name], style, lang=lang, total_steps=10, speed=1.03)
            peak = np.max(np.abs(audio))
            if not np.isfinite(peak) or not peak:
                raise ValueError(f"Invalid take for {lang}/{name}")
            sf.write(folder / (name + ".wav"), audio.flatten() * .77 / peak,
                     model.sample_rate, subtype="PCM_24")
