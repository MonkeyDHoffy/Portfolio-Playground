import type { Lang } from '../i18n/translations';

type Str = Record<Lang, string>;

/** Woher ein Projekt kommt. Steht als Schild an jeder Karte. */
export type ProjectOrigin = 'own' | 'job' | 'client' | 'team' | 'jam' | 'academy';

export const projectOrigins: Record<ProjectOrigin, Str> = {
  own:     { de: 'Eigenes Projekt', en: 'Own project' },
  job:     { de: 'Im Job', en: 'On the job' },
  client:  { de: 'Kundenauftrag', en: 'Client work' },
  team:    { de: 'Team-Projekt', en: 'Team project' },
  jam:     { de: 'Game-Jam-Projekt', en: 'Game jam project' },
  academy: { de: 'Developer Akademie', en: 'Developer Akademie' },
};

export type ProjectIconKey =
  | 'checks' | 'workflows' | 'gastro' | 'acorns' | 'bluff' | 'brainfood' | 'games';

export type Project = {
  key: string;
  title: string;
  origin?: ProjectOrigin;
  tag: Str;
  description: Str;
  stack: string[];
  /** Screenshot. Projekte ohne Bild zeigen stattdessen ihr Symbol. */
  image?: string;
  icon?: ProjectIconKey;
  /** Statt des Symbols eine kleine gezeichnete Animation (components/projects: LeadMap, DictationScene, ServerScene). */
  scene?: 'leads' | 'dictation' | 'server';
  /** Adresse einer Live-Vorschau. Steht sie da, zeigen große Ansicht und hoffjaOS den Knopf dafür vor dem Repo-Link. */
  live?: string;
  github?: string;
  /**
   * Das Repo unter `github` ist privat. Der Link steht trotzdem da (Janniks Wunsch vom 3.12.2026) und trägt überall
   * ein Schloss mit „privat“: Wer keinen Zugang hat, sieht auf GitHub nur „Seite nicht gefunden“. Wird das Repo
   * öffentlich, fällt die Zeile weg.
   */
  repoPrivate?: boolean;
  /** Hinweis für Karten ohne Link und ohne Clip, zum Beispiel wenn ein Clip noch folgt. */
  note?: Str;
  /** Hauptprojekt: steht in der Galerie groß oben. */
  featured?: boolean;
  /** Kurzer Clip ohne Ton (MP4), läuft beim Überfahren der Karte und in der großen Ansicht. */
  clip?: string;
  /** Statt des Symbols ein Fenster, in dem die Wackelkopf-Figur auftaucht (Station „window“ in game/stage.js). */
  window?: boolean;
  /** Standbild zum Clip, falls es kein Screenshot unter `image` gibt. */
  poster?: string;
  /** Noch im Aufbau: Karte und große Ansicht sagen, dass der Clip nicht das fertige Produkt zeigt. */
  wip?: boolean;
};

const clipNote: Str = { de: 'Clip folgt', en: 'Clip coming soon' };

