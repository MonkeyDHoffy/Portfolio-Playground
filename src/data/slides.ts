import type { Lang } from '../i18n/translations';
import type { SkillIconKey } from './skillIcons';

// Präsentation im Monitor der Wackelkopf-Figur (components/desktop/Slides.tsx). Sie läuft beim ersten Blick auf den
// Monitor und liegt über dem ganzen Desktop: Den findet erst, wer sie schließt.
// Inhalt ist die frühere „Über mich“-Sektion (Überschrift, Text, drei Punkte), knapper erzählt, dazu der Werdegang
// als zwei Stationen. Jede Folie hat einen Satz, den die Figur dazu in ihrer Sprechblase sagt (`say`).

type Str = Record<Lang, string>;

export type SlideId = 'hello' | 'drive' | 'home' | 'learn' | 'build';
export type Slide = {
  id: SlideId;
  /** kleine Zeile über der Überschrift */
  kicker?: Str;
  title: Str;
  text?: Str;
  /** Satz der Figur zu dieser Folie */
  say: Str;
};

export const DECK: Slide[] = [
  {
    id: 'hello',
    title: { de: 'Hey, ich bin Jannik.', en: "Hey, I'm Jannik." },
    text: { de: 'Software Developer & AI Engineer', en: 'Software Developer & AI Engineer' },
    say: { de: 'Hey, ich bin Jannik. Ich entwickle Software und KI-Automatisierungen.', en: "Hey, I'm Jannik. I build software and AI automations." },
  },
  {
    id: 'drive',
    kicker: { de: 'Was mich antreibt', en: 'What drives me' },
    title: { de: 'Aus Ideen mache ich Software, die läuft.', en: 'I turn ideas into software that works.' },
    text: {
      de: 'Erst schaue ich mir den Ablauf an, dann kommt die Technik: Frontend, Backend oder KI-Agent.',
      en: 'First I look at the process, then comes the tech: frontend, backend or AI agent.',
    },
    say: { de: 'Aus einer Idee etwas zu bauen, das wirklich läuft: Das treibt mich an.', en: 'Turning an idea into something that really works is what drives me.' },
  },
  {
    id: 'home',
    kicker: { de: 'Woher ich komme', en: "Where I'm from" },
    title: { de: 'Zuhause in Saarlouis.', en: 'At home in Saarlouis.' },
    text: {
      de: 'Ich suche eine Festanstellung: remote, hybrid oder vor Ort im Saarland und in Luxemburg.',
      en: 'Looking for a permanent role: remote, hybrid or on-site in Saarland and Luxembourg.',
    },
    say: { de: 'Ich komme aus Saarlouis im Saarland.', en: "I'm from Saarlouis in Saarland, Germany." },
  },
  {
    id: 'learn',
    kicker: { de: 'Was mir Spaß macht', en: 'What I enjoy' },
    title: { de: 'Neue Tools und Modelle ausprobieren.', en: 'Trying out new tools and models.' },
    text: {
      de: 'Bei KI auf dem Laufenden zu bleiben und damit an meinen Projekten zu bauen, ist quasi mein Hobby.',
      en: 'Keeping up with AI and using it in my own projects is pretty much my hobby.',
    },
    say: { de: 'Kaum was macht mir gerade so viel Spaß wie neue Modelle und Tools.', en: 'Hardly anything is as much fun to me right now as new models and tools.' },
  },
  {
    id: 'build',
    kicker: { de: 'Was ich daraus mache', en: 'What comes of it' },
    title: { de: 'An eigenen Projekten baue ich laufend weiter.', en: 'I keep building my own projects.' },
    text: { de: 'Alleine und im Team, von der Oberfläche bis zum eigenen Server.', en: 'On my own and in a team, from the interface to my own server.' },
    say: {
      de: 'Gelernt habe ich bei der Developer Akademie. Danach war ich in einer Digitalagentur für KI und Automatisierung zuständig.',
      en: 'I learned at Developer Akademie. After that I was in charge of AI and automation at a digital agency.',
    },
  },
];

