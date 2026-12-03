import { useEffect } from 'react';

/** Lichtstreifen am Rand: Mitte des hellen Abschnitts im conic-gradient (86 % von 360°). */
const STREAK_DEG = 310;
/** Ab diesem Abstand (px zum Button-Rand) wird der Rand heller. */
const NEAR_PX = 260;

/**
 * Für alle .cta-fx-Buttons: Der Lichtstreifen am Rand zeigt immer zum Cursor, auch von außen (--cta-ang,
 * --cta-near für die Helligkeit nach Abstand). Innen bleibt der Button dunkel, und er bleibt an seinem Platz.
 * Gerechnet wird nur, solange sich die Maus bewegt oder die Seite scrollt, und kurz danach.
 */
export function CtaAim() {
  useEffect(() => {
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

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX;
      my = e.clientY;
      settle = 45;
      document.documentElement.classList.add('cta-aim');
      if (!raf) raf = requestAnimationFrame(aim);
    };

    const onScroll = () => {
      if (!document.documentElement.classList.contains('cta-aim')) return;
      settle = 45;
      if (!raf) raf = requestAnimationFrame(aim);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cta-aim');
    };
  }, []);
  return null;
}
