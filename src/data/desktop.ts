import { translations, type Lang } from '../i18n/translations';
import { projectOrigins, projects, type Project, type ProjectOrigin } from './projects';
import { skillGroups } from './skills';
import { CV_DOWNLOAD } from './cv';

// Inhalt des Desktops im Monitor der Wackelkopf-Figur (components/desktop). Ordner und Dateien entstehen aus den
// Daten der Seite: projects.ts, skills.ts, den Texten unter „about“ und dem öffentlichen Lebenslauf.
// „say“ ist der Satz, den die Figur beim Öffnen sagt.

type Str = Record<Lang, string>;
const same = (s: string): Str => ({ de: s, en: s });

export type OsIconKey = 'folder' | 'text' | 'video' | 'image' | 'link' | 'json' | 'pdf' | 'terminal' | 'trash' | 'card' | 'mail' | 'home' | 'game' | 'trophy' | 'lock' | 'check' | 'slides' | 'github';

/** Spiele, die als eigenes Fenster laufen (components/desktop/games). */
export type GameId = 'pong' | 'snake';
/** Programme mit eigenem Fenster: die Spiele, das Video „ultra coole 3d animation“, die Liste der Erfolge und die Präsentation. */
export type AppId = GameId | 'film' | 'awards' | 'slides' | 'github';

/**
 * Schalter für die Präsentation (data/slides.ts, components/desktop/Slides.tsx). Sie ist die Vorstellung der Seite:
 * Beim ersten Blick auf den Monitor liegt sie über dem ganzen Desktop, die Figur spricht jede Folie an, und der
 * Desktop kommt erst zum Vorschein, wenn man sie schließt. false nimmt sie heraus: Dann ist der Desktop sofort da
 * und die Figur stellt sich wie früher in der Sprechblase vor.
 */
export const SLIDES: boolean = true;

/**
 * Schalter für das Terminal auf dem Desktop. Jannik hat es am 3.12.2026 vorerst herausgenommen, es kommt
 * vielleicht wieder. true bringt alles zurück, was daran hängt: das Symbol, das Fenster, die fünf Fragen an die
 * Figur, die Befehle und die beiden Erfolge dazu (data/achievements.ts).
 * Der Code des Terminals (components/desktop/TerminalApp.tsx) bleibt unverändert liegen. Die Stationen der alten
 * Vorstellung zeigt es nur, solange die Präsentation aus ist (SLIDES): Sonst hält sie die Vorstellung.
 */
export const TERMINAL: boolean = false;

/** Das Video „ultra coole 3d animation“. Es liegt seit dem 3.12.2026 im Papierkorb statt auf dem Desktop (Janniks Wunsch). Quelle: film/ (Remotion), gerendert nach public/assets/clips. */
export const FILM = {
  src: '/assets/clips/ultra-coole-3d-animation.mp4',
  poster: '/assets/clips/ultra-coole-3d-animation.jpg',
  file: { de: 'ultra coole 3d animation.mp4', en: 'ultra cool 3d animation.mp4' } as Record<Lang, string>,
  /** Sätze der Figur: beim Start und nach dem Abspann */
  say: {
    open: { de: 'Achtung, jetzt wird es ultra cool.', en: 'Careful, this is about to get ultra cool.' } as Record<Lang, string>,
    end: { de: 'Eine Teekanne. Mehr 3D braucht kein Portfolio.', en: 'A teapot. No portfolio needs more 3D than that.' } as Record<Lang, string>,
  },
};

/** Was eine Datei zeigt. */
export type Doc =
  | { kind: 'project'; key: string }
  | { kind: 'video'; key: string }
  | { kind: 'image'; key: string }
  | { kind: 'path' }
  | { kind: 'skills'; group: string }
  | { kind: 'search' }
  | { kind: 'cv' };

