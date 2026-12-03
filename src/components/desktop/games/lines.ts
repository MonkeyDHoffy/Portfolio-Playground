import type { Lang } from '../../../i18n/translations';

// Sätze der Figur zu den Spielen im Monitor. Mehrere Sätze je Anlass: Es fällt jedes Mal ein anderer.

type Str = Record<Lang, string>;

export const pongLines = {
  /** Feld quer: Die Figur spielt links, wo sie auch sitzt. */
  openSide: { de: 'Erster bis fünf. Ich spiele links.', en: 'First to five. I play on the left.' } as Str,
  /** Feld hochkant (Handy): Die Figur spielt oben. */
  openTop: { de: 'Erster bis fünf. Ich spiele oben.', en: 'First to five. I play at the top.' } as Str,
  pointFig: [
    { de: 'Punkt für mich.', en: 'Point for me.' },
    { de: 'Den hatte ich.', en: 'I had that one.' },
    { de: 'Zu langsam.', en: 'Too slow.' },
  ] as Str[],
  pointYou: [
    { de: 'Okay, der war gut.', en: 'Okay, that was good.' },
    { de: 'Glück gehabt.', en: 'Lucky shot.' },
    { de: 'Den gönne ich dir.', en: 'You can have that one.' },
  ] as Str[],
  rally: { de: 'Langer Ballwechsel.', en: 'Long rally.' } as Str,
  winFig: { de: 'Ich habe gewonnen. Revanche?', en: 'I win. Rematch?' } as Str,
  winYou: { de: 'Du hast gewonnen. Revanche?', en: 'You win. Rematch?' } as Str,
};

export const snakeLines = {
  open: { de: 'Du hast Snake gefunden. Die Schlange ist mein Ladekabel.', en: 'You found Snake. The snake is my charging cable.' } as Str,
  /** nach so vielen Modulen */
  marks: {
    5: { de: 'Fünf Module. Läuft.', en: 'Five modules. Going well.' },
    10: { de: 'Zehn. Jetzt wird es eng.', en: 'Ten. It is getting tight.' },
    20: { de: 'Zwanzig. Respekt.', en: 'Twenty. Respect.' },
  } as Record<number, Str>,
  dead: { de: 'Kabelsalat. Nochmal?', en: 'Cable tangle. Again?' } as Str,
  record: (n: number): Str => ({ de: `Kabelsalat, aber neuer Rekord: ${n}.`, en: `Cable tangle, but a new best: ${n}.` }),
};
