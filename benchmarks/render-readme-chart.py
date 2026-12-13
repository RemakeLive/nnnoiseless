"""Regenerate the README's static SVG from the versioned comparison reports."""

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "web/src/comparison"
OUT = ROOT / "docs/assets/model-comparison.svg"

published = json.loads((DATA / "published.json").read_text(encoding="utf-8"))
local = json.loads((DATA / "bc250.json").read_text(encoding="utf-8"))
names = {
    "input": "Noisy input",
    "v9": "Speech v9",
    "vi": "Voice Isolator",
    "rts": "RTS",
    "dry": "Dry",
    "rnnoise": "RNNoise",
    "medium-speech-v9": "Speech v9",
}
quality = [
    (row["id"], row["mean"], f'{row["mean"]:.2f} dB')
    for row in sorted(published["validation"]["rows"], key=lambda r: -r["mean"])
]
speed = []
for model in local["models"]:
    fan = next(row for row in model["results"] if row["scenario"] == "fan")
    speed.append((model["id"], fan["rtf"], f'{fan["rtf"]:.3f}'))
speed.sort(key=lambda row: row[1])
palette = {"input": "#7b8f84", "vi": "#5368a2", "rnnoise": "#5368a2"}
out = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 300" role="img" aria-labelledby="title description">',
    '<title id="title">Denoising model comparison</title>',
    '<desc id="description">VoiceBank–DEMAND speech fidelity is published data. CPU speed is measured separately on the BC-250 using recorded speech and simulated fan noise.</desc>',
    '<rect width="740" height="300" rx="12" fill="#ecf3ef"/>',
    '<rect x="8" y="8" width="724" height="284" rx="8" fill="#fff"/>',
    '<g font-family="system-ui, sans-serif" fill="#142424">',
    '<text x="24" y="35" font-size="19" font-weight="700">48 kHz denoising comparison</text>',
    '<line x1="367" y1="55" x2="367" y2="254" stroke="#d8e4df"/>',
]


def text(x, y, label, size, extra=""):
    out.append(f'<text x="{x}" y="{y}" font-size="{size}" {extra}>{html.escape(label)}</text>')


def chart(x, heading, context, rows, max_value):
    text(x, 72, heading, 15, 'font-weight="700"')
    text(x, 91, context, 12, 'fill="#3e5751"')
    for index, (model, value, label) in enumerate(rows):
        y = 120 + index * 29
        text(x, y, names[model], 13)
        out.append(f'<rect x="{x + 107}" y="{y - 9}" width="162" height="8" rx="2" fill="#edf3f0"/>')
        width = min(162, max(1, value / max_value * 162))
        color = palette.get(model, "#087c68")
        out.append(f'<rect x="{x + 107}" y="{y - 9}" width="{width:.1f}" height="8" rx="2" fill="{color}"/>')
        text(x + 326, y, label, 12, 'text-anchor="end" font-family="monospace" font-weight="600"')


chart(24, "Speech fidelity · higher is better", "Published VoiceBank–DEMAND · 431 files", quality, 20)
chart(385, "CPU cost · lower is better", "BC-250 · simulated fan · real-time factor", speed, 1)
text(24, 276, "Different workloads. Published speech scores do not include RNNoise. CPU timing excludes audio I/O.", 12, 'fill="#3e5751"')
out.extend(["</g>", "</svg>"])
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("\n".join(out) + "\n", encoding="utf-8")
