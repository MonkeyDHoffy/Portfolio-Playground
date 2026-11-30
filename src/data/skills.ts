import type { Lang } from '../i18n/translations';
import { EMERALD, PAPER, TANGERINE } from '../styles/palette';
import type { SkillIconKey } from './skillIcons';

type Str = Record<Lang, string>;

export type Skill = { label: string; labelI18n?: Str; icon: SkillIconKey };

/** Die vier Spalten der Skill-Liste, in der Reihenfolge auf der Seite. */
export const skillGroups: { key: string; label: Str; color: string; skills: Skill[] }[] = [
  {
    key: 'ai', label: { de: 'KI & Automatisierung', en: 'AI & Automation' }, color: TANGERINE,
    skills: [
      { label: 'Claude Code', icon: 'claude' },
      { label: 'KI-Agenten', labelI18n: { de: 'KI-Agenten', en: 'AI agents' }, icon: 'agent' },
      { label: 'n8n', icon: 'n8n' },
      { label: 'Power Automate', icon: 'flow' },
    ],
  },
  {
    key: 'web', label: { de: 'Web', en: 'Web' }, color: EMERALD,
    skills: [
      { label: 'TypeScript', icon: 'typescript' },
      { label: 'JavaScript', icon: 'javascript' },
      { label: 'React', icon: 'react' },
      { label: 'Next.js', icon: 'nextjs' },
      { label: 'Angular', icon: 'angular' },
      { label: 'Node.js', icon: 'nodejs' },
      { label: 'HTML & CSS', icon: 'html' },
    ],
  },
  {
    key: 'data', label: { de: 'Daten', en: 'Data' }, color: PAPER,
    skills: [
      { label: 'REST-APIs', labelI18n: { de: 'REST-APIs', en: 'REST APIs' }, icon: 'api' },
      { label: 'Supabase', icon: 'supabase' },
      { label: 'Firebase', icon: 'firebase' },
    ],
  },
  {
    key: 'ops', label: { de: 'Testen & Betrieb', en: 'Testing & Ops' }, color: TANGERINE,
    skills: [
      { label: 'Playwright', icon: 'browserTest' },
      { label: 'Docker', icon: 'docker' },
      { label: 'GitHub Actions', icon: 'githubActions' },
      { label: 'Git', icon: 'git' },
    ],
  },
];

/** Was sonst noch dazugehört, als kurze Textzeilen unter den Spalten. */
export const skillExtras: { label: Str; items: string }[] = [
  { label: { de: 'Spiele', en: 'Games' }, items: 'Godot, Unreal Engine 5' },
  { label: { de: 'Arbeitsweise', en: 'Workflow' }, items: 'Scrum, Figma' },
  { label: { de: 'Auch im Einsatz', en: 'Also in use' }, items: 'Tailwind, Bootstrap, Vite, Payload CMS, SQLite, Vitest, React Native, Codex, Copilot, MCP' },
  { label: { de: 'Lerne gerade', en: 'Currently learning' }, items: 'Python, Django' },
];