export type Entry = {
  id: string;
  name: Str;
  icon: OsIconKey;
  say?: Str;
  /** Zwischenüberschrift in der Ordneransicht */
  group?: Str;
  /** zweite Zeile unter dem Namen */
  hint?: Str;
} & (
  | { type: 'folder'; children: Entry[] }
  | { type: 'file'; doc: Doc }
  /** Link nach draußen, öffnet sich in einem neuen Tab */
  | { type: 'link'; href: string }
  /** große Ansicht des Projekts aus der Galerie */
  | { type: 'card'; project: string }
  /** startet ein Programm in seinem eigenen Fenster */
  | { type: 'app'; app: AppId }
  /** verschlossener Ordner: Er lässt sich nicht öffnen. `say` ist der Satz beim ersten Versuch. */
  | { type: 'locked' }
);
export type Folder = Extract<Entry, { type: 'folder' }>;

export const CV_HREF = 'assets/cv/Hoff_Jannik_CV.pdf';

// ---------- Projekte ----------

const PROJECT_SAY: Record<string, Str> = {
  'website-checks': {
    de: 'Mein technisch umfangreichstes Projekt: 23 Prüfmodule und über 11.000 automatisierte Tests.',
    en: 'My most extensive project technically: 23 check modules and more than 11,000 automated tests.',
  },
  'ki-workflows': {
    de: 'Das war in der Agentur. Aus einem Meeting-Transkript wird ein fertiges Protokoll.',
    en: 'That was at the agency. A meeting transcript becomes finished minutes.',
  },
  'whisper-diktat': {
    de: 'Taste halten, sprechen, loslassen. Die Erkennung läuft komplett auf dem eigenen Rechner.',
    en: 'Hold a key, speak, release. Recognition runs entirely on your own machine.',
  },
  'gastro-websites': {
    de: 'Websites für ein Café und eine Kneipe in Saarlouis. Beide pflegen ihre Inhalte selbst.',
    en: 'Websites for a café and a pub in Saarlouis. Both maintain their content themselves.',
  },
  'demolishion-acorns': {
    de: 'Mein Hauptprojekt bei den Spielen. Spaßige PvP-Gefechte, online über meinen eigenen Server.',
    en: 'My main project when it comes to games. Fun PvP battles, online on my own server.',
  },
  'directors-bluff': {
    de: 'Entstanden für den Epic MegaJam. Gebaut mit Unreal Engine und C++.',
    en: 'Made for the Epic MegaJam. Built with Unreal Engine and C++.',
  },
  'brain-food': {
    de: 'Für den Vortrag wollte ich keine normalen Folien. Also habe ich ein kleines Jump’n’Run gebaut.',
    en: 'I did not want ordinary slides for that talk. So I built a small jump and run.',
  },
  'lead-finder': {
    de: 'Ein Teamprojekt. Meine Rolle war Frontend und UX.',
    en: 'A team project. My role was frontend and UX.',
  },
  pollapp: {
    de: 'Umfragen erstellen und teilen. Gebaut mit Angular und Supabase.',
    en: 'Create and share polls. Built with Angular and Supabase.',
  },
  join: {
    de: 'Ein Task-Manager nach dem Kanban-Prinzip, mit Drag-and-Drop.',
    en: 'A task manager based on Kanban, with drag and drop.',
  },
  pollo: {
    de: 'Ein Jump-and-Run im Browser. Pepe sammelt Münzen und Tabasco für den Kampf gegen die Henne.',
    en: 'A jump and run in the browser. Pepe collects coins and Tabasco to fight the hen.',
  },
  bubble: {
    de: 'Ein Pokédex im Browser. Die Daten kommen aus der PokéAPI.',
    en: 'A Pokédex in the browser. The data comes from the PokéAPI.',
  },
  memory: {
    de: 'Memory als Web-App, gebaut mit Angular.',
    en: 'Memory as a web app, built with Angular.',
  },
  'github-profile': {
    de: 'Mein GitHub-Profil. Dort kommt laufend Neues dazu.',
    en: 'My GitHub profile. New work is added all the time.',
  },
  'old-portfolio-angular': {
    de: 'Mein altes Portfolio in der Angular-Fassung. Die läuft noch live.',
    en: 'My old portfolio in its Angular version. That one is still live.',
  },
  'old-portfolio-react': {
    de: 'Dasselbe Portfolio noch einmal, diesmal mit React gebaut.',
    en: 'The same portfolio once more, this time built with React.',
  },
  'eigener-server': {
    de: 'Mein eigener Server. Darauf laufen meine Websites in Docker-Containern, auch diese hier.',
    en: 'My own server. My websites run on it in Docker containers, this one included.',
  },
};

