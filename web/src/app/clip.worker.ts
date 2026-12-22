import init, { denoiseBuffer } from '../pkg/nnnoiseless.js';
import { errorMessage } from './errors';
import { rate, renderScene, type MixOptions, type Samples } from './scenes';
import type { Settings } from './types';

type Job = { samples: Float32Array } & (
  | { options: MixOptions; bank: Samples }
  | { settings: Settings }
);

const worker = self as unknown as DedicatedWorkerGlobalScope;
worker.onmessage = async ({ data }: MessageEvent<Job>) => {
  try {
    if ('options' in data) {
      const mix = renderScene(data.samples, data.options, data.bank);
      worker.postMessage(mix, mix.noise ? [mix.samples.buffer, mix.noise.buffer] : [mix.samples.buffer]);
    } else {
      await init();
      const { attenuationDb, vadThreshold, lookahead } = data.settings;
      const started = performance.now();
      const output = denoiseBuffer(data.samples, rate, attenuationDb, vadThreshold, lookahead);
      worker.postMessage({ output, elapsed: performance.now() - started }, [output.buffer]);
    }
  } catch (error) {
    worker.postMessage({ error: errorMessage(error) });
  }
};
