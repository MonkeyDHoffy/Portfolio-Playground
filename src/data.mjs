// Alle Inhalte der Seite. Texte hier ändern, dann `node build.mjs`.

export const site = {
  name: 'Jannik Hoff',
  role: 'Software Developer · KI & Automatisierung',
  title: 'Jannik Hoff · Software Developer, KI & Automatisierung',
  description:
    'Jannik Hoff, Software Developer aus Saarlouis. KI-Agenten, Workflow-Automatisierung und Web-Apps mit TypeScript, React und Next.js.',
  mail: 'hoffjannik95@gmail.com',
  linkedin: 'https://www.linkedin.com/in/jannik-hoff/',
  github: 'https://github.com/MonkeyDHoffy',
  cv: 'https://hoffja.de/assets/cv/Hoff_Jannik_CV.pdf',
  impressum: 'https://hoffja.de/impressum/index.html',
  datenschutz: 'https://hoffja.de/datenschutz/index.html',
  stand: '29.11.2026',
};

// Woher ein Projekt kommt. Steht als Schild an jedem Projekt.
export const origins = {
  eigen: 'Eigenes Projekt',
  job: 'Im Job',
  kunde: 'Kundenauftrag',
  team: 'Team-Projekt',
  akademie: 'Developer Akademie',
};

// Symbole der Module, gezeichnet auf einem 48er Raster.
export const icons = {
  checks:
    '<circle cx="20" cy="20" r="12.5" fill="#fff" fill-opacity=".9"/><path d="M14 20.5l4.5 4.5 8-9.5" fill="none"/><path d="M29.5 29.5L42 42" stroke-width="6"/>',
  workflows:
    '<path d="M17 24h7V12h8M24 24v12h8" fill="none"/><rect x="4" y="17" width="13" height="14" rx="3" fill="#fff" fill-opacity=".9"/><rect x="32" y="5" width="13" height="14" rx="3" fill="#fff" fill-opacity=".9"/><rect x="32" y="29" width="13" height="14" rx="3" fill="#fff" fill-opacity=".9"/>',
  skills:
    '<path d="M7 42L28 21" stroke-width="5"/><path d="M35 4l2.6 6.4L44 13l-6.4 2.6L35 22l-2.6-6.4L26 13l6.4-2.6z" fill="#fff" fill-opacity=".9"/><path d="M13 9v6M10 12h6M40 30v6M37 33h6" stroke-width="2.5"/>',
  gastro:
    '<path d="M8 17h24v10a11 11 0 0 1-11 11h-2A11 11 0 0 1 8 27z" fill="#fff" fill-opacity=".9"/><path d="M32 20h3.5a5 5 0 0 1 0 10H31" fill="none"/><path d="M5 43h30M15 5c-2 3 2 4 0 7M23 5c-2 3 2 4 0 7" fill="none"/>',
  acorns:
    '<path d="M11 23h26c0 11-6 19-13 22-7-3-13-11-13-22z" fill="#fff" fill-opacity=".9"/><path d="M8 23a16 12 0 0 1 32 0z" fill="#1f1d1a" fill-opacity=".28"/><path d="M24 11l2.5-7" fill="none"/>',
  bluff:
    '<rect x="5" y="19" width="38" height="24" rx="3" fill="#fff" fill-opacity=".9"/><path d="M5 17.5L40 7l1.8 6.2L6.8 23.7z" fill="#fff" fill-opacity=".9"/><path d="M14 15l4 5.5M24 12l4 5.5M34 9l4 5.5M12 31h24M12 37h14" fill="none" stroke-width="2.5"/>',
  brainfood:
    '<path d="M24 5a13.5 13.5 0 0 1 8 24.4V34H16v-4.6A13.5 13.5 0 0 1 24 5z" fill="#fff" fill-opacity=".9"/><path d="M17 39h14M20 44h8M20 20l4 4 4-4M24 24v10" fill="none"/>',
  bonus:
    '<path d="M24 4l5.6 12.2L43 18l-9.8 9.2L35.6 41 24 34.4 12.4 41l2.4-13.8L5 18l13.4-1.8z" fill="#fff" fill-opacity=".9"/>',
};

