"""Account for pause energy from an existing test report, without rerunning inference."""
import argparse
import json

import numpy as np

from evaluate import read
from prepare import CACHE


def breakdown(row):
    clean = read(CACHE / f"{row['index']}-clean.pcm")
    n = int((clean.reshape(-1, 4800) == 0).all(axis=1).sum())*4800
    # On digital pauses residual energy equals squared error exactly.
    total, pause = [], []
    for model in ("baseline", "candidate"):
        scores = row[model]
        total.append((clean**2).sum()*10**(-scores["snr"]/10))
        pause.append(n*32768**2*10**(scores["pause_dbfs"]/10))
    return dict(index=row["index"], pause_s=n/48000,
                extra_pause_pct_of_baseline_error=100*(pause[1]-pause[0])/total[0],
                pause_pct_of_candidate_error=100*pause[1]/total[1],
                total_error_change_pct=100*(total[1]/total[0]-1),
                other_error_change_pct=100*((total[1]-pause[1])/(total[0]-pause[0])-1))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("report", type=argparse.FileType("r"))
    rows = json.load(parser.parse_args().report)["examples"]
    print(json.dumps([breakdown(row) for row in rows], indent=2, allow_nan=False))
