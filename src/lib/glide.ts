/**
 * Klick auf einen Verweis in die Seite (Buttons im Hero, Navigation, „Sag Hallo“ …): Die Seite fährt gemächlich hin,
 * statt in einem Ruck zu springen. So sieht man unterwegs, was das Scrollen auslöst: Die Figur löst sich auf, die
 * Energie läuft durchs Kabel, der Monitor fährt hoch.
 * Die Fahrt hat ein festes Tempo mit sanftem Anlauf und Auslauf, ihre Dauer hängt an der Strecke. Mausrad, Finger,
 * Taste oder ein Griff in die Seite brechen sie ab. Wer weniger Bewegung möchte, springt sofort ans Ziel.
 */
const SHORT = 700;      // bis zu dieser Strecke (px) wächst die Dauer mit der Strecke …
const BASE_MS = 1500;   // … bis hierhin, danach langsamer weiter
const MAX_MS = 4200;
const RAMP_IN = 0.18, RAMP_OUT = 0.32;      // Anteil der Dauer für Anlauf und Auslauf
const KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape']);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Weg (0…1) zur Zeit t (0…1): beschleunigen, gleichmäßig fahren, ausrollen */
const course = (t: number) => {
  const v = 1 / (1 - RAMP_IN / 2 - RAMP_OUT / 2);
  if (t < RAMP_IN) return (v * t * t) / (2 * RAMP_IN);
  if (t > 1 - RAMP_OUT) return 1 - (v * (1 - t) * (1 - t)) / (2 * RAMP_OUT);
  return v * (t - RAMP_IN / 2);
};

export function watchGlide(): () => void {
  const root = document.documentElement;
  let raf = 0;
  // Während der Fahrt ist das weiche Scrollen des Browsers (html: scroll-behavior) aus, sonst zieht er jedes Bild nach
  const halt = () => { if (raf) cancelAnimationFrame(raf); raf = 0; root.style.scrollBehavior = ''; };
  const jump = (top: number) => { root.style.scrollBehavior = 'auto'; window.scrollTo(0, top); };
  // Ziel: Oberkante des Elements abzüglich seines Abstands zum Header (scroll-margin-top), nie hinter das Seitenende
  const goal = (el: HTMLElement) => {
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    return clamp(el.getBoundingClientRect().top + window.scrollY - margin, 0, root.scrollHeight - window.innerHeight);
  };

  const glide = (el: HTMLElement) => {
    halt();
    const from = window.scrollY, dist = Math.abs(goal(el) - from);
    if (dist < 2) return;
    const ms = dist < SHORT ? clamp((dist / SHORT) * BASE_MS, 450, BASE_MS) : Math.min(MAX_MS, BASE_MS + (dist - SHORT) * 0.62);
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - t0) / ms, 0, 1);
      // Das Ziel wird in jedem Bild neu gelesen: Sektionen laden nach und schieben es
      jump(from + (goal(el) - from) * course(t));
      if (t < 1) raf = requestAnimationFrame(tick); else halt();
    };
    raf = requestAnimationFrame(tick);
  };

  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
    const id = link ? decodeURIComponent((link.getAttribute('href') ?? '').slice(1)) : '';
    const el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
    // Per Tastatur ausgelöst: Der Fokus geht mit ans Ziel, wie beim Sprung des Browsers
    if (e.detail === 0) {
      if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); el.style.outline = 'none'; }
      el.focus({ preventScroll: true });
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { jump(goal(el)); halt(); return; }
    glide(el);
  };
  const onKey = (e: KeyboardEvent) => { if (KEYS.has(e.key)) halt(); };

  document.addEventListener('click', onClick);
  window.addEventListener('wheel', halt, { passive: true });
  window.addEventListener('touchstart', halt, { passive: true });
  window.addEventListener('pointerdown', halt, { passive: true });
  window.addEventListener('keydown', onKey);
  return () => {
    halt();
    document.removeEventListener('click', onClick);
    window.removeEventListener('wheel', halt);
    window.removeEventListener('touchstart', halt);
    window.removeEventListener('pointerdown', halt);
    window.removeEventListener('keydown', onKey);
  };
}
