import { useEffect, useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { initWalker } from '../../game/walker';

/** Abstand in Pixeln, in dem Buchstaben auf den Cursor reagieren (wie bei den Überschriften). */
const RADIUS = 120;

/**
 * Laufband unter dem Hero: dunkles Band mit Kante von Emerald zu Tangerine.
 * Wo die Maus ist, glüht das Band orange, die Kante leuchtet weiß auf
 * und die Buchstaben werden orange.
 * Auf dem Band läuft einmal die Wackelkopf-Figur rein und winkt (siehe game/walker.js).
 */
export function Ticker() {
  const { t } = useLang();
  const bandRef = useRef<HTMLDivElement | null>(null);

  // Wackelkopf-Figur: steht auf dem Band, wird vom Header heruntergestoßen und landet auf der Bühne in „Über mich“
  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    return initWalker({
      band,
      header: () => document.querySelector('nav'),
      stage: () => document.getElementById('wackel-stage'),
    });
  }, []);
  const items = [t('hero.tickerA'), t('hero.tickerB'), t('hero.tickerC'), t('hero.tickerD')];
  const loop = [...items, ...items, ...items, ...items];

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let x = -9999;
    let y = -9999;
    let raf = 0;
    let lit = false;

    const tick = () => {
      const r = band.getBoundingClientRect();
      const near = y > r.top - RADIUS && y < r.bottom + RADIUS && r.bottom > 0 && r.top < window.innerHeight;
      band.style.setProperty('--mx', near ? `${x - r.left}px` : '-999px');
      const chars = band.querySelectorAll<HTMLSpanElement>('.ch');
      if (near) {
        lit = true;
        chars.forEach((c) => {
          const b = c.getBoundingClientRect();
          const dx = b.left + b.width / 2 - x;
          const dy = b.top + b.height / 2 - y;
          c.classList.toggle('is-near', dx * dx + dy * dy < RADIUS * RADIUS);
        });
      } else if (lit) {
        chars.forEach((c) => c.classList.remove('is-near'));
        lit = false;
      }
      raf = near ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ticker-wrap">
    <div className="ticker" ref={bandRef}>
      <span className="ticker-glow" aria-hidden />
      <span className="ticker-edge" aria-hidden />
      <div className="ticker-run">
        {loop.map((item, i) => (
          <span key={i} className="ticker-item" aria-hidden={i >= items.length ? true : undefined}>
            <span className="ticker-text">
              {Array.from(item).map((ch, j) => (ch === ' ' ? ' ' : <span key={j} className="ch">{ch}</span>))}
            </span>
            <span className="ticker-sep" />
          </span>
        ))}
      </div>
    </div>
    </div>
  );
}
