import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { CV_HREF, LOCKED_SAY, osProjects, pathSteps, resolve, roots, usedIn, usedInSay, type AppId, type Doc, type Entry, type RootId } from '../../data/desktop';
import { projectOrigins, type Project } from '../../data/projects';
import { skillExtras, skillGroups } from '../../data/skills';
import { skillIcons, type SkillIconKey } from '../../data/skillIcons';
import { OsIcon } from './OsIcon';
import { collect, unlock } from '../../achievements/store';

type Props = {
  root: RootId;
  path: string[];
  onNav: (path: string[]) => void;
  /** Projektordner öffnen, egal in welchem Fenster er liegt. */
  onProject: (key: string) => void;
  /** Spiel in seinem eigenen Fenster starten. */
  onApp: (app: AppId) => void;
  /** Die Figur sagt einen Satz dazu. */
  say: (text?: string) => void;
};

/** Ordner, der nur Dateien und Verknüpfungen enthält: Seine Dateien stehen als Reihe über der Vorschau. */
const isLeaf = (e: Entry) => e.type === 'folder' && e.children.length > 0 && e.children.every((c) => c.type !== 'folder' && c.type !== 'locked');

/** Wie oft schon an einem verschlossenen Ordner gerüttelt wurde, je Ordner: bestimmt den nächsten Satz der Figur. */
const rattled = new Map<string, number>();
const TANGERINE = '#F58220';

/**
 * Dateifenster des Desktops: Pfadleiste, darunter ein Ordner als Raster oder eine Datei in der Vorschau.
 * Der Inhalt kommt aus data/desktop.ts.
 */
export function Explorer({ root, path, onNav, onProject, onApp, say }: Props) {
  const { t, lang } = useLang();
  const bodyRef = useRef<HTMLDivElement>(null);
  const { entry, trail } = resolve(roots[root], path);
  const at = trail.slice(1).map((e) => e.id);          // Pfad, wie er wirklich aufgeht
  const parent = trail.length > 1 ? trail[trail.length - 2] : null;

  let grid: Entry[] | null = null;
  let strip: Entry[] | null = null;
  type FileEntry = Extract<Entry, { type: 'file' }>;
  let file: FileEntry | null = null;
  let base = at;                                        // Ordner, in dem die gezeigten Einträge liegen
  if (entry.type === 'folder') {
    if (isLeaf(entry)) {
      strip = entry.children;
      file = entry.children.find((c): c is FileEntry => c.type === 'file') ?? null;
    } else grid = entry.children;
  } else if (entry.type === 'file') {
    file = entry;
    base = at.slice(0, -1);
    if (parent && isLeaf(parent)) strip = (parent as Extract<Entry, { type: 'folder' }>).children;
  }
  const up = strip ? base.slice(0, -1) : at.slice(0, -1);
  const crumbs = strip ? trail.slice(0, base.length + 1) : trail;

  // Neuer Ordner oder neue Datei: Die Ansicht beginnt oben. Ist der angeklickte Eintrag dabei verschwunden,
  // geht der Fokus in die neue Ansicht statt verloren, die Tabulatortaste macht dort weiter.
  const where = at.join('/');
  const first = useRef(true);
  // Projektordner geöffnet, egal auf welchem Weg (Klick, Terminal, Skill-Liste): zählt für den Erfolg „projects“
  const folder = at[0];
  useEffect(() => { if (root !== 'about' && folder && osProjects.some((p) => p.key === folder)) collect('projects', folder); }, [root, folder]);
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    body.scrollTop = 0;
    if (first.current) { first.current = false; return; }
    const el = document.activeElement as HTMLButtonElement | null;
    if (!el || el === document.body || el.disabled) body.focus({ preventScroll: true });
  }, [where]);

  const open = (e: Entry) => {
    say(e.say?.[lang]);
    if (e.type === 'folder' || e.type === 'file') onNav([...base, e.id]);
    else if (e.type === 'card') window.dispatchEvent(new CustomEvent('projects:open', { detail: e.project }));
    else if (e.type === 'app') onApp(e.app);
  };

  // Verschlossener Ordner: Er rüttelt kurz, das Schloss leuchtet auf, die Figur sagt, dass er zu bleibt.
  const rattle = (e: Entry, el: HTMLElement) => {
    const n = rattled.get(e.id) ?? 0, skip = e.say ? 1 : 0;
    rattled.set(e.id, n + 1);
    say(n < skip ? e.say?.[lang] : LOCKED_SAY[(n - skip) % LOCKED_SAY.length][lang]);
    // Läuft vom letzten Klick noch etwas, beginnt es von vorn
    const lock = el.querySelector<HTMLElement>('.wfx-end');
    if (lock) {
      lock.getAnimations().forEach((a) => a.cancel());
      lock.animate([{ color: TANGERINE }, { color: TANGERINE, offset: 0.6 }, { color: getComputedStyle(lock).color }], { duration: 900 });
    }
    el.getAnimations().forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); });
    el.animate({ transform: ['none', 'translateX(-4px)', 'translateX(4px)', 'translateX(-2px)', 'none'] }, { duration: 320, easing: 'ease-out' });
  };

  const tile = (e: Entry, row: boolean) => {
    const on = !!file && e.id === file.id;
    const inner = (
      <>
        <span className="wfx-ico"><OsIcon icon={e.icon} size={row ? 16 : 22} /></span>
        <span className="wfx-name">
          <b>{e.name[lang]}</b>
          {!row && e.hint && <small>{e.hint[lang]}</small>}
        </span>
      </>
    );
    const cls = `wfx-item wfx-item--${e.type}${on ? ' is-on' : ''}`;
    if (e.type === 'locked') {
      return (
        <button key={e.id} type="button" className={cls} onClick={(ev) => rattle(e, ev.currentTarget)}>
          {inner}
          <span className="wfx-end"><OsIcon icon="lock" size={15} /></span>
          <span className="sr-only"> ({t('os.locked')})</span>
        </button>
      );
    }
    return e.type === 'link' ? (
      <a key={e.id} className={cls} href={e.href} target="_blank" rel="noopener noreferrer" onClick={() => say(e.say?.[lang])}>
        {inner}<span className="sr-only"> ({t('os.newTab')})</span>
      </a>
    ) : (
      <button key={e.id} type="button" className={cls} aria-current={on ? 'true' : undefined} onClick={() => open(e)}>{inner}</button>
    );
  };

  // Raster: Einträge mit gleicher Zwischenüberschrift stehen zusammen
  const groups: { label: string; items: Entry[] }[] = [];
  for (const e of grid ?? []) {
    const label = e.group?.[lang] ?? '';
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(e); else groups.push({ label, items: [e] });
  }

  return (
    <div className="wfx">
      <div className="wfx-path">
        <button type="button" className="wfx-up" disabled={!at.length} aria-label={t('os.back')} onClick={() => onNav(up)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <ol>
          {crumbs.map((e, i) => (
            <li key={e.id}>
              {i < crumbs.length - 1
                ? <button type="button" onClick={() => onNav(at.slice(0, i))}>{e.name[lang]}</button>
                : <span aria-current="location">{e.name[lang]}</span>}
            </li>
          ))}
        </ol>
      </div>
      {strip && <div className="wfx-strip">{strip.map((e) => tile(e, true))}</div>}
      <div className={`wfx-body${file?.doc.kind === 'skills' ? ' is-flush' : ''}`} ref={bodyRef} tabIndex={-1}>
        {grid && (grid.length ? groups.map((g) => (
          <section key={g.label || 'all'} className="wfx-group">
            {g.label && <h4>{g.label}</h4>}
            <div className="wfx-grid">{g.items.map((e) => tile(e, false))}</div>
          </section>
        )) : <p className="wfx-hint">{t('os.empty')}</p>)}
        {file && <Viewer key={where} doc={file.doc} onNav={onNav} base={base} onProject={onProject} say={say} />}
      </div>
    </div>
  );
}

