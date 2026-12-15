<script setup lang="ts">
import { easeOut } from '../reveal';
import Waveform from '../app/Waveform.vue';
import SceneIcon from '../app/SceneIcon.vue';
import Spectrogram from './Spectrogram.vue';
defineProps<{ original: Float32Array; enhanced: Float32Array; model: string; before: boolean;
  opening: boolean; fraction: number; reduced: boolean; es: boolean }>();
</script>

<template>
  <section>
    <div class="test-title">
      <h2>{{ opening ? (before ? (es ? '¿Oyes el ruido?' : 'Hear the noise?') : (es ? 'Ahora, la voz.' : 'Now, the voice.')) : model }}</h2>
      <span><SceneIcon scene="fan" /> {{ es ? 'Ventilador' : 'Fan' }} · +6 dB SNR</span>
    </div>
    <div class="scope-pair">
      <div v-for="(samples, i) in [original, enhanced]" :key="i" class="take" :class="{ live: before === !i }">
        <div class="track-name"><b>{{ i ? 'B' : 'A' }}</b>{{ i ? model : 'Original' }}
          <small v-if="before === !i">▶ {{ es ? 'ESCUCHA' : 'LISTEN' }}</small>
        </div>
        <div class="trace">
          <div v-if="opening && !reduced && i && !before && fraction < .38" class="wipe"
            :style="{ clipPath: 'inset(0 0 0 ' + (100 * easeOut(fraction / .38)) + '%)' }">
            <Waveform :samples="original" track="before"/>
            <Spectrogram :samples="original" :rgb="[255,117,81]"/>
          </div>
          <Waveform :samples="samples" :track="i ? 'after' : 'before'"/>
          <Spectrogram :samples="samples" :rgb="i ? [220,240,144] : [255,117,81]"/>
          <i v-if="before === !i && !reduced" :style="{ left: fraction * 100 + '%' }"/>
        </div>
      </div>
    </div>
    <p>48 kHz · {{ es ? 'Espectrograma' : 'Spectrogram' }} 0–12 kHz · {{ es ? 'Ganancia fija' : 'Fixed gain' }}</p>
  </section>
</template>

<style scoped>
.test-title, .test-title span, .track-name { display: flex; align-items: center; gap: 14px; }
.test-title { justify-content: space-between; margin-bottom: 15px; }
h2 { font-size: 61px; letter-spacing: -.06em; line-height: 1.08; }
.test-title span { font: bold 21px var(--mono); --detail: #f77954; }
.test-title svg { width: 50px; height: 46px; }
.wipe { position:absolute; inset:0; background:#211f27; }
.scope-pair { position:relative; overflow:hidden; background: #211f27; padding: 3px 32px; border-radius: 18px; }
.take { color: var(--wave-before); opacity: .63; padding-block: 12px; }
.take + .take { border-top: 1px solid #554e5e; color: var(--wave-after); }
.live { opacity: 1; }
.track-name { font-size: 24px; font-weight: 800; }
b { border: 1.6px solid; font: bold 19px var(--mono); padding: 3px 8px; border-radius: 4px; }
small { margin-left: auto; font: bold 17px var(--mono); letter-spacing: .05em; }
.trace { position: relative; margin-top: 8px; background: repeating-linear-gradient(90deg,#ffffff14 0 1px, transparent 1px 4%); }
canvas { display: block; width: 100%; height: 67px; }
.spectrum { height: 56px; }
i { position: absolute; inset: 0 auto 0 0; width: 3px; background: #fff; box-shadow: 0 0 12px #fffa; }
p { margin: 14px 0 0; font: 17px var(--mono); }
.vertical .test-title { flex-direction: column; align-items: start; margin-bottom: 28px; }
.vertical .test-title span { font-size: 25px; }
.vertical .take { padding-block: 20px; }
.vertical canvas { height: 125px; }
.vertical .spectrum { height: 93px; }
.vertical .track-name { font-size: 29px; }
.vertical p { font-size: 20px; }
</style>
