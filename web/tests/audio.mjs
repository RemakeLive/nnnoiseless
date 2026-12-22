import { openPicker, pick } from './picker.mjs';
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
  for (const file of ['voices', 'phonon', 'scenarios']) {
    catalog.push(...JSON.parse(await readFile(new URL('../src/app/' + file + '.json', import.meta.url), 'utf8')));
  }
  const takes = JSON.parse(await readFile(new URL('../src/app/takes.json', import.meta.url)));
  for (const take of takes) {
    const source = catalog.find(v => v.id === take.script);
    assert.ok(source, take.script);
    catalog.push({ ...source, ...take });
  }
  const page = await browser.newPage({ locale: 'es-MX' });
  page.setDefaultTimeout(30000);
  const errors = [];
  const requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => requests.push(r.url()));
  const base = server.resolvedUrls.local[0];
  await page.goto(new URL('?lang=en&voice=es-mx', base).href);
  await page.waitForSelector('#download:enabled');
  await page.evaluate(() => document.fonts.ready);
  const initialViewport = page.viewportSize();
  for (const [width, height] of [[1280, 720], [1440, 900], [1866, 965], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const controls = document.querySelector('.control-panel').getBoundingClientRect();
      const player = document.querySelector('#studio').getBoundingClientRect();
      return {
        horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
        verticalOverflow: document.documentElement.scrollHeight > innerHeight + 1,
        sideBySide: controls.right <= player.left && Math.abs(controls.top - player.top) < 1,
        fillsWidth: player.right - controls.left >= innerWidth * .94,
        allTracksVisible: ['#wave-before', '#wave-after', '#download'].every(selector => {
          const box = document.querySelector(selector).getBoundingClientRect();
          return box.height > 0 && box.top >= 0 && box.bottom <= innerHeight;
        }),
      };
    });
    assert.deepEqual(layout, {
      horizontalOverflow: false, verticalOverflow: false, sideBySide: true, fillsWidth: true, allTracksVisible: true,
    }, 'studio layout at ' + width + '×' + height);
  }
  await page.setViewportSize(initialViewport);
  assert.equal(new URL(await page.getAttribute('.compare', 'href')).searchParams.has('engine'), false);
  assert.equal(await page.getAttribute('#voice', 'data-value'), 'es-mx');
  assert.equal(await page.innerText('#clip-info'), 'Español (México) · Fan');
  assert.equal(requests.filter(url => url.endsWith('.wav')).length, 1);
  assert.equal(await page.locator('#voice-list [role=option]').count(), catalog.length);
  const voiceSearch = await openPicker(page, '#voice');
  await voiceSearch.fill('espanol mexico');
  assert.equal(await page.locator('#voice-list [role=option]').count(), 3);
  assert.match(await page.innerText('#voice-list'), /Regina/);
  await voiceSearch.fill('videollamada');
  assert.equal(await page.locator('#voice-list [role=option]').count(), 1);
  assert.match(await page.innerText('#voice-list'), /Ximena/);
  await voiceSearch.fill('not-a-voice');
  assert.equal(await page.innerText('#voice-panel [role=status]'), 'No matches');
  await voiceSearch.press('Escape');
  assert.ok(await page.locator('#voice:focus').count());
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'large');
  assert.match(await page.innerText('#ctl-backend'), /large ★/);
  const presets = ['nano', 'base', 'mini', 'large', 'rb50', 'rc05'];
  const engineSearch = await openPicker(page, '#ctl-backend');
  assert.ok(await page.locator('#ctl-backend-list .group-label').count() >= 2);
  await page.click('.size-order');
  const sizes = await page.locator('#ctl-backend-list .meta').evaluateAll(nodes =>
    nodes.map(n => parseFloat(n.innerText) * (n.innerText.endsWith('MB') ? 1000 : 1)));
  const options = page.locator('#ctl-backend-list [role=option]');
  const engines = await options.evaluateAll(nodes => nodes.map(n => n.dataset.value));
  assert.deepEqual(engines.filter(name => name !== 'voice-isolator').sort(), ['rnnoise', ...presets].sort());
  assert.equal(sizes.length, engines.length);
  assert.ok(sizes.every((size, i) => size > 0 && (!i || size >= sizes[i-1])));
  await engineSearch.fill('fastenhancer');
  assert.deepEqual(await options.evaluateAll(nodes => nodes.map(n => n.dataset.value)), presets);
  assert.match(await page.innerText('#ctl-backend-list [data-value=large]'), /14\.7 ms/);
  await engineSearch.fill('48 khz');
  assert.match(await page.innerText('#ctl-backend-list'), /RNNoise/);
  await page.click('h1');
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'large');
  assert.deepEqual(requests.filter(url => url.includes('/models/')), [base + 'models/large.onnx']);
  // Exercise the built-in engine and its VAD controls without fetching more models.
  const beforeRnnoise = requests.length;
  await pick(page, '#ctl-backend', 'rnnoise');
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'rnnoise');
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
  const nextVoice = await page.getAttribute('#voice-list [aria-selected=true] + [role=option]', 'data-value');
  await page.click('#btn-demo');
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.getAttribute('#voice', 'data-value'), nextVoice);
  assert.notEqual(await page.getAttribute('#voice', 'data-value'), 'es-mx');
  for (const { id, text } of catalog) {
    await pick(page, '#voice', id);
    await page.waitForSelector('#download:enabled');
    assert.equal(await page.textContent('#transcript'), text);
    assert.equal(await page.inputValue('#seek'), '0');
    assert.ok(Number(await page.getAttribute('#seek', 'max')) > 1);
    assert.equal(requests.filter(url => url.endsWith('/audio/' + id + '.wav')).length, 1);
  }
  await pick(page, '#voice', 'en-us');
  await page.waitForSelector('#download:enabled');
  const beforeSwitch = new URL(page.url());
  await page.click('#same-script');
  await page.waitForSelector('#download:enabled');
  const afterSwitch = new URL(page.url());
  assert.equal(afterSwitch.searchParams.get('voice'), 'savannah');
  for (const key of ['scene','seed','mix','snr','engine']) {
    assert.equal(afterSwitch.searchParams.get(key), beforeSwitch.searchParams.get(key));
  }
  assert.equal(await page.textContent('#transcript'), catalog.find(v => v.id === 'en-us').text);
  assert.match(await page.getAttribute('#voice-model', 'href'), /melser\/ZONOS3-Mini-onnx/);
  await page.click('#same-script');
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.getAttribute('#voice', 'data-value'), 'en-us');
  assert.ok(!requests.slice(beforeRnnoise).some(url => url.includes('/models/') || url.includes('ort-wasm')));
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
    await pick(page, '#ctl-backend', name);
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
  const results = new Set();
  for (const name of presets) {
    await choose(name);
    if (name === 'rb50' || name === 'rc05') {
      assert.equal(new URL(await page.getAttribute('.compare', 'href')).hash, '#krisp-duo-title');
      assert.equal(await page.textContent('#model-description'), 'Research preset for reducing competing voices.');
    }
    const saved = page.waitForEvent('download');
    await page.click('#download');
    const file = await readFile(await (await saved).path());
    assert.equal(file.length, short.length);
    assert.ok(file.subarray(44).some(x => x), name + ' produced silence');
    results.add(file.toString('base64'));
    if (name === 'nano') await mic();
  }
  assert.equal(results.size, presets.length);
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'rc05');
  await choose('rnnoise');
  assert.equal(new URL(await page.getAttribute('.compare', 'href')).searchParams.get('engine'), 'rnnoise');
  await mic();
  assert.deepEqual(requests.filter(url => url.endsWith('.onnx')).sort(),
    presets.map(name => base + 'models/' + name + '.onnx').sort());
  await page.click('#btn-demo');
  await page.waitForSelector('#download:enabled');
  await page.addScriptTag({ content: axe.source });
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (width === 390) await openPicker(page, '#ctl-backend');
    const issues = await page.evaluate(async () => (await window.axe.run({
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    })).violations);
    if (width === 390) await page.keyboard.press('Escape');
    assert.deepEqual(issues.map(i => [i.id, i.nodes.map(n => n.target)]), []);
  }
  // A retired engine link silently falls back to the flagship.
  const beforeFallback = requests.length;
  await page.goto(new URL('?lang=en&engine=tono9', base).href);
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'large');
  assert.equal(await page.getByRole('alert').count(), 0);
  assert.match(await page.innerText('#process-time'), /^Processed/);
  assert.deepEqual(requests.slice(beforeFallback).filter(url => url.includes('/models/')), [base + 'models/large.onnx']);

  await page.goto(new URL('?lang=es&voice=es-es#ui-language', base).href);
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.locator('html').getAttribute('lang'), 'es');
  assert.equal(await page.locator('#transcript').getAttribute('lang'), 'es-es');
  assert.match(await page.innerText('#process-time'), /^Procesado en .* [0-9]+,[0-9]{1,2}×/);
  assert.equal(await page.getByRole('button', { name: 'Reproducir original' }).count(), 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.setInputFiles('#file-input', { name: 'short.wav', mimeType: 'audio/wav', buffer: short });
  await page.getByText('short.wav').waitFor();
  await pick(page, '#ctl-backend', 'nano');
  await page.waitForSelector('#download:enabled');
  await page.click('#wave-before');
  const seek = await page.inputValue('#seek');
  assert.ok(Number(seek) > 0);
  const timeOrigin = await page.evaluate(() => performance.timeOrigin);

  const languageSearch = await openPicker(page, '#ui-language');
  await languageSearch.fill('ingles');
  await languageSearch.press('Enter');
  await page.getByRole('button', { name: 'Play original' }).waitFor();
  await page.waitForURL(url => url.searchParams.get('lang') === 'en');
  assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin);
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.getByText('short.wav').count(), 1);
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'nano');
  assert.equal(await page.inputValue('#seek'), seek);
  assert.ok(await page.isEnabled('#download'));
  assert.match(await page.innerText('#process-time'), /^Processed in .* [0-9]+\.[0-9]{1,2}×/);
  assert.equal(new URL(page.url()).searchParams.get('voice'), 'es-es');
  assert.equal(new URL(page.url()).hash, '#ui-language');
  assert.equal(await page.evaluate(() => localStorage.getItem('nnnoiseless.ui-language')), 'en');

  await page.goto(new URL('?lang=es', base).href);
  await page.getByRole('button', { name: 'Reproducir original' }).waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'es');
  for (const query of ['', '?lang=unsupported']) {
    await page.goto(new URL(query, base).href);
    await page.getByRole('button', { name: 'Play original' }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  }
  // A language change should neither interrupt a playing clip nor tear down a live stream.
  await page.click('#play-before');
  await page.waitForFunction(() => Number(document.querySelector('#seek').value) > 0.2);
  await pick(page, '#ui-language', 'es');
  await page.getByRole('button', { name: 'Pausar original' }).waitFor();
  assert.ok(Number(await page.inputValue('#seek')) >= 0.2);
  await page.click('#btn-mic');
  await page.getByText('Detener micrófono').waitFor({ timeout: 30000 });
  await page.check('#ctl-bypass');
  await pick(page, '#ui-language', 'en');
  await page.getByText('Stop microphone').waitFor();
  assert.ok(await page.isChecked('#ctl-bypass'));
  await choose('rnnoise');
  await page.getByText('Stop microphone').waitFor({ timeout: 30000 });
  assert.ok(await page.isChecked('#ctl-bypass'));
  // Hold the new model download so cancellation exercises both the clip
  // worker and a pending microphone restart.
  const modelRoute = '**/models/nano.onnx';
  await page.route(modelRoute, async route => {
    await new Promise(resolve => setTimeout(resolve, 3000));
    await route.continue().catch(() => {});
  });
  await pick(page, '#ctl-backend', 'nano');
  await page.waitForSelector('dialog.transition[open]');
  assert.match(await page.innerText('#transition-status'), /Loading nano/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog.transition[open]', { state: 'hidden' });
  assert.equal(await page.getAttribute('#ctl-backend', 'data-value'), 'rnnoise');
  assert.ok(await page.isEnabled('#download'));
  await page.getByText('Stop microphone').waitFor({ timeout: 30000 });
  assert.ok(await page.isChecked('#ctl-bypass'));
  await page.unroute(modelRoute);
  await page.click('#btn-mic');
  await page.getByText('Start microphone').waitFor();
  assert.deepEqual(errors, []);
  console.log('Audio studio passed: playback, seek, WAV, local files, settings, mock mic, accessibility and live localization.');
} finally {
  await browser?.close();
  server.httpServer.close();
}
