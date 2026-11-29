import { useLang } from '../../i18n/LanguageContext';
import { projectOrigins, type Project } from '../../data/projects';
import { ProjectMedia } from './ProjectMedia';

type Props = {
  project: Project;
  color: string;
  big?: boolean;
  /** Karte ist gerade dran: am Monitor unter der Maus, am Handy in der Mitte. */
  hot: boolean;
  onOpen: () => void;
  onHot?: (hot: boolean) => void;
};

/** Eine Projektkarte: Bildfläche mit Clip, darunter Herkunft, Titel und Kurzbeschreibung. Klick öffnet die große Ansicht. */
export function ProjectTile({ project: p, color, big = false, hot, onOpen, onHot }: Props) {
  const { t, lang } = useLang();
  return (
    <div
      className={`pt${big ? ' pt-big' : ''}${hot ? ' is-hot' : ''}`}
      data-key={p.key}
      role="button" tabIndex={0}
      aria-label={`${p.title}: ${t('projects.open')}`}
      style={{ ['--accent' as string]: color }}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      onMouseEnter={() => onHot?.(true)}
      onMouseLeave={() => onHot?.(false)}
      onFocus={() => onHot?.(true)}
      onBlur={() => onHot?.(false)}
    >
      <div className="pt-aura" aria-hidden />
      <div className="pt-body">
        <ProjectMedia project={p} color={color} playing={hot} ratio={big ? '16 / 9' : '4 / 3'} />
        <div className="pt-text">
          {p.origin && <p className="pt-origin">{projectOrigins[p.origin][lang]}</p>}
          <h3>{p.title}</h3>
          <p className="pt-tag">{p.tag[lang]}</p>
        </div>
      </div>
    </div>
  );
}

export const projectTileCss = `
  .pt {
    position: relative; cursor: pointer; outline: none; text-align: left;
    transition: transform 320ms cubic-bezier(.22,.9,.3,1), opacity 260ms ease 90ms, filter 260ms ease 90ms;
  }
  .pt-body {
    position: relative; z-index: 2; height: 100%; display: flex; flex-direction: column; overflow: hidden;
    background: #16161A; border: 2px solid #000; border-radius: 18px; box-shadow: 5px 5px 0 #000;
    transition: border-color 200ms ease;
  }
  .pt-text { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 4px; border-top: 2px solid #000; }
  .pt-text p { margin: 0; }
  .pt-origin {
    font-family: var(--ff-mono); font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
    text-transform: uppercase; color: var(--accent);
  }
  .pt h3 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; }
  .pt-big h3 { font-size: clamp(24px, 2.4vw, 30px); }
  .pt-tag { font-size: 14px; line-height: 1.4; color: rgba(255,255,255,0.7); }
  .pt-big .pt-text { padding: 18px 20px 20px; }
  .pt-big .pt-tag { font-size: 15px; }
  .pt-aura {
    position: absolute; inset: -4px; border-radius: 22px; pointer-events: none; z-index: 1; opacity: 0;
    transition: opacity 300ms ease;
    box-shadow: 0 0 0 1px rgba(245,130,32,0.25), 0 0 32px 8px rgba(245,130,32,0.3), 0 0 80px 20px rgba(245,130,32,0.14);
  }
  .pt:focus-visible .pt-body { border-color: var(--accent); }
  .pt.is-hot .pt-body { border-color: var(--accent); }
`;
