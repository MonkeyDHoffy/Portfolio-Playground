import { useRef } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { useInViewOnce } from '../../hooks/useAnim';
import { EMERALD, TANGERINE } from '../../styles/palette';

const btnPrimary: React.CSSProperties = {
  padding: '14px 26px', background: EMERALD, color: '#000',
  borderRadius: 999, fontWeight: 700, textDecoration: 'none', fontSize: 15,
  border: '2px solid #000',
  boxShadow: '4px 4px 0 #000',
  transition: 'transform 150ms ease, box-shadow 150ms ease',
  display: 'inline-block',
};
const btnGhost: React.CSSProperties = {
  padding: '14px 26px', background: TANGERINE, color: '#000',
  borderRadius: 999, fontWeight: 700, textDecoration: 'none', fontSize: 15,
  border: '2px solid #000',
  boxShadow: '4px 4px 0 #000',
  transition: 'transform 150ms ease, box-shadow 150ms ease',
  display: 'inline-block',
};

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
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          padding: '8px 16px', borderRadius: 999,
          background: 'rgba(16,185,129,0.12)', border: `1px solid ${EMERALD}33`,
          fontSize: 13, color: EMERALD, marginBottom: 24,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: EMERALD, boxShadow: `0 0 8px ${EMERALD}` }} />
          {t('hero.status')}
        </div>

        <p style={{
          fontFamily: 'var(--ff-mono)', fontSize: 14, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', margin: '0 0 20px',
        }}>
          {t('hero.role')}
        </p>

        <h1 style={{
          fontFamily: 'var(--ff-sans)',
          fontSize: 'clamp(34px, 7.2vw, 104px)',
          fontWeight: 800, lineHeight: 1.02, letterSpacing: '-0.03em',
          margin: '0 0 28px', overflowWrap: 'break-word',
        }}>
          {t('hero.title1')}{' '}
          <span style={{
            display: 'inline-block', background: EMERALD, color: '#000',
            padding: '0 0.14em', borderRadius: 12, transform: 'rotate(-2deg)',
          }}>{t('hero.titleAccent')}</span>
          {t('hero.titleEnd')}
        </h1>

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
            <a href="#projects" className="cta-fx cta-emerald" style={btnPrimary}>{t('hero.workCta')} →</a>
          </div>
          <div className={`cta-enter cta-enter-right ${ctasInView ? 'cta-in' : ''}`}>
            <a href="#contact" className="cta-fx cta-tangerine" style={btnGhost}>{t('hero.contactCta')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
