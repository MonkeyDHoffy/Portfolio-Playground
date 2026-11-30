import { useEffect } from 'react';

/** Wie weit der Button der Maus folgt (Anteil des Abstands zur Mitte). */
const PULL_X = 0.25;
const PULL_Y = 0.35;

/** Lichtstreifen am Rand: Mitte des hellen Abschnitts im conic-gradient (86 % von 360°). */
const STREAK_DEG = 310;
/** Ab diesem Abstand (px zum Button-Rand) wird der Rand heller. */
const NEAR_PX = 260;

/**
 * Für alle .cta-fx-Buttons: Lichtfleck innen folgt der Maus (--cta-x/--cta-y),
 * der Button zieht sich leicht zur Maus hin (--mag-x/--mag-y) und der
 * Lichtstreifen am Rand zeigt immer zum Cursor, auch von außen (--cta-ang,
 * --cta-near für die Helligkeit nach Abstand).
 */
export function CtaMagnet() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active: HTMLElement | null = null;

    // --- Rand-Licht zielt auf den Cursor ---
    const angles = new WeakMap<HTMLElement, number>();
    let buttons: HTMLElement[] = [];
    let lastQuery = 0;
    let mx = 0;
    let my = 0;
    let settle = 0;
    let raf = 0;

    const aim = (now: number) => {
      raf = 0;
      if (now - lastQuery > 1000) {
        buttons = Array.from(document.querySelectorAll<HTMLElement>('.cta-fx'));
        lastQuery = now;
      }
      const vh = window.innerHeight;
      for (const el of buttons) {
        const r = el.getBoundingClientRect();
        if (!r.width || r.bottom < -100 || r.top > vh + 100) continue;
        const dx = mx - (r.left + r.width / 2);
        const dy = my - (r.top + r.height / 2);
        const target = (Math.atan2(dx, -dy) * 180) / Math.PI - STREAK_DEG;
        const cur = angles.get(el) ?? target;
        const diff = ((target - cur + 540) % 360) - 180; // kürzester Weg
        const next = cur + diff * 0.16;
        angles.set(el, next);
        el.style.setProperty('--cta-ang', `${next.toFixed(1)}deg`);
        const ex = Math.max(r.left - mx, 0, mx - r.right);
        const ey = Math.max(r.top - my, 0, my - r.bottom);
        const near = Math.max(0, 1 - Math.hypot(ex, ey) / NEAR_PX);
        el.style.setProperty('--cta-near', near.toFixed(3));
      }
      if (--settle > 0) raf = requestAnimationFrame(aim);
    };

    const reset = (el: HTMLElement) => {
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX;
      my = e.clientY;
      settle = 45;
      document.documentElement.classList.add('cta-aim');
      if (!raf) raf = requestAnimationFrame(aim);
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

    const onScroll = () => {
      if (!document.documentElement.classList.contains('cta-aim')) return;
      settle = 45;
      if (!raf) raf = requestAnimationFrame(aim);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerleave', onLeave);
      if (active) reset(active);
      if (raf) cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cta-aim');
    };
  }, []);
  return null;
}