/** Name der Datei: Titel des Fensters und des Symbols auf dem Desktop. */
export const DECK_FILE: Str = { de: 'ueber-mich.pptx', en: 'about-me.pptx' };
/** Name unter dem Symbol auf dem Desktop */
export const DECK_NAME: Str = { de: 'Präsentation', en: 'Presentation' };
/** Satz der Figur, wenn die Präsentation zum ersten Mal den Desktop freigibt */
export const DECK_FOUND: Str = { de: 'Du hast meinen Desktop gefunden. Sieh dich ruhig um.', en: 'You found my desktop. Have a look around.' };
/** Zeile auf dem Homescreen am Handy: Dort gibt es keine Figur, die den Satz sagen könnte */
export const DECK_HOME: Str = { de: 'Du hast meinen Homescreen gefunden.', en: 'You found my home screen.' };
/** leiser Hinweis auf der letzten Folie */
export const DECK_CLOSE: Str = { de: 'Schließ mich ruhig.', en: 'Go ahead and close me.' };

// ---------- Folie „drive“: von der Idee zur laufenden Software ----------

export const FLOW: { id: 'idea' | 'code' | 'run'; label: Str }[] = [
  { id: 'idea', label: { de: 'Idee', en: 'Idea' } },
  { id: 'code', label: { de: 'Code', en: 'Code' } },
  { id: 'run', label: { de: 'Läuft', en: 'Running' } },
];

// ---------- Folie „learn“: Werkzeuge aus der Skill-Liste der Seite (data/skills.ts), nichts darüber hinaus ----------

export const TOOLS: SkillIconKey[] = ['typescript', 'claude', 'react', 'n8n', 'angular', 'docker', 'supabase', 'nextjs'];

// ---------- Folie „build“: Werdegang als Stationen ----------

/** Offizielle Seite der Developer Akademie (geprüft am 3.12.2026). */
export const DA_URL = 'https://developerakademie.com/';

export type Station = { id: 'da' | 'agency' | 'now'; title: Str; text: Str; href?: string };
export const STATIONS: Station[] = [
  {
    id: 'da', href: DA_URL,
    title: { de: 'Developer Akademie', en: 'Developer Akademie' },
    text: { de: 'Programmieren von Grund auf gelernt', en: 'Learned programming from the ground up' },
  },
  {
    id: 'agency',
    title: { de: 'Digitalagentur', en: 'Digital agency' },
    text: { de: 'Zuständig für KI und Automatisierung', en: 'In charge of AI and automation' },
  },
  {
    id: 'now',
    title: { de: 'Heute', en: 'Today' },
    text: { de: 'Software, KI-Agenten, Automatisierungen', en: 'Software, AI agents, automations' },
  },
];

// ---------- Folie „home“: Deutschland als Punktraster, Saarlouis markiert ----------

