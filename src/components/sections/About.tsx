import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { useInView } from '../../hooks/useAnim';
import { TANGERINE } from '../../styles/palette';
import { ReactiveHeading } from '../ui/ReactiveHeading';


export function About() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const sectionVisible = useInView(sectionRef);
  return (
    <section id="about" ref={sectionRef} style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div
          className="about-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.5fr',
            gap: 80,
            alignItems: 'start',
          }}
        >
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', top: -20, right: -20, zIndex: 20,
              width: 100, height: 100, borderRadius: '50%', background: TANGERINE, color: '#000',
              display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
              fontSize: 12, fontWeight: 700, lineHeight: 1.2,
              transform: 'rotate(12deg)',
              animation: 'vc-spin 12s linear infinite',
              animationPlayState: sectionVisible ? 'running' : 'paused',
              pointerEvents: 'none',
            }}>
              <span style={{ transform: 'rotate(-12deg)', padding: 8 }}>
                {t('about.stickerA')}<br />{t('about.stickerB')}
              </span>
            </div>
            <WackelStage />
          </div>
          <div>
            <ReactiveHeading text={t('about.title')} style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)', margin: '0 0 32px' }} />
            <p
              className="about-intro-hover"
              style={{ fontSize: 19, lineHeight: 1.55, margin: '0 0 24px', color: 'rgba(255,255,255,0.85)' }}
            >
              {t('about.p1')}
            </p>
            <WackelQuestions />
          </div>
        </div>
      </div>
      <style>{`
        .about-intro-hover {
          transition: color 220ms ease, transform 220ms ease;
          transform-origin: left center;
        }
        .about-intro-hover:hover {
          color: #fff;
          transform: scale(1.015);
        }
        @media (prefers-reduced-motion: reduce) {
          .about-intro-hover {
            transition: none !important;
          }
        }
        @media (max-width: 860px) {
          .about-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
        }
      `}</style>
    </section>
  );
}

const QUESTIONS = [1, 2, 3, 4, 5] as const;
const say = (talking: boolean) => window.dispatchEvent(new CustomEvent('wackel:talk', { detail: talking }));

/**
 * Bühne der Wackelkopf-Figur. Die Figur selbst zeichnet game/walker.js auf ein festes Canvas über der Seite;
 * sie landet hier, sobald der Header sie vom Laufband stößt. Die Bühne zeigt Sprechblase und Licht.
 */
function WackelStage() {
  const { t } = useLang();
  const [lit, setLit] = useState(false);
  const [shown, setShown] = useState('');
  const [typing, setTyping] = useState(false);
  const job = useRef(0);
  const full = useRef('');
  const greeted = useRef(false);
  const litRef = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const play = async (lines: string[]) => {
      const id = ++job.current;
      for (const line of lines) {
        full.current = line;
        if (reduce) { setShown(line); await wait(1400); if (id !== job.current) return; continue; }
        setTyping(true); say(true);
        for (let i = 1; i <= line.length; i++) {
          if (id !== job.current) return;
          setShown(line.slice(0, i));
          await wait(/[.,:?!]/.test(line[i - 1]) ? 140 : 26);
        }
        setTyping(false); say(false);
        await wait(900);
        if (id !== job.current) return;
      }
    };
    const stop = () => { job.current++; setTyping(false); say(false); };
    const onLand = () => {
      setLit(true); litRef.current = true;
      play(greeted.current ? [t('about.again')] : [t('about.intro1'), t('about.intro2')]);
      greeted.current = true;
    };
    const onLeave = () => { stop(); setLit(false); litRef.current = false; setShown(''); };
    const onAsk = (e: Event) => { if (litRef.current) play([(e as CustomEvent<string>).detail]); };
    const onSkip = () => { stop(); setShown(full.current); };
    window.addEventListener('wackel:land', onLand);
    window.addEventListener('wackel:leave', onLeave);
    window.addEventListener('wackel:ask', onAsk);
    window.addEventListener('wackel:skip', onSkip);
    return () => {
      stop();
      window.removeEventListener('wackel:land', onLand);
      window.removeEventListener('wackel:leave', onLeave);
      window.removeEventListener('wackel:ask', onAsk);
      window.removeEventListener('wackel:skip', onSkip);
    };
  }, [t]);

  return (
    <div id="wackel-stage" className={`wstage${lit ? ' is-lit' : ''}`} role="img" aria-label={t('about.stageLabel')}>
      <div className="wstage-wall" />
      <div className="wstage-cone" />
      <div className="wstage-lamp" />
      <div className="wstage-floor" />
      <div className="wstage-tag"><i />{t('about.live')}</div>
      <div className={`wstage-bubble${lit && shown ? '' : ' is-off'}`} aria-hidden>
        {shown}{typing && <span className="wstage-cursor">&nbsp;</span>}
      </div>
      {lit && typing && (
        <button type="button" className="wstage-skip" onClick={() => window.dispatchEvent(new Event('wackel:skip'))}>
          {t('about.skip')}
        </button>
      )}
    </div>
  );
}

/** Feste Fragen an die Figur. Die Antwort steht immer auch als Text darunter (Screenreader, Suchmaschinen). */
function WackelQuestions() {
  const { t } = useLang();
  const [active, setActive] = useState<number | null>(null);
  const ask = (n: number) => {
    setActive(n);
    window.dispatchEvent(new Event('wackel:nudge'));
    window.dispatchEvent(new CustomEvent('wackel:ask', { detail: t(`about.a${n}`) }));
  };
  return (
    <div style={{ marginTop: 32 }}>
      <p className="wq-label">{t('about.ask')}</p>
      <ul className="wq-list">
        {QUESTIONS.map((n) => (
          <li key={n}>
            <button type="button" className="wq" aria-pressed={active === n} onClick={() => ask(n)}>
              <span>{t(`about.q${n}`)}</span>
              <span className="wq-arrow" aria-hidden>→</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="wq-answer" aria-live="polite">{active ? t(`about.a${active}`) : ''}</p>
    </div>
  );
}
