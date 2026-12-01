import { useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { useInViewOnce } from '../../hooks/useAnim';
import { EMERALD } from '../../styles/palette';
import { ReactiveHeading } from '../ui/ReactiveHeading';

const btnStyle: React.CSSProperties = { padding: '14px 26px', fontSize: 15 };

export function Hero() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const ctasInView = useInViewOnce(ctaRef, { rootMargin: '-20% 0px -20% 0px', threshold: 0.2 });
  const blurb = t('hero.blurb');
  const heroName = 'Jannik Hoff';
  const hasLeadingName = blurb.startsWith(heroName);

  return (
    <section
      id="top"
      ref={ref}
      style={{
        position: 'relative', zIndex: 1,
        minHeight: 'clamp(380px, calc(100dvh - 240px), 85vh)', padding: '80px clamp(20px, 5vw, 40px)',
        overflowX: 'clip',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <div style={{ position: 'relative', zIndex: 2, maxWidth: 1000 }}>
        <p style={{ fontSize: 16, fontWeight: 600, color: EMERALD, margin: '0 0 20px' }}>
          {t('hero.status')}
        </p>

        <ReactiveHeading
          as="h1"
          text={`${t('hero.title1')} ${t('hero.titleAccent')}${t('hero.titleEnd')}`}
          // Unter 450 px Breite skaliert die Schrift mit, damit das längste Wort der Überschrift in die Zeile passt.
          style={{ fontSize: 'clamp(1.8rem, max(5.6vw, min(9.3vw, 2.6rem)), 4.9rem)', margin: '0 0 28px' }}
        />

        <p style={{
          fontSize: 20, maxWidth: 640, margin: '0 auto 40px',
          color: 'rgba(255,255,255,0.7)', lineHeight: 1.55,
        }}>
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

        <div ref={ctaRef} style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <div className={`cta-enter cta-enter-left ${ctasInView ? 'cta-in' : ''}`}>
            <a href="#projects" className="cta-fx cta-emerald" style={btnStyle}>{t('hero.workCta')} <span aria-hidden>→</span></a>
          </div>
          <div className={`cta-enter cta-enter-right ${ctasInView ? 'cta-in' : ''}`}>
            <a href="#contact" className="cta-fx cta-tangerine" style={btnStyle}>{t('hero.contactCta')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
