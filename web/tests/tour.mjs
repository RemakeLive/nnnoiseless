import assert from 'node:assert/strict';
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
  for (const id of ['measurements', 'explorer', 'published', 'methodology', 'frontier']) {
    await page.locator('#' + id).evaluate(el => el.scrollIntoView());
    await page.waitForURL(link => link.searchParams.get('section') === id);
    assert.equal(new URL(page.url()).searchParams.get('view'), 'lab');
    assert.equal(await page.evaluate(() => history.length), length);
  }
  assert.ok(!assets.some(link => /\.wav$|\.wasm$/.test(link)));
  await page.locator('.chapter-nav a[href="#explorer"]').click();
  await page.waitForURL(link => link.searchParams.get('section') === 'explorer');
  await page.goBack();
  await page.waitForURL(link => link.searchParams.get('section') === 'frontier');
  await page.locator('.tour-link').click();
  await page.waitForSelector('.film');
  const audio = page.locator('audio');
  assert.ok(await audio.evaluate(a => a.paused));
  const jump = page.getByLabel('Jump to chapter');
  const range = page.getByLabel('Tour position');
  assert.ok(Number(await range.getAttribute('max')) > 40);
  await page.click('.play');
  await page.waitForFunction(() => document.querySelector('audio').currentTime > .1);
  await page.click('.play');
  assert.ok(await audio.evaluate(a => a.paused));
  await jump.selectOption('after');
  await page.waitForSelector('.film[data-scene=after] .after.live');
  assert.equal(await page.locator('.playline, .pending').count(), 0);
  await page.reload();
  await page.waitForSelector('.film[data-scene=after]');
  assert.equal(await jump.inputValue(), 'after');
  await page.getByRole('button', { name: /Wide/ }).click();
  assert.equal(new URL(page.url()).searchParams.get('tour'), 'vertical');
  await page.setViewportSize({ width: 320, height: 740 });
  await jump.selectOption('tono9');
  await page.waitForSelector('.film[data-scene=tono9]');
  assert.match(await page.locator('.chart-scene aside').innerText(), /18\.32/);
  assert.equal(await page.locator('.frontier-plot .selected').getAttribute('data-model'), 'tono9');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => (await window.axe.run({
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
  await page.goto(base + 'comparison.html?tour=vertical&render=1');
  await page.setViewportSize({ width: 720, height: 1280 });
  await page.waitForSelector('.film');
  assert.equal(await page.locator('.controls').isVisible(), false);
  const cues = JSON.parse(await page.locator('.controls').getAttribute('data-captions'));
  assert.ok(cues.every((cue, i) => cue.text && (!i || cue.start > cues[i - 1].start)));
  for (const { start } of cues) {
    await range.evaluate((el, value) => {
      el.valueAsNumber = value;
      el.dispatchEvent(new Event('input'));
    }, start + .6);
    assert.ok(await page.locator('.film').evaluate(el => {
      const caption = el.querySelector('footer span').getBoundingClientRect();
      const content = el.querySelector('.content > div').getBoundingClientRect();
      return el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight &&
        caption.top >= content.bottom && caption.bottom <= innerHeight;
    }), 'safe caption at ' + start);
  }
  assert.deepEqual(errors, []);
  console.log('Passed share links, scroll history, audio, chapters, reduced motion, captions, accessibility and vertical framing.');
} finally {
  await browser.close();
  await server.close();
}
