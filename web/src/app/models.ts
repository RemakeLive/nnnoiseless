import { ModelDownloadError } from './errors';

export const presets = [
  'tono9', 'sala75', 'mix90', 'medium-speech-v9', 'tiny', 'base', 'small', 'rts', 'dry',
  'i10', 'rb50', 'rc05',
] as const;

export type Preset = typeof presets[number];
const downloads = new Map<string, Promise<Uint8Array>>();

export function modelBytes(name: Preset | 'hush') {
  const file = name === 'hush' ? 'hush.bin' : name + '.onnx';
  const cached = downloads.get(file);
  if (cached) return cached;
  const pending = fetch(new URL('models/' + file, document.baseURI))
    .then(async response => {
      if (!response.ok) throw new ModelDownloadError(file);
      return new Uint8Array(await response.arrayBuffer());
    }).catch(error => {
      downloads.delete(file);
      throw error;
    });
  downloads.set(file, pending);
  return pending;
}

export function enhancerWorker() {
  return new Worker(new URL('./enhancer.worker.ts', import.meta.url), { type: 'module' });
}

export async function enhance(
  name: Preset, samples: Float32Array, signal: AbortSignal,
  progress: (percentage: number) => void,
) {
  const bytes = await modelBytes(name);
  signal.throwIfAborted();
  const worker = enhancerWorker();
  let abort: (() => void) | undefined;
  try {
    return await new Promise<{ output: Float32Array, elapsed: number }>((resolve, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener('abort', abort, { once: true });
      worker.onerror = event => reject(new Error(event.message || 'Cannot start ONNX Runtime'));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else if (data.output) resolve(data);
        else progress(data.progress);
      };
      worker.postMessage({ bytes, samples, name });
    });
  } finally {
    if (abort) signal.removeEventListener('abort', abort);
    worker.terminate();
  }
}
