"""Summarize the single pass without invoking any model or opening audio."""
import json

import numpy as np

from vi_score import ROOT, read_log


def clustered(cases, model, reference):
    """Percentile bootstrap of mean paired changes, resampling whole speakers."""
    groups = {}
    for r in cases:
        if r["kind"] == "mixed":
            speaker = r["stems"]["speech"].split("/")[-3]
            groups.setdefault(speaker, []).append(r["index"])
    rng = np.random.default_rng(1729)
    draw = rng.integers(len(groups), size=(10000, len(groups)))
    size = np.array([len(ids) for ids in groups.values()])
    result = {}
    for metric in ["si_sdr", "snr"]:
        delta = np.array([sum(model[i][metric]-reference[i][metric] for i in ids)
                          for ids in groups.values()])
        means = delta[draw].sum(axis=1)/size[draw].sum(axis=1)
        result[metric] = dict(speakers=len(size), mean=delta.sum()/size.sum(),
                              low=np.percentile(means, 2.5), high=np.percentile(means, 97.5))
    return result


def describe(row):
    scores = row["scores"]
    lags, counts = np.unique([r["lag"] for r in scores[:78]], return_counts=True)
    result = dict(lags=dict(zip(map(str, lags), counts.tolist())))
    for key in ("si_sdr", "snr"):
        x = [r[key] for r in scores[:72]]
        result[key] = dict(minimum=min(x), index=x.index(min(x)))
    if "render" in scores[0] and "seconds" in scores[0]["render"]:
        rows = [r["render"] for r in scores]
        result.update(cold_s=rows[0]["seconds"], median_s=np.median([r["seconds"] for r in rows[1:]]),
                      peak=max(r["peak"] for r in rows), rss=max(r["rss_kib"] for r in rows))
    return result


if __name__ == "__main__":
    header, *rn = read_log(ROOT/"final-rn.jsonl")
    vi = read_log(ROOT/"final-vi.jsonl")[1:]
    chosen = json.loads((ROOT/"frozen.json").read_text())["selected"]
    models = {r["name"]: r["scores"] for r in rn+vi}
    comparisons = {ref: clustered(header["cases"], models[chosen], models[ref])
                   for ref in ("original", "best", "offline", "streaming")}
    summary = dict(selected=chosen, bootstrap=comparisons,
                   diagnostics={r["name"]: describe(r) for r in rn+vi})
    with (ROOT/"summary.json").open("x") as out:
        json.dump(summary, out, indent=2, allow_nan=False)
