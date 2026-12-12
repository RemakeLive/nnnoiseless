"""The evaluation grid and metrics are testable without any corpus."""
import unittest

import numpy as np

import evaluate
from suite import SNRS, cases, metrics, summarize


class SuiteTests(unittest.TestCase):
    def test_grid(self):
        grid = list(cases())
        self.assertEqual(len(set(grid)), 85)
        for snr in SNRS:
            self.assertEqual(sum(row[1] == snr for row in grid), 12)

    def test_defined_metrics_match_reference(self):
        rng = np.random.default_rng(31)
        clean = rng.normal(size=3*4800)
        estimate = clean + rng.normal(size=clean.size)
        self.assertIsNone(metrics(clean, estimate)["pause_dbfs"])
        clean[:4800] = 0
        self.assertEqual(metrics(clean, estimate), evaluate.metrics(clean, estimate))
        clean.fill(0)
        noise = metrics(clean, estimate)
        self.assertIsNone(noise["si_sdr"])
        self.assertIsNone(noise["snr"])
        self.assertTrue(np.isfinite(noise["pause_dbfs"]))

    def test_summaries_preserve_indices_and_exclude_missing_pauses(self):
        records = [dict(kind="mixed", snr_db=0, foreground=0, pauses=k > 0, level=120)
                   for k in range(3)]
        base = [dict(si_sdr=1., pause_dbfs=x) for x in (None, -50., -60.)]
        scores = [dict(si_sdr=1., pause_dbfs=x) for x in (None, -55., -52.)]
        result = summarize(records, scores, base)["mixed"]["pause_dbfs"]
        self.assertEqual((result["count"], result["wins"], result["losses"]), (2, 1, 1))
        self.assertEqual((result["worst_gain"], result["worst_index"]), (-8., 2))
