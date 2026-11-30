// Bühnen-System der Wackelkopf-Figur. Fester Teil der Seite, keine Ebene, die über der Seite schwebt.
//
// Sektionen melden Stationen an, das System verbindet sie:
//   [data-station="sender"]  Laufband unter dem Hero. Die Figur läuft herein, winkt und steht neben dem Sender.
//   [data-station="desk"]    Schreibtisch in „Über mich“. Die Figur sitzt und tippt. [data-station-port] ist ihr Monitor.
// Jede Station bringt ein eigenes <canvas class="wst-canvas"> mit. Es liegt im Layout der Sektion und scrollt mit.
// Zwischen den Stationen liegt ein Kabel als fester SVG-Pfad im Seitenlayout. Vermessen wird nur beim Laden und
// wenn sich das Layout ändert, nie beim Scrollen. Beim Scrollen bewegt sich nur die Energie im Kabel.
// Reihenfolge der Ebenen: Kabel unter dem Laufband, Figur davor, Header über allem.
//
// Ablauf: Scrollt man los, zerfällt die Figur in Pixel und Code, fließt in den Sender und reist als orange
// Energie durchs Kabel. Am Monitor setzt sie sich wieder zusammen. Zurückscrollen = derselbe Weg zurück.
//
// Ereignisse auf window:
//   raus:  'wackel:land' (sitzt am Schreibtisch), 'wackel:leave' (hat ihn verlassen), 'wackel:rx' (kommt am Monitor an)
//   rein:  'wackel:talk' (detail: true/false, Mund klappt), 'wackel:typing' (tippt), 'wackel:nudge' (Kopf wackelt)

import { createHead } from './head';
import { createRig, RIG } from './rig';

const SEEN_KEY = 'jh.walker';
const NS = 'http://www.w3.org/2000/svg';
const DUR = 0.85;        // Dauer von Zerfall und Zusammensetzen in Sekunden
const UNITS = 56;        // Bühnenmaß: Die stehende Figur ist 56 „Bühnen-Einheiten“ hoch
const DAZZLE_TEXT = { de: 'Bitte hör auf, mich zu blenden!', en: 'Please stop blinding me!' };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * @param {{ assets?: string }} [opts]
 * @returns {() => void} Aufräumen
 */
