"""Resize the balanced denoising GRU, then fine-tune on training spectra on CUDA."""
import argparse
import json
from pathlib import Path

import numpy as np
import torch

from balance import REFERENCE, error, smooth
from model import Model, cache, gru, loss, predict
from spectral import SPECTRA
from train import CHUNK, SEED, capture

TEACHER = Path("training/candidate-balanced.rnn")


@torch.no_grad()
def resize(width, rows, source=TEACHER):
    src = Model(source)
    dense, voice, noise, suppress, gains, vad = src.layers
    old = src.state_sizes[-1]
    dst = Model.fresh([dense[1].numel(), *src.state_sizes[:2], width])
    for i in (0, 1, 2, 5):
        dst.layers[i].load_state_dict(src.layers[i].state_dict())
    w, r, b = dst.layers[3]
    out, bias = dst.layers[4]
    bias.copy_(gains[1])
    if width >= old:
        # New units start with random input weights and no outgoing connections.
        idx = torch.arange(3*width).view(3, width)[:, :old].flatten()
        w[:, idx] = suppress[0]
        r.zero_()
        r[:old, idx] = suppress[1]
        b[idx] = suppress[2]
        out.zero_()
        out[:old] = gains[0]
    else:
        # Fit the missing activations from the retained ones on training only.
        x, valid = rows[..., :42], rows[..., 64:] >= 0
        d = torch.tanh(x @ dense[0] + dense[1])
        h = [x.new_zeros(x.size(1), k) for k in src.state_sizes]
        v = gru(d, valid, h[0], *voice, torch.relu)
        n = gru(torch.cat((d, v, x), -1), valid, h[1], *noise, torch.relu)
        s = gru(torch.cat((v, n, x), -1), valid, h[2], *suppress, torch.relu)
        a = s[valid[..., 0]].double()
        importance = a.norm(dim=0) * gains[0].norm(dim=1)
        keep = importance.topk(width).indices.sort().values
        gram = a.T @ a
        proj = torch.linalg.solve(gram[keep][:, keep] + 0.01*torch.eye(width), gram[keep]).float()
        idx = torch.arange(3*old).view(3, old)[:, keep].flatten()
        w.copy_(suppress[0][:, idx])
        r.copy_(proj @ suppress[1][:, idx])
        b.copy_(suppress[2][idx])
        out.copy_(proj @ gains[0])
    return dst


def objective(pred, target, spec, previous):
    valid = target[..., 22] >= 0
    g = smooth(pred[..., :22], previous)
    weights = 1 + 2*(spec[..., -1] == 0)
    relative = (error(g, spec)*weights*valid).mean()
    vad = ((pred[..., 22]-target[..., 22]).square()*valid).mean()
    return relative + 0.35*loss(pred, target) + 0.2*vad, g[-1]


def run(args):
    torch.set_num_threads(1)
    torch.manual_seed(SEED)
    rng = np.random.default_rng(SEED)
    out = Path("training/checkpoints/variants") / args.run
    out.mkdir(parents=True)
    data = cache("train")
    val = torch.tensor(cache("val")).transpose(0, 1).contiguous()
    check = resize(args.width, torch.tensor(data[:32]).transpose(0, 1).contiguous())
    check.export(out / "step-0.rnn")
    model = Model(out / "step-0.rnn").cuda()
    optimizer = torch.optim.Adam(model.parameters(), lr=args.lr, fused=True)
    coeff = torch.from_numpy(np.load(SPECTRA)).cuda()
    ref = torch.from_numpy(np.load(REFERENCE)).cuda()
    norm = error(ref, coeff).mean(1)
    if not (norm > 0).all():
        raise ValueError("Incomplete spectral cache")
    coeff /= norm[:, None, None]
    train = torch.cat((torch.tensor(data, device="cuda"), coeff), -1)
    step = capture(model, args.batch, spectral_loss=objective)
    with (out / "metrics.jsonl").open("x") as log:
        print(json.dumps(dict(**vars(args), seed=SEED, torch=torch.__version__,
                              gpu=torch.cuda.get_device_name())), file=log)
        for group in range(1, args.groups+1):
            ids = rng.choice(len(data), args.batch, replace=False)
            batch = train[ids].transpose(0, 1).contiguous()
            for i, block in enumerate(batch.split(CHUNK)):
                value = step(block, i == 0)
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.)
                optimizer.step()
                with torch.no_grad():
                    for p in model.parameters():
                        p.clamp_(-128/256, 127/256)
            if group in (1, 4, 8, 16, 24, 32, 48, 64, 96, 128, args.groups):
                check.load_state_dict(model.state_dict())
                count = group * (2000 // CHUNK)
                check.export(out / f"step-{count}.rnn")
                y = predict(check, val, qat=True)
                mse = (y[..., 22]-val[..., 64]).square()[val[..., 64] >= 0].mean()
                line = json.dumps(dict(step=count, last=value.item(),
                                       loss=loss(y, val[..., 42:]).item(),
                                       vad_mse=mse.item()), allow_nan=False)
                print(line, file=log, flush=True)
                print(args.run, line, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("run")
    parser.add_argument("width", type=int)
    parser.add_argument("--groups", type=int, default=64)
    parser.add_argument("--batch", type=int, default=64)
    parser.add_argument("--lr", type=float, default=0.00015)
    run(parser.parse_args())
