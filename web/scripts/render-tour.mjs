// Render from the same timeline as the interactive tour. A slow machine can
// take longer than real time without losing a frame or drifting from the audio.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const format = process.argv[2] ?? 'both';
if (!['wide', 'vertical', 'both'].includes(format)) throw Error('Expected wide, vertical or both');
const fps = 30;
const output = fileURLToPath(new URL('../exports/', import.meta.url));
await mkdir(output, { recursive: true });
const tmp = await mkdtemp(output + '.render-');
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null } });
let browser;

function stamp(time) {
  return new Date(Math.round(time * 1000)).toISOString().slice(11, 23).replace('.', ',');
}

async function render(layout) {
  const vertical = layout === 'vertical';
  const viewport = vertical ? { width: 720, height: 1280 } : { width: 1280, height: 720 };
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 1.5, locale: 'en-US',
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto(server.resolvedUrls.local[0] + 'comparison.html?tour=' + layout + '&render=1');
  await page.waitForSelector('.film');
  const { duration, audio, captions } = await page.evaluate(async () => {
    await document.fonts.ready;
    const blob = await (await fetch(document.querySelector('audio').src)).blob();
    const reader = new FileReader();
    const audio = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return { duration: Number(document.querySelector('.controls input').max), audio,
      captions: JSON.parse(document.querySelector('.controls').dataset.captions) };
  });
  const frames = Math.ceil(duration * fps);
  await writeFile(tmp + '/mix.wav', Buffer.from(audio, 'base64'));
  const srt = captions.map(({ start, text }, i) =>
    (i + 1) + '\n' + stamp(start) + ' --> ' + stamp(captions[i + 1]?.start ?? duration) + '\n' + text + '\n').join('\n');
  await writeFile(tmp + '/tour.srt', srt);
  const capture = await page.context().newCDPSession(page);
  // CDP reports CSS-sized images unless its own clip scale is explicit.
  const clip = { ...viewport, x: 0, y: 0, scale: 1.5 };
  const check = await capture.send('Page.captureScreenshot', { format: 'png', clip });
  const cover = Buffer.from(check.data, 'base64');
  if (cover.readUInt32BE(16) !== viewport.width * 1.5 || cover.readUInt32BE(20) !== viewport.height * 1.5) {
    throw Error('Unexpected capture size');
  }
  const encoder = spawn('ffmpeg', [
    '-loglevel', 'error', '-nostdin', '-f', 'image2pipe', '-framerate', String(fps), '-i', 'pipe:0',
    '-i', tmp + '/mix.wav', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k',
    '-movflags', '+faststart', tmp + '/tour.mp4',
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  encoder.stdin.on('error', error => errors.push(error));
  const done = once(encoder, 'close').catch(error => { errors.push(error); });
  try {
    for (let i = 0; i < frames; i++) {
      if (errors.length) throw errors[0];
      if (i % (5 * fps) === 0) console.log(layout, i + '/' + frames);
      await page.evaluate(t => {
        const range = document.querySelector('.controls input');
        range.valueAsNumber = t;
        range.dispatchEvent(new Event('input'));
      }, i / fps);
      const { data } = await capture.send('Page.captureScreenshot', { format: 'jpeg', quality: 98, optimizeForSpeed: true, clip });
      if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain');
    }
    encoder.stdin.end();
    const [status] = await done ?? [];
    if (errors.length || status !== 0) throw errors[0] ?? Error('FFmpeg exited with status ' + status);
    const dest = output + 'nnnoiseless-' + layout;
    await rename(tmp + '/tour.mp4', dest + '.mp4');
    await rename(tmp + '/tour.srt', dest + '.srt');
    await writeFile(dest + '.png', cover);
    console.log('Saved', dest + '.mp4');
  } finally {
    if (encoder.exitCode === null) encoder.kill();
    await page.close();
  }
}

try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  for (const layout of format === 'both' ? ['wide', 'vertical'] : [format]) await render(layout);
} finally {
  await browser?.close();
  await server.close();
  await rm(tmp, { recursive: true, force: true });
}
