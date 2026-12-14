// Opt-in test against the real local model installed by npm run setup:isolator.
import { pick } from './picker.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  const base = server.resolvedUrls.local[0];
  const endpoint = base + '__nnnoiseless/voice-isolator';
  const { installed } = await (await fetch(endpoint)).json();
  assert.ok(installed, 'Run npm run setup:isolator first');
  const headers = { 'X-Isolator-Job': crypto.randomUUID(), 'Content-Type': 'application/octet-stream', Origin: new URL(base).origin };
  const post = (body, origin = headers.Origin) => fetch(endpoint, {
    method: 'POST', headers: { ...headers, Origin: origin }, body,
  });
  assert.equal((await post(Buffer.alloc(4), 'https://example.org')).status, 403);
  assert.equal((await post(Buffer.alloc(3))).status, 400);
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + 'comparison.html?lang=es&engine=voice-isolator#frontier');
  await page.waitForSelector('.listen-link');
  assert.equal(await page.inputValue('#platform'), 'rust');
  assert.match(await page.getAttribute('.listen-link', 'href'), /engine=voice-isolator/);
  const started = page.waitForRequest(r => r.method() === 'POST' && r.url() === endpoint);
  await page.click('.listen-link');
  await started;
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'voice-isolator');
  assert.ok(await page.isDisabled('#btn-mic'));
  assert.ok(await page.isDisabled('#download'));
  const cancelled = page.waitForResponse(r => r.request().method() === 'DELETE' && r.url() === endpoint);
  await pick(page, '#ctl-backend', 'rnnoise');
  assert.equal((await cancelled).status(), 204);
  await page.waitForSelector('#download:enabled');
  assert.ok(await page.isEnabled('#btn-mic'));

  // Upload half a second of speech, including a non-aligned final frame.
  const file = await readFile(new URL('../public/audio/es-mx.wav', import.meta.url));
  const pcm = file.indexOf('data') + 8;
  const wav = Buffer.concat([file.subarray(0, pcm), file.subarray(pcm + 48000, pcm + 48000 + 12014 * 2)]);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.writeUInt32LE(wav.length - pcm, pcm - 4);
  await page.setInputFiles('#file-input', { name: 'short.wav', mimeType: 'audio/wav', buffer: wav });
  await page.waitForFunction(() => document.querySelector('#clip-info').textContent === 'short.wav');
  const result = page.waitForResponse(r => r.request().method() === 'POST' && r.url() === endpoint, { timeout: 90000 });
  await pick(page, '#ctl-backend', 'voice-isolator');
  await pick(page, '#ui-language', 'ja');
  const response = await result;
  assert.equal(response.status(), 200);
  await page.waitForSelector('#download:enabled', { timeout: 30000 });
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#download')]);
  const exported = await readFile(await download.path());
  assert.equal(exported.readUInt32LE(24), 48000);
  assert.equal(exported.readUInt32LE(40), 12014 * 2 * 2);
  const samples = new Int16Array(exported.buffer, exported.byteOffset + 44, (exported.length - 44) / 2);
  assert.ok(samples.some(x => Math.abs(x) > 32));
  const input = response.request().postDataBuffer();
  assert.ok(samples.some((x, i) => Math.abs(x / 32768 - input.readFloatLE(i * 4)) > 0.0001));
  assert.deepEqual(errors, []);
  console.log('Local Voice Isolator passed origin, cancellation, language, inference and WAV export checks.');
} finally {
  await browser?.close();
  await server.close();
}
