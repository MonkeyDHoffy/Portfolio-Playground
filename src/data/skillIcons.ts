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
  // OpenAI (für Codex): in simple-icons 16 nicht mehr enthalten, Pfad aus simple-icons 12.4.0
  openai: {
    path: 'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z',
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
