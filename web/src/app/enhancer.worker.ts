import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { errorMessage } from './errors';
import initEngine, { I10Denoiser } from '../pkg-engine/nnnoiseless.js';

// Pages does not supply cross-origin isolation headers. One thread per stream
// also keeps inference off both the UI thread and the audio rendering thread.
env.wasm.numThreads = 1;
env.wasm.wasmPaths = { wasm: new URL(wasmUrl, self.location.href).href };
const worker = self as unknown as DedicatedWorkerGlobalScope;

function fail(error: unknown) {
  worker.postMessage({ error: errorMessage(error) });
}

// The hand-written engine only covers the pinned i10 graph, but it is much
// faster than ONNX Runtime Web. Browsers without relaxed-simd fail at module
// instantiation; any failure here transparently falls back to the ONNX path.
const engineReady: Promise<unknown> = initEngine();

// i10 runs at 48 kHz with a 320-sample hop and 704 samples of algorithmic
// delay, exactly like the ONNX graph it replaces bit-for-bit.
const ENGINE_HOP = 320;
const ENGINE_DELAY = 704;

function createEngineStream(bytes: Uint8Array) {
  const denoiser = new I10Denoiser(bytes);
  async function run(frame: Float32Array) {
    if (frame.length !== ENGINE_HOP) throw new Error('Invalid input frame size');
    // With one hop per call, push returns 0, 0, 256, then 320 samples.
    // Left-pad only the startup frames to restore the 704-sample delay.
    // After that the wasm binding already returns an owned, transferable buffer.
    const samples = denoiser.push(frame);
    if (!samples.every(Number.isFinite)) throw new Error('Invalid model output');
    if (samples.length === ENGINE_HOP) return samples;
    const output = new Float32Array(ENGINE_HOP);
    output.set(samples, ENGINE_HOP - samples.length);
    return output;
  }
  return { hop: ENGINE_HOP, delay: ENGINE_DELAY, run };
}

function renderOffline(
  bytes: Uint8Array, samples: Float32Array,
  progress: (percent: number) => void,
) {
  const denoiser = new I10Denoiser(bytes);
  const started = performance.now();
  const output = new Float32Array(samples.length);
  let offset = 0;
  function append(part: Float32Array) {
    output.set(part, offset);
    offset += part.length;
  }
  let last = started;
  // The engine buffers and delay-compensates internally, so chunk boundaries
  // do not matter and finish() preserves the exact input duration.
  const chunk = 64 * ENGINE_HOP;
  for (let i = 0; i < samples.length; i += chunk) {
    const input = samples.subarray(i, i + chunk);
    append(denoiser.push(input));
    if (performance.now() - last > 150) {
      progress(Math.floor(100 * (i + input.length) / samples.length));
      last = performance.now();
    }
  }
  append(denoiser.finish());
  if (offset !== output.length || !output.every(Number.isFinite)) {
    throw new Error('Invalid model output');
  }
  return { output, elapsed: performance.now() - started };
}

async function createOrtStream(bytes: Uint8Array) {
  const session = await InferenceSession.create(bytes, { executionProviders: ['wasm'] });
  // The nine pinned graphs expose one waveform followed by the cache tensors.
  const [wave, ...states] = session.inputMetadata.map(input => {
    if (!input.isTensor || input.type !== 'float32' || !input.shape.every(Number.isInteger)) {
      throw new Error('Unexpected FastEnhancer input');
    }
    return input.shape as number[];
  });
  const hop = wave[1];
  const delay = states[0][1];
  const feeds: Record<string, Tensor> = {};
  states.forEach((shape, i) => {
    feeds[session.inputNames[i + 1]] = new Tensor('float32', new Float32Array(shape.reduce((a, b) => a * b)), shape);
  });
  async function run(frame: Float32Array) {
    feeds.wav_in = new Tensor('float32', frame, wave);
    const result = await session.run(feeds);
    states.forEach((_, i) => {
      feeds[session.inputNames[i + 1]] = result[session.outputNames[i + 1]];
    });
    const output = result.wav_out.data as Float32Array;
    if (!output.every(Number.isFinite)) throw new Error('Invalid model output');
    return output;
  }
  return { hop, delay, run };
}

async function createStream(bytes: Uint8Array, name: string | undefined) {
  if (name === 'i10') {
    try {
      await engineReady;
      return createEngineStream(bytes);
    } catch (error) {
      console.warn('i10 engine unavailable, using the ONNX Runtime fallback:', error);
    }
  }
  return createOrtStream(bytes);
}

worker.onmessage = async ({ data }) => {
  try {
    if (!data.port && data.name === 'i10') {
      // Offline rendering goes through the engine in one pass; the fallback
      // below reproduces the cache-fed loop when the engine cannot start.
      try {
        await engineReady;
        const { output, elapsed } = renderOffline(data.bytes, data.samples, percent => {
          worker.postMessage({ progress: percent });
        });
        worker.postMessage({ output, elapsed }, [output.buffer]);
        return;
      } catch (error) {
        console.warn('i10 engine unavailable, using the ONNX Runtime fallback:', error);
      }
    }

    const { hop, delay, run } = await createStream(data.bytes, data.name);
    if (data.port) {
      const port: MessagePort = data.port;
      // A frame depends on the caches from the previous frame. The worklet
      // caps outstanding frames, including any waiting here for inference.
      let queue = Promise.resolve();
      port.onmessage = ({ data: frame }) => {
        queue = queue.then(async () => {
          const out = await run(frame);
          port.postMessage(out, [out.buffer]);
        }).catch(fail);
      };
      port.postMessage({ hop });
      return;
    }

    const samples: Float32Array = data.samples;
    const output = new Float32Array(samples.length);
    const frame = new Float32Array(hop);
    const started = performance.now();
    let last = started;
    // Flush the delayed tail and trim startup, including non-hop-aligned delays.
    for (let i = 0; i < samples.length + delay; i += hop) {
      frame.fill(0);
      frame.set(samples.subarray(i, i + hop));
      const out = await run(frame);
      const offset = i - delay;
      if (offset + hop > 0) {
        output.set(out.subarray(Math.max(0, -offset), samples.length - offset), Math.max(0, offset));
      }
      if (performance.now() - last > 150) {
        worker.postMessage({ progress: Math.floor(100 * i / (samples.length + delay)) });
        last = performance.now();
      }
    }
    worker.postMessage({ output, elapsed: performance.now() - started }, [output.buffer]);
  } catch (error) {
    fail(error);
  }
};
