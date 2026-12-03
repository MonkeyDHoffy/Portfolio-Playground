import { useRef } from 'react';
import { EMERALD, PAPER, TANGERINE } from '../../styles/palette';
import { useOnScreen } from './useOnScreen';

/**
 * Bildfläche der Karte „Lead-Finder“: Deutschland als Punkteraster, ein Fadenkreuz fährt von Region zu Region und
 * an jedem Halt tauchen Leads auf. Alles ist gezeichnet (SVG) und läuft über CSS, es gibt keine Namen und keine Daten.
 * Bei reduzierter Bewegung steht das Endbild: alle Leads sichtbar, Fadenkreuz am letzten Halt.
 */

// Umriss von Deutschland (Festland und Rügen) aus Natural Earth 1:50 Mio., gemeinfrei. Flach projiziert, vereinfacht,
// 200 Einheiten hoch und 148 breit.
const LAND = [
  '59.3,193.7 43.9,187.2 41.6,192 27.6,191.6 28.4,177.4 36.8,156.4 25.7,151.8 14.2,151.6 7.9,144.1 10.2,135.2 6.4,133.3 4,127.6 8.2,121.9 7.8,118.4 0,103.5 4.4,100.6 5.4,93.8 1.5,83.7 14.3,80.9 14,76.5 18.1,73.3 19,68.8 13.5,65 14.4,62.3 18.7,62.4 21.4,53.8 21.7,45.7 19.3,43.2 21.8,36.1 34.8,35.2 36.4,40.9 38.6,41.5 40,37.3 42.6,42.8 44.7,30.4 54.2,30.9 63.5,38.7 55.9,30.8 50.4,29.1 49.3,20.5 45.1,19.6 45.1,17 50.2,13.3 45.5,4 62.8,6 67.3,9.9 64.9,15 69.3,14.6 78.8,19.1 83.4,17.5 84.2,20 80.8,27 89.6,28.6 96.1,23.5 101.2,22.9 108.7,15.2 116,16.6 122.8,23.6 127.3,23.3 129.5,31 135.9,34.1 138.4,47.4 133.8,56.1 141.7,65 140.7,69.4 143.9,76.5 141.4,82.9 148.2,97.8 144.1,109 136.9,103.4 137.7,106.9 124.5,111.9 114.6,119.6 108.2,119.9 103.9,125.4 100.8,122.3 107.6,132.7 105.7,136.8 110.4,145.1 128.7,161.7 127.3,167.5 123.4,166.5 121.6,172.1 111.7,178.7 114.8,184.3 113.9,188.6 116.4,190.3 115.8,194.9 110.4,190 102.7,188.7 102.3,191.3 83.9,197.1 81.1,193.8 74.1,193 70,200 66.5,194.2',
  '127,17.4 127,20 123.3,18.5 121.4,20.9 118.2,17.8 119.3,12.2 122.4,9.2',
].map((ring) => ring.split(' ').map((pair) => pair.split(',').map(Number) as [number, number]));

const OUTLINE = LAND.map((ring) => `M${ring.map((p) => p.join(' ')).join('L')}Z`).join('');

function onLand(x: number, y: number) {
  return LAND.some((ring) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  });
}

// Punkteraster: versetzte Reihen, jeder Punkt ein kurzer Strich mit runden Enden (ein einziger Pfad)
const STEP = 6.6;
const DOTS = (() => {
  let d = '';
  for (let row = 0, y = STEP / 2; y < 200; y += STEP * 0.866, row++) {
    for (let x = (row % 2 ? STEP / 2 : 0) + 1.4; x < 149; x += STEP) {
      if (onLand(x, y)) d += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
    }
  }
  return d;
})();

// Halte des Fadenkreuzes (Ballungsräume von Nord nach Süd) und je Halt drei Leads rund um die Mitte
const STOPS: [number, number][] = [[66.8, 38.8], [122, 65.3], [105.3, 95.6], [17.8, 105.9], [45.6, 127.2], [18.5, 149.6], [53.7, 161.4], [92.6, 177.9]];
const AROUND: [number, number][] = [[-5.6, -2.6], [4.8, -4.4], [1.4, 5.8]];
const LEADS = STOPS.map(([x, y], k) => {
  const a = k * 0.82, cos = Math.cos(a), sin = Math.sin(a);
  return AROUND.map(([dx, dy]) => [x + dx * cos - dy * sin, y + dx * sin + dy * cos] as [number, number]);
});
const LAST = STOPS[STOPS.length - 1];

// Zeitplan in Sekunden: je Halt ein Abschnitt SLOT, davon am Ende MOVE für die Fahrt zum nächsten Halt. Nach dem letzten
// Halt blenden die Leads aus, das Fadenkreuz fährt zurück (RESET) und es geht von vorn los.
const SLOT = 1.45, MOVE = 0.6, RESET = 1.9;
const TOTAL = STOPS.length * SLOT + RESET;
const at = (seconds: number) => `${((Math.min(TOTAL, Math.max(0, seconds)) / TOTAL) * 100).toFixed(2)}%`;
const move = ([x, y]: [number, number]) => `transform: translate(${x}px, ${y}px)`;

