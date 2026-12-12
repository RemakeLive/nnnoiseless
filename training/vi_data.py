"""Build clean/mix pairs only in a scratch directory."""
import argparse
import json
from pathlib import Path

from prepare import sources
from suite import cases, generate


def write(folder, pairs):
    folder.mkdir(parents=True, exist_ok=True)
    records = []
    for pair, info in pairs:
        for j, channel in enumerate(("clean", "mix")):
            pair[:, j].tofile(folder/f"{info['index']}-{channel}.pcm")
        records.append(info)
    (folder/"cases.json").write_text(json.dumps(records, indent=2)+"\n")


def validation(folder):
    inputs = list(sources())
    src = Path("training/results/variants/validation.jsonl")
    expected = json.loads(src.open().readline())["cases"]

    def pairs():
        for i, case in enumerate(cases()):
            pair, info = generate("val", i, case, inputs)
            if info != expected[i]:
                raise ValueError(f"Changed validation case {i}")
            yield pair, info

    write(folder, pairs())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    validation(parser.parse_args().folder)
