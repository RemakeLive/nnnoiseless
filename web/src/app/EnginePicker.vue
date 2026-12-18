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
// Browser availability comes from shipped presets, not benchmark coverage.
// The retired 516K research variants stay in the comparison charts but no
// longer clutter the studio picker: i10 dominates them all at the same cost.
const retired = new Set(['tono9', 'sala75', 'mix90', 'v9', 'rts', 'dry']);
const studioModels = [...datasets.wasm, ...datasets.reference.filter(model =>
  presets.some(preset => preset === studioEngine(model)) &&
  !datasets.wasm.some(measured => measured.name === model.name)
)].filter(model => !retired.has(model.name));
const options = computed(() => {
  const models = hasIsolator ? [...studioModels, localIsolator] : studioModels;
  const engines = models.map(model => {
    const value = studioEngine(model) as Backend;
    const wasm = value === 'rnnoise' || value === 'hush';
    const family = model.comparisonOnly ? 'ONNX Runtime · CPU' : wasm ? 'WebAssembly' : 'FastEnhancer · ONNX';
    const title = wasm || model.comparisonOnly ? model.name : value;
    const rate = value === 'hush' ? '16 kHz' : '48 kHz';
    return {
      value, order: wasm ? 0 : model.comparisonOnly ? 2 : 1, size: model.mb, color: color(model), badge: modelSize(model),
      label: title + (value === 'i10' ? ' ★' : ''),
      group: bySize.value ? undefined : family,
      detail: [bySize.value ? family : '', rate, t('frontier.delay', { value: model.latency })].filter(Boolean).join(' · '),
      keywords: [family, model.name, rate, model.params].join(' '),
    };
  });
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
