// Export only the rendered peak data. The research page needs no audio or WASM.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', open: false } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto(new URL('index.html?voice=demo&engine=large', server.resolvedUrls.local[0]).href);
  await page.waitForSelector('#download:enabled');
  const target = new URL('../public/preview/', import.meta.url);
  await mkdir(target, { recursive: true });
  for (const track of ['before', 'after']) {
    const png = await page.locator('#wave-' + track).evaluate(canvas => canvas.toDataURL('image/png'));
    await writeFile(new URL(track + '.png', target), Buffer.from(png.split(',')[1], 'base64'));
  }
} finally {
  await browser?.close();
  await server.close();
}