type ViewerProps = { doc: Doc; base: string[]; onNav: (path: string[]) => void; onProject: (key: string) => void; say: (text?: string) => void };

function Viewer({ doc, base, onNav, onProject, say }: ViewerProps) {
  const { t, lang } = useLang();
  const p = 'key' in doc ? osProjects.find((q) => q.key === doc.key) : undefined;

  if (doc.kind === 'project' && p) return <ProjectInfo p={p} onClip={p.clip ? () => onNav([...base, 'clip']) : undefined} />;
  if (doc.kind === 'video' && p?.clip) return <Clip p={p} />;
  if (doc.kind === 'image' && p?.image) return <div className="wfx-media"><img src={p.image} alt={p.title} loading="lazy" /></div>;
  if (doc.kind === 'skills') return <SkillFile group={doc.group} onProject={onProject} say={say} />;
  if (doc.kind === 'path') {
    return (
      <ol className="wfx-way">
        {pathSteps.map((s) => (
          <li key={s.title.de} className={`is-${s.tone}`}>
            <span className="wfx-kicker">{s.tag[lang]}</span>
            <h3>{s.title[lang]}</h3>
            <p>{s.text[lang]}</p>
            {s.points && <ul>{s.points.map((x) => <li key={x.de}>{x[lang]}</li>)}</ul>}
          </li>
        ))}
      </ol>
    );
  }
  if (doc.kind === 'search') {
    const de = lang === 'de';
    const rows: [string, string][] = de
      ? [['rolle', 'Festanstellung'], ['modell', 'remote | hybrid | vor Ort'], ['region', 'Saarland, Luxemburg'], ['verfügbar', 'ab sofort']]
      : [['role', 'permanent role'], ['mode', 'remote | hybrid | on-site'], ['region', 'Saarland, Luxembourg'], ['available', 'now']];
    return (
      <pre className="wfx-json">
        {'{\n'}
        {rows.map(([k, v], i) => <span key={k}>{'  '}<i>"{k}"</i>: <b>"{v}"</b>{i < rows.length - 1 ? ',' : ''}{'\n'}</span>)}
        {'}'}
      </pre>
    );
  }
  if (doc.kind === 'cv') {
    return (
      <div className="wfx-cv">
        <span className="wfx-cv-ico"><OsIcon icon="pdf" size={34} /></span>
        <p>{t('popup.cvMessage')}</p>
        <a className="wfx-btn is-main" href={CV_HREF} download onClick={() => unlock('cv')}>{t('popup.cvConfirm')}</a>
      </div>
    );
  }
  return null;
}

