import { useEffect, useRef } from 'react';

/**
 * Leuchtender Rand, der dem Cursor folgt (wie bei den Referenzkarten),
 * mit weichem Schein nach außen wie der alte Aura-Effekt.
 * Ins Element legen, das Element braucht position: relative.
 */
type EdgeGlowProps = { radius?: number | string };

const glows = new Set<HTMLElement>();
let listening = false;
let x = -9999;
let y = -9999;
let queued = false;

function paint() {
  queued = false;
  glows.forEach((el) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${x - r.left}px`);
    el.style.setProperty('--gy', `${y - r.top}px`);
  });
}
function queue() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(paint);
  }
}
function onMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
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
      window.addEventListener('scroll', queue, { passive: true });
      listening = true;
    }
    queue();
    return () => {
      glows.delete(el);
      if (glows.size === 0 && listening) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', queue);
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
