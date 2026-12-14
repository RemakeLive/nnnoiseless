import { waapi } from 'animejs/waapi';

type Effect = ReturnType<typeof waapi.animate>;

export function createMotion(preference: { readonly value: boolean }) {
  const effects = new Map<Effect, Element>();
  const allowed = () => !preference.value && !document.hidden && typeof Element.prototype.animate === 'function';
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
  function onVisibilityChange(): void {
    if (document.hidden) reset();
  }
  document.addEventListener('visibilitychange', onVisibilityChange);
  return {
    intro(scope: Element): void {
      run(scope, '.scope-sweep', {
        left: { from: '0%', to: '100%', duration: 700, ease: 'linear' },
        opacity: { from: 0.9, to: 0, delay: 700, duration: 150, ease: 'outSine' },
      });
    },
    draw(root: Element): void {
      run(root, '.section-number, h2, .section-deck, li:not(.chart-row)', {
        y: [14, 0], opacity: [.15, 1], duration: 480, delay: (_, i) => i * 60, ease: 'outCubic',
      });
      run(root, '.bar, .dimension-bar', {
        scaleX: [0.14, 1], duration: 420, delay: (_, i) => i * 42, ease: 'outCubic',
      });
      run(root, '.tradeoff-dot', {
        opacity: [0.1, 1], duration: 250, delay: (_, i) => i * 55, ease: 'outCubic',
      });
    },
    dispose(): void {
      reset();
      document.removeEventListener('visibilitychange', onVisibilityChange);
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
