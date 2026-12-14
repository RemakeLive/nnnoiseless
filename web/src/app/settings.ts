import { reactive } from 'vue';
import { presets } from './models';
import type { Backend, Settings } from './types';

function isBackend(value: string | null): value is Backend {
  return value === 'rnnoise' || value === 'hush' || presets.some(preset => preset === value);
}

export function useSettings() {
  const requested = new URLSearchParams(location.search).get('engine');
  const settings = reactive<Settings>({
    backend: isBackend(requested) ? requested : 'rnnoise',
    attenuationDb: 0,
    vadThreshold: 0,
    lookahead: 0,
  });

  function resetSettings() {
    settings.attenuationDb = settings.vadThreshold = settings.lookahead = 0;
  }

  return { settings, resetSettings };
}
