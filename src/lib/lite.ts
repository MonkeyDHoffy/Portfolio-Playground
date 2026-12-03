/**
 * Schwache Geräte: Kommt die Seite beim Scrollen nicht mit, schaltet sie bis zum Neuladen auf eine sparsame Fassung
 * der teuersten Effekte. Gespeichert wird dazu nichts. Die Klasse .is-lite am <html> schaltet die Regeln in global.css
 * („Sparsame Fassung“), dazu fragen game/stage.js, fx/Spotlight.tsx und ui/EdgeGlow.tsx isLite().
 *
 * Gemessen wird nur beim Scrollen, und zwar der Abstand der Bilder in Abschnitten von 0,6 Sekunden. Liegt der Schnitt
 * dreimal hintereinander über 26 ms (unter etwa 38 Bildern je Sekunde), schaltet die Seite um. Ein einzelner Hänger
 * (Nachladen, Tab im Hintergrund) reicht dafür nicht: Jeder Abstand zählt höchstens mit 100 ms.
 *
 * Solange die sparsame Fassung läuft, zeigt ui/LiteNote.tsx unten eine Zeile mit dem Schalter „Volle Effekte“
 * (goFull). Zum Prüfen: ?lite=1 an der Adresse erzwingt die sparsame Fassung, ?lite=0 schaltet die Erkennung ab.
 */
const SLOW_MS = 26;       // mittlerer Abstand der Bilder, ab dem ein Abschnitt als ruckelnd gilt
const CAP_MS = 100;       // mehr zählt ein einzelner Abstand nicht: Ein Hänger allein macht keinen Abschnitt ruckelnd
const SPAN_MS = 600;      // Länge eines Abschnitts
const SLOW_SPANS = 3;     // so viele ruckelnde Abschnitte hintereinander schalten um
const WARMUP_MS = 4000;   // direkt nach dem Laden ruckelt jede Seite

let lite = false;
let fixed = false;        // ?lite=0 oder „Volle Effekte“: Die Erkennung ist abgeschaltet
const subs = new Set<() => void>();

export const isLite = () => lite;

/** Meldet sich bei jedem Wechsel: sparsame Fassung an oder wieder aus. Gibt die Abmeldung zurück. */
export function onLite(fn: () => void): () => void {
  subs.add(fn);
  return () => { subs.delete(fn); };
}

/** Auf die sparsame Fassung schalten. Gilt, bis die Seite neu geladen wird oder der Besucher sie abwählt. */
export function goLite() {
  if (lite || fixed) return;
  lite = true;
  document.documentElement.classList.add('is-lite');
  subs.forEach((fn) => fn());
}

/** Der Besucher will die volle Fassung: zurückschalten, und die Erkennung bleibt bis zum Neuladen aus (wie ?lite=0). */
export function goFull() {
  fixed = true;
  if (!lite) return;
  lite = false;
  document.documentElement.classList.remove('is-lite');
  subs.forEach((fn) => fn());
}

export function watchLite(): () => void {
  const asked = new URLSearchParams(window.location.search).get('lite');
  if (asked === '0') { fixed = true; return () => {}; }
  if (asked === '1') { goLite(); return () => {}; }

  const born = performance.now();
  let raf = 0, prev = 0, lastScroll = 0;
  let sum = 0, n = 0, span = 0, slow = 0;
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener('scroll', onScroll);
  };
  const tick = (now: number) => {
    raf = 0;
    // Gemessen wird nur, solange gescrollt wird: Im Leerlauf soll hier kein Bild bestellt werden
    if (now - lastScroll > 200) { prev = 0; return; }
    const gap = prev ? now - prev : 0;
    if (gap > 0 && now - born > WARMUP_MS) {
      sum += Math.min(gap, CAP_MS);
      span += gap;
      n++;
      if (span >= SPAN_MS) {
        slow = sum / n > SLOW_MS ? slow + 1 : 0;
        sum = 0; n = 0; span = 0;
        if (slow >= SLOW_SPANS) { stop(); goLite(); return; }
      }
    }
    prev = now;
    raf = requestAnimationFrame(tick);
  };
  function onScroll() {
    lastScroll = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  const off = onLite(stop);
  return () => { stop(); off(); };
}
