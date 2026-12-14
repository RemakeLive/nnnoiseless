import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { errorMessage } from './errors';

// Pages does not supply cross-origin isolation headers. One thread per stream
// also keeps inference off both the UI thread and the audio rendering thread.
env.wasm.numThreads = 1;
env.wasm.wasmPaths = { wasm: new URL(wasmUrl, self.location.href).href };
const worker = self as unknown as DedicatedWorkerGlobalScope;

function fail(error: unknown) {
  worker.postMessage({ error: errorMessage(error) });
}

async function createStream(bytes: Uint8Array) {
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

worker.onmessage = async ({ data }) => {
  try {
    const { hop, delay, run } = await createStream(data.bytes);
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
