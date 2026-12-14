<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { localizedHref, t } from '../i18n';
import { axes, scoreModels, type Metric } from './frontier';
import { color, datasets, localIsolator, localReference, number, publishedRooms, speed, studioEngine, type Platform } from './platforms';
import { format } from './ui';
import FrontierPlot from './FrontierPlot.vue';
import BenchmarkTables from './BenchmarkTables.vue';
import ModelDimensions from './ModelDimensions.vue';

const requested = new URLSearchParams(location.search).get('engine');
const linkedModel = requested === 'voice-isolator' ? localIsolator :
  datasets.wasm.find(model => studioEngine(model) === requested);
const platform = ref<Platform>(linkedModel?.comparisonOnly ? 'rust' : linkedModel ? 'wasm' : 'reference');
const hidden = ref(new Set<string>(linkedModel?.name === 'RNNoise' ? [] : ['RNNoise']));
const metric = ref<Metric>('quality');
const selected = ref(linkedModel?.name ?? 'tono9');
const reference = computed(() => platform.value === 'reference');
const speech = computed(() => metric.value === 'quality' || metric.value === 'narrow');
const platformName = computed(() => reference.value ? t('frontier.reference') :
  platform.value === 'rust' ? 'BC-250 · Rust' : 'BC-250 · WebAssembly');
watch(platform, () => {
  if (reference.value && metric.value === 'narrow') metric.value = 'quality';
}, { flush: 'sync' });
const available = computed(() => {
  if (reference.value) return speech.value ? datasets.reference : publishedRooms;
  const rows = datasets[platform.value];
  return metric.value === 'quality' ? [...rows, localIsolator] : rows;
});
const points = computed(() => scoreModels(available.value.filter(m => !hidden.value.has(m.name)), metric.value));
const current = computed(() => points.value.find(p => p.model.name === selected.value) ?? points.value[0]);
watch(points, () => { selected.value = current.value?.model.name ?? ''; });
const engine = computed(() => current.value && studioEngine(current.value.model));
const showOverlay = computed(() => points.value.some(p => p.model.comparisonOnly));

function toggle(name: string) {
  if (hidden.value.delete(name)) selected.value = name;
  else hidden.value.add(name);
}

function setVisible(visible: boolean) {
  for (const { name } of available.value) {
    if (visible) hidden.value.delete(name);
    else hidden.value.add(name);
  }
}

function openReference() {
  platform.value = 'reference';
  hidden.value.delete('Voice Isolator');
  selected.value = 'Voice Isolator';
}

const source = computed(() => {
  if (speech.value) return t(reference.value ? 'frontier.referenceFiles' : 'frontier.files');
  return t(reference.value ? 'frontier.publishedRooms' : 'frontier.localRooms');
});
const readout = computed(() => {
  if (!current.value) return '';
  const { model, score, efficient } = current.value;
  const local = reference.value ? speech.value && localReference.has(model.name) : !model.comparisonOnly;
  const fields = [
    model.name, t('frontier.speed', { value: speed(model) }),
    format(score, 2, ' ' + axes[metric.value].unit), t(local ? 'frontier.local' : 'frontier.published'),
  ];
  if (model.wins && model.name !== 'RNNoise' && speech.value) {
    fields.push(t('frontier.wins', { value: model.wins[metric.value === 'quality' ? 0 : 1] }));
  }
  if (model.ms != null) fields.push(t('frontier.elapsed', { value: format(model.ms, 1) }), format(model.mib!, 1) + ' MiB RSS');
  fields.push((model.comparisonOnly ? format(model.mb, 2) : number(model.mb)) + ' MB', t('frontier.delay', { value: number(model.latency) }),
    t('frontier.params', { value: model.params }));
  if (model.comparisonOnly) fields.push('ONNX Runtime · CPU · FP16');
  else fields.push(t(efficient ? 'frontier.onFrontier' : 'frontier.offFrontier'));
  return fields.join(' · ');
});

const repo = 'https://github.com/hernan-lc/fastenhancer-students/blob/39c341edfb2421464078110bf912e22dcb89bd4b/';
const links = {
  download: 'https://huggingface.co/melser/fastenhancer-students-onnx',
  local: 'https://github.com/nglmercer/nnnoiseless/blob/main/docs/benchmarks/README.md',
  published: 'https://github.com/nglmercer/nnnoiseless/issues/14',
  cpu: repo + 'README.md',
  files: repo + 'docs/strict-p257-tono9.json',
  rooms: repo + 'docs/informe-iter3-tono9.md',
  perceptual: repo + 'docs/informe-iter4-limite-perceptual.md',
};
</script>

