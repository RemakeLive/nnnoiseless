//! Static execution plan for the 230-node FastEnhancer Students v1.5 duo export.
mod onnx;
mod rf;
mod stft;

#[cfg(all(target_arch = "x86_64", not(feature = "reference")))]
use super::kernels::simd;
#[cfg(all(
    target_arch = "wasm32",
    target_feature = "simd128",
    not(feature = "reference")
))]
use super::kernels::wasm_simd;
use super::{
    kernels::{
        gemm::{gemm, ConvWeights},
        transpose, D,
    },
    DELAY_SAMPLES, HOP,
};
use onnx::Weights;
use rf::{Block, Workspace};
use std::{io, path::Path};
use stft::Spectral;

const C: usize = 96;
const F: usize = 128;

// Each 128-wide convolution row spans eight cache lines. Align the two
// reused right operands so AVX-512 loads never straddle a line. Reserve up
// to 15 extra floats at construction, leaving other targets unchanged.
const PAD: usize = if cfg!(all(target_arch = "x86_64", not(feature = "reference"))) {
    15
} else {
    0
};

fn conv_buffer(storage: &mut [f32]) -> &mut [f32] {
    let len = storage.len() - PAD;
    let start = if PAD == 0 {
        0
    } else {
        storage.as_ptr().align_offset(64)
    };
    &mut storage[start..start + len]
}

// The largest user of cols is the width-three convolution. Wasm only
// materializes the padded input, other kernels need three full tap rows.
#[cfg(all(
    target_arch = "wasm32",
    target_feature = "simd128",
    not(feature = "reference")
))]
const COLS: usize = C * (F + 2);
#[cfg(not(all(
    target_arch = "wasm32",
    target_feature = "simd128",
    not(feature = "reference")
)))]
const COLS: usize = C * 3 * F;

/// Explicit ONNX state, in cache_in / cache_out order.
#[derive(Clone)]
pub struct State {
    history: [f32; DELAY_SAMPLES],
    overlap: [f32; DELAY_SAMPLES],
    hidden: [Box<[f32; D * D]>; 4],
}

impl Default for State {
    fn default() -> Self {
        Self {
            history: [0.; DELAY_SAMPLES],
            overlap: [0.; DELAY_SAMPLES],
            hidden: std::array::from_fn(|_| Box::new([0.; D * D])),
        }
    }
}

impl State {
    /// Clear all six caches without reallocating.
    pub fn reset(&mut self) {
        self.history.fill(0.);
        self.overlap.fill(0.);
        for h in &mut self.hidden {
            h.fill(0.)
        }
    }

    /// Borrow input history, synthesis overlap and four GRU states in ONNX order.
    pub fn caches(&self) -> [&[f32]; 6] {
        let [a, b, c, d] = &self.hidden;
        [&self.history, &self.overlap, &a[..], &b[..], &c[..], &d[..]]
    }
}

struct Conv {
    weight: ConvWeights,
    bias: Vec<f32>,
}

impl Conv {
    fn load(w: &mut Weights, name: &str, oc: usize, ic: usize, width: usize) -> io::Result<Self> {
        Ok(Self {
            weight: ConvWeights::new(
                w.get(&format!("{name}.weight"), &[oc, ic, width])?,
                ic * width,
            ),
            bias: w.get(&format!("{name}.bias"), &[oc])?,
        })
    }

    fn apply(&self, x: &[f32], out: &mut [f32], silu: bool) {
        self.weight.apply::<1>(x, out);
        self.activate(out, silu);
    }

    fn activate(&self, out: &mut [f32], silu: bool) {
        #[cfg(all(
            target_arch = "wasm32",
            target_feature = "simd128",
            not(feature = "reference")
        ))]
        wasm_simd::bias_activation(out, &self.bias, silu);
        #[cfg(not(all(
            target_arch = "wasm32",
            target_feature = "simd128",
            not(feature = "reference")
        )))]
        {
            #[cfg(all(target_arch = "x86_64", not(feature = "reference")))]
            if silu && is_x86_feature_detected!("avx512f") {
                // SAFETY: runtime detection above and the kernel checks row width.
                return unsafe { simd::silu(out, &self.bias) };
            }
            let width = out.len() / self.bias.len();
            for (row, &bias) in out.chunks_exact_mut(width).zip(&self.bias) {
                for v in row {
                    *v += bias
                }
            }
            if silu {
                for v in out {
                    *v *= rf::sigmoid(*v)
                }
            }
        }
    }

    #[cfg(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    ))]
    fn padded(&self, x: &[f32], cols: &mut [f32], out: &mut [f32]) {
        // Store each channel once. The kernel loads its three shifted windows.
        debug_assert_eq!(cols.len(), COLS);
        for (src, row) in x
            .as_chunks::<F>()
            .0
            .iter()
            .zip(cols.as_chunks_mut::<{ F + 2 }>().0)
        {
            row[0] = 0.;
            row[1..=F].copy_from_slice(src);
            row[F + 1] = 0.;
        }
        self.weight.apply::<3>(cols, out);
        self.activate(out, true);
    }

    #[cfg(not(all(
        target_arch = "wasm32",
        target_feature = "simd128",
        not(feature = "reference")
    )))]
    fn padded(&self, x: &[f32], cols: &mut [f32], out: &mut [f32]) {
        // im2col rows in ONNX [input channel, tap] order, padding 1.
        for (src, rows) in x
            .as_chunks::<F>()
            .0
            .iter()
            .zip(cols.as_chunks_mut::<{ 3 * F }>().0)
        {
            rows[0] = 0.;
            rows[1..F].copy_from_slice(&src[..F - 1]);
            rows[F..2 * F].copy_from_slice(src);
            rows[2 * F..3 * F - 1].copy_from_slice(&src[1..]);
            rows[3 * F - 1] = 0.;
        }
        self.apply(cols, out, true)
    }
}

