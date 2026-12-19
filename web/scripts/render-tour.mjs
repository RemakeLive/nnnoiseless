import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { exportVideo } from '../src/presentation/VideoExporter.mjs';

const { positionals, values } = parseArgs({ allowPositionals: true, options: {
  output: { type: 'string' }, cut: { type: 'string', default: 'main' }, lang: { type: 'string', default: 'en' },
  sub: { type: 'string', default: 'all' }, 'srt-only': { type: 'boolean' }, 'no-music': { type: 'boolean' },
  encoder: { type: 'string', default: 'ffmpeg' },
  fps: { type: 'string', default: '30' }, speed: { type: 'string', default: '1' },
} });
const format = positionals[0] ?? 'both';
const fps = Number(values.fps), rate = Number(values.speed);
if (positionals.length > 1 || !['wide', 'vertical', 'auto', 'both'].includes(format)) throw Error('Use wide, vertical, auto or both');
if (!['es', 'en', 'both'].includes(values.lang)) throw Error('Use --lang=es, en or both');
if (!['ffmpeg', 'webcodecs'].includes(values.encoder)) throw Error('Use --encoder=ffmpeg or webcodecs');
if (![30, 60].includes(fps)) throw Error('Use --fps=30 or 60');

const output = values.output ? resolve(values.output) + sep : fileURLToPath(new URL('../exports/', import.meta.url));
await mkdir(output, { recursive: true });
const tmp = await mkdtemp(output + '.render-');
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
  // The page imports the encoder after capture. Avoid a late Vite reload.
  optimizeDeps: values.encoder === 'webcodecs' ? { include: ['mediabunny'] } : undefined,
});
let browser;
try {
  await server.listen();
  const { editions, rates, frameKey } = await server.ssrLoadModule('/src/tour/editions.ts');
  if (!rates.includes(rate)) throw Error('Use --speed=' + rates.join(', '));
  const { subtitleCodes, subtitleNames: names } = await server.ssrLoadModule('/src/tour/subtitles.ts');
  if (!['all', 'off', 'voice', ...subtitleCodes].includes(values.sub)) throw Error('Unknown subtitle language');
  const srtOnly = values['srt-only'] ?? false;
  const cuts = values.cut === 'all' ? ['main', 'reel', 'short', 'tech', 'samples'] : values.cut.split(',');
  if (!cuts.every(id => editions.includes(id))) throw Error('Unknown cut');
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  for (const lang of values.lang === 'both' ? ['es', 'en'] : [values.lang]) {
    for (const tour of srtOnly ? ['wide'] : format === 'both' || format === 'auto' ? ['wide', 'vertical'] : [format]) {
      const viewport = tour === 'vertical' ? { width: 720, height: 1280 } : { width: 1280, height: 720 };
      const cache = new Map();
      for (const cut of cuts) {
        if (!srtOnly && format === 'auto' && (tour === 'vertical') !== ['short', 'reel', 'samples'].includes(cut)) continue;
        const subs = values.sub === 'voice' ? lang : values.sub;
        const search = new URLSearchParams({ tour, cut, lang, voice: lang, sub: subs === 'all' ? 'off' : subs, render: '1' });
        if (values['no-music'] || srtOnly) search.set('music', 'off');
        const url = server.resolvedUrls.local[0] + 'comparison.html?' + search;
        const name = ['nnnoiseless', lang, cut, !srtOnly && tour,
          !srtOnly && subs !== lang && 'cc-' + subs, !srtOnly && values['no-music'] && 'dry',
          !srtOnly && fps === 60 && '60fps', rate !== 1 && rate + 'x'].filter(Boolean).join('-');
        await exportVideo({ encoder: values.encoder, browser, url, viewport, fps, rate, tmp, output: output + name, cache, subs, names, srtOnly,
          // The model counter in the short selection differs from the ten-model set.
          frameKey: (cue, t) => (cue.id.startsWith('hear-') && ['main', 'loop'].includes(cut) ? 'three-' : '') + frameKey(cue, t) });
      }
    }
  }
} finally {
  await browser?.close();
  await server.close();
  await rm(tmp, { recursive: true, force: true });
}
