import { useEffect, useRef } from 'react';
import { measureNext, mutate } from '../../lib/frame';
import { isLite } from '../../lib/lite';

/**
 * Leuchtender Rand, der dem Cursor folgt (wie bei den Referenzkarten),
 * mit weichem Schein nach außen wie der alte Aura-Effekt.
 * Ins Element legen, das Element braucht position: relative.
 * Gezeichnet wird der Rand nur an den Elementen in Reichweite des Cursors (.is-near), alle anderen sind aus.
 */
type EdgeGlowProps = { radius?: number | string };

/** So weit vor dem Rand eines Elements beginnt sein Schein (px): der Radius des Lichtflecks. */
const REACH = 300;

const glows = new Set<HTMLElement>();
const lit = new WeakSet<HTMLElement>();
let listening = false;
let x = -9999;
let y = -9999;
/** Erst mit der ersten echten Mausbewegung gibt es etwas zu zeichnen. */
let seen = false;

function paint() {
  if (!seen) return;
  const jobs: Array<[HTMLElement, boolean, number, number]> = [];
  glows.forEach((el) => {
    // Das Element selbst ist aus, solange der Cursor fern ist: gemessen wird sein Träger, den es ganz ausfüllt
    const host = el.parentElement;
    if (!host) return;
    const r = host.getBoundingClientRect();
    const near = r.width > 0 && x > r.left - REACH && x < r.right + REACH && y > r.top - REACH && y < r.bottom + REACH;
    jobs.push([el, near, x - r.left, y - r.top]);
  });
  mutate(() => {
    for (const [el, near, gx, gy] of jobs) {
      if (near) {
        el.style.setProperty('--gx', `${gx.toFixed(1)}px`);
        el.style.setProperty('--gy', `${gy.toFixed(1)}px`);
      }
      if (near !== lit.has(el)) {
        if (near) lit.add(el); else lit.delete(el);
        el.classList.toggle('is-near', near);
      }
    }
  });
}
const queue = () => measureNext(paint, paint);
// Sparsame Fassung (lib/lite.ts): Beim Scrollen wird nicht in jedem Bild nachgezogen, sondern einmal, wenn es steht.
// Jedes Nachziehen zeichnet Rand und Schein der Karten in Reichweite neu.
const SETTLE_MS = 160;
let settle = 0;
const onScroll = () => {
  if (!isLite()) { queue(); return; }
  window.clearTimeout(settle);
  settle = window.setTimeout(queue, SETTLE_MS);
};
function onMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  seen = true;
  x = e.clientX;
  y = e.clientY;
  queue();
}

export function EdgeGlow({ radius }: EdgeGlowProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    glows.add(el);
    if (!listening) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      listening = true;
    }
    queue();
    return () => {
      glows.delete(el);
      if (glows.size === 0 && listening) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', onScroll);
        listening = false;
      }
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="edge-glow"
      style={radius !== undefined ? { borderRadius: radius } : undefined}
    >
      <span className="edge-glow-halo" />
    </span>
  );
}
