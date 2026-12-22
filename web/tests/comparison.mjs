// Run npm run test:comparison after building web/dist and installing Chromium.
import { openPicker, pick } from './picker.mjs';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import axe from 'axe-core';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const local = JSON.parse(await readFile(new URL('../src/comparison/xeon.json', import.meta.url), 'utf8'));
const published = JSON.parse(await readFile(new URL('../src/comparison/published.json', import.meta.url), 'utf8'));
const sourceModels = JSON.parse(await readFile(new URL('../src/comparison/students.json', import.meta.url), 'utf8'));
const studio = JSON.parse(await readFile(new URL('../src/comparison/studio.json', import.meta.url), 'utf8'));
const students = sourceModels.map(m => ({ ...m, quality: m.quality ?? studio.quality[m.name] }));
const timing = JSON.parse(await readFile(new URL('../../docs/benchmarks/platforms.json', import.meta.url), 'utf8'));
const viTiming = JSON.parse(await readFile(new URL('../src/comparison/isolator.json', import.meta.url), 'utf8'));
// The comparison-only teacher has its own run and input checksum.
assert.match(timing.cpu, /Xeon.*8259CL/);
assert.equal(timing.inputSha256, 'c56e9c3c9da4b24aeccf890a4b55386cbb283edd6e03405abd1c3730d08ec8e9');
assert.equal(viTiming.cpu, 'AMD BC-250');
assert.equal(viTiming.inputSha256, '14da0c094f712e16198cbb66dd93b3f21d4062f47a81cec4f0f2bf1f65470d38');
for (const key of ['clip', 'frames', 'rate']) assert.equal(viTiming[key], timing[key]);
assert.equal(viTiming.threads, 1);
assert.equal(viTiming.ms.length, 3);
assert.equal(viTiming.medianMs, [...viTiming.ms].sort((a, b) => a - b)[1]);
const isolator = students.find(m => m.name === 'Voice Isolator');
const engines = students.filter(m => m !== isolator);
const measured = runtime => engines.filter(m => studio.rooms[m.name] && studio[runtime][m.name]).map(m => ({
  ...m, mb: studio.mb[m.name], ...studio.rooms[m.name], ...studio[runtime][m.name],
  quality: studio.quality[m.name], narrow: studio.narrow[m.name],
}));
const rooms = measured('rust');
const views = ['wasm', 'reference', 'rust'].flatMap(runtime =>
  (runtime === 'reference' ? ['quality', 'sig', 'ovrl'] : ['quality', 'narrow', 'sig', 'ovrl'])
    .map(score => [runtime, score]));
