"""Render the clean Phonon clips once with melser's Gradium Phonon 40M ONNX conversion."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import urllib.request
import wave

import numpy as np
import onnxruntime as ort
from safetensors.numpy import load_file
from tokenizers import Tokenizer

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache/phonon"
OUTPUT = ROOT / "web/public/audio"
REVISION = os.environ.get("PHONON_REVISION", "9375004a11378f4631b8df4b0f2f6dad79b2981b")
HF_OWNER = os.environ.get("HF_OWNER", "melser")
URL = f"https://huggingface.co/{HF_OWNER}/phonon-40m-multilingual-onnx/resolve/{REVISION}"
MANIFEST_SHA = "780d362806fe440f9ff051fe698c9da4e0e0c0494a4124a64eaa995ac70d0424"
CATALOG = json.loads((ROOT / "web/src/app/phonon.json").read_text(encoding="utf-8"))
CATALOG += [row for row in json.loads((ROOT / "web/src/app/scenarios.json").read_text(encoding="utf-8"))
            if row["engine"] == "phonon"]
VOICES = "https://huggingface.co/gradium/phonon-voices/resolve/0ee17205f254b5abc43b266c8a0f215565c352f7"
SPEAKERS = {
    "Regina": ("s58clrg2fe0MO7Y-", "ab923d4fd9ed09954e3a91c61780bcd536f5bb5787e1d0541cb6ff56dd7ff531"),
    "Iker": ("t-_TS1e-0GzDAX02", "25c6df91a261bcb96d9e5152c9b0988398859c0e6f4ee5f08dd577fd3bd0300d"),
    "Anton": ("3ZKKapPOvuWFcw9f", "b645c79148a02f6cd2ef7a6b3658373166e19a9a1c49fb81408be5d79667e6cb"),
}


def asset(name, expected, url=URL):
    path = CACHE / name
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        urllib.request.urlretrieve(f"{url}/{name}", path)
    with path.open("rb") as data:
        if hashlib.file_digest(data, "sha256").hexdigest() != expected:
            raise ValueError(f"Checksum mismatch. Remove {path} and retry.")
    return path


def synthesize(text, voice):
    manifest = asset("SHA256SUMS", MANIFEST_SHA)
    hashes = {name: sha for sha, name in map(str.split, manifest.read_text().splitlines())}

    def get(name):
        return asset(name, hashes[name])

    def session(name):
        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        return ort.InferenceSession(str(get(f"models/fp32/{name}.onnx")), options,
                                    providers=["CPUExecutionProvider"])

    cfg = json.loads(get("assets/config.json").read_text())
    generation = json.loads(get("assets/generation_config.json").read_text())
    processor = json.loads(get("assets/processor_config.json").read_text())
    tokenizer = Tokenizer.from_file(str(get("assets/tokenizer.json")))
    if voice == "Phonon":
        path = get("assets/default-voice.safetensors")
    else:
        key, checksum = SPEAKERS[voice]
        path = asset(f"voices/{key}.safetensors", checksum, VOICES)
    speaker = load_file(str(path))["speaker_wavs"][0].T
    core, flow = session("core"), session("flow")

    # Prefill the KV cache with voice, text, and the beginning-of-audio token.
    ids = [cfg["audio_prompt_token_id"]] * len(speaker)
    ids.extend(tokenizer.encode(text, add_special_tokens=False).ids)
    ids.append(cfg["audio_bos_token_id"])
    prompt = np.zeros((1, len(ids), cfg["audio_prompt_dim"]), np.float32)
    prompt[0, :len(speaker)] = speaker
    keys = values = np.empty((cfg["num_hidden_layers"], 1, cfg["num_key_value_heads"],
                              0, cfg["head_dim"]), np.float32)
    blank = np.zeros((1, cfg["latent_dim"]), np.float32)
    feedback = np.zeros((1, len(ids), cfg["latent_dim"]), np.float32)
    frames = []
    last = None
    for step in range(300):  # 24 seconds at 12.5 frames per second
        offset = keys.shape[-2]
        end = offset + len(ids)
        hidden, eos, keys, values = core.run(None, {
            "input_ids": np.array([ids], np.int64),
            "prompt_latents": prompt, "audio_latents": feedback,
            "attention_mask": np.ones((1, end), np.int64),
            "position_ids": np.arange(offset, end, dtype=np.int64)[None],
            "past_keys": keys, "past_values": values,
        })
        # Greedy one-step flow. Feed velocity back to the core and decode the
        # denormalized audio latents only after the utterance is complete.
        velocity, frame = flow.run(None, {
            "latents": blank, "condition": hidden[:, -1],
            "start_time": np.zeros((1, 1), np.float32),
            "end_time": np.ones((1, 1), np.float32),
        })
        frames.append(frame)
        if last is None and eos[0, -1] > generation["eos_threshold"]:
            last = step + processor["frames_after_eos"]
        if step == last:
            break
        ids = [cfg["audio_latent_token_id"]]
        prompt = np.zeros((1, 1, cfg["audio_prompt_dim"]), np.float32)
        feedback = velocity[:, None]
    else:
        raise ValueError("No end of speech detected. Try shorter text.")
    audio, = session("codec_decoder").run(None, {"latents": np.stack(frames, axis=1)})
    return audio[0, 0], processor["feature_extractor"]["sampling_rate"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--id", choices=[item["id"] for item in CATALOG])
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for item in CATALOG:
        if args.id and args.id != item["id"]:
            continue
        samples, rate = synthesize(item["text"], item["voice"])
        speech = np.pad(samples, rate // 2)
        if not np.isfinite(speech).all() or not speech.any():
            raise ValueError("Phonon produced invalid samples")
        pcm = np.round(speech * (29500 / np.max(np.abs(speech)))).astype("<i2")
        path = OUTPUT / (item["id"] + ".wav")
        with wave.open(str(path), "wb") as output:
            output.setparams((1, 2, rate, len(pcm), "NONE", ""))
            output.writeframes(pcm.tobytes())
        print(f"{path}: {len(pcm) / rate:.2f} s, {rate} Hz")


if __name__ == "__main__":
    main()
