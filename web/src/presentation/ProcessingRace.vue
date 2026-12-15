<script setup lang="ts">
import { clamp } from '../reveal';
defineProps<{ seconds: number; lang: string; title: string; note: string; source: string;
  rows: { name: string; value: string; detail: string; bar?: number }[] }>();
// Each lane covers one clip. The first part of the shared clock runs slowly
// so the two sub-second finishes remain legible, then time accelerates.
function clock(t: number) {
  return t < 1.4 ? clamp(t / 1.4) * .04 : .04 + .96 * clamp((t-1.4)/2.4);
}
</script>

<template>
  <section>
    <h2>{{ title }} <span>{{ note }}</span></h2>
    <div class="lanes">
      <div v-for="row in rows" :key="row.name">
        <header>{{ row.name }} <small>{{ row.detail }}</small>
          <b :class="{ done: clock(seconds) >= row.bar! }">{{ row.value }}</b>
        </header>
        <div class="line"><i :style="{ transform: 'scaleX(' + clamp(clock(seconds) / row.bar!) + ')' }"/></div>
      </div>
    </div>
    <p>{{ source }} · {{ lang === 'es' ? 'Tiempo acelerado' : 'Time compressed' }}</p>
  </section>
</template>

<style scoped>
h2,header { display:flex;align-items:baseline;gap:18px; }
h2 { font-size:57px;letter-spacing:-.055em; }
span { font-size:30px;letter-spacing:-.03em; }
.lanes { display:grid;gap:24px;margin:22px 0;background:#23212a;color:white;padding:28px 38px;border-radius:18px; }
header { font-size:35px; }
small,p { font:19px var(--mono); }
b { margin-left:auto; font-variant-numeric:tabular-nums; }
.done { color:#e4f59b; }
.line { background:#46434e;height:13px;border-radius:7px;margin-top:8px; }
i { display:block;height:100%;background:#e4f59b;border-radius:7px;transform-origin:left; }
.lanes > div:last-child i { background:#ff8966; }
.vertical h2 { display:grid;gap:4px; }
.vertical .lanes { gap:58px;padding:55px 26px; }
.vertical header { font-size:37px; }
.vertical p { line-height:1.6; }
</style>
