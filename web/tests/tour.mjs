import assert from 'node:assert/strict';
import { openPicker, pick } from './picker.mjs';
import { chromium } from 'playwright';
import { preview, runnerImport } from 'vite';
import axe from 'axe-core';

const { module: { modelIds: examples, flagship, teacher } } = await runnerImport('./src/tour/lineup.ts');
const sampleSeconds = 2.5 * examples.length;
const sampleCount = String(examples.length).padStart(2, '0');
const mainSeconds = 65 + sampleSeconds;
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const errors = [];
  const assets = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => assets.push(r.url()));
  const url = new URL('comparison.html?lang=en&view=lab&section=frontier&platform=rust&hide=base,tiny&model=small&score=narrow', base);
  await page.goto(url.href);
  await page.waitForSelector('.frontier-plot');
  assert.equal(await page.inputValue('#platform'), 'rust');
  assert.equal(await page.inputValue('#score'), 'narrow');
  assert.equal(await page.locator('#model-key [aria-pressed=true]').innerText(), 'small');
  assert.equal(await page.locator('#model-filter-list [aria-selected=false]').count(), 2);
  assert.equal(await page.locator('.chapter-nav [aria-current]').getAttribute('href'), '#frontier');
  const length = await page.evaluate(() => history.length);
  for (const id of ['audition', 'measurements', 'explorer', 'published', 'methodology', 'frontier']) {
    await page.locator('#' + id).evaluate(el => el.scrollIntoView());
    await page.waitForURL(link => link.searchParams.get('section') === id);
    assert.equal(new URL(page.url()).searchParams.get('view'), 'lab');
    assert.equal(await page.evaluate(() => history.length), length);
  }
  assert.ok(!assets.some(link => /\.(wav|flac|onnx|wasm)$/.test(link)));
  await page.locator('.chapter-nav a[href="#explorer"]').click();
  await page.waitForURL(link => link.searchParams.get('section') === 'explorer');
  await page.goBack();
  await page.waitForURL(link => link.searchParams.get('section') === 'frontier');
  await page.locator('.tour-link').click();
  await page.waitForSelector('.film');
  const audio = page.locator('audio');
  assert.ok(await audio.evaluate(a => a.paused));
  const jump = page.locator('#chapters');
  const range = page.getByLabel('Tour position');
  assert.equal(Number(await range.getAttribute('max')), mainSeconds);
  assert.equal(await jump.getAttribute('data-value'), 'before');
  await page.getByLabel('Playback speed').selectOption({ label: '1.25×' });
  assert.equal(await audio.evaluate(a => a.playbackRate), 1.25);
  assert.equal(new URL(page.url()).searchParams.get('rate'), '1.25');
  await page.click('.play');
  await page.waitForFunction(() => document.querySelector('audio').currentTime > .1);
  const source = await audio.evaluate(a => a.src);
  const audioRequests = () => assets.filter(link => link.endsWith('.flac')).length;
  const loaded = audioRequests();
  const languages = await page.locator('#subtitles option').evaluateAll(opts => opts.map(o => o.value).filter(v => v !== 'off'));
  assert.ok(languages.includes('pt-BR') && languages.includes('hi') && languages.length >= 9);
  for (const code of ['off', ...languages]) {
    await page.selectOption('#subtitles', code);
    const caption = page.locator('.film > footer');
    if (code === 'off') assert.equal(await caption.count(), 0);
    else assert.equal(await caption.getAttribute('lang'), code);
    const current = new URL(page.url()).searchParams;
    assert.equal(current.get('sub'), code);
    assert.equal(current.get('voice'), 'en');
    assert.equal(await audio.evaluate(a => !a.paused && a.src), source);
  }
  assert.equal(audioRequests(), loaded);
  await page.selectOption('#subtitles', 'en');
  await page.click('.play');
  assert.ok(await audio.evaluate(a => a.paused));
  await range.evaluate(el => {
    el.valueAsNumber = 2.6;
    el.dispatchEvent(new Event('input'));
  });
  await page.waitForSelector('.film[data-scene=before] [data-enabled=true]');
  await page.reload();
  await page.waitForSelector('.film[data-scene=before] [data-enabled=false]');
  assert.equal(await jump.getAttribute('data-value'), 'before');
  await page.getByRole('button', { name: /Wide/ }).click();
  assert.equal(new URL(page.url()).searchParams.get('tour'), 'vertical');
  await page.setViewportSize({ width: 320, height: 740 });
  await pick(page, '#chapters', 'size');
  await page.waitForSelector('.film[data-scene=size]');
  assert.deepEqual(await page.locator('.tiles').evaluateAll(rows => rows.map(row => row.children.length)), [2, 233]);
  await pick(page, '#chapters', 'local');
  await page.waitForSelector('.film[data-scene=local]');
  assert.equal(await page.locator('.lanes .done').count(), 3);
  await pick(page, '#chapters', 'flagship');
  await page.waitForSelector('.film[data-scene=flagship]');
  assert.equal(await page.locator('.matrix rect').count(), 431);
  assert.equal(await page.locator('.matrix rect[fill="#e1f49f"]').count(), 300);
  assert.deepEqual(await page.locator('.chart-scene aside strong').allTextContents(), ['18.38', '+0.261']);
  assert.match(await page.locator('.chart-scene aside small').innerText(), /300 \/ 431 wins/);
  assert.equal(await page.locator('.frontier-plot .selected').getAttribute('data-model'), flagship.id);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => (await window.axe.run({
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
  for (const [cut, duration] of [['loop', mainSeconds], ['short', 52], ['reel', 30], ['tech', 136 + sampleSeconds]]) {
    await page.getByLabel('Edition').selectOption(cut);
    await page.waitForSelector('.film[data-scene=before]');
    assert.equal(Number(await range.getAttribute('max')), duration);
    assert.equal(await audio.evaluate(a => a.loop), cut === 'loop');
    assert.equal(new URL(page.url()).searchParams.get('cut'), cut);
  }
  const search = await openPicker(page, '#chapters');
  await search.fill('hear-' + teacher.id);
  assert.equal(await page.locator('#chapters-list [role=option]').count(), 1);
  await search.press('Enter');
  await page.selectOption('#narration', 'es');
  await page.waitForSelector('.film[lang=es][data-scene="hear-' + teacher.id + '"]');
  assert.equal(await page.locator('.film > footer').getAttribute('lang'), 'en');
  assert.equal(await page.locator('.film h2').innerText(), teacher.label);
  assert.equal(await audio.evaluate(a => a.playbackRate), 1.25);

  const priorRequests = assets.length;
  await page.goto(base + 'comparison.html?tour=vertical&lang=en&cut=samples&voice=es&sub=es');
  await page.waitForSelector('.film[data-scene="hear-' + examples[0] + '"]');
  assert.equal(Number(await range.getAttribute('max')), sampleSeconds);
  assert.deepEqual(assets.slice(priorRequests).filter(url => url.endsWith('.flac')).sort(),
    examples.map(name => base + 'tour/es/examples/' + name + '.flac').sort());
  assert.equal(await page.locator('.film .meta span:last-child').innerText(), '01 / ' + sampleCount);
  for (const [time, enabled] of [[.75, false], [.96, true], [2.5, false], [sampleSeconds - 1, true]]) {
    await range.evaluate((el, t) => {
      el.valueAsNumber = t;
      el.dispatchEvent(new Event('input'));
    }, time);
    await page.waitForSelector('.film [data-enabled=' + enabled + ']');
  }
  assert.equal(await page.locator('.film .meta span:last-child').innerText(), sampleCount + ' / ' + sampleCount);
  assert.equal(await page.locator('.film h2').innerText(), examples.at(-1) === teacher.id ? teacher.label : examples.at(-1));
  await page.goto(base + 'comparison.html?tour=wide&cut=tech&chapter=listen');
  await page.waitForSelector('.film[data-scene="hear-' + flagship.id + '"]');
  await page.goto(base + 'comparison.html?tour=wide&cut=main&chapter=after');
  await page.waitForSelector('.film[data-scene=before]');

  const beforeMusicOff = assets.length;
  await page.goto(base + 'comparison.html?tour=wide&cut=reel&lang=es&music=off');
  await page.waitForSelector('.film[lang=en] > footer[lang=es]');
  assert.ok(!assets.slice(beforeMusicOff).some(link => link.includes('/tour/design/') || link.includes('/tour/es/')));
  for (const lang of ['es', 'en']) for (const tour of ['vertical', 'wide']) {
    const width = tour === 'vertical' ? 720 : 1280;
    await page.setViewportSize({ width, height: width === 720 ? 1280 : 720 });
    await page.goto(base + 'comparison.html?tour=' + tour + '&cut=tech&render=1&lang=' + lang + '&voice=' + lang);
    await page.waitForSelector('.film');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.controls').isVisible(), false);
    const cues = JSON.parse(await page.locator('.controls').getAttribute('data-cues'));
    const captions = JSON.parse(await page.locator('.controls').getAttribute('data-captions'));
    const tracks = JSON.parse(await page.locator('.controls').getAttribute('data-caption-tracks'));
    assert.deepEqual(Object.keys(tracks), languages);
    assert.deepEqual(tracks[lang], captions);
    for (const track of Object.values(tracks)) {
      assert.deepEqual(track.map(c => c.start), captions.map(c => c.start));
      assert.ok(track.every(c => c.text.trim() && !/rnnoise|\|/i.test(c.text)));
    }
    assert.ok(captions.every((c, i) => c.text && (!i || c.start > captions[i - 1].start)));
    assert.doesNotMatch(JSON.stringify(captions), /rnnoise/i);
    assert.deepEqual(cues.slice(0,3).map(c => [c.id,c.start]), [['before',0],['size',4],['hook',10]]);
    assert.deepEqual(captions.slice(0, 3).map(c => c.start), [0, 2.16, 4]);
    assert.ok(!cues.some(c => c.id === 'after' || c.id === 'listen' || c.id === 'noise'));
    const listening = cues.filter(c => c.id.startsWith('hear-'));
    assert.deepEqual(listening.map(c => c.id), examples.map(name => 'hear-' + name));
    for (const track of Object.values(tracks)) {
      const lines = listening.map(c => track.find(caption => caption.start === c.start).text);
      assert.equal(new Set(lines).size, examples.length);
    }
    // Check the exported PCM against the raw and processed versions at
    // the SAME sample indices, including the transition and edge fades.
    const verified = await audio.evaluate(async (a, { lang, demos }) => {
      const pcm = new Int16Array(await (await fetch(a.src)).arrayBuffer(), 44);
      const context = new OfflineAudioContext(1, 1, 48000);
      const read = async name => (await context.decodeAudioData(
        await (await fetch('tour/' + lang + '/' + name + '.flac')).arrayBuffer())).getChannelData(0);
      let fan;
      for (const { id, start, duration } of demos) {
        const opening = id === 'before';
        const pair = await read(opening ? 'examples/before' : 'examples/' + id.slice(5));
        const count = duration * 48000;
        if (!opening) {
          const bed = pair.slice(0, 4800);
          if (fan && !fan.every((s,i) => s === bed[i])) return 'fan mismatch ' + id;
          fan = bed;
        }
        for (let i = 0; i < count; i++) {
          const x = Math.min(1, Math.max(0, (opening ? (i - 92160) / 23040 : (i - 36480) / 8640)));
          const mix = .5 - .5 * Math.cos(Math.PI * x);
          const fade = Math.min(1, i/(opening ? 4800 : 480), (count-i-1)/480);
          const expected = ((1-mix)*pair[i] + mix*pair[count+i]) * fade * 32768;
          if (Math.abs(pcm[start*48000+i] - expected) > 1) return id + ' at ' + i;
        }
      }
      return 'ok';
    }, { lang, demos: [cues[0], ...listening] });
    assert.equal(verified, 'ok');
    for (const { start, text } of captions) {
      const state = await page.locator('.controls input').evaluate(async (el, t) => {
        el.valueAsNumber = t;
        el.dispatchEvent(new Event('input'));
        await new Promise(resolve => requestAnimationFrame(resolve));
        const film = document.querySelector('.film');
        const caption = film.querySelector('footer span');
        const box = caption.getBoundingClientRect();
        const content = film.querySelector('.transition > *').getBoundingClientRect();
        return { text: caption.innerText, page: film.innerText, safe: film.scrollWidth <= film.clientWidth &&
          film.scrollHeight <= film.clientHeight && box.top >= content.bottom && box.bottom <= innerHeight &&
          content.top >= 0 && content.left >= 24 && content.right <= innerWidth-24 };
      }, start + .4);
      assert.equal(state.text, text);
      assert.doesNotMatch(state.page, /rnnoise/i);
      assert.ok(state.safe, [lang, tour, start, text].join(' '));
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed share links, scroll, player, editions, matched samples, languages, captions, accessibility and framing.');
} finally {
  await browser.close();
  await server.close();
}
