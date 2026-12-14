"""Regenerate the README's static chart from the versioned benchmark reports."""

from html import escape
import json
from math import ceil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "web/src/comparison"
OUT = ROOT / "docs/assets/model-comparison.svg"

NAMES = {
    "input": "Noisy input",
    "v9": "Speech v9",
    "vi": "Voice Isolator",
    "rts": "RTS",
    "dry": "Dry",
    "rnnoise": "RNNoise",
    "medium-speech-v9": "Speech v9",
}
TONES = {"rnnoise": "reference", "vi": "reference", "input": "input", "rts": "rts", "dry": "dry"}


def text(x, y, label, style, anchor="start"):
    return f'<text x="{x:g}" y="{y:g}" class="{style}" text-anchor="{anchor}">{escape(label)}</text>'


def chart(x, number, scope, title, context, direction, rows, ceiling, unit):
    plot = x + 132
    span = 176
    start = 223
    axis = 388
    result = [
        f'<g class="chart"><rect x="{x - 15}" y="109" width="392" height="306" class="panel"/>',
        f'<rect x="{x}" y="124" width="27" height="23" class="tag"/>',
        text(x + 13.5, 140, number, "mono tag-text", "middle"),
        text(x + 37, 140, scope, "mono scope"),
        text(x, 174, title, "heading"),
        text(x, 196, context, "note"),
        text(x + 363, 140, direction, "mono note", "end"),
    ]
    for index, (model, value, label) in enumerate(rows):
        y = start + index * 32
        result.extend((
            text(x, y + 4, NAMES[model], "label"),
            f'<rect x="{plot}" y="{y - 9}" width="{span}" height="11" class="track"/>',
            f'<rect x="{plot}" y="{y - 9}" width="{value / ceiling * span:.2f}" height="11" class="{TONES.get(model, "v9")}"/>',
            text(x + 363, y + 4, label, "mono value", "end"),
        ))
    result.append(f'<path d="M{plot} {axis}h{span} M{plot} {axis - 5}v10 M{plot + span / 2:g} {axis - 5}v10 M{plot + span} {axis - 5}v10" class="axis"/>')
    result.extend((
        text(plot, axis + 16, "0", "mono note"),
        text(plot + span / 2, axis + 16, f"{ceiling / 2:g}", "mono note", "middle"),
        text(plot + span, axis + 16, f"{ceiling:g} {unit}", "mono note", "end"),
        "</g>",
    ))
    return result


def render():
    validation = json.loads((DATA / "published.json").read_text(encoding="utf-8"))["validation"]
    local = json.loads((DATA / "bc250.json").read_text(encoding="utf-8"))
    quality = sorted(((r["id"], r["mean"], f'{r["mean"]:.2f}') for r in validation["rows"]), key=lambda row: -row[1])
    speed = []
    for model in local["models"]:
        fan = next(row for row in model["results"] if row["scenario"] == "fan")
        speed.append((model["id"], fan["rtf"], f'{fan["rtf"]:.3f}'))
    speed.sort(key=lambda row: row[1])

    return "\n".join([
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 848 473" width="848" height="473" role="img" aria-labelledby="title description">',
        '<title id="title">48 kHz denoising comparison</title>',
        '<desc id="description">Two independent charts: published mean speech fidelity, and median processing cost on a BC-250 for simulated fan noise. The speech benchmark does not include RNNoise. CPU timing excludes audio input and output.</desc>',
        """<style>
  text{font-family:system-ui,sans-serif;fill:#22221d}
  .mono{font-family:ui-monospace,monospace}
  .brand,.top-title{fill:#f5f2e9;font-weight:700}
  .brand{font-size:12px;letter-spacing:1.35px}
  .top-title{font-size:30px;letter-spacing:-.65px}
  .heading{font-size:22px;font-weight:750;letter-spacing:-.3px}
  .scope{font-size:11px;font-weight:700;letter-spacing:.5px}
  .note{font-size:12px;fill:#54534b}
  .label{font-size:14px;font-weight:650}
  .value{font-size:14px;font-weight:700}
  .paper{fill:#f5f2e9;stroke:#989381}
  .panel{fill:#fffdf7;stroke:#a6a08f}
  .track{fill:#e9e5d9}
  .axis{stroke:#777164;fill:none}
  .tag{fill:#dded9e}
  .tag-text{fill:#22221d;font-size:12px;font-weight:700}
  .v9{fill:#b15137}
  .reference{fill:#302b36}
  .input{fill:#83786b}
  .rts{fill:#836999}
  .dry{fill:#5d7040}
  @media (prefers-color-scheme:dark){
    text{fill:#f5f2e9}
    .note{fill:#d1cbbb}
    .paper{fill:#1a181e;stroke:#777080}
    .panel{fill:#222027;stroke:#6b6572}
    .track{fill:#36313f}
    .axis{stroke:#a29aa8}
    .v9{fill:#fc947b}
    .reference{fill:#ddd4eb}
    .input{fill:#aa9c8f}
    .rts{fill:#c6afe0}
    .dry{fill:#b8cc7e}
  }
</style>""",
        '<rect x=".5" y=".5" width="847" height="472" class="paper"/>',
        '<path d="M1 1h846v90H1Z" fill="#25212c"/>',
        '<rect x="20" y="22" width="33" height="33" fill="#dded9e"/>',
        '<path d="M25 39h5l3-7 4 13 4-15 3 9h4" fill="none" stroke="#25212c" stroke-width="1.8" stroke-linejoin="round"/>',
        text(65, 33, "NNNOISELESS / DENOISING LAB", "mono brand"),
        text(65, 67, "48 kHz model comparison", "top-title"),
        '<path d="M632 47h196M632 29h196M632 65h196" fill="none" stroke="#4d4656"/>',
        '<path d="M632 47h15l5-3 5 7 6-10 5 8 7-4 6 10 7-16 7 20 7-28 7 33 7-39 8 42 7-28 7 14 7-9 7 8 7-3 7 2h26" fill="none" stroke="#dded9e" stroke-width="1.8" stroke-linejoin="round"/>',
        *chart(35, "A", "PUBLISHED / P257", "Speech fidelity",
               f"VoiceBank–DEMAND · {validation['clips']} files · mean SI-SDR", "HIGHER IS BETTER",
               quality, ceil(max(row[1] for row in quality) / 10) * 10, "dB"),
        *chart(441, "B", "MEASURED / BC-250", "CPU processing cost",
               "Simulated fan noise · median real-time factor", "LOWER IS BETTER",
               speed, ceil(max(row[1] for row in speed)), "RTF"),
        text(20, 439, "Separate tests: published speech scores do not include RNNoise.", "note"),
        text(20, 457, "CPU measurements exclude audio device input and output.", "note"),
        "</svg>",
    ]) + "\n"


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(render(), encoding="utf-8")
