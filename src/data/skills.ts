import type { Lang } from '../i18n/translations';
import { EMERALD, PAPER, TANGERINE } from '../styles/palette';
import type { SkillIconKey } from './skillIcons';

type Str = Record<Lang, string>;

export type SkillGroupKey = 'ai' | 'web' | 'data' | 'ops' | 'games' | 'workflow' | 'more';

export const skillGroups: Record<SkillGroupKey, { label: Str; color: string }> = {
  ai:       { label: { de: 'KI & Automatisierung', en: 'AI & Automation' }, color: TANGERINE },
  web:      { label: { de: 'Web', en: 'Web' }, color: EMERALD },
  data:     { label: { de: 'Daten', en: 'Data' }, color: PAPER },
  ops:      { label: { de: 'Testen & Betrieb', en: 'Testing & Ops' }, color: TANGERINE },
  games:    { label: { de: 'Spiele', en: 'Games' }, color: EMERALD },
  workflow: { label: { de: 'Arbeitsweise', en: 'Workflow' }, color: PAPER },
  more:     { label: { de: 'Weitere', en: 'More' }, color: EMERALD },
};

export type Skill = {
  label: string;
  labelI18n?: Str;
  icon: SkillIconKey;
  group: SkillGroupKey;
  span: 1 | 2;
  note: Str;
  noteShort: Str;
};

