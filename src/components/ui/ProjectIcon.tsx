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
      {icon === 'skills' && (
        <>
          <path d="M7 42L28 21" strokeWidth={5} />
          <path d="M35 4l2.6 6.4L44 13l-6.4 2.6L35 22l-2.6-6.4L26 13l6.4-2.6z" {...soft} />
          <path d="M13 9v6M10 12h6M40 30v6M37 33h6" />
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
      {icon === 'leads' && (
        <>
          <circle cx="24" cy="24" r="16" {...soft} />
          <circle cx="24" cy="24" r="6.5" />
          <path d="M24 3v8M24 37v8M3 24h8M37 24h8" />
        </>
      )}
      {icon === 'lab' && (
        <>
          <path d="M12 30h24l3.6 6.6A4.3 4.3 0 0 1 35.8 43H12.2a4.3 4.3 0 0 1-3.8-6.4z" {...soft} />
          <path d="M19 5v12L8.4 36.6A4.3 4.3 0 0 0 12.2 43h23.6a4.3 4.3 0 0 0 3.8-6.4L29 17V5M15.5 5h17" />
          <circle cx="20.5" cy="36.5" r="1.4" fill={color} />
          <circle cx="28" cy="35" r="0.9" fill={color} />
          <circle cx="37.5" cy="12" r="2.4" />
          <circle cx="41.5" cy="4.5" r="1.1" fill={color} />
        </>
      )}
    </svg>
  );
}
