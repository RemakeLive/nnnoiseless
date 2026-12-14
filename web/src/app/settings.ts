import type { Backend, Settings } from './types';
import { presets } from './models';
import { el, ui } from './ui';

export function initSettings() {
  const group = el<HTMLOptGroupElement>('enhancers');
  for (const preset of Object.keys(presets)) {
    group.append(new Option('FastEnhancer · ' + preset + (preset === 'tono9' ? ' ★' : ''), preset));
  }
  const engine = new URLSearchParams(location.search).get('engine');
  if (engine && Array.from(ui.backend.options).some(o => o.value === engine)) ui.backend.value = engine;
  renderSettings();
}

export function settings(): Settings {
  return {
    backend: ui.backend.value as Backend,
    attenuationDb: Number(ui.attenuation.value),
    vadThreshold: Number(ui.vad.value),
    lookahead: Number(ui.lookahead.value),
  };
}

export function renderSettings(): void {
  const { backend, attenuationDb, vadThreshold, lookahead } = settings();
  const rnnoise = backend === 'rnnoise';
  const hush = backend === 'hush';
  ui.modelCard.hidden = rnnoise;
  ui.modelSpecs.hidden = hush;
  ui.meterLabel.textContent = rnnoise ? 'Speech estimate' : hush ? 'Signal quality' : 'Output peak';
  if (backend !== 'rnnoise') {
    ui.modelName.textContent = hush ? 'Hush · 16 kHz' : 'FastEnhancer · ' + backend;
    ui.modelDescription.textContent = backend === 'hush'
      ? 'Hush loads automatically and processes speech at 16 kHz. Files are converted back to 48 kHz for playback.'
      : presets[backend];
  }
  el('reset').hidden = !rnnoise && !hush;
  for (const control of [ui.attenuation, ui.vad, ui.lookahead]) {
    control.disabled = !rnnoise && !(hush && control === ui.attenuation);
    control.closest<HTMLElement>('.field')!.hidden = control.disabled;
    control.style.setProperty('--level', Number(control.value) / Number(control.max) * 100 + '%');
  }
  ui.attenuationOut.textContent = attenuationDb > 0 ? attenuationDb + ' dB' : 'off';
  ui.vadOut.textContent = vadThreshold > 0 ? vadThreshold.toFixed(2) : 'off';
  ui.lookaheadOut.textContent = lookahead + (lookahead === 1 ? ' frame' : ' frames');
}
