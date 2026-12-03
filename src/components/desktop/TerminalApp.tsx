import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { FILM, type AppId, type RootId } from '../../data/desktop';
import { awards } from '../../data/achievements';
import { collect, countDone, resetAwards, unlock } from '../../achievements/store';

// Terminal auf dem Desktop der Wackelkopf-Figur (MonitorOS). Drei Dinge laufen hier:
//  1. Vorstellung: Während die Figur ihren Startsatz spricht, erscheinen die Stationen als Karten ('wackel:cue').
//  2. Fragen: Man wählt eine Frage, sie wird getippt und abgeschickt, die Figur antwortet in der Sprechblase
//     und im Terminal läuft die passende Ausgabe.
//  3. Befehle: help, ls, open, whoami, clear, erfolge und die Nummern der Fragen.
// Inhalte nur aus den Texten der Seite (about.p1, about.a1–a5, Hero, Footer).

type Lang = 'de' | 'en';
type Cls = '' | 'p' | 'k' | 's' | 'd';
type Seg = [cls: Cls, text: string];
type Card = { tag: string; title: string; sub: string; tone?: 'w' | 't' };
type Item =
  | { k: 'seg'; cls: Cls; text: string }
  | { k: 'q'; text: string }
  | { k: 'card'; card: Card }
  | { k: 'status'; text: string };
type Step =
  | { s: 'cmd'; text: string }
  | { s: 'out'; segs: Seg[] }
  | { s: 'card'; card: Card }
  | { s: 'status'; text: string };

const QUESTIONS = [1, 2, 3, 4, 5] as const;
const FILES: Record<Lang, string[]> = {
  de: ['jannik.ts', 'lernweg.ts', 'workflow.ts', 'stack.ts', 'suche.ts', 'wackelkopf.ts'],
  en: ['jannik.ts', 'path.ts', 'workflow.ts', 'stack.ts', 'search.ts', 'bobblehead.ts'],
};
const INTRO_STEPS = 5;
const emitTyping = (on: boolean) => window.dispatchEvent(new CustomEvent('wackel:typing', { detail: on }));

/** Vorstellung: Schritt i gehört zum i-ten Satz der Figur. */
function intro(i: number, lang: Lang): Step[] {
  const de = lang === 'de';
  switch (i) {
    case 0:
      return [
        { s: 'cmd', text: 'whoami' },
        { s: 'card', card: { tag: 'Saarlouis', title: 'Jannik Hoff', sub: de ? 'Software Developer · KI & Automatisierung' : 'Software Developer · AI & Automation', tone: 'w' } },
        { s: 'cmd', text: de ? 'jannik werdegang' : 'jannik path' },
      ];
    case 1:
      return [{ s: 'card', card: { tag: de ? 'Gelernt' : 'Learned', title: 'Developer Akademie', sub: de ? 'Programmieren von Hand und von Grund auf' : 'Programming by hand, from the ground up' } }];
    case 2:
      return [{ s: 'card', card: { tag: de ? '6 Monate' : '6 months', title: de ? 'Digitalagentur' : 'Digital agency', sub: de ? 'AI & Automation, eigene Projekte verantwortet' : 'AI & automation, responsible for my own projects' } }];
    case 3:
      return [{ s: 'card', card: { tag: de ? 'Heute' : 'Today', title: de ? 'Web-Apps, Automatisierungen, KI-Agenten' : 'Web apps, automations, AI agents', sub: de ? 'viel mit Coding-Agenten wie Claude Code' : 'a lot of it with coding agents such as Claude Code', tone: 't' } }];
    default:
      return [{ s: 'status', text: de ? 'Festanstellung · remote, hybrid oder vor Ort · Saarland und Luxemburg · ab sofort verfügbar' : 'Permanent role · remote, hybrid or on-site · Saarland and Luxembourg · available now' }];
  }
}

