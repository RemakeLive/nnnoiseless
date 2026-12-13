"""Fast test coverage of scores, deterministic fixtures, and model validation."""
from pathlib import Path
import tempfile
import unittest

import numpy as np

import compare


class ComparisonTest(unittest.TestCase):
    def test_si_sdr_is_scale_invariant_but_rejects_exact_match(self):
        speech = np.array([0.7, -0.2, 0.3, -0.65])
        prediction = speech + [0.13, 0.05, 0.03, 0.1]
        self.assertIsNone(compare.sisdr(speech, speech))
        self.assertIsNone(compare.sisdr(speech, np.zeros_like(speech)))
        self.assertAlmostEqual(compare.sisdr(speech, prediction),
                               compare.sisdr(speech, prediction * 0.25), places=6)

    def test_mixtures_are_reproducible_and_finite(self):
        t = np.arange(compare.RATE * 2) / compare.RATE
        speech = (0.31 * np.sin(760 * np.pi * t)).astype(np.float32)
        a = compare.inputs({"clip": speech})
        b = compare.inputs({"clip": speech})
        np.testing.assert_array_equal(a["clean"]["clip"], speech)
        for scenario, case in a.items():
            self.assertEqual(len(case["clip"]), len(speech))
            self.assertTrue(np.isfinite(case["clip"]).all())
            np.testing.assert_array_equal(case["clip"], b[scenario]["clip"])
            if scenario != "clean":
                self.assertFalse(np.array_equal(case["clip"], speech))

    def test_quality_checks_are_independent_of_timing(self):
        source = np.array([0.3, 0.7, -0.2, 0.8], dtype=np.float32)

        def dummy(x):
            return x.copy(), 0.1, [0.01, 0.02], 320, 704

        result = compare.measure(dummy, {"clip": source}, {"clean": {"clip": source}}, 2)
        self.assertIsNone(result["results"][0]["deltaSiSdrDb"])
        self.assertEqual(result["results"][0]["clippedSamples"], 0)
        self.assertEqual(result["hopSamples"], 320)

    def test_hash_failure_is_fatal(self):
        with tempfile.TemporaryDirectory() as tmp:
            damaged = Path(tmp) / "bad.onnx"
            damaged.write_bytes(b"tampered")
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                compare.student(damaged, "rts")


if __name__ == "__main__":
    unittest.main()
