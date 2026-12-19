//! Recurrent frequency blocks and four-head attention in the large export.
use super::{gemm, onnx::Weights, transpose, D};
use std::io;

const HEADS: usize = 4;
const WIDTH: usize = D / HEADS;
const STRIDE: usize = 24; // V rows padded to a multiple of 8 lanes

pub(super) struct Block {
    input: Vec<f32>,
    recurrent: Vec<f32>,
    bias: Vec<f32>,
    rnn_fc: Vec<f32>,
    rnn_bias: Vec<f32>,
    position: Option<Vec<f32>>,
    qkv: Vec<f32>,
    scale: f32,
    attn_fc: Vec<f32>,
    attn_bias: Vec<f32>,
}

pub(super) struct Workspace {
    gates: Vec<f32>,
    rec: Vec<f32>,
    linear: Vec<f32>,
    q: Vec<f32>,
    kt: Vec<f32>,
    v: Vec<f32>,
    scores: Vec<f32>,
    head: Vec<f32>,
    merged: Vec<f32>,
}
impl Workspace {
    /// Allocate scratch shared by the four blocks, including zero-padded V rows.
    pub fn new() -> Self {
        Self {
            gates: vec![0.; D * 3 * D],
            rec: vec![0.; D * 3 * D],
            linear: vec![0.; D * D],
            q: vec![0.; D * WIDTH],
            kt: vec![0.; D * WIDTH],
            v: vec![0.; D * STRIDE],
            scores: vec![0.; D * D],
            head: vec![0.; D * STRIDE],
            merged: vec![0.; D * D],
        }
    }

    #[cfg(not(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    )))]
    fn pack_head(&mut self, head: usize, scale: f32) {
        // Establish full matrix bounds once so the inner loop can scale Q
        // and transpose K without checking each workspace access.
        let q = &mut self.q[..D * WIDTH];
        let kt = &mut self.kt[..WIDTH * D];
        let v = &mut self.v[..D * STRIDE];
        for (i, row) in self.gates[..D * 3 * D]
            .as_chunks::<{ 3 * D }>()
            .0
            .iter()
            .enumerate()
        {
            let p = &row[head * 3 * WIDTH..][..3 * WIDTH];
            for j in 0..WIDTH {
                q[i * WIDTH + j] = p[j] * scale;
                kt[j * D + i] = p[WIDTH + j] * scale;
            }
            v[i * STRIDE..i * STRIDE + WIDTH].copy_from_slice(&p[2 * WIDTH..]);
        }
    }

    #[cfg(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    ))]
    fn pack_head(&mut self, head: usize, scale: f32) {
        use super::wasm_simd::{read4, transpose4, write4};
        use std::arch::wasm32::{f32x4_mul, f32x4_splat};

        let factor = f32x4_splat(scale);
        let start = head * 3 * WIDTH;
        let rows = self.gates.as_chunks::<{ 3 * D }>().0;
        for i in (0..D).step_by(4) {
            let group = &rows[i..i + 4];
            // Transpose K in 4x4 tiles. Q and K each have two trailing lanes.
            for j in (0..WIDTH - 2).step_by(4) {
                let keys = std::array::from_fn(|r| {
                    let p = &group[r][start + j..];
                    let dst = (i + r) * WIDTH + j;
                    write4(&mut self.q[dst..], f32x4_mul(read4(p), factor));
                    f32x4_mul(read4(&p[WIDTH..]), factor)
                });
                for (r, key) in transpose4(keys).into_iter().enumerate() {
                    write4(&mut self.kt[(j + r) * D + i..], key);
                }
            }
            for (r, row) in group.iter().enumerate() {
                let p = &row[start..];
                let dst = i + r;
                for j in WIDTH - 2..WIDTH {
                    self.q[dst * WIDTH + j] = p[j] * scale;
                    self.kt[j * D + dst] = p[WIDTH + j] * scale;
                }
                self.v[dst * STRIDE..dst * STRIDE + WIDTH]
                    .copy_from_slice(&p[2 * WIDTH..3 * WIDTH]);
            }
        }
    }
}

