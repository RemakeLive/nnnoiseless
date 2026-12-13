import { waapi } from 'animejs/waapi';

const preference = matchMedia('(prefers-reduced-motion: reduce)');
type Effect = ReturnType<typeof waapi.animate>;

export function createMotion() {
  const effects = new Map<Effect, Element>();
  const allowed = () => !preference.matches && !document.hidden && typeof Element.prototype.animate === 'function';
  function reset(): void {
    for (const effect of effects.keys()) effect.revert();
    effects.clear();
  }
  function run(root: Element, selector: string, params: Parameters<typeof waapi.animate>[1]): void {
    const nodes = root.querySelectorAll<HTMLElement>(selector);
    if (!nodes.length || !allowed()) return;
    const effect = waapi.animate(Array.from(nodes), {
      ...params,
      onComplete(self) { effects.delete(self); },
    });
    effects.set(effect, root);
  }
  preference.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  return {
    intro(): void {
      const scope = document.querySelector('.scope');
      if (scope) run(scope, '.scope-sweep', {
        left: { from: '0%', to: '100%', duration: 700, ease: 'linear' },
        opacity: { from: 0.9, to: 0, delay: 700, duration: 150, ease: 'outSine' },
      });
    },
    draw(root: Element): void {
      run(root, '.bar', {
        scaleX: [0.14, 1], duration: 420, delay: (_, i) => i * 42, ease: 'outCubic',
      });
      run(root, '.tradeoff-dot', {
        opacity: [0.1, 1], duration: 250, delay: (_, i) => i * 55, ease: 'outCubic',
      });
    },
    cancel(root: Element): void {
      for (const [effect, owner] of effects) {
        if (owner === root) {
          effect.revert();
          effects.delete(effect);
        }
      }
    },
  };
}
