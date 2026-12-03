import { useId, useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Lang } from '../../i18n/translations';
import { EMERALD, PAPER, TANGERINE } from '../../styles/palette';
import { useOnScreen } from './useOnScreen';

/**
 * Bildfläche der Karte „Whisper-Diktat“: Die Tastenkombination wird gehalten, neben dem Mauszeiger schlägt die
 * Sprachwelle aus, nach dem Loslassen tippt sich der Text ins Feld. So arbeitet das Programm (README des Repos).
 * Gezeichnet als SVG, bewegt über CSS. Bei reduzierter Bewegung steht das Endbild mit dem fertigen Text.
 */

// Der diktierte Satz und die Standard-Tastenkombination stammen aus dem README des Repos.
const LINES: Record<Lang, [string, string]> = {
  de: ['Taste halten, sprechen,', 'loslassen.'],
  en: ['Hold key, speak,', 'release.'],
};
const KEYS: Record<Lang, [string, string, string]> = { de: ['Strg', 'Alt', 'F9'], en: ['Ctrl', 'Alt', 'F9'] };
const KEY_BOX: [number, number][] = [[24, 56], [86, 46], [138, 46]];

const CHAR = 9;                   // Breite eines Zeichens: Die Schrift ist dicktengleich und wird auf dieses Maß gesetzt
const X = 40, Y1 = 70, Y2 = 96;   // Anfang der beiden Textzeilen
const BARS = [7, 13, 9, 19, 12, 22, 10, 16, 8];

// Zeitplan in Sekunden
const TOTAL = 9, DOWN = 0.7, UP = 3.3, TYPE = 3.55, PER_CHAR = 0.06, FADE = 8, RESET = 8.6;
const at = (seconds: number) => `${((seconds / TOTAL) * 100).toFixed(2)}%`;

/** Keyframes je Sprache: Die Abdeckung jeder Zeile rückt zeichenweise nach rechts, die Schreibmarke läuft mit. */
function typing(lang: Lang) {
  const [n1, n2] = LINES[lang].map((line) => line.length);
  const end1 = TYPE + n1 * PER_CHAR, end2 = end1 + n2 * PER_CHAR;
  const to = (x: number, y: number) => `transform: translate(${x}px, ${y}px)`;
  return `
  @keyframes dk-cover1-${lang} { 0% { ${to(0, 0)}; } ${at(TYPE)} { ${to(0, 0)}; animation-timing-function: steps(${n1}, end); } ${at(end1)}, ${at(RESET)} { ${to(n1 * CHAR, 0)}; } ${at(RESET + 0.02)}, 100% { ${to(0, 0)}; } }
  @keyframes dk-cover2-${lang} { 0% { ${to(0, 0)}; } ${at(end1)} { ${to(0, 0)}; animation-timing-function: steps(${n2}, end); } ${at(end2)}, ${at(RESET)} { ${to(n2 * CHAR, 0)}; } ${at(RESET + 0.02)}, 100% { ${to(0, 0)}; } }
  @keyframes dk-mark-${lang} {
    0% { ${to(X, Y1)}; } ${at(TYPE)} { ${to(X, Y1)}; animation-timing-function: steps(${n1}, end); } ${at(end1)} { ${to(X + n1 * CHAR, Y1)}; }
    ${at(end1 + 0.01)} { ${to(X, Y2)}; animation-timing-function: steps(${n2}, end); } ${at(end2)}, ${at(RESET)} { ${to(X + n2 * CHAR, Y2)}; }
    ${at(RESET + 0.02)}, 100% { ${to(X, Y1)}; }
  }`;
}

// Schreibmarke: blinkt im Sekundentakt und steht still, solange getippt wird
const STILL = [TYPE - 0.1, TYPE + 2.3];
const blinkFrames = Array.from({ length: TOTAL }, (_, s) => {
  const off = s + 0.55;
  if (off >= STILL[0] && off < STILL[1]) return '';
  return `${at(off)} { opacity: 1; } ${at(off + 0.01)}, ${at(s + 0.99)} { opacity: 0; } ${at(s + 1)} { opacity: 1; }`;
}).join(' ');

