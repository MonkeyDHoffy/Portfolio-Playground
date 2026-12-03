import type { Lang } from '../i18n/translations';
import { CV_DOWNLOAD } from './cv';
import { TERMINAL } from './desktop';

// Erfolge der Seite. Freigeschaltet werden sie dort, wo etwas passiert (achievements/store.ts: unlock, collect),
// die Liste steht im Monitor-Desktop (components/desktop/Awards.tsx), die Einblendung kommt über die ganze Seite
// (components/ui/AwardToast.tsx). Die Reihenfolge hier ist die Reihenfolge der Liste.

type Str = Record<Lang, string>;

export type AwardId = 'questions' | 'terminal' | 'projects' | 'cv' | 'pong' | 'film' | 'contact' | 'flight' | 'snake';

export type Award = {
  id: AwardId;
  title: Str;
  /** steht da, sobald der Erfolg geschafft ist */
  text: Str;
  /** steht da, solange er offen ist */
  hint: Str;
  /** versteckt: Bis er geschafft ist, bleibt auch der Titel verborgen */
  secret?: boolean;
  /** so viele verschiedene Dinge braucht es (store.collect); ohne Angabe reicht einmal */
  goal?: number;
  /** nur zu schaffen, solange es das Terminal auf dem Desktop gibt (data/desktop.ts: TERMINAL) */
  needs?: 'terminal';
};

/** Ab so vielen Metern im Spiel am Ende der Seite gibt es den Erfolg „flight“. */
export const FLIGHT_GOAL = 200;

/** Alle Erfolge, auch die, die gerade ruhen. Ihr Stand im Browser bleibt erhalten (achievements/store.ts). */
export const allAwards: Award[] = [
  {
    id: 'questions', goal: 5, needs: 'terminal',
    title: { de: 'Fünf von fünf', en: 'Five out of five' },
    text: { de: 'Mir alle fünf Fragen gestellt.', en: 'Asked me all five questions.' },
    hint: { de: 'Stell mir alle fünf Fragen.', en: 'Ask me all five questions.' },
  },
  {
    id: 'terminal', needs: 'terminal',
    title: { de: 'Tippen statt klicken', en: 'Typing, not clicking' },
    text: { de: 'Einen Befehl ins Terminal getippt.', en: 'Typed a command into the terminal.' },
    hint: { de: 'Tipp einen Befehl ins Terminal.', en: 'Type a command into the terminal.' },
  },
  {
    id: 'projects', goal: 5,
    title: { de: 'Aktenstudium', en: 'Case files' },
    text: { de: 'Fünf Projektordner geöffnet.', en: 'Opened five project folders.' },
    hint: { de: 'Öffne fünf Projektordner.', en: 'Open five project folders.' },
  },
  {
    id: 'cv',
    title: { de: 'Papierkram', en: 'Paperwork' },
    text: { de: 'Meinen Lebenslauf heruntergeladen.', en: 'Downloaded my CV.' },
    hint: { de: 'Lade meinen Lebenslauf herunter.', en: 'Download my CV.' },
  },
  {
    id: 'pong',
    title: { de: 'Matchball', en: 'Match point' },
    text: { de: 'Mich im Pong geschlagen.', en: 'Beat me at Pong.' },
    hint: { de: 'Schlag mich im Pong.', en: 'Beat me at Pong.' },
  },
  {
    id: 'film',
    title: { de: 'Ultra cool', en: 'Ultra cool' },
    text: {
      de: 'Eine ultra coole 3D-Animation auf einer Portfolio-Seite abgespielt. Abgehakt.',
      en: 'Played an ultra cool 3D animation on a portfolio site. Checked off.',
    },
    hint: { de: 'Sieh dir die ultra coole 3D-Animation bis zum Ende an.', en: 'Watch the ultra cool 3D animation to the end.' },
  },
  {
    // geschafft, sobald das Kontaktformular eine Nachricht abgeschickt hat (components/sections/Contact.tsx)
    id: 'contact',
    title: { de: 'Hallo gesagt', en: 'Said hello' },
    text: { de: 'Mir über das Kontaktformular geschrieben.', en: 'Wrote to me through the contact form.' },
    hint: { de: 'Schreib mir über das Kontaktformular.', en: 'Write to me through the contact form.' },
  },
  {
    id: 'flight',
    title: { de: 'Vielflieger', en: 'Frequent flyer' },
    text: { de: `${FLIGHT_GOAL} Meter im Spiel am Ende der Seite geflogen.`, en: `Flew ${FLIGHT_GOAL} metres in the game at the bottom of the page.` },
    hint: { de: `Flieg im Spiel am Ende der Seite ${FLIGHT_GOAL} Meter weit.`, en: `Fly ${FLIGHT_GOAL} metres in the game at the bottom of the page.` },
  },
  {
    id: 'snake', secret: true,
    title: { de: 'Nicht wichtig', en: 'Not important' },
    text: { de: 'snake.exe gefunden. Stand ja dran: nicht wichtig.', en: 'Found snake.exe. It did say: not important.' },
    hint: { de: 'Liegt dort, wo man nicht sucht.', en: 'It is where you would not look.' },
  },
];

/** Die Erfolge, die es gerade gibt: Liste, Zähler und Einblendung rechnen nur mit ihnen. */
export const awards: Award[] = allAwards.filter((a) => (!a.needs || TERMINAL) && (CV_DOWNLOAD || a.id !== 'cv'));

const NUMBER: Record<Lang, string[]> = {
  de: ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
};
const count = (lang: Lang) => NUMBER[lang][awards.length] ?? String(awards.length);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Sätze der Figur, wenn die Liste aufgeht. */
export const awardsSay = {
  open: { de: `${cap(count('de'))} Erfolge gibt es auf dieser Seite. Einer ist versteckt.`, en: `There are ${count('en')} achievements on this site. One is hidden.` } as Str,
  all: { de: `Du hast alle ${count('de')}. Mehr habe ich nicht versteckt.`, en: `You have all ${count('en')}. I did not hide anything else.` } as Str,
};
