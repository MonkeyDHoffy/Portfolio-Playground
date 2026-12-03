import { useEffect, useRef, type CSSProperties, type ElementType } from 'react';
import { measureNext, mutate } from '../../lib/frame';

type ReactiveHeadingProps = {
  as?: ElementType;
  text: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

/** Abstand in Pixeln, in dem Buchstaben auf den Cursor reagieren (wie auf second.hoffja.de). */
const RADIUS = 120;

/**
 * Überschrift im Stil von second.hoffja.de: Buchstaben nahe am Cursor werden
 * orange und blenden langsam wieder aus. Auf Touch-Geräten bleibt sie weiß.
 */
export function ReactiveHeading({ as: Tag = 'h2', text, className, style, id }: ReactiveHeadingProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const head = ref.current;
    if (!head) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const chars = Array.from(head.querySelectorAll<HTMLSpanElement>('.ch'));
    let x = 0;
    let y = 0;
    let lit = false;
    // Erst mit der ersten echten Mausbewegung gibt es einen Cursor, auf den die Buchstaben reagieren können
    let seen = false;

    // Erst alle Buchstaben messen, dann alle Klassen setzen (lib/frame)
    const react = () => {
      const r = head.getBoundingClientRect();
      const close = x > r.left - RADIUS && x < r.right + RADIUS && y > r.top - RADIUS && y < r.bottom + RADIUS;
      if (!close) {
        if (lit) mutate(() => chars.forEach((c) => c.classList.remove('is-near')));
        lit = false;
        return;
      }
      lit = true;
      const near = chars.map((c) => {
        const b = c.getBoundingClientRect();
        const dx = b.left + b.width / 2 - x;
        const dy = b.top + b.height / 2 - y;
        return dx * dx + dy * dy < RADIUS * RADIUS;
      });
      mutate(() => chars.forEach((c, i) => c.classList.toggle('is-near', near[i])));
    };
    const queue = () => {
      if (seen) measureNext(react, react);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      seen = true;
      x = e.clientX;
      y = e.clientY;
      queue();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', queue);
    };
  }, [text]);

  const words = text.split(' ');
  return (
    <Tag ref={ref} id={id} className={`reactive-heading${className ? ` ${className}` : ''}`} style={style} aria-label={text}>
      {words.map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className="wd" aria-hidden="true">
            {Array.from(word).map((ch, j) => (
              <span key={j} className="ch">{ch}</span>
            ))}
          </span>
        </span>
      ))}
    </Tag>
  );
}
