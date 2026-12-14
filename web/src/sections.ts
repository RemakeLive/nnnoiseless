import { onBeforeUnmount, onMounted, ref } from 'vue';

// One reading position, even when several short sections fit on screen or
// the last section can't scroll up to the top. Keep unrelated URL state intact.
export function useSections(ids: string[]) {
  const active = ref(ids[0]);
  const progress = ref(0);
  let frame = 0;
  let observer: ResizeObserver | undefined;
  let target: string | undefined;
  function measure() {
    frame = 0;
    const height = document.documentElement.scrollHeight - innerHeight;
    const y = Math.max(0, scrollY);
    progress.value = height > 0 ? Math.min(1, y / height) : 0;
    const sections = ids.filter(id => document.getElementById(id)?.getClientRects().length);
    const line = Math.min(220, innerHeight * .3);
    const bottom = y >= height - 2;
    // In a short document more than one anchor can resolve to the bottom.
    // Keep the requested section until the reader scrolls away.
    if (!bottom) target = undefined;
    const current = sections.filter(id => document.getElementById(id)!.getBoundingClientRect().top <= line).at(-1);
    active.value = bottom && target ? target : y < 2 ? ids[0] :
      (bottom ? sections.at(-1) : current) ?? ids[0];
    const url = new URL(location.href);
    const key = active.value === ids[0] ? null : active.value;
    if (url.searchParams.get('section') === key) return;
    if (key) url.searchParams.set('section', key);
    else url.searchParams.delete('section');
    const fragment = url.hash.slice(1);
    if (ids.includes(fragment) && fragment !== active.value) url.hash = '';
    history.replaceState(history.state, '', url);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure);
  }
  function restore() {
    const requested = new URLSearchParams(location.search).get('section');
    const id = location.hash.slice(1) || (requested && ids.includes(requested) ? requested : '');
    target = ids.includes(id) && document.getElementById(id) ? id : undefined;
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    schedule();
  }
  onMounted(() => {
    restore();
    observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('popstate', restore);
  });
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('popstate', restore);
  });
  return { active, progress };
}
