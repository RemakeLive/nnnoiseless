// A deterministic player clock, independent of encoding speed. Reuse identical
// stills and shared scenes across cuts in the same export batch.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { appendFile, readFile, rename, writeFile } from 'node:fs/promises';

import { srt, writeTracks, muxOptions } from './SubtitleExporter.mjs';

export async function exportVideo({ encoder = 'ffmpeg', browser, url, viewport, fps, rate, tmp, output, cache, frameKey, subs, names, srtOnly }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1.5 });
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  try {
    await page.goto(url);
    await page.waitForSelector('.film');
    const { duration, audio, captions, cues, tracks, voice } = await page.evaluate(async only => {
      const { captionTracks, captions, cues, voice } = document.querySelector('.controls').dataset;
      const timing = { duration: Number(document.querySelector('.controls input').max), voice, tracks: JSON.parse(captionTracks),
        captions: JSON.parse(captions), cues: JSON.parse(cues) };
      if (only) return timing;
      await document.fonts.ready;
      const blob = await (await fetch(document.querySelector('audio').src)).blob();
      const reader = new FileReader();
      const audio = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return { ...timing, audio };
    }, srtOnly);
    if (errors.length) throw errors[0];
    if (srtOnly) {
      await writeTracks(output, tracks, duration, rate);
      console.log('Saved', Object.keys(tracks).length, 'subtitle files for', output);
      return;
    }
    const frames = Math.ceil(duration * fps / rate);
    await writeFile(tmp + '/mix.wav', Buffer.from(audio, 'base64'));
    const files = subs === 'all' ? await writeTracks(tmp + '/track', tracks, duration, rate) : [];
    const capture = await page.context().newCDPSession(page);
    const clip = { ...viewport, x: 0, y: 0, scale: 1.5 };
    const screenshot = async (time, format) => {
      await page.evaluate(t => {
        const range = document.querySelector('.controls input');
        range.valueAsNumber = t;
        range.dispatchEvent(new Event('input'));
      }, time);
      const { data } = await capture.send('Page.captureScreenshot', {
        format, ...(format === 'jpeg' ? { quality: 97 } : {}), optimizeForSpeed: true, clip,
      });
      if (errors.length) throw errors[0];
      return Buffer.from(data, 'base64');
    };
    const cover = await screenshot(0, 'png');
    const width = cover.readUInt32BE(16), height = cover.readUInt32BE(20);
    if (width !== viewport.width * 1.5 || height !== viewport.height * 1.5) {
      throw Error('Unexpected capture size');
    }
    const shots = [];
    let scene = 0, caption = 0;
    for (let i = 0; i < frames; i++) {
      const t = i * rate / fps;
      if (t >= cues[scene + 1]?.start) scene++;
      if (t >= captions[caption + 1]?.start) caption++;
      const cue = cues[scene];
      const key = [cue.id, frameKey(cue, t - cue.start), files.length || subs === 'off' ? '' : captions[caption].text].join('|');
      let file = cache.get(key);
      if (!file) {
        file = cache.size + '.jpg';
        await writeFile(tmp + '/' + file, await screenshot(t, 'jpeg'));
        cache.set(key, file);
      }
      if (shots.at(-1)?.file === file) shots.at(-1).count++;
      else shots.push({ file, count: 1 });
      if (i % (10 * fps) === 0) console.log(output.split('/').at(-1), i + '/' + frames, cache.size, 'captures');
    }
    let movie;
    if (encoder === 'webcodecs') {
      try {
        movie = await encodeInPage(page, tmp, shots, { width, height, fps, frames, rate });
        console.log('WebCodecs encoded', shots.length, 'runs as H.264 + Opus (sidecar subtitles only)');
      } catch (error) {
        console.warn('WebCodecs export failed, falling back to ffmpeg:', error.message);
      }
    }
    if (!movie) {
      await encodeWithFfmpeg({ tmp, shots, fps, frames, rate, files, names, voice });
      movie = tmp + '/tour.mp4';
    }
    await rename(movie, output + '.mp4');
    for (const { path, code } of files) await rename(path, output + '.' + code + '.srt');
    if (!files.length) await writeFile(output + '.srt', srt(captions, duration, rate));
    await writeFile(output + '.png', cover);
    console.log('Saved', output + '.mp4');
  } finally {
    await page.close();
  }
}

async function encodeWithFfmpeg({ tmp, shots, fps, frames, rate, files, names, voice }) {
  // Explicit per-file time base prevents 25 Hz rounding on the concat demuxer.
  shots.push({ file: shots.at(-1).file, count: 1 });
  const manifest = shots.map(s => 'file ' + s.file + '\noption framerate ' + fps + '\nduration ' +
    (s.count / fps).toFixed(9) + '\n').join('');
  await writeFile(tmp + '/frames.txt', manifest);
  await promisify(execFile)('ffmpeg', [
    '-nostdin', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', tmp + '/frames.txt',
    '-i', tmp + '/mix.wav', ...muxOptions(files, names, voice),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
    '-vf', 'fps=' + fps + ',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-af', rate === 1 ? 'apad' : 'atempo=' + rate + ',apad', '-c:a', 'aac', '-b:a', '160k',
    '-t', String(frames / fps), '-movflags', '+faststart', tmp + '/tour.mp4',
  ]);
}

async function encodeInPage(page, tmp, shots, config) {
  // Keep partial writes separate so ffmpeg can always reuse the original inputs.
  const movie = tmp + '/webcodecs.mp4';
  await writeFile(movie, '');
  await page.exposeFunction('readShot', index => readFile(tmp + '/' + shots[index].file, 'base64'));
  await page.exposeFunction('writeMp4', chunk => appendFile(movie, Buffer.from(chunk, 'base64')));
  await page.evaluate(async options => {
    const { encode } = await import('/src/presentation/webcodecs-encoder.mjs');
    await encode(options, document.querySelector('audio').src, window.readShot, window.writeMp4);
  }, { ...config, counts: shots.map(shot => shot.count) });
  return movie;
}
