// Wackelkopf-Figur: Zustand der Bewegung, dazu Stuhl, Tastatur und Sender als Vektorformen.
// Der Körper selbst ist ein Pixelkörper (game/body.js), der Kopf ein Foto (game/head.js).
// Gezeichnet wird in Figur-Einheiten: Ursprung = Fußpunkt, x nach rechts, y nach unten (oben ist negativ).
// Die stehende Figur ist 155 hoch (davon 82 Kopf). Der Kopf sitzt ohne Hals tief im Rumpf: Kinn und Kiefer liegen vor
// Kragen und Brust, die Schultern stehen links und rechts daneben. Der Aufrufer skaliert das Canvas.
import { PAL, PX, CHIN, SINK, STEP, createBody } from './body';

export { PAL };

const TAU = Math.PI * 2;
const OUT = '#101714';   // Kontur
const LW = 1.1;          // Konturstärke in Figur-Einheiten

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = (cur, goal, rate, dt) => cur + (goal - cur) * (1 - Math.exp(-rate * dt));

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

// Schalenstuhl: Umriss der Schale, Lichtkante an ihrer Außenseite und Glanz auf der Lehne
const SHELL = new Path2D('M-41 -112 C-45.5 -112 -47 -107 -46.6 -100 C-45.6 -78 -43 -56 -38.4 -40 C-36 -28 -30 -22.4 -20 -22.4 L7 -22.4 C12.6 -22.4 14.4 -26 14 -29.4 C13.6 -32.6 11 -33.6 7 -33.4 L-18 -32.4 C-25.6 -32.2 -28.4 -37 -29.6 -45 C-32 -62 -32.6 -84 -34.6 -103 C-35.4 -109.6 -37 -112 -41 -112 Z');
const SHELL_EDGE = new Path2D('M-45 -101 C-44 -78 -41.4 -57 -37 -41 C-34.8 -30 -29.4 -24.2 -20 -24.2 L6.6 -24.2');
const SHELL_SHINE = new Path2D('M-38.6 -106 C-37.2 -90 -36.6 -66 -34 -48');

