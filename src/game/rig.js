// Körper der Wackelkopf-Figur als Gliederpuppe aus Vektorformen, dazu Stuhl, Tastatur und Sender im selben Stil.
// Gezeichnet wird in Figur-Einheiten: Ursprung = Fußpunkt, x nach rechts, y nach unten (oben ist negativ).
// Die stehende Figur ist 166 hoch (davon 82 Kopf). Der Kopf sitzt ohne Hals direkt auf dem Rumpf, das Kinn liegt
// vor dem Kragen. Der Aufrufer skaliert das Canvas, dadurch bleibt jede Größe scharf.
// Eine Lichtrichtung (oben links), eine Linienstärke und eine Palette für alle Teile.

const TAU = Math.PI * 2;
const OUT = '#101714';   // Kontur
const LW = 1.1;          // Konturstärke in Figur-Einheiten
// Auch das Minispiel (game/flug.js) kleidet seine Pixel-Figur aus dieser Palette.
export const PAL = {
  shirt: ['#51645a', '#3a4941', '#27322c'],
  shirtFar: ['#3f4f46', '#2e3a33', '#202924'],
  tee: ['#ffffff', '#f4f7f5', '#cfd8d3'],
  pants: ['#727b76', '#555d59', '#3c4340'],
  pantsFar: ['#5c6460', '#454c49', '#313735'],
  skin: ['#f3c29b', '#e3a87b', '#c2875d'],
  skinFar: ['#dba77e', '#c98f66', '#a9744e'],
  shoe: ['#ffffff', '#eef2ef', '#cdd5d0'],
  sole: ['#d5dcd7', '#b9c2bc', '#98a29c'],
  metal: ['#3d4a44', '#27312c', '#171e1b'],
  seat: ['#2f3b35', '#1f2824', '#141a17'],
  emerald: '#10B981',
  tangerine: '#F58220',
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = (cur, goal, rate, dt) => cur + (goal - cur) * (1 - Math.exp(-rate * dt));

// Zwei-Knochen-Gelenk: Schulter/Hüfte (sx, sy), Ziel (tx, ty), Längen a und b. bend = ±1 wählt die Knickrichtung.
function ik(sx, sy, tx, ty, a, b, bend) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1e-4;
  const max = a + b - 0.05, min = Math.abs(a - b) + 0.05;
  const dd = clamp(d, min, max);
  dx *= dd / d; dy *= dd / d; d = dd;
  const base = Math.atan2(dy, dx);
  const ang = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const ea = base + bend * ang;
  return { ex: sx + Math.cos(ea) * a, ey: sy + Math.sin(ea) * a, hx: sx + dx, hy: sy + dy };
}

// Glied zwischen zwei Gelenken: runder Anfang, rundes oder gerades Ende
function limb(g, ax, ay, bx, by, r0, r1, flat) {
  const t = Math.atan2(by - ay, bx - ax), c = Math.cos(t), s = Math.sin(t);
  g.beginPath();
  g.arc(ax, ay, r0, t + Math.PI / 2, t + Math.PI * 1.5);
  if (flat) { g.lineTo(bx + s * r1, by - c * r1); g.lineTo(bx - s * r1, by + c * r1); } else g.arc(bx, by, r1, t - Math.PI / 2, t + Math.PI / 2);
  g.closePath();
}

// Verlauf quer zum Glied, die helle Seite zeigt zum Licht (oben links)
function across(g, ax, ay, bx, by, r, cols) {
  const t = Math.atan2(by - ay, bx - ax);
  let nx = -Math.sin(t), ny = Math.cos(t);
  if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const gr = g.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
  gr.addColorStop(0, cols[0]); gr.addColorStop(0.42, cols[1]); gr.addColorStop(1, cols[2]);
  return gr;
}
function span(g, x0, y0, x1, y1, cols, stops = [0, 0.45, 1]) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((c, i) => gr.addColorStop(stops[i], c));
  return gr;
}

// Mehrere Formen mit einer gemeinsamen Außenkontur: erst alle Konturen, dann alle Flächen
function shapes(g, list) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = OUT; g.lineWidth = LW * 2;
  for (const s of list) { s.path(); g.stroke(); }
  for (const s of list) { s.path(); g.fillStyle = s.fill; g.fill(); }
}
function line(g, pts, color, w) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}
function poly(g, pts) {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
}

