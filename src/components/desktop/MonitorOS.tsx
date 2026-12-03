import { useCallback, useEffect, useReducer, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { translations, type Lang } from '../../i18n/translations';
import { FILM, SLIDES, TERMINAL, projectPath, resolve, roots, type AppId, type GameId, type OsIconKey, type RootId } from '../../data/desktop';
import { DECK_FILE, DECK_FOUND, DECK_HOME, DECK_NAME } from '../../data/slides';
import { GH_SAY, loadLive } from '../../data/github';
import { awards, awardsSay } from '../../data/achievements';
import { AWARD_EVENT, countDone, unlock, useAwards } from '../../achievements/store';
import { OsIcon } from './OsIcon';
import { Explorer } from './Explorer';
import { TerminalApp, type OpenTarget } from './TerminalApp';
import { SayHead } from './SayHead';
import { Pong } from './games/Pong';
import { Snake } from './games/Snake';
import { Film } from './Film';
import { Awards } from './Awards';
import { Slides } from './Slides';
import { GitHubApp } from './GitHubApp';
import { CursorFx } from './CursorFx';
import './desktop.css';

// Monitor der Wackelkopf-Figur als kleiner Desktop: Symbole, Fenster und eine Taskleiste im Stil der Seite.
// Der Monitor läuft nur, solange die Figur am Schreibtisch sitzt: Die Bühne (game/stage.js) schreibt dafür data-signal
// an die Szene. Mit 'on' fährt er hoch (während sie sich zusammensetzt), mit 'off' geht er aus (sie zerfällt). Fenster
// und Stand bleiben dabei erhalten. Kommt die Energie durchs Kabel bei ihm an ('wackel:rx'), leuchtet sein Rahmen
// kurz auf. Hängt er an keinem Kabel (kein data-signal, die Bühne läuft nicht), geht er von allein an, kurz nachdem
// er im Bild ist, und hat einen Knopf zum Einschalten.
// Ab 600 px Breite liegen die Fenster frei auf dem Desktop und lassen sich verschieben, darunter füllen sie ihn aus.
// Was der Besucher öffnet, kommentiert die Figur ('wackel:say', components/sections/About.tsx). Am Handy sitzt sie
// nicht daneben: Dort erscheint ihr Satz als Zeile mit ihrem Kopf unten im Bildschirm, die Fenster rücken dafür zusammen.
// Spiele (games/) laufen in eigenen Fenstern: Pong hat ein Symbol, Snake liegt versteckt im Papierkorb und im Terminal.
// Dazu kommen das Video „ultra coole 3d animation“ (Film.tsx, liegt im Papierkorb) und die Liste der Erfolge (Awards.tsx). Die Liste hat
// keinen Eintrag unter den offenen Fenstern: Ihr Knopf mit dem Zähler steht fest in der Taskleiste. Von außen öffnet
// das Ereignis 'desktop:open' ein Fenster, so kommt die Einblendung eines Erfolgs zur Liste.
// Das Terminal ruht gerade (data/desktop.ts: TERMINAL): kein Symbol, kein Fenster. Alles dazu steht weiter hier
// und hängt nur an diesem Schalter.
// Am Anfang liegt die Präsentation (Slides.tsx, Schalter SLIDES) über dem ganzen Desktop: Jannik stellt sich darin
// vor. Der Desktop ist die Überraschung dahinter. Nur die Taskleiste deutet ihn an, und er kommt zum Vorschein,
// wenn man die Präsentation schließt. Danach liegt sie als Symbol auf dem Desktop.
// GitHub (GitHubApp.tsx) hat ein eigenes Symbol: Profil und ausgewählte Repos, dazu Zahlen vom eigenen Server (data/github.ts).
//
// Am Handy (`phone`, gesetzt von sections/About.tsx) läuft dasselbe System auf einem Smartphone, ohne Schreibtisch und
// Figur daneben: Die Präsentation spielt als Stories (Slides.tsx, stories) und gibt danach den Homescreen frei. Dort
// liegen dieselben Einträge wie auf dem Desktop als Apps, dazu die Erfolge. Eine App füllt den Bildschirm aus, „Home“
// schließt sie. Eine Taskleiste gibt es nicht. Sätze der Figur erscheinen wie bisher als Zeile mit ihrem Kopf.

type WinId = 'terminal' | RootId | AppId;
type Win = { open: boolean; min: boolean; z: number; dx: number; dy: number; path: string[] };
type State = { wins: Record<WinId, Win>; top: number };
type Action =
  | { type: 'open'; id: WinId; path?: string[]; back?: boolean }
  | { type: 'close' | 'min' | 'focus'; id: WinId }
  | { type: 'nav'; id: WinId; path: string[] }
  | { type: 'move'; id: WinId; dx: number; dy: number }
  | { type: 'home' }
  | { type: 'rest' };

const ORDER: WinId[] = ['slides', 'terminal', 'projects', 'about', 'trash', 'pong', 'snake', 'film', 'github', 'awards'];
const FOLDERS: RootId[] = ['projects', 'about', 'trash'];
const GAMES: GameId[] = ['pong', 'snake'];
const isFolder = (id: WinId): id is RootId => id in roots;
const isGame = (id: WinId): id is GameId => id === 'pong' || id === 'snake';
const isWin = (id: unknown): id is WinId => ORDER.includes(id as WinId);
const blank = (): Win => ({ open: false, min: false, z: 0, dx: 0, dy: 0, path: [] });
// Die Präsentation ist von Anfang an offen und liegt vorn
const START: State = {
  wins: Object.fromEntries(ORDER.map((id) => [id, id === 'slides' && SLIDES ? { ...blank(), open: true, z: 1 } : blank()])) as Record<WinId, Win>,
  top: SLIDES ? 1 : 0,
};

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
    case 'open':
      // back: hinter allem öffnen, was schon da ist (das Terminal der Vorstellung, wenn der Besucher gerade etwas anderes ansieht)
      if (a.back) return put({ ...w, open: true, min: false, z: w.open && !w.min ? w.z : 0 });
      return put({ ...w, open: true, min: false, z: s.top + 1, path: a.path ?? (w.open ? w.path : []) }, s.top + 1);
    case 'focus': return w.z === s.top && !w.min ? s : put({ ...w, min: false, z: s.top + 1 }, s.top + 1);
    case 'close': return put({ ...blank() });
    case 'min': return put({ ...w, min: true });
    case 'nav': return put({ ...w, path: a.path });
    case 'move': return put({ ...w, dx: a.dx, dy: a.dy });
    default: return s;
  }
}

