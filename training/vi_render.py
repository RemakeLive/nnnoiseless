"""Inworld Voice Isolator, Apache-2.0. Run in its separate environment, offline."""
import argparse
import hashlib
import json
from pathlib import Path
import resource
import time

import numpy as np
import torch
from inworld.voice_isolation import VoiceIsolator, registry


def render(folder, mode, precision="fp32"):
    name = registry.MODE_MODELS[mode]
    path = Path(registry.resolve(name))
    look = 2 if mode == "streaming" else 0
    model = VoiceIsolator(str(path), mode=mode, device="cuda", precision=precision,
                          lookahead_frames=look)
    meta = dict(model=name, torch=torch.__version__, gpu=torch.cuda.get_device_name(),
                precision=precision, lookahead=look, bytes=path.stat().st_size,
                latency_samples=model.stream().latency_samples if look else None,
                params=sum(p.numel() for p in model.model.parameters()),
                sha256=registry.sha256_file(str(path)))
    records = json.loads((folder/"cases.json").read_text())
    with (folder/f"{mode}.jsonl").open("x") as log:
        print(json.dumps(meta), file=log, flush=True)
        for record in records:
            i = record["index"]
            raw = (folder/f"{i}-mix.pcm").read_bytes()
            x = np.frombuffer(raw, "<i2").astype("f") / 32768
            torch.cuda.synchronize()
            torch.cuda.reset_peak_memory_stats()
            start = time.perf_counter()
            y = model.isolate(x, 48000)
            torch.cuda.synchronize()
            sec = time.perf_counter()-start
            if y.shape != x.shape or not np.isfinite(y).all():
                raise ValueError(f"Invalid output for {i}")
            y.astype("<f4").tofile(folder/f"{i}-{mode}.f32")
            row = dict(index=i, seconds=sec, samples=len(y), peak=torch.cuda.max_memory_allocated(),
                       rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                       input_sha256=hashlib.sha256(raw).hexdigest(),
                       output_sha256=hashlib.sha256(y.astype("<f4")).hexdigest())
            print(json.dumps(row), file=log, flush=True)
            if i % 10 == 0:
                print(mode, i, sec, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("mode", choices=registry.MODE_MODELS)
    parser.add_argument("--precision", choices=("fp32", "fp16"), default="fp32")
    args = parser.parse_args()
    torch.set_num_threads(1)
    render(args.folder, args.mode, args.precision)
