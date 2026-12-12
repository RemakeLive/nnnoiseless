"""QAT on Xiph. Optional teacher supervision only on training mixtures."""
import argparse
import json
from pathlib import Path
import time

import numpy as np
import torch

from balance import error, smooth
from model import Model, cache, loss, predict
from spectral import SPECTRA, quadratic
from suite import digest
from train import CHUNK, SEED, capture
from variants import resize
from prepare import sources
from vi_augment import COUNT, TEACH, example
from vi_score import BASES, read_log

INITIAL = BASES["best"]
BATCH = 64
STEPS = (640, 1280, 2560, 3840)
OUT = Path("training/checkpoints/vi")


@torch.no_grad()
def normalize(folder):
    """Estimate per-clip error scale using the starting model on training only."""
    extra = np.load(folder/"extra.npy", mmap_mode="r")
    old, coeff = cache("train"), np.load(SPECTRA, mmap_mode="r")
    if len(read_log(folder/"extra.jsonl")) != COUNT or len(old) != len(coeff):
        raise ValueError("Incomplete cache")
    model = Model(INITIAL)
    scales = []
    for rows, spectra in [(extra[..., :65], extra[..., 65:]), (old, coeff)]:
        for j in range(0, len(rows), 128):
            x = torch.tensor(rows[j:j+128]).transpose(0, 1).contiguous()
            pred = predict(model, x)[..., :22]
            prev = torch.zeros_like(pred[0])
            for chunk in pred.split(CHUNK):
                chunk.copy_(smooth(chunk, prev))
                prev = chunk[-1]
            spec = torch.tensor(spectra[j:j+128])
            mse = error(pred.transpose(0, 1), spec).mean(1)
            # Limit the leverage of near-perfect clips, including pure noise.
            floor = spec[..., -1].mean(1)*.003 + spec[..., :43].sum(-1).mean(1)*.0005
            scales.append(torch.maximum(mse, floor).clamp_min(1))
    np.save(folder/"scales.npy", torch.cat(scales).numpy())


def teacher(folder):
    """Blend the quadratic targets, preserving digital pauses and all VAD targets."""
    meta, *log = read_log(folder/"offline.jsonl")
    if len(log) != TEACH or meta["model"] != "voice-isolator-v1":
        raise ValueError("Incomplete teacher")
    inputs = list(sources())
    targets = np.load(folder/"extra.npy", mmap_mode="r")[:TEACH, :, 65:].copy()
    with (folder/"teacher.jsonl").open("x") as out:
        print(json.dumps(meta), file=out)
        for i, (row, target) in enumerate(zip(log, targets)):
            path, raw = folder/f"{i}-mix.pcm", folder/f"{i}-offline.f32"
            if digest(path) != row["input_sha256"] or digest(raw) != row["output_sha256"]:
                raise ValueError(f"Unexpected teacher data {i}")
            x = np.fromfile(path, "<i2")
            t = np.fromfile(raw, "<f4")*32768
            spec = quadratic(np.stack([t, x], 1))
            # Compare the teacher and the unprocessed mixture to the clean stem.
            pair, record = example(inputs, i)
            if not np.array_equal(pair[:, 1], x):
                raise ValueError(f"Training pair mismatch {i}")
            s = pair[:, 0].astype("d")
            mse = np.mean((t-s)**2)
            snr = 10*np.log10(np.mean(s*s)/mse)
            alpha = .35 if snr > max(4, record["snr_db"]) else 0.
            active = target[:, -1] > 0
            target[active, 43:] += alpha*(spec[active, 43:] - target[active, 43:])
            print(json.dumps(dict(**row, teacher_snr=snr, alpha=alpha), allow_nan=False), file=out)
    np.save(folder/"teacher.npy", targets)


def objective(pred, target, spec, previous):
    valid = target[..., 22] >= 0
    g = smooth(pred[..., :22], previous)
    quiet = (spec[..., -1] == 0) & valid
    relative = error(g, spec).clamp_min(0)
    vad = ((pred[..., 22]-target[..., 22]).square()*valid).mean()
    # Log penalty also rewards reducing leakage in already quiet pauses.
    cost = (relative*valid).mean() + .18*(torch.log1p(relative*1000)*quiet).mean()
    return cost + .25*loss(pred, target) + .2*vad, g[-1]


def run(folder, width, control=False):
    torch.manual_seed(SEED)
    rng = np.random.default_rng(SEED)
    name = ("control" if control else "vi")+str(width)
    out = OUT/name
    out.mkdir(parents=True)
    check = resize(width, None, INITIAL)
    check.export(out/"step-0.rnn")
    model = Model(out/"step-0.rnn").cuda()
    lr = .00006
    optimizer = torch.optim.Adam(model.parameters(), lr=lr, fused=True)
    extra = torch.tensor(np.load(folder/"extra.npy", mmap_mode="r"), device="cuda")
    if not control:
        extra[:TEACH, :, 65:] = torch.from_numpy(np.load(folder/"teacher.npy"))
    old = torch.cat([torch.tensor(x, device="cuda") for x in
                     (cache("train"), np.load(SPECTRA, mmap_mode="r"))], -1)
    train = torch.cat((extra, old))
    del extra, old
    scale = torch.from_numpy(np.load(folder/"scales.npy")).cuda()
    train[..., 65:] /= scale[:, None, None]
    step = capture(model, BATCH, spectral_loss=objective)
    with (out/"train.jsonl").open("x") as log:
        config = dict(name=name, width=width, control=control, batch=BATCH, lr=lr,
                      seed=SEED, torch=torch.__version__, initial=digest(INITIAL),
                      gpu=torch.cuda.get_device_name(), sequences=len(train))
        print(json.dumps(config), file=log)
        start = time.perf_counter()
        values = []
        count = 0
        while count < max(STEPS):
            ids = np.r_[rng.choice(TEACH, 8, replace=False),
                        TEACH+rng.choice(len(train)-TEACH, BATCH-8, replace=False)]
            batch = train[ids].transpose(0, 1).contiguous()
            for i, block in enumerate(batch.split(CHUNK)):
                values.append(step(block, i == 0))
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.)
                optimizer.step()
                with torch.no_grad():
                    for p in model.parameters():
                        p.clamp_(-128/256, 127/256)
                count += 1
            if count in STEPS:
                dest = out/f"step-{count}.rnn"
                check.load_state_dict(model.state_dict())
                check.export(dest)
                line = json.dumps(dict(step=count, mean_loss=torch.stack(values).mean().item(),
                                       seconds=time.perf_counter()-start, sha256=digest(dest),
                                       peak=torch.cuda.max_memory_allocated()), allow_nan=False)
                print(name, line, flush=True)
                print(line, file=log, flush=True)
                values.clear()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("action", choices=["normalize", "teacher", "train", "control"])
    parser.add_argument("--width", type=int, choices=(256, 384, 512), default=256)
    args = parser.parse_args()
    torch.set_num_threads(1)
    if args.action == "normalize":
        normalize(args.folder)
    elif args.action == "teacher":
        teacher(args.folder)
    else:
        run(args.folder, args.width, args.action == "control")
