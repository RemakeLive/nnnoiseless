// Rebuild the backing track offline. The browser player only downloads the
// rendered FLAC, never the sampler, upstream instruments or rendering code.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const cache = '../.cache/tour-score/';
const manifest = JSON.parse(await readFile('scripts/score-sources.json', 'utf8'));
const rate = 48000;
await mkdir(cache, { recursive: true });
const samples = {};
for (const [id, { path, sha256 }] of Object.entries(manifest.samples)) {
  const file = cache + id + '.wav';
  let data;
  try { data = await readFile(file); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const uri = 'https://raw.githubusercontent.com/sgossner/VCSL/' + manifest.revision + '/' +
      path.split('/').map(encodeURIComponent).join('/');
    const response = await fetch(uri);
    if (!response.ok) throw Error(uri + ' ' + response.status);
    data = Buffer.from(await response.arrayBuffer());
  }
  if (createHash('sha256').update(data).digest('hex') !== sha256) throw Error('Unexpected sample ' + id);
  await writeFile(file, data);
  // The shaker mics include handling noise below the audible rattle.
  const hp = ['brush', 'shake'].includes(id) ? 850 : 45;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-t', '4', '-ar', String(rate), '-ac', '1',
    '-af', 'highpass=f=' + hp, '-f', 'f32le', '-']);
  samples[id] = raw.toString('base64');
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ path: 'node_modules/tone/build/Tone.js' });
  const base64 = await page.evaluate(async ({ samples, rate }) => {
    const T = window.Tone;
    const bars = 16, seconds = bars * 2;
    const mix = await T.Offline(() => {
      function sound(id) {
        const floats = new Float32Array(Uint8Array.from(atob(samples[id]), c => c.charCodeAt(0)).buffer);
        const peak = floats.reduce((p, x) => Math.max(p, Math.abs(x)), 0);
        return T.ToneAudioBuffer.fromArray(floats.map(x => x / peak));
      }
      const bus = new T.Filter({ frequency: 7600, type: 'lowpass', rolloff: -12 }).toDestination();
      const keys = new T.Sampler({ urls: { C3: sound('keysLow'), C4: sound('keysMid'), C5: sound('keysHigh') },
        attack: .006, release: .65, curve: 'linear' }).connect(bus);
      const echo = new T.FeedbackDelay({ delayTime: .375, feedback: .19, wet: .17 }).connect(bus);
      const vibes = new T.Sampler({ urls: { D5: sound('bell') }, attack: .01, release: .54 }).connect(echo);
      const kit = new T.Sampler({ urls: { C2: sound('palm'), D2: sound('rim'), E2: sound('brush'), F2: sound('shake') },
        attack: .003, release: .06 }).connect(bus);

      // Four-bar question and answer, with sparse offbeats behind the narrator.
      const chords = [
        ['F2','A3','E4','G4'], ['F2','C4','E4','A4'], ['E2','G3','D4','B4'], ['A2','G3','C4','E4'],
        ['D2','A3','C4','F4'], ['G2','B3','E4','A4'], ['C3','G3','B3','E4'], ['C3','G3','D4','E4'],
      ];
      const melody = [
        [0, .73, 'C5'], [1, .26, 'A4'], [3, 1.24, 'G4'], [4, .76, 'A4'], [6, .26, 'E4'],
        [8, .73, 'E5'], [9, .24, 'D5'], [9, 1.24, 'C5'], [11, .25, 'G4'], [14, .73, 'E4'],
      ];
      for (let i = 0; i < bars; i++) {
        const at = i * 2;
        const [bass, ...voicing] = chords[i % chords.length];
        keys.triggerAttackRelease(bass, 1.32, at + .04, .49);
        voicing.forEach((note, j) => {
          const strum = i % 4 === 3 ? .28 : .06;
          keys.triggerAttackRelease(note, 1.1 + j * .1, at + strum + j * .018, [.23, .19, .16][j]);
        });
        if (i % 4 === 1) keys.triggerAttackRelease(voicing[1], .26, at + 1.61, .13);
        if (i < 2 || i === 7 || i === 15) continue;
        kit.triggerAttackRelease('C2', .34, at + .018, .25);
        kit.triggerAttackRelease('D2', .13, at + 1.014, .083);
        kit.triggerAttackRelease('E2', .18, at + .164, .057);
        kit.triggerAttackRelease('F2', .18, at + .69, .071);
        if (i % 2) kit.triggerAttackRelease('E2', .18, at + 1.64, .05);
      }
      for (const [bar, offset, note] of melody) vibes.triggerAttackRelease(note, .52, bar * 2 + offset, .106);
    }, seconds + 4, 1, rate);
    // Fold instrument releases into the head for a continuous loop.
    const raw = mix.getChannelData(0);
    const loop = raw.slice(0, seconds * rate);
    for (let i = loop.length; i < raw.length; i++) loop[i - loop.length] += raw[i];
    const peak = loop.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
    if (!(peak > 0)) throw Error('Invalid mix');
    const pcm = new Int16Array(loop.length);
    for (let i = 0; i < pcm.length; i++) pcm[i] = Math.round(loop[i] * 27500 / peak);
    let str = '';
    const bytes = new Uint8Array(pcm.buffer);
    for (let i = 0; i < bytes.length; i += 16384) str += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(str);
  }, { samples, rate });
  await mkdir('public/tour/design', { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-',
    '-compression_level', '8', 'public/tour/design/score.flac'], { input: Buffer.from(base64, 'base64') });
} finally {
  await browser.close();
}
