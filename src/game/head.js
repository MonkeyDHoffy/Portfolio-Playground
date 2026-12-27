// Kopf der Wackelkopf-Figur: Foto in zwei Teilen, der Oberkopf klappt beim Reden auf (wie im Brain-Food-Vortrag).
// Augen und Brauen sind gezeichnet und haben Trägheit. Gezeichnet wird ins übergebene Canvas, Anker = Kinn.

// So oft ist die Seite aus dem Hintergrund zurückgekommen. Danach baut jeder Kopf seinen Zwischenspeicher neu (siehe
// compose). Ein Zähler für alle Köpfe, damit nicht jeder Kopf eigene Lauscher am Dokument hinterlässt.
let returns = 0;
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) returns++; });
  window.addEventListener('pageshow', (e) => { if (e.persisted) returns++; });
}

/**
 * @param {string} ASSETS Ordner mit head_upper.webp und head_jaw.webp
 */
export function createHead(ASSETS) {
  let g = null;
  // ---------- Kopf (Foto in zwei Teilen, der Oberkopf klappt auf) ----------
  const HW = 407, HH = 516, CUT = 397, CHIN = { x: 200.5, y: 500 }, PIVOT = { x: 60, y: 397 };
  const ML = 75, MR = 326, EYES = [{ x: 136, y: 248 }, { x: 263, y: 254 }], ER = 33, IR = 19, PR = 9;
  const BROWS = [{ x: 132, y: 197, out: -1 }, { x: 268, y: 202, out: 1 }];
  const EYE_MAX = ER - IR - 5;   // so weit wandert die Iris aus der Mitte
  const TILT = 0.12;             // Bogenmaß je Einheit Neigung
  const upper = new Image();
  const jaw = new Image();
  // Geschlossener Mund: beide Teile einmal in Originalgröße zusammensetzen, sonst bleibt beim Skalieren eine Naht.
  // Darunter liegen dieselben Teile um 2 px versetzt, damit halbtransparente Schnittkanten Haut statt Grund zeigen.
  //
  // Dieser Zwischenspeicher darf nie leer gezeichnet werden: Sonst stehen Augen und Brauen ohne Kopf da, bis die Seite
  // neu geladen wird (gemeldet vom Handy am 4.12.2026). Verliert der Browser seinen Zeichenkontext, auf dem Handy
  // etwa nach einer Pause im Hintergrund, leert er jedes Canvas (nachgestellt mit beendetem GPU-Prozess). Sichtbare
  // Flächen zeichnet die Bühne danach von selbst neu, ein einmal gefüllter Speicher bliebe leer. Deshalb:
  //   1. Meldet der Browser den Verlust (contextlost, isContextLost), gilt der Speicher sofort als leer.
  //   2. Kommt die Seite aus dem Hintergrund zurück (returns), wird er neu gebaut, auch ohne Meldung.
  //   3. Nach jedem Zusammensetzen wird einmal nachgesehen, ob wirklich etwas drin ist (PROBE). Wenn nicht: später
  //      noch einmal, mit wachsendem Abstand.
  //   4. Solange der Speicher fehlt, zeichnet drawHead beide Teile direkt aus den Bildern.
  // Beim Zeichnen kostet das nichts: Der Speicher bleibt ein gewöhnliches Canvas, ausgelesen wird einmal je Aufbau.
  const PROBE = { x: 200, y0: 300, y1: 450 };   // Spalte von der Nase (Oberkopf) zum Kinn (Kiefer): beide Enden deckend
  let seamless = null, lost = () => false, seen = returns, retryAt = 0, fails = 0;
  const filled = (x) => {
    try {
      const d = x.getImageData(PROBE.x, PROBE.y0, 1, PROBE.y1 - PROBE.y0 + 1).data;
      return d[3] > 200 && d[d.length - 1] > 200;
    } catch { return true; }   // Auslesen gesperrt: nicht prüfbar, dem Speicher trauen
  };
  const compose = () => {
    if (!upper.naturalWidth || !jaw.naturalWidth) return;
    seamless = null; seen = returns;
    const c = document.createElement('canvas');
    c.width = HW; c.height = HH;
    const x = c.getContext('2d');
    if (x) {
      x.drawImage(jaw, 0, -2, HW, HH); x.drawImage(upper, 0, 2, HW, HH);
      x.drawImage(jaw, 0, 0, HW, HH); x.drawImage(upper, 0, 0, HW, HH);
      if (filled(x)) {
        c.addEventListener('contextlost', () => { if (seamless === c) { seamless = null; retryAt = 0; } });
        c.addEventListener('contextrestored', () => { if (!seamless) compose(); });
        seamless = c; fails = 0;
        lost = () => typeof x.isContextLost === 'function' && x.isContextLost();
        return;
      }
    }
    // Leer geblieben: später noch einmal, mit wachsendem Abstand (1 s, 2 s, 4 s … höchstens 1 min)
    retryAt = performance.now() + Math.min(60000, 1000 * 2 ** fails++);
  };
  // Vor jedem Zeichnen: Ist der Speicher noch zu gebrauchen? Wenn nicht, neu bauen.
  const guard = () => {
    if (seamless && (seen !== returns || lost())) { seamless = null; retryAt = 0; }
    if (!seamless && performance.now() >= retryAt) compose();
  };
  const loaded = () => { if (!seamless) compose(); };
  upper.addEventListener('load', loaded);
  jaw.addEventListener('load', loaded);
  upper.src = `${ASSETS}head_upper.webp`;
  jaw.src = `${ASSETS}head_jaw.webp`;
  const head = {
    eyes: EYES.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })), look: { x: 0.3, y: -0.15 },
    blink: 0, nextBlink: 2.5, tilt: 0, tv: 0, brows: [{ l: 0, v: 0 }, { l: 0, v: 0 }], browT: 0,
    open: 0, target: 0, squint: 0,
  };

  // So stark hat sich das Bild des Kopfs im letzten Schritt geändert (Summe der Wege in Bildpunkten des Fotos)
  let moved = 0;
  function updateHead(dt, bounce) {
    const open0 = head.open, tilt0 = head.tilt;
    let m = 0;
    head.open += (head.target - head.open) * (1 - Math.exp(-dt * (head.target > head.open ? 30 : 18)));
    const max = EYE_MAX;
    for (const e of head.eyes) {
      const x0 = e.x, y0 = e.y;
      e.vx += ((head.look.x * max - e.x) * 70 - e.vx * 7) * dt;
      e.vy += ((head.look.y * max - e.y) * 70 - e.vy * 7 + 60 + bounce) * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const d = Math.hypot(e.x, e.y);
      if (d > max) { e.x *= max / d; e.y *= max / d; e.vx *= -0.4; e.vy *= -0.4; }
      m += Math.abs(e.x - x0) + Math.abs(e.y - y0);
    }
    head.tv += (-head.tilt * 60 - head.tv * 5) * dt;
    head.tilt += head.tv * dt;
    m += updateFace(dt);
    // Neigung und Mund in Bildpunkte umgerechnet: 0,12 rad je Einheit Neigung über die Kopfhöhe, Mund klappt gut 100 px auf
    moved = m + Math.abs(head.tilt - tilt0) * 62 + Math.abs(head.open - open0) * 100;
  }

  // Brauen und Lidschlag. wait = Zeit, die für die Pause bis zum nächsten Lidschlag zählt: Eine Bühne im ruhigen Takt
  // rechnet in kleinen Schritten, die Pause soll trotzdem in echter Zeit vergehen. Gibt den Weg der Brauen zurück.
  function updateFace(dt, wait = dt) {
    let m = 0;
    head.browT = Math.max(0, head.browT - dt);
    for (const b of head.brows) {
      const goal = head.browT > 0 ? -30 : -head.open * 9, l0 = b.l;
      b.v += ((goal - b.l) * 320 - b.v * 17) * dt;
      b.l += b.v * dt;
      m += Math.abs(b.l - l0);
    }
    head.nextBlink -= wait;
    if (head.nextBlink <= 0) { head.blink = 1e-4; head.nextBlink = 2.2 + Math.random() * 4; }
    if (head.blink > 0) { head.blink += dt / 0.16; if (head.blink >= 1) head.blink = 0; }
    return m;
  }

  // Für Bühnen, die Mund, Neigung und Pupillen selbst führen (das Spiel, flug.js): Werte übernehmen, Brauen und
  // Lidschlag laufen hier weiter. tilt im Bogenmaß, eyes = Auslenkung der Pupillen von -1 bis 1 je Achse.
  function drive(dt, open, tilt, eyes, wait = dt) {
    const open0 = head.open;
    head.open = open;
    head.tilt = tilt / TILT;
    head.eyes.forEach((e, i) => { e.x = eyes[i].x * EYE_MAX; e.y = eyes[i].y * EYE_MAX; });
    moved = updateFace(dt, wait) + Math.abs(open - open0) * 100;
  }

  function nudge(strength) {
    head.tv += (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random()) * strength;
    for (const e of head.eyes) { e.vy -= 240 * strength; e.vx += (Math.random() - 0.5) * 200 * strength; }
    head.browT = 0.5;
  }

  // Bauhelm: sitzt auf dem Oberkopf und klappt mit ihm. Gezeichnet in Bildpunkten des Fotos. Er deckt die Haare oben
  // ab, an den Schläfen schauen sie unter der Krempe hervor.
  const DOME = new Path2D('M20 150 C10 20 88 -62 206 -62 C324 -62 400 20 390 150 Z');
  const RIDGE = new Path2D('M166 146 C160 60 166 -20 178 -70 C190 -80 224 -80 236 -70 C248 -20 254 60 248 146 Z');
  const BRIM = new Path2D('M-2 150 C-2 128 14 120 36 124 C140 104 272 104 374 124 C398 120 414 128 414 150 C414 166 402 172 386 168 C276 142 136 142 26 168 C10 172 -2 166 -2 150 Z');
  function drawHelmet() {
    g.save();
    g.lineJoin = 'round';
    // Schatten der Krempe auf der Stirn
    g.fillStyle = 'rgba(30, 14, 4, 0.28)';
    g.beginPath(); g.moveTo(44, 158); g.quadraticCurveTo(206, 128, 366, 158); g.lineTo(358, 178); g.quadraticCurveTo(206, 152, 52, 178); g.fill();
    g.strokeStyle = '#101714'; g.lineWidth = 14;
    for (const p of [DOME, RIDGE, BRIM]) g.stroke(p);
    const shell = g.createLinearGradient(20, -40, 390, 130);
    shell.addColorStop(0, '#ffb066'); shell.addColorStop(0.35, '#F58220'); shell.addColorStop(1, '#a9500c');
    g.fillStyle = shell; g.fill(DOME);
    // Glanz auf der Lichtseite
    g.strokeStyle = 'rgba(255, 255, 255, 0.5)'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(58, 74); g.quadraticCurveTo(70, 18, 112, -16); g.stroke();
    const ridge = g.createLinearGradient(160, 0, 254, 0);
    ridge.addColorStop(0, '#ffc48c'); ridge.addColorStop(0.4, '#f98f33'); ridge.addColorStop(1, '#c4610f');
    g.fillStyle = ridge; g.fill(RIDGE);
    g.strokeStyle = 'rgba(80, 34, 4, 0.45)'; g.lineWidth = 5; g.stroke(RIDGE);
    const brim = g.createLinearGradient(0, 112, 0, 172);
    brim.addColorStop(0, '#ffa553'); brim.addColorStop(0.5, '#F58220'); brim.addColorStop(1, '#b45a10');
    g.fillStyle = brim; g.fill(BRIM);
    g.restore();
  }

  function drawHead(cx, chinY, height, facing = 1, helmet = false) {
    if (!upper.complete || !upper.naturalWidth) return;
    guard();
    const k = height / HH;
    g.save();
    g.translate(cx, chinY);
    g.rotate(head.tilt * TILT);
    g.scale(k * facing, k);
    g.translate(-CHIN.x, -CHIN.y);
    // Mund: Der Oberkopf klappt um den Hinterkopf auf (South-Park-Stil)
    const a = head.open * 0.34, lift = head.open * 10;
    const lp = (px, py) => {
      const dx = px - PIVOT.x, dy = py - PIVOT.y, c = Math.cos(-a), s = Math.sin(-a);
      return { x: PIVOT.x + dx * c - dy * s, y: PIVOT.y + dx * s + dy * c - lift };
    };
    const tl = lp(ML, CUT - 1), tr = lp(MR, CUT - 1);
    const shutMouth = head.open <= 0.06 && seamless;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (shutMouth) g.drawImage(seamless, 0, 0, HW, HH);
    else {
      g.fillStyle = '#3a1416';
      g.beginPath(); g.moveTo(ML, CUT + 8); g.lineTo(MR, CUT + 8); g.lineTo(tr.x, tr.y); g.lineTo(tl.x, tl.y); g.fill();
    }
    if (head.open > 0.06) {
      g.fillStyle = '#a5464c';
      g.beginPath(); g.ellipse(CHIN.x + 10, CUT + 4, 70, 10 + head.open * 8, 0, Math.PI, 0); g.fill();
      const p1 = lp(ML + 34, CUT), p2 = lp(MR - 34, CUT), p3 = lp(MR - 34, CUT + 13), p4 = lp(ML + 34, CUT + 13);
      g.fillStyle = '#f3eee4';
      g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.lineTo(p3.x, p3.y); g.lineTo(p4.x, p4.y); g.fill();
    }
    if (!shutMouth && jaw.complete && jaw.naturalWidth) g.drawImage(jaw, 0, 0, HW, HH);
    g.save();
    g.translate(PIVOT.x, PIVOT.y - lift); g.rotate(-a); g.translate(-PIVOT.x, -PIVOT.y);
    if (!shutMouth) g.drawImage(upper, 0, 0, HW, HH);
    const shut = Math.max(head.blink > 0 ? Math.sin(head.blink * Math.PI) : 0, head.squint);
    head.eyes.forEach((e, i) => {
      const { x, y } = EYES[i];
      g.fillStyle = 'rgba(40,25,15,0.25)';
      g.beginPath(); g.arc(x + 2, y + 4, ER + 2, 0, Math.PI * 2); g.fill();
      const grad = g.createRadialGradient(x - 8, y - 10, 4, x, y, ER);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.75, '#f4f2ec'); grad.addColorStop(1, '#d9d5cb');
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, ER, 0, Math.PI * 2); g.fill();
      // Freundliche Augen: grüne Iris, große Pupille, zwei Lichtpunkte, entspannte Lider
      const px = x + e.x, py = y + e.y;
      const iris = g.createRadialGradient(px, py, 4, px, py, IR);
      iris.addColorStop(0, '#24452f'); iris.addColorStop(0.55, '#5f8f5a'); iris.addColorStop(1, '#2f5235');
      g.fillStyle = iris;
      g.beginPath(); g.arc(px, py, IR, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#120c08';
      g.beginPath(); g.arc(px, py, PR, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath(); g.arc(px - 7, py - 7, 6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(px + 6, py + 6, 2.6, 0, Math.PI * 2); g.fill();
      g.save();
      g.beginPath(); g.arc(x, y, ER, 0, Math.PI * 2); g.clip();
      g.fillStyle = '#dcae8b';
      const lid = Math.max(0.2, shut);
      g.fillRect(x - ER, y - ER, ER * 2, ER * 2 * lid);
      g.strokeStyle = '#5a3a28'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x - ER, y - ER + ER * 2 * lid); g.lineTo(x + ER, y - ER + ER * 2 * lid); g.stroke();
      if (shut < 0.95) {
        // Unterlid als Bogen nach oben: lächelnde Augen
        g.fillStyle = '#dcae8b';
        g.beginPath(); g.arc(x, y + ER * 1.62, ER * 0.95, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      g.strokeStyle = '#1d1d1b'; g.lineWidth = 4;
      g.beginPath(); g.arc(x, y, ER, 0, Math.PI * 2); g.stroke();
    });
    BROWS.forEach((b, i) => {
      const ix = b.x - b.out * 39, ox = b.x + b.out * 39, iy = b.y + head.brows[i].l, oy = iy + 6;
      const cx2 = b.x + b.out * 6, cy = Math.min(iy, oy) - 13;
      g.lineCap = 'round';
      // Dunkelblond wie das Haar auf dem Foto, Kontur im Schattenton des Haars statt Schwarz
      for (const [w, c] of [[28, '#3f2a1c'], [20, '#80593d']]) {
        g.strokeStyle = c; g.lineWidth = w;
        g.beginPath(); g.moveTo(ix, iy); g.quadraticCurveTo(cx2, cy, ox, oy); g.stroke();
      }
    });
    if (helmet) drawHelmet();
    g.restore();
    g.restore();
  }

  return {
    state: head,
    update: updateHead,
    drive,
    nudge,
    ready: () => upper.complete && upper.naturalWidth > 0 && jaw.complete && jaw.naturalWidth > 0,
    /** Bewegt sich am Kopf gerade sichtbar etwas (Augen, Brauen, Neigung, Mund, Lidschlag)? */
    busy: () => moved > 0.1 || head.blink > 0 || head.browT > 0 || head.target > 0.01 || head.open > 0.01,
    /** Kopf zeichnen: (cx, chinY) = Kinn, height = Kopfhöhe in den Einheiten des Canvas, helmet = mit Bauhelm. */
    draw(ctx, cx, chinY, height, helmet = false) { g = ctx; drawHead(cx, chinY, height, 1, helmet); },
  };
}
