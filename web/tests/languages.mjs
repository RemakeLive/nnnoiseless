import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const registry = JSON.parse(await readFile(new URL('../src/locales/languages.json', import.meta.url)));
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ locale: 'pt-BR', reducedMotion: 'reduce', viewport: { width: 320, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.text().includes('[intlify]')) errors.push(msg.text()); });
  const base = server.resolvedUrls.local[0];
  for (const path of ['?voice=es-mx', 'comparison.html?lang=zh-CN&engine=hush#frontier']) {
    await page.goto(base + path);
    await page.waitForSelector(path.startsWith('?') ? '#download:enabled' : '#platform');
    assert.equal(await page.inputValue('#ui-language'), path.startsWith('?') ? 'pt-BR' : 'zh');
    assert.equal(await page.locator('#ui-language option').count(), Object.keys(registry).length);
    for (const [locale, { language }] of Object.entries(registry)) {
      await page.selectOption('#ui-language', locale);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.getAttribute('html', 'lang'), locale);
      assert.equal(await page.getAttribute('#ui-language', 'aria-label'), language);
      assert.equal(new URL(page.url()).searchParams.get('lang'), locale);
      if (path.startsWith('?')) {
        assert.equal(await page.inputValue('#voice'), 'es-mx');
        assert.ok(await page.isEnabled('#download'));
        assert.equal(new URL(await page.getAttribute('.compare', 'href')).searchParams.get('lang'), locale);
      } else {
        assert.equal(await page.inputValue('#platform'), 'wasm');
        assert.equal(new URL(await page.getAttribute('.listen-link', 'href')).searchParams.get('lang'), locale);
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
        errors.push(path + ' ' + locale + ' horizontal overflow');
      }
    }
  }
  await page.goto(base + '?lang=pt-br');
  await page.waitForSelector('#ui-language');
  assert.equal(await page.inputValue('#ui-language'), 'pt-BR');
  await page.goto(base);
  await page.waitForSelector('#ui-language');
  assert.equal(await page.inputValue('#ui-language'), 'de');
  assert.deepEqual(errors, []);
  console.log('All interface languages passed in the studio and dashboard.');
} finally {
  await browser?.close();
  await server.close();
}
