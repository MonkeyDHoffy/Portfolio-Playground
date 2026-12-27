// Peilradar: die Antenne, durch die die Figur kommt und geht. Es steht zweimal auf der Seite, auf dem Schreibtisch
// neben der Tastatur und als Sender am Laufband unter dem Hero.
// In Ruhe dreht es sich langsam um die Hochachse. Kündigt sich die Energie an, schwenkt es auf die Figur (links von
// ihm), rastet ein und sendet. Sitzt oder steht die Figur da oder ist sie fort, dreht es sich wieder.
//
// Jedes zeichnet in ein eigenes kleines Canvas (.wst-ant) und läuft im eigenen Takt: So muss die Bühne (game/stage.js)
// für die Drehung nicht jedes Mal die Figur neu zeichnen. Die Bühne sagt nur, wann gepeilt (aim) und wie stark gesendet
// wird (send), und wartet mit dem Auftritt der Figur, bis die Antenne eingerastet ist (locked).
//
// Gezeichnet wird in Einheiten der Antenne: Ursprung = Fußpunkt (Tischplatte oder Band), x nach rechts, y nach unten.
import { PAL } from './body';
import { isLite } from '../lib/lite';

const TAU = Math.PI * 2;
const OUT = '#101714', LW = 1.1;
const METAL = ['#6b7872', '#3d4a44', '#222b27'];
const OM = TAU / 6;          // Drehung in Ruhe: eine Umdrehung in sechs Sekunden
const TARGET = 1.05;         // Winkel, in dem das Speisehorn zur Figur zeigt (zum Stuhl, am Band zu ihrem Platz)
const FWD_MAX = 3.6;         // so weit schwenkt sie in Drehrichtung weiter, sonst auf dem kürzeren Weg zurück
const SPIN_UP = 1.1;         // Sekunden, bis sie nach dem Senden wieder ihr Tempo hat
const STUCK = 0.35;          // Winkel, in dem es klemmt, solange die Figur daran hämmert (Reflektor fast von vorn)
const CY = -30;              // Höhe der Reflektormitte

/** Maße, die Bühne und Kabel brauchen (Einheiten der Antenne, relativ zu ihrem Fußpunkt). */
export const ANT = {
  feed: { x: -10.5 * Math.sin(TARGET), y: CY + 1.4 },   // Speisehorn, wenn sie eingerastet ist
  jack: { x: 13, y: -5 },                               // Kabelanschluss rechts am Sockel
  // Oberkante des Reflektors links, wenn das Peilradar klemmt: Dort trifft der Hammer
  edge: { x: -17, y: CY - 5.3 },
  box: { l: 40, r: 22, t: 48, b: 4 },                   // Platz samt Wellen und Schatten
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const outC = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const breathe = (t, p = 2.6) => 0.5 - 0.5 * Math.cos((t * TAU) / p);

function span(g, x0, y0, x1, y1, cols, stops = [0, 0.45, 1]) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((c, i) => gr.addColorStop(stops[i], c));
  return gr;
}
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
const box = (g, x, y, w, h, r) => () => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function dot(g, x, y, r, color, blur) {
  g.save();
  g.shadowColor = color; g.shadowBlur = blur;
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.restore();
}

/**
 * th = Drehwinkel um die Hochachse, lk = Stärke des Sendens (0…1, nur eingerastet), t = Laufzeit in Sekunden,
 * hot = die Leuchte am Sockel flackert nach einem Treffer (0…1), blur = Maßstab der Leuchtschatten (sie rechnen in Bildpunkten, nicht in Einheiten).
 */