/** Ausgabe zu Frage n. */
function scene(n: number, lang: Lang): Step[] {
  const de = lang === 'de';
  switch (n) {
    case 1:
      return [
        { s: 'cmd', text: de ? 'jannik lernweg' : 'jannik learning-path' },
        { s: 'out', segs: [
          ['d', '▸ '], ['s', 'Developer Akademie\n'],
          ['d', de ? '  von Hand und von Grund auf\n' : '  by hand, from the ground up\n'],
          ['d', '▸ '], ['s', de ? 'Digitalagentur\n' : 'Digital agency\n'],
          ['d', de ? '  6 Monate · AI & Automation\n' : '  6 months · AI & automation\n'],
          ['d', de ? '  eigene Projekte verantwortet\n' : '  responsible for my own projects\n'],
        ] },
      ];
    case 2:
      return [
        { s: 'cmd', text: de ? 'workflow run protokoll' : 'workflow run minutes' },
        { s: 'out', segs: [
          ...(de
            ? ['Transkript lesen', 'KI-Workflow verarbeitet', 'Protokoll in Vorlage']
            : ['read transcript', 'AI workflow processes', 'minutes in template']
          ).flatMap((label, i): Seg[] => [['d', `[${i + 1}/3] `], ['', label.padEnd(24)], ['s', 'ok\n']]),
          ['k', de ? '→ Protokoll fertig\n' : '→ minutes ready\n'],
          ['d', de ? '# Einzelheiten bleiben intern\n' : '# details stay internal\n'],
        ] },
      ];
    case 3:
      return [
        { s: 'cmd', text: 'jannik stack --tree' },
        { s: 'out', segs: [
          ['k', de ? 'KI\n' : 'AI\n'],
          ['d', '├─ '], ['', 'Claude Code · Codex\n'],
          ['d', '└─ '], ['', 'n8n · MCP\n'],
          ['k', 'Web\n'],
          ['d', '└─ '], ['', 'TypeScript · React · Next.js\n'],
          ['k', de ? 'Betrieb\n' : 'Ops\n'],
          ['d', '└─ '], ['', 'Docker · Linux · nginx\n'],
        ] },
      ];
    case 4:
      return [
        { s: 'cmd', text: de ? 'jannik suche' : 'jannik looking-for' },
        { s: 'out', segs: [
          ['', '{\n  '], ['k', de ? '"rolle"' : '"role"'], ['', ': '], ['s', de ? '"Festanstellung"' : '"permanent role"'],
          ['', ',\n  '], ['k', de ? '"modell"' : '"mode"'], ['', ': '], ['s', de ? '"remote | hybrid | vor Ort"' : '"remote | hybrid | on-site"'],
          ['', ',\n  '], ['k', '"region"'], ['', ': '], ['s', de ? '"Saarland, Luxemburg"' : '"Saarland, Luxembourg"'],
          ['', ',\n  '], ['k', de ? '"verfügbar"' : '"available"'], ['', ': '], ['s', de ? '"ab sofort"' : '"now"'], ['', '\n}\n'],
        ] },
      ];
    default:
      return [
        { s: 'cmd', text: de ? 'jannik wackelkopf --warum' : 'jannik bobblehead --why' },
        { s: 'out', segs: [
          ['d', '▸ '], ['', de ? 'gebaut für einen Vortrag,\n  den man spielen kann\n' : 'built for a talk you can play\n'],
          ['d', '▸ '], ['', de ? 'statt Folien:\n  ein kleines Jump’n’Run\n' : 'instead of slides:\n  a small platformer\n'],
          ['d', '▸ '], ['k', de ? 'die Figur führte durchs Thema\n' : 'the figure was the guide\n'],
        ] },
      ];
  }
}

