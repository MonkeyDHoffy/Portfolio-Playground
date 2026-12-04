import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { useLang } from '../../../i18n/LanguageContext';
import { Board } from './Board';
import { INK, clamp, fit, hold, keyDir, pill, runLoop, type GameProps, type Phase, type View } from './loop';
import { createSnake, pace, tickSnake, turn, type Dir, type SnakeState } from './snakeCore';
import { snakeLines } from './lines';
import { keepPainted } from '../../../lib/repaint';

const BEST_KEY = 'jh.snake';
const readBest = () => { try { return Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
const writeBest = (n: number) => { try { window.localStorage.setItem(BEST_KEY, String(n)); } catch { /* privater Modus: Rekord gilt nur für diesen Besuch */ } };

/**
 * Raster, das das Spielfeld möglichst ganz füllt: Felder um die 13 je kurzer Seite, zwischen 16 und 34 px groß.
 * Gewählt wird die Spaltenzahl, bei der am Rand am wenigsten übrig bleibt.
 */
function grid(w: number, h: number): [number, number] {
  const want = clamp(Math.min(w, h) / 13, 16, 34);
  let best: [number, number] = [8, 8], cost = Infinity;
  for (let cols = Math.max(8, Math.ceil(w / 34)); cols <= Math.max(8, Math.floor(w / 16)); cols++) {
    const rows = Math.max(8, Math.round(h / (w / cols))), cell = Math.min(w / cols, h / rows);
    const c = (w - cell * cols) + (h - cell * rows) + Math.abs(cell - want) * 2.5;
    if (c < cost) { cost = c; best = [cols, rows]; }
  }
  return best;
}

/**
 * Verstecktes Snake (Papierkorb oder Befehl „snake“ im Terminal). Die Schlange ist das Ladekabel der Seite und
 * sammelt Module. Gelenkt wird mit Pfeiltasten oder WASD, am Handy mit Wischen.
 */
export function Snake({ say, active }: GameProps) {
  const { t, lang } = useLang();
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<SnakeState | null>(null);
  const view = useRef<View>({ w: 0, h: 0, dpr: 1 });
  const clock = useRef({ acc: 0, t: 0 });
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [eaten, setEaten] = useState(0);
  const [best, setBest] = useState(readBest);
  const [line, setLine] = useState('');
  const langRef = useRef(lang);
  langRef.current = lang;
  const bestRef = useRef(best);
  bestRef.current = best;

  const tell = useCallback((text: string) => { setLine(text); say(text); }, [say]);

  const fresh = useCallback(() => {
    const { w, h } = view.current;
    const [cols, rows] = grid(w, h);
    game.current = createSnake(cols, rows);
    clock.current = { acc: 0, t: 0 };
  }, []);

  const draw = useCallback(() => {
    const c = canvasRef.current, g = c?.getContext('2d'), s = game.current;
    if (!c || !g || !s) return;
    const { w, h, dpr } = view.current, cell = Math.min(w / s.cols, h / s.rows);
    const ox = (w - cell * s.cols) / 2, oy = (h - cell * s.rows) / 2;
    const mid = (i: number): [number, number] => [ox + ((i % s.cols) + 0.5) * cell, oy + (Math.floor(i / s.cols) + 0.5) * cell];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    // Raster und Rand
    g.fillStyle = 'rgba(244, 247, 245, 0.07)';
    for (let i = 0; i < s.cols * s.rows; i++) { const [x, y] = mid(i); g.fillRect(x - 0.75, y - 0.75, 1.5, 1.5); }
    // Eigener Rand nur, wenn das Raster sichtbar kleiner ist als das Feld (nach einer Größenänderung mitten im Spiel)
    if (ox > 3 || oy > 3) {
      g.strokeStyle = 'rgba(244, 247, 245, 0.14)';
      g.lineWidth = 1;
      g.strokeRect(ox + 0.5, oy + 0.5, cell * s.cols - 1, cell * s.rows - 1);
    }
    // Modul
    if (s.food >= 0) {
      const [fx, fy] = mid(s.food), pulse = Math.sin(clock.current.t * 5) * 1.2;
      g.fillStyle = INK.emerald;
      g.shadowColor = INK.emerald; g.shadowBlur = 10;
      g.beginPath(); g.arc(fx, fy, cell * 0.24, 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(16, 185, 129, 0.5)';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(fx, fy, cell * 0.36 + pulse, 0, Math.PI * 2); g.stroke();
    }
    // Kabel: gleitet zwischen zwei Schritten weiter, statt von Feld zu Feld zu springen
    const a = s.dead ? 1 : Math.min(1, clock.current.acc / pace(s.eaten));
    const lerp = (p: [number, number], q: [number, number]): [number, number] => [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a];
    const n = s.cells.length, head = lerp(mid(s.cells[1]), mid(s.cells[0]));
    const pts: [number, number][] = [head, ...s.cells.slice(1).map(mid)];
    if (s.gone >= 0) pts.push(lerp(mid(s.gone), mid(s.cells[n - 1])));
    const trace = () => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = INK.cable; g.lineWidth = cell * 0.62;
    trace(); g.stroke();
    g.strokeStyle = s.dead ? 'rgba(244, 247, 245, 0.28)' : INK.tangerine;
    g.lineWidth = cell * 0.26;
    if (!s.dead) { g.shadowColor = INK.tangerine; g.shadowBlur = 9; }
    trace(); g.stroke();
    g.shadowBlur = 0;
    // Stecker am Kopf, zeigt in Fahrtrichtung
    g.save();
    g.translate(head[0], head[1]);
    g.rotate((s.dir * Math.PI) / 2);
    g.fillStyle = INK.cable;
    g.strokeStyle = 'rgba(244, 247, 245, 0.35)';
    g.lineWidth = 1;
    pill(g, -cell * 0.42, -cell * 0.38, cell * 0.84, cell * 0.76, cell * 0.16); g.fill(); g.stroke();
    g.fillStyle = s.dead ? 'rgba(244, 247, 245, 0.4)' : INK.tangerine;
    g.fillRect(cell * 0.12, -cell * 0.22, cell * 0.14, cell * 0.44);
    g.restore();
  }, []);

  useEffect(() => {
    const field = fieldRef.current, canvas = canvasRef.current;
    if (!field || !canvas) return;
    const measure = () => {
      view.current = fit(canvas, field);
      if (!game.current) fresh();
      draw();
    };
    measure();
    // steht das Spiel (Pause, Ende), zeichnet sonst niemand neu, wenn der Browser die Fläche geleert hat
    const release = keepPainted(canvas, draw);
    if (!('ResizeObserver' in window)) return release;
    const ro = new ResizeObserver(measure);
    ro.observe(field);
    return () => { ro.disconnect(); release(); };
  }, [draw, fresh]);

  useEffect(() => { tell(snakeLines.open[lang]); }, [lang, tell]);

  // Pause, sobald das Fenster nicht mehr vorn liegt, der Tab im Hintergrund ist oder der Monitor aus dem Bild scrollt
  useEffect(() => {
    if (phase !== 'run') return;
    if (!active) { setPhase('pause'); return; }
    const hide = () => { if (document.hidden) setPhase('pause'); };
    document.addEventListener('visibilitychange', hide);
    const field = fieldRef.current;
    const io = field && 'IntersectionObserver' in window
      ? new IntersectionObserver(([e]) => { if (!e.isIntersecting) setPhase('pause'); }, { threshold: 0.25 })
      : null;
    if (io && field) io.observe(field);
    return () => { document.removeEventListener('visibilitychange', hide); io?.disconnect(); };
  }, [phase, active]);

  useEffect(() => {
    if (phase !== 'run') return;
    return runLoop((dt) => {
      const s = game.current, k = clock.current;
      if (!s) return;
      k.t += dt;
      k.acc += dt;
      while (k.acc >= pace(s.eaten) && !s.dead) {
        k.acc -= pace(s.eaten);
        const ev = tickSnake(s);
        const L = langRef.current;
        if (ev === 'eat') {
          setEaten(s.eaten);
          const mark = snakeLines.marks[s.eaten];
          if (mark) tell(mark[L]);
        } else if (ev === 'dead') {
          if (s.eaten > bestRef.current) { setBest(s.eaten); writeBest(s.eaten); tell(snakeLines.record(s.eaten)[L]); }
          else tell(snakeLines.dead[L]);
          setPhase('over');
        }
      }
    }, draw);
  }, [phase, draw, tell]);

  const start = () => {
    if (phase !== 'pause') { fresh(); setEaten(0); }
    setPhase('run');
    fieldRef.current?.focus({ preventScroll: true });
  };

  const steer = (d: number) => { if (game.current && d >= 0) turn(game.current, d as Dir); };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (phase !== 'run') return;
    swipe.current = { x: e.clientX, y: e.clientY };
    hold(e);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const from = swipe.current;
    if (!from || phase !== 'run') return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.hypot(dx, dy) < 18) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3);
    swipe.current = { x: e.clientX, y: e.clientY };   // weiterwischen ohne abzusetzen
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = keyDir(e.key);
    if (d >= 0) {
      // Pfeiltasten gehören dem Spiel, sobald es einmal läuft. Vorher scrollen sie wie gewohnt die Seite.
      if (phase !== 'ready') e.preventDefault();
      if (phase === 'run') steer(d);
    } else if ((e.key === ' ' || e.key === 'Enter') && e.target === e.currentTarget) {
      e.preventDefault();
      if (phase === 'run') setPhase('pause'); else start();
    } else if (e.key === 'Escape' && phase === 'run') {
      // erst Pause; ein zweites Escape schließt wie bei jedem Fenster
      e.stopPropagation();
      setPhase('pause');
    }
  };

  // Fokus verlässt das Spielfeld (Klick daneben, Tab weiter): Pause
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (phase === 'run' && !e.currentTarget.contains(e.relatedTarget)) setPhase('pause');
  };

  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const panel = phase === 'run' ? null : (
    <>
      <b>{phase === 'ready' ? 'Snake' : phase === 'pause' ? t('os.game.paused') : t('os.snake.over')}</b>
      <span>{phase === 'over' ? `${t('os.snake.units')}: ${eaten}` : t(coarse ? 'os.snake.hintTouch' : 'os.snake.hintKeys')}</span>
      <button type="button" className="wfx-btn is-main" data-autofocus onClick={start}>
        {t(phase === 'ready' ? 'os.game.start' : phase === 'pause' ? 'os.game.resume' : 'os.game.again')}
      </button>
    </>
  );

  return (
    <Board
      label="Snake"
      line={line}
      panel={panel}
      fieldRef={fieldRef}
      canvasRef={canvasRef}
      hud={<><span>{t('os.snake.units')} <b>{eaten}</b></span><i>·</i><span>{t('os.snake.best')} <b>{Math.max(best, eaten)}</b></span></>}
      field={{ onPointerDown: onDown, onPointerMove: onMove, onPointerUp: () => { swipe.current = null; }, onPointerCancel: () => { swipe.current = null; }, onKeyDown: onKey, onBlur }}
    />
  );
}
