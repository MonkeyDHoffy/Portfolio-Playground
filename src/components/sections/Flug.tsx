import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { initFlug, type FlugGame, type FlugTexts } from '../../game/flug';
import { EMERALD } from '../../styles/palette';
import { FLIGHT_GOAL } from '../../data/achievements';
import { unlock } from '../../achievements/store';

const DIM = 'rgba(255,255,255,0.7)';

/**
 * Minispiel am Ende der Seite und Endstation der Wackelkopf-Figur: Das Kabel der Seite (game/stage.js) steckt links
 * im Spielfeld. Kommt die Energie an, setzt sich die Figur im Spiel zusammen und bittet per Sprechblase um den Start.
 * Ein neuer Rekord wandert über das Ereignis `flug:record` ins Kontaktformular.
 */
export function Flug() {
  const { t, lang } = useLang();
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
  const gameRef = useRef<FlugGame | null>(null);
  // Das Spiel läuft außerhalb von React und fragt die Texte bei Bedarf in der aktuellen Sprache ab.
  const tRef = useRef(t);
  tRef.current = t;

  // Sprechblase: Die Figur steht im Spielfeld und wartet auf den Start
  const [waiting, setWaiting] = useState(false);
  const [shown, setShown] = useState('');
  const [typing, setTyping] = useState(false);
  const talking = useRef(false);
  const said = useRef(false);
  const line = t(typeof matchMedia === 'function' && matchMedia('(hover: none)').matches ? 'flug.sayTap' : 'flug.sayClick');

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
      written: tRef.current('flug.written'),
      verdict: (m) => fill(verdictKey(m), m),
      hint: tRef.current('flug.hint'),
      near: tRef.current('flug.near'),
      shield: tRef.current('flug.shield'),
      boost: tRef.current('flug.boost'),
      newRecord: tRef.current('flug.newRecord'),
      best: tRef.current('flug.best'),
    });
    const onRecord = (best: number) => {
      window.dispatchEvent(new CustomEvent('flug:record', {
        detail: { message: fill('flug.message', best), postscript: fill('flug.postscript', best) },
      }));
      return true;
    };

    const game = initFlug(
      { stage, canvas, over, titleEl, textEl, startBtn, goLink, mEl, modEl, bestEl },
      {
        texts, onRecord,
        onFinish: (m) => { if (m >= FLIGHT_GOAL) unlock('flight'); },
        onFigure: setWaiting,
        talking: () => talking.current,
      },
    );
    gameRef.current = game;
    return () => {
      gameRef.current = null;
      game.destroy();
      document.body.classList.remove('game-hovered');
    };
  }, []);

  // Sprachwechsel: Das Ergebnis der letzten Runde steht im Spielfeld, das Spiel setzt es neu
  useEffect(() => { gameRef.current?.relabel(); }, [lang]);

  // Der Satz wird beim ersten Auftritt getippt, die Figur bewegt dazu den Mund. Danach steht er sofort da.
  useEffect(() => {
    if (!waiting) return;
    if (said.current || matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(line); return; }
    let i = 0;
    let timer = 0;
    const step = () => {
      i += 1;
      setShown(line.slice(0, i));
      if (i >= line.length) {
        said.current = true;
        talking.current = false;
        setTyping(false);
        return;
      }
      timer = window.setTimeout(step, /[.,:?!]/.test(line[i - 1]) ? 140 : 26);
    };
    setShown('');
    setTyping(true);
    talking.current = true;
    timer = window.setTimeout(step, 260);
    return () => {
      window.clearTimeout(timer);
      talking.current = false;
      setTyping(false);
    };
  }, [waiting, line]);

  return (
    <section
      id="game"
      style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px) 96px', position: 'relative', zIndex: 1 }}
    >
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        {/* Die Sektion hat keinen sichtbaren Kopf: Um den Start bittet die Figur im Spielfeld. */}
        <h2 className="sr-only">{t('flug.title')}</h2>

        {/* Station „game“ des Bühnen-Systems (game/stage.js): Hier endet das Kabel der Seite. */}
        <div
          ref={stageRef} className="flug-stage" data-station="game"
          onMouseEnter={() => document.body.classList.add('game-hovered')}
          onMouseLeave={() => document.body.classList.remove('game-hovered')}
        >
          <canvas ref={canvasRef} tabIndex={0} role="img" aria-label={t('flug.canvasLabel')} />
          {/* Vor der ersten Runde: Sprechblase der Figur mit dem Startknopf */}
          <div className={`flug-say${waiting ? '' : ' is-off'}`}>
            <p className="flug-say-text">
              <span className="flug-say-full">{line}</span>
              <span aria-hidden>{shown}{typing && <span className="wstage-cursor">&nbsp;</span>}</span>
            </p>
            <button type="button" className="cta-fx cta-tangerine flug-btn" onClick={() => gameRef.current?.start()}>
              {t('flug.start')}
            </button>
          </div>
          {/* Nach einer Runde: Ergebnis. Titel und Text setzt das Spiel. */}
          <div ref={overRef} className="flug-over" hidden>
            <p ref={titleRef} className="flug-over-title" />
            <p ref={textRef} className="flug-over-text" aria-live="polite" />
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 6 }}>
              <button
                ref={startRef} type="button"
                className="cta-fx cta-tangerine flug-btn"
              >
                {t('flug.again')}
              </button>
              <a
                ref={goRef} href="#contact" hidden
                className="cta-fx cta-emerald flug-btn"
                onClick={() => window.dispatchEvent(new Event('flug:go-to-message'))}
              >
                {t('flug.toMessage')}
              </a>
            </div>
          </div>
          {/* Anzeige im Spielbildschirm, oben rechts. Die Werte setzt das Spiel. */}
          <dl className="flug-hud">
            <div><dt>{t('flug.metres')}</dt><dd ref={metresRef}>0</dd></div>
            <div><dt>{t('flug.modules')}</dt><dd ref={modulesRef}>0</dd></div>
            <div className="flug-hud-best"><dt>{t('flug.best')}</dt><dd ref={bestRef}>0</dd></div>
          </dl>
        </div>
        <div className="flug-foot">
          <p>{t('flug.readyText')}</p>
          <p className="flug-keys">{t('flug.keys')}</p>
        </div>
      </div>
      <style>{`
        /* Anzeige oben rechts im Spielbildschirm. Sie liegt über dem Ergebnis, damit die Werte der Runde lesbar bleiben.
           Abstand nach oben wie die Marken, die das Spiel selbst ins Bild zeichnet (game/flug.js, drawHud). */
        .flug-hud {
          position: absolute; z-index: 2; top: 4.6%; right: clamp(12px, 1.8%, 20px);
          display: flex; gap: clamp(14px, 2.4%, 28px); margin: 0; text-align: right; pointer-events: none;
          font-family: var(--ff-mono); text-shadow: 0 1px 0 #07130f, 0 0 10px #07130f, 0 0 3px #07130f;
          transition: opacity 0.2s ease;
        }
        .flug-hud dt { font-size: clamp(9.5px, 1.35vw, 11.5px); line-height: 1.2; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.68); }
        /* vier Stellen Platz: Die Anzeige springt nicht, wenn ein Wert eine Stelle dazubekommt */
        .flug-hud dd {
          min-width: 4ch; margin: 2px 0 0; font-size: clamp(16px, 2.6vw, 23px); font-weight: 700; line-height: 1.1;
          color: var(--paper); transition: color 0.2s ease;
        }
        .flug-stage.is-record .flug-hud-best dd { color: var(--tangerine); }
        .flug-stage {
          position: relative; background: #0a1210;
          border: 2px solid #000; border-radius: 20px; box-shadow: 6px 6px 0 #000;
          -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none;
          -webkit-user-select: none; user-select: none;
          --fig-x: 120px; --fig-top: 60%;
        }
        .flug-stage canvas {
          display: block; width: 100%; aspect-ratio: 2 / 1; max-height: 78vh; border-radius: 18px;
          touch-action: pan-y; cursor: pointer; outline: none;
          -webkit-tap-highlight-color: transparent;
        }
        .flug-stage.is-running canvas { touch-action: none; }
        .flug-stage canvas:focus-visible { outline: 2px solid ${EMERALD}; outline-offset: -6px; }
        /* Sprechblase über dem Kopf der Figur. --fig-x und --fig-top setzt das Spiel (game/flug.js). */
        .flug-say {
          --say-x: max(12px, calc(var(--fig-x) - 46px));
          position: absolute; left: var(--say-x); bottom: calc(100% - var(--fig-top) + 15px);
          width: max-content; max-width: min(340px, calc(100% - var(--say-x) - 12px));
          display: flex; flex-direction: column; align-items: flex-start; gap: 12px;
          padding: 13px 15px 14px; border: 1.5px solid transparent; border-radius: 16px;
          /* gleiches Papier wie die Sprechblase am Schreibtisch (styles/global.css, .wstage-bubble) */
          background:
            linear-gradient(180deg, #fff, var(--paper)) padding-box,
            linear-gradient(135deg, var(--emerald), rgba(16, 185, 129, 0) 34%, rgba(245, 130, 32, 0) 66%, var(--tangerine)) border-box,
            linear-gradient(180deg, #fff, var(--paper)) border-box;
          color: #101714; filter: drop-shadow(0 12px 16px rgba(0, 0, 0, 0.5));
          z-index: 3; transform-origin: calc(var(--fig-x) - var(--say-x)) 100%;
          transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.2), visibility 0s;
        }
        .flug-say.is-off {
          opacity: 0; visibility: hidden; transform: scale(0.94) translateY(6px); pointer-events: none;
          transition: opacity 0.16s ease, transform 0.16s ease, visibility 0s 0.16s;
        }
        .flug-say::after {
          content: ''; position: absolute; z-index: -1; left: calc(var(--fig-x) - var(--say-x) - 9px); bottom: -7.5px;
          width: 15px; height: 15px; border-radius: 0 0 4px 0; background: var(--paper); transform: rotate(45deg);
        }
        /* Der ganze Satz hält die Blase von Anfang an auf ihrer Größe, der getippte liegt darüber */
        .flug-say-text { display: grid; margin: 0; font-size: 15.5px; font-weight: 500; line-height: 1.45; -webkit-user-select: text; user-select: text; }
        .flug-say-text > span { grid-area: 1 / 1; }
        .flug-say-full { color: transparent; -webkit-user-select: none; user-select: none; }
        .flug-say .flug-btn { padding: 10px 18px; font-size: 14.5px; }
        .flug-over {
          position: absolute; inset: 0; border-radius: 18px; padding: 16px;
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
          text-align: center; background: rgba(4, 16, 12, 0.72); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
        }
        .flug-over[hidden] { display: none; }
        .flug-over-title {
          font-size: clamp(22px, 3.4vw, 36px); font-weight: 800; line-height: 1.05; letter-spacing: -0.02em;
        }
        .flug-over-text { max-width: 30em; font-weight: 600; color: rgba(255,255,255,0.85); }
        .flug-btn {
          padding: 12px 22px; font-size: 15px;
        }
        .flug-btn[hidden] { display: none; }
        .flug-foot {
          display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 28px;
          margin-top: 14px; font-size: 13.5px; line-height: 1.5; color: ${DIM};
        }
        .flug-foot p { margin: 0; }
        .flug-foot .flug-keys { margin-left: auto; font-family: var(--ff-mono); font-size: 12px; }
        @media (max-width: 860px) {
          .flug-stage canvas { aspect-ratio: 4 / 3; max-height: 72vh; }
        }
        @media (max-width: 520px) {
          .flug-stage canvas { aspect-ratio: 1 / 1; }
          .flug-say { padding: 11px 13px 12px; gap: 10px; }
          .flug-say-text { font-size: 14.5px; }
        }
        /* Sehr schmale Handys: Sprechblase und Ergebnis füllen das Spielfeld bis oben, die Anzeige macht ihnen Platz */
        @media (max-width: 350px) {
          .flug-say:not(.is-off) ~ .flug-hud, .flug-over:not([hidden]) ~ .flug-hud { opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .flug-say, .flug-say.is-off { transition: none; transform: none; }
          .flug-hud, .flug-hud dd { transition: none; }
        }
      `}</style>
    </section>
  );
}
