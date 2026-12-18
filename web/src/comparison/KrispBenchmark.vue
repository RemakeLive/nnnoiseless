<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../i18n';
import BarChart from './BarChart.vue';
import DataTable from './DataTable.vue';
import { tones } from './chart';
import evidence from './krisp.json';
import { format } from './ui';

const toneFor = (id: string) => id === 'krisp' ? 'reference' : id === 'input' ? 'input' : tones[id] ?? 'v9';

const pauseBars = computed(() => evidence.pauseRms.rows.map(row => ({
  label: row.label, value: row.median, display: format(row.median, 1), tone: toneFor(row.id),
})));
const low = computed(() => ' ' + t('research.krisp.arrow'));
const pauseRows = computed(() => evidence.pauseRms.rows.map(row => [
  row.label, format(row.median, 1), format(row.callCenter, 1), format(row.phone, 1), format(row.work, 1),
]));
const duoRows = computed(() => evidence.duoSample.rows.map(row => [
  row.model, format(row.wer, 2, ' %'), String(row.deletions), format(row.backgroundWpm, 2),
]));
const corpusRows = computed(() => evidence.fullCorpus.rows.map(row => [
  row.model,
  row.overallWer.map(v => format(v, 2)).join(' / '),
  row.overlapWer.map(v => format(v, 2)).join(' / '),
  row.backgroundWpm.map(v => format(v, 2)).join(' / '),
]));
</script>

<template>
  <article id="krisp-benchmark" class="evidence-card" aria-labelledby="krisp-title">
    <header>
      <p class="kicker evidence-kicker">C / Krisp Voice Isolation</p>
      <h3 id="krisp-title">{{ t('research.krisp.title') }}</h3>
      <p class="evidence-meta">{{ t('research.krisp.meta', { count: evidence.pauseRms.clips }) }}</p>
      <p class="evidence-note">{{ t('research.krisp.legend') }}</p>
    </header>
    <BarChart :rows="pauseBars" :label="t('research.krisp.pauseChart')" :minimum-scale="100" unit="" />
    <p class="evidence-note">{{ t('research.krisp.pauseNote') }}</p>
    <DataTable
      :headers="[t('research.krisp.model'), t('research.krisp.median') + low, 'call center' + low, 'phone' + low, 'work' + low]"
      :rows="pauseRows"
      :label="t('research.krisp.pauseTable')"
    />
  </article>
  <article class="evidence-card evidence-card-continuation" aria-labelledby="krisp-duo-title">
    <h4 id="krisp-duo-title" class="evidence-subhead">{{ t('research.krisp.duoTitle') }}</h4>
    <DataTable
      :headers="[t('research.krisp.model'), t('research.krisp.wer') + low, t('research.krisp.deletions') + low, t('research.krisp.background') + low]"
      :rows="duoRows"
      :label="t('research.krisp.duoTable')"
    />
    <p class="evidence-note">{{ t('research.krisp.duoNote') }}</p>
  </article>
  <article class="evidence-card evidence-card-continuation" aria-labelledby="krisp-corpus-title">
    <h4 id="krisp-corpus-title" class="evidence-subhead">{{ t('research.krisp.corpusTitle') }}</h4>
    <DataTable
      :headers="[t('research.krisp.model'), t('research.krisp.overallWer') + low, t('research.krisp.overlapWer') + low, t('research.krisp.background') + low]"
      :rows="corpusRows"
      :label="t('research.krisp.corpusTable')"
    />
    <p class="evidence-note">{{ t('research.krisp.corpusNote') }}</p>
    <a class="text-link" :href="evidence.source">{{ t('research.krisp.source') }}</a>
  </article>
</template>
