import { useLang } from '../../i18n/LanguageContext';
import { awards } from '../../data/achievements';
import { countDone, useAwards } from '../../achievements/store';
import { OsIcon } from './OsIcon';

/**
 * Liste der Erfolge im Monitor. Offene Erfolge zeigen, was zu tun ist, versteckte nur einen Hinweis.
 * Der Stand kommt aus achievements/store.ts und ändert sich hier sofort, wenn irgendwo etwas freigeschaltet wird.
 */
export function Awards() {
  const { t, lang } = useLang();
  const state = useAwards();
  const done = countDone(state), total = awards.length;
  return (
    <div className="waw">
      <div className="waw-head">
        <p>{t('awards.count').replace('{n}', String(done)).replace('{m}', String(total))}</p>
        <span className="waw-meter" aria-hidden><i style={{ transform: `scaleX(${done / total})` }} /></span>
      </div>
      <ul className="waw-list" tabIndex={0} aria-label={t('awards.title')}>
        {awards.map((a) => {
          const got = !!state.done[a.id], hidden = !!a.secret && !got;
          const have = state.parts[a.id]?.length ?? 0;
          return (
            <li key={a.id} className={got ? 'is-done' : undefined}>
              <span className="waw-ico"><OsIcon icon={got ? 'trophy' : 'lock'} size={20} /></span>
              <div className="waw-text">
                <b>{hidden ? <><span aria-hidden>???</span><span className="sr-only">{t('awards.secret')}</span></> : a.title[lang]}</b>
                <p>{got ? a.text[lang] : a.hint[lang]}</p>
              </div>
              {got
                ? <span className="waw-ok"><OsIcon icon="check" size={16} /><span className="sr-only">{t('awards.done')}</span></span>
                : <span className="waw-n">{a.goal ? `${have}/${a.goal}` : <span className="sr-only">{t('awards.open')}</span>}</span>}
            </li>
          );
        })}
      </ul>
      {done === total && (
        <p className="waw-all">
          <span>{t('awards.all')}</span>
          <a className="wfx-btn is-main" href="#contact"><OsIcon icon="mail" size={15} />{t('os.hello')}</a>
        </p>
      )}
    </div>
  );
}
