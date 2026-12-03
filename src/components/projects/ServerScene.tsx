import { useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Lang } from '../../i18n/translations';
import { EMERALD, PAPER, TANGERINE } from '../../styles/palette';
import { useOnScreen } from './useOnScreen';

/**
 * Bildfläche der Karte „Eigener Server“: Im Server bauen sich drei Container Schicht für Schicht auf, über das Kabel
 * kommt Energie an, und sobald ein Container läuft, geht darüber seine Seite an. Der dritte Container ist der kleine
 * Dienst, der die Zahlen für das GitHub-Fenster im Monitor holt (betrieb/third/compose.yaml).
 * Gezeichnet als SVG, bewegt über CSS. Bei reduzierter Bewegung steht das Endbild: alles läuft.
 */

const NAMES: Record<Lang, [string, string, string]> = {
  de: ['live', 'vorschau', 'dienst'],
  en: ['live', 'preview', 'service'],
};
const COLS = [72, 160, 248];      // Mitte der drei Spalten: unten der Container, darüber sein Fenster
const BUS = 188, BUS_FROM = -120; // Höhe des Kabels. Es kommt von links ins Bild, in der großen Ansicht von weiter außen
const BARS = [10, 22, 15, 27, 18];

// Zeitplan in Sekunden: Container bauen sich auf, dann läuft die Energie über das Kabel, je Spalte geht erst die Leuchte
// des Containers an, dann die Leitung nach oben und das Fenster. Ab FADE fällt alles in den Anfang zurück.
const TOTAL = 10, BUILD = 0.4, POWER = 2.2, SPEED = 310, FADE = 8.5, BACK = 9.1;
const at = (seconds: number) => `${((seconds / TOTAL) * 100).toFixed(2)}%`;
const built = (k: number) => BUILD + k * 0.45;
const lit = (k: number) => POWER + (COLS[k] - BUS_FROM) / SPEED + 0.1;
const live = (k: number) => lit(k) + 0.44;

/** Wechselt bei `start` binnen `dur` von `off` nach `on` und blendet am Ende des Durchlaufs dorthin zurück. */
const phase = (name: string, start: number, dur: number, off: string, on: string) =>
  `@keyframes ${name} { 0%, ${at(start)} { ${off} } ${at(start + dur)}, ${at(FADE)} { ${on} } ${at(BACK)}, 100% { ${off} } }`;
/** Wie `phase`, bleibt aber bis zum Schluss stehen und springt erst zurück, wenn die Gruppe darüber ausgeblendet ist. */
const enter = (name: string, start: number, dur: number, off: string, on: string) =>
  `@keyframes ${name} { 0%, ${at(start)} { ${off} } ${at(start + dur)}, ${at(BACK)} { ${on} } ${at(BACK + 0.05)}, 100% { ${off} } }`;
/** Eine gerade Leitung zeichnet sich von ihrem Anfang aus: als Streckung, die der Browser ohne Neuzeichnen abspielt. */
const draw = (name: string, start: number, dur: number, axis: 'X' | 'Y') => enter(name, start, dur, `transform: scale${axis}(0);`, `transform: scale${axis}(1);`);
/** Abstand der Punkte, die über das Kabel wandern: Die Strecke geht glatt auf, der letzte Punkt endet an der Ecke. */
const DOT = (COLS[2] - BUS_FROM) / 12;

// Inhalt der drei Fenster: [x ab Spaltenmitte, y, Breite, Höhe, Stärke]. Die ersten beiden sind Seiten, das dritte zeigt Zahlen.
type Piece = [number, number, number, number, 'a' | 'b' | 'c'];
const PAGES: Piece[][] = [
  [[-30, 37, 34, 7, 'a'], [-30, 49, 60, 3, 'c'], [-30, 56, 44, 3, 'c'], [-30, 63, 20, 3, 'b']],
  [[-30, 37, 23, 28, 'c'], [-1, 37, 31, 6, 'a'], [-1, 48, 27, 3, 'c'], [-1, 55, 20, 3, 'c']],
];

