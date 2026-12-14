export const presets = {
  tono9: 'Start here for noisy speech, room echo and the pauses between words.',
  sala75: 'Listen for room reflections around the ends of words.',
  mix90: 'Stronger room cleanup can also soften the voice.',
  'medium-speech-v9': 'For close microphones. Keeps more of the sound of the room.',
  tiny: 'The smallest model. Try this first on slower devices.',
  base: 'A lightweight option for continuous microphone use.',
  small: 'A larger alternative to Base for low CPU use.',
  rts: 'An experimental balance between speech detail and echo reduction.',
  dry: 'Strong echo reduction. Loud peaks can clip on export.',
};

export type Preset = keyof typeof presets;
const downloads = new Map<string, Promise<Uint8Array>>();

export function modelBytes(name: Preset | 'hush') {
  const file = name === 'hush' ? 'hush.bin' : name + '.onnx';
  const cached = downloads.get(file);
  if (cached) return cached;
  const pending = fetch(new URL('models/' + file, document.baseURI))
    .then(async response => {
      if (!response.ok) throw new Error('Could not download ' + file);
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
  try {
    return await new Promise<{ output: Float32Array, elapsed: number }>((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      worker.onerror = event => reject(new Error(event.message || 'Cannot start ONNX Runtime'));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else if (data.output) resolve(data);
        else progress(data.progress);
      };
      worker.postMessage({ bytes, samples });
    });
  } finally {
    worker.terminate();
  }
}
