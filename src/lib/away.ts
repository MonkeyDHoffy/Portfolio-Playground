/**
 * Markiert die großen Blöcke der Seite (Kinder von <main> und den Footer) mit .is-away, solange sie außerhalb des
 * Bildes liegen. global.css hält dann ihre Daueranimationen an: Was niemand sieht, soll auch nichts rechnen.
 * Sektionen laden nach, deshalb wird <main> beobachtet.
 */
export function watchAway(layer: HTMLElement): () => void {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-away', !e.isIntersecting);
  }, { rootMargin: '160px 0px' });
  const known = new WeakSet<Element>();
  const scan = () => {
    for (const el of layer.querySelectorAll(':scope > main > *, :scope > footer')) {
      if (known.has(el)) continue;
      known.add(el);
      io.observe(el);
    }
  };
  scan();
  const main = layer.querySelector(':scope > main');
  const mo = new MutationObserver(scan);
  if (main) mo.observe(main, { childList: true });
  return () => { io.disconnect(); mo.disconnect(); };
}
