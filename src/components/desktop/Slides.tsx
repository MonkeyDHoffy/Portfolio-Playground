import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Lang } from '../../i18n/translations';
import { DECK, DECK_CLOSE, DECK_FILE, FLOW, MAP, STATIONS, TOOLS, type Slide } from '../../data/slides';
import { skillIcons } from '../../data/skillIcons';
import { HeadPic } from './SayHead';

type Props = {
  /** Das Fenster liegt vorn und verdeckt den Desktop. */
  front: boolean;
  /** Der Monitor läuft. */
  on: boolean;
  /** Handy: Die Präsentation läuft als Stories. Striche oben zeigen den Fortschritt, Tippen blättert, am Ende schließt sie sich. */
  stories?: boolean;
  /** Stories: nach der letzten Folie und beim Schließen */
  onEnd?: () => void;
};

/** So lange tippt die Figur an einem Satz (components/sections/About.tsx: 26 ms je Zeichen, 140 ms nach Satzzeichen). */
const typeMs = (s: string) => [...s].reduce((ms, ch) => ms + (/[.,:?!]/.test(ch) ? 140 : 26), 0);
/** Dauer einer Folie: etwa sechs Sekunden, mindestens aber, bis die Figur ihren Satz gesagt hat. */
const lasts = (s: Slide, lang: Lang) => Math.max(6000, typeMs(s.say[lang]) + 2600);
const LAST = DECK.length - 1;
/** Stories am Handy: feste Dauer je Folie, dort spricht keine Figur mit */
const STORY_MS = 6000;
/** Stories: Liegt der Finger länger auf der Folie, hält sie nur an und blättert beim Loslassen nicht */
const HOLD_MS = 350;

/**
 * Präsentation im Monitor: Jannik stellt sich in fünf Folien vor (data/slides.ts). Sie läuft von allein, sobald sie
 * zu sehen ist, etwa sechs Sekunden je Folie, und lässt sich durchklicken, anhalten und neu starten. Wer weniger
 * Bewegung möchte, blättert selbst.
 * Die Figur am Schreibtisch sagt zu jeder Folie einen Satz ('wackel:slide', gehört von About.tsx). Kommt sie an
 * oder wechselt die Sprache, fragt sie mit 'wackel:intro' nach: Liegt die Präsentation vorn, übernimmt sie die
 * Vorstellung und nennt den Satz der Folie, die gerade zu sehen ist.
 * Am Handy (`stories`) gibt es keine Figur und keine Leiste zum Bedienen: Die Folien laufen wie Stories durch. Rechts
 * tippen blättert weiter, links zurück, Halten hält an. Nach der letzten Folie meldet sie sich ab (`onEnd`).
 */