const crossFrames = STOPS.map((p, k) => {
  const start = k * SLOT, leave = start + SLOT - MOVE;
  return `${at(start)}, ${at(leave)} { ${move(p)}; }`;
}).join(' ') + ` ${at(TOTAL - 0.25)}, 100% { ${move(STOPS[0])}; }`;

const pingFrames = STOPS.map((_, k) => {
  const start = k * SLOT + 0.03;
  return `${at(start)} { opacity: 0; transform: scale(0.55); } ${at(start + 0.08)} { opacity: 0.9; } ${at(start + 0.78)} { opacity: 0; transform: scale(2.3); }`;
}).join(' ');

const FADE = STOPS.length * SLOT + 0.5;
const leadFrames = LEADS.map((dots, k) => dots.map((_, i) => {
  const pop = k * SLOT + 0.24 + i * 0.15;
  return `@keyframes lm-l${k}${i} { 0%, ${at(pop)} { opacity: 0; transform: scale(0); } ${at(pop + 0.16)} { opacity: 1; transform: scale(1.4); } ${at(pop + 0.32)}, ${at(FADE)} { opacity: 1; transform: scale(1); } ${at(FADE + 0.55)}, 100% { opacity: 0; transform: scale(1); } }`;
}).join('\n')).join('\n');

export function LeadMap({ color }: { color: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const run = useOnScreen(ref);

  // Auf einer weißen Karte fährt das Fadenkreuz in Orange, sonst in der Farbe der Karte
  const cross = color === PAPER ? TANGERINE : color;
  const lead = cross === EMERALD ? TANGERINE : EMERALD;
  return (
    <svg
      ref={ref} className={`pm-fill lm${run ? ' is-run' : ''}`} viewBox="0 0 320 240" preserveAspectRatio="xMidYMid meet"
      aria-hidden focusable="false" style={{ ['--lm-cross' as string]: cross, ['--lm-lead' as string]: lead }}
    >
      <g transform="translate(81.5 14) scale(1.06)">
        <path className="lm-land" d={OUTLINE} />
        <path className="lm-dots" d={DOTS} />
        {LEADS.map((dots, k) => dots.map(([x, y], i) => (
          <g key={`${k}${i}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <g className="lm-lead" style={{ animationName: `lm-l${k}${i}` }}>
              <circle className="lm-halo" r="5.4" />
              <circle r="2.3" />
            </g>
          </g>
        )))}
        <g className="lm-cross" transform={`translate(${LAST[0]} ${LAST[1]})`}>
          <circle className="lm-ping" r="12.5" />
          <circle className="lm-lens" r="12.5" />
          <circle r="5" />
          <path d="M0-16.5v6.5M0 10v6.5M-16.5 0h6.5M10 0h6.5" />
        </g>
      </g>
    </svg>
  );
}

export const leadMapCss = `
  .lm-land { fill: rgba(244, 247, 245, 0.035); stroke: rgba(244, 247, 245, 0.22); stroke-width: 0.8; stroke-linejoin: round; }
  .lm-dots { fill: none; stroke: rgba(244, 247, 245, 0.3); stroke-width: 2; stroke-linecap: round; }
  .lm-lead circle { fill: var(--lm-lead); }
  .lm-lead .lm-halo { opacity: 0.24; }
  .lm-cross { fill: none; stroke: var(--lm-cross); stroke-width: 1.9; stroke-linecap: round; }
  .lm-cross .lm-lens { fill: var(--lm-cross); fill-opacity: 0.2; }
  /* Der Ring wächst als Ganzes, die Linie also mit: Nur so spielt der Browser die Bewegung ohne Neuzeichnen ab. Dafür
     startet sie dünner, im Verblassen wird sie breiter. */
  .lm-ping { opacity: 0; stroke-width: 1.2; }
  @keyframes lm-cross { ${crossFrames} }
  @keyframes lm-ping { ${pingFrames} 100% { opacity: 0; transform: scale(0.55); } }
  ${leadFrames}
  @media (prefers-reduced-motion: no-preference) {
    .lm-cross { animation: lm-cross ${TOTAL}s cubic-bezier(0.65, 0, 0.35, 1) infinite; }
    .lm-ping { animation: lm-ping ${TOTAL}s ease-out infinite; }
    .lm-lead { animation-duration: ${TOTAL}s; animation-timing-function: ease-out; animation-iteration-count: infinite; }
    /* Außer Sicht läuft nichts: Die Szene zeigt ihr Endbild und belegt keine eigenen Ebenen im Browser */
    .lm:not(.is-run) .lm-cross, .lm:not(.is-run) .lm-ping, .lm:not(.is-run) .lm-lead { animation: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .lm-lead { animation: none !important; }
  }
`;