export function initStage(opts = {}) {
  const layer = document.querySelector('.content-layer');
  if (!layer) return () => {};
  const ASSETS = opts.assets || '/assets/game/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* ohne Speicher weiter */ }
  const markSeen = () => { try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* egal */ } };

  const head = createHead(ASSETS);
  const hs = head.state;
  const rig = createRig();

  // ---------- Kabel: ein SVG im Seitenlayout ----------
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'wst-cable');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <radialGradient id="wst-pulse-fill">
        <stop offset="0" stop-color="#fff0dc"/><stop offset="0.25" stop-color="#F58220" stop-opacity="0.95"/><stop offset="1" stop-color="#F58220" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path class="wst-c wst-c-shadow" transform="translate(0 2)"/>
    <path class="wst-c wst-c-jacket"/>
    <path class="wst-c wst-c-shine" transform="translate(0 -1.6)"/>
    <path class="wst-c wst-c-glow"/>
    <path class="wst-c wst-c-energy"/>
    <path class="wst-c wst-c-core"/>
    <g class="wst-c-plug"><rect x="-13" y="-5.5" width="14" height="11" rx="2.5"/><rect class="wst-c-pin" x="-9" y="-1.5" width="5" height="3"/></g>
    <g class="wst-c-pulse" style="display:none"><g class="wst-c-bits"></g><circle class="wst-c-head" r="20" fill="url(#wst-pulse-fill)"/></g>`;
  const cPaths = [...svg.querySelectorAll('path')];
  const cLit = [...svg.querySelectorAll('.wst-c-glow, .wst-c-energy, .wst-c-core')];
  const cLen = svg.querySelector('.wst-c-jacket');
  const cPlug = svg.querySelector('.wst-c-plug'), cPin = svg.querySelector('.wst-c-pin');
  const cPulse = svg.querySelector('.wst-c-pulse'), cHead = svg.querySelector('.wst-c-head'), cBits = svg.querySelector('.wst-c-bits');
  const bits = [];
  for (let i = 0; i < 7; i++) {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('width', '4'); r.setAttribute('height', '4'); r.setAttribute('x', '-2'); r.setAttribute('y', '-2');
    r.setAttribute('fill', i % 2 ? '#10B981' : '#F58220'); r.setAttribute('opacity', String(0.85 - i * 0.1));
    cBits.appendChild(r); bits.push(r);
  }
  svg.style.display = 'none';
  layer.appendChild(svg);
  const cable = { d: '', total: 0, fill: -1, pulse: -2, on: null };

  // ---------- Vermessen: nur beim Laden und wenn sich das Layout ändert ----------
  let M = { A: null, B: null, y0: 0, y1: 1, hb: 0, top: 0, left: 0 };
  let dirty = true, deskKey = '';
  const fitCanvas = (st, host) => {
    const d = Math.min(3, window.devicePixelRatio || 1), c = st.canvas, b = st.box;
    const hr = host.getBoundingClientRect(), lr = layer.getBoundingClientRect();
    c.style.left = `${b.x - (hr.left - lr.left)}px`; c.style.top = `${b.y - (hr.top - lr.top)}px`;
    c.style.width = `${b.w}px`; c.style.height = `${b.h}px`;
    const w = Math.round(b.w * d), h = Math.round(b.h * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    st.d = d; st.ctx = c.getContext('2d');
  };

  function measure() {
    dirty = false;
    const L = layer.getBoundingClientRect();
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height, r: r.right - L.left, b: r.bottom - L.top }; };
    const W = L.width, vh = window.innerHeight;
    const next = { A: null, B: null, y0: 0, y1: 1, hb: 0, top: L.top + window.scrollY, left: L.left + window.scrollX };

    // Station A: Laufband mit Sender
    const aEl = document.querySelector('[data-station="sender"]');
    const band = aEl && aEl.querySelector('.ticker');
    const aCanvas = aEl && aEl.querySelector('canvas.wst-canvas');
    if (band && aCanvas) {
      const br = rel(band), bh = band.offsetHeight, cx = br.x + br.w / 2, cy = br.y + br.h / 2, tan = Math.tan(-Math.PI / 180);
      const top = (x) => cy - bh / 2 + (x - cx) * tan;          // Oberkante des schrägen Bands
      const S = clamp(W / 360, 1.8, 4), H = UNITS * S, k = H / RIG.height;
      const restX = Math.max(60, Math.min(W * 0.26, W / 2 - 160));
      const ks = Math.max(H, 150) * 0.0094;                      // Sender: auf dem Handy nicht kleiner als erkennbar
      const sx = restX + H * 0.42 + 16 * ks;
      const x1 = Math.min(W, sx + 16 * ks + 64);
      const A = {
        el: aEl, canvas: aCanvas, top, k, H, bh,
        rest: { x: restX, y: top(restX) + 1 },
        sender: { x: sx, y: top(sx) + 1, ks },
        box: { x: 0, y: Math.floor(top(x1) - H - 72), w: Math.ceil(x1), h: 0 },
      };
      A.box.h = Math.ceil(top(0) + 14 - A.box.y);
      fitCanvas(A, aEl);
      next.A = A;
    }

    // Station B: Schreibtisch mit Monitor
    const bEl = document.querySelector('[data-station="desk"]');
    const scene = bEl && bEl.closest('.wscene');
    const mon = scene && scene.querySelector('[data-station-port]');
    const bCanvas = bEl && bEl.querySelector('canvas.wst-canvas');
    if (next.A && mon && bCanvas) {
      const st = rel(bEl), sr = rel(scene), mr = rel(mon);
      if (st.h > 0 && mr.h > 0) {
        // stehende Figur = Feldhöhe minus Platz für die Sprechblase
        const S = Math.max(2.4, Math.min(410, st.h - 170, vh * 0.5) / UNITS), k = (UNITS * S) / RIG.height;
        const foot = { x: st.x + st.w * 0.36, y: st.b };
        const key = `${Math.round(RIG.deskY * k)}|${Math.round(foot.x - st.x + RIG.deskX * k)}`;
        if (key !== deskKey) {
          deskKey = key;
          const [h, x] = key.split('|');
          scene.style.setProperty('--desk-h', `${h}px`);
          scene.style.setProperty('--desk-x', `${x}px`);
        }
        const stacked = mr.y > st.b - 10;                        // Handy: Monitor steht unter der Figur
        // Öffnung, aus der die Figur kommt: am Desktop der Monitor, am Handy die Lampe über ihr
        const lamp = bEl.querySelector('.wstage-lamp');
        const lr = lamp ? rel(lamp) : { x: st.x + st.w * 0.36 - 27, y: sr.y, w: 54, h: 12, b: sr.y + 12 };
        const port = stacked ? { x: lr.x + lr.w / 2, y: lr.b + 2 } : { x: mr.x + 10, y: mr.y + mr.h * 0.36 };
        const x0 = Math.max(sr.x, st.x - 30), y0 = Math.max(sr.y, st.y - 26);
        const x1 = Math.min(sr.r, Math.max(st.r, port.x + 40)), y1 = Math.min(sr.b, Math.max(st.b + 16 * k, port.y + 40));
        const B = { el: bEl, canvas: bCanvas, k, foot, port, box: { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0) }, st, sr };
        fitCanvas(B, bEl);
        next.B = B;

        // Kabelweg: aus dem Sender, hinter dem Band nach unten, in den Monitor
        const A = next.A, s = A.sender;
        const jack = [s.x + RIG.jack.x * s.ks, s.y + RIG.jack.y * s.ks];
        const out = jack[0] + Math.max(10, A.H * 0.07);
        const ymid = (A.top(out) + A.bh + sr.y) / 2;
        let raw;
        if (!stacked) {
          const px = mr.x + mr.w * 0.16;
          raw = [jack, [out, jack[1]], [out, ymid], [px, ymid], [px, mr.y - 5]];
        } else {
          const px = lr.x + lr.w / 2;
          raw = [jack, [out, jack[1]], [out, ymid], [px, ymid], [px, sr.y - 4]];
        }
        let d = `M${raw[0][0].toFixed(1)} ${raw[0][1].toFixed(1)}`;
        for (let i = 1; i < raw.length - 1; i++) {
          const [ax, ay] = raw[i - 1], [bx, by] = raw[i], [cx, cy] = raw[i + 1];
          const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by), r = Math.min(18, l1 / 2, l2 / 2);
          const p1 = [bx - ((bx - ax) / l1) * r, by - ((by - ay) / l1) * r], p2 = [bx + ((cx - bx) / l2) * r, by + ((cy - by) / l2) * r];
          d += ` L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q${bx.toFixed(1)} ${by.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
        }
        const e = raw[raw.length - 1], p = raw[raw.length - 2];
        d += ` L${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
        const xs = raw.map((q) => q[0]), ys = raw.map((q) => q[1]), pad = 40;
        const bx0 = Math.min(...xs) - pad, by0 = Math.min(...ys) - pad, bw = Math.max(...xs) - Math.min(...xs) + pad * 2, bhh = Math.max(...ys) - Math.min(...ys) + pad * 2;
        if (d !== cable.d) {
          cable.d = d;
          svg.style.left = `${bx0}px`; svg.style.top = `${by0}px`; svg.style.width = `${bw}px`; svg.style.height = `${bhh}px`;
          svg.setAttribute('viewBox', `${bx0} ${by0} ${bw} ${bhh}`);
          for (const el of cPaths) el.setAttribute('d', d);
          cPlug.setAttribute('transform', `translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${((Math.atan2(e[1] - p[1], e[0] - p[0]) * 180) / Math.PI).toFixed(1)})`);
          cable.total = cLen.getTotalLength();
          for (const el of cLit) el.setAttribute('stroke-dasharray', `${cable.total.toFixed(1)} ${cable.total.toFixed(1)}`);
          cable.fill = -1; cable.pulse = -2;
          svg.style.display = '';
        }

        // Scroll-Strecke der Reise: Abfahrt spätestens, wenn der Kopf den Header erreicht; Ankunft, sobald der
        // Kopf der sitzenden Figur im Bild ist oder die Szene am Header anliegt.
        // Bewusst früh: Wer bei halb sichtbarer Szene anhält, soll keine leere Bühne sehen.
        const nav = document.querySelector('nav');
        const hb = nav ? nav.offsetHeight + 20 : 0;
        const headerRule = next.top + A.rest.y - A.H - hb - 40;
        const arrive = Math.min(next.top + st.b - RIG.chinY * k - vh + 20, next.top + sr.y - hb - 30);
        next.y0 = Math.max(30, Math.min(headerRule, arrive - 240));
        next.y1 = Math.max(arrive, next.y0 + 240);
        next.inView = { top: next.top + st.y, bottom: next.top + st.b };
        next.hb = hb;
      }
    }
    if (!next.B) { svg.style.display = 'none'; cable.d = ''; }
    M = next;
  }

  // ---------- Figur zeichnen (x, y = Fußpunkt, k = Bildschirm-px je Figur-Einheit) ----------
  function drawFigure(g, x, y, k, seated) {
    g.save();
    g.translate(x, y); g.scale(k, k);
    const chin = seated ? rig.sit(g) : rig.stand(g);
    head.draw(g, chin.x, chin.y, RIG.head);
    g.restore();
    const hh = RIG.head * k;
    return { x: x + chin.x * k - hh * 0.4, y: y + chin.y * k - hh, w: hh * 0.8, h: hh };
  }

  // ---------- Zerfall in Pixel und Code ----------
  // Tastet die gezeichnete Figur in Kästchen ab. Jedes Kästchen wird ein Teilchen (Lage relativ zum Fußpunkt).
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  function sample(seated, k) {
    const W = Math.ceil(156 * k), Hh = Math.ceil(196 * k), ox = Math.round(W * 0.45), oy = Hh - Math.ceil(12 * k);
    off.width = W; off.height = Hh;
    offCtx.clearRect(0, 0, W, Hh);
    drawFigure(offCtx, ox, oy, k, seated);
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
  function drawBurst(g, data, ox, oy, tx, ty, t) {
    const { parts, cell } = data;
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

  // Sprechblase über dem Kopf (Cursor blendet die Figur), bleibt innerhalb des Canvas der Station
  function drawQuip(g, box, hb, text, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.font = '600 15px Karla, system-ui, sans-serif';
    const w = g.measureText(text).width + 24, h = 36;
    const bx = clamp(hb.x + hb.w / 2 - w / 2, box.x + 6, box.x + box.w - w - 6);
    const by = Math.max(box.y + 6, hb.y - h - 14);
    g.fillStyle = '#F4F7F5';
    g.beginPath(); g.roundRect(bx, by, w, h, 12); g.fill();
    const tx = clamp(hb.x + hb.w / 2, bx + 14, bx + w - 14);
    g.beginPath(); g.moveTo(tx - 8, by + h); g.lineTo(tx + 8, by + h); g.lineTo(tx, by + h + 9); g.fill();
    g.fillStyle = '#111'; g.textBaseline = 'middle';
    g.fillText(text, bx + 12, by + h / 2 + 1);
    g.restore();
  }

  // ---------- Ablauf ----------
  // phase: wait → walk → wave → idle (am Sender) · out (zerfällt) · wire (im Kabel) · in (setzt sich zusammen) · stage (sitzt)
  const F = { phase: reduce || seen ? 'idle' : 'wait', t: 0, x: -50, speed: 95, at: 'A', qv: 0, burst: null, glow: 0 };
  let raf = 0, last = 0, talking = false, typing = false, seatDip = 0, seatV = 0, dazzle = 0;
  const ptr = { x: -9999, y: -9999, fine: matchMedia('(hover: hover) and (pointer: fine)').matches };
  const emit = (name) => window.dispatchEvent(new Event(name));
  function setPhase(p) {
    if (F.phase === 'stage' && p !== 'stage') emit('wackel:leave');
    const was = F.phase;
    F.phase = p; F.t = 0;
    if (p === 'stage' && was !== 'stage') emit('wackel:land');
  }
  const nudge = (s) => { if (!reduce) head.nudge(s); };

  // Sprechrhythmus ohne Ton: Silben unterschiedlicher Länge
  let syl = 0, sylLen = 0.17, amp = 0.7;
  function mouth(dt) {
    syl += dt / sylLen;
    if (syl >= 1) { syl -= 1; sylLen = 0.11 + Math.random() * 0.15; amp = 0.4 + Math.random() * 0.6; }
    return Math.sin(syl * Math.PI) * amp;
  }

  function setCable(fill, pulse, now) {
    if (!cable.total) return;
    const f = Math.round(clamp(fill, 0, 1) * 2000) / 2000;
    if (f !== cable.fill) {
      cable.fill = f;
      const offset = cable.total * (1 - f);
      for (const el of cLit) { el.setAttribute('stroke-dashoffset', offset.toFixed(1)); el.style.visibility = f > 0.002 ? 'visible' : 'hidden'; }
      const on = f >= 0.999;
      if (on !== cable.on) { cable.on = on; cPin.setAttribute('fill', on ? '#F58220' : '#3a4741'); }
    }
    if (pulse < 0) {
      if (cable.pulse !== -1) { cable.pulse = -1; cPulse.style.display = 'none'; }
      return;
    }
    if (cable.pulse < 0) cPulse.style.display = '';
    cable.pulse = pulse;
    const at = (v) => cLen.getPointAtLength(clamp(v, 0, 1) * cable.total);
    const p = at(pulse), r = 9 + Math.sin(now / 110) * 2;
    cHead.setAttribute('cx', p.x.toFixed(1)); cHead.setAttribute('cy', p.y.toFixed(1)); cHead.setAttribute('r', (r * 2.2).toFixed(1));
    const dir = F.at === 'A' ? -1 : 1;
    bits.forEach((b, i) => {
      const q = at(pulse + (dir * (i + 1) * 11) / cable.total), j = Math.sin(now / 90 + (i + 1) * 1.7) * 3.5;
      b.setAttribute('transform', `translate(${(q.x + j).toFixed(1)} ${(q.y - j).toFixed(1)})`);
    });
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (dirty) measure();
    const A = M.A, B = M.B;
    if (!A) return;
    F.t += dt;
    const sy = window.scrollY, vh = window.innerHeight;
    const q = B ? (sy - M.y0) / (M.y1 - M.y0) : 0;
    const onScreen = (st) => M.top + st.box.y - sy < vh && M.top + st.box.y + st.box.h - sy > 0;
    const visA = onScreen(A), visB = !!B && onScreen(B);
    // Sitzplatz im Fenster: Die Figur setzt sich nur zusammen, wenn man ihren Kopf sehen kann, und sie gilt als
    // verlassen, sobald sie ganz nach oben aus dem Bild gescrollt ist. Dazwischen liegt eine Figurhöhe Abstand.
    const footB = B ? M.top + B.foot.y - sy : 0;
    const canLand = visB && footB - RIG.chinY * B.k > M.hb + 10;
    const scrolledPast = !!B && footB < M.hb - 20;

    let walking = false, waving = false;
    let figure = null;      // { at, x, y, k, seated }
    let burst = null;       // { at, x, y, tx, ty, t, fade, k, seated }
    let senderOn = 0, fill = 0, pulse = -1;
    const anchor = (at) => {
      if (at === 'A') {
        const x = F.phase === 'out' ? F.x : A.rest.x;
        return { at, x, y: A.top(x) + 1, k: A.k, seated: false, tx: A.sender.x + RIG.feed.x * A.sender.ks, ty: A.sender.y + RIG.feed.y * A.sender.ks };
      }
      return { at, x: B.foot.x, y: B.foot.y, k: B.k, seated: true, tx: B.port.x, ty: B.port.y };
    };

    if (reduce) {
      // Ohne Bewegung: Die Figur sitzt am Schreibtisch, das Kabel ist fest verbunden. Sie beginnt, wenn man sie sieht.
      if (B) {
        figure = anchor('B'); fill = 1;
        const top = M.inView.top - sy, bottom = M.inView.bottom - sy;
        const share = (Math.min(vh, bottom) - Math.max(0, top)) / Math.max(1, bottom - top);
        if (share > 0.45 && F.phase !== 'stage') setPhase('stage');
        else if (share <= 0 && F.phase === 'stage') setPhase('idle');
      } else figure = { at: 'A', x: A.rest.x, y: A.rest.y, k: A.k, seated: false };
    } else {
      if (F.phase === 'wait') {
        // Seite weiter unten geladen: Die Figur ist schon unterwegs und kommt gleich am Monitor an
        if (B && q >= 1) { F.at = 'A'; F.qv = 0.7; F.x = A.rest.x; setPhase('wire'); }
        // sonst läuft sie los, sobald man das Band sieht
        else if (F.t > 0.7 && M.top + A.rest.y - sy < vh - 24) {
          F.x = -40 * A.k; F.speed = Math.max(95, (A.rest.x - F.x) / 2.4);
          setPhase('walk');
        }
      }
      if (F.phase === 'walk' || F.phase === 'wave' || F.phase === 'idle') {
        if (F.phase === 'walk') {
          walking = true;
          F.x += F.speed * dt;
          if (F.x >= A.rest.x) { F.x = A.rest.x; setPhase('wave'); nudge(0.6); markSeen(); }
        } else if (F.phase === 'wave') {
          waving = true; F.x = A.rest.x;
          if (F.t > 1.7) setPhase('idle');
        } else F.x = A.rest.x;
        figure = { at: 'A', x: F.x, y: A.top(F.x) + 1, k: A.k, seated: false };
        // losgescrollt: Figur zerfällt und fließt in den Sender
        if (B && q > 0.12) {
          F.at = 'A'; markSeen();
          // Sender nicht im Bild und Ziel schon erreicht (Sprung, Direktlink): gleich ins Kabel
          if (!visA && q >= 1) { F.qv = 0.7; figure = null; setPhase('wire'); }
          else { F.qv = 0; F.burst = sample(false, A.k); setPhase('out'); nudge(1.2); }
        }
      }
      if (F.phase === 'stage') {
        if (!B) setPhase('idle');
        else {
          figure = anchor('B'); fill = 1;
          // weit zurückgescrollt: Figur zerfällt in den Monitor und reist zurück
          if (q < 0.4) {
            F.at = 'B';
            if (!visB) { F.qv = 0.3; figure = null; setPhase('wire'); }
            else { F.qv = 1; F.burst = sample(true, B.k); setPhase('out'); }
          } else if (scrolledPast) {
            // weiter unten auf der Seite: Die Figur wartet im Kabel, bis man zurückkommt
            F.at = 'B'; F.qv = 1; figure = null; setPhase('wire');
          }
        }
      }
      if (F.phase === 'out' || F.phase === 'wire' || F.phase === 'in') {
        if (!B) { F.burst = null; F.x = A.rest.x; setPhase('idle'); }
        else if (F.phase === 'out') {
          const t = Math.min(1, F.t / DUR);
          burst = { ...anchor(F.at), t, fade: 1 - t * 7 };
          figure = null;
          fill = F.at === 'B' ? 1 : 0;
          if (F.at === 'A') senderOn = Math.min(1, t * 3); else F.glow = 1;
          if (t >= 1) { F.burst = null; burst = null; setPhase('wire'); }
        } else if (F.phase === 'wire') {
          // Energie folgt der Scrollposition, mit etwas Trägheit, damit man sie auch bei Sprüngen laufen sieht
          const goal = clamp(q, 0, 1);
          const step = Math.max(0.35 * dt, Math.abs(goal - F.qv) * Math.min(1, dt * 7));
          F.qv += clamp(goal - F.qv, -step, step);
          fill = F.qv; pulse = F.qv;
          const to = F.qv >= 0.995 && q >= 1 ? (canLand ? 'B' : '') : F.qv <= 0.005 && q <= 0.02 ? 'A' : '';
          if (to) {
            F.at = to; F.x = A.rest.x;
            F.burst = sample(to === 'B', to === 'B' ? B.k : A.k);
            if (to === 'B') emit('wackel:rx');
            setPhase('in');
          }
        } else {
          const t = Math.min(1, F.t / DUR);
          burst = { ...anchor(F.at), t: 1 - t, fade: (t - 0.86) / 0.14 };
          fill = F.at === 'B' ? 1 : 0;
          if (F.at === 'A') senderOn = Math.max(0, 1 - t * 1.2); else F.glow = 1;
          if (t >= 1) {
            F.burst = null; burst = null;
            if (F.at === 'B') { setPhase('stage'); seatV = 60; nudge(1.2); figure = anchor('B'); }
            else { setPhase('idle'); nudge(1); figure = { at: 'A', x: A.rest.x, y: A.rest.y, k: A.k, seated: false }; }
          }
        }
      }
    }

    // Körper, Mund und Trägheit der Augen
    const seated = !!figure && figure.seated;
    rig.update(dt, { walking, waving, typing: typing && seated, talking: talking && seated, speed: F.speed / A.k, still: reduce });
    hs.target = talking && !reduce ? mouth(dt) : 0;
    if (!reduce) head.update(dt, walking ? Math.sin(rig.state.phase * 2) * 700 : 0);

    // Stuhl federt beim Hinsetzen nach
    seatV += (-seatDip * 260 - seatV * 14) * dt; seatDip += seatV * dt;
    const dip = F.phase === 'stage' && !reduce ? clamp(seatDip, -1, 2.4) : 0;

    let headBox = null, headIn = null;
    const paint = (st, body) => {
      const g = st.ctx;
      g.setTransform(st.d, 0, 0, st.d, 0, 0);
      g.clearRect(0, 0, st.box.w, st.box.h);
      g.translate(-st.box.x, -st.box.y);
      body(g);
    };
    const paintWho = (g, at) => {
      if (burst && burst.at === at && F.burst) {
        if (burst.fade > 0) { g.save(); g.globalAlpha = Math.min(1, burst.fade); drawFigure(g, burst.x, burst.y, burst.k, burst.seated); g.restore(); }
        if (burst.fade < 1) drawBurst(g, F.burst, burst.x, burst.y, burst.tx, burst.ty, burst.t);
      } else if (figure && figure.at === at) {
        headBox = drawFigure(g, figure.x, figure.y + (at === 'B' ? dip * figure.k : 0), figure.k, figure.seated);
        headIn = st(at);
      }
    };
    const st = (at) => (at === 'A' ? A : B);

    if (visA) {
      paint(A, (g) => {
        g.save(); g.translate(A.sender.x, A.sender.y); g.scale(A.sender.ks, A.sender.ks); rig.sender(g, senderOn, now); g.restore();
        paintWho(g, 'A');
      });
    }
    if (visB) {
      paint(B, (g) => {
        g.save(); g.translate(B.foot.x, B.foot.y); g.scale(B.k, B.k); rig.chair(g, dip * 0.6); rig.keyboard(g); g.restore();
        paintWho(g, 'B');
        // Monitor leuchtet kurz auf, wenn die Figur hinein- oder herausfließt
        if (F.glow > 0) {
          const p = B.port, rr = 60 + (1 - F.glow) * 40;
          const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
          gr.addColorStop(0, `rgba(245, 130, 32, ${0.45 * F.glow})`); gr.addColorStop(1, 'rgba(245, 130, 32, 0)');
          g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, rr, 0, Math.PI * 2); g.fill();
        }
      });
    }
    F.glow = Math.max(0, F.glow - dt * 2.2);

    // Cursor-Spotlight direkt auf dem Kopf: Figur kneift die Augen zu und beschwert sich
    const px = ptr.x - M.left + window.scrollX, py = ptr.y + sy - M.top;
    const hovering = ptr.fine && headBox && !reduce && px > headBox.x && px < headBox.x + headBox.w && py > headBox.y && py < headBox.y + headBox.h;
    dazzle = hovering ? Math.min(1.6, dazzle + dt) : Math.max(0, dazzle - dt * 2);
    hs.squint += ((dazzle > 0.2 ? 1 : 0) - hs.squint) * Math.min(1, dt * 14);
    if (headBox && headIn && dazzle > 0.3) {
      const g = headIn.ctx;
      g.setTransform(headIn.d, 0, 0, headIn.d, 0, 0); g.translate(-headIn.box.x, -headIn.box.y);
      drawQuip(g, headIn.box, headBox, DAZZLE_TEXT[document.documentElement.lang === 'en' ? 'en' : 'de'], Math.min(1, (dazzle - 0.3) * 4));
    }

    setCable(fill, reduce ? -1 : pulse, now);
  }

  // ---------- Eingaben ----------
  const onMove = (e) => {
    if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; }
    hs.look.x = clamp((e.clientX / window.innerWidth - 0.3) * 2, -1, 1);
    hs.look.y = clamp((e.clientY / window.innerHeight - 0.4) * 2, -1, 1);
  };
  const onTalk = (e) => { talking = !!e.detail; };
  const onTyping = (e) => { typing = !!e.detail; };
  const onNudge = () => nudge(1);
  const remeasure = () => { dirty = true; };

  const ro = new ResizeObserver(remeasure);
  ro.observe(layer);
  let known = 0;
  const watch = () => {
    const els = document.querySelectorAll('[data-station], [data-station-port], .wscene');
    if (els.length === known) return;
    known = els.length;
    for (const el of els) ro.observe(el);
    remeasure();
  };
  watch();
  // Sektionen laden nach: neue Stationen aufnehmen
  const mo = new MutationObserver(watch);
  mo.observe(layer, { childList: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure).catch(() => {});

  last = performance.now();
  raf = requestAnimationFrame(frame);
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('wackel:talk', onTalk);
  window.addEventListener('wackel:typing', onTyping);
  window.addEventListener('wackel:nudge', onNudge);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect(); mo.disconnect();
    window.removeEventListener('resize', remeasure);
    window.removeEventListener('load', remeasure);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('wackel:talk', onTalk);
    window.removeEventListener('wackel:typing', onTyping);
    window.removeEventListener('wackel:nudge', onNudge);
    svg.remove();
  };
}
