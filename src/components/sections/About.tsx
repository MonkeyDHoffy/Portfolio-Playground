import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { MonitorOS } from '../desktop/MonitorOS';
import { TERMINAL } from '../../data/desktop';

/**
 * „Über mich“ als Szene: Die Wackelkopf-Figur sitzt am Schreibtisch und tippt, daneben steht ihr Monitor.
 * Sie stellt sich in der Sprechblase vor. Der Monitor ist ein kleiner Desktop (components/desktop): In den Ordnern
 * liegen Projekte, Werdegang und Skills. Was man öffnet, kommentiert die Figur.
 * Mit Terminal (data/desktop.ts: TERMINAL, ruht gerade) erscheinen zur Vorstellung die Stationen im Terminal, und
 * dort stellt man der Figur Fragen.
 * Überschrift und Text stehen für Screenreader und Suchmaschinen weiter im Dokument.
 */
export function About() {
  const { t } = useLang();
  return (
    <section id="about" style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <h2 className="sr-only">{t('about.title')}</h2>
        <p className="sr-only">{t('about.p1')}</p>
        <div className="wscene">
          <div className="wscene-wall" />
          {/* Abbild des Cursor-Spotlights auf der Wand: Die Szene ist deckend und würde es sonst verdecken */}
          <div className="wscene-spot" data-spot-mirror="all" aria-hidden />
          <WackelStage />
          <div className="wscene-mon">
            <MonitorOS />
          </div>
          <div className="wscene-floor" />
        </div>
      </div>
    </section>
  );
}

const say = (talking: boolean) => window.dispatchEvent(new CustomEvent('wackel:talk', { detail: talking }));
/** Schlusssatz der Vorstellung: Ohne Terminal gibt es keine Fragen, dann lädt er nur auf den Desktop ein. */
const OUTRO = TERMINAL ? 'about.intro2' : 'about.intro2Desk';
const cue = (i: number) => window.dispatchEvent(new CustomEvent('wackel:cue', { detail: i }));

/**
 * Station „Schreibtisch“ der Figur (data-station="desk"). Figur, Stuhl, Tastatur und Antenne zeichnet game/stage.js
 * in das Canvas dieser Station; es liegt zwischen Lichtkegel und Werkbank. Darüber liegen Werkbank und Sprechblase.
 * Die Werkbank (.wbench) läuft unter dem Monitor weiter: Platte auf Gestell, darunter der Rechner, in dem das Kabel
 * der Seite steckt. Maße und Lage setzt game/stage.js passend zur Figur (--u, --desk-x, --pc-x), ebenso die Lage der
 * Sprechblase über dem Kopf (--talk-*).
 */
/** So viele Zeichen vor dem getippten Text misst die Sprechblase ihre Höhe: gut 200 ms Tippen, so lange wächst sie. */
const SAY_LEAD = 10;

