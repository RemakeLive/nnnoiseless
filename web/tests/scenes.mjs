// Optional directory receives the speech/noise/mix stems and a blind listening page.
import assert from 'node:assert/strict';
import { createHash, randomInt } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const folder = process.argv[2];
if (folder) await mkdir(join(folder, 'probes'), {recursive: true});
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
  const { report, voiceCount } = await page.evaluate(async manifest => {
    const { rate, renderScene, measure, scenes, assets } = await import('/src/app/scenes.ts');
    const { catalog, monitorGain, preferredVoice } = await import('/src/app/voiceCatalog.ts');
    const ctx = new OfflineAudioContext(1, 1, rate);
    const decode = async path => (await ctx.decodeAudioData(await (await fetch(path)).arrayBuffer())).getChannelData(0);
    const bank = {};
    const check = (value, label) => { if (!value) throw new Error(label); };
    check(new Set(catalog.map(v => v.id)).size === catalog.length, "unique recording IDs");
    const {default: levels} = await import('/src/app/voiceLevels.json');
    for (const v of catalog) {
      const group = catalog.filter(r => r.script === v.script);
      if (group.length > 1) {
        const level = levels[v.id] + 20 * Math.log10(monitorGain(v.id));
        check(Math.abs(level - Math.min(...group.map(r => levels[r.id]))) < .001, 'matched ' + v.id);
      }
      check(preferredVoice(v.id, []).id === v.id, v.id);
      check(catalog.filter(r => r.script === v.script && r.primary).length === 1, v.script);
      if (v.primary && v.script === v.lang) check(preferredVoice(null, [v.lang]).id === v.id, v.lang);
    }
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
    const current = ['synthetic', 'recorded'];
    const backgrounds = scenes.filter(scene => scene !== 'clean');
    const tone = new Float32Array(rate * 6).map((_,i) => .5 * Math.sin(i * .05));
    for (const scene of backgrounds) for (const renderer of current) for (const seed of [731,732]) {
      const opts = { scene, seed, snr:6, renderer };
      if (renderer === 'synthetic') check(!assets(opts).length, 'unexpected download');
      const a = renderScene(tone, opts, bank);
      // A deliberately opposed voice cancels almost all of the mixed signal.
      const opposed = a.noise.map(x => -2 * x);
      const cancelled = renderScene(opposed, {...opts, snr:0}, bank);
      check(peak(cancelled.noise) <= .95 && peak(cancelled.samples) < 1e-6, 'solo headroom');
      for (const n of [0, 37, 12001, 96000, 238273]) {
        const silence = new Float32Array(n);
        check(renderScene(silence, opts, bank).samples === silence, 'silence');
        const b = renderScene(tone.subarray(0,n), opts, bank);
        check(b.samples.length === n && b.samples.every(Number.isFinite), 'short');
        if (!n) continue;
        const scale = b.noiseGain * b.gain / (a.noiseGain * a.gain);
        check(b.noise.every((x,i) => Math.abs(x - a.noise[i] * scale) < 2e-7), 'shared timeline ' + renderer + scene + n);
      }
      for (const snr of [-6,3.5,24]) {
        const mix = renderScene(tone, {...opts,snr}, bank);
        check(Math.abs(mix.achieved - snr) < .001 && peak(mix.samples) <= .95 && peak(mix.noise) <= .95, 'fine SNR');
      }
    }
    const save = async (name, samples, scale = 1) => {
      check(peak(samples) * scale <= 1, 'clipping ' + name);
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
    // Match overall RMS within each set, leaving headroom for the sharpest transients.
    const matched = async (names, stems) => {
      const rms = stems.map(x => Math.sqrt(power(x) / x.length));
      const target = Math.min(.08, ...stems.map((x,i) => .94 * rms[i] / peak(x)));
      for (const [i,x] of stems.entries()) await save(names[i], x, target / rms[i]);
    };
    if (window.save) {
      // Fixed-duration noise only, independent of the speech and its activity gate.
      const carrier = new Float32Array(rate * 8).fill(.1);
      const renderers = ['legacy', ...current];
      for (const scene of backgrounds) for (const seed of [731,732,12791,12792,423663,423664,999998,999999]) {
        await matched(renderers.map(r => ['probes/' + scene, seed, r].join('-')),
          renderers.map(renderer => renderScene(carrier, {scene, seed, renderer, snr:6}, bank).noise));
      }
    }
    const rows = [];
    for (const { id } of catalog) {
      const voice = await decode('audio/' + id + '.wav');
      const original = voice.slice();
      check(renderScene(voice, {scene:'clean'}, {}).samples === voice, 'clean');
      for (const scene of backgrounds) {
        const first = {};
        for (const renderer of ['legacy', ...current]) for (const seed of renderer === 'legacy' ? [731] : [731,732]) {
          for (const snr of [15,6,0]) {
            const options = { scene, seed, snr, renderer };
            const selected = Object.fromEntries(assets(options).map(key => [key, bank[key]]));
            const { samples, noise, gain, noiseGain } = renderScene(voice, options, selected);
            const speech = voice.map(x => x * gain);
            const active = measure(voice, noise);
            const measured = 10 * Math.log10(active.voice * gain ** 2 / active.background);
            const max = peak(samples);
            check(samples.length === voice.length && max <= .95 && max > .01 && noise.every(Number.isFinite), id + scene);
            check(samples.every((x,i) => Math.abs(x - speech[i] - noise[i]) < 2e-7), 'stem sum');
            if (renderer !== 'legacy') check(Math.abs(snr - measured) < .001 && peak(noise) <= .95, 'SNR or solo peak');
            else check(Math.abs(snr - 10 * Math.log10(power(speech) / power(noise))) < .001, 'legacy SNR');
            rows.push({ id, ...options, measured, gain, noiseGain, rate, duration: voice.length / rate,
              peak: max, clipped: samples.filter(x => Math.abs(x) >= 1).length, pauseRms: active.pauseRms });
            if (snr !== 6) continue;
            if (renderer !== 'legacy') {
              const repeat = renderScene(voice, options, selected);
              check(samples.every((x,i) => x === repeat.samples[i]), 'repeat');
              if (first[renderer]) check(samples.some((x,i) => x !== first[renderer][i]), 'same take');
              first[renderer] = samples;
            }
            if (window.save && ['en-us','es-mx','ja'].includes(id) && seed === 731) {
              const base = [id, scene, renderer].join('-');
              for (const [name, stem] of Object.entries({speech, noise, mix: samples})) await save(base + '-' + name, stem);
            }
          }
        }
        if (window.save && ['en-us','es-mx','ja'].includes(id)) {
          const seed = id === 'ja' ? 732 : 731;
          const pair = current.map(renderer => renderScene(voice,{scene,seed,snr:6,renderer},bank));
          const names = pair.map((_,i) => [id, scene, i].join('-'));
          await matched([...names, ...names.map(name => name + '-solo')],
            [...pair.map(m => m.samples), ...pair.map(m => m.noise)]);
        }
      }
      check(voice.every((x,i) => x === original[i]), 'mutated input');
    }
    return {report: rows, voiceCount: catalog.length};
  },manifest);
  for (const renderer of ['synthetic','recorded','legacy']) {
    const mixes = report.filter(r => r.renderer === renderer);
    assert.equal(mixes.length, voiceCount * 4 * 3 * (renderer === 'legacy' ? 1 : 2));
    console.log(mixes.length, renderer, 'worst active SNR error (dB)',
      Math.max(...mixes.map(row => Math.abs(row.measured - row.snr))), 'peak', Math.max(...mixes.map(row => row.peak)));
  }
  if (folder) {
    const blind = join(folder,'blind');
    await mkdir(blind, {recursive:true});
    await writeFile(join(folder,'measurements.json'),JSON.stringify(report,null,2));
    const order = report.filter(r => r.renderer === 'recorded' && r.seed === (r.id === 'ja' ? 732 : 731) && r.snr === 6 &&
      ['en-us','es-mx','ja'].includes(r.id)).map(r => ({ file:r.id + '-' + r.scene, seed:r.seed, a:randomInt(2) }));
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i+1);
      [order[i],order[j]] = [order[j],order[i]];
    }
    await writeFile(join(folder,'key.json'),JSON.stringify(order));
    const session = createHash('sha256').update(JSON.stringify(order)).digest('hex').slice(0,16);
    const template = (await readFile('tests/listening.html','utf8')).replace('SESSION_ID',session);
    for (const [i,{file,a}] of order.entries()) {
      for (const [name, take] of [['A',a],['B',1-a]]) for (const suffix of ['.wav','-solo.wav']) {
        await writeFile(join(blind,i+name+suffix),await readFile(join(folder,file+'-'+take+suffix)));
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
    await page.click('#solo');
    await page.waitForSelector('#solo[aria-pressed=true]');
    await page.click('#b');
    await page.waitForFunction(() => Number(document.querySelector('#seek').value) > .25);
    await page.click('#solo');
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
