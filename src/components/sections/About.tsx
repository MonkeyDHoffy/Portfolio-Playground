import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { MonitorOS } from '../desktop/MonitorOS';

/**
 * „Über mich“ als Szene: Die Wackelkopf-Figur sitzt am Schreibtisch und tippt, daneben steht ihr Monitor.
 * Sie stellt sich in der Sprechblase vor; dazu erscheinen die Stationen im Terminal auf dem Monitor.
 * Der Monitor ist ein kleiner Desktop (components/desktop): Fragen stellt man im Terminal, in den Ordnern liegen
 * Projekte, Werdegang und Skills. Was man öffnet, kommentiert die Figur.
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
          <WackelStage />
          <div className="wscene-mon">
            <MonitorOS />
            <div className="wdesk wdesk--mon" />
          </div>
          <div className="wscene-floor" />
        </div>
      </div>
    </section>
  );
}

const say = (talking: boolean) => window.dispatchEvent(new CustomEvent('wackel:talk', { detail: talking }));
const cue = (i: number) => window.dispatchEvent(new CustomEvent('wackel:cue', { detail: i }));

/**
 * Station „Schreibtisch“ der Figur (data-station="desk"). Figur, Stuhl und Tastatur zeichnet game/stage.js in das
 * Canvas dieser Station; es liegt zwischen Lichtkegel und Tischplatte. Darüber liegen Tischplatte und Sprechblase.
 */
function WackelStage() {
  const { t } = useLang();
  const [lit, setLit] = useState(false);
  const [shown, setShown] = useState('');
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
    const introduce = () => play([t('about.title'), ...t('about.p1').split(/(?<=[.!?])\s+/), t('about.intro2')], true);
    const onLand = () => {
      setLit(true); litRef.current = true;
      if (greeted.current) play([t('about.again')]);
      else introduce();
    };
    // Sprache gewechselt, während die Figur am Schreibtisch sitzt: Szene in der neuen Sprache in den Ruhezustand.
    // Erst im nächsten Takt, damit der Monitor schon wieder zuhört.
    let relang = 0;
    if (mounted.current && litRef.current) {
      if (greeted.current) setShown(t('about.intro2'));
      else { setShown(''); relang = window.setTimeout(introduce, 0); }
    }
    mounted.current = true;
    const onLeave = () => { stop(); setLit(false); litRef.current = false; setShown(''); };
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
    };
    window.addEventListener('wackel:land', onLand);
    window.addEventListener('wackel:leave', onLeave);
    window.addEventListener('wackel:ask', onAsk);
    window.addEventListener('wackel:say', onSay);
    window.addEventListener('wackel:skip', onSkip);
    return () => {
      window.clearTimeout(relang);
      stop();
      window.removeEventListener('wackel:land', onLand);
      window.removeEventListener('wackel:leave', onLeave);
      window.removeEventListener('wackel:ask', onAsk);
      window.removeEventListener('wackel:say', onSay);
      window.removeEventListener('wackel:skip', onSkip);
    };
  }, [t]);

  return (
    <div id="wackel-stage" data-station="desk" className={`wstage${lit ? ' is-lit' : ''}`} role="group" aria-label={t('about.stageLabel')}>
      <div className="wstage-cone" />
      <canvas className="wst-canvas" aria-hidden />
      <div className="wstage-lamp" />
      <div className="wdesk" />
      <div className="wstage-tag"><i />{t('about.live')}</div>
      <div className={`wstage-talk${lit && shown ? '' : ' is-off'}`}>
        <div className="wstage-bubble" aria-hidden>
          {shown}{typing && <span className="wstage-cursor">&nbsp;</span>}
        </div>
        {lit && running && (
          <button type="button" className="wstage-skip" onClick={() => window.dispatchEvent(new Event('wackel:skip'))}>
            {t('about.skip')} <span aria-hidden>»</span>
          </button>
        )}
      </div>
    </div>
  );
}
