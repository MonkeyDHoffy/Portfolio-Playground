import type { ReactNode } from 'react';
import type { OsIconKey } from '../../data/desktop';

// Symbole des Desktops im Monitor: Linien auf einem 24er Raster, eine Strichstärke, Farbe kommt vom Text.

const DOC = 'M7.5 3.5h6.2L18 7.8V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5z';
const FOLD = 'M13.5 3.6V8H18';
const FRAME = 'M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z';

const SHAPES: Record<OsIconKey, ReactNode> = {
  folder: <path d="M3 7.5a2 2 0 0 1 2-2h4.3l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  text: <><path d={DOC} /><path d={FOLD} /><path d="M9 12h6M9 15.5h4.5" /></>,
  video: <><path d={FRAME} /><path d="M10.4 9.4v5.2l4.4-2.6z" /></>,
  image: <><path d={FRAME} /><circle cx="8.6" cy="10" r="1.5" /><path d="M4 17l4.8-4.2 3.4 3 3-2.6L20 17.5" /></>,
  link: <><path d="M10.5 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5v-4" /><path d="M14 4.5h5.5V10M19.5 4.5 11.5 12.5" /></>,
  json: <><path d="M9 4.5c-2 0-2.6 1-2.6 2.5v2.4c0 1.3-.6 2.1-2 2.6 1.4.5 2 1.3 2 2.6V17c0 1.5.6 2.5 2.6 2.5" /><path d="M15 4.5c2 0 2.6 1 2.6 2.5v2.4c0 1.3.6 2.1 2 2.6-1.4.5-2 1.3-2 2.6V17c0 1.5-.6 2.5-2.6 2.5" /></>,
  pdf: <><path d={DOC} /><path d={FOLD} /><path d="M12 10.8v5.4M9.6 14l2.4 2.4 2.4-2.4" /></>,
  terminal: <><path d="M5 4.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z" /><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17" /></>,
  trash: <><path d="M4.5 7h15M9.5 7V5.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" /><path d="M6.5 7l.8 11.1a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7M10 10.5v5.5M14 10.5v5.5" /></>,
  card: <><path d={FRAME} /><path d="M3 9.5h18M6.5 13h4.5v3H6.5z" /></>,
  mail: <><path d={FRAME} /><path d="M3.6 7.4 12 13.5l8.4-6.1" /></>,
  home: <><path d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" /></>,
  trophy: <><path d="M8 4.5h8v4.8a4 4 0 0 1-8 0z" /><path d="M8 6.3H5.4v1.2A2.9 2.9 0 0 0 8.2 10.4M16 6.3h2.6v1.2a2.9 2.9 0 0 1-2.8 2.9" /><path d="M12 13.3v3.2M9.3 19.5h5.4M10.2 16.5h3.6v3h-3.6z" /></>,
  lock: <><path d="M7.5 10.8h9A1.5 1.5 0 0 1 18 12.3v5.7a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18v-5.7a1.5 1.5 0 0 1 1.5-1.5z" /><path d="M8.8 10.8V8.2a3.2 3.2 0 0 1 6.4 0v2.6M12 14.4v1.8" /></>,
  check: <path d="M5.5 12.6l4.2 4.2 8.8-9.3" />,
  slides: <><path d="M3.5 5h17M5 5v9.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V5" /><path d="M12 16v3.5M8.5 20l3.5-2 3.5 2M9 12.5V11M12 12.5V8.5M15 12.5V10" /></>,
  // GitHub-Zeichen als Linie (Feather Icons, MIT-Lizenz)
  github: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />,
  game: <><path d="M7.5 7.5h9a4.5 4.5 0 0 1 4.4 5.3l-.6 3.4a2.2 2.2 0 0 1-3.9 1L14.8 15H9.2l-1.6 2.2a2.2 2.2 0 0 1-3.9-1l-.6-3.4a4.5 4.5 0 0 1 4.4-5.3z" /><path d="M8.2 10v2.8M6.8 11.4h2.8M15.3 10.6h.01M17 12.2h.01" /></>,
};

export function OsIcon({ icon, size = 20 }: { icon: OsIconKey; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {SHAPES[icon]}
    </svg>
  );
}