function WackelStage() {
  const { t } = useLang();
  const [lit, setLit] = useState(false);
  const [shown, setShown] = useState('');
  // ganze Zeile, die gerade getippt wird: Sie hält die Sprechblase von Anfang an auf ihrer Größe
  const [full, setFull] = useState('');
  // Zwischenruf der Figur (Cursor blendet sie): liegt über dem, was sie gerade sagt
  const [quip, setQuip] = useState('');
  const [typing, setTyping] = useState(false);
  const [running, setRunning] = useState(false);
  const job = useRef(0);
  const mounted = useRef(false);
  const greeted = useRef(false);
  const litRef = useRef(false);
  // Was gerade läuft: alle Zeilen, aktuelle Zeile, ob der Monitor mitläuft (Vorstellung)
  const run = useRef<{ lines: string[]; i: number; cues: boolean }>({ lines: [], i: 0, cues: false });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const play = async (lines: string[], cues = false) => {
      const id = ++job.current;
      run.current = { lines, i: 0, cues };
      setRunning(true);
      for (let n = 0; n < lines.length; n++) {
        const line = lines[n];
        run.current.i = n;
        if (cues) cue(n);
        setFull(line);
        if (reduce) { setShown(line); await wait(1400); if (id !== job.current) return; continue; }
        setTyping(true); say(true);
        for (let i = 1; i <= line.length; i++) {
          if (id !== job.current) return;
          setShown(line.slice(0, i));
          await wait(/[.,:?!]/.test(line[i - 1]) ? 140 : 26);
        }
        setTyping(false); say(false);
        if (n === lines.length - 1) setRunning(false);
        await wait(900);
        if (id !== job.current) return;
      }
      setRunning(false);
      if (cues) greeted.current = true;
    };
    const stop = () => { job.current++; setTyping(false); setRunning(false); say(false); };
    // Vorstellung zählt erst als gehört, wenn sie durchgelaufen oder übersprungen ist; sonst beginnt sie neu
    const introduce = () => play([t('about.title'), ...t('about.p1').split(/(?<=[.!?])\s+/), t(OUTRO)], true);
    const onLand = () => {
      setLit(true); litRef.current = true;
      if (greeted.current) play([t('about.again')]);
      else introduce();
    };
    // Sprache gewechselt, während die Figur am Schreibtisch sitzt: Szene in der neuen Sprache in den Ruhezustand.
    // Erst im nächsten Takt, damit der Monitor schon wieder zuhört.
    let relang = 0;
    if (mounted.current && litRef.current) {
      if (greeted.current) { setShown(t(OUTRO)); setFull(t(OUTRO)); }
      else { setShown(''); setFull(''); relang = window.setTimeout(introduce, 0); }
    }
    mounted.current = true;
    const onLeave = () => { stop(); setLit(false); litRef.current = false; setShown(''); setFull(''); setQuip(''); };
    const onAsk = (e: Event) => { if (litRef.current) { greeted.current = true; play([(e as CustomEvent<string>).detail]); } };
    // Kommentar zu etwas, das der Besucher auf dem Desktop geöffnet hat. Läuft die Vorstellung noch, kommt sie
    // erst zu Ende wie beim Überspringen: Das Terminal zeigt dann alle Stationen.
    const onSay = (e: Event) => {
      if (!litRef.current) return;
      if (run.current.cues && !greeted.current) window.dispatchEvent(new Event('wackel:skip'));
      play([(e as CustomEvent<string>).detail]);
    };
    // Überspringen: letzte Zeile zeigen; bei der Vorstellung holt der Monitor die restlichen Stationen sofort nach
    const onSkip = () => {
      const { lines, i, cues } = run.current;
      stop();
      if (cues) { for (let n = i + 1; n < lines.length; n++) cue(n); greeted.current = true; }
      setShown(lines[lines.length - 1] ?? '');
      setFull(lines[lines.length - 1] ?? '');
    };
    const onQuip = (e: Event) => setQuip((e as CustomEvent<string>).detail || '');
    window.addEventListener('wackel:land', onLand);
    window.addEventListener('wackel:leave', onLeave);
    window.addEventListener('wackel:ask', onAsk);
    window.addEventListener('wackel:say', onSay);
    window.addEventListener('wackel:skip', onSkip);
    window.addEventListener('wackel:quip', onQuip);
    return () => {
      window.clearTimeout(relang);
      stop();
      window.removeEventListener('wackel:land', onLand);
      window.removeEventListener('wackel:leave', onLeave);
      window.removeEventListener('wackel:ask', onAsk);
      window.removeEventListener('wackel:say', onSay);
      window.removeEventListener('wackel:skip', onSkip);
      window.removeEventListener('wackel:quip', onQuip);
    };
  }, [t]);

  // Die Blase kennt den ganzen Satz von Anfang an: Breite und Umbrüche stehen fest, kein Wort springt beim Tippen
  // in die nächste Zeile. Der noch nicht getippte Rest ist unsichtbar, die Höhe folgt der Zeile, in der gerade
  // getippt wird.
  // Die Höhe richtet sich nach einem Zeichen ein Stück voraus (SAY_LEAD): Die Blase ist schon gewachsen, wenn der
  // Text die neue Zeile erreicht, kein Buchstabe ist je abgeschnitten.
  const text = quip || shown;
  const whole = quip || full || shown;
  const rest = whole.startsWith(text) ? whole.slice(text.length) : '';
  const lead = Math.min(SAY_LEAD, rest.length);
  const sayRef = useRef<HTMLParagraphElement>(null);
  const lastRef = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLSpanElement>(null);
  const fit = useRef(() => {
    const p = sayRef.current;
    if (!p) return;
    const lh = parseFloat(getComputedStyle(p).lineHeight) || 22;
    const mark = leadRef.current || lastRef.current;
    const rows = mark ? Math.max(1, Math.round((mark.offsetTop - p.offsetTop) / lh) + 1) : 1;
    p.style.height = `${(rows * lh).toFixed(2)}px`;
  });
  useLayoutEffect(() => { fit.current(); });
  // Umbrüche ändern sich auch ohne neuen Text: Fensterbreite, nachgeladene Schrift
  useEffect(() => {
    const inner = sayRef.current?.firstElementChild;
    if (!inner || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fit.current());
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);
  return (
    <div id="wackel-stage" data-station="desk" className={`wstage${lit ? ' is-lit' : ''}`} role="group" aria-label={t(TERMINAL ? 'about.stageLabel' : 'about.stageLabelDesk')}>
      <div className="wstage-cone" />
      <canvas className="wst-canvas" aria-hidden />
      <div className="wstage-lamp" />
      <div className="wbench" aria-hidden>
        <i className="wbench-bar" />
        <i className="wbench-leg" />
        <i className="wbench-leg is-r" />
        <div className="wbench-pc" data-station-pc><i /><b /><em /></div>
        <i className="wbench-top" />
      </div>
      <div className="wstage-tag"><i />{t('about.live')}</div>
      <div className={`wstage-talk${lit && text ? '' : ' is-off'}`}>
        <div className="wstage-bubble">
          <p className="wstage-say" aria-hidden ref={sayRef}>
            <span className="wstage-say-in">
              {text.slice(0, -1)}
              {text && <span ref={lastRef} className={`wstage-last${typing && !quip ? ' is-typing' : ''}`}>{text.slice(-1)}</span>}
              {rest && (
                <span className="wstage-say-rest">
                  {rest.slice(0, lead - 1)}
                  <span ref={leadRef}>{rest.slice(lead - 1, lead)}</span>
                  {rest.slice(lead)}
                </span>
              )}
            </span>
          </p>
          {lit && running && !quip && (
            <button type="button" className="wstage-skip" onClick={() => window.dispatchEvent(new Event('wackel:skip'))}>
              {t('about.skip')} <span aria-hidden>»</span>
            </button>
          )}
        </div>
        <i className="wstage-tail" />
      </div>
    </div>
  );
}
