import { useEffect, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { goFull, isLite, onLite } from '../../lib/lite';

const OUT_MS = 320;   // so lange blendet die Zeile aus (Übergang in global.css), erst danach verschwindet ihr Inhalt

/**
 * Zeile am unteren Bildrand, solange die sparsame Fassung läuft (lib/lite.ts): „Sparmodus aktiv · Volle Effekte“.
 * Der Schalter stellt die volle Fassung wieder her, die Erkennung bleibt danach bis zum Neuladen aus. Das Kreuz
 * blendet nur die Zeile aus (sie kann unten links Text verdecken), die sparsame Fassung läuft weiter.
 *
 * Die Zeile steht im Seitenfluss vor der Fußzeile und klebt am unteren Bildrand (position: sticky, Höhe 0): Am
 * Seitenende bleibt sie deshalb über der Fußzeile stehen, statt deren Inhalt zu verdecken. Regeln in global.css.
 */
export function LiteNote() {
  const { t } = useLang();
  const [lite, setLite] = useState(isLite);
  const [shut, setShut] = useState(false);
  const [filled, setFilled] = useState(isLite);
  const on = lite && !shut;

  useEffect(() => {
    setLite(isLite());
    return onLite(() => setLite(isLite()));
  }, []);

  useEffect(() => {
    if (on) { setFilled(true); return; }
    const timer = window.setTimeout(() => setFilled(false), OUT_MS);
    return () => window.clearTimeout(timer);
  }, [on]);

  return (
    <div className={`lite-note${on ? ' is-on' : ''}`}>
      <div className="lite-note-in">
        {/* Der Bereich steht von Anfang an leer da: So lesen Bildschirmleser den Satz vor, sobald er erscheint */}
        <span role="status" className="lite-note-msg">
          {filled && (<><i className="lite-note-dot" aria-hidden />{t('lite.on')}</>)}
        </span>
        {filled && (
          <>
            <span className="lite-note-sep" aria-hidden>·</span>
            <button type="button" className="lite-note-btn" onClick={goFull} aria-label={t('lite.label')}>
              {t('lite.full')}
            </button>
            <button type="button" className="lite-note-x" onClick={() => setShut(true)} aria-label={t('lite.hide')}>
              <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden>
                <path d="M1 1l8 8M9 1l-8 8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
