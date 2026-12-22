import { ModelDownloadError } from './errors';

export const presets = [
  'nano', 'base', 'mini', 'large', 'rb50', 'rc05',
] as const;

export type Preset = typeof presets[number];
type Download = { controller: AbortController; bytes: Promise<Uint8Array>; users: number };
const downloads = new Map<Preset, Download>();
const cache = new Map<Preset, Uint8Array>();

// Live monitoring and offline rendering can share a download. Only the last
// departing consumer may abort it, and only complete models enter the cache.
export async function modelBytes(name: Preset, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const cached = cache.get(name);
  if (cached) return cached;
  let download = downloads.get(name);
  if (!download) {
    const file = name + '.onnx';
    const controller = new AbortController();
    const bytes = fetch(new URL('models/' + file, document.baseURI), { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new ModelDownloadError(file);
        const result = new Uint8Array(await response.arrayBuffer());
        cache.set(name, result);
        return result;
      });
    download = { controller, bytes, users: 0 };
    downloads.set(name, download);
  }
  const pending = download;
  pending.users++;
  function release() {
    if (--pending.users === 0) {
      downloads.delete(name);
      if (!cache.has(name)) pending.controller.abort();
    }
  }
  signal?.addEventListener('abort', release, { once: true });
  try {
    return await pending.bytes;
  } finally {
    signal?.removeEventListener('abort', release);
    if (!signal?.aborted) release();
  }
}

export function enhancerWorker() {
  return new Worker(new URL('./enhancer.worker.ts', import.meta.url), { type: 'module' });
}

export type RenderResult = { output: Float32Array; elapsed: number };

export async function enhance(
  name: Preset, samples: Float32Array, signal: AbortSignal,
  progress: (percentage: number) => void,
) {
  const bytes = await modelBytes(name, signal);
  return runWorker<RenderResult>(enhancerWorker, { bytes, samples, name }, signal, progress);
}

export async function runWorker<T>(
  create: () => Worker, job: unknown, signal: AbortSignal, progress?: (percent: number) => void,
) {
  signal.throwIfAborted();
  const worker = create();
  let abort: (() => void) | undefined;
  try {
    return await new Promise<T>((resolve, reject) => {
      abort = () => {
        worker.terminate();
        reject(signal.reason);
      };
      signal.addEventListener('abort', abort, { once: true });
      worker.onerror = event => reject(new Error(event.message || 'Cannot start ONNX Runtime'));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else if ('progress' in data) progress?.(data.progress);
        else resolve(data);
      };
      worker.postMessage(job);
    });
  } finally {
    if (abort) signal.removeEventListener('abort', abort);
    if (!signal.aborted) worker.terminate();
  }
}
