// Model offsets and activation codes are prefixed by RnnModel::pack.
@group(0) @binding(0) var<storage, read> w: array<f32>;
@group(0) @binding(1) var<storage, read> features: array<f32>;
@group(0) @binding(2) var<storage, read_write> outputs: array<f32>;
@group(0) @binding(3) var<storage, read_write> states: array<f32>;
@group(0) @binding(4) var<uniform> frames: u32;

const F = 42u;
const H = V + N + S;
const VO = F + D;
const NO = VO + V;
const SO = NO + N;
const RESET = F + D + H;
var<workgroup> x: array<f32, RESET + WIDTH>;

fn tansig(a: f32) -> f32 {
    if abs(a) >= 8.0 { return sign(a); }
    let i = floor(0.5 + 25.0 * abs(a));
    let dx = abs(a) - 0.04 * i;
    let y = w[u32(i)];
    return sign(a) * (y + dx * (1.0 - y*y) * (1.0 - y*dx));
}

fn sigmoid(a: f32) -> f32 { return 0.5 + 0.5 * tansig(0.5 * a); }

fn activate(a: f32, kind: u32) -> f32 {
    if kind == 2u { return max(a, 0.0); }
    if kind == 1u { return sigmoid(a); }
    return tansig(a);
}

// accumulate(init, first, len, base, stride) is specialized for the model's
// row counts by RnnModel::pack, preserving the order of scalar additions.
fn dense(j: u32, base: u32, first: u32, m: u32, n: u32, act: u32) -> f32 {
    let bias = w[base + m*n + j];
    return activate(accumulate(bias, first, m, base+j, n), act);
}

// The first inputs are consecutive in x, ending just before the old state.
// Noise and suppression append the original 42 features in CPU order.
fn gru(j: u32, base: u32, first: u32, state: u32, extra: u32, n: u32, act: u32) {
    let stride = 3u*n;
    let prefix = state - first;
    let tail = base + j + prefix*stride;
    let rec = tail + extra*stride;
    let bias = rec + n*stride;
    var z = 0.0;
    var h = 0.0;
    if j < n {
        z = accumulate(w[bias], first, prefix, base+j, stride);
        var r = accumulate(w[bias+n], first, prefix, base+j+n, stride);
        h = accumulate(w[bias+2u*n], first, prefix, base+j+2u*n, stride);
        z = accumulate(z, 0u, extra, tail, stride);
        r = accumulate(r, 0u, extra, tail+n, stride);
        h = accumulate(h, 0u, extra, tail+2u*n, stride);
        z = sigmoid(accumulate(z, state, n, rec, stride));
        r = sigmoid(accumulate(r, state, n, rec+n, stride));
        x[RESET+j] = x[state+j] * r;
    }
    // All reads of the old state and writes of the reset vector must finish first.
    workgroupBarrier();
    if j < n {
        h = accumulate(h, RESET, n, rec+2u*n, stride);
        x[state+j] = z * x[state+j] + (1.0-z) * activate(h, act);
    }
    workgroupBarrier();
}

@compute @workgroup_size(WIDTH)
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) j: u32) {
    for (var i = j; i < H; i += WIDTH) {
        x[VO+i] = states[group.x*H+i];
    }
    for (var t = 0u; t < frames; t++) {
        let row = group.x*frames + t;
        if j < F { x[j] = features[row*F+j]; }
        workgroupBarrier();
        if j < D { x[F+j] = dense(j, DENSE, 0u, F, D, DENSE_ACT); }
        workgroupBarrier();
        gru(j, VOICE, F, VO, 0u, V, VOICE_ACT);
        gru(j, NOISE, F, NO, F, N, NOISE_ACT);
        gru(j, SUPPRESS, VO, SO, F, S, SUPPRESS_ACT);
        if j < 22u { outputs[row*23u+j] = dense(j, GAINS, SO, S, 22u, GAINS_ACT); }
        if j == 22u { outputs[row*23u+j] = dense(0u, VAD, VO, V, 1u, VAD_ACT); }
    }
    for (var i = j; i < H; i += WIDTH) {
        states[group.x*H+i] = x[VO+i];
    }
}
