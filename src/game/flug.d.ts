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
  again: string;
  /** Satz, der nach einem Rekord an das Urteil gehängt wird. */
  written: string;
  verdict: (metres: number) => string;
};

export type FlugOptions = {
  /** Liefert die Texte in der gerade gewählten Sprache. */
  texts: () => FlugTexts;
  /** Wird bei einem neuen Rekord aufgerufen. Gibt zurück, ob der Rekord ins Nachrichtenfeld geschrieben wurde. */
  onRecord: (best: number) => boolean;
};

export function initFlug(els: FlugElements, opts: FlugOptions): () => void;
