// Minispiel "Jannik hebt ab": gedrückt halten zum Fliegen. Der Highscore landet im Nachrichtenfeld.
// Figur und Wackelkopf stammen aus der Brain-Food-Präsentation. Kein Framework, ein Canvas.
(() => {
  'use strict';

  const stage = document.getElementById('flug');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const g = canvas.getContext('2d');
  const over = document.getElementById('flug-over');
  const titleEl = document.getElementById('flug-title');
  const textEl = document.getElementById('flug-text');
  const startBtn = document.getElementById('flug-start');
  const goLink = document.getElementById('flug-go');
  const mEl = document.getElementById('flug-m');
  const modEl = document.getElementById('flug-mod');
  const bestEl = document.getElementById('flug-best');
  const field = document.getElementById('f-msg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Welt: feste Höhe, die Breite folgt dem Bildschirm.
  const H = 360;
  const FLOOR = 316;
  const CEIL = 12;
  const TALL = 104; // Höhe der Figur
  const C = {
    paper: '#0a1210', soft: '#0f1f1a', soft2: '#142b24', win: '#1c3a31', ink: '#0a1512', em: '#0c9468', deep: '#061a15',
    line: '#1f6b54', box: '#18211e', leg: '#ffd2a6', hud: '#f1f5f3',
    mint: '#8ee6c0', tang: '#f58220', tangD: '#c9651a', tangL: '#ffb873', white: '#ffffff',
    hood: '#17a877', hoodS: '#0f8a61', hoodD: '#0a6a4a', hoodL: '#46c79a',
    pants: '#5b6675', pantsS: '#434d5a', shoe: '#f3f1ea', sole: '#b9b3a6', skin: '#e8b996', metal: '#8f9b94',
  };
  const ERRORS = ['ERROR 500', '404', 'NULL', 'undefined', 'NaN', 'TODO', 'merge conflict', 'timeout'];

  let W = 960;
  let scale = 1;
  let state = 'ready'; // ready | run | crash | over
  let hold = false;
  let shown = true;
  let last = 0;
  let time = 0;
  let dist = 0;
  let speed = 0;
  let mods = 0;
  let shield = false;
  let safe = 0;
  let crashT = 0;
  let nextAt = 0;
  let things = [];
  let puffs = [];
  let lastFill = '';
  let best = 0;
  try { best = Number(localStorage.getItem('jh.flug')) || 0; } catch { /* ohne Speicher weiter */ }
  bestEl.textContent = best;

  const p = { x: 120, y: FLOOR, vy: 0, lastVy: 0, run: 0, spin: 0 };
  const head = {
    upper: new Image(), jaw: new Image(), open: 0, tilt: 0, tv: 0,
    eyes: [{ x: 0, y: 4, vx: 0, vy: 0 }, { x: 0, y: 4, vx: 0, vy: 0 }],
  };
  head.upper.src = '/assets/img/head_upper.webp';
  head.jaw.src = '/assets/img/head_jaw.webp';

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const metres = () => Math.floor(dist / 20);

  // ---------- Größe ----------
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    scale = canvas.height / H;
    W = canvas.width / scale;
    p.x = Math.max(74, Math.min(170, W * 0.2));
    if (state !== 'run' && state !== 'crash') draw();
  }
  new ResizeObserver(resize).observe(canvas);

  // ---------- Kopf (Foto in zwei Teilen, der Oberkopf klappt auf) ----------
  const HW = 407;
  const HH = 516;
  const CHIN = { x: 200.5, y: 500 };
  const CUT = 397;
  const PIVOT = { x: 60, y: 397 };
  const EYES = [{ x: 136, y: 248 }, { x: 263, y: 254 }];
  const EYE_R = 33;
  const PUPIL_R = 14;
  const BROWS = [{ x: 132, y: 197, out: -1 }, { x: 268, y: 202, out: 1 }];

  function updateHead(dt) {
    const want = state === 'crash' ? 1 : hold && state === 'run' ? 0.85 : 0;
    head.open += (want - head.open) * (1 - Math.exp(-dt * (want > head.open ? 26 : 12)));
    const ay = (p.vy - p.lastVy) / Math.max(dt, 0.001);
    p.lastVy = p.vy;
    const lean = Math.max(-0.3, Math.min(0.3, p.vy / 1500));
    head.tv += ((lean - head.tilt) * 150 - head.tv * 7) * dt;
    head.tilt += head.tv * dt;
    const max = EYE_R - PUPIL_R - 4;
    head.eyes.forEach((e, i) => {
      const tx = 0.35 * max * (i ? 1.05 : 0.95);
      const ty = Math.max(-1, Math.min(1, p.vy / 420)) * max * 0.7;
      e.vx += ((tx - e.x) * 70 - e.vx * 7) * dt;
      e.vy += ((ty - e.y) * 70 - e.vy * 7 + 220 - ay * 0.3) * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const d = Math.hypot(e.x, e.y);
      if (d > max) {
        const nx = e.x / d;
        const ny = e.y / d;
        e.x = nx * max;
        e.y = ny * max;
        const vn = e.vx * nx + e.vy * ny;
        if (vn > 0) {
          e.vx -= 1.6 * vn * nx;
          e.vy -= 1.6 * vn * ny;
        }
      }
    });
  }

  function drawHead(cx, chinY, height) {
    const k = height / HH;
    const a = head.open * 0.34;
    const lift = head.open * 10;
    g.save();
    g.translate(cx, chinY);
    g.rotate(head.tilt);
    g.scale(k, k);
    g.translate(-CHIN.x, -CHIN.y);
    if (!head.upper.complete || !head.upper.naturalWidth) {
      g.fillStyle = C.skin;
      g.beginPath();
      g.ellipse(CHIN.x, 290, 170, 210, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return;
    }
    // Mundhöhle
    g.fillStyle = '#3a1416';
    g.fillRect(75, CUT - 60 * head.open - 2, 251, 60 * head.open + 12);
    if (head.open > 0.08) {
      g.fillStyle = '#a5464c';
      g.beginPath();
      g.ellipse(CHIN.x + 10, CUT + 4, 70, 10 + head.open * 8, 0, Math.PI, 0);
      g.fill();
    }
    if (head.jaw.complete && head.jaw.naturalWidth) g.drawImage(head.jaw, 0, 0, HW, HH);

    g.translate(PIVOT.x, PIVOT.y - lift);
    g.rotate(-a);
    g.translate(-PIVOT.x, -PIVOT.y);
    g.drawImage(head.upper, 0, 0, HW, HH);
    if (head.open > 0.08) {
      g.fillStyle = '#f3eee4';
      g.fillRect(109, CUT - 1, 183, 13);
    }
    // Kulleraugen
    head.eyes.forEach((e, i) => {
      const { x, y } = EYES[i];
      g.fillStyle = '#f7f5ef';
      g.beginPath();
      g.arc(x, y, EYE_R, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#141414';
      g.beginPath();
      g.arc(x + e.x, y + e.y, PUPIL_R, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath();
      g.arc(x + e.x - 5, y + e.y - 5, 4, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#1d1d1b';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(x, y, EYE_R, 0, Math.PI * 2);
      g.stroke();
    });
    // Brauen
    BROWS.forEach((b) => {
      const up = -head.open * 20;
      g.lineCap = 'round';
      for (const [width, colour] of [[28, '#1d1d1b'], [19, '#4a3020']]) {
        g.strokeStyle = colour;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(b.x - b.out * 39, b.y + up);
        g.quadraticCurveTo(b.x + b.out * 6, b.y + up - 14, b.x + b.out * 39, b.y + up + 6);
        g.stroke();
      }
    });
    g.restore();
  }

  // ---------- Körper in Pixeloptik (1 Pixel = 2 Einheiten, Ursprung an den Füßen) ----------
  function drawBody(px, py, flying) {
    const R = (x, y, w, h, colour) => {
      g.fillStyle = colour;
      g.fillRect(px + x * 2, py + y * 2, w * 2, h * 2);
    };
    const limb = (x0, y0, x1, y1, w, colour) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        R(Math.round((x0 + (x1 - x0) * t) * 2) / 2 - w / 2, Math.round((y0 + (y1 - y0) * t) * 2) / 2 - w / 2, w, w, colour);
      }
    };
    const shoe = (ax, ay, back) => {
      R(ax - 1.5, ay - 1, 5, 2, back ? C.sole : C.shoe);
      R(ax - 1.5, ay + 0.5, 5, 0.5, C.sole);
    };
    const swing = Math.sin(p.run);
    let a1, a2;
    if (flying) {
      const drag = Math.max(-1.5, Math.min(1.5, p.vy / 300));
      a1 = [-4, -1.5 - drag];
      a2 = [-1.5, -0.5 - drag * 0.6];
    } else {
      a1 = [swing * 3.5, -1 - Math.max(0, -Math.cos(p.run)) * 2];
      a2 = [-swing * 3.5, -1 - Math.max(0, Math.cos(p.run)) * 2];
    }
    // hinteres Bein, Jetpack, hinterer Arm
    limb(-1, -8, a2[0], a2[1] - 1, 3, C.pantsS);
    shoe(a2[0], a2[1], true);
    R(-10.5, -19, 6, 11, C.ink);
    R(-10, -18.5, 5, 10, C.tang);
    R(-10, -18.5, 5, 1.5, C.tangL);
    R(-10, -11, 5, 2.5, C.tangD);
    R(-9.5, -8.5, 4, 1.5, C.metal);
    // Rumpf
    R(-5, -19.5, 10, 12, C.hoodS);
    R(-4, -19.5, 9, 11, C.hood);
    R(2, -18.5, 2, 8, C.hoodL);
    R(-5, -9, 10, 1.5, C.hoodD);
    R(-6, -20.5, 4, 3, C.hoodD);
    R(0.5, -18, 0.5, 4, '#eef5c9');
    // vorderes Bein
    limb(1, -8, a1[0], a1[1] - 1, 3, C.pants);
    shoe(a1[0], a1[1], false);
    // vorderer Arm
    const hand = flying ? [5.5, -15 + Math.sin(time * 9) * 0.5] : [3 + swing * 2.5, -11];
    limb(0.5, -17, hand[0], hand[1], 3, C.hoodS);
    limb(0.5, -17, hand[0], hand[1], 2, C.hood);
    R(hand[0] - 1, hand[1] - 1, 2.5, 2.5, C.skin);
  }

  function drawFlame(px, py) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const w = 8 - i * 1.6;
      g.fillStyle = [C.white, C.tangL, C.tang, C.tang, C.tangD][i] || C.tang;
      g.fillRect(px - 19 + (8 - w) / 2 + rand(-1, 1), py - 14 + i * 5, w, 6);
    }
  }

  function drawPlayer() {
    const flying = p.y < FLOOR - 1;
    g.save();
    if (state === 'crash' || p.spin) {
      g.translate(p.x, p.y - 44);
      g.rotate(p.spin);
      g.translate(-p.x, -(p.y - 44));
    }
    if (safe > 0 && Math.floor(time * 14) % 2) g.globalAlpha = 0.45;
    if (hold && state === 'run') drawFlame(p.x, p.y);
    drawBody(p.x, p.y, flying);
    drawHead(p.x + 1, p.y - 37, 68);
    g.restore();
    if (shield) {
      g.strokeStyle = C.mint;
      g.lineWidth = 3;
      g.setLineDash([10, 7]);
      g.lineDashOffset = -time * 40;
      g.beginPath();
      g.ellipse(p.x, p.y - 50, 46, 58, 0, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }
  }

  // ---------- Welt ----------
  function hash(n) {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  }

  function drawBackdrop() {
    g.fillStyle = C.paper;
    g.fillRect(0, 0, W, H);
    for (const [gap, colour, low, high, rate] of [[150, C.soft, 70, 190, 0.18], [110, C.soft2, 30, 110, 0.4]]) {
      const shift = dist * rate;
      const first = Math.floor(shift / gap);
      for (let i = first; i < first + W / gap + 2; i++) {
        const x = i * gap - shift;
        const h = low + hash(i + gap) * (high - low);
        const w = gap * (0.5 + hash(i * 3 + gap) * 0.35);
        g.fillStyle = colour;
        g.fillRect(x, FLOOR - h, w, h);
        g.fillStyle = C.win;
        for (let row = 0; row < h - 26; row += 22) g.fillRect(x + 8, FLOOR - h + 10 + row, w - 16, 4);
      }
    }
    // Boden
    g.fillStyle = C.deep;
    g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = C.line;
    g.fillRect(0, FLOOR, W, 2);
    g.fillStyle = C.em;
    const off = dist % 64;
    for (let x = -off; x < W; x += 64) g.fillRect(x, FLOOR + 16, 34, 5);
    g.fillStyle = C.deep;
    g.fillRect(0, 0, W, CEIL - 4);
    g.fillStyle = C.line;
    g.fillRect(0, CEIL - 4, W, 2);
  }

  function drawThing(t) {
    if (t.kind === 'box') {
      g.fillStyle = C.tang;
      g.fillRect(t.x - 1.5, t.y - 1.5, t.w + 3, t.h + 3);
      g.fillStyle = C.box;
      g.fillRect(t.x, t.y, t.w, t.h);
      g.fillStyle = C.tang;
      g.fillRect(t.x + 3, t.y + 3, t.w - 6, 8);
      g.fillStyle = C.ink;
      for (let i = 0; i < 3; i++) g.fillRect(t.x + 7 + i * 7, t.y + 5, 4, 4);
      g.fillStyle = C.mint;
      g.font = '600 13px "Plex Mono", ui-monospace, monospace';
      g.textBaseline = 'middle';
      for (let row = 0; row < t.rows; row++) g.fillText(t.text[row % t.text.length], t.x + 9, t.y + 26 + row * 30);
    } else if (t.kind === 'bug') {
      const y = t.y;
      const wig = Math.sin(time * 16 + t.ph) * 3;
      g.strokeStyle = C.leg;
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(t.x + s * 9, y - 6);
        g.lineTo(t.x + s * 20, y - 12 + wig * s);
        g.moveTo(t.x + s * 11, y + 2);
        g.lineTo(t.x + s * 23, y + 2 - wig * s);
        g.moveTo(t.x + s * 9, y + 10);
        g.lineTo(t.x + s * 20, y + 17 + wig * s);
      }
      g.stroke();
      g.strokeStyle = C.ink;
      g.fillStyle = C.tang;
      g.beginPath();
      g.ellipse(t.x, y + 2, 12, 15, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(t.x - 11, y - 2);
      g.lineTo(t.x + 11, y - 2);
      g.moveTo(t.x, y - 10);
      g.lineTo(t.x, y + 16);
      g.stroke();
      g.fillStyle = C.leg;
      g.beginPath();
      g.arc(t.x, y - 15, 7, 0, Math.PI * 2);
      g.fill();
    } else {
      // Modul zum Einsammeln
      const y = t.y + Math.sin(time * 5 + t.ph) * 3;
      g.fillStyle = t.gold ? C.tang : C.mint;
      g.fillRect(t.x - 11, y - 13, 22, 26);
      g.fillStyle = C.white;
      g.fillRect(t.x - 9, y - 11, 18, 22);
      g.fillStyle = t.gold ? C.tang : C.em;
      g.fillRect(t.x - 6, y - 7, 12, 10);
      g.fillStyle = C.ink;
      g.fillRect(t.x - 6, y + 6, 12, 3);
      g.fillStyle = C.paper;
      g.fillRect(t.x + 5, y - 13, 6, 4);
    }
  }

  function drawHud() {
    if (state === 'ready') return;
    g.font = '600 15px "Plex Mono", ui-monospace, monospace';
    g.textBaseline = 'middle';
    const label = `${metres()} m`;
    const w = g.measureText(label).width + 20;
    g.fillStyle = C.hud;
    g.fillRect(12, CEIL + 8, w, 26);
    g.fillStyle = C.ink;
    g.fillText(label, 22, CEIL + 22);
    // Fünf Module ergeben einen Schutzschild
    for (let i = 0; i < 5; i++) {
      const on = shield || i < mods % 5;
      g.fillStyle = C.line;
      g.fillRect(20 + w + i * 16, CEIL + 13, 13, 16);
      g.fillStyle = on ? (shield ? C.mint : C.tang) : C.paper;
      g.fillRect(22 + w + i * 16, CEIL + 15, 9, 12);
    }
  }

  function draw() {
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.imageSmoothingEnabled = true;
    drawBackdrop();
    things.forEach(drawThing);
    puffs.forEach((f) => {
      g.globalAlpha = Math.max(0, f.life);
      g.fillStyle = f.colour;
      g.fillRect(f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    });
    g.globalAlpha = 1;
    drawPlayer();
    drawHud();
  }

  // ---------- Ablauf ----------
  function spawn() {
    const x = W + 60;
    const roll = Math.random();
    if (roll < 0.4) {
      const amp = rand(24, 78);
      things.push({ kind: 'bug', x, y: 0, y0: rand(CEIL + 40 + amp, FLOOR - 26 - amp), amp, f: rand(1.3, 2.4), ph: rand(0, 6), r: 15 });
    } else {
      const words = [pick(ERRORS), pick(ERRORS), pick(ERRORS), pick(ERRORS)];
      g.font = '600 13px "Plex Mono", ui-monospace, monospace';
      const w = Math.max(72, ...words.map((t) => g.measureText(t).width + 20));
      if (roll < 0.62) {
        const rows = 2 + Math.floor(Math.random() * 3);
        const h = 14 + rows * 30;
        things.push({ kind: 'box', x, y: Math.random() < 0.5 ? CEIL : FLOOR - h, w, h, rows, text: words });
      } else {
        things.push({ kind: 'box', x, y: rand(CEIL + 30, FLOOR - 80), w, h: 44, rows: 1, text: words });
      }
    }
    if (Math.random() < 0.65) {
      const n = 3 + Math.floor(Math.random() * 3);
      const y = rand(CEIL + 50, FLOOR - 50);
      const bend = rand(-30, 30);
      for (let i = 0; i < n; i++) {
        things.push({ kind: 'mod', x: x + 150 + i * 34, y: y + Math.sin((i / (n - 1)) * Math.PI) * bend, ph: i, gold: Math.random() < 0.3 });
      }
    }
  }

  function burst(x, y, colour, n) {
    for (let i = 0; i < n; i++) puffs.push({ x, y, vx: rand(-160, 160), vy: rand(-200, 80), s: rand(4, 9), life: 1, colour });
  }

  function touches(t) {
    const hx = p.x + 1;
    const hy = p.y - 70;
    if (t.kind === 'box') {
      const nx = Math.max(t.x, Math.min(hx, t.x + t.w));
      const ny = Math.max(t.y, Math.min(hy, t.y + t.h));
      if ((hx - nx) ** 2 + (hy - ny) ** 2 < 22 * 22) return true;
      return p.x + 8 > t.x && p.x - 8 < t.x + t.w && p.y - 2 > t.y && p.y - 36 < t.y + t.h;
    }
    const r = t.kind === 'bug' ? t.r : 22;
    if ((hx - t.x) ** 2 + (hy - t.y) ** 2 < (22 + r) ** 2) return true;
    return Math.abs(p.x - t.x) < 9 + r && t.y > p.y - 40 - r && t.y < p.y + r - 2;
  }

  function update(dt) {
    time += dt;
    const widthFactor = Math.max(0.62, Math.min(1, W / 900));

    if (state === 'ready') {
      speed = reduce ? 0 : 120;
      p.run += dt * 9;
    } else if (state === 'run') {
      speed = (230 + Math.min(320, time * 4.5)) * widthFactor;
      p.vy += (hold ? -1500 : 1400) * dt;
      p.vy = Math.max(-430, Math.min(560, p.vy));
      p.y += p.vy * dt;
      if (p.y >= FLOOR) {
        p.y = FLOOR;
        p.vy = 0;
      }
      if (p.y < CEIL + TALL) {
        p.y = CEIL + TALL;
        p.vy = Math.max(0, p.vy);
      }
      p.run += dt * (8 + speed / 60);
      if (safe > 0) safe -= dt;
      if (hold && Math.random() < 0.6) puffs.push({ x: p.x - 16, y: p.y - 2, vx: -speed * 0.5 + rand(-30, 30), vy: rand(60, 160), s: rand(5, 10), life: 1, colour: '#51605a' });

      nextAt -= speed * dt;
      if (nextAt <= 0) {
        spawn();
        nextAt = Math.max(250, 420 - time * 2.4) * (0.85 + Math.random() * 0.4);
      }
    } else if (state === 'crash') {
      speed *= Math.exp(-dt * 3);
      p.vy += 1500 * dt;
      p.y = Math.min(FLOOR, p.y + p.vy * dt);
      if (p.y < FLOOR) p.spin += dt * 9;
      crashT -= dt;
      if (crashT <= 0) finish();
    }

    dist += speed * dt;
    for (const t of things) {
      t.x -= speed * dt;
      if (t.kind === 'bug') t.y = t.y0 + Math.sin(time * t.f + t.ph) * t.amp;
    }
    if (state === 'run') {
      for (const t of things) {
        if (t.gone || !touches(t)) continue;
        if (t.kind === 'mod') {
          t.gone = true;
          mods++;
          burst(t.x, t.y, t.gold ? C.tang : C.mint, 6);
          if (mods % 5 === 0) shield = true;
        } else if (safe <= 0) {
          if (shield) {
            shield = false;
            safe = 1.1;
            t.gone = true;
            burst(t.x + (t.w || 0) / 2, t.kind === 'box' ? t.y + t.h / 2 : t.y, C.mint, 14);
          } else {
            state = 'crash';
            crashT = 0.9;
            p.vy = -360;
            hold = false;
            burst(p.x, p.y - 50, C.tang, 16);
          }
        }
      }
    }
    things = things.filter((t) => !t.gone && t.x > -200);
    for (const f of puffs) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.life -= dt * 2.2;
    }
    puffs = puffs.filter((f) => f.life > 0);
    updateHead(dt);
    if (state === 'run') {
      mEl.textContent = metres();
      modEl.textContent = mods;
    }
  }

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    if (shown && !document.hidden) {
      if (!(reduce && state !== 'run' && state !== 'crash')) update(dt);
      draw();
    }
    requestAnimationFrame(frame);
  }

  function verdict(m) {
    if (m < 50) return `${m} Meter. Das war eher ein Hüpfer.`;
    if (m < 200) return `${m} Meter. Solider Flug.`;
    if (m < 500) return `${m} Meter. Du hast den Dreh raus.`;
    return `${m} Meter. Ab hier fliegst du besser als ich.`;
  }

  function writeMessage() {
    if (!field || !best) return false;
    const text = `Hallo Jannik, ich bin auf deiner Seite ${best} Meter weit geflogen. Jetzt will ich wissen, was du sonst noch baust.`;
    const now = field.value.trim();
    if (!now || now === lastFill) {
      field.value = text;
      lastFill = text;
    } else {
      const own = field.value.replace(/\n*PS: Mein Highscore in deinem Spiel: \d+ Meter\.$/, '');
      field.value = `${own}\n\nPS: Mein Highscore in deinem Spiel: ${best} Meter.`;
    }
    field.classList.remove('is-filled');
    void field.offsetWidth;
    field.classList.add('is-filled');
    return true;
  }

  function finish() {
    state = 'over';
    const m = metres();
    mEl.textContent = m;
    const record = m > best;
    if (record) {
      best = m;
      try { localStorage.setItem('jh.flug', String(best)); } catch { /* ohne Speicher weiter */ }
      bestEl.textContent = best;
    }
    const wrote = writeMessage();
    titleEl.textContent = record ? 'Neuer Rekord' : 'Absturz';
    textEl.textContent = `${verdict(m)}${wrote ? ' Dein Highscore steht jetzt im Nachrichtenfeld.' : ''}`;
    startBtn.textContent = 'Nochmal';
    goLink.hidden = !wrote;
    over.hidden = false;
    stage.classList.remove('is-running');
    startBtn.focus({ preventScroll: true });
  }

  function start() {
    state = 'run';
    time = 0;
    dist = 0;
    mods = 0;
    shield = false;
    safe = 0;
    things = [];
    puffs = [];
    nextAt = 260;
    hold = false;
    Object.assign(p, { y: FLOOR, vy: 0, lastVy: 0, spin: 0 });
    mEl.textContent = '0';
    modEl.textContent = '0';
    over.hidden = true;
    stage.classList.add('is-running');
    canvas.focus({ preventScroll: true });
    const r = stage.getBoundingClientRect();
    if (r.top < 64 || r.bottom > innerHeight) stage.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  // ---------- Eingabe: gedrückt halten, mit Maus, Finger oder Leertaste ----------
  startBtn.addEventListener('click', start);
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== 'run') return;
    e.preventDefault();
    hold = true;
  });
  addEventListener('pointerup', () => (hold = false));
  addEventListener('pointercancel', () => (hold = false));
  addEventListener('blur', () => (hold = false));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => {
    if (state !== 'run' || (e.code !== 'Space' && e.code !== 'ArrowUp')) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    e.preventDefault();
    hold = true;
  });
  document.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') hold = false;
  });
  goLink.addEventListener('click', () => setTimeout(() => field && field.focus({ preventScroll: true }), reduce ? 0 : 700));
  new IntersectionObserver((entries) => {
    shown = entries[0].isIntersecting;
    if (!shown) hold = false;
  }).observe(stage);

  resize();
  requestAnimationFrame(frame);
})();
