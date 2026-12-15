<script setup lang="ts">
import { easeOut } from '../reveal';
const props = defineProps<{
  columns: string[]; rows: { name: string; value: string; detail: string; color: string; bar?: number }[];
  seconds: number; reorder?: boolean; vertical: boolean;
}>();
function offset(i: number) {
  const phase = props.reorder ? easeOut((props.seconds - .48) / .68) : 0;
  return (props.rows.length - 1 - i * 2) * phase * (props.vertical ? 71 : 60);
}
</script>

<template>
  <div class="ranking">
    <div class="labels"><span v-for="(col, i) in columns" :key="i">{{ col }}</span></div>
    <div v-for="(row, i) in rows" :key="i" class="rank" :class="{ teacher: row.name === 'Inworld' }"
      :style="{ transform: 'translateY(' + offset(i) + 'px)', opacity: easeOut((seconds - i*.066)/.38) }">
      <div v-if="row.bar" class="bar" :style="{ transform: 'scaleX(' + row.bar * easeOut(seconds/.94) + ')' }"/>
      <b><i :style="{ background: row.color }"/>{{ row.name }}</b>
      <span>{{ row.value }}</span><span>{{ row.detail }}</span>
    </div>
  </div>
</template>

<style scoped>
.ranking { background: #23212a; border-radius: 18px; padding: 20px 24px; color: white; }
.labels,.rank { display: grid; grid-template-columns: 1.1fr 1fr 1fr; align-items: center; padding: 0 13px; }
.labels { font: bold 17px var(--mono); color: #d7d3dc; margin-bottom: 12px; }
.bar { position: absolute; bottom: 2px; height: 5px; background: #ff8866; left: 2%; width: 96%; transform-origin: left; border-radius: 3px; }
.teacher .bar { background: #aa391d; }
.rank { position: relative; height: 60px; border-top: 1px solid #ffffff23; font-size: 26px; font-variant-numeric: tabular-nums; letter-spacing: -.035em; }
.teacher { background: #e2f19f; color: #211f27; border-radius: 6px; }
.rank b { display: flex; align-items: center; gap: 11px; }
i { display: inline-block; width: 14px; height: 14px; border-radius: 50%; box-shadow: 0 0 0 1px #ffffff7a; }
span:not(:first-child) { text-align: right; white-space: nowrap; }
.rank:not(.teacher) span:nth-child(2) { color: #e2f19f; }
.vertical .ranking { padding: 24px 16px; }
.vertical .rank { height: 71px; font-size: 27px; }
.vertical .labels { font-size: 18px; }
</style>
