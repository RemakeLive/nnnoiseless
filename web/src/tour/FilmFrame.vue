<script setup lang="ts">
import { computed } from 'vue';
import LabBrand from '../LabBrand.vue';
import { easeOut } from '../reveal';
import { active } from '../presentation/Timeline';
import AnimatedNumber from '../presentation/AnimatedNumber.vue';
import AnimatedRanking from '../presentation/AnimatedRanking.vue';
import AudioComparison from '../presentation/AudioComparison.vue';
import AutoDemo from '../presentation/AutoDemo.vue';
import CaptionTrack from '../presentation/CaptionTrack.vue';
import SceneTransition from '../presentation/SceneTransition.vue';
import ChartScene from './ChartScene.vue';
import ScaleDuel from '../presentation/ScaleDuel.vue';
import ProcessingRace from '../presentation/ProcessingRace.vue';
import { track } from './editions';
import names from './tracks.json';
import { clips, duel, label, resultCards } from './results';
import type { Film } from './soundtrack';

const props = defineProps<{ film: Film; subtitle?: string; time: number; still: boolean; reduced: boolean; vertical: boolean }>();
const cue = computed(() => active(props.film.cues, props.time));
const id = computed(() => cue.value.id);
const es = computed(() => props.film.lang === 'es');
const cards = computed(() => resultCards(props.film.lang));
const card = computed(() => cards.value[id.value as keyof typeof cards.value]);
const audio = computed(() => track(id.value));
const examples = computed(() => props.film.cues.filter(c => c.id.startsWith('hear-')));
const end = computed(() => ['end', 'shortEnd'].includes(id.value));
const elapsed = computed(() => props.time - cue.value.start);
const seconds = computed(() => props.reduced || props.still ? cue.value.duration : elapsed.value);
const chapter = computed(() => {
  if (audio.value) return es.value ? 'ESCUCHA' : 'LISTEN';
  if (end.value || id.value === 'demo') return es.value ? 'TU TURNO' : 'YOUR TURN';
  if (['v9','room','echo','sala','dry','quality'].includes(id.value)) return es.value ? 'ACÚSTICA' : 'ACOUSTICS';
  if (['isolator','local','platform','speed','memory','latency','size','caveat'].includes(id.value)) return 'CPU / 48 kHz';
  return es.value ? 'PRUEBAS' : 'BENCHMARKS';
});
</script>

<template>
  <article class="film" :class="{ vertical, finale: end, listening: audio }" :data-scene="id" :lang="film.lang">
    <header><LabBrand/><span>FastEnhancer × Inworld</span><b>{{ chapter }}</b></header>
    <SceneTransition :progress="audio ? 1 : easeOut(seconds / .35)">
      <AudioComparison v-if="audio" :model="label(audio)" :samples="film.clips[id]"
        :position="examples.indexOf(cue) + 1" :total="examples.length" :seconds="elapsed"
        :reduced="reduced" :es="es" :vertical="vertical"/>
      <ChartScene v-else-if="id === 'map' || id === 'tono9'" :map="id === 'map'" :es="es" :seconds="seconds"
        :vertical="vertical" :reduced="reduced"/>
      <AutoDemo v-else-if="id === 'demo'" :es="es" :seconds="seconds"
        :clips="film.clips" :reduced="reduced"/>
      <div v-else-if="id === 'hook'" class="hook">
        <h2>FastEnhancer <em>×</em> Inworld</h2>
        <div class="roster">
          <div class="pills">
            <b v-for="(name, i) in names.slice(1,-1)" :key="name"
              :style="{ transform: 'scale(' + (.8+.2*easeOut((seconds-i*.12)/.48)) + ')', opacity: easeOut((seconds-i*.12)/.48) }">{{ name }}</b>
          </div>
          <strong>vs.</strong>
          <div class="teacher"><b>Inworld</b>Voice Isolator</div>
        </div>
        <p>{{ es ? '9 modelos entrenados · 1 maestro' : '9 trained models · 1 teacher' }}</p>
      </div>
      <ScaleDuel v-else-if="id === 'size'" :seconds="seconds" :es="es" :models="duel"/>
      <ProcessingRace v-else-if="id === 'local'" :seconds="seconds" :lang="film.lang" :title="card.title"
        :note="card.note" :source="card.source" :rows="card.rows"/>
      <div v-else-if="card" class="board">
        <h2>{{ card.title }}</h2>
        <div class="spread">
          <div class="stat">
            <strong :class="{ long: card.stat.length > 7 }">{{ card.stat }}</strong>
            <h3>{{ card.note }}</h3>
          </div>
          <AnimatedRanking :columns="card.columns" :rows="card.rows" :seconds="seconds" :vertical="vertical" :reorder="id === 'speed'"/>
        </div>
        <p>{{ card.source }}</p>
      </div>
      <div v-else-if="id === 'method'" class="method">
        <div><h2><AnimatedNumber :value="clips" :progress="easeOut(seconds/1.1)" :lang="film.lang"/></h2>
          <h3>{{ es ? 'Pares de grabaciones' : 'Paired recordings' }}</h3><p>VoiceBank–DEMAND · p257</p></div>
        <div class="samples">
          <i v-for="i in clips" :key="i" :class="{ filled: i <= Math.round(clips*easeOut(seconds/1.1)) }"/>
        </div>
      </div>
      <div v-else class="outro">
        <div><h2>{{ es ? 'Tu voz.' : 'Your voice.' }}<br/>
          <em>{{ es ? 'Tú eliges.' : 'Your call.' }}</em></h2>
          <p>nglmercer.github.io/nnnoiseless</p>
        </div>
        <svg viewBox="-220 -220 440 440" aria-hidden="true">
          <circle r="215" fill="#23212a"/>
          <g :transform="'rotate(' + easeOut(seconds/1.2)*26 + ')'">
            <path v-for="i in 96" :key="i" :transform="'rotate(' + i*3.75 + ')'"
              :d="'M0 -195 V' + (-180 + (i%8 === 0 ? 12 : 0))" stroke-width="2.5" :stroke="i%8 ? '#716e77' : '#eeeada'"/>
          </g>
          <rect v-for="i in 31" :key="i" x="-3" y="-1" width="6" height="2" rx="1"
            :transform="'translate(' + (i-16)*10 + ') scale(1,' + (5 + Math.sin(i*Math.PI/32)**2 * (45 + 65*Math.sin(i*.52+easeOut(seconds/1.2)*4)**2)) + ')'"
            :fill="i < 16 ? '#ff805d' : '#ddf092'"/>
        </svg>
      </div>
    </SceneTransition>
    <CaptionTrack v-if="subtitle !== 'off'" :lang="subtitle ?? film.lang" :time="time"
      :captions="film.captionTracks[subtitle ?? film.lang]"/>
    <div v-if="id === 'before' && !reduced && !still" class="handoff"
      :style="{ opacity: easeOut(Math.max(0, 1 - (cue.duration - elapsed) / .24)) }"/>
  </article>
