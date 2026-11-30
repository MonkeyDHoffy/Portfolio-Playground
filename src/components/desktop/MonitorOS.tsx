import { useCallback, useEffect, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import type { Lang } from '../../i18n/translations';
import { projectPath, resolve, roots, type AppId, type OsIconKey, type RootId } from '../../data/desktop';
import { OsIcon } from './OsIcon';
import { Explorer } from './Explorer';
import { TerminalApp, type OpenTarget } from './TerminalApp';
import { SayHead } from './SayHead';
import { Pong } from './games/Pong';
import { Snake } from './games/Snake';
import './desktop.css';

// Monitor der Wackelkopf-Figur als kleiner Desktop: Symbole, Fenster und eine Taskleiste im Stil der Seite.
// Der Monitor fährt hoch, wenn die Figur durchs Kabel ankommt ('wackel:rx'), spätestens kurz nachdem er im Bild ist.
// Ab 600 px Breite liegen die Fenster frei auf dem Desktop und lassen sich verschieben, darunter füllen sie ihn aus.
// Was der Besucher öffnet, kommentiert die Figur ('wackel:say', components/sections/About.tsx). Steht sie über dem
// Monitor (Handy, Tablet), erscheint ihr Satz zusätzlich als Zeile über der Taskleiste; die Fenster rücken dafür zusammen.
// Spiele (games/) laufen in eigenen Fenstern: Pong hat ein Symbol, Snake liegt versteckt im Papierkorb und im Terminal.

type WinId = 'terminal' | RootId | AppId;
type Win = { open: boolean; min: boolean; z: number; dx: number; dy: number; path: string[] };
type State = { wins: Record<WinId, Win>; top: number };
type Action =
  | { type: 'open'; id: WinId; path?: string[] }
  | { type: 'close' | 'min' | 'focus'; id: WinId }
  | { type: 'nav'; id: WinId; path: string[] }
  | { type: 'move'; id: WinId; dx: number; dy: number }
  | { type: 'home' }
  | { type: 'rest' };

const ORDER: WinId[] = ['terminal', 'projects', 'about', 'trash', 'pong', 'snake'];
const FOLDERS: RootId[] = ['projects', 'about', 'trash'];
const GAMES: AppId[] = ['pong', 'snake'];
const isFolder = (id: WinId): id is RootId => id in roots;
const blank = (): Win => ({ open: false, min: false, z: 0, dx: 0, dy: 0, path: [] });
const START: State = { wins: { terminal: blank(), projects: blank(), about: blank(), trash: blank(), pong: blank(), snake: blank() }, top: 0 };

function reduce(s: State, a: Action): State {
  if (a.type === 'home') {
    const wins = { ...s.wins };
    for (const id of ORDER) if (wins[id].open) wins[id] = { ...wins[id], min: true };
    return { ...s, wins };
  }
  if (a.type === 'rest') {
    const wins = { ...s.wins };
    for (const id of ORDER) wins[id] = { ...wins[id], dx: 0, dy: 0 };
    return { ...s, wins };
  }
  const w = s.wins[a.id];
  const put = (next: Win, top = s.top): State => ({ wins: { ...s.wins, [a.id]: next }, top });
  switch (a.type) {
    case 'open': return put({ ...w, open: true, min: false, z: s.top + 1, path: a.path ?? (w.open ? w.path : []) }, s.top + 1);
    case 'focus': return w.z === s.top && !w.min ? s : put({ ...w, min: false, z: s.top + 1 }, s.top + 1);
    case 'close': return put({ ...blank() });
    case 'min': return put({ ...w, min: true });
    case 'nav': return put({ ...w, path: a.path });
    case 'move': return put({ ...w, dx: a.dx, dy: a.dy });
    default: return s;
  }
}

type Str = Record<Lang, string>;
const SHORTCUTS: { id: string; win: WinId; path?: string[]; icon: OsIconKey; name: Str }[] = [
  { id: 'projects', win: 'projects', icon: 'folder', name: roots.projects.name },
  { id: 'about', win: 'about', icon: 'folder', name: roots.about.name },
  { id: 'terminal', win: 'terminal', icon: 'terminal', name: { de: 'Terminal', en: 'Terminal' } },
  { id: 'cv', win: 'about', path: ['cv'], icon: 'pdf', name: { de: 'Lebenslauf', en: 'CV' } },
  { id: 'pong', win: 'pong', icon: 'game', name: { de: 'Pong', en: 'Pong' } },
  { id: 'trash', win: 'trash', icon: 'trash', name: roots.trash.name },
];
const WIDE = 600;       // ab dieser Breite des Desktops liegen die Fenster frei
const BOOT_MS = 1100;

export function MonitorOS() {
  const { t, lang } = useLang();
  const [state, dispatch] = useReducer(reduce, START);
  // Wer weniger Bewegung möchte, bekommt kein Hochfahren: Der Desktop ist von Anfang an da
  const [power, setPower] = useState<'off' | 'boot' | 'on'>(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'on' : 'off'));
  const [rx, setRx] = useState(false);
  const [file, setFile] = useState('jannik.ts');
  const [said, setSaid] = useState('');
  const [toast, setToast] = useState(false);
  const [clock, setClock] = useState('');
  const screenRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const winRefs = useRef<Partial<Record<WinId, HTMLElement | null>>>({});
  const iconRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const opener = useRef<Partial<Record<WinId, string>>>({});
  const powerRef = useRef(power);
  powerRef.current = power;

  // ---------- Einschalten ----------
  const boot = useCallback((now = false) => {
    if (powerRef.current !== 'off') { if (now) setPower('on'); return; }
    const quick = now || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPower(quick ? 'on' : 'boot');
  }, []);
  useEffect(() => {
    if (power !== 'boot') return;
    const id = window.setTimeout(() => setPower('on'), BOOT_MS);
    return () => window.clearTimeout(id);
  }, [power]);

  useEffect(() => {
    let rxTimer = 0, seenTimer = 0;
    // Figur kommt durchs Kabel an: Bildschirm leuchtet kurz auf und fährt hoch
    const onRx = () => { boot(); setRx(true); window.clearTimeout(rxTimer); rxTimer = window.setTimeout(() => setRx(false), 900); };
    const onLand = () => boot();
    // Die Vorstellung beginnt: Das Terminal gehört nach vorn, der Desktop ist dann sofort da
    const onCue = (e: Event) => { if ((e as CustomEvent<number>).detail === 0) { boot(true); dispatch({ type: 'open', id: 'terminal' }); } };
    window.addEventListener('wackel:rx', onRx);
    window.addEventListener('wackel:land', onLand);
    window.addEventListener('wackel:cue', onCue);
    // Ohne Figur (sie wartet noch im Kabel oder die Bühne läuft nicht) geht der Monitor von allein an
    const el = screenRef.current;
    const watch = el && 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        window.clearTimeout(seenTimer);
        if (entry.isIntersecting) seenTimer = window.setTimeout(() => boot(), 2600);
      }, { threshold: 0.5 })
      : null;
    if (watch && el) watch.observe(el); else boot(true);
    return () => {
      window.clearTimeout(rxTimer); window.clearTimeout(seenTimer);
      watch?.disconnect();
      window.removeEventListener('wackel:rx', onRx);
      window.removeEventListener('wackel:land', onLand);
      window.removeEventListener('wackel:cue', onCue);
    };
  }, [boot]);

  // Solange der Monitor aus ist, ist der Desktop weder klickbar noch per Tabulatortaste erreichbar
  useEffect(() => { deskRef.current?.toggleAttribute('inert', power !== 'on'); }, [power]);

  // Ändert der Desktop seine Größe, stehen verschobene Fenster wieder an ihrem Platz
  useEffect(() => {
    const el = deskRef.current;
    if (!el || !('ResizeObserver' in window)) return;
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 1) { w = el.clientWidth; dispatch({ type: 'rest' }); } });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString(lang === 'de' ? 'de-DE' : 'en-GB', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, [lang]);

  // ---------- Kommentare der Figur ----------
  const say = useCallback((text?: string, quiet = false) => {
    if (!text) return;
    window.dispatchEvent(new Event('wackel:nudge'));
    window.dispatchEvent(new CustomEvent('wackel:say', { detail: text }));
    setSaid(text);
    setToast(!quiet);
  }, []);
  // Spiele zeigen den Satz in ihrem eigenen Fenster: Die Zeile über der Taskleiste würde das Spielfeld verschieben
  const sayInGame = useCallback((text: string) => say(text, true), [say]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(false), Math.max(3600, said.length * 70));
    return () => window.clearTimeout(id);
  }, [toast, said]);
  // Sprache gewechselt: Der alte Satz passt nicht mehr
  useEffect(() => { setSaid(''); setToast(false); }, [lang]);

  // ---------- Fenster ----------
  const active = ORDER.filter((id) => state.wins[id].open && !state.wins[id].min).sort((a, b) => state.wins[b].z - state.wins[a].z)[0] ?? null;
  // Fokus ins Fenster. Spiele bieten ihren Startknopf an (data-autofocus): Dann startet Enter sofort.
  const focusWin = useCallback((id: WinId) => requestAnimationFrame(() => {
    const win = winRefs.current[id];
    (win?.querySelector<HTMLElement>('[data-autofocus]') ?? win)?.focus({ preventScroll: true });
  }), []);

  const openWin = useCallback((id: WinId, path?: string[], from?: string) => {
    if (from) opener.current[id] = from;
    dispatch({ type: 'open', id, path });
    focusWin(id);
  }, [focusWin]);
  // Schließen gibt den Fokus an das Symbol zurück, von dem das Fenster kam. Gibt es keins (Snake aus dem
  // Papierkorb oder dem Terminal), geht er an das Fenster, das danach vorn liegt.
  const closeWin = (id: WinId) => {
    dispatch({ type: 'close', id });
    const icon = iconRefs.current[opener.current[id] ?? id];
    const next = ORDER.filter((w) => w !== id && state.wins[w].open && !state.wins[w].min).sort((a, b) => state.wins[b].z - state.wins[a].z)[0];
    (icon ?? (next ? winRefs.current[next] : iconRefs.current[SHORTCUTS[0].id]))?.focus({ preventScroll: true });
  };
  const openProject = useCallback((key: string) => {
    const { root, path } = projectPath(key);
    openWin(root as RootId, path);
  }, [openWin]);
  const openFromTerminal = useCallback((to: OpenTarget) => ('app' in to ? openWin(to.app) : openWin(to.root, to.path ?? [])), [openWin]);
  const openApp = useCallback((app: AppId) => openWin(app), [openWin]);

  const launch = (sc: (typeof SHORTCUTS)[number]) => {
    openWin(sc.win, sc.path ?? (isFolder(sc.win) ? [] : undefined), sc.id);
    if (isFolder(sc.win)) say(resolve(roots[sc.win], sc.path ?? []).entry.say?.[lang]);
  };
  const task = (id: WinId) => {
    if (id === active) dispatch({ type: 'min', id });
    else { dispatch({ type: 'focus', id }); focusWin(id); }
  };

  // Fenster an der Titelzeile verschieben. Die Titelzeile bleibt dabei immer erreichbar.
  const drag = (id: WinId) => (e: ReactPointerEvent<HTMLElement>) => {
    dispatch({ type: 'focus', id });
    const desk = areaRef.current, el = winRefs.current[id];
    if (!desk || !el || desk.clientWidth < WIDE || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const head = e.currentTarget, w = state.wins[id];
    const d = desk.getBoundingClientRect(), r = el.getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY, keep = 96;
    const minX = w.dx - (r.right - d.left - keep), maxX = w.dx + (d.right - r.left - keep);
    const minY = w.dy - (r.top - d.top), maxY = w.dy + (d.bottom - r.top - head.offsetHeight);
    head.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => dispatch({
      type: 'move', id,
      dx: Math.round(Math.min(maxX, Math.max(minX, w.dx + ev.clientX - x0))),
      dy: Math.round(Math.min(maxY, Math.max(minY, w.dy + ev.clientY - y0))),
    });
    const end = () => {
      head.removeEventListener('pointermove', move);
      head.removeEventListener('pointerup', end);
      head.removeEventListener('pointercancel', end);
    };
    head.addEventListener('pointermove', move);
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', end);
  };

  const titleOf = (id: WinId) => (id === 'terminal' ? file : isFolder(id) ? roots[id].name[lang] : `${id}.exe`);
  const iconOf = (id: WinId): OsIconKey => (id === 'terminal' ? 'terminal' : isFolder(id) ? roots[id].icon : 'game');

  const frame = (id: WinId, n: number, body: ReactNode) => {
    const w = state.wins[id], shown = w.open && !w.min;
    return (
      <section
        key={id}
        ref={(el) => { winRefs.current[id] = el; }}
        className={`wos-win wos-win--${id === 'terminal' ? 'term' : isFolder(id) ? 'files' : 'game'}${id === active ? ' is-active' : ''}`}
        style={{ zIndex: 10 + w.z, '--dx': `${w.dx}px`, '--dy': `${w.dy}px`, '--n': n } as React.CSSProperties}
        hidden={!shown}
        tabIndex={-1}
        aria-label={titleOf(id)}
        onPointerDownCapture={() => { if (id !== active) dispatch({ type: 'focus', id }); }}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); closeWin(id); } }}
      >
        <header className="wos-title" onPointerDown={drag(id)}>
          <button type="button" className="wos-ctl wos-ctl--home" aria-label={t('os.showDesktop')} onClick={() => dispatch({ type: 'home' })}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            <span>{t('os.desktop')}</span>
          </button>
          <span className="wos-title-ico"><OsIcon icon={iconOf(id)} size={15} /></span>
          <b>{titleOf(id)}</b>
          <button type="button" className="wos-ctl wos-ctl--min" aria-label={t('os.minimize')} onClick={() => dispatch({ type: 'min', id })}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 9.5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <button type="button" className="wos-ctl wos-ctl--close" aria-label={t('os.close')} onClick={() => closeWin(id)}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div className="wos-body">{body}</div>
      </section>
    );
  };

  const tasks = ORDER.filter((id) => state.wins[id].open);

  return (
    <div className="wterm">
      <div ref={screenRef} className={`wterm-screen wos is-${power}${rx ? ' is-rx' : ''}`} data-station-port role="group" aria-label={t('os.screen')}>
        <div className="wos-desk" ref={deskRef}>
          <div className="wos-area" ref={areaRef}>
            <ul className="wos-icons">
              {SHORTCUTS.map((sc) => (
                <li key={sc.id}>
                  <button type="button" className="wos-icon" ref={(el) => { iconRefs.current[sc.id] = el; }} onClick={() => launch(sc)}>
                    <span className={`wos-icon-pic is-${sc.icon}`}><OsIcon icon={sc.icon} size={26} /></span>
                    <span className="wos-icon-name">{sc.name[lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
            {frame('terminal', 0, <TerminalApp onFile={setFile} onOpen={openFromTerminal} />)}
            {FOLDERS.map((id, i) => frame(id, i + 1, state.wins[id].open && (
              <Explorer root={id} path={state.wins[id].path} onNav={(path) => dispatch({ type: 'nav', id, path })} onProject={openProject} onApp={openApp} say={say} />
            )))}
            {GAMES.map((id, i) => {
              const Game = id === 'pong' ? Pong : Snake;
              return frame(id, i + 1, state.wins[id].open && <Game say={sayInGame} active={id === active && power === 'on'} />);
            })}
          </div>
          <div className={`wos-say${toast && said ? ' is-on' : ''}`} aria-hidden>
            <div className="wos-say-in">
              <div className="wos-say-row"><SayHead on={toast && !!said} text={said} /><p>{said}</p></div>
            </div>
          </div>
        </div>
        <div className="wos-bar">
          <button type="button" className="wos-home" disabled={power !== 'on'} aria-label={t('os.showDesktop')} onClick={() => dispatch({ type: 'home' })}>
            <OsIcon icon="home" size={16} />
          </button>
          <ul className="wos-tasks">
            {tasks.map((id) => (
              <li key={id}>
                <button type="button" className={`wos-task${id === active ? ' is-active' : ''}`} aria-pressed={id === active} onClick={() => task(id)}>
                  <OsIcon icon={iconOf(id)} size={15} /><span>{titleOf(id)}</span>
                </button>
              </li>
            ))}
          </ul>
          <a className="wos-hello" href="#contact"><OsIcon icon="mail" size={15} /><span>{t('os.hello')}</span></a>
          <span className="wos-clock" aria-hidden>{clock}</span>
        </div>
        {power !== 'on' && (
          <div className="wos-boot">
            {power === 'off' ? (
              <button type="button" className="wos-power" onClick={() => boot()}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M12 3.5v7.5M7 6.3a7.5 7.5 0 1 0 10 0" /></svg>
                <span>{t('os.power')}</span>
              </button>
            ) : (
              <div className="wos-booting" role="status">
                <b>hoffja<i>OS</i></b>
                <span className="wos-boot-bar"><i /></span>
                <small>{t('os.booting')}</small>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="wterm-stand" />
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
