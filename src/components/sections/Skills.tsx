import { useLang } from '../../i18n/LanguageContext';
import { skillExtras, skillGroups } from '../../data/skills';
import { skillIcons } from '../../data/skillIcons';
import type { SkillIconKey } from '../../data/skillIcons';
import { ReactiveHeading } from '../ui/ReactiveHeading';

/** Skills als Liste wie im Lebenslauf: vier Spalten, darunter in kleinen Zeilen, was sonst dazugehört. */
export function Skills() {
  const { t, lang } = useLang();

  return (
    <section id="skills" style={{ padding: 'clamp(48px, 8vw, 64px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      {/* Station „skills“ des Bühnen-Systems (game/stage.js): Das Kabel läuft als Stamm durch die Liste. */}
      <div data-station="skills" style={{ maxWidth: 1180, margin: '0 auto' }}>
        <ReactiveHeading text={`${t('skills.titleA')} ${t('skills.titleB')}.`} style={{ fontSize: 'clamp(1.8rem, 4.2vw, 3rem)', margin: '0 0 20px' }} />
        <p className="skills-lead" style={{ fontSize: 17, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, margin: '0 0 44px' }}>
          {t('skills.intro')}
        </p>
        <div className="skills-cols">
          {skillGroups.map((group) => (
            <div key={group.key}>
              <h3 className="skills-head" style={{ color: group.color }}>{group.label[lang]}</h3>
              <ul className="skills-list">
                {group.skills.map((skill) => (
                  <li key={skill.label}>
                    <SkillIcon icon={skill.icon} color={group.color} />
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
      <style>{`
        /* schmaler als die halbe Breite: In der Mitte läuft das Kabel durch */
        .skills-lead { max-width: min(560px, calc(50% - 36px)); }
        .skills-cols {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px 40px;
        }
        .skills-head {
          margin: 0 0 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.14);
          font-family: var(--ff-mono);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .skills-list {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .skills-list li {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 0;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.3;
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
        @media (max-width: 860px) {
          .skills-lead { max-width: 560px; }
          .skills-cols { grid-template-columns: repeat(2, 1fr); gap: 28px 24px; }
          .skills-extras { grid-template-columns: repeat(2, 1fr); gap: 16px 24px; }
          .skills-list li { font-size: 16px; }
          .skills-head { font-size: 11px; letter-spacing: 0.04em; }
        }
      `}</style>
    </section>
  );
}

function SkillIcon({ icon, color }: { icon: SkillIconKey; color: string }) {
  const shape = skillIcons[icon];
  return (
    <svg viewBox="0 0 24 24" aria-hidden style={{ width: 18, height: 18, flexShrink: 0, fill: color }}>
      <path d={shape.path} fillRule={'evenOdd' in shape && shape.evenOdd ? 'evenodd' : undefined} />
    </svg>
  );
}