function ProjectInfo({ p, onClip }: { p: Project; onClip?: () => void }) {
  const { t, lang } = useLang();
  return (
    <article className="wfx-doc">
      <p className="wfx-kicker">
        {p.origin ? projectOrigins[p.origin][lang] : t('os.other')}
        {p.wip && <em>{t('projects.wip')}</em>}
      </p>
      <h3>{p.title}</h3>
      <p className="wfx-tag">{p.tag[lang]}</p>
      <p className="wfx-text">{p.description[lang]}</p>
      <p className="wfx-label">{t('os.stack')}</p>
      <p className="wfx-stack">{p.stack.join(' · ')}</p>
      {(onClip || p.live || p.github) && (
        <p className="wfx-acts">
          {onClip && <button type="button" className="wfx-btn is-main" onClick={onClip}>{t('os.watchClip')}</button>}
          {p.live && <a className="wfx-btn" href={p.live} target="_blank" rel="noopener noreferrer">{t('projects.liveDemo')}<span className="sr-only"> ({t('os.newTab')})</span></a>}
          {p.github && (
            <a className="wfx-btn" href={p.github} target="_blank" rel="noopener noreferrer" title={p.repoPrivate ? t('projects.repoPrivateHint') : undefined}>
              GitHub{' '}
              {p.repoPrivate && <span className="wfx-lock"><OsIcon icon="lock" size={14} />{t('projects.repoPrivate')}</span>}
              <span className="sr-only"> ({t('os.newTab')})</span>
            </a>
          )}
        </p>
      )}
    </article>
  );
}

/** Clip eines Projekts: läuft ohne Ton los. */
function Clip({ p }: { p: Project }) {
  const { t } = useLang();
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.play().catch(() => { /* Autoplay gesperrt: Das Standbild bleibt stehen, die Bedienleiste ist da */ });
  }, []);
  return (
    <>
      <div className="wfx-media">
        <video ref={ref} src={p.clip} poster={p.poster ?? p.image} controls muted loop playsInline preload="metadata" aria-label={`${p.title}: ${t('projects.clip')}`} />
      </div>
      {p.wip && <p className="wfx-note">{t('projects.wipNote')}</p>}
    </>
  );
}

function SkillSvg({ icon }: { icon: SkillIconKey }) {
  const { path, evenOdd } = skillIcons[icon] as { path: string; evenOdd?: boolean };
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false"><path d={path} fillRule={evenOdd ? 'evenodd' : undefined} /></svg>;
}

/** Eine Spalte der Skill-Liste. Ein Klick auf einen Skill zeigt die Projekte, in denen er steckt. */
function SkillFile({ group, onProject, say }: { group: string; onProject: (key: string) => void; say: (text?: string) => void }) {
  const { t, lang } = useLang();
  const [picked, setPicked] = useState<string | null>(null);
  const g = skillGroups.find((x) => x.key === group);

  if (!g) {
    return (
      <dl className="wfx-extras">
        {skillExtras.map((x) => <div key={x.label.de}><dt>{x.label[lang]}</dt><dd>{x.items}</dd></div>)}
      </dl>
    );
  }
  const used = picked ? usedIn(picked) : [];
  return (
    <div className="wfx-skills">
      <h3 style={{ color: g.color }}>{g.label[lang]}</h3>
      <ul>
        {g.skills.map((s) => {
          const n = usedIn(s.label).length, shown = s.labelI18n?.[lang] ?? s.label;
          return (
            <li key={s.label}>
              {n ? (
                <button type="button" aria-pressed={picked === s.label} onClick={() => { setPicked(s.label); say(usedInSay(s.label, shown, lang)); }}>
                  <SkillSvg icon={s.icon} />{shown}<span className="wfx-n" aria-hidden>{n}</span>
                  <span className="sr-only"> ({n} {t(n === 1 ? 'os.project' : 'os.projects')})</span>
                </button>
              ) : <span><SkillSvg icon={s.icon} />{shown}</span>}
            </li>
          );
        })}
      </ul>
      {/* Bleibt am unteren Fensterrand stehen: Die Projekte zum gewählten Skill sind sofort da, die Liste springt nicht */}
      <div className="wfx-foot">
        {picked ? (
          <>
            <p className="wfx-label">{t('os.usedIn')}</p>
            <p className="wfx-acts">
              {used.map((q) => <button key={q.key} type="button" className="wfx-btn" onClick={() => onProject(q.key)}><OsIcon icon="folder" size={14} />{q.title}</button>)}
            </p>
          </>
        ) : <p className="wfx-hint">{t('os.pickSkill')}</p>}
      </div>
    </div>
  );
}
