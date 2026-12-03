// Holt öffentliche Zahlen von GitHub und schreibt sie als JSON-Datei für das GitHub-Fenster im Monitor
// (src/data/github.ts, src/components/desktop/GitHubApp.tsx). Läuft ohne Pakete mit Node ab Version 18.
//
// Was abgefragt wird, alles öffentlich und ohne Anmeldung:
//   api.github.com/users/<Name>                 Zahl der öffentlichen Repos
//   api.github.com/users/<Name>/repos           Liste der eigenen öffentlichen Repos
//   api.github.com/repos/<Name>/<Repo>/languages Sprachen je Repo, nur wenn sich das Repo seit dem letzten Lauf geändert hat
//   github.com/users/<Name>/contributions       Beitragsraster der Profilseite
// Ein Token ist nicht nötig. Private Repos sieht der Abruf nicht und nennt sie deshalb auch nicht.
//
// Geschrieben werden zwei Dateien: OUT ist öffentlich abrufbar und enthält nur, was das Fenster zeigt. CACHE merkt
// sich die Sprachen je Repo für den nächsten Lauf und wird nicht ausgeliefert.
//
// Aufruf: node github-abruf.mjs            läuft dauerhaft, holt sofort und dann alle EVERY_HOURS Stunden
//         node github-abruf.mjs --einmal   holt einmal und endet (zum Prüfen)
// Umgebung: GITHUB_USER (Standard MonkeyDHoffy), OUT (Standard /daten/github.json), EVERY_HOURS (Standard 6),
//           LIST (Repo-Namen mit Komma: nur für sie steht das Datum der letzten Änderung in OUT, Standard keine),
//           CACHE (Standard github-gedaechtnis.json im Ordner von OUT)

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const USER = process.env.GITHUB_USER || 'MonkeyDHoffy';
const OUT = process.env.OUT || '/daten/github.json';
const CACHE = process.env.CACHE || `${dirname(OUT)}/github-gedaechtnis.json`;
const LIST = new Set((process.env.LIST || '').split(',').map((name) => name.trim().toLowerCase()).filter(Boolean));
const EVERY_MS = Math.max(1, Number(process.env.EVERY_HOURS) || 6) * 3600_000;
const RETRY_MS = 30 * 60_000;
const ONCE = process.argv.includes('--einmal');
const HEADERS = { 'User-Agent': 'hoffja-github-fenster', 'Accept-Language': 'en' };

const log = (...text) => console.log(new Date().toISOString(), ...text);

async function get(url, accept) {
  const res = await fetch(url, { headers: { ...HEADERS, Accept: accept }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} bei ${url}`);
  return res;
}
const api = async (path) => (await get(`https://api.github.com${path}`, 'application/vnd.github+json')).json();

/** Liest eine der beiden Dateien vom letzten Lauf. Fehlt sie oder ist sie unlesbar, gibt es ein leeres Objekt. */
async function read(file) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return {}; }
}

/** Schreibt erst daneben und benennt dann um, damit nie eine halbe Datei ausgeliefert wird. */
async function save(file, data) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(`${file}.neu`, JSON.stringify(data));
  await rename(`${file}.neu`, file);
}

/** Sprachen nach Bytes über alle eigenen Repos. Je Repo nur dann eine Abfrage, wenn es sich geändert hat. */
async function languages(repos, old) {
  const known = old.bytes && typeof old.bytes === 'object' ? old.bytes : {};
  const bytes = {};
  for (const repo of repos) {
    const before = known[repo.name];
    if (before && before.pushed === repo.pushed_at) { bytes[repo.name] = before; continue; }
    try {
      bytes[repo.name] = { pushed: repo.pushed_at, by: await api(`/repos/${USER}/${repo.name}/languages`) };
    } catch (err) {
      log('Sprachen fehlen für', repo.name, String(err.message));
      if (before) bytes[repo.name] = before;
    }
  }
  const sum = {};
  for (const entry of Object.values(bytes)) for (const [name, n] of Object.entries(entry.by)) sum[name] = (sum[name] || 0) + n;
  const total = Object.values(sum).reduce((a, b) => a + b, 0);
  const shares = Object.entries(sum).map(([name, n]) => ({ name, share: Math.round((n / total) * 10000) / 10000 }))
    .filter((l) => l.share > 0).sort((a, b) => b.share - a.share);
  return { bytes, shares };
}

/** Beitragsraster aus der Profilseite: Wochen ab Sonntag, je Tag die Stufe 0 bis 4, -1 außerhalb des Zeitraums. */
async function calendar() {
  const html = await (await get(`https://github.com/users/${USER}/contributions`, 'text/html')).text();
  const days = new Map();
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = cell.match(/data-level="(\d)"/)?.[1];
    if (date && level !== undefined) days.set(date, Math.min(4, Number(level)));
  }
  if (days.size < 300) throw new Error(`Beitragsraster unlesbar (${days.size} Tage gefunden)`);
  const dates = [...days.keys()].sort();
  const at = (iso) => new Date(`${iso}T00:00:00Z`);
  const start = at(dates[0]);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const end = at(dates[dates.length - 1]);
  const weeks = [];
  for (const day = start; day <= end;) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(days.get(day.toISOString().slice(0, 10)) ?? -1);
      day.setUTCDate(day.getUTCDate() + 1);
    }
    weeks.push(week);
  }
  const found = html.match(/([\d.,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)?.[1];
  const total = found ? Number(found.replace(/[.,]/g, '')) : null;
  return { total: Number.isFinite(total) ? total : null, weeks };
}

async function run() {
  const old = await read(OUT);
  const memory = await read(CACHE);
  const user = await api(`/users/${USER}`);
  const all = await api(`/users/${USER}/repos?per_page=100&type=owner&sort=pushed`);
  const repos = all.filter((r) => !r.fork && !r.private);
  const lang = await languages(repos, memory);
  let cal = null;
  try { cal = await calendar(); } catch (err) { log('Beitragsraster fehlt:', String(err.message)); cal = old.calendar ?? null; }
  const data = {
    updated: new Date().toISOString(),
    login: user.login,
    repos: user.public_repos,
    languages: lang.shares,
    calendar: cal,
    list: repos.filter((r) => LIST.has(r.name.toLowerCase())).map((r) => ({ name: r.name, language: r.language, pushed: r.pushed_at })),
  };
  await save(CACHE, { bytes: lang.bytes });
  await save(OUT, data);
  log(`geschrieben: ${data.repos} öffentliche Repos, ${data.languages.length} Sprachen, Raster ${cal ? `${cal.weeks.length} Wochen, ${cal.total} Beiträge` : 'fehlt'}`);
}

async function loop() {
  let wait = EVERY_MS;
  try { await run(); } catch (err) { log('Abruf gescheitert, der alte Stand bleibt:', String(err.message)); wait = RETRY_MS; }
  if (ONCE) return;
  setTimeout(loop, wait);
}
loop();
