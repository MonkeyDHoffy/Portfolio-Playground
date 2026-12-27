import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../../i18n/LanguageContext';
import { projectOrigins, projects } from '../../data/projects';
import { ProjectMedia } from './ProjectMedia';
import { OsIcon } from '../desktop/OsIcon';
import { EMERALD, TANGERINE } from '../../styles/palette';

type Props = {
  /** Position des offenen Projekts in der Liste, null = geschlossen. */
  index: number | null;
  colorOf: (index: number) => string;
  onGo: (index: number) => void;
  onClose: () => void;
};

const FOCUSABLE = 'a[href], button, video[controls], [tabindex]:not([tabindex="-1"])';

/** Große Ansicht eines Projekts: Clip, Beschreibung, Technik und Links. Schließen mit X, Esc oder Klick daneben. */
export function ProjectDialog({ index, colorOf, onGo, onClose }: Props) {
  const { t, lang } = useLang();
  const panelRef = useRef<HTMLDivElement>(null);
  const open = index !== null;
  const [long, setLong] = useState(false);
  const [muted, setMuted] = useState(true);
  const count = projects.length;

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      root.style.overflow = overflow;
      document.body.classList.remove('popup-hovered');
      before?.focus({ preventScroll: true });
    };
  }, [open]);

  // jedes Projekt beginnt wieder mit seinem kurzen Clip
  useEffect(() => {
    setLong(false);
    setMuted(true);
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onGo((index + 1) % count);
      else if (e.key === 'ArrowLeft') onGo((index - 1 + count) % count);
      else if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const at = document.activeElement;
        if (e.shiftKey && (at === first || at === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && at === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onGo, onClose]);

  if (index === null) return null;
  const p = projects[index];
  const color = colorOf(index);
  const showLong = long && !!p.longClip;
  // am Handy steht das Video über dem Knopf außerhalb des Bildes, deshalb nach oben
  const toggleLong = () => {
    setLong(!showLong);
    panelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const shown = showLong ? { ...p, clip: p.longClip!.src } : p;

  return createPortal(
    <div className="pd-back" onClick={onClose}>
      <div
        ref={panelRef} className="pd-panel" role="dialog" aria-modal="true" aria-labelledby="pd-title" tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => document.body.classList.add('popup-hovered')}
        onMouseLeave={() => document.body.classList.remove('popup-hovered')}
      >
        <button type="button" className="pd-close" onClick={onClose} aria-label={t('projects.close')}>✕</button>
        <div className="pd-grid">
          <div className="pd-media">
            <ProjectMedia key={showLong ? `${p.key}-long` : p.key} project={shown} color={color} playing ratio="16 / 10" large muted={muted} onMuted={setMuted} />
          </div>
          <div className="pd-text">
            {p.origin && <p className="pd-origin" style={{ color }}>{projectOrigins[p.origin][lang]}</p>}
            <h3 id="pd-title">{p.title}</h3>
            <p className="pd-tag">{p.tag[lang]}</p>
            {p.wip && <p className="pd-wip">{t('projects.wipNote')}</p>}
            <p className="pd-desc">{p.description[lang]}</p>
            <p className="pd-stack">{p.stack.join(' · ')}</p>
            <div className="pd-links">
              {p.longClip && (
                <button type="button" className="pd-link" onClick={toggleLong}>
                  {showLong ? t('projects.backToTrailer') : `▶ ${t('projects.longClip')} (${p.longClip.length})`}
                </button>
              )}
              {p.sound && (
                <button type="button" className="pd-link" onClick={() => setMuted(!muted)}>
                  {t(muted ? 'projects.soundOn' : 'projects.soundOff')}
                </button>
              )}
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" className="pd-link" style={{ background: color, color: '#000', borderColor: '#000' }}>
                  {t('projects.liveDemo')} ↗
                </a>
              )}
              {p.github && (
                <a href={p.github} target="_blank" rel="noreferrer" className="pd-link" title={p.repoPrivate ? t('projects.repoPrivateHint') : undefined}>
                  GitHub ↗{' '}
                  {p.repoPrivate && <span className="pd-lock"><OsIcon icon="lock" size={14} />{t('projects.repoPrivate')}</span>}
                </a>
              )}
              {!p.clip && p.note && <span className="pd-note">{p.note[lang]}</span>}
            </div>
          </div>
        </div>
        <div className="pd-nav">
          <button type="button" onClick={() => onGo((index - 1 + count) % count)}>← {t('projects.prev')}</button>
          <span>{index + 1} / {count}</span>
          <button type="button" onClick={() => onGo((index + 1) % count)}>{t('projects.next')} →</button>
        </div>
      </div>
      <style>{`
        .pd-back {
          position: fixed; inset: 0; z-index: 400; padding: clamp(12px, 3vw, 40px);
          display: flex; align-items: center; justify-content: center;
          background: rgba(0,0,0,0.78); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
          animation: pd-fade 180ms ease;
        }
        .pd-panel {
          position: relative; width: min(1120px, 100%); max-height: 100%; overflow: auto;
          background: #141416; color: #fff; border: 2px solid #000; border-radius: 20px;
          box-shadow: 0 0 0 1px rgba(255,255,255,0.1), 0 40px 120px rgba(0,0,0,0.8);
          outline: none; animation: pd-rise 240ms cubic-bezier(.22,.9,.3,1);
        }
        .pd-close {
          position: absolute; top: 12px; right: 12px; z-index: 3; width: 40px; height: 40px;
          border-radius: 50%; border: 2px solid #000; background: ${TANGERINE}; color: #000;
          font-size: 16px; font-weight: 800; cursor: pointer; line-height: 1;
        }
        .pd-grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); }
        .pd-media { background: #0F0F0F; display: flex; align-items: center; }
        .pd-text { padding: 56px 28px 24px; display: flex; flex-direction: column; gap: 12px; }
        .pd-text p { margin: 0; }
        .pd-origin { font-family: var(--ff-mono); font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
        .pd-text h3 { margin: 0; font-size: clamp(26px, 3vw, 36px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.05; }
        .pd-tag { font-weight: 600; color: rgba(255,255,255,0.75); }
        .pd-wip { padding: 10px 12px; border-left: 3px solid ${TANGERINE}; background: rgba(245,130,32,0.1); font-size: 14px; line-height: 1.5; }
        .pd-desc { font-size: 15px; line-height: 1.6; color: rgba(255,255,255,0.84); }
        .pd-stack { font-family: var(--ff-mono); font-size: 12px; line-height: 1.7; color: ${EMERALD}; }
        .pd-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
        .pd-link {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 10px 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.3);
          background: none; cursor: pointer; font-family: inherit;
          color: #fff; font-weight: 700; font-size: 14px; text-decoration: none;
        }
        .pd-link:hover { border-color: #fff; }
        /* Privates Repo: Schloss und „privat“ stehen im Knopf, damit man es vor dem Klick weiß */
        .pd-lock {
          display: inline-flex; align-items: center; gap: 4px; padding-left: 10px; border-left: 1px solid rgba(255,255,255,0.22);
          font-family: var(--ff-mono); font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.72);
        }
        .pd-note { padding: 10px 14px; border: 1px dashed rgba(255,255,255,0.25); border-radius: 10px; font-family: var(--ff-mono); font-size: 12px; color: rgba(255,255,255,0.7); }
        .pd-nav {
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          padding: 12px 20px; border-top: 1px solid rgba(255,255,255,0.1);
          font-family: var(--ff-mono); font-size: 12px; color: rgba(255,255,255,0.6);
        }
        .pd-nav button { background: none; border: 0; padding: 8px 4px; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
        .pd-nav button:hover { color: ${EMERALD}; }
        @keyframes pd-fade { from { opacity: 0; } }
        @keyframes pd-rise { from { opacity: 0; transform: translateY(16px) scale(0.98); } }
        @media (max-width: 860px) {
          .pd-grid { grid-template-columns: 1fr; }
          .pd-text { padding: 20px 20px 16px; }
        }
      `}</style>
    </div>,
    document.body,
  );
}