/** Karte der Galerie, die auf dem Desktop nicht unter „Projekte“ liegt: Das alte Portfolio steht im Papierkorb. */
const TRASHED = 'old-portfolio';
/**
 * Das alte Portfolio im Papierkorb, je Fassung ein Ordner (Janniks Wunsch vom 3.12.2026: einmal mit Angular gebaut,
 * einmal mit React). Stack laut package.json der beiden Repos. Clip, Bild und Live-Link stehen bei der
 * Angular-Fassung: Sie ist die, die die Live-Demo zeigt.
 */
export const trashed: Project[] = [
  {
    key: 'old-portfolio-angular',
    title: 'Altes Portfolio (Angular)',
    tag: { de: 'Fassung mit Angular', en: 'Angular version' },
    description: {
      de: 'Mein früheres Portfolio in der Fassung mit Angular. Diese Fassung zeigt die Live-Demo.',
      en: 'My earlier portfolio in its Angular version. This is the version the live demo shows.',
    },
    stack: ['Angular', 'TypeScript', 'Tailwind', 'SCSS'],
    clip: '/assets/clips/old-portfolio.mp4',
    image: '/assets/projects/oldportfolio.jpg',
    live: 'https://angular.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy/Angular-Portfolio',
  },
  {
    key: 'old-portfolio-react',
    title: 'Altes Portfolio (React)',
    tag: { de: 'Fassung mit React', en: 'React version' },
    description: {
      de: 'Dasselbe Portfolio noch einmal, diesmal mit React und Vite gebaut.',
      en: 'The same portfolio once more, this time built with React and Vite.',
    },
    stack: ['React', 'JavaScript', 'Tailwind', 'Vite'],
    github: 'https://github.com/MonkeyDHoffy/React-Portfolio',
  },
];
/** Alle Projekte, die der Desktop kennt: die der Galerie und die beiden Fassungen im Papierkorb. */
export const osProjects: Project[] = [...projects, ...trashed];
const OTHER: Str = { de: 'Sonstiges', en: 'More' };
const ORIGIN_ORDER: ProjectOrigin[] = ['own', 'job', 'client', 'team', 'jam', 'academy'];

/** Ein Projekt als Ordner: Beschreibung, Clip, Bild und Links als Dateien. `card` ist die Karte der Galerie dazu. */
function projectFolder(p: Project, card: string | null = p.key): Entry {
  const list = p.stack.join(', ');
  const files: Entry[] = [{
    id: 'info', type: 'file', icon: 'text', name: same('info.txt'), doc: { kind: 'project', key: p.key },
    say: { de: `Gebaut mit ${list}.`, en: `Built with ${list}.` },
  }];
  if (p.clip) {
    files.push({
      id: 'clip', type: 'file', icon: 'video', name: same('clip.mp4'), doc: { kind: 'video', key: p.key },
      say: p.wip
        ? { de: 'Der Clip zeigt einen Zwischenstand. Das Spiel ist noch im Aufbau.', en: 'The clip shows work in progress. The game is still being built.' }
        : { de: 'Ein kurzer Clip ohne Ton.', en: 'A short clip without sound.' },
    });
  }
  if (p.image) {
    files.push({
      id: 'image', type: 'file', icon: 'image', name: { de: 'bild.jpg', en: 'image.jpg' }, doc: { kind: 'image', key: p.key },
      say: { de: 'So sieht es aus.', en: 'This is what it looks like.' },
    });
  }
  if (p.live) {
    files.push({
      id: 'live', type: 'link', icon: 'link', name: same('live.url'), href: p.live,
      say: { de: 'Das läuft live. Der Link öffnet sich in einem neuen Tab.', en: 'This one is live. The link opens in a new tab.' },
    });
  }
  if (p.github) {
    files.push({
      id: 'github', type: 'link', icon: 'link', name: same('github.url'), href: p.github,
      ...(p.repoPrivate
        ? { hint: { de: 'privat', en: 'private' }, say: { de: 'Der Code liegt auf GitHub. Das Repo ist privat.', en: 'The code is on GitHub. The repo is private.' } }
        : { say: { de: 'Der Code liegt auf GitHub.', en: 'The code is on GitHub.' } }),
    });
  }
  if (card) {
    files.push({
      id: 'card', type: 'card', icon: 'card', name: { de: 'galerie.lnk', en: 'gallery.lnk' }, project: card,
      say: { de: 'Das ist die große Ansicht aus der Galerie weiter unten.', en: 'This is the large view from the gallery further down.' },
    });
  }
  return {
    id: p.key, type: 'folder', icon: 'folder', name: same(p.title), hint: p.tag, children: files,
    say: PROJECT_SAY[p.key], group: p.origin ? projectOrigins[p.origin] : OTHER,
  };
}

