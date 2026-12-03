import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { projects } from '../../data/projects';
import { ReactiveHeading } from '../ui/ReactiveHeading';
import { useIsPhone } from '../../hooks/useIsPhone';
import { ProjectTile, projectTileCss } from '../projects/ProjectTile';
import { ProjectDialog } from '../projects/ProjectDialog';
import { projectMediaCss } from '../projects/ProjectMedia';
import { EMERALD, PAPER, TANGERINE } from '../../styles/palette';

const COLORS = [EMERALD, TANGERINE, PAPER];
const colorOf = (index: number) => COLORS[index % COLORS.length];

const entries = projects.map((project, index) => ({ project, index }));
const featured = entries.filter((e) => e.project.featured);
const others = entries.filter((e) => !e.project.featured);
/**
 * Handy: Eine große Karte spielt ihren Clip erst, wenn mindestens so viel von ihr im Bild steht. Dann hat das Kabel
 * sie schon eingeschaltet (game/stage.js: TILE_ANCHOR), der Clip beginnt also sichtbar von vorn.
 */
const PLAY_SHARE = 0.75;

/**
 * Projekte als Galerie: Hauptprojekte groß, der Rest als Raster. Ein Klick öffnet überall die große Ansicht.
 * Am Monitor wird die Karte unter der Maus größer und spielt ihren Clip.
 * Am Handy stehen die großen Karten untereinander, die kleinen als Zweierraster. Es läuft immer nur ein Clip:
 * der der großen Karte, von der am meisten im Bild steht. Kleine Karten zeigen ihr Standbild.
 */
export function Projects() {
  const { t } = useLang();
  const isPhone = useIsPhone();
  const [hot, setHot] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const closeDialog = useCallback(() => setOpen(null), []);

  useEffect(() => () => document.body.classList.remove('projects-card-hovered'), []);

  // Der Desktop im Monitor (components/desktop) öffnet die große Ansicht eines Projekts
  useEffect(() => {
    const onOpen = (e: Event) => {
      const index = projects.findIndex((p) => p.key === (e as CustomEvent<string>).detail);
      if (index >= 0) setOpen(index);
    };
    window.addEventListener('projects:open', onOpen);
    return () => window.removeEventListener('projects:open', onOpen);
  }, []);

  // Handy: Dran ist die große Karte mit dem größten Anteil im Bild. Bei Gleichstand bleibt die, die schon läuft.
  useEffect(() => {
    const root = bigRef.current;
    if (!isPhone || !root) return;
    setHot(null);
    const share = new Map<string, number>();
    const watch = new IntersectionObserver((list) => {
      for (const entry of list) share.set((entry.target as HTMLElement).dataset.key ?? '', entry.isIntersecting ? entry.intersectionRatio : 0);
      setHot((now) => {
        let best = now && (share.get(now) ?? 0) >= PLAY_SHARE ? now : null;
        for (const [key, part] of share) if (part >= PLAY_SHARE && part > (best ? share.get(best) ?? 0 : 0) + 0.001) best = key;
        return best;
      });
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    root.querySelectorAll('.pt').forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [isPhone]);

  const onHot = (key: string) => (on: boolean) => {
    if (isPhone) return;      // am Handy entscheidet der Anteil im Bild, nicht der Fokus
    document.body.classList.toggle('projects-card-hovered', on);
    setHot((now) => (on ? key : now === key ? null : now));
  };

  const tile = ({ project, index }: (typeof entries)[number], big: boolean) => (
    <ProjectTile
      key={project.key} project={project} color={colorOf(index)} big={big}
      hot={open === null && hot === project.key}
      onOpen={() => setOpen(index)} onHot={onHot(project.key)}
    />
  );

  return (
    // Ebene 3: Das Kabel der Wackelkopf-Figur (game/stage.js, Ebene 2) läuft hinter den Karten durch
    <section id="projects" className="projects-section" style={{ padding: 'clamp(48px, 8vw, 64px) clamp(16px, 5vw, 40px)', position: 'relative', zIndex: 3 }}>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto 40px' }}>
          <ReactiveHeading text={`${t('projects.titleA')} ${t('projects.titleB')}.`} style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)', margin: '0 0 20px' }} />
          <p className="pg-lead" style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', margin: 0 }}>
            {t('projects.intro')}{' '}
            <span style={{ color: EMERALD }}>{t(isPhone ? 'projects.hintPhone' : 'projects.hintDesktop')}</span>
          </p>
        </div>

        <div className={`pg${isPhone ? ' pg--phone' : ''}`}>
          <div className="pg-big" ref={bigRef}>{featured.map((e) => tile(e, true))}</div>
          <p className="pg-more"><span />{t('projects.more')}</p>
          <div className="pg-rest">{others.map((e) => tile(e, false))}</div>
        </div>
      </div>
      <ProjectDialog index={open} colorOf={colorOf} onGo={setOpen} onClose={closeDialog} />
      <style>{`
        ${projectMediaCss}
        ${projectTileCss}
        .pg-lead { max-width: 640px; }
        .pg-big { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
        .pg-rest { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
        .pg-more {
          display: flex; align-items: center; gap: 10px; margin: 56px 0 20px;
          font-size: 13px; color: rgba(255,255,255,0.7);
        }
        .pg-more span { width: 24px; height: 1px; background: ${EMERALD}; }
        @media (max-width: 1100px) {
          .pg-rest { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        .pg .pt.is-hot { transform: scale(1.08); z-index: 5; }
        .pg .pt-big.is-hot { transform: scale(1.035); }
        /* Handy: große Karten untereinander, kleine als Zweierraster. In den Lücken läuft das Kabel (game/stage.js):
           über jeder großen Karte ein Abzweig, zwischen den kleinen die Sammelschiene. Deshalb die festen Abstände. */
        .pg--phone .pg-big { grid-template-columns: minmax(0, 1fr); gap: 34px; }
        .pg--phone .pg-more { margin: 44px 0 22px; }
        .pg--phone .pg-rest { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; }
        .pg--phone .pt { -webkit-tap-highlight-color: transparent; }
        .pg--phone .pt.is-hot, .pg--phone .pt-big.is-hot { transform: none; }
        .pg--phone .pg-rest .pt-text { padding: 12px 12px 13px; gap: 3px; }
        .pg--phone .pg-rest .pt-origin { font-size: 9.5px; letter-spacing: 0.06em; }
        .pg--phone .pg-rest .pt h3 { font-size: 15.5px; overflow-wrap: anywhere; }
        .pg--phone .pg-rest .pt-tag { font-size: 12.5px; line-height: 1.35; }
        .pg--phone .pg-rest .pm-wip { top: 8px; padding: 4px 8px 4px 9px; font-size: 9.5px; }
        .pg--phone .pg-rest .pm-play { right: 8px; bottom: 8px; width: 26px; height: 26px; font-size: 10px; }
        @media (prefers-reduced-motion: reduce) {
          .pt { transition: none; }
          .pg .pt.is-hot, .pg .pt-big.is-hot { transform: none; }
        }
      `}</style>
    </section>
  );
}
