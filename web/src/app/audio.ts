import { state } from './state';

export function audioContext(): AudioContext {
  if (!state.audioCtx || state.audioCtx.state === 'closed') {
    state.audioCtx = new AudioContext();
  }
  return state.audioCtx;
}
