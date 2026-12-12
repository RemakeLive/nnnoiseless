"""Small CPU checks that require neither the external PCM files nor CUDA."""
from pathlib import Path
import tempfile
import unittest

import torch

from model import Model, loss, predict


class TrainingTests(unittest.TestCase):
    def setUp(self):
        torch.set_num_threads(1)
        torch.manual_seed(1729)
        self.model = Model()

    def test_export_clips_rounds_and_roundtrips(self):
        with torch.no_grad():
            self.model.layers[0][0][0, :4] = torch.tensor([-1., .003, .005, 1.])
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "check.rnn"
            self.model.export(path)
            loaded = Model(path)
            expected = torch.tensor([-128, 1, 1, 127]) / 256
            torch.testing.assert_close(loaded.layers[0][0][0, :4], expected)
            rows = torch.randn(60, 2, 65)
            torch.testing.assert_close(predict(self.model, rows, qat=True), predict(loaded, rows))

    def test_silence_skips_state_and_loss(self):
        x = torch.randn(6, 2, 42)
        mask = torch.ones(6, 2, 1, dtype=torch.bool)
        mask[2] = False
        active = [0, 1, 3, 4, 5]
        with torch.no_grad():
            y, _ = self.model(x, mask)
            short, _ = self.model(x[active], mask[active])
            torch.testing.assert_close(short, y[active])
            self.assertEqual(y[2].abs().sum().item(), 0.)
            self.assertEqual(loss(y, -torch.ones_like(y)).item(), 0.)

    def test_all_parameters_receive_finite_gradients(self):
        x = torch.randn(20, 2, 42)
        pred, _ = self.model(x, torch.ones_like(x[..., :1], dtype=torch.bool), qat=True)
        self.assertEqual(pred.shape, (20, 2, 23))
        loss(pred, torch.rand_like(pred)).backward()
        for name, p in self.model.named_parameters():
            self.assertTrue(torch.isfinite(p.grad).all() and p.grad.abs().sum() > 0, name)


if __name__ == "__main__":
    unittest.main()
