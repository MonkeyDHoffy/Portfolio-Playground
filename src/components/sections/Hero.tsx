import { useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { useInViewOnce } from '../../hooks/useAnim';
import { EMERALD } from '../../styles/palette';
import { ReactiveHeading } from '../ui/ReactiveHeading';

// Abstände und Schriftgrößen stehen in global.css (.hero …): Am Handy ist der Hero gestrafft, damit das Laufband mit
// der Figur auf den ersten Bildschirm passt.

export function Hero() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  // Ohne Rand nach innen: In niedrigen Fenstern stehen die Buttons im unteren Fünftel und blieben sonst unsichtbar
  const ctasInView = useInViewOnce(ctaRef, { rootMargin: '0px', threshold: 0.2 });
  const blurb = t('hero.blurb');
  const heroName = 'Jannik Hoff';
  const hasLeadingName = blurb.startsWith(heroName);

  return (
    <section
      id="top"
      ref={ref}
      className="hero"
      style={{
        position: 'relative', zIndex: 1,
        minHeight: 'clamp(380px, calc(100dvh - 240px), 85vh)',
        overflowX: 'clip',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <div style={{ position: 'relative', zIndex: 2, maxWidth: 1000 }}>
        <p className="hero-status" style={{ fontWeight: 600, color: EMERALD }}>
          {t('hero.status')}
          {/* Hinweis in derselben Zeile, bewusst leiser als der Status: Die Seite ist neu und wird weiter verbessert */}
          <span className="hero-note"><span className="hero-note-sep" aria-hidden> · </span>{t('hero.note')}</span>
        </p>

        <ReactiveHeading
          as="h1"
          className="hero-title"
          text={`${t('hero.title1')} ${t('hero.titleAccent')}${t('hero.titleEnd')}`}
          // Unter 450 px Breite skaliert die Schrift mit, damit das längste Wort der Überschrift in die Zeile passt.
          // In niedrigen Fenstern bremst die Höhe sie (10vh), damit das Band mit der Figur im Bild bleibt.
          style={{ fontSize: 'min(clamp(1.8rem, max(5.6vw, min(9.3vw, 2.6rem)), 4.9rem), max(2.2rem, 10vh))' }}
        />

        <p className="hero-blurb" style={{ maxWidth: 640, color: 'rgba(255,255,255,0.7)' }}>
          {hasLeadingName ? (
            <>
              <span style={{
                color: '#fff',
                fontWeight: 800,
                textShadow: `0 0 22px ${EMERALD}33`,
              }}>{heroName}</span>
              {blurb.slice(heroName.length)}
            </>
          ) : blurb}
        </p>

        <div ref={ctaRef} className="hero-ctas">
          <div className={`cta-enter cta-enter-left ${ctasInView ? 'cta-in' : ''}`}>
            <a href="#projects" className="cta-fx cta-emerald hero-cta">{t('hero.workCta')} <span aria-hidden>→</span></a>
          </div>
          <div className={`cta-enter cta-enter-right ${ctasInView ? 'cta-in' : ''}`}>
            <a href="#contact" className="cta-fx cta-tangerine hero-cta">{t('hero.contactCta')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
