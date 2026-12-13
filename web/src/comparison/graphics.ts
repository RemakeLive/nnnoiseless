import { mount } from './ui';

export function drawIllustrativeSignal(): void {
  const names = ['noisy-signal', 'filtered-signal'];
  for (const [series, name] of names.entries()) {
    // Deterministic display illustration only. These are not audio samples or inference.
    const d = Array.from({ length: 361 }, (_, i) => {
      const t = i / 360;
      const envelope = [0.19, 0.43, 0.67, 0.82].reduce(
        (sum, center, syllable) => sum + Math.exp(-((t - center) ** 2) / [0.003, 0.004, 0.0014, 0.002][syllable]), 0,
      );
      const voice = envelope * (Math.sin(t * 377) * 14 + Math.sin(t * 892) * 7 + Math.sin(t * 1479) * 3);
      const noise = Math.sin(t * 541 + 0.4) * 4 + Math.sin(t * 1987) * 3 + Math.sin(t * 2839 + 0.3) * 3;
      const signal = voice + noise * (series === 0 ? 1 : 0.08);
      return (i === 0 ? 'M' : 'L') + (t * 540).toFixed(1) + ' ' + (38 + signal).toFixed(1);
    }).join(' ');
    mount(name).setAttribute('d', d);
  }
}
