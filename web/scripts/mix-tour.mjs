// Use the same field recordings, timing and speech calibration as the studio.
import { execFileSync } from 'node:child_process';
import { buffer } from 'node:stream/consumers';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, logLevel: 'silent',
  server: { middlewareMode: true, hmr: false, watch: null } });
try {
  const { assets, recordedNoise, renderScene, rate } = await server.ssrLoadModule('/src/app/scenes.ts');
  const options = scene => ({ scene, renderer: 'recorded', snr: 6, seed: 731 });
  const bank = {};
  function load(scene) {
    for (const id of assets(options(scene))) {
      if (bank[id]) continue;
      const file = 'public/noise/' + id + '.flac';
      const bytes = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ar', String(rate), '-ac', '1', '-f', 'f32le', '-'],
        { maxBuffer: 4 * 1024 * 1024 });
      bank[id] = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
    }
  }

  if (process.argv.includes('--beds')) {
    const { backgrounds } = await server.ssrLoadModule('/src/tour/editions.ts');
    const reel = new Float32Array(rate * backgrounds.length);
    for (const [i, scene] of backgrounds.entries()) {
      load(scene);
      // Center the short excerpt on the actual pass-by, past the quiet lead-in.
      const start = scene === 'traffic' ? Math.round(.96 * rate) : 0;
      const x = recordedNoise(start + rate, options(scene), bank).subarray(start);
      const rms = Math.sqrt(x.reduce((sum, value) => sum + value ** 2, 0) / x.length);
      const peak = x.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
      const gain = Math.min(.82 / peak, (scene === 'fan' ? .068 : .05) / rms);
      for (let j = 0; j < rate; j++) {
        const edge = Math.min(j, rate - 1 - j, 1440) / 1440;
        reel[i * rate + j] = x[j] * gain * (.5 - .5 * Math.cos(Math.PI * edge));
      }
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', '-',
      '-sample_fmt', 's16', '-compression_level', '8', 'public/tour/design/ambience.flac'], { input: reel });
  } else {
    const bytes = await buffer(process.stdin);
    const clean = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
    load('fan');
    const { samples, achieved, noise, noiseGain } = renderScene(clean, options('fan'), bank);
    if (Math.abs(achieved - 6) > .001) throw Error('Unexpected fan level');
    if (process.argv.includes('--fixed-fan')) {
      // Calibrate each voice against the same recorded fan at -35.5 dBFS RMS.
      const rms = Math.sqrt(noise.reduce((sum, v) => sum + v*v, 0) / noise.length);
      const gain = 10 ** (-35.5 / 20) / rms;
      for (let i = 0; i < clean.length; i++) samples[i] = (clean[i] / noiseGain + noise[i]) * gain;
    }
    process.stdout.write(Buffer.from(samples.buffer));
  }
} finally {
  await server.close();
}