/** Umriss Deutschlands, grob (Länge, Breite), im Uhrzeigersinn ab der Emsmündung. Reicht für ein Punktraster. */
const OUTLINE: [number, number][] = [
  [7.21, 53.24], [7.02, 53.45], [7.1, 53.62], [7.6, 53.7], [8.03, 53.71], [8.17, 53.55], [8.32, 53.52], [8.5, 53.62],
  [8.57, 53.54], [8.55, 53.85], [8.7, 53.89], [9.0, 53.85], [8.86, 54.13], [8.6, 54.33], [8.95, 54.47], [8.68, 54.75],
  [8.63, 54.91], [9.25, 54.81], [9.45, 54.83], [9.9, 54.78], [10.03, 54.6], [9.85, 54.47], [10.15, 54.33], [10.6, 54.38],
  [10.98, 54.37], [10.82, 54.1], [10.88, 53.96], [11.2, 54.0], [11.46, 53.9], [11.75, 54.15], [12.08, 54.18],
  [12.4, 54.37], [12.5, 54.48], [12.9, 54.44], [13.43, 54.68], [13.65, 54.52], [13.72, 54.28], [13.78, 54.15],
  [14.2, 53.93], [14.27, 53.72], [14.41, 53.33], [14.37, 53.1], [14.14, 52.83], [14.63, 52.58], [14.55, 52.34],
  [14.74, 52.07], [14.65, 51.74], [14.73, 51.55], [15.04, 51.27], [15.0, 51.15], [14.82, 50.87], [14.5, 51.03],
  [14.3, 50.92], [13.85, 50.73], [13.2, 50.5], [12.97, 50.42], [12.47, 50.36], [12.3, 50.18], [12.1, 50.32],
  [12.2, 50.1], [12.43, 49.81], [12.5, 49.64], [12.84, 49.31], [13.2, 49.12], [13.4, 48.98], [13.84, 48.77],
  [13.73, 48.52], [13.45, 48.57], [13.43, 48.4], [13.03, 48.26], [12.83, 48.16], [12.95, 47.94], [12.99, 47.82],
  [13.1, 47.64], [13.02, 47.47], [12.8, 47.55], [12.7, 47.68], [12.19, 47.61], [11.7, 47.58], [11.27, 47.4],
  [10.98, 47.42], [10.7, 47.55], [10.45, 47.57], [10.23, 47.28], [10.1, 47.36], [9.97, 47.55], [9.68, 47.54],
  [9.48, 47.65], [9.18, 47.66], [8.9, 47.65], [8.56, 47.8], [8.4, 47.58], [7.95, 47.55], [7.59, 47.59],
  [7.52, 47.8], [7.58, 48.03], [7.75, 48.33], [7.8, 48.57], [8.1, 48.8], [8.23, 48.97], [7.95, 49.04],
  [7.37, 49.19], [7.03, 49.17], [6.83, 49.21], [6.7, 49.22], [6.57, 49.36], [6.37, 49.46], [6.5, 49.71],
  [6.42, 49.81], [6.2, 49.93], [6.13, 50.13], [6.38, 50.33], [6.24, 50.55], [6.02, 50.75], [6.08, 50.92],
  [5.87, 51.05], [6.1, 51.17], [6.22, 51.36], [6.2, 51.5], [5.97, 51.8], [6.4, 51.83], [6.73, 51.9],
  [6.72, 52.07], [7.03, 52.23], [7.07, 52.4], [6.7, 52.48], [6.7, 52.63], [7.05, 52.63], [7.2, 53.0],
];
/** Saarlouis (Länge, Breite) */
const HOME: [number, number] = [6.75, 49.31];

const WEST = 5.87, NORTH = 54.91, SOUTH = 47.28, EAST = 15.04;
const SQUEEZE = Math.cos((51.2 * Math.PI) / 180);       // ein Grad Länge ist hier schmaler als ein Grad Breite
/** Zeilen des Rasters */
const ROWS = 30;
const CELL = 8;                                          // Raster in Bildeinheiten
const DOT = 5;                                           // Kantenlänge eines Punkts
const DEG = (ROWS * CELL) / (NORTH - SOUTH);            // Bildeinheiten je Grad Breite
const px = ([lon, lat]: [number, number]): [number, number] => [(lon - WEST) * SQUEEZE * DEG, (NORTH - lat) * DEG];

function inside(x: number, y: number, poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/**
 * Karte für die Folie: Maße, alle Punkte als ein Pfad und der Punkt, der für Saarlouis steht. Das ist der Punkt des
 * Rasters, der Saarlouis am nächsten liegt; er fehlt im Pfad und wird eigens gezeichnet.
 */
export const MAP = (() => {
  const poly = OUTLINE.map(px);
  const w = Math.ceil(((EAST - WEST) * SQUEEZE * DEG) / CELL) * CELL, h = ROWS * CELL;
  const pad = (CELL - DOT) / 2;
  const [hx, hy] = px(HOME);
  const cells: [number, number][] = [];
  for (let y = 0; y < h; y += CELL) for (let x = 0; x < w; x += CELL) {
    if (inside(x + CELL / 2, y + CELL / 2, poly)) cells.push([x, y]);
  }
  const far = ([x, y]: [number, number]) => Math.hypot(x + CELL / 2 - hx, y + CELL / 2 - hy);
  const home = cells.reduce((a, b) => (far(b) < far(a) ? b : a));
  const d = cells.filter((c) => c !== home).map(([x, y]) => `M${x + pad} ${y + pad}h${DOT}v${DOT}h${-DOT}z`).join('');
  return { w, h, d, dot: DOT, home: { x: home[0] + pad, y: home[1] + pad, cx: home[0] + CELL / 2, cy: home[1] + CELL / 2 } };
})();
