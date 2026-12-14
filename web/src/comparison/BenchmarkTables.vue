<script setup lang="ts">
import { computed, ref } from 'vue';
import { t } from '../i18n';
import { datasets, localReference, number, publishedRooms, speed, type Model } from './platforms';
import { format } from './ui';
import DataPanel from './DataPanel.vue';
import DataTable from './DataTable.vue';

const label = (key: string) => t('frontier.table.' + key);
const fidelity = computed(() => datasets.rust.map(m => [
  m.name, format(m.quality, 2), format(m.narrow!, 2),
  m.name === 'RNNoise' ? label('baseline') : m.wins!.join(' / '),
  number(m.latency) + ' ms', m.params, number(m.mb) + ' MB',
]));
const performance = computed(() => datasets.rust.map((r, i) => {
  const w = datasets.wasm[i];
  return [r.name, speed(r), speed(w), format(r.ms!, 1), format(w.ms!, 1), format(r.mib!, 1), format(w.mib!, 1)];
}));
const reference = computed(() => datasets.reference.map(m => [
  m.name, format(m.quality, 2), localReference.has(m.name) ? t('frontier.localTag') : label('published'),
  speed(m), number(m.latency) + ' ms', m.params, number(m.mb) + ' MB',
]));
const roomRows = (models: Model[]) => models.map(m => [
  m.name, number(m.tail!), m.pause == null ? label('unreported') : number(m.pause),
  format(m.clean, 2), format(m.sig, 2), format(m.ovrl, 2), number(m.clip!),
]);
const active = ref(0);
const roomHeaders = () => [label('model'), label('echo'), label('pause'), label('clean'), 'DNSMOS SIG', 'DNSMOS OVRL', label('clip')];
const tables = computed(() => [
  {
    name: t('frontier.metrics.quality'), title: label('recordings'), rows: fidelity.value,
    headers: [label('model'), '48 kHz (dB)', '16 kHz (dB)', label('wins'), label('delay'), label('parameters'), label('modelSize')],
  },
  {
    name: t('frontier.metrics.speed'), title: label('timing'), rows: performance.value, note: label('note'),
    headers: [label('model'), 'Rust', 'WASM', 'Rust (ms)', 'WASM (ms)', 'Rust RSS (MiB)', 'WASM RSS (MiB)'],
  },
  {
    name: t('frontier.reference'), title: label('xeon'), description: label('referenceLabel'), rows: reference.value,
    headers: [label('model'), 'SI-SDR (dB)', label('source'), label('throughput'), label('latency'), label('parameters'), label('size')],
  },
  { name: t('frontier.localRooms'), title: t('frontier.localRooms'), rows: roomRows(datasets.rust), headers: roomHeaders() },
  { name: t('frontier.publishedRooms'), title: label('publishedRooms'), rows: roomRows(publishedRooms), headers: roomHeaders() },
]);
const table = computed(() => tables.value[active.value]);
</script>

<template>
  <DataPanel :label="label('all')">
    <div class="score-tables">
      <div class="table-views" role="group" :aria-label="label('all')">
        <button v-for="(view, i) in tables" :key="i" type="button" :aria-pressed="active === i" @click="active = i">
          {{ view.name }}
        </button>
      </div>
      <h4>{{ table.title }}</h4>
      <DataTable :key="active" :label="table.description ?? table.title" :rows="table.rows" :headers="table.headers"/>
      <p v-if="table.note" class="evidence-note">{{ table.note }}</p>
    </div>
  </DataPanel>
</template>

<style scoped>
.table-views { display: flex; flex-wrap: wrap; gap: 4px; }
.table-views button {
  padding: .5rem .75rem; background: #f2f1eb; color: inherit; border: 1px solid transparent;
  border-radius: 5px; cursor: pointer; font: inherit; font-size: .8rem; font-weight: 750;
}
.table-views button:hover { border-color: #77756e; }
.table-views button[aria-pressed=true] { background: var(--ink); color: white; }
</style>
