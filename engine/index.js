import initEngine, { LargeDenoiser } from './nnnoiseless.js';

// large runs at 48 kHz with a 320-sample hop and 704 samples of algorithmic
// delay, exactly like the ONNX graph the engine replaces bit-for-bit.
export const HOP = 320;
export const DELAY = 704;

// Initialize the WebAssembly module once per page. Pass the URL of
// nnnoiseless_bg.wasm when the bundler does not resolve it automatically.
// Browsers without relaxed-simd fail here; consumers decide their fallback.
export async function init(wasmUrl) {
    await initEngine(wasmUrl === undefined ? undefined : { module_or_path: wasmUrl });
}

// One live 48 kHz mono stream: every input frame of `hop` samples produces
// exactly one aligned output frame, with the algorithmic delay pre-seeded so
// the stream contract holds from the first call.
export function createLargeStream(modelBytes) {
    const denoiser = new LargeDenoiser(modelBytes);
    const queue = new Float32Array(HOP * 4);
    let length = DELAY;
    let read = 0;

    function produced(samples) {
        if (length + samples.length > queue.length) {
            throw new Error('Engine output queue overflow');
        }
        for (const sample of samples) {
            queue[(read + length++) % queue.length] = sample;
        }
    }

    function push(frame) {
        produced(denoiser.push(frame));
        const output = new Float32Array(HOP);
        for (let i = 0; i < HOP && length > 0; i++) {
            output[i] = queue[read];
            read = (read + 1) % queue.length;
            length--;
        }
        if (!output.every(Number.isFinite)) throw new Error('Invalid model output');
        return output;
    }

    function reset() {
        denoiser.reset();
        queue.fill(0);
        length = DELAY;
        read = 0;
    }

    return { hop: HOP, delay: DELAY, push, reset };
}

// Render a finite clip in one pass. Output length equals input length; the
// engine buffers and delay-compensates internally.
export function renderOffline(modelBytes, samples, progress) {
    const denoiser = new LargeDenoiser(modelBytes);
    const parts = [];
    const chunk = 64 * HOP;
    const started = performance.now();
    let last = started;
    for (let i = 0; i < samples.length; i += chunk) {
        parts.push(denoiser.push(samples.subarray(i, i + chunk)));
        if (progress && performance.now() - last > 150) {
            progress(Math.min(100, Math.floor((100 * (i + chunk)) / samples.length)));
            last = performance.now();
        }
    }
    parts.push(denoiser.finish());
    const length = parts.reduce((sum, part) => sum + part.length, 0);
    const output = new Float32Array(length);
    let offset = 0;
    for (const part of parts) {
        output.set(part, offset);
        offset += part.length;
    }
    return { output, elapsed: performance.now() - started };
}

export { LargeDenoiser };
