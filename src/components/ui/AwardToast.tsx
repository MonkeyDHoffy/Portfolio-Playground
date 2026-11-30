import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { awards, type AwardId } from '../../data/achievements';
import { AWARD_EVENT, countDone, useAwards } from '../../achievements/store';
import { OsIcon } from '../desktop/OsIcon';
import './awardToast.css';

const SHOW_MS = 6500;     // so lange steht eine Einblendung
const AGAIN_MS = 2400;    // so lange noch, nachdem Maus oder Fokus sie verlassen haben
const OUT_MS = 200;

/**
 * Einblendung für einen neuen Erfolg, über der ganzen Seite: am PC unten rechts, am Handy oben.
 * Mehrere Erfolge kurz nacheinander kommen der Reihe nach. Ein Klick öffnet die Liste im Monitor-Desktop
 * (Ereignis 'desktop:open', components/desktop/MonitorOS.tsx). Solange die Maus darauf steht oder der Fokus
 * darin liegt, bleibt die Einblendung stehen. Escape schließt sie, wenn der Fokus darin liegt.
 */
export function AwardToast() {
  const { t, lang } = useLang();
  const state = useAwards();
  // wartende Einblendungen; n ist der Stand in dem Moment, in dem der Erfolg dazukam
  const [queue, setQueue] = useState<{ id: AwardId; n: number }[]>([]);
  const [out, setOut] = useState(false);
  const timer = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const id = queue[0]?.id;
  const award = id ? awards.find((a) => a.id === id) : undefined;

  useEffect(() => {
    const onNew = (e: Event) => {
      const next = (e as CustomEvent<AwardId>).detail, n = countDone();
      setQueue((q) => (q.some((a) => a.id === next) ? q : [...q, { id: next, n }]));
    };
    window.addEventListener(AWARD_EVENT, onNew);
    return () => window.removeEventListener(AWARD_EVENT, onNew);
  }, []);

  /** Aktuelle Einblendung ausblenden; `all` räumt auch die wartenden weg. */
  const leave = useCallback((all = false) => {
    window.clearTimeout(timer.current);
    setOut(true);
    timer.current = window.setTimeout(() => {
      setOut(false);
      setQueue((q) => (all ? [] : q.slice(1)));
    }, OUT_MS);
  }, []);
  // Läuft die Zeit ab, während die Maus darauf steht oder der Fokus darin liegt, bleibt die Einblendung noch stehen.
  // Das wird beim Ablauf geprüft statt über Ereignisse: Erscheint die nächste Einblendung genau unter der Maus,
  // meldet der Browser kein Betreten.
  const wait = useCallback((ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const el = boxRef.current;
      if (el && (el.matches(':hover') || el.contains(document.activeElement))) wait(AGAIN_MS); else leave();
    }, ms);
  }, [leave]);

  // Neue Einblendung: Uhr starten
  useEffect(() => {
    if (!id) return;
    wait(SHOW_MS);
    return () => window.clearTimeout(timer.current);
  }, [id, wait]);

  // Zurückgesetzt (Terminal: „erfolge reset“): Was noch steht oder wartet, gilt nicht mehr
  useEffect(() => { setQueue((q) => (q.some((a) => !state.done[a.id]) ? q.filter((a) => state.done[a.id]) : q)); }, [state]);

  const open = () => {
    window.dispatchEvent(new CustomEvent('desktop:open', { detail: 'awards' }));
    leave(true);
  };

  return (
    <div className="awt-wrap" role="status" aria-live="polite">
      {award && (
        <div
          key={award.id} ref={boxRef}
          className={`awt${out ? ' is-out' : ''}`}
          onKeyDown={(e) => { if (e.key === 'Escape') leave(); }}
        >
          <button type="button" className="awt-main" onClick={open}>
            <span className="awt-ico">
              <OsIcon icon="trophy" size={26} />
              <i className="awt-tick"><OsIcon icon="check" size={13} /></i>
            </span>
            <span className="awt-text">
              <small>{t('awards.unlocked')}<i aria-hidden> · </i><span className="sr-only">, </span>{queue[0].n}/{awards.length}</small>
              <b>{award.title[lang]}</b>
              <span>{award.text[lang]}</span>
            </span>
            <span className="sr-only"> {t('awards.show')}</span>
          </button>
          <button type="button" className="awt-x" aria-label={t('awards.dismiss')} onClick={() => leave()}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
