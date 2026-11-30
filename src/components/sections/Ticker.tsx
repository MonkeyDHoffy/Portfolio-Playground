import { useLang } from '../../i18n/LanguageContext';

/** Laufband unter dem Hero: dunkles Band mit grünem Schein und Kante von Emerald zu Tangerine. */
export function Ticker() {
  const { t } = useLang();
  const items = [t('hero.tickerA'), t('hero.tickerB'), t('hero.tickerC'), t('hero.tickerD')];
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="ticker">
      <div className="ticker-run">
        {loop.map((item, i) => (
          <span key={i} className="ticker-item" aria-hidden={i >= items.length ? true : undefined}>
            <span className="ticker-text">{item}</span>
            <span className="ticker-sep" />
          </span>
        ))}
      </div>
    </div>
  );
}
