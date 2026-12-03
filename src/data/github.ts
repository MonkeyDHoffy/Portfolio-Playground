import type { Lang } from '../i18n/translations';

// GitHub im Monitor der Wackelkopf-Figur (components/desktop/GitHubApp.tsx).
// Fest steht hier nur, was die Seite ohnehin weiß: das Profil und die ausgewählten Repos, die meisten davon gibt es
// schon als Projekte (data/projects.ts). Zahlen, Sprachen und das Beitragsraster kommen zur Laufzeit aus einer JSON-Datei auf
// dem eigenen Server (LIVE_URL). Die schreibt dort ein kleiner Dienst, der GitHub abfragt und das Ergebnis
// zwischenspeichert. Fehlt die Datei oder ist sie unlesbar, zeigt das Fenster nur den festen Teil.

type Str = Record<Lang, string>;

export const GH_LOGIN = 'MonkeyDHoffy';
export const GH_URL = `https://github.com/${GH_LOGIN}`;
/** Gleicher Ursprung wie die Seite: kein CORS, kein fremder Server im Browser des Besuchers. */
export const LIVE_URL = '/daten/github.json';

/**
 * Ausgewählte Repos (Janniks Wahl vom 3.12.2026). `project` ist der Schlüssel des Projekts in data/projects.ts:
 * Von dort kommen Zeile und Stack, der Titel nur, wenn hier keiner steht. Ohne Projekt stehen die Angaben hier.
 * Private Repos tragen ein Schloss mit „privat“. Einen Link bekommen sie nur, wenn ihr Projekt das Repo selbst
 * verlinkt (`github` in data/projects.ts), denn Besucher ohne Zugang sehen auf GitHub nur „Seite nicht gefunden“.
 * Wird ein Repo öffentlich, fällt `private` weg.
 */
export type Picked = { repo: string; project?: string; title?: string; tag?: Str; stack?: string[]; private?: boolean };
export const PICKED: Picked[] = [
  { repo: 'uatwatchdog', project: 'website-checks', private: true },
  { repo: 'demolition-acorns', project: 'demolishion-acorns', private: true },
  { repo: 'PollApp', project: 'pollapp' },
  {
    // Angaben aus README und package.json des Repos (dort heißt die App „ApplyHoff“)
    repo: 'HireHoff', title: 'HireHoff',
    tag: { de: 'Bewerbungs-Tracker mit React Native (Expo)', en: 'Job application tracker built with React Native (Expo)' },
    stack: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Zustand'],
  },
];

/** Beitragsraster im Fenster zeigen. Die Zahl der Beiträge steht in beiden Fällen da. */
export const GH_CALENDAR: boolean = false;

/** Satz der Figur, wenn das Fenster aufgeht */
export const GH_SAY: Str = {
  de: 'Mein GitHub. Die Repos kannst du dir direkt ansehen.',
  en: 'My GitHub. You can look at the repos directly.',
};

// ---------- Daten vom Server ----------

export type LiveRepo = { name: string; language: string | null; pushed: string | null };
export type LiveData = {
  /** Zeitpunkt des Abrufs (ISO) */
  updated: string | null;
  /** Zahl der öffentlichen Repos */
  repos: number | null;
  /** Sprachen nach Anteil am Code der eigenen Repos, größter zuerst. Anteile zwischen 0 und 1. */
  languages: { name: string; share: number }[];
  /** Beitragsraster: Wochen (älteste zuerst) mit je sieben Tagen ab Sonntag. Stufe 0 bis 4, -1 = Tag außerhalb des Zeitraums. */
  calendar: { total: number | null; weeks: number[][] } | null;
  list: LiveRepo[];
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);

/**
 * Liest die Antwort des Servers. Alles ist geprüft, denn fehlt die Datei, liefert der Server die Startseite: Was
 * nicht passt, fällt weg, und ohne einen brauchbaren Teil gibt es null.
 */
export function readLive(raw: unknown): LiveData | null {
  if (!isObj(raw)) return null;
  const languages = (Array.isArray(raw.languages) ? raw.languages : [])
    .flatMap((l) => (isObj(l) && str(l.name) && typeof l.share === 'number' && l.share > 0 && l.share <= 1 ? [{ name: l.name as string, share: l.share }] : []))
    .sort((a, b) => b.share - a.share);
  let calendar: LiveData['calendar'] = null;
  if (isObj(raw.calendar) && Array.isArray(raw.calendar.weeks)) {
    const weeks = raw.calendar.weeks
      .filter((w): w is unknown[] => Array.isArray(w) && w.length === 7)
      .map((w) => w.map((d) => (typeof d === 'number' && d >= 0 ? Math.min(4, Math.round(d)) : -1)));
    if (weeks.length >= 20) calendar = { total: count(raw.calendar.total), weeks: weeks.slice(-53) };
  }
  const list = (Array.isArray(raw.list) ? raw.list : [])
    .flatMap((r) => (isObj(r) && str(r.name) ? [{ name: r.name as string, language: str(r.language), pushed: str(r.pushed) }] : []));
  const repos = count(raw.repos);
  if (repos === null && !languages.length && !calendar) return null;
  return { updated: str(raw.updated), repos, languages, calendar, list };
}

let pending: Promise<LiveData | null> | null = null;
/** Holt die Daten einmal je Seitenaufruf. Scheitert der Abruf, gibt es null und das Fenster zeigt den festen Teil. */
export function loadLive(): Promise<LiveData | null> {
  pending ??= fetch(LIVE_URL, { headers: { Accept: 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then(readLive)
    .catch(() => null);
  return pending;
}
