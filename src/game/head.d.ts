/** Kopf der Wackelkopf-Figur (head.js): Foto in zwei Teilen, Augen und Brauen gezeichnet. */
export type Head = {
  state: {
    /** Ziel der Mundöffnung, 0 bis 1. */
    target: number;
    open: number;
    look: { x: number; y: number };
  };
  /** Einen Schritt weiterrechnen. bounce drückt die Pupillen nach unten (Gehen), sonst 0. */
  update: (dt: number, bounce: number) => void;
  /** Kopf anstupsen: Er wackelt nach, die Brauen gehen hoch. */
  nudge: (strength: number) => void;
  /** Beide Bilder sind geladen. */
  ready: () => boolean;
  /** Kopf zeichnen: (cx, chinY) = Kinn, height = Kopfhöhe in den Einheiten des Canvas. */
  draw: (ctx: CanvasRenderingContext2D, cx: number, chinY: number, height: number) => void;
};

/** @param assets Ordner mit head_upper.webp und head_jaw.webp, mit Schrägstrich am Ende. */
export function createHead(assets: string): Head;
