// Loaded only by the Vite render page. All timestamps derive from absolute
// frame/sample indices so fractional microseconds never accumulate.
import {
  BufferTarget, EncodedAudioPacketSource, EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, Output,
} from 'mediabunny';

const sampleRate = 48000;
const packetSamples = 960; // 20 ms Opus
const micros = (index, frequency) => Math.round(index * 1e6 / frequency);

async function bounded(operation, label, ms = 7000) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error(label + ' timed out')), ms);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

// Wait for output with a bounded queue. Only flush at end of stream:
// intermediate Opus flushes insert extra padding packets.
async function encodeTrack(Encoder, config, inputs, source, timing) {
  let failure, wake;
  const chunks = [];
  const encoder = new Encoder({
    output: (chunk, meta) => { chunks.push({ chunk, meta }); wake?.(); },
    error: error => { failure = error; wake?.(); },
  });
  let submitted = 0, written = 0;
  async function drain() {
    if (!chunks.length && !failure) {
      await bounded(new Promise(resolve => { wake = resolve; }), config.codec + ' chunk');
      wake = undefined;
    }
    if (failure) throw failure;
    for (const { chunk, meta } of chunks) {
      const times = timing(chunk, written);
      if (!times) continue;
      await source.add(EncodedPacket.fromEncodedChunk(chunk).clone(times), meta);
      written++;
    }
    chunks.length = 0;
  }
  try {
    encoder.configure(config);
    for await (const [input, options] of inputs) {
      try {
        if (failure) throw failure;
        encoder.encode(input, options);
      } finally {
        input.close();
      }
      submitted++;
      if (submitted - written >= 8) await drain();
    }
    await bounded(encoder.flush(), config.codec + ' flush');
    if (chunks.length || failure) await drain();
    if (written !== submitted) throw Error(config.codec + ' incomplete output');
    source.close();
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
}

async function* pictures({ counts, fps }, readShot, durations) {
  let frame = 0, nextKey = 0;
  for (const [index, count] of counts.entries()) {
    const jpeg = Uint8Array.fromBase64(await readShot(index));
    const bitmap = await createImageBitmap(new Blob([jpeg], { type: 'image/jpeg' }));
    const timestamp = micros(frame, fps);
    const duration = micros(frame + count, fps) - timestamp;
    durations.set(timestamp, count / fps);
    const keyFrame = frame >= nextKey;
    if (keyFrame) nextKey = frame + 2 * fps;
    frame += count;
    try {
      yield [new VideoFrame(bitmap, { timestamp, duration }), { keyFrame }];
    } finally {
      bitmap.close();
    }
  }
}

async function* sound(url, rate, samples) {
  // The WAV is at normal speed. Offline rendering resamples and upmixes
  // mono to stereo, padding the frame-rounded tail with silence.
  const context = new OfflineAudioContext(2, samples, sampleRate);
  const source = context.createBufferSource();
  source.buffer = await context.decodeAudioData(await (await fetch(url)).arrayBuffer());
  source.playbackRate.value = rate;
  source.connect(context.destination);
  source.start();
  const mix = await context.startRendering();
  for (let start = 0; start < samples; start += packetSamples) {
    const data = new Float32Array(2 * packetSamples);
    mix.copyFromChannel(data.subarray(0, packetSamples), 0, start);
    mix.copyFromChannel(data.subarray(packetSamples), 1, start);
    yield [new AudioData({ format: 'f32-planar', sampleRate, numberOfChannels: 2,
      numberOfFrames: packetSamples, timestamp: micros(start, sampleRate), data })];
  }
}

export async function encode(options, audioUrl, readShot, writeMp4) {
  const { width, height, fps, frames, rate } = options;
  // 0.1 bits per pixel-frame: 6.2 Mbps at 1080p30, scaling with the actual
  // viewport instead of a hardcoded target.
  const bitrate = Math.round(width * height * fps * 0.1);
  const videoConfig = { codec: 'avc1.640028', width, height, framerate: fps, bitrate,
    hardwareAcceleration: 'prefer-software', avc: { format: 'avc' } };
  const audioConfig = { codec: 'opus', sampleRate, numberOfChannels: 2, bitrate: 160_000,
    opus: { frameDuration: 20000 } };
  for (const [Encoder, config] of [[VideoEncoder, videoConfig], [AudioEncoder, audioConfig]]) {
    const result = await bounded(Encoder.isConfigSupported(config), config.codec + ' probe');
    if (!result.supported) throw Error(config.codec + ' unsupported');
  }

  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const video = new EncodedVideoPacketSource('avc');
  const audio = new EncodedAudioPacketSource('opus');
  output.addVideoTrack(video, { frameRate: fps });
  output.addAudioTrack(audio);
  await output.start();

  const durations = new Map();
  await encodeTrack(VideoEncoder, videoConfig, pictures(options, readShot, durations), video, chunk => {
    const duration = durations.get(chunk.timestamp);
    if (!duration) throw Error('Unexpected video timestamp');
    durations.delete(chunk.timestamp);
    return { timestamp: chunk.timestamp / 1e6, duration };
  });

  const samples = frames * sampleRate / fps;
  await encodeTrack(AudioEncoder, audioConfig, sound(audioUrl, rate, samples), audio, (_, index) => {
    // Opus may emit an extra packet on flush. Trim to the video clock.
    const start = index * packetSamples;
    if (start >= samples) return;
    return { timestamp: start / sampleRate, duration: Math.min(samples - start, packetSamples) / sampleRate };
  });
  await output.finalize();
  const bytes = new Uint8Array(target.buffer);
  for (let offset = 0; offset < bytes.length; offset += 512 * 1024) {
    await writeMp4(bytes.subarray(offset, offset + 512 * 1024).toBase64());
  }
}