type Str = Record<Lang, string>;
type Shortcut = { id: string; win: WinId; path?: string[]; icon: OsIconKey; name: Str };
const ALL_SHORTCUTS: Shortcut[] = [
  { id: 'slides', win: 'slides', icon: 'slides', name: DECK_NAME },
  { id: 'projects', win: 'projects', icon: 'folder', name: roots.projects.name },
  { id: 'about', win: 'about', icon: 'folder', name: roots.about.name },
  { id: 'terminal', win: 'terminal', icon: 'terminal', name: { de: 'Terminal', en: 'Terminal' } },
  { id: 'cv', win: 'about', path: ['cv'], icon: 'pdf', name: { de: 'Lebenslauf', en: 'CV' } },
  { id: 'github', win: 'github', icon: 'github', name: { de: 'GitHub', en: 'GitHub' } },
  { id: 'pong', win: 'pong', icon: 'game', name: { de: 'Pong', en: 'Pong' } },
  { id: 'trash', win: 'trash', icon: 'trash', name: roots.trash.name },
];
const SHORTCUTS = ALL_SHORTCUTS.filter((sc) => (TERMINAL || sc.win !== 'terminal') && (SLIDES || sc.win !== 'slides'));
/** Handy: Die Erfolge haben keinen Knopf in einer Taskleiste, sie sind eine App wie die anderen */
const APPS: Shortcut[] = [...SHORTCUTS, { id: 'awards', win: 'awards', icon: 'trophy', name: translations.awards.title }];
const WIDE = 600;       // ab dieser Breite des Desktops liegen die Fenster frei
const BOOT_MS = 1100;

