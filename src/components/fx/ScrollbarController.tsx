import { useEffect } from 'react';

// Scrollbar ist einfarbig Tangerine (global.css). Hier nur noch der Glow,
// der bei schnellem Scrollen stärker wird: zwei Stufen als Attribut data-sb am <html>.
export function ScrollbarController() {
  useEffect(() => {
    // Auf Touch-Geräten liegt die Scrollleiste über dem Inhalt und hat kein eigenes Aussehen
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const root = document.documentElement;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let level = 0;
    let raf = 0;
    let calm = 0;

    const set = (next: number) => {
      if (next === level) return;
      level = next;
      if (next) root.dataset.sb = String(next); else delete root.dataset.sb;
    };
    const update = () => {
      raf = 0;
      const now = performance.now();
      const velocity = Math.abs(window.scrollY - lastY) / Math.max(16, now - lastTime); // px je ms
      lastY = window.scrollY;
      lastTime = now;
      set(velocity > 0.36 ? 2 : velocity > 0.12 ? 1 : 0);
      window.clearTimeout(calm);
      calm = window.setTimeout(() => set(0), 180);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(calm);
      if (raf) cancelAnimationFrame(raf);
      delete root.dataset.sb;
    };
  }, []);

  return null;
}
