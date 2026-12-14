<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../i18n';
import { datasets, localReference, number, publishedRooms, speed, type Model } from './platforms';
import { format } from './ui';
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
const rooms = computed(() => [
  { title: t('frontier.localRooms'), rows: roomRows(datasets.rust) },
  { title: label('publishedRooms'), rows: roomRows(publishedRooms) },
]);
</script>

<template>
  <details class="data-drawer">
    <summary>{{ label('all') }}</summary>
    <div class="score-tables">
      <h4>{{ label('recordings') }}</h4>
      <DataTable :label="label('recordings')" :rows="fidelity"
        :headers="[label('model'), '48 kHz (dB)', '16 kHz (dB)', label('wins'), label('delay'), label('parameters'), label('modelSize')]"/>
      <h4>{{ label('timing') }}</h4>
      <DataTable :label="label('timing')" :rows="performance"
        :headers="[label('model'), 'Rust', 'WASM', 'Rust (ms)', 'WASM (ms)', 'Rust RSS (MiB)', 'WASM RSS (MiB)']"/>
      <p class="evidence-note">{{ label('note') }}</p>
      <h4>{{ label('xeon') }}</h4>
      <DataTable :label="label('referenceLabel')" :rows="reference"
        :headers="[label('model'), 'SI-SDR (dB)', label('source'), label('throughput'), label('latency'), label('parameters'), label('size')]"/>
      <template v-for="room in rooms" :key="room.title">
        <h4>{{ room.title }}</h4>
        <DataTable :label="room.title" :rows="room.rows"
          :headers="[label('model'), label('echo'), label('pause'), label('clean'), 'DNSMOS SIG', 'DNSMOS OVRL', label('clip')]"/>
      </template>
    </div>
  </details>
</template>