/** Was „open“ aufmacht: ein Ordnerfenster (wenn nötig mit einer Datei darin) oder ein Spiel. */
export type OpenTarget = { root: RootId; path?: string[] } | { app: AppId };
type Target = OpenTarget & { name: Record<Lang, string> };
const TARGETS: [RegExp, Target][] = [
  [/^proje[ck]t/, { root: 'projects', name: { de: 'Projekte', en: 'Projects' } }],
  [/^(ueber|über|about)/, { root: 'about', name: { de: 'Über mich', en: 'About me' } }],
  [/^(papierkorb|trash)/, { root: 'trash', name: { de: 'Papierkorb', en: 'Trash' } }],
  [/^(lebenslauf|cv)/, { root: 'about', path: ['cv'], name: { de: 'Lebenslauf', en: 'CV' } }],
  [/^skills/, { root: 'about', path: ['skills'], name: { de: 'Skills', en: 'Skills' } }],
  [/^pong/, { app: 'pong', name: { de: 'pong.exe', en: 'pong.exe' } }],
  [/^(ultra|video|film|3d|animation)/, { app: 'film', name: FILM.file }],
  [/^(erfolge|achievements|awards)/, { app: 'awards', name: { de: 'Erfolge', en: 'Achievements' } }],
  // steht nicht in der Hilfe: Wer „ls -a“ tippt, findet es
  [/^\.?snake/, { app: 'snake', name: { de: 'snake.exe', en: 'snake.exe' } }],
];

