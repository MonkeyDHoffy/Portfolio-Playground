// Wackelkopf auf der Startseite: Die Figur läuft nach dem Laden einmal von links auf das Laufband und
// winkt. Scrollt man weiter, stößt der Header ihr gegen den Kopf, sie kippt vom Band und landet auf der
// Bühne in „Über mich“. Scrollt man ganz zurück, springt sie wieder aufs Band.
// Kopf aus Brain Food, Körper als glatte Streifen im Overshirt. Ein festes Canvas über der Seite, kein Framework.
// Mit der Bühne spricht die Figur über Ereignisse auf window:
//   raus:  'wackel:land' (steht auf der Bühne), 'wackel:leave' (hat die Bühne verlassen)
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
  const g = canvas.getContext('2d');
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
    const shutMouth = head.open < 0.012 && seamless;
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
  const POSES = ['idle', 'walk', 'wave', 'jump', 'fall', 'talk', 'hit', 'land', 'sit', 'type'];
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
  const GRAV = 2600;
  let vw = 0, vh = 0, raf = 0, last = 0, talking = false, typing = false, seatDip = 0, seatV = 0;
  // Cursor-Spotlight direkt auf dem Kopf: Figur kneift die Augen zu und beschwert sich
  const ptr = { x: -9999, y: -9999, fine: matchMedia('(hover: hover) and (pointer: fine)').matches };
  let dazzle = 0, lastHead = null;
  const DAZZLE_TEXT = { de: 'Bitte hör auf, mich zu blenden!', en: 'Please stop blinding me!' };
  const F = { phase: 'wait', t: 0, x: -60, wf: 0, x0: 0, y0: 0, T: 0.85, rot: 0, vr: 0, lastY: 0, vy: 0, lastPhase: '' };
  const restX = () => Math.max(60, Math.min(vw * 0.26, vw / 2 - 160));
  const bannerS = () => Math.max(1.8, Math.min(4, vw / 360));

  function fit() {
    const d = Math.min(2, devicePixelRatio || 1);
    vw = window.innerWidth; vh = window.innerHeight;
    canvas.width = Math.round(vw * d); canvas.height = Math.round(vh * d);
    g.setTransform(d, 0, 0, d, 0, 0);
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

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    F.t += dt;
    g.clearRect(0, 0, vw, vh);
    const sy = window.scrollY;
    const hdr = els.header();
    const hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
    const spot = stageSpot();
    const bS = bannerS();
    let x = F.x, y = 0, S = bS, name = 'idle', f = Math.floor(F.t * 1.5) % 2, rot = 0, bounce = 0;

    if (F.phase === 'wait') {
      if (F.t > 1) setPhase('walk');
      raf = requestAnimationFrame(frame);
      return;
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
      // Kopf stößt an den Header: Stoß, dann vom Band kippen (nur wenn es eine Bühne gibt)
      if (spot && hdr && y - sy - UNITS * bS <= hb + 2) {
        setPhase('hit'); F.x0 = x; nudge(2.2);
        hdr.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(5px) rotate(0.5deg)' }, { transform: 'translateY(-2px) rotate(-0.3deg)' }, { transform: 'translateY(0)' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      }
    }
    if (F.phase === 'hit') {
      name = 'hit'; f = F.t < 0.16 ? 0 : 1; x = F.x0; y = bannerTop(x) + 1;
      rot = F.t < 0.16 ? 0 : (-0.25 * (F.t - 0.16)) / 0.2;
      if (F.t > 0.36) { F.y0 = y; F.rot = rot; F.vr = -2.4; setPhase('fall'); }
    }
    if (F.phase === 'fall') {
      if (!spot) { setPhase('idle'); raf = requestAnimationFrame(frame); return; }
      const t = Math.min(F.t, F.T);
      const vx = (spot.x - F.x0) / F.T, vy = (spot.y - F.y0 - 0.5 * GRAV * F.T * F.T) / F.T;
      x = F.x0 + vx * t; y = F.y0 + vy * t + 0.5 * GRAV * t * t;
      S = bS + (spot.S - bS) * (t / F.T);
      F.rot += F.vr * dt; F.vr += (-F.rot * 30 - F.vr * 3) * dt; rot = F.rot * (1 - t / F.T);
      name = vy + GRAV * t < 0 ? 'jump' : 'fall'; f = 0;
      if (F.t >= F.T) { setPhase('land'); nudge(1.6); seatV = 260; }
    }
    if (F.phase === 'land' || F.phase === 'stage') {
      if (!spot) { setPhase('idle'); raf = requestAnimationFrame(frame); return; }
      x = spot.x; y = spot.y; S = spot.S;
      if (F.phase === 'land') {
        if (canSit()) { name = 'sit'; f = 0; if (F.t > 0.12) setPhase('stage'); }
        else { name = 'land'; f = 0; if (F.t > 0.22) setPhase('stage'); }
      } else {
        if (canSit()) {
          name = typing ? 'type' : 'sit';
          f = typing && !reduce ? Math.floor(F.t / 0.11) % strips.type.necks.length : 0;
        } else {
          name = talking ? 'talk' : 'idle'; f = talking ? Math.floor(F.t * 3) % 2 : Math.floor(F.t * 1.5) % 2;
        }
        // ganz nach oben gescrollt: zurück aufs Band
        if (!reduce && bannerTop(restX()) - sy > hb + UNITS * bS + 140) { F.x0 = x; F.y0 = y; F.S0 = S; setPhase('back'); }
      }
    }
    if (F.phase === 'back') {
      const t = Math.min(1, F.t / 0.7), tx = restX(), ty = bannerTop(tx) + 1;
      x = F.x0 + (tx - F.x0) * t; y = F.y0 + (ty - F.y0) * t - Math.sin(Math.PI * t) * 160;
      S = F.S0 + (bS - F.S0) * t; name = t < 0.5 ? 'jump' : 'fall'; f = 0;
      if (t >= 1) { F.x = tx; setPhase('idle'); nudge(1); }
    }

    // Mund und Trägheit der Augen
    head.target = talking && !reduce ? mouth(dt) : 0;
    const vyNow = (y - F.lastY) / Math.max(dt, 1e-3);
    const ay = (vyNow - F.vy) / Math.max(dt, 1e-3);
    F.vy = vyNow; F.lastY = y;
    if (!reduce) updateHead(dt, bounce + Math.max(-3000, Math.min(3000, ay * 0.15)));

    // nur zeichnen, wenn die Figur im Fenster ist
    const top = y - sy - UNITS * S;
    const onScreen = top < vh && y - sy > -20;
    lastHead = null;
    // Stuhl federt beim Hinsetzen nach
    seatV += (-seatDip * 260 - seatV * 14) * dt; seatDip += seatV * dt;
    const seated = (F.phase === 'stage' || F.phase === 'land') && canSit();
    const dip = seated ? Math.max(-2, seatDip) * S * K : 0;
    const propsOn = spot && spot.y - sy > -40 && spot.y - sy - UNITS * spot.S < vh + 40;
    if (propsOn) drawProp(chairImg, SIT.chair, spot.x, spot.y - sy + (seated ? dip * 0.5 : 0), spot.S);
    if (onScreen) drawFigure(x, y - sy + dip, S, name, f, rot);
    if (propsOn) drawProp(keyboardImg, SIT.keyboard, spot.x, spot.y - sy, spot.S);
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
