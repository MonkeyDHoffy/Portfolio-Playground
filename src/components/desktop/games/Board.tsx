import type { HTMLAttributes, ReactNode, RefObject } from 'react';
import { SayHead } from '../SayHead';

type Props = {
  /** Zeile über dem Feld: Spielstand */
  hud: ReactNode;
  /** letzter Satz der Figur. Erscheint nur dort, wo die Figur über dem Monitor steht (Handy, Tablet). */
  line: string;
  /** Tafel über dem Feld: Start, Pause, Ende. Fehlt sie, läuft das Spiel. */
  panel: ReactNode | null;
  label: string;
  fieldRef: RefObject<HTMLDivElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  field: HTMLAttributes<HTMLDivElement>;
};

/** Rahmen der Spiele im Monitor: Spielstand, Spielfeld mit Canvas und die Tafel für Start, Pause und Ende. */
export function Board({ hud, line, panel, label, fieldRef, canvasRef, field }: Props) {
  return (
    <div className="wgm">
      <div className="wgm-hud" aria-live="polite">{hud}</div>
      <div ref={fieldRef} className={`wgm-field${panel ? '' : ' is-live'}`} tabIndex={0} role="application" aria-label={label} {...field}>
        <canvas ref={canvasRef} aria-hidden />
        {panel && <div className="wgm-panel">{panel}</div>}
      </div>
      <div className="wgm-say" aria-hidden>
        <SayHead on={!!line} text={line} />
        {line && <p>{line}</p>}
      </div>
    </div>
  );
}