#[cfg(not(all(
    target_arch = "wasm32",
    target_feature = "simd128",
    not(feature = "reference")
)))]
#[inline]
pub(super) fn sigmoid(x: f32) -> f32 {
    1. / (1. + (-x).exp())
}

fn softmax(scores: &mut [f32]) {
    #[cfg(all(target_arch = "x86_64", not(feature = "reference")))]
    if is_x86_feature_detected!("avx512f") {
        // SAFETY: AVX-512F is available and the kernel checks its input sizes.
        return unsafe { super::simd::softmax(scores) };
    }
    #[cfg(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    ))]
    // SAFETY: simd128 is enabled and the kernel checks its input sizes.
    return unsafe { super::wasm_simd::softmax(scores) };
    #[cfg(not(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    )))]
    for row in scores.as_chunks_mut::<D>().0 {
        let max = row.iter().copied().fold(f32::NEG_INFINITY, f32::max);
        let mut sum = 0.;
        for x in &mut *row {
            *x = (*x - max).exp();
            sum += *x
        }
        let scale = 1. / sum;
        for x in row {
            *x *= scale
        }
    }
}

fn gru(h: &mut [f32], gates: &[f32], rec: &[f32], b: &[f32]) {
    #[cfg(all(target_arch = "x86_64", not(feature = "reference")))]
    if is_x86_feature_detected!("avx512f") {
        // SAFETY: AVX-512F is available and the kernel checks its input sizes.
        return unsafe { super::simd::gru(h, gates, rec, b) };
    }
    #[cfg(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    ))]
    // SAFETY: simd128 is enabled and the kernel checks its input sizes.
    return unsafe { super::wasm_simd::gru(h, gates, rec, b) };
    #[cfg(not(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    )))]
    // layout=0, T=1, batch=72. W and R rows are both z,r,h.
    for ((state, x), r) in h
        .as_chunks_mut::<D>()
        .0
        .iter_mut()
        .zip(gates.as_chunks::<{ 3 * D }>().0)
        .zip(rec.as_chunks::<{ 3 * D }>().0)
    {
        for j in 0..D {
            let z = sigmoid(x[j] + r[j] + (b[j] + b[3 * D + j]));
            let reset = sigmoid(x[D + j] + r[D + j] + (b[D + j] + b[4 * D + j]));
            let candidate =
                (x[2 * D + j] + reset * (r[2 * D + j] + b[5 * D + j]) + b[2 * D + j]).tanh();
            state[j] = (1. - z) * candidate + z * state[j];
        }
    }
}

impl Block {
    /// Resolve the export-specific initializer IDs for block i.
    pub fn load(w: &mut Weights, i: usize, scale: f32) -> io::Result<Self> {
        let [wi, ri, bi, fc, att, out] = [
            [89, 90, 106, 126, 133, 212],
            [235, 236, 252, 270, 277, 353],
            [376, 377, 393, 411, 418, 494],
            [517, 518, 534, 552, 559, 635],
        ][i];
        let mut matrix = |id| -> io::Result<Vec<f32>> {
            let mut dst = vec![0.; D * 3 * D];
            transpose(&w.get(&format!("val_{id}"), &[1, 3 * D, D])?, &mut dst, D);
            Ok(dst)
        };
        Ok(Self {
            input: matrix(wi)?,
            recurrent: matrix(ri)?,
            bias: w.get(&format!("val_{bi}"), &[1, 6 * D])?,
            rnn_fc: w.get(&format!("val_{fc}"), &[D, D])?,
            rnn_bias: w.get(&format!("model.rf_block.{i}.rnn_fc.bias"), &[D])?,
            position: if i == 0 {
                Some(w.get("model.rf_block.0.pe", &[D, D])?)
            } else {
                None
            },
            qkv: w.get(&format!("val_{att}"), &[D, 3 * D])?,
            scale,
            attn_fc: w.get(&format!("val_{out}"), &[D, D])?,
            attn_bias: w.get(&format!("model.rf_block.{i}.attn_fc.bias"), &[D])?,
        })
    }

