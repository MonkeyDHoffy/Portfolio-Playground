/**
 * Für Zeichenflächen, die nur bei Bedarf gezeichnet werden und sonst stillstehen (kein Dauer-Takt).
 *
 * Verliert der Browser seinen Zeichenkontext, leert er jedes Canvas. Auf dem Handy passiert das etwa nach einer Pause
 * im Hintergrund. Flächen im Dauer-Takt füllen sich danach von selbst, eine stehende bliebe leer, bis die Seite neu
 * geladen wird. Deshalb hier neu zeichnen: sobald der Browser den Kontext wiederhat (contextrestored) und sobald die
 * Seite wieder sichtbar wird. `paint` muss sich beliebig oft aufrufen lassen.
 *
 * @returns Aufräumen, für den Rückgabewert eines Effekts
 */
export function keepPainted(canvas: HTMLCanvasElement, paint: () => void): () => void {
  const shown = () => { if (!document.hidden) paint(); };
  canvas.addEventListener('contextrestored', paint);
  document.addEventListener('visibilitychange', shown);
  window.addEventListener('pageshow', shown);
  return () => {
    canvas.removeEventListener('contextrestored', paint);
    document.removeEventListener('visibilitychange', shown);
    window.removeEventListener('pageshow', shown);
  };
}