// ---------- Schuh (Seitenansicht, Spitze nach rechts), Ursprung = Knöchel, Sohle 8 darunter ----------
function shoe(g, ax, ay, rot, far) {
  g.save();
  g.translate(ax, ay); g.rotate(rot);
  const upper = () => {
    g.beginPath();
    g.moveTo(-5.7, 5.8); g.lineTo(-6, 0.4);
    g.quadraticCurveTo(-6.1, -2.8, -3.2, -2.8);
    g.lineTo(2.4, -2.8);
    g.quadraticCurveTo(4.4, -2.8, 5.7, -1.4);
    g.lineTo(10.4, 1.9);
    g.quadraticCurveTo(13.9, 3.2, 13.9, 5.8);
    g.closePath();
  };
  const sole = () => { g.beginPath(); g.roundRect(-6.5, 5.3, 20.7, 2.9, 1.3); };
  shapes(g, [
    { path: upper, fill: span(g, 0, -3, 0, 6, far ? ['#e3e8e5', '#d2d9d5', '#b4bdb8'] : PAL.shoe) },
    { path: sole, fill: span(g, 0, 5.3, 0, 8.2, PAL.sole) },
  ]);
  line(g, [9.3, 1.4, 10.6, 5.2], 'rgba(16, 23, 20, 0.28)', 0.7);                 // Zehenkappe
  for (let i = 0; i < 3; i++) line(g, [3.4 + i * 1.9, -1.9 + i * 1.25, 5 + i * 1.9, -0.2 + i * 1.25], 'rgba(16, 23, 20, 0.34)', 0.75); // Schnürung
  line(g, [-6.2, 5.3, 14, 5.3], 'rgba(16, 23, 20, 0.35)', 0.6);
  g.fillStyle = PAL.emerald; g.beginPath(); g.roundRect(-6.1, -1.6, 1.5, 3, 0.5); g.fill();  // Fersenlasche
  g.restore();
}

// ---------- Hosenbein: Oberschenkel und Unterschenkel, unten gerade abgeschlossen ----------
function leg(g, hx, hy, kx, ky, ax, ay, far, seated) {
  const cols = far ? PAL.pantsFar : PAL.pants;
  const r = seated ? [7.6, 7, 6.9, 6] : [7.1, 6.5, 6.5, 5.7];
  shapes(g, [
    { path: () => limb(g, hx, hy, kx, ky, r[0], r[1]), fill: across(g, hx, hy, kx, ky, r[0], cols) },
    { path: () => limb(g, kx, ky, ax, ay + 1.4, r[2], r[3], true), fill: across(g, kx, ky, ax, ay, r[2], cols) },
  ]);
  // Bügelfalte
  const t = Math.atan2(ay - ky, ax - kx), nx = -Math.sin(t), ny = Math.cos(t);
  line(g, [kx + nx * 1.4, ky + ny * 1.4, ax + nx * 1.2, ay + ny * 1.2 + 0.6], 'rgba(244, 247, 245, 0.16)', 0.7);
  line(g, [ax - 5.2 * Math.abs(ny) - 0.2, ay - 0.4, ax + 5.2 * Math.abs(ny) + 0.2, ay - 0.4], 'rgba(16, 23, 20, 0.3)', 0.6); // Saum
}

// ---------- Hand ----------
// kind: 'rest' (locker), 'open' (winkt), 'type' (Finger auf den Tasten, press = 0…1 je Finger),
//       'fist' (Faust von vorn, klopft an eine Scheibe)
function hand(g, wx, wy, dir, kind, far, opts = {}) {
  const cols = far ? PAL.skinFar : PAL.skin;
  const c = Math.cos(dir), s = Math.sin(dir);
  const at = (f, side) => [wx + c * f - s * side, wy + s * f + c * side];
  const list = [];
  const [p0x, p0y] = at(0.6, 0), [p1x, p1y] = at(kind === 'open' ? 4.8 : kind === 'fist' ? 4.4 : 5.6, 0);
  let over = null;      // liegt vor den anderen Teilen und bekommt eine eigene Kontur
  if (kind === 'fist') {
    // Knöchelreihe oben, der Daumen liegt quer davor
    for (let i = 0; i < 4; i++) {
      const [bx, by] = at(5.9, (i - 1.5) * 2.25);
      list.push({ path: () => { g.beginPath(); g.arc(bx, by, 1.8, 0, TAU); }, fill: cols[i % 2 ? 1 : 0] });
    }
    const side = opts.thumb || 1, [tx, ty] = at(2.2, side * 3.4), [ux, uy] = at(3.5, -side * 1.3);
    over = { path: () => limb(g, tx, ty, ux, uy, 1.75, 1.55), fill: cols[1] };
  } else if (kind === 'open') {
    for (let i = 0; i < 4; i++) {
      const a = dir + (i - 1.5) * 0.24 + (opts.spread || 0) * (i - 1.5) * 0.06;
      const [bx, by] = at(5.2, (i - 1.5) * 2.1);
      list.push({ path: () => limb(g, bx, by, bx + Math.cos(a) * 5.4, by + Math.sin(a) * 5.4, 1.5, 1.35), fill: cols[0] });
    }
    const side = opts.thumb || 1, [tx, ty] = at(2.4, side * 3.6), ta = dir + side * 0.95;
    list.push({ path: () => limb(g, tx, ty, tx + Math.cos(ta) * 4.2, ty + Math.sin(ta) * 4.2, 1.7, 1.5), fill: cols[1] });
  } else if (kind === 'type') {
    const press = opts.press || [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = at(4.4 + i * 0.7, (i - 1.5) * 1.3);
      const a = dir + 0.75 - i * 0.1, len = 3 + press[i] * 1.4;
      list.push({ path: () => limb(g, bx, by, bx + Math.cos(a) * len, by + Math.sin(a) * len, 1.2, 1.05), fill: cols[i % 2 ? 1 : 0] });
    }
  } else {
    const side = opts.thumb || 1, [tx, ty] = at(2.6, side * 3), ta = dir + side * 0.5;
    list.push({ path: () => limb(g, tx, ty, tx + Math.cos(ta) * 3.4, ty + Math.sin(ta) * 3.4, 1.7, 1.5), fill: cols[1] });
  }
  list.unshift({ path: () => limb(g, p0x, p0y, p1x, p1y, 4.2, kind === 'open' ? 4.4 : kind === 'fist' ? 4.7 : 3.8), fill: across(g, p0x, p0y, p1x, p1y, 4.3, cols) });
  shapes(g, list);
  if (over) shapes(g, [over]);
  if (kind === 'rest') {
    const [ax, ay] = at(6.6, -1.2), [bx, by] = at(8.6, -1.3), [cx, cy] = at(6.8, 1.2), [dx, dy] = at(8.8, 1.1);
    line(g, [ax, ay, bx, by], 'rgba(120, 70, 40, 0.4)', 0.6);
    line(g, [cx, cy, dx, dy], 'rgba(120, 70, 40, 0.4)', 0.6);
  }
}