const listed = projects.filter((p) => p.key !== TRASHED);
const byOrigin = [
  ...ORIGIN_ORDER.flatMap((o) => listed.filter((p) => p.origin === o)),
  ...listed.filter((p) => !p.origin),
];

// ---------- Skills ----------

/** Kurze Dateinamen für die vier Spalten der Skill-Liste: Sie stehen nebeneinander über der Vorschau. */
const SKILL_FILE: Record<string, Str> = {
  ai: { de: 'ki.txt', en: 'ai.txt' },
  web: same('web.txt'),
  data: same('backend.txt'),
  ops: { de: 'betrieb.txt', en: 'ops.txt' },
};
const SKILL_SAY: Record<string, Str> = {
  ai: { de: 'Auf der KI-Seite arbeite ich mit Claude Code, Codex, n8n und MCP.', en: 'On the AI side I work with Claude Code, Codex, n8n and MCP.' },
  web: { de: 'Im Web arbeite ich mit TypeScript, React und Next.js.', en: 'On the web I work with TypeScript, React and Next.js.' },
  data: { de: 'Für Daten nehme ich Supabase, PostgreSQL oder Firebase.', en: 'For data I use Supabase, PostgreSQL or Firebase.' },
  ops: { de: 'Betrieben wird das mit Docker, Linux und nginx.', en: 'It runs on Docker, Linux and nginx.' },
};
const skillFiles: Entry[] = [
  ...skillGroups.map((g): Entry => ({
    id: g.key, type: 'file', icon: 'text', doc: { kind: 'skills', group: g.key }, say: SKILL_SAY[g.key],
    name: SKILL_FILE[g.key] ?? same(`${g.key}.txt`),
  })),
  {
    id: 'extras', type: 'file', icon: 'text', doc: { kind: 'skills', group: 'extras' },
    name: { de: 'sonst-noch.txt', en: 'more.txt' },
    say: { de: 'Was sonst noch dazugehört. Django lerne ich gerade.', en: 'What else belongs to it. I am learning Django at the moment.' },
  },
];

/** Stack-Einträge der Projekte, die zu einem Skill aus der Liste gehören. */
const ALIAS: Record<string, string[]> = {
  'Langdock Workflows': ['Langdock'],
  'HTML, CSS & SCSS': ['HTML', 'CSS', 'SCSS'],
  'Tailwind CSS': ['Tailwind'],
  'REST-APIs & Webhooks': ['REST-APIs', 'Webhooks'],
  'Python (Grundlagen)': ['Python'],
  'Linux & nginx': ['Linux', 'nginx'],
};
const NOT_A_PROJECT = new Set(['github-profile']);
/** Projekte, in denen ein Skill steckt (laut `stack` in projects.ts). */
export function usedIn(skill: string): Project[] {
  const names = ALIAS[skill] ?? [skill];
  return projects.filter((p) => !NOT_A_PROJECT.has(p.key) && p.stack.some((s) => names.includes(s)));
}
/** Satz der Figur zu einem Skill: nennt bis zu drei Projekte. „label“ ist der Name, wie er in der Liste steht. */
export function usedInSay(skill: string, label: string, lang: Lang): string {
  const all = usedIn(skill).map((p) => p.title);
  if (!all.length) return '';
  const de = lang === 'de';
  const shown = all.slice(0, 3), rest = all.length - shown.length;
  let list: string;
  if (rest > 0) list = `${shown.join(', ')} ${de ? `und ${rest} ${rest === 1 ? 'weiteren Projekt' : 'weiteren Projekten'}` : `and ${rest} more ${rest === 1 ? 'project' : 'projects'}`}`;
  else if (shown.length === 1) list = shown[0];
  else list = `${shown.slice(0, -1).join(', ')} ${de ? 'und' : 'and'} ${shown[shown.length - 1]}`;
  return de ? `${label} steckt in ${list}.` : `${label} is part of ${list}.`;
}
/** Wo ein Projekt auf dem Desktop liegt: [Fenster-Wurzel, …Pfad]. */
export function projectPath(key: string): { root: string; path: string[] } {
  if (key === TRASHED) return { root: 'trash', path: [] };
  return trashed.some((p) => p.key === key) ? { root: 'trash', path: [key] } : { root: 'projects', path: [key] };
}

