import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Project } from '../../data/projects';
import { ProjectIcon } from '../ui/ProjectIcon';
import { LeadMap, leadMapCss } from './LeadMap';
import { DictationScene, dictationCss } from './DictationScene';
import { ServerScene, serverCss } from './ServerScene';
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
  muted?: boolean;
  /** Meldet, wenn jemand den Ton über die Bedienleiste des Videos umstellt. */
  onMuted?: (muted: boolean) => void;
};

/** Bildfläche einer Projektkarte: Standbild, gezeichnete Szene oder Symbol, darüber der Clip, sobald er laufen soll. */
export function ProjectMedia({ project: p, color, playing, ratio = '4 / 3', large = false, muted = true, onMuted }: Props) {
  const { t } = useLang();
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [running, setRunning] = useState(false);
  const still = p.poster ?? p.image;
  const windowed = !!p.window && !still;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playing) return;
    video.currentTime = 0;
    video.play().catch(() => { /* Autoplay gesperrt: das Standbild bleibt stehen */ });
    // Fortschritt des Clips: fünfmal je Sekunde gesetzt, dazwischen gleitet der Balken per CSS (.pm-bar > span).
    // So bestellt ein laufender Clip nicht selbst jedes Bild der Seite.
    const bar = barRef.current;
    let shown = 0;
    const set = (v: number, glide: boolean) => {
      if (!bar) return;
      bar.style.transition = glide ? '' : 'none';
      bar.style.transform = `scaleX(${v.toFixed(4)})`;
      shown = v;
    };
    set(0, false);
    const tick = () => {
      if (!video.duration) return;
      const v = Math.min(1, (video.currentTime + 0.2 * (video.paused ? 0 : 1)) / video.duration);
      // läuft der Clip von vorn los, springt der Balken zurück statt rückwärts zu gleiten
      set(v, v >= shown);
    };
    const timer = window.setInterval(tick, 200);
    return () => {
      window.clearInterval(timer);
      video.pause();
      setRunning(false);
    };
  }, [playing]);

  return (
    <div className={`pm${windowed ? ' pm-window' : ''}`} data-station={windowed && !large ? 'window' : undefined} style={{ aspectRatio: ratio }}>
      {still ? (
        <img src={still} alt={t('projects.imageAlt').replace('{p}', p.title)} loading="lazy" className="pm-fill" style={{ objectFit: large ? 'contain' : 'cover' }} />
      ) : windowed ? (
        // Die Figur zeichnet game/stage.js: auf der Karte als Station ihrer Reise, in der großen Ansicht als Zugabe
        <canvas className={`pm-fill ${large ? 'wst-view' : 'wst-canvas'}`} aria-hidden />
      ) : p.scene === 'leads' ? (
        <LeadMap color={color} />
      ) : p.scene === 'dictation' ? (
        <DictationScene color={color} />
      ) : p.scene === 'server' ? (
        <ServerScene />
      ) : (
        <div className="pm-fill pm-icon">{p.icon && <ProjectIcon icon={p.icon} color={color} />}</div>
      )}
      {p.clip && (
        <video
          ref={videoRef}
          className="pm-fill"
          src={p.clip}
          poster={still}
          muted={muted} loop playsInline preload="none"
          controls={large}
          aria-label={`${p.title}: ${t('projects.clip')}`}
          onPlaying={() => setRunning(true)}
          onVolumeChange={(e) => onMuted?.(e.currentTarget.muted)}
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
  /* Fenster: Raum wie die Schreibtisch-Szene, davor Glas */
  .pm-window { background: radial-gradient(90% 100% at 50% 72%, #12281f 0%, #0c1210 66%, #0a0d0c 100%); }
  .pm-window::before {
    content: ''; position: absolute; inset: 0;
    background-image: radial-gradient(rgba(16, 185, 129, 0.16) 1px, transparent 1.4px); background-size: 18px 18px;
    -webkit-mask: radial-gradient(70% 80% at 50% 62%, #000, transparent 86%); mask: radial-gradient(70% 80% at 50% 62%, #000, transparent 86%);
  }
  .pm-window::after {
    content: ''; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(112deg, transparent 0 16%, rgba(244, 247, 245, 0.075) 16% 25%, transparent 25% 31%, rgba(244, 247, 245, 0.045) 31% 35%, transparent 35%);
    box-shadow: inset 0 0 0 1px rgba(244, 247, 245, 0.07), inset 0 0 44px rgba(0, 0, 0, 0.6);
  }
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
  .pm-bar > span { display: block; height: 100%; transform: scaleX(0); transform-origin: left; transition: transform 200ms linear; }
  ${leadMapCss}
  ${dictationCss}
  ${serverCss}
`;
