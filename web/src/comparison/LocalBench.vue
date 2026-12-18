<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useQueryState } from '../queryState';
import { t } from '../i18n';
import BarChart from './BarChart.vue';
import DataPanel from './DataPanel.vue';
import DataTable from './DataTable.vue';
import TradeoffChart from './TradeoffChart.vue';
import local from './xeon.json';
import { tones, type ChartRow } from './chart';
import { count, format, localModelName, signed } from './ui';

type Run = (typeof local.models)[number]['results'][number];
const metrics = {
  rtf: { option: 'processingCost', unit: 'RTF', scale: 1, higher: false,
    read: (r: Run) => r.rtf, display: (v: number | null) => format(v, 3) },
  quality: { option: 'speechFidelity', unit: 'dB', scale: 10, higher: true,
    read: (r: Run) => r.siSdrDb, display: (v: number | null) => format(v, 2, ' dB') },
  gain: { option: 'change', unit: 'dB', scale: 5, higher: true,
    read: (r: Run) => r.deltaSiSdrDb, display: (v: number | null) => signed(v) },
  tradeoff: { option: 'speedQuality' },
} as const;

const emit = defineEmits<{ draw: [plot: HTMLElement] }>();
const plot = ref<HTMLElement>();
const initialScenario = local.scenarios.find(item => item.id === 'fan')?.id ?? local.scenarios[0].id;
const scenario = ref(initialScenario);
const metric = ref<keyof typeof metrics>('rtf');
const announce = ref(false);
useQueryState(query => {
  scenario.value = local.scenarios.find(item => item.id === query.get('condition'))?.id ?? initialScenario;
  const key = query.get('metric');
  metric.value = key && Object.hasOwn(metrics, key) ? key as keyof typeof metrics : 'rtf';
}, () => ({
  condition: scenario.value === initialScenario ? null : scenario.value,
  metric: metric.value === 'rtf' ? null : metric.value,
}));

watch([scenario, metric], () => {
  announce.value = true;
  if (plot.value) emit('draw', plot.value);
}, { flush: 'post' });

const condition = computed(() => t('research.bench.scenarios.' + scenario.value));
const metricName = computed(() => t('research.bench.metrics.' + metric.value + '.name'));
const metricTest = computed(() => t('research.bench.metrics.' + metric.value + '.test'));
const barMetric = computed(() => metric.value === 'tradeoff' ? null : metrics[metric.value]);
const items = computed(() => local.models.flatMap(model => {
  const run = model.results.find(result => result.scenario === scenario.value);
  return run ? [{ model, run, label: localModelName(model) }] : [];
}));
const points = computed(() => items.value.map(({ model, run, label }) =>
  ({ label, rtf: run.rtf, quality: run.siSdrDb, tone: tones[model.id] })));
const chartRows = computed<ChartRow[]>(() => {
  const spec = barMetric.value;
  if (!spec) return [];
  return items.value.map(({ model, run, label }) => {
    const value = spec.read(run);
    return { label, value, display: spec.display(value), tone: tones[model.id] };
  });
});
const ranked = computed(() => chartRows.value.filter((row): row is ChartRow & { value: number } => row.value !== null)
  .sort((a, b) => barMetric.value?.higher ? b.value - a.value : a.value - b.value));
const finding = computed(() => {
  if (metric.value === 'tradeoff') return t('research.bench.tradeoffFinding', { condition: condition.value });
  const [best, runnerUp] = ranked.value;
  if (!best) return t('research.bench.noFinding', { condition: condition.value });
  const value = best.display + (metric.value === 'rtf' ? ' RTF' : '');
  return t(best.value === runnerUp?.value ? 'research.bench.tie' : 'research.bench.leader', { model: best.label, value });
});
const measurements = computed(() => items.value.map(({ run, label }) => [
  label, format(run.rtf, 4), format(run.elapsedMs, 1, ' ms'), format(run.siSdrDb, 2, ' dB'),
  signed(run.deltaSiSdrDb), count(run.clippedSamples),
]));
const sampleDuration = (samples: number) => format(samples / local.sampleRate * 1000, 2, ' ms');
const timings = computed(() => items.value.map(({ model, label }) => [
  label, sampleDuration(model.hopSamples), format(model.hopP50Ms, 3, ' ms'),
  format(model.hopP99Ms, 3, ' ms'), sampleDuration(model.alignmentSamples),
]));
</script>

<template>
  <section id="explorer" aria-labelledby="local-title" class="section-shell">
    <div class="section-intro">
      <div>
        <p class="kicker"><span class="section-number">02</span> {{ t('research.bench.kicker') }}</p>
        <h2 id="local-title">{{ t('research.bench.title') }}</h2>
      </div>
      <p id="local-subtitle" class="section-deck">
        {{ t('research.bench.description', { cpu: local.provenance.cpu, rate: count(local.sampleRate / 1000), passes: count(local.repeats) }) }}
      </p>
    </div>
    <div class="instrument">
      <div class="control-bar grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label for="scenario">
          <span>{{ t('research.bench.condition') }}</span>
          <select id="scenario" v-model="scenario">
            <option v-for="item in local.scenarios" :key="item.id" :value="item.id">
              {{ t('research.bench.scenarios.' + item.id) }}
            </option>
          </select>
        </label>
        <label for="metric">
          <span>{{ t('research.bench.metric') }}</span>
          <select id="metric" v-model="metric">
            <option v-for="(spec, id) in metrics" :key="id" :value="id">{{ t('research.bench.' + spec.option) }}</option>
          </select>
        </label>
        <span class="instrument-badge">Xeon 8259CL <span>/</span> CPU</span>
      </div>
      <p id="chart-status" class="sr-only" aria-live="polite">
        {{ announce ? [condition, metricName, finding].join('. ') : '' }}
      </p>
      <div id="local-result" class="instrument-body">
        <div ref="plot" class="local-chart">
          <header class="chart-header">
            <div><h3>{{ metricName }}</h3><p>{{ metricTest }}</p></div>
            <span class="condition-tag">{{ condition }}</span>
          </header>
          <TradeoffChart v-if="!barMetric" :key="scenario" :points="points" />
          <template v-else>
            <BarChart
              v-if="ranked.length"
              :rows="chartRows"
              :label="metricName + ' · ' + condition"
              :minimum-scale="barMetric.scale"
              :unit="barMetric.unit"
              :show-budget="metric === 'rtf'"
            />
            <p v-else class="empty-chart">{{ t('research.bench.emptyChart') }}</p>
            <div class="finding">
              <span class="kicker">{{ t('research.bench.finding') }}</span>
              <p>{{ finding }}</p>
            </div>
          </template>
        </div>
        <div class="local-drawers">
          <DataPanel :label="t('research.bench.measurements')">
            <DataTable
              :headers="[t('research.table.model'), 'RTF', t('research.bench.runTime'), 'SI-SDR',
                t('research.bench.changeInput'), t('research.table.fullScaleSamples')]"
              :rows="measurements"
              :label="t('research.bench.detailedMeasurements')"
            />
          </DataPanel>
          <DataPanel :label="t('research.bench.frameTiming')">
            <div>
              <p class="timing-note">{{ t('research.bench.hopNote') }}</p>
              <DataTable
                :headers="[t('research.table.model'), t('research.bench.hop'), t('research.bench.hopP50'),
                  t('research.bench.hopP99'), t('research.bench.alignmentDelay')]"
                :rows="timings"
                :label="t('research.bench.timingsTable')"
              />
            </div>
          </DataPanel>
        </div>
      </div>
    </div>
  </section>
</template>
