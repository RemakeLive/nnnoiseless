// Capture the same live component as the interactive dashboard, with its local fonts.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1160, height: 840 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto(new URL('comparison.html', server.resolvedUrls.local[0]).href);
  await page.locator('#research-figure .pareto').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#research-figure').screenshot({
    path: fileURLToPath(new URL('../../docs/assets/model-comparison.png', import.meta.url)),
    animations: 'disabled',
  });
} finally {
  await browser?.close();
  await server.close();
}
