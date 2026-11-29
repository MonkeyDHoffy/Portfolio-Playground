import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Project } from '../../data/projects';
import { ProjectIcon } from '../ui/ProjectIcon';
import { TANGERINE } from '../../styles/palette';

type Props = {
  project: Project;
  /** Akzentfarbe der Karte, färbt das Symbol bei Projekten ohne Bild. */
  color: string;
  /** Solange true, läuft der Clip. Bei false steht wieder das Standbild. */
  playing: boolean;
  ratio?: string;
  /** Große Ansicht: Clip unbeschnitten und mit Bedienleiste. */
  large?: boolean;
};

/** Bildfläche einer Projektkarte: Standbild oder Symbol, darüber der Clip, sobald er laufen soll. */
export function ProjectMedia({ project: p, color, playing, ratio = '4 / 3', large = false }: Props) {
  const { t } = useLang();
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [running, setRunning] = useState(false);
  const still = p.poster ?? p.image;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playing) return;
    video.currentTime = 0;
    video.play().catch(() => { /* Autoplay gesperrt: das Standbild bleibt stehen */ });
    let raf = 0;
    const tick = () => {
      if (barRef.current && video.duration) {
        barRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      video.pause();
      setRunning(false);
    };
  }, [playing]);

  return (
    <div className="pm" style={{ aspectRatio: ratio }}>
      {still ? (
        <img src={still} alt="" loading="lazy" className="pm-fill" style={{ objectFit: large ? 'contain' : 'cover' }} />
      ) : (
        <div className="pm-fill pm-icon">{p.icon && <ProjectIcon icon={p.icon} color={color} />}</div>
      )}
      {p.clip && (
        <video
          ref={videoRef}
          className="pm-fill"
          src={p.clip}
          poster={still}
          muted loop playsInline preload="none"
          controls={large}
          aria-label={`${p.title}: ${t('projects.clip')}`}
          onPlaying={() => setRunning(true)}
          style={{ objectFit: large ? 'contain' : 'cover', opacity: running || (large && !playing) ? 1 : 0 }}
        />
      )}
      {p.wip && <span className="pm-wip">{t('projects.wip')}</span>}
      {p.clip && !large && !running && <span className="pm-play" aria-hidden>▶</span>}
      {p.clip && !large && (
        <span className="pm-bar" aria-hidden style={{ opacity: running ? 1 : 0 }}>
          <span ref={barRef} style={{ background: TANGERINE }} />
        </span>
      )}
    </div>
  );
}

/** Gemeinsame Regeln für alle Bildflächen, einmal je Abschnitt einbinden. */
export const projectMediaCss = `
  .pm { position: relative; width: 100%; overflow: hidden; background: #0F0F0F; }
  .pm-fill { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .pm video { transition: opacity 220ms ease; background: #0F0F0F; }
  .pm-icon { display: flex; align-items: center; justify-content: center; }
  .pm-wip {
    position: absolute; top: 10px; left: 0; padding: 5px 10px 5px 12px;
    background: #000; color: ${TANGERINE}; border-right: 3px solid ${TANGERINE};
    font-family: var(--ff-mono); font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
  }
  .pm-play {
    position: absolute; right: 10px; bottom: 10px; width: 30px; height: 30px;
    display: flex; align-items: center; justify-content: center; padding-left: 2px;
    background: rgba(0,0,0,0.72); color: #fff; font-size: 11px; border-radius: 50%;
  }
  .pm-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: rgba(255,255,255,0.18); transition: opacity 200ms ease; }
  .pm-bar > span { display: block; height: 100%; transform: scaleX(0); transform-origin: left; }
`;