// ---------- Ärmel: Oberarm, Unterarm, Manschette; die Hand schaut vorn heraus ----------
const sleeve = (g, sx, sy, ex, ey, wx, wy, cols) => [
  { path: () => limb(g, sx, sy, ex, ey, 7.3, 6.4), fill: across(g, sx, sy, ex, ey, 7.3, cols) },
  { path: () => limb(g, ex, ey, wx, wy, 6.4, 5.6, true), fill: across(g, ex, ey, wx, wy, 6.4, cols) },
];
// opts.joint: Radius um die Schulter, in dem der Ärmel nicht noch einmal gezeichnet wird. Dort gilt der gemeinsame
// Umriss von Rumpf und Ärmel, die Schulter geht ohne Naht in den Arm über.
function arm(g, sx, sy, ex, ey, wx, wy, far, kind, opts) {
  const cols = far ? PAL.shirtFar : PAL.shirt;
  const dir = Math.atan2(wy - ey, wx - ex), c = Math.cos(dir), s = Math.sin(dir);
  const grow = (opts && opts.scale) || 1;      // Faust kommt beim Klopfen auf die Scheibe zu
  if (grow !== 1) { g.save(); g.translate(wx, wy); g.scale(grow, grow); g.translate(-wx, -wy); }
  hand(g, wx, wy, dir, kind, far, opts);
  if (grow !== 1) g.restore();
  const joint = (opts && opts.joint) || 0;
  if (joint) {
    g.save();
    g.beginPath(); g.rect(sx - 200, sy - 200, 400, 400); g.arc(sx, sy, joint, 0, TAU, true);
    g.clip('evenodd');
  }
  shapes(g, sleeve(g, sx, sy, ex, ey, wx, wy, cols));
  if (joint) g.restore();
  // Manschette und Falten am Ellbogen
  const cx = wx - c * 3.6, cy = wy - s * 3.6;
  line(g, [cx + s * 5.4, cy - c * 5.4, cx - s * 5.4, cy + c * 5.4], 'rgba(16, 23, 20, 0.55)', 0.75);
  g.fillStyle = 'rgba(244, 247, 245, 0.5)'; g.beginPath(); g.arc(wx - c * 1.8 + s * 2.6, wy - s * 1.8 - c * 2.6, 0.55, 0, TAU); g.fill();
  const bend = Math.atan2(ey - sy, ex - sx), mid = (bend + dir) / 2 + Math.PI / 2;
  line(g, [ex + Math.cos(mid) * 1.5, ey + Math.sin(mid) * 1.5, ex + Math.cos(mid) * 5.2, ey + Math.sin(mid) * 5.2], 'rgba(16, 23, 20, 0.3)', 0.8);
}

// Kleine Dinge am Hemd
function button(g, x, y, color) {
  g.fillStyle = OUT; g.beginPath(); g.arc(x, y, 1.25, 0, TAU); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(x, y, 0.85, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255, 255, 255, 0.45)'; g.beginPath(); g.arc(x - 0.3, y - 0.3, 0.3, 0, TAU); g.fill();
}
function pocket(g, x, y, w, h) {
  g.fillStyle = 'rgba(16, 23, 20, 0.14)';
  g.beginPath(); g.roundRect(x, y, w, h, [0, 0, 2, 2]); g.fill();
  g.strokeStyle = 'rgba(16, 23, 20, 0.5)'; g.lineWidth = 0.7; g.stroke();
  poly(g, [x - 0.5, y - 0.6, x + w + 0.5, y - 0.6, x + w + 0.5, y + 3.4, x + w / 2, y + 5.4, x - 0.5, y + 3.4]);
  g.fillStyle = 'rgba(81, 100, 90, 0.9)'; g.fill();
  g.strokeStyle = 'rgba(16, 23, 20, 0.6)'; g.lineWidth = 0.7; g.stroke();
}
function collarLeaf(g, pts, cols) {
  g.save(); g.translate(0.5, 1.3); poly(g, pts); g.fillStyle = 'rgba(0, 0, 0, 0.28)'; g.fill(); g.restore();
  poly(g, pts);
  g.lineJoin = 'round'; g.strokeStyle = OUT; g.lineWidth = LW * 2; g.stroke();
  g.fillStyle = span(g, pts[2], pts[3], pts[6], pts[7], cols); g.fill();
}

