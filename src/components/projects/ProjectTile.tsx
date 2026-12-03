import { useLang } from '../../i18n/LanguageContext';
import { projectOrigins, type Project } from '../../data/projects';
import { ProjectMedia } from './ProjectMedia';
import { EdgeGlow } from '../ui/EdgeGlow';

type Props = {
  project: Project;
  color: string;
  big?: boolean;
  /** Karte ist gerade dran: am Monitor unter der Maus, am Handy die große Karte mit dem größten Anteil im Bild. */
  hot: boolean;
  onOpen: () => void;
  onHot?: (hot: boolean) => void;
};

/**
 * Eine Projektkarte: Bildfläche mit Clip, darunter Herkunft, Titel und Kurzbeschreibung. Klick öffnet die große Ansicht.
 *
 * Die Karte ist ein Monitor am Kabel der Wackelkopf-Figur (game/stage.js): Solange das Kabel sie nicht erreicht hat,
 * ist die Bildfläche dunkel. Kommt die Energie an, setzt die Bühne data-power="on": Ein Lichtpunkt läuft einmal um
 * den Rahmen (.pt-lap, Start an der Stelle --tap), dann zündet das Bild wie eine Bildröhre (.pt-off).
 * data-boot steht nur an Karten, die vor den Augen des Besuchers anspringen. Ohne Bühne sind alle Karten an.
 */
