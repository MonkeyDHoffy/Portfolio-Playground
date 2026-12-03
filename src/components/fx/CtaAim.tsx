import { useEffect } from 'react';
import { measureNext, mutate } from '../../lib/frame';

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
    let aiming = false;
    let settle = 0;
    let alive = true;
    const shown = new WeakMap<HTMLElement, string>();

    // Erst alle Buttons messen, dann schreiben (lib/frame), und nur, was sich geändert hat
    const aim = () => {
      if (!alive) return;
      const now = performance.now();
      if (now - lastQuery > 1000) {
        buttons = Array.from(document.querySelectorAll<HTMLElement>('.cta-fx'));
        lastQuery = now;
      }
      const vh = window.innerHeight;
      const jobs: Array<[HTMLElement, string, string]> = [];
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
        const ex = Math.max(r.left - mx, 0, mx - r.right);
        const ey = Math.max(r.top - my, 0, my - r.bottom);
        const near = Math.max(0, 1 - Math.hypot(ex, ey) / NEAR_PX);
        jobs.push([el, `${next.toFixed(1)}deg`, near.toFixed(2)]);
      }
      mutate(() => {
        for (const [el, ang, near] of jobs) {
          const key = `${ang}|${near}`;
          if (shown.get(el) === key) continue;
          shown.set(el, key);
          el.style.setProperty('--cta-ang', ang);
          el.style.setProperty('--cta-near', near);
        }
      });
      if (--settle > 0) measureNext(aim, aim);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX;
      my = e.clientY;
      settle = 45;
      if (!aiming) { aiming = true; document.documentElement.classList.add('cta-aim'); }
      measureNext(aim, aim);
    };

    const onScroll = () => {
      if (!aiming) return;
      settle = 45;
      measureNext(aim, aim);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      alive = false;
      document.documentElement.classList.remove('cta-aim');
    };
  }, []);
  return null;
}
