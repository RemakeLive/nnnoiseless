import { openPicker, pick } from './picker.mjs';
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
  await page.goto(base + '?engine=rnnoise');
  await page.waitForSelector('#download:enabled');
  assert.equal(await page.getAttribute('html', 'lang'), 'en');
  assert.equal(await page.getAttribute('#voice', 'data-value'), 'savannah');
  for (const path of ['?voice=es-mx', 'comparison.html?lang=zh-CN&engine=nano#frontier']) {
    await page.goto(base + path);
    await page.waitForSelector(path.startsWith('?') ? '#download:enabled' : '#platform');
    assert.equal(await page.getAttribute('#ui-language', 'data-value'), path.startsWith('?') ? 'en' : 'zh');
    assert.equal(await page.locator('#ui-language-list [role=option]').count(), Object.keys(registry).length);
    for (const [locale, { language }] of Object.entries(registry)) {
      await pick(page, '#ui-language', locale);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.getAttribute('html', 'lang'), locale);
      assert.equal(await page.getByRole('button', { name: language }).count(), 1);
      assert.equal(new URL(page.url()).searchParams.get('lang'), locale);
      if (path.startsWith('?')) {
        assert.equal(await page.getAttribute('#voice', 'data-value'), 'es-mx');
        assert.ok(await page.isEnabled('#download'));
        assert.equal(new URL(await page.getAttribute('.compare', 'href')).searchParams.get('lang'), locale);
      } else {
        assert.equal(await page.inputValue('#platform'), 'wasm');
        assert.equal(new URL(await page.getAttribute('.listen-link', 'href')).searchParams.get('lang'), locale);
      }
      for (const selector of path.startsWith('?') ? ['#voice', '#ctl-backend'] : ['#model-filter']) {
        const input = await openPicker(page, selector);
        assert.ok(await page.locator(selector + '-panel').evaluate(panel => {
          const box = panel.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
            panel.scrollWidth <= panel.clientWidth;
        }), selector + ' overflows in ' + locale);
        await input.press('Escape');
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) {
        errors.push(path + ' ' + locale + ' horizontal overflow');
      }
    }
  }
  await page.goto(base + '?lang=pt-br');
  await page.waitForSelector('#ui-language');
  assert.equal(await page.getAttribute('#ui-language', 'data-value'), 'pt-BR');
  await page.goto(base);
  await page.waitForSelector('#ui-language');
  assert.equal(await page.getAttribute('#ui-language', 'data-value'), 'de');
  assert.deepEqual(errors, []);
  console.log('All interface languages passed in the studio and dashboard.');
} finally {
  await browser?.close();
  await server.close();
}
