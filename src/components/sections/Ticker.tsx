import { useEffect, useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';

/** Abstand in Pixeln, in dem Buchstaben auf den Cursor reagieren (wie bei den Überschriften). */
const RADIUS = 120;

/**
 * Laufband unter dem Hero: dunkles Band mit Kante von Emerald zu Tangerine.
 * Wo die Maus ist, glüht das Band orange, die Kante leuchtet weiß auf
 * und die Buchstaben werden orange. Mit dem Cursor im Band zieht es das Spotlight in sich hinein
 * (data-spot, siehe fx/Spotlight.tsx), beim Verlassen läuft ein Puls über beide Kanten (.spot-pulse).
 * Auf dem Band läuft die Wackelkopf-Figur mit Bauhelm rein, winkt und hämmert dann am Peilradar (game/stage.js).
 * Über ihr steht das Schild „Seite im Umbau“.
 */
export function Ticker() {
  const { t } = useLang();
  const bandRef = useRef<HTMLDivElement | null>(null);

  const items = [t('hero.tickerA'), t('hero.tickerB'), t('hero.tickerC'), t('hero.tickerD')];
  const loop = [...items, ...items, ...items, ...items];

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;

    let x = -9999;
    let y = -9999;
    let raf = 0;
    let lit = false;

    const chars = Array.from(band.querySelectorAll<HTMLSpanElement>('.ch'));
    const tick = () => {
      // Erst alles messen, dann schreiben: Sonst rechnet der Browser nach jedem Buchstaben die Styles neu
      const r = band.getBoundingClientRect();
      const near = y > r.top - RADIUS && y < r.bottom + RADIUS && r.bottom > 0 && r.top < window.innerHeight;
      const hot = near
        ? chars.map((c) => {
          const b = c.getBoundingClientRect();
          const dx = b.left + b.width / 2 - x;
          const dy = b.top + b.height / 2 - y;
          return dx * dx + dy * dy < RADIUS * RADIUS;
        })
        : null;
      band.style.setProperty('--mx', near ? `${(x - r.left).toFixed(1)}px` : '-999px');
      if (hot) {
        lit = true;
        chars.forEach((c, i) => c.classList.toggle('is-near', hot[i]));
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
  }, [items.join('|')]);

  return (
    <div className="wst wst--band" data-station="sender">
    <div className="ticker-wrap">
    <div className="ticker" ref={bandRef} data-spot="line" data-spot-tilt="-1">
      <span className="ticker-glow" aria-hidden />
      <span className="ticker-edge" aria-hidden />
      <span className="spot-pulse" aria-hidden />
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
    {/* Station der Wackelkopf-Figur: Sie steht hier neben dem Sender, einem Peilradar mit eigener Zeichenfläche
        (game/stage.js, game/antenna.js) */}
    {/* Schild über der Figur: Die Seite ist im Umbau. Seinen Platz setzt die Bühne (.is-set), vorher ist es unsichtbar */}
    <div className="wst-sign">
      <span className="wst-sign-post" aria-hidden />
      <p className="wst-sign-board">
        <strong>{t('hero.signTitle')}</strong>
        <span>{t('hero.signText')}</span>
      </p>
    </div>
    <canvas className="wst-ant" aria-hidden />
    <canvas className="wst-canvas" aria-hidden />
    </div>
  );
}
