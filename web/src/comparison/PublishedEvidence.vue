<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../i18n';
import BarChart from './BarChart.vue';
import KrispBenchmark from './KrispBenchmark.vue';
import DataPanel from './DataPanel.vue';
import DataTable from './DataTable.vue';
import { tones } from './chart';
import evidence from './published.json';
import { count, format, httpsSource, signed } from './ui';

const { validation, reverberation } = evidence;
const paired = validation.pairedV9VsVoiceIsolator;
const modelName = (row: { id: string; label: string }) => {
  if (row.id === 'input') return t('research.published.input');
  if (row.id === 'vi') return t('research.published.voiceIsolator');
  return row.label;
};

const speechBars = computed(() => validation.rows.map(row => ({
  label: modelName(row), value: row.mean, display: format(row.mean, 2, ' dB'), tone: tones[row.id],
})));
const echoBars = computed(() => reverberation.rows.map(row => ({
  label: modelName(row), value: row.tailRms, display: format(row.tailRms, 5), tone: tones[row.id],
})));
const speechRows = computed(() => validation.rows.map(row => [
  modelName(row), format(row.mean, 2, ' dB'), format(row.p5, 2, ' dB'), format(row.median, 2, ' dB'),
]));
const echoRows = computed(() => reverberation.rows.map(row => [
  modelName(row), format(row.tailRms, 5), signed(row.dryGain), format(row.cleanSisdR, 2, ' dB'), count(row.clipped),
]));
const speechSource = httpsSource(validation.source);
const echoSource = httpsSource(reverberation.source);
</script>

<template>
  <section id="published" aria-labelledby="published-title" class="section-shell">
    <div class="section-intro">
      <div>
        <p class="kicker"><span class="section-number">03</span> {{ t('research.published.kicker') }}</p>
        <h2 id="published-title">{{ t('research.published.title') }}</h2>
      </div>
      <p class="section-deck">{{ t('research.published.description') }}</p>
    </div>
    <div class="evidence-grid grid gap-4 lg:grid-cols-2">
      <article id="validation" class="evidence-card" aria-labelledby="speech-title">
        <header>
          <p class="kicker evidence-kicker">A / VoiceBank–DEMAND p257</p>
          <h3 id="speech-title">{{ t('research.published.speechTitle') }}</h3>
          <p class="evidence-meta">{{ t('research.published.speechMeta', { count: count(validation.clips) }) }}</p>
        </header>
        <BarChart :rows="speechBars" :label="t('research.published.speechChart')" :minimum-scale="20" unit="dB" />
        <p class="evidence-note">
          {{ t('research.published.speechNote', { mean: signed(paired.mean, 3), low: format(paired.ci95[0], 3), high: format(paired.ci95[1], 3) }) }}
        </p>
        <DataPanel :label="t('research.published.speechScores')">
          <DataTable
            :headers="[t('research.table.model'), t('research.published.mean'), 'P5', t('research.published.median')]"
            :rows="speechRows" :label="t('research.published.speechTable')"
          />
        </DataPanel>
        <a class="text-link" :href="speechSource">{{ t('research.published.speechSource') }}</a>
      </article>
      <article id="reverberation" class="evidence-card" aria-labelledby="echo-title">
        <header>
          <p class="kicker evidence-kicker">{{ t('research.published.echoKicker') }}</p>
          <h3 id="echo-title">{{ t('research.published.echoTitle') }}</h3>
          <p class="evidence-meta">{{ t('research.published.echoMeta', { count: count(reverberation.cases) }) }}</p>
        </header>
        <BarChart :rows="echoBars" :label="t('research.published.echoChart')" :minimum-scale="0.006" unit="RMS" />
        <p class="evidence-note">{{ t('research.published.echoNote') }}</p>
        <DataPanel :label="t('research.published.echoScores')">
          <DataTable
            :headers="[t('research.table.model'), t('research.published.tailRms'), t('research.published.directGain'),
              t('research.published.cleanScore'), t('research.table.fullScaleSamples')]"
            :rows="echoRows" :label="t('research.published.echoTable')"
          />
        </DataPanel>
        <a class="text-link" :href="echoSource">{{ t('research.published.echoSource') }}</a>
      </article>
      <KrispBenchmark />
    </div>
  </section>
</template>
