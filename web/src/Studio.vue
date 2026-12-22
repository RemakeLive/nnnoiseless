<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, watchEffect } from 'vue';
import { datasets, studioEngine, speed } from './comparison/platforms';
import LanguagePicker from './LanguagePicker.vue';
import LabBrand from './LabBrand.vue';
import TransportMeter from './app/TransportMeter.vue';
import Waveform from './app/Waveform.vue';
import { useClip } from './app/clip';
import { saveWav } from './app/download';
import { localizedDiagnostic } from './app/localized-errors';
import { useMicrophone } from './app/microphone';
import EnginePicker from './app/EnginePicker.vue';
import { clock } from './app/playback';
import SceneMixer from './app/SceneMixer.vue';
import { useSections } from './sections';
import MotionButton from './MotionButton.vue';
import { useSettings } from './app/settings';
import { formatNumber, localizedHref, t } from './i18n';
import init, { activeIsa, version } from './pkg/nnnoiseless.js';

useSections(['main', 'microphone', 'library', 'studio']);
const { settings, resetSettings } = useSettings();
const {
  voiceId, voice, scene, level, seed, renderer, noise, achieved, fallback, localFile, clip, denoised, clipStatus, processStatus,
  loadClip, retry, engineChosen, overlay, cancel, position, duration, volume, activeTrack, stopPlayback, play, seek, setVolume,
} = useClip(settings);
const { micStatus, micError, meter, bypass, startMic, stopMic } = useMicrophone(settings);
const engineStatus = ref<'loading' | 'ready' | 'failed'>('loading');
const engineError = shallowRef<unknown>();
const engineVersion = ref('');
const engineIsa = ref('');
const ready = computed(() => engineStatus.value === 'ready');
const benchmark = computed(() => datasets.wasm.find(model => studioEngine(model) === settings.backend));
const loadingDialog = ref<HTMLDialogElement>();
watch(overlay, visible => {
  const dialog = loadingDialog.value;
  if (!dialog) return;
  if (visible) dialog.showModal();
  else dialog.close();
});
const isResearchPreset = computed(() => settings.backend === 'rb50' || settings.backend === 'rc05');
const comparison = computed(() => localizedHref(isResearchPreset.value
  ? './comparison.html#krisp-duo-title'
  : engineChosen.value
    ? './comparison.html?engine=' + settings.backend + '#frontier'
    : './comparison.html#frontier'));
const usesRnnoise = computed(() => settings.backend === 'rnnoise');
const usesIsolator = computed(() => settings.backend === 'voice-isolator');
const modelName = computed(() => {
  if (usesIsolator.value) return 'Voice Isolator · FP16';
  return 'FastEnhancer · ' + settings.backend;
});
const modelDescription = computed(() => {
  if (usesIsolator.value) return t('studio.settings.isolatorDescription');
  if (isResearchPreset.value) return t('studio.settings.models.research');
  return t(`studio.settings.models.${settings.backend}`);
});
const meterLabel = computed(() => t(usesRnnoise.value
  ? 'studio.mic.speechEstimate'
  : 'studio.mic.outputPeak'));
const isSample = computed(() => !localFile.value);
const clipName = computed(() => localFile.value?.name ?? t('studio.clip.sampleName', {
  language: voice.value.title || voice.value.language,
  scene: t(`studio.library.scenes.${scene.value}`),
}));
const clipLabel = computed(() => clipStatus.value === 'ready'
  ? clipName.value
  : t(`studio.clip.status.${clipStatus.value}`));
const voiceModelUrl = computed(() => 'https://huggingface.co/' + voice.value.repo);
const displayPosition = computed(() => clock(position.value));
const displayDuration = computed(() => clock(clip.value ? duration.value : 0));
const progress = computed(() => percentOf(position.value, duration.value));
const volumeOpen = ref(false);
const volumePercent = computed(() => Math.round(volume.value * 100));
const volumeLevel = computed(() => volumePercent.value + '%');
const micErrorText = computed(() => {
  const error = micError.value;
  if (error) return t('studio.mic.unavailable', { error: localizedDiagnostic(error.error) });
  return '';
});
const processText = computed(() => {
  const status = processStatus.value;
  switch (status.type) {
    case 'idle':
      return '';
    case 'loadingModel':
      if (status.engine === 'voice-isolator') return t('studio.processing.loadingIsolator');
      return t('studio.processing.loadingEnhancer', { engine: status.engine });
    case 'processing':
      return t('studio.processing.progress', {
        progress: formatNumber(status.percent / 100, { style: 'percent' }),
      });
    case 'processed':
      return t('studio.processing.complete', {
        elapsed: formatNumber(status.elapsed, { maximumFractionDigits: 0 }),
        speed: formatNumber(status.speed, { minimumFractionDigits: 1, maximumFractionDigits: status.speed < 1 ? 2 : 1 }),
      });
    case 'processingFailed':
      return t('studio.processing.failed', { error: localizedDiagnostic(status.error) });
    default:
      return t(`studio.processing.${status.type}`);
  }
});
const transitionText = computed(() => processText.value || (clipStatus.value === 'decoding' ? clipLabel.value : t('studio.processing.starting')));
const playingSamples = computed(() => {
  if (activeTrack.value === 'before') return clip.value?.samples;
  if (activeTrack.value === 'after') return denoised.value ?? undefined;
  if (activeTrack.value === 'noise') return noise.value ?? undefined;
});