export function Slides({ front, on, stories = false, onEnd }: Props) {
  const { t, lang } = useLang();
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [i, setI] = useState(0);
  const [round, setRound] = useState(0);          // Neustart: Die erste Folie spielt ihre Bewegung noch einmal
  const [paused, setPaused] = useState(calm);
  const [done, setDone] = useState(false);
  const [seen, setSeen] = useState(false);        // im Bild
  const [hosted, setHosted] = useState(false);    // Die Figur sitzt am Schreibtisch und erzählt mit
  const [started, setStarted] = useState(false);
  const [held, setHeld] = useState(false);        // Stories: Der Finger liegt auf der Folie, die Uhr steht
  const pressAt = useRef(0);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const rootRef = useRef<HTMLDivElement>(null);
  const ctlRef = useRef<HTMLElement | null>(null);         // trägt den Fortschritt der laufenden Folie (--p)
  const elapsed = useRef(0);
  // Sitzt die Figur am Schreibtisch, läuft die Präsentation auch, wenn der Monitor erst halb im Bild ist
  const live = front && on && (seen || hosted);
  const now = useRef({ i, lang, front, started, done });
  now.current = { i, lang, front, started, done };

  const paint = useCallback((part: number) => ctlRef.current?.style.setProperty('--p', String(Math.min(1, part))), []);
  const tell = useCallback((n: number) => {
    if (stories) return;
    window.dispatchEvent(new Event('wackel:nudge'));
    window.dispatchEvent(new CustomEvent('wackel:slide', { detail: DECK[n].say[now.current.lang] }));
  }, [stories]);
  const go = useCallback((n: number) => {
    elapsed.current = 0;
    paint(0);
    setDone(false);
    setI(Math.max(0, Math.min(LAST, n)));
  }, [paint]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onIntro = (e: Event) => {
      const s = now.current;
      if (!s.front) return;                                   // Desktop liegt offen: Die Figur spricht für sich
      e.preventDefault();
      if ((e as CustomEvent<boolean>).detail) setHosted(true);
      if (!s.started) return;                                 // Der Satz kommt, sobald die erste Folie startet
      if (!s.done) { elapsed.current = 0; paint(0); }         // Die Folie bekommt ihre Zeit noch einmal
      tell(s.i);
    };
    const onLeave = () => setHosted(false);
    window.addEventListener('wackel:intro', onIntro);
    window.addEventListener('wackel:leave', onLeave);
    return () => { window.removeEventListener('wackel:intro', onIntro); window.removeEventListener('wackel:leave', onLeave); };
  }, [paint, tell]);

  useEffect(() => { if (live) setStarted(true); }, [live]);
  // Neue Folie: Die Figur sagt ihren Satz dazu
  useEffect(() => { if (started) tell(i); }, [started, i, round, tell]);

  // Uhr der Folie: läuft nur, solange die Präsentation zu sehen ist
  useEffect(() => {
    if (!live || !started || paused || held || done) return;
    const total = stories ? STORY_MS : lasts(DECK[i], lang);
    // Die Leiste wird neunmal je Sekunde gesetzt und gleitet dazwischen per CSS (desktop.css, .wsl-seg): So muss
    // die Seite nicht für jedes Bild neu rechnen. Der Stand greift deshalb um einen Schritt vor.
    const STEP = 110;
    let prev = performance.now();
    const timer = window.setInterval(() => {
      const at = performance.now();
      // Im Hintergrund-Tab steht die Uhr
      if (document.hidden) { prev = at; return; }
      elapsed.current += Math.min(2 * STEP, at - prev);
      prev = at;
      paint((elapsed.current + STEP) / total);
      if (elapsed.current < total) return;
      window.clearInterval(timer);
      if (i < LAST) go(i + 1); else if (stories) endRef.current?.(); else setDone(true);
    }, STEP);
    return () => window.clearInterval(timer);
  }, [live, started, paused, held, done, i, lang, stories, go, paint]);

  const toggle = () => {
    if (done) { setRound((r) => r + 1); go(0); setPaused(false); } else setPaused((p) => !p);
  };
  const forth = () => { if (i < LAST) go(i + 1); else if (stories) endRef.current?.(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && (i < LAST || stories)) { e.preventDefault(); forth(); }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); go(i - 1); }
  };
  // Stories: linkes Drittel zurück, sonst weiter. Die erste Folie beginnt beim Zurücktippen von vorn.
  const onTap = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a, button') || performance.now() - pressAt.current > HOLD_MS) return;
    const box = e.currentTarget.getBoundingClientRect();
    if (e.clientX - box.left < box.width / 3) go(i - 1); else forth();
  };
  const onPress = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    pressAt.current = performance.now();
    setHeld(true);
  };
  const onRelease = () => setHeld(false);
  // Klick auf die Folie blättert weiter, Links und Knöpfe behalten ihren Klick
  const onStage = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a, button') || i >= LAST) return;
    go(i + 1);
  };

  const slide = DECK[i];
  const count = (n: number) => t('os.slides.count').replace('{n}', String(n + 1)).replace('{m}', String(DECK.length));
  const playLabel = t(done ? 'os.slides.replay' : paused ? 'os.slides.play' : 'os.slides.pause');
  const page = started && (
    <article key={`${slide.id}:${round}`} className={`wsl-slide wsl-slide--${slide.id}`} aria-roledescription={t('os.slides.slide')} aria-label={count(i)}>
      <div className="wsl-copy">
        {slide.kicker && <p className="wsl-kicker">{slide.kicker[lang]}</p>}
        <h3 className="wsl-title">{slide.id === 'hello' ? <Typed text={slide.title[lang]} still={calm} /> : slide.title[lang]}</h3>
        {slide.id === 'hello' && <i className="wsl-line" aria-hidden />}
        {slide.text && <p className="wsl-text">{slide.text[lang]}</p>}
      </div>
      {slide.id === 'drive' && <FlowArt />}
      {slide.id === 'home' && <MapArt />}
      {slide.id === 'learn' && <ToolsArt />}
      {slide.id === 'build' && <WayArt />}
      {slide.id === 'build' && !stories && <p className="wsl-close">{DECK_CLOSE[lang]}</p>}
    </article>
  );
  const state = `${paused ? ' is-paused' : ''}${done ? ' is-done' : ''}${calm ? ' is-calm' : ''}`;
  if (stories) {
    return (
      <div className={`wsl wsl--story${state}`} ref={rootRef} tabIndex={-1} data-autofocus onKeyDown={onKey}>
        <div className="wsy-top">
          <ol className="wsy-bars" ref={(el) => { ctlRef.current = el; }} aria-hidden>
            {DECK.map((s, n) => <li key={s.id} className={n < i ? 'is-past' : n === i ? 'is-now' : undefined}><i /></li>)}
          </ol>
          <div className="wsy-who">
            <HeadPic />
            <p><b>Jannik</b><span>{DECK_FILE[lang].replace(/\.\w+$/, '')}</span></p>
            <button type="button" className="wsl-nav sr-only" disabled={i === 0} onClick={() => go(i - 1)}>{t('os.slides.prev')}</button>
            <button type="button" className="wsl-nav sr-only" onClick={forth}>{t('os.slides.next')}</button>
            <button type="button" className="wsl-nav wsl-play" aria-label={playLabel} onClick={() => setPaused((p) => !p)}>
              {paused ? <Glyph d="M8.5 6.2v11.6l9-5.8z" /> : <Glyph d="M9 6.5v11M15 6.5v11" />}
            </button>
            <button type="button" className="wsl-nav" aria-label={t('os.slides.close')} onClick={() => endRef.current?.()}>
              <Glyph d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
            </button>
          </div>
        </div>
        <div className="wsl-stage" onClick={onTap} onPointerDown={onPress} onPointerUp={onRelease} onPointerCancel={onRelease} onPointerLeave={onRelease}>
          {page}
        </div>
      </div>
    );
  }
  return (
    <div className={`wsl${state}`} ref={rootRef} tabIndex={-1} data-autofocus onKeyDown={onKey}>
      <div className="wsl-stage" onClick={onStage}>
        {page}
      </div>
      <div className="wsl-ctl" ref={(el) => { ctlRef.current = el; }}>
        <button type="button" className="wsl-nav" disabled={i === 0} aria-label={t('os.slides.prev')} onClick={() => go(i - 1)}>
          <Glyph d="M14.5 6l-6 6 6 6" />
        </button>
        <ol className="wsl-segs">
          {DECK.map((s, n) => (
            <li key={s.id}>
              <button type="button" className={`wsl-seg${n < i ? ' is-past' : n === i ? ' is-now' : ''}`} aria-label={count(n)} aria-current={n === i ? 'step' : undefined} onClick={() => go(n)}><i /></button>
            </li>
          ))}
        </ol>
        <button type="button" className="wsl-nav" disabled={i === LAST} aria-label={t('os.slides.next')} onClick={() => go(i + 1)}>
          <Glyph d="M9.5 6l6 6-6 6" />
        </button>
        <button type="button" className="wsl-nav wsl-play" aria-label={playLabel} onClick={toggle}>
          {done ? <Glyph d="M5.5 12a6.5 6.5 0 1 0 2.1-4.8M5 4.5v3.4h3.4" /> : paused ? <Glyph d="M8.5 6.2v11.6l9-5.8z" /> : <Glyph d="M9 6.5v11M15 6.5v11" />}
        </button>
      </div>
    </div>
  );
}

