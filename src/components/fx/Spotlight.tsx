import { useEffect, useRef } from 'react';
import { spot, emitSpotMove } from './spotlightState';
import { isLite } from '../../lib/lite';

/**
 * Emerald spotlight that sits exactly on the mouse: no smoothing, the light is where the cursor is.
 * The loop only runs while something changes (cursor, scroll, a fade still in progress) and sleeps otherwise.
 * – Near clickable elements a tangerine ring shows up and the buttons glow (`data-lit` and `--spot-prox` on each
 *   `.cta-fx`, not on body: a variable on body would recalculate the styles of the whole page on every change).
 * – Over a button the light shrinks, turns tangerine and flows into the button's
 *   centre until it is gone. On leaving it shoots back out to the cursor
 *   (spring with a little overshoot) and the button gives off a short pulse.
 * – Header and banner take the light in the same way (`data-spot="line"`). They are
 *   wide, so the light flows into their centre line right under the cursor instead of
 *   their centre. On leaving, a pulse runs along their edge from the exit point
 *   (`spot-release` with `--rx`/`--ry`, drawn by `.spot-pulse`).
 * – A screen (`data-spot="screen"`, the monitor in "Über mich") takes the light in where the
 *   cursor crosses its edge: it shrinks to a small tangerine light and is gone. Same pulse on leaving.
 * – The light lies behind the page content. Opaque areas would hide it, so they carry a copy:
 *   an empty element with `data-spot-mirror` ("all" = the whole light, "core" = only the small
 *   tangerine light while it is being taken in). The copy is clipped to that element.
 * – The lights carry no blur filter and no blend mode: their gradients are stepped as if blurred (global.css,
 *   `.spot-light`). A filter with a blend mode looks the same but makes the browser blend the whole page again
 *   in every frame while scrolling.
 * – A light that is not visible is switched off completely (`display: none`), so the browser keeps no
 *   layer for it. On weak devices (`lib/lite.ts`) the loop does not follow the scroll.
 */
const isTouch = window.matchMedia('(pointer: coarse)').matches;
const BUTTON_SELECTOR = '.cta-fx, button:not(:disabled)';
const AREA_SELECTOR = '[data-spot]';
const MIRROR_SELECTOR = '[data-spot-mirror]';
/** Parts of a line host that are not the bar itself (the phone menu hangs below the header). */
const LINE_SKIP = '.mobile-nav-panel';
const ABSORB_SCALE = 0.18;
/** Diameter of the free light in px. */
const SIZE = 256;
/** Die drei Lichter: Emerald am Cursor, Ring und Kern in Tangerine. Ihr Aussehen steht in global.css (.spot-light). */
const KINDS = ['teal', 'ring', 'core'] as const;

