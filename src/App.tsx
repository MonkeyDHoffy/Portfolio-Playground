import { lazy, Suspense, useEffect, useRef } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { Ticker } from './components/sections/Ticker';
import { GradientBlobs } from './components/fx/GradientBlobs';
import { Spotlight } from './components/fx/Spotlight';
import { ScrollbarController } from './components/fx/ScrollbarController';
import { CtaAim } from './components/fx/CtaAim';
import { AwardToast } from './components/ui/AwardToast';
import { LiteNote } from './components/ui/LiteNote';
import { useAutoScrollReveal } from './hooks/useAnim';
import { initStage } from './game/stage';
import { watchGlide } from './lib/glide';
import { watchAway } from './lib/away';
import { watchLite } from './lib/lite';

const About    = lazy(() => import('./components/sections/About').then(m => ({ default: m.About })));
const Skills   = lazy(() => import('./components/sections/Skills').then(m => ({ default: m.Skills })));
const Projects = lazy(() => import('./components/sections/Projects').then(m => ({ default: m.Projects })));
const Voices   = lazy(() => import('./components/sections/Voices').then(m => ({ default: m.Voices })));
const Contact  = lazy(() => import('./components/sections/Contact').then(m => ({ default: m.Contact })));
const Flug     = lazy(() => import('./components/sections/Flug').then(m => ({ default: m.Flug })));

export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  useAutoScrollReveal(rootRef);

  // Bühnen-System der Wackelkopf-Figur: verbindet die Stationen, die Sektionen anmelden
  useEffect(() => initStage(), []);

  // Schwache Geräte: Ruckelt das Scrollen, schaltet die Seite auf die sparsame Fassung ihrer Effekte
  useEffect(() => watchLite(), []);

  // Verweise in die Seite fahren gemächlich ans Ziel, damit man die Scroll-Effekte unterwegs sieht
  useEffect(() => watchGlide(), []);

  // Blöcke außerhalb des Bildes halten ihre Daueranimationen an (.is-away, Regeln in global.css)
  useEffect(() => {
    const layer = rootRef.current?.querySelector<HTMLElement>('.content-layer');
    return layer ? watchAway(layer) : undefined;
  }, []);

  useEffect(() => {
    const preload = () => {
      import('./components/sections/About');
      import('./components/sections/Skills');
      import('./components/sections/Projects');
      import('./components/sections/Voices');
      import('./components/sections/Contact');
      import('./components/sections/Flug');
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
    idle ? idle(preload) : setTimeout(preload, 200);
  }, []);

  // Direktlink auf eine Sektion (#about …): Die Sektionen laden nach, deshalb springt der Browser von allein nicht hin.
  // Nachziehen, bis das Ziel steht; sobald der Besucher selbst scrollt, ist Schluss.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    let tries = 0;
    let timer = 0;
    const halt = () => { window.clearInterval(timer); };
    timer = window.setInterval(() => {
      if (++tries > 24) { halt(); return; }
      const el = document.getElementById(id);
      if (!el) return;
      const want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(el.getBoundingClientRect().top - want) > 2) el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
    }, 150);
    window.addEventListener('wheel', halt, { passive: true, once: true });
    window.addEventListener('touchstart', halt, { passive: true, once: true });
    window.addEventListener('keydown', halt, { once: true });
    return () => {
      halt();
      window.removeEventListener('wheel', halt);
      window.removeEventListener('touchstart', halt);
      window.removeEventListener('keydown', halt);
    };
  }, []);

  return (
    <div ref={rootRef} className="app-shell">
      <GradientBlobs />
      <Spotlight />
      <ScrollbarController />
      <CtaAim />
      <div className="content-layer">
        <Header />
        <main>
          <Hero />
          <Ticker />
          {/* Platzhalter in Bildschirmhöhe, bis „Über mich“ geladen ist: Sonst stünden Fußzeile und spätere Sektionen
              kurz am unteren Rand des ersten Bildschirms und sprängen dann nach unten (Layout-Sprung). */}
          <Suspense fallback={<div className="lazy-hold" aria-hidden />}><About /></Suspense>
          <Suspense fallback={null}><Skills /></Suspense>
          <Suspense fallback={null}><Projects /></Suspense>
          <Suspense fallback={null}><Voices /></Suspense>
          <Suspense fallback={null}><Contact /></Suspense>
          <Suspense fallback={null}><Flug /></Suspense>
        </main>
        <LiteNote />
        <Footer />
      </div>
      <AwardToast />
    </div>
  );
}
