import type { ProjectIconKey } from '../../data/projects';

/** Symbole für Projekte ohne Screenshot, gezeichnet auf einem 48er Raster. */
export function ProjectIcon({ icon, color }: { icon: ProjectIconKey; color: string }) {
  const soft = { fill: color, fillOpacity: 0.22 };
  return (
    <svg
      viewBox="0 0 48 48" aria-hidden
      style={{ width: '44%', height: 'auto', display: 'block' }}
      fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"
    >
      {icon === 'checks' && (
        <>
          <circle cx="20" cy="20" r="12.5" {...soft} />
          <path d="M14 20.5l4.5 4.5 8-9.5" />
          <path d="M29.5 29.5L42 42" strokeWidth={6} />
        </>
      )}
      {icon === 'workflows' && (
        <>
          <path d="M17 24h7V12h8M24 24v12h8" />
          <rect x="4" y="17" width="13" height="14" rx="3" {...soft} />
          <rect x="32" y="5" width="13" height="14" rx="3" {...soft} />
          <rect x="32" y="29" width="13" height="14" rx="3" {...soft} />
        </>
      )}
      {icon === 'gastro' && (
        <>
          <path d="M8 17h24v10a11 11 0 0 1-11 11h-2A11 11 0 0 1 8 27z" {...soft} />
          <path d="M32 20h3.5a5 5 0 0 1 0 10H31" />
          <path d="M5 43h30M15 5c-2 3 2 4 0 7M23 5c-2 3 2 4 0 7" />
        </>
      )}
      {icon === 'acorns' && (
        <>
          <path d="M11 23h26c0 11-6 19-13 22-7-3-13-11-13-22z" {...soft} />
          <path d="M8 23a16 12 0 0 1 32 0z" fill={color} fillOpacity={0.5} />
          <path d="M24 11l2.5-7" />
        </>
      )}
      {icon === 'bluff' && (
        <>
          <rect x="5" y="19" width="38" height="24" rx="3" {...soft} />
          <path d="M5 17.5L40 7l1.8 6.2L6.8 23.7z" {...soft} />
          <path d="M14 15l4 5.5M24 12l4 5.5M34 9l4 5.5M12 31h24M12 37h14" />
        </>
      )}
      {icon === 'brainfood' && (
        <>
          <path d="M24 5a13.5 13.5 0 0 1 8 24.4V34H16v-4.6A13.5 13.5 0 0 1 24 5z" {...soft} />
          <path d="M17 39h14M20 44h8M20 20l4 4 4-4M24 24v10" />
        </>
      )}
      {icon === 'games' && (
        <>
          <path d="M14 14h20a10 10 0 0 1 9.8 8l2 10.5a5.5 5.5 0 0 1-9.9 4L32 31H16l-3.9 5.5a5.5 5.5 0 0 1-9.9-4l2-10.5A10 10 0 0 1 14 14z" {...soft} />
          <path d="M16 18.5v7M12.5 22h7M30 24.5h.1M34.5 20h.1" />
        </>
      )}
    </svg>
  );
}