/** Ausgabe zu einem getippten Befehl. „open“ nennt zusätzlich das Fenster, das aufgehen soll. */
function command(raw: string, lang: Lang): { steps: Step[]; open?: Target; clear?: boolean; reset?: boolean } {
  const de = lang === 'de';
  const [first, ...rest] = raw.trim().toLowerCase().split(/\s+/);
  const name = first.replace(/^\.\//, '').replace(/\.exe$/, '');
  const echo: Step = { s: 'cmd', text: raw.trim() };
  if (name === 'clear' || name === 'cls') return { steps: [], clear: true };
  if (name === 'help' || name === 'hilfe' || name === '?') {
    const rows: [string, string][] = de
      ? [['help', 'diese Liste'], ['ls', 'was hier liegt'], ['open projekte', 'Ordner öffnen'], ['pong', 'gegen mich spielen'], ['erfolge', 'was du geschafft hast'], ['whoami', 'wer hier sitzt'], ['clear', 'Ausgabe leeren'], ['1 bis 5', 'Frage stellen']]
      : [['help', 'this list'], ['ls', 'what is here'], ['open projects', 'open a folder'], ['pong', 'play against me'], ['achievements', 'what you have done'], ['whoami', 'who sits here'], ['clear', 'clear the output'], ['1 to 5', 'ask a question']];
    return { steps: [echo, { s: 'out', segs: rows.flatMap(([c, d]): Seg[] => [['k', c.padEnd(15)], ['d', `${d}\n`]]) }] };
  }
  if (name === 'ls' || name === 'dir') {
    const all = rest.some((r) => /^-\w*a/.test(r));
    return { steps: [echo, { s: 'out', segs: [
      ...(all ? [['d', '.snake\n'] as Seg] : []),
      ['s', de ? 'projekte/  ueber-mich/  papierkorb/\n' : 'projects/  about-me/  trash/\n'],
      ['', de ? 'lebenslauf.pdf  pong.exe\n' : 'cv.pdf  pong.exe\n'],
      ['', `${FILM.file[lang].replace(/ /g, '-')}\n`],
    ] }] };
  }
  if (name === 'whoami') {
    return { steps: [echo, { s: 'card', card: { tag: 'Saarlouis', title: 'Jannik Hoff', sub: de ? 'Software Developer · KI & Automatisierung' : 'Software Developer · AI & Automation', tone: 'w' } }] };
  }
  const list = name === 'erfolge' || name === 'achievements' || name === 'awards';
  if (list && rest[0] === 'reset') {
    return { steps: [echo, { s: 'out', segs: [['d', de ? 'Erfolge zurückgesetzt. Alles wieder offen.\n' : 'Achievements reset. Everything is open again.\n']] }], reset: true };
  }
  const direct = list || name === 'pong' || name === 'snake' || name === '.snake';
  if (name === 'open' || name === 'cd' || direct) {
    const what = direct ? name : rest.join(' ').replace(/^\.\//, '').replace(/[/.]+$/, '');
    // verschlossen, auch von hier aus (data/desktop.ts: second-brain)
    if (/^(second|brain)/.test(what)) return { steps: [echo, { s: 'out', segs: [['d', de ? 'second-brain: Zugriff verweigert. Das ist privat.\n' : 'second-brain: permission denied. That one is private.\n']] }] };
    const hit = TARGETS.find(([re]) => re.test(what));
    if (hit) {
      const to = hit[1], app = 'app' in to ? to.app : null;
      const verb = app && app !== 'awards' ? (de ? 'gestartet' : 'started') : de ? 'geöffnet' : 'opened';
      const segs: Seg[] = [['k', '→ '], ['', `${to.name[lang]} ${verb}\n`]];
      if (app === 'awards') segs.push(['d', `  ${countDone()} ${de ? 'von' : 'of'} ${awards.length}\n`]);
      return { steps: [echo, { s: 'out', segs }], open: to };
    }
    return { steps: [echo, { s: 'out', segs: [['d', de ? 'Das finde ich nicht. ls zeigt, was es gibt.\n' : 'I cannot find that. ls shows what is there.\n']] }] };
  }
  return { steps: [echo, { s: 'out', segs: [['d', de ? `Befehl nicht gefunden: ${name}. help zeigt, was geht.\n` : `Command not found: ${name}. help shows what works.\n`]] }] };
}

/** Fertige Ausgabe ohne Tippen (Sprachwechsel, Wiederherstellen). */
function still(steps: Step[]): Item[] {
  const out: Item[] = [];
  for (const st of steps) {
    if (st.s === 'cmd') out.push({ k: 'seg', cls: 'p', text: '$ ' }, { k: 'seg', cls: '', text: `${st.text}\n` });
    else if (st.s === 'out') for (const [cls, text] of st.segs) out.push({ k: 'seg', cls, text });
    else if (st.s === 'card') out.push({ k: 'card', card: st.card });
    else out.push({ k: 'status', text: st.text });
  }
  return out;
}

type Props = {
  /** Name der Datei, die gerade läuft: steht in der Titelzeile des Fensters. */
  onFile: (name: string) => void;
  /** Der Befehl „open“ öffnet ein Fenster des Desktops. */
  onOpen: (target: OpenTarget) => void;
};

export function TerminalApp({ onFile, onOpen }: Props) {
  const { t, lang } = useLang() as { t: (k: string) => string; lang: Lang };
  const [items, setItems] = useState<Item[]>([]);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [file, setFile] = useState(0);
  const job = useRef(0);
  const mounted = useRef(false);
  const activeRef = useRef<number | null>(null);
  const introAt = useRef(-1);            // letzter Schritt der Vorstellung, der auf dem Monitor angekommen ist
  const fast = useRef(false);
  const pending = useRef(0);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const reduce = useRef(false);
  const outRef = useRef<HTMLDivElement>(null);
  const cmds = useRef<string[]>([]);    // getippte Befehle seit der letzten Frage oder Vorstellung
  const asking = useRef(-1);             // Auftrag, der gerade eine Frage in die Eingabezeile tippt

  const pause = (ms: number) => (fast.current || reduce.current ? Promise.resolve() : new Promise<void>((r) => setTimeout(r, ms)));
  const push = (it: Item) => setItems((prev) => [...prev, it]);
  const grow = (text: string) => setItems((prev) => {
    const c = prev.slice();
    const lastIt = c[c.length - 1];
    if (lastIt && lastIt.k === 'seg') c[c.length - 1] = { ...lastIt, text };
    return c;
  });
  /** Tippt einen Textabschnitt in die Ausgabe. */
  const typeSeg = async (cls: Cls, text: string, ms: number, id: number) => {
    push({ k: 'seg', cls, text: '' });
    if (fast.current || reduce.current) { grow(text); return; }
    for (let i = 1; i <= text.length; i++) {
      if (id !== job.current) return;
      if (fast.current) { grow(text); return; }
      grow(text.slice(0, i));
      await pause(text[i - 1] === '\n' ? 90 : ms);
    }
  };
  const runSteps = async (steps: Step[], id: number) => {
    for (const st of steps) {
      if (id !== job.current) return;
      if (st.s === 'cmd') {
        push({ k: 'seg', cls: 'p', text: '$ ' });
        await typeSeg('', `${st.text}\n`, 42, id);
        await pause(160);
      } else if (st.s === 'out') {
        for (const [cls, text] of st.segs) await typeSeg(cls, text, 11, id);
      } else if (st.s === 'card') {
        push({ k: 'card', card: st.card });
        await pause(420);
      } else {
        push({ k: 'status', text: st.text });
        await pause(300);
      }
    }
  };
  /** Reiht Arbeit hinter die laufende Ausgabe; die Figur tippt, solange etwas läuft. */
  const enqueue = (fn: (id: number) => Promise<void>) => {
    const id = job.current;
    pending.current++;
    setBusy(true); emitTyping(true);
    chain.current = chain.current.then(async () => {
      try { if (id === job.current) await fn(id); } finally {
        pending.current--;
        if (pending.current === 0) { setBusy(false); emitTyping(false); }
      }
    });
  };

  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onCue = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (i === 0) { job.current++; fast.current = false; cmds.current = []; setItems([]); setPrompt(''); setActive(null); activeRef.current = null; setFile(0); }
      introAt.current = i;
      enqueue((id) => runSteps(intro(i, lang), id));
    };
    const onSkip = () => { fast.current = true; };
    // Sprache gewechselt: laufende Ausgabe ist abgebrochen, das Terminal zeigt denselben Stand fertig in der neuen Sprache
    if (mounted.current) {
      const n = activeRef.current;
      setPrompt('');
      const typed = cmds.current.flatMap((c) => still(command(c, lang).steps));
      if (n !== null) setItems([{ k: 'q', text: t(`about.q${n}`) }, ...still(scene(n, lang)), ...typed]);
      else setItems([...still(Array.from({ length: Math.min(INTRO_STEPS, introAt.current + 1) }, (_, i) => intro(i, lang)).flat()), ...typed]);
    }
    mounted.current = true;
    window.addEventListener('wackel:cue', onCue);
    window.addEventListener('wackel:skip', onSkip);
    return () => {
      job.current++;
      emitTyping(false);
      window.removeEventListener('wackel:cue', onCue);
      window.removeEventListener('wackel:skip', onSkip);
    };
    // enqueue/runSteps arbeiten nur mit Refs und Settern
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const fileName = FILES[lang][file] ?? FILES[lang][0];
  useEffect(() => { onFile(fileName); }, [fileName, onFile]);

  // Ausgabe bleibt am unteren Rand, wenn sie länger wird als der Bildschirm
  useEffect(() => {
    const el = outRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    el.classList.toggle('is-scrolled', el.scrollTop > 1);
  }, [items, busy]);

  /** Frage wählen: in die Eingabezeile tippen, abschicken, Figur antwortet, Ausgabe läuft. */
  const ask = (n: number) => {
    job.current++;
    fast.current = false;
    cmds.current = [];
    setActive(n); activeRef.current = n;
    asking.current = job.current;
    setPrompt('');
    const q = t(`about.q${n}`);
    // Sprechblase aus dem Blick (unter dem Header oder weiter oben)? Dann die Szene so holen, dass man die Figur sieht.
    const talk = document.querySelector('.wstage-talk');
    const nav = document.querySelector('nav');
    if (talk) {
      // Handy: so weit oben wie möglich, damit unter der Figur noch Fragen und Ausgabe ins Bild passen
      const top = talk.getBoundingClientRect().top, min = (nav?.getBoundingClientRect().bottom ?? 0) + (window.innerWidth <= 560 ? 12 : 40);
      if (top < min) window.scrollBy({ top: top - min, behavior: reduce.current ? 'auto' : 'smooth' });
    }
    enqueue(async (id) => {
      for (let i = 1; i <= q.length; i++) {
        if (id !== job.current) return;
        setPrompt(q.slice(0, i));
        await pause(24);
      }
      await pause(280);
      if (id !== job.current) return;
      setSent(true); setTimeout(() => setSent(false), 380);
      setPrompt('');
      asking.current = -1;
      setItems([{ k: 'q', text: q }]);
      setFile(n);
      collect('questions', String(n));
      window.dispatchEvent(new Event('wackel:nudge'));
      window.dispatchEvent(new CustomEvent('wackel:ask', { detail: t(`about.a${n}`) }));
      await pause(350);
      await runSteps(scene(n, lang), id);
    });
  };

  /** Getippten Befehl ausführen. Eine Zahl von 1 bis 5 stellt die Frage mit dieser Nummer. */
  const run = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    unlock('terminal');
    if (/^[1-5]$/.test(text)) { ask(Number(text)); return; }
    const res = command(text, lang);
    if (res.clear) {
      job.current++; fast.current = false; cmds.current = [];
      introAt.current = -1; setActive(null); activeRef.current = null; setItems([]); setFile(0);
      return;
    }
    if (res.reset) resetAwards();
    cmds.current.push(text);
    // Läuft noch eine Ausgabe, kommt sie sofort zu Ende; der neue Befehl wird dahinter wieder getippt
    fast.current = true;
    enqueue(async (id) => {
      fast.current = pending.current > 1;   // wartet schon der nächste Befehl, wird auch dieser nicht mehr getippt
      await runSteps(res.steps, id);
      if (id === job.current && res.open) onOpen(res.open);
    });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (asking.current === job.current) return;
    const text = prompt;
    setPrompt('');
    run(text);
  };

  // Aufeinanderfolgende Textabschnitte und Karten zu Blöcken zusammenfassen
  const blocks: ReactNode[] = [];
  let text: ReactNode[] = [];
  let cards: ReactNode[] = [];
  const flush = () => {
    if (text.length) { blocks.push(<pre key={`t${blocks.length}`} className="wterm-pre">{text}</pre>); text = []; }
    if (cards.length) { blocks.push(<div key={`c${blocks.length}`} className={`wterm-cards n${Math.min(3, cards.length)}`}>{cards}</div>); cards = []; }
  };
  items.forEach((it, i) => {
    if (it.k === 'seg') { if (cards.length) flush(); text.push(<span key={i} className={it.cls ? `t-${it.cls}` : undefined}>{it.text}</span>); }
    else if (it.k === 'card') {
      if (text.length) flush();
      cards.push(
        <div key={i} className={`wterm-card${it.card.tone ? ` is-${it.card.tone}` : ''}`}>
          <span className="wterm-card-tag">{it.card.tag}</span>
          <b>{it.card.title}</b>
          <small>{it.card.sub}</small>
        </div>,
      );
    } else {
      flush();
      blocks.push(it.k === 'q'
        ? <p key={i} className="wterm-q"><span aria-hidden>›</span>{it.text}</p>
        : <p key={i} className="wterm-status">{it.text.split(' · ').map((part, n) => <span key={n}>{part}</span>)}</p>);
    }
  });
  flush();

  return (
    <div className="wterm-app">
      <div className="wterm-out" ref={outRef} aria-hidden>
        {blocks}
        {!busy && items.length > 0 && <pre className="wterm-pre"><span className="t-p">$ </span><span className="wterm-cur" /></pre>}
      </div>
      <div className="wterm-ask">
        <form className={`wterm-prompt${sent ? ' is-sent' : ''}`} onSubmit={submit}>
          <span className="wterm-prompt-mark" aria-hidden>›</span>
          <input
            className="wterm-input" type="text" value={prompt}
            onChange={(e) => { if (asking.current !== job.current) setPrompt(e.target.value); }}
            placeholder={t('os.termHint')} aria-label={t('os.termHint')}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="send"
          />
          <button type="submit" className="wterm-enter" aria-label={t('os.send')} tabIndex={-1}>↵</button>
        </form>
        <ul className="wterm-qs" aria-label={t('about.ask')}>
          {QUESTIONS.map((n) => (
            <li key={n}>
              <button type="button" className="wterm-qbtn" aria-pressed={active === n} onClick={() => ask(n)}>
                {t(`about.q${n}`)}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="sr-only" aria-live="polite">{active ? t(`about.a${active}`) : ''}</p>
    </div>
  );
}
