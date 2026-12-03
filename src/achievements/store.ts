import { useSyncExternalStore } from 'react';
import { allAwards, awards, type AwardId } from '../data/achievements';

// Stand der Erfolge. Läuft ohne React, damit auch die Spiele außerhalb von React (game/) etwas freischalten können:
//   unlock('pong')              einmal geschafft
//   collect('projects', key)    zählt verschiedene Dinge, bis das Ziel aus data/achievements.ts erreicht ist
// Der Stand liegt im Browser (localStorage) und gilt für alle Tabs. Ein neuer Erfolg meldet sich als Ereignis
// 'erfolg:neu' am Fenster; darauf hört die Einblendung (components/ui/AwardToast.tsx).

const KEY = 'jh.erfolge';
export const AWARD_EVENT = 'erfolg:neu';

export type AwardState = {
  /** geschaffte Erfolge mit Zeitpunkt */
  done: Partial<Record<AwardId, number>>;
  /** gesammelte Teile der Erfolge mit Ziel */
  parts: Partial<Record<AwardId, string[]>>;
};

const byId = new Map(awards.map((a) => [a.id, a]));
const EMPTY: AwardState = { done: {}, parts: {} };

function read(): AwardState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<AwardState> | null;
    if (!raw || typeof raw !== 'object') return EMPTY;
    const next: AwardState = { done: {}, parts: {} };
    // auch ruhende Erfolge mitnehmen: Kommen sie zurück, steht ihr Stand noch da
    for (const a of allAwards) {
      const at = raw.done?.[a.id], parts = raw.parts?.[a.id];
      if (typeof at === 'number') next.done[a.id] = at;
      if (Array.isArray(parts)) next.parts[a.id] = parts.filter((p): p is string => typeof p === 'string').slice(0, a.goal ?? 0);
    }
    return next;
  } catch { return EMPTY; }   // kein Speicher oder kaputter Eintrag: von vorn
}

let state = read();
const subs = new Set<() => void>();

function commit(next: AwardState) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ohne Speicher gilt der Stand bis zum Neuladen */ }
  subs.forEach((fn) => fn());
}

// Ein anderer Tab hat etwas freigeschaltet oder zurückgesetzt: Stand übernehmen, ohne Einblendung
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    state = read();
    subs.forEach((fn) => fn());
  });
}

export const getAwards = () => state;
export const subscribe = (fn: () => void) => { subs.add(fn); return () => { subs.delete(fn); }; };
export const countDone = (s: AwardState = state) => awards.reduce((n, a) => n + (s.done[a.id] ? 1 : 0), 0);

/** Erfolg freischalten. Gibt zurück, ob er neu ist. */
export function unlock(id: AwardId): boolean {
  if (state.done[id] || !byId.has(id)) return false;
  commit({ ...state, done: { ...state.done, [id]: Date.now() } });
  window.dispatchEvent(new CustomEvent<AwardId>(AWARD_EVENT, { detail: id }));
  return true;
}

/** Ein Teil eines Erfolgs mit Ziel (fünf Fragen, fünf Projektordner). Jedes Teil zählt einmal. */
export function collect(id: AwardId, part: string) {
  const goal = byId.get(id)?.goal;
  if (!goal || state.done[id]) return;
  const have = state.parts[id] ?? [];
  if (have.includes(part)) return;
  const parts = [...have, part];
  commit({ ...state, parts: { ...state.parts, [id]: parts } });
  if (parts.length >= goal) unlock(id);
}

export function resetAwards() { commit({ done: {}, parts: {} }); }

/** Stand der Erfolge in einer Komponente. */
export function useAwards(): AwardState {
  return useSyncExternalStore(subscribe, getAwards, getAwards);
}