// ---------- Werdegang ----------

export type PathStep = { tag: Str; title: Str; text: Str; points?: Str[]; tone: 'e' | 'w' | 't' };
/** Stationen wie in „Über mich“, ergänzt um Angaben aus dem öffentlichen Lebenslauf. */
export const pathSteps: PathStep[] = [
  {
    tone: 'e',
    tag: { de: 'Seit 2024', en: 'Since 2024' },
    title: same('Developer Akademie'),
    text: {
      de: 'Weiterbildung zum Softwareentwickler, remote. Programmieren von Hand und von Grund auf.',
      en: 'Software developer training, remote. Programming by hand, from the ground up.',
    },
    points: [
      { de: 'Frontend-Track abgeschlossen: HTML, CSS, JavaScript, TypeScript, Angular', en: 'Frontend track completed: HTML, CSS, JavaScript, TypeScript, Angular' },
      { de: 'Backend-Track mit Python läuft berufsbegleitend', en: 'Backend track with Python is running alongside work' },
    ],
  },
  {
    tone: 'w',
    tag: { de: '2026 · 6 Monate', en: '2026 · 6 months' },
    title: { de: 'Digitalagentur, AI & Automation', en: 'Digital agency, AI & automation' },
    text: {
      de: 'Eigene KI- und Automatisierungsprojekte von der Konzeption bis zum Betrieb umgesetzt. Die Einzelheiten bleiben intern.',
      en: 'Delivered my own AI and automation projects from concept to operation. The details stay internal.',
    },
    points: [
      { de: 'Protokoll-Workflow: Aus Meeting-Transkripten entstehen per KI fertige Protokolle in der Firmenvorlage', en: 'Minutes workflow: meeting transcripts become finished minutes in the company template' },
      { de: 'KI-Agenten konzipiert und über APIs und Webhooks an bestehende Tools angebunden', en: 'Designed AI agents and connected them to existing tools via APIs and webhooks' },
      { de: 'Nachrichten-Workflow: sammelt Meldungen, fasst sie per KI zusammen und verteilt sie ans Team', en: 'News workflow: collects news, summarises it with AI and distributes it to the team' },
      { de: 'Interner Vortrag zur Arbeit mit Coding-Agenten', en: 'Internal talk about working with coding agents' },
    ],
  },
  {
    tone: 't',
    tag: { de: 'Heute', en: 'Today' },
    title: { de: 'Web-Apps, Automatisierungen, KI-Agenten', en: 'Web apps, automations, AI agents' },
    text: {
      de: 'Viel davon mit Coding-Agenten wie Claude Code. Privat entwickle ich laufend Websites, Web-Apps und Videospiele.',
      en: 'A lot of it with coding agents such as Claude Code. In my own time I keep building websites, web apps and video games.',
    },
  },
];

// ---------- Verschlossene Ordner ----------

/** Sätze der Figur, wenn jemand weiter an einem verschlossenen Ordner rüttelt, der Reihe nach. Der erste Satz steht am Eintrag (`say`). */
export const LOCKED_SAY: Str[] = [
  { de: 'Verschlossen. Das ist privat.', en: 'Locked. That one is private.' },
  { de: 'Der bleibt zu.', en: 'It stays shut.' },
  { de: 'Du gibst nicht auf, oder?', en: 'You do not give up, do you?' },
];

