// Optional directory receives the dry/noise/mix stems and a blind listening page.
import assert from 'node:assert/strict';
import { createHash, randomInt } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const folder = process.argv[2];
if (folder) await mkdir(folder, {recursive: true});
const manifest = JSON.parse(await readFile('public/noise/credits.json'));
for (const [name, clip] of Object.entries(manifest.clips)) {
  assert.ok(manifest.sources[clip.source].url);
  assert.equal(createHash('sha256').update(await readFile('public/noise/' + name + '.flac')).digest('hex'), clip.sha256);
}
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0] + '?scene=clean');
  if (folder) await page.exposeFunction('save', (name, bytes) => writeFile(join(folder, name), Buffer.from(bytes, 'base64')));
  const report = await page.evaluate(async manifest => {
    const { rate, renderScene, measure, scenes, assets } = await import('/src/app/scenes.ts');
    const { catalog } = await import('/src/app/clip.ts');
    const ctx = new OfflineAudioContext(1, 1, rate);
    const decode = async path => (await ctx.decodeAudioData(await (await fetch(path)).arrayBuffer())).getChannelData(0);
    const bank = {};
    const check = (value, label) => { if (!value) throw new Error(label); };
    for (const [name, clip] of Object.entries(manifest.clips)) {
      bank[name] = await decode('noise/' + name + '.flac');
      check(bank[name].length === clip.frames, name);
      check(bank[name].every(x => Math.abs(x) < 1), name + ' clipped');
    }
    const power = x => x.reduce((sum, y) => sum + y * y, 0);
    const peak = x => x.reduce((max, y) => Math.max(max, Math.abs(y)), 0);
    const blocks = new Float32Array(960 * 3);
    blocks.fill(.5,0,960);
    blocks.fill(.01,960,1920);
    blocks.fill(.008,1920);
    const threshold = measure(blocks, new Float32Array(blocks.length).fill(.25));
    check(threshold.background === 1920 * .25 ** 2 && threshold.pauseRms === .25, '20 ms / -35 dB gate');
    check(!measure(blocks.fill(.0002), blocks).voice, '-70 dBFS gate');
    for (const scene of scenes.slice(0,4)) {
      const opts = { scene, seed:732, snr:6, renderer:'recorded' };
      const tone = new Float32Array(rate * 4).map((_,i) => .5 * Math.sin(i * .05));
      const a = renderScene(tone, opts, bank);
      const b = renderScene(tone.subarray(0, rate * 2), opts, bank);
      const scale = b.noiseGain * b.gain / (a.noiseGain * a.gain);
      check(b.noise.every((x,i) => Math.abs(x - a.noise[i] * scale) < 2e-7), 'shared timeline ' + scene);
    }
    const save = async (name, samples, scale = 1) => {
      const pcm = Int16Array.from(samples, v => Math.round(v * scale * 32767));
      const header = new Uint8Array(44 + pcm.byteLength);
      const data = new DataView(header.buffer);
      header.set(new TextEncoder().encode('RIFF    WAVEfmt '));
      header.set(new TextEncoder().encode('data'), 36);
      for (const [at, n] of [[4, header.length - 8], [16, 16], [24, rate], [28, 2 * rate], [40, pcm.byteLength]]) data.setUint32(at, n, true);
      for (const [at, n] of [[20, 1], [22, 1], [32, 2], [34, 16]]) data.setUint16(at, n, true);
      header.set(new Uint8Array(pcm.buffer), 44);
      let str = '';
      for (let i = 0; i < header.length; i += 16384) str += String.fromCharCode(...header.subarray(i, i + 16384));
      await window.save(name + '.wav', btoa(str));
    };
    const rows = [];
    for (const { id } of catalog) {
      const voice = await decode('audio/' + id + '.wav');
      const original = voice.slice();
      check(renderScene(voice, {scene:'clean'}, {}).samples === voice, 'clean');
      for (const scene of scenes.slice(0, 4)) {
        let first;
        for (const renderer of ['legacy', 'recorded']) for (const seed of renderer === 'recorded' ? [731,732] : [731]) {
          for (const snr of [15,6,0]) {
            const options = { scene, seed, snr, renderer };
            const selected = Object.fromEntries(assets(options).map(key => [key, bank[key]]));
            const { samples, noise, gain, noiseGain } = renderScene(voice, options, selected);
            const dry = voice.map(x => x * gain);
            const active = measure(voice, noise);
            const measured = 10 * Math.log10(active.voice * gain ** 2 / active.background);
            const max = peak(samples);
            check(samples.length === voice.length && max <= .95 && max > .01 && noise.every(Number.isFinite), id + scene);
            check(samples.every((x,i) => Math.abs(x - dry[i] - noise[i]) < 2e-7), 'stem sum');
            if (renderer === 'recorded') check(Math.abs(snr - measured) < .2, 'SNR');
            rows.push({ id, ...options, measured, gain, noiseGain, rate, duration: voice.length / rate,
              peak: max, clipped: samples.filter(x => Math.abs(x) >= 1).length, pauseRms: active.pauseRms });
            if (snr !== 6) continue;
            if (renderer === 'recorded') {
              const repeat = renderScene(voice, options, selected);
              check(samples.every((x,i) => x === repeat.samples[i]), 'repeat');
              if (first) check(samples.some((x,i) => x !== first[i]), 'same take');
              first = samples;
            }
            if (window.save && ['en-us','es-mx','ja'].includes(id) && seed === 731) {
              const base = [id, scene, renderer].join('-');
              for (const [name, stem] of Object.entries({dry, noise, mix: samples})) await save(base + '-' + name, stem);
            }
          }
        }
        for (const n of [0, 37, 12001, 96000]) {
          const signal = new Float32Array(n);
          const opts = { scene, seed: 731, snr: 6, renderer: 'recorded' };
          check(renderScene(signal, opts, bank).samples.every(x => x === 0), 'silence');
          const tone = signal.map((_,i) => .5 * Math.sin(i * .05));
          const short = renderScene(tone, opts, bank);
          check(short.samples.length === n && short.samples.every(Number.isFinite), 'short');
        }
        if (window.save && ['en-us','es-mx','ja'].includes(id)) {
          // Match active SNR for the listening test, then match whole-clip RMS
          // with the same peak ceiling. Legacy normally uses whole-clip SNR.
          const opts = {scene, seed:731, snr:6, renderer:'legacy'};
          const correction = 6 - renderScene(voice,opts,bank).achieved;
          const pair = [renderScene(voice,{...opts,snr:6 + correction},bank),
                        renderScene(voice,{...opts,renderer:'recorded'},bank)];
          const rms = pair.map(m => Math.sqrt(power(m.samples) / voice.length));
          const target = Math.min(...pair.map((m,i) => .94 * rms[i] / peak(m.samples)));
          for (const [i,m] of pair.entries()) {
            check(Math.abs(m.achieved - 6) < .01, 'matched SNR');
            await save(id + '-' + scene + '-' + i, m.samples, target / rms[i]);
          }
        }
      }
      check(voice.every((x,i) => x === original[i]), 'mutated input');
    }
    return rows;
  },manifest);
  assert.equal(report.length, 468);
  const mixes = report.filter(r => r.renderer === 'recorded');
  console.log(mixes.length, 'recorded, 156 legacy and 13 clean controls. Worst active SNR error (dB)',
    Math.max(...mixes.map(row => Math.abs(row.measured - row.snr))), 'peak', Math.max(...mixes.map(row => row.peak)));
  if (folder) {
    const blind = join(folder,'blind');
    await mkdir(blind, {recursive:true});
    await writeFile(join(folder,'measurements.json'),JSON.stringify(report,null,2));
    const order = report.filter(r => r.renderer === 'recorded' && r.seed === 731 && r.snr === 6 &&
      ['en-us','es-mx','ja'].includes(r.id)).map(r => ({ file:r.id + '-' + r.scene, a:randomInt(2) }));
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i+1);
      [order[i],order[j]] = [order[j],order[i]];
    }
    await writeFile(join(folder,'key.json'),JSON.stringify(order));
    const session = createHash('sha256').update(JSON.stringify(order)).digest('hex').slice(0,16);
    const template = (await readFile('tests/listening.html','utf8')).replace('SESSION_ID',session);
    for (const [i,{file,a}] of order.entries()) {
      for (const [name, take] of [['A',a],['B',1-a]]) {
        await writeFile(join(blind,i+name+'.wav'),await readFile(join(folder,file+'-'+take+'.wav')));
      }
    }
    await writeFile(join(blind,'index.html'),template);
    // Regress the ninth pair, short listening, recovery and skipped responses.
    await page.route('**/blind/**', route => {
      const name = new URL(route.request().url()).pathname.split('/').pop();
      return route.fulfill({path:join(blind,name)});
    });
    await page.goto(server.resolvedUrls.local[0] + 'blind/index.html?pair=9');
    await page.click('#a');
    await page.waitForFunction(() => Number(document.querySelector('#seek').value) > .1);
    await page.click('#b');
    await page.waitForFunction(() => Number(document.querySelector('#seek').value) > .25);
    for (let i=0; i<3; i++) await page.check('input[name="' + i + '"][value=I]');
    await page.click('[type=submit]');
    await page.reload();
    assert.equal(await page.innerText('#n'), '10 / 12');
    await page.click('#back');
    assert.equal(await page.locator(':checked').count(), 3);
    await page.click('[type=submit]');
    for (let i=0; i<3; i++) await page.click('#skip');
    assert.equal((await page.inputValue('textarea')).split(' ')[8],'III');
    console.log('Blind player passed. Serve only', blind);
  }
} finally {
  await browser?.close();
  await server.close();
}