export function DictationScene({ color }: { color: string }) {
  const { lang } = useLang();
  const ref = useRef<SVGSVGElement>(null);
  const run = useOnScreen(ref);
  const clip = `dk-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const wave = color === PAPER ? TANGERINE : color;
  const mark = wave === EMERALD ? TANGERINE : EMERALD;
  const [one, two] = LINES[lang];

  const line = (text: string, y: number, n: 1 | 2) => (
    <g transform={`translate(${X} ${y})`}>
      <text className="dk-text" textLength={text.length * CHAR} lengthAdjust="spacing">{text}</text>
      <rect
        className="dk-cover" x="-1" y="-15" width="252" height="23" transform={`translate(${text.length * CHAR + 1} 0)`}
        style={{ animationName: `dk-cover${n}-${lang}` }}
      />
    </g>
  );

  return (
    <svg
      ref={ref} className={`pm-fill dk${run ? ' is-run' : ''}`} viewBox="0 0 320 240" preserveAspectRatio="xMidYMid meet"
      aria-hidden focusable="false" style={{ ['--dk-wave' as string]: wave, ['--dk-mark' as string]: mark }}
    >
      <clipPath id={clip}><rect x="25" y="29" width="270" height="94" rx="9" /></clipPath>
      <g transform="translate(0 11)">
      <rect className="dk-field" x="24" y="28" width="272" height="96" rx="10" />
      <g clipPath={`url(#${clip})`}>
        {line(one, Y1, 1)}
        {line(two, Y2, 2)}
        <g className="dk-mark" transform={`translate(${X + two.length * CHAR} ${Y2})`} style={{ animationName: `dk-mark-${lang}` }}>
          <rect className="dk-blink" x="1.5" y="-13.5" width="1.8" height="18" rx="0.9" />
        </g>
      </g>

      <g className="dk-keys">
        {KEYS[lang].map((label, i) => {
          const [x, w] = KEY_BOX[i];
          return (
            <g key={label} transform={`translate(${x} 152)`}>
              <rect className="dk-key-base" y="4" width={w} height="34" rx="8" />
              <g className="dk-key">
                <rect width={w} height="34" rx="8" />
                <rect className="dk-key-lit" width={w} height="34" rx="8" />
                <text x={w / 2} y="22">{label}</text>
              </g>
            </g>
          );
        })}
      </g>

      <g className="dk-wave">
        <path className="dk-pointer" d="M206 140v15.5l4.2-3.7 3.4 7.3 2.6-1.2-3.3-7.2h5.8z" />
        <rect className="dk-pill" x="222" y="156" width="74" height="30" rx="15" />
        {BARS.map((h, i) => (
          <g key={i} transform={`translate(${235 + i * 6} 171)`}>
            <path className="dk-bar" d={`M0-${h / 2}V${h / 2}`} style={{ animationDuration: `${0.42 + ((i * 7) % 5) * 0.09}s`, animationDelay: `-${(i * 0.13).toFixed(2)}s` }} />
          </g>
        ))}
      </g>
      </g>
    </svg>
  );
}

export const dictationCss = `
  .dk-field { fill: #171717; stroke: rgba(244, 247, 245, 0.16); stroke-width: 1; }
  .dk-text { fill: ${PAPER}; font-family: var(--ff-mono); font-size: 15px; font-weight: 500; }
  .dk-cover { fill: #171717; }
  .dk-blink { fill: var(--dk-mark); }
  .dk-key-base { fill: rgba(244, 247, 245, 0.1); }
  .dk-key rect { fill: #1d1d1d; stroke: rgba(244, 247, 245, 0.3); stroke-width: 1; }
  /* Der farbige Rand der gedrückten Tasten liegt als eigener Rahmen darüber und wird eingeblendet: Deckkraft spielt
     der Browser ohne Neuzeichnen ab, ein Farbwechsel am Rand nicht. */
  .dk-key rect.dk-key-lit { fill: none; stroke: var(--dk-wave); opacity: 0; }
  .dk-key text { fill: rgba(244, 247, 245, 0.86); font-family: var(--ff-mono); font-size: 12.5px; font-weight: 500; text-anchor: middle; }
  .dk-pointer { fill: ${PAPER}; stroke: #0F0F0F; stroke-width: 1; stroke-linejoin: round; }
  .dk-pill { fill: #1a1a1a; stroke: rgba(244, 247, 245, 0.2); stroke-width: 1; }
  .dk-bar { fill: none; stroke: var(--dk-wave); stroke-width: 2.6; stroke-linecap: round; }
  @keyframes dk-keys {
    0%, ${at(DOWN)} { transform: translateY(0); }
    ${at(DOWN + 0.1)}, ${at(UP)} { transform: translateY(3px); }
    ${at(UP + 0.12)}, 100% { transform: translateY(0); }
  }
  @keyframes dk-keys-lit {
    0%, ${at(DOWN)} { opacity: 0; }
    ${at(DOWN + 0.1)}, ${at(UP)} { opacity: 1; }
    ${at(UP + 0.2)}, 100% { opacity: 0; }
  }
  @keyframes dk-wave {
    0%, ${at(DOWN)} { opacity: 0; }
    ${at(DOWN + 0.2)}, ${at(UP)} { opacity: 1; }
    ${at(UP + 0.3)}, 100% { opacity: 0; }
  }
  @keyframes dk-text { 0%, ${at(FADE)} { opacity: 1; } ${at(FADE + 0.45)}, ${at(RESET + 0.1)} { opacity: 0; } ${at(RESET + 0.2)}, 100% { opacity: 1; } }
  @keyframes dk-bar { from { transform: scaleY(0.28); } to { transform: scaleY(1); } }
  @keyframes dk-blink { 0% { opacity: 1; } ${blinkFrames} }
  ${typing('de')}
  ${typing('en')}
  @media (prefers-reduced-motion: no-preference) {
    .dk-key { animation: dk-keys ${TOTAL}s ease-out infinite; }
    .dk-key-lit { animation: dk-keys-lit ${TOTAL}s ease-out infinite; }
    .dk-wave { animation: dk-wave ${TOTAL}s ease-out infinite; }
    .dk-text { animation: dk-text ${TOTAL}s linear infinite; }
    .dk-cover, .dk-mark { animation-duration: ${TOTAL}s; animation-timing-function: linear; animation-iteration-count: infinite; }
    .dk-bar { animation: dk-bar 0.6s ease-in-out infinite alternate; }
    .dk-blink { animation: dk-blink ${TOTAL}s linear infinite; }
    /* Außer Sicht läuft nichts: Die Szene zeigt ihr Endbild und belegt keine eigenen Ebenen im Browser */
    .dk:not(.is-run) * { animation: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .dk-cover, .dk-mark { animation: none !important; }
  }
`;
