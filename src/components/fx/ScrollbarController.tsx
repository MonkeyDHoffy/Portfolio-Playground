import { useEffect } from 'react';

// Scrollbar ist einfarbig Tangerine (global.css). Hier nur noch der Glow,
// der bei schnellem Scrollen stärker wird.
export function ScrollbarController() {
  useEffect(() => {
    let lastY = window.scrollY;
    let lastTime = performance.now();

    const updateScrollbar = () => {
      const now = performance.now();
      const dy = window.scrollY - lastY;
      const dt = Math.max(16, now - lastTime);
      const velocity = dy / dt;
      const glow = Math.max(0.16, Math.min(0.8, 0.16 + Math.abs(velocity) * 1.35));
      document.documentElement.style.setProperty('--scrollbar-glow', String(glow));
      lastY = window.scrollY;
      lastTime = now;
    };

    updateScrollbar();
    window.addEventListener('scroll', updateScrollbar, { passive: true });
    window.addEventListener('resize', updateScrollbar);
    return () => {
      window.removeEventListener('scroll', updateScrollbar);
      window.removeEventListener('resize', updateScrollbar);
    };
  }, []);

  return null;
}
