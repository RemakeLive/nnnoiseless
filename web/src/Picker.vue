<script lang="ts">
export interface Choice<Value extends string = string> {
  value: Value;
  label: string;
  group?: string;
  detail?: string;
  badge?: string;
  color?: string;
  lang?: string;
  keywords?: string;
}
</script>

<script setup lang="ts" generic="T extends string">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { t } from './i18n';

const props = defineProps<{
  id: string; label: string; options: Choice<T>[]; disabled?: boolean;
  modelValue?: T; selected?: string[];
}>();
const emit = defineEmits<{ 'update:modelValue': [value: T]; toggle: [value: T] }>();
const trigger = ref<HTMLButtonElement>();
const panel = ref<HTMLElement>();
const search = ref<HTMLInputElement>();
const open = ref(false);
const query = ref('');
const active = shallowRef<T>();
const current = computed(() => props.options.find(item => item.value === props.modelValue));
const chosen = (value: T) => props.selected?.includes(value) ?? props.modelValue === value;
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const results = computed(() => {
  const terms = fold(query.value).trim().split(/\s+/);
  return props.options.filter(item => {
    const text = fold([item.label, item.value, item.group, item.detail, item.badge, item.keywords].join(' '));
    return terms.every(term => text.includes(term));
  });
});
const index = computed(() => results.value.findIndex(item => item.value === active.value));
const rowId = (i: number) => props.id + '-option-' + i;

// A native popover gives us light dismissal, Escape and the top layer.
// Reposition when a scroll or the on-screen keyboard changes available space.
function position() {
  if (!open.value || !trigger.value || !panel.value) return;
  const rect = trigger.value.getBoundingClientRect();
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const left = viewport?.offsetLeft ?? 0;
  const bottom = top + (viewport?.height ?? innerHeight);
  const right = left + (viewport?.width ?? innerWidth);
  const above = rect.top - top - 14;
  const below = bottom - rect.bottom - 14;
  const up = below < 360 && above > below;
  // On small screens the keyboard may leave too little room on either side.
  // Allow overlap with the trigger so search and at least one row still fit.
  const height = Math.min(438, bottom - top - 16, Math.max(190, up ? above : below));
  const width = Math.min(right - left - 16, Math.max(rect.width, 344));
  const x = rect.right > right - 344 ? rect.right - width : rect.left;
  const y = up
    ? Math.min(bottom - 8, Math.max(top + 8 + height, rect.top - 6))
    : Math.max(top + 8, Math.min(bottom - 8 - height, rect.bottom + 6));
  Object.assign(panel.value.style, {
    width: width + 'px', left: Math.max(left + 8, Math.min(x, right - width - 8)) + 'px',
    top: y + 'px', transform: up ? 'translateY(-100%)' : 'none',
    maxHeight: height + 'px',
  });
}

function selectRow(item?: Choice<T>) {
  active.value = item?.value;
  nextTick(() => {
    const row = document.getElementById(rowId(index.value));
    if (open.value && row) row.scrollIntoView({ block: 'nearest' });
  });
}

watch(results, rows => {
  if (open.value) selectRow(rows.find(item => !query.value && chosen(item.value)) ?? rows[0]);
});

let events: AbortController | undefined;
onBeforeUnmount(() => events?.abort());
function onToggle() {
  events?.abort();
  open.value = !!panel.value?.matches(':popover-open');
  query.value = '';
  if (!open.value) return;
  position();
  selectRow(results.value.find(item => chosen(item.value)) ?? results.value[0]);
  search.value?.focus({ preventScroll: true });
  events = new AbortController();
  const { signal } = events;
  window.addEventListener('scroll', position, { signal });
  window.addEventListener('resize', position, { signal });
  window.visualViewport?.addEventListener('resize', position, { signal });
  window.visualViewport?.addEventListener('scroll', position, { signal });
}

function choose(value: T) {
  if (props.selected) {
    emit('toggle', value);
  } else {
    panel.value?.hidePopover();
    trigger.value?.focus({ preventScroll: true });
    emit('update:modelValue', value);
  }
}

function navigate(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    panel.value?.hidePopover();
    trigger.value?.focus({ preventScroll: true });
    return;
  }
  if (!results.value.length) return;
  const rows = results.value;
  const i = index.value;
  if (event.key === 'ArrowDown') selectRow(rows[(i + 1) % rows.length]);
  else if (event.key === 'ArrowUp') selectRow(rows[i > 0 ? i - 1 : rows.length - 1]);
  else if (event.key === 'Home' && !query.value) selectRow(rows[0]);
  else if (event.key === 'End' && !query.value) selectRow(rows.at(-1));
  else if (event.key === 'Enter' && rows[i]) choose(rows[i].value);
  else return;
  event.preventDefault();
}

// Let a second click toggle the popover natively. Moving focus back to the
// trigger on mousedown would dismiss it first, then the click would reopen it.
function keepFocus(event: MouseEvent) {
  if (open.value) event.preventDefault();
}

function leave(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !panel.value?.contains(event.relatedTarget)) panel.value?.hidePopover();
}
</script>