type Mirror = { el: HTMLElement; lights: HTMLElement[]; rect: DOMRect | null; on: boolean };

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
    /** Bars and screens: wide hosts that answer with a pulse along their edge. */
    const isArea = (el: HTMLElement) => el.dataset.spot !== undefined;

    // Copies of the light inside opaque areas. Each gets its own lights, moved along with the real ones.
    let mirrors: Mirror[] = [];
    let mirrorRectsStale = true;
    const refreshMirrors = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>(MIRROR_SELECTOR));
      if (els.length === mirrors.length && els.every((el, i) => mirrors[i].el === el)) return;
      mirrors = els.map((el) => {
        const known = mirrors.find((m) => m.el === el);
        if (known) return known;
        const lights = (el.dataset.spotMirror === 'core' ? KINDS.slice(2) : KINDS).map((kind) => {
          const light = document.createElement('i');
          light.className = `spot-light spot-light--${kind}`;
          Object.assign(light.style, { position: 'absolute', left: '0', top: '0', opacity: '0', display: 'none', willChange: 'transform, opacity' });
          el.appendChild(light);
          return light;
        });
        return { el, lights, rect: null, on: false };
      });
      mirrorRectsStale = true;
    };

    // Styles nur schreiben, wenn sich ihr Wert geändert hat. Ein unsichtbares Licht ist ganz aus (display: none):
    // Sonst hielte der Browser für jedes eine eigene Ebene vor, auch wenn nichts zu sehen ist.
    const written = new WeakMap<HTMLElement, { t: string; s: string; o: string; on: boolean }>();
    const stateOf = (el: HTMLElement) => {
      let w = written.get(el);
      if (!w) { w = { t: '', s: '', o: '', on: el.style.display !== 'none' }; written.set(el, w); }
      return w;
    };
    const hide = (el: HTMLElement) => {
      const w = stateOf(el);
      if (w.on) { w.on = false; el.style.display = 'none'; }
    };
    const put = (el: HTMLElement | null, transform: string, size: number, opacity: number) => {
      if (!el) return;
      if (opacity < 0.004) { hide(el); return; }
      const w = stateOf(el);
      if (!w.on) { w.on = true; el.style.display = ''; }
      const s = `${size.toFixed(1)}px`, o = opacity.toFixed(3);
      if (w.t !== transform) { w.t = transform; el.style.transform = transform; }
      if (w.s !== s) { w.s = s; el.style.width = s; el.style.height = s; }
      if (w.o !== o) { w.o = o; el.style.opacity = o; }
    };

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

    // Buttons, die in der Nähe des Lichts aufleuchten (global.css). Der Wert steht an jedem Button selbst.
    let ctaNodes: HTMLElement[] = [];
    const lit = new WeakMap<HTMLElement, string>();
    const setLit = (v: string) => {
      for (const el of ctaNodes) {
        if (lit.get(el) === v) continue;
        lit.set(el, v);
        if (v === '0') { el.removeAttribute('data-lit'); el.style.removeProperty('--spot-prox'); }
        else { el.setAttribute('data-lit', ''); el.style.setProperty('--spot-prox', v); }
      }
    };

    const refreshNodes = () => {
      interactiveNodes = Array.from(document.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR)).slice(0, 180);
      ctaNodes = Array.from(document.querySelectorAll<HTMLElement>('.cta-fx'));
      refreshMirrors();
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
        mirrorRectsStale = true;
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
      const cls = isArea(el) ? 'spot-release' : 'cta-release';
      if (isArea(el)) {
        // The pulse starts where the light leaves the bar or screen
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

    /** What takes the light in at this spot: a bar or screen wins over the buttons inside it, so the light stays put. */
    const hostOf = (target: HTMLElement | null): HTMLElement | null => {
      if (!target?.closest) return null;
      const line = target.closest<HTMLElement>(AREA_SELECTOR);
      if (line && !target.closest(LINE_SKIP)) return line;
      return target.closest<HTMLElement>(BUTTON_SELECTOR);
    };

    let raf = 0;
    let lastInput = 0;
    let slowTimer = 0;
    let lastLoop = 0;
    let loop: (now: number) => void = () => {};
    const wake = () => {
      lastInput = performance.now();
      if (slowTimer) { window.clearTimeout(slowTimer); slowTimer = 0; }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: MouseEvent) => {
      wake();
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
      wake();
    };

    const onResize = () => {
      lastRectRefresh = 0;
      mirrorRectsStale = true;
      wake();
    };
    let settleTimer = 0;
    const onScroll = () => {
      if (!isLite()) { onResize(); return; }
      // Sparsame Fassung (lib/lite.ts): Beim Scrollen wird nicht mitgerechnet. Die Kopien in den Flächen gehen aus
      // und kommen wieder, sobald die Seite steht.
      mirrorRectsStale = true;
      for (const m of mirrors) if (m.on) { m.on = false; m.lights.forEach(hide); }
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(onResize, 160);
    };

    window.addEventListener('mousemove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeaveWindow);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    refreshNodes();
    refreshRects();

    loop = (now: number) => {
      raf = 0;
      const p = posRef.current;
      // Kein Nachziehen: Das Licht steht dort, wo der Cursor ist
      const moved = p.x !== p.tx || p.y !== p.ty;
      p.x = p.tx;
      p.y = p.ty;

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
      // Color: shift to orange fast, back to emerald slow. The way back runs at a calm pace (see below), so it
      // catches up on the frames it skipped.
      const colorRate = p.tc > p.c ? 0.08 : 0.008;
      const frames = lastLoop ? Math.max(1, Math.min(8, Math.round((now - lastLoop) / 16.7))) : 1;
      lastLoop = now;
      p.c += (p.tc - p.c) * (1 - (1 - colorRate) ** frames);

      // Size as a spring: smooth pull in, small overshoot when shooting back out
      const ts = absorbing ? ABSORB_SCALE : 1;
      if (reduceMotion) {
        p.scale = 1; p.vs = 0;
      } else {
        p.vs += (ts - p.scale) * (absorbing ? 0.09 : 0.16);
        p.vs *= absorbing ? 0.62 : 0.76;
        p.scale += p.vs;
      }

      // Position: drawn towards the button centre while absorbing, for a bar towards its centre line under the cursor.
      // A screen takes the light in right where the cursor is.
      let x = p.x;
      let y = p.y;
      const el = absorbing ? absorbEl : lastEl;
      if (el && p.a > 0 && !reduceMotion && el.dataset.spot !== 'screen') {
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

      const tealOpacity = baseOpacity * (1 - p.c * 0.92) * tealMult * rfMult;
      // The ring stays outside: it must not sit inside a button or bar once the light is in
      const ringOpacity = baseOpacity * p.c * 0.55 * (1 - p.a) * rfMult;
      const coreNow = coreOpacity * rfMult;

      put(tealRef.current, transform, size, tealOpacity);
      put(whiteRef.current, transform, size, ringOpacity);
      put(coreRef.current, transform, size, coreNow);

      // Copies inside opaque areas: same light, placed relative to the area and clipped by it
      if (mirrors.length) {
        if (mirrorRectsStale) {
          mirrorRectsStale = false;
          for (const m of mirrors) m.rect = m.el.isConnected ? m.el.getBoundingClientRect() : null;
        }
        const reach = size / 2 + 30;
        for (const m of mirrors) {
          const r = m.rect;
          const opacities = m.lights.length === 1 ? [coreNow] : [tealOpacity, ringOpacity, coreNow];
          const show = !!r && r.width > 0 && x + reach > r.left && x - reach < r.right && y + reach > r.top && y - reach < r.bottom && opacities.some((o) => o > 0.004);
          if (!show || !r) {
            if (m.on) { m.on = false; m.lights.forEach(hide); }
            continue;
          }
          m.on = true;
          const at = `translate3d(${(x - r.left - size / 2).toFixed(1)}px, ${(y - r.top - size / 2).toFixed(1)}px, 0)`;
          m.lights.forEach((light, i) => put(light, at, size, opacities[i]));
        }
      }

      // Nähe zu Buttons für ihr Aufleuchten (global.css). Geschrieben wird nur, wenn sich der Wert sichtbar ändert.
      setLit(p.c > 0.03 ? p.c.toFixed(2) : '0');

      if (moved) {
        spot.x = p.x;
        spot.y = p.y;
        emitSpotMove();
      }

      // Weiterlaufen, solange noch etwas blendet, federt oder gerade eine Eingabe kam. Sonst schlafen bis zur nächsten.
      const busy = moved
        || Math.abs((absorbing ? 1 : 0) - p.a) > 0.002
        || Math.abs(ts - p.scale) > 0.002 || Math.abs(p.vs) > 0.0005
        || Math.abs(p.th - p.h) > 0.004 || Math.abs(p.tp - p.p) > 0.004 || p.tc - p.c > 0.004
        || Math.abs(rfTarget - hoverFadeRef.current) > 0.004;
      if (busy || now - lastInput < 300) raf = requestAnimationFrame(loop);
      // Nur noch die Farbe wandert langsam zurück zu Emerald (gut zehn Sekunden): dafür reichen zwölf Bilder je Sekunde
      else if (p.c - p.tc > 0.004) slowTimer = window.setTimeout(() => { slowTimer = 0; if (!raf) raf = requestAnimationFrame(loop); }, 80);
      else lastLoop = 0;
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(slowTimer);
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow);
      releaseTimers.forEach((t, el) => { window.clearTimeout(t); el.classList.remove('cta-release', 'spot-release'); });
      for (const m of mirrors) for (const light of m.lights) light.remove();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settleTimer);
      setLit('0');
    };
  }, []);

  if (isTouch) return null;

  const sharedStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    zIndex: 5,
    willChange: 'transform, width, height, opacity',
  };

  return (
    <>
      <div
        ref={tealRef}
        aria-hidden
        className="spot-light spot-light--teal"
        style={sharedStyle}
      />
      <div
        ref={whiteRef}
        aria-hidden
        className="spot-light spot-light--ring"
        style={{ ...sharedStyle, opacity: 0, display: 'none' }}
      />
      <div
        ref={coreRef}
        aria-hidden
        className="spot-light spot-light--core"
        style={{ ...sharedStyle, opacity: 0, display: 'none' }}
      />
    </>
  );
}