function draw(g, th, lk, t, blur, hot = 0) {
  const sn = Math.sin(th), cs = Math.cos(th), lit = lk > 0.02;
  const glow = lit ? PAL.tangerine : PAL.emerald;
  g.fillStyle = 'rgba(0, 0, 0, 0.38)'; g.beginPath(); g.ellipse(0, 0.6, 15, 2.2, 0, 0, TAU); g.fill();
  // Mast und Drehteller mit Marke, an der man die Drehung sieht
  shapes(g, [{ path: box(g, -1.4, -28, 2.8, 17, 1.2), fill: span(g, -1.4, 0, 1.4, 0, METAL) }]);
  shapes(g, [{ path: () => { g.beginPath(); g.ellipse(0, -11, 6.4, 1.8, 0, 0, TAU); }, fill: span(g, -6, 0, 6, 0, METAL) }]);
  g.fillStyle = 'rgba(244, 247, 245, 0.35)';
  g.beginPath(); g.arc(6 * Math.cos(th + 1.57), -11 + 1.6 * Math.sin(th + 1.57), 0.35, 0, TAU); g.fill();
  // Sockel mit Lüftungsschlitzen, Leuchte und Buchse
  shapes(g, [{ path: box(g, ANT.jack.x - 0.6, ANT.jack.y - 1.3, 2.2, 2.6, 0.6), fill: '#3d4a44' }]);
  shapes(g, [{ path: box(g, -13, -10, 26, 10, 2.6), fill: span(g, 0, -10, 0, 0, PAL.seat) }]);
  line(g, [-10.8, -8.9, 10.8, -8.9], 'rgba(244, 247, 245, 0.14)', 0.6);
  for (let i = 0; i < 3; i++) line(g, [-9.5 + i * 2.6, -6.4, -9.5 + i * 2.6, -3.4], 'rgba(8, 12, 10, 0.6)', 0.8);
  dot(g, 8.4, -5, 1.1, hot > 0 ? PAL.tangerine : glow, (lit ? 6 : 2.5 + breathe(t) * 1.5) * blur);
  // Reflektor: ein gewölbtes Band, um die Hochachse gedreht. Von vorn sieht man die Rippen, von hinten die Streben.
  const W = 17, H = 4.6, c = 0.014;
  const pts = [];
  for (let i = 0; i <= 20; i++) { const p = -W + (i * W) / 10; pts.push([p * cs - c * p * p * sn, p]); }
  const feedX = -10.5 * sn, front = cs > 0;
  const arm = () => {
    line(g, [0, CY + 0.4, feedX, CY + 1.4], '#46534d', 0.9);
    shapes(g, [{ path: box(g, feedX - 1.4, CY, 2.8, 2.8, 0.7), fill: span(g, feedX - 1.4, 0, feedX + 1.4, 0, METAL) }]);
    dot(g, feedX, CY + 1.4, 0.7, glow, (lit ? 6 : 1.5) * blur);
  };
  if (!front) arm();
  const band = () => {
    g.beginPath();
    pts.forEach(([x, p], i) => { const y = CY - H - Math.abs(p) * 0.04; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], CY + H + Math.abs(pts[i][1]) * 0.04);
    g.closePath();
  };
  shapes(g, [{
    path: band,
    fill: front ? span(g, -W, CY - H, W, CY + H, ['#3f4d46', '#2d3933', '#1f2823']) : span(g, 0, CY - H, 0, CY + H, ['#2f3b35', '#232d28', '#181f1c']),
  }]);
  g.save(); band(); g.clip();
  if (front) {
    g.strokeStyle = 'rgba(244, 247, 245, 0.07)'; g.lineWidth = 0.35;
    for (let i = 1; i < 20; i++) { const x = pts[i][0]; g.beginPath(); g.moveTo(x, CY - H - 1); g.lineTo(x, CY + H + 1); g.stroke(); }
  } else {
    for (const dy of [-2, 0, 2]) line(g, [pts[0][0], CY + dy, pts[20][0], CY + dy], 'rgba(8, 12, 10, 0.55)', 0.45);
  }
  g.restore();
  // helle Oberkante wie am Sockel, damit sich das Band auch von hinten vom dunklen Raum abhebt
  const rim = (dy) => { g.beginPath(); pts.forEach(([x, p], i) => { const y = CY - H - Math.abs(p) * 0.04 + dy; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); };
  g.strokeStyle = 'rgba(244, 247, 245, 0.2)'; g.lineWidth = 0.45; g.lineCap = 'round'; rim(0.55); g.stroke();
  if (lit) {
    // Lichtkante an der Oberkante
    g.save(); g.globalAlpha = lk * 0.8; g.strokeStyle = PAL.tangerine; g.lineWidth = 0.5;
    rim(0.5); g.stroke(); g.restore();
  }
  if (front) arm();
  if (lit) {
    // Wellen vom Speisehorn zum Stuhl
    g.save(); g.lineCap = 'round'; g.strokeStyle = PAL.tangerine;
    for (let i = 0; i < 3; i++) {
      const ph = (t / 1.15 + i / 3) % 1;
      g.globalAlpha = lk * (1 - ph) * 0.9; g.lineWidth = 1.05 - ph * 0.45;
      g.beginPath(); g.arc(feedX - 1.2, CY + 1.4, 4 + outC(ph) * 20, Math.PI - 0.42, Math.PI + 0.42); g.stroke();
    }
    g.restore();
  }
}

export function createAntenna() {
  let canvas = null, g = null, io = null;
  let d = 1, ks = 1, ox = 0, oy = 0;
  // th = Winkel, v = Tempo (rad/s), plan = laufender Schwenk, locked = eingerastet, want = die Bühne will gepeilt haben
  let th = 2.2, v = OM, plan = null, locked = false, want = false;
  // level = Sendestärke laut Bühne, on = gezeigte Stärke (klingt weich aus)
  let level = 0, on = 0;
  // work = die Figur hämmert daran: Es dreht sich nicht. sh/sv = Wackeln nach einem Treffer (Bogenmaß), hot = Leuchte flackert
  let work = false, sh = 0, sv = 0, hot = 0;
  let seen = false, raf = 0, last = 0, paintedAt = 0, t = 0, fresh = false;

  const mark = () => { if (canvas) canvas.dataset.lock = locked ? '1' : '0'; };
  const finish = () => { th = TARGET; v = 0; if (plan) plan.u = 1; locked = true; mark(); };
  const release = () => { plan = null; locked = false; mark(); };

  function advance(now) {
    const dt = clamp((now - last) / 1000 || 0, 0, 0.05);
    last = now; t += dt;
    on = level > on ? level : Math.max(level, on - dt * 3.2);
    // Wackeln klingt aus wie bei einem Mast auf einem Sockel. In kleinen Schritten, damit die Feder stabil bleibt.
    for (let i = 0; i < 3; i++) { const h = dt / 3; sv += (-sh * 900 - sv * 13) * h; sh += sv * h; }
    hot = Math.max(0, hot - dt * 5);
    if (plan) {
      if (plan.u < 1) {
        // Schwenk: vom laufenden Tempo ohne Ruck auf den Zielwinkel, dort steht sie
        const u = plan.u = Math.min(1, plan.u + dt / plan.T);
        th = plan.a + plan.D * (3 * u * u - 2 * u * u * u) + plan.m * (u - 2 * u * u + u * u * u);
        v = (plan.D * 6 * (u - u * u) + plan.m * (1 - 4 * u + 3 * u * u)) / plan.T;
        if (u >= 1) finish();
      }
      // Die Bühne braucht sie nicht mehr: erst aussenden lassen, dann wieder drehen
      if (!want && on <= 0.02) release();
    } else if (work) {
      const goal = STUCK + TAU * Math.round((th - STUCK) / TAU);
      v += (-(th - goal) * 60 - v * 9) * dt;
      th += v * dt;
    } else {
      v += clamp(OM - v, -OM * dt * 3, (OM * dt) / SPIN_UP);
      th = (th + v * dt + TAU) % TAU;
    }
  }

  function paint(now) {
    if (!g) return;
    paintedAt = now; fresh = true;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, canvas.width / d, canvas.height / d);
    g.translate(ox, oy); g.scale(ks, ks);
    g.rotate(sh);
    draw(g, th, locked ? on : 0, t, ks * d, hot);
  }

  // Steht sie eingerastet und sendet nicht, ruht der Takt. Sonst: Schwenk und Senden in jedem Bild, die ruhige Drehung
  // etwa dreißigmal je Sekunde (sparsame Fassung: zwanzigmal).
  const still = () => locked && on <= 0.02 && level <= 0.02 && want;
  function frame(now) {
    raf = 0;
    if (!canvas || !canvas.isConnected) return;
    const busy = !!plan || on > 0.02 || (work ? Math.abs(sv) > 0.02 || Math.abs(v) > 0.02 : Math.abs(v - OM) > 0.004);
    if (busy || !fresh || now - paintedAt >= (isLite() ? 46 : 30)) { advance(now); paint(now); }
    if (seen && !still()) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && canvas && seen) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  return {
    /** Canvas an seinen Platz setzen: left/top = Fußpunkt der Antenne im Feld (CSS-Pixel), scale = Pixel je Einheit. */
    place(el, left, top, scale) {
      const b = ANT.box;
      const x0 = Math.floor(left - b.l * scale), y0 = Math.floor(top - b.t * scale);
      const w = Math.ceil(left + b.r * scale) - x0, h = Math.ceil(top + b.b * scale) - y0;
      d = Math.min(3, window.devicePixelRatio || 1); ks = scale; ox = left - x0; oy = top - y0;
      el.style.left = `${x0}px`; el.style.top = `${y0}px`; el.style.width = `${w}px`; el.style.height = `${h}px`;
      const cw = Math.round(w * d), ch = Math.round(h * d);
      if (el.width !== cw || el.height !== ch) { el.width = cw; el.height = ch; }
      if (el !== canvas) {
        if (io) io.disconnect();
        canvas = el; g = el.getContext('2d'); seen = false; mark();
        io = new IntersectionObserver(([e]) => {
          seen = e.isIntersecting;
          // Außer Sicht schwenkt sie nicht: Dann steht sie gleich am Ziel, damit niemand auf sie wartet
          if (!seen && plan && plan.u < 1) finish();
          wake();
        });
        io.observe(el);
      }
      fresh = false;
      paint(performance.now());
      wake();
    },
    /**
     * Die Bühne will gepeilt haben (oder nicht mehr). eta = Sekunden, bis die Energie etwa da ist: So lange darf der
     * Schwenk dauern, plus ein kleines Stück. quick = die Figur zerfällt schon, es muss schnell gehen.
     */
    aim(on_, eta = 1, quick = false) {
      if (on_ === want) return;
      want = on_;
      if (want && !plan) {
        const fwd = (((TARGET - th) % TAU) + TAU) % TAU;
        const D = fwd <= (quick ? Math.PI : FWD_MAX) ? fwd : fwd - TAU;
        const T = quick
          ? clamp(0.2 + 0.09 * Math.abs(D), 0.24, 0.46)
          : Math.min(clamp(0.5 + 0.4 * Math.abs(D), 0.7, 1.9), Math.max(0.9, eta + 0.45));
        plan = { a: th, D, T, u: 0, m: v * T };
        if (!seen) finish();
      }
      wake();
    },
    /** Sendestärke 0…1 (Wellen und Leuchten, sichtbar nur eingerastet) */
    send(s) { if (s !== level) { level = s; if (s > 0.02) wake(); } },
    /** Die Figur arbeitet daran (oder nicht mehr): Es klemmt, statt sich zu drehen. */
    work(on_) { if (on_ !== work) { work = on_; wake(); } },
    /** Ein Hammerschlag trifft: Es wackelt, ruckt ein Stück weiter, und die Leuchte flackert. */
    hit() { sv += 1.5; v += 2.4; hot = 1; wake(); },
    /** Zeigt sie auf den Stuhl? Ohne Canvas gibt es nichts abzuwarten. */
    locked: () => !canvas || locked,
    /** Sekunden, bis sie eingerastet ist: 0 = steht schon, Infinity = sie peilt gerade gar nicht. */
    eta: () => (!canvas || locked ? 0 : plan ? (1 - plan.u) * plan.T : Infinity),
    destroy() { cancelAnimationFrame(raf); raf = 0; if (io) io.disconnect(); io = null; canvas = null; g = null; },
  };
}
