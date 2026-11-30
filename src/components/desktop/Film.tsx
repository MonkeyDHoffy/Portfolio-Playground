import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { FILM } from '../../data/desktop';
import { unlock } from '../../achievements/store';
import { SayHead } from './SayHead';

type Props = {
  /** Die Figur sagt einen Satz dazu. */
  say: (text: string) => void;
  /** Das Fenster liegt vorn. Sonst hält das Video an. */
  active: boolean;
};

/**
 * Fenster für das Video „ultra coole 3d animation“ (Quelle: film/, Remotion). Es läuft beim Öffnen los, außer der
 * Besucher möchte weniger Bewegung. Wer es bis zum Ende sieht, bekommt den Erfolg „film“. Wie bei den Spielen steht
 * der Satz der Figur auf Handy und Tablet in einer festen Zeile unter dem Bild, damit das Bild nicht springt.
 */
export function Film({ say, active }: Props) {
  const { t, lang } = useLang();
  const ref = useRef<HTMLVideoElement>(null);
  const [ended, setEnded] = useState(false);
  const [said, setSaid] = useState<keyof typeof FILM.say | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;
  const line = said ? FILM.say[said][lang] : '';

  const tell = (key: keyof typeof FILM.say) => { setSaid(key); say(FILM.say[key][langRef.current]); };

  useEffect(() => {
    tell('open');
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.play().catch(() => { /* Autoplay gesperrt: Das Standbild bleibt stehen, die Bedienleiste ist da */ });
    // nur beim Öffnen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (!active) ref.current?.pause(); }, [active]);

  const onEnded = () => {
    setEnded(true);
    tell('end');
    unlock('film');
  };
  const again = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => { /* bleibt auf dem ersten Bild stehen */ });
    v.focus({ preventScroll: true });
  };

  return (
    <div className="wfm">
      <div className="wfm-screen">
        <video
          ref={ref} data-autofocus tabIndex={0}
          src={FILM.src} poster={FILM.poster}
          controls muted playsInline preload="metadata"
          controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture
          aria-label={t('os.film.label')}
          onEnded={onEnded} onPlay={() => setEnded(false)}
        />
        {ended && (
          <div className="wfm-end">
            <button type="button" className="wfx-btn is-main" onClick={again}>{t('os.film.again')}</button>
          </div>
        )}
      </div>
      <div className="wgm-say" aria-hidden>
        <SayHead on={!!line} text={line} />
        {line && <p>{line}</p>}
      </div>
    </div>
  );
}