// ---------- Desktop ----------

/** Fenster-Wurzeln: je ein Ordner, den ein Symbol auf dem Desktop öffnet. */
export const roots: Record<'projects' | 'about' | 'trash', Folder> = {
  projects: {
    id: 'projects', type: 'folder', icon: 'folder', name: { de: 'Projekte', en: 'Projects' },
    say: { de: 'Hier liegt, woran ich gebaut habe. Sortiert danach, woher das Projekt kommt.', en: 'This is what I have built. Sorted by where each project comes from.' },
    children: byOrigin.map((p) => projectFolder(p)),
  },
  about: {
    id: 'about', type: 'folder', icon: 'folder', name: { de: 'Über mich', en: 'About me' },
    say: { de: 'Mein Werdegang, meine Skills und was ich gerade suche.', en: 'My path, my skills and what I am looking for.' },
    children: [
      { id: 'path', type: 'file', icon: 'text', name: { de: 'werdegang.txt', en: 'path.txt' }, doc: { kind: 'path' },
        say: { de: 'Erst die Developer Akademie, danach sechs Monate in einer Digitalagentur.', en: 'First Developer Akademie, then six months at a digital agency.' },
      },
      {
        id: 'skills', type: 'folder', icon: 'folder', name: same('skills'), children: skillFiles,
        say: { de: 'Meine Skills in vier Dateien, so wie in der Liste weiter unten.', en: 'My skills in four files, just like the list further down.' },
      },
      // Anspielung auf mein Second Brain: Der Ordner ist da, der Inhalt ist nicht Teil der Seite
      {
        id: 'second-brain', type: 'locked', icon: 'folder', name: same('second-brain'),
        say: { de: 'Mein Second Brain. Da liegen meine Notizen, und die bleiben privat.', en: 'My second brain. My notes live in there, and they stay private.' },
      },
      { id: 'search', type: 'file', icon: 'json', name: { de: 'suche.json', en: 'looking-for.json' }, doc: { kind: 'search' }, say: translations.about.a4 },
      ...(CV_DOWNLOAD ? [{
        id: 'cv', type: 'file', icon: 'pdf', name: { de: 'lebenslauf.pdf', en: 'cv.pdf' }, doc: { kind: 'cv' },
        say: { de: 'Mein Lebenslauf als PDF.', en: 'My CV as a PDF.' },
      } as Entry] : []),
    ],
  },
  trash: {
    id: 'trash', type: 'folder', icon: 'trash', name: { de: 'Papierkorb', en: 'Trash' },
    say: {
      de: 'Hier liegt mein altes Portfolio, einmal mit Angular gebaut und einmal mit React. Der Rest ist nicht wichtig.',
      en: 'My old portfolio is in here, built once with Angular and once with React. The rest is not important.',
    },
    children: [
      // Der Verweis in die Galerie bleibt nur, solange es dort die Karte „Altes Portfolio“ gibt
      ...trashed.map((p) => ({ ...projectFolder(p, projects.some((q) => q.key === TRASHED) ? TRASHED : null), group: undefined })),
      { id: 'film', type: 'app', icon: 'video', name: FILM.file, app: 'film' },
      // verstecktes Spiel: liegt nur hier und hinter dem Befehl „snake“ im Terminal (solange es das Terminal gibt)
      { id: 'snake', type: 'app', icon: 'game', name: same('snake.exe'), hint: { de: 'nicht wichtig', en: 'not important' }, app: 'snake' },
    ],
  },
};
export type RootId = keyof typeof roots;

/** Eintrag zu einem Pfad innerhalb einer Fenster-Wurzel. */
export function resolve(root: Folder, path: string[]): { entry: Entry; trail: Entry[] } {
  const trail: Entry[] = [root];
  let at: Entry = root;
  for (const id of path) {
    const next: Entry | undefined = at.type === 'folder' ? at.children.find((c) => c.id === id) : undefined;
    if (!next) break;
    at = next;
    trail.push(at);
  }
  return { entry: at, trail };
}
