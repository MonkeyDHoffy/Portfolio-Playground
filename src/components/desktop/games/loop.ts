// Gemeinsames Werkzeug der kleinen Spiele im Monitor (Pong.tsx, Snake.tsx).

export const INK = { paper: '#F4F7F5', emerald: '#10B981', tangerine: '#F58220', field: '#070a09', cable: '#2c3833' };

export type Phase = 'ready' | 'run' | 'pause' | 'over';

export type GameProps = {
  /** Die Figur sagt einen Satz zum Spiel. */
  say: (text: string) => void;
  /** Das Fenster des Spiels liegt vorn. Sonst pausiert das Spiel. */
  active: boolean;
};

/** Spielschleife: rechnet in festen Schritten und zeichnet einmal je Bild. Gibt die Funktion zum Anhalten zurück. */
export function runLoop(step: (dt: number) => void, draw: () => void, hz = 120): () => void {
  const dt = 1 / hz;
  let raf = 0, last = 0, acc = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    acc += Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    while (acc >= dt) { step(dt); acc -= dt; }
    draw();
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

export type View = { w: number; h: number; dpr: number };

/** Canvas auf die Größe des Spielfelds bringen (höchstens doppelte Auflösung). */
export function fit(canvas: HTMLCanvasElement, field: HTMLElement): View {
  const w = field.clientWidth, h = field.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  return { w, h, dpr };
}

/** Zeiger am Spielfeld festhalten, damit ein Finger über den Rand hinaus weiterziehen kann. */
export function hold(e: { currentTarget: Element; pointerId: number }) {
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Zeiger schon wieder weg: dann eben ohne Festhalten */ }
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Rechteck mit ganz runden Enden (Schläger, Stecker). */
export function pill(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = Math.min(w, h) / 2) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Richtung zu einer Taste: Pfeile und WASD. 0 rechts, 1 unten, 2 links, 3 oben; sonst -1. */
export function keyDir(key: string): number {
  const k = key.length === 1 ? key.toLowerCase() : key;
  return ({ ArrowRight: 0, d: 0, ArrowDown: 1, s: 1, ArrowLeft: 2, a: 2, ArrowUp: 3, w: 3 } as Record<string, number>)[k] ?? -1;
}