export function ProjectTile({ project: p, color, big = false, hot, onOpen, onHot }: Props) {
  const { t, lang } = useLang();
  return (
    <div
      className={`pt${big ? ' pt-big' : ''}${p.window ? ' pt-window' : ''}${hot ? ' is-hot' : ''}`}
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
      <EdgeGlow radius={18} />
      <div className="pt-body">
        <div className="pt-screen">
          <ProjectMedia project={p} color={color} playing={hot} ratio={big ? '16 / 9' : '4 / 3'} />
          {/* ausgeschalteter Monitor: zwei Hälften, die beim Zünden aufgehen, <i> = heller Strich, <b> = Standby-Licht */}
          <span className="pt-off" aria-hidden><i /><b /></span>
        </div>
        <div className="pt-text">
          {p.origin && <p className="pt-origin">{projectOrigins[p.origin][lang]}</p>}
          <h3>{p.title}</h3>
          <p className="pt-tag">{p.tag[lang]}</p>
        </div>
      </div>
      {/* Lichtpunkt, der einmal um den Rahmen läuft: Schweif, Schein, Körper, Spitze */}
      <svg className="pt-lap" aria-hidden focusable="false">
        <rect className="pt-lap-t" width="100%" height="100%" rx="17" pathLength={1000} />
        <rect className="pt-lap-g" width="100%" height="100%" rx="17" pathLength={1000} />
        <rect className="pt-lap-s" width="100%" height="100%" rx="17" pathLength={1000} />
        <rect className="pt-lap-c" width="100%" height="100%" rx="17" pathLength={1000} />
        <rect className="pt-lap-h" width="100%" height="100%" rx="17" pathLength={1000} />
      </svg>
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
  .pt:focus-visible .pt-body { border-color: var(--accent); }
  .pt.is-hot .pt-body { border-color: var(--accent); }

  /* ---------- Monitor am Kabel ---------- */
  /* --lap = Dauer der Runde um den Rahmen, --boot = Wartezeit, bis das Bild zündet, --tap = Startstelle der Runde */
  .pt { --lap: 620ms; --boot: var(--lap); --tap: 0px; }
  .pt-big { --lap: 780ms; }
  .pt-screen { position: relative; }
  .pt-off { position: absolute; inset: 0; z-index: 4; overflow: hidden; pointer-events: none; visibility: hidden; }
  .pt-off::before, .pt-off::after {
    content: ''; position: absolute; left: 0; right: 0;
    background: #08090A linear-gradient(112deg, transparent 0 17%, rgba(244, 247, 245, 0.04) 17% 26%, transparent 26% 32%, rgba(244, 247, 245, 0.022) 32% 36%, transparent 36%);
    background-size: 100% 200%;
  }
  /* ein Pixel Überlappung: Zwischen den Hälften darf kein Spalt bleiben */
  .pt-off::before { top: 0; bottom: calc(50% - 1px); transform-origin: 50% 0; background-position: 0 0; }
  .pt-off::after { top: 50%; bottom: 0; transform-origin: 50% 100%; background-position: 0 100%; }
  .pt-off i {
    position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; z-index: 1;
    background: #F4F7F5; box-shadow: 0 0 10px 2px rgba(244, 247, 245, 0.75), 0 0 28px 6px rgba(245, 130, 32, 0.5);
    transform: scaleX(0); opacity: 0;
  }
  .pt-off b {
    position: absolute; right: 12px; bottom: 11px; width: 5px; height: 5px; border-radius: 50%; z-index: 1;
    background: #10B981; box-shadow: 0 0 6px rgba(16, 185, 129, 0.8); opacity: 0.45;
  }
  .pt-lap {
    position: absolute; left: 1px; top: 1px; width: calc(100% - 2px); height: calc(100% - 2px); z-index: 3;
    overflow: visible; pointer-events: none; visibility: hidden;
  }
  .pt-lap rect {
    fill: none; stroke: #F58220; stroke-linecap: round;
    stroke-dasharray: var(--len) calc(1000px - var(--len)); stroke-dashoffset: calc(var(--len) - var(--tap));
  }
  .pt-lap-t { --len: 320px; stroke-width: 2; stroke-opacity: 0.3; }
  .pt-lap-g { --len: 170px; stroke-width: 13; stroke-opacity: 0.14; }
  .pt-lap-s { --len: 150px; stroke-width: 7; stroke-opacity: 0.3; }
  .pt-lap-c { --len: 140px; stroke-width: 3; }
  .pt-lap-h { --len: 24px; stroke: #FFF1DE; stroke-width: 2.4; }

  /* aus: dunkle Bildfläche mit Standby-Licht, Text zurückgenommen. .wst-wired setzt die Bühne am <html>. */
  .wst-wired .pt:not([data-power="on"]) .pt-off { visibility: visible; }
  .wst-wired .pt:not([data-power="on"]) .pt-off b { animation: pt-standby 2.6s ease-in-out infinite; }
  .wst-wired .pt:not([data-power="on"]) .pt-text { opacity: 0.5; }
  .pt[data-boot] .pt-text { transition: opacity 420ms ease var(--boot); }
  .pt[data-power="off"] .pt-text { transition: opacity 200ms ease; }
  /* Karte unter der Maus: Wer sie ansieht, bekommt ihr Bild, auch ohne Strom. Am Handy wartet jede Karte auf das Kabel. */
  .wst-wired .pg:not(.pg--phone) .pt.is-hot:not([data-power="on"]) .pt-off { visibility: hidden; }
  .wst-wired .pg:not(.pg--phone) .pt.is-hot:not([data-power="on"]) .pt-text { opacity: 1; }

  /* an: Runde um den Rahmen, dann Strich, dann geht das Bild auf */
  .pt[data-power="on"][data-boot] .pt-lap { animation: pt-lap-show var(--lap) linear; }
  .pt[data-power="on"][data-boot] .pt-lap rect { animation: pt-lap var(--lap) cubic-bezier(0.45, 0.05, 0.4, 1) both; }
  .pt[data-power="on"][data-boot] .pt-off { animation: pt-hold calc(var(--boot) + 470ms) linear; }
  .pt[data-power="on"][data-boot] .pt-off b { background: #F58220; box-shadow: 0 0 8px rgba(245, 130, 32, 0.95); opacity: 1; }
  .pt[data-power="on"][data-boot] .pt-off i { animation: pt-line 440ms ease-out calc(var(--boot) - 60ms) both; }
  .pt[data-power="on"][data-boot] .pt-off::before,
  .pt[data-power="on"][data-boot] .pt-off::after { animation: pt-open 300ms cubic-bezier(0.2, 0.75, 0.25, 1) calc(var(--boot) + 130ms) both; }
  .pt[data-power="on"][data-boot] .pm { animation: pt-flash 560ms ease-out calc(var(--boot) + 130ms) backwards; }
  /* wieder aus (die Energie ist zurückgelaufen): Das Bild fällt auf einen Strich zusammen */
  .pt[data-power="off"] .pt-off::before, .pt[data-power="off"] .pt-off::after { animation: pt-shut 190ms cubic-bezier(0.5, 0, 0.8, 0.4) both; }
  .pt[data-power="off"] .pt-off i { animation: pt-blip 260ms ease-out 130ms both; }
  @keyframes pt-standby { 50% { opacity: 0.95; } }
  @keyframes pt-hold { 0%, 100% { visibility: visible; } }
  @keyframes pt-lap-show { 0% { visibility: visible; opacity: 0; } 9%, 80% { visibility: visible; opacity: 1; } 100% { visibility: visible; opacity: 0; } }
  @keyframes pt-lap { to { stroke-dashoffset: calc(var(--len) - var(--tap) - 1000px); } }
  @keyframes pt-line { 0% { transform: scaleX(0); opacity: 1; } 42% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(1); opacity: 0; } }
  @keyframes pt-open { from { transform: scaleY(1); } to { transform: scaleY(0); } }
  @keyframes pt-flash { 0% { filter: brightness(2.2) saturate(0.35); } 100% { filter: brightness(1) saturate(1); } }
  @keyframes pt-shut { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  @keyframes pt-blip { 0% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(0.02); opacity: 0; } }

  /* Brain Food ist die Quelle der kleinen Fenster: zündet sofort und leuchtet dauerhaft, auch ohne Maus */
  .pt-window { --boot: 0ms; --lap: 700ms; }
  .pt-window::before {
    content: ''; position: absolute; inset: 0; z-index: 1; border-radius: 18px; pointer-events: none; opacity: 0;
    box-shadow: 0 0 0 1px rgba(245, 130, 32, 0.95), 0 0 14px 2px rgba(245, 130, 32, 0.7), 0 0 42px 9px rgba(245, 130, 32, 0.34), 0 0 90px 22px rgba(245, 130, 32, 0.14);
    transition: opacity 500ms ease;
  }
  .pt-window[data-power="on"]::before { opacity: 1; animation: pt-breathe 3.2s ease-in-out 700ms infinite; }
  .pt-window[data-power="on"] .pt-body, .pt-window[data-power="on"].is-hot .pt-body { border-color: #F58220; }
  .pt-window[data-power="on"] .pm-window { background: radial-gradient(90% 100% at 50% 72%, #1b4233 0%, #101c17 66%, #0b100e 100%); }
  .pt-window[data-power="on"] .pm-window::after {
    box-shadow: inset 0 0 0 1px rgba(245, 130, 32, 0.4), inset 0 0 30px rgba(245, 130, 32, 0.2), inset 0 0 44px rgba(0, 0, 0, 0.35);
  }
  @keyframes pt-breathe { 50% { opacity: 0.66; } }
  @media (prefers-reduced-motion: reduce) {
    .pt-off, .pt-lap { display: none; }
    .pt-window[data-power="on"]::before { animation: none; }
    .pt[data-boot] .pt-text, .pt[data-power="off"] .pt-text { transition: none; }
    .pt[data-power="on"][data-boot] .pm { animation: none; }
  }

  /* ---------- Lichtkante ---------- */
  /* Der Textteil hängt unter einer leuchtenden Linie statt unter einem schwarzen Strich: Smaragd läuft in Orange,
     darunter ein schwacher Schein. Ist die Karte dran, wird die Linie hell. Ohne Strom dunkelt sie mit dem Text ab.
     Der ganze Abschnitt steht für sich: Wer ihn löscht, hat wieder den Fuß mit dem schwarzen Strich. */
  .pt-text {
    position: relative; border-top: 0; padding-top: 16px;
    background:
      radial-gradient(53% 26px at 50% 2px, rgba(16, 185, 129, 0.2), transparent 72%) no-repeat,
      linear-gradient(180deg, #121816 0%, #0c0f0e 100%);
  }
  .pt-big .pt-text { padding-top: 20px; }
  .pt-text::before {
    content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px; pointer-events: none; opacity: 0.8;
    background: linear-gradient(90deg, transparent, #10B981 25%, #F58220 75%, transparent);
    transition: opacity 200ms ease, box-shadow 200ms ease;
  }
  .pt.is-hot .pt-text::before, .pt:focus-visible .pt-text::before { opacity: 1; box-shadow: 0 0 14px 1px rgba(245, 130, 32, 0.55); }
  /* Der Fortschritt des Clips läuft direkt auf der Lichtkante: Seine graue Spur würde als zweiter Strich darüberliegen. */
  .pt .pm-bar { background: transparent; }
`;
