export type Cue = { id: string; start: number; duration: number };
export type Caption = { start: number; text: string };

export function timeline(ids: string[], duration: (id: string) => number) {
  let end = 0;
  const cues = ids.map(id => {
    const start = end;
    const seconds = duration(id);
    if (!(seconds > 0)) throw new Error('Missing duration for ' + id);
    end += seconds;
    return { id, start, duration: seconds };
  });
  return { cues, duration: end };
}

export function active<T extends { start: number }>(items: T[], time: number) {
  for (let i = items.length - 1; i >= 0; i--) if (items[i].start <= time) return items[i];
  return items[0];
}

// Prefer a short pause near the expected word boundary, even in fast narration.
export function captionBreak(audio: Float32Array, rate: number, fraction: number) {
  const center = audio.length * fraction;
  const block = Math.round(.04 * rate);
  let best = Infinity, position = center;
  for (let i = Math.max(block, Math.round(center - .65 * rate));
    i < Math.min(audio.length - block, center + .65 * rate); i += Math.round(.01 * rate)) {
    let energy = 0;
    for (let j = i - block; j < i + block; j++) energy += audio[j] ** 2;
    const cost = Math.log(energy + .0001) + ((i - center) / (.26 * rate)) ** 2;
    if (cost < best) { best = cost; position = i; }
  }
  return position / rate;
}
