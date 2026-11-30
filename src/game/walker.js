// Wackelkopf auf der Startseite: Die Figur läuft nach dem Laden einmal von links auf das Laufband und
// winkt. Scrollt man weiter, zerfällt sie in Pixel und Code, fließt in den Sender auf dem Band und reist
// als orange Energie durch ein Kabel zum Monitor in „Über mich“. Dort setzt sie sich am Schreibtisch
// wieder zusammen. Scrollt man zurück, nimmt sie denselben Weg zurück aufs Band.
// Kopf aus Brain Food, Körper als glatte Streifen im Overshirt. Ein festes Canvas über der Seite, kein Framework.
// Mit der Bühne spricht die Figur über Ereignisse auf window:
//   raus:  'wackel:land' (sitzt auf der Bühne), 'wackel:leave' (hat die Bühne verlassen), 'wackel:rx' (kommt am Monitor an)
//   rein:  'wackel:talk' (detail: true/false, Mund klappt), 'wackel:typing' (tippt), 'wackel:nudge' (Kopf wackelt)

const SEEN_KEY = 'jh.walker';

/**
 * @param {{ band: HTMLElement, header: () => Element | null, stage: () => Element | null }} els
 * @param {{ assets?: string }} [opts]
 * @returns {() => void} Aufräumen
 */
