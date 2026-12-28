export type Lang = 'de' | 'en';

type Str = Record<Lang, string>;

export const translations = {
  nav: {
    about:    { de: 'Über mich',  en: 'About me' },
    skills:   { de: 'Fähigkeiten', en: 'Skills' },
    projects: { de: 'Projekte',   en: 'Projects' },
    contact:  { de: 'Kontakt',    en: 'Contact' },
    language: { de: 'Sprache',    en: 'Language' },
  },

  hero: {
    status:      { de: 'Offen für Arbeit', en: 'Open to work' },
    signTitle:   { de: 'Seite im Umbau', en: 'Under construction' },
    signText:    { de: 'Nicht alle Infos sind aktuell.', en: 'Some info may be out of date.' },
    title1:      { de: 'Ich entwickle Software und', en: 'I build software and' },
    titleAccent: { de: 'KI-Automatisierungen', en: 'AI automations' },
    titleEnd:    { de: '.', en: '.' },
    // \u2060 hält „Web-Apps“ in einer Zeile zusammen
    blurb: {
      de: 'Jannik Hoff, Software Developer & AI Engineer aus Saarlouis. Meine Web-\u2060Apps bringe ich selbst online und halte sie am Laufen. Dazu plane, baue und betreue ich KI-\u2060Workflows und Agenten.',
      en: 'Jannik Hoff, Software Developer & AI Engineer based in Saarlouis, Germany. I get my web apps online myself and keep them running. I also plan, build and maintain AI workflows and agents.',
    },
    workCta:    { de: 'Meine Projekte', en: 'Check my work' },
    contactCta: { de: 'Kontaktier mich', en: 'Contact Me' },
    tickerA:    { de: 'Software Developer', en: 'Software Developer' },
    tickerB:    { de: 'AI Engineer', en: 'AI Engineer' },
    tickerC:    { de: 'Remote, hybrid oder vor Ort', en: 'Remote, hybrid or on-site' },
    tickerD:    { de: 'Ab sofort verfügbar', en: 'Available now' },
  },

  about: {
    title: { de: 'Hey, ich bin Jannik.', en: "Hey, I'm Jannik." },
    p1: {
      de: 'Programmieren habe ich bei der Developer Akademie gelernt, von Hand und von Grund auf. Mit KI und Automatisierung habe ich in der Zeit auch schon angefangen. Danach war ich sechs Monate bei einer Digitalagentur für KI und Automatisierung zuständig. Heute baue ich Web-Apps, KI-Agenten und Automatisierungen. Die KI schreibt dabei viel Code, aber wie alles zusammenspielt, entscheide ich.',
      en: 'I learned programming at Developer Akademie, by hand and from the ground up. That is also when I started with AI and automation. After that I spent six months at a digital agency, in charge of AI and automation. Today I build web apps, AI agents and automations. The AI writes a lot of the code, but I decide how it all fits together.',
    },
    location: {
      de: 'Ansässig in Saarlouis. Ich suche eine Festanstellung: remote, hybrid oder vor Ort im Saarland und in Luxemburg.',
      en: 'Based in Saarlouis, Germany. Looking for a permanent role: remote, hybrid or on-site in Saarland and Luxembourg.',
    },
    cognition: {
      de: 'Offen und lernbereit: Ich probiere neue Tools aus und sehe Lernen als festen Bestandteil meiner Entwicklung.',
      en: 'Open-minded and eager to learn: I explore new tools and treat continuous learning as core to my growth.',
    },
    releases: {
      de: 'Ich baue aktiv an eigenen Projekten, erkunde neue Werkzeuge und erweitere mein Portfolio laufend.',
      en: 'I actively work on personal projects, explore new tools, and keep expanding my portfolio.',
    },
    ask:    { de: 'Frag mich was', en: 'Ask me something' },
    intro1: { de: 'Hey, ich bin Jannik.', en: "Hey, I'm Jannik." },
    intro2: { de: 'Ich erzähl dir gern, was ich mache. Such dir eine Frage aus oder stöber auf meinem Desktop.', en: 'Happy to tell you what I do. Pick a question or have a look around my desktop.' },
    // ohne Terminal gibt es keine Fragen (data/desktop.ts: TERMINAL)
    intro2Desk: { de: 'Ich erzähl dir gern, was ich mache. Stöber einfach auf meinem Desktop.', en: 'Happy to tell you what I do. Just have a look around my desktop.' },
    again:  { de: 'Da bin ich wieder.', en: "I'm back." },
    skip:   { de: 'Text sofort zeigen', en: 'Show text now' },
    live:   { de: 'Live', en: 'Live' },
    stageLabel: { de: 'Bühne: Jannik als Wackelkopf-Figur beantwortet Fragen', en: 'Stage: Jannik as a bobblehead figure answers questions' },
    stageLabelDesk: { de: 'Bühne: Jannik als Wackelkopf-Figur an seinem Schreibtisch', en: 'Stage: Jannik as a bobblehead figure at his desk' },
    q1: { de: 'Wie hast du programmieren gelernt?', en: 'How did you learn to code?' },
    a1: {
      de: 'Bei der Developer Akademie, von Hand und von Grund auf. Danach war ich sechs Monate bei einer Digitalagentur im Bereich AI & Automation und habe dort eigene Projekte verantwortet.',
      en: 'At Developer Akademie, by hand and from the ground up. After that I spent six months in AI & automation at a digital agency, where I was responsible for my own projects.',
    },
    q2: { de: 'Was hast du in der Agentur gebaut?', en: 'What did you build at the agency?' },
    a2: {
      de: 'KI-Workflows und Agenten, die ich geplant, gebaut und betreut habe. Ein Beispiel: Aus einem Meeting-Transkript wird ein fertiges Protokoll in der Firmenvorlage. Die Einzelheiten bleiben intern.',
      en: 'AI workflows and agents that I planned, built and maintained. One example: a meeting transcript becomes finished minutes in the company template. The details stay internal.',
    },
    q3: { de: 'Womit arbeitest du?', en: 'What do you work with?' },
    a3: {
      de: 'Auf der KI-Seite mit Claude Code, Codex, n8n und MCP. Im Web mit TypeScript, React und Next.js. Betrieben wird das mit Docker, Linux und nginx.',
      en: 'On the AI side with Claude Code, Codex, n8n and MCP. On the web with TypeScript, React and Next.js. It runs on Docker, Linux and nginx.',
    },
    q4: { de: 'Was suchst du gerade?', en: 'What are you looking for?' },
    a4: {
      de: 'Eine Festanstellung: remote, hybrid oder vor Ort im Saarland und in Luxemburg. Ich bin ab sofort verfügbar.',
      en: 'A permanent role: remote, hybrid or on-site in Saarland and Luxembourg. I am available now.',
    },
    q5: { de: 'Warum ein Wackelkopf?', en: 'Why a bobblehead?' },
    a5: {
      de: 'Den habe ich für einen Vortrag gebaut, den man spielen kann. Statt Folien gab es ein kleines Jump’n’Run, und diese Figur hat durch das Thema geführt.',
      en: 'I built it for a talk you can play. Instead of slides there was a small platformer, and this figure guided the audience through the topic.',
    },
    flipCard: { de: 'Porträt umdrehen', en: 'Flip portrait' },
    stickerA: { de: 'DEVELOPER', en: 'DEVELOPER' },
    stickerB: { de: '2026',     en: '2026' },
  },

  skills: {
    titleA: { de: 'Mein', en: 'My' },
    titleB: { de: 'Tech-Stack', en: 'tech stack' },
    intro: {
      de: 'Programmieren habe ich bei der Developer Akademie gelernt und in vielen eigenen Projekten, vom Frontend bis zum Backend. Mit KI und Automatisierung habe ich in der Zeit auch schon angefangen. Neue Tools und Modelle probiere ich laufend aus.',
      en: 'I learned programming at Developer Akademie and in many projects of my own, from frontend to backend. That is also when I started with AI and automation. I am always trying out new tools and models.',
    },
  },

  projects: {
    titleA: { de: 'Meine', en: 'My' },
    titleB: { de: 'Projekte', en: 'projects' },
    intro: {
      de: 'Ich baue, was gebraucht wird: Web-Apps, Automatisierungen, Tools für den Alltag. Eine Auswahl, und das nächste Projekt läuft schon.',
      en: 'I build what is needed: web apps, automations, tools for everyday work. A selection, and the next project is already underway.',
    },
    hintDesktop: { de: 'Fahr über eine Karte, dann läuft der Clip. Ein Klick öffnet die große Ansicht.', en: 'Hover a card to play its clip. Click to open the large view.' },
    hintPhone:   { de: 'Ein Tipp auf eine Karte öffnet die große Ansicht.', en: 'Tap a card to open the large view.' },
    more:      { de: 'Weitere Projekte', en: 'More projects' },
    open:      { de: 'große Ansicht öffnen', en: 'open large view' },
    close:     { de: 'Schließen', en: 'Close' },
    clip:      { de: 'Clip', en: 'clip' },
    wip:       { de: 'Im Aufbau', en: 'In progress' },
    wipNote:   { de: 'Noch im Aufbau. Der Clip zeigt einen Zwischenstand, nichts Fertiges.', en: 'Still in progress. The clip shows an interim state, not a finished game.' },
    liveDemo:  { de: 'Live Demo', en: 'Live Demo' },
    longClip:  { de: 'Längeres Gameplay', en: 'Longer gameplay' },
    backToTrailer: { de: 'Zurück zum Trailer', en: 'Back to the trailer' },
    imageAlt:  { de: 'Vorschau von {p}', en: 'Preview of {p}' },
    repoPrivate:     { de: 'privat', en: 'private' },
    repoPrivateHint: { de: 'Privates Repo: Ohne Zugang zeigt GitHub „Seite nicht gefunden“.', en: 'Private repo: without access GitHub shows “Page not found”.' },
    prev:      { de: 'Vorheriges', en: 'Previous' },
    next:      { de: 'Nächstes',   en: 'Next' },
  },

  voices: {
    title: { de: 'Was andere sagen.', en: 'What others say.' },
    demo: { de: 'Demo-Voices', en: 'Demo voices' },
    reply: { de: 'Antworten', en: 'Reply' },
    wink:  { de: 'mit Augenzwinkern', en: 'with a wink' },
    repost: { de: 'Teilen', en: 'Repost' },
    like:   { de: 'Gefällt mir', en: 'Like' },
    leverLabel: { de: 'Carousel-Hebel', en: 'Carousel lever' },
    leverReverse: { de: 'Links', en: 'Left' },
    leverStop: { de: 'Stopp', en: 'Stop' },
    leverForward: { de: 'Rechts', en: 'Right' },
    leverHint: { de: 'Nach links für rückwärts, mittig zum Stoppen, nach rechts für mehr Zug.', en: 'Left for reverse, center to stop, right for more pull.' },
    leverStopAction: { de: 'Anhalten', en: 'Stop' },
  },

  flug: {
    title:      { de: 'Zeig mir deine Skills', en: 'Show me your skills' },
    metres:     { de: 'Meter', en: 'Metres' },
    modules:    { de: 'Module', en: 'Modules' },
    best:       { de: 'Rekord', en: 'Best' },
    keys:       { de: 'Maus, Finger oder Leertaste', en: 'Mouse, finger or space bar' },
    canvasLabel: {
      de: 'Spielfeld: Jannik fliegt mit einem Jetpack durch Bugs und Fehlermeldungen',
      en: 'Game area: Jannik flies with a jetpack through bugs and error messages',
    },
    sayClick:   { de: 'Klick, um das Spiel zu starten. Wir haben jetzt noch was zu erledigen.', en: 'Click to start the game. We still have something to take care of.' },
    sayTap:     { de: 'Tipp, um das Spiel zu starten. Wir haben jetzt noch was zu erledigen.', en: 'Tap to start the game. We still have something to take care of.' },
    readyText:  { de: 'Halten heißt steigen, loslassen heißt sinken. Bugs und Fehlermeldungen ausweichen, Module und Kaffee einsammeln.', en: 'Hold to climb, let go to drop. Dodge bugs and error messages, collect modules and coffee.' },
    hint:       { de: 'Gedrückt halten = fliegen', en: 'Hold = fly' },
    near:       { de: 'Knapp! +1', en: 'Close! +1' },
    shield:     { de: 'Schild aktiv', en: 'Shield up' },
    boost:      { de: 'Koffein!', en: 'Caffeine!' },
    newRecord:  { de: 'Neuer Rekord!', en: 'New record!' },
    start:      { de: 'Spiel starten', en: 'Start game' },
    again:      { de: 'Nochmal', en: 'Again' },
    toMessage:  { de: 'Zur Nachricht', en: 'Go to message' },
    record:     { de: 'Neuer Rekord', en: 'New record' },
    crash:      { de: 'Absturz', en: 'Crashed' },
    written:    { de: 'Dein Rekord steht jetzt im Nachrichtenfeld.', en: 'Your record is now in the message field.' },
    verdictHop:   { de: '{n} Meter. Das war eher ein Hüpfer.', en: '{n} metres. More of a hop.' },
    verdictSolid: { de: '{n} Meter. Solider Flug.', en: '{n} metres. Solid flight.' },
    verdictGood:  { de: '{n} Meter. Du hast den Dreh raus.', en: '{n} metres. You have got the hang of it.' },
    verdictPro:   { de: '{n} Meter. Ab hier fliegst du besser als ich.', en: '{n} metres. From here on you fly better than I do.' },
    message: {
      de: 'Hallo Jannik, ich bin auf deiner Seite {n} Meter weit geflogen. Jetzt will ich wissen, was du sonst noch baust.',
      en: 'Hi Jannik, I flew {n} metres on your site. Now I want to know what else you build.',
    },
    postscript: { de: 'PS: Mein Highscore in deinem Spiel: {n} Meter.', en: 'PS: My high score in your game: {n} metres.' },
  },

  contact: {
    titleA: { de: "Lass uns", en: "Let's" },
    titleB: { de: 'zusammenarbeiten', en: 'work together' },
    // \u2060 hält „Web-Apps“ in einer Zeile zusammen
    blurb: {
      de: 'Erzähl mir kurz, worum es geht: dein Projekt, dein Team oder die Stelle. Ich schaue mir erst an, wie ihr arbeitet und wo es hakt. Dann baue ich etwas, das dazu passt.',
      en: 'Tell me what it is about: your project, your team or the role. First I look at how you work and where things get stuck. Then I build something that fits.',
    },
    sayHello: { de: 'Sag Hallo →', en: 'Say Hello →' },
    form: {
      namePh:    { de: 'Dein Name', en: 'Your name' },
      emailPh:   { de: 'deine@email.de', en: 'you@email.com' },
      messagePh: { de: 'Hallo Jannik, ich interessiere mich für…', en: 'Hi Jannik, I’m interested in…' },
      submit:    { de: 'Sag Hallo :)', en: 'Say Hello :)' },
      sending:   { de: 'Wird gesendet…', en: 'Sending…' },
      success:   { de: 'Nachricht gesendet. Ich melde mich innerhalb von 24 Stunden.', en: "Message sent. I'll reply within 24 hours." },
      error:     { de: 'Hmm, da ist was schiefgelaufen. Versuch es gleich nochmal oder schreib mir direkt per Mail.', en: 'Hmm, something went wrong. Please try again shortly or email me directly.' },
      statusOk:  { de: 'Nachricht gesendet', en: 'Message sent' },
      statusErr: { de: 'Etwas ging schief', en: 'Something went wrong' },
      dismiss:   { de: 'Schließen', en: 'Dismiss' },
    },
  },

  // Desktop im Monitor der Wackelkopf-Figur (components/desktop)
  os: {
    screen:      { de: 'Monitor mit Janniks Desktop', en: "Monitor showing Jannik's desktop" },
    power:       { de: 'Monitor einschalten', en: 'Turn the monitor on' },
    noSignal:    { de: 'Kein Signal', en: 'No signal' },
    booting:     { de: 'fährt hoch', en: 'starting up' },
    desktop:     { de: 'Desktop', en: 'Desktop' },
    showDesktop: { de: 'Desktop zeigen', en: 'Show desktop' },
    minimize:    { de: 'Fenster verkleinern', en: 'Minimise window' },
    close:       { de: 'Fenster schließen', en: 'Close window' },
    back:        { de: 'Eine Ebene zurück', en: 'Up one level' },
    hello:       { de: 'Sag Hallo', en: 'Say hello' },
    // Handy: hoffjaOS läuft auf einem Smartphone (MonitorOS.tsx, phone)
    screenPhone: { de: 'Smartphone mit Janniks Homescreen', en: "Smartphone showing Jannik's home screen" },
    powerPhone:  { de: 'Einschalten', en: 'Turn on' },
    home:        { de: 'Home', en: 'Home' },
    showHome:    { de: 'Zurück zum Homescreen', en: 'Back to the home screen' },
    empty:       { de: 'Dieser Ordner ist leer.', en: 'This folder is empty.' },
    other:       { de: 'Sonstiges', en: 'More' },
    stack:       { de: 'Gebaut mit', en: 'Built with' },
    watchClip:   { de: 'Clip ansehen', en: 'Watch the clip' },
    newTab:      { de: 'öffnet in neuem Tab', en: 'opens in a new tab' },
    locked:      { de: 'verschlossen', en: 'locked' },
    usedIn:      { de: 'Eingesetzt in', en: 'Used in' },
    pickSkill:   { de: 'Wähl einen Skill mit Zahl. Dann siehst du, in welchen Projekten er steckt.', en: 'Pick a skill with a number to see which projects it is part of.' },
    project:     { de: 'Projekt', en: 'project' },
    projects:    { de: 'Projekte', en: 'projects' },
    termHint:    { de: 'Frag mich was oder tippe help', en: 'Ask me something or type help' },
    send:        { de: 'Abschicken', en: 'Send' },
    // Spiele im Monitor (components/desktop/games)
    game: {
      start:  { de: 'Los', en: 'Go' },
      again:  { de: 'Nochmal', en: 'Again' },
      resume: { de: 'Weiter', en: 'Resume' },
      paused: { de: 'Pause', en: 'Paused' },
    },
    pong: {
      title:     { de: 'Pong gegen Jannik', en: 'Pong against Jannik' },
      you:       { de: 'Du', en: 'You' },
      hintMouse: { de: 'Maus oder Pfeiltasten', en: 'Mouse or arrow keys' },
      hintTouch: { de: 'Mit dem Finger ziehen', en: 'Drag with your finger' },
      won:       { de: 'Gewonnen', en: 'You won' },
      lost:      { de: 'Verloren', en: 'You lost' },
      again:     { de: 'Revanche', en: 'Rematch' },
    },
    // GitHub im Monitor (components/desktop/GitHubApp.tsx), Auswahl der Repos: data/github.ts
    github: {
      open:          { de: 'Profil öffnen', en: 'Open profile' },
      lead:          { de: 'Auf dieser Website zeige ich nur einen Teil meiner Projekte. Auf GitHub liegt mehr.', en: 'This website only shows some of my projects. There is more on GitHub.' },
      repos:         { de: 'öffentliche Repos', en: 'public repos' },
      contributions: { de: 'Beiträge in zwölf Monaten', en: 'contributions in twelve months' },
      calendar:      { de: 'Beiträge je Tag', en: 'Contributions per day' },
      calendarLabel: { de: 'Beitragsraster der letzten zwölf Monate', en: 'Contribution grid for the last twelve months' },
      less:          { de: 'weniger', en: 'less' },
      more:          { de: 'mehr', en: 'more' },
      languages:     { de: 'Sprachen nach Codeanteil', en: 'Languages by share of code' },
      other:         { de: 'weitere', en: 'other' },
      picked:        { de: 'Ausgewählte Repos', en: 'Selected repos' },
      pushed:        { de: 'zuletzt geändert {d}', en: 'last updated {d}' },
      private:       { de: 'privat', en: 'private' },
      updated:       { de: 'Stand {d} · Quelle: GitHub', en: 'As of {d} · Source: GitHub' },
    },
    // Präsentation im Monitor (components/desktop/Slides.tsx), Texte der Folien: data/slides.ts
    slides: {
      slide:  { de: 'Folie', en: 'slide' },
      count:  { de: 'Folie {n} von {m}', en: 'Slide {n} of {m}' },
      prev:   { de: 'Vorherige Folie', en: 'Previous slide' },
      next:   { de: 'Nächste Folie', en: 'Next slide' },
      pause:  { de: 'Präsentation anhalten', en: 'Pause the presentation' },
      play:   { de: 'Präsentation abspielen', en: 'Play the presentation' },
      replay: { de: 'Von vorn beginnen', en: 'Start over' },
      close:  { de: 'Präsentation schließen', en: 'Close the presentation' },
    },
    film: {
      label: { de: 'Video: ultra coole 3D-Animation', en: 'Video: ultra cool 3D animation' },
      again: { de: 'Nochmal ansehen', en: 'Watch again' },
    },
    snake: {
      units:     { de: 'Module', en: 'Modules' },
      best:      { de: 'Rekord', en: 'Best' },
      over:      { de: 'Kabelsalat', en: 'Cable tangle' },
      hintKeys:  { de: 'Pfeiltasten oder WASD', en: 'Arrow keys or WASD' },
      hintTouch: { de: 'Wischen zum Lenken', en: 'Swipe to steer' },
    },
  },

  // Erfolge der Seite: Einblendung (components/ui/AwardToast.tsx) und Liste im Monitor (components/desktop/Awards.tsx).
  // Die Erfolge selbst stehen in data/achievements.ts.
  awards: {
    title:    { de: 'Erfolge', en: 'Achievements' },
    unlocked: { de: 'Erfolg freigeschaltet', en: 'Achievement unlocked' },
    show:     { de: 'Erfolge ansehen', en: 'Show achievements' },
    dismiss:  { de: 'Einblendung schließen', en: 'Dismiss' },
    count:    { de: '{n} von {m} Erfolgen', en: '{n} of {m} achievements' },
    done:     { de: 'geschafft', en: 'done' },
    open:     { de: 'offen', en: 'open' },
    secret:   { de: 'Versteckter Erfolg', en: 'Hidden achievement' },
    all:      { de: 'Alle geschafft. Deine Nachricht ist angekommen, ich melde mich.', en: 'All done. Your message has arrived, I will get back to you.' },
  },

  popup: {
    cancel:       { de: 'Abbrechen',   en: 'Cancel' },
    cvTitle:      { de: 'CV herunterladen', en: 'Download CV' },
    cvMessage:    { de: 'Möchtest du meinen Lebenslauf als PDF herunterladen?', en: 'Would you like to download my CV as a PDF?' },
    cvConfirm:    { de: 'Herunterladen ↓', en: 'Download ↓' },
    liTitle:      { de: 'LinkedIn öffnen', en: 'Open LinkedIn' },
    liConfirmBtn: { de: 'Profil öffnen →', en: 'Open profile →' },
    siteTitle:      { de: 'Website öffnen', en: 'Open website' },
    siteConfirmBtn: { de: 'Website öffnen →', en: 'Open website →' },
  },

  lite: {
    on:    { de: 'Sparmodus aktiv', en: 'Lite mode active' },
    full:  { de: 'Volle Effekte', en: 'Full effects' },
    label: { de: 'Volle Effekte einschalten', en: 'Turn on full effects' },
    hide:  { de: 'Hinweis ausblenden', en: 'Hide note' },
  },
  footer: {
    copyright: { de: '© Jannik Hoff 2026', en: '© Jannik Hoff 2026' },
    made:      { de: 'Saarlouis', en: 'Saarlouis' },
  },
} satisfies Record<string, Record<string, Str | Record<string, Str>>>;

export type TranslationKey = string;