<template>
  <div class="picker">
    <button ref="trigger" :id="id" class="picker-trigger" type="button" :disabled="disabled"
      :popovertarget="id + '-panel'" aria-haspopup="dialog" :aria-expanded="open"
      :data-value="modelValue" @mousedown="keepFocus" @keydown.down.prevent="panel?.showPopover()">
      <span v-if="!selected" class="picker-label">{{ label }}</span>
      <slot name="icon" />
      <i v-if="current?.color" class="dot" :style="{ background: current.color }" aria-hidden="true"/>
      <span class="picker-value" :lang="current?.lang"><slot>{{ current?.label }}</slot></span>
      <span v-if="current?.badge" class="meta">{{ current.badge }}</span>
      <svg class="chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <div ref="panel" :id="id + '-panel'" class="picker-panel" popover="auto" role="dialog" :aria-label="label"
      @toggle="onToggle" @focusout="leave" @click="search?.focus({ preventScroll: true })">
      <div class="picker-search">
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.8"/><path d="m13 13 4.5 4.5"/></svg>
        <input ref="search" type="search" role="combobox" autocomplete="off" spellcheck="false" v-model="query"
          :aria-label="label" :placeholder="t('studio.picker.search')" :aria-expanded="open"
          aria-autocomplete="list" :aria-controls="id + '-list'" :aria-activedescendant="index >= 0 ? rowId(index) : undefined"
          @keydown="navigate">
        <slot name="tools" />
      </div>
      <div :id="id + '-list'" role="listbox" :aria-label="label" :aria-multiselectable="selected ? true : undefined" class="picker-list">
        <template v-for="(item,i) in results" :key="item.value">
          <div v-if="item.group && item.group !== results[i-1]?.group" class="group-label" aria-hidden="true">{{ item.group }}</div>
          <div :id="rowId(i)" role="option" :aria-selected="chosen(item.value)" :data-value="item.value"
            :aria-description="item.group" :class="{ highlighted: active === item.value }" @pointermove="active = item.value"
            @mousedown.prevent @click="choose(item.value)">
            <i v-if="item.color" class="dot" :style="{ background: item.color }" aria-hidden="true"/>
            <span class="choice">
              <span :lang="item.lang">{{ item.label }}</span>
              <small v-if="item.detail">{{ item.detail }}</small>
            </span>
            <span v-if="item.badge" class="meta">{{ item.badge }}</span>
            <span class="check" :class="{ box: selected }" aria-hidden="true">
              <svg v-if="chosen(item.value)" viewBox="0 0 20 20"><path d="m4 10 4 4 8-8"/></svg>
            </span>
          </div>
        </template>
      </div>
      <p v-if="!results.length" role="status">{{ t('studio.picker.empty') }}</p>
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.picker { min-width: 0; }
.picker svg, .picker :slotted(svg) {
  width: 17px; height: 17px; flex: none; fill: none; stroke: currentColor;
  stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round;
}
.picker .picker-trigger {
  display: flex; width: 100%; min-height: 42px; padding: 0 11px; align-items: center; gap: 9px;
  border: 1px solid var(--line); border-radius: 6px; background: transparent; color: var(--ink);
  font: 750 14px/1.4 Manrope, system-ui, sans-serif; cursor: pointer; text-align: left;
}
.picker .picker-trigger:enabled:is(:hover,[aria-expanded=true]) { border-color: #615f57; background: #fffdf8; }
.picker-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.picker-value { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
[aria-expanded=true] .chevron { transform: rotate(180deg); }
.picker-panel {
  position: fixed; inset: auto; margin: 0; padding: 6px; border: 1px solid #c9c6bb;
  background: #fffefa; color: var(--ink); box-shadow: 0 12px 36px #25231c21, 0 2px 5px #25231c0d;
  border-radius: 10px; font: 700 14px/1.4 Manrope,system-ui,sans-serif;
}
.picker-panel:popover-open { display: flex; flex-direction: column; }
.picker-search { display: flex; align-items: center; flex: none; gap: 8px; padding: 0 10px; background: #f2f1eb; border-radius: 5px; }
.picker-search:focus-within { box-shadow: inset 0 0 0 1px #848174; }
.picker-search input {
  padding: 0; margin: 0; background: transparent; color: inherit; height: 38px; font: inherit; font-weight: 550;
  min-width: 0; flex: 1; outline: none; border: 0;
}
.picker-search input::placeholder { color: #68665e; }
.picker-list { margin-top: 5px; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.group-label { padding: 9px 9px 5px; color: #605e56; font: 700 11px/1.4 var(--mono); text-transform: uppercase; letter-spacing: .04em; }
[role=option] { padding: 8px 9px; display: flex; align-items: center; gap: 10px; cursor: pointer; min-height: 41px; border-radius: 5px; scroll-margin: 0; }
[role=option][aria-selected=true] { background: #f1f6df; }
[role=option].highlighted { background: #eae9e2; }
[role=option].highlighted[aria-selected=true] { background: #e4efb9; }
.dot { width: 9px; height: 9px; flex: none; border-radius: 50%; }
.choice { flex: 1; overflow-wrap: anywhere; }
.choice small { display: block; margin-top: 2px; font-size: 12px; font-weight: 550; color: #5c5a53; }
.meta { font: 600 12px/1.4 var(--mono); white-space: nowrap; color: #51504a; }
.check { display: grid; flex: none; width: 17px; height: 17px; place-items: center; }
.check.box { border: 1px solid #aca99f; border-radius: 4px; }
[aria-selected=true] .box { background: #262520; color: #fff; border-color: #262520; }
.check svg { stroke-width: 2.4; width: 15px; height: 15px; }
.picker-panel p { color: #615f57; margin: 18px 8px; font-size: 13px; text-align: center; }
@media (pointer: coarse) { .picker-search input { font-size: 16px; } }
</style>