export const projects = [
  {
    id: 'website-checks',
    origin: 'eigen',
    nr: '01',
    icon: 'checks',
    title: 'Website-Prüfplattform',
    cartTitle: 'Website-Checks',
    kind: 'Eigene Prüfplattform',
    line: 'Prüft Websites automatisch, bevor sie live gehen.',
    lead: 'Eine Plattform, die Websites automatisch prüft, bevor sie live gehen. So fallen Fehler auf, bevor der Kunde sie sieht.',
    facts: ['23 Prüfmodule', 'über 11.000 automatisierte Tests', 'REST-API mit 20 Endpunkten'],
    stack: ['TypeScript', 'React', 'Node.js', 'Playwright', 'Vitest', 'OpenAPI', 'Docker', 'GitHub Actions'],
    flowTitle: 'So läuft ein Prüflauf',
    demoNote: 'Beispieldaten',
    nodes: [
      { label: 'Adresse', desc: 'Du gibst die Adresse der Website an.', log: 'Start: beispiel-shop.test' },
      { label: 'Seiten finden', desc: 'Ein Crawler sammelt alle Seiten ein.', log: '14 Seiten gefunden' },
      { label: 'Im Browser öffnen', desc: 'Ein Browser im Hintergrund lädt jede Seite so, wie ein Besucher sie sieht.', log: 'Seiten geladen, Cookie-Banner erkannt' },
      { label: '23 Module prüfen', desc: 'Geprüft werden Erreichbarkeit, SEO, Barrierefreiheit, Cookie-Banner, Tracking und typische Go-live-Fehler.', log: 'Fund: 3 Bilder ohne Alternativtext\nFund: Tracking lädt vor der Einwilligung\nFund: robots.txt sperrt die ganze Seite' },
      { label: 'Bericht', desc: 'Am Ende steht ein Bericht, der jeden Fund erklärt.', log: 'Bericht fertig: 3 Funde' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Vor einem Go-live prüft man eine Website meistens von Hand. Das dauert, und manches rutscht trotzdem durch: eine gesperrte robots.txt, Blindtext, Bilder ohne Alternativtext oder Tracking, das schon vor der Einwilligung lädt.',
          'Die Plattform übernimmt diese Prüfungen. Alle Module laufen ohne Sprachmodell. Gleiche Seite, gleiches Ergebnis.',
        ],
      },
      {
        h: 'Meine Rolle',
        p: [
          'Ich habe die Plattform allein geplant und gebaut. Dabei arbeite ich mit spezialisierten KI-Agenten in Claude Code: einer für die Architektur, einer für das Backend, einer für die Tests und einer, der jeden Stand gegenliest.',
          'Entscheidungen zur Architektur halte ich schriftlich fest. So bleibt nachvollziehbar, warum etwas so gebaut ist.',
        ],
      },
      {
        h: 'Stand',
        p: ['Ich baue die Plattform gerade als eigenes Projekt neu auf. Sobald das fertig ist, gibt es hier einen Clip und eine Demo.'],
      },
    ],
  },
  {
    id: 'ki-workflows',
    origin: 'job',
    nr: '02',
    icon: 'workflows',
    title: 'KI-Workflows und Agenten',
    cartTitle: 'KI-Workflows',
    kind: 'AI & Automation in einer Digitalagentur',
    line: 'Abläufe, die sich wiederholen, laufen von allein.',
    lead: 'Sechs Monate lang habe ich in einer Digitalagentur KI-Workflows und Agenten geplant, gebaut und betreut.',
    facts: ['6 Monate AI & Automation', 'Langdock, n8n, Power Automate', 'APIs und Webhooks'],
    stack: ['Langdock', 'n8n', 'Power Automate', 'KI-Agenten', 'REST-APIs', 'Webhooks'],
    flowTitle: 'So läuft ein Protokoll-Workflow',
    demoNote: 'Beispieldaten',
    nodes: [
      { label: 'Transkript', desc: 'Nach dem Meeting liegt ein Transkript vor.', log: 'Transkript geladen: 42 Minuten' },
      { label: 'KI fasst zusammen', desc: 'Ein Sprachmodell zieht Themen, Entscheidungen und Aufgaben heraus.', log: '5 Themen, 4 Aufgaben erkannt' },
      { label: 'Vorlage füllen', desc: 'Das Ergebnis landet in der festen Vorlage der Firma.', log: 'Protokoll in Vorlage geschrieben' },
      { label: 'Ablegen', desc: 'Das Protokoll wird dort abgelegt, wo das Team es sucht.', log: 'Im Wiki abgelegt' },
      { label: 'Team informieren', desc: 'Alle Beteiligten bekommen den Link.', log: 'Link an 6 Personen verschickt' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'In jeder Agentur gibt es Arbeit, die sich wiederholt: Protokolle schreiben, Neuigkeiten zusammentragen, Daten von einem Tool ins nächste bringen. Genau solche Abläufe habe ich automatisiert.',
          'Die Einzelheiten bleiben intern. Deshalb zeige ich hier nur das Prinzip.',
        ],
      },
      {
        h: 'Was ich gebaut habe',
        list: [
          'Meeting-Dokumentation: Aus einem Transkript wird ein fertiges Protokoll in der Firmenvorlage.',
          'Wissen aufbereiten: Ein Workflow sammelt Nachrichten, fasst sie zusammen und verteilt sie ans Team.',
          'Agenten mit Anschluss: KI-Agenten, die über APIs und Webhooks mit vorhandenen Tools arbeiten.',
        ],
      },
      {
        h: 'Meine Rolle',
        p: ['Ich war von der Idee bis zum laufenden Betrieb zuständig und habe die Workflows danach auch betreut.'],
      },
    ],
  },
  {
    id: 'ki-skills',
    origin: 'eigen',
    nr: '03',
    icon: 'skills',
    title: 'Eigene KI-Skills',
    cartTitle: 'KI-Skills',
    kind: 'Arbeitsweise mit Coding-Agenten',
    line: 'Ein Agent plant und prüft, ein zweites KI-Tool malt.',
    lead: 'Was sich bei der Arbeit mit Coding-Agenten bewährt, halte ich als wiederverwendbare Skills fest.',
    facts: ['Claude Code', 'Codex', 'Prüfung per Skript und Screenshot'],
    stack: ['Claude Code', 'Codex', 'Python', 'Bash'],
    flowTitle: 'So entsteht eine Spielgrafik',
    demoNote: 'Beispielablauf',
    nodes: [
      { label: 'Auftrag', desc: 'Ich beschreibe, was das Spiel braucht.', log: 'Auftrag: neue Kulisse für Level 3' },
      { label: 'Zielbild', desc: 'Codex liefert zuerst ein Zielbild.', log: 'Zielbild geliefert' },
      { label: 'Prüfung', desc: 'Claude prüft das Zielbild per Skript und Screenshot.', log: 'Prüfung bestanden' },
      { label: 'Ebenen', desc: 'Erst jetzt entstehen die fertigen Ebenen.', log: '4 Ebenen geliefert' },
      { label: 'Einbau', desc: 'Claude baut die Grafik ins Spiel ein.', log: 'Eingebaut, Spiel startet' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Für meine Spiele brauche ich viele Grafiken, die zusammenpassen. Statt jede einzeln zu beauftragen, lasse ich das einen Agenten koordinieren: Claude plant und prüft, Codex malt. Ich spiele und sage, was sich falsch anfühlt.',
          'Wichtig sind die zwei Phasen. Erst kommt ein Zielbild, das geprüft wird. Danach erst die fertigen Ebenen. So fallen Fehler früh auf.',
        ],
      },
      {
        h: 'Noch ein Beispiel',
        p: ['Ein zweiter Skill regelt Veröffentlichungen, wenn mehrere Sessions gleichzeitig im selben Ordner arbeiten. Er übernimmt nur die eigenen Änderungen und packt das Release aus einem sauberen Arbeitsstand.'],
      },
    ],
  },
  {
    id: 'gastro-websites',
    origin: 'kunde',
    nr: '04',
    icon: 'gastro',
    title: 'Websites für Gastronomie',
    cartTitle: 'Gastro-Websites',
    kind: 'Kundenaufträge in Saarlouis',
    line: 'Ein Café und eine Kneipe pflegen ihre Seiten selbst.',
    lead: 'Websites für ein Café und eine Kneipe in Saarlouis. Beide sind Kundenaufträge und gerade im Aufbau.',
    facts: ['Next.js', 'Payload CMS', 'Inhalte pflegt der Betrieb selbst'],
    stack: ['Next.js', 'TypeScript', 'Payload CMS', 'SQLite', 'Docker'],
    flowTitle: 'So kommt eine Änderung auf die Seite',
    demoNote: 'Beispielablauf',
    nodes: [
      { label: 'Karte ändern', desc: 'Der Wirt ändert einen Preis in der Verwaltung.', log: 'Getränkekarte: 1 Preis geändert' },
      { label: 'Speichern', desc: 'Das CMS speichert die Änderung.', log: 'Gespeichert' },
      { label: 'Seite aktualisiert', desc: 'Die Website zeigt sofort den neuen Stand.', log: 'Seite neu erzeugt' },
      { label: 'Gast scannt', desc: 'Am Tisch öffnet ein QR-Code die aktuelle Karte.', log: 'Karte am Tisch geöffnet' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Beide Betriebe sollen ihre Seite selbst pflegen können, ohne mich anzurufen: Getränkekarte, Öffnungszeiten, Veranstaltungen. Dafür bekommt jede Seite eine eigene Verwaltung.',
          'Jede Seite hat eine eigene Leitidee, die zum Laden passt. Erst kommen die Infos, die Gäste suchen. Danach der Spaß.',
        ],
      },
      {
        h: 'Stand',
        p: ['Beide Seiten sind im Aufbau. Namen und Links folgen, sobald sie live sind.'],
      },
    ],
  },
  {
    id: 'demolishion-acorns',
    origin: 'eigen',
    nr: '05',
    icon: 'acorns',
    title: 'Demolishion Acorns',
    cartTitle: 'Demolishion Acorns',
    kind: 'Multiplayer-Game',
    game: true,
    line: 'Mein Hauptprojekt in der Spieleentwicklung.',
    lead: 'Ein Online-Multiplayer-Game für Browser und Windows. Mein Hauptprojekt, wenn es um Spiele geht.',
    facts: ['Godot 4', 'Eigener Spielserver', 'Bots und Level-Editor'],
    stack: ['Godot 4', 'GDScript', 'Python', 'ElevenLabs-API'],
    flowTitle: 'So läuft eine Partie',
    demoNote: 'Beispielablauf',
    nodes: [
      { label: 'Beitreten', desc: 'Freunde treten über den Spielserver bei. Freie Plätze füllen Bots.', log: '2 Spieler verbunden, 1 Bot füllt auf' },
      { label: 'Runde', desc: 'Eichel-Soldaten treten in der Arena an. Die Map geht dabei kaputt.', log: 'Runde 1 läuft' },
      { label: 'Karte wählen', desc: 'Nach jeder Runde gibt es eine Karte, die das Spiel verändert.', log: 'Karte gewählt' },
      { label: 'Nächste Runde', desc: 'Der Server hält alle auf demselben Stand, dann geht es weiter.', log: 'Runde 2 startet' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Demolishion Acorns ist ein 2D-Arena-Spiel für Freunde: Eichel-Soldaten mit Helm, Karten nach jeder Runde und Maps, die kaputtgehen.',
          'Drin stecken Netzwerkcode, ein eigener Spielserver, Bots, ein Level-Editor und Veröffentlichungen für zwei Plattformen. Die Sounds entstehen über die ElevenLabs-API.',
        ],
      },
      {
        h: 'Warum nur ein Clip',
        p: ['Meine Spiele zeige ich nur als Clips. Der Code bleibt privat, damit niemand sie einfach kopiert.'],
      },
    ],
  },
  {
    id: 'directors-bluff',
    origin: 'team',
    nr: '06',
    icon: 'bluff',
    title: "Director's Bluff",
    cartTitle: "Director's Bluff",
    kind: 'Game-Jam im Team',
    game: true,
    line: 'Ein Strategiespiel für den Epic MegaJam.',
    lead: "Director's Bluff ist ein Strategiespiel, das wir zu dritt für den Epic MegaJam gebaut haben.",
    facts: ['Unreal Engine 5', 'Team zu dritt', 'Online-Modus'],
    stack: ['Unreal Engine 5', 'C++', 'Python', 'C#', 'Docker'],
    flowTitle: 'So läuft eine Runde',
    demoNote: 'Beispielablauf',
    nodes: [
      { label: 'Bauen', desc: 'Die Regisseure machen die Szene abwechselnd gefährlicher: Fallen, Gegner, Attrappen.', log: 'Szene: 5 Karten gelegt' },
      { label: 'Wetten', desc: 'Jeder setzt sein Budget darauf, wer die Szene noch schafft.', log: 'Pot steht' },
      { label: 'ACTION!', desc: 'Wer noch drin ist, spielt den Stunt selbst. Die schnellste Zeit gewinnt.', log: 'Lauf 1: geschafft' },
      { label: 'Zahltag', desc: 'Der Pot wird verteilt, die nächste Szene beginnt.', log: 'Zahltag' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Zwei bis vier Regisseure bauen abwechselnd eine Filmszene gefährlicher und wetten ihr Budget darauf, wer sie noch schafft. Wer übrig bleibt, muss den Stunt selbst spielen.',
          'Technisch stecken darin Unreal Engine mit C++, ein Online-Modus über einen eigenen Relay-Server, ein Launcher mit Auto-Update und Musik aus einer eigenen KI-Pipeline.',
        ],
      },
      {
        h: 'Warum nur ein Clip',
        p: ['Meine Spiele zeige ich nur als Clips. Der Code bleibt privat, damit niemand sie einfach kopiert.'],
      },
    ],
  },
  {
    id: 'reverse-engineering',
    origin: 'job',
    nr: '07',
    icon: 'brainfood',
    title: 'Reverse Engineering mit KI',
    cartTitle: 'Brain Food',
    kind: 'Vortrag als Spiel',
    line: 'Ein Vortrag, den man spielen kann.',
    lead: 'Ein Vortrag über KI-gestütztes Reverse Engineering, gebaut als kleines Jump’n’Run.',
    facts: ['Spielbare Präsentation', 'JavaScript und Vite', 'Playwright-Tests'],
    stack: ['JavaScript', 'Vite', 'Playwright'],
    flowTitle: 'So läuft der Vortrag',
    demoNote: 'Beispielablauf',
    nodes: [
      { label: 'Figur läuft los', desc: 'Eine Pixelfigur führt durch das Thema.', log: 'Raum 1 betreten' },
      { label: 'Auslöser', desc: 'In jedem Raum löst die Figur etwas aus.', log: 'Auslöser berührt' },
      { label: 'Folie erscheint', desc: 'Was sie auslöst, erscheint auf der Präsentationsfläche.', log: 'Folie 1 eingeblendet' },
      { label: 'Nächster Raum', desc: 'Drei Räume, dann ist der Vortrag durch.', log: 'Weiter zu Raum 2' },
    ],
    sections: [
      {
        h: 'Worum es geht',
        p: [
          'Für einen Vortrag über KI-gestütztes Reverse Engineering wollte ich keine normalen Folien. Also habe ich ein kleines Pixel-Jump’n’Run gebaut.',
          'Eine Figur führt in drei Räumen durch das Thema. Was sie auslöst, erscheint unten auf der Präsentationsfläche.',
        ],
      },
    ],
  },
];

