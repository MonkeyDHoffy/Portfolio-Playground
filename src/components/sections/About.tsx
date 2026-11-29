import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { SectionLabel } from '../ui/SectionLabel';
import { useInView } from '../../hooks/useAnim';
import { EMERALD, PAPER, TANGERINE } from '../../styles/palette';

const LINE = 'rgba(255,255,255,0.12)';
const FLIP_DURATION_MS = 700;
const ICON_PIN = 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z';
const ICON_BULB = 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v1.5H9V19zm1 2.5h4V23h-4v-1.5z';
const ICON_WRENCH = 'M21.7 6.3 18 10l-4-4 3.7-3.7a6 6 0 0 0-7.6 7.6l-7.5 7.5a2 2 0 0 0 0 2.8l1.2 1.2a2 2 0 0 0 2.8 0l7.5-7.5a6 6 0 0 0 7.6-7.6z';

let aboutAutoFlipDone = false;

export function About() {
  const { t } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const sectionVisible = useInView(sectionRef);
  const items = [
    { icon: ICON_PIN, color: EMERALD, text: t('about.location') },
    { icon: ICON_BULB, color: PAPER, text: t('about.cognition') },
    { icon: ICON_WRENCH, color: TANGERINE, text: t('about.releases') },
  ];
  return (
    <section id="about" ref={sectionRef} style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <SectionLabel n={t('about.index')} text={t('about.label')} />
        <div
          className="about-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.5fr',
            gap: 80,
            alignItems: 'start',
          }}
        >
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', top: -20, right: -20, zIndex: 20,
              width: 100, height: 100, borderRadius: '50%', background: TANGERINE, color: '#000',
              display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
              fontSize: 12, fontWeight: 700, lineHeight: 1.2,
              transform: 'rotate(12deg)',
              animation: 'vc-spin 12s linear infinite',
              animationPlayState: sectionVisible ? 'running' : 'paused',
              pointerEvents: 'none',
            }}>
              <span style={{ transform: 'rotate(-12deg)', padding: 8 }}>
                {t('about.stickerA')}<br />{t('about.stickerB')}
              </span>
            </div>
            <AboutPhotoFlip />
          </div>
          <div>
            <h2 style={{
              fontSize: 'clamp(40px, 6vw, 88px)', fontWeight: 800, lineHeight: 1,
              letterSpacing: '-0.03em', margin: '0 0 32px',
            }}>
              {t('about.title')}
            </h2>
            <p
              className="about-intro-hover"
              style={{ fontSize: 19, lineHeight: 1.55, margin: '0 0 24px', color: 'rgba(255,255,255,0.85)' }}
            >
              {t('about.p1')}
            </p>
            <div style={{ display: 'grid', gap: 16, marginTop: 32 }}>
              {items.map((it, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 16, padding: 16,
                  background: 'rgba(255,255,255,0.03)',
                  border: `1px solid ${LINE}`, borderRadius: 14,
                  transform: `rotate(${(i - 1) * 0.5}deg)`,
                }}>
                  <div style={{
                    flexShrink: 0, width: 44, height: 44, borderRadius: 12,
                    background: it.color, color: '#000',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg viewBox="0 0 24 24" aria-hidden style={{ width: 24, height: 24, fill: '#000' }}>
                      <path d={it.icon} fillRule="evenodd" />
                    </svg>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'rgba(255,255,255,0.85)' }}>{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .about-intro-hover {
          transition: color 220ms ease, transform 220ms ease;
          transform-origin: left center;
        }
        .about-intro-hover:hover {
          color: #fff;
          transform: scale(1.015);
        }
        .about-photo-trigger {
          width: 100%;
          padding: 0;
          border: 0;
          background: transparent;
          text-align: left;
          perspective: 1200px;
          cursor: pointer;
          transition: none;
          touch-action: manipulation;
        }
        .about-photo-trigger:focus-visible {
          outline: 2px solid ${EMERALD};
          outline-offset: 8px;
        }
        @media (prefers-reduced-motion: reduce) {
          .about-intro-hover,
          .about-photo-trigger {
            transition: none !important;
          }
        }
        @media (max-width: 860px) {
          .about-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
        }
      `}</style>
    </section>
  );
}

function AboutPhotoFlip() {
  const { t } = useLang();
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [flipped, setFlipped] = useState(() => aboutAutoFlipDone);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [auraActive, setAuraActive] = useState(false);
  const [desktopAuraEnabled, setDesktopAuraEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    sync();

    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      const enabled = media.matches;
      setDesktopAuraEnabled(enabled);
      if (!enabled) {
        setAuraActive(false);
        document.body.classList.remove('about-photo-hovered');
      }
    };
    sync();

    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    return () => {
      document.body.classList.remove('about-photo-hovered');
    };
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || aboutAutoFlipDone) return;

    const checkAutoFlip = () => {
      if (aboutAutoFlipDone) return;

      const rect = card.getBoundingClientRect();
      const isVisible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (!isVisible) return;

      const cardCenterY = rect.top + rect.height / 2;
      const viewportCenterY = window.innerHeight / 2;
      const centeredEnough = Math.abs(cardCenterY - viewportCenterY) <= 60;
      if (!centeredEnough) return;

      aboutAutoFlipDone = true;
      setFlipped(true);
      window.removeEventListener('scroll', checkAutoFlip);
      window.removeEventListener('resize', checkAutoFlip);
    };

    window.addEventListener('scroll', checkAutoFlip, { passive: true });
    window.addEventListener('resize', checkAutoFlip);
    checkAutoFlip();

    return () => {
      window.removeEventListener('scroll', checkAutoFlip);
      window.removeEventListener('resize', checkAutoFlip);
    };
  }, []);

  const toggleFlipped = () => setFlipped((value) => !value);

  const activateAura = () => {
    if (!desktopAuraEnabled) return;
    setAuraActive(true);
    document.body.classList.add('about-photo-hovered');
  };

  const deactivateAura = () => {
    setAuraActive(false);
    document.body.classList.remove('about-photo-hovered');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    toggleFlipped();
  };

  return (
    <div
      style={{
        position: 'relative',
        transform: 'rotate(-2deg)',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: -4,
          borderRadius: 28,
          pointerEvents: 'none',
          zIndex: 1,
          opacity: auraActive ? 1 : 0,
          transition: 'opacity 400ms ease',
          boxShadow: '0 0 0 1px rgba(245,130,32,0.25), 0 0 32px 8px rgba(245,130,32,0.3), 0 0 80px 20px rgba(245,130,32,0.14)',
          animation: auraActive && !reducedMotion ? 'element-aura-breathe 3.2s ease-in-out infinite' : 'none',
        }}
      />
      <button
        ref={cardRef}
        type="button"
        className="about-photo-trigger"
        aria-label={t('about.flipCard')}
        aria-pressed={flipped}
        onClick={toggleFlipped}
        onKeyDown={handleKeyDown}
        onMouseEnter={activateAura}
        onMouseLeave={deactivateAura}
        style={{
          display: 'block',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '3/4',
          transformStyle: 'preserve-3d',
          transition: reducedMotion ? 'none' : `transform ${FLIP_DURATION_MS}ms cubic-bezier(0.3, 0.7, 0.2, 1)`,
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          borderRadius: 24,
          boxShadow: `0 20px 60px ${EMERALD}30`,
        }}>
          {/* Vorderseite: thedeveloper */}
          <div style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            borderRadius: 24, overflow: 'hidden',
            border: `3px solid ${EMERALD}`,
          }}>
            <img
              src="/assets/aboutme/thedeveloper.jpg"
              alt="Jannik"
              loading="lazy"
              style={{
                width: '100%', height: '100%', objectFit: 'cover',
                filter: 'grayscale(30%) contrast(1.05)', display: 'block',
              }}
            />
          </div>
          {/* Rückseite: Cartoon */}
          <div style={{
            position: 'absolute', inset: 0,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            borderRadius: 24, overflow: 'hidden',
            border: `3px solid ${TANGERINE}`,
          }}>
            <img
              src="/assets/aboutme/avatar.jpg"
              alt="Jannik Cartoon"
              loading="lazy"
              style={{
                width: '100%', height: '100%', objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        </div>
      </button>
    </div>
  );
}
