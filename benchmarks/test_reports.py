"""Check that the checked-in UI reports retain their distinct evidence sets."""

import json
import math
from pathlib import Path
import unittest


DATA = Path(__file__).resolve().parents[1] / "web/src/comparison"


class ReportsTest(unittest.TestCase):
    def report(self, name):
        return json.loads((DATA / name).read_text(encoding="utf-8"))

    def test_published_sets_are_distinct(self):
        reports = self.report("published.json")
        self.assertEqual(reports["validation"]["clips"], 431)
        self.assertEqual(reports["reverberation"]["cases"], 140)
        for section in reports.values():
            self.assertEqual(
                {row["id"] for row in section["rows"]},
                {"input", "v9", "rts", "dry", "vi"},
            )
        self.assertNotEqual(
            reports["validation"]["source"], reports["reverberation"]["source"]
        )

    def test_local_report_is_complete_and_uses_finite_timings(self):
        report = self.report("bc250.json")
        self.assertEqual(report["sampleRate"], 48000)
        self.assertEqual(
            {item["id"] for item in report["models"]},
            {"rnnoise", "medium-speech-v9", "rts", "dry"},
        )
        scenarios = {"clean", "fan", "keyboard", "reverb"}
        self.assertEqual({item["id"] for item in report["scenarios"]}, scenarios)
        for model in report["models"]:
            self.assertEqual(len(model["results"]), len(scenarios))
            self.assertEqual({case["scenario"] for case in model["results"]}, scenarios)
            self.assertGreaterEqual(model["hopP99Ms"], model["hopP50Ms"])
            for case in model["results"]:
                self.assertEqual(case["clips"], 4)
                self.assertGreater(case["elapsedMs"], 0)
                self.assertTrue(math.isfinite(case["elapsedMs"]))
                self.assertGreater(case["rtf"], 0)
                self.assertTrue(math.isfinite(case["rtf"]))
                if case["scenario"] == "clean":
                    self.assertIsNone(case["deltaSiSdrDb"])
                else:
                    self.assertTrue(math.isfinite(case["deltaSiSdrDb"]))


if __name__ == "__main__":
    unittest.main()
