import type { Lang } from '../i18n/translations';
import { EMERALD, PAPER, TANGERINE } from '../styles/palette';
import type { SkillIconKey } from './skillIcons';

type Str = Record<Lang, string>;

export type Skill = { label: string; labelI18n?: Str; icon: SkillIconKey };

/** Die vier Spalten der Skill-Liste, in der Reihenfolge auf der Seite. Inhalt wie im Lebenslauf. */
export const skillGroups: { key: string; label: Str; color: string; skills: Skill[] }[] = [
  {
    key: 'ai', label: { de: 'KI & Automatisierung', en: 'AI & Automation' }, color: TANGERINE,
    skills: [
      { label: 'Claude Code', icon: 'claude' },
      { label: 'Codex', icon: 'terminal' },
      { label: 'KI-Agenten', labelI18n: { de: 'KI-Agenten', en: 'AI agents' }, icon: 'agent' },
      { label: 'MCP', icon: 'mcp' },
      { label: 'Prompt Engineering', icon: 'prompt' },
      { label: 'Langdock Workflows', icon: 'nodes' },
      { label: 'n8n', icon: 'n8n' },
      { label: 'Power Automate', icon: 'flow' },
      { label: 'Power Apps', icon: 'app' },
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
      { label: 'HTML, CSS & SCSS', icon: 'html' },
      { label: 'Tailwind CSS', icon: 'tailwind' },
      { label: 'Node.js', icon: 'nodejs' },
    ],
  },
  {
    key: 'data', label: { de: 'Backend & Daten', en: 'Backend & Data' }, color: PAPER,
    skills: [
      { label: 'REST-APIs & Webhooks', labelI18n: { de: 'REST-APIs & Webhooks', en: 'REST APIs & webhooks' }, icon: 'api' },
      { label: 'Supabase', icon: 'supabase' },
      { label: 'PostgreSQL', icon: 'postgres' },
      { label: 'Firebase', icon: 'firebase' },
      { label: 'Payload CMS', icon: 'payload' },
      { label: 'FastAPI', icon: 'fastapi' },
      { label: 'Python (Grundlagen)', labelI18n: { de: 'Python (Grundlagen)', en: 'Python (basics)' }, icon: 'python' },
    ],
  },
  {
    key: 'ops', label: { de: 'Testen & Betrieb', en: 'Testing & Ops' }, color: TANGERINE,
    skills: [
      { label: 'Playwright', icon: 'browserTest' },
      { label: 'Vitest', icon: 'vitest' },
      { label: 'GitHub Actions (CI/CD)', icon: 'githubActions' },
      { label: 'Docker', icon: 'docker' },
      { label: 'Git', icon: 'git' },
      { label: 'Linux & nginx', icon: 'linux' },
    ],
  },
];

/** Was sonst noch dazugehört, als kurze Textzeilen unter den Spalten. */
export const skillExtras: { label: Str; items: string }[] = [
  { label: { de: 'Mobile & Spiele', en: 'Mobile & Games' }, items: 'React Native / Expo, Godot 4, Unreal Engine 5' },
  { label: { de: 'Tools & Methoden', en: 'Tools & Methods' }, items: 'Scrum, Jira, Confluence, Figma, Microsoft 365' },
  { label: { de: 'Auch im Einsatz', en: 'Also in use' }, items: 'Bootstrap, Vite, SQLite, GitHub Copilot' },
  { label: { de: 'Lerne gerade', en: 'Currently learning' }, items: 'Django' },
];
