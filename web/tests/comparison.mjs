// Run npm run test:comparison after building web/dist and installing Chromium.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const local = JSON.parse(await readFile(new URL('../src/comparison/bc250.json', import.meta.url), 'utf8'));
const published = JSON.parse(await readFile(new URL('../src/comparison/published.json', import.meta.url), 'utf8'));
const prefix = '/preview/';
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', wasm: 'application/wasm' };
await readFile(resolve(dist, 'comparison.html')); // Fail early if the bundle has not been built.
const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (!pathname.startsWith(prefix)) throw new Error('Outside preview');
    const target = resolve(dist, decodeURIComponent(pathname.slice(prefix.length)) || 'index.html');
    if (!target.startsWith(resolve(dist) + sep)) throw new Error('Outside dist');
    const contents = await readFile(target);
    response.writeHead(200, { 'Content-Type': mime[target.split('.').at(-1)] || 'application/octet-stream' }).end(contents);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((accept, reject) => server.listen(0, '127.0.0.1', accept).once('error', reject));
const origin = 'http://127.0.0.1:' + server.address().port;
const base = origin + prefix;
const errors = [];
const observed = [];
function monitor(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url() + ' ' + response.status()); });
  page.on('request', request => observed.push(request.url()));
}
async function checkA11y(page) {
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () => (
    await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
  ).violations);
  assert.deepEqual(issues.map(x => [x.id, x.nodes.map(n => n.target)]), []);
}

let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  monitor(desktop);
  await desktop.addInitScript(() => {
    const original = Element.prototype.animate;
    window.testAnimations = [];
    Element.prototype.animate = function (frames, options) {
      const effect = original.call(this, frames, options);
      window.testAnimations.push({ target: this.getAttribute('class'), effect });
      return effect;
    };
  });
  await desktop.goto(base + 'comparison.html');
  await desktop.waitForFunction(() => window.testAnimations.some(a => a.target === 'scope-sweep'));
  await desktop.getByRole('link', { name: 'Explore the benchmark' }).click();
  await desktop.waitForFunction(() => window.testAnimations.some(a => a.target === 'bar'));
  assert.equal(await desktop.locator('#validation .chart-row').count(), published.validation.rows.length);
  assert.equal(await desktop.locator('#reverberation .chart-row').count(), published.reverberation.rows.length);
  const condition = desktop.getByLabel('Test condition');
  const metric = desktop.getByLabel('Chart metric');

  for (const entry of local.scenarios) {
    await condition.selectOption(entry.id);
    const runs = local.models.map(model => model.results.find(run => run.scenario === entry.id));
    for (const [view, key, mode] of [
      ['rtf', 'rtf', 'ratio'], ['quality', 'siSdrDb', 'plain'], ['gain', 'deltaSiSdrDb', 'signed'],
    ]) {
      await metric.selectOption(view);
      const values = runs.map(run => run[key]);
      const expected = values.every(v => v === null) ? [] : values.map(v => v === null ? '—' :
        mode === 'ratio' ? v.toFixed(3) : (mode === 'signed' && v > 0 ? '+' : '') + v.toFixed(2) + ' dB');
      assert.deepEqual(await desktop.locator('#local-result .row-value').allTextContents(), expected, entry.id + '/' + view);
      assert.equal(await desktop.locator('#local-result .bar[data-sign="negative"]').count(), values.filter(v => v < 0).length);
    }
    await metric.selectOption('tradeoff');
    const valid = runs.filter(run => run.siSdrDb !== null && run.rtf > 0);
    assert.deepEqual(await desktop.locator('.plot-value').allTextContents(),
      valid.map(run => run.rtf.toFixed(3) + ' RTF · ' + run.siSdrDb.toFixed(2) + ' dB'));
  }

  for (const [scenario, model, neighborCount] of [['clean', 'RTS', 2], ['keyboard', 'Dry', 3]]) {
    await condition.selectOption(scenario);
    const selectModel = desktop.getByRole('button', { name: new RegExp('^' + model + ' ') });
    await selectModel.focus();
    await desktop.keyboard.press('Enter');
    assert.equal(await selectModel.getAttribute('aria-pressed'), 'true');
    assert.match(await desktop.locator('.plot-readout').textContent(), new RegExp(model + ': .*SI-SDR'));
    const bounds = await desktop.locator('.plot-loupe').evaluate((loupe) => {
      const frame = loupe.querySelector('rect').getBBox();
      return Array.from(loupe.querySelectorAll('.loupe-dot'), node => {
        const dot = node.getBBox(), t = node.transform.baseVal.getItem(0).matrix;
        return dot.x + t.e >= frame.x && dot.x + dot.width + t.e <= frame.x + frame.width &&
          dot.y + t.f >= frame.y + 24 && dot.y + dot.height + t.f <= frame.y + frame.height;
      });
    });
    assert.equal(bounds.length, neighborCount, scenario + ' inset keeps the neighboring points');
    assert.ok(bounds.every(Boolean), scenario + ' inset contains every marker');
    assert.ok(await desktop.locator('.tradeoff-svg').evaluate(svg => {
      const frame = svg.querySelector('.loupe-frame').getBBox();
      return Array.from(svg.querySelectorAll('.tradeoff-dot:not(.loupe-dot)')).every(dot => {
        const { e: x, f: y } = dot.transform.baseVal.getItem(0).matrix;
        return x < frame.x || x > frame.x + frame.width || y < frame.y || y > frame.y + frame.height;
      });
    }), scenario + ' inset does not cover the primary plot markers');
  }
  await desktop.getByText('Exact measurements').click();
  await condition.selectOption('fan');
  assert.equal(await desktop.getByRole('table', { name: 'Detailed local measurements' }).locator('tbody tr').count(), 4);
  await desktop.getByText('Frame timing and alignment').click();
  assert.equal(await desktop.getByRole('table', { name: 'Per-hop timings and model alignment' }).isVisible(), true);
  assert.equal(await desktop.getByText('Hop p50 and p99 pool all test conditions and timed passes.').isVisible(), true);
  await desktop.emulateMedia({ reducedMotion: 'reduce' });
  await metric.selectOption('quality');
  assert.equal(await desktop.locator('#local-result .bar').evaluateAll(
    bars => bars.some(bar => bar.getAnimations().some(animation => animation.playState === 'running')),
  ), false);
  await checkA11y(desktop);
  assert.ok(observed.every(url => url.startsWith(base) && !url.endsWith('.wasm')), 'comparison downloads only its own static assets');
  await desktop.getByRole('link', { name: 'Audio demo', exact: true }).click();
  await desktop.getByRole('link', { name: 'Compare denoising models' }).click();
  await desktop.getByRole('heading', { level: 1, name: 'Less noise. More signal.' }).waitFor();

  for (const width of [320, 390, 768]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    monitor(page);
    const mobileAssets = [];
    page.on('request', request => mobileAssets.push(request.url()));
    await page.goto(base + 'comparison.html', { waitUntil: 'networkidle' });
    await page.getByLabel('Chart metric').selectOption('tradeoff');
    await page.getByText('Exact measurements').click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow at ' + width);
    assert.ok(!mobileAssets.some(url => /\/motion-/.test(url)), 'reduced motion must not load Anime.js');
    if (width === 390) await checkA11y(page);
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log('Comparison browser checks passed: 16 views, chart scale and inset, keyboard, nested path, responsive widths, reduced motion and axe.');
} finally {
  await browser?.close();
  await new Promise(accept => server.close(accept));
}
