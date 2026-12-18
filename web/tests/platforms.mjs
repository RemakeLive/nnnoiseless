// Called by benchmarks/platforms.py. One fresh Chromium process per model.
// Exercise the production worker and the same wasm-pack module as the studio.
import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const [folder, ...models] = process.argv.slice(2);
const assets = await readdir('dist/assets');
const worker = assets.find(name => /^enhancer\.worker-.*\.js$/.test(name));
assert.ok(worker, 'Build web/dist first');
// Serve only the test fixture, references and bindings alongside dist. Avoid
// request interception so Chromium can cache and optimize the WASM module.
const files = new Map([['/', ['text/html', '<!doctype html>']]]);
for (const name of ['input', ...models]) {
  files.set('/' + name + '.f32', ['application/octet-stream', await readFile(join(folder, name + '.f32'))]);
}
for (const name of ['nnnoiseless.js', 'nnnoiseless_bg.wasm']) {
  const mime = name.endsWith('.js') ? 'text/javascript' : 'application/wasm';
  files.set('/' + name, [mime, await readFile(join('src/pkg', name))]);
}
const server = await preview({
  preview: { host: '127.0.0.1', port: 0, open: false },
  plugins: [{
    name: 'profile-fixtures',
    configurePreviewServer({ middlewares }) {
      middlewares.use((req, res, next) => {
        const file = files.get(req.url);
        if (!file) return next();
        res.writeHead(200, { 'Content-Type': file[0] }).end(file[1]);
      });
    },
  }],
});
const ort = JSON.parse(await readFile('node_modules/onnxruntime-web/package.json'));
const report = { ortWeb: ort.version, models: {} };
try {
  for (const model of models) {
    const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
    try {
      const cdp = await browser.newBrowserCDPSession();
      const page = await browser.newPage();
      await page.goto(server.resolvedUrls.local[0]);
      const result = await page.evaluate(async ({ model, worker }) => {
        async function read(path) {
          const response = await fetch(path);
          if (!response.ok) throw new Error(path + ' failed to load');
          return response.arrayBuffer();
        }
        const input = new Float32Array(await read('input.f32'));
        let render;
        if (model === 'RNNoise' || model === 'Hush') {
          const nn = await import('/nnnoiseless.js');
          await nn.default();
          const bytes = model === 'Hush' ? new Uint8Array(await read('models/hush.bin')) : null;
          render = () => {
            const start = performance.now();
            const output = bytes ? nn.denoiseHushBuffer(input, 48000, 0, bytes) : nn.denoiseBuffer(input, 48000, 0, 0, 0);
            return { output, elapsed: performance.now() - start };
          };
        } else {
          const bytes = new Uint8Array(await read('models/' + model + '.onnx'));
          render = () => new Promise((resolve, reject) => {
            const engine = new Worker('/assets/' + worker, { type: 'module' });
            const timeout = setTimeout(() => reject(new Error("Worker timeout")), 60000);
            engine.onerror = e => { engine.terminate(); reject(new Error(e.message)); };
            engine.onmessage = ({ data }) => {
              if ("progress" in data) return;
              clearTimeout(timeout);
              engine.terminate();
              if (data.error) reject(new Error(data.error));
              else resolve(data);
            };
            engine.postMessage({ bytes, samples: input, name: model });
          });
        }
        const ms = [];
        const reference = new Float32Array(await read(model + '.f32'));
        if (reference.length !== input.length) throw new Error('Reference length mismatch');
        let peakError = 0;
        for (let i = 0; i < 4; i++) {
          const { output, elapsed } = await render();
          if (input.length !== output.length || !(elapsed > 0)) throw new Error('Invalid result');
          for (let j = 0; j < output.length; j++) {
            peakError = Math.max(peakError, Math.abs(output[j] - reference[j]));
          }
          if (i) ms.push(+elapsed.toFixed(3));
        }
        return { ms, peakError };
      }, { model, worker });
      const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
      const peaks = await Promise.all(processInfo.filter(p => p.type === 'renderer').map(async p => {
        const status = await readFile('/proc/' + p.id + '/status', 'utf8');
        return Number(status.match(/VmHWM:\s+(\d+)/)[1]);
      }));
      result.peakKiB = Math.max(...peaks);
      console.log(model, 'WebAssembly', result);
      assert.ok(result.peakKiB > 0 && result.peakError < 0.001, model + ' output differs from Rust');
      report.models[model] = result;
      report.chromium = browser.version();
    } finally {
      await browser.close();
    }
  }
  await writeFile(join(folder, 'browser.json'), JSON.stringify(report));
} finally {
  server.httpServer.close();
}
