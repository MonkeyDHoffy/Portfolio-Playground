export type FlugElements = {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  over: HTMLElement;
  titleEl: HTMLElement;
  textEl: HTMLElement;
  startBtn: HTMLButtonElement;
  goLink: HTMLAnchorElement;
  mEl: HTMLElement;
  modEl: HTMLElement;
  bestEl: HTMLElement;
};

export type FlugTexts = {
  record: string;
  crash: string;
  /** Satz, der nach einem Rekord an das Urteil gehängt wird. */
  written: string;
  verdict: (metres: number) => string;
  /** Bedienhinweis im Spielfeld, bis das erste Mal gezündet wurde. */
  hint: string;
  /** Kurze Einblendungen im Spielfeld. */
  near: string;
  shield: string;
  boost: string;
  newRecord: string;
  /** Beschriftung der Rekordmarke, die Zahl hängt das Spiel an. */
  best: string;
};

export type FlugOptions = {
  /** Liefert die Texte in der gerade gewählten Sprache. */
  texts: () => FlugTexts;
  /** Wird bei einem neuen Rekord aufgerufen. Gibt zurück, ob der Rekord ins Nachrichtenfeld geschrieben wurde. */
  onRecord: (best: number) => boolean;
  /** Wird nach jedem Flug mit der geflogenen Strecke in Metern aufgerufen. */
  onFinish?: (metres: number) => void;
  /**
   * Vor der ersten Runde: true, sobald die Figur im Spielfeld steht und auf den Start wartet, false, wenn sie
   * wieder im Kabel der Seite verschwindet oder die Runde beginnt.
   */
  onFigure?: (waiting: boolean) => void;
  /** Spricht die Figur gerade? Dann bewegt sie den Mund. */
  talking?: () => boolean;
  /** Schrift für Texte im Spielfeld (CSS font-family). */
  font?: string;
  /** Ordner mit head_upper.webp und head_jaw.webp, mit Schrägstrich am Ende. */
  assets?: string;
};

export type FlugGame = {
  /** Räumt alles ab, was das Spiel angelegt hat. */
  destroy: () => void;
  /** Startet eine Runde. */
  start: () => void;
  /** Setzt die Texte des Ergebnisses neu, etwa nach einem Sprachwechsel. */
  relabel: () => void;
};

export function initFlug(els: FlugElements, opts: FlugOptions): FlugGame;