// Die Reihenfolge hier ist die Reihenfolge auf der Seite. Die vier großen Karten (featured) stehen oben, die kleinen
// folgen in Reihen zu vier: erst Job, Team und eigene Projekte, dann die der Developer Akademie, dann der Rest.
// Die Farbe einer Karte hängt an ihrem Platz in dieser Liste (sections/Projects.tsx).
export const projects: Project[] = [
  {
    key: 'website-checks',
    featured: true,
    clip: '/assets/clips/website-checks.mp4',
    poster: '/assets/clips/website-checks.jpg',
    title: 'UATchdog',
    origin: 'own',
    tag: { de: 'Prüft und überwacht Websites: Links, SEO, Barrierefreiheit, Datenschutz', en: 'Checks and monitors websites: links, SEO, accessibility, privacy' },
    description: {
      de: 'Eine Plattform, die Websites automatisch prüft und überwacht, immer nach denselben festen Regeln: Erreichbarkeit, Links, SEO, Barrierefreiheit, Cookie-Banner und Tracking. 23 Prüfmodule, über 11.000 automatisierte Tests und eine REST-API mit 20 Endpunkten. Ich baue sie gerade als eigenes Projekt neu auf.',
      en: 'A platform that checks and monitors websites automatically, always by the same fixed rules: availability, links, SEO, accessibility, cookie banners and tracking. 23 check modules, more than 11,000 automated tests and a REST API with 20 endpoints. I am currently rebuilding it as my own project.',
    },
    stack: ['TypeScript', 'React', 'Node.js', 'Playwright', 'Vitest', 'Docker'],
    icon: 'checks',
    github: 'https://github.com/MonkeyDHoffy/uatwatchdog',
    repoPrivate: true,
  },
  {
    key: 'ki-workflows',
    featured: true,
    clip: '/assets/clips/ki-workflows.mp4',
    poster: '/assets/clips/ki-workflows.jpg',
    title: 'KI-Workflows',
    origin: 'job',
    tag: { de: 'AI & Automation im Betrieb', en: 'AI & automation in daily operations' },
    description: {
      de: 'Sechs Monate lang habe ich beruflich KI-Workflows und Agenten geplant, gebaut und betreut. Ein Beispiel: Aus einem Meeting-Transkript wird ein fertiges Protokoll in der Firmenvorlage. Ein anderer Workflow sammelt Nachrichten und verteilt sie ans Team. Die Einzelheiten bleiben intern.',
      en: 'For six months I planned, built and maintained AI workflows and agents on the job. One example: a meeting transcript becomes finished minutes in the company template. Another workflow collects news and distributes it to the team. The details stay internal.',
    },
    stack: ['Langdock', 'n8n', 'Power Automate', 'REST-APIs', 'Webhooks'],
    icon: 'workflows',
  },
  {
    key: 'gastro-websites',
    featured: true,
    clip: '/assets/clips/gastro-websites.mp4',
    poster: '/assets/clips/gastro-websites-karte.jpg',
    title: 'Websites',
    origin: 'client',
    tag: { de: 'Kundenaufträge in Saarlouis', en: 'Client work in Saarlouis' },
    description: {
      de: 'Websites für ein Café und eine Kneipe in Saarlouis. Beide Betriebe pflegen Getränkekarte, Öffnungszeiten und Veranstaltungen selbst. Dafür hat jede Seite eine eigene Verwaltung. Beide Seiten sind im Aufbau. Namen und Links folgen, sobald sie live sind.',
      en: 'Websites for a café and a pub in Saarlouis. Both businesses maintain their drinks menu, opening hours and events themselves, so each site has its own admin area. Both sites are in progress. Names and links will follow once they are live.',
    },
    stack: ['Next.js', 'TypeScript', 'Payload CMS', 'SQLite', 'Docker'],
    icon: 'gastro',
  },
  {
    key: 'brain-food',
    title: 'Playable Presentation',
    origin: 'job',
    tag: { de: 'about Reverse Engineering', en: 'about Reverse Engineering' },
    description: {
      de: 'Für einen Vortrag über KI-gestütztes Reverse Engineering wollte ich keine normalen Folien. Also habe ich ein kleines Pixel-Jump’n’Run gebaut. Eine Figur führt in drei Räumen durch das Thema. Was sie auslöst, erscheint auf der Präsentationsfläche.',
      en: 'For a talk about AI-assisted reverse engineering I did not want ordinary slides. So I built a small pixel jump and run. A character leads through the topic in three rooms. Whatever it triggers appears on the presentation area.',
    },
    stack: ['JavaScript', 'Vite', 'Playwright'],
    icon: 'brainfood',
    github: 'https://github.com/MonkeyDHoffy/brain-food',
    window: true,
  },
  {
    // Janniks Wunsch vom 27.12.2026: eine große Karte für die Videospiele, darin die Trailer beider Spiele hintereinander.
    // Angaben aus den (privaten) Repos Moschhammerball und b-soccer.
    key: 'videospiele',
    featured: true,
    wip: true,
    title: 'Videospiele',
    origin: 'own',
    tag: { de: 'Mehrere Spiele in Arbeit, mit Roblox, Godot und Unreal Engine', en: 'Several games in the works, with Roblox, Godot and Unreal Engine' },
    description: {
      de: 'Ich entwickle zurzeit KI-gestützt mehrere Videospiele und arbeite mich dabei in verschiedene Engines ein: Roblox, Godot und Unreal Engine. Die Trailer geben einen kurzen Einblick in zwei davon. In Moschhammerball schlagen zwei Teams einen riesigen Ball mit Hämmern ins Tor, mit Dash, Greifhaken und Hammerwurf. Pew Pew Ball ist Arcade-Fußball, 4 gegen 4, mit zehn Klassen und über 30 Power-ups von der Bazooka bis zur Riesenente. Beide sind Multiplayer-Spiele für Roblox: Der Server berechnet Ball und Treffer, Bots füllen freie Plätze, und automatische Tests prüfen die Spiellogik.',
      en: 'I am currently developing several video games with AI support and getting to know different engines along the way: Roblox, Godot and Unreal Engine. The trailers give a brief look at two of them. In Moschhammerball two teams use hammers to smash a giant ball into the goal, with a dash, a grappling hook and hammer throws. Pew Pew Ball is 4 v 4 arcade football with ten classes and more than 30 power-ups, from a bazooka to a giant duck. Both are multiplayer games for Roblox: the server calculates the ball and the hits, bots fill empty spots, and automated tests check the game logic.',
    },
    stack: ['Roblox Studio', 'Luau', 'Godot 4', 'Unreal Engine 5', 'Blender'],
    icon: 'games',
    note: { de: 'Trailer folgen', en: 'Trailers coming soon' },
  },
  {
    key: 'lead-finder',
    title: 'Lead-Finder',
    origin: 'team',
    tag: { de: 'Vertriebstool im Team', en: 'Sales tool, built as a team' },
    description: {
      de: 'Mitarbeit an einem Vertriebstool im Netzwerk Performance Dudes. Es sammelt Gastrobetriebe nach Postleitzahl und bewertet sie per KI. Meine Rolle war Frontend und UX.',
      en: 'Contribution to a sales tool within the Performance Dudes network. It collects restaurants and bars by postcode and rates them with AI. My role was frontend and UX.',
    },
    stack: ['Vue 3', 'FastAPI'],
    scene: 'leads',
  },
  {
    // Angaben aus betrieb/ (Compose-Datei und Ausspiel-Skripte) und aus Janniks früherem Text der Karte „Specials“
    key: 'eigener-server',
    title: 'Eigener Server',
    origin: 'own',
    tag: { de: 'Hosting mit Docker und nginx', en: 'Hosting with Docker and nginx' },
    description: {
      de: 'Meine Websites betreibe ich auf einem eigenen Server, den ich selbst eingerichtet habe. Sie laufen in Docker-Containern, ein nginx-Proxy davor verteilt die Anfragen und holt die Zertifikate automatisch. Neue Stände spiele ich per Skript zuerst auf eine Vorschau aus und prüfe sie dort, bevor sie live gehen. Der vorherige Stand bleibt als Rückweg liegen. Außerdem läuft dort ein kleiner Dienst, der die GitHub-Zahlen für diese Seite abruft. Auch mein Online-Spiel Demolition Acorns läuft über diesen Server.',
      en: 'I run my websites on my own server, which I set up myself. They run in Docker containers, and an nginx proxy in front of them routes the requests and fetches the certificates automatically. I deploy new versions by script to a preview first and check them there before they go live. The previous version stays in place as a way back. A small service also runs there that fetches the GitHub numbers for this site. My online game Demolition Acorns runs on this server too.',
    },
    stack: ['Docker', 'nginx', 'Linux', "Let's Encrypt"],
    scene: 'server',
  },
  {
    // Angaben aus dem README des Repos
    key: 'whisper-diktat',
    title: 'Whisper-Diktat',
    origin: 'own',
    tag: { de: 'Lokales Diktieren für Windows', en: 'Local dictation for Windows' },
    description: {
      de: 'Taste halten, sprechen, loslassen: Der Text landet dort, wo der Cursor steht. Die Erkennung läuft mit faster-whisper komplett auf dem eigenen Rechner, ohne Cloud und ohne Abo. Neben dem Mauszeiger zeigt eine Sprachwelle schon beim Sprechen, was erkannt wurde. Dazu kommen Sprachbefehle für Enter, Löschen, Kopieren und Einfügen und ein Bedienfenster für Taste, Mikrofon und Modell.',
      en: 'Hold a key, speak, release: the text lands wherever the cursor is. Recognition runs entirely on your own machine with faster-whisper, with no cloud and no subscription. Next to the mouse pointer a voice wave shows what has been recognised while you are still speaking. There are also voice commands for Enter, delete, copy and paste, and a control window for key, microphone and model.',
    },
    stack: ['Python', 'faster-whisper', 'Tkinter'],
    github: 'https://github.com/MonkeyDHoffy/whisper-diktat',
    scene: 'dictation',
  },
  {
    key: 'pollapp',
    clip: '/assets/clips/pollapp.mp4',
    title: 'PollApp',
    origin: 'academy',
    tag: {
      de: 'Web-App für Umfragen und Sharing',
      en: 'Web app for creating and sharing polls',
    },
    description: {
      de: 'Webanwendung zum Erstellen und Teilen von Umfragen. Hauptsächlich entwickelt mit TypeScript, Angular und Supabase.',
      en: 'Web application for creating and sharing polls. Primarily built with TypeScript, Angular, and Supabase.',
    },
    stack: ['TypeScript', 'Angular', 'Supabase'],
    image: '/assets/projects/pollapp.jpg',
    live: 'https://pollapp.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy/PollApp',
  },
  {
    key: 'join',
    clip: '/assets/clips/join.mp4',
    title: 'Join',
    origin: 'academy',
    tag: { de: 'Kanban Task Manager', en: 'Kanban Task Manager' },
    description: {
      de: 'Task-Manager, inspiriert vom Kanban-System. Erstelle und organisiere Aufgaben per Drag-and-Drop und weise Benutzer sowie Kategorien zu.',
      en: 'Task manager inspired by Kanban. Create and organize tasks via drag-and-drop, assign users and categories.',
    },
    stack: ['JavaScript', 'HTML', 'CSS', 'Firebase'],
    image: '/assets/projects/join.jpg',
    live: 'https://join.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy/Join-a-project-management-tool',
  },
  {
    key: 'pollo',
    clip: '/assets/clips/pollo.mp4',
    title: 'El Pollo Loco',
    origin: 'academy',
    tag: { de: 'Jump & Run Browser-Spiel', en: 'Jump & Run Browser Game' },
    description: {
      de: 'Jump-, Run- und Throw-Spiel auf objektorientierter Basis. Hilf Pepe, Münzen und Tabasco zu finden, um gegen die verrückte Henne zu kämpfen.',
      en: 'Object-oriented jump, run and throw game. Help Pepe collect coins and Tabasco to fight the crazy hen.',
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    image: '/assets/projects/pollo.jpg',
    live: 'https://pollo.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy/El-Pollo-Loco',
  },
  {
    // Auf der Seite heißt das Spiel „Demolition Acorns“ (Janniks Entscheidung vom 3.12.2026). Schlüssel und
    // Dateinamen behalten die alte Schreibweise, das Repo heißt inzwischen „demolition-acorns“.
    key: 'demolishion-acorns',
    wip: true,
    title: 'Demolition Acorns',
    origin: 'own',
    tag: { de: 'Online-Multiplayer auf eigenem Server', en: 'Online multiplayer on my own server' },
    description: {
      de: 'Ein Online-Multiplayer-Game für Browser und Windows. Spieler treten in spaßigen PvP-Gefechten gegeneinander an. Gespielt wird online über meinen eigenen Server. Drin stecken Netzwerkcode, der Spielserver, Bots und ein Level-Editor. Meine Spiele zeige ich nur als Clip.',
      en: 'An online multiplayer game for browser and Windows. Players face each other in fun PvP battles. It is played online on my own server. It includes netcode, the game server, bots and a level editor. I only show my games as clips.',
    },
    stack: ['Godot 4', 'GDScript', 'Python', 'ElevenLabs-API'],
    icon: 'acorns',
    clip: '/assets/clips/demolishion-acorns.mp4',
    poster: '/assets/clips/demolishion-acorns.jpg',
    note: clipNote,
  },
  {
    key: 'memory',
    clip: '/assets/clips/memory.mp4',
    title: 'Memory',
    origin: 'academy',
    tag: {
      de: 'Memory-Spiel als Webanwendung',
      en: 'Memory game as a web application',
    },
    description: {
      de: 'Interaktive Memory-Webanwendung mit Angular. Fokus auf sauberes State-Handling, Spiel-Logik und eine schnelle, responsive User Experience.',
      en: 'Interactive memory web app built with Angular. Focused on clean state handling, game logic, and a fast responsive user experience.',
    },
    stack: ['Angular', 'TypeScript', 'SCSS'],
    image: '/assets/projects/memory.jpg',
    live: 'https://memory.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy/Memory-with-angular',
  },
  {
    key: 'directors-bluff',
    wip: true,
    title: "Director's Bluff",
    origin: 'jam',
    tag: { de: 'Epic MegaJam', en: 'Epic MegaJam' },
    description: {
      de: 'Ein Strategiespiel, entstanden für den Epic MegaJam. Die Regisseure machen eine Filmszene abwechselnd gefährlicher und wetten darauf, wer sie noch schafft. Technisch stecken Unreal Engine mit C++ und ein Online-Modus über einen eigenen Relay-Server drin.',
      en: 'A strategy game made for the Epic MegaJam. The directors take turns making a film scene more dangerous and bet on who can still pull it off. Under the hood: Unreal Engine with C++ and an online mode running on a dedicated relay server.',
    },
    stack: ['Unreal Engine 5', 'C++', 'Python', 'Docker'],
    icon: 'bluff',
    clip: '/assets/clips/directors-bluff.mp4',
    poster: '/assets/clips/directors-bluff.jpg',
    note: clipNote,
  },
  {
    key: 'github-profile',
    clip: '/assets/clips/github-profile.mp4',
    title: 'GitHub Repository',
    tag: {
      de: 'Viele Projekte und laufend neue Updates',
      en: 'Many projects with frequent new updates',
    },
    description: {
      de: 'Hier findest du eine Übersicht meiner Repositories mit unterschiedlichen Projekten. Ich erweitere mein GitHub-Profil laufend um neue Arbeiten und Verbesserungen.',
      en: 'This profile gives an overview of my repositories across different project types. I continuously add new work and improvements to keep it growing.',
    },
    stack: ['GitHub', 'Open Source', 'TypeScript'],
    image: '/assets/projects/gitprofile.jpg',
    github: 'https://github.com/MonkeyDHoffy',
  },
  {
    key: 'old-portfolio',
    clip: '/assets/clips/old-portfolio.mp4',
    title: 'Altes Portfolio',
    tag: {
      de: 'Portfolio in Angular und React',
      en: 'Portfolio built in Angular and React',
    },
    description: {
      de: 'Ein früheres Portfolio-Projekt, das ich in zwei Varianten umgesetzt habe: einmal mit Angular und einmal mit React. Die Live-Demo zeigt die Angular-Version.',
      en: 'An earlier portfolio project that I built in two versions: one with Angular and one with React. The live demo currently shows the Angular version.',
    },
    stack: ['Angular', 'React', 'TypeScript', 'JavaScript', 'Tailwind', 'SCSS'],
    image: '/assets/projects/oldportfolio.jpg',
    live: 'https://angular.hoffja.de',
    github: 'https://github.com/MonkeyDHoffy',
  },
];
