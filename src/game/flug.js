// Minispiel "Jannik hebt ab": gedrückt halten zum Fliegen.
// Der Wackelkopf stammt aus der Brain-Food-Präsentation. Der Pixel-Körper trägt dieselben Sachen wie die Figur der
// Seite (game/rig.js): offenes Overshirt, weißes T-Shirt, graue Hose, weiße Schuhe. Kein Framework, ein Canvas.
// Die Texte und die Übergabe des Highscores kommen von außen, siehe Flug.tsx.
// Vor der ersten Runde kommt die Figur als Energie aus dem Kabel der Seite (game/stage.js) ins Spielfeld.

import { PAL } from './rig';

/**
 * Richtet das Spiel auf den übergebenen Elementen ein.
 * @param {import('./flug').FlugElements} els
 * @param {import('./flug').FlugOptions} opts
 * @returns {import('./flug').FlugGame}
 */
export function initFlug(els, opts) {
  const { stage, canvas, over, titleEl, textEl, startBtn, goLink, mEl, modEl, bestEl } = els;
  let g = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONO = opts.font || '"Fira Code", ui-monospace, monospace';
  const ASSETS = opts.assets || '/assets/game/';

  // Welt: feste Höhe, die Breite folgt dem Bildschirm.
  const H = 440;
  const FLOOR = 392;
  const CEIL = 12;
  const TALL = 104; // Höhe der Figur
  const BOOST = 3.2; // Sekunden Koffein
  const STAND = Math.PI / 2; // Schrittphase, in der beide Füße am Boden stehen
  const C = {
    night: '#0b0f0e', far: '#0d1917', near: '#12241f', win: '#1a332b', ink: '#0a1512', deep: '#07130f',
    em: '#10b981', emD: '#0f5c45', line: '#1f6b54', box: '#141c19', leg: '#ffd2a6', hud: '#f4f7f5',
    tang: '#f58220', tangD: '#c9651a', tangL: '#ffb873', white: '#ffffff',
    shirt: PAL.shirt[0], shirtS: PAL.shirt[1], shirtD: PAL.shirt[2], tee: PAL.tee[0], teeS: PAL.tee[2],
    pants: PAL.pants[0], pantsS: PAL.pantsFar[0], shoe: PAL.shoe[0], shoeS: PAL.sole[0], sole: PAL.sole[1],
    skin: PAL.skin[0], button: '#1b2420', metal: '#8f9b94',
  };
  const ERRORS = ['ERROR 500', '404', 'NULL', 'undefined', 'NaN', 'TODO', 'merge conflict', 'timeout'];

  let W = 960;
  let scale = 1;
  let state = 'ready'; // ready | run | crash | over
  let T = opts.texts();
  let hold = false;
  let flew = false;
  let shown = true;
  let last = 0;
  let time = 0;
  let dist = 0;
  let speed = 0;
  let mods = 0;
  let slots = 0;
  let shield = false;
  let safe = 0;
  let boost = 0;
  let crashT = 0;
  let nextAt = 0;
  let coffeeIn = 0;
  let rocketIn = 0;
  let nearWait = 0;
  let shake = 0;
  let flash = 0;
  let beaten = false;
  let mile = 0;
  let things = [];
  let puffs = [];
  let pops = [];
  let streaks = [];
  let trail = [];
  let best = 0;
  let goal = 0; // Rekord beim Start der Runde, steht als Marke auf der Strecke
  let raf = 0;
  try { best = Number(localStorage.getItem('jh.flug')) || 0; } catch { /* ohne Speicher weiter */ }
  bestEl.textContent = best;
  /** Schreibt einen Wert der Anzeige nur, wenn er sich geändert hat. */
  const put = (el, value) => {
    const text = String(value);
    if (el.textContent !== text) el.textContent = text;
  };

  const p = { x: 120, y: FLOOR, vy: 0, lastVy: 0, run: STAND, spin: 0 };
  const head = {
    upper: new Image(), jaw: new Image(), open: 0, tilt: 0, tv: 0,
    eyes: [{ x: 0, y: 4, vx: 0, vy: 0 }, { x: 0, y: 4, vx: 0, vy: 0 }],
  };
  head.upper.src = `${ASSETS}head_upper.webp`;
  head.jaw.src = `${ASSETS}head_jaw.webp`;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const metres = () => Math.floor(dist / 20);

  // Pixel-Grafik: jedes Zeichen steht für eine Farbe, '.' bleibt leer
  const BUG = [[
    '.a.........a.',
    '..a.......a..',
    '...xxxxxxx...',
    '..xxewxewxx..',
    '.xxxxx.xxxxx.',
    'xxxxxx.xxxxxx',
    '.xxxxx.xxxxx.',
    'x.xxxx.xxxx.x',
    '..x..xxx..x..',
  ], [
    '..a.......a..',
    '..a.......a..',
    '...xxxxxxx...',
    'x.xxewxewxx.x',
    '.xxxxx.xxxxx.',
    '.xxxxx.xxxxx.',
    'xxxxxx.xxxxxx',
    '..xxxx.xxxx..',
    '.x...xxx...x.',
  ]];
  function sprite(rows, map, x, y, px) {
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const colour = map[rows[r][c]];
        if (!colour) continue;
        g.fillStyle = colour;
        g.fillRect(Math.round(x + c * px), Math.round(y + r * px), px, px);
      }
    }
  }

  // ---------- Größe ----------
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    scale = canvas.height / H;
    W = canvas.width / scale;
    p.x = clamp(W * 0.2, 74, 190);
    // Lage der wartenden Figur in CSS-Pixeln: Daran hängt die Sprechblase (Flug.tsx)
    const css = box.height / H;
    stage.style.setProperty('--fig-x', `${(p.x * css).toFixed(1)}px`);
    stage.style.setProperty('--fig-top', `${((FLOOR - 105) * css).toFixed(1)}px`);
    if (state !== 'run' && state !== 'crash') draw();
  }
  const sizeWatch = new ResizeObserver(resize);
  sizeWatch.observe(canvas);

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

  // Sprechrhythmus ohne Ton: Silben unterschiedlicher Länge
  let syl = 0;
  let sylLen = 0.17;
  let sylAmp = 0.7;
  function mouth(dt) {
    syl += dt / sylLen;
    if (syl >= 1) {
      syl -= 1;
      sylLen = 0.11 + Math.random() * 0.15;
      sylAmp = 0.4 + Math.random() * 0.6;
    }
    return Math.sin(syl * Math.PI) * sylAmp;
  }

  function updateHead(dt) {
    const talking = state === 'ready' && fig.t >= 1 && !!opts.talking && opts.talking();
    const want = state === 'crash' ? 1 : (hold || boost > 0) && state === 'run' ? 0.85 : talking ? mouth(dt) * 0.42 : 0;
    head.open += (want - head.open) * (1 - Math.exp(-dt * (want > head.open ? 26 : 12)));
    const ay = (p.vy - p.lastVy) / Math.max(dt, 0.001);
    p.lastVy = p.vy;
    const lean = clamp(p.vy / 1500, -0.3, 0.3);
    head.tv += ((lean - head.tilt) * 150 - head.tv * 7) * dt;
    head.tilt += head.tv * dt;
    const max = EYE_R - PUPIL_R - 4;
    head.eyes.forEach((e, i) => {
      const tx = 0.35 * max * (i ? 1.05 : 0.95);
      const ty = clamp(p.vy / 420, -1, 1) * max * 0.7;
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
      R(ax - 1.5, ay - 1, 5, 2, back ? C.shoeS : C.shoe);
      R(ax - 1.5, ay + 0.5, 5, 0.5, C.sole);
    };
    const swing = Math.sin(p.run);
    const fwd = Math.cos(p.run);
    let a1, a2;
    if (flying) {
      const drag = clamp(p.vy / 300, -1.5, 1.5);
      a1 = [-4, -1.5 - drag];
      a2 = [-1.5, -0.5 - drag * 0.6];
    } else {
      // Der Fuß hebt sich, während er nach vorn schwingt, und steht am Boden, während er nach hinten wandert.
      a1 = [swing * 3.5, -1 - Math.max(0, fwd) * 2.4];
      a2 = [-swing * 3.5, -1 - Math.max(0, -fwd) * 2.4];
    }
    // hinteres Bein, Jetpack, hinterer Arm
    limb(-1, -8, a2[0], a2[1] - 1, 3, C.pantsS);
    shoe(a2[0], a2[1], true);
    R(-10.5, -19, 6, 11, C.ink);
    R(-10, -18.5, 5, 10, C.tang);
    R(-10, -18.5, 5, 1.5, C.tangL);
    R(-10, -11, 5, 2.5, C.tangD);
    R(-9.5, -8.5, 4, 1.5, C.metal);
    // Rumpf: offenes Overshirt, in der Knopfleiste das weiße T-Shirt, oberster Knopf in Emerald
    R(-5, -19.5, 10.5, 12, C.shirtD);
    R(-4, -19.5, 9.5, 11, C.shirt);
    R(1.5, -19.5, 2.5, 11, C.tee);
    R(1.5, -19.5, 0.5, 11, C.teeS);
    R(-5, -9, 6.5, 1.5, C.shirtD);
    R(-5.5, -20.5, 4, 2, C.shirtS);
    R(4, -17, 1, 1, C.em);
    R(4, -14, 1, 1, C.button);
    R(4, -11, 1, 1, C.button);
    // vorderes Bein
    limb(1, -8, a1[0], a1[1] - 1, 3, C.pants);
    shoe(a1[0], a1[1], false);
    // vorderer Arm, schwingt gegen das vordere Bein
    const hand = flying ? [5.5, -15 + Math.sin(time * 9) * 0.5] : [3 - swing * 2.5, -11];
    limb(0.5, -17, hand[0], hand[1], 3, C.shirtD);
    limb(0.5, -17, hand[0], hand[1], 2, C.shirt);
    R(hand[0] - 1, hand[1] - 1, 2.5, 2.5, C.skin);
  }

  function glow(x, y, r, rgb, alpha) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${rgb},${alpha})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function drawFlame(px, py, power) {
    const len = (30 + rand(0, 14)) * power;
    const part = len / 5;
    for (let i = 0; i < 5; i++) {
      const w = 10 - i * 1.8;
      g.fillStyle = [C.white, C.tangL, C.tang, C.tang, C.tangD][i];
      g.fillRect(px - 20 + (10 - w) / 2 + rand(-1, 1), py - 14 + i * part, w, part + 1);
    }
    g.globalCompositeOperation = 'lighter';
    glow(px - 15, py - 4 + len * 0.3, 54 * power, '245,130,32', 0.42);
    g.globalCompositeOperation = 'source-over';
  }

  // ---------- Auftritt aus dem Kabel ----------
  // Die Seite führt ein Kabel bis an den linken Rand des Spielfelds (game/stage.js). Kommt dort die Energie an,
  // setzt sich die Figur aus Pixeln und Code zusammen. Scrollt man zurück, zerfällt sie wieder in den Anschluss.
  // Die Bühne meldet das über data-figure am Spielfeld: "1" = die Figur ist da, "0" = sie steckt noch im Kabel.
  const BEAM = 0.85; // Dauer in Sekunden, wie auf der Bühne
  const PORT = { x: 0, y: FLOOR - 52 }; // Anschluss: linker Rand, Brusthöhe der Figur
  stage.dataset.portY = (PORT.y / H).toFixed(4);
  const wired = !reduce && document.documentElement.classList.contains('wst-on');
  const beamBy = performance.now() + 3500; // meldet sich die Bühne bis dahin nicht, kommt die Figur von allein
  const fig = { t: wired ? 0 : 1, parts: null, told: null }; // t: 0 = im Kabel, 1 = steht im Spielfeld
  function figWanted() {
    if (!wired || state !== 'ready') return true;
    const v = stage.dataset.figure;
    return v ? v === '1' : performance.now() > beamBy;
  }

  // Tastet die stehende Figur in Kästchen ab. Jedes Kästchen wird ein Teilchen (Lage relativ zum Fußpunkt).
  function sampleFigure() {
    if (!head.upper.complete || !head.upper.naturalWidth || !head.jaw.complete) return false;
    const S = 2;
    const box = { w: 72, h: 118, ox: 36, oy: 110 }; // Bild in Welt-Einheiten, Fußpunkt bei (ox, oy)
    const off = document.createElement('canvas');
    off.width = box.w * S;
    off.height = box.h * S;
    const main = g;
    let data = null;
    g = off.getContext('2d', { willReadFrequently: true });
    try {
      g.setTransform(S, 0, 0, S, 0, 0);
      drawBody(box.ox, box.oy, false);
      drawHead(box.ox + 1, box.oy - 37, 68);
      data = g.getImageData(0, 0, off.width, off.height).data;
    } catch { /* ohne Abtastung blendet die Figur nur ein */ }
    g = main;
    if (!data) return false;
    const parts = [];
    for (let y = 1; y < box.h; y += 2) {
      for (let x = 1; x < box.w; x += 2) {
        const i = (y * S * off.width + x * S) * 4;
        if (data[i + 3] < 110) continue;
        const r = Math.random();
        parts.push({
          x: x - box.ox, y: y - box.oy, colour: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
          r, bend: (Math.random() - 0.5) * 2, energy: r < 0.5 ? C.tang : C.em,
          ch: r > 0.9 ? '01{}</>;'[Math.floor(Math.random() * 8)] : '',
        });
      }
    }
    fig.parts = parts;
    return true;
  }

  // t = 0: Die Figur steht als Mosaik da. t = 1: Alles ist im Anschluss verschwunden.
  function drawBeam(t) {
    const reach = Math.hypot(PORT.x - p.x, PORT.y - p.y) + 1;
    g.font = `600 8px ${MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const q of fig.parts) {
      const sx = p.x + q.x;
      const sy = p.y + q.y;
      // Teilchen nahe am Anschluss fliegen zuerst los
      const delay = Math.min(0.5, (Math.hypot(PORT.x - sx, PORT.y - sy) / reach) * 0.34 + q.r * 0.16);
      const lt = (t - delay) / 0.5;
      if (lt >= 1) continue;
      if (lt <= 0) {
        g.fillStyle = q.colour;
        g.fillRect(sx - 1, sy - 1, 2.15, 2.15);
        continue;
      }
      const e = lt * lt;
      const bend = Math.sin(lt * Math.PI) * q.bend * 22;
      const x = sx + (PORT.x - sx) * e + bend * 0.6;
      const y = sy + (PORT.y - sy) * e - Math.abs(bend);
      const size = 2.2 - e;
      g.fillStyle = lt < 0.34 ? q.colour : q.energy;
      g.globalAlpha = lt > 0.85 ? (1 - lt) / 0.15 : 1;
      if (q.ch && lt > 0.3) g.fillText(q.ch, x, y);
      else g.fillRect(x - size / 2, y - size / 2, size, size);
    }
    g.globalAlpha = 1;
    g.textAlign = 'left';
  }

  function drawArrival() {
    if (fig.t <= 0) return;
    const sampled = !!fig.parts || sampleFigure();
    // Lichtschein am Anschluss, solange Teilchen fließen
    g.globalCompositeOperation = 'lighter';
    glow(PORT.x, PORT.y, 72, '245,130,32', 0.5 * Math.sin(fig.t * Math.PI));
    g.globalCompositeOperation = 'source-over';
    // Am Ende des Auftritts wird aus dem Mosaik die fertige Figur
    const solid = sampled ? clamp((fig.t - 0.86) / 0.14, 0, 1) : fig.t;
    if (solid > 0) {
      g.globalAlpha = solid;
      drawFigure();
      g.globalAlpha = 1;
    }
    if (sampled && solid < 1) drawBeam(1 - fig.t);
  }

  function drawPlayer() {
    if (state === 'ready' && fig.t < 1) drawArrival();
    else drawFigure();
  }

  function drawFigure() {
    const flying = p.y < FLOOR - 1;
    const burning = (hold || boost > 0) && state === 'run';
    // Schatten und Feuerschein am Boden
    const high = clamp((FLOOR - p.y) / 280, 0, 1);
    g.fillStyle = `rgba(0,0,0,${0.4 - high * 0.25})`;
    g.beginPath();
    g.ellipse(p.x - 2, FLOOR + 5, 24 - high * 10, 5 - high * 2, 0, 0, Math.PI * 2);
    g.fill();
    if (burning) {
      g.globalCompositeOperation = 'lighter';
      glow(p.x - 15, FLOOR + 2, 70, '245,130,32', 0.3 * (1 - high));
      g.globalCompositeOperation = 'source-over';
    }
    // Nachbilder im Koffeinrausch
    if (boost > 0 && state === 'run') {
      for (let i = 1; i <= 3; i++) {
        const y = trail[trail.length - 1 - i * 3];
        if (y === undefined) continue;
        g.globalAlpha = 0.22 - i * 0.05;
        drawBody(p.x - i * 20, y, true);
        drawHead(p.x + 1 - i * 20, y - 37, 68);
      }
      g.globalAlpha = 1;
    }
    g.save();
    if (state === 'crash' || p.spin) {
      g.translate(p.x, p.y - 44);
      g.rotate(p.spin);
      g.translate(-p.x, -(p.y - 44));
    }
    if (safe > 0 && Math.floor(time * 14) % 2) g.globalAlpha = 0.45;
    if (burning) drawFlame(p.x, p.y, boost > 0 ? 1.7 : 1);
    drawBody(p.x, p.y, flying);
    drawHead(p.x + 1, p.y - 37, 68);
    g.restore();
    if (shield) drawBubble(p.x, p.y - 50);
  }

  // Schild als Pixel-Blase: Stufenrand in Emerald, weißer Glanzpunkt oben links, pulsiert leicht
  const BUBBLE_RX = 50;
  const BUBBLE_RY = 60;
  function drawBubble(cx, cy) {
    const px = 4;
    const k = 1 + (reduce ? 0 : Math.sin(time * 2.6) * 0.04);
    const rx = BUBBLE_RX * k;
    const ry = BUBBLE_RY * k;
    g.globalAlpha = 0.1;
    g.fillStyle = C.em;
    g.beginPath();
    g.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    const bx = Math.round(cx / px) * px;
    const by = Math.round(cy / px) * px;
    for (let y = -ry; y <= ry; y += px) {
      for (let x = -rx; x <= rx; x += px) {
        const d = Math.hypot(x / rx, y / ry);
        if (d > 1) continue;
        let colour = null;
        if (d > 0.95) colour = C.em;
        else if (d > 0.88) colour = C.emD;
        else if (d > 0.7 && Math.round((x + y) / px) % 2 === 0) colour = 'rgba(16,185,129,0.3)';
        if (!colour) continue;
        g.fillStyle = colour;
        g.fillRect(bx + Math.round(x / px) * px - px / 2, by + Math.round(y / px) * px - px / 2, px, px);
      }
    }
    g.fillStyle = C.white;
    g.fillRect(bx - rx * 0.45 - 4, by - ry * 0.5 - 4, 8, 8);
    g.fillRect(bx - rx * 0.3 - 2, by - ry * 0.64 - 2, px, px);
    g.fillRect(bx - rx * 0.6 - 2, by - ry * 0.32 - 2, px, px);
  }
  // Blase platzt in Pixel-Tropfen
  function popBubble(cx, cy) {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const v = rand(140, 260);
      puffs.push({
        x: cx + Math.cos(a) * BUBBLE_RX, y: cy + Math.sin(a) * BUBBLE_RY,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        s: i % 4 ? 4 : 6, life: 0.9, colour: i % 3 ? C.em : C.white,
      });
    }
  }

  // ---------- Welt ----------
  function hash(n) {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  }

  function drawBackdrop() {
    g.fillStyle = C.night;
    g.fillRect(-20, -20, W + 40, H + 40);
    // weiche Farbflecken wie im Seitenhintergrund
    glow(W * 0.14, 30, 330, '16,185,129', 0.2);
    glow(W * 0.88, FLOOR - 30, 300, '245,130,32', 0.11);
    // Funken in der Ferne
    for (let i = 0; i < 46; i++) {
      const span = W + 40;
      const x = (((hash(i) * span - dist * (0.03 + hash(i + 50) * 0.05)) % span) + span) % span - 20;
      const y = CEIL + 8 + hash(i * 7 + 3) * (FLOOR - 150);
      g.globalAlpha = 0.25 + 0.3 * Math.sin(time * (1 + hash(i) * 2) + i);
      g.fillStyle = i % 9 === 0 ? C.tang : i % 3 === 0 ? C.em : C.white;
      g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
    // Häuser, die Fenster sehen aus wie Codezeilen
    for (const [gap, colour, low, high, rate, lit] of [[170, C.far, 90, 250, 0.18, 0.5], [120, C.near, 40, 150, 0.4, 0.8]]) {
      const shift = dist * rate;
      const first = Math.floor(shift / gap);
      for (let i = first - 1; i < first + W / gap + 2; i++) {
        const x = i * gap - shift;
        const h = low + hash(i + gap) * (high - low);
        const w = gap * (0.5 + hash(i * 3 + gap) * 0.35);
        g.fillStyle = colour;
        g.fillRect(x, FLOOR - h, w, h);
        for (let row = 0; row < h - 26; row += 16) {
          const key = hash(i * 31 + row + gap);
          g.globalAlpha = lit;
          g.fillStyle = key > 0.93 ? C.tang : key > 0.72 ? C.em : C.win;
          g.fillRect(x + 8, FLOOR - h + 10 + row, (w - 16) * (0.35 + hash(i * 17 + row) * 0.65), 4);
        }
        g.globalAlpha = 1;
      }
    }
    // Boden
    g.fillStyle = C.deep;
    g.fillRect(-20, FLOOR, W + 40, H - FLOOR + 20);
    g.fillStyle = 'rgba(16,185,129,0.14)';
    g.fillRect(-20, FLOOR - 6, W + 40, 14);
    g.fillStyle = C.em;
    g.fillRect(-20, FLOOR, W + 40, 2);
    const off = dist % 64;
    for (let x = -off - 64; x < W + 20; x += 64) g.fillRect(x, FLOOR + 18, 34, 5);
    g.fillStyle = C.deep;
    g.fillRect(-20, -20, W + 40, CEIL + 16);
    g.fillStyle = C.line;
    g.fillRect(-20, CEIL - 4, W + 40, 2);
  }

  function drawRecordFlag() {
    if (!goal || beaten || state === 'ready') return;
    const x = p.x + goal * 20 - dist;
    if (x < -80 || x > W + 80) return;
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 2;
    g.setLineDash([8, 8]);
    g.beginPath();
    g.moveTo(x, CEIL);
    g.lineTo(x, FLOOR);
    g.stroke();
    g.setLineDash([]);
    g.font = `700 12px ${MONO}`;
    g.textBaseline = 'middle';
    const label = `${T.best} ${goal} m`;
    const w = g.measureText(label).width + 16;
    g.fillStyle = C.tang;
    g.fillRect(x, CEIL + 44, w, 22);
    g.fillStyle = C.ink;
    g.fillText(label, x + 8, CEIL + 56);
  }

  function zapEnds(t) {
    const dx = (Math.cos(t.a) * t.len) / 2;
    const dy = (Math.sin(t.a) * t.len) / 2;
    return [t.x - dx, t.y - dy, t.x + dx, t.y + dy];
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
      g.fillStyle = C.em;
      g.font = `600 13px ${MONO}`;
      g.textBaseline = 'middle';
      for (let row = 0; row < t.rows; row++) g.fillText(t.text[row % t.text.length], t.x + 9, t.y + 26 + row * 30);
    } else if (t.kind === 'bug') {
      // Glitch-Bug: Pixel-Figur mit zwei Bewegungsbildern, verrutscht ab und zu wie ein Bildfehler
      const px = 3.2;
      const rows = BUG[Math.floor(time * 5 + t.ph) % 2];
      const x0 = t.x - (rows[0].length * px) / 2;
      const y0 = t.y - (rows.length * px) / 2;
      if (!reduce && Math.sin(time * 7 + t.ph * 3) > 0.86) {
        sprite(rows, { x: 'rgba(16,185,129,0.85)', a: C.leg, e: C.white, w: C.white }, x0 - 5, y0, px);
        sprite(rows, { x: 'rgba(245,130,32,0.85)', a: C.leg, e: C.white, w: C.white }, x0 + 5, y0 + 2, px);
        g.fillStyle = C.night;
        g.fillRect(x0 - 10, t.y - 1, rows[0].length * px + 20, px);
      } else {
        sprite(rows, { x: C.tang, a: C.leg, e: C.em, w: C.white }, x0, y0, px);
      }
    } else if (t.kind === 'zap') {
      // Merge-Konflikt: zwei Enden, dazwischen knistert es
      const [x1, y1, x2, y2] = zapEnds(t);
      const nx = -(y2 - y1) / t.len;
      const ny = (x2 - x1) / t.len;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [width, colour] of [[9, 'rgba(245,130,32,0.35)'], [4, C.tang], [1.5, C.white]]) {
        g.strokeStyle = colour;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(x1, y1);
        for (let i = 1; i < 7; i++) {
          const k = i / 7;
          const j = Math.sin(time * 40 + i * 2.4 + t.ph) * 6;
          g.lineTo(x1 + (x2 - x1) * k + nx * j, y1 + (y2 - y1) * k + ny * j);
        }
        g.lineTo(x2, y2);
        g.stroke();
      }
      g.font = `700 11px ${MONO}`;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      for (const [x, y, sign] of [[x1, y1, '<<<'], [x2, y2, '>>>']]) {
        g.fillStyle = C.tang;
        g.fillRect(x - 16, y - 10, 32, 20);
        g.fillStyle = C.box;
        g.fillRect(x - 14, y - 8, 28, 16);
        g.fillStyle = C.white;
        g.fillText(sign, x, y + 1);
      }
      g.textAlign = 'left';
    } else if (t.kind === 'rocket') {
      if (t.warn > 0) {
        // Vorwarnung am rechten Rand
        if (Math.floor(time * 9) % 2) return;
        const x = W - 30;
        g.fillStyle = C.tang;
        g.beginPath();
        g.moveTo(x - 18, t.y);
        g.lineTo(x + 2, t.y - 15);
        g.lineTo(x + 2, t.y + 15);
        g.closePath();
        g.fill();
        g.fillStyle = C.ink;
        g.fillRect(x - 5, t.y - 7, 4, 9);
        g.fillRect(x - 5, t.y + 4, 4, 4);
        return;
      }
      g.globalCompositeOperation = 'lighter';
      glow(t.x + 34, t.y, 34, '245,130,32', 0.5);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = C.tangL;
      g.fillRect(t.x + 26, t.y - 4, 12 + rand(0, 14), 8);
      g.fillStyle = C.white;
      g.beginPath();
      g.moveTo(t.x - 36, t.y);
      g.lineTo(t.x - 24, t.y - 10);
      g.lineTo(t.x - 24, t.y + 10);
      g.closePath();
      g.fill();
      g.fillStyle = C.tang;
      g.fillRect(t.x - 24, t.y - 10, 50, 20);
      g.fillStyle = C.ink;
      g.font = `700 9px ${MONO}`;
      g.textBaseline = 'middle';
      g.fillText('DEADLINE', t.x - 21, t.y + 1);
    } else if (t.kind === 'coffee') {
      // Kaffee: kurzer Turbo
      const y = t.y + Math.sin(time * 4 + t.ph) * 4;
      g.globalCompositeOperation = 'lighter';
      glow(t.x, y, 44 + Math.sin(time * 6) * 6, '245,130,32', 0.34);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = C.white;
      g.fillRect(t.x - 11, y - 8, 20, 20);
      g.fillRect(t.x + 9, y - 4, 7, 3);
      g.fillRect(t.x + 13, y - 4, 3, 11);
      g.fillRect(t.x + 9, y + 4, 7, 3);
      g.fillStyle = C.tang;
      g.fillRect(t.x - 11, y - 1, 20, 6);
      g.fillStyle = C.ink;
      g.fillRect(t.x - 9, y - 8, 16, 3);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 2; i++) g.fillRect(t.x - 6 + i * 8 + Math.sin(time * 5 + i * 2) * 2, y - 18 - i * 3, 3, 7);
    } else {
      // Modul zum Einsammeln
      const y = t.y + Math.sin(time * 5 + t.ph) * 3;
      g.fillStyle = t.gold ? C.tang : C.em;
      g.fillRect(t.x - 11, y - 13, 22, 26);
      g.fillStyle = C.white;
      g.fillRect(t.x - 9, y - 11, 18, 22);
      g.fillStyle = t.gold ? C.tang : C.em;
      g.fillRect(t.x - 6, y - 7, 12, 10);
      g.fillStyle = C.ink;
      g.fillRect(t.x - 6, y + 6, 12, 3);
      g.fillStyle = C.night;
      g.fillRect(t.x + 5, y - 13, 6, 4);
    }
  }

  function drawPops() {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    for (const f of pops) {
      g.globalAlpha = clamp(f.life * 2.5, 0, 1);
      g.font = `700 ${f.size}px ${MONO}`;
      g.lineWidth = 5;
      g.strokeStyle = C.ink;
      g.strokeText(f.text, f.x, f.y);
      g.fillStyle = f.colour;
      g.fillText(f.text, f.x, f.y);
    }
    g.globalAlpha = 1;
    g.textAlign = 'left';
  }

  // Im Bild steht nur, was zum Lauf gehört: der Weg zum Schild und das Koffein. Meter, Module und Rekord liegen als
  // Anzeige oben rechts über dem Spielfeld (Flug.tsx, .flug-hud).
  function drawHud() {
    if (state === 'ready') return;
    // Fünf Module ergeben einen Schutzschild
    for (let i = 0; i < 5; i++) {
      const on = shield || i < slots;
      g.fillStyle = on ? (shield ? C.em : C.tang) : C.line;
      g.fillRect(14 + i * 17, CEIL + 12, 13, 20);
      if (!on) {
        g.fillStyle = C.night;
        g.fillRect(16 + i * 17, CEIL + 14, 9, 16);
      }
    }
    if (boost > 0) {
      g.fillStyle = C.line;
      g.fillRect(14, CEIL + 40, 81, 8);
      g.fillStyle = C.tang;
      g.fillRect(14, CEIL + 40, 81 * (boost / BOOST), 8);
    }
  }

  // Solange noch nie gezündet wurde, steht die Bedienung mitten im Bild.
  function drawHint() {
    if (state !== 'run' || flew) return;
    const pulse = 0.5 + 0.5 * Math.sin(time * 6);
    g.font = `700 ${W < 560 ? 15 : 19}px ${MONO}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const w = g.measureText(T.hint).width + 34;
    const x = W / 2;
    const y = CEIL + (W < 560 ? 138 : 120); // schmal: Abstand zur Anzeige oben rechts
    g.fillStyle = 'rgba(10,21,18,0.86)';
    g.fillRect(x - w / 2, y - 22, w, 44);
    g.fillStyle = C.tang;
    g.fillRect(x - w / 2, y + 22, w, 3);
    g.fillStyle = C.white;
    g.fillText(T.hint, x, y + 1);
    g.fillStyle = C.tang;
    g.globalAlpha = 0.5 + pulse * 0.5;
    const ay = y - 44 - pulse * 8;
    g.beginPath();
    g.moveTo(x, ay - 12);
    g.lineTo(x + 12, ay + 4);
    g.lineTo(x - 12, ay + 4);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    g.textAlign = 'left';
  }

  function draw() {
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.imageSmoothingEnabled = true;
    if (shake > 0.3) g.translate(rand(-shake, shake), rand(-shake, shake));
    drawBackdrop();
    g.fillStyle = 'rgba(255,255,255,0.3)';
    for (const s of streaks) g.fillRect(s.x, s.y, s.len, 2);
    drawRecordFlag();
    things.forEach(drawThing);
    puffs.forEach((f) => {
      g.globalAlpha = clamp(f.life, 0, 1);
      g.fillStyle = f.colour;
      g.fillRect(f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    });
    g.globalAlpha = 1;
    drawPlayer();
    drawPops();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    drawHud();
    drawHint();
    if (flash > 0.01) {
      g.fillStyle = `rgba(255,255,255,${flash})`;
      g.fillRect(0, 0, W, H);
    }
  }

  // ---------- Ablauf ----------
  function pop(text, x, y, colour = C.white, size = 16) {
    pops.push({ text, x: clamp(x, 70, W - 70), y, colour, size, life: 1.1 });
  }

  function burst(x, y, colour, n) {
    for (let i = 0; i < n; i++) puffs.push({ x, y, vx: rand(-190, 190), vy: rand(-230, 100), s: rand(4, 9), life: 1, colour });
  }

  function jolt(amount, light = 0) {
    if (reduce) return;
    shake = Math.max(shake, amount);
    flash = Math.max(flash, light);
  }

  function addModules(n) {
    mods += n;
    // Solange der Schild steht, zählen Module nur für die Punkte, nicht für den nächsten Schild
    if (shield) return;
    slots += n;
    if (slots >= 5) {
      slots = 0;
      shield = true;
      pop(T.shield, p.x + 30, p.y - 120, C.white, 18);
      burst(p.x, p.y - 50, C.em, 12);
    }
  }

  function modules(x, y, n, bend) {
    for (let i = 0; i < n; i++) {
      things.push({
        kind: 'mod', x: x + i * 34, ph: i, gold: Math.random() < 0.2,
        y: clamp(y + Math.sin((i / Math.max(1, n - 1)) * Math.PI) * bend, CEIL + 40, FLOOR - 30),
      });
    }
  }

  function errorBox(x, y, h, w, words) {
    things.push({ kind: 'box', x, y, w, h, rows: Math.max(0, Math.floor((h - 14) / 30)), text: words });
  }

  function spawn() {
    const x = W + 70;
    const roll = Math.random();
    const words = [pick(ERRORS), pick(ERRORS), pick(ERRORS), pick(ERRORS)];
    g.font = `600 13px ${MONO}`;
    const w = Math.max(72, ...words.map((t) => g.measureText(t).width + 20));
    let extra = 0;
    let loose = Math.random() < 0.5;

    if (roll < 0.26 || time < 4) {
      const amp = rand(30, 96);
      things.push({ kind: 'bug', x, y: 0, y0: rand(CEIL + 40 + amp, FLOOR - 26 - amp), amp, f: rand(1.3, 2.4), ph: rand(0, 6), r: 15 });
      if (time > 30 && Math.random() < 0.4) {
        const amp2 = rand(30, 80);
        things.push({ kind: 'bug', x: x + 90, y: 0, y0: rand(CEIL + 40 + amp2, FLOOR - 26 - amp2), amp: amp2, f: rand(1.3, 2.4), ph: rand(0, 6), r: 15 });
      }
    } else if (roll < 0.44) {
      const h = 14 + (2 + Math.floor(Math.random() * 4)) * 30;
      errorBox(x, Math.random() < 0.5 ? CEIL : FLOOR - h, h, w, words);
    } else if (roll < 0.56) {
      errorBox(x, rand(CEIL + 40, FLOOR - 90), 44, w, words);
    } else if (roll < 0.78 && time > 8) {
      const len = rand(100, 170);
      const turning = time > 28 && Math.random() < 0.45;
      const a = turning ? rand(0, 3) : pick([0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]);
      const reach = turning ? len / 2 : Math.abs(Math.sin(a)) * len / 2;
      things.push({
        kind: 'zap', x: x + len / 2, y: rand(CEIL + 34 + reach, FLOOR - 34 - reach), len, a,
        spin: turning ? pick([-1, 1]) * rand(1, 1.7) : 0, ph: rand(0, 6),
      });
      extra = len * 0.6;
    } else if (time > 16) {
      // Tor: oben und unten Fehlermeldungen, in der Mitte geht es durch
      const gap = Math.max(170, 230 - time * 0.8);
      const mid = rand(CEIL + 46 + gap / 2, FLOOR - 46 - gap / 2);
      errorBox(x, CEIL, mid - gap / 2 - CEIL, w, words);
      errorBox(x, mid + gap / 2, FLOOR - mid - gap / 2, w, words);
      things[things.length - 1].gate = true;
      modules(x + w / 2 - 34, mid + 26, 3, 0);
      loose = false;
      extra = 110;
    } else {
      const h = 14 + 3 * 30;
      errorBox(x, Math.random() < 0.5 ? CEIL : FLOOR - h, h, w, words);
    }
    if (loose) modules(x + 170, rand(CEIL + 70, FLOOR - 60), 2 + Math.floor(Math.random() * 3), rand(-60, 60));
    return extra;
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const k = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - x1 - dx * k, py - y1 - dy * k);
  }

  /** Trifft die Figur das Ding? Mit pad wird die Figur dicker gerechnet, für "knapp vorbei". */
  function touches(t, pad = 0) {
    const hx = p.x + 1;
    const hy = p.y - 70;
    const hr = 22 + pad;
    if (t.kind === 'box' || t.kind === 'rocket') {
      if (t.kind === 'rocket' && t.warn > 0) return false;
      const r = t.kind === 'box' ? t : { x: t.x - 30, y: t.y - 9, w: 56, h: 18 };
      const nx = clamp(hx, r.x, r.x + r.w);
      const ny = clamp(hy, r.y, r.y + r.h);
      if ((hx - nx) ** 2 + (hy - ny) ** 2 < hr * hr) return true;
      return p.x + 8 + pad > r.x && p.x - 8 - pad < r.x + r.w && p.y - 2 + pad > r.y && p.y - 36 - pad < r.y + r.h;
    }
    if (t.kind === 'zap') {
      const [x1, y1, x2, y2] = zapEnds(t);
      return segDist(hx, hy, x1, y1, x2, y2) < hr + 4 || segDist(p.x, p.y - 19, x1, y1, x2, y2) < 13 + pad;
    }
    const r = (t.kind === 'bug' ? t.r : 24) + pad;
    if ((hx - t.x) ** 2 + (hy - t.y) ** 2 < (22 + r) ** 2) return true;
    return Math.abs(p.x - t.x) < 9 + r && t.y > p.y - 40 - r && t.y < p.y + r - 2;
  }

  const centre = (t) => (t.kind === 'box' ? [t.x + t.w / 2, t.y + t.h / 2] : [t.x, t.y]);

  function crash() {
    state = 'crash';
    crashT = 1;
    p.vy = -380;
    hold = false;
    boost = 0;
    burst(p.x, p.y - 50, C.tang, 22);
    burst(p.x, p.y - 50, C.white, 8);
    jolt(14, 0.45);
    if (navigator.vibrate) navigator.vibrate(70);
  }

  function update(dt) {
    time += dt;
    const widthFactor = clamp(W / 900, 0.62, 1);

    if (state === 'ready') {
      // Die Figur steht und wartet auf den Start
      speed = 0;
      p.run = STAND;
    } else if (state === 'run') {
      const base = (240 + Math.min(330, time * 4.5)) * widthFactor;
      speed = base * (boost > 0 ? 2.1 : 1);
      const wasUp = p.y < FLOOR - 1;
      p.vy += (hold ? -1650 : 1500) * dt;
      p.vy = clamp(p.vy, -470, 600);
      p.y += p.vy * dt;
      if (p.y >= FLOOR) {
        if (wasUp && p.vy > 260) for (let i = 0; i < 6; i++) puffs.push({ x: p.x + rand(-14, 14), y: FLOOR - 2, vx: rand(-90, 40), vy: rand(-70, -10), s: rand(4, 8), life: 0.7, colour: '#3c4a45' });
        p.y = FLOOR;
        p.vy = 0;
      }
      if (p.y < CEIL + TALL) {
        p.y = CEIL + TALL;
        p.vy = Math.max(0, p.vy);
      }
      p.run += dt * (8 + base / 60);
      trail.push(p.y);
      if (trail.length > 12) trail.shift();
      if (safe > 0) safe -= dt;
      if (nearWait > 0) nearWait -= dt;
      if (boost > 0) {
        boost -= dt;
        if (boost <= 0) safe = 0.6;
      }
      if ((hold || boost > 0) && Math.random() < 0.7) {
        puffs.push({ x: p.x - 16, y: p.y - 2, vx: -speed * 0.5 + rand(-30, 30), vy: rand(60, 170), s: rand(5, 10), life: 1, colour: Math.random() < 0.3 ? C.tang : '#51605a' });
      }
      if (!reduce && (boost > 0 || speed > 430) && Math.random() < (boost > 0 ? 0.9 : 0.25)) {
        streaks.push({ x: W + 10, y: rand(CEIL + 10, FLOOR - 10), len: rand(40, 120) });
      }

      nextAt -= speed * dt;
      if (nextAt <= 0) {
        const extra = spawn();
        nextAt = Math.max(250, 430 - time * 2.4) * (0.85 + Math.random() * 0.4) + extra;
      }
      coffeeIn -= dt;
      if (coffeeIn <= 0 && boost <= 0) {
        coffeeIn = rand(15, 22);
        things.push({ kind: 'coffee', x: W + 60, y: rand(CEIL + 80, FLOOR - 70), ph: rand(0, 6) });
      }
      rocketIn -= dt;
      if (rocketIn <= 0) {
        rocketIn = Math.max(4.5, rand(8, 12) - time * 0.04);
        if (boost <= 0 && !things.some((t) => t.gate && t.x > p.x)) things.push({ kind: 'rocket', x: W + 80, y: p.y - 60, warn: 1.2 });
      }
      const m100 = Math.floor(metres() / 100);
      if (m100 > mile) {
        mile = m100;
        pops.push({ text: `${mile * 100} m`, x: W / 2, y: H * 0.36, colour: C.white, size: 34, life: 1.3 });
      }
      if (goal && !beaten && dist > goal * 20) {
        beaten = true;
        stage.classList.add('is-record');
        pops.push({ text: T.newRecord, x: W / 2, y: H * 0.26, colour: C.tang, size: 26, life: 1.8 });
        burst(p.x, p.y - 60, C.tang, 14);
        burst(p.x, p.y - 60, C.em, 14);
        jolt(4, 0.2);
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
      else if (t.kind === 'zap') t.a += t.spin * dt;
      else if (t.kind === 'rocket') {
        if (t.warn > 0) {
          t.warn -= dt;
          t.x = W + 80;
          t.y += (clamp(p.y - 60, CEIL + 20, FLOOR - 20) - t.y) * (1 - Math.exp(-dt * 5));
        } else {
          t.x -= 520 * dt;
        }
      }
    }
    if (state === 'run') {
      for (const t of things) {
        if (t.gone) continue;
        const pickup = t.kind === 'mod' || t.kind === 'coffee';
        if (!pickup && !t.passed && boost <= 0 && safe <= 0) {
          if (!t.near && touches(t, 20)) t.near = true;
          const [cx] = centre(t);
          if (cx + (t.w || t.len || 40) / 2 < p.x - 30) {
            t.passed = true;
            if (t.near && nearWait <= 0) {
              nearWait = 1.4;
              pop(T.near, p.x + 40, p.y - 124, C.tang, 16);
              addModules(1);
            }
          }
        }
        if (!touches(t)) continue;
        if (t.kind === 'mod') {
          t.gone = true;
          burst(t.x, t.y, t.gold ? C.tang : C.em, 6);
          addModules(t.gold ? 2 : 1);
        } else if (t.kind === 'coffee') {
          t.gone = true;
          boost = BOOST;
          pop(T.boost, p.x + 40, p.y - 124, C.tang, 20);
          burst(t.x, t.y, C.white, 12);
          jolt(5, 0.25);
        } else if (boost > 0) {
          t.gone = true;
          burst(...centre(t), C.tang, 16);
          jolt(6);
        } else if (safe <= 0) {
          if (shield) {
            // Treffer kostet den Schild und alle Module: für den nächsten Schild wieder fünf sammeln
            shield = false;
            slots = 0;
            safe = 0.6;
            t.gone = true;
            popBubble(p.x, p.y - 50);
            jolt(8, 0.2);
          } else {
            crash();
          }
        }
      }
    }
    things = things.filter((t) => !t.gone && t.x > -260);
    for (const f of puffs) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.life -= dt * 2.2;
    }
    puffs = puffs.filter((f) => f.life > 0);
    for (const f of pops) {
      f.y -= 26 * dt;
      f.life -= dt;
    }
    pops = pops.filter((f) => f.life > 0);
    for (const s of streaks) s.x -= (speed * 2.2 + 300) * dt;
    streaks = streaks.filter((s) => s.x + s.len > 0);
    shake *= Math.exp(-dt * 9);
    flash *= Math.exp(-dt * 7);
    updateHead(dt);
    if (state === 'run') {
      const m = metres();
      put(mEl, m);
      put(modEl, mods);
      // Ist der Rekord überflogen, zählt er mit
      if (beaten) put(bestEl, m);
    }
  }

  // Takt des Spielfelds: außer Sicht steht alles. Im Bild läuft jedes Bild, solange gespielt wird oder die Figur
  // kommt, geht oder redet. Wartet sie nur auf den Start, reicht ein ruhiger Takt für das Funkeln im Hintergrund.
  const CALM_MS = 110;
  let calm = false, calmTimer = 0;
  function wake() {
    if (calmTimer) { clearTimeout(calmTimer); calmTimer = 0; }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    const raw = (now - last) / 1000 || 0;
    let dt = Math.min(0.033, raw);
    // Im ruhigen Takt liegen die Bilder weiter auseinander: Das Funkeln läuft mit der echten Zeit
    if (calm) time += Math.min(0.3, raw) - dt;
    last = now;
    // kurze Zeitlupe direkt nach dem Treffer
    // Auftritt der Figur: läuft nur, wenn man zusieht. Sonst gilt gleich der Endzustand.
    const live = shown && !document.hidden;
    const want = figWanted();
    fig.t = live ? clamp(fig.t + (want ? dt : -dt) / BEAM, 0, 1) : want ? 1 : 0;
    const waiting = state === 'ready' && fig.t >= 1;
    if (waiting !== fig.told) {
      fig.told = waiting;
      if (opts.onFigure) opts.onFigure(waiting);
    }
    if (state === 'crash' && crashT > 0.72 && !reduce) dt *= 0.35;
    if (live) {
      if (!(reduce && state !== 'run' && state !== 'crash')) update(dt);
      draw();
    }
    calm = false;
    if (!live) return;      // Ruhe, bis das Spielfeld wieder im Bild ist (viewWatch, visibilitychange)
    const quick = state === 'run' || state === 'crash' || fig.t !== (want ? 1 : 0) || head.open > 0.02
      || (state === 'ready' && fig.t >= 1 && !!opts.talking && opts.talking())
      || shake > 0.3 || flash > 0.01 || puffs.length > 0 || pops.length > 0;
    if (quick) raf = requestAnimationFrame(frame);
    else if (!reduce) { calm = true; calmTimer = setTimeout(() => { calmTimer = 0; if (!raf) raf = requestAnimationFrame(frame); }, CALM_MS); }
    // ohne Bewegung: Das Standbild bleibt, bis sich der Zustand ändert (alle 400 ms nachsehen)
    else calmTimer = setTimeout(() => { calmTimer = 0; if (!raf) raf = requestAnimationFrame(frame); }, 400);
  }

  let result = null; // letzte Runde: { m, record, wrote }
  function label() {
    if (!result) return;
    T = opts.texts();
    titleEl.textContent = result.record ? T.record : T.crash;
    textEl.textContent = `${T.verdict(result.m)}${result.wrote ? ` ${T.written}` : ''}`;
  }

  function finish() {
    state = 'over';
    const m = metres();
    mEl.textContent = m;
    const record = m > best;
    stage.classList.toggle('is-record', record);
    if (record) {
      best = m;
      try { localStorage.setItem('jh.flug', String(best)); } catch { /* ohne Speicher weiter */ }
      bestEl.textContent = best;
    }
    T = opts.texts();
    const wrote = record && opts.onRecord(best);
    if (opts.onFinish) opts.onFinish(m);
    result = { m, record, wrote };
    label();
    goLink.hidden = !wrote;
    over.hidden = false;
    stage.classList.remove('is-running');
    startBtn.focus({ preventScroll: true });
  }

  function start() {
    if (state === 'run' || state === 'crash') return;
    T = opts.texts();
    goal = best;
    state = 'run';
    fig.t = 1;
    time = 0;
    dist = 0;
    mods = 0;
    slots = 0;
    shield = false;
    safe = 0;
    boost = 0;
    shake = 0;
    flash = 0;
    beaten = false;
    mile = 0;
    nearWait = 0;
    things = [];
    puffs = [];
    pops = [];
    streaks = [];
    trail = [];
    nextAt = 300;
    coffeeIn = rand(9, 13);
    rocketIn = rand(18, 22);
    hold = false;
    Object.assign(p, { y: FLOOR, vy: 0, lastVy: 0, spin: 0 });
    mEl.textContent = '0';
    modEl.textContent = '0';
    bestEl.textContent = best;
    over.hidden = true;
    stage.classList.remove('is-record');
    stage.classList.add('is-running');
    canvas.focus({ preventScroll: true });
    const r = stage.getBoundingClientRect();
    if (r.top < 64 || r.bottom > innerHeight) stage.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    wake();
  }

  // ---------- Eingabe: gedrückt halten, mit Maus, Finger oder Leertaste ----------
  const release = () => (hold = false);
  const press = () => {
    hold = true;
    flew = true;
  };
  const onPointerDown = (e) => {
    if (state !== 'run') return;
    e.preventDefault();
    press();
  };
  // Langes Drücken soll am Handy weder Text markieren noch ein Menü öffnen.
  const onTouchStart = (e) => {
    if (state === 'run' && e.cancelable) e.preventDefault();
  };
  const block = (e) => e.preventDefault();
  // Vor der ersten Runde startet auch ein Klick ins Spielfeld, sobald die Figur dasteht
  const onCanvasClick = () => {
    if (state === 'ready' && fig.t >= 1) start();
  };
  const onKeyDown = (e) => {
    if (state !== 'run' || (e.code !== 'Space' && e.code !== 'ArrowUp')) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    e.preventDefault();
    press();
  };
  const onKeyUp = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') hold = false;
  };
  startBtn.addEventListener('click', start);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('click', onCanvasClick);
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('contextmenu', block);
  stage.addEventListener('selectstart', block);
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  addEventListener('blur', release);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  const viewWatch = new IntersectionObserver((entries) => {
    shown = entries[0].isIntersecting;
    if (!shown) hold = false;
    else wake();
  });
  viewWatch.observe(stage);
  const onVisible = () => { if (!document.hidden) wake(); };
  document.addEventListener('visibilitychange', onVisible);

  resize();
  raf = requestAnimationFrame(frame);

  const destroy = () => {
    cancelAnimationFrame(raf);
    clearTimeout(calmTimer);
    document.removeEventListener('visibilitychange', onVisible);
    sizeWatch.disconnect();
    viewWatch.disconnect();
    startBtn.removeEventListener('click', start);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('touchstart', onTouchStart);
    canvas.removeEventListener('contextmenu', block);
    stage.removeEventListener('selectstart', block);
    removeEventListener('pointerup', release);
    removeEventListener('pointercancel', release);
    removeEventListener('blur', release);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    delete stage.dataset.portY;
  };
  return { destroy, start, relabel: label };
}