    /// Update the temporal state and add both residual projections in place.
    pub fn apply(&self, x: &mut [f32], h: &mut [f32], w: &mut Workspace) {
        gemm(x, &self.input, &mut w.gates, D);
        gemm(h, &self.recurrent, &mut w.rec, D);
        gru(h, &w.gates, &w.rec, &self.bias);
        gemm(h, &self.rnn_fc, &mut w.linear, D);
        residual(x, &w.linear, &self.rnn_bias);
        if let Some(pe) = &self.position {
            for (v, &p) in x.iter_mut().zip(pe) {
                *v += p
            }
        }

        // Reuse the input gate buffer for [frequency, head, Q|K|V, component].
        gemm(x, &self.qkv, &mut w.gates, D);
        for head in 0..HEADS {
            w.pack_head(head, self.scale);
            gemm(&w.q, &w.kt, &mut w.scores, WIDTH);
            softmax(&mut w.scores);
            gemm(&w.scores, &w.v, &mut w.head, D);
            for i in 0..D {
                let dst = i * D + head * WIDTH;
                w.merged[dst..dst + WIDTH].copy_from_slice(&w.head[i * STRIDE..i * STRIDE + WIDTH]);
            }
        }
        gemm(&w.merged, &self.attn_fc, &mut w.linear, D);
        residual(x, &w.linear, &self.attn_bias);
    }
}

fn residual(x: &mut [f32], linear: &[f32], bias: &[f32]) {
    assert_eq!(bias.len(), D);
    for (row, y) in x
        .as_chunks_mut::<D>()
        .0
        .iter_mut()
        .zip(linear.as_chunks::<D>().0)
    {
        for i in 0..D {
            row[i] += y[i] + bias[i]
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn head_packing_scales_q_and_kt_and_keeps_v_padding_zero() {
        let mut w = Workspace::new();
        for (i, v) in w.gates.iter_mut().enumerate() {
            *v = i as f32 + 1.;
        }
        for head in 0..HEADS {
            w.pack_head(head, 0.25);
            for i in 0..D {
                let base = i * 3 * D + head * 3 * WIDTH;
                for j in 0..WIDTH {
                    assert_eq!(w.q[i * WIDTH + j], w.gates[base + j] * 0.25);
                    assert_eq!(w.kt[j * D + i], w.gates[base + WIDTH + j] * 0.25);
                    assert_eq!(w.v[i * STRIDE + j], w.gates[base + 2 * WIDTH + j]);
                }
                assert!(w.v[i * STRIDE + WIDTH..(i + 1) * STRIDE]
                    .iter()
                    .all(|&v| v == 0.));
            }
        }
    }

    #[test]
    fn reset_includes_recurrent_bias_and_excludes_input_bias() {
        let mut state = vec![0.25; D * D];
        let mut inputs = vec![0.; 3 * D * D];
        let mut rec = inputs.clone();
        let mut bias = vec![0.; 6 * D];
        // Last component of last row also exercises SIMD masks.
        let j = D - 1;
        let last = (D - 1) * 3 * D + j;
        inputs[last] = 3f32.ln(); // z=0.75
        rec[last + D] = -3f32.ln(); // r=0.25
        rec[last + 2 * D] = 0.5;
        bias[2 * D + j] = 0.5;
        bias[5 * D + j] = 1.5;
        gru(&mut state, &inputs, &rec, &bias);
        assert!((state[D * D - 1] - (0.75 * 0.25 + 0.25 * 1f32.tanh())).abs() < 2e-7);
        assert_eq!(state[0], 0.125);
    }

    #[test]
    fn softmax_is_stable_and_row_local() {
        let mut scores = [-1000.; 2 * D];
        scores[D - 1] = 1000.;
        softmax(&mut scores);
        assert_eq!(scores[D - 1], 1.);
        assert_eq!(scores[0], 0.);
        assert!(scores[D..].iter().all(|&v| (v - 1. / 72.).abs() < 1e-8));
    }
}