struct Deconv {
    weight: Vec<f32>,
    bias: Vec<f32>,
}
impl Deconv {
    fn load(w: &mut Weights) -> io::Result<Self> {
        let mut weight = vec![0.; 18 * C]; // 16 rows plus two for a full GEMM tile
        transpose(
            &w.get("model.dec_post.2.weight", &[C, 2, 8])?,
            &mut weight,
            16,
        );
        Ok(Self {
            weight,
            bias: w.get("model.dec_post.2.bias", &[2])?,
        })
    }
    fn apply(&self, x: &[f32], cols: &mut [f32], mask: &mut [f32]) {
        gemm(&self.weight, x, &mut cols[..18 * F], C);
        #[cfg(all(
            target_arch = "wasm32",
            target_feature = "simd128",
            not(feature = "reference")
        ))]
        for (ch, row) in mask.as_chunks_mut::<512>().0.iter_mut().enumerate() {
            wasm_simd::sum_taps(&cols[ch * 8 * F..][..8 * F], row, self.bias[ch]);
        }
        #[cfg(not(all(
            target_arch = "wasm32",
            target_feature = "simd128",
            not(feature = "reference")
        )))]
        for (ch, row) in mask.as_chunks_mut::<512>().0.iter_mut().enumerate() {
            row.fill(0.);
            for tap in 0..8 {
                let start = (ch * 8 + tap) * F;
                for i in 0..F {
                    let dst = 4 * i + tap;
                    if (2..514).contains(&dst) {
                        row[dst - 2] += cols[start + i]
                    }
                }
            }
            for v in row {
                *v += self.bias[ch]
            }
        }
    }
}

/// Low-level large inference for callers that manage the raw delay themselves.
///
/// One instance per stream. For arbitrary chunks and aligned output use
/// [`super::Engine`].
pub struct FrameEngine {
    /// Recurrent state. Clone and restore this value to replay from a hop boundary.
    pub state: State,
    spectral: Spectral,
    encoder: Vec<Conv>,
    reduce: Vec<f32>,
    pre: Conv,
    blocks: Vec<Block>,
    expand: Vec<f32>,
    post: Conv,
    decoder: Vec<Conv>,
    deconv: Deconv,
    skips: [Vec<f32>; 4],
    cols: Vec<f32>,
    concat: Vec<f32>,
    tmp: Vec<f32>,
    features: Vec<f32>,
    work: Workspace,
}

impl FrameEngine {
    /// Read a trusted large ONNX file and start with zero caches.
    pub fn from_path(path: impl AsRef<Path>) -> io::Result<Self> {
        Self::from_bytes(&std::fs::read(path)?)
    }
    /// Load weights from a trusted in-memory ONNX export.
    ///
    /// Checks graph structure and initializer shapes, without authenticating the file.
    pub fn from_bytes(bytes: &[u8]) -> io::Result<Self> {
        let mut w = Weights::load_bytes(bytes)?;
        let mut encoder = vec![Conv::load(&mut w, "model.enc_pre.0", C, 8, 2)?];
        let mut decoder = Vec::new();
        for i in 0..3 {
            encoder.push(Conv::load(
                &mut w,
                &format!("model.encoder.{i}.0"),
                C,
                C,
                3,
            )?);
            decoder.push(Conv::load(
                &mut w,
                &format!("model.decoder.{i}.0"),
                C,
                2 * C,
                1,
            )?);
            decoder.push(Conv::load(
                &mut w,
                &format!("model.decoder.{i}.2"),
                C,
                C,
                3,
            )?);
        }
        decoder.push(Conv::load(&mut w, "model.dec_post.0", C, 2 * C, 1)?);
        let scale = w.get("val_194", &[1])?[0];
        let mut blocks = Vec::new();
        for i in 0..4 {
            blocks.push(Block::load(&mut w, i, scale)?)
        }
        Ok(Self {
            state: State::default(),
            spectral: Spectral::load(&mut w)?,
            encoder,
            decoder,
            blocks,
            reduce: w.get("val_58", &[F, D])?,
            pre: Conv::load(&mut w, "model.rf_pre.1", D, C, 1)?,
            expand: w.get("val_642", &[D, F])?,
            post: Conv::load(&mut w, "model.rf_post.1", C, D, 1)?,
            deconv: Deconv::load(&mut w)?,
            skips: std::array::from_fn(|_| vec![0.; C * F]),
            cols: vec![0.; COLS + PAD],
            concat: vec![0.; 2 * C * F + PAD],
            tmp: vec![0.; C * F],
            features: vec![0.; D * D],
            work: Workspace::new(),
        })
    }

