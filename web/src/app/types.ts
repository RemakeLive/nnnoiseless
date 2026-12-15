import type { Preset } from './models';

export type Clip = {
  monitorGain?: number;
  samples: Float32Array;
  sampleRate: number;
};

export type Backend = 'rnnoise' | 'hush' | 'voice-isolator' | Preset;

export type Settings = {
  backend: Backend;
  attenuationDb: number;
  vadThreshold: number;
  lookahead: number;
};
