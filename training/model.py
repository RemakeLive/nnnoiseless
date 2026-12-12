"""Local RnnModel layout. Matrices use [input, output] as in src/rnn.rs."""
from pathlib import Path
import struct

import numpy as np
import torch
from torch import nn

BASE = Path("src/weights.rnn")
HEADER = struct.pack("<4sHH", b"NNNM", 2, 6)
# kind, activation, inputs, units
LAYERS = [(0, 0, 42, 24), (1, 2, 24, 24), (1, 2, 90, 48),
          (1, 2, 114, 96), (0, 1, 96, 22), (0, 1, 24, 1)]


def quantize(x):
    return (x * 256).round().clamp(-128, 127)


class Model(nn.Module):
    def __init__(self, path=BASE):
        super().__init__()
        data = Path(path).read_bytes()
        v2 = data.startswith(HEADER)
        pos = len(HEADER) if v2 else 0
        self.layers = nn.ModuleList()
        for kind, act, inputs, n in LAYERS:
            header = (struct.pack("<BBII", kind, act, inputs, n) if v2
                      else bytes([inputs, n, act]))
            if not data.startswith(header, pos):
                raise ValueError(f"Incompatible layer at offset {pos}")
            pos += len(header)
            shapes = [(inputs, 3*n), (n, 3*n), (3*n,)] if kind else [(inputs, n), (n,)]
            layer = nn.ParameterList()
            for shape in shapes:
                values = np.frombuffer(data, np.int8, int(np.prod(shape)), pos)
                pos += values.size
                layer.append(nn.Parameter(torch.tensor(values.reshape(shape), dtype=torch.float32) / 256))
            self.layers.append(layer)
        if pos != len(data):
            raise ValueError("Trailing weight data")

    def export(self, path):
        with Path(path).open("wb") as f:
            f.write(HEADER)
            for desc, layer in zip(LAYERS, self.layers):
                f.write(struct.pack("<BBII", *desc))
                for p in layer:
                    f.write(quantize(p.detach()).to(torch.int8).cpu().numpy().tobytes())

    def forward(self, x, valid, state=None, qat=False):
        # Time-major, batch second. Straight-through gradients for i8 rounding.
        def weights(layer):
            for p in layer:
                yield p + (quantize(p)/256 - p).detach() if qat else p

        if state is None:
            state = [x.new_zeros(x.shape[1], n) for n in (24, 48, 96)]
        dense, voice, noise, suppress, gains, vad = map(weights, self.layers)
        w, b = dense
        d = torch.tanh(x @ w + b)
        v = gru(d, valid, state[0], *voice)
        n = gru(torch.cat((d, v, x), -1), valid, state[1], *noise)
        s = gru(torch.cat((v, n, x), -1), valid, state[2], *suppress)
        wg, bg = gains
        wv, bv = vad
        pred = torch.cat((s @ wg + bg, v @ wv + bv), -1).sigmoid()
        return pred * valid, (v[-1], n[-1], s[-1])


def gru(x, valid, h, w, recurrent, bias):
    n = h.shape[-1]
    gates, candidate = recurrent.split([2*n, n], -1)
    rows = []
    for xt, active in zip((x @ w + bias).unbind(), valid.unbind()):
        zr, c = xt.split([2*n, n], -1)
        z, r = (zr + h @ gates).sigmoid().chunk(2, -1)
        c = torch.relu(c + (r * h) @ candidate)
        h = torch.where(active, z*h + (1-z)*c, h)
        rows.append(h)
    return torch.stack(rows)


def cache(split):
    base = Path("training/cache") / split
    rows = np.memmap(base.with_suffix(".f32"), "<f4", "r").reshape(-1, 2000, 65)
    # A preallocated memmap can have its full size after an interrupted build.
    with base.with_suffix(".jsonl").open() as manifest:
        if sum(1 for _ in manifest) != len(rows):
            raise ValueError(f"Incomplete cache: {split}")
    return rows


def loss(pred, target):
    g = target[..., :22]
    valid = g >= 0
    err2 = (pred[..., :22].clamp_min(1e-8).sqrt() - g.clamp_min(0).sqrt()).square()
    gain = ((err2 + 10*err2.square()) * valid).sum() / valid.sum().clamp_min(1)
    vad = target[..., 22]
    activity = ((pred[..., 22] - vad).square() * (vad >= 0)).sum() / (vad >= 0).sum().clamp_min(1)
    return gain + 0.1*activity


@torch.no_grad()
def predict(model, rows, qat=False):
    state = None
    predictions = []
    for block in rows.split(50):
        y, state = model(block[..., :42], block[..., 64:] >= 0, state, qat)
        predictions.append(y)
    return torch.cat(predictions)


if __name__ == "__main__":
    import json
    import os
    import subprocess
    import sys

    torch.set_num_threads(1)
    path = sys.argv[1]
    model = Model(path)
    output = Path(os.getenv("NNN_OUTPUT_DIR", "training/cache"))
    # Refresh both .pred files from the same weights before comparing.
    subprocess.run(["cargo", "test", "--locked", "--release", "--lib", "predict_cache",
                    "--", "--ignored"], env=dict(os.environ, NNN_MODEL=path),
                   stdout=sys.stderr, check=True)
    scores = {}
    for split in ("val", "test"):
        rows = torch.tensor(cache(split)).transpose(0, 1).contiguous()
        pred = predict(model, rows)
        ref = np.fromfile(output / f"{split}.pred", "<f4").reshape(-1, 2000, 23)
        ref = torch.from_numpy(ref).transpose(0, 1)
        diff = (pred-ref).abs()
        torch.testing.assert_close(pred, ref, atol=1e-3, rtol=0)
        active = rows[..., 64] >= 0
        vad_error = ref[..., 22] - rows[..., 64]
        scores[split] = dict(rust_loss=loss(ref, rows[..., 42:]).item(),
                             vad_mse=vad_error[active].square().mean().item(),
                             mae=diff.mean().item(), max_error=diff.max().item())
    print(json.dumps(scores, indent=2, allow_nan=False))
