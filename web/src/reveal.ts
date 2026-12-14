import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { useMotion } from './motion';

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3;

// The live chart and the video use the same normalized drawing progress.
// A caller with its own clock supplies progress instead of running this timer.
export function useReveal(root: Ref<HTMLElement | undefined>, duration: number, external: boolean) {
  const { reduced } = useMotion();
  const value = ref(1);
  let observer: IntersectionObserver | undefined;
  let visible = false;
  let frame = 0;
  function finish() {
    cancelAnimationFrame(frame);
    value.value = 1;
  }
  function replay() {
    finish();
    if (external || reduced.value || !visible || document.hidden) return;
    const start = performance.now();
    value.value = 0;
    function draw(now: number) {
      value.value = clamp((now - start) / duration);
      if (value.value < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  watch(reduced, finish, { flush: 'sync' });
  onMounted(() => {
    if (external || !root.value || !window.IntersectionObserver) return;
    observer = new IntersectionObserver(([entry]) => {
      const entering = !visible && entry.isIntersecting;
      visible = entry.isIntersecting;
      if (entering) replay();
      if (!visible) finish();
    });
    observer.observe(root.value);
  });
  onBeforeUnmount(() => {
    observer?.disconnect();
    finish();
  });
  return { value, replay };
}
