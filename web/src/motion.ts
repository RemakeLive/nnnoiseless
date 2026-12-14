import { computed, onScopeDispose, ref, watchEffect } from 'vue';

const key = 'nnnoiseless.reduce-motion';
const media = matchMedia('(prefers-reduced-motion: reduce)');
const system = ref(media.matches);
const user = ref(false);
try { user.value = localStorage.getItem(key) === 'true'; } catch { /* private window */ }
const reduced = computed(() => system.value || user.value);
let clients = 0;
function followOS() { system.value = media.matches; }

export function useMotion() {
  if (++clients === 1) {
    followOS();
    media.addEventListener('change', followOS);
  }
  watchEffect(() => { document.documentElement.dataset.motion = reduced.value ? 'reduce' : 'full'; });
  onScopeDispose(() => {
    if (!--clients) media.removeEventListener('change', followOS);
  });
  function toggle() {
    if (system.value) return;
    user.value = !user.value;
    try { localStorage.setItem(key, String(user.value)); } catch { /* session only */ }
  }
  return { reduced, system, toggle };
}
