import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { useLang } from '../../../i18n/LanguageContext';
import { Board } from './Board';
import { INK, clamp, fit, hold, keyDir, pick, pill, runLoop, type GameProps, type Phase, type View } from './loop';
import { PONG, createPong, resizePong, stepPong, type PongState } from './pongCore';
import { pongLines } from './lines';
import { keepPainted } from '../../../lib/repaint';
import { unlock } from '../../../achievements/store';

const typing = (on: boolean) => window.dispatchEvent(new CustomEvent('wackel:typing', { detail: on }));

/**
 * Pong gegen die Figur. Auf einem breiten Feld spielt sie links (dort sitzt sie auch), auf einem hohen oben.
 * Der eigene Schläger folgt Maus oder Finger, dazu gehen die Pfeiltasten. Jeden Punkt kommentiert die Figur,
 * und solange gespielt wird, tippt sie auf ihrer Tastatur.
 */
export function Pong({ say, active }: GameProps) {
  const { t, lang } = useLang();
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<PongState | null>(null);
  const view = useRef<View & { flat: boolean }>({ w: 0, h: 0, dpr: 1, flat: true });
  const want = useRef<number | null>(null);
  const keys = useRef(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState({ fig: 0, you: 0 });
  const [line, setLine] = useState('');
  const langRef = useRef(lang);
  langRef.current = lang;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const tell = useCallback((text: string) => { setLine(text); say(text); }, [say]);

  const draw = useCallback(() => {
    const c = canvasRef.current, g = c?.getContext('2d'), s = game.current;
    if (!c || !g || !s) return;
    const { w, h, dpr, flat } = view.current, u = (flat ? h : w) / 100;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    // lange Seite l, kurze Seite c → Bildpunkte
    const at = (l: number, cr: number): [number, number] => (flat ? [l * u, cr * u] : [cr * u, l * u]);
    // Mittellinie
    g.strokeStyle = 'rgba(244, 247, 245, 0.14)';
    g.lineWidth = 2;
    g.setLineDash([6, 8]);
    g.beginPath();
    g.moveTo(...at(s.long / 2, 0)); g.lineTo(...at(s.long / 2, 100));
    g.stroke();
    g.setLineDash([]);
    const pad = (l: number, cr: number, color: string) => {
      const [x, y] = at(l, cr), a = PONG.thick * u, b = PONG.half * 2 * u;
      const pw = flat ? a : b, ph = flat ? b : a;
      g.fillStyle = color;
      g.shadowColor = color; g.shadowBlur = 10;
      pill(g, x - pw / 2, y - ph / 2, pw, ph); g.fill();
      g.shadowBlur = 0;
    };
    pad(PONG.edge, s.fig, INK.tangerine);
    pad(s.long - PONG.edge, s.you, INK.emerald);
    // Vor dem Anstoß und nach dem Ende liegt der Ball genau hinter der Tafel: dann bleibt er weg
    if (phaseRef.current === 'ready' || phaseRef.current === 'over') return;
    const [bx, by] = at(s.ball.l, s.ball.c);
    g.fillStyle = INK.paper;
    g.shadowColor = INK.paper; g.shadowBlur = s.wait > 0 ? 4 : 12;
    g.beginPath(); g.arc(bx, by, PONG.ball * u, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
  }, []);

  // Feld vermessen: Form bestimmt, ob die Schläger links und rechts oder oben und unten stehen
  useEffect(() => {
    const field = fieldRef.current, canvas = canvasRef.current;
    if (!field || !canvas) return;
    const measure = () => {
      const v = fit(canvas, field), flat = v.w >= v.h;
      view.current = { ...v, flat };
      const long = Math.max(60, ((flat ? v.w : v.h) / Math.max(1, flat ? v.h : v.w)) * 100);
      if (!game.current) game.current = createPong(long); else resizePong(game.current, long);
      draw();
    };
    measure();
    // steht das Spiel (Pause, Ende), zeichnet sonst niemand neu, wenn der Browser die Fläche geleert hat
    const release = keepPainted(canvas, draw);
    if (!('ResizeObserver' in window)) return release;
    const ro = new ResizeObserver(measure);
    ro.observe(field);
    return () => { ro.disconnect(); release(); };
  }, [draw]);

  // Tafel kommt oder geht: Feld neu zeichnen, damit der Ball dazu passt
  useEffect(() => { draw(); }, [phase, draw]);

  // Begrüßung: Die Figur sagt, wo sie spielt. Bei neuer Sprache noch einmal in der neuen.
  useEffect(() => {
    tell((view.current.flat ? pongLines.openSide : pongLines.openTop)[lang]);
  }, [lang, tell]);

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

  // Spielschleife
  useEffect(() => {
    if (phase !== 'run') return;
    typing(true);
    let longRally = false;
    const stop = runLoop((dt) => {
      const s = game.current;
      if (!s) return;
      const ev = stepPong(s, dt, want.current, keys.current);
      if (keys.current) want.current = null;
      if (!ev) return;
      const L = langRef.current;
      if (ev === 'hitFig' || ev === 'hitYou') {
        if (s.rally === 12 && !longRally) { longRally = true; tell(pongLines.rally[L]); }
        return;
      }
      longRally = false;
      setScore({ ...s.score });
      if (ev === 'pointFig') tell(pick(pongLines.pointFig)[L]);
      else if (ev === 'pointYou') tell(pick(pongLines.pointYou)[L]);
      else {
        tell((ev === 'winFig' ? pongLines.winFig : pongLines.winYou)[L]);
        setPhase('over');
        if (ev !== 'winFig') unlock('pong');
      }
    }, draw);
    return () => { stop(); typing(false); keys.current = 0; };
  }, [phase, draw, tell]);

  const start = () => {
    if (phase === 'over' || !game.current) {
      game.current = createPong(game.current?.long ?? 143);
      setScore({ fig: 0, you: 0 });
    }
    want.current = null;
    setPhase('run');
    fieldRef.current?.focus({ preventScroll: true });
  };

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    if (phase !== 'run') return;
    // Finger darf über den Rand hinaus weiterziehen
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') hold(e);
    const r = e.currentTarget.getBoundingClientRect();
    want.current = clamp(view.current.flat ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100, 0, 100);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>, down: boolean) => {
    const k = keyDir(e.key), dir = k < 0 ? 0 : k < 2 ? 1 : -1;   // rechts und unten: +1, links und oben: -1
    if (dir) {
      // Pfeiltasten gehören dem Spiel, sobald es einmal läuft. Vorher scrollen sie wie gewohnt die Seite.
      if (phase !== 'ready') e.preventDefault();
      if (phase !== 'run') return;
      if (down) keys.current = dir; else if (keys.current === dir) keys.current = 0;
    } else if (down && (e.key === ' ' || e.key === 'Enter') && e.target === e.currentTarget) {
      e.preventDefault();
      if (phase === 'run') setPhase('pause'); else start();
    } else if (down && e.key === 'Escape' && phase === 'run') {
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
  const won = score.you > score.fig;
  const panel = phase === 'run' ? null : (
    <>
      <b>{phase === 'ready' ? t('os.pong.title') : phase === 'pause' ? t('os.game.paused') : t(won ? 'os.pong.won' : 'os.pong.lost')}</b>
      <span>{phase === 'over' ? `${score.fig} : ${score.you}` : t(coarse ? 'os.pong.hintTouch' : 'os.pong.hintMouse')}</span>
      <button type="button" className="wfx-btn is-main" data-autofocus onClick={start}>
        {t(phase === 'ready' ? 'os.game.start' : phase === 'pause' ? 'os.game.resume' : 'os.pong.again')}
      </button>
    </>
  );

  return (
    <Board
      label={t('os.pong.title')}
      line={line}
      panel={panel}
      fieldRef={fieldRef}
      canvasRef={canvasRef}
      hud={<><span className="is-fig">Jannik <b>{score.fig}</b></span><i>:</i><span className="is-you"><b>{score.you}</b> {t('os.pong.you')}</span></>}
      field={{ onPointerMove: onPointer, onPointerDown: onPointer, onKeyDown: (e) => onKey(e, true), onKeyUp: (e) => onKey(e, false), onBlur }}
    />
  );
}
