import type { CSSProperties } from 'react';
import { useLang } from '../../i18n/LanguageContext';
import { skillExtras, skillGroups } from '../../data/skills';
import { skillIcons } from '../../data/skillIcons';
import type { SkillIconKey } from '../../data/skillIcons';
import { ReactiveHeading } from '../ui/ReactiveHeading';

/**
 * Skills als Platine: vier Spalten wie im Lebenslauf, jeder Spaltentitel ein Chip, jeder Skill ein Bauteil auf
 * seinem Lötfeld. Die Leiterbahnen dazu zeichnet das Bühnen-System (game/stage.js).
 */
export function Skills() {
  const { t, lang } = useLang();

  return (
    <section id="skills" style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      {/* Station „skills“ des Bühnen-Systems (game/stage.js): Die Leiterbahn läuft als Stamm durch die Liste. */}
      <div data-station="skills" style={{ maxWidth: 1180, margin: '0 auto' }}>
        <ReactiveHeading text={`${t('skills.titleA')} ${t('skills.titleB')}.`} style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)', margin: '0 0 20px' }} />
        <p className="skills-lead" style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, margin: '0 0 44px' }}>
          {t('skills.intro')}
        </p>
        <div className="skills-board">
          <div className="skills-cols">
            {skillGroups.map((group, index) => (
              <div key={group.key} style={{ '--c': group.color } as CSSProperties}>
                <h3 className="skills-head">
                  <span className="skills-chip">{group.label[lang]}</span>
                  <span className="skills-ref" aria-hidden>U{index + 1}</span>
                </h3>
                <ul className="skills-list">
                  {group.skills.map((skill) => (
                    <li key={skill.label}>
                      <span className="skills-pad"><SkillIcon icon={skill.icon} color={group.color} /></span>
                      {skill.labelI18n?.[lang] ?? skill.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <dl className="skills-extras">
            {skillExtras.map((extra) => (
              <div key={extra.label.de}>
                <dt>{extra.label[lang]}</dt>
                <dd>{extra.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <style>{`
        /* schmaler als die halbe Breite: In der Mitte läuft die Leiterbahn durch */
        .skills-lead { max-width: min(560px, calc(50% - 36px)); }
        /* Platine: feines Punktraster hinter den Spalten, zu den Rändern hin ausgeblendet */
        .skills-board { position: relative; }
        .skills-board::before {
          content: '';
          position: absolute;
          inset: -34px -30px -22px;
          z-index: -1;
          pointer-events: none;
          background-image: radial-gradient(circle, rgba(244,247,245,0.085) 1px, transparent 1.5px);
          background-size: 16px 16px;
          -webkit-mask-image: radial-gradient(75% 85% at 50% 45%, #000 45%, transparent 100%);
          mask-image: radial-gradient(75% 85% at 50% 45%, #000 45%, transparent 100%);
        }
        .skills-cols {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px 40px;
        }
        /* Jede Spalte belegt zwei Zeilen des Rasters (Chip, Liste). So beginnen die Listen einer Reihe auf gleicher
           Höhe, auch wenn ein Chip zweizeilig wird. */
        .skills-cols > div {
          display: grid;
          grid-template-rows: subgrid;
          grid-row: span 2;
          row-gap: 0;
          align-content: start;
          min-width: 0;
        }
        .skills-head {
          display: flex;
          align-items: center;
          align-self: start;
          gap: 9px;
          min-width: 0;
          margin: 0 0 16px;
          color: var(--c);
          font-family: var(--ff-mono);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        /* Spaltentitel als Chip: dunkles Gehäuse, Beinchen oben und unten, Markierung für Pin 1 */
        .skills-chip {
          position: relative;
          min-width: 0;
          padding: 6px 12px 6px 14px;
          border: 1px solid var(--c);
          border-radius: 3px;
          background:
            radial-gradient(circle at 6px calc(100% - 6px), rgba(244,247,245,0.4) 1.2px, transparent 1.7px),
            #111815;
          box-shadow: 0 0 12px -2px var(--c), 0 0 32px -8px var(--c);
          line-height: 1.3;
        }
        .skills-chip::before, .skills-chip::after {
          content: '';
          position: absolute;
          left: 7px;
          right: 1px;
          height: 4px;
          background: linear-gradient(90deg, currentColor 3px, transparent 0) 0 0 / 9px 100% space no-repeat;
          transition: color 0.3s ease;
        }
        .skills-chip::before { top: -5px; }
        .skills-chip::after { bottom: -5px; }
        /* Aufdruck neben dem Chip, wie die Bauteilnummer auf einer Platine */
        .skills-ref {
          flex: none;
          font-size: 9px;
          font-weight: 500;
          letter-spacing: 0.04em;
          color: rgba(244,247,245,0.32);
        }
        .skills-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .skills-list li {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 0;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.3;
        }
        /* Lötfeld, auf dem das Symbol des Skills sitzt */
        .skills-pad {
          flex: none;
          display: grid;
          place-items: center;
          width: 28px;
          height: 28px;
          border: 1px solid var(--c);
          border-color: color-mix(in srgb, var(--c) 62%, transparent);
          border-radius: 4px;
          background: #101613;
          box-shadow: 0 0 10px -3px var(--c), inset 0 0 9px -5px var(--c);
        }
        .skills-extras {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px 40px;
          margin: 32px 0 0;
          padding-top: 20px;
          border-top: 1px solid rgba(255,255,255,0.14);
        }
        .skills-extras dt {
          margin-bottom: 4px;
          font-family: var(--ff-mono);
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.55);
        }
        .skills-extras dd {
          margin: 0;
          font-size: 14px;
          line-height: 1.5;
          color: rgba(255,255,255,0.8);
        }
        /* schmale Spalten: Chips kompakter, der Aufdruck daneben entfällt */
        @media (max-width: 1100px) {
          .skills-head { font-size: 11px; letter-spacing: 0.04em; }
          .skills-chip { padding: 5px 9px 5px 12px; }
          .skills-ref { display: none; }
        }
        @media (max-width: 860px) {
          .skills-lead { max-width: 560px; }
          .skills-cols { grid-template-columns: repeat(2, 1fr); gap: 34px 24px; }
          .skills-extras { grid-template-columns: repeat(2, 1fr); gap: 16px 24px; }
          .skills-list li { font-size: 16px; gap: 9px; }
          .skills-pad { width: 26px; height: 26px; }
          .skills-head { font-size: 10.5px; letter-spacing: 0.03em; }
          .skills-chip { padding: 5px 7px 5px 10px; }
          .skills-board::before { inset: -30px -14px -18px; }
        }
      `}</style>
    </section>
  );
}

function SkillIcon({ icon, color }: { icon: SkillIconKey; color: string }) {
  const shape = skillIcons[icon];
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: 17, height: 17, flexShrink: 0, fill: color }}>
      <path d={shape.path} fillRule={'evenOdd' in shape && shape.evenOdd ? 'evenodd' : undefined} />
    </svg>
  );
}
