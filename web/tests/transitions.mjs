// Exercise the studio composable with deterministic worker completion order.
// No browser, network, or inference speed assumptions.
import assert from 'node:assert/strict';
import { setImmediate as flush } from 'node:timers/promises';
import { createRenderer, reactive } from 'vue';
import { runnerImport } from 'vite';

globalThis.location = new URL('http://localhost/?scene=clean');
globalThis.history = { replaceState(_, __, url) { globalThis.location = url; } };
globalThis.document = { baseURI: location.href, documentElement: { dataset: {} } };
globalThis.window = globalThis;
Object.defineProperty(globalThis, 'navigator', { value: { languages: ['es'] } });
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.cancelAnimationFrame = () => {};
globalThis.OfflineAudioContext = class {
  async decodeAudioData() {
    return { length: 48000, numberOfChannels: 1, getChannelData: () => new Float32Array(48000) };
  }
};
let download;
globalThis.fetch = async (url, { signal }) => {
  if (url.pathname.endsWith('mini.onnx')) {
    download = signal;
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  }
  return new Response(new Uint8Array(1));
};
let worker;
let started = 0;
globalThis.Worker = class {
  postMessage(job) {
    assert.ok(!worker || worker.terminated, 'only one offline worker at a time');
    started++;
    worker = this;
    this.job = job;
  }
  terminate() { this.terminated = true; }
  send(data) { this.onmessage({ data }); }
};
const { module: { useClip } } = await runnerImport('./src/app/clip.ts');
const settings = reactive({ backend: 'large', attenuationDb: 0, vadThreshold: 0, lookahead: 0 });
let clip;
const app = createRenderer({ createComment: () => ({}), insert() {}, remove() {}, parentNode() {}, nextSibling() {} })
  .createApp({ setup() { clip = useClip(settings); return () => null; } });
app.mount({});
const output = new Float32Array(48000);
// An interrupted initial load has no previous output. Escape should resume
// that load in the background and allow it to settle exactly once.
void clip.loadClip();
await flush();
const startup = worker;
settings.backend = 'rnnoise';
await flush();
assert.ok(startup.terminated);
clip.cancel();
await flush();
assert.equal(worker.job.name, 'large');
worker.send({ output, elapsed: 100 });
await flush();
clip.seek(.5);
const original = clip.clip.value;

settings.backend = 'mini';
await flush();
assert.equal(clip.overlay.value, false);
clip.cancel();
await flush();
assert.ok(download.aborted);
assert.equal(settings.backend, 'large');
assert.equal(clip.engineChosen.value, false);
assert.equal(clip.denoised.value, output);

settings.backend = 'nano';
await flush();
const first = worker;
assert.equal(first.job.name, 'nano');
await new Promise(resolve => setTimeout(resolve, 210));
assert.equal(clip.overlay.value, true);
clip.scene.value = 'fan';
await flush();
assert.ok(first.terminated);
assert.equal(worker.job.options.scene, 'fan');
worker.send({ samples: output, noise: output, achieved: 6 });
await flush();
assert.equal(worker.job.name, 'nano');
assert.equal(clip.overlay.value, true);
const count = started;
clip.cancel();
assert.ok(worker.terminated);
worker.send({ progress: 90 });
worker.send({ output: new Float32Array(), elapsed: 1 });
await flush();
assert.equal(started, count);
assert.equal(clip.overlay.value, false);
assert.equal(clip.scene.value, 'clean');
assert.equal(settings.backend, 'large');
assert.equal(location.searchParams.get('scene'), 'clean');
assert.equal(clip.clip.value, original);
assert.equal(clip.denoised.value, output);
assert.equal(clip.position.value, .5);
assert.equal(clip.processStatus.value.elapsed, 100);

settings.backend = 'rnnoise';
await flush();
assert.equal(worker.job.settings.backend, 'rnnoise');
worker.send({ output, elapsed: 10 });
await flush();
assert.equal(clip.overlay.value, false);
settings.attenuationDb = 15;
await flush();
clip.cancel();
await flush();
assert.equal(settings.attenuationDb, 0);
assert.equal(settings.backend, 'rnnoise');
assert.ok(worker.terminated);
assert.equal(clip.processStatus.value.elapsed, 10);
assert.equal(location.searchParams.get('engine'), 'rnnoise');
clip.scene.value = 'rain';
await flush();
const pendingMix = worker;
clip.scene.value = 'clean';
await flush();
assert.ok(pendingMix.terminated);
assert.equal(clip.denoised.value, output);
assert.equal(worker, pendingMix);

settings.backend = 'nano';
await flush();
worker.send({ error: 'Cannot start ONNX Runtime' });
await flush();
assert.ok(worker.terminated);
assert.equal(clip.processStatus.value.type, 'processingFailed');
assert.equal(clip.overlay.value, false);
clip.scene.value = 'typing';
await flush();
app.unmount();
assert.ok(worker.terminated);
console.log('Transition delay, replacement, abort, rollback and unmount passed.');
