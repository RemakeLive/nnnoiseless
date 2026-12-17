# Tiny and Tono9 on the Krisp Voice Isolation Benchmark

On 265 recordings, Tono9 reduced overall word error rate (WER) from 39.59% on unprocessed audio to 31.83%. Tiny reduced it from 39.73% to 34.58% in a separate run on the same recordings. Krisp VI 2.5 Default scored 20.01% and 19.95% in those runs, respectively.

## Results

Each row reports the unprocessed audio, the local model, and Krisp from the same run, in that order. Lower values are better. WER counts word substitutions, deletions, and insertions relative to the reference word count. Background words per minute counts what Whisper transcribed during intervals labeled as secondary-speaker-only, including any ASR hallucinations.

| Scenario | Local model | Overall WER (%) | Overlapping-speech WER (%) | Background words/min |
|---|---|---:|---:|---:|
| All 265 recordings | Tiny | 39.73 / **34.58** / 19.95 | 22.90 / **23.56** / 20.85 | 69.64 / **48.47** / 2.80 |
| All 265 recordings | Tono9 | 39.59 / **31.83** / 20.01 | 22.85 / **21.53** / 20.89 | 69.15 / **43.57** / 2.88 |
| Call center (106) | Tiny | 34.76 / **28.84** / 19.32 | 19.55 / **19.39** / 18.93 | 56.10 / **36.18** / 4.03 |
| Call center (106) | Tono9 | 34.38 / **26.93** / 19.28 | 19.51 / **18.77** / 18.89 | 54.80 / **31.41** / 4.05 |
| Office (96) | Tiny | 59.00 / **51.78** / 21.56 | 30.34 / **32.78** / 25.18 | 85.42 / **62.56** / 1.49 |
| Office (96) | Tono9 | 59.13 / **46.29** / 21.84 | 30.27 / **27.66** / 25.40 | 85.81 / **57.45** / 1.63 |
| Phone (63) | Tiny | 16.28 / **17.86** / 18.70 | 13.33 / **14.00** / 12.67 | 6.49 / **6.49** / 0.00 |
| Phone (63) | Tono9 | 16.38 / **18.04** / 18.64 | 13.33 / **14.00** / 12.67 | 6.49 / **6.49** / 0.00 |

Bold marks the local model's result. Across the full corpus, Krisp recorded the lowest score on all three measures in both runs. Tono9 yielded lower overall WER than Tiny in call center and office. On phone recordings, the unprocessed audio had the lowest overall WER in both runs. Krisp had the lowest overlapping-speech WER on phone and in office.

On overlapping speech in call center, Tono9 scored 18.77% and Krisp scored 18.89% in the same run. The 0.12 percentage-point gap is small, and we did not test whether it persists across repeated transcriptions.

## Speaker-isolation models (i10, rb50): 30-recording sample

The duo models target competing-speaker isolation rather than general denoise. Because re-running the full corpus for every candidate would couple model selection to the benchmark, the duo iterations were validated on a fixed sample of 30 recordings (10 per scenario), one single pass per finalist, with candidates frozen before the pass. The benchmark data was never used for training. These numbers are **not comparable to the full-corpus table above** — the raw-audio baseline differs between the sample and the full corpus (41.29% vs 39.59% overall WER) — but comparisons within each row are valid, and Krisp Default was transcribed on the same 30 clips as a control.

| Scenario sample | Model | Overall WER (%) | Deletions | Background words/min |
|---|---|---:|---:|---:|
| All 30 | Unprocessed | 41.29 | 63 | 69.04 |
| All 30 | duo2 (over-suppressing) | 50.30 | 588 | 2.75 |
| All 30 | rt15 | 35.11 | 134 | 6.45 |
| All 30 | **i10** | **29.81** | **79** | **8.72** |
| All 30 | rb50 | 29.12 | 84 | 7.41 |
| All 30 | Krisp Default | 23.54 | 65 | 3.34 |

The unprocessed and Krisp rows above are the controls from the rt15 run. Because every run re-transcribes the controls, they vary slightly across the ten committed JSONs on identical recordings: unprocessed overall WER ranges 40.37-42.07%, deletions 61-65, background 66.65-72.27 words/min; Krisp Default ranges 23.16-23.64% WER, 64-81 deletions, 3.11-3.46 words/min. Treat single-run control values as having this noise floor — the rc05-vs-i10 WER gap below is the same order as that noise. The duo runs used faster-whisper 1.1.1, while the full-corpus table above used 1.2.1.

