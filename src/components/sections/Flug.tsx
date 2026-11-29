import { useEffect, useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { initFlug, type FlugTexts } from '../../game/flug';
import { EMERALD, TANGERINE } from '../../styles/palette';

const DIM = 'rgba(255,255,255,0.7)';

/** Minispiel am Ende der Seite. Ein neuer Rekord wandert über das Ereignis `flug:record` ins Kontaktformular. */
export function Flug() {
  const { t } = useLang();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const goRef = useRef<HTMLAnchorElement>(null);
  const metresRef = useRef<HTMLElement>(null);
  const modulesRef = useRef<HTMLElement>(null);
  const bestRef = useRef<HTMLElement>(null);
  // Das Spiel läuft außerhalb von React und fragt die Texte bei Bedarf in der aktuellen Sprache ab.
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const over = overRef.current;
    const titleEl = titleRef.current;
    const textEl = textRef.current;
    const startBtn = startRef.current;
    const goLink = goRef.current;
    const mEl = metresRef.current;
    const modEl = modulesRef.current;
    const bestEl = bestRef.current;
    if (!stage || !canvas || !over || !titleEl || !textEl || !startBtn || !goLink || !mEl || !modEl || !bestEl) return;

    const fill = (key: string, n: number) => tRef.current(key).replace('{n}', String(n));
    const verdictKey = (m: number) => {
      if (m < 50) return 'flug.verdictHop';
      if (m < 200) return 'flug.verdictSolid';
      if (m < 500) return 'flug.verdictGood';
      return 'flug.verdictPro';
    };
    const texts = (): FlugTexts => ({
      record: tRef.current('flug.record'),
      crash: tRef.current('flug.crash'),
      again: tRef.current('flug.again'),
      written: tRef.current('flug.written'),
      verdict: (m) => fill(verdictKey(m), m),
    });
    const onRecord = (best: number) => {
      window.dispatchEvent(new CustomEvent('flug:record', {
        detail: { message: fill('flug.message', best), postscript: fill('flug.postscript', best) },
      }));
      return true;
    };

    const stop = initFlug(
      { stage, canvas, over, titleEl, textEl, startBtn, goLink, mEl, modEl, bestEl },
      { texts, onRecord },
    );
    return () => {
      stop();
      document.body.classList.remove('game-hovered');
    };
  }, []);

  return (
    <section
      id="game"
      style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px) 96px', position: 'relative', zIndex: 1 }}
    >
      <div className="flug-grid" style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div>
          <div style={{ fontSize: 13, color: DIM, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 24, height: 1, background: EMERALD }} />
            <span>{t('flug.kicker')}</span>
          </div>
          <h2 style={{
            fontSize: 'clamp(32px, 4.4vw, 56px)', fontWeight: 800, lineHeight: 1,
            letterSpacing: '-0.03em', margin: '0 0 16px',
          }}>
            {t('flug.title')}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: DIM, margin: '0 0 10px' }}>{t('flug.intro')}</p>
          <p style={{ fontSize: 16, lineHeight: 1.55, fontWeight: 700, margin: 0 }}>{t('flug.promise')}</p>
          <dl className="flug-hud">
            <div><dt>{t('flug.metres')}</dt><dd ref={metresRef}>0</dd></div>
            <div><dt>{t('flug.modules')}</dt><dd ref={modulesRef}>0</dd></div>
            <div><dt>{t('flug.best')}</dt><dd ref={bestRef}>0</dd></div>
          </dl>
          <p style={{ fontFamily: 'var(--ff-mono)', fontSize: 12, color: EMERALD, margin: 0 }}>{t('flug.keys')}</p>
        </div>

        <div
          ref={stageRef} className="flug-stage"
          onMouseEnter={() => document.body.classList.add('game-hovered')}
          onMouseLeave={() => document.body.classList.remove('game-hovered')}
        >
          <canvas ref={canvasRef} tabIndex={0} role="img" aria-label={t('flug.canvasLabel')} />
          <div ref={overRef} className="flug-over">
            <p ref={titleRef} className="flug-over-title">{t('flug.readyTitle')}</p>
            <p ref={textRef} className="flug-over-text" aria-live="polite">{t('flug.readyText')}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 6 }}>
              <button
                ref={startRef} type="button"
                className="cta-fx cta-tangerine flug-btn" style={{ background: TANGERINE }}
              >
                {t('flug.start')}
              </button>
              <a
                ref={goRef} href="#contact" hidden
                className="cta-fx cta-emerald flug-btn" style={{ background: EMERALD }}
                onClick={() => window.dispatchEvent(new Event('flug:go-to-message'))}
              >
                {t('flug.toMessage')}
              </a>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .flug-grid {
          display: grid;
          grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
          gap: clamp(24px, 5vw, 64px);
          align-items: center;
        }
        .flug-hud { display: flex; gap: 10px; margin: 20px 0 14px; }
        .flug-hud > div {
          flex: 1; max-width: 116px; padding: 8px 12px;
          background: #16161A; border: 2px solid #000; border-radius: 12px; box-shadow: 3px 3px 0 #000;
        }
        .flug-hud dt {
          font-family: var(--ff-mono); font-size: 11px; text-transform: uppercase;
          letter-spacing: 0.06em; color: rgba(255,255,255,0.6);
        }
        .flug-hud dd { font-size: 28px; font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums; }
        .flug-stage {
          position: relative; background: #0a1210;
          border: 2px solid #000; border-radius: 20px; box-shadow: 6px 6px 0 #000;
        }
        .flug-stage canvas {
          display: block; width: 100%; aspect-ratio: 16 / 7; border-radius: 18px;
          touch-action: pan-y; cursor: pointer;
        }
        .flug-stage.is-running canvas { touch-action: none; }
        .flug-stage canvas:focus-visible { outline-offset: -6px; }
        .flug-over {
          position: absolute; inset: 0; border-radius: 18px; padding: 16px;
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
          text-align: center; background: rgba(4, 16, 12, 0.72); backdrop-filter: blur(2px);
        }
        .flug-over[hidden] { display: none; }
        .flug-over-title {
          font-size: clamp(22px, 3.4vw, 36px); font-weight: 800; line-height: 1.05; letter-spacing: -0.02em;
        }
        .flug-over-text { max-width: 30em; font-weight: 600; color: rgba(255,255,255,0.85); }
        .flug-btn {
          display: inline-block; padding: 12px 22px; border-radius: 999px;
          border: 2px solid #000; box-shadow: 4px 4px 0 #000;
          color: #000; font-weight: 700; font-size: 15px; text-decoration: none;
        }
        .flug-btn[hidden] { display: none; }
        @media (max-width: 860px) {
          .flug-grid { grid-template-columns: 1fr; }
          .flug-stage canvas { aspect-ratio: 5 / 4; }
        }
      `}</style>
    </section>
  );
}