const frames = [
  ...COLS.flatMap((_, k) => [
    `@keyframes sv-box${k} { 0%, ${at(built(k))} { opacity: 0; transform: translateY(5px); } ${at(built(k) + 0.25)}, ${at(FADE)} { opacity: 1; transform: translateY(0); } ${at(BACK)} { opacity: 0; transform: translateY(0); } ${at(BACK + 0.05)}, 100% { opacity: 0; transform: translateY(5px); } }`,
    ...[0, 1, 2].map((j) => enter(`sv-layer${k}${j}`, built(k) + 0.25 + j * 0.2, 0.18, 'opacity: 0; transform: translateY(-6px);', 'opacity: 1; transform: translateY(0);')),
    draw(`sv-riser${k}`, lit(k) - 0.1, 0.1, 'Y'),
    phase(`sv-led${k}`, lit(k), 0.14, 'opacity: 0;', 'opacity: 1;'),
    draw(`sv-link${k}`, lit(k) + 0.12, 0.32, 'Y'),
    phase(`sv-win${k}`, live(k), 0.2, 'opacity: 0.36;', 'opacity: 1;'),
    phase(`sv-on${k}`, live(k), 0.12, 'opacity: 0;', 'opacity: 1;'),
    `@keyframes sv-ping${k} { 0%, ${at(live(k))} { opacity: 0; transform: scale(1); } ${at(live(k) + 0.06)} { opacity: 0.85; } ${at(live(k) + 0.7)}, 100% { opacity: 0; transform: scale(3.2); } }`,
    ...[0, 1, 2, 3, 4].map((i) => enter(`sv-piece${k}${i}`, live(k) + 0.12 + i * 0.09, 0.26, `transform: scale${k === 2 ? 'Y' : 'X'}(0);`, `transform: scale${k === 2 ? 'Y' : 'X'}(1);`)),
  ]),
  draw('sv-bus', POWER, (COLS[2] - BUS_FROM) / SPEED, 'X'),
  // Gruppen, die am Ende als Ganzes verschwinden (Energie, Inhalt der Fenster). Ihr Inneres springt dann unsichtbar zurück.
  `@keyframes sv-out { 0%, ${at(FADE)} { opacity: 1; } ${at(BACK)}, ${at(BACK + 0.1)} { opacity: 0; } ${at(BACK + 0.2)}, 100% { opacity: 1; } }`,
  `@keyframes sv-flow { 0%, ${at(lit(2))} { opacity: 0; } ${at(lit(2) + 0.4)}, ${at(FADE)} { opacity: 1; } ${at(BACK)}, 100% { opacity: 0; } }`,
].join('\n  ');

