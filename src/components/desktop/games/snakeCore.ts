// Snake im Monitor: die Spielregeln, ohne Zeichnen. Felder sind durchnummeriert (Zeile * Spalten + Spalte),
// die Schlange steht als Liste ihrer Felder da, Kopf zuerst.

/** Richtung: 0 rechts, 1 unten, 2 links, 3 oben */
export type Dir = 0 | 1 | 2 | 3;
export const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

export type SnakeState = {
  cols: number;
  rows: number;
  cells: number[];
  dir: Dir;
  /** Richtungswechsel, die noch anstehen (höchstens zwei) */
  queue: Dir[];
  food: number;
  /** Feld, das das Ende im letzten Schritt verlassen hat; -1, wenn die Schlange gewachsen ist */
  gone: number;
  eaten: number;
  dead: boolean;
};

function drop(s: SnakeState, rnd: () => number): number {
  const taken = new Set(s.cells), free: number[] = [];
  for (let i = 0; i < s.cols * s.rows; i++) if (!taken.has(i)) free.push(i);
  return free.length ? free[Math.floor(rnd() * free.length)] : -1;
}

export function createSnake(cols: number, rows: number, rnd: () => number = Math.random): SnakeState {
  const y = Math.floor(rows / 2), x = Math.max(2, Math.floor(cols / 3));
  const s: SnakeState = { cols, rows, cells: [0, 1, 2].map((i) => y * cols + x - i), dir: 0, queue: [], food: -1, gone: -1, eaten: 0, dead: false };
  s.food = drop(s, rnd);
  return s;
}

/** Richtungswechsel vormerken. Umkehren auf der Stelle geht nicht. */
export function turn(s: SnakeState, d: Dir) {
  const from = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
  if (s.queue.length >= 2 || d === from || (d + 2) % 4 === from) return;
  s.queue.push(d);
}

/** Sekunden je Schritt: Mit jedem Happen wird die Schlange etwas schneller. */
export const pace = (eaten: number) => Math.max(0.085, 0.15 - eaten * 0.0025);

/** Einen Schritt weiter. */
export function tickSnake(s: SnakeState, rnd: () => number = Math.random): 'eat' | 'dead' | null {
  if (s.dead) return null;
  if (s.queue.length) s.dir = s.queue.shift() as Dir;
  const head = s.cells[0], x = (head % s.cols) + DX[s.dir], y = Math.floor(head / s.cols) + DY[s.dir];
  const next = y * s.cols + x, eats = next === s.food;
  // Das Feld des Endes wird in diesem Schritt frei, außer die Schlange wächst
  const body = eats ? s.cells : s.cells.slice(0, -1);
  if (x < 0 || y < 0 || x >= s.cols || y >= s.rows || body.includes(next)) { s.dead = true; return 'dead'; }
  s.cells.unshift(next);
  if (eats) { s.gone = -1; s.eaten++; s.food = drop(s, rnd); return 'eat'; }
  s.gone = s.cells.pop() as number;
  return null;
}