    /// Consume exactly one hop, update all six caches and emit one delayed hop.
    ///
    /// Input is normalized mono PCM at 48 kHz. The first 704 output samples
    /// precede the input. Append zero hops to flush the tail of a finite clip.
    /// This method does no allocation, clipping or finiteness checks.
    pub fn process_frame(&mut self, input: &[f32; HOP], out: &mut [f32; HOP]) {
        let cols = conv_buffer(&mut self.cols);
        let concat = conv_buffer(&mut self.concat);
        self.spectral.analyze(&mut self.state, input, cols);
        self.encoder[0].apply(&cols[..16 * F], &mut self.skips[0], true);
        for i in 1..4 {
            let (src, dst) = self.skips.split_at_mut(i);
            self.encoder[i].padded(&src[i - 1], cols, &mut dst[0]);
        }

        // Switch from [channel,frequency] to [frequency,hidden] for the GRUs.
        gemm(&self.skips[3], &self.reduce, &mut self.tmp[..C * D], F);
        self.pre
            .apply(&self.tmp[..C * D], &mut cols[..D * D], false);
        transpose(&cols[..D * D], &mut self.features, D);
        for (block, h) in self.blocks.iter().zip(&mut self.state.hidden) {
            block.apply(&mut self.features, &mut h[..], &mut self.work);
        }
        transpose(&self.features, &mut cols[..D * D], D);
        gemm(&cols[..D * D], &self.expand, &mut self.tmp[..D * F], D);
        let (current, _) = concat.split_at_mut(C * F);
        self.post.apply(&self.tmp[..D * F], current, false);

        for i in 0..4 {
            concat[C * F..].copy_from_slice(&self.skips[3 - i]);
            self.decoder[2 * i].apply(concat, &mut self.tmp, true);
            if i < 3 {
                self.decoder[2 * i + 1].padded(&self.tmp, cols, &mut concat[..C * F]);
            }
        }
        self.deconv.apply(&self.tmp, cols, &mut concat[..1024]);
        self.spectral
            .synthesize(&mut self.state, &concat[..1024], out);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn padded_conv_preserves_channels_and_zero_edges() {
        let mut weights = vec![0.; C * C * 3];
        let mut input = vec![0.; C * F];
        for ch in 0..C {
            let k = (ch * C + (C - 1 - ch)) * 3;
            weights[k..k + 3].copy_from_slice(&[1., -0.5, 0.25]);
            for i in 0..F {
                input[ch * F + i] = ((ch + 3 * i) % 31) as f32 / 16.;
            }
        }
        let layer = Conv {
            weight: ConvWeights::new(weights, C * 3),
            bias: (0..C).map(|i| i as f32 / 128.).collect(),
        };
        let mut output = vec![f32::NAN; C * F];
        layer.padded(&input, &mut vec![f32::NAN; COLS], &mut output);
        for ch in 0..C {
            let row = &input[(C - 1 - ch) * F..][..F];
            for i in 0..F {
                let left = if i == 0 { 0. } else { row[i - 1] };
                let right = if i + 1 == F { 0. } else { row[i + 1] };
                let x = left - 0.5 * row[i] + 0.25 * right + layer.bias[ch];
                let expected = x / (1. + (-x).exp());
                assert!((output[ch * F + i] - expected).abs() < 1e-6);
            }
        }
    }

    #[test]
    fn transposed_conv_crops_and_sums_taps() {
        let mut layer = Deconv {
            weight: vec![0.; 18 * C],
            bias: vec![1., -1.],
        };
        for tap in 0..8 {
            layer.weight[(8 + tap) * C + 3] = tap as f32 + 1.
        }
        let mut x = vec![0.; C * F];
        x[3 * F] = 1.;
        x[3 * F + 1] = 2.;
        x[4 * F - 1] = 3.;
        let mut mask = [0.; 1024];
        layer.apply(&x, &mut vec![0.; 18 * F], &mut mask);
        assert!(mask[..512].iter().all(|&x| x == 1.));
        assert_eq!(
            &mask[512..522],
            &[2., 3., 6., 9., 12., 15., 9., 11., 13., 15.]
        );
        assert_eq!(&mask[1018..], &[2., 5., 8., 11., 14., 17.]);
    }
}
