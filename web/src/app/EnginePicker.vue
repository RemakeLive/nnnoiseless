<script setup lang="ts">
import { computed, ref } from 'vue';
import { color, datasets, localIsolator, modelSize, studioEngine } from '../comparison/platforms';
import { t } from '../i18n';
import Picker from '../Picker.vue';
import { hasIsolator } from './isolator';
import { presets } from './models';
import type { Backend } from './types';

const backend = defineModel<Backend>({ required: true });
defineProps<{ disabled: boolean }>();
const bySize = ref(false);
const studioModels = [...datasets.wasm, ...datasets.reference.filter(model =>
  presets.some(preset => preset === studioEngine(model)) &&
  !datasets.wasm.some(measured => measured.name === model.name)
)];
// The two speaker-isolation presets have the same weight size and delay as
// large but are not included in the studio's measured CPU/quality dataset.
const researchPresets = ['rb50', 'rc05'] as const;
const options = computed(() => {
  const models = hasIsolator ? [...studioModels, localIsolator] : studioModels;
  const engines = models.map(model => {
    const value = studioEngine(model) as Backend;
    const wasm = value === 'rnnoise';
    const family = model.comparisonOnly ? 'ONNX Runtime · CPU' : wasm ? 'WebAssembly' : 'FastEnhancer · ONNX';
    const title = wasm || model.comparisonOnly ? model.name : value;
    const rate = '48 kHz';
    return {
      value, order: wasm ? 0 : model.comparisonOnly ? 2 : 1, size: model.mb, color: color(model), badge: modelSize(model),
      label: title + (value === 'large' ? ' ★' : ''),
      group: bySize.value ? undefined : family,
      detail: [bySize.value ? family : '', rate, t('frontier.delay', { value: model.latency })].filter(Boolean).join(' · '),
      keywords: [family, model.name, rate, model.params].join(' '),
    };
  });
  for (const value of researchPresets) {
    if (engines.some(engine => engine.value === value)) continue;
    const size = 2.0893;
    const family = 'FastEnhancer · ONNX';
    engines.push({
      value, order: 1, size, color: '#526ab5', badge: modelSize({ mb: size }), label: value,
      group: bySize.value ? undefined : family,
      detail: [bySize.value ? family : '', '48 kHz', t('frontier.delay', { value: 14.7 })].filter(Boolean).join(' · '),
      keywords: [family, value, '48 kHz'].join(' '),
    });
  }
  return engines.sort((a, b) => {
    if (!bySize.value && a.order !== b.order) return a.order - b.order;
    return a.size - b.size;
  });
});
</script>

<template>
  <Picker id="ctl-backend" v-model="backend" :label="t('studio.settings.engine')" :options="options" :disabled="disabled">
    <template #tools>
      <button type="button" class="size-order" :aria-pressed="bySize" :title="t('frontier.metrics.mb')"
        @click="bySize = !bySize">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3v14m-3-3 3 3 3-3m2-10h2m-2 5h5m-5 5h8"/></svg>
        {{ t('frontier.table.size') }}
      </button>
    </template>
  </Picker>
</template>

<style scoped>
.size-order { font-size: 12px; padding: 4px 7px; gap: 4px; border-color: #cecbc1; background: white; }
.size-order[aria-pressed=true] { background: #262520; color: white; border-color: #262520; }
.size-order[aria-pressed=true]:enabled:hover { background: #403e37; }
.size-order svg { width: 15px; height: 15px; }
</style>
