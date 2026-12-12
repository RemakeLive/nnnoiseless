"""Corpus-free regression tests for the common benchmark."""
import unittest

import numpy as np
import torch

from model import Model, predict
from suite import cases
from variants import resize
from vi_external import N, mix
from vi_oracle import operator, solve
from vi_score import BASES, lag, quantize
from vi_select import ranking


class VoiceIsolationTests(unittest.TestCase):
    def test_oracle_adjoint_and_bound(self):
        rng = np.random.default_rng(19)
        s, x = rng.normal(size=(2, 480*10)).astype("f")
        for hp in (True, False):
            a, at, diag = operator(x, hp)
            g = rng.random(diag.shape).astype("f")
            np.testing.assert_allclose(a(g) @ s, (at(s)*g).sum(), atol=5e-5)
            self.assertLess(np.sum(a(g)**2), np.sum(diag*g*g))
            _, initial = solve(x, s, 1, hp)
            _, result = solve(x, s, 40, hp)
            self.assertLess(result["error"], initial["error"])
            self.assertLessEqual(result["snr_float"], initial["snr_upper"])
            self.assertLess(result["snr_upper"]-result["snr_float"], .01)

    def test_lag_is_only_diagnostic(self):
        x = np.zeros(10000)
        x[5000] = 1
        for delay in (0, -1, 480, 3008):
            self.assertEqual(lag(x, np.roll(x, delay)), delay)
        self.assertIsNone(lag(x, 0*x))
        values = [-40000., -1.5, -.5, .499, .5, 1.5, 40000.]
        np.testing.assert_array_equal(quantize(np.array(values)), [-32768, -2, -1, 0, 1, 2, 32767])

    def test_external_grid(self):
        rng = np.random.default_rng(4)
        for i, case in enumerate(cases()):
            s, n = rng.normal(size=(2, N))
            if case[0] not in ("mixed", "clean"):
                s.fill(0)
            if case[0] not in ("mixed", "noise"):
                n.fill(0)
            pair, record = mix(i, case, s, n, {})
            clean, noisy = pair.astype("d").T
            if case[0] == "mixed":
                actual = 10*np.log10(clean @ clean/np.sum((clean-noisy)**2))
                self.assertAlmostEqual(actual, record["snr_db"], delta=.03)
            if case[3]:
                self.assertFalse(clean[96000:144000].any())
            if case[0] == "silence":
                self.assertFalse(pair.any())

    def test_original_function_survives_expansion(self):
        x = torch.randn(5, 3, 65)
        x[..., 64] = 1
        src = BASES["best"]
        expected = predict(Model(src), x)
        for width in (256, 384, 512):
            torch.testing.assert_close(predict(resize(width, None, src), x, qat=True), expected)

    def test_selection_direction(self):
        v = dict(si=10, snr=11, pause=-70, noise=-60, clean=20)
        self.assertEqual(ranking(v, v), 10.5)
        for k, delta in (("clean", -1), ("pause", 2), ("noise", 2)):
            self.assertLess(ranking({**v, k: v[k]+delta}, v), 10.5)