export const skills: Skill[] = [
  {
    label: 'Claude Code', icon: 'claude', group: 'ai', span: 2,
    note: { de: 'Mit Claude Code plane, baue und prüfe ich Software. Dafür setze ich spezialisierte Agenten ein und schreibe eigene Skills.', en: 'I plan, build and review software with Claude Code. I use specialised agents for this and write my own skills.' },
    noteShort: { de: 'Software planen, bauen und prüfen mit Coding-Agenten.', en: 'Planning, building and reviewing software with coding agents.' },
  },
  {
    label: 'KI-Agenten', labelI18n: { de: 'KI-Agenten', en: 'AI agents' }, icon: 'agent', group: 'ai', span: 1,
    note: { de: 'KI-Agenten und Workflows baue ich mit Langdock und binde sie über APIs und Webhooks an vorhandene Tools an.', en: 'I build AI agents and workflows with Langdock and connect them to existing tools through APIs and webhooks.' },
    noteShort: { de: 'Agenten und Workflows mit Langdock, angebunden über APIs.', en: 'Agents and workflows with Langdock, connected through APIs.' },
  },
  {
    label: 'n8n', icon: 'n8n', group: 'ai', span: 1,
    note: { de: 'n8n automatisiert Workflows, indem Apps über visuelle Flows verbunden werden.', en: 'n8n automates workflows by connecting apps through visual flows.' },
    noteShort: { de: 'Workflow-Automation über visuelle Flows.', en: 'Workflow automation through visual flows.' },
  },
  {
    label: 'Power Automate', icon: 'flow', group: 'ai', span: 1,
    note: { de: 'Power Automate verbindet Microsoft-Dienste und automatisiert Abläufe, die sich wiederholen.', en: 'Power Automate connects Microsoft services and automates recurring processes.' },
    noteShort: { de: 'Automatisierung rund um Microsoft-Dienste.', en: 'Automation around Microsoft services.' },
  },
  {
    label: 'TypeScript', icon: 'typescript', group: 'web', span: 1,
    note: { de: 'TypeScript erweitert JavaScript um Typen und reduziert Fehler schon beim Entwickeln.', en: 'TypeScript adds types to JavaScript and reduces errors during development.' },
    noteShort: { de: 'Typen für stabileren, besser wartbaren Code.', en: 'Types for safer, more maintainable code.' },
  },
  {
    label: 'JavaScript', icon: 'javascript', group: 'web', span: 1,
    note: { de: 'JavaScript macht Webseiten interaktiv und steuert Logik direkt im Browser.', en: 'JavaScript makes websites interactive and runs logic directly in the browser.' },
    noteShort: { de: 'Interaktivität und Logik direkt im Browser.', en: 'Interactivity and logic right in the browser.' },
  },
  {
    label: 'React', icon: 'react', group: 'web', span: 1,
    note: { de: 'React baut Benutzeroberflächen aus wiederverwendbaren Komponenten und State-Logik.', en: 'React builds UIs from reusable components and state-driven logic.' },
    noteShort: { de: 'Komponentenbasiertes UI mit klarer State-Logik.', en: 'Component-based UI with clear state logic.' },
  },
  {
    label: 'Next.js', icon: 'nextjs', group: 'web', span: 1,
    note: { de: 'Next.js ist ein React-Framework für schnelle Websites und Web-Apps, die auf dem Server gerendert werden.', en: 'Next.js is a React framework for fast, server-rendered websites and web apps.' },
    noteShort: { de: 'React-Framework für schnelle Websites und Web-Apps.', en: 'React framework for fast websites and web apps.' },
  },
  {
    label: 'Angular', icon: 'angular', group: 'web', span: 2,
    note: { de: 'Angular ist ein Framework für große, strukturierte Single-Page-Webanwendungen.', en: 'Angular is a framework for large, structured single-page web applications.' },
    noteShort: { de: 'Framework für strukturierte, größere SPAs.', en: 'Framework for structured, larger SPAs.' },
  },
  {
    label: 'Node.js', icon: 'nodejs', group: 'web', span: 1,
    note: { de: 'Node.js führt JavaScript auf dem Server aus, zum Beispiel für APIs und eigene Werkzeuge.', en: 'Node.js runs JavaScript on the server, for example for APIs and custom tooling.' },
    noteShort: { de: 'JavaScript auf dem Server, für APIs und Werkzeuge.', en: 'JavaScript on the server, for APIs and tooling.' },
  },
  {
    label: 'HTML & CSS', icon: 'html', group: 'web', span: 1,
    note: { de: 'HTML strukturiert Inhalte, CSS steuert Layout, Farben und Animationen. Beides ist die Basis jeder Webseite.', en: 'HTML structures content, CSS controls layout, colours and animation. Together they are the base of every website.' },
    noteShort: { de: 'Struktur, Layout und Animationen als Basis jeder Seite.', en: 'Structure, layout and animation as the base of every page.' },
  },
  {
    label: 'REST-APIs', icon: 'api', group: 'data', span: 1,
    note: { de: 'REST-APIs verbinden Frontend und Backend über standardisierte HTTP-Endpunkte.', en: 'REST APIs connect frontend and backend through standardized HTTP endpoints.' },
    noteShort: { de: 'Saubere Verbindung zwischen Frontend und Backend.', en: 'Clean integration between frontend and backend.' },
  },
  {
    label: 'Supabase', icon: 'supabase', group: 'data', span: 1,
    note: { de: 'Supabase liefert Datenbank, Login und Rechteverwaltung auf Basis von PostgreSQL.', en: 'Supabase provides database, auth and access rules on top of PostgreSQL.' },
    noteShort: { de: 'Datenbank und Login auf Basis von PostgreSQL.', en: 'Database and auth on top of PostgreSQL.' },
  },
  {
    label: 'Firebase', icon: 'firebase', group: 'data', span: 1,
    note: { de: 'Firebase bietet Backend-Dienste wie Authentifizierung, Datenbank und Hosting aus einer Hand.', en: 'Firebase provides backend services like auth, database, and hosting in one platform.' },
    noteShort: { de: 'Auth, Datenbank und Hosting in einer Plattform.', en: 'Auth, database, and hosting in one platform.' },
  },
  {
    label: 'Playwright', icon: 'browserTest', group: 'ops', span: 1,
    note: { de: 'Playwright steuert echte Browser und prüft Websites automatisch, auch im Handy-Format.', en: 'Playwright drives real browsers and checks websites automatically, including at phone size.' },
    noteShort: { de: 'Automatische Tests im echten Browser.', en: 'Automated tests in a real browser.' },
  },
  {
    label: 'Docker', icon: 'docker', group: 'ops', span: 1,
    note: { de: 'Docker kapselt Anwendungen in Container für konsistente Umgebungen auf jedem System.', en: 'Docker packages applications in containers for consistent environments on any system.' },
    noteShort: { de: 'Container für gleiche Umgebungen auf jedem System.', en: 'Containers for the same environment on any system.' },
  },
  {
    label: 'GitHub Actions', icon: 'githubActions', group: 'ops', span: 1,
    note: { de: 'GitHub Actions baut und testet Code automatisch bei jedem Push.', en: 'GitHub Actions builds and tests code automatically on every push.' },
    noteShort: { de: 'Automatisch bauen und testen bei jedem Push.', en: 'Automatic builds and tests on every push.' },
  },
  {
    label: 'Git', icon: 'git', group: 'ops', span: 1,
    note: { de: 'Git versioniert Code, erleichtert Zusammenarbeit und hält Änderungen nachvollziehbar.', en: 'Git versions code, improves collaboration, and keeps changes traceable.' },
    noteShort: { de: 'Versionierung und Zusammenarbeit im Team.', en: 'Version control and team collaboration.' },
  },
  {
    label: 'Godot', icon: 'godot', group: 'games', span: 1,
    note: { de: 'Godot ist eine freie Game-Engine. Damit baue ich mein Multiplayer-Game.', en: 'Godot is an open game engine. I use it to build my multiplayer game.' },
    noteShort: { de: 'Freie Game-Engine für mein Multiplayer-Game.', en: 'Open game engine for my multiplayer game.' },
  },
  {
    label: 'Unreal Engine', icon: 'unreal', group: 'games', span: 1,
    note: { de: 'Unreal Engine 5 ist eine Game-Engine für 3D-Spiele. Damit ist im Team ein Game-Jam-Spiel entstanden.', en: 'Unreal Engine 5 is an engine for 3D games. Our team used it to build a game jam entry.' },
    noteShort: { de: 'Game-Engine für 3D-Spiele, genutzt im Game-Jam.', en: 'Engine for 3D games, used in a game jam.' },
  },
  {
    label: 'Scrum', icon: 'scrum', group: 'workflow', span: 1,
    note: { de: 'Scrum ist ein agiles Vorgehensmodell mit Sprints, Rollen und regelmäßigen Reviews.', en: 'Scrum is an agile framework with sprints, roles, and regular reviews.' },
    noteShort: { de: 'Agiles Arbeiten mit Sprints und Reviews.', en: 'Agile delivery with sprints and reviews.' },
  },
  {
    label: 'Figma', icon: 'figma', group: 'workflow', span: 1,
    note: { de: 'Figma ist ein Tool für UI-Design, Prototyping und Team-Kollaboration.', en: 'Figma is a tool for UI design, prototyping, and team collaboration.' },
    noteShort: { de: 'UI-Design, Prototyping und Zusammenarbeit.', en: 'UI design, prototyping, and collaboration.' },
  },
  {
    label: 'Sonstiges', labelI18n: { de: 'Sonstiges', en: 'Misc' }, icon: 'grid', group: 'more', span: 2,
    note: { de: 'Tailwind, Bootstrap, Vite, Payload CMS, SQLite, Vitest und React Native gehören ebenfalls zu meinen Praxis-Tools. Für die Arbeit mit Coding-Agenten nutze ich außerdem Codex, Copilot und MCP-Anbindungen.', en: 'I also work with Tailwind, Bootstrap, Vite, Payload CMS, SQLite, Vitest and React Native. For work with coding agents I additionally use Codex, Copilot and MCP integrations.' },
    noteShort: { de: 'Weitere Praxis-Tools von Tailwind bis MCP.', en: 'More everyday tools, from Tailwind to MCP.' },
  },
];
