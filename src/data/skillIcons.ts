import {
  siAngular, siClaude, siDocker, siFigma, siFirebase, siGit, siGithubactions, siGodotengine,
  siHtml5, siJavascript, siN8n, siNextdotjs, siNodedotjs, siReact, siScrumalliance, siSupabase,
  siTypescript, siUnrealengine,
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
  godot: { path: siGodotengine.path },
  unreal: { path: siUnrealengine.path },
  scrum: { path: siScrumalliance.path },
  figma: { path: siFigma.path },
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
  grid: { path: 'M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z' },
} satisfies Record<string, SkillIcon>;

export type SkillIconKey = keyof typeof skillIcons;
