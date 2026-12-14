<script setup lang="ts">
import { computed } from 'vue';
import LabBrand from '../LabBrand.vue';
import { clamp, easeOut } from '../reveal';
import published from '../comparison/published.json';
import ChartScene from './ChartScene.vue';
import ListeningTest from './ListeningTest.vue';
import type { Film } from './soundtrack';

const props = defineProps<{ film: Film; time: number; still: boolean; reduced: boolean; vertical: boolean }>();
const cue = computed(() => props.film.cues.filter(c => c.start <= props.time).at(-1)!);
const caption = computed(() => props.film.captions.filter(c => c.start <= props.time).at(-1)!.text);
const id = computed(() => cue.value.id);
const chapter = computed(() => {
  switch (id.value) {
    case 'hook': return '01 / THE QUESTION';
    case 'before': case 'after': return '02 / LISTEN';
    case 'question': case 'study': return '03 / THE TEST';
    case 'end': return '05 / YOUR TURN';
    default: return '04 / THE RESULTS';
  }
});
const seconds = computed(() => props.time - cue.value.start);
const enter = computed(() => props.still || props.reduced ? 1 : easeOut(seconds.value / .52));
const spin = computed(() => props.reduced ? 0 : props.time * 110);
const clips = published.validation.clips;
const count = computed(() => props.still || props.reduced ? clips : Math.floor(clips * easeOut(seconds.value / 3)));
const panels = {
  hook: ['Hear that', 'fan?'],
  question: ['What does', 'clarity cost?'],
  end: ['Try it', 'yourself.'],
};
</script>

<template>
  <article class="film" :class="{ vertical, finale: id === 'end' }" :data-scene="id" :data-chapter="chapter" lang="en">
    <header>
      <LabBrand />
      <span>{{ chapter }}</span>
    </header>

    <div class="content" :style="{ '--in': enter, '--lift': (1-enter)*36 + 'px' }">
      <ListeningTest v-if="id === 'before' || id === 'after'" :film="film" :reduced="reduced"
        :denoised="id === 'after'" :fraction="clamp(seconds / cue.duration)"/>
      <div v-else-if="id === 'study'" class="spread entrance">
        <div class="reading">
          <h2>{{ count }}</h2>
          <h3>paired recordings</h3>
          <p>VoiceBank–DEMAND · p257</p>
        </div>
        <div class="samples" aria-hidden="true">
          <i v-for="n in clips" :key="n" :class="{ filled: n <= count }"/>
        </div>
      </div>
      <div v-else-if="id === 'hook' || id === 'question' || id === 'end'" class="spread">
        <div class="headline" :class="{ entrance: id !== 'hook' }">
          <h2>{{ panels[id][0] }}<br/><em>{{ panels[id][1] }}</em></h2>
          <p v-if="id === 'end'">nglmercer.github.io/nnnoiseless</p>
          <p v-else-if="id === 'question'">Speech fidelity × CPU time</p>
          <p v-else>48 kHz · Noise suppression</p>
        </div>
        <svg class="disc" viewBox="-220 -220 440 440" aria-hidden="true">
          <circle r="215" fill="#23212a"/>
          <g :transform="'rotate(' + spin * .08 + ')'">
            <path v-for="n in 96" :key="n" :transform="'rotate(' + n*3.75 + ')'"
              :d="'M0 -195 V' + (-180 + (n%8 === 0 ? 12 : 0))" stroke-width="2.5" :stroke="n%8 ? '#716e77' : '#eeeada'"/>
          </g>
          <g v-if="id === 'hook'" :transform="'rotate(' + spin + ')'">
            <path v-for="angle in [0,90,180,270]" :key="angle" :transform="'rotate(' + angle + ')'"
              d="M9 -22 Q-7 -117 76 -122 C142 -124 154 -43 114 -17 Q73 4 29 -2Z" fill="#def095"/>
            <circle r="18" fill="#ff7753"/>
          </g>
          <g v-else>
            <rect v-for="n in 31" :key="n" x="-3" y="-1" width="6" height="2" rx="1"
              :transform="'translate(' + (n-16)*10 + ') scale(1,' + (5 + Math.sin(n*Math.PI/32)**2 * (45 + 65*Math.sin(n*.52+spin*.009)**2)) + ')'"
              :fill="n < 16 ? '#ff805d' : '#ddf092'"/>
          </g>
        </svg>
      </div>
      <ChartScene v-else :vertical="vertical" :id="id" :seconds="seconds" :enter="enter" :reduced="reduced || still"/>
    </div>
    <footer><span>{{ caption }}</span></footer>
    <div v-if="!reduced" class="playline" :style="{ transform: 'scaleX(' + time / film.duration + ')' }"/>
  </article>
</template>

<style scoped>
.film {
  position: absolute; top: 0; left: 0; width: 1280px; height: 720px; padding: 0 57px;
  display: grid; grid-template-rows: 80px 1fr 87px; transform-origin: 0 0; overflow: hidden;
  color: #232127; background: #f6f3e9; font: 700 20px/1.3 Manrope,system-ui,sans-serif; pointer-events: none;
}
.film.vertical { width: 720px; height: 1280px; padding: 63px 70px 137px 48px; grid-template-rows: 92px 1fr 149px; }
header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1.5px solid #2a2927; }
header span { font: bold 17px var(--mono); letter-spacing: .07em; }
header .lab-brand { width: 221px; }
.content { display: grid; align-items: center; min-height: 0; }
.entrance { transform: translateY(var(--lift)); opacity: var(--in); }
.spread { display: flex; align-items: center; justify-content: space-between; gap: 26px; }
h2 { font-size: 116px; line-height: .98; letter-spacing: -.078em; font-weight: 800; }
em { font-style: normal; color: #b33d21; }
p { margin: 36px 0 0; font: 650 23px var(--mono); }
.disc { width: 430px; flex: none; }
.reading h2 { font-size: 210px; font-variant-numeric: tabular-nums; color: #ab3920; }
.reading h3 { font-size: 49px; letter-spacing: -.055em; }
.samples { display: grid; grid-template-columns: repeat(24, 16px); gap: 6px; }
.samples i { width: 16px; height: 16px; background: #e3ded2; border-radius: 3px; }
.samples .filled { background: #28262a; }
.samples .filled:nth-child(4n+1) { background: #f76743; }
footer { text-align: center; display: grid; place-items: center; padding: 0 0 14px; }
footer span { font-size: 26px; font-weight: 700; padding: 8px 20px; border-radius: 7px; background: #24212a; color: white; text-wrap: balance; }
.playline { position: absolute; bottom: 0; left: 0; width: 100%; height: 6px; background: #ec5a33; transform-origin: left; }
.finale { background: #e2f199; }
.finale em { color: #29252b; }
.finale .disc { width: 380px; }
.vertical .spread { flex-direction: column-reverse; align-items: flex-start; gap: 50px; }
.vertical .disc, .vertical .samples { align-self: center; }
.vertical .disc { width: 408px; }
.vertical h2 { font-size: 103px; }
.vertical p { margin-top: 29px; font-size: 25px; }
.vertical .reading h2 { font-size: 180px; }
.vertical footer span { font-size: 30px; }
</style>
