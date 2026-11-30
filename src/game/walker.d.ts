export type WalkerOptions = {
  /** Ordner mit head_upper.webp und head_jaw.webp, mit Schrägstrich am Ende. */
  assets?: string;
};

export function initWalker(canvas: HTMLCanvasElement, opts?: WalkerOptions): () => void;
