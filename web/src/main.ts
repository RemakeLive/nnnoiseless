// Browser demo entrypoint. Feature-specific behavior lives under `app/`.

import init, { activeIsa, version } from './pkg/nnnoiseless.js';
import './style.css';

import { initLibrary, loadClip, processClip } from './app/clip';
import { saveWav } from './app/download';
import { errorMessage } from './app/errors';
import { play, seek, stopPlayback } from './app/playback';
import { startMic, stopMic } from './app/microphone';
import { renderSettings, settings } from './app/settings';
import { state } from './app/state';
import { ui } from './app/ui';
import { drawWave } from './app/waveform';

async function main(): Promise<void> {
  renderSettings();

  await init();
  ui.status.textContent = 'ready';
  ui.status.classList.add('ok');
  ui.version.textContent = version();
  ui.isa.textContent = activeIsa();

  ui.demo.disabled = ui.file.disabled = ui.mic.disabled = false;
  initLibrary();
  ui.backend.addEventListener('change', () => {
    renderSettings();
    processClip();
    if (state.mic) {
      stopMic();
      ui.micError.textContent = 'Microphone stopped; restart it to change backend.';
      ui.micError.hidden = false;
    }
  });

  let modelRequest = 0;
  ui.hushModel.addEventListener('change', async () => {
    const file = ui.hushModel.files?.[0];
    if (!file) return;
    const id = ++modelRequest;
    if (state.mic) stopMic();
    ui.hushModel.value = '';
    state.hushModel = null;
    processClip();
    ui.hushModelInfo.textContent = 'loading…';
    try {
      const bytes = await file.arrayBuffer();
      if (id !== modelRequest) return;
      state.hushModel = new Uint8Array(bytes);
      ui.hushModelInfo.textContent = `Hush ${(state.hushModel.byteLength / 1_000_000).toFixed(1)} MB`;
      processClip();
    } catch (err: unknown) {
      if (id !== modelRequest) return;
      state.hushModel = null;
      ui.hushModelInfo.textContent = 'load failed';
      ui.clipInfo.textContent = `could not load Hush model: ${errorMessage(err)}`;
    }
  });

  for (const control of [ui.attenuation, ui.vad, ui.lookahead]) {
    control.addEventListener('input', () => {
      renderSettings();
      processClip();
      if (state.mic) {
        const current = settings();
        state.mic.node.port.postMessage({
          type: 'attenuation',
          value: current.attenuationDb,
        });
        state.mic.node.port.postMessage({
          type: 'vadThreshold',
          value: current.vadThreshold,
        });
      }
    });
  }

  ui.file.addEventListener('change', () => {
    const file = ui.file.files?.[0];
    ui.file.value = '';
    if (file) void loadClip(file);
  });
  ui.playBefore.onclick = () => void play(ui.playBefore);
  ui.playAfter.onclick = () => void play(ui.playAfter);
  ui.download.onclick = saveWav;
  ui.seek.oninput = () => seek(Number(ui.seek.value));
  document.getElementById('rewind')!.onclick = () => seek(0);
  document.getElementById('reset')!.onclick = () => {
    for (const control of [ui.attenuation, ui.vad, ui.lookahead]) control.value = '0';
    ui.attenuation.dispatchEvent(new Event('input'));
  };
  for (const canvas of [ui.waveBefore, ui.waveAfter]) {
    canvas.onclick = (event) => seek(event.offsetX / canvas.clientWidth * Number(ui.seek.max));
  }
  ui.mic.addEventListener('click', () => {
    if (state.mic) stopMic();
    else {
      stopPlayback();
      void startMic();
    }
  });
  ui.bypass.addEventListener('change', () => {
    state.mic?.node.port.postMessage({ type: 'bypass', value: ui.bypass.checked });
  });

  window.addEventListener('resize', () => {
    if (state.clip) drawWave(ui.waveBefore, state.clip.samples, 'before');
    if (state.denoised) drawWave(ui.waveAfter, state.denoised, 'after');
  });
}

main().catch((err: unknown) => {
  ui.status.textContent = `failed: ${errorMessage(err)}`;
  ui.status.classList.add('bad');
});
