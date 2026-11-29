export type Lang = 'de' | 'en';

type Str = Record<Lang, string>;

export const translations = {
  nav: {
    about:    { de: 'Über mich',  en: 'About me' },
    skills:   { de: 'Fähigkeiten', en: 'Skills' },
    projects: { de: 'Projekte',   en: 'Projects' },
    contact:  { de: 'Kontakt',    en: 'Contact' },
  },

  hero: {
    status:      { de: 'Offen für Arbeit · Neue Seite im Aufbau', en: 'Open to work · New version of this site in progress' },
    role:        { de: 'Software Developer · KI & Automatisierung', en: 'Software Developer · AI & Automation' },
    title1:      { de: 'Ich baue KI-Agenten, Automatisierungen und', en: 'I build AI agents, automations and' },
    titleAccent: { de: 'Web-Apps', en: 'web apps' },
    titleEnd:    { de: '.', en: '.' },
    blurb: {
      de: 'Jannik Hoff, Software Developer aus Saarlouis. Ich automatisiere Abläufe mit KI-Agenten und baue Web-Apps mit TypeScript, React und Next.js.',
      en: 'Jannik Hoff, software developer based in Saarlouis, Germany. I automate processes with AI agents and build web apps with TypeScript, React and Next.js.',
    },
    workCta:    { de: 'Meine Projekte', en: 'Check my work' },
    contactCta: { de: 'Kontaktier mich', en: 'Contact Me' },
    tickerA:    { de: 'Software Developer', en: 'Software Developer' },
    tickerB:    { de: 'KI & Automatisierung', en: 'AI & Automation' },
    tickerC:    { de: 'Remote oder hybrid', en: 'Remote or hybrid' },
    tickerD:    { de: 'Ab sofort verfügbar', en: 'Available now' },
  },

  about: {
    label: { de: 'Wer ich bin', en: 'Who I Am' },
    index: { de: '01', en: '01' },
    title: { de: 'Hey, ich bin Jannik.', en: "Hey, I'm Jannik." },
    p1: {
      de: 'Programmieren habe ich bei der Developer Akademie gelernt, von Hand und von Grund auf. Danach war ich sechs Monate bei einer Digitalagentur im Bereich AI & Automation und habe dort eigene Projekte verantwortet. Heute baue ich KI-Agenten, Automatisierungen und Web-Apps und arbeite dabei viel mit Coding-Agenten wie Claude Code.',
      en: 'I learned programming at Developer Akademie, by hand and from the ground up. After that I spent six months in AI & automation at a digital agency, where I was responsible for my own projects. Today I build AI agents, automations and web apps, and I work a lot with coding agents such as Claude Code.',
    },
    location: {
      de: 'Ansässig in Saarlouis. Ich suche eine Festanstellung, remote oder hybrid im Saarland und in Luxemburg.',
      en: 'Based in Saarlouis, Germany. Looking for a permanent role, remote or hybrid in Saarland and Luxembourg.',
    },
    cognition: {
      de: 'Offen und lernbereit: Ich probiere neue Tools aus und sehe Lernen als festen Bestandteil meiner Entwicklung.',
      en: 'Open-minded and eager to learn: I explore new tools and treat continuous learning as core to my growth.',
    },
    releases: {
      de: 'Ich baue aktiv an eigenen Projekten, erkunde neue Werkzeuge und erweitere mein Portfolio laufend.',
      en: 'I actively work on personal projects, explore new tools, and keep expanding my portfolio.',
    },
    flipCard: { de: 'Porträt umdrehen', en: 'Flip portrait' },
    stickerA: { de: 'DEVELOPER', en: 'DEVELOPER' },
    stickerB: { de: '2026',     en: '2026' },
  },

  skills: {
    label: { de: 'Technologien', en: 'Technologies' },
    index: { de: '02', en: '02' },
    titleA: { de: 'Mein', en: 'My' },
    titleB: { de: 'Werkzeugkasten', en: 'toolkit' },
    intro: {
      de: 'Von KI-Agenten über Web-Apps bis zum Betrieb auf dem eigenen Server. Das Handwerk dahinter habe ich in der Developer Akademie gelernt.',
      en: 'From AI agents to web apps to running them on my own server. I learned the craft behind it at Developer Akademie.',
    },
    hoverTip: { de: 'Hover zum Umdrehen.', en: 'Hover to flip.' },
    learningLabel: { de: 'LERNE GERADE', en: 'CURRENTLY LEARNING' },
    learningSub:   { de: 'Es gibt immer was Neues zu lernen.', en: 'Always something new to learn.' },
    learningBack:  {
      de: 'Ich arbeite mich schnell und strukturiert in neue Themen ein und lerne gezielt die Technologien, die für Ihr Team relevant sind.',
      en: 'I ramp up quickly in new domains and intentionally learn the technologies that matter for your team.',
    },
  },

  projects: {
    label: { de: 'Portfolio', en: 'Portfolio' },
    index: { de: '03', en: '03' },
    titleA: { de: 'Meine', en: 'My' },
    titleB: { de: 'Projekte', en: 'projects' },
    intro: {
      de: 'Eine Auswahl meiner Arbeiten. An jeder Karte steht, woher das Projekt kommt: eigenes Projekt, Job, Kundenauftrag, Team oder Developer Akademie.',
      en: 'A selection of my work. Each card says where the project comes from: own project, job, client work, team or Developer Akademie.',
    },
    clickHint: { de: 'Klick eine Karte zum Umdrehen.', en: 'Click a card to flip.' },
    flip:      { de: 'UMDREHEN', en: 'FLIP' },
    liveDemo:  { de: 'Live Demo', en: 'Live Demo' },
    prev:      { de: 'Vorheriges', en: 'Previous' },
    next:      { de: 'Nächstes',   en: 'Next' },
  },

  voices: {
    label: { de: 'stimmen', en: 'voices' },
    index: { de: '04', en: '04' },
    title: { de: 'Was andere sagen.', en: 'What others say.' },
    demo: { de: 'Demo-Voices', en: 'Demo voices' },
    reply: { de: 'Antworten', en: 'Reply' },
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
    kicker:     { de: 'Eine Runde zum Schluss', en: 'One round before you go' },
    title:      { de: 'Jannik hebt ab', en: 'Jannik takes off' },
    intro: {
      de: 'Halt gedrückt, dann zündet der Jetpack. Lass los, dann geht es abwärts. Weich den Bugs und Fehlermeldungen aus und sammle Module ein. Fünf Module ergeben einen Schutzschild.',
      en: 'Hold to fire the jetpack. Let go and you drop. Dodge the bugs and error messages and collect modules. Five modules give you a shield.',
    },
    promise:    { de: 'Ein neuer Rekord landet direkt in der Nachricht an mich.', en: 'A new record goes straight into your message to me.' },
    metres:     { de: 'Meter', en: 'Metres' },
    modules:    { de: 'Module', en: 'Modules' },
    best:       { de: 'Rekord', en: 'Best' },
    keys:       { de: 'Maus, Finger oder Leertaste', en: 'Mouse, finger or space bar' },
    canvasLabel: {
      de: 'Spielfeld: Jannik fliegt mit einem Jetpack durch Bugs und Fehlermeldungen',
      en: 'Game area: Jannik flies with a jetpack through bugs and error messages',
    },
    readyTitle: { de: 'Bereit zum Abheben?', en: 'Ready for take-off?' },
    readyText:  { de: 'Gedrückt halten heißt fliegen.', en: 'Hold to fly.' },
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
    label: { de: 'Kontaktiere mich', en: 'Contact me' },
    index: { de: '05', en: '05' },
    titleA: { de: "Lass uns", en: "Let's" },
    titleB: { de: 'zusammenarbeiten', en: 'work together' },
    blurb: {
      de: 'Erzähl mir kurz von deinem Projekt, deinem Team oder der Rolle. Ich arbeite mich schnell in neue Themen ein, denke pragmatisch mit und freue mich darauf, mich in einem starken Team weiterzuentwickeln.',
      en: 'Tell me a bit about your project, team, or role. I ramp up quickly in new areas, think pragmatically, and look forward to growing within a strong team.',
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

  popup: {
    cancel:       { de: 'Abbrechen',   en: 'Cancel' },
    cvTitle:      { de: 'CV herunterladen', en: 'Download CV' },
    cvMessage:    { de: 'Möchtest du meinen Lebenslauf als PDF herunterladen?', en: 'Would you like to download my CV as a PDF?' },
    cvConfirm:    { de: 'Herunterladen ↓', en: 'Download ↓' },
    liTitle:      { de: 'LinkedIn öffnen', en: 'Open LinkedIn' },
    liConfirmBtn: { de: 'Profil öffnen →', en: 'Open profile →' },
  },

  footer: {
    copyright: { de: '© Jannik Hoff 2026', en: '© Jannik Hoff 2026' },
    made:      { de: 'Saarlouis', en: 'Saarlouis' },
  },
} satisfies Record<string, Record<string, Str | Record<string, Str>>>;

export type TranslationKey = string;