</template>

<style scoped>
.handoff { position: absolute; inset: 0; background: #f6f3e9; }
.film {
  position: absolute; top: 0; left: 0; width: 1280px; height: 720px; padding: 0 57px;
  display: grid; grid-template-rows: 80px 1fr 87px; transform-origin: 0 0; overflow: hidden;
  color: #232127; background: #f6f3e9; font: 700 20px/1.3 Manrope,system-ui,sans-serif; pointer-events: none;
}
.film.vertical { width: 720px; height: 1280px; padding: 63px 70px 137px 48px; grid-template-rows: 92px 1fr 149px; }
header { display: flex; align-items: center; gap: 28px; border-bottom: 1.5px solid #2a2927; }
header span,header b { font: bold 18px var(--mono); }
header b { margin-left: auto; letter-spacing: .07em; }
header .lab-brand { width: 221px; }
h2 { font: 800 57px/1.06 Manrope,sans-serif; letter-spacing: -.055em; }
h3 { font-size: 34px; letter-spacing: -.04em; line-height: 1.19; text-wrap: balance; }
.spread,.method,.outro { display: grid; grid-template-columns: 42% 1fr; align-items: center; gap: 26px; }
.spread { margin: 18px 0; }
.roster { display: grid; grid-template-columns: 1.7fr auto 1fr; gap: 28px; align-items: stretch; margin: 34px 0; }
.pills { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
.pills b,.teacher { display: grid; place-content: center; background: #24212a; padding: 20px; border-radius: 14px; font-size: 34px; color: #e3f59d; }
.roster strong { align-self: center; font-size: 43px; color: #af381e; }
.teacher { background: #e3f59d; color: #24212a; font-size: 28px; text-align: center; }
.teacher b { font-size: 55px; letter-spacing: -.05em; }
.vertical .roster { grid-template-columns: 1fr; gap: 14px; text-align: center; }
.vertical .hook h2 { font-size: 49px; }
.vertical .hook p { font-size: 24px; }
.stat strong,.method h2 { font-weight: 800; font-size: 109px; letter-spacing: -.076em; color: #af381e; white-space: nowrap; line-height: 1.14; }
.stat strong.long { font-size: 87px; }
.stat h3 { margin-top: 12px; }
p { font: bold 19px/1.4 var(--mono); color: #534e49; }
.method p,.outro p { margin-top: 26px; font-size: 23px; }
.method h2 { font-size: 176px; }
.samples { display: grid; grid-template-columns: repeat(24, 16px); gap: 6px; }
.samples i { width: 16px; height: 16px; background: #e3ded2; border-radius: 3px; }
.samples .filled { background: #28262a; }
.samples .filled:nth-child(4n+1) { background: #f76743; }
.outro { grid-template-columns: 1fr 420px; }
.outro h2 { font-size: 104px; line-height: 1; letter-spacing: -.075em; }
em { color: #a33821; font-style: normal; }
.listening { background:#18171e; color:#fff9ee; }
.listening header { border-color:#ffffff32; }
.listening .lab-brand { color:inherit; }
.listening :deep(footer span) { background:none; font-size:32px; }
.finale { background: #e2f199; }
.vertical header { gap: 15px; }
.vertical header b { display: none; }
.vertical header span { margin-left: auto; font-size: 21px; }
.vertical h2 { font-size: 50px; }
.vertical .spread,.vertical .method,.vertical .outro { grid-template-columns: 1fr; gap: 34px; }
.vertical .spread { margin: 22px 0; }
.vertical .stat strong { font-size: 95px; }
.vertical .stat h3 { margin-top: 3px; font-size: 32px; }
.vertical p { font-size: 21px; }
.vertical .method h2 { font-size: 146px; }
.vertical .outro h2 { font-size: 96px; }
.vertical .outro svg { width: 408px; justify-self: center; }
</style>
