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
// Am Handy eine Reihe zum Wischen, die Hauptprojekte zuerst.
const strip = [...featured, ...others];

/**
 * Projekte. Am Monitor eine Galerie: Hauptprojekte groß, der Rest als Raster, die Karte unter der Maus
 * wird größer und spielt ihren Clip. Am Handy eine Reihe zum Wischen, der Clip läuft auf der Karte in der Mitte.
 * Ein Klick öffnet überall die große Ansicht.
 */
export function Projects() {
  const { t } = useLang();
  const isPhone = useIsPhone();
  const [hot, setHot] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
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

  // Handy: Die Karte, die in der Bildmitte steht, ist dran.
  useEffect(() => {
    const root = stripRef.current;
    if (!isPhone || !root) return;
    setHot(null);
    const watch = new IntersectionObserver((list) => {
      for (const entry of list) {
        const key = (entry.target as HTMLElement).dataset.key ?? null;
        if (entry.isIntersecting) setHot(key);
        else setHot((now) => (now === key ? null : now));
      }
    }, { rootMargin: '-30% -48% -30% -48%' });
    root.querySelectorAll('.pt').forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [isPhone]);

  const onHot = (key: string) => (on: boolean) => {
    if (isPhone) return;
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

        {isPhone ? (
          <>
            <div ref={stripRef} className="pg-strip">
              {strip.map((e) => tile(e, false))}
            </div>
            <div className="pg-dots" aria-hidden>
              {strip.map((e) => (
                <span key={e.project.key} className={`${hot === e.project.key ? 'is-on' : ''}${e.project.window ? ' is-window' : ''}`} />
              ))}
            </div>
          </>
        ) : (
          <div className={`pg${hot ? ' pg-has-hot' : ''}`}>
            <div className="pg-big">{featured.map((e) => tile(e, true))}</div>
            <p className="pg-more"><span />{t('projects.more')}</p>
            <div className="pg-rest">{others.map((e) => tile(e, false))}</div>
          </div>
        )}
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
        /* abgedunkelt statt durchsichtig: Hinter den Karten liegen Kabel und Platine */
        .pg-has-hot .pt:not(.is-hot) { filter: brightness(0.5) saturate(0.6); }
        .pg-has-hot .pt-window[data-power="on"]:not(.is-hot) { filter: none; }
        .pg-strip {
          display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory;
          margin: 0 calc(clamp(16px, 5vw, 40px) * -1); padding: 6px 9vw 14px;
          scrollbar-width: none; -webkit-overflow-scrolling: touch;
        }
        .pg-strip::-webkit-scrollbar { display: none; }
        .pg-strip .pt { flex: 0 0 82vw; max-width: 420px; scroll-snap-align: center; -webkit-tap-highlight-color: transparent; }
        /* abgedunkelt statt durchsichtig: Hinter der Reihe liegt das Kabel */
        .pg-strip .pt:not(.is-hot) { filter: brightness(0.6); }
        .pg-strip .pt-window[data-power="on"]:not(.is-hot) { filter: none; }
        .pg-dots { display: flex; justify-content: center; gap: 5px; margin-top: 10px; }
        .pg-dots span { width: 6px; height: 6px; border-radius: 3px; background: rgba(255,255,255,0.25); transition: width 250ms ease, background 250ms ease; }
        .pg-dots .is-on { width: 18px; background: ${EMERALD}; }
        /* Die Energie der Wackelkopf-Figur ist in der Reihe angekommen (game/stage.js): Ihr Punkt zeigt, wo sie steckt */
        .is-charged .pg-dots .is-window { background: ${TANGERINE}; box-shadow: 0 0 8px 1px rgba(245, 130, 32, 0.8); }
        .is-charged .pg-dots .is-window:not(.is-on) { animation: pg-call 1.3s ease-in-out infinite; }
        @keyframes pg-call { 50% { transform: scale(1.7); box-shadow: 0 0 12px 3px rgba(245, 130, 32, 0.9); } }
        @media (prefers-reduced-motion: reduce) {
          .is-charged .pg-dots .is-window:not(.is-on) { animation: none; }
          .pt { transition: none; }
          .pg .pt.is-hot, .pg .pt-big.is-hot { transform: none; }
        }
      `}</style>
    </section>
  );
}
