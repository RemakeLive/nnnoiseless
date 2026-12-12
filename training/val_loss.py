"""Check loss and VAD on validation without opening the test cache."""
import argparse
import json
from pathlib import Path

import torch

from model import Model, cache, loss, predict


def validate(paths):
    val = torch.tensor(cache("val")).transpose(0, 1).contiguous()
    for path in paths:
        y = predict(Model(path), val)
        mse = (y[..., 22]-val[..., 64]).square()[val[..., 64] >= 0].mean()
        print(json.dumps(dict(path=str(path), loss=loss(y, val[..., 42:]).item(),
                              vad_mse=mse.item()), allow_nan=False), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("paths", type=Path, nargs="+")
    torch.set_num_threads(1)
    validate(parser.parse_args().paths)
