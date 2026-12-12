"""CPU checks for the spectral objective and validation summaries."""
import unittest

import numpy as np
import torch

from balance import error, smooth
from spectral import BANDS, quadratic, spectrum
from waveform import compare


class BalanceTests(unittest.TestCase):
    def test_quadratic_matches_interpolated_spectral_error(self):
        from scipy.signal import lfilter

        rng = np.random.default_rng(31)
        pair = rng.normal(size=(480*7, 2)).astype("f")
        g = rng.random((7, 22)).astype("f")
        spec = quadratic(pair)
        x = spectrum(lfilter([1., -2., 1.], [1., -1.99599, .99600], pair[:, 1]))
        expected = (abs(x*(g @ BANDS.T) - spectrum(pair[:, 0]))**2).sum(axis=1)
        actual = error(torch.tensor(g), torch.tensor(spec))
        np.testing.assert_allclose(actual, expected, rtol=1e-5)

    def test_gain_decay_across_chunk_boundary(self):
        g = torch.rand(100, 4, 22, generator=torch.Generator().manual_seed(31))
        g[49:53] = 0
        prev = torch.ones_like(g[0])
        first = smooth(g[:50], prev)
        actual = torch.cat([first, smooth(g[50:], first[-1])])
        expected = []
        for frame in g:
            prev = torch.maximum(frame, 0.6*prev)
            expected.append(prev)
        torch.testing.assert_close(actual, torch.stack(expected))

    def test_medians_and_pause_direction(self):
        def row(x):
            return dict(si_sdr=x, snr=x, pause_dbfs=-x)

        result = compare([row(1), row(3), row(4)], [row(3), row(3), row(2)])
        for stats in result.values():
            self.assertEqual((stats["wins"], stats["ties"], stats["losses"]), (1, 1, 1))
            self.assertEqual(stats["median_change"], 0)
            self.assertEqual(stats["worst_gain"], -2)
            self.assertEqual(stats["worst_index"], 2)


if __name__ == "__main__":
    unittest.main()
