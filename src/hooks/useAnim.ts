import { useEffect, useState, type RefObject } from 'react';

/**
 * Returns `true` once the referenced element has entered the viewport.
 * Disconnects the observer after the first intersection — fires exactly once per mount.
 */
export function useInViewOnce<T extends HTMLElement>(
  ref: RefObject<T>,
  opts: { rootMargin?: string; threshold?: number } = {}
) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          obs.disconnect();
        }
      },
      { rootMargin: opts.rootMargin || '-10% 0px -10% 0px', threshold: opts.threshold ?? 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, seen, opts.rootMargin, opts.threshold]);
  return seen;
}

/**
 * Returns `true` while the referenced element intersects the viewport.
 * Toggles on every intersection change — unlike `useInViewOnce`, this fires repeatedly.
 * Starts as `true` to avoid a paused-animation flash on initial mount.
 */
export function useInView<T extends HTMLElement>(ref: RefObject<T>): boolean {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
}

/** Auto-reveal: fades in sections/articles/headings when scrolled into view. */
export function useAutoScrollReveal<T extends HTMLElement>(rootRef: RefObject<T>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(
      root.querySelectorAll<HTMLElement>('section, article, h1, h2, h3, .reveal')
    );
    const ease = 'cubic-bezier(.22,.9,.3,1)';
    targets.forEach((el) => {
      if (el.dataset.revealInit) return;
      el.dataset.revealInit = '1';
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity 600ms ${ease}, transform 600ms ${ease}`;
      el.style.willChange = 'opacity, transform';
    });
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = (i % 4) * 60;
            setTimeout(() => {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }, delay);
            // Ist das Einblenden vorbei, gibt das Element seine eigene Ebene im Browser wieder frei. Die Transformation
            // bleibt stehen: Sie hält die Stapelreihenfolge, wie sie ist.
            setTimeout(() => { el.style.willChange = ''; }, delay + 750);
            obs.unobserve(el);
          }
        });
      },
      { rootMargin: '-8% 0px -8% 0px', threshold: 0.08 }
    );
    targets.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [rootRef]);
}
