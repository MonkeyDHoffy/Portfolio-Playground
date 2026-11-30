export type WalkerElements = {
  /** Das schräge Laufband, auf dem die Figur steht. */
  band: HTMLElement;
  /** Der Header, an den die Figur beim Scrollen mit dem Kopf stößt. */
  header: () => Element | null;
  /** Die Bühne in „Über mich“ (kann fehlen, solange der Abschnitt noch lädt). */
  stage: () => Element | null;
};

export type WalkerOptions = {
  /** Ordner mit head_upper.webp, head_jaw.webp und body_*.png, mit Schrägstrich am Ende. */
  assets?: string;
};

export function initWalker(els: WalkerElements, opts?: WalkerOptions): () => void;