export const more = [
  {
    title: 'Lead-Finder',
    origin: 'team',
    note: 'Team-Projekt im Netzwerk Performance Dudes',
    text: 'Mitarbeit an einem Vertriebstool, das Gastrobetriebe nach Postleitzahl sammelt und per KI bewertet. Meine Rolle war Frontend und UX.',
    stack: ['Vue 3', 'FastAPI'],
  },
];

export const akademie = [
  {
    id: 'pollapp',
    title: 'PollApp',
    img: 'pollapp.jpg',
    text: 'Umfrage-Plattform mit Login per Magic Link, Ergebnissen in Echtzeit und CSV-Export.',
    stack: 'Angular, Supabase',
    live: 'https://pollapp.hoffja.de',
    code: 'https://github.com/MonkeyDHoffy/PollApp',
  },
  {
    id: 'join',
    title: 'Join',
    img: 'join.jpg',
    text: 'Kanban-Tool im Dreierteam. Mein erstes Projekt mit echter Teamarbeit über Git.',
    stack: 'JavaScript',
    live: 'https://join.hoffja.de',
    code: 'https://github.com/MonkeyDHoffy/Join-a-project-management-tool',
  },
  {
    id: 'pollo',
    title: 'El Pollo Loco',
    img: 'pollo.jpg',
    text: 'Mein erstes Spiel: ein Jump’n’Run mit Klassen, Animationen und Sound.',
    stack: 'JavaScript',
    live: 'https://pollo.hoffja.de',
    code: 'https://github.com/MonkeyDHoffy/El-Pollo-Loco',
  },
  {
    id: 'pokedex',
    title: 'Pokédex',
    img: 'pokedex.jpg',
    text: 'Lädt Daten aus der PokéAPI und zeigt sie als durchsuchbare Karten.',
    stack: 'PokéAPI',
    live: 'https://pokedex.hoffja.de',
    code: 'https://github.com/MonkeyDHoffy/Pok-dex',
  },
  {
    id: 'memory',
    title: 'Memory',
    img: 'memory.jpg',
    text: 'Memory-Spiel als Web-App.',
    stack: 'Angular',
    live: 'https://memory.hoffja.de',
    code: 'https://github.com/MonkeyDHoffy/Memory-with-angular',
  },
];