function shortcut(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented) {
    cancel();
    return;
  }
  if (overlay.value || !event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  const track = tracks.find(item => item.label === event.key.toUpperCase());
  if (!track || !clip.value || (track.id === 'after' && !denoised.value)) return;
  event.preventDefault();
  void play(track.id);
}

// Mirrored meter segments light from the microphone outwards.
const bars = [15, 29, 55, 42, 72, 98, 63, 44, 27, 46, 72, 56, 35, 16, 24, 40, 54, 34, 23, 35, 19, 11, 19, 30, 21, 12, 17, 8, 11, 6, 5, 4];
const tracks = [
  { id: 'before', label: 'A' },
  { id: 'after', label: 'B' },
] as const;
const sliders = [
  { id: 'attenuation', field: 'attenuationDb', max: 30, step: 1 },
  { id: 'vad', field: 'vadThreshold', max: 0.95, step: 0.05 },
  { id: 'lookahead', field: 'lookahead', max: 6, step: 1 },
] as const;

function percentOf(value: number, max: number) {
  return (max > 0 ? value / max * 100 : 0) + '%';
}

function fixedDecimal(value: number) {
  return formatNumber(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function sliderValue(field: typeof sliders[number]['field']) {
  const value = settings[field];
  if (field === 'lookahead') return t('studio.settings.lookahead.value', value);
  if (!value) return t('studio.settings.off');
  return field === 'attenuationDb'
    ? t('studio.settings.attenuation.value', { value: formatNumber(value) })
    : fixedDecimal(value);
}

function chooseFile(event: Event) {
  const control = event.currentTarget as HTMLInputElement;
  const file = control.files?.[0];
  if (file) localFile.value = file;
  control.value = '';
}

function download() {
  if (clip.value && denoised.value) saveWav(clip.value, denoised.value, clipName.value);
}

function toggleMic() {
  if (micStatus.value === 'running') stopMic();
  else {
    stopPlayback();
    void startMic();
  }
}

watchEffect(() => { document.title = t('studio.title'); });
let mounted = true;
onBeforeUnmount(() => {
  mounted = false;
  window.removeEventListener('keydown', shortcut);
});
onMounted(async () => {
  window.addEventListener('keydown', shortcut);
  try {
    await init();
    if (!mounted) return;
    engineVersion.value = version();
    engineIsa.value = activeIsa();
    engineStatus.value = 'ready';
    void loadClip();
  } catch (error) {
    if (!mounted) return;
    engineStatus.value = 'failed';
    engineError.value = error;
  }
});
</script>

<template>
  <header class="topbar">
    <LabBrand />
    <a class="compare" :href="comparison"><span>{{ t('studio.compare') }}</span> <span aria-hidden="true">↗</span></a>
    <MotionButton />
    <LanguagePicker />
  </header>
  <main id="main">
    <section id="microphone" class="mic" :data-status="micStatus" aria-labelledby="mic-title">
      <div class="mic-heading">
        <h1 id="mic-title">{{ t('studio.mic.title') }}</h1>
        <p>{{ t(usesIsolator ? 'studio.mic.filesOnly' : 'studio.mic.headphones') }}</p>
      </div>
      <div class="mic-monitor">
        <div class="mic-console">
          <div id="vad-meter" :hidden="usesIsolator" role="meter" aria-labelledby="meter-label"
            aria-valuemin="0" aria-valuemax="1" :aria-valuenow="Number(meter.toFixed(2))">
            <div v-for="side in 2" :key="side" class="meter-wing">
              <i v-for="(height, i) in bars" :key="i" :style="{ height: height + '%' }" :class="{ lit: meter * bars.length > i }"></i>
            </div>
          </div>
          <button id="btn-mic" type="button" :disabled="!ready || usesIsolator || micStatus === 'starting'" @click="toggleMic">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect v-if="micStatus === 'running'" x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>
              <g v-else><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/></g>
            </svg>
            <span>{{ t(`studio.mic.status.${micStatus}`) }}</span>
          </button>
        </div>
        <div class="mic-controls" :hidden="usesIsolator">
          <div class="mic-reading"><span id="meter-label">{{ meterLabel }}</span> <output id="vad-value">{{ fixedDecimal(meter) }}</output></div>
          <label class="checkbox"><input id="ctl-bypass" :disabled="usesIsolator" v-model="bypass" type="checkbox"><span>{{ t('studio.mic.bypass') }}</span></label>
        </div>
      </div>
      <p id="mic-error" role="alert" :hidden="!micError">{{ micErrorText }}</p>
    </section>
    <div class="intro">
      <div>
        <h2>{{ t('studio.heading') }}</h2>
        <p>{{ t('studio.intro') }}</p>
      </div>
      <div class="actions">
        <button v-if="!isSample" id="btn-demo" type="button" :disabled="!ready" @click="localFile = undefined">
          {{ t('studio.useSamples') }}
        </button>
        <label class="filebutton">
          <input id="file-input" type="file" accept="audio/*" :aria-label="t('studio.chooseFile')" :disabled="!ready" @change="chooseFile">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6"/></svg><span>{{ t('studio.openAudio') }}</span>
        </label>
      </div>
    </div>
    <div class="workbench">
      <div class="control-panel">
        <section class="settings" aria-labelledby="settings-title">
          <div class="engine-row">
            <h2 id="settings-title">{{ t('studio.settings.title') }}</h2>
            <button id="reset" type="button" :hidden="!usesRnnoise" @click="resetSettings">{{ t('studio.settings.reset') }}</button>
            <EnginePicker v-model="settings.backend" :disabled="!ready || micStatus === 'starting'" />
          </div>
          <details v-if="!usesRnnoise" id="model-card">
            <summary id="model-name">{{ modelName }}</summary>
            <p id="model-description">{{ modelDescription }}</p>
            <dl id="model-specs">
              <div><dt>{{ t('studio.settings.runtime') }}</dt><dd>{{ usesIsolator ? 'ONNX Runtime · CPU' : 'ONNX Runtime Web' }}</dd></div>
              <div><dt>{{ t('studio.settings.sampleRate') }}</dt><dd>48 kHz</dd></div>
              <div><dt>{{ t('studio.settings.processing') }}</dt><dd>{{ t('studio.settings.onDevice') }}</dd></div>
            </dl>
            <a v-if="benchmark" class="engine-result" :href="comparison">
              <span>{{ t('studio.settings.measured') }} <span aria-hidden="true">↗</span></span>
              <span class="result-values">
                <b>{{ formatNumber(benchmark.quality!, { minimumFractionDigits: 2 }) }} dB</b> SI-SDR
                <b>{{ speed(benchmark) }}</b> {{ t('studio.settings.realtime') }}
              </span>
            </a>
          </details>
          <div v-else class="fields">
            <div v-for="slider in sliders" :key="slider.id" class="field">
              <div class="row">
                <label :for="`ctl-${slider.id}`">{{ t(`studio.settings.${slider.id}.label`) }}</label>
                <output :id="`out-${slider.id}`" :for="`ctl-${slider.id}`">{{ sliderValue(slider.field) }}</output>
              </div>
              <input
                :id="`ctl-${slider.id}`"
                v-model.number="settings[slider.field]"
                type="range"
                min="0"
                :max="slider.max"
                :step="slider.step"
                :disabled="!usesRnnoise"
                :style="{ '--level': percentOf(settings[slider.field], slider.max) }"
              >
              <p>{{ t(`studio.settings.${slider.id}.description`) }}</p>
            </div>
          </div>
        </section>
        <SceneMixer v-if="isSample" v-model:voice="voiceId" v-model:scene="scene" v-model:level="level"
          v-model:seed="seed" v-model:renderer="renderer" :ready="ready" :engine="settings.backend"
          :has-noise="!!noise" :solo="activeTrack === 'noise'" :fallback="fallback" :achieved="achieved"
          @preview="play('noise')" @retry="retry"/>
      </div>
      <section id="studio" class="deck" :data-playing="activeTrack" :aria-label="t('studio.clip.label')">
        <div class="clip">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10v4m4-8v12m4-16v20m4-16v12m4-10v8m4-6v4"/></svg>
          <strong id="clip-info" role="status">{{ clipLabel }}</strong>
          <span id="format">{{ clip ? t('studio.clip.format') : '' }}</span>
        </div>
        <blockquote id="transcript" :lang="voice.lang" :hidden="!isSample || !clip">{{ voice.text }}</blockquote>
        <div id="waveforms" :style="{ '--progress': progress }">
          <figure v-for="track in tracks" :key="track.id" :class="{ playing: activeTrack === track.id }">
            <figcaption>
              <button
                :id="`play-${track.id}`"
                type="button"
                :aria-label="t(`studio.clip.${track.id}.${activeTrack === track.id ? 'pause' : 'play'}`)"
                :aria-keyshortcuts="'Alt+' + track.label"
                :title="'Alt + ' + track.label"
                :data-active="activeTrack === track.id"
                :disabled="track.id === 'before' ? !clip : !denoised"
                @click="play(track.id)"
              ></button>
              <h2>{{ t(`studio.clip.${track.id}.title`) }}</h2><span class="track" :title="'Alt + ' + track.label"><small>Alt + </small>{{ track.label }}</span>
            </figcaption>
            <div class="waveform-plot">
              <Waveform
                :id="`wave-${track.id}`"
                :track="track.id"
                :samples="track.id === 'before' ? clip?.samples ?? null : denoised"
                :aria-label="t(`studio.clip.${track.id}.waveform`)"
                @seek="clip && seek($event * duration)"
              />
            </div>
          </figure>
          <div class="transport">
            <TransportMeter :samples="playingSamples" :position="position" :rate="clip?.sampleRate ?? 48000" />
            <div class="volume">
              <button id="volume-toggle" type="button" :aria-expanded="volumeOpen" :aria-label="t('studio.clip.volume')" @click="volumeOpen = !volumeOpen">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4Z"/>
                  <path v-if="volume === 0" d="m16 9.5 5 5m0-5-5 5"/>
                  <template v-else>
                    <path d="M16 9.5a3.5 3.5 0 0 1 0 5"/>
                    <path v-if="volume >= .5" d="M18.5 6.8a7.5 7.5 0 0 1 0 10.4"/>
                  </template>
                </svg>
              </button>
              <input
                v-if="volumeOpen"
                id="volume"
                type="range"
                min="0"
                max="100"
                step="1"
                :value="volumePercent"
                :aria-label="t('studio.clip.volume')"
                :aria-valuetext="t('studio.clip.volumeValue', { value: volumePercent })"
                :style="{ '--level': volumeLevel }"
                @input="setVolume(($event.currentTarget as HTMLInputElement).valueAsNumber / 100)"
              >
            </div>
            <button id="rewind" type="button" :aria-label="t('studio.clip.rewind')" @click="seek(0)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14m14-14L9 12l10 7Z"/></svg>
            </button>
            <span id="position">{{ displayPosition }}</span>
            <input
              id="seek"
              type="range"
              min="0"
              :max="duration"
              step="0.01"
              :value="position"
              :disabled="!clip"
              :aria-label="t('studio.clip.position')"
              :aria-valuetext="t('studio.clip.positionReadout', { position: displayPosition, duration: displayDuration })"
              :style="{ '--level': progress }"
              @input="seek(($event.currentTarget as HTMLInputElement).valueAsNumber)"
            >
            <span id="duration">{{ displayDuration }}</span>
          </div>
        </div>
        <div class="results">
          <span id="process-time" role="status">{{ processText }}</span>
          <button id="download" type="button" :disabled="!denoised" @click="download">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/></svg><span>{{ t('studio.clip.save') }}</span>
          </button>
        </div>
      </section>
    </div>
    <footer>
      <span><a href="./licenses/models.txt">{{ t('studio.footer.modelCredits') }}</a> · WebAssembly
        <strong id="badge-status" :class="{ ok: ready, bad: engineStatus === 'failed' }">
          {{ t(`studio.footer.${engineStatus}`, { error: engineError ? localizedDiagnostic(engineError) : '' }) }}
        </strong>
        · <span id="badge-version">{{ engineVersion }}</span> · <span id="badge-isa">{{ engineIsa }}</span>
      </span>
      <span id="credits" :hidden="!isSample"><span>{{ t('studio.footer.generatedSpeech') }}</span> · <a id="voice-model" :href="voiceModelUrl">{{ voice.model }} ↗</a><template v-if="noise"> ·
          <span>{{ t(fallback || renderer !== 'recorded' ? 'studio.mixer.synthetic' : 'studio.mixer.field') }}</span> ·
          <a href="./noise/credits.json">{{ t('studio.mixer.credits') }}</a>
        </template></span>
    </footer>
  </main>
  <dialog ref="loadingDialog" class="transition" aria-labelledby="transition-status" @cancel.prevent="cancel">
    <div class="spinner" aria-hidden="true"></div>
    <p id="transition-status" role="status">{{ transitionText }}</p>
    <button type="button" autofocus @click="cancel">{{ t('studio.processing.cancel') }} <kbd>Esc</kbd></button>
  </dialog>
</template>
