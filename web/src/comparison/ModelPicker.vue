<script setup lang="ts">
import { computed } from 'vue';
import { t } from '../i18n';
import Picker from '../Picker.vue';
import { color, modelSize, speed, type Model } from './platforms';

const props = defineProps<{ models: Model[]; hidden: Set<string> }>();
defineEmits<{ toggle: [name: string]; visibility: [state: boolean]; reset: [] }>();
const options = computed(() => props.models.map(model => ({
  value: model.name, label: model.name, color: color(model), badge: modelSize(model),
  detail: [t('frontier.params', { value: model.params }), t('frontier.speed', { value: speed(model) })].join(' · '),
  keywords: model.name === 'v9' ? 'medium-speech-v9 FastEnhancer' :
    model.name === 'Voice Isolator' ? 'ONNX CPU' : ['Hush','RNNoise'].includes(model.name) ? '' : 'FastEnhancer',
})));
const visible = computed(() => props.models.map(m => m.name).filter(name => !props.hidden.has(name)));
</script>

<template>
  <Picker id="model-filter" :label="t('frontier.visibility')" :options="options" :selected="visible" @toggle="$emit('toggle', $event)">
    <template #icon>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M2 5h4m4 0h8M2 15h8m4 0h4"/><circle cx="8" cy="5" r="2"/><circle cx="12" cy="15" r="2"/>
      </svg>
    </template>
    <span class="model-count">
      {{ t('frontier.visibility') }} <span>{{ visible.length }} / {{ models.length }}</span>
    </span>
    <template #actions>
      <div class="visibility-actions">
        <button type="button" :disabled="visible.length === models.length" @click="$emit('visibility', true)">{{ t('frontier.showAll') }}</button>
        <button type="button" :disabled="!visible.length" @click="$emit('visibility', false)">{{ t('frontier.hideAll') }}</button>
        <button type="button" @click="$emit('reset')">{{ t('studio.settings.reset') }}</button>
      </div>
    </template>
  </Picker>
</template>

<style scoped>
.picker { margin-left: auto; }
.model-count { display: flex; gap: .75rem; align-items: center; justify-content: space-between; }
.model-count span { font: 650 12px var(--mono); color: #51504a; }
.visibility-actions { display: flex; gap: 4px; padding-top: 6px; border-top: 1px solid #deddd5; margin-top: 4px; }
.visibility-actions button {
  flex: 1; padding: 9px 3px; font: 750 12px/1.3 Manrope,system-ui,sans-serif; color: inherit;
  background: #f2f1eb; border: 0; border-radius: 5px; cursor: pointer;
}
.visibility-actions button:enabled:hover { background: #e6efc6; }
.visibility-actions button:disabled { color: #797974; cursor: default; }
@media (max-width: 620px) { .picker { width: 100%; } }
</style>