export function createRig() {
  // hit = 0…1 Schlag der klopfenden Faust, fist = ihre Lage relativ zum Fußpunkt (für die Ringe auf der Scheibe)
  // step = halbe Schrittlänge in Körper-Pixeln
  const st = { t: 0, walk: 0, wave: 0, flail: 0, type: 0, gest: 0, phase: 0, step: STEP, knock: 0, kph: 0, hit: 0, fist: { x: 0, y: 0 }, still: false };
  const pix = createBody();
  // Kinn über dem Fußpunkt: SINK Körper-Pixel unter der Oberkante des Kragens
  const chinY = (SINK - CHIN) * PX;

  /** Zustand weich nachführen. speed = Laufgeschwindigkeit gegenüber dem Boden in Figur-Einheiten je Sekunde (0 = sie
   *  hält mitten im Schritt inne), step = halbe Schrittlänge in Körper-Pixeln. */
  function update(dt, { walking = false, waving = false, flailing = false, knocking = false, typing = false, talking = false, speed = 0, step = STEP, still = false } = {}) {
    st.still = still;
    if (still) { st.walk = walking ? 1 : 0; st.wave = waving ? 1 : 0; st.flail = 0; st.type = 0; st.gest = 0; st.knock = 0; st.hit = 0; return; }
    st.t += dt;
    // Klopfen: Arm heben, dann drei, vier Schläge
    if (knocking && st.knock < 0.05) st.kph = -Math.PI;
    st.knock = ease(st.knock, knocking ? 1 : 0, 10, dt);
    if (st.knock > 0.02) st.kph += dt * 17;
    st.hit = Math.max(0, Math.sin(st.kph)) * st.knock;
    st.walk = ease(st.walk, walking ? 1 : 0, 9, dt);
    st.wave = ease(st.wave, waving ? 1 : 0, 9, dt);
    st.flail = ease(st.flail, flailing ? 1 : 0, 14, dt);
    st.type = ease(st.type, typing ? 1 : 0, 10, dt);
    // Beim Reden hebt sich die Hand ab und zu von der Tastatur
    const want = talking && !typing ? clamp(Math.sin(st.t * 0.9) * 2 + 0.6, 0, 1) : 0;
    st.gest = ease(st.gest, want, 5, dt);
    // Ein halber Umlauf der Phase ist ein Schritt: So weit, wie der Körper dabei kommt, wandert der stehende Fuß zurück.
    st.step = ease(st.step, step, 8, dt);
    if (walking) st.phase += ((speed * Math.PI) / (st.step * 2 * PX)) * dt;
    else st.phase = ease(st.phase, Math.round(st.phase / Math.PI) * Math.PI, 8, dt);
  }

  /** Haltung ohne Übergang setzen: geht (true) oder steht von vorn (false). */
  function pose(walking) { st.walk = walking ? 1 : 0; }

  // ---------- stehend von vorn (winkt, klopft) oder gehend nach rechts (winkt dabei mit dem hinteren Arm) ----------
  function stand(g) {
    const { t, walk, wave, flail, phase, knock, hit } = st;
    const sh = -Math.sin(t * 1.7) * 0.28;                 // Atmen: Der Kopf hebt sich kaum merklich
    if (walk > 0.5) {
      // Der Körper bleibt beim Gehen auf seiner Höhe, nur der Kopf wippt weich mit: Er sinkt, wenn beide Füße stehen
      pix.side(g, phase, { step: st.step, wave, f: Math.sin(t * 10) });
      return { x: 0, y: chinY + (1 - Math.abs(Math.sin(phase))) * 0.9 };
    }
    const big = hit > 0.5;
    if (knock > 0.5) { st.fist.x = 32; st.fist.y = big ? -99 : -95; }
    pix.front(g, { wave, f: Math.sin(t * 10), knock, hit, flail, fp: t * 17 });
    return { x: 0, y: chinY + sh };
  }

  // ---------- sitzend am Schreibtisch (Dreiviertelansicht, Blick nach rechts), tippt oder gestikuliert ----------
  function sit(g) {
    const { t, type, gest } = st;
    const sh = -Math.sin(t * 1.6) * 0.25;
    const typing = type > 0.05;
    // Die Hände heben sich abwechselnd von den Tasten und wandern gemeinsam über die Tastatur
    const beat = (h) => (typing && Math.sin(t * 15 + h * 2.4) > 0.25 ? 1 : 0);
    pix.seat(g, {
      near: beat(0), far: beat(1), drift: typing ? Math.round(Math.sin(t * 1.7) * 1.2) : 0,
      gest, gx: Math.round(Math.sin(t * 3.1) * 1.2), gy: Math.round(Math.cos(t * 3.1) * 0.9),
    });
    return { x: 1, y: chinY + sh };
  }

  // ---------- Schalenstuhl (hinter der Figur): Sitz und Lehne aus einem Stück auf einer Säule mit Teller.
  // dip = Einfedern in Figur-Einheiten ----------
  function chair(g, dip = 0) {
    // Teller mit Schatten
    g.fillStyle = 'rgba(0, 0, 0, 0.4)'; g.beginPath(); g.ellipse(-11, 1.2, 27, 3.6, 0, 0, TAU); g.fill();
    const plate = () => { g.beginPath(); g.ellipse(-11, -0.6, 24, 3.4, 0, 0, TAU); };
    shapes(g, [{ path: plate, fill: span(g, -35, 0, 13, 0, ['#34413b', '#27312c', '#1a211d']) }]);
    g.strokeStyle = 'rgba(244, 247, 245, 0.14)'; g.lineWidth = 0.6;
    g.beginPath(); g.ellipse(-11, -1.4, 19, 2, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    // Säule
    const column = () => poly(g, [-13.6, -24 + dip, -14.4, -2, -7.6, -2, -8.4, -24 + dip]);
    shapes(g, [{ path: column, fill: span(g, -14.4, 0, -7.6, 0, ['#4a5850', '#2c3731', '#171e1b']) }]);
    g.save();
    g.translate(0, dip);
    // Schale
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = OUT; g.lineWidth = LW * 2; g.stroke(SHELL);
    g.fillStyle = span(g, -47, 0, 14.4, 0, ['#34413b', '#212b26', '#141a17'], [0, 0.5, 1]); g.fill(SHELL);
    // Lichtkante außen an der Schale, von Emerald zu Tangerine wie die Kanten von Header und Laufband
    const edge = g.createLinearGradient(-45, -101, 6.6, -24.2);
    edge.addColorStop(0, PAL.emerald); edge.addColorStop(1, PAL.tangerine);
    g.strokeStyle = edge; g.lineWidth = 0.9; g.stroke(SHELL_EDGE);
    g.strokeStyle = 'rgba(244, 247, 245, 0.1)'; g.lineWidth = 1.6; g.stroke(SHELL_SHINE);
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

  // Läuft gerade ein Übergang (Arm hebt oder senkt sich, Schritt läuft aus)? Dauerzustände meldet der Aufrufer selbst.
  const mid = (v) => v > 0.004 && v < 0.996;
  const busy = () => !st.still && (mid(st.walk) || mid(st.wave) || mid(st.flail) || mid(st.type) || mid(st.gest) || st.knock > 0.004
    || Math.abs(st.phase - Math.round(st.phase / Math.PI) * Math.PI) > 0.004);

  return { update, pose, stand, sit, chair, keyboard, sender, busy, state: st };
}

/** Maße, die Bühne und Kabel brauchen (Figur-Einheiten). */
export const RIG = {
  height: 166,      // Höhe, nach der die Bühne die Figur bemisst (Sohle bis Scheitel sind 155, darüber bleibt Luft)
  head: 82,         // Kopfhöhe
  chinY: 68,        // Kinn der sitzenden Figur über dem Boden
  deskY: 50,        // Oberkante der Tischplatte über dem Boden
  deskX: 12,        // linke Tischkante rechts vom Fußpunkt
  // Im Sender sitzt der Empfänger der Schüssel hier (relativ zum Fußpunkt des Senders)
  feed: { x: -6.5, y: -34.4 },
  // Kabelanschluss am Sender (rechte Seite des Sockels)
  jack: { x: 16, y: -6 },
  // Antenne auf dem Schreibtisch: derselbe Sender, kleiner. x = ihr Fußpunkt rechts vom Fußpunkt der Figur,
  // k = Größe gegenüber der Figur.
  ant: { x: 76, k: 0.69 },
  // So weit reicht der Arbeitsplatz links und rechts vom Fußpunkt: Stuhllehne bis Buchse der Antenne
  set: { l: 49, r: 89 },
};
