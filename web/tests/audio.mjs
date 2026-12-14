import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  });
  const catalog = [];
  for (const file of ['voices', 'phonon']) {
    catalog.push(...JSON.parse(await readFile(new URL('../src/app/' + file + '.json', import.meta.url), 'utf8')));
  }
  const page = await browser.newPage({ locale: 'es-MX' });
  page.setDefaultTimeout(10000);
  const errors = [];
  const requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => requests.push(r.url()));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.inputValue('#voice'), 'es-mx');
  assert.equal(await page.innerText('#clip-info'), 'Español (México) · Fan');
  assert.equal(requests.filter(url => url.endsWith('.wav')).length, 1);
  assert.equal(await page.locator('#voice option').count(), catalog.length);
  const duration = Number(await page.locator('#seek').getAttribute('max'));
  assert.ok(duration > 1);
  await page.click('#play-before');
  await page.waitForFunction(() => Number(document.querySelector('#seek').value) > 0.3);
  await page.click('#play-after');
  await page.waitForSelector('#play-after[data-active=true]');
  assert.ok(Number(await page.inputValue('#seek')) >= 0.3);
  await page.click('#play-after');
  await page.waitForSelector('#play-after[data-active=false]');
  await page.click('#rewind');
  assert.equal(await page.inputValue('#seek'), '0');
  await page.click('#wave-before');
  assert.ok(Math.abs(Number(await page.inputValue('#seek')) - duration / 2) < 0.1);
  const peaks = async () => page.locator('#wave-before').evaluate(canvas => canvas.toDataURL());
  const waveforms = new Set([await peaks()]);
  for (const scene of ['typing', 'rain', 'traffic', 'clean']) {
    await page.click('[data-scene="' + scene + '"]');
    await page.waitForSelector('#download:enabled');
    assert.equal(await page.isDisabled('#level'), scene === 'clean');
    assert.ok(Math.abs(Number(await page.inputValue('#seek')) - duration / 2) < 0.1);
    waveforms.add(await peaks());
  }
  assert.equal(waveforms.size, 5);
  await page.click('[data-scene="fan"]');
  for (const level of ['15', '0', '6']) {
    await page.selectOption('#level', level);
    await page.waitForSelector('#download:enabled');
    waveforms.add(await peaks());
  }
  assert.equal(waveforms.size, 7, 'different noise levels and repeatable default mix');
  const saved = page.waitForEvent('download');
  await page.click('#download');
  const wav = await readFile(await (await saved).path());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt32LE(24), 48000);
  assert.equal(wav.readUInt32LE(40), Math.round(duration * 48000) * 2);
  assert.ok(wav.subarray(44).some(x => x));
  await page.setInputFiles('#file-input', { name: 'test.wav', mimeType: 'audio/wav', buffer: wav });
  await page.getByText('test.wav').waitFor();
  await page.click('#btn-demo');
  await page.getByText('Español (México) · Fan').waitFor();
  await page.click('#btn-demo');
  await page.waitForSelector('#download:enabled');
  assert.notEqual(await page.inputValue('#voice'), 'es-mx');
  for (const { id, text } of catalog) {
    await page.selectOption('#voice', id);
    await page.waitForSelector('#download:enabled');
    assert.equal(await page.textContent('#transcript'), text);
    assert.equal(await page.inputValue('#seek'), '0');
    assert.ok(Number(await page.getAttribute('#seek', 'max')) > 1);
    assert.equal(requests.filter(url => url.endsWith('/audio/' + id + '.wav')).length, 1);
  }
  assert.ok(!requests.some(url => url.includes('/models/') || url.includes('ort-wasm')));
  await page.fill('#ctl-vad', '0.5');
  assert.equal(await page.innerText('#out-vad'), '0.50');
  await page.click('#reset');
  assert.equal(await page.inputValue('#ctl-vad'), '0');
  // Use an unaligned clip to exercise startup trimming and tail flushing.
  const short = wav.subarray(0, 44 + 24013 * 2);
  short.writeUInt32LE(short.length - 8, 4);
  short.writeUInt32LE(short.length - 44, 40);
  await page.setInputFiles('#file-input', { name: 'short.wav', mimeType: 'audio/wav', buffer: short });
  await page.getByText('short.wav').waitFor();
  const choose = async name => {
    await page.selectOption('#ctl-backend', name);
    await page.waitForFunction(() => /Processed|failed/.test(document.querySelector('#process-time').innerText),
      undefined, { timeout: 30000 });
    assert.match(await page.innerText('#process-time'), /^Processed/);
    assert.ok(await page.isEnabled('#download'));
    assert.ok(await page.isEnabled('#play-after'));
  };
  const mic = async () => {
    await page.click('#btn-mic');
    await page.getByText('Stop microphone').waitFor({ timeout: 30000 });
    await page.check('#ctl-bypass');
    await page.uncheck('#ctl-bypass');
    await page.click('#btn-mic');
    await page.getByText('Start microphone').waitFor();
  };
  await choose('hush');
  await mic();
  assert.equal(requests.filter(url => url.endsWith('/models/hush.bin')).length, 1);

  const presets = await page.locator('#enhancers option').evaluateAll(list => list.map(o => o.value));
  assert.equal(presets.length, 9);
  const results = new Set();
  for (const name of presets) {
    await choose(name);
    const saved = page.waitForEvent('download');
    await page.click('#download');
    const file = await readFile(await (await saved).path());
    assert.equal(file.length, short.length);
    assert.ok(file.subarray(44).some(x => x), name + ' produced silence');
    results.add(file.toString('base64'));
    if (name === 'tiny') await mic();
  }
  assert.equal(results.size, presets.length);
  await page.selectOption('#ctl-backend', 'tono9');
  await choose('rnnoise');
  await mic();
  assert.equal(requests.filter(url => url.endsWith('.onnx')).length, presets.length);
  await page.click('#btn-demo');
  await page.waitForSelector('#download:enabled');
  await page.addScriptTag({ content: axe.source });
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const issues = await page.evaluate(async () => (await window.axe.run({
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    })).violations);
    assert.deepEqual(issues.map(i => [i.id, i.nodes.map(n => n.target)]), []);
  }
  assert.deepEqual(errors, []);
  console.log('Audio studio passed: playback, seek, WAV, local files, settings, mock mic and accessibility.');
} finally {
  await browser?.close();
  server.httpServer.close();
}
