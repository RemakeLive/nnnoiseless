"""Build the bilingual narration banks with local Supertonic 3 (female voice).

Wording and editorial timing live in web/src/tour/script.json. Output contract
matches generate_tour.py: one 24 kHz mono flac per cue in web/public/tour/<lang>/,
exactly cue["seconds"] long, voice fitted into the slot with atempo when needed.
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from supertonic import TTS

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
RATE = 24000
VOICE_STYLE = "F5"  # Female voice, user-approved
SPEED = 1.03

SPOKEN = {
    "es": {"Inworld": "Ín güorld", "i10": "y diez", "CPU": "ce pe u",
           "431": "cuatrocientas treinta y una", "300": "trescientos",
           "0,45": "cero coma cuarenta y cinco", "0,3": "cero coma tres",
           "233": "doscientos treinta y tres", "44": "cuarenta y cuatro", "20": "veinte",
           "48": "cuarenta y ocho", "24": "veinticuatro",
           "small": "esmol", "tiny": "táini", "base": "béis",
           "Xeon": "Síon", "Rust": "Rast"},
    "en": {"i10": "eye ten", "CPU": "C P U", "431": "four hundred and thirty one",
           "300": "three hundred", "0.45": "zero point four five", "0.3": "zero point three",
           "233": "two hundred and thirty three", "44": "forty four", "20": "twenty",
           "48": "forty eight", "24": "twenty four",
           "Xeon": "zee on"},
}

FFMPEG = "/home/ubuntu/bin/ffmpeg"


def spoken_text(cue, lang):
    text = cue[lang].replace("|", " ").replace("¿", "")
    for term, pronunciation in SPOKEN[lang].items():
        text = text.replace(term, pronunciation)
    return text


def resample_fit(audio, src_rate, seconds, cue_id):
    """Resample to RATE, tempo-fit into the slot, pad with a short lead-in."""
    duration = len(audio) / src_rate
    raw = subprocess.check_output([
        FFMPEG, "-loglevel", "error", "-f", "f32le", "-ar", str(src_rate), "-i", "-",
        "-af", f"aresample={RATE}", "-f", "s16le", "-",
    ], input=np.ascontiguousarray(audio, dtype="<f4").tobytes())
    x = np.frombuffer(raw, "<i2").copy()
    # trim silence margins for an honest length
    peak = np.max(np.abs(x))
    active = np.flatnonzero(np.abs(x) > peak * 0.004)
    if active.size:
        x = x[max(0, active[0] - 600):active[-1] + 1200]
    length = int(seconds * RATE)
    tempo = max(1.0, len(x) / (length - int(.34 * RATE)))
    if tempo > 1.35:
        raise ValueError(f"{cue_id}: needs a shorter reading ({tempo:.2f}x)")
    if tempo > 1:
        raw = subprocess.check_output([
            FFMPEG, "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-i", "-",
            "-af", f"atempo={tempo:.4f}", "-f", "s16le", "-",
        ], input=x.tobytes())
        x = np.frombuffer(raw, "<i2").copy()
    if len(x) > length:
        raise ValueError(f"{cue_id}: does not fit ({len(x) / RATE:.2f}s > {seconds}s)")
    lead = min(int(.24 * RATE), (length - len(x)) // 2)
    tail = (length - len(x) - lead) / RATE
    print(f"  {cue_id:12} raw {duration:.2f}s tempo {tempo:.2f} tail {tail:.2f}", flush=True)
    return np.pad(x, (lead, length - len(x) - lead))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=SPOKEN)
    parser.add_argument("--only", help="regenerate a single cue")
    args = parser.parse_args()
    script = json.loads((WEB / "src/tour/script.json").read_text(encoding="utf-8"))
    model = TTS(auto_download=True, intra_op_num_threads=4)
    style = model.get_voice_style(VOICE_STYLE)
    for lang in [args.lang] if args.lang else SPOKEN:
        dest = WEB / "public/tour" / lang
        dest.mkdir(exist_ok=True, parents=True)
        for cue in script:
            if cue["id"] == "before":  # rendered as an aligned pair by the examples pipeline
                continue
            if args.only and cue["id"] != args.only:
                continue
            np.random.seed(761)  # deterministic per cue, independent of batch order
            audio, _ = model.synthesize(spoken_text(cue, lang), style, lang=lang,
                                        total_steps=10, speed=SPEED)
            audio = audio.flatten()
            peak = np.max(np.abs(audio))
            if not np.isfinite(peak) or not peak:
                raise ValueError(f"invalid take for {lang}/{cue['id']}")
            audio = audio * .77 / peak
            x = resample_fit(audio, model.sample_rate, cue["seconds"], cue["id"])
            path = dest / (cue["id"] + ".flac")
            subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE),
                            "-i", "-", "-compression_level", "8", str(path)],
                           input=x.tobytes(), check=True)
    print("narration bank complete")


if __name__ == "__main__":
    main()