export function ServerScene() {
  const { lang } = useLang();
  const ref = useRef<SVGSVGElement>(null);
  const run = useOnScreen(ref);

  return (
    <svg
      ref={ref} className={`pm-fill sv${run ? ' is-run' : ''}`} viewBox="0 0 320 240" preserveAspectRatio="xMidYMid meet"
      aria-hidden focusable="false"
    >
      <g transform="translate(0 3)">
        <rect className="sv-host" x="28" y="112" width="264" height="104" rx="10" />
        <text className="sv-tag" x="42" y="206.5">docker</text>
        <path className="sv-vent" d="M268 199.5v7.5M273.5 199.5v7.5M279 199.5v7.5" />

        <path className="sv-wire" d={`M${BUS_FROM} ${BUS}H${COLS[2]}${COLS.map((cx) => `M${cx} ${BUS}V172`).join('')}`} />
        <g className="sv-out">
          <path className="sv-power" d={`M${BUS_FROM} ${BUS}H${COLS[2]}`} style={{ animationName: 'sv-bus', transformOrigin: `${BUS_FROM}px ${BUS}px` }} />
          {COLS.map((cx, k) => (
            <path key={cx} className="sv-power" d={`M${cx} ${BUS}V172`} style={{ animationName: `sv-riser${k}`, transformOrigin: `${cx}px ${BUS}px` }} />
          ))}
          <path className="sv-flow" d={`M${BUS_FROM} ${BUS}H${(COLS[2] - DOT + 0.02).toFixed(2)}`} />
        </g>

        {COLS.map((cx, k) => (
          <g key={cx}>
            <path className="sv-wire sv-wire-up" d={`M${cx} 126V72`} />
            <g className="sv-out">
              <path className="sv-link" d={`M${cx} 126V72`} style={{ animationName: `sv-link${k}`, transformOrigin: `${cx}px 126px` }} />
            </g>

            <rect className="sv-slot" x={cx - 35} y="126" width="70" height="46" rx="7" />
            <g className="sv-box" style={{ animationName: `sv-box${k}` }}>
              <rect className="sv-box-frame" x={cx - 35} y="126" width="70" height="46" rx="7" />
              {[0, 1, 2].map((j) => (
                <rect key={j} className="sv-layer" x={cx - 27} y={150 - j * 8} width="36" height="5" rx="1.5" style={{ animationName: `sv-layer${k}${j}` }} />
              ))}
              <text className="sv-name" x={cx} y="166.5">{NAMES[lang][k]}</text>
              <g transform={`translate(${cx + 22} 144.5)`}>
                <circle className="sv-led-off" r="3.4" />
                <g className="sv-led" style={{ animationName: `sv-led${k}` }}>
                  <circle className="sv-halo" r="7.5" style={{ animationDelay: `-${(k * 0.5).toFixed(1)}s` }} />
                  <circle className="sv-led-on" r="3.4" />
                </g>
              </g>
            </g>

            <g className="sv-win" style={{ animationName: `sv-win${k}` }}>
              <rect className="sv-win-frame" x={cx - 38} y="18" width="76" height="54" rx="6" />
              <path className="sv-win-rule" d={`M${cx - 38} 30h76`} />
              <path className="sv-win-url" d={`M${cx - 21} 24h47`} />
              <g transform={`translate(${cx - 30} 24)`}>
                <circle className="sv-led-off" r="2.5" />
                <circle className="sv-ping" r="2.5" style={{ animationName: `sv-ping${k}` }} />
                <circle className="sv-led-on sv-on" r="2.5" style={{ animationName: `sv-on${k}` }} />
              </g>
              <g className="sv-out">
              {k < 2 ? PAGES[k].map(([dx, y, w, h, tone], i) => (
                <g key={i} transform={`translate(${cx + dx} ${y})`}>
                  <rect className={`sv-piece sv-${tone}`} width={w} height={h} rx={Math.min(h / 2, 2)} style={{ animationName: `sv-piece${k}${i}` }} />
                </g>
              )) : BARS.map((h, i) => (
                <g key={i} transform={`translate(${cx - 27 + i * 11.5} 66)`}>
                  <rect className={`sv-piece ${i === 3 ? 'sv-a' : 'sv-b'}`} y={-h} width="7" height={h} rx="1.5" style={{ animationName: `sv-piece${k}${i}` }} />
                </g>
              ))}
              </g>
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

export const serverCss = `
  .sv-host { fill: #151515; stroke: rgba(244, 247, 245, 0.16); stroke-width: 1; }
  .sv-tag, .sv-name { font-family: var(--ff-mono); font-size: 10.5px; font-weight: 500; }
  .sv-tag { fill: rgba(244, 247, 245, 0.46); letter-spacing: 0.04em; }
  .sv-name { fill: rgba(244, 247, 245, 0.82); text-anchor: middle; }
  .sv-wire { fill: none; stroke: rgba(244, 247, 245, 0.2); stroke-width: 2; }
  .sv-wire-up { stroke-width: 1.4; stroke-dasharray: 2.5 3.5; }
  .sv-vent { fill: none; stroke: rgba(244, 247, 245, 0.2); stroke-width: 1.6; stroke-linecap: round; }
  .sv-power { fill: none; stroke: ${TANGERINE}; stroke-width: 2.4; }
  .sv-link { fill: none; stroke: ${EMERALD}; stroke-width: 1.8; }
  .sv-flow { fill: none; stroke: ${PAPER}; stroke-width: 2.6; stroke-linecap: round; stroke-dasharray: 0.01 ${(DOT - 0.01).toFixed(3)}; opacity: 0; }
  .sv-slot { fill: none; stroke: rgba(244, 247, 245, 0.16); stroke-width: 1; stroke-dasharray: 3 3.5; }
  .sv-box-frame { fill: #1f1f1f; stroke: rgba(244, 247, 245, 0.32); stroke-width: 1; }
  .sv-layer { fill: rgba(244, 247, 245, 0.42); }
  .sv-led-off { fill: #2e2e2e; }
  .sv-led-on { fill: ${EMERALD}; }
  .sv-halo { fill: ${EMERALD}; opacity: 0.22; }
  /* Der Ring wächst als Ganzes, die Linie also mit: Nur so spielt der Browser die Bewegung ohne Neuzeichnen ab */
  .sv-ping { fill: none; stroke: ${EMERALD}; stroke-width: 0.6; opacity: 0; }
  .sv-win-frame { fill: #171717; stroke: rgba(244, 247, 245, 0.3); stroke-width: 1; }
  .sv-win-rule { fill: none; stroke: rgba(244, 247, 245, 0.16); stroke-width: 1; }
  .sv-win-url { fill: none; stroke: rgba(244, 247, 245, 0.16); stroke-width: 3.4; stroke-linecap: round; }
  .sv-a { fill: rgba(244, 247, 245, 0.82); }
  .sv-b { fill: rgba(244, 247, 245, 0.46); }
  .sv-c { fill: rgba(244, 247, 245, 0.22); }
  ${frames}
  @keyframes sv-dots { to { transform: translateX(${DOT.toFixed(3)}px); } }
  @keyframes sv-halo { from { opacity: 0.1; transform: scale(0.8); } to { opacity: 0.3; transform: scale(1.1); } }
  @media (prefers-reduced-motion: no-preference) {
    .sv-box, .sv-layer, .sv-led, .sv-win, .sv-on, .sv-ping, .sv-piece { animation-duration: ${TOTAL}s; animation-timing-function: ease-out; animation-iteration-count: infinite; }
    .sv-power, .sv-link { animation-duration: ${TOTAL}s; animation-timing-function: linear; animation-iteration-count: infinite; }
    .sv-out { animation: sv-out ${TOTAL}s linear infinite; }
    .sv-flow { animation: sv-flow ${TOTAL}s linear infinite, sv-dots ${(DOT / 60.02).toFixed(3)}s linear infinite; }
    .sv-halo { animation: sv-halo 1.5s ease-in-out infinite alternate; }
    /* Außer Sicht läuft nichts: Die Szene zeigt ihr Endbild und belegt keine eigenen Ebenen im Browser */
    .sv:not(.is-run) * { animation: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sv * { animation: none !important; }
  }
`;
