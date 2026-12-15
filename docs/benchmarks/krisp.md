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

## Method

Both runs used the same [265 original recordings and human transcripts][raw] and [published Krisp VI 2.5 Default outputs][processed]. Tiny and Tono9 ran locally in Rust with ONNX Runtime 1.32.0 on an AMD BC-250. All audio variants were transcribed locally with Faster Whisper Tiny.en INT8 using faster-whisper 1.2.1 and CTranslate2 4.9.3. Each run used six workers with one inference thread per worker. Corpus WER pools word counts. For segment metrics, each recognized word is assigned using the midpoint of its timestamps.

The baseline and Krisp scores varied slightly between runs with the same transcription settings. Use the results to compare transcription on this corpus. The Krisp WAVs were preprocessed, so they provide no local inference timing for Krisp.

See the [benchmark setup and commands](../../benchmarks/README.md#krisp-voice-isolation-comparison-on-cpu). Run the full suite once with `--model tiny --full --workers 6` and once with `--model tono9 --full --workers 6`, using a distinct report path for each.

[raw]: https://huggingface.co/datasets/Krisp-AI/VoiceIsolation-Benchmark-Dataset
[processed]: https://huggingface.co/datasets/Krisp-AI/VoiceIsolation-Benchmark-Dataset-Processed
