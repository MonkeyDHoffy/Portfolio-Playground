// Wackelkopf auf dem Laufband: Die Figur aus der Brain-Food-Präsentation läuft nach dem Laden einmal
// von links auf das Band, bleibt stehen und winkt. Kopf und Körper-Posen stammen aus Brain Food.
// Kein Framework, ein Canvas. Später soll die Figur von hier auf die Bühne in „Über mich“ hüpfen.

const SEEN_KEY = 'jh.walker';

/**
 * Startet die Figur auf dem Canvas und gibt eine Funktion zum Aufräumen zurück.
 * @param {HTMLCanvasElement} canvas
 * @param {{ assets?: string }} [opts]
 */
export function initWalker(canvas, opts = {}) {
  const g = canvas.getContext('2d');
  const ASSETS = opts.assets || '/assets/game/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* ohne Speicher weiter */ }

  // ---------- Kopf (Foto in zwei Teilen, der Oberkopf klappt auf) ----------
  const HW = 407, HH = 516, CUT = 397, CHIN = { x: 200.5, y: 500 }, PIVOT = { x: 60, y: 397 };
  const ML = 75, MR = 326, EYES = [{ x: 136, y: 248 }, { x: 263, y: 254 }], ER = 33, PR = 14;
  const BROWS = [{ x: 132, y: 197, out: -1 }, { x: 268, y: 202, out: 1 }];
  const upper = new Image();
  const jaw = new Image();
  upper.src = `${ASSETS}head_upper.webp`;
  jaw.src = `${ASSETS}head_jaw.webp`;
  const head = {
    eyes: EYES.map(() => ({ x: 0, y: 4, vx: 0, vy: 0 })), look: { x: 0.4, y: 0 },
    blink: 0, nextBlink: 2.5, tilt: 0, tv: 0, brows: [{ l: 0, v: 0 }, { l: 0, v: 0 }], browT: 0,
  };

  function updateHead(dt, bounce) {
    const max = ER - PR - 4;
    for (const e of head.eyes) {
      e.vx += ((head.look.x * max - e.x) * 70 - e.vx * 7) * dt;
      e.vy += ((head.look.y * max - e.y) * 70 - e.vy * 7 + 220 + bounce) * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const d = Math.hypot(e.x, e.y);
      if (d > max) { e.x *= max / d; e.y *= max / d; e.vx *= -0.4; e.vy *= -0.4; }
    }
    head.tv += (-head.tilt * 60 - head.tv * 5) * dt;
    head.tilt += head.tv * dt;
    head.browT = Math.max(0, head.browT - dt);
    for (const b of head.brows) {
      const goal = head.browT > 0 ? -30 : 0;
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

  function drawHead(cx, chinY, height) {
    if (!upper.complete || !upper.naturalWidth) return;
    const k = height / HH;
    g.save();
    g.translate(cx, chinY);
    g.rotate(head.tilt * 0.12);
    g.scale(k, k);
    g.translate(-CHIN.x, -CHIN.y);
    // geschlossener Mund: nur der dunkle Spalt
    g.fillStyle = '#3a1416';
    g.fillRect(ML, CUT - 1, MR - ML, 9);
    if (jaw.complete && jaw.naturalWidth) g.drawImage(jaw, 0, 0, HW, HH);
    g.drawImage(upper, 0, 0, HW, HH);
    const shut = head.blink > 0 ? Math.sin(head.blink * Math.PI) : 0;
    head.eyes.forEach((e, i) => {
      const { x, y } = EYES[i];
      g.fillStyle = 'rgba(40,25,15,0.25)';
      g.beginPath(); g.arc(x + 2, y + 4, ER + 2, 0, Math.PI * 2); g.fill();
      const grad = g.createRadialGradient(x - 8, y - 10, 4, x, y, ER);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.75, '#f4f2ec'); grad.addColorStop(1, '#d9d5cb');
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, ER, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#141414';
      g.beginPath(); g.arc(x + e.x, y + e.y, PR, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath(); g.arc(x + e.x - 5, y + e.y - 5, 4, 0, Math.PI * 2); g.fill();
      if (shut > 0) {
        g.save();
        g.beginPath(); g.arc(x, y, ER, 0, Math.PI * 2); g.clip();
        g.fillStyle = '#dcae8b';
        g.fillRect(x - ER, y - ER, ER * 2, ER * 2 * shut);
        g.restore();
      }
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
  }

  // ---------- Körper in Pixeloptik (24 × 28, Füße bei y = 26) ----------
  const P = {
    skin: '#e7b894', skinD: '#cf9a76', sweater: '#ece2cd', sweaterD: '#d6c7a9', sweaterR: '#c3b18f',
    jeans: '#46596d', jeansD: '#344456', shoe: '#2c2c2a', sole: '#efeee6', outline: '#2a2722',
  };
  const BW = 24, BH = 28, FEET = 26, NECK = 3, HEAD_H = 34;
  const sprites = new Map();
  const stamp = (c, x, y, w, col) => { c.fillStyle = col; const o = Math.floor(w / 2); c.fillRect(Math.round(x) - o, Math.round(y) - o, w, w); };
  const limb = (c, x0, y0, x1, y1, w, col) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) stamp(c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, col);
  };
  function pose(name, f) {
    const hangBack = [8, 8, 6, 15];
    const legs = { back: [10, 17, 10, 22], front: [14, 17, 14, 22] };
    if (name === 'walk') {
      const sw = [3, 0, -3, 0][f], l = [0, 1, 0, 1][f];
      return {
        lift: l,
        legs: { back: [10, 17, 10 - sw, 22 - (f === 1 ? 2 : 0)], front: [14, 17, 14 + sw, 22 - (f === 3 ? 2 : 0)] },
        arms: { back: [8, 8 - l, 7 + sw, 15 - l], front: [16, 8 - l, 17 - sw, 15 - l] },
      };
    }
    if (name === 'wave') return { lift: 0, legs, arms: { back: hangBack, front: f === 0 ? [16, 8, 19, 0] : [16, 8, 21, 2] } };
    return { lift: f, legs, arms: { back: [8, 8 - f, 6, 15 - f], front: [16, 8 - f, 18, 15 - f] } };
  }
  function sprite(name, f) {
    const key = name + f;
    if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement('canvas');
    c.width = BW; c.height = BH;
    const x = c.getContext('2d');
    const p = pose(name, f);
    const arm = (sx, sy, hx, hy, back) => {
      limb(x, sx, sy, hx, hy, 3, P.sweaterR);
      limb(x, sx, sy, hx, hy, 1, back ? P.sweaterD : P.sweater);
      x.fillStyle = back ? P.skinD : P.skin;
      x.fillRect(Math.round(hx) - 1, Math.round(hy) + 1, 3, 2);
    };
    const leg = (hx, hy, ax, ay, back) => {
      limb(x, hx, hy, ax, ay, 3, back ? P.jeansD : P.jeans);
      x.fillStyle = P.shoe; x.fillRect(Math.round(ax) - 1, Math.round(ay) + 1, 5, 2);
      x.fillStyle = P.sole; x.fillRect(Math.round(ax) - 1, Math.round(ay) + 3, 5, 1);
    };
    arm(...p.arms.back, true);
    leg(...p.legs.back, true);
    leg(...p.legs.front, false);
    const y0 = 6 - p.lift;
    x.fillStyle = P.sweater; x.fillRect(7, y0, 10, 12 + p.lift);
    x.fillStyle = P.sweaterD; x.fillRect(7, y0, 2, 12 + p.lift); x.fillRect(16, y0 + 1, 1, 11 + p.lift);
    x.clearRect(7, y0, 1, 1); x.clearRect(16, y0, 1, 1);
    x.fillStyle = P.sweaterR; x.fillRect(7, 17, 10, 1); x.fillRect(9, y0, 6, 1);
    x.fillStyle = P.skin; x.fillRect(10, NECK - p.lift, 4, y0 - (NECK - p.lift));
    arm(...p.arms.front, false);
    // Umriss
    const img = x.getImageData(0, 0, BW, BH).data;
    const solid = (a, b) => a >= 0 && b >= 0 && a < BW && b < BH && img[(b * BW + a) * 4 + 3] > 0;
    x.fillStyle = P.outline;
    for (let b = 0; b < BH; b++)
      for (let a = 0; a < BW; a++)
        if (!solid(a, b) && (solid(a - 1, b) || solid(a + 1, b) || solid(a, b - 1) || solid(a, b + 1))) x.fillRect(a, b, 1, 1);
    const s = { c, neckY: NECK - p.lift };
    sprites.set(key, s);
    return s;
  }

  // ---------- Ablauf ----------
  let w = 0, h = 0, S = 1.2, raf = 0, last = 0, visible = false;
  let phase = seen || reduce ? 'idle' : 'wait';
  let t = 0, x = -60, walkF = 0;
  const restX = () => Math.max(70, Math.min(w * 0.26, w / 2 - 160));

  function fit() {
    const r = canvas.getBoundingClientRect();
    const d = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    S = Math.max(1, Math.min(1.45, w / 900));
    if (phase === 'idle') x = restX();
  }

  function draw(name, f) {
    g.clearRect(0, 0, w, h);
    const s = sprite(name, f);
    const feet = h - 1;
    g.imageSmoothingEnabled = false;
    g.drawImage(s.c, x - 12 * S, feet - FEET * S, BW * S, BH * S);
    g.imageSmoothingEnabled = true;
    drawHead(x, feet + (s.neckY + 1.5 - FEET) * S, HEAD_H * S);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t += dt;
    let name = 'idle', f = Math.floor(t * 1.5) % 2, bounce = 0;
    if (phase === 'wait') {
      g.clearRect(0, 0, w, h);
      if (t > 1) { phase = 'walk'; t = 0; }
      raf = requestAnimationFrame(frame);
      return;
    }
    if (phase === 'walk') {
      x += 95 * dt;
      walkF += dt * 9;
      name = 'walk';
      f = Math.floor(walkF) % 4;
      bounce = f % 2 ? -900 : 300;
      if (x >= restX()) {
        x = restX(); phase = 'wave'; t = 0; nudge(0.6);
        try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* egal */ }
      }
    } else if (phase === 'wave') {
      name = 'wave';
      f = Math.floor(t * 5) % 2;
      if (t > 1.6) { phase = 'idle'; t = 0; }
    }
    updateHead(dt, bounce);
    draw(name, f);
    raf = visible ? requestAnimationFrame(frame) : 0;
  }

  const start = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    head.look.x = Math.max(-1, Math.min(1, (e.clientX - r.left - x) / 300));
    head.look.y = Math.max(-1, Math.min(1, (e.clientY - r.bottom + 60) / 300));
  };
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !reduce) start();
  });

  fit();
  if (reduce) {
    // Ohne Bewegung: Figur steht einfach auf dem Band
    const still = () => { fit(); draw('idle', 0); };
    upper.addEventListener('load', still);
    jaw.addEventListener('load', still);
    still();
  } else {
    io.observe(canvas);
    window.addEventListener('pointermove', onMove, { passive: true });
  }
  const ro = new ResizeObserver(() => { fit(); if (reduce) draw('idle', 0); });
  ro.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('pointermove', onMove);
  };
}
