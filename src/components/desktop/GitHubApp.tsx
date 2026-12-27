import { useEffect, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { projects } from '../../data/projects';
import { GH_CALENDAR, GH_LOGIN, GH_URL, PICKED, loadLive, type LiveData } from '../../data/github';
import { OsIcon } from './OsIcon';

/**
 * GitHub im Monitor: Profil, ausgewählte Repos und, sobald der eigene Server sie liefert, Zahlen, Sprachen und (mit
 * GH_CALENDAR) das Beitragsraster (data/github.ts). Ohne diese Daten bleibt das Fenster vollständig: Es zeigt dann Profil und Repos.
 * Bewusst keine Liste der letzten Aktivitäten.
 */

const TOP = 5;           // so viele Sprachen stehen einzeln da, der Rest als „weitere“
const picked = PICKED.flatMap((pick) => {
  const p = pick.project ? projects.find((x) => x.key === pick.project) : undefined;
  const title = pick.title ?? p?.title, tag = pick.tag ?? p?.tag, stack = pick.stack ?? p?.stack ?? [];
  // Private Repos sind nur verlinkt, wenn ihr Projekt das Repo selbst verlinkt
  const href = pick.private ? p?.github ?? null : `${GH_URL}/${pick.repo}`;
  return title && tag ? [{ repo: pick.repo, title, tag, stack, href, locked: !!pick.private }] : [];
});

export function GitHubApp() {
  const { t, lang } = useLang();
  const [live, setLive] = useState<LiveData | null>(null);
  useEffect(() => {
    let on = true;
    loadLive().then((d) => { if (on) setLive(d); });
    return () => { on = false; };
  }, []);

  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  const num = (n: number) => n.toLocaleString(locale);
  const pct = (share: number) => `${share < 0.01 ? '<1' : Math.round(share * 100)} %`;
  const date = (iso: string | null, opts: Intl.DateTimeFormatOptions) => {
    const d = iso ? new Date(iso) : null;
    return d && !Number.isNaN(d.getTime()) ? d.toLocaleString(locale, opts) : null;
  };

  const top = live ? live.languages.slice(0, TOP) : [];
  const rest = live ? live.languages.slice(TOP).reduce((sum, l) => sum + l.share, 0) : 0;
  const langs = rest > 0.004 ? [...top, { name: t('os.github.other'), share: rest }] : top;
  const cal = live?.calendar ?? null;
  const stats = live ? [
    live.repos !== null && { n: live.repos, label: t('os.github.repos') },
    cal && cal.total !== null && { n: cal.total, label: t('os.github.contributions') },
  ].filter((s): s is { n: number; label: string } => !!s) : [];
  const stand = live ? date(live.updated, { dateStyle: 'medium', timeStyle: 'short' }) : null;
  const newTab = <span className="sr-only"> ({t('os.newTab')})</span>;

  return (
    <div className="wgh">
      <div className="wgh-head">
        <span className="wgh-mark"><OsIcon icon="github" size={20} /></span>
        <p className="wgh-who"><b>{GH_LOGIN}</b><span>{GH_URL.replace('https://', '')}</span></p>
        <a className="wfx-btn is-main" href={GH_URL} target="_blank" rel="noopener noreferrer">
          <OsIcon icon="link" size={15} /><span className="wgh-open">{t('os.github.open')}</span>{newTab}
        </a>
      </div>
      <div className="wgh-body">
        <p className="wgh-lead">{t('os.github.lead')}</p>
        {stats.length > 0 && (
          <dl className="wgh-stats">
            {stats.map((s) => <div key={s.label}><dd>{num(s.n)}</dd><dt>{s.label}</dt></div>)}
          </dl>
        )}
        {cal && GH_CALENDAR && (
          <section className="wgh-sec">
            <h3>{t('os.github.calendar')}</h3>
            <div className="wgh-grid" role="img" aria-label={t('os.github.calendarLabel')}>
              {cal.weeks.map((week, i) => (
                <span key={i}>{week.map((level, d) => <i key={d} data-l={level} />)}</span>
              ))}
            </div>
            <p className="wgh-key" aria-hidden>
              <span>{t('os.github.less')}</span>
              {[0, 1, 2, 3, 4].map((l) => <i key={l} data-l={l} />)}
              <span>{t('os.github.more')}</span>
            </p>
          </section>
        )}
        {langs.length > 0 && (
          <section className="wgh-sec">
            <h3>{t('os.github.languages')}</h3>
            <div className="wgh-bar" aria-hidden>
              {langs.map((l, i) => <i key={l.name} data-n={i} style={{ flexGrow: Math.round(l.share * 1000) }} />)}
            </div>
            <ul className="wgh-langs">
              {langs.map((l, i) => <li key={l.name}><i data-n={i} aria-hidden /><b>{l.name}</b><span>{pct(l.share)}</span></li>)}
            </ul>
          </section>
        )}
        <section className="wgh-sec">
          <h3>{t('os.github.picked')}</h3>
          <ul className="wgh-repos">
            {picked.map(({ repo, title, tag, stack, href, locked }) => {
              const pushed = date(live?.list.find((r) => r.name === repo)?.pushed ?? null, { month: 'short', year: 'numeric' });
              const text = (
                <span className="wgh-repo">
                  <b>{title}</b>
                  <span>{tag[lang]}</span>
                  <small>{stack.join(' · ')}{pushed && <em>{t('os.github.pushed').replace('{d}', pushed)}</em>}</small>
                </span>
              );
              const lock = locked && <span className="wgh-lock"><OsIcon icon="lock" size={15} />{t('os.github.private')}</span>;
              return (
                <li key={repo}>
                  {href ? (
                    <a className={`wgh-row${locked ? ' has-lock' : ''}`} href={href} target="_blank" rel="noopener noreferrer" title={locked ? t('projects.repoPrivateHint') : undefined}>
                      {text}
                      {lock}
                      <span className="wgh-go"><OsIcon icon="link" size={16} /></span>
                      {newTab}
                    </a>
                  ) : (
                    <div className="wgh-row is-locked">{text}{lock}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
        {stand && <p className="wgh-foot">{t('os.github.updated').replace('{d}', stand)}</p>}
      </div>
    </div>
  );
}