function Glyph({ d, size = 16 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false"><path d={d} /></svg>;
}

/**
 * Überschrift, die sich tippt. Der ganze Satz steht von Anfang an unsichtbar da, damit nichts umbricht oder springt.
 * `still`: ohne Tippen, der Satz steht sofort.
 */
function Typed({ text, still }: { text: string; still: boolean }) {
  const [n, setN] = useState(still ? text.length : 0);
  useEffect(() => {
    if (still) { setN(text.length); return; }
    setN(0);
    let k = 0, tick = 0;
    const wait = window.setTimeout(() => {
      tick = window.setInterval(() => { k += 1; setN(k); if (k >= text.length) window.clearInterval(tick); }, 58);
    }, 320);
    return () => { window.clearTimeout(wait); window.clearInterval(tick); };
  }, [text, still]);
  return (
    <>
      <span aria-hidden>
        {text.slice(0, n)}<i className={`wsl-caret${n < text.length ? ' is-typing' : ''}`} /><span className="wsl-rest">{text.slice(n)}</span>
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}

const FLOW_ICON: Record<(typeof FLOW)[number]['id'], ReactNode> = {
  idea: <><path d="M9.5 18.5h5M10.5 21h3" /><path d="M12 3.5a5.8 5.8 0 0 0-3.5 10.4c.6.5 1 1.2 1 2v.1h5V16c0-.8.4-1.5 1-2A5.8 5.8 0 0 0 12 3.5z" /></>,
  code: <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.6 5.5l-3.2 13" />,
  run: <><path d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" /><path d="M3 9h18M8.8 14l2.3 2.3 4.2-4.6" /></>,
};
const k = (n: number) => ({ '--k': n }) as CSSProperties;

/** Von der Idee zur laufenden Software: Die Energie läuft wie im Kabel der Seite von Knoten zu Knoten. */
function FlowArt() {
  const { lang } = useLang();
  return (
    <div className="wsl-art wsl-flow" aria-hidden>
      {FLOW.map((node, n) => (
        <Fragment key={node.id}>
          {n > 0 && <i className="wsl-wire" style={k(n - 1)} />}
          <div className={`wsl-node is-${node.id}`} style={k(n)}>
            <span>
              {/* Das Zeichen liegt zweimal übereinander: Die Smaragd-Fassung blendet beim Aufleuchten ein (desktop.css) */}
              {['', 'wsl-node-em'].map((cls) => (
                <svg key={cls} className={cls || undefined} width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{FLOW_ICON[node.id]}</svg>
              ))}
            </span>
            <b>{node.label[lang]}</b>
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/** Deutschland als Punktraster. Ein Punkt leuchtet: Saarlouis. */
function MapArt() {
  const { w, h, d, dot, home } = MAP;
  const at = { '--hx': `${(home.cx / w) * 100}%`, '--hy': `${(home.cy / h) * 100}%`, aspectRatio: `${w} / ${h}` } as CSSProperties;
  return (
    <div className="wsl-art wsl-mapbox" aria-hidden>
      <div className="wsl-map" style={at}>
        <svg className="wsl-map-dots" viewBox={`0 0 ${w} ${h}`}><path d={d} /></svg>
        <svg className="wsl-map-home" viewBox={`0 0 ${w} ${h}`}>
          <circle cx={home.cx} cy={home.cy} r={dot} />
          <circle cx={home.cx} cy={home.cy} r={dot} />
          <rect x={home.x} y={home.y} width={dot} height={dot} />
        </svg>
        <p className="wsl-pin"><b>66740</b> Saarlouis</p>
      </div>
    </div>
  );
}

/** Werkzeuge aus der Skill-Liste fliegen herein. */
const FLY: [number, number, number][] = [[-70, -46, -24], [34, -64, 18], [86, -30, -14], [120, 24, 26], [-96, 30, 16], [-30, 70, -20], [44, 76, 12], [110, 62, -18]];
function ToolsArt() {
  return (
    <ul className="wsl-art wsl-tools" aria-hidden>
      {TOOLS.map((icon, n) => {
        const { path, evenOdd } = skillIcons[icon] as { path: string; evenOdd?: boolean };
        const [x, y, r] = FLY[n % FLY.length];
        return (
          <li key={icon} style={{ '--k': n, '--fx': `${x}px`, '--fy': `${y}px`, '--fr': `${r}deg` } as CSSProperties}>
            {/* zweimal übereinander: Die orange Fassung blendet ein, wenn das Leuchten vorbeikommt (desktop.css) */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d={path} fillRule={evenOdd ? 'evenodd' : undefined} /></svg>
            <svg className="wsl-tool-hot" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d={path} fillRule={evenOdd ? 'evenodd' : undefined} /></svg>
          </li>
        );
      })}
    </ul>
  );
}

/** Werdegang als drei Stationen an einer Linie, die sich nach unten zieht. */
function WayArt() {
  const { t, lang } = useLang();
  return (
    <ol className="wsl-art wsl-way">
      {STATIONS.map((s, n) => (
        <li key={s.id} className={`is-${s.id}`} style={k(n)}>
          <b>
            {s.href ? (
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                {s.title[lang]}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 5h11v11M19 5 6 18" /></svg>
                <span className="sr-only"> ({t('os.newTab')})</span>
              </a>
            ) : s.title[lang]}
          </b>
          <span>{s.text[lang]}</span>
        </li>
      ))}
    </ol>
  );
}