const publishedRooms = students.filter(m => m.sig !== null);
assert.deepEqual(students.map(m => m.name), ['mini', 'base', 'nano', 'large', 'Voice Isolator', 'RNNoise']);
assert.ok(students.every(m => Number.isFinite(m.quality) && m.speed > 0));
const flagship = students.find(m => m.name === 'large');
assert.equal(flagship.latency, 14.7);
assert.equal(flagship.quality, 18.38);
// Retain the full precision of the Xeon runs before the UI rounds to two decimals.
const speeds = {
  nano: [23.17, 6.526], base: [15.099, 4.296], mini: [10.641, 2.639], large: [3.556, 1.274],
  RNNoise: [252.913, 150.991],
};
for (const runtime of ['rust', 'wasm']) {
  assert.deepEqual(measured(runtime).map(m => m.name).sort(), Object.keys(speeds).sort());
}
const baseline = JSON.parse(await readFile(new URL('../../docs/benchmarks/bands/RNNoise.json', import.meta.url), 'utf8'));
// Published files and timing keys retain their original identifiers.
const archiveIds = JSON.parse(await readFile(new URL('../../benchmarks/archive-ids.json', import.meta.url), 'utf8'));
for (const m of rooms) {
  const engine = archiveIds[m.name] ?? m.name;
  const records = Object.values(JSON.parse(await readFile(
    new URL('../../docs/benchmarks/' + engine + '-room.json', import.meta.url), 'utf8')));
  assert.equal(records.length, 12);
  for (const key of Object.keys(studio.rooms[m.name])) {
    const sum = records.reduce((a, row) => a + row[key], 0);
    const value = key === 'clip' ? sum : sum / records.length;
    assert.equal(+value.toFixed(['tail', 'pause'].includes(key) ? 9 : 2), m[key]);
  }
  const pairs = JSON.parse(await readFile(
    new URL('../../docs/benchmarks/bands/' + engine + '.json', import.meta.url), 'utf8'));
  const scores = Object.values(pairs);
  assert.equal(scores.length, 431);
  for (const [index, metric] of ['quality', 'narrow'].entries()) {
    const wins = Object.keys(baseline).filter(key => pairs[key][index] > baseline[key][index]);
    assert.equal(wins.length, studio.wins[m.name][index]);
    assert.equal(+(scores.reduce((a, x) => a + x[index], 0) / scores.length).toFixed(2), m[metric]);
  }
  assert.deepEqual([m.speed, studio.wasm[m.name].speed], speeds[m.name], engine);
  assert.equal(students.find(row => row.name === m.name).speed, m.speed);
  for (const runtime of ['rust', 'wasm']) {
    const run = timing.models[engine][runtime];
    const median = [...run.ms].sort((a, b) => a - b)[1];
    assert.equal(run.ms.length, 3);
    assert.equal(median, studio[runtime][m.name].ms);
    assert.equal(+(run.peakKiB / 1024).toFixed(1), studio[runtime][m.name].mib);
    assert.equal(+(timing.frames / timing.rate * 1000 / median).toFixed(3), studio[runtime][m.name].speed);
  }
  assert.ok(timing.models[engine].wasm.peakError < .001);
}
const prefix = '/preview/';
const mime = { png: 'image/png', wav: 'audio/wav', html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', wasm: 'application/wasm' };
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
  const desktop = await browser.newPage({ locale: 'en-US', viewport: { width: 1440, height: 900 } });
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
  await desktop.goto(base + 'comparison.html?lang=en');
  await desktop.waitForFunction(() => window.testAnimations.some(a => a.target === 'scope-sweep'));
  const speakerTable = desktop.locator('[aria-labelledby="krisp-duo-title"] table');
  assert.deepEqual(await speakerTable.getByRole('row').filter({ hasText: 'rb50' }).locator('th, td').allTextContents(),
    ['rb50', '29.12 %', '84', '7.41']);
  assert.deepEqual(await speakerTable.getByRole('row').filter({ hasText: 'rc05' }).locator('th, td').allTextContents(),
    ['rc05', '28.36 %', '87', '7.17']);
  await desktop.getByRole('link', { name: 'Explore the benchmark' }).click();
  await desktop.locator('#frontier').waitFor();
  const platform = desktop.locator('#platform');
  assert.equal(await platform.inputValue(), 'reference');
  await platform.selectOption('rust');
  await desktop.locator('.frontier-choices').getByText('nano').click();
  assert.match(await desktop.locator('.frontier-readout').innerText(), /^nano .*MiB RSS/);
  const listen = desktop.locator('.listen-link');
  assert.equal(new URL(await listen.getAttribute('href')).searchParams.get('engine'), 'nano');
  const legend = desktop.locator('#model-key');
  const toggle = name => desktop.locator('#model-filter-list [data-value="' + name + '"]');
  const dot = name => desktop.locator(`.frontier-plot [data-model="${name}"]`);
  const line = () => desktop.locator('.pareto').getAttribute('points');
  const initialLine = await line();
  assert.equal(await toggle('RNNoise').getAttribute('aria-selected'), 'false');
  assert.match(await desktop.innerText('#model-filter'), /5 \/ 6/);
  assert.equal(await dot('RNNoise').count(), 0);
  assert.equal(await dot('Voice Isolator').count(), 1);
  assert.equal(await desktop.locator('[data-metric="quality"] .dimension-row').count(), rooms.length - 1);
  await desktop.locator('.frontier-choices').getByText('Voice Isolator').click();
  const overlay = await desktop.locator('.frontier-readout').innerText();
  assert.match(overlay, /18.12 SI-SDR .*Published score.*ONNX Runtime/);
  assert.ok(overlay.includes(viTiming.medianMs.toFixed(1)));
  assert.ok(overlay.includes((viTiming.peakKiB / 1024).toFixed(1) + ' MiB RSS'));
  assert.ok(overlay.includes((viTiming.bytes / 1e6).toFixed(2) + ' MB'));
  assert.equal(await listen.count(), 0);
  const search = await openPicker(desktop, '#model-filter');
  await checkA11y(desktop);
  await desktop.click('#model-filter');
  assert.equal(await search.isVisible(), false);
  await desktop.locator('#model-filter').press('ArrowDown');
  await desktop.waitForSelector('#model-filter-panel input:focus');
  await search.press('End');
  assert.equal(await search.getAttribute('aria-activedescendant'), await toggle('Voice Isolator').getAttribute('id'));
  await search.press('Enter');
  assert.equal(await dot('Voice Isolator').count(), 0);
  assert.equal(await desktop.locator('.frontier-choices [aria-pressed=true]').count(), 1);
  await toggle('Voice Isolator').click();
  await search.fill('rnnoise');
  await search.press('Enter');
  assert.equal(await toggle('RNNoise').getAttribute('aria-selected'), 'true');
  assert.equal(await dot('RNNoise').count(), 1);
  assert.notEqual(await line(), initialLine);
  await toggle('RNNoise').click();
  assert.equal(await line(), initialLine);
  await search.fill('');
  const actions = desktop.locator('.visibility-actions');
  await toggle('base').click();
  await actions.getByText('Reset').click();
  assert.equal(await toggle('base').getAttribute('aria-selected'), 'true');
  assert.equal(await toggle('RNNoise').getAttribute('aria-selected'), 'false');
  assert.match(await desktop.locator('.frontier-readout').innerText(), /^large .*18\.38 SI-SDR .*14\.7 ms/);
  await actions.getByText('Hide all').click();
  assert.ok(await search.evaluate(input => document.activeElement === input));
  assert.equal(await desktop.locator('.frontier-plot, .listen-link, .frontier-choices button').count(), 0);
  await toggle('base').click();
  await search.press('Escape');
  assert.equal(await desktop.locator('.frontier-plot [data-model]').count(), 1);
  assert.equal(await desktop.locator('.frontier-ring').count(), 1);
  await desktop.locator('#score').selectOption('narrow');
  assert.equal(await dot('base').count(), 1);
  await platform.selectOption('wasm');
  assert.equal(await dot('base').count(), 1);
  await openPicker(desktop, '#model-filter');
  await actions.getByText('Show all').click();
  await desktop.keyboard.press('Escape');
  await desktop.locator('.reference-shortcut').click();
  assert.equal(await platform.inputValue(), 'reference');
  assert.equal(await desktop.locator('#score').inputValue(), 'quality');
  assert.match(await desktop.locator('.frontier-readout').innerText(), /^Voice Isolator /);
  await platform.selectOption('rust');
  await desktop.locator('#score').selectOption('narrow');
  await platform.selectOption('reference');
  assert.equal(await desktop.locator('#score').inputValue(), 'quality');
  const choices = legend.locator('button[aria-pressed]:visible');
  const modelNames = () => choices.locator('span').allTextContents();
  assert.deepEqual(await modelNames(), students.map(m => m.name));
  assert.equal(await toggle('Voice Isolator').locator('.meta').textContent(), isolator.mb + ' MB');
  const onFrontier = [];
  for (const [i, model] of students.entries()) {
    await choices.nth(i).focus();
    await desktop.keyboard.press('Enter');
    assert.equal(await choices.nth(i).getAttribute('aria-pressed'), 'true');
    const result = await desktop.locator('.frontier-readout').innerText();
    assert.ok(result.startsWith(model.name + ' · '));
    if (model.name === 'Voice Isolator') assert.equal(await listen.count(), 0);
    else {
      const url = new URL(await listen.getAttribute('href'));
      assert.equal(url.pathname, prefix + 'index.html');
      assert.equal(url.searchParams.get('engine'), model.name.toLowerCase());
    }
    if (result.includes('Pareto frontier')) onFrontier.push(model.name);
    const selected = desktop.locator('.frontier-plot .selected');
    assert.equal(await selected.count(), 1);
    assert.ok(result.includes(model.quality.toFixed(2)));
    assert.ok(result.includes(sourceModels[i].quality === null ? 'Local score' : 'Published score'));
    assert.ok((await selected.getAttribute('data-model')).split('|').includes(model.name));
  }
  assert.deepEqual(onFrontier, ['mini', 'base', 'nano', 'large', 'RNNoise']);
  assert.ok(await desktop.locator('.pareto').evaluate(path => path.getTotalLength() > 0));
  const coords = await desktop.locator('.frontier-plot circle[data-model]').evaluateAll(nodes =>
    nodes.map(node => [node.getAttribute('data-model'), node.cx.baseVal.value, node.cy.baseVal.value]));
  assert.deepEqual(coords.map(([name]) => name), students.map(m => m.name));
  assert.equal(await desktop.locator('.frontier-ring').count(), 5);
  await desktop.locator('[data-model="Voice Isolator"]').hover();
  assert.match(await desktop.locator('.frontier-readout').innerText(), /^Voice Isolator .*Off frontier/);
  const [vi, large, mini] = ['Voice Isolator', 'large', 'mini'].map(id => coords.find(row => row[0] === id));
  assert.ok(mini[1] < large[1] && large[1] < vi[1]);
  assert.ok(mini[2] > vi[2] && vi[2] > large[2]);
  const speedRatio = name => students.find(m => m.name === name).speed / isolator.speed;
  assert.ok(Math.abs((large[1] - vi[1]) / (mini[1] - vi[1]) - Math.log(speedRatio('large')) / Math.log(speedRatio('mini'))) < .0001);
  for (const [runtime, score] of views) {
    await platform.selectOption(runtime);
    await desktop.locator('#score').selectOption(score);
    const rows = runtime === 'reference' ? score === 'quality' ? students : publishedRooms : measured(runtime);
    const hasOverlay = runtime !== 'reference' && score === 'quality';
    const plotted = hasOverlay ? [...rows, isolator] : rows;
    assert.deepEqual(await modelNames(), plotted.map(m => m.name));
    assert.equal(await desktop.locator('#model-filter-list [role=option]').count(), plotted.length);
    const expected = rows.filter(a => a[score] !== null && !rows.some(b =>
      b[score] !== null && b[score] >= a[score] && b.speed >= a.speed &&
        (b.speed > a.speed || b[score] > a[score])));
    for (const [i, m] of plotted.entries()) {
      await choices.nth(i).click();
      assert.ok((await desktop.locator('.frontier-readout').innerText()).includes(m[score].toFixed(2)));
      assert.equal((await desktop.locator('.frontier-readout').innerText()).includes('Pareto frontier'),
        expected.includes(m), score + '/' + m.name);
    }
  }
  for (const key of ['quality', 'narrow', 'ms', 'mib', 'speed', 'latency', 'tail', 'pause', 'clean', 'sig', 'ovrl', 'clip', 'mb']) {
    const card = desktop.locator('[data-metric="' + key + '"]');
    const rows = rooms;
    const values = rows.map(m => m[key]).filter(v => v !== null);
    const best = ['quality', 'narrow', 'speed', 'clean', 'sig', 'ovrl'].includes(key) ? Math.max(...values) : Math.min(...values);
    assert.equal(await card.locator('.dimension-row').count(), values.length);
    const widths = await card.locator('.dimension-bar').evaluateAll(nodes => nodes.map(n => parseFloat(n.style.width)));
    assert.equal(Math.max(...widths), Math.max(...values) ? 100 : 0);
    assert.ok(widths.every(w => w >= 0 && w <= 100));
    // The logarithmic echo chart clamps sub-micro RMS values to its floor.
    const floor = key === 'tail' ? 1e-6 : key === 'mb' ? .05 : 0;
    assert.equal(widths.filter(w => w === 0).length, values.filter(v => v <= floor).length, key);
    assert.deepEqual(await card.locator('.best > span:first-child').evaluateAll(nodes => nodes.map(n => n.firstChild.data)),
      rows.filter(m => m[key] === best).map(m => m.name));
  }
  await desktop.getByText('All reported values').click();
  const table = desktop.locator('.score-tables table');
  for (const [i, rows] of [rooms, rooms, students, rooms, publishedRooms].entries()) {
    await desktop.locator('.table-views button').nth(i).click();
    assert.equal(await table.count(), 1);
    assert.deepEqual(await table.locator('tbody th').allTextContents(), rows.map(m => m.name));
    if (i === 1) {
      assert.doesNotMatch(await table.innerText(), /null|undefined|Unreported|—/);
      const displayed = await table.locator('tbody tr').evaluateAll(rows =>
        rows.map(row => Array.from(row.cells).slice(1, 3).map(cell => cell.textContent)));
      const formatSpeed = value => value.toLocaleString('en', { maximumFractionDigits: 2 }) + '×';
      assert.deepEqual(displayed, rows.map(m => speeds[m.name].map(formatSpeed)));
    }
  }
  assert.equal(await desktop.locator('.decisions tbody tr').count(), 6);
  await desktop.locator('#explorer').scrollIntoViewIfNeeded();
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

  for (const scenario of ['clean', 'keyboard']) {
    await condition.selectOption(scenario);
    // Select the highest-fidelity point in each local measurement scenario.
    const runs = local.models.map(m => m.results.find(r => r.scenario === scenario));
    const best = Math.max(...runs.map(r => r.siSdrDb));
    const selectModel = desktop.locator('.plot-option').nth(runs.findIndex(r => r.siSdrDb === best));
    const model = await selectModel.locator('strong').innerText();
    await selectModel.focus();
    await desktop.keyboard.press('Enter');
    assert.equal(await selectModel.getAttribute('aria-pressed'), 'true');
    const readout = await desktop.locator('.plot-readout').innerText();
    assert.ok(readout.startsWith(model + ': '));
    assert.ok(readout.endsWith(best.toFixed(2) + ' dB SI-SDR'));
    // The zoom inset only appears when points cluster within 25 px. In the Xeon
    // measurements the top point is isolated in clean and keyboard, so no inset.
    assert.equal(await desktop.locator('.plot-loupe').count(), 0, scenario + ' top point has no cluster');
  }

  // The fan scenario does cluster: base and mini overlap within 25 px of the
  // top-fidelity point, so the zoom inset appears with exactly those neighbors.
  await condition.selectOption('fan');
  const fanRuns = local.models.map(m => m.results.find(r => r.scenario === 'fan'));
  const fanBest = Math.max(...fanRuns.map(r => r.siSdrDb));
  const fanBestIndex = fanRuns.findIndex(r => r.siSdrDb === fanBest);
  const fanModel = desktop.locator('.plot-option').nth(fanBestIndex);
  assert.equal(await fanModel.locator('strong').innerText(), 'base');
  await fanModel.focus();
  await desktop.keyboard.press('Enter');
  assert.equal(await fanModel.getAttribute('aria-pressed'), 'true');
  const bounds = await desktop.locator('.plot-loupe').evaluate((loupe) => {
    const frame = loupe.querySelector('rect').getBBox();
    return Array.from(loupe.querySelectorAll('.loupe-dot'), node => {
      const dot = node.getBBox(), t = node.transform.baseVal.getItem(0).matrix;
      return dot.x + t.e >= frame.x && dot.x + dot.width + t.e <= frame.x + frame.width &&
        dot.y + t.f >= frame.y + 24 && dot.y + dot.height + t.f <= frame.y + frame.height;
    });
  });
  assert.equal(bounds.length, 2, 'fan inset keeps the neighboring points');
  assert.ok(bounds.every(Boolean), 'fan inset contains every marker');
  await desktop.getByText('Exact measurements').click();
  await condition.selectOption('fan');
  assert.equal(await desktop.getByRole('table', { name: 'Detailed local measurements' }).locator('tbody tr').count(), local.models.length);
  await desktop.getByText('Frame timing and alignment').click();
  assert.equal(await desktop.getByRole('table', { name: 'Per-hop timings and model alignment' }).isVisible(), true);
  assert.equal(await desktop.getByText('Hop p50 and p99 pool all test conditions and timed passes.').isVisible(), true);
  await desktop.emulateMedia({ reducedMotion: 'reduce' });
  await metric.selectOption('quality');
  assert.equal(await desktop.locator('#local-result .bar').evaluateAll(
    bars => bars.some(bar => bar.getAnimations().some(animation => animation.playState === 'running')),
  ), false);
  await checkA11y(desktop);
  assert.ok(await desktop.locator('.trace-band img').evaluateAll(images =>
    images.length === 2 && images.every(image => image.naturalWidth > 500)));
  assert.ok(observed.every(url => url.startsWith(base) && !/\.(wav|flac|wasm|onnx)$/.test(url)), 'comparison downloads only its own static assets');
  const audition = desktop.locator('.audition');
  const tracks = await audition.locator('button[data-track]').evaluateAll(nodes => nodes.map(n => n.dataset.track));
  assert.deepEqual(tracks, ['original', 'large', 'inworld', 'mini', 'base', 'nano']);
  const shipped = (await readdir(new URL('../public/models/', import.meta.url))).filter(name => name.endsWith('.onnx'));
  assert.equal(await desktop.locator('#summary strong').first().innerText(), String(shipped.length));
  assert.match(await desktop.innerText('.scope-stamp'), /large/);
  assert.doesNotMatch(await desktop.innerText('.hero'), /RNNoise/);
  const hear = id => audition.locator('[data-track="' + id + '"]');
  await hear('original').click();
  await audition.locator('canvas').waitFor({ timeout: 5000 });
  for (const name of tracks.slice(1)) {
    await hear(name).click();
    assert.equal(await audition.locator('[aria-pressed=true]').getAttribute('data-track'), name);
  }
  await hear('nano').click();
  assert.equal(await audition.locator('[aria-pressed=true]').count(), 0);
  assert.equal(observed.filter(u => u.endsWith('/tour/en/listening.flac')).length, 1);
  assert.equal(new URL(await audition.locator('a').getAttribute('href')).searchParams.get('chapter'), 'listen');
  await checkA11y(desktop);
  await desktop.getByRole('link', { name: 'Open the audio demo to listen' }).click();
  await desktop.waitForSelector('#download:enabled');
  assert.equal(await desktop.locator('#ctl-backend-list [data-value="voice-isolator"]').count(), 0);
  assert.ok(observed.every(url => !url.includes('__nnnoiseless')), 'static build stays independent of local inference');
  assert.equal(await desktop.getAttribute('#voice', 'data-value'), 'demo');
  assert.equal(await desktop.inputValue('#level'), '6');
  assert.equal(await desktop.innerText('#scenes [aria-pressed=true]'), 'Fan');
  await desktop.getByRole('link', { name: 'Compare models' }).click();
  await desktop.getByRole('heading', { level: 1, name: 'Less noise. More signal.' }).waitFor();

  for (const width of [320, 390, 768]) {
    const page = await browser.newPage({ locale: 'en-US', viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    monitor(page);
    const mobileAssets = [];
    page.on('request', request => mobileAssets.push(request.url()));
    await page.goto(base + 'comparison.html?lang=en', { waitUntil: 'networkidle' });
    await page.getByLabel('Chart metric').selectOption('tradeoff');
    await page.getByText('Exact measurements').click();
    const panels = page.locator('.evidence-card .table-toggle, #frontier-chart .table-toggle');
    assert.equal(await panels.count(), 3);
    for (const button of await panels.all()) {
      await button.click();
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow at ' + width);
    assert.ok(!mobileAssets.some(url => /\/motion-/.test(url)), 'reduced motion must not load Anime.js');
    for (const [runtime, score] of views) {
      await page.locator('#platform').selectOption(runtime);
      await page.locator('#score').selectOption(score);
      assert.ok(await page.locator('.frontier-plot svg').evaluate(svg => {
        const labels = Array.from(svg.querySelectorAll('.point-name'), node => node.getBBox());
        return labels.every((box, i) => box.x >= 0 && box.x + box.width <= svg.viewBox.baseVal.width &&
          labels.slice(i + 1).every(other => box.x + box.width <= other.x || other.x + other.width <= box.x ||
            box.y + box.height <= other.y || other.y + other.height <= box.y));
      }), 'frontier labels at ' + runtime + ' / ' + width + ' / ' + score);
    }
    if (width === 390) await checkA11y(page);
    await page.close();
  }

  const spanish = await browser.newPage({
    viewport: { width: 320, height: 844 }, locale: 'es-PE', reducedMotion: 'reduce',
  });
  monitor(spanish);
  await spanish.goto(base + 'comparison.html?lang=en&view=lab#frontier');
  await spanish.getByRole('heading', { level: 1, name: 'Less noise. More signal.' }).waitFor();
  assert.equal(new URL(spanish.url()).hash, '#frontier');
  await spanish.getByLabel('Test condition').selectOption('keyboard');
  await spanish.getByLabel('Chart metric').selectOption('tradeoff');
  await spanish.locator('.plot-option').filter({ hasText: 'RNNoise' }).click();
  await spanish.locator('#platform').selectOption('reference');
  await spanish.locator('#score').selectOption('sig');
  await spanish.locator('.frontier-choices').getByRole('button', { name: 'mini', exact: true }).click();
  const timeOrigin = await spanish.evaluate(() => performance.timeOrigin);
  await pick(spanish, '#model-filter', 'nano');
  await spanish.keyboard.press('Escape');
  await pick(spanish, '#ui-language', 'es');
  assert.equal(await spanish.locator('#model-filter-list [data-value=nano]').getAttribute('aria-selected'), 'false');
  assert.equal(await spanish.locator('#model-key').getByRole('button', { name: 'nano', exact: true }).count(), 0);
  await spanish.getByRole('heading', { level: 1, name: 'Menos ruido. Más señal.' }).waitFor();
  const localizedUrl = new URL(spanish.url());
  // The language picker is at the top. Scrolling to it clears the old section
  // anchor, while the measurement selections remain in the shareable URL.
  assert.equal(localizedUrl.hash, '');
  assert.equal(localizedUrl.searchParams.get('section'), null);
  assert.equal(localizedUrl.searchParams.get('score'), 'sig');
  assert.equal(localizedUrl.searchParams.get('model'), 'mini');
  assert.equal(localizedUrl.searchParams.get('hide'), 'RNNoise,nano');
  assert.equal(localizedUrl.searchParams.get('condition'), 'keyboard');
  assert.equal(localizedUrl.searchParams.get('metric'), 'tradeoff');
  assert.equal(localizedUrl.searchParams.get('lang'), 'es');
  assert.equal(localizedUrl.searchParams.get('view'), 'lab');
  assert.equal(await spanish.evaluate(() => performance.timeOrigin), timeOrigin);
  assert.equal(await spanish.locator('html').getAttribute('lang'), 'es');
  assert.match(await spanish.title(), /^Laboratorio de reducción de ruido/);
  await spanish.getByRole('img', { name: 'Voz en inglés con ruido de ventilador durante las pausas' }).waitFor();
  assert.equal(await spanish.locator('#platform').inputValue(), 'reference');
  assert.equal(await spanish.getByLabel('Métrica de calidad').inputValue(), 'sig');
  assert.equal(await spanish.locator('.frontier-choices button[aria-pressed=true]').innerText(), 'mini');
  assert.equal(await spanish.locator('#score-source').textContent(), 'Publicado · 48 salas');
  assert.match(await spanish.locator('.frontier-readout').textContent(), /\d,\d{2} DNSMOS SIG/);
  assert.equal(await spanish.getByLabel('Condición de prueba').inputValue(), 'keyboard');
  assert.equal(await spanish.getByLabel('Métrica del gráfico').inputValue(), 'tradeoff');
  assert.equal(await spanish.locator('.plot-option').filter({ hasText: 'RNNoise' }).getAttribute('aria-pressed'), 'true');
  await spanish.getByRole('heading', { name: 'Velocidad frente a fidelidad de la voz' }).waitFor();
  await spanish.getByText('Mediciones exactas').click();
  assert.match(await spanish.getByRole('table', { name: 'Mediciones locales detalladas' }).innerText(), /\d,\d{4}/);
  assert.ok(await spanish.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow in Spanish');
  await checkA11y(spanish);
  const selectedDemo = await spanish.getByRole('link', { name: 'Escuchar mini' }).getAttribute('href');
  assert.equal(new URL(selectedDemo).searchParams.get('lang'), 'es');
  assert.equal(new URL(selectedDemo).searchParams.get('engine'), 'mini');
  const demoLink = spanish.getByRole('link', { name: 'Abrir la demostración de audio para escuchar' });
  const demoParams = new URL(await demoLink.getAttribute('href')).searchParams;
  assert.equal(demoParams.get('voice'), 'demo');
  assert.equal(demoParams.get('engine'), 'large');
  assert.equal(demoParams.get('lang'), 'es');
  await demoLink.click();
  await spanish.getByRole('button', { name: 'Reproducir original' }).waitFor();
  assert.equal(await spanish.getAttribute('#voice', 'data-value'), 'demo');
  await pick(spanish, '#ctl-backend', 'nano');
  await spanish.getByRole('link', { name: 'Comparar modelos' }).click();
  await spanish.getByRole('heading', { level: 1, name: 'Menos ruido. Más señal.' }).waitFor();
  assert.equal(new URL(spanish.url()).searchParams.get('lang'), 'es');
  assert.equal(await spanish.inputValue('#platform'), 'wasm');
  assert.match(await spanish.locator('.frontier-readout').innerText(), /^nano ·/);
  await spanish.locator('.listen-link').click();
  await spanish.waitForSelector('#ctl-backend');
  assert.equal(await spanish.getAttribute('#ctl-backend', 'data-value'), 'nano');
  assert.equal(await spanish.locator('html').getAttribute('lang'), 'es');
  await pick(spanish, '#ctl-backend', 'large');
  await spanish.getByRole('link', { name: 'Comparar modelos' }).click();
  await spanish.locator('.frontier-readout').waitFor();
  assert.equal(await spanish.inputValue('#platform'), 'wasm');
  assert.match(await spanish.locator('.frontier-readout').innerText(), /^large ·/);
  await spanish.close();

  const unsupported = await browser.newPage({ locale: 'pl-PL', reducedMotion: 'reduce' });
  monitor(unsupported);
  await unsupported.goto(base + 'comparison.html?lang=unsupported');
  await unsupported.getByRole('heading', { level: 1, name: 'Less noise. More signal.' }).waitFor();
  assert.equal(await unsupported.locator('html').getAttribute('lang'), 'en');
  await unsupported.close();

  assert.deepEqual(errors, []);
  console.log('Comparison browser checks passed: Pareto frontier, 5 measured engines, 13 metrics, 16 local views, chart scale and inset, keyboard, nested path, responsive widths, reduced motion, axe and live localization.');
} finally {
  await browser?.close();
  await new Promise(accept => server.close(accept));
}
