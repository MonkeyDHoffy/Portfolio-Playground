import { useLang } from '../../i18n/LanguageContext';
import { skillExtras, skillGroups } from '../../data/skills';
import { skillIcons } from '../../data/skillIcons';
import type { SkillIconKey } from '../../data/skillIcons';
import { SpotlightReactiveText } from '../ui/SpotlightReactiveText';

/** Skills als Liste wie im Lebenslauf: vier Spalten, darunter in kleinen Zeilen, was sonst dazugehört. */
export function Skills() {
  const { t, lang } = useLang();

  return (
    <section id="skills" style={{ padding: 'clamp(40px, 6vw, 56px) clamp(20px, 5vw, 40px)', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <h2 style={{
          fontSize: 'clamp(30px, 3.8vw, 52px)', fontWeight: 800, lineHeight: 1.05,
          letterSpacing: '-0.03em', margin: '0 0 14px',
        }}>
          {t('skills.titleA')}{' '}
          <SpotlightReactiveText text={t('skills.titleB')} radius={220} />.
        </h2>
        <p style={{ maxWidth: 620, fontSize: 16, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, margin: '0 0 36px' }}>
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
