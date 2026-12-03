/**
 * Wo das Spotlight gerade steht (Fensterkoordinaten). fx/Spotlight.tsx schreibt, wer auf das Licht reagiert,
 * liest hier und lässt sich bei jeder Bewegung wecken. So muss niemand je Bild im Layout nachsehen.
 */
export const spot = { x: -400, y: -400 };

const listeners = new Set<() => void>();

/** Bei jeder Bewegung des Lichts rufen. Liefert die Funktion zum Abmelden. */
export function onSpotMove(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function emitSpotMove() {
  listeners.forEach((fn) => fn());
}
