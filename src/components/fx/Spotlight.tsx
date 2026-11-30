import { useEffect, useRef } from 'react';

/**
 * Emerald spotlight that follows the mouse.
 * – Near clickable elements a tangerine ring shows up (`spotlight-near` on body).
 * – Over a button the light shrinks, turns tangerine and flows into the button's
 *   centre until it is gone. On leaving it shoots back out to the cursor
 *   (spring with a little overshoot) and the button gives off a short pulse.
 * – Header and banner take the light in the same way (`data-spot="line"`). They are
 *   wide, so the light flows into their centre line right under the cursor instead of
 *   their centre. On leaving, a pulse runs along their edge from the exit point
 *   (`spot-release` with `--rx`/`--ry`, drawn by `.spot-pulse`).
 */
const isTouch = window.matchMedia('(pointer: coarse)').matches;
const BUTTON_SELECTOR = '.cta-fx, button:not(:disabled)';
const LINE_SELECTOR = '[data-spot="line"]';
/** Parts of a line host that are not the bar itself (the phone menu hangs below the header). */
const LINE_SKIP = '.mobile-nav-panel';
const ABSORB_SCALE = 0.18;
/** Diameter of the free light in px. */
const SIZE = 256;

export function Spotlight() {
  const tealRef = useRef<HTMLDivElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: -400, y: -400, tx: -400, ty: -400, scale: 1, vs: 0, c: 0, tc: 0, h: 0, th: 0, p: 0, tp: 0, a: 0 });
  const hoverFadeRef = useRef(0);

  useEffect(() => {
    if (isTouch) return;
    const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"], .cta-fx';
    const NODE_REFRESH_MS = 1200;
    const RECT_REFRESH_MS = 220;
    const PROX_REFRESH_MS = 55;
    let interactiveNodes: HTMLElement[] = [];
    let interactiveRects: DOMRect[] = [];
    let lastNodeRefresh = 0;
    let lastRectRefresh = 0;
    let lastProxRefresh = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Button the light is flowing into (or just left, while it shoots back out)
    let absorbEl: HTMLElement | null = null;
    let lastEl: HTMLElement | null = null;
    const releaseTimers = new Map<HTMLElement, number>();
    const isLine = (el: HTMLElement) => el.dataset.spot === 'line';

    const isClickable = (el: HTMLElement | null): boolean => {
      while (el && el !== document.body) {
        const tag = el.tagName;
        if (tag === 'A' || tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
        const cs = window.getComputedStyle(el);
        if (cs && cs.cursor === 'pointer') return true;
        el = el.parentElement;
      }
      return false;
    };

    const refreshNodes = () => {
      interactiveNodes = Array.from(document.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR)).slice(0, 180);
    };

    const refreshRects = () => {
      interactiveRects = [];
      for (const node of interactiveNodes) {
        const r = node.getBoundingClientRect();
        if (r.width && r.height) interactiveRects.push(r);
      }
    };

    const refreshTargets = (now: number) => {
      if (!interactiveNodes.length || now - lastNodeRefresh > NODE_REFRESH_MS) {
        refreshNodes();
        lastNodeRefresh = now;
        lastRectRefresh = 0;
      }
      if (!interactiveRects.length || now - lastRectRefresh > RECT_REFRESH_MS) {
        refreshRects();
        lastRectRefresh = now;
      }
    };

    const closestInteractiveDistance = (x: number, y: number): number => {
      let min = Number.POSITIVE_INFINITY;

      for (const r of interactiveRects) {
        const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
        const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
        const d = Math.hypot(dx, dy);
        if (d < min) min = d;
      }

      return min;
    };

    const release = (el: HTMLElement) => {
      const cls = isLine(el) ? 'spot-release' : 'cta-release';
      if (isLine(el)) {
        // The pulse starts where the light leaves the bar
        const r = el.getBoundingClientRect();
        el.style.setProperty('--rx', `${Math.min(r.width, Math.max(0, posRef.current.tx - r.left)).toFixed(1)}px`);
        el.style.setProperty('--ry', `${Math.min(r.height, Math.max(0, posRef.current.ty - r.top)).toFixed(1)}px`);
      }
      el.classList.remove(cls);
      void el.offsetWidth; // restart the pulse animation
      el.classList.add(cls);
      window.clearTimeout(releaseTimers.get(el));
      releaseTimers.set(el, window.setTimeout(() => { el.classList.remove(cls); releaseTimers.delete(el); }, 820));
    };

    /** What takes the light in at this spot: a bar wins over the buttons inside it, so the light stays put. */
    const hostOf = (target: HTMLElement | null): HTMLElement | null => {
      if (!target?.closest) return null;
      const line = target.closest<HTMLElement>(LINE_SELECTOR);
      if (line && !target.closest(LINE_SKIP)) return line;
      return target.closest<HTMLElement>(BUTTON_SELECTOR);
    };

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const clickable = isClickable(target);
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      posRef.current.th = clickable ? 1 : 0;
      const btn = hostOf(target);
      if (btn !== absorbEl) {
        if (absorbEl && posRef.current.a > 0.3) release(absorbEl);
        absorbEl = btn;
        if (btn) lastEl = btn;
      }
    };

    const onLeaveWindow = () => {
      if (absorbEl) release(absorbEl);
      absorbEl = null;
    };

    const onScrollOrResize = () => {
      lastRectRefresh = 0;
    };

    window.addEventListener('mousemove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeaveWindow);
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    refreshNodes();
    refreshRects();
    let raf = 0;

    const loop = (now: number) => {
      const p = posRef.current;
      p.x += (p.tx - p.x) * 0.28;
      p.y += (p.ty - p.y) * 0.28;

      // Absorb progress: 0 = free spotlight, 1 = fully inside the button
      const absorbing = absorbEl !== null && absorbEl.isConnected;
      p.a += ((absorbing ? 1 : 0) - p.a) * (absorbing ? 0.14 : 0.2);
      if (p.a < 0.002) { p.a = 0; lastEl = absorbEl; }

      // Idea 5: proximity-based intensity to improve visibility near interactive elements.
      if (now - lastProxRefresh > PROX_REFRESH_MS) {
        refreshTargets(now);
        const d = closestInteractiveDistance(p.x, p.y);
        p.tp = Math.max(0, 1 - d / 190);
        lastProxRefresh = now;
      }
      p.h += (p.th - p.h) * 0.2;
      p.p += (p.tp - p.p) * 0.1;
      const influenceTarget = Math.max(p.h, p.p * 0.92);
      p.tc = influenceTarget * (1 - p.a);
      // Color: shift to orange fast, back to emerald slow
      const colorRate = p.tc > p.c ? 0.08 : 0.008;
      p.c += (p.tc - p.c) * colorRate;

      // Size as a spring: smooth pull in, small overshoot when shooting back out
      const ts = absorbing ? ABSORB_SCALE : 1;
      if (reduceMotion) {
        p.scale = 1; p.vs = 0;
      } else {
        p.vs += (ts - p.scale) * (absorbing ? 0.09 : 0.16);
        p.vs *= absorbing ? 0.62 : 0.76;
        p.scale += p.vs;
      }

      // Position: drawn towards the button centre while absorbing, for a bar towards its centre line under the cursor
      let x = p.x;
      let y = p.y;
      const el = absorbing ? absorbEl : lastEl;
      if (el && p.a > 0 && !reduceMotion) {
        const r = el.getBoundingClientRect();
        const k = p.a * p.a * (3 - 2 * p.a);
        let cx = r.left + r.width / 2;
        let cy = r.top + r.height / 2;
        if (isLine(el)) {
          const inset = Math.min(r.width, r.height) / 2;
          const lx = Math.min(r.right - inset, Math.max(r.left + inset, p.x));
          cy += (lx - cx) * Math.tan(((Number(el.dataset.spotTilt) || 0) * Math.PI) / 180);
          cx = lx;
        }
        x += (cx - x) * k;
        y += (cy - y) * k;
      }

      const size = SIZE * Math.max(0.05, p.scale);
      const transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
      const baseOpacity = 0.8;
      // Emerald fades out as the light turns tangerine; the tangerine core peaks
      // halfway and is gone once the light is fully inside the button.
      const tealMult = 1 - Math.min(1, p.a / 0.5);
      const coreOpacity = p.a < 0.6 ? p.a / 0.6 : Math.max(0, (1 - p.a) / 0.4) ** 1.5;

      const rfTarget = document.body.classList.contains('game-hovered') || document.body.classList.contains('contact-form-hovered') || document.body.classList.contains('about-photo-hovered') || document.body.classList.contains('projects-card-hovered') || document.body.classList.contains('popup-hovered') || document.body.classList.contains('voice-card-hovered') ? 1 : 0;
      hoverFadeRef.current += (rfTarget - hoverFadeRef.current) * 0.08;
      const rfMult = 1 - hoverFadeRef.current;

      if (tealRef.current) {
        tealRef.current.style.transform = transform;
        tealRef.current.style.width = size + 'px';
        tealRef.current.style.height = size + 'px';
        tealRef.current.style.opacity = String(baseOpacity * (1 - p.c * 0.92) * tealMult * rfMult);
      }

      if (whiteRef.current) {
        whiteRef.current.style.transform = transform;
        whiteRef.current.style.width = size + 'px';
        whiteRef.current.style.height = size + 'px';
        // The ring stays outside: it must not sit inside a button or bar once the light is in
        whiteRef.current.style.opacity = String(baseOpacity * p.c * 0.55 * (1 - p.a) * rfMult);
      }

      if (coreRef.current) {
        coreRef.current.style.transform = transform;
        coreRef.current.style.width = size + 'px';
        coreRef.current.style.height = size + 'px';
        coreRef.current.style.opacity = String(coreOpacity * rfMult);
      }

      document.body.style.setProperty('--spotlight-prox', p.c.toFixed(3));
      document.body.style.setProperty('--spotlight-x', `${p.x.toFixed(1)}px`);
      document.body.style.setProperty('--spotlight-y', `${p.y.toFixed(1)}px`);
      if (p.c > 0.03) {
        document.body.classList.add('spotlight-near');
      } else {
        document.body.classList.remove('spotlight-near');
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow);
      releaseTimers.forEach((t, el) => { window.clearTimeout(t); el.classList.remove('cta-release', 'spot-release'); });
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      document.body.classList.remove('spotlight-near');
      document.body.style.removeProperty('--spotlight-prox');
      document.body.style.removeProperty('--spotlight-x');
      document.body.style.removeProperty('--spotlight-y');
    };
  }, []);

  if (isTouch) return null;

  const sharedStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    pointerEvents: 'none',
    zIndex: 5,
    filter: 'blur(14px)',
    mixBlendMode: 'screen',
    willChange: 'transform, width, height, opacity',
  };

  return (
    <>
      <div
        ref={tealRef}
        aria-hidden
        style={{
          ...sharedStyle,
          background: 'radial-gradient(circle at center, #10B981ee 0%, #10B98188 25%, #10B98133 55%, transparent 75%)',
        }}
      />
      <div
        ref={whiteRef}
        aria-hidden
        style={{
          ...sharedStyle,
          // Ring shape in peach/orange — transparent core keeps button crisp, ring glows around it
          background: 'radial-gradient(circle at center, transparent 0%, transparent 18%, #F58220cc 34%, #F5822066 50%, transparent 68%)',
          opacity: 0,
        }}
      />
      <div
        ref={coreRef}
        aria-hidden
        style={{
          ...sharedStyle,
          background: 'radial-gradient(circle at center, #F58220 0%, #F58220bb 28%, #F5822044 52%, transparent 72%)',
          opacity: 0,
        }}
      />
    </>
  );
}
