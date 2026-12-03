/**
 * „Weniger Bewegung“ (prefers-reduced-motion: reduce). Auf Windows ist das oft gar kein Wunsch des Besuchers, sondern
 * eine Leistungseinstellung älterer oder verwalteter Rechner („Animationen in Windows anzeigen“ aus).
 *
 * Deshalb stellt die Seite dann nur ruhig, was große Flächen von selbst bewegt:
 *   – Laufbänder (Band unter dem Hero, Stimmen),
 *   – Einflüge von der Seite (Buttons im Hero),
 *   – die Fahrt beim Scrollen (Sprünge in die Seite gehen direkt ans Ziel),
 *   – das Wackeln und Aufblitzen des Spielfelds im Minispiel.
 * Figur, Kabel, Monitor und alle kleinen Übergänge laufen wie sonst.
 *
 * Wer einen neuen Effekt baut, der in diese Liste gehört, fragt calmMotion() oder schreibt die Regel in den Block
 * „Weniger Bewegung“ in styles/global.css. Alles andere braucht keine Abfrage.
 */
export const calmMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
