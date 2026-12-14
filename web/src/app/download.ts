import type { Clip } from './types';

export function encodeWav({ samples, sampleRate }: Clip) {
  const data = new DataView(new ArrayBuffer(44 + samples.length * 2));
  function tag(at: number, value: string) {
    for (let i = 0; i < value.length; i++) data.setUint8(at + i, value.charCodeAt(i));
  }
  tag(0, 'RIFF');
  data.setUint32(4, data.byteLength - 8, true);
  tag(8, 'WAVEfmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true); // PCM
  data.setUint16(22, 1, true); // mono
  data.setUint32(24, sampleRate, true);
  data.setUint32(28, sampleRate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tag(36, 'data');
  data.setUint32(40, data.byteLength - 44, true);
  samples.forEach((sample, i) => {
    data.setInt16(44 + i * 2, Math.min(32767, Math.max(-32768, Math.round(sample * 32768))), true);
  });
  return new Blob([data], { type: 'audio/wav' });
}

export function saveWav(clip: Clip, denoised: Float32Array, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(encodeWav({ samples: denoised, sampleRate: clip.sampleRate }));
  link.download = name.replace(/\.[^.]*$/, '') + '-denoised.wav';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
