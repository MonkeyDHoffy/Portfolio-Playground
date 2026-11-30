import { useEffect } from 'react';

/** Wie weit der Button der Maus folgt (Anteil des Abstands zur Mitte). */
const PULL_X = 0.25;
const PULL_Y = 0.35;

/**
 * Für alle .cta-fx-Buttons: Lichtfleck innen folgt der Maus (--cta-x/--cta-y)
 * und der Button zieht sich leicht zur Maus hin (--mag-x/--mag-y).
 */
export function CtaMagnet() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active: HTMLElement | null = null;

    const reset = (el: HTMLElement) => {
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>('.cta-fx') : null;
      if (active && active !== target) reset(active);
      active = target;
      if (!target) return;
      const r = target.getBoundingClientRect();
      // Position ohne den aktuellen Magnet-Versatz messen, sonst schaukelt es sich auf
      const offX = parseFloat(target.style.getPropertyValue('--mag-x')) || 0;
      const offY = parseFloat(target.style.getPropertyValue('--mag-y')) || 0;
      const left = r.left - offX;
      const top = r.top - offY;
      target.style.setProperty('--cta-x', `${e.clientX - r.left}px`);
      target.style.setProperty('--cta-y', `${e.clientY - r.top}px`);
      if (reduce) return;
      const dx = e.clientX - (left + r.width / 2);
      const dy = e.clientY - (top + r.height / 2);
      target.style.setProperty('--mag-x', `${(dx * PULL_X).toFixed(1)}px`);
      target.style.setProperty('--mag-y', `${(dy * PULL_Y).toFixed(1)}px`);
    };
    const onLeave = () => {
      if (active) reset(active);
      active = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (active) reset(active);
    };
  }, []);
  return null;
}
