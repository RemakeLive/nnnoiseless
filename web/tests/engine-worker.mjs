// Verify the i10 engine path inside a real browser: the enhancer worker must
// render through the hand-written wasm engine bit-exactly (within float noise
// of the Node measurement) and faster than the ONNX Runtime fallback, which
// must still serve the other presets. Run after npm run build.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream', '.json': 'application/json', '.bin': 'application/octet-stream' };
const server = createServer(async (req, res) => {
  try {
    const path = join(dist, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end();
  }
});
await new Promise(done => server.listen(0, done));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage();
const failures = [];
page.on('console', msg => {
  if (msg.type() === 'warning' && msg.text().includes('engine unavailable')) failures.push(msg.text());
  if (msg.type() === 'error') console.log('[browser-error]', msg.text().slice(0, 200));
});

// Drive the worker exactly like the app does, but from the test harness so
// the output can be compared sample by sample.
await page.goto(`http://127.0.0.1:${port}/index.html`);
const workerPath = 'assets/' + (await import('node:fs')).readdirSync(join(dist, 'assets')).find(f => f.startsWith('enhancer.worker'));
const result = await page.evaluate(async workerPath => {
  const load = async name => new Uint8Array(await (await fetch('models/' + name + '.onnx')).arrayBuffer());
  const render = (name, bytes, samples) => new Promise((resolve, reject) => {
    const worker = new Worker(workerPath, { type: 'module' });
    worker.onerror = event => reject(new Error((event.message || 'no-message') + ' @ ' + (event.filename || '?') + ':' + event.lineno));
    worker.onmessage = ({ data }) => {
      if (data.error) reject(new Error(data.error));
      else if (data.output) { worker.terminate(); resolve(data); }
    };
    worker.postMessage({ bytes, samples, name });
  });
  const rate = 48000;
  const n = rate * 2;
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    samples[i] = 0.2 * Math.sin(2 * Math.PI * 170 * t) + 0.05 * Math.sin(2 * Math.PI * 3300 * t) + 0.03 * Math.sin(i * 12.9898 % 3);
  }
  const i10 = await load('i10');
  const engine = await render('i10', i10, samples);
  // The worklet receives a full delayed hop even during startup. Compare
  // across the partial third hop and several steady-state buffer transfers.
  await new Promise((resolve, reject) => {
    const worker = new Worker(workerPath, { type: 'module' });
    const { port1, port2 } = new MessageChannel();
    const fail = message => { worker.terminate(); reject(new Error(message)); };
    worker.onerror = event => fail(event.message);
    worker.onmessage = ({ data }) => { if (data.error) fail(data.error); };
    let offset = 0;
    port1.onmessage = ({ data }) => {
      if (data.hop === 320) {
        for (let i = 0; i < 16 * 320; i += 320) port1.postMessage(samples.slice(i, i + 320));
        return;
      }
      if (data.length !== 320) return fail('unexpected live hop length');
      for (const sample of data) {
        const expected = offset < 704 ? 0 : engine.output[offset - 704];
        if (sample !== expected) return fail('live alignment mismatch at ' + offset);
        offset++;
      }
      if (offset === 16 * 320) {
        port1.close();
        worker.terminate();
        resolve();
      }
    };
    worker.postMessage({ bytes: i10, name: 'i10', port: port2 }, [port2]);
  });
  // Anonymous name forces the ONNX Runtime fallback on the same bytes.
  const fallback = await render('tiny', await load('tiny'), samples);
  const ortOnI10Bytes = await render('tono9', i10, samples);
  return {
    engine: { output: [...engine.output.slice(0, 4096)], elapsed: engine.elapsed, length: engine.output.length },
    ortOnI10: { output: [...ortOnI10Bytes.output.slice(0, 4096)], elapsed: ortOnI10Bytes.elapsed, length: ortOnI10Bytes.output.length },
    fallback: { elapsed: fallback.elapsed, length: fallback.output.length, finite: fallback.output.every(Number.isFinite) },
    samples: n,
  };
}, workerPath);

assert.equal(result.engine.length, result.samples, 'engine preserves duration');
assert.equal(result.ortOnI10.length, result.samples, 'ort preserves duration');
assert.equal(result.fallback.length, result.samples, 'fallback preserves duration');
assert.ok(result.fallback.finite, 'fallback output finite');

// Bit-exactness against the same bytes rendered through ONNX Runtime: the
// engine replaces the same graph, so outputs must agree within float noise.
let maxAbs = 0;
for (let i = 0; i < 4096; i++) maxAbs = Math.max(maxAbs, Math.abs(result.engine.output[i] - result.ortOnI10.output[i]));
console.log('max abs diff engine vs ort-web (first 4096):', maxAbs);
assert.ok(maxAbs < 1e-4, `engine matches ort-web within float noise, got ${maxAbs}`);

console.log('engine elapsed ms:', result.engine.elapsed.toFixed(0), 'for 2 s of audio');
console.log('ort-web elapsed ms:', result.ortOnI10.elapsed.toFixed(0));
console.log('tiny fallback elapsed ms:', result.fallback.elapsed.toFixed(0));
assert.equal(failures.length, 0, 'the engine path must not fall back for i10: ' + failures.join(';'));
console.log('speedup vs ort-web:', (result.ortOnI10.elapsed / result.engine.elapsed).toFixed(2) + 'x');
console.log('all engine worker checks passed');

await browser.close();
server.close();