i10 (interpolated 90% rt15 + 10% tono9, no additional training) improves over unprocessed audio by 11.5 WER points while cutting background speech by 87%, with deletions close to the raw-audio level. iter9 verified this is a stopping point: three further finalists failed to beat i10 on the same sample (raw JSONs in `docs/benchmarks/duo/`):

| iter9 finalist | WER (%) | Deletions | Background words/min |
|---|---:|---:|---:|
| of300 | 30.85 | 65 | 23.17 |
| tel300 | 30.13 | 79 | 12.42 |
| i15 | 30.57 | 79 | 12.90 |

of300 matched the raw-audio deletion count but tripled background speech versus i10; the other two are strictly dominated. The remaining gaps versus Krisp are office background speech (17.8 words/min there) and telephony (+1.3 points versus raw, confidence interval includes zero). A key methodological finding: the synthetic dev set did not predict real-world ordering — duo2 "won" on dev yet was worse than unprocessed audio on real recordings (588 deletions from over-suppression).

Model weights and full iteration reports: [fastenhancer-students v1.5.0](https://github.com/hernan-lc/fastenhancer-students/releases/tag/v1.5.0). Raw per-recording JSONs of these runs are in `docs/benchmarks/duo/`. Only the three published models (i10, rb50, rc05) ship in `web/public/models/` and the web presets; the experimental finalist weights (duo2, rt15, of300, tel300, i15, if25, if35, ir30, ir40, ir50) are not retained in the repository, since each was validated in a single pass and the committed JSONs are the record — reproducing those rows additionally requires regenerating the weights per the iteration reports. The benchmark dataset is CC BY-NC 4.0 and was used for validation only.

### iter10/iter11 — confirmation of the stopping point

Two long multi-interferer office trainings (2 h 31 min T4, 24,000 fresh mixtures) plus a ten-point interpolation sweep between rc05 and i10/tono9 produced six more finalists, each validated with a single real-benchmark pass. **None displaced i10.** rc05 achieved the best WER (28.36%) and background (7.17/min) but with 87 deletions (limit 79), and all its confidence intervals versus i10 include zero. The interpolation sweep (ir30/ir40/ir50) confirmed the deletions↔isolation frontier is closed in this region for this architecture and data. Closing the remaining gap to Krisp requires structural changes — real call data, more capacity, or explicit two-voice separation — not further iteration of this line. rc05 is published as a documented alternative (lower WER at the cost of more deletions). Full reports: [iter10](https://github.com/hernan-lc/fastenhancer-students/blob/main/docs/informe-iter10.md) and [iter11](https://github.com/hernan-lc/fastenhancer-students/blob/main/docs/informe-iter11.md).

| iter10/11 finalist | WER (%) | Deletions | Background words/min |
|---|---:|---:|---:|
| rc05 | 28.36 | 87 | 7.17 |
| if25 | 31.39 | 132 | 9.32 |
| if35 | 30.07 | 96 | 5.61 |
| ir30 | 30.00 | 91 | 9.68 |
| ir40 | 29.44 | 94 | 9.44 |
| ir50 | 30.41 | 96 | 11.11 |

## Method

Both runs used the same [265 original recordings and human transcripts][raw] and [published Krisp VI 2.5 Default outputs][processed]. Tiny and Tono9 ran locally in Rust with ONNX Runtime 1.32.0 on an AMD BC-250. All audio variants were transcribed locally with Faster Whisper Tiny.en INT8 using faster-whisper 1.2.1 and CTranslate2 4.9.3. Each run used six workers with one inference thread per worker. Corpus WER pools word counts. For segment metrics, each recognized word is assigned using the midpoint of its timestamps.

The baseline and Krisp scores varied slightly between runs with the same transcription settings. Use the results to compare transcription on this corpus. The Krisp WAVs were preprocessed, so they provide no local inference timing for Krisp.

See the [benchmark setup and commands](../../benchmarks/README.md#krisp-voice-isolation-comparison-on-cpu). Run the full suite once with `--model tiny --full --workers 6` and once with `--model tono9 --full --workers 6`, using a distinct report path for each.

[raw]: https://huggingface.co/datasets/Krisp-AI/VoiceIsolation-Benchmark-Dataset
[processed]: https://huggingface.co/datasets/Krisp-AI/VoiceIsolation-Benchmark-Dataset-Processed