// Das Handwerk aus der Developer Akademie. `in` verweist auf die Karten darunter.
export const fundament = [
  { h: 'HTML und CSS', p: 'Seiten und Layouts von Hand gebaut, ohne Framework.', in: ['join', 'pollo'] },
  { h: 'JavaScript', p: 'Klassen, Spiellogik und Animationen im Jump’n’Run. Dazu ein Kanban-Board ganz ohne Framework.', in: ['pollo', 'join'] },
  { h: 'TypeScript und Angular', p: 'Web-Apps mit Angular und TypeScript, in der PollApp mit Signals.', in: ['pollapp', 'memory'] },
  { h: 'React', p: 'Meine bisherige Portfolio-Seite ist eine React-App mit TypeScript.', in: [] },
  { h: 'REST-APIs', p: 'Daten aus einer fremden API laden, durchsuchen und anzeigen.', in: ['pokedex'] },
  { h: 'Datenbank und Login', p: 'Firebase in den Übungsprojekten, Supabase mit Login per Magic Link in der PollApp.', in: ['pollapp'] },
  { h: 'Git im Team', p: 'Join ist zu dritt in einem gemeinsamen Repository entstanden.', in: ['join'] },
];

export const stackGroups = [
  { h: 'KI & Automatisierung', items: ['Claude Code', 'MCP', 'Langdock', 'n8n', 'Power Automate', 'KI-Agenten', 'REST-APIs', 'Webhooks'] },
  { h: 'Web', items: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Angular', 'Node.js', 'Tailwind CSS'] },
  { h: 'Daten', items: ['Supabase', 'PostgreSQL', 'SQLite', 'Payload CMS'] },
  { h: 'Testen & Betrieb', items: ['Playwright', 'Vitest', 'GitHub Actions', 'Docker', 'nginx', 'Linux'] },
  { h: 'Spiele', items: ['Godot 4', 'Unreal Engine 5'] },
];

export const werdegang = [
  {
    when: '05/2026 bis 11/2026',
    what: 'AI & Automation bei ARTUS interactive',
    text: 'Praktikum in Frankfurt (hybrid) mit eigenen Projekten: KI-Workflows, Agenten und interne Web-Anwendungen.',
  },
  {
    when: 'Seit 2024',
    what: 'Developer Akademie',
    text: 'Weiterbildung zum Software Developer. Frontend abgeschlossen.',
  },
];

// Bonus-Modul: Schritte in die richtige Reihenfolge bringen.
export const puzzle = [
  {
    task: 'Eine Rechnung kommt per Mail. Am Ende soll sie in der Buchhaltung stehen.',
    steps: ['Mail kommt an', 'Anhang auslesen', 'KI liest Betrag und Absender', 'Eintrag in die Tabelle', 'Nachricht ans Team'],
  },
  {
    task: 'Nach einem Meeting soll ein Protokoll im Wiki stehen.',
    steps: ['Transkript holen', 'KI fasst zusammen', 'Vorlage füllen', 'Im Wiki ablegen'],
  },
  {
    task: 'Vor dem Go-live soll eine Website geprüft werden.',
    steps: ['Seiten finden', 'Im Browser öffnen', 'Prüfungen laufen', 'Bericht schreiben', 'Team entscheidet'],
  },
];
