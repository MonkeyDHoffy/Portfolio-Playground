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
  /**
   * Für Bühnen, die Mund, Neigung und Pupillen selbst führen (das Spiel): Werte übernehmen, Brauen und Lidschlag
   * laufen weiter. tilt im Bogenmaß, eyes = Auslenkung der Pupillen von -1 bis 1 je Achse, wait = Zeit, die für die
   * Pause bis zum nächsten Lidschlag zählt (sonst dt).
   */
  drive: (dt: number, open: number, tilt: number, eyes: { x: number; y: number }[], wait?: number) => void;
  /** Bewegt sich am Kopf gerade sichtbar etwas (Brauen, Mund, Lidschlag)? */
  busy: () => boolean;
  /** Kopf anstupsen: Er wackelt nach, die Brauen gehen hoch. Mit 0 heben sich nur die Brauen. */
  nudge: (strength: number) => void;
  /** Beide Bilder sind geladen. */
  ready: () => boolean;
  /** Kopf zeichnen: (cx, chinY) = Kinn, height = Kopfhöhe in den Einheiten des Canvas, helmet = mit Bauhelm. */
  draw: (ctx: CanvasRenderingContext2D, cx: number, chinY: number, height: number, helmet?: boolean) => void;
};

/** @param assets Ordner mit head_upper.webp und head_jaw.webp, mit Schrägstrich am Ende. */
export function createHead(assets: string): Head;
