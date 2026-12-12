"""Fine-tune with truncated gradients on a proxy for relative waveform error."""
import argparse
import json
from pathlib import Path

import numpy as np
import torch

from model import Model, cache, loss, predict
from prepare import CACHE, SEED
from spectral import SPECTRA
from waveform import manifest

REFERENCE = CACHE / "balance-reference.npy"


def smooth(g, previous):
    # Decay of 0.6 per frame as in DenoiseState. Valid for short, active chunks.
    decay = 0.6**torch.arange(1, len(g)+1, device=g.device, dtype=g.dtype)[:, None, None]
    peaks = torch.cummax(g / decay, dim=0).values
    return torch.maximum(peaks, previous)*decay


def error(g, coefficients):
    diag, cross, match, clean = coefficients.split([22, 21, 22, 1], dim=-1)
    return ((diag*g - 2*match)*g).sum(-1) + (cross*g[..., 1:]*g[..., :-1]).sum(-1) + clean[..., 0]


@torch.no_grad()
def reference():
    data = cache("train")
    model = Model()
    if REFERENCE.exists():
        raise FileExistsError(REFERENCE)
    out = np.lib.format.open_memmap(REFERENCE, mode="w+", dtype="<f4",
                                    shape=(len(data), 2000, 22))
    for start in range(0, len(data), 128):
        rows = torch.tensor(data[start:start+128]).transpose(0, 1).contiguous()
        pred = predict(model, rows)[..., :22]
        prev = torch.zeros_like(pred[0])
        for chunk in pred.split(50):
            chunk.copy_(smooth(chunk, prev))
            prev = chunk[-1]
        out[start:start+len(rows[0])] = pred.transpose(0, 1).numpy()
        print(start+len(rows[0]), flush=True)
    out.flush()


def train(args):
    torch.manual_seed(SEED)
    rng = np.random.default_rng(SEED)
    data = cache("train")
    coeff = torch.from_numpy(np.load(SPECTRA))
    ref = torch.from_numpy(np.load(REFERENCE))
    normalization = error(ref, coeff).mean(1)
    if not (normalization > 0).all():
        raise ValueError("Incomplete spectral cache")
    coeff /= normalization[:, None, None]
    # Penalize changes to the embedded model on cleaner training examples.
    clean = torch.tensor([r["snr_db"] is None or r["snr_db"] >= 10
                          for r in manifest("train")])
    val = torch.tensor(cache("val")).transpose(0, 1).contiguous()
    model = Model()
    for i in range(args.freeze):
        model.layers[i].requires_grad_(False)
    optimizer = torch.optim.Adam(model.parameters(), lr=args.lr)
    out = Path("training/checkpoints/balance") / args.run
    out.mkdir(parents=True)
    with (out / "metrics.jsonl").open("x") as log:
        print(json.dumps(vars(args)), file=log, flush=True)
        step = 0
        for group in range(1, args.groups+1):
            ids = rng.choice(len(data), args.batch, replace=False)
            rows = torch.from_numpy(data[ids]).transpose(0, 1).contiguous()
            spectra = coeff[ids].transpose(0, 1).contiguous()
            prev = torch.zeros(args.batch, 22)
            state = None
            teacher = ref[ids].transpose(0, 1).contiguous()
            for chunk, spec, base in zip(rows.split(50), spectra.split(50), teacher.split(50)):
                optimizer.zero_grad(set_to_none=True)
                valid = chunk[..., 64:] >= 0
                pred, state = model(chunk[..., :42], valid, state, qat=True)
                state = [h.detach() for h in state]
                g = smooth(pred[..., :22], prev)
                prev = g[-1].detach()
                # Extra weight on digital pauses, independent of the soft VAD label.
                weights = 1 + args.pause*(spec[..., -1] == 0)
                relative = (error(g, spec)*weights*valid[..., 0]).mean()
                target = chunk[..., 42:]
                vad = ((pred[..., 22]-target[..., 22]).square()*valid[..., 0]).mean()
                objective = relative + args.feature*loss(pred, target) + args.vad*vad
                if args.quiet:
                    # Log power ratio on digital pauses. The floor avoids exploding
                    # gradients on the cleanest examples. Average over all frames.
                    quiet = (spec[..., -1] == 0) & valid[..., 0]
                    ratio = (error(g, spec)+0.001)/(error(base, spec)+0.001)
                    objective += args.quiet*(ratio.log()*quiet).mean()
                if args.anchor:
                    delta = g - base
                    change = (spec[..., :22]*delta.square()).sum(-1)
                    change += (spec[..., 22:43]*delta[..., 1:]*delta[..., :-1]).sum(-1)
                    objective += args.anchor*(change*clean[ids]*valid[..., 0]).mean()
                objective.backward()
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1., error_if_nonfinite=True)
                optimizer.step()
                with torch.no_grad():
                    for p in model.parameters():
                        p.clamp_(-128/256, 127/256)
                step += 1
            if group in (1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128, args.groups):
                model.export(out / f"step-{step}.rnn")
                y = predict(model, val, qat=True)
                mse = (y[..., 22]-val[..., 64]).square()[val[..., 64] >= 0].mean()
                line = json.dumps(dict(step=step, loss=loss(y, val[..., 42:]).item(),
                                       vad_mse=mse.item()), allow_nan=False)
                print(line, file=log, flush=True)
                print(args.run, line, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("run")
    parser.add_argument("--groups", type=int, default=32)
    parser.add_argument("--batch", type=int, default=64)
    parser.add_argument("--lr", type=float, default=0.00012)
    parser.add_argument("--feature", type=float, default=0.15)
    parser.add_argument("--vad", type=float, default=0.2)
    parser.add_argument("--pause", type=float, default=0.)
    parser.add_argument("--quiet", type=float, default=0.)
    parser.add_argument("--anchor", type=float, default=0.)
    parser.add_argument("--freeze", type=int, default=0)
    args = parser.parse_args()
    torch.set_num_threads(1)
    if args.run == "reference":
        reference()
    else:
        train(args)
