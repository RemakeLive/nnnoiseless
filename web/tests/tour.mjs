import assert from 'node:assert/strict';
import { openPicker, pick } from './picker.mjs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import axe from 'axe-core';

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
  assert.equal(Number(await range.getAttribute('max')), 75);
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
  await pick(page, '#chapters', 'after');
  await page.waitForSelector('.film[data-scene=after] .take:nth-child(2).live');
  assert.equal(await page.locator('.trace i, .cursor').count(), 0);
  await page.reload();
  await page.waitForSelector('.film[data-scene=after]');
  assert.equal(await jump.getAttribute('data-value'), 'after');
  await page.getByRole('button', { name: /Wide/ }).click();
  assert.equal(new URL(page.url()).searchParams.get('tour'), 'vertical');
  await page.setViewportSize({ width: 320, height: 740 });
  await pick(page, '#chapters', 'size');
  await page.waitForSelector('.film[data-scene=size]');
  assert.deepEqual(await page.locator('.tiles').evaluateAll(rows => rows.map(row => row.children.length)), [2, 233]);
  await pick(page, '#chapters', 'local');
  await page.waitForSelector('.film[data-scene=local]');
  assert.equal(await page.locator('.lanes .done').count(), 3);
  await pick(page, '#chapters', 'tono9');
  assert.equal(await page.locator('.matrix rect').count(), 431);
  assert.equal(await page.locator('.matrix rect[fill="#e1f49f"]').count(), 278);
  await page.waitForSelector('.film[data-scene=tono9]');
  assert.match(await page.locator('.chart-scene aside').innerText(), /18\.32/);
  assert.equal(await page.locator('.frontier-plot .selected').getAttribute('data-model'), 'tono9');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => (await window.axe.run({
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
  for (const [cut, duration] of [['loop', 75], ['short', 56], ['reel', 30], ['tech', 194]]) {
    await page.getByLabel('Edition').selectOption(cut);
    await page.waitForSelector('.film[data-scene=before]');
    assert.equal(Number(await range.getAttribute('max')), duration);
    assert.equal(await audio.evaluate(a => a.loop), cut === 'loop');
    assert.equal(new URL(page.url()).searchParams.get('cut'), cut);
  }
  const search = await openPicker(page, '#chapters');
  await search.fill('hear-inworld');
  assert.equal(await page.locator('#chapters-list [role=option]').count(), 1);
  await search.press('Enter');
  await page.selectOption('#narration', 'es');
  await page.waitForSelector('.film[lang=es][data-scene=hear-inworld]');
  assert.equal(await page.locator('.film > footer').getAttribute('lang'), 'en');
  assert.equal(await page.locator('.film h2').innerText(), 'Inworld');
  assert.equal(await audio.evaluate(a => a.playbackRate), 1.25);

  const beforeDry = assets.length;
  await page.goto(base + 'comparison.html?tour=wide&cut=reel&lang=es&music=off');
  await page.waitForSelector('.film[lang=en] > footer[lang=es]');
  assert.ok(!assets.slice(beforeDry).some(link => link.includes('/tour/design/') || link.includes('/tour/es/')));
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
    assert.deepEqual(cues.slice(0,4).map(c => [c.id,c.start]), [['before',0],['after',2],['size',4],['hook',10]]);
    const listening = cues.filter(c => c.id.startsWith('hear-'));
    assert.equal(listening.length, 10);
    const clips = await audio.evaluate(async (a, starts) => {
      const samples = new Int16Array(await (await fetch(a.src)).arrayBuffer(), 44);
      return starts.map(t => {
        const data = samples.subarray(t*48000, (t+2)*48000);
        return [data.reduce((sum, x) => sum + x*x, 0), data.reduce((h, x) => (Math.imul(h, 31) + x) | 0, 0)];
      });
    }, [0, 2, ...listening.map(c => c.start)]);
    assert.ok(clips.every(([energy]) => energy > 0));
    assert.deepEqual(clips[1], clips[2], 'same tono9 audio in opening and long comparison');
    assert.equal(new Set(clips.map(c => c[1])).size, 11);
    for (const { start, text } of captions) {
      const state = await page.locator('.controls input').evaluate(async (el, t) => {
        el.valueAsNumber = t;
        el.dispatchEvent(new Event('input'));
        await new Promise(resolve => requestAnimationFrame(resolve));
        const film = document.querySelector('.film');
        const caption = film.querySelector('footer span');
        const box = caption.getBoundingClientRect();
        const content = film.querySelector('.transition > *').getBoundingClientRect();
        const header = film.querySelector('header').getBoundingClientRect();
        return { text: caption.innerText, page: film.innerText, safe: film.scrollWidth <= film.clientWidth &&
          film.scrollHeight <= film.clientHeight && box.top >= content.bottom && box.bottom <= innerHeight &&
          content.top >= header.bottom && content.left >= 24 && content.right <= innerWidth-24 };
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
