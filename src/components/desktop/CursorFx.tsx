import { useEffect, useRef, type RefObject } from 'react';

// Übergang für den Mauszeiger am Rand des Bildschirms (MonitorOS). Der grüne Zeiger selbst ist der Mauszeiger des
// Browsers mit eigenem Bild (desktop.css, „Mauszeiger“) und folgt der Maus deshalb so direkt wie überall sonst.
// Hier entsteht nur, was beim Wechsel zu sehen ist:
//  – hinein: Ein Ring zieht sich um den Zeiger zusammen, ein größeres Abbild des Zeigers fällt in ihn hinein.
//    Beides läuft mit der Maus mit.
//  – hinaus: Der grüne Zeiger bleibt dort stehen, wo er im Bildschirm zuletzt war, und löst sich auf.
// Nur für die Maus. Bei „weniger Bewegung“ wechselt der Zeiger ohne Übergang.

type Shape = 'arrow' | 'hand' | 'text';
// gleiche Aufteilung wie in desktop.css
const HAND = 'a, button:not(:disabled), summary, label, [role="button"]';
const TEXT = 'input, textarea';
// so lange wie die Animationen in desktop.css
const IN_MS = 460;
const OUT_MS = 500;

const shapeOf = (el: Element | null): Shape => (el?.closest(TEXT) ? 'text' : el?.closest(HAND) && !el.closest('.wos-title') ? 'hand' : 'arrow');

type Props = {
  /** der Bildschirm: An seinem Rand wechselt der Zeiger */
  screen: RefObject<HTMLElement>;
  /** Der Desktop läuft. Solange der Bildschirm aus ist oder hochfährt, bleibt der Zeiger, wie er ist. */
  on: boolean;
};

export function CursorFx({ screen, on }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  // letzte Stelle der Maus im Bildschirm; null, solange sie draußen ist
  const last = useRef<{ x: number; y: number; shape: Shape } | null>(null);

  useEffect(() => {
    const el = screen.current, box = layer.current;
    if (!el || !box) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers = new Set<number>();
    let ring: HTMLElement | null = null;      // Ring, der gerade mit dem Zeiger läuft

    const at = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      return { x: Math.min(Math.max(e.clientX - r.left, 0), r.width), y: Math.min(Math.max(e.clientY - r.top, 0), r.height) };
    };
    const place = (fx: HTMLElement, x: number, y: number) => { fx.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
    const show = (kind: 'in' | 'out', x: number, y: number, shape: Shape) => {
      const fx = document.createElement('span');
      fx.className = `wos-cur-fx is-${kind} is-${shape}`;
      fx.append(document.createElement('i'), document.createElement('b'));     // Ring und Abbild des Zeigers
      place(fx, x, y);
      box.append(fx);
      const id = window.setTimeout(() => { timers.delete(id); fx.remove(); if (ring === fx) ring = null; }, kind === 'in' ? IN_MS : OUT_MS);
      timers.add(id);
      return fx;
    };
    const enter = (x: number, y: number, shape: Shape) => {
      if (calm.matches) return;
      ring?.remove();
      ring = show('in', x, y, shape);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      // Das Ereignis nennt nur den Bildschirm, nicht das Element unter der Maus
      const p = at(e), shape = shapeOf(document.elementFromPoint(e.clientX, e.clientY));
      last.current = { ...p, shape };
      if (on) enter(p.x, p.y, shape);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = at(e);
      last.current = { ...p, shape: last.current?.shape ?? 'arrow' };
      if (ring) place(ring, p.x, p.y);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && last.current) last.current.shape = shapeOf(e.target as Element);
    };
    // Zurück bleibt der Zeiger dort, wo er im Bildschirm zuletzt stand, nicht dort, wo die Maus draußen gerade ist
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const was = last.current;
      last.current = null;
      ring?.remove();
      ring = null;
      if (was && on && !calm.matches) show('out', was.x, was.y, was.shape);
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerover', onOver);
    el.addEventListener('pointerleave', onLeave);
    // Der Desktop geht an, während die Maus schon im Bildschirm steht: Auch dann wechselt der Zeiger
    if (on && last.current && el.matches(':hover')) enter(last.current.x, last.current.y, last.current.shape);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerover', onOver);
      el.removeEventListener('pointerleave', onLeave);
      timers.forEach((id) => window.clearTimeout(id));
      box.replaceChildren();
    };
  }, [screen, on]);

  return <div ref={layer} className="wos-cur" aria-hidden />;
}
