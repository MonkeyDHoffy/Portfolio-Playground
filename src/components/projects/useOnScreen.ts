import { useEffect, useState, type RefObject } from 'react';

/** true, solange das Element zu sehen ist. Damit laufen die gezeichneten Szenen der Projektkarten nur im Bild. */
export function useOnScreen(ref: RefObject<Element>) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on;
}