<template>
  <section id="frontier" aria-labelledby="frontier-title" class="section-shell">
    <div class="section-intro">
      <div>
        <p class="kicker"><span class="section-number">01</span> {{ t('frontier.label') }}</p>
        <h2 id="frontier-title">{{ t('frontier.title') }}</h2>
      </div>
      <p class="section-deck">{{ t('frontier.intro') }}</p>
    </div>
    <div class="research-panel">
      <div id="research-figure">
        <div class="research-head">
          <div>
            <p class="kicker">nnnoiseless / LAB</p>
            <h3 id="score-title">{{ t('frontier.axes.' + metric) }}</h3>
          </div>
          <div class="research-controls">
            <select id="platform" v-model="platform" :aria-label="t('frontier.runtime')">
              <option value="rust">BC-250 · Rust</option>
              <option value="wasm">BC-250 · WebAssembly</option>
              <option value="reference">{{ t('frontier.reference') }}</option>
            </select>
            <select id="score" v-model="metric" :aria-label="t('frontier.score')">
              <option v-for="(axis, key) in axes" :key="key" :value="key"
                :disabled="reference && key === 'narrow'" :hidden="reference && key === 'narrow'">{{ axis.label }}</option>
            </select>
          </div>
        </div>
        <div class="research-key">
          <span class="quadrant">{{ t('frontier.quadrant') }}</span>
          <span class="boundary">{{ t('frontier.pareto') }}</span>
          <div class="visibility-actions">
            <output aria-live="polite">{{ points.length }} / {{ available.length }}</output>
            <button type="button" :disabled="points.length === available.length" @click="setVisible(true)">{{ t('frontier.showAll') }}</button>
            <button type="button" :disabled="!points.length" @click="setVisible(false)">{{ t('frontier.hideAll') }}</button>
          </div>
        </div>
        <div id="model-key" role="group" :aria-label="t('frontier.visibility')">
          <button v-for="model in available" :key="model.name" type="button" :style="{ '--family': color(model) }"
            :aria-label="model.name" :aria-pressed="!hidden.has(model.name)" aria-controls="scatter"
            @click="toggle(model.name)">
            {{ model.name }}
            <small v-if="model.comparisonOnly">ONNX</small>
            <small v-else-if="reference && speech && localReference.has(model.name)">{{ t('frontier.localTag') }}</small>
          </button>
          <button v-if="!reference && metric !== 'quality'" type="button" class="reference-shortcut" @click="openReference">
            Voice Isolator · Xeon ↗
          </button>
        </div>
        <div id="scatter">
          <FrontierPlot v-if="points.length" :points="points" :metric="metric" :selected="selected" @select="selected = $event"/>
          <div v-else class="empty-plot" role="status">
            {{ t('frontier.empty') }}
            <button type="button" @click="setVisible(true)">{{ t('frontier.showAll') }}</button>
          </div>
        </div>
        <div class="research-foot">
          <span id="score-source">{{ source }}</span>
          <span id="platform-source">{{ reference ? t('frontier.xeon') : t('frontier.median', { platform: platformName }) }}</span>
          <span v-if="showOverlay" class="overlay-note"><b>Voice Isolator</b> · {{ t('frontier.overlay') }}</span>
        </div>
      </div>
      <div id="frontier-chart">
        <div v-if="points.length" class="frontier-choices">
          <button v-for="{ model } in points" :key="model.name" type="button" :style="{ '--family': color(model) }"
            :aria-pressed="selected === model.name" @click="selected = model.name" @focus="selected = model.name">{{ model.name }}</button>
        </div>
        <div v-if="points.length" class="frontier-selection">
          <p class="frontier-readout" aria-live="polite">{{ readout }}</p>
          <a v-if="engine" class="listen-link" :href="localizedHref('./index.html?engine=' + engine)">
            {{ t('frontier.listen', { model: selected }) }} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <BenchmarkTables/>
      </div>
    </div>
    <div class="frontier-findings">
      <p v-for="[title, body] in [['bandTitle','bands'], ['howTitle','how'], ['platformTitle','platforms']]" :key="title">
        <strong>{{ t('frontier.' + title) }}</strong> {{ t('frontier.' + body) }}
      </p>
    </div>
    <h3 class="research-heading">{{ t('frontier.comparison') }}</h3>
    <div class="decisions">
      <table :aria-label="t('frontier.decisionLabel')">
        <thead><tr><th scope="col">{{ t('frontier.useCase') }}</th><th scope="col">{{ t('frontier.change') }}</th></tr></thead>
        <tbody>
          <tr v-for="key in ['speech', 'echo', 'clean', 'live', 'lowPower', 'room']" :key="key">
            <th scope="row">{{ t('frontier.' + key + '.title') }}</th>
            <td>{{ t('frontier.' + key + '.detail') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModelDimensions :hidden-models="hidden" :platform="platform" :platform-name="platformName"/>
    <div id="research-links">
      <a v-for="(href, key) in links" :key="key" class="text-link" :href="href">{{ t('frontier.sources.' + key) }}</a>
    </div>
  </section>
</template>