export function createRig() {
  // hit = 0…1 Schlag der klopfenden Faust, fist = ihre Lage relativ zum Fußpunkt (für die Ringe auf der Scheibe)
  const st = { t: 0, walk: 0, wave: 0, type: 0, gest: 0, phase: 0, knock: 0, kph: 0, hit: 0, fist: { x: 0, y: 0 }, still: false };

  /** Zustand weich nachführen. speed = Laufgeschwindigkeit in Figur-Einheiten je Sekunde. */
  function update(dt, { walking = false, waving = false, knocking = false, typing = false, talking = false, speed = 0, still = false } = {}) {
    st.still = still;
    if (still) { st.walk = walking ? 1 : 0; st.wave = waving ? 1 : 0; st.type = 0; st.gest = 0; st.knock = 0; st.hit = 0; return; }
    st.t += dt;
    // Klopfen: Arm heben, dann drei, vier Schläge
    if (knocking && st.knock < 0.05) st.kph = -Math.PI;
    st.knock = ease(st.knock, knocking ? 1 : 0, 10, dt);
    if (st.knock > 0.02) st.kph += dt * 17;
    st.hit = Math.max(0, Math.sin(st.kph)) * st.knock;
    st.walk = ease(st.walk, walking ? 1 : 0, 9, dt);
    st.wave = ease(st.wave, waving ? 1 : 0, 9, dt);
    st.type = ease(st.type, typing ? 1 : 0, 10, dt);
    // Beim Reden hebt sich die Hand ab und zu von der Tastatur
    const want = talking && !typing ? clamp(Math.sin(st.t * 0.9) * 2 + 0.6, 0, 1) : 0;
    st.gest = ease(st.gest, want, 5, dt);
    if (walking) st.phase += (speed / 16) * dt;       // 16 Einheiten je Schritt
    else st.phase = ease(st.phase, Math.round(st.phase / Math.PI) * Math.PI, 8, dt);
  }

  // ---------- stehend, gehend, winkend (Körper von vorn, Beine laufen nach rechts) ----------
  function stand(g) {
    const { t, walk, wave, phase, knock, hit } = st;
    const br = Math.sin(t * 1.7) * 0.5, sh = -br * 0.55;
    const sway = Math.sin(t * 0.8) * 0.5 * (1 - walk);
    const bob = (1.7 - Math.abs(Math.sin(phase)) * 1.5) * walk;
    const lean = 0.04 * walk;
    const hipY = -38 + bob, hipX = sway * 0.5;

    // Beine: links zuerst (hinten), dann rechts
    for (const side of [-1, 1]) {
      const ph = phase + (side < 0 ? Math.PI : 0), sn = Math.sin(ph);
      const hx = hipX + side * lerp(6.9, 2.4, walk);
      const fx = hx - Math.cos(ph) * 8.5 * walk;
      const fy = -8 - Math.max(0, sn) * 4.6 * walk;
      const k = ik(hx, hipY, fx, fy, 15, 15, -1);
      const u = (((ph % TAU) + TAU) % TAU) / Math.PI;
      const rot = walk * (sn > 0 ? lerp(0.42, -0.26, u) : 0);
      shoe(g, k.hx, k.hy, rot, side < 0 && walk > 0.5);
      leg(g, hx, hipY, k.ex, k.ey, k.hx, k.hy, side < 0 && walk > 0.5, false);
    }

    g.save();
    g.translate(hipX, bob);
    g.translate(0, -38); g.rotate(lean); g.translate(0, 38);

    // Schatten des Hemds auf der Hose
    g.fillStyle = span(g, 0, -35, 0, -27, ['rgba(0, 0, 0, 0.38)', 'rgba(0, 0, 0, 0.12)', 'rgba(0, 0, 0, 0)']);
    g.fillRect(-14, -35, 28, 8);

    // Arme vorab: Rumpf und Ärmel bekommen einen gemeinsamen Umriss, die Schulter geht ohne Naht in den Arm über
    const arms = [-1, 1].map((side) => {
      const sx = side * 20.8, sy = -82 + sh;
      const ph = phase + (side < 0 ? 0 : Math.PI);
      let hx = sx + side * 1.2 - Math.cos(ph) * 7.5 * walk + Math.sin(t * 0.8 + side) * 0.6 * (1 - walk);
      let hy = sy + 37.3 - Math.abs(Math.cos(ph)) * 1.6 * walk;
      let kind = 'rest';
      if (side > 0 && wave > 0.01) {
        hx = lerp(hx, sx + 19 + Math.sin(t * 10) * 5, wave);
        hy = lerp(hy, sy - 11.5 + Math.abs(Math.sin(t * 10)) * 1.6, wave);
        if (wave > 0.5) kind = 'open';
      }
      const k = ik(sx, sy, hx, hy, 20, 17.6, side > 0 && wave > 0.2 ? 1 : side);
      let ex = k.ex, ey = k.ey, wx = k.hx, wy = k.hy, scale = 1;
      if (side > 0 && knock > 0.01) {
        // Faust neben dem Gesicht, Unterarm senkrecht. Der Oberarm zeigt zum Betrachter und wirkt deshalb kürzer.
        const w = knock * knock * (3 - 2 * knock);
        ex = lerp(ex, sx + 9.5, w); ey = lerp(ey, sy + 9 - hit * 0.8, w);
        wx = lerp(wx, sx + 11 - hit * 0.5, w); wy = lerp(wy, sy - 9 - hit * 2.4, w);
        if (knock > 0.5) { kind = 'fist'; scale = 1 + hit * 0.14; }
        const dir = Math.atan2(wy - ey, wx - ex);
        st.fist.x = hipX + wx + Math.cos(dir) * 4.6; st.fist.y = bob + wy + Math.sin(dir) * 4.6;
      }
      return { side, sx, sy, ex, ey, wx, wy, kind, scale };
    });

    // Rumpf: kein Hals, die Schultern fallen direkt unter dem Kopf ab
    const body = () => {
      g.beginPath();
      g.moveTo(-7, -90.5 + sh);
      g.bezierCurveTo(-13, -90.5 + sh, -19.5, -89 + sh, -22.6, -83 + sh);
      g.lineTo(-25.6, -41);
      g.quadraticCurveTo(-25.8, -33.8, -19.5, -33.8);
      g.lineTo(19.5, -33.8);
      g.quadraticCurveTo(25.8, -33.8, 25.6, -41);
      g.lineTo(22.6, -83 + sh);
      g.bezierCurveTo(19.5, -89 + sh, 13, -90.5 + sh, 7, -90.5 + sh);
      g.closePath();
    };
    shapes(g, [
      { path: body, fill: span(g, -27, -80, 27, -50, PAL.shirt) },
      ...arms.flatMap((a) => sleeve(g, a.sx, a.sy, a.ex, a.ey, a.wx, a.wy, PAL.shirt)),
    ]);
    // T-Shirt in der offenen Knopfleiste
    const tee = () => {
      g.beginPath();
      g.moveTo(-5.8, -90.4 + sh); g.quadraticCurveTo(0, -84.6 + sh, 5.8, -90.4 + sh);
      g.lineTo(6, -34.4); g.lineTo(-6, -34.4); g.closePath();
    };
    tee(); g.fillStyle = span(g, -6, 0, 6, 0, [PAL.tee[2], PAL.tee[0], '#e3e9e5'], [0, 0.34, 1]); g.fill();
    g.save(); tee(); g.clip();
    g.fillStyle = span(g, 0, -90 + sh, 0, -74, ['rgba(16, 23, 20, 0.34)', 'rgba(16, 23, 20, 0.08)', 'rgba(16, 23, 20, 0)']); g.fillRect(-7, -92, 14, 20);
    g.restore();
    g.strokeStyle = 'rgba(16, 23, 20, 0.28)'; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(-5.4, -88.9 + sh); g.quadraticCurveTo(0, -83.4 + sh, 5.4, -88.9 + sh); g.stroke();
    line(g, [-5.9, -86 + sh, -6, -34.4], OUT, LW);
    line(g, [5.9, -86 + sh, 6, -34.4], OUT, LW);
    line(g, [9.6, -80, 9.8, -35], 'rgba(16, 23, 20, 0.3)', 0.6);
    line(g, [-23.4, -37.2, 23.4, -37.2], 'rgba(16, 23, 20, 0.22)', 0.6);
    pocket(g, -15.4, -74, 8.6, 10.5);
    button(g, 7.8, -74, PAL.emerald); button(g, 7.9, -61, '#1b2420'); button(g, 8, -48, '#1b2420');

    // Arme: ab der Achsel mit eigener Kontur
    for (const a of arms) {
      arm(g, a.sx, a.sy, a.ex, a.ey, a.wx, a.wy, false, a.kind, { thumb: -a.side, spread: Math.sin(t * 10), scale: a.scale, joint: 8.7 });
    }

    // Kragen: liegt direkt unter dem Kinn
    collarLeaf(g, [-6, -91.3 + sh, -16.2, -88.6 + sh, -11.2, -77.4 + sh, -5.4, -83.6 + sh], PAL.shirt);
    collarLeaf(g, [6, -91.3 + sh, 16.2, -88.6 + sh, 11.2, -77.4 + sh, 5.4, -83.6 + sh], [PAL.shirt[1], PAL.shirt[1], PAL.shirt[2]]);
    g.restore();

    // Kinn-Anker im äußeren Koordinatensystem
    const cx = 0, cy = RIG.chin.stand + sh, c = Math.cos(lean), s = Math.sin(lean);
    return { x: hipX + cx * c - (cy + 38) * s, y: bob - 38 + cx * s + (cy + 38) * c };
  }

  // ---------- sitzend am Schreibtisch (Dreiviertelansicht, Blick nach rechts), tippt oder gestikuliert ----------
  function sit(g) {
    const { t, type, gest } = st;
    const br = Math.sin(t * 1.6) * 0.5, sh = -br * 0.5;
    const lean = 0.035 * type - 0.01 * gest;
    const tap = type * Math.max(0, Math.sin(t * 5.2)) * 0.9;

    // hinteres Bein, vorderes Bein
    shoe(g, 27.2, -8.5, 0, true);
    leg(g, -5, -38, 26.2, -38.6, 27.2, -8.5, true, true);
    shoe(g, 18.4, -8.4 - tap * 0.6, -tap * 0.16, false);
    leg(g, -9, -36.4, 18.2, -36.8, 18.4, -8.4 - tap * 0.3, false, true);

    g.save();
    g.translate(-9, -36.4); g.rotate(lean); g.translate(9, 36.4);

    // Hände: Ruhelage auf der Tastatur, beim Tippen wandern und hüpfen sie, beim Reden hebt sich die vordere
    const beat = (h) => {
      const a = t * 15 + h * 2.4, env = 0.55 + 0.45 * Math.sin(t * 2.1 + h * 1.9);
      return { lift: Math.max(0, Math.sin(a)) * 1.7 * env * type, drift: Math.sin(t * 1.7 + h * 2.2) * 2.4 * type };
    };
    const press = (h) => [0, 1, 2, 3].map((i) => (type > 0.05 ? clamp(Math.sin(t * 15 + h * 2.4 + i * 1.5) * 1.6, 0, 1) : 0.25));
    const b0 = beat(0), b1 = beat(1);

    // hinterer Arm
    {
      const sx = 6.5, sy = -79.5 + sh, wx = 27.5 + b1.drift, wy = -62.2 - b1.lift;
      const k = ik(sx, sy, wx, wy, 19.5, 18.5, 1);
      arm(g, sx, sy, k.ex, k.ey, k.hx, k.hy, true, 'type', { press: press(1) });
    }

    // vorderer Arm vorab: Rumpf und Ärmel bekommen einen gemeinsamen Umriss
    const near = { sx: -10.5, sy: -78.5 + sh, kind: 'type' };
    {
      let wx = 14.5 + b0.drift, wy = -60.8 - b0.lift;
      if (gest > 0.01) {
        wx = lerp(wx, 21 + Math.sin(t * 3.1) * 2.2, gest);
        wy = lerp(wy, -72 + Math.cos(t * 3.1) * 1.6, gest);
        if (gest > 0.45) near.kind = 'open';
      }
      const k = ik(near.sx, near.sy, wx, wy, 19.5, 18.5, 1);
      near.ex = k.ex; near.ey = k.ey; near.wx = k.hx; near.wy = k.hy;
    }

    // Rumpf: kein Hals, gerader Rücken, die hintere Schulter fällt unter dem Kopf ab
    const body = () => {
      g.beginPath();
      g.moveTo(-9, -90 + sh);
      g.bezierCurveTo(-14.5, -90 + sh, -19.6, -87.5 + sh, -21.8, -81 + sh);
      g.bezierCurveTo(-23, -70, -20.2, -58, -21.2, -46);
      g.quadraticCurveTo(-22.6, -33, -15.6, -33.2);
      g.lineTo(9.4, -37.8);
      g.quadraticCurveTo(15.8, -38.8, 15.6, -46);
      g.bezierCurveTo(15.2, -58, 16.4, -68, 15.6, -77 + sh);
      g.bezierCurveTo(14.8, -84.5 + sh, 10.6, -90 + sh, 5, -90 + sh);
      g.closePath();
    };
    shapes(g, [
      { path: body, fill: span(g, -24, -82, 17, -48, PAL.shirt) },
      ...sleeve(g, near.sx, near.sy, near.ex, near.ey, near.wx, near.wy, PAL.shirt),
    ]);
    const tee = () => {
      g.beginPath();
      g.moveTo(-1.6, -90 + sh); g.quadraticCurveTo(3.2, -84.6 + sh, 7.8, -90 + sh);
      g.lineTo(9.8, -37.8); g.lineTo(0.2, -36.2); g.closePath();
    };
    tee(); g.fillStyle = span(g, -1, 0, 10, 0, [PAL.tee[2], PAL.tee[0], '#e3e9e5'], [0, 0.34, 1]); g.fill();
    g.save(); tee(); g.clip();
    g.fillStyle = span(g, 0, -90 + sh, 0, -74, ['rgba(16, 23, 20, 0.34)', 'rgba(16, 23, 20, 0.08)', 'rgba(16, 23, 20, 0)']); g.fillRect(-3, -92, 14, 20);
    g.restore();
    line(g, [-1.5, -86 + sh, 0.2, -36.2], OUT, LW);
    line(g, [7.9, -86.4 + sh, 9.8, -37.8], OUT, LW);
    line(g, [-19.6, -36.4, 14, -41.6], 'rgba(16, 23, 20, 0.22)', 0.6);
    line(g, [-16.4, -56, -13.4, -44], 'rgba(16, 23, 20, 0.2)', 1.2);
    button(g, 12.1, -74, PAL.emerald); button(g, 12.3, -61, '#1b2420'); button(g, 12.3, -48, '#1b2420');

    // vorderer Arm: ab der Achsel mit eigener Kontur
    arm(g, near.sx, near.sy, near.ex, near.ey, near.wx, near.wy, false, near.kind, { press: press(0), thumb: -1, spread: Math.sin(t * 3.1), joint: 8.7 });

    // Kragen: liegt direkt unter dem Kinn
    collarLeaf(g, [-1.2, -91.3 + sh, -12.4, -88.8 + sh, -7.6, -77.4 + sh, -0.8, -83.8 + sh], PAL.shirt);
    collarLeaf(g, [7.4, -91.3 + sh, 14, -89.2 + sh, 12, -80 + sh, 7.8, -84.8 + sh], [PAL.shirt[1], PAL.shirt[1], PAL.shirt[2]]);
    g.restore();

    const cx = 0.6, cy = RIG.chin.sit + sh, c = Math.cos(lean), s = Math.sin(lean);
    return { x: -9 + (cx + 9) * c - (cy + 36.4) * s, y: -36.4 + (cx + 9) * s + (cy + 36.4) * c };
  }

  // ---------- Schreibtischstuhl (hinter der Figur), dip = Einfedern in Figur-Einheiten ----------
  function chair(g, dip = 0) {
    // Fußkreuz mit Rollen
    const hub = [-12, -8];
    const feet = [[-36, -3.5, 0], [10, -4.5, 0], [-12, -7.5, 0], [-28, 4.5, 1], [0, 5.5, 1]];
    for (const [fx, fy, near] of feet) {
      if (near) continue;
      shapes(g, [{ path: () => limb(g, hub[0], hub[1], fx, fy - 2.6, 2, 1.5), fill: PAL.metal[2] }]);
      g.fillStyle = OUT; g.beginPath(); g.arc(fx, fy, 2.7, 0, TAU); g.fill();
      g.fillStyle = PAL.metal[1]; g.beginPath(); g.arc(fx, fy, 1.7, 0, TAU); g.fill();
    }
    // Gasfeder
    g.beginPath(); g.roundRect(-14.2, -23.5 + dip, 4.4, 15.5 - dip, 1);
    g.strokeStyle = OUT; g.lineWidth = LW * 2; g.stroke();
    g.fillStyle = span(g, -14.2, 0, -9.8, 0, ['#6b7872', '#3d4a44', '#222b27']); g.fill();
    g.beginPath(); g.roundRect(-15.4, -15.5 + dip * 0.5, 6.8, 8 - dip * 0.5, 1.4);
    g.strokeStyle = OUT; g.lineWidth = LW * 2; g.stroke();
    g.fillStyle = span(g, -15.4, 0, -8.6, 0, PAL.metal); g.fill();
    for (const [fx, fy, near] of feet) {
      if (!near) continue;
      shapes(g, [{ path: () => limb(g, hub[0], hub[1], fx, fy - 2.6, 2.2, 1.7), fill: across(g, hub[0], hub[1], fx, fy, 2.2, PAL.metal) }]);
      g.fillStyle = OUT; g.beginPath(); g.arc(fx, fy, 3, 0, TAU); g.fill();
      g.fillStyle = PAL.metal[0]; g.beginPath(); g.arc(fx, fy, 1.9, 0, TAU); g.fill();
      g.fillStyle = 'rgba(244, 247, 245, 0.25)'; g.beginPath(); g.arc(fx - 0.6, fy - 0.6, 0.6, 0, TAU); g.fill();
    }
    g.save();
    g.translate(0, dip);
    // Lehnenträger
    shapes(g, [{ path: () => limb(g, -22, -25.6, -33.5, -41, 2.2, 2), fill: PAL.metal[1] }]);
    // Rückenlehne
    const back = () => {
      g.beginPath();
      g.moveTo(-29, -40);
      g.bezierCurveTo(-27.5, -58, -30, -80, -33.5, -93);
      g.bezierCurveTo(-35, -98, -42.5, -97.5, -43, -91.5);
      g.bezierCurveTo(-43.5, -74, -41, -54, -37.5, -40);
      g.bezierCurveTo(-36.5, -36.5, -29.5, -36.5, -29, -40);
      g.closePath();
    };
    shapes(g, [{ path: back, fill: span(g, -44, -70, -28, -66, PAL.seat) }]);
    g.strokeStyle = PAL.emerald; g.lineWidth = 1.1; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-40.6, -90); g.quadraticCurveTo(-38, -93.4, -35.2, -90.6); g.stroke();
    line(g, [-39.4, -84, -36.4, -46], 'rgba(244, 247, 245, 0.07)', 1.6);
    // Sitzfläche
    const seat = () => { g.beginPath(); g.roundRect(-32, -29.6, 42, 7.4, [3.4, 3.8, 3.2, 3.2]); };
    shapes(g, [{ path: seat, fill: span(g, 0, -29.6, 0, -22.2, PAL.seat) }]);
    line(g, [-29.5, -28.4, 7.5, -28.4], 'rgba(244, 247, 245, 0.16)', 0.7);
    g.restore();
  }

  // ---------- Tastatur auf dem Tisch (Tischplatte bei y = −50) ----------
  function keyboard(g) {
    const top = [17.4, -57.6, 53, -57.6, 49.6, -51.9, 13.4, -51.9];
    const front = [13.4, -51.9, 49.6, -51.9, 49.6, -50, 13.4, -50];
    const side = [49.6, -51.9, 53, -57.6, 53, -55.8, 49.6, -50];
    shapes(g, [
      { path: () => poly(g, top), fill: span(g, 13, -58, 53, -52, ['#34413b', '#27312c', '#1d2521']) },
      { path: () => poly(g, front), fill: '#141a17' },
      { path: () => poly(g, side), fill: '#10140f' },
    ]);
    // Tasten in vier Reihen, einzelne in Emerald
    for (let row = 0; row < 4; row++) {
      const y = -56.9 + row * 1.25, shift = (3.6 - row) * 0.75;
      for (let i = 0; i < 12; i++) {
        const x = 14.6 + shift + i * 2.78;
        const hot = (row === 0 && i === 3) || (row === 1 && i === 8) || (row === 3 && i === 5);
        g.fillStyle = hot ? PAL.emerald : (row + i) % 5 === 0 ? '#5a6861' : '#46524c';
        poly(g, [x + 0.45, y, x + 2.45, y, x + 2.05, y + 0.9, x, y + 0.9]); g.fill();
      }
    }
  }

  // ---------- Sender: Kästchen mit Leuchte, Mast und Schüssel, die zur Figur (links) zeigt. on = 0…1 ----------
  function sender(g, on, now) {
    const lit = on > 0.02, glow = lit ? PAL.tangerine : PAL.emerald;
    g.fillStyle = 'rgba(0, 0, 0, 0.35)'; g.beginPath(); g.ellipse(0, 0.6, 19, 2.2, 0, 0, TAU); g.fill();
    // Mast
    g.beginPath(); g.roundRect(-1.3, -37, 2.6, 26, 1);
    g.strokeStyle = OUT; g.lineWidth = LW * 2; g.stroke();
    g.fillStyle = span(g, -1.3, 0, 1.3, 0, ['#6b7872', '#3d4a44', '#222b27']); g.fill();
    // Sockel
    const base = () => { g.beginPath(); g.roundRect(-16, -12, 32, 12, 2.6); };
    shapes(g, [{ path: base, fill: span(g, 0, -12, 0, 0, PAL.seat) }]);
    line(g, [-13.6, -10.8, 13.6, -10.8], 'rgba(244, 247, 245, 0.16)', 0.7);
    for (let i = 0; i < 3; i++) line(g, [-12 + i * 3, -7.6, -12 + i * 3, -4], 'rgba(16, 23, 20, 0.5)', 0.9);
    g.save();
    g.shadowColor = glow; g.shadowBlur = lit ? 7 : 3.5 + Math.sin(now / 500) * 1.2;
    g.fillStyle = glow; g.beginPath(); g.arc(10.6, -6, 1.7, 0, TAU); g.fill();
    g.restore();
    // Schüssel
    g.save();
    g.translate(0, -38); g.rotate(-0.5);
    const dish = () => { g.beginPath(); g.ellipse(0, 0, 4.2, 12.5, 0, 0, TAU); };
    shapes(g, [{ path: dish, fill: span(g, -4, -8, 4, 8, PAL.seat) }]);
    g.strokeStyle = lit ? PAL.tangerine : 'rgba(244, 247, 245, 0.16)'; g.lineWidth = lit ? 0.9 : 0.6;
    g.beginPath(); g.ellipse(-0.4, 0, 2.9, 10.4, 0, 0, TAU); g.stroke();
    line(g, [0, 0, -7, 0], '#3d4a44', 1);
    g.save();
    if (lit) { g.shadowColor = glow; g.shadowBlur = 6; }
    g.fillStyle = glow; g.beginPath(); g.arc(-7.4, 0, 1.7, 0, TAU); g.fill();
    g.restore();
    if (lit && !st.still) {
      g.strokeStyle = PAL.tangerine; g.lineWidth = 1.1; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ph = (now / 420 + i / 3) % 1;
        g.globalAlpha = on * (1 - ph);
        g.beginPath(); g.arc(-7.4, 0, 5 + ph * 20, Math.PI * 0.72, Math.PI * 1.28); g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  return { update, stand, sit, chair, keyboard, sender, state: st };
}

/** Maße, die Bühne und Kabel brauchen (Figur-Einheiten). */
export const RIG = {
  height: 166,      // Sohle bis Scheitel, stehend
  head: 82,         // Kopfhöhe
  chin: { stand: -87, sit: -87 },   // Kinn-Anker: Der Kopf überdeckt den Kragenansatz
  chinY: 79,        // Kinn der sitzenden Figur über dem Boden
  deskY: 50,        // Oberkante der Tischplatte über dem Boden
  deskX: 12,        // linke Tischkante rechts vom Fußpunkt
  // Im Sender sitzt der Empfänger der Schüssel hier (relativ zum Fußpunkt des Senders)
  feed: { x: -6.5, y: -34.4 },
  // Kabelanschluss am Sender (rechte Seite des Sockels)
  jack: { x: 16, y: -6 },
};
