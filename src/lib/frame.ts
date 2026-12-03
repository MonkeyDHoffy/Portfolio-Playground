/**
 * Ein gemeinsamer Takt je Bild: Erst messen alle, dann schreiben alle. Wer im selben Bild erst schreibt und dann
 * misst, zwingt den Browser, die Styles mittendrin neu zu rechnen. Über mehrere Bauteile hinweg summiert sich das
 * beim Scrollen und bei jeder Mausbewegung.
 */
const reads = new Map<unknown, () => void>();
const writes: Array<() => void> = [];
let raf = 0;

function flush() {
  raf = 0;
  const jobs = [...reads.values()];
  reads.clear();
  for (const job of jobs) job();
  const out = writes.splice(0);
  for (const job of out) job();
}

/** Im nächsten Bild messen. Derselbe Schlüssel läuft je Bild nur einmal, auch wenn er mehrfach angemeldet wird. */
export function measureNext(key: unknown, job: () => void) {
  reads.set(key, job);
  if (!raf) raf = requestAnimationFrame(flush);
}

/** Im selben Bild schreiben, nachdem alle gemessen haben. Nur aus einem Messauftrag heraus aufrufen. */
export function mutate(job: () => void) {
  writes.push(job);
}
