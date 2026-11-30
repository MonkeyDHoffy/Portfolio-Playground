import {
  siAngular, siClaude, siDocker, siFastapi, siFirebase, siGit, siGithubactions, siHtml5, siJavascript,
  siLinux, siModelcontextprotocol, siN8n, siNextdotjs, siNodedotjs, siPayloadcms, siPostgresql, siPython,
  siReact, siSupabase, siTailwindcss, siTypescript, siVitest,
} from 'simple-icons';

export type SkillIcon = { path: string; evenOdd?: boolean };

/** Einfarbige Symbole auf einem 24er Raster. Marken kommen aus simple-icons, der Rest ist selbst gezeichnet. */
export const skillIcons = {
  claude: { path: siClaude.path },
  n8n: { path: siN8n.path },
  typescript: { path: siTypescript.path },
  javascript: { path: siJavascript.path },
  react: { path: siReact.path },
  nextjs: { path: siNextdotjs.path },
  angular: { path: siAngular.path },
  nodejs: { path: siNodedotjs.path },
  html: { path: siHtml5.path },
  supabase: { path: siSupabase.path },
  firebase: { path: siFirebase.path },
  docker: { path: siDocker.path },
  githubActions: { path: siGithubactions.path },
  git: { path: siGit.path },
  mcp: { path: siModelcontextprotocol.path },
  tailwind: { path: siTailwindcss.path },
  postgres: { path: siPostgresql.path },
  payload: { path: siPayloadcms.path },
  fastapi: { path: siFastapi.path },
  python: { path: siPython.path },
  vitest: { path: siVitest.path },
  linux: { path: siLinux.path },
  terminal: {
    path: 'M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v12h16V6H4zm2.3 3.3 1.4-1.4L11.8 12l-4.1 4.1-1.4-1.4L9 12 6.3 9.3zM12 14h6v2h-6v-2z',
    evenOdd: true,
  },
  prompt: {
    path: 'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 4v2h10V8H7zm0 4v2h6v-2H7z',
    evenOdd: true,
  },
  nodes: { path: 'M2 4h7v6H2V4zm13 0h7v6h-7V4zM8.5 14h7v6h-7v-6zM9 6h6v2H9V6zm2 4h2v4h-2v-4z' },
  app: { path: 'M12 2l10 10-10 10L2 12 12 2zm0 4.2L6.2 12 12 17.8 17.8 12 12 6.2z', evenOdd: true },
  agent: {
    path: 'M11 2h2v3h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h4V2zM8.5 9.5a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zm7 0a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM8 15h8v1.6H8V15zM1 10h2v5H1v-5zm20 0h2v5h-2v-5z',
    evenOdd: true,
  },
  flow: { path: 'M2 5h8l4 7-4 7H2l4-7-4-7zm11 0h5l4 7-4 7h-5l4-7-4-7z' },
  browserTest: {
    path: 'M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 5v9h16V9H4zm6.6 7.2-3-3 1.4-1.4 1.6 1.6 4-4 1.4 1.4-5.4 5.4z',
    evenOdd: true,
  },
  api: { path: 'M8.6 6.4 3 12l5.6 5.6 1.4-1.4L5.8 12 10 7.8 8.6 6.4zm6.8 0L14 7.8l4.2 4.2-4.2 4.2 1.4 1.4L21 12l-5.6-5.6zM13.2 4.5l1.9.5-4.3 14.5-1.9-.5 4.3-14.5z' },
} satisfies Record<string, SkillIcon>;

export type SkillIconKey = keyof typeof skillIcons;
