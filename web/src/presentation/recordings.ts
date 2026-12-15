import names from '../tour/tracks.json';

export async function decodeTake(context: BaseAudioContext, lang: string, id: string, signal: AbortSignal) {
  const path = 'tour/' + lang + '/' + id + '.flac';
  const response = await fetch(new URL(path, document.baseURI), { signal });
  if (!response.ok) throw new Error(path);
  const buffer = await context.decodeAudioData(await response.arrayBuffer());
  signal.throwIfAborted();
  return buffer.getChannelData(0);
}

export function splitReel(reel: Float32Array, length: number) {
  if (reel.length !== names.length * length) throw new Error('Mismatched listening reel');
  return Object.fromEntries(names.map((name, i) => [name, reel.subarray(i * length, (i + 1) * length)]));
}