export function MonitorOS({ phone = false }: { phone?: boolean }) {
  const { t, lang } = useLang();
  const [state, dispatch] = useReducer(reduce, START);
  // Wer weniger Bewegung möchte, bekommt kein Hochfahren: Der Desktop ist von Anfang an da
  const [power, setPower] = useState<'off' | 'boot' | 'on'>(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'on' : 'off'));
  const [rx, setRx] = useState(false);
  // Die Szene hängt am Kabel der Bühne (data-signal): Dann schaltet nur die Figur den Monitor. null = noch offen
  const [cabled, setCabled] = useState<boolean | null>(null);
  const [file, setFile] = useState('jannik.ts');
  const [said, setSaid] = useState('');
  const [toast, setToast] = useState(false);
  const [clock, setClock] = useState('');
  const langRef = useRef(lang);
  langRef.current = lang;
  const [fresh, setFresh] = useState(false);     // gerade kam ein Erfolg dazu: Der Zähler in der Taskleiste leuchtet kurz
  const got = countDone(useAwards());
  const screenRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const winRefs = useRef<Partial<Record<WinId, HTMLElement | null>>>({});
  const iconRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tasksRef = useRef<HTMLUListElement>(null);
  const iconsRef = useRef<HTMLElement | null>(null);       // Symbole des Desktops, am Handy der ganze Homescreen
  const opener = useRef<Partial<Record<WinId, string>>>({});
  const powerRef = useRef(power);
  powerRef.current = power;
  const stateRef = useRef(state);
  stateRef.current = state;
  const guest = useRef<WinId | null>(null);      // Fenster, das von außerhalb des Monitors geöffnet wurde ('desktop:open')

  // ---------- Einschalten ----------
  const signal = useCallback(() => screenRef.current?.closest('.wscene, .wphone')?.getAttribute('data-signal') ?? null, []);
  const boot = useCallback((now = false) => {
    if (signal() === 'off') return;                // am Kabel ohne Signal: Die Figur sitzt nicht am Platz
    if (powerRef.current !== 'off') { if (now) setPower('on'); return; }
    const quick = now || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPower(quick ? 'on' : 'boot');
  }, [signal]);
  useEffect(() => {
    if (power !== 'boot') return;
    const id = window.setTimeout(() => setPower('on'), BOOT_MS);
    return () => window.clearTimeout(id);
  }, [power]);
  // Zahlen für das GitHub-Fenster schon holen, sobald der Desktop läuft: Geht das Fenster auf, sind sie da
  useEffect(() => { if (power === 'on') void loadLive(); }, [power]);

  useEffect(() => {
    let rxTimer = 0, seenTimer = 0;
    const el = screenRef.current, scene = el?.closest('.wscene, .wphone') ?? null;
    // Die Energie kommt durchs Kabel an: Der Rahmen leuchtet kurz auf
    const onRx = () => { setRx(true); window.clearTimeout(rxTimer); rxTimer = window.setTimeout(() => setRx(false), 900); };
    // Signal der Bühne: an = die Figur setzt sich an den Platz, aus = sie hat ihn verlassen
    const sync = () => {
      const s = signal();
      setCabled((c) => (s !== null ? true : c === null ? null : false));
      if (s === 'on') boot(); else if (s === 'off') setPower('off');
    };
    const wire = scene && 'MutationObserver' in window ? new MutationObserver(sync) : null;
    wire?.observe(scene as Element, { attributes: true, attributeFilter: ['data-signal'] });
    sync();
    // Bis hierhin kein Signal: Der Monitor steht für sich und bekommt seinen Knopf
    const lone = window.setTimeout(() => setCabled((c) => c ?? false), 1200);
    // Die Vorstellung beginnt: Das Terminal gehört nach vorn, der Desktop ist dann sofort da. Ausnahme: Der Besucher
    // hat gerade von außen ein Fenster geholt (Klick auf die Einblendung eines Erfolgs) und die Figur kommt erst
    // dabei an. Dann bleibt sein Fenster vorn und das Terminal geht dahinter auf.
    const onCue = (e: Event) => {
      if ((e as CustomEvent<number>).detail !== 0) return;
      const front = guest.current, win = front ? stateRef.current.wins[front] : null;
      guest.current = null;
      boot(true);
      if (TERMINAL) dispatch({ type: 'open', id: 'terminal', back: !!win && win.open && !win.min });
    };
    window.addEventListener('wackel:rx', onRx);
    window.addEventListener('wackel:cue', onCue);
    // Ohne Kabel (die Bühne läuft nicht oder hat den Schreibtisch nicht angeschlossen) geht der Monitor von allein an,
    // kurz nachdem er im Bild ist. Am Kabel bleibt boot() ohne Signal wirkungslos.
    const watch = el && 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        window.clearTimeout(seenTimer);
        if (entry.isIntersecting) seenTimer = window.setTimeout(() => boot(), 2600);
      }, { threshold: 0.5 })
      : null;
    if (watch && el) watch.observe(el); else boot(true);
    return () => {
      window.clearTimeout(rxTimer); window.clearTimeout(seenTimer); window.clearTimeout(lone);
      watch?.disconnect(); wire?.disconnect();
      window.removeEventListener('wackel:rx', onRx);
      window.removeEventListener('wackel:cue', onCue);
    };
  }, [boot, signal]);

  // Solange der Monitor aus ist, ist der Desktop weder klickbar noch per Tabulatortaste erreichbar
  useEffect(() => { deskRef.current?.toggleAttribute('inert', power !== 'on'); }, [power]);
  // Der Rechner unter dem Tisch gehört zum Monitor: Seine Leuchte zeigt denselben Zustand (.wscene[data-power])
  useEffect(() => { screenRef.current?.closest('.wscene, .wphone')?.setAttribute('data-power', power); }, [power]);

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
    if (id === 'snake') unlock('snake');     // gefunden, egal ob im Papierkorb oder im Terminal
  }, [focusWin]);
  // Schließen gibt den Fokus an das Symbol zurück, von dem das Fenster kam. Gibt es keins (Snake aus dem
  // Papierkorb oder dem Terminal), geht er an das Fenster, das danach vorn liegt.
  const closeWin = (id: WinId) => {
    dispatch({ type: 'close', id });
    if (id === 'slides') iconsRef.current?.removeAttribute('inert');     // sofort, damit der Fokus gleich auf das Symbol kann
    const icon = iconRefs.current[opener.current[id] ?? id];
    const next = ORDER.filter((w) => w !== id && state.wins[w].open && !state.wins[w].min).sort((a, b) => state.wins[b].z - state.wins[a].z)[0];
    (icon ?? (next ? winRefs.current[next] : iconRefs.current[SHORTCUTS[0].id]))?.focus({ preventScroll: true });
  };
  const openProject = useCallback((key: string) => {
    const { root, path } = projectPath(key);
    openWin(root as RootId, path);
  }, [openWin]);
  // Programm starten. Geht die Liste der Erfolge auf, sagt die Figur, wie viele es gibt.
  const gotRef = useRef(got);
  gotRef.current = got;
  const openApp = useCallback((app: AppId, from?: string) => {
    openWin(app, undefined, from);
    if (app === 'awards') say((gotRef.current === awards.length ? awardsSay.all : awardsSay.open)[langRef.current]);
    if (app === 'github') say(GH_SAY[langRef.current]);
  }, [openWin, say]);
  const openFromTerminal = useCallback((to: OpenTarget) => ('app' in to ? openApp(to.app) : openWin(to.root, to.path ?? [])), [openApp, openWin]);

  // Von außerhalb des Monitors: Fenster öffnen und den Monitor ins Bild holen (Klick auf die Einblendung eines Erfolgs)
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<unknown>).detail;
      if (!isWin(id) || (id === 'terminal' && !TERMINAL)) return;
      guest.current = id;
      // Sitzt die Figur noch nicht am Platz, geht der Monitor erst mit ihr an: Sie kommt, sobald er im Bild ist
      boot(true);
      if (signal() !== 'off') deskRef.current?.removeAttribute('inert');      // sofort, damit der Fokus gleich ins Fenster kann
      const el = screenRef.current;
      if (el) {
        // Monitor in die Bildmitte, aber nie unter den Header: Auf kleinen Handys ist er fast so hoch wie das Bild
        const r = el.getBoundingClientRect(), free = (document.querySelector('nav')?.getBoundingClientRect().bottom ?? 0) + 12;
        const top = Math.max(free, (window.innerHeight - r.height) / 2);
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (r.top < free || r.bottom > window.innerHeight - 8) window.scrollBy({ top: r.top - top, behavior: calm ? 'auto' : 'smooth' });
      }
      if (id === 'terminal' || isFolder(id)) openWin(id); else openApp(id);
    };
    window.addEventListener('desktop:open', onOpen);
    return () => window.removeEventListener('desktop:open', onOpen);
  }, [boot, signal, openWin, openApp]);

  // Neuer Erfolg: Der Zähler in der Taskleiste leuchtet kurz auf
  useEffect(() => {
    let timer = 0;
    const onNew = () => { setFresh(true); window.clearTimeout(timer); timer = window.setTimeout(() => setFresh(false), 2400); };
    window.addEventListener(AWARD_EVENT, onNew);
    return () => { window.clearTimeout(timer); window.removeEventListener(AWARD_EVENT, onNew); };
  }, []);

  // Die Präsentation gibt zum ersten Mal den Desktop frei (geschlossen oder verkleinert): Die Figur sagt etwas dazu
  const covered = SLIDES && state.wins.slides.open && !state.wins.slides.min;
  const found = useRef(!SLIDES);
  useEffect(() => {
    if (covered || found.current || power !== 'on') return;
    found.current = true;
    if (!phone) say(DECK_FOUND[langRef.current]);       // am Handy steht der Satz auf dem Homescreen
  }, [covered, power, say, phone]);
  // Solange sie den Desktop verdeckt, sind die Symbole darunter weder mit der Tabulatortaste noch für Screenreader da
  useEffect(() => { iconsRef.current?.toggleAttribute('inert', covered); }, [covered]);

  const launch = (sc: Shortcut) => {
    if (sc.win === 'github' || sc.win === 'awards') return openApp(sc.win, sc.id);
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
    // Die Präsentation füllt den Desktop aus und bleibt, wo sie ist
    if (!desk || !el || id === 'slides' || desk.clientWidth < WIDE || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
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

  const kindOf = (id: WinId) => (id === 'terminal' ? 'term' : isFolder(id) ? 'files' : isGame(id) ? 'game' : id);
  const titleOf = (id: WinId) => {
    if (id === 'terminal') return file;
    if (isFolder(id)) return roots[id].name[lang];
    if (id === 'github') return 'GitHub';
    return id === 'film' ? FILM.file[lang] : id === 'slides' ? DECK_FILE[lang] : id === 'awards' ? t('awards.title') : `${id}.exe`;
  };
  const iconOf = (id: WinId): OsIconKey => (
    id === 'terminal' ? 'terminal' : isFolder(id) ? roots[id].icon : id === 'film' ? 'video' : id === 'slides' ? 'slides' : id === 'awards' ? 'trophy'
      : id === 'github' ? 'github' : 'game'
  );

  // bare: ohne Titelzeile (Stories am Handy bringen ihren eigenen Kopf mit)
  const frame = (id: WinId, n: number, body: ReactNode, bare = false) => {
    const w = state.wins[id], shown = w.open && !w.min;
    return (
      <section
        key={id}
        ref={(el) => { winRefs.current[id] = el; }}
        className={`wos-win wos-win--${kindOf(id)}${id === active ? ' is-active' : ''}`}
        style={{ zIndex: 10 + w.z, '--dx': `${w.dx}px`, '--dy': `${w.dy}px`, '--n': n } as React.CSSProperties}
        hidden={!shown}
        tabIndex={-1}
        aria-label={titleOf(id)}
        onPointerDownCapture={() => { if (id !== active) dispatch({ type: 'focus', id }); }}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); closeWin(id); } }}
      >
        {!bare && <header className="wos-title" onPointerDown={drag(id)}>
          <button type="button" className="wos-ctl wos-ctl--home" aria-label={t(phone ? 'os.showHome' : 'os.showDesktop')} onClick={() => (phone ? closeWin(id) : dispatch({ type: 'home' }))}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            <span>{t(phone ? 'os.home' : 'os.desktop')}</span>
          </button>
          <span className="wos-title-ico"><OsIcon icon={iconOf(id)} size={15} /></span>
          <b>{titleOf(id)}</b>
          <button type="button" className="wos-ctl wos-ctl--min" aria-label={t('os.minimize')} onClick={() => dispatch({ type: 'min', id })}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 9.5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <button type="button" className="wos-ctl wos-ctl--close" aria-label={t('os.close')} onClick={() => closeWin(id)}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </header>}
        <div className="wos-body">{body}</div>
      </section>
    );
  };

  // Die Liste der Erfolge hat ihren festen Knopf in der Taskleiste und steht deshalb nicht bei den offenen Fenstern
  const tasks = ORDER.filter((id) => id !== 'awards' && state.wins[id].open);
  const taskKey = tasks.join(' ');

  // Viele offene Fenster auf schmalem Bildschirm: Die Reihe lässt sich schieben. Das aktive Fenster bleibt im Blick,
  // und an den Rändern zeigt ein Verlauf, dass dort noch etwas liegt.
  useEffect(() => {
    const list = tasksRef.current;
    if (!list) return;
    const mark = () => {
      const more = list.scrollWidth - list.clientWidth;
      list.classList.toggle('is-more-l', list.scrollLeft > 2);
      list.classList.toggle('is-more-r', list.scrollLeft < more - 2);
    };
    const el = list.querySelector<HTMLElement>('.wos-task.is-active');
    if (el) {
      const l = list.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.left < l.left) list.scrollLeft -= l.left - r.left + 6; else if (r.right > l.right) list.scrollLeft += r.right - l.right + 6;
    }
    mark();
    list.addEventListener('scroll', mark, { passive: true });
    const ro = 'ResizeObserver' in window ? new ResizeObserver(mark) : null;
    ro?.observe(list);
    return () => { list.removeEventListener('scroll', mark); ro?.disconnect(); };
  }, [taskKey, active]);

  const windows = (
    <>
      {TERMINAL && frame('terminal', 0, <TerminalApp onFile={setFile} onOpen={openFromTerminal} />)}
      {FOLDERS.map((id, i) => frame(id, i + 1, state.wins[id].open && (
        <Explorer root={id} path={state.wins[id].path} onNav={(path) => dispatch({ type: 'nav', id, path })} onProject={openProject} onApp={openApp} say={say} />
      )))}
      {GAMES.map((id, i) => {
        const Game = id === 'pong' ? Pong : Snake;
        return frame(id, i + 1, state.wins[id].open && <Game say={sayInGame} active={id === active && power === 'on'} />);
      })}
      {frame('film', 2, state.wins.film.open && <Film say={sayInGame} active={active === 'film' && power === 'on'} />)}
      {frame('github', 2, state.wins.github.open && <GitHubApp />)}
      {frame('awards', 3, state.wins.awards.open && <Awards />)}
      {SLIDES && frame('slides', 0, state.wins.slides.open && (
        <Slides front={active === 'slides'} on={power === 'on'} stories={phone} onEnd={() => closeWin('slides')} />
      ), phone)}
    </>
  );
  const sayRow = (
    <div className={`wos-say${toast && said ? ' is-on' : ''}`} aria-hidden>
      <div className="wos-say-in">
        <div className="wos-say-row"><SayHead on={toast && !!said} text={said} /><p>{said}</p></div>
      </div>
    </div>
  );
  const bootLayer = power !== 'on' && (
    <div className="wos-boot">
      {power === 'off' ? (cabled === null ? null : cabled ? (
        // Am Kabel schaltet die Bühne: kein Knopf, der Bildschirm wartet auf das Signal
        <p className="wos-power wos-power--wait"><i aria-hidden /><span>{t('os.noSignal')}</span></p>
      ) : (
        <button type="button" className="wos-power" onClick={() => boot()}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M12 3.5v7.5M7 6.3a7.5 7.5 0 1 0 10 0" /></svg>
          <span>{t(phone ? 'os.powerPhone' : 'os.power')}</span>
        </button>
      )) : (
        <div className="wos-booting" role="status">
          <b>hoffja<i>OS</i></b>
          <span className="wos-boot-bar"><i /></span>
          <small>{t('os.booting')}</small>
        </div>
      )}
    </div>
  );

  if (phone) {
    const awardsLabel = t('awards.count').replace('{n}', String(got)).replace('{m}', String(awards.length));
    return (
      <div className="wterm wterm--phone">
        <div className={`wterm-case${rx ? ' is-rx' : ''}`}>
          <div ref={screenRef} className={`wterm-screen wos wos--phone is-${power}${rx ? ' is-rx' : ''}`} data-station-port role="group" aria-label={t('os.screenPhone')}>
            <div className="wos-desk" ref={deskRef}>
              <div className="wos-area" ref={areaRef}>
                <div className="whs" ref={(el) => { iconsRef.current = el; }}>
                  <p className="whs-status" aria-hidden>
                    <span>{clock}</span>
                    <svg width="34" height="12" viewBox="0 0 34 12" fill="currentColor"><path d="M0 8h2.4v4H0zM4 6h2.4v6H4zM8 3.5h2.4V12H8zM12 1h2.4v11H12z" /><rect x="19.6" y="1.6" width="11.8" height="8.8" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M21.6 3.6h6v4.8h-6zM32.6 4.4h1.4v3.2h-1.4z" /></svg>
                  </p>
                  <p className="whs-title">hoffja<i>OS</i></p>
                  <p className="whs-found">{DECK_HOME[lang]}</p>
                  <ul className="whs-apps">
                    {APPS.map((sc) => (
                      <li key={sc.id}>
                        <button
                          type="button" className={`wos-icon${sc.id === 'awards' && fresh ? ' is-new' : ''}`} ref={(el) => { iconRefs.current[sc.id] = el; }}
                          aria-label={sc.id === 'awards' ? `${sc.name[lang]}: ${awardsLabel}` : undefined} onClick={() => launch(sc)}
                        >
                          <span className={`wos-icon-pic is-${sc.icon}`}>
                            <OsIcon icon={sc.icon} size={28} />
                            {sc.id === 'awards' && <b aria-hidden>{got}/{awards.length}</b>}
                          </span>
                          <span className="wos-icon-name">{sc.name[lang]}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <a className="whs-dock" href="#contact"><OsIcon icon="mail" size={18} /><span>{t('os.hello')}</span></a>
                </div>
                {windows}
              </div>
              {sayRow}
            </div>
            {bootLayer}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{said}</p>
      </div>
    );
  }

  return (
    <div className="wterm">
      <div className={`wterm-case${rx ? ' is-rx' : ''}`}>
      <div ref={screenRef} className={`wterm-screen wos is-${power}${rx ? ' is-rx' : ''}`} data-station-port data-spot="screen" role="group" aria-label={t('os.screen')}>
        <div className="wos-desk" ref={deskRef}>
          <div className="wos-area" ref={areaRef}>
            <ul className="wos-icons" ref={(el) => { iconsRef.current = el; }}>
              {SHORTCUTS.map((sc) => (
                <li key={sc.id}>
                  <button type="button" className="wos-icon" ref={(el) => { iconRefs.current[sc.id] = el; }} onClick={() => launch(sc)}>
                    <span className={`wos-icon-pic is-${sc.icon}`}><OsIcon icon={sc.icon} size={26} /></span>
                    <span className="wos-icon-name">{sc.name[lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
            {windows}
          </div>
          {sayRow}
        </div>
        <div className="wos-bar">
          <button type="button" className="wos-home" disabled={power !== 'on'} aria-label={t('os.showDesktop')} onClick={() => dispatch({ type: 'home' })}>
            <OsIcon icon="home" size={16} />
          </button>
          <ul className="wos-tasks" ref={tasksRef}>
            {tasks.map((id) => (
              <li key={id}>
                <button type="button" className={`wos-task${id === active ? ' is-active' : ''}`} aria-pressed={id === active} onClick={() => task(id)}>
                  <OsIcon icon={iconOf(id)} size={15} /><span>{titleOf(id)}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button" ref={(el) => { iconRefs.current.awards = el; }}
            className={`wos-tray${active === 'awards' ? ' is-active' : ''}${fresh ? ' is-new' : ''}`}
            disabled={power !== 'on'} aria-pressed={active === 'awards'}
            aria-label={t('awards.count').replace('{n}', String(got)).replace('{m}', String(awards.length))}
            onClick={() => (active === 'awards' ? dispatch({ type: 'min', id: 'awards' }) : openApp('awards'))}
          >
            <OsIcon icon="trophy" size={15} /><span aria-hidden>{got}/{awards.length}</span>
          </button>
          <a className="wos-hello" href="#contact"><OsIcon icon="mail" size={15} /><span>{t('os.hello')}</span></a>
          <span className="wos-clock" aria-hidden>{clock}</span>
        </div>
        {bootLayer}
        <CursorFx screen={screenRef} on={power === 'on'} />
        {/* Cursor-Spotlight: Der Bildschirm zieht es in sich hinein wie ein Button (fx/Spotlight.tsx). Hier liegt das
            kleine Licht, das dabei eindringt, und der Puls, der beim Verlassen über den Rand läuft. */}
        <div className="wterm-spot" data-spot-mirror="core" aria-hidden />
        <i className="spot-pulse" aria-hidden />
      </div>
      </div>
      <div className="wterm-arm" aria-hidden><i /></div>
      <p className="sr-only" aria-live="polite">{said}</p>
    </div>
  );
}
