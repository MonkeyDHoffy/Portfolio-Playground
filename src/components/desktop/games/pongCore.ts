// Pong gegen die Figur: die Spielregeln, ohne Zeichnen. Einheiten: Die kurze Seite des Felds ist 100 lang, die lange
// Seite (zwischen den Schlägern) `long`. Die Figur spielt am Anfang der langen Seite, der Besucher an ihrem Ende.

export const PONG = {
  edge: 6,        // Abstand der Schläger vom Feldrand
  half: 11,       // halbe Länge eines Schlägers
  thick: 2.4,
  ball: 1.7,      // Radius
  speed: 86,      // Tempo beim Aufschlag, Einheiten je Sekunde
  gain: 1.09,     // jeder Schlag macht den Ball schneller
  top: 168,
  goal: 5,
  serve: 0.9,     // Sekunden Pause vor dem Aufschlag
  keys: 135,      // Tempo des Schlägers mit den Pfeiltasten
  spread: 0.9,    // größter Abprallwinkel am Schlägerende (Bogenmaß)
  // Die Figur: begrenztes Tempo, reagiert erst, wenn der Ball so nah an ihrer Linie ist, und zielt mit einem Fehler,
  // der bei jedem Schlag des Besuchers neu fällt. Langsame Bälle holt sie, schnelle und weit außen gespielte nicht.
  figSpeed: 50,
  figSees: 55,
  figError: 8,
};

export type PongEvent = 'hitFig' | 'hitYou' | 'pointFig' | 'pointYou' | 'winFig' | 'winYou';
export type PongState = {
  long: number;
  ball: { l: number; c: number; vl: number; vc: number; speed: number };
  /** Mitte der Schläger auf der kurzen Seite */
  fig: number;
  you: number;
  err: number;
  score: { fig: number; you: number };
  /** Sekunden bis zum Aufschlag; solange liegt der Ball in der Mitte */
  wait: number;
  /** Richtung des nächsten Aufschlags: -1 zur Figur, 1 zum Besucher */
  to: -1 | 1;
  rally: number;
  over: boolean;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function createPong(long: number): PongState {
  return {
    long, ball: { l: long / 2, c: 50, vl: 0, vc: 0, speed: PONG.speed },
    fig: 50, you: 50, err: 0, score: { fig: 0, you: 0 }, wait: PONG.serve, to: -1, rally: 0, over: false,
  };
}

/** Feld hat eine neue Form: Der Ball behält seinen Platz im Verhältnis. */
export function resizePong(s: PongState, long: number) {
  s.ball.l *= long / s.long;
  s.long = long;
}

/** Wo der Ball die Linie der Figur kreuzt, Banden eingerechnet. */
function landing(s: PongState): number {
  const b = s.ball, lo = PONG.ball, hi = 100 - PONG.ball, span = hi - lo;
  const c = b.c + b.vc * ((b.l - PONG.edge) / -b.vl) - lo;
  const m = ((c % (2 * span)) + 2 * span) % (2 * span);
  return lo + (m > span ? 2 * span - m : m);
}

/**
 * Einen Schritt rechnen. `want` ist die gewünschte Mitte des Besucher-Schlägers (Zeiger) oder null,
 * `keys` die Richtung der Pfeiltasten (-1, 0, 1). Gibt zurück, was in diesem Schritt passiert ist.
 */
export function stepPong(s: PongState, dt: number, want: number | null, keys: number, rnd: () => number = Math.random): PongEvent | null {
  if (s.over) return null;
  const P = PONG, b = s.ball, lim = [P.half, 100 - P.half] as const;
  if (want !== null) s.you = clamp(want, lim[0], lim[1]);
  if (keys) s.you = clamp(s.you + keys * P.keys * dt, lim[0], lim[1]);

  if (s.wait > 0) {
    s.wait -= dt;
    s.fig += clamp(50 - s.fig, -P.figSpeed * dt, P.figSpeed * dt);
    if (s.wait <= 0) {
      const a = (rnd() - 0.5) * 0.7;
      b.speed = P.speed;
      b.vl = s.to * b.speed * Math.cos(a);
      b.vc = b.speed * Math.sin(a);
      s.err = (rnd() - 0.5) * 2 * P.figError;
    }
    return null;
  }

  const goal = b.vl < 0 && b.l < P.edge + P.figSees ? landing(s) + s.err : 50 + (b.c - 50) * 0.3;
  s.fig = clamp(s.fig + clamp(goal - s.fig, -P.figSpeed * dt, P.figSpeed * dt), lim[0], lim[1]);

  const was = b.l;
  b.l += b.vl * dt;
  b.c += b.vc * dt;
  if (b.c < P.ball) { b.c = 2 * P.ball - b.c; b.vc = -b.vc; }
  if (b.c > 100 - P.ball) { b.c = 2 * (100 - P.ball) - b.c; b.vc = -b.vc; }

  // Schläger: Der Ball prallt je nach Treffpunkt steiler oder flacher ab
  const hit = (side: -1 | 1, pad: number): boolean => {
    const plane = side < 0 ? P.edge + P.thick / 2 + P.ball : s.long - P.edge - P.thick / 2 - P.ball;
    const crossed = side < 0 ? was >= plane && b.l < plane : was <= plane && b.l > plane;
    if (!crossed || Math.abs(b.c - pad) > P.half + P.ball) return false;
    const a = clamp((b.c - pad) / (P.half + P.ball), -1, 1) * P.spread;
    b.speed = Math.min(P.top, b.speed * P.gain);
    b.l = plane;
    b.vl = -side * b.speed * Math.cos(a);
    b.vc = b.speed * Math.sin(a);
    s.rally++;
    return true;
  };
  if (b.vl < 0 && hit(-1, s.fig)) return 'hitFig';
  if (b.vl > 0 && hit(1, s.you)) { s.err = (rnd() - 0.5) * 2 * P.figError; return 'hitYou'; }

  const out = b.l < -4 * P.ball ? 'you' : b.l > s.long + 4 * P.ball ? 'fig' : null;
  if (!out) return null;
  s.score[out]++;
  s.rally = 0;
  s.to = out === 'fig' ? -1 : 1;          // Aufschlag zu dem, der den Punkt gemacht hat
  b.l = s.long / 2; b.c = 50; b.vl = 0; b.vc = 0;
  s.wait = P.serve;
  if (s.score[out] >= P.goal) { s.over = true; return out === 'fig' ? 'winFig' : 'winYou'; }
  return out === 'fig' ? 'pointFig' : 'pointYou';
}
