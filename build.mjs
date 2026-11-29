// Baut die statische Seite nach ./site. Keine Abhängigkeiten: `node build.mjs`.
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, icons, origins, projects, more, akademie, fundament, stackGroups, werdegang, puzzle } from './src/data.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'site');

const tones = ['emerald', 'tang', 'deep', 'tang', 'emerald', 'deep', 'tang'];
projects.forEach((p, i) => (p.tone = tones[i % tones.length]));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Ein Modul als Zeichnung. Der Titel liegt als echter Text darüber.
function cartSvg(icon) {
  return `<svg class="cart-svg" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
  <path class="cart-shell" d="M11 3H75L95 23v88q0 6-6 6H11q-6 0-6-6V9q0-6 6-6z"/>
  <path class="cart-grip" d="M14 11h30M14 16h30M14 21h30"/>
  <rect class="cart-label" x="13" y="28" width="74" height="62" rx="5"/>
  <g class="cart-icon" transform="translate(32.5 29.5) scale(.76)">${icons[icon]}</g>
  <rect class="cart-strip" x="13" y="68" width="74" height="22" rx="0"/>
  <path class="cart-label-line" d="M13 68h74"/>
  <rect class="cart-pins-bg" x="22" y="100" width="56" height="12" rx="2"/>
  <path class="cart-pins" d="M28 101v10M34 101v10M40 101v10M46 101v10M52 101v10M58 101v10M64 101v10M70 101v10"/>
</svg>`;
}

function cart(p, tag = 'div', attrs = '') {
  return `<${tag} class="cart tone-${p.tone}" ${attrs}>${cartSvg(p.icon)}<span class="cart-title">${esc(p.cartTitle)}</span></${tag}>`;
}

const bonus = { id: 'bonus', nr: '08', icon: 'bonus', cartTitle: 'Bonus', tone: 'ink', title: 'Bonus: Kabelsalat' };

function head({ title, description, path, game = false }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0b0e0d">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/main.css">
<script src="/assets/main.js" defer></script>${game ? '\n<script src="/assets/flug.js" defer></script>' : ''}
</head>
<body data-page="${path}">
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<p class="draft">Entwurf. Das ist noch nicht die offizielle Seite.</p>`;
}

function header(home) {
  const pre = home ? '' : '/';
  return `<header class="top">
  <a class="wordmark" href="/" aria-label="Jannik Hoff, Startseite"><span class="wordmark-jh">JH</span><span class="wordmark-name">Jannik Hoff</span></a>
  <nav class="nav" aria-label="Hauptnavigation">
    <a href="${pre}#kiste">Projekte</a>
    <a href="${pre}#ueber">Über mich</a>
    <a href="${pre}#fundament">Fundament</a>
    <a href="${pre}#spiele">Spiele</a>
    <a href="${pre}#kontakt">Kontakt</a>
  </nav>
  <a class="btn btn-small btn-tang" href="${site.cv}" download="Lebenslauf_Jannik_Hoff.pdf">Lebenslauf</a>
</header>`;
}

function footer() {
  return `<footer class="foot">
  <div class="foot-in">
    <p class="foot-name">Jannik Hoff · Saarlouis</p>
    <ul class="foot-links">
      <li><a href="mailto:${site.mail}">E-Mail</a></li>
      <li><a href="${site.linkedin}" rel="noopener">LinkedIn</a></li>
      <li><a href="${site.github}" rel="noopener">GitHub</a></li>
      <li><a href="${site.impressum}">Impressum</a></li>
      <li><a href="${site.datenschutz}">Datenschutz</a></li>
    </ul>
    <p class="foot-note">Entwurf, Stand ${site.stand}. Schriften und Bilder liegen auf dem eigenen Server.</p>
  </div>
</footer>
</body>
</html>`;
}

function nodesList(p) {
  return `<ol class="flow">${p.nodes
    .map(
      (n, i) =>
        `<li class="flow-step"><span class="flow-num">${i + 1}</span><div><h3>${esc(n.label)}</h3><p>${esc(n.desc)}</p></div></li>`,
    )
    .join('')}</ol>`;
}

const origin = (key) => `<span class="origin origin-${key}">${esc(origins[key])}</span>`;

function tags(list) {
  return `<ul class="tags">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
}