export function initWalker(els, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'wackel-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const main = canvas.getContext('2d');
  let g = main; // Zeichenziel; wechselt kurz auf ein Hilfs-Canvas, wenn die Figur abgetastet wird
  const ASSETS = opts.assets || '/assets/game/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* ohne Speicher weiter */ }

  // ---------- Kopf (Foto in zwei Teilen, der Oberkopf klappt auf) ----------
  const HW = 407, HH = 516, CUT = 397, CHIN = { x: 200.5, y: 500 }, PIVOT = { x: 60, y: 397 };
  const ML = 75, MR = 326, EYES = [{ x: 136, y: 248 }, { x: 263, y: 254 }], ER = 33, IR = 19, PR = 9;
  const BROWS = [{ x: 132, y: 197, out: -1 }, { x: 268, y: 202, out: 1 }];
  const upper = new Image();
  const jaw = new Image();
  // Geschlossener Mund: beide Teile einmal in Originalgröße zusammensetzen, sonst bleibt beim Skalieren eine Naht.
  // Darunter liegen dieselben Teile um 2 px versetzt, damit halbtransparente Schnittkanten Haut statt Grund zeigen.
  let seamless = null;
  const compose = () => {
    if (!upper.naturalWidth || !jaw.naturalWidth) return;
    const c = document.createElement('canvas');
    c.width = HW; c.height = HH;
    const x = c.getContext('2d');
    x.drawImage(jaw, 0, -2, HW, HH); x.drawImage(upper, 0, 2, HW, HH);
    x.drawImage(jaw, 0, 0, HW, HH); x.drawImage(upper, 0, 0, HW, HH);
    seamless = c;
  };
  upper.addEventListener('load', compose);
  jaw.addEventListener('load', compose);
  upper.src = `${ASSETS}head_upper.webp`;
  jaw.src = `${ASSETS}head_jaw.webp`;
  const head = {
    eyes: EYES.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })), look: { x: 0.3, y: -0.15 },
    blink: 0, nextBlink: 2.5, tilt: 0, tv: 0, brows: [{ l: 0, v: 0 }, { l: 0, v: 0 }], browT: 0,
    open: 0, target: 0, squint: 0,
  };

  function updateHead(dt, bounce) {
    head.open += (head.target - head.open) * (1 - Math.exp(-dt * (head.target > head.open ? 30 : 18)));
    const max = ER - IR - 5;
    for (const e of head.eyes) {
      e.vx += ((head.look.x * max - e.x) * 70 - e.vx * 7) * dt;
      e.vy += ((head.look.y * max - e.y) * 70 - e.vy * 7 + 60 + bounce) * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const d = Math.hypot(e.x, e.y);
      if (d > max) { e.x *= max / d; e.y *= max / d; e.vx *= -0.4; e.vy *= -0.4; }
    }
    head.tv += (-head.tilt * 60 - head.tv * 5) * dt;
    head.tilt += head.tv * dt;
    head.browT = Math.max(0, head.browT - dt);
    for (const b of head.brows) {
      const goal = head.browT > 0 ? -30 : -head.open * 9;
      b.v += ((goal - b.l) * 320 - b.v * 17) * dt;
      b.l += b.v * dt;
    }
    head.nextBlink -= dt;
    if (head.nextBlink <= 0) { head.blink = 1e-4; head.nextBlink = 2.2 + Math.random() * 4; }
    if (head.blink > 0) { head.blink += dt / 0.16; if (head.blink >= 1) head.blink = 0; }
  }

  function nudge(strength) {
    head.tv += (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random()) * strength;
    for (const e of head.eyes) { e.vy -= 240 * strength; e.vx += (Math.random() - 0.5) * 200 * strength; }
    head.browT = 0.5;
  }

  function drawHead(cx, chinY, height, facing = 1) {
    if (!upper.complete || !upper.naturalWidth) return;
    const k = height / HH;
    g.save();
    g.translate(cx, chinY);
    g.rotate(head.tilt * 0.12);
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
      for (const [w, c] of [[28, '#1d1d1b'], [20, '#4a3020']]) {
        g.strokeStyle = c; g.lineWidth = w;
        g.beginPath(); g.moveTo(ix, iy); g.quadraticCurveTo(cx2, cy, ox, oy); g.stroke();
      }
    });
    g.restore();
    g.restore();
  }

  // ---------- Körper: glatte Streifen (je Frame 96 × 112, Sohle bei y = 104), gezeichnet von Codex ----------
  // Overshirt. Das Kinn sitzt auf der obersten deckenden Zeile in der Frame-Mitte (Halsansatz).
  const FW = 96, FH = 112, FEET = 104, HEAD_PX = 82, FIG_PX = 175;
  const UNITS = 56;            // Höhe der stehenden Figur in Einheiten (Sohle bis Scheitel), S = Bildschirm-px je Einheit
  const K = UNITS / FIG_PX;    // Einheiten je Sprite-Pixel
  const POSES = ['idle', 'walk', 'wave', 'talk', 'sit', 'type'];
  // Sitzen am Schreibtisch: Anker in Sprite-Pixeln, relativ zum Fußpunkt der Figur (x nach links, y nach oben)
  // (Stuhl-Ursprung liegt im Körperframe bei (−7, 0), Tastatur-Ursprung bei (59, 44); Fußpunkt = (48, 104).)
  const SIT = {
    chinX: {},
    chair: { x: 55, y: 104, w: 84, h: 116 },
    keyboard: { x: -11, y: 60, w: 48, h: 25 },
    deskY: 42,   // Oberkante der Tischplatte über dem Boden
    deskX: 12,   // linke Tischkante rechts vom Fußpunkt
  };
  const strips = {};
  for (const name of POSES) {
    const img = new Image();
    img.src = `${ASSETS}body_${name}.png`;
    strips[name] = { img, necks: null, res: 1 };
    img.addEventListener('load', () => {
      // Die Streifen dürfen in höherer Auflösung vorliegen (Vielfaches von 96 × 112); gemessen wird im Grundraster.
      const res = img.naturalHeight / FH, frames = Math.round(img.naturalWidth / (FW * res));
      strips[name].res = res;
      const c = document.createElement('canvas');
      c.width = frames * FW; c.height = FH;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, c.width, FH);
      const cx0 = (SIT.chinX[name] ?? 48) - 4;
      const necks = [];
      for (let f = 0; f < frames; f++) {
        const d = x.getImageData(f * FW + cx0, 0, 8, FH).data;
        let top = 8;
        scan: for (let y = 0; y < FH; y++) {
          for (let i = 0; i < 8; i++) if (d[(y * 8 + i) * 4 + 3] > 127) { top = y; break scan; }
        }
        necks.push(top);
      }
      strips[name].necks = necks;
    });
  }
  const prop = (file) => { const img = new Image(); img.src = `${ASSETS}${file}`; return img; };
  const chairImg = prop('chair.png'), keyboardImg = prop('keyboard.png');
  const ready = (img) => img.complete && img.naturalWidth > 0;
  const canSit = () => !!(strips.sit.necks && strips.type.necks);

  // ---------- Ablauf ----------
  // Zwei Stationen: A = Sender auf dem Laufband, B = Monitor in „Über mich“. Dazwischen hängt ein Kabel.
  // Scrollt man los, zerfällt die Figur in Pixel und Code, fließt in den Sender und reist als orange Energie
  // durchs Kabel. Wie weit die Energie ist, bestimmt die Scrollposition (wie ein Fortschrittsbalken).
  // Am Monitor setzt sich die Figur wieder zusammen und sitzt am Schreibtisch. Zurückscrollen = Rückweg.
  let vw = 0, vh = 0, raf = 0, last = 0, talking = false, typing = false, seatDip = 0, seatV = 0;
  // Cursor-Spotlight direkt auf dem Kopf: Figur kneift die Augen zu und beschwert sich
  const ptr = { x: -9999, y: -9999, fine: matchMedia('(hover: hover) and (pointer: fine)').matches };
  let dazzle = 0, lastHead = null;
  const DAZZLE_TEXT = { de: 'Bitte hör auf, mich zu blenden!', en: 'Please stop blinding me!' };
  // phase: wait → walk → wave → idle (auf dem Band) · out (zerfällt) · wire (im Kabel) · in (setzt sich zusammen) · stage
  const F = { phase: 'wait', t: 0, x: -60, wf: 0, lastY: 0, vy: 0, at: 'A', qv: 0, burst: null, glow: 0 };
  const restX = () => Math.max(60, Math.min(vw * 0.26, vw / 2 - 160));
  const bannerS = () => Math.max(1.8, Math.min(4, vw / 360));
  const DUR = 0.85; // Dauer von Zerfall und Zusammensetzen in Sekunden

  function fit() {
    const d = Math.min(2, devicePixelRatio || 1);
    vw = window.innerWidth; vh = window.innerHeight;
    canvas.width = Math.round(vw * d); canvas.height = Math.round(vh * d);
    main.setTransform(d, 0, 0, d, 0, 0);
  }

  // Oberkante des schrägen Bands an Position x, in Dokument-Koordinaten
  function bannerTop(x) {
    const r = els.band.getBoundingClientRect();
    const ang = (-1 * Math.PI) / 180;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2 + window.scrollY;
    return cy - els.band.offsetHeight / 2 + (x - cx) * Math.tan(ang);
  }

  // Sitzplatz der Figur: Fußpunkt auf der Bodenlinie der Bühne, in Dokument-Koordinaten.
  // Die Höhe der Tischplatte hängt am Maßstab der Figur und geht als CSS-Variable an die Bühne zurück.
  let deskKey = '';
  function stageSpot() {
    const el = els.stage();
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.height) return null;
    // stehende Figur = Feldhöhe minus Platz für die Sprechblase
    const S = Math.max(2.4, Math.min(410, r.height - 170) / UNITS);
    const k = S * K, fx = r.width * 0.36;
    const key = `${Math.round(SIT.deskY * k)}|${Math.round(fx + SIT.deskX * k)}`;
    if (key !== deskKey) {
      deskKey = key;
      const scene = el.closest('.wscene') || el;
      const [h, x] = key.split('|');
      scene.style.setProperty('--desk-h', `${h}px`);
      scene.style.setProperty('--desk-x', `${x}px`);
    }
    return { x: r.left + fx, y: r.bottom + window.scrollY, S };
  }

  // Stuhl (hinter der Figur) und Tastatur (vor den Händen), Anker = Fußpunkt der Figur
  function drawProp(img, a, x, y, S) {
    if (!a || !ready(img)) return;
    const k = S * K;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(img, x - a.x * k, y - a.y * k, a.w * k, a.h * k);
  }

  function drawFigure(x, y, S, name, f, rot) {
    const s = strips[name];
    if (!s.necks) return;
    const k = S * K, ax = ((SIT.chinX[name] ?? 48) - 48) * k, ay = (s.necks[f] - FEET) * k, hh = HEAD_PX * k;
    g.save();
    g.translate(x, y);
    if (rot) { g.translate(0, -56 * k); g.rotate(rot); g.translate(0, 56 * k); }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(s.img, f * FW * s.res, 0, FW * s.res, FH * s.res, -48 * k, -FEET * k, FW * k, FH * k);
    drawHead(ax, ay, hh);
    g.restore();
    lastHead = { x: x + ax - hh * 0.4, y: y + ay - hh, w: hh * 0.8, h: hh };
  }

  // ---------- Kabel zwischen Sender und Monitor ----------
  // Liefert Sender, Kabelweg (als feine Punktfolge mit Längen) und die Öffnung am Monitor, alles in Dokument-Koordinaten.
  function route() {
    const stage = els.stage();
    const scene = stage && stage.closest('.wscene');
    const mon = scene && scene.querySelector('.wterm-screen');
    if (!mon) return null;
    const sy = window.scrollY;
    const doc = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + sy, bottom: r.bottom + sy, width: r.width, height: r.height }; };
    const sr = doc(scene), mr = doc(mon), st = doc(stage);
    if (!mr.height) return null;
    const H = UNITS * bannerS();                 // Höhe der Figur auf dem Band
    const Hs = Math.max(H, 150) * 1.25;          // Maß des Senders; auf dem Handy nicht kleiner als erkennbar
    const bw = Hs * 0.24, bh = Hs * 0.1;         // Sockel des Senders
    const xs = restX() + H * 0.42 + bw / 2, ys = bannerTop(xs);
    const sx = xs + bw / 2 + Math.max(8, H * 0.06), y0 = ys - bh * 0.5;
    const ymid = (bannerTop(sx) + els.band.offsetHeight + sr.top) / 2;
    const stacked = mr.top > st.bottom - 10;     // Handy: Monitor steht unter der Figur
    let raw, port;
    if (!stacked) {
      const px = mr.left + mr.width * 0.16, py = mr.top - 5;
      raw = [[xs + bw / 2, y0], [sx, y0], [sx, ymid], [px, ymid], [px, py]];
      port = { x: mr.left + 12, y: mr.top + mr.height * 0.36 };
    } else {
      const ex = sr.right - 8, py = mr.top + 34;
      raw = [[xs + bw / 2, y0], [sx, y0], [sx, ymid], [ex, ymid], [ex, py], [mr.right + 5, py]];
      port = { x: mr.left + mr.width * 0.5, y: mr.top + 10 };
    }
    // Ecken runden und in kurze Stücke zerlegen
    const pts = [{ x: raw[0][0], y: raw[0][1] }];
    for (let i = 1; i < raw.length - 1; i++) {
      const [ax, ay] = raw[i - 1], [bx, by] = raw[i], [cx, cy] = raw[i + 1];
      const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by);
      const r = Math.min(18, l1 / 2, l2 / 2);
      if (r < 1) { pts.push({ x: bx, y: by }); continue; }
      const p1 = { x: bx - ((bx - ax) / l1) * r, y: by - ((by - ay) / l1) * r };
      const p2 = { x: bx + ((cx - bx) / l2) * r, y: by + ((cy - by) / l2) * r };
      for (let s = 0; s <= 6; s++) {
        const u = s / 6, v = 1 - u;
        pts.push({ x: v * v * p1.x + 2 * v * u * bx + u * u * p2.x, y: v * v * p1.y + 2 * v * u * by + u * u * p2.y });
      }
    }
    pts.push({ x: raw[raw.length - 1][0], y: raw[raw.length - 1][1] });
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { pts, len, total: len[len.length - 1], port, sceneTop: sr.top, sender: { x: xs, y: ys, bw, bh, H: Hs } };
  }
  function pointAt(R, f) {
    const d = Math.max(0, Math.min(1, f)) * R.total;
    let i = 1;
    while (i < R.len.length - 1 && R.len[i] < d) i++;
    const u = (d - R.len[i - 1]) / Math.max(1e-6, R.len[i] - R.len[i - 1]);
    return { x: R.pts[i - 1].x + (R.pts[i].x - R.pts[i - 1].x) * u, y: R.pts[i - 1].y + (R.pts[i].y - R.pts[i - 1].y) * u };
  }
  function strokePath(R, sy, to) {
    const dEnd = Math.max(0, Math.min(1, to)) * R.total;
    g.beginPath();
    g.moveTo(R.pts[0].x, R.pts[0].y - sy);
    for (let i = 1; i < R.pts.length; i++) {
      if (R.len[i] <= dEnd) { g.lineTo(R.pts[i].x, R.pts[i].y - sy); continue; }
      const p = pointAt(R, to); g.lineTo(p.x, p.y - sy); break;
    }
    g.stroke();
  }
  // fill: Anteil des Kabels, der orange leuchtet. pulse: Position des Energiepakets (oder −1).
  // Das Kabel läuft hinter dem Laufband durch: Die Fläche des schrägen Bands wird vom Zeichnen ausgenommen
  function clipBand(sy) {
    const h = els.band.offsetHeight + 1, x0 = -40, x1 = vw + 40;
    const y0 = bannerTop(x0) - sy, y1 = bannerTop(x1) - sy;
    g.beginPath();
    g.rect(0, 0, vw, vh);
    g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1, y1 + h); g.lineTo(x0, y0 + h); g.closePath();
    g.clip('evenodd');
  }

  function drawCable(R, sy, fill, pulse, now) {
    const top = R.pts[0].y - sy, bottom = R.pts[R.pts.length - 1].y - sy;
    if (Math.max(top, bottom) < -60 || Math.min(top, bottom) > vh + 60) return;
    g.save();
    clipBand(sy);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(0, 0, 0, 0.45)'; g.lineWidth = 9; strokePath(R, sy + -2, 1);
    g.strokeStyle = '#232c28'; g.lineWidth = 5.5; strokePath(R, sy, 1);
    g.strokeStyle = 'rgba(244, 247, 245, 0.13)'; g.lineWidth = 1; strokePath(R, sy + 1.6, 1);
    if (fill > 0.002) {
      g.shadowColor = 'rgba(245, 130, 32, 0.9)'; g.shadowBlur = 10;
      g.strokeStyle = '#F58220'; g.lineWidth = 2.6; strokePath(R, sy, fill);
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(255, 226, 190, 0.75)'; g.lineWidth = 0.9; strokePath(R, sy, fill);
    }
    // Stecker am Monitor
    const e = R.pts[R.pts.length - 1], b = R.pts[R.pts.length - 2];
    const ang = Math.atan2(e.y - b.y, e.x - b.x);
    g.translate(e.x, e.y - sy); g.rotate(ang);
    g.fillStyle = '#2c3833'; g.beginPath(); g.roundRect(-13, -5.5, 14, 11, 2.5); g.fill();
    g.fillStyle = fill >= 0.999 ? '#F58220' : '#3a4741'; g.fillRect(-9, -1.5, 5, 3);
    g.restore();
    if (pulse >= 0) {
      g.save();
      clipBand(sy);
      // Schweif aus Pixeln und Zeichen hinter dem Energiepaket
      const dir = F.at === 'A' ? -1 : 1;
      g.font = '600 10px "Fira Code", ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 1; i <= 7; i++) {
        const p = pointAt(R, pulse + (dir * i * 11) / R.total);
        const j = Math.sin(now / 90 + i * 1.7) * 3.5;
        g.globalAlpha = 0.85 - i * 0.1;
        g.fillStyle = i % 2 ? '#F58220' : '#10B981';
        if (i % 3 === 0) g.fillText('01{}</>;'[(i + Math.floor(now / 140)) % 8], p.x + j, p.y - sy - j);
        else g.fillRect(p.x + j - 2, p.y - sy - j - 2, 4, 4);
      }
      g.globalAlpha = 1;
      const p = pointAt(R, pulse), r = 9 + Math.sin(now / 110) * 2;
      const gr = g.createRadialGradient(p.x, p.y - sy, 0, p.x, p.y - sy, r * 2.2);
      gr.addColorStop(0, 'rgba(255, 240, 220, 1)'); gr.addColorStop(0.25, 'rgba(245, 130, 32, 0.95)'); gr.addColorStop(1, 'rgba(245, 130, 32, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y - sy, r * 2.2, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  // Sender auf dem Laufband: Sockel, Mast und Schüssel, die zur Figur zeigt. on = 0…1 (sendet/empfängt)
  function drawSender(R, sy, on, now) {
    const { x, y, bw, bh, H } = R.sender, yy = y - sy;
    if (yy < -H || yy - H > vh) return;
    const u = (H / 224) * 1.45;
    g.save();
    g.translate(x, yy);
    g.fillStyle = 'rgba(0, 0, 0, 0.35)'; g.beginPath(); g.ellipse(0, 1, bw * 0.62, 3 * u, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1b2420'; g.strokeStyle = '#2f3b36'; g.lineWidth = 1;
    g.beginPath(); g.roundRect(-bw / 2, -bh, bw, bh, 4 * u); g.fill(); g.stroke();
    g.fillStyle = 'rgba(244, 247, 245, 0.12)'; g.fillRect(-bw / 2 + 3 * u, -bh + 1, bw - 6 * u, 1);
    // Leuchte
    const lit = on > 0.02;
    g.fillStyle = lit ? '#F58220' : '#10B981';
    g.shadowColor = g.fillStyle; g.shadowBlur = lit ? 10 : 5 + Math.sin(now / 500) * 2;
    g.beginPath(); g.arc(bw / 2 - 7 * u, -bh / 2, 2.4 * u, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0;
    // Mast
    const mh = H * 0.19;
    g.fillStyle = '#2c3833'; g.fillRect(-1.5 * u, -bh - mh, 3 * u, mh);
    // Schüssel, zur Figur (nach links) geneigt
    g.translate(0, -bh - mh);
    g.rotate(-0.5);
    g.fillStyle = '#1b2420'; g.strokeStyle = lit ? '#F58220' : '#3f4d47'; g.lineWidth = 1.6 * u;
    g.beginPath(); g.ellipse(0, 0, 5 * u, 15 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = lit ? '#F58220' : '#10B981';
    g.beginPath(); g.arc(-7 * u, 0, 2.2 * u, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2c3833'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(0, 0); g.lineTo(-7 * u, 0); g.stroke();
    if (lit) {
      g.strokeStyle = '#F58220'; g.lineWidth = 1.5 * u;
      for (let i = 0; i < 3; i++) {
        const ph = ((now / 420 + i / 3) % 1);
        g.globalAlpha = on * (1 - ph);
        g.beginPath(); g.arc(-7 * u, 0, (8 + ph * 26) * u, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  // ---------- Zerfall in Pixel und Code ----------
  // Tastet die gezeichnete Figur in Kästchen ab. Jedes Kästchen wird ein Teilchen (Lage relativ zum Fußpunkt).
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  function sample(name, f, S, withProps) {
    const k = S * K, W = Math.ceil(126 * k), Hh = Math.ceil(196 * k), ox = Math.round(W * 0.5), oy = Hh - Math.ceil(12 * k);
    off.width = W; off.height = Hh;
    const keep = lastHead;
    g = offCtx;
    g.clearRect(0, 0, W, Hh);
    if (withProps) drawProp(chairImg, SIT.chair, ox, oy, S);
    drawFigure(ox, oy, S, name, f, 0);
    if (withProps) drawProp(keyboardImg, SIT.keyboard, ox, oy, S);
    g = main;
    lastHead = keep;
    const cell = Math.max(4, Math.round(Hh / 58));
    const data = offCtx.getImageData(0, 0, W, Hh).data;
    const parts = [];
    for (let y = cell >> 1; y < Hh; y += cell) {
      for (let x = cell >> 1; x < W; x += cell) {
        const i = (y * W + x) * 4;
        if (data[i + 3] < 110) continue;
        const r = Math.random();
        parts.push({
          x: x - ox, y: y - oy, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
          r, w: (Math.random() - 0.5) * 2, e: r < 0.5 ? '#F58220' : '#10B981',
          ch: r > 0.86 ? '01{}</>;'[Math.floor(Math.random() * 8)] : '',
        });
      }
    }
    return { parts, cell };
  }
  // t = 0: Figur steht als Mosaik da. t = 1: alles ist in der Öffnung (tx, ty) verschwunden.
  function drawBurst(B, ox, oy, tx, ty, t) {
    const { parts, cell } = B.data;
    const reach = Math.hypot(tx - ox, ty - oy) + 1;
    g.save();
    g.font = `600 ${Math.max(9, cell + 3)}px "Fira Code", ui-monospace, monospace`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of parts) {
      const sx = ox + p.x, sy0 = oy + p.y;
      // Teilchen nahe der Öffnung fliegen zuerst los
      const delay = Math.min(0.5, (Math.hypot(tx - sx, ty - sy0) / reach) * 0.34 + p.r * 0.16);
      const lt = (t - delay) / 0.5;
      if (lt >= 1) continue;
      if (lt <= 0) { g.fillStyle = p.c; g.fillRect(sx - cell / 2, sy0 - cell / 2, cell + 0.6, cell + 0.6); continue; }
      const e = lt * lt, bend = Math.sin(lt * Math.PI) * p.w * 26;
      const x = sx + (tx - sx) * e + bend * 0.6, y = sy0 + (ty - sy0) * e - Math.abs(bend);
      const size = Math.max(2, cell * (1 - 0.6 * e));
      g.fillStyle = lt < 0.34 ? p.c : p.e;
      g.globalAlpha = lt > 0.85 ? (1 - lt) / 0.15 : 1;
      if (p.ch && lt > 0.3) g.fillText(p.ch, x, y);
      else g.fillRect(x - size / 2, y - size / 2, size, size);
    }
    g.restore();
  }

  // Sprechblase über dem Kopf, auf das Canvas gezeichnet
  function drawQuip(text, alpha) {
    if (!lastHead || alpha <= 0) return;
    g.save();
    g.globalAlpha = alpha;
    g.font = '600 15px Karla, system-ui, sans-serif';
    const w = g.measureText(text).width + 24, h = 36;
    let bx = lastHead.x + lastHead.w / 2 - w / 2;
    bx = Math.max(8, Math.min(vw - w - 8, bx));
    const by = Math.max(8, lastHead.y - h - 14);
    g.fillStyle = '#F4F7F5';
    g.beginPath(); g.roundRect(bx, by, w, h, 12); g.fill();
    const tx = Math.max(bx + 14, Math.min(bx + w - 14, lastHead.x + lastHead.w / 2));
    g.beginPath(); g.moveTo(tx - 8, by + h); g.lineTo(tx + 8, by + h); g.lineTo(tx, by + h + 9); g.fill();
    g.fillStyle = '#111';
    g.textBaseline = 'middle';
    g.fillText(text, bx + 12, by + h / 2 + 1);
    g.restore();
  }

  const emit = (name) => window.dispatchEvent(new Event(name));
  function setPhase(p) {
    if (F.phase === 'stage' && p !== 'stage') emit('wackel:leave');
    F.phase = p; F.t = 0;
    if (p === 'stage') emit('wackel:land');
  }
  // Scrollfortschritt der Reise: 0 = Kopf kurz vor dem Header (Abreise), 1 = Szene gut im Bild (Ankunft)
  function travel(R, sy, hb) {
    const y0 = bannerTop(restX()) - UNITS * bannerS() - hb - 40;
    const y1 = Math.max(y0 + 160, R.sceneTop - vh * 0.22);
    return (sy - y0) / (y1 - y0);
  }

  // Alles auf dem Canvas verschwindet hinter dem Header: seine Fläche wird ausgestanzt
  function cutHeader() {
    const hdr = els.header();
    if (!hdr) return;
    const r = hdr.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= vh) return;
    const rad = Math.min(parseFloat(getComputedStyle(hdr).borderTopLeftRadius) || 0, r.height / 2);
    main.save();
    main.globalCompositeOperation = 'destination-out';
    main.globalAlpha = 1; main.fillStyle = '#000'; main.shadowColor = 'transparent'; main.shadowBlur = 0;
    main.beginPath();
    if (main.roundRect) main.roundRect(r.left, r.top, r.width, r.height, rad); else main.rect(r.left, r.top, r.width, r.height);
    main.fill();
    main.restore();
  }

  function frame(now) { tick(now); cutHeader(); }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    F.t += dt;
    g.clearRect(0, 0, vw, vh);
    const sy = window.scrollY;
    const hdr = els.header();
    const hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
    const spot = stageSpot();
    const R = spot ? route() : null;
    const bS = bannerS();
    const q = R ? travel(R, sy, hb) : 0;
    let x = F.x, y = 0, S = bS, name = 'idle', f = Math.floor(F.t * 1.5) % 2, bounce = 0, show = true;

    if (F.phase === 'wait') {
      // Seite weiter unten geladen: Die Figur ist schon unterwegs und kommt gleich am Monitor an
      if (R && !reduce && q >= 1) { F.at = 'A'; F.qv = 0.7; F.x = restX(); setPhase('wire'); }
      else if (F.t > 1) setPhase('walk');
      if (F.phase === 'wait') { if (R) { drawCable(R, sy, 0, -1, now); drawSender(R, sy, 0, now); } raf = requestAnimationFrame(frame); return; }
    }
    if (F.phase === 'walk' || F.phase === 'wave' || F.phase === 'idle') {
      if (F.phase === 'walk') {
        F.x += 95 * dt; F.wf += dt * 9; name = 'walk'; f = Math.floor(F.wf) % 4; bounce = f % 2 ? -900 : 300;
        if (F.x >= restX()) {
          F.x = restX(); setPhase('wave'); nudge(0.6);
          try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* egal */ }
        }
      } else if (F.phase === 'wave') {
        name = 'wave'; f = Math.floor(F.t * 5) % 2;
        if (F.t > 1.6) setPhase('idle');
      } else {
        F.x = restX();
      }
      x = F.x; y = bannerTop(x) + 1;
      // losgescrollt: Figur zerfällt und fließt in den Sender
      if (R && !reduce && q > 0.1) {
        F.at = 'A'; F.qv = 0;
        F.burst = { data: sample('idle', 0, bS, false), S: bS };
        try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* egal */ }
        setPhase('out'); nudge(1.2);
      }
    }
    if (F.phase === 'stage') {
      if (!spot) { F.x = restX(); setPhase('idle'); raf = requestAnimationFrame(frame); return; }
      x = spot.x; y = spot.y; S = spot.S;
      if (canSit()) { name = typing ? 'type' : 'sit'; f = typing && !reduce ? Math.floor(F.t / 0.11) % strips.type.necks.length : 0; }
      else { name = talking ? 'talk' : 'idle'; f = talking ? Math.floor(F.t * 3) % 2 : Math.floor(F.t * 1.5) % 2; }
      // zurückgescrollt: Figur zerfällt in den Monitor und reist zurück
      if (R && !reduce && q < 0.8) {
        F.at = 'B'; F.qv = 1;
        F.burst = { data: sample(canSit() ? 'sit' : 'idle', 0, S, false), S };
        setPhase('out');
      }
    }
    // Anker der Figur an der jeweiligen Station und Öffnung, in die sie fließt
    const station = (at) => {
      if (at === 'A') {
        const fx = F.phase === 'out' ? F.x : restX();
        return { x: fx, y: bannerTop(fx) + 1, S: bS, tx: R.sender.x - 10 * (R.sender.H / 224), ty: R.sender.y - R.sender.bh - R.sender.H * 0.19 };
      }
      return { x: spot.x, y: spot.y, S: spot.S, tx: R.port.x, ty: R.port.y };
    };
    let burst = null, senderOn = 0, fill = F.phase === 'stage' ? 1 : 0, pulse = -1;
    if (F.phase === 'out' || F.phase === 'wire' || F.phase === 'in') {
      if (!R || !spot) { F.x = restX(); F.burst = null; setPhase('idle'); raf = requestAnimationFrame(frame); return; }
      show = false;
      if (F.phase === 'out') {
        const st = station(F.at), t = Math.min(1, F.t / DUR);
        burst = { st, t, fade: 1 - t * 7 };
        x = st.x; y = st.y; S = st.S; name = F.at === 'B' && canSit() ? 'sit' : 'idle'; f = 0;
        fill = F.at === 'B' ? 1 : 0;
        if (F.at === 'A') senderOn = Math.min(1, t * 3); else F.glow = 1;
        if (t >= 1) { F.burst = null; setPhase('wire'); }
      } else if (F.phase === 'wire') {
        // Energie folgt der Scrollposition, mit etwas Trägheit, damit man sie auch bei Sprüngen laufen sieht
        const goal = Math.max(0, Math.min(1, q));
        const step = Math.max(0.35 * dt, Math.abs(goal - F.qv) * Math.min(1, dt * 7));
        F.qv += Math.max(-step, Math.min(step, goal - F.qv));
        fill = F.qv; pulse = F.qv;
        const to = F.qv >= 0.995 && q >= 1 ? 'B' : F.qv <= 0.005 && q <= 0.02 ? 'A' : '';
        if (to) {
          F.at = to;
          const st = station(to);
          F.burst = { data: sample(to === 'B' && canSit() ? 'sit' : 'idle', 0, st.S, false), S: st.S };
          if (to === 'B') emit('wackel:rx');
          setPhase('in');
        }
      } else {
        const st = station(F.at), t = Math.min(1, F.t / DUR);
        burst = { st, t: 1 - t, fade: (t - 0.86) / 0.14 };
        x = st.x; y = st.y; S = st.S; name = F.at === 'B' && canSit() ? 'sit' : 'idle'; f = 0;
        fill = F.at === 'B' ? 1 : 0;
        if (F.at === 'A') senderOn = Math.max(0, 1 - t * 1.2); else F.glow = 1;
        if (t >= 1) {
          F.burst = null;
          if (F.at === 'B') { setPhase('stage'); seatV = 200; nudge(1.2); }
          else { F.x = restX(); setPhase('idle'); nudge(1); }
          show = true;
        }
      }
    }

    // Mund und Trägheit der Augen
    head.target = talking && !reduce ? mouth(dt) : 0;
    const vyNow = (y - F.lastY) / Math.max(dt, 1e-3);
    const ay = (vyNow - F.vy) / Math.max(dt, 1e-3);
    F.vy = vyNow; F.lastY = y;
    if (!reduce) updateHead(dt, bounce + Math.max(-3000, Math.min(3000, ay * 0.15)));

    // Kabel und Sender liegen hinter der Figur
    if (R) { drawCable(R, sy, fill, pulse, now); drawSender(R, sy, senderOn, now); }

    // nur zeichnen, wenn die Figur im Fenster ist
    const top = y - sy - UNITS * S;
    const onScreen = top < vh && y - sy > -20;
    lastHead = null;
    // Stuhl federt beim Hinsetzen nach
    seatV += (-seatDip * 260 - seatV * 14) * dt; seatDip += seatV * dt;
    const seated = F.phase === 'stage' && canSit();
    const dip = seated ? Math.max(-2, seatDip) * S * K : 0;
    const propsOn = spot && spot.y - sy > -40 && spot.y - sy - UNITS * spot.S < vh + 40;
    if (propsOn) drawProp(chairImg, SIT.chair, spot.x, spot.y - sy + (seated ? dip * 0.5 : 0), spot.S);
    if (burst && F.burst) {
      if (burst.fade > 0) { g.save(); g.globalAlpha = Math.min(1, burst.fade); drawFigure(x, y - sy, S, name, f, 0); g.restore(); lastHead = null; }
      if (burst.fade < 1) drawBurst(F.burst, burst.st.x, burst.st.y - sy, burst.st.tx, burst.st.ty - sy, burst.t);
    } else if (show && onScreen) drawFigure(x, y - sy + dip, S, name, f, 0);
    if (propsOn) drawProp(keyboardImg, SIT.keyboard, spot.x, spot.y - sy, spot.S);
    // Monitor leuchtet kurz auf, wenn die Figur hinein- oder herausfließt
    if (F.glow > 0 && R) {
      F.glow = Math.max(0, F.glow - dt * 2.2);
      const p = R.port, rr = 60 + (1 - F.glow) * 40;
      const gr = g.createRadialGradient(p.x, p.y - sy, 0, p.x, p.y - sy, rr);
      gr.addColorStop(0, `rgba(245, 130, 32, ${0.45 * F.glow})`); gr.addColorStop(1, 'rgba(245, 130, 32, 0)');
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y - sy, rr, 0, Math.PI * 2); g.fill();
    }
    const hovering = ptr.fine && lastHead && !reduce && ptr.x > lastHead.x && ptr.x < lastHead.x + lastHead.w && ptr.y > lastHead.y && ptr.y < lastHead.y + lastHead.h;
    dazzle = hovering ? Math.min(1.6, dazzle + dt) : Math.max(0, dazzle - dt * 2);
    head.squint += ((dazzle > 0.2 ? 1 : 0) - head.squint) * Math.min(1, dt * 14);
    if (onScreen && dazzle > 0.3) drawQuip(DAZZLE_TEXT[document.documentElement.lang === 'en' ? 'en' : 'de'], Math.min(1, (dazzle - 0.3) * 4));
    raf = requestAnimationFrame(frame);
  }

  // Sprechrhythmus ohne Ton: Silben unterschiedlicher Länge
  let syl = 0, sylLen = 0.17, amp = 0.7;
  function mouth(dt) {
    syl += dt / sylLen;
    if (syl >= 1) { syl -= 1; sylLen = 0.11 + Math.random() * 0.15; amp = 0.4 + Math.random() * 0.6; }
    return Math.sin(syl * Math.PI) * amp;
  }

  const onMove = (e) => {
    if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; }
    head.look.x = Math.max(-1, Math.min(1, (e.clientX / vw - 0.3) * 2));
    head.look.y = Math.max(-1, Math.min(1, (e.clientY / vh - 0.4) * 2));
  };
  const onTalk = (e) => { talking = !!e.detail; };
  const onTyping = (e) => { typing = !!e.detail; };
  const onNudge = () => { if (!reduce) nudge(1); };

  fit();
  if (reduce) {
    // Ohne Bewegung: Figur steht gleich auf der Bühne, sonst still auf dem Band
    F.phase = 'idle'; F.x = restX();
    const settle = () => { if (stageSpot() && F.phase !== 'stage') setPhase('stage'); };
    settle();
    window.addEventListener('scroll', settle, { passive: true });
    F.settle = settle;
  } else if (seen) {
    F.phase = 'idle'; F.x = restX();
  }
  last = performance.now();
  raf = requestAnimationFrame(frame);
  window.addEventListener('resize', fit);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('wackel:talk', onTalk);
  window.addEventListener('wackel:typing', onTyping);
  window.addEventListener('wackel:nudge', onNudge);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', fit);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('wackel:talk', onTalk);
    window.removeEventListener('wackel:typing', onTyping);
    window.removeEventListener('wackel:nudge', onNudge);
    if (F.settle) window.removeEventListener('scroll', F.settle);
    canvas.remove();
  };
}
