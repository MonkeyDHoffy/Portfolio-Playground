import type { Lang } from '../i18n/translations';

/** A single testimonial card shown in the Voices marquee. */
export type Voice = {
  id: string;
  sender: string;
  /** Displayed as a subdued username below the sender name. */
  handle: string;
  /** `logo: true` zeigt das Bild als freistehendes Firmenlogo statt im runden Rahmen. */
  avatar: { initials: string; color: string; image?: string; logo?: boolean };
  /** Zeile unter dem Namen, z. B. wer für eine Firma spricht. Ohne Angabe steht dort „LinkedIn“ oder der Augenzwinker-Hinweis. */
  source?: Record<Lang, string>;
  /** Link hinter der Karte: LinkedIn-Profil oder, bei einem Firmenlogo, die Website der Firma. Ein Klick fragt vorher nach. */
  profileUrl?: string;
  when: Record<Lang, string>;
  text: Record<Lang, string>;
  likes: number;
  reposts: number;
  replies: number;
  /** When true, marks the card as AI-generated with a 😉 indicator. Clicks are suppressed. */
  wink?: boolean;
};

export const voices: Voice[] = [
  {
    id: 'alex',
    sender: 'Alexander Schulz',
    handle: '@alex_s',
    avatar: { initials: 'AS', color: '#F58220', image: '/assets/voices/schulz.jpg' },
    profileUrl: 'https://www.linkedin.com/in/alexander-schulz-aa012a209/',
    when: { de: 'gestern', en: 'yesterday' },
    text: {
      de: 'Jannik ist zuverlässig, performant und gut gepflegt. Er hält sein Dev-Setup schlank und sorgt für reibungslose Workflows. 🚿',
      en: 'Jannik is reliable, performant, and well maintained. He keeps his dev setup lean and ensures smooth workflows. 🚿',
    },
    likes: 58, reposts: 9, replies: 12,
  },
  {
    id: 'gpt',
    sender: 'Till Ganster',
    handle: '@tillganster',
    avatar: { initials: 'TG', color: '#10B981', image: '/assets/voices/till.jpg' },
    profileUrl: 'https://www.linkedin.com/in/till-ganster-179854197/',
    when: { de: 'vor 4h', en: '4h' },
    text: {
      de: 'Strukturiert, präzise und lösungsorientiert. Jannik kombiniert saubere Architektur mit solider UX. Ich bin Janniks größter Fan. ❤️',
      en: "Structured, precise, solution-oriented. Jannik combines clean architecture with solid UX. I'm Jannik's biggest fan. ❤️",
    },
    likes: 203, reposts: 44, replies: 15,
  },
  {
    id: 'nico',
    sender: 'Nicolas Tran',
    handle: '@nico_t',
    avatar: { initials: 'NT', color: '#F4F7F5', image: '/assets/voices/tran.jpg' },
    profileUrl: 'https://www.linkedin.com/in/lenitran/',
    when: { de: 'vor 3 Tagen', en: '3d' },
    text: {
      de: 'Jannik kombiniert eine steile Lernkurve mit beneidenswerter Zielstrebigkeit. Er wartet nicht auf Lösungen, er erarbeitet sie sich.',
      en: 'Jannik combines a steep learning curve with admirable determination. He never waits for solutions — he creates them.',
    },
    likes: 87, reposts: 14, replies: 6,
  },
  {
    id: 'vscode',
    sender: 'Claude Code',
    handle: '@claudecode',
    wink: true,
    avatar: { initials: 'CC', color: '#0f1713', image: '/assets/voices/claude.svg' },
    when: { de: 'vor 1h', en: '1h' },
    text: {
      de: 'Produktiv, fokussiert und schnell. Er nutzt das Tooling sinnvoll und hält das Projekt sauber.',
      en: 'Productive, focused, fast. He uses the tooling effectively and keeps the project clean.',
    },
    likes: 176, reposts: 33, replies: 4,
  },
  {
    id: 'artus',
    sender: 'ARTUS Interactive',
    handle: '@artus',
    avatar: { initials: 'A', color: '#0f1713', image: '/assets/voices/artus.webp', logo: true },
    profileUrl: 'https://artus.com',
    source: { de: 'artus.com ↗', en: 'artus.com ↗' },
    when: { de: '', en: '' },
    text: {
      de: 'Jannik hat sich sehr gut in Prozesse eingearbeitet (diese sogar hinterfragt), KI-basierte Workflows gebaut und das Team damit spürbar unterstützt.',
      en: 'Jannik familiarised himself with processes very well (and even questioned them), built AI-based workflows and noticeably supported the team with them.',
    },
    likes: 0, reposts: 0, replies: 0,
  },
];