// ---------- Startseite ----------
function home() {
  const all = [...projects, bonus];
  const data = {
    projects: projects.map((p) => ({
      id: p.id, nr: p.nr, origin: origins[p.origin], title: p.title, cartTitle: p.cartTitle, kind: p.kind, line: p.line,
      facts: p.facts, flowTitle: p.flowTitle, demoNote: p.demoNote, tone: p.tone,
      nodes: p.nodes.map((n) => ({ label: n.label, log: n.log })),
    })),
    puzzle,
  };

  const box = all
    .map((p) => {
      const locked = p.id === 'bonus';
      return `<li>${cart(
        p,
        'button',
        `type="button" data-cart="${p.id}" aria-pressed="false" aria-label="Modul ${esc(p.cartTitle)} einstecken"${locked ? ' data-locked="true"' : ''}`,
      )}</li>`;
    })
    .join('');

  const list = projects
    .filter((p) => !p.game)
    .map(
      (p) => `<li class="row tone-${p.tone}">
      <a class="row-link" href="/projekte/${p.id}/">
        <span class="row-nr">${p.nr}</span>
        <span class="row-main"><span class="row-title">${esc(p.title)}</span><span class="row-kind">${origin(p.origin)}${esc(p.kind)}</span></span>
        <span class="row-line">${esc(p.line)}</span>
        <span class="row-go" aria-hidden="true">→</span>
      </a>
    </li>`,
    )
    .join('');

  const moreList = more
    .map(
      (m) => `<li class="row row-plain">
      <div class="row-link">
        <span class="row-nr">+</span>
        <span class="row-main"><span class="row-title">${esc(m.title)}</span><span class="row-kind">${origin(m.origin)}${esc(m.note)}</span></span>
        <span class="row-line">${esc(m.text)}</span>
      </div>
    </li>`,
    )
    .join('');

  const games = projects
    .filter((p) => p.game)
    .map(
      (p) => `<article class="game aura tone-${p.tone}">
      <div class="game-clip" role="img" aria-label="Platz für den Clip zu ${esc(p.title)}">
        ${cart(p)}
        <span class="game-clip-note">Clip folgt</span>
      </div>
      <div class="game-text">
        <p class="kicker">${origin(p.origin)}${esc(p.kind)}</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.lead)}</p>
        ${tags(p.facts)}
        <a class="link" href="/projekte/${p.id}/">Mehr zum Spiel</a>
      </div>
    </article>`,
    )
    .join('');

  const school = akademie
    .map(
      (a) => `<li class="school aura" id="a-${a.id}">
      <img src="/assets/img/${a.img}" alt="" loading="lazy" width="320" height="180">
      <div>
        <p class="kicker">${origin('akademie')}</p>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.text)}</p>
        <p class="school-stack">${esc(a.stack)}</p>
        <p class="school-links"><a href="${a.live}" rel="noopener">Live ansehen</a><a href="${a.code}" rel="noopener">Code auf GitHub</a></p>
      </div>
    </li>`,
    )
    .join('');

  const title = Object.fromEntries(akademie.map((a) => [a.id, a.title]));
  const basics = fundament
    .map(
      (f) => `<li class="basic aura">
      <h3>${esc(f.h)}</h3>
      <p>${esc(f.p)}</p>
      ${f.in.length ? `<p class="basic-in">Zu sehen in ${f.in.map((id) => `<a href="#a-${id}">${esc(title[id])}</a>`).join(' und ')}</p>` : ''}
    </li>`,
    )
    .join('');

  const stack = stackGroups
    .map((g) => `<div class="stack-group"><h3>${esc(g.h)}</h3>${tags(g.items)}</div>`)
    .join('');

  const cv = werdegang
    .map((w) => `<li><span class="cv-when">${esc(w.when)}</span><div><h3>${esc(w.what)}</h3><p>${esc(w.text)}</p></div></li>`)
    .join('');

  return `${head({ title: site.title, description: site.description, path: 'home', game: true })}
${header(true)}
<main id="inhalt">

<section class="hero">
  <div class="hero-text">
    <p class="kicker">${esc(site.role)}</p>
    <h1 data-react>Ich baue KI-Agenten, Automatisierungen und Web-Apps.</h1>
    <p class="hero-sub">Ich bin Jannik aus Saarlouis und suche eine Festanstellung, remote oder hybrid im Saarland und in Luxemburg.</p>
    <div class="timer" role="group" aria-labelledby="timer-q">
      <p id="timer-q" class="timer-q">Wie viel Zeit hast du?</p>
      <div class="timer-btns">
        <button type="button" class="btn btn-tang" data-open-short>30 Sekunden</button>
        <a class="btn btn-emerald" href="#kiste">Ein paar Minuten</a>
      </div>
    </div>
    <ul class="stats">
      <li><strong>6 Monate</strong><span>AI & Automation im Job</span></li>
      <li><strong>11.000+</strong><span>automatisierte Tests in einem Projekt</span></li>
      <li><strong>7 Projekte</strong><span>zum Einstecken und Starten</span></li>
    </ul>
  </div>
  <figure class="hero-card aura">
    <img src="/assets/img/jannik.jpg" alt="Porträt von Jannik Hoff" width="560" height="695">
    <figcaption><span class="hero-card-p">Spieler 1</span><span>Jannik Hoff, Saarlouis</span></figcaption>
  </figure>
</section>

<dialog class="short" id="kurz" aria-labelledby="kurz-h">
  <form method="dialog"><button class="short-close" aria-label="Schließen">×</button></form>
  <p class="kicker">Die Kurzfassung</p>
  <h2 id="kurz-h">Jannik Hoff in 30 Sekunden</h2>
  <dl class="short-facts">
    <div><dt>Was</dt><dd>Software Developer mit Schwerpunkt KI und Automatisierung</dd></div>
    <div><dt>Baut</dt><dd>KI-Agenten, Workflow-Automatisierung, Web-Apps mit TypeScript, React und Next.js</dd></div>
    <div><dt>Fundament</dt><dd>HTML, CSS, JavaScript, TypeScript, Angular und React, von Hand gelernt</dd></div>
    <div><dt>Erfahrung</dt><dd>6 Monate AI & Automation bei der Digitalagentur ARTUS interactive. Developer Akademie, Frontend abgeschlossen.</dd></div>
    <div><dt>Sucht</dt><dd>Festanstellung, remote oder hybrid im Saarland und in Luxemburg. Ab sofort.</dd></div>
    <div><dt>Sprachen</dt><dd>Deutsch, Englisch fortgeschritten</dd></div>
  </dl>
  <p class="short-top">Drei Projekte zum Einstieg:</p>
  <ul class="short-list">
    <li><a href="/projekte/website-checks/">Eine Website-Prüfplattform mit 23 Modulen</a></li>
    <li><a href="/projekte/ki-workflows/">KI-Workflows und Agenten</a></li>
    <li><a href="/projekte/gastro-websites/">Websites für Gastronomie</a></li>
  </ul>
  <div class="short-btns">
    <a class="btn btn-tang" href="${site.cv}" download="Lebenslauf_Jannik_Hoff.pdf">Lebenslauf</a>
    <a class="btn btn-line" href="${site.linkedin}" rel="noopener">LinkedIn</a>
    <a class="btn btn-line" href="mailto:${site.mail}">E-Mail</a>
  </div>
</dialog>

<section class="kiste" id="kiste" aria-labelledby="kiste-h">
  <div class="sec-head">
    <h2 id="kiste-h" data-react>Steck ein Projekt ein.</h2>
    <p>Jedes Modul ist ein Projekt. Einstecken, Start drücken und zusehen, wie es arbeitet. <a href="#liste">Lieber als Liste?</a></p>
  </div>
  <div class="kiste-grid">
    <div class="console" id="console">
      <div class="slot" aria-hidden="true"><div class="slot-cart" id="slot-cart"></div></div>
      <div class="console-body aura">
        <div class="bezel">
          <div class="screen" id="screen" aria-live="polite">
            <div class="scr-idle">
              <p class="scr-kicker">Kein Modul gesteckt</p>
              <p class="scr-big">Wähl ein Modul aus der Kiste.<span class="cursor" aria-hidden="true"></span></p>
              <noscript><p class="scr-note">Ohne JavaScript geht es hier nicht weiter. Alle Projekte stehen unten in der Liste.</p></noscript>
            </div>
          </div>
        </div>
        <div class="controls">
          <span class="led" id="led" aria-hidden="true"></span>
          <span class="model" aria-hidden="true">JH-26</span>
          <span class="grill" aria-hidden="true"></span>
          <button type="button" class="pad pad-eject" id="btn-eject" disabled>Auswerfen</button>
          <button type="button" class="pad pad-start" id="btn-start" disabled>Start</button>
        </div>
      </div>
    </div>
    <div class="box">
      <p class="box-stamp" aria-hidden="true">Projekte</p>
      <ul class="box-grid" id="box">${box}</ul>
      <p class="box-count" id="count" aria-live="polite">0 von ${projects.length} Modulen gesteckt</p>
      <p class="box-hint" id="bonus-hint">Wer alle ${projects.length} gesteckt hat, bekommt das Bonus-Modul. <button type="button" class="textbtn" id="bonus-skip">Oder gleich öffnen.</button></p>
    </div>
  </div>
</section>

<section class="liste" id="liste" aria-labelledby="liste-h">
  <div class="sec-head">
    <h2 id="liste-h" data-react>Alle Projekte als Liste</h2>
    <p>Für alle, die es eilig haben. An jedem Projekt steht, woher es kommt: eigenes Projekt, Kundenauftrag, Job oder Team. Die Projekte aus der Developer Akademie stehen bei <a href="#fundament">Mein Fundament</a>.</p>
  </div>
  <ul class="rows">${list}${moreList}</ul>
</section>

<section class="ueber" id="ueber" aria-labelledby="ueber-h">
  <div class="ueber-text">
    <h2 id="ueber-h" data-react>Über mich</h2>
    <p>Programmieren habe ich bei der Developer Akademie gelernt, von Hand und von Grund auf. <a href="#fundament">Das ist mein Fundament.</a> Danach war ich sechs Monate bei der Digitalagentur ARTUS interactive im Bereich AI & Automation und habe dort eigene Projekte verantwortet.</p>
    <p>Heute arbeite ich viel mit Coding-Agenten wie Claude Code und baue mir dafür eigene Werkzeuge. Mich interessiert vor allem, wie man wiederkehrende Arbeit so automatisiert, dass das Ergebnis geprüft und verlässlich ist.</p>
    <p>Und wenn ich nicht an Automatisierungen sitze, baue ich Spiele.</p>
    <ol class="cv">${cv}</ol>
  </div>
  <div class="stack">
    <h2 class="h-small">Womit ich arbeite</h2>
    ${stack}
  </div>
</section>

<section class="akademie" id="fundament" aria-labelledby="fundament-h">
  <div class="sec-head">
    <p class="kicker">Developer Akademie</p>
    <h2 id="fundament-h" data-react>Mein Fundament</h2>
    <p>Programmieren habe ich von Hand gelernt. Coding-Agenten kamen erst danach dazu. Das Handwerk brauche ich jeden Tag, denn ich lese und prüfe, was ein Agent schreibt.</p>
  </div>
  <ul class="basics">${basics}</ul>
  <div class="sec-head sec-head-2" id="akademie">
    <h3 class="h-mid">Die Projekte dazu</h3>
    <p>Damit hat es angefangen. Alle Projekte laufen noch und der Code ist offen.</p>
  </div>
  <ul class="schools">${school}</ul>
</section>

<section class="spiele" id="spiele" aria-labelledby="spiele-h">
  <div class="sec-head">
    <h2 id="spiele-h" data-react>Die Spielecke</h2>
    <p>Eigene Spiele zu bauen macht mir von allem am meisten Spaß. Ich arbeite an mehreren, die meisten sind online spielbar. Zeigen werde ich sie hier als kurze Clips.</p>
  </div>
  <div class="games">${games}</div>
  <div class="mini" id="spiel">
    <div class="mini-text">
      <p class="kicker">Eine Runde zum Schluss</p>
      <h3 class="mini-h">Jannik hebt ab</h3>
      <p>Halt gedrückt, dann zündet der Jetpack. Lass los, dann geht es abwärts. Weich den Bugs und Fehlermeldungen aus und sammle Module ein. Fünf Module ergeben einen Schutzschild.</p>
      <p>Dein Highscore landet direkt in der Nachricht an mich.</p>
      <dl class="mini-hud">
        <div><dt>Meter</dt><dd id="flug-m">0</dd></div>
        <div><dt>Module</dt><dd id="flug-mod">0</dd></div>
        <div><dt>Rekord</dt><dd id="flug-best">0</dd></div>
      </dl>
      <p class="mini-keys">Maus, Finger oder Leertaste</p>
    </div>
    <div class="mini-stage aura" id="flug">
      <canvas tabindex="0" role="img" aria-label="Spielfeld: Jannik fliegt mit einem Jetpack durch Bugs und Fehlermeldungen"></canvas>
      <div class="mini-over" id="flug-over">
        <p class="mini-over-h" id="flug-title">Bereit zum Abheben?</p>
        <p class="mini-over-p" id="flug-text" aria-live="polite">Gedrückt halten heißt fliegen.</p>
        <div class="mini-over-btns">
          <button type="button" class="btn btn-tang" id="flug-start">Spiel starten</button>
          <a class="btn" id="flug-go" href="#kontakt" hidden>Zur Nachricht</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="kontakt" id="kontakt" aria-labelledby="kontakt-h">
  <div class="kontakt-text">
    <h2 id="kontakt-h" data-react>Schreib mir.</h2>
    <p>Erzähl mir kurz, worum es geht: eine Stelle, ein Projekt oder einfach eine Frage. Beim Absenden siehst du, was mit deiner Nachricht passiert.</p>
    <ul class="kontakt-links">
      <li><a href="mailto:${site.mail}">${site.mail}</a></li>
      <li><a href="${site.linkedin}" rel="noopener">LinkedIn</a></li>
      <li><a href="${site.github}" rel="noopener">GitHub</a></li>
    </ul>
  </div>
  <form class="form aura" id="form" novalidate>
    <label for="f-name">Name</label>
    <input id="f-name" name="name" type="text" autocomplete="name" maxlength="100" required>
    <label for="f-mail">E-Mail</label>
    <input id="f-mail" name="email" type="email" autocomplete="email" required>
    <label for="f-msg">Nachricht</label>
    <textarea id="f-msg" name="message" rows="5" maxlength="2000" required></textarea>
    <div class="hp" aria-hidden="true"><label for="f-web">Firma</label><input id="f-web" name="company" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="form-err" id="form-err" role="alert"></p>
    <button class="btn btn-tang" type="submit">Absenden</button>
    <ol class="pipe" id="pipe" aria-live="polite">
      <li data-step="check"><span class="pipe-dot"></span><span class="pipe-label">Eingabe prüfen</span><span class="pipe-state"></span></li>
      <li data-step="bot"><span class="pipe-dot"></span><span class="pipe-label">Bot-Check</span><span class="pipe-state"></span></li>
      <li data-step="send"><span class="pipe-dot"></span><span class="pipe-label">Mail senden</span><span class="pipe-state"></span></li>
      <li data-step="done"><span class="pipe-dot"></span><span class="pipe-label">Bestätigung</span><span class="pipe-state"></span></li>
    </ol>
    <p class="form-out" id="form-out" aria-live="polite"></p>
  </form>
</section>

</main>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
${footer()}`;
}

