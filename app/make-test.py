"""Synthesize deterministic speech and white noise into a mono PCM file."""
import array
import random
import subprocess
import sys
import tempfile
import wave

with tempfile.NamedTemporaryFile(suffix=".wav") as speech:
    subprocess.run(["espeak-ng", "-w", speech.name, "-s", "145",
        "This is a microphone test. We are checking noise suppression with a quiet background hiss. "
        "The quick brown fox jumps over the lazy dog. One, two, three."], check=True)
    with wave.open(speech.name) as source:
        assert source.getsampwidth() == 2 and source.getnchannels() == 1
        rate = source.getframerate()
        pcm = array.array("h", source.readframes(source.getnframes()))
rng = random.Random(17)
for i, x in enumerate(pcm):
    pcm[i] = max(-32768, min(32767, x + rng.randint(-900, 900)))
with wave.open(sys.argv[1], "wb") as target:
    target.setparams((1, 2, rate, len(pcm), "NONE", ""))
    target.writeframes(pcm.tobytes())
print(len(pcm), "frames at", rate, "Hz")
