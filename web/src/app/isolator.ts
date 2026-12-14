const endpoint = new URL('./__nnnoiseless/voice-isolator', location.href);
export let hasIsolator = false;

// The static site must never look for a service on a visitor's computer.
export async function detectIsolator() {
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ||
      endpoint.pathname !== '/__nnnoiseless/voice-isolator') return;
  try {
    const response = await fetch(endpoint, { mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(1500) });
    hasIsolator = response.ok && (await response.json()).installed === true;
  } catch {
    // Local static servers can serve the studio without the optional Vite plugin.
  }
}

// Aborting fetch can leave the TCP connection open during model startup.
// Acknowledge cancellation before starting another memory-intensive job.
let cancellation = Promise.resolve();
export async function isolate(samples: Float32Array, signal: AbortSignal, progress: (percent: number) => void) {
  if (samples.length > 48000 * 60 * 10) throw new Error('Isolator duration');
  await cancellation;
  signal.throwIfAborted();
  const id = crypto.randomUUID();
  const cancel = () => {
    cancellation = fetch(endpoint, {
      method: 'DELETE', mode: 'same-origin', redirect: 'error', keepalive: true,
      headers: { 'X-Isolator-Job': id }, signal: AbortSignal.timeout(2000),
    }).then(() => {}, () => {});
  };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    return await run(id, samples, signal, progress);
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

async function run(id: string, samples: Float32Array, signal: AbortSignal, progress: (percent: number) => void) {
  const started = performance.now();
  const response = await fetch(endpoint, {
    method: 'POST', mode: 'same-origin', redirect: 'error', signal,
    headers: { 'Content-Type': 'application/octet-stream', 'X-Isolator-Job': id },
    body: samples as Float32Array<ArrayBuffer>,
  });
  if (response.status === 409) throw new Error('Isolator busy');
  if (response.status === 413) throw new Error('Isolator duration');
  if (!response.ok || !response.body || response.headers.get('Content-Type') !== 'application/octet-stream') {
    throw new Error('Cannot start ONNX Runtime');
  }
  const output = new Float32Array(samples.length);
  const bytes = new Uint8Array(output.buffer);
  const reader = response.body.getReader();
  let offset = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (offset + value.length > bytes.length) throw new Error('Invalid model output');
    bytes.set(value, offset);
    offset += value.length;
    progress(Math.floor(offset * 100 / bytes.length));
  }
  if (offset !== bytes.length || !output.every(Number.isFinite)) throw new Error('Invalid model output');
  return { output, elapsed: performance.now() - started };
}