// ---------- Projektseite ----------
function projectPage(p, i) {
  const next = projects[(i + 1) % projects.length];
  const sections = p.sections
    .map(
      (s) => `<section class="p-sec"><h2>${esc(s.h)}</h2>${(s.p || []).map((t) => `<p>${esc(t)}</p>`).join('')}${
        s.list ? `<ul class="p-list">${s.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''
      }</section>`,
    )
    .join('');
  return `${head({ title: `${p.title} · Jannik Hoff`, description: p.lead, path: 'project' })}
${header(false)}
<main id="inhalt" class="project tone-${p.tone}">
  <a class="back" href="/#kiste">← Zurück zur Kiste</a>
  <header class="p-head">
    <div class="p-cart">${cart(p)}</div>
    <div>
      <p class="kicker">${origin(p.origin)}Modul ${p.nr} · ${esc(p.kind)}</p>
      <h1 data-react>${esc(p.title)}</h1>
      <p class="p-lead">${esc(p.lead)}</p>
      ${tags(p.facts)}
    </div>
  </header>
  <div class="p-grid">
    <div class="p-main">
      ${sections}
      <section class="p-sec"><h2>${esc(p.flowTitle)}</h2>${nodesList(p)}</section>
    </div>
    <aside class="p-side">
      <div class="p-clip" role="img" aria-label="Platz für den Clip"><span>Clip folgt</span></div>
      <h2 class="h-small">Technik</h2>
      ${tags(p.stack)}
      <a class="btn btn-tang" href="/#kontakt">Fragen dazu? Schreib mir</a>
    </aside>
  </div>
  <a class="next tone-${next.tone}" href="/projekte/${next.id}/"><span>Nächstes Modul</span><strong>${esc(next.title)}</strong><span aria-hidden="true">→</span></a>
</main>
${footer()}`;
}

// ---------- Schreiben ----------
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets'), { recursive: true });
cpSync(join(root, 'src/assets'), join(out, 'assets'), { recursive: true });
writeFileSync(join(out, 'assets/main.css'), readFileSync(join(root, 'src/styles/main.css')));
writeFileSync(join(out, 'assets/main.js'), readFileSync(join(root, 'src/js/main.js')));
writeFileSync(join(out, 'assets/flug.js'), readFileSync(join(root, 'src/js/flug.js')));
writeFileSync(join(out, 'index.html'), home());
projects.forEach((p, i) => {
  mkdirSync(join(out, 'projekte', p.id), { recursive: true });
  writeFileSync(join(out, 'projekte', p.id, 'index.html'), projectPage(p, i));
});
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(
  join(out, '404.html'),
  `${head({ title: 'Seite nicht gefunden · Jannik Hoff', description: 'Diese Seite gibt es nicht.', path: '404' })}${header(false)}<main id="inhalt" class="project"><h1>Dieses Modul gibt es nicht.</h1><p class="p-lead">Die Seite wurde nicht gefunden.</p><a class="btn btn-tang" href="/">Zur Startseite</a></main>${footer()}`,
);
console.log(`Gebaut: ${projects.length + 2} Seiten nach site/`);
