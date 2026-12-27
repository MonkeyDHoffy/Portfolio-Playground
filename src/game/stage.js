// Bühnen-System der Wackelkopf-Figur. Fester Teil der Seite, keine Ebene, die über der Seite schwebt.
//
// Sektionen melden Stationen an, das System verbindet sie mit einem Kabel:
//   [data-station="sender"]  Laufband unter dem Hero. Die Figur läuft herein, winkt und bleibt neben dem Sender (dem
//                            Peilradar, game/antenna.js, dasselbe wie auf dem Schreibtisch). Das
//                            Band läuft unter ihr nach links weg: Sie geht dagegen an, also auf der Stelle. Bleibt
//                            sie stehen (geblendet), nimmt das Band sie mit, danach holt sie wieder auf.
//                            Seite im Umbau: Sie trägt hier einen Bauhelm und hämmert am Peilradar, über ihr steht
//                            das Schild (.wst-sign, sections/Ticker.tsx). Den Platz bekommt es in measure().
//   [data-station="desk"]    Schreibtisch in „Über mich“. Die Figur sitzt und tippt. Das Kabel steckt im Rechner
//                            unter dem Tisch ([data-station-pc]) und läuft von dort weiter. Vom Rechner geht es
//                            zum Monitor ([data-station-port]) und zur Antenne neben der Tastatur: Aus ihr setzt
//                            sich die Figur zusammen, in sie zerfällt sie wieder.
//   [data-station="device"]  Handy statt Schreibtisch: hoffjaOS läuft dort auf einem Smartphone (sections/About.tsx).
//                            Kein Halt für die Figur und nichts zu zeichnen. Die Bahn vom Sender steckt oben im
//                            Gerät, unten geht sie zu den Skills weiter. Kommt die Energie an, fährt es hoch.
//   [data-station="skills"]  Skills. Hier hält die Figur nicht: Das Kabel läuft als Stamm durch die Liste, Querleitungen
//                            zweigen zu jeder Spalte ab. Ein Skill leuchtet auf, sobald die Energie an ihm vorbeiläuft.
//   [data-station="window"]  Bildfläche der Brain-Food-Karte. Die Figur taucht darin auf, klopft an die Scheibe und winkt.
//                            Alle Projektkarten (.pt) sind Monitore am Kabel: Sie sind dunkel, bis die Energie bei
//                            ihnen ankommt. Große Karten hängen je Reihe an einem Abzweig des Kabels und folgen dem
//                            Scrollen. Die kleinen versorgt Brain Food über eine Sammelschiene in den Lücken des
//                            Rasters, eine nach der anderen. Die Schiene läuft mit der Zeit, weil die Figur dann in
//                            der Karte sitzt und die Energie steht. Reihen weiter unten warten, bis man sie sieht.
//   [data-station="contact"] Kontaktformular. Kein Halt: Die Bahn läuft vorbei, ein Abzweig steckt im Formular.
//   [data-station="game"]    Spielfeld am Seitenende, die Endstation. Die Bahn steckt links im Spielfeld. Die Figur
//                            zeichnet das Spiel selbst (game/flug.js): Die Bühne meldet ihm über data-figure am
//                            Element, ob die Figur gerade dort ist ("1") oder noch im Kabel steckt ("0").
// Stationen mit Figur bringen ein eigenes <canvas class="wst-canvas"> mit. Es liegt im Layout der Sektion und scrollt mit.
// canvas.wst-view (große Ansicht der Karte) zeigt dieselbe Figur noch einmal, unabhängig von der Reise.
//
// Das Kabel ist als Leiterbahn einer Platine gezeichnet: flache Bahnen mit 45°-Knicken, Lötaugen an Abzweigen und
// Skills, Steckerleisten an Monitor und Karte. Es besteht aus festen SVG-Stücken im Seitenlayout. Vermessen wird nur
// beim Laden und wenn sich das Layout ändert, nie beim Scrollen. Beim Scrollen bewegt sich nur die Energie: Jede Scrollposition gehört zu einer
// Kabellänge (Stützpunkte in M.keys), die Energie läuft dieser Länge weich hinterher. Hält die Energie an einem Halt
// (M.stops), setzt sich die Figur dort aus Pixeln und Code zusammen. Scrollt man weiter, zerfällt sie wieder und reist
// als Energie weiter. Zurückscrollen = derselbe Weg zurück.
// Ebenen: Sektionen (1) < Kabel (2) < Laufband, Projekte und Stimmen (3) < Header.
//
// Klassen, die das System außerhalb seiner eigenen Elemente setzt:
//   <html>.wst-on                  Die Bühne läuft. Das Spiel wartet dann mit seiner Figur auf das Kabel.
//   <html>.wst-wired / .wst-live   Skills sind am Kabel und erscheinen mit der Energie (Regeln in global.css)
//   .is-on                         an Skill, Spaltentitel oder Knotenpunkt: Die Energie ist vorbeigelaufen
//   .pt[data-power]                "on" = Monitor hat Strom, "off" = hatte Strom und ist wieder aus. Ohne Angabe
//                                  ist er aus, solange .wst-wired steht. data-boot = springt sichtbar an (Runde um
//                                  den Rahmen, Bildröhre), --tap = Stelle am Rahmen, an der die Energie ankommt.
//                                  Aussehen: components/projects/ProjectTile.tsx
//
// Ereignisse auf window:
//   raus:  'wackel:rx' (die Energie kommt am Monitor oder am Gerät an), 'wackel:land' (die Figur sitzt am
//          Schreibtisch), 'wackel:leave' (sie hat ihn verlassen)
// Der Monitor läuft nur, solange die Figur am Schreibtisch sitzt: Dafür steht an der Szene (.wscene) data-signal
// ('on' oder 'off', siehe step). desktop/MonitorOS.tsx liest es und fährt hoch oder geht aus. Am Gerät (Handy,
// .wphone) gibt es keine Figur: Dort steht das Signal, sobald die Energie einmal angekommen ist.
//   rein:  'wackel:talk' (detail: true/false, Mund klappt), 'wackel:typing' (tippt), 'wackel:nudge' (Kopf wackelt),
//          'contact:sent' (Nachricht verschickt: Der Abzweig am Formular blitzt auf)
// Unter den React-Teilen der Szene laufen zusätzlich 'wackel:cue', 'wackel:skip', 'wackel:ask' und 'wackel:say'
// (Sprechblase und Monitor, siehe sections/About.tsx und components/desktop); die Bühne selbst hört darauf nicht.

import { createHead } from './head';
import { createRig, RIG } from './rig';
import { createAntenna, ANT } from './antenna';
import { snapK, PX, STEP, STEP_MAX, HIT_X } from './body';
import { isLite, goLite } from '../lib/lite';

const SEEN_KEY = 'jh.walker';
const NS = 'http://www.w3.org/2000/svg';
const DUR = 0.85;        // Dauer von Zerfall und Zusammensetzen in Sekunden
const HURRY = 0.9;       // Am Band zerfällt die Figur bis zu so viel schneller, wenn die Seite schon weitergescrollt ist
const BOOT_LEAD = 0.15;  // So viel länger als DUR braucht der Monitor zum Hochfahren (BOOT_MS in desktop/MonitorOS.tsx)
const UNITS = 56;        // Bühnenmaß: Die stehende Figur ist 56 „Bühnen-Einheiten“ hoch
const ANCHOR = 0.6;      // Unterwegs steht die Spitze der Energie auf 60 % der Fensterhöhe
const EARLY = 0.8;       // In den Skills auf 80 %: Ein Skill erscheint, kurz nachdem er ins Bild kommt
const TRUNK_RATE = 8;    // Querleitungen füllen sich achtmal so schnell wie der Stamm
const ZONE_SPEED = 620;  // Höchsttempo der Energie in den Skills (px/s), damit man die Reihe aufleuchten sieht
const BUST = 111;        // Fenster: so viele Figur-Einheiten sind zu sehen (Scheitel bis Brust)
const BUST_CUT = 50;     // Fenster: so weit über dem Fußpunkt schneidet die Unterkante die Figur ab
const WIRE_WAIT = 3000;  // So lange (ms) warten die Skills gedimmt darauf, dass ihre Nachbarsektionen geladen sind
const BUS_UP = 18;       // Skills: so weit über den Spaltentiteln läuft die Querleitung
const AUX = 8;           // Abstand der Begleitbahnen vom Stamm, zugleich Raster der Steckerleisten
const TILE_ANCHOR = 0.7; // Große Fenster springen an, wenn ihr Abzweig auf 70 % der Fensterhöhe steht
const FORM_ANCHOR = 1;   // Kontakt: Die Energie ist am Abzweig ins Formular, sobald der Knopf unten ins Bild kommt
const TAP_UP = 14;       // So weit über einer Reihe großer Fenster läuft ihr Abzweig
const BUS_LEAD = 0.35;   // Sekunden, die Brain Food allein leuchtet, bevor die Sammelschiene losläuft
const BUS_SPEED = 820;   // Tempo der Energie auf der Sammelschiene (px/s)
const BUS_ARM = 0.8;     // Eine Reihe kleiner Fenster ist dran, sobald ihre Oberkante auf 80 % der Fensterhöhe steht.
const BUS_ARM_FAR = 1;   // Hängt sie an einer Steigleitung, schon am unteren Fensterrand: Die Energie hat noch Weg vor sich
const CHAIN_SPEED = 560; // Tempo der Energie vom Rechner zu Monitor und Antenne (px/s)
const LAP_R = 17;        // Eckenradius des Rahmens, um den der Lichtpunkt eines Fensters läuft
const SIGS = 7;          // Signale: so viele kurze Striche laufen auf der leuchtenden Bahn zur Spitze
const SIG_GAP = 210;     // Abstand zwischen zwei Signalen (px)
const SIG_SPEED = 170;   // Tempo der Signale (px/s)
const DAZZLE_TEXT = { de: 'Hey, das blendet!', en: 'Hey, that’s blinding!' };
const CADENCE = 2.3;     // Laufband: mehr Schritte je Sekunde sollen es auf der Stelle nicht sein, sonst werden die Schritte länger
const DRIFT = 80;        // Laufband: so weit (px) nimmt das Band die Figur höchstens mit, wenn sie stehen bleibt
const SIGN_GAP = 172;    // Schild: so viele Figur-Einheiten über dem Band endet die Tafel (Scheitel des Helms plus Luft)
const SIGN_POST = 40;    // Schild: so viele Figur-Einheiten links von der Figur steht der Pfosten
const STROLL_MS = 40;    // Gehtakt: Arbeitet die Figur nur auf der Stelle, wird sie etwa zwanzigmal je Sekunde gezeichnet (schwache Geräte: zehnmal)
const CALM_MS = 170;     // Ruhiger Takt: Steht die Figur nur da, wird sie etwa sechsmal je Sekunde gezeichnet
const REST_MS = 3200;    // So lange nach der letzten Bewegung laufen die Signale auf der Bahn noch weiter
const BOOT_MS = 1800;    // Danach ist das Anspringen eines Fensters vorbei (längste Folge: 780 ms Runde + 690 ms Bild)
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const n1 = (v) => v.toFixed(1);

// Linienzug als Leiterbahn: Jede Ecke wird mit einem 45°-Stück abgeschrägt. Ein dritter Wert an einem Punkt
// ([x, y, c]) begrenzt die Schräge dieser Ecke, 0 = rechter Winkel (für Abzweige, auf denen ein Lötauge sitzt).
function tracePath(pts, cMax) {
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
    const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by), c = Math.min(pts[i][2] ?? cMax, l1 / 2, l2 / 2);
    if (c < 0.5) { d += ` L${n1(bx)} ${n1(by)}`; continue; }
    d += ` L${n1(bx - ((bx - ax) / l1) * c)} ${n1(by - ((by - ay) / l1) * c)} L${n1(bx + ((cx - bx) / l2) * c)} ${n1(by + ((cy - by) / l2) * c)}`;
  }
  const e = pts[pts.length - 1];
  return `${d} L${n1(e[0])} ${n1(e[1])}`;
}
// Gefüllte Länge eines Stücks, wenn die Energie e weit über seinen Anfang hinaus ist. Abschnitte in ph
// ([Länge, Tempo]) füllen sich mit eigenem Tempo, alles danach 1:1.
function phased(e, ph) {
  if (e <= 0) return 0;
  let out = 0;
  if (ph) for (const [len, rate] of ph) {
    const need = len / rate;
    if (e <= need) return out + e * rate;
    out += len; e -= need;
  }
  return out + e;
}
// Lichtsaum einer leuchtenden Bahn: acht breite, fast durchsichtige Striche übereinander, von außen nach innen.
// Zusammen ergeben sie einen weichen Schein, ohne Filter, die beim Scrollen teuer wären.
const HALO = [8, 7, 6, 5, 4, 3, 2, 1].map((i) => `<path class="wst-c wst-c-h wst-c-h${i}"/>`).join('');
// Steckerleiste: fünf Kontakte quer zur Bahn, der mittlere führt die Energie. x0 = Anfang der Kontakte, gemessen
// am Ende der Bahn in Laufrichtung.
const fingers = (x0) => [-2, -1, 0, 1, 2].map((i) => `<rect${i ? '' : ' class="wst-c-pin"'} x="${x0}" y="${n1(i * AUX - 1.8)}" width="10" height="3.6"/>`).join('');

// Im Fenster: erst klopfen, dann winken, dann kurz Ruhe
const windowAct = (t) => { const c = t % 7.2; return { knocking: c > 0.5 && c < 1.75, waving: c > 2.4 && c < 4.2 }; };

/**
 * @param {{ assets?: string }} [opts]
 * @returns {() => void} Aufräumen
 */
export function initStage(opts = {}) {
  const layer = document.querySelector('.content-layer');
  if (!layer) return () => {};
  const ASSETS = opts.assets || '/assets/game/';
  // Signal für den Monitor am Schreibtisch (data-signal an der Szene, siehe step): 'on', solange die Figur dort sitzt
  let signal = 'off';
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch { /* ohne Speicher weiter */ }
  const markSeen = () => { try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* egal */ } };

  const head = createHead(ASSETS);
  const hs = head.state;
  const rig = createRig();
  const antenna = createAntenna();      // Peilradar auf dem Schreibtisch, zeichnet sich selbst (game/antenna.js)
  const beacon = createAntenna();       // dasselbe Peilradar am Laufband: der Sender neben der Figur

  // Skills hängen am Kabel und sind versteckt, bis die Energie vorbeiläuft (.wst-wired am <html>, Regeln in
  // global.css). Die Klasse steht schon, bevor die Sektion nachgeladen ist: So blitzt beim Laden mitten in der
  // Liste nichts auf. Lässt sich die Liste nicht anschließen, fällt die Klasse nach WIRE_WAIT wieder weg.
  const root = document.documentElement;
  const wireBy = performance.now() + WIRE_WAIT;
  root.classList.add('wst-on');
  root.classList.add('wst-wired');

  // ---------- Spitze der Energie: leuchtender Punkt mit Schweif, als eigene Elemente über den Kabelstücken ----------
  const pulseEl = document.createElement('div');
  pulseEl.className = 'wst-pulse';
  pulseEl.setAttribute('aria-hidden', 'true');
  pulseEl.innerHTML = `<b></b>${'<i></i>'.repeat(7)}`;
  layer.appendChild(pulseEl);
  const pHead = pulseEl.querySelector('b'), pBits = [...pulseEl.querySelectorAll('i')];
  let pulseOn = false;
  // Signale auf der leuchtenden Bahn. Reihenfolge im Layout: Bahnen < Lötpunkte < Signale < Spitze.
  const sigEl = document.createElement('div');
  sigEl.className = 'wst-sigs';
  sigEl.setAttribute('aria-hidden', 'true');
  sigEl.innerHTML = '<i></i>'.repeat(SIGS);
  layer.insertBefore(sigEl, pulseEl);
  const sigBits = [...sigEl.querySelectorAll('i')];
  let sigOn = false;
  const nodeMark = document.createComment('wst');
  layer.insertBefore(nodeMark, sigEl);

  // ---------- Bahnstücke: je ein kleines SVG, wiederverwendet über Vermessungen hinweg ----------
  // kind: '' = Hauptbahn, 'thin' = Querleitung in den Skills, 'aux' = Begleitbahn neben dem Stamm
  const wires = new Map();
  function wire(id, kind = '') {
    let w = wires.get(id);
    if (!w) {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', `wst-cable${kind ? ` wst-cable--${kind}` : ''}`);
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = `
        <path class="wst-c wst-c-edge"/>
        <path class="wst-c wst-c-base"/>
        <g class="wst-c-lit" style="visibility:hidden">${HALO}<path class="wst-c wst-c-energy"/><path class="wst-c wst-c-core"/></g>
        <g class="wst-c-socket" style="display:none">${fingers(-3)}</g>
        <g class="wst-c-plug" style="display:none">${fingers(-9)}</g>`;
      layer.insertBefore(svg, nodeMark);
      w = {
        svg, paths: [...svg.querySelectorAll('path')], lit: svg.querySelector('.wst-c-lit'),
        litPaths: [...svg.querySelectorAll('.wst-c-lit path')], jacket: svg.querySelector('.wst-c-base'),
        plug: svg.querySelector('.wst-c-plug'), pin: svg.querySelector('.wst-c-plug .wst-c-pin'),
        socket: svg.querySelector('.wst-c-socket'), pin0: svg.querySelector('.wst-c-socket .wst-c-pin'),
        d: '', len: 0, fill: -1, on: null, on0: null, used: false, poly: null,
      };
      wires.set(id, w);
    }
    w.used = true;
    return w;
  }
  // Verlauf setzen. Geschrieben wird nur, wenn er sich geändert hat. Liefert die Länge.
  // ps = Größe der Steckerleiste am Ende (1 = volle Größe), für kleine Geräte
  function setWire(w, raw, { plug = false, socket = false, c = 14, ps = 1 } = {}) {
    const pts = raw.filter((p, i) => i === 0 || dist(raw[i - 1], p) > 0.5);
    if (pts.length < 2) { w.used = false; return 0; }
    const d = tracePath(pts, c) + (plug ? `p${ps.toFixed(2)}` : '') + (socket ? 's' : '');
    if (d !== w.d) {
      w.d = d;
      const path = tracePath(pts, c), xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), pad = 34;
      const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, bw = Math.max(...xs) - Math.min(...xs) + pad * 2, bh = Math.max(...ys) - Math.min(...ys) + pad * 2;
      w.svg.style.left = `${n1(x0)}px`; w.svg.style.top = `${n1(y0)}px`; w.svg.style.width = `${n1(bw)}px`; w.svg.style.height = `${n1(bh)}px`;
      w.svg.setAttribute('viewBox', `${n1(x0)} ${n1(y0)} ${n1(bw)} ${n1(bh)}`);
      for (const el of w.paths) el.setAttribute('d', path);
      w.len = w.jacket.getTotalLength();
      // Die Bahn besteht nur aus Geraden: Ihre Punkte als Linienzug merken, damit die Lage eines Punkts auf ihr
      // (Spitze, Schweif, Signale) ohne Abfrage am SVG berechnet werden kann
      const nums = path.match(/-?[\d.]+/g).map(Number), px = [], py = [], cum = [0];
      for (let i = 0; i < nums.length; i += 2) {
        px.push(nums[i]); py.push(nums[i + 1]);
        if (i) cum.push(cum[cum.length - 1] + Math.hypot(nums[i] - nums[i - 2], nums[i + 1] - nums[i - 1]));
      }
      w.poly = { px, py, cum };
      for (const el of w.litPaths) el.setAttribute('stroke-dasharray', `${n1(w.len)} ${n1(w.len + 4)}`);
      w.fill = -1; w.on = null; w.on0 = null;
      const turn = (a, b) => n1((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
      const e = pts[pts.length - 1], p = pts[pts.length - 2];
      w.plug.style.display = plug ? '' : 'none';
      if (plug) w.plug.setAttribute('transform', `translate(${n1(e[0])} ${n1(e[1])}) rotate(${turn(p, e)}) scale(${ps.toFixed(2)})`);
      w.socket.style.display = socket ? '' : 'none';
      if (socket) w.socket.setAttribute('transform', `translate(${n1(pts[0][0])} ${n1(pts[0][1])}) rotate(${turn(pts[0], pts[1])})`);
    }
    return w.len;
  }
  // Energie bis zur Länge l einblenden
  function fillWire(w, l) {
    const v = Math.round(clamp(l, 0, w.len) * 2) / 2;
    if (v === w.fill) return;
    w.fill = v;
    for (const el of w.litPaths) el.setAttribute('stroke-dashoffset', n1(w.len - v));
    w.lit.style.visibility = v > 0.4 ? 'visible' : 'hidden';
    const on = v >= w.len - 0.6, on0 = v > 0.4;
    if (on !== w.on) { w.on = on; w.pin.classList.toggle('is-on', on); }
    if (on0 !== w.on0) { w.on0 = on0; w.pin0.classList.toggle('is-on', on0); }
  }

  // Lötpunkte. kind: 'pad' = Lötauge am Skill mit Steg zum Bauteil · 'tap' = Lötpunkt mit Steg zum Chip des
  // Spaltentitels · 'via' = Lötauge an einem Abzweig des Stamms · 'dot' = Lötpunkt an einer Verbindung ·
  // 'tp' = Prüfpunkt am Ende einer Begleitbahn, mit Bezeichnung · 'tapd' / 'tapu' = Lötpunkt auf einer Schiene
  // mit Steg nach unten / oben zum Fenster. stub = Länge des Stegs bis zum Bauteil.
  const nodes = [];
  function node(i, x, y, kind, stub = 0, ref = '') {
    let el = nodes[i];
    if (!el) {
      el = document.createElement('i');
      el.setAttribute('aria-hidden', 'true');
      layer.insertBefore(el, sigEl);
      nodes[i] = el;
    }
    const key = `${kind}|${n1(stub)}|${ref}`;
    if (el.dataset.key !== key) {
      el.dataset.key = key;
      el.className = `wst-node wst-node--${kind}`;
      el.style.setProperty('--stub', `${n1(stub)}px`);
      if (ref) el.dataset.ref = ref; else delete el.dataset.ref;
    }
    el.style.display = '';
    el.style.left = `${n1(x)}px`; el.style.top = `${n1(y)}px`;
    return el;
  }

  // Punktraster hinter den Projektkarten, wie die Bohrungen einer Lochrasterplatine. Liegt unter allen Bahnen.
  const dotEls = [];
  function dots(i, x0, y0, x1, y1) {
    let el = dotEls[i];
    if (!el) {
      el = document.createElement('i');
      el.className = 'wst-dots';
      el.setAttribute('aria-hidden', 'true');
      const first = wires.values().next().value;
      layer.insertBefore(el, first ? first.svg : nodeMark);
      dotEls[i] = el;
    }
    el.style.display = '';
    el.style.left = `${n1(x0)}px`; el.style.top = `${n1(y0)}px`; el.style.width = `${n1(x1 - x0)}px`; el.style.height = `${n1(y1 - y0)}px`;
  }

  // Monitor an- und ausschalten. booted = false: Der Zustand wird nur gesetzt, ohne dass der Monitor sichtbar anspringt.
  let booted = false;
  const busC = [];        // Uhren der Sammelschiene je Gruppe (Sekunden), [0] = Reihe der Brain-Food-Karte
  // Ist das Anspringen oder Ausgehen vorbei, fallen data-boot und "off" wieder weg: Sonst hielten die beendeten
  // Animationen jedes Fensters dauerhaft eigene Ebenen im Browser fest, und jedes Bild der Seite würde teurer.
  const powerTimers = new Map();
  const settle = (el, ms, fn) => {
    clearTimeout(powerTimers.get(el));
    powerTimers.set(el, setTimeout(() => { powerTimers.delete(el); fn(); }, ms));
  };
  const setPower = (el, on) => {
    const was = el.dataset.power;
    if (on) {
      if (was === 'on') return;
      if (booted) { el.dataset.boot = '1'; settle(el, BOOT_MS, () => { delete el.dataset.boot; }); }
      else { delete el.dataset.boot; clearTimeout(powerTimers.get(el)); powerTimers.delete(el); }
      el.dataset.power = 'on';
    } else if (was === 'on') {
      el.dataset.power = 'off';
      delete el.dataset.boot;
      settle(el, 600, () => { if (el.dataset.power === 'off') delete el.dataset.power; });
    }
  };

  // ---------- Vermessen: nur beim Laden und wenn sich das Layout ändert ----------
  let M = { A: null, B: null, C: null, G: null, dev: null, sigHost: null, ct: null, stops: [], spine: [], fills: [], reveals: [], keys: [], zone: null, wired: null, probe: null, total: 0, maxS: Infinity, hb: 0, top: 0, left: 0, inView: null, bus: null, chain: null, tiles: new Set() };
  let dirty = true, deskKey = '';
  // Größe der Figur so runden, dass die Pixel ihres Körpers auf ganze Canvas-Pixel fallen: Dann ist er gestochen
  // scharf. Nur, wenn die Figur dadurch höchstens ein Achtel größer oder kleiner wird (und nie größer als max).
  // Sonst bleibt die Größe, und der Körper wird mit leicht weichen Pixelkanten gezeichnet.
  const crisp = (k, max = Infinity) => {
    const s = snapK(k, Math.min(3, window.devicePixelRatio || 1), max);
    return Math.abs(s / k - 1) <= 0.125 ? s : k;
  };
  const sizeCanvas = (st, w, h) => {
    const d = Math.min(3, window.devicePixelRatio || 1), c = st.canvas;
    const cw = Math.round(w * d), ch = Math.round(h * d);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    st.d = d; st.ctx = c.getContext('2d');
  };
  const fitCanvas = (st, host) => {
    const c = st.canvas, b = st.box;
    const hr = host.getBoundingClientRect(), lr = layer.getBoundingClientRect();
    c.style.left = `${b.x - (hr.left - lr.left)}px`; c.style.top = `${b.y - (hr.top - lr.top)}px`;
    c.style.width = `${b.w}px`; c.style.height = `${b.h}px`;
    sizeCanvas(st, b.w, b.h);
  };

  function measure() {
    dirty = false;
    const L = layer.getBoundingClientRect();
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height, r: r.right - L.left, b: r.bottom - L.top }; };
    // Lage ohne Transformationen: Eine Karte unter der Maus ist vergrößert, ihr Platz im Raster bleibt derselbe
    const flat = (el) => {
      let x = 0, y = 0;
      for (let e = el; e && e !== layer; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight, r: x + el.offsetWidth, b: y + el.offsetHeight };
    };
    const W = L.width, vh = window.innerHeight;
    const nav = document.querySelector('nav');
    // Zone oben im Fenster, die als verdeckt gilt: Header plus 20 px Luft (die Schwellen der Reise sind darauf abgestimmt)
    const hb = nav ? nav.offsetHeight + 20 : 0;
    const next = { A: null, B: null, C: null, G: null, dev: null, sigHost: null, ct: null, stops: [], spine: [], fills: [], reveals: [], keys: [], zone: null, wired: null, probe: null, total: 0, maxS: Infinity, hb, top: L.top + window.scrollY, left: L.left + window.scrollX, inView: null, bus: null, chain: null, tiles: new Set() };
    const abs = (y) => next.top + y;
    for (const w of wires.values()) w.used = false;
    let nodeN = 0, dotN = 0, over = null;

    // Stützpunkt „Scrollposition → Kabellänge“. Beide Werte wachsen streng, die Energie läuft höchstens
    // zehnmal so schnell wie die Seite.
    const pushKey = (s, len) => {
      const p = next.keys[next.keys.length - 1];
      if (p) s = Math.max(s, p[0] + Math.max(1, (len - p[1]) * 0.1));
      next.keys.push([s, len]);
      return s;
    };
    // Stück des Hauptkabels anhängen
    const addSpine = (id, pts, opt) => {
      const w = wire(id), len = setWire(w, pts, opt);
      const seg = { w, L0: next.total, len, pts };
      next.spine.push(seg);
      next.fills.push({ w, L0: next.total, ph: null });
      next.total += len;
      return seg;
    };
    // Jede Ecke des Stücks erreicht die Energie, wenn die Ecke auf der Ankerlinie steht, spätestens bei „cap“.
    // marks = weitere Stellen auf dem Stück mit eigener Ankerlinie: { run: Weg ab Anfang, y, a: Anteil der Fensterhöhe }
    // endA = Ankerlinie für das Ende des Stücks
    const anchorKeys = (seg, cap, marks = [], endA = ANCHOR) => {
      let all = 0, run = 0;
      for (let i = 1; i < seg.pts.length; i++) all += dist(seg.pts[i - 1], seg.pts[i]);
      const list = [...marks];
      for (let i = 1; i < seg.pts.length; i++) {
        run += dist(seg.pts[i - 1], seg.pts[i]);
        list.push({ run, y: seg.pts[i][1], a: i === seg.pts.length - 1 ? endA : ANCHOR });
      }
      list.sort((p, q) => p.run - q.run);
      for (const m of list) pushKey(Math.min(abs(m.y) - m.a * vh, cap), seg.L0 + (m.run / (all || 1)) * seg.len);
    };

    // ---------- Projektkarten als Monitore am Kabel ----------
    // Karten nach Reihen ordnen, jede Reihe von links nach rechts
    const rowsOf = (els) => {
      const rows = [];
      for (const el of els) {
        const t = { el, r: flat(el) };
        const row = rows.find((q) => Math.abs(q.y - t.r.y) < 8);
        if (row) row.list.push(t); else rows.push({ y: t.r.y, b: t.r.b, list: [t] });
      }
      rows.sort((a, b) => a.y - b.y);
      for (const row of rows) { row.list.sort((a, b) => a.r.x - b.r.x); row.b = Math.max(...row.list.map((t) => t.r.b)); }
      return rows;
    };
    // Stelle am Rahmen, an der die Energie eine Karte erreicht: side = Kante, f = Anteil entlang der Kante.
    // Gemessen als Weg auf dem Rahmen in Tausendsteln: Er beginnt oben links hinter der Ecke und läuft im Uhrzeigersinn.
    const setTap = (t, side, f) => {
      const w = t.r.w - 2, h = t.r.h - 2, q = (Math.PI * LAP_R) / 2, a = w - 2 * LAP_R, b = h - 2 * LAP_R;
      const u = clamp(w * f, LAP_R, w - LAP_R) - LAP_R, v = clamp(h * f, LAP_R, h - LAP_R) - LAP_R;
      const way = side === 'top' ? u : side === 'right' ? a + q + v : side === 'bottom' ? 2 * a + 2 * q + b - u : 2 * a + 3 * q + 2 * b - v;
      const val = `${n1((way / (2 * (a + b) + 4 * q)) * 1000)}px`;
      if (t.el.style.getPropertyValue('--tap') !== val) t.el.style.setProperty('--tap', val);
      next.tiles.add(t.el);
    };
    // Große Karten: Je Reihe zweigt eine Leiterbahn vom Kabel ab und tippt jede Karte von oben an. Die äußerste
    // Karte hängt am Ende der Leitung, die anderen an einem Lötpunkt. Liefert die Stellen der Abzweige am Kabel.
    const wireBig = (seg, g) => {
      const marks = [], pts = seg.pts;
      let all = 0;
      for (let i = 1; i < pts.length; i++) all += dist(pts[i - 1], pts[i]);
      // Weg auf dem Kabel bis zur Höhe y auf seinem senkrechten Stück außen an den Karten
      const along = (y) => {
        let run = 0;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          if (Math.abs(a[0] - g.edgeX) < 0.5 && Math.abs(b[0] - g.edgeX) < 0.5 && y > a[1] + 8 && y < b[1] - 8) return run + (y - a[1]);
          run += dist(a, b);
        }
        return -1;
      };
      const els = [...g.pg.querySelectorAll('.pt')].filter((el) => el.parentElement !== g.rest);
      rowsOf(els).forEach((row, ri) => {
        const by = row.y - TAP_UP, run = along(by);
        const list = row.list.map((t) => ({ ...t, tx: t.r.x + t.r.w * (g.right ? 0.75 : 0.25) })).sort((a, b) => Math.abs(a.tx - g.edgeX) - Math.abs(b.tx - g.edgeX));
        for (const t of list) setTap(t, 'top', (t.tx - t.r.x) / t.r.w);
        // Reihe liegt nicht am senkrechten Stück: Sie ist an, sobald die Energie in die Projekte läuft
        if (run < 0) { for (const t of list) next.reveals.push({ el: t.el, L: seg.L0, power: true }); return; }
        const LJ = seg.L0 + (run / (all || 1)) * seg.len;
        marks.push({ run, y: by, a: TILE_ANCHOR });
        next.reveals.push({ el: node(nodeN++, g.edgeX, by, 'via'), L: LJ });
        const far = list[list.length - 1];
        const w = wire(`pa${ri}`, 'thin');
        setWire(w, [[g.edgeX, by], [far.tx, by], [far.tx, far.r.y + 2]], { c: 9 });
        next.fills.push({ w, L0: LJ, ph: [[Math.abs(far.tx - g.edgeX), TRUNK_RATE]] });
        for (const t of list) {
          const Lt = LJ + Math.abs(t.tx - g.edgeX) / TRUNK_RATE;
          if (t === far) next.reveals.push({ el: t.el, L: Lt + TAP_UP, power: true });
          else next.reveals.push({ el: t.el, L: Lt + 4, power: true, node: node(nodeN++, t.tx, by, 'tapd', t.r.y + 2 - by) });
        }
      });
      return marks;
    };
    // Kleine Karten: Brain Food (src) ist die Quelle. Unter ihrer Reihe läuft eine Sammelschiene durch die Lücke,
    // Stege gehen nach oben in ihre Reihe und nach unten in die nächste. Weitere Reihen hängen an einer Steigleitung
    // in der Lücke neben ihrer Spalte. Gibt es sie, ist sie Teil der Hauptbahn: bus.out = Weg der Hauptbahn durch
    // das Raster bis nach außen. Zeiten in Sekunden ab Ankunft der Energie in der Karte.
    // Gruppen: Jede Reihe hat ihre eigene Uhr. Sie läuft erst, wenn die Reihe ins Bild kommt (arm), und nie vor
    // der Uhr der Brain-Food-Reihe. So springen auch die unteren Reihen vor den Augen des Besuchers an.
    const wireRest = (g, src) => {
      const rows = rowsOf([...g.rest.querySelectorAll('.pt')]);
      const rb = rows.findIndex((row) => row.list.some((t) => t.el === src));
      const bus = { y0: abs(rows[0].y), y1: abs(rows[rows.length - 1].b), max: 0, src, on: null, groups: [{ arm: -Infinity, off: -Infinity, t0: 0, on: true }], fills: [], revs: [], out: null, lead: true };
      const at = (t) => { bus.max = Math.max(bus.max, t); return t; };
      const group = (row, t0, a = BUS_ARM) => bus.groups.push({ arm: abs(row.y) - a * vh, off: abs(row.y) - (a + 0.2) * vh - 20, t0, on: null }) - 1;
      const dir = g.right ? -1 : 1;       // Richtung weg vom Kabel
      const half = g.gapY - g.tr.b;       // halbe Lücke zwischen zwei Reihen
      // Abgriffe einer Schiene auf Höhe y: jede Karte der Reihen up (darüber) und down (darunter), in der Mitte der Karte
      const tapsOf = (y, x0, t0, up, gUp, down, gDown) => {
        const out = [];
        for (const [row, isUp, gi] of [[up, true, gUp], [down, false, gDown]]) {
          if (!row) continue;
          for (const t of row.list) {
            if (t.el === src) continue;
            const x = t.r.x + t.r.w / 2, time = t0 + Math.abs(x - x0) / BUS_SPEED;
            const stub = isUp ? y - t.r.b + 1 : t.r.y + 2 - y;
            setTap(t, isUp ? 'bottom' : 'top', 0.5);
            bus.groups[gi].t0 = Math.min(bus.groups[gi].t0, time);
            bus.revs.push({ el: node(nodeN++, x, y, isUp ? 'tapu' : 'tapd', stub), t: at(time), g: gi });
            bus.revs.push({ el: t.el, t: at(time + stub / BUS_SPEED), g: gi, tile: true });
            out.push(x);
          }
        }
        return out;
      };
      // Dünne Schiene von x0 nach einer Seite, bis zum äußersten Abgriff
      const rail = (id, y, x0, side, xs, t0, gi) => {
        const mine = xs.filter((x) => (x - x0) * side > 0.5);
        if (!mine.length) return;
        const w = wire(id, 'thin');
        setWire(w, [[x0, y], [side < 0 ? Math.min(...mine) : Math.max(...mine), y]]);
        bus.fills.push({ w, t0, g: gi });
      };
      setTap({ el: src, r: g.tr }, 'top', (g.ex - g.tr.x) / g.tr.w);

      // Schiene unter der Brain-Food-Reihe
      const y0 = g.gapY, x0 = g.ex, tJ = BUS_LEAD + (y0 - (g.tr.b - 2)) / BUS_SPEED;
      const below = rows[rb + 1] || null;
      const xs = tapsOf(y0, x0, tJ, rows[rb], 0, below, below ? group(below, Infinity) : 0);
      // Steigleitung zu den Reihen darunter: in der Lücke neben der Spalte der Karte, auf der Seite weg vom Kabel.
      // So läuft die Energie auf der letzten Schiene an den Fenstern entlang zum Kabel hinaus.
      let xr = null;
      if (rows.length > rb + 2) {
        const list = rows[rb].list, cb = list.findIndex((t) => t.el === src), K = list.length;
        const gi = dir < 0 ? (cb >= 1 ? cb - 1 : cb) : (cb < K - 1 ? cb : cb - 1);
        xr = K > 1 ? (list[gi].r.r + list[gi + 1].r.x) / 2 + 2.5 : dir < 0 ? list[0].r.x - 14 : list[0].r.r + 19;
      }
      over = wire('bus0m');
      bus.revs.push({ el: node(nodeN++, x0, y0, 'via'), t: at(tJ), g: 0 });
      // Äußerster Abgriff von x aus in Richtung side, sonst x selbst
      const far = (list, x, side) => list.reduce((m, v) => ((v - m) * side > 0 ? v : m), x);
      if (xr === null) {
        // Nur diese eine Schiene: Zur Seite des Kabels liegt sie auf dem Weiterweg der Hauptbahn nach außen
        setWire(over, [[x0, g.tr.b - 2], [x0, y0], [far(xs, x0, -dir), y0]], { c: 12 });
        bus.fills.push({ w: over, t0: BUS_LEAD, g: 0 });
        rail('bus0', y0, x0, dir, xs, tJ, 0);
      } else {
        // Die Hauptbahn läuft durch das Raster: über die Schiene zur Steigleitung, an ihr hinunter und auf der
        // letzten Schiene nach außen. Sie verlässt die Karten also erst am letzten Fenster. Alles andere sind Abzweige.
        const sR = xr < x0 ? -1 : 1, sE = g.edgeX < xr ? -1 : 1;
        rail('bus0', y0, x0, -sR, xs, tJ, 0);
        const parts = [{ g: 0, t0: BUS_LEAD, len: 0 }];     // Stücke der Hauptbahn, jedes mit der Uhr seiner Reihe
        let yPrev = y0, tPrev = tJ + Math.abs(xr - x0) / BUS_SPEED, gPrev = 0, xEnd = xr;
        rail('bus0b', y0, xr, sR, xs, tPrev, 0);
        for (let r = rb + 2, j = 1; r < rows.length; r += 2, j++) {
          // Zwei Reihen teilen sich die Schiene in ihrer Lücke. Bleibt eine Reihe übrig, läuft die Schiene über ihr.
          const two = r + 1 < rows.length, last = r + 2 >= rows.length;
          const y = two ? rows[r].b + half : rows[r].y - half;
          const gOwn = group(rows[r], tPrev, BUS_ARM_FAR);
          parts.push({ g: gOwn, t0: tPrev, len: y - yPrev });
          bus.revs.push({ el: node(nodeN++, xr, yPrev, 'via'), t: at(tPrev), g: gPrev });
          const tY = tPrev + (y - yPrev) / BUS_SPEED;
          const xj = two ? tapsOf(y, xr, tY, rows[r], gOwn, rows[r + 1], group(rows[r + 1], Infinity)) : tapsOf(y, xr, tY, null, 0, rows[r], gOwn);
          rail(`bus${j}a`, y, xr, -sE, xj, tY, gOwn);
          if (last) {
            bus.revs.push({ el: node(nodeN++, xr, y, 'via'), t: at(tY), g: gOwn });
            xEnd = far(xj, xr, sE);
            parts.push({ g: gOwn, t0: tY, len: Math.abs(xEnd - xr) });
          } else rail(`bus${j}b`, y, xr, sE, xj, tY, gOwn);
          yPrev = y; tPrev = tY; gPrev = gOwn;
        }
        // Rechte Winkel an den Abzweigen: Dort sitzt je ein Lötauge
        const way = [[x0, g.tr.b - 2], [x0, y0], [xr, y0, 0], [xr, yPrev, 0]];
        const len = setWire(over, [...way, [xEnd, yPrev]], { c: 12 });
        parts[0].len = len - parts.slice(1).reduce((sum, q) => sum + q.len, 0);
        bus.fills.push({ w: over, parts });
        bus.out = [...way, [g.edgeX, yPrev]];
      }
      // Reihen über der Karte hängen an keiner Schiene: Sie springen mit der Brain-Food-Reihe an
      for (let r = 0; r < rb; r++) for (const t of rows[r].list) { setTap(t, 'bottom', 0.5); bus.revs.push({ el: t.el, t: at(BUS_LEAD + (rb - r) * 0.2), g: 0, tile: true }); }
      bus.max += 0.05;
      return bus;
    };
    // Station A: Laufband mit Sender
    const aEl = document.querySelector('[data-station="sender"]');
    const band = aEl && aEl.querySelector('.ticker');
    const aCanvas = aEl && aEl.querySelector('canvas.wst-canvas');
    if (band && aCanvas) {
      const br = rel(band), bh = band.offsetHeight, cx = br.x + br.w / 2, cy = br.y + br.h / 2, tan = Math.tan(-Math.PI / 180);
      const top = (x) => cy - bh / 2 + (x - cx) * tan;          // Oberkante des schrägen Bands
      // Größe der Figur: wächst mit der Breite. In niedrigen Fenstern (alte Laptops, rund 600 px Höhe) bremst die Höhe
      // sie, damit sie samt Hero auf den ersten Bildschirm passt (Abstände dazu: .hero in global.css).
      const S = clamp(Math.min(W / 360, vh / 220), 1.8, 4), k = crisp((UNITS * S) / RIG.height), H = k * RIG.height;
      // Das Schild steht über ihrem Kopf. In breiten Fenstern liegt es links neben dem Text des Heros (640 px breit),
      // sonst darunter: Den Platz dafür lässt .hero in global.css.
      const sign = aEl.querySelector('.wst-sign'), signW = sign ? sign.offsetWidth : 0;
      const restX = Math.max(60, Math.min(W * 0.26, W / 2 - (W >= 1200 ? 344 : 205) - signW / 2));
      const ks = Math.max(H, 150) * 0.0094;                      // Sender: auf dem Handy nicht kleiner als erkennbar
      const sx = restX + (HIT_X - 2) * PX * k - ANT.edge.x * ks;   // so nah, dass der Hammer den Reflektor trifft
      const x1 = Math.min(W, sx + 16 * ks + 64);
      // Tempo des Bands in px je Sekunde: Die Zeile läuft in einem Durchgang um ihre halbe Breite nach links
      const runEl = band.querySelector('.ticker-run'), runCs = runEl && getComputedStyle(runEl);
      const lap = runCs && runCs.animationName !== 'none' ? parseFloat(runCs.animationDuration) || 0 : 0;
      const v = lap > 0 ? runEl.offsetWidth / 2 / lap : 0;
      const A = {
        el: aEl, canvas: aCanvas, top, k, H, bh, v,
        // Schrittlänge auf der Stelle (kleine Figur: längere Schritte statt hastiger) und Weg, den das Band sie mitnimmt
        step: v > 0 ? clamp(v / (CADENCE * 2 * PX * k), STEP, STEP_MAX) : STEP,
        drift: clamp(restX - 52 * k, 0, DRIFT),
        rest: { x: restX, y: top(restX) + 1 },
        sender: { x: sx, y: top(sx) + 1, ks },
        sign,
        box: { x: 0, y: Math.floor(top(x1) - H - 72), w: Math.ceil(x1), h: 0 },
      };
      A.box.h = Math.ceil(top(0) + 14 - A.box.y);
      fitCanvas(A, aEl);
      next.A = A;
      const beEl = aEl.querySelector('canvas.wst-ant'), ar = rel(aEl);
      if (beEl) beacon.place(beEl, sx - ar.x, A.sender.y - ar.y, ks);
      // Höhe der Kante, auf die sie hämmert, über ihrem Fußpunkt (Körper-Pixel)
      rig.state.top = (A.rest.y - A.sender.y - ANT.edge.y * ks) / (PX * k);
      if (sign) {
        const left = Math.max(10, restX - signW / 2), low = A.rest.y - SIGN_GAP * k, postX = Math.max(left + 12, restX - SIGN_POST * k);
        const sh = sign.offsetHeight;
        sign.style.left = `${n1(left - ar.x)}px`; sign.style.top = `${n1(low - sh - ar.y)}px`;
        sign.style.setProperty('--post-x', `${n1(postX - left)}px`);
        sign.style.setProperty('--post-h', `${n1(top(postX) - low + 2)}px`);
        sign.classList.add('is-set');
      }
    }

    // Skills: Spalten nach Reihen. Schon hier, weil der Rechner unter dem Schreibtisch dort steht, wo der Stamm in
    // die Liste fällt.
    const sk = document.querySelector('[data-station="skills"]');
    const skRows = [];
    for (const el of sk ? sk.querySelectorAll('.skills-cols > div') : []) {
      const c = { el, r: rel(el), head: el.querySelector('.skills-head'), chip: el.querySelector('.skills-chip'), lis: [...el.querySelectorAll('.skills-list li')] };
      const row = skRows.find((q) => Math.abs(q.y - c.r.y) < 8);
      if (row) row.cols.push(c); else skRows.push({ y: c.r.y, cols: [c] });
    }
    skRows.sort((a, b) => a.y - b.y);
    for (const row of skRows) row.cols.sort((a, b) => a.r.x - b.r.x);
    // Stamm: in der Lücke nächst der Seitenmitte. Am Handy (side) und bei weniger als drei Spalten am linken Rand.
    const spineAt = (side) => {
      if (!skRows.length) return null;
      const first = skRows[0].cols;
      const gapW = first.length > 1 ? first[1].r.x - first[0].r.r : 40;
      const off = clamp(gapW / 2, 8, 20);
      let own = 0;
      if (!side && first.length >= 3) {
        let best = Infinity;
        for (let i = 1; i < first.length; i++) {
          const dd = Math.abs(first[i].r.x - off - W / 2);
          if (dd < best) { best = dd; own = i; }
        }
      }
      return { own, off, x: Math.max(8, first[own].r.x - off) };
    };

    // Station B: Schreibtisch mit Rechner, Monitor und Antenne
    const bEl = document.querySelector('[data-station="desk"]');
    const scene = bEl && bEl.closest('.wscene');
    const mon = scene && scene.querySelector('[data-station-port]');
    const pcEl = scene && scene.querySelector('[data-station-pc]');
    const bCanvas = bEl && bEl.querySelector('canvas.wst-canvas');
    let desk = null;
    if (next.A && mon && pcEl && bCanvas) {
      const st = rel(bEl), sr = rel(scene), mr = rel(mon);
      if (st.h > 0 && mr.h > 0) {
        // Stehende Figur = Feldhöhe minus Platz für die Sprechblase. Der Arbeitsplatz von der Stuhllehne bis zur
        // Antenne muss ins Feld passen: Links darf er ein Stück in den Rand der Szene ragen, rechts endet er vor
        // dem Rahmen des Monitors.
        const padL = 14, padR = 13;
        const S = Math.max(2.4, Math.min(410, st.h - 170, vh * 0.5) / UNITS);
        const kMax = (st.w + padL - padR) / (RIG.set.l + RIG.set.r);
        const k = crisp(Math.min((UNITS * S) / RIG.height, kMax), kMax);
        const foot = { x: clamp(st.x + st.w * 0.36, st.x - padL + RIG.set.l * k, st.r - padR - RIG.set.r * k), y: st.b };
        const deskY = st.b - RIG.deskY * k;                      // Oberkante der Tischplatte
        // Werkbank: von der linken Tischkante bis kurz vor den Rand der Szene. Der Rechner steht dort, wo der Stamm
        // zu den Skills hinunterfällt, aber frei zwischen den Beinen und unter dem Monitor.
        const benchL = foot.x + RIG.deskX * k, benchR = sr.r - 12;
        const sp = spineAt(false);
        const pcLo = Math.max(benchL + 79 * k, mr.x + 30), pcHi = benchR - 56 * k;
        const pcx = clamp(sp ? sp.x : sr.x + sr.w / 2, pcLo, Math.max(pcLo, pcHi));
        // Sprechblase: mittig über dem Kopf, so breit, wie links und rechts von ihm gleich viel Platz ist. Längere
        // Sätze wachsen nach rechts darüber hinaus bis an den Monitor.
        const headX = foot.x - st.x + k, tL = 12, tR = 14;
        const talkM = Math.max(40, Math.min(headX + tL, st.w - tR - headX));
        const vars = {
          '--u': `${k.toFixed(3)}px`, '--desk-h': `${n1(RIG.deskY * k)}px`, '--desk-x': `${n1(benchL - st.x)}px`, '--pc-x': `${n1(pcx - benchL)}px`,
          '--talk-x': `${n1(headX)}px`, '--talk-m': `${n1(talkM)}px`, '--talk-max': `${n1(Math.min(400, st.w - tR - headX + talkM))}px`, '--talk-b': `${n1(155 * k + 15)}px`,
        };
        const key = Object.values(vars).join('|');
        if (key !== deskKey) {
          deskKey = key;
          for (const name in vars) scene.style.setProperty(name, vars[name]);
        }
        const pr = rel(pcEl);
        const bz = parseFloat(getComputedStyle(scene).getPropertyValue('--bz')) || 0;      // Rahmen des Monitors
        // Antenne neben der Tastatur (Peilradar): Aus ihrem Speisehorn setzt sich die Figur zusammen
        const ant = { x: foot.x + RIG.ant.x * k, y: deskY, ks: RIG.ant.k * k };
        const port = { x: ant.x + ANT.feed.x * ant.ks, y: ant.y + ANT.feed.y * ant.ks };
        const x0 = Math.max(sr.x, st.x - 30), y0 = Math.max(sr.y, st.y - 26);
        const x1 = Math.min(sr.r, Math.max(st.r, port.x + 110)), y1 = Math.min(sr.b, st.b + 16 * k);
        const B = { el: bEl, scene, canvas: bCanvas, pc: pcEl, k, foot, port, ant, box: { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0) }, st, sr, mr, pr };
        fitCanvas(B, bEl);
        next.B = B;
        const antEl = bEl.querySelector('canvas.wst-ant');
        if (antEl) antenna.place(antEl, ant.x - st.x, ant.y - st.y, ant.ks);

        // Kabelweg: aus dem Sender, hinter dem Band nach unten, rechts außen an der Szene hinunter und auf Höhe
        // der Traverse unter den Tisch. Dort steckt es rechts im Rechner.
        const A = next.A, s = A.sender;
        const jack = [s.x + ANT.jack.x * s.ks + 1, s.y + ANT.jack.y * s.ks];
        const out = jack[0] + Math.max(10, A.H * 0.07);
        const ymid = (A.top(out) + A.bh + sr.y) / 2;
        const gx = sr.r + Math.min(20, (W - sr.r) / 2), yin = deskY + 30 * k;
        const ps = clamp(k / 2.47, 0.45, 1);                     // Steckerleisten am Rechner in seiner Größe
        const seg = addSpine('w1', [jack, [out, jack[1]], [out, ymid], [gx, ymid], [gx, yin], [pr.r + 0.7 * k + ps + 0.5, yin]], { plug: true, ps });

        // Vom Rechner zum Monitor und zur Antenne. Diese Stücke laufen mit der Zeit, sobald die Energie im Rechner
        // steckt (M.chain): t0 = Start eines Stücks in Sekunden, tMon / tAnt = Ankunft an Monitor und Antenne.
        const chain = { fills: [], tMon: 0, tAnt: 0, max: 0 };
        const slab = 6.4 * k, ax = (pr.x + pr.r) / 2;
        const jx = ant.x + ANT.jack.x * ant.ks + 1, jy = ant.y + ANT.jack.y * ant.ks;
        const up = wire('dk1', 'thin'), lUp = setWire(up, [[ax, pr.y - 1], [ax, deskY + slab + 1.5]]);
        const t1 = (lUp + slab) / CHAIN_SPEED;                   // hinter der Tischplatte läuft die Energie weiter
        chain.fills.push({ w: up, t0: 0 });
        // hinauf in den Monitor, von dessen unterer Ecke hinüber zur Antenne
        const mb = mr.b + bz;
        const w2 = wire('dk2', 'thin'), l2 = setWire(w2, [[ax, deskY - 1.5], [ax, mb + 1 + ps]], { plug: true, ps });
        chain.fills.push({ w: w2, t0: t1 });
        chain.tMon = t1 + l2 / CHAIN_SPEED;
        const bx = Math.max(mr.x + 14, jx + 20);
        const w3 = wire('dk3', 'thin'), l3 = setWire(w3, [[bx, mb + 1], [bx, jy], [jx, jy]], { c: 7 });
        chain.fills.push({ w: w3, t0: chain.tMon + 0.04 });
        chain.tAnt = chain.tMon + 0.04 + l3 / CHAIN_SPEED;
        chain.max = Math.max(chain.tMon, chain.tAnt) + 0.05;
        next.chain = chain;

        // Scroll-Strecke der Reise: Abfahrt, sobald die Szene von unten ins Bild kommt, spätestens wenn der Kopf den
        // Header erreicht. Ankunft im Rechner, wenn die Szene knapp ein Drittel des Fensters füllt (oder man den Rechner
        // schon sieht oder sie am Header anliegt). Der Monitor geht an, sobald die Energie von dort bei ihm ankommt.
        const headerRule = abs(A.rest.y) - A.H - hb - 40;
        const arrive = Math.min(abs(sr.y) - 0.7 * vh, abs(st.b) - vh + 24, abs(sr.y) - hb - 30);
        const ya = Math.max(30, Math.min(headerRule, abs(sr.y) - 0.94 * vh, arrive - 240)), yb = Math.max(arrive, ya + 240), R = yb - ya;
        pushKey(ya, 0);
        next.stops.push({ id: 'sender', st: A, pose: 'stand', L: 0, yArr: -Infinity, yDep: ya, up: 0, down: 0.08 * R, slack: 0.02 * R });
        const yArr = pushKey(yb, seg.len);
        // Die Figur setzt sich zusammen, sobald die Energie da ist, auch wenn ihr Platz noch unter dem Bildrand liegt:
        // Der Monitor läuft nur, solange sie dort sitzt. Scrollt man zurück, zerfällt sie, kurz nachdem ihr Kinn unten
        // aus dem Bild ist, spätestens nach gut der Hälfte der Strecke.
        const seeY = abs(foot.y) - RIG.chinY * k - vh + 16;
        desk = { id: 'desk', st: B, pose: 'sit', L: seg.len, yArr, yDep: Infinity, up: clamp(yArr - seeY + 80, 60, 0.6 * R), down: 24, slack: 0 };
        next.stops.push(desk);
        next.inView = { top: abs(st.y), bottom: abs(st.b) };
      }
    }
    // Station „Gerät“ (Handy): Die Bahn vom Sender steckt oben im Smartphone. Die Energie ruht darin, bis seine
    // Unterkante auf der Ankerlinie steht, und läuft dann aus der Buchse unten weiter (dev.out).
    const dEl = desk ? null : document.querySelector('[data-station="device"]');
    let dev = null;
    if (next.A && dEl && dEl.offsetHeight > 0) {
      const dr = rel(dEl), A = next.A, s = A.sender;
      const jack = [s.x + ANT.jack.x * s.ks + 1, s.y + ANT.jack.y * s.ks];
      const out = jack[0] + Math.max(10, A.H * 0.07);
      const px = clamp(out, dr.x + 48, dr.r - 48), ymid = (A.top(out) + A.bh + dr.y) / 2;
      const seg = addSpine('w1', [jack, [out, jack[1]], [out, ymid], [px, ymid], [px, dr.y + 1.5]], { plug: true, ps: 0.8 });
      // Abfahrt am Sender spätestens, wenn der Kopf den Header erreicht. Ankunft, sobald man den Stecker am Gerät sieht.
      const headerRule = abs(A.rest.y) - A.H - hb - 40, arrive = abs(dr.y) - 0.74 * vh;
      const ya = Math.max(30, Math.min(headerRule, arrive - 240)), yb = Math.max(arrive, ya + 240), R = yb - ya;
      pushKey(ya, 0);
      next.stops.push({ id: 'sender', st: A, pose: 'stand', L: 0, yArr: -Infinity, yDep: ya, up: 0, down: 0.12 * R, slack: 0.02 * R });
      pushKey(yb, seg.len);
      dev = { el: dEl, host: dEl.closest('.wphone') || dEl, L: seg.len, out: [dr.x + dr.w / 2, dr.b - 1.5] };
      next.dev = dev;
    }
    if (next.A && !desk && !dev) next.stops.push({ id: 'sender', st: next.A, pose: 'stand', L: 0, yArr: -Infinity, yDep: Infinity, up: 0, down: 0, slack: 0 });
    // data-signal: Monitor und Gerät hängen am Kabel und laufen nur mit Signal. Den Wert führt step() nach.
    const sigHost = desk ? scene : dev ? dev.host : null;
    for (const el of document.querySelectorAll('[data-signal]')) if (el !== sigHost) el.removeAttribute('data-signal');
    if (sigHost && sigHost.getAttribute('data-signal') !== signal) sigHost.setAttribute('data-signal', signal);
    next.sigHost = sigHost;

    // Skills: Die Bahn fällt aus dem Rechner unter dem Tisch durch den Boden der Szene (am Handy aus der Buchse des
    // Geräts) und läuft als Stamm durch die Liste. Kein Halt für die Figur.
    let tail = null;        // Ende der Hauptbahn: { x, y }
    if ((desk || dev) && skRows.length) {
      const rows = skRows;
      const { own, off, x: spineX } = spineAt(!!dev);
      let prev, straight = false;
      if (dev) {
        // aus der Buchse unten am Gerät ein Stück hinunter, dann hinüber zum Stamm am linken Rand
        const [ox, oy] = dev.out;
        prev = [[ox, oy], [ox, oy + 20], [spineX, oy + 20]];
      } else {
        const B = next.B, sr = B.sr, pcx = (B.pr.x + B.pr.r) / 2;
        straight = Math.abs(pcx - spineX) <= 1;                  // Stamm fällt senkrecht aus dem Rechner
        const ex = straight ? spineX : pcx;
        prev = [[ex, B.st.b + 3], [ex, sr.b + 14]];
        if (!straight) prev.push([spineX, sr.b + 14]);
      }
      const L00 = next.total, y00 = prev[0][1];
      const yDep = pushKey(abs(prev[0][1]) - ANCHOR * vh, next.total);
      if (desk) desk.yDep = yDep;
      let need = 0, firstL = -1, lastL = 0, lastTy = 0;
      rows.forEach((row, ri) => {
        const ty = Math.min(...row.cols.map((c) => (c.head ? rel(c.head).y : c.r.y))) - BUS_UP;
        addSpine(`sk${ri}`, [...prev, [spineX, ty]], ri === 0 ? { socket: true } : undefined);
        const LJ = next.total;
        if (firstL < 0) firstL = LJ;
        pushKey(abs(ty) - EARLY * vh, LJ);
        row.cols.forEach((c, ci) => {
          c.tx = ci === own ? spineX : c.r.x - off;
          c.delay = Math.abs(c.tx - spineX) / TRUNK_RATE;
          const ys = c.lis.map((el) => { const r = rel(el); return r.y + r.h / 2; });
          c.bottom = ys.length ? ys[ys.length - 1] : ty + 20;
          need = Math.max(need, c.bottom);
          const stub = c.r.x - c.tx;
          if (c.head) {
            // Der Chip des Spaltentitels hängt mit einem Steg an der Bahn seiner Spalte
            const hr = rel(c.chip || c.head), hy = hr.y + hr.h / 2;
            if (!next.probe) next.probe = c.head;
            next.reveals.push({ el: c.head, L: LJ + c.delay + (hy - ty), node: node(nodeN++, c.tx, hy, 'tap', stub) });
          }
          c.lis.forEach((el, i) => next.reveals.push({ el, L: LJ + c.delay + (ys[i] - ty), node: node(nodeN++, c.tx, ys[i], 'pad', stub) }));
        });
        next.reveals.push({ el: node(nodeN++, spineX, ty, 'via'), L: LJ });
        // Querleitungen: die äußerste Spalte hängt am Ende der Leitung, die Spalten dazwischen zweigen ab
        const branch = (list, tag) => {
          if (!list.length) return;
          const far = list[list.length - 1];
          const w = wire(`arm${tag}${ri}`, 'thin');
          setWire(w, [[spineX, ty], [far.tx, ty], [far.tx, far.bottom]], { c: 9 });
          next.fills.push({ w, L0: LJ, ph: [[Math.abs(far.tx - spineX), TRUNK_RATE]] });
          list.slice(0, -1).forEach((c, i) => {
            const t = wire(`tooth${tag}${ri}-${i}`, 'thin');
            setWire(t, [[c.tx, ty], [c.tx, c.bottom]]);
            next.fills.push({ w: t, L0: LJ + c.delay, ph: null });
            next.reveals.push({ el: node(nodeN++, c.tx, ty, 'dot'), L: LJ + c.delay });
          });
        };
        const left = row.cols.slice(0, own).reverse();
        branch(left, 'L');
        branch(row.cols.slice(own + 1), 'R');
        // Begleitbahnen neben dem Stamm, wie auf einer Platine. Die linke läuft außen um die linke Spalte herum zu
        // einem Prüfpunkt, die rechte endet vor der Querleitung an einem zweiten.
        if (ri === 0 && straight) {
          const farL = left[left.length - 1];
          if (farL && farL.tx - AUX >= 8 && ty - AUX - y00 > 30) {
            const x1 = farL.tx - AUX, yEnd = farL.bottom + 20, v1 = ty - AUX - y00, h = spineX - AUX - x1;
            const w = wire('auxL', 'aux');
            setWire(w, [[spineX - AUX, y00], [spineX - AUX, ty - AUX], [x1, ty - AUX], [x1, yEnd]], { c: 9 + AUX * 0.414 });
            next.fills.push({ w, L0: L00, ph: [[v1, 1], [h, TRUNK_RATE]] });
            next.reveals.push({ el: node(nodeN++, x1, yEnd, 'tp', 0, 'TP1'), L: L00 + v1 + h / TRUNK_RATE + (yEnd - ty + AUX) });
          }
          const yk = ty - 70;
          if (yk - y00 > 50) {
            const w = wire('auxR', 'aux');
            setWire(w, [[spineX + AUX, y00], [spineX + AUX, yk], [spineX + AUX + 22, yk + 22]], { c: 0 });
            next.fills.push({ w, L0: L00, ph: null });
            next.reveals.push({ el: node(nodeN++, spineX + AUX + 22, yk + 22, 'tp', 0, 'TP2'), L: L00 + (yk - y00) + 31 });
          }
        }
        prev = [[spineX, ty]];
        lastL = LJ; lastTy = ty;
      });
      const extras = sk.querySelector('.skills-extras');
      const er = extras ? rel(extras) : null;
      if (er) next.reveals.push({ el: extras, L: lastL + Math.max(0, er.y - lastTy) });
      const endY = Math.max(need, er ? er.b : 0) + 8;
      addSpine('skE', [...prev, [spineX, endY]]);
      // Fertig, sobald das Ende ins Bild kommt, spätestens wenn es auf 92 % der Fensterhöhe steht. Passt die
      // Sektion ganz ins Fenster (Menü-Sprung), ist dann alles da.
      const sec = sk.closest('section') || sk;
      pushKey(Math.min(abs(endY) - 0.92 * vh, Math.max(abs(rel(sec).y) - hb - 10, abs(endY) - vh + 8)), next.total);
      const skr = rel(sk);
      next.zone = { a: firstL, b: next.total, y0: abs(skr.y), y1: abs(skr.b) };
      next.wired = sk;
      tail = { x: spineX, y: endY };
    }

    // Fenster: Das Kabel läuft außen an den Projekten vorbei und steckt von oben in der Brain-Food-Karte
    const cEl = document.querySelector('[data-station="window"]');
    const cCanvas = cEl && cEl.querySelector('canvas.wst-canvas');
    const tile = cEl && cEl.closest('.pt');
    // Weiterweg hinter der Karte: pts = Anfang der Bahn, x = Seite, auf der sie nach unten läuft,
    // dep = Unterkante, an der die Abfahrt hängt
    let exit = null;
    if (tail && cCanvas && tile && cEl.offsetHeight > 0) {
      let grid = null;      // Raster der Karten: { pg, rest, right, edgeX, ex, gapY, tr }
      const pts = [[tail.x, tail.y]];
      const tr = flat(tile), pm = flat(cEl), pmB = pm.b;
      // Das Kabel läuft außen an den Karten vorbei: rechts neben dem Raster, auch außerhalb des Inhaltsbereichs,
      // und knickt erst für die Karte wieder nach innen. Kommt der Stamm schon links vom Raster an (Handy), bleibt es links.
      const pg = tile.closest('.pg');
      const gr = pg ? flat(pg) : tr;
      const right = tail.x > gr.x + 4;
      const edgeX = right ? Math.min(W - 9, gr.r + clamp((W - gr.r) / 2, 12, 30)) : tail.x;
      // Öffnungen in der Bildfläche, als Anteil von Breite und Höhe: port = die Energie kommt von oben an, auf der
      // Seite, von der das Kabel kommt (die Mitte gehört dem Kopf der Figur), out = sie geht nach unten weiter
      const port = { x: right ? 0.83 : 0.17, y: 0 }, out = { x: port.x, y: 1 };
      const ex = pm.x + pm.w * port.x;
      // Querstück auf Höhe der Zeile „Weitere Projekte“. Steht deren Text im Weg, läuft es knapp über den Karten.
      const more = tile.parentElement.previousElementSibling;
      let runY = tr.y - 30;
      if (more && more.classList.contains('pg-more')) {
        const m = flat(more), range = document.createRange();
        range.selectNodeContents(more);
        const textR = range.getBoundingClientRect().right - L.left;
        runY = Math.min(edgeX, ex) - 18 < textR ? tr.y - 9 : m.y + m.h / 2;
      }
      if (right) {
        // Vom Stamm nach außen geht es auf der Grenze zwischen Skills und Projekten, noch über der Überschrift
        const sec = tile.closest('section');
        const jy = Math.max(tail.y + 14, Math.min(sec ? flat(sec).y : tail.y + 40, gr.y - 24));
        pts.push([tail.x, jy], [edgeX, jy]);
      }
      pts.push([edgeX, runY], [ex, runY], [ex, tr.y + 2]);
      // Weiter geht es unter der Karte hervor: durch die Lücke zur nächsten Kartenreihe wieder nach außen
      // (wireRest legt den Weg durch das Raster, wenn darunter noch Reihen folgen)
      const gapY = tr.b + (parseFloat(getComputedStyle(tile.parentElement).rowGap) || 24) / 2;
      exit = { pts: [[ex, tr.b - 2], [ex, gapY], [edgeX, gapY]], x: edgeX, dep: tr.b };
      if (pg) grid = { pg, rest: tile.parentElement, right, edgeX, ex, gapY, tr };
      const seg = addSpine('pj', pts, { plug: true, c: 12 });
      // Die Figur kommt, sobald die Bildfläche ganz im Fenster steht, nicht erst auf der Ankerlinie
      anchorKeys(seg, abs(pmB) - 0.86 * vh, grid ? wireBig(seg, grid) : []);
      next.bus = grid ? wireRest(grid, tile) : null;
      // Hängen weitere Reihen an einer Steigleitung, geht es erst am letzten Fenster nach außen
      if (next.bus && next.bus.out) exit.pts = next.bus.out;
      if (grid) {
        // Platine: Punktraster hinter den beiden Rastern, zu sehen nur in den Lücken und am Rand
        const xa = Math.max(0, Math.min(flat(grid.pg).x, grid.edgeX) - 16), xb = Math.min(W, Math.max(flat(grid.pg).r, grid.edgeX) + 16);
        for (const el of [grid.pg.querySelector('.pg-big'), grid.rest]) {
          if (!el || !el.offsetHeight) continue;
          const r = flat(el);
          dots(dotN++, xa, r.y - 30, xb, r.b + 30);
        }
      }
      const w = cEl.offsetWidth, h = cEl.offsetHeight, kFit = (h * 0.97) / BUST, k = crisp(kFit, kFit * 1.04);
      const hole = (q) => ({ x: clamp(w * q.x, 6, w - 6), y: clamp(h * q.y, 5, h - 5) });
      const C = { el: cEl, canvas: cCanvas, own: true, k, foot: { x: w / 2, y: h + BUST_CUT * k }, port: hole(port), out: hole(out), box: { x: 0, y: 0, w, h }, rect: null, used: false };
      sizeCanvas(C, w, h);
      next.C = C;
      // Zurück nach oben geht die Figur erst, wenn die Bildfläche unten aus dem Fenster rutscht
      const yArr = next.keys[next.keys.length - 1][0];
      const up = Math.max(60, yArr - (abs(pmB) - vh + 0.15 * h));
      next.stops.push({ id: 'window', st: C, pose: 'bust', L: next.total, yArr, yDep: Infinity, up, down: 0, slack: 0 });
    }

    // Spiel: Endstation. Die Bahn kommt unter der Karte hervor, läuft außen an Stimmen und Kontakt vorbei und
    // steckt links im Spielfeld, auf Brusthöhe der Spielfigur. Die Figur zeichnet das Spiel selbst.
    const gEl = document.querySelector('[data-station="game"]');
    const gCanvas = gEl && gEl.querySelector('canvas');
    if (exit && gCanvas && gCanvas.offsetHeight > 0) {
      const gr = flat(gEl), cv = flat(gCanvas), x = exit.x;
      const portY = cv.y + cv.h * (parseFloat(gEl.dataset.portY) || 0.7727);
      const win = next.stops[next.stops.length - 1];
      // Die Figur verlässt die Karte, wenn diese ins obere Drittel des Fensters gerückt ist
      win.yDep = pushKey(abs(exit.dep) - 0.35 * vh, next.total);
      let pts = exit.pts, formY = null;
      // Kontakt: Ein kurzer Abzweig steckt auf Höhe des Knopfs im Formular
      const form = document.querySelector('[data-station="contact"]');
      if (form && form.offsetHeight > 0) {
        const fr = flat(form), btn = form.querySelector('button[type="submit"]');
        const by = btn ? flat(btn).y + btn.offsetHeight / 2 : fr.b - 50;
        const fx = x > fr.r ? fr.r + 2 : x < fr.x ? fr.x - 2 : x;
        // Läuft die Bahn direkt am Formular entlang, gibt es keinen Abzweig. Die Energie ist trotzdem genauso früh da.
        if (Math.abs(fx - x) < 24) formY = by;
        else if (by > pts[pts.length - 1][1] + 40) {
          // Die Energie läuft dem Formular voraus: Der Abzweig ist dran, sobald der Knopf im Bild steht
          anchorKeys(addSpine('gm1', [...pts, [x, by]], { c: 12 }), Infinity, [], FORM_ANCHOR);
          const w = wire('ct', 'thin');
          const cl = setWire(w, [[x, by], [fx, by]], { plug: true });
          next.fills.push({ w, L0: next.total, ph: [[cl, TRUNK_RATE]] });
          next.reveals.push({ el: node(nodeN++, x, by, 'dot'), L: next.total });
          next.ct = w;
          pts = [[x, by]];
        }
      }
      // Ins Spielfeld geht es von links. Kommt die Bahn rechts an, wechselt sie auf der Grenze der Sektion die Seite.
      const leftX = x <= gr.x - 8 ? x : Math.max(8, gr.x - clamp(gr.x * 0.3, 10, 30));
      if (Math.abs(x - leftX) > 1) {
        const sec = gEl.closest('section');
        const jy = Math.max(pts[pts.length - 1][1] + 20, Math.min(sec ? flat(sec).y : gr.y - 60, gr.y - 30));
        pts = [...pts, [x, jy], [leftX, jy]];
      }
      const seg = addSpine('gm2', [...pts, [leftX, portY], [gr.x + 2, portY]], { plug: true, c: 12 });
      // Ankunft, sobald das Spielfeld ganz im Fenster steht. Am Seitenende ist die Energie in jedem Fall da.
      next.maxS = Math.max(0, document.documentElement.scrollHeight - vh);
      const marks = [];
      for (let i = 1, run = 0; formY !== null && i < seg.pts.length; i++) {
        const a = seg.pts[i - 1], b = seg.pts[i];
        if (Math.abs(a[0] - b[0]) < 1 && formY > a[1] && formY < b[1]) { marks.push({ run: run + formY - a[1], y: formY, a: FORM_ANCHOR }); break; }
        run += dist(a, b);
      }
      anchorKeys(seg, Math.min(abs(portY) - 0.7 * vh, abs(gr.b) - vh + 24, next.maxS - 6), marks);
      const yArr = Math.min(next.keys[next.keys.length - 1][0], next.maxS - 2);
      next.G = { el: gEl, ext: true };
      // Zurück nach oben geht die Figur, solange man sie noch ganz sieht: wenn ihre Füße den unteren Rand erreichen
      const feetY = portY + cv.h * 0.12;
      next.stops.push({ id: 'game', st: next.G, pose: 'ext', L: next.total, yArr, yDep: Infinity, up: Math.max(60, yArr - (abs(feetY) - vh + 16)), down: 0, slack: 0 });
    }
    // Das Spiel wartet mit seiner Figur nur, solange es am Kabel hängt
    if (next.G) { if (!next.G.el.dataset.figure) next.G.el.dataset.figure = '0'; }
    else if (gEl) delete gEl.dataset.figure;
    if (M.G && M.G.el !== gEl) delete M.G.el.dataset.figure;

    for (const w of wires.values()) {
      w.svg.style.display = w.used ? '' : 'none';
      if (!w.used) w.d = '';
    }
    for (let i = nodeN; i < nodes.length; i++) { nodes[i].style.display = 'none'; nodes[i].classList.remove('is-on'); }
    for (let i = dotN; i < dotEls.length; i++) dotEls[i].style.display = 'none';
    // Das Stück der Sammelschiene auf der Hauptbahn liegt über allen anderen Bahnen
    if (over && over.used && over.svg.nextSibling !== nodeMark) layer.insertBefore(over.svg, nodeMark);
    // Karten, die an keinem Kabel hängen, sind an. Karten, die es nicht mehr gibt oder die neu sind, springen nicht
    // sichtbar an: Ihr Zustand wird beim nächsten Bild nur gesetzt.
    // Ohne Kabel (tail fehlt, Sektionen laden noch) bleibt alles, wie es ist: dunkel, solange .wst-wired steht.
    for (const el of tail ? document.querySelectorAll('.pt') : []) {
      if (next.tiles.has(el)) continue;
      next.tiles.add(el);
      next.reveals.push({ el, L: -Infinity, power: true });
    }
    for (const el of M.tiles) if (!next.tiles.has(el)) { delete el.dataset.power; delete el.dataset.boot; el.style.removeProperty('--tap'); }
    for (const el of next.tiles) if (!M.tiles.has(el)) booted = false;
    // Skills bleiben nur versteckt, wenn das Kabel sie auch einblenden kann
    root.classList.toggle('wst-wired', !!next.wired || performance.now() < wireBy);
    const keep = new Set(next.reveals.map((r) => r.el));
    for (const r of M.reveals) if (!keep.has(r.el)) r.el.classList.remove('is-on');
    M = next;
  }

  // Kabellänge zur Scrollposition
  function lookup(sy) {
    const k = M.keys;
    if (!k.length) return 0;
    if (sy <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) {
      if (sy <= k[i][0]) return k[i - 1][1] + ((sy - k[i - 1][0]) / (k[i][0] - k[i - 1][0])) * (k[i][1] - k[i - 1][1]);
    }
    return k[k.length - 1][1];
  }
  // Punkt auf dem Hauptkabel. An einer Nahtstelle entscheidet die Laufrichtung, auf welcher Seite er liegt.
  function pointAt(len, dir) {
    const sp = M.spine;
    let seg = sp[0];
    for (const s of sp) { if (len > s.L0 + 0.01 || (dir < 0 && len >= s.L0 - 0.01)) seg = s; else break; }
    const { px, py, cum } = seg.w.poly, n = cum.length - 1;
    const u = clamp(len - seg.L0, 0, cum[n]);
    let i = 1;
    while (i < n && cum[i] < u) i++;
    const f = (u - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return { x: px[i - 1] + (px[i] - px[i - 1]) * f, y: py[i - 1] + (py[i] - py[i - 1]) * f };
  }
  // Transformation nur schreiben, wenn sie sich geändert hat
  const putWas = new WeakMap();
  const put = (el, v) => { if (putWas.get(el) !== v) { putWas.set(el, v); el.style.transform = v; } };
  function setPulse(show, len, dir, now, run) {
    if (!show || !M.spine.length) {
      if (pulseOn) { pulseOn = false; pulseEl.classList.remove('is-on'); }
      return;
    }
    if (!pulseOn) { pulseOn = true; pulseEl.classList.add('is-on'); }
    const p = pointAt(len, dir);
    // Die Spitze pulsiert per CSS (.wst-pulse b, Eigenschaft scale): Steht die Energie still, schreibt das Skript hier
    // nichts mehr. Ihr Ort steht deshalb in der Eigenschaft translate, nicht in transform: Der Browser rechnet
    // translate vor scale, die Spitze pulsiert also um ihre eigene Mitte. Mit transform würde scale den Ort mitstrecken.
    const at = `${n1(p.x)}px ${n1(p.y)}px`;
    if (pHead._at !== at) { pHead._at = at; pHead.style.translate = at; }
    // Schweif: Steht die Energie, zieht er sich in die Spitze zurück
    pBits.forEach((b, i) => {
      const q = pointAt(len - dir * (i + 1) * 11 * run, dir), j = Math.sin(now / 90 + (i + 1) * 1.7) * 3.5 * run;
      put(b, `translate(${n1(q.x + j)}px, ${n1(q.y - j)}px) scale(${run.toFixed(2)})`);
    });
  }

  // ---------- Figur zeichnen (x, y = Fußpunkt, k = Bildschirm-px je Figur-Einheit) ----------
  // gear = Bauhelm und Hammer (nur am Band)
  function drawFigure(g, x, y, k, seated, body = rig, face = head, gear = false) {
    g.save();
    g.translate(x, y); g.scale(k, k);
    body.state.tool = gear;
    const chin = seated ? body.sit(g) : body.stand(g);
    face.draw(g, chin.x, chin.y, RIG.head, gear);
    g.restore();
    const hh = RIG.head * k;
    return { x: x + chin.x * k - hh * 0.4, y: y + chin.y * k - hh, w: hh * 0.8, h: hh };
  }

  // ---------- Zerfall in Pixel und Code ----------
  // Tastet die gezeichnete Figur in Kästchen ab. Jedes Kästchen wird ein Teilchen (Lage relativ zum Fußpunkt).
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  function sample(pose, k) {
    const W = Math.ceil(156 * k), Hh = Math.ceil(196 * k), ox = Math.round(W * 0.45), oy = Hh - Math.ceil(12 * k);
    off.width = W; off.height = Hh;
    offCtx.clearRect(0, 0, W, Hh);
    drawFigure(offCtx, ox, oy, k, pose === 'sit', rig, head, pose === 'stand');
    const cell = Math.max(3, Math.round(Hh / 84));
    const yEnd = pose === 'bust' ? Math.round(oy - BUST_CUT * k) : Hh;       // im Fenster gibt es keine Beine
    const data = offCtx.getImageData(0, 0, W, Hh).data;
    const parts = [];
    for (let y = cell >> 1; y < yEnd; y += cell) {
      for (let x = cell >> 1; x < W; x += cell) {
        const i = (y * W + x) * 4;
        if (data[i + 3] < 110) continue;
        const r = Math.random();
        parts.push({
          x: x - ox, y: y - oy, c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
          r, w: (Math.random() - 0.5) * 2, e: r < 0.5 ? '#F58220' : '#10B981',
          ch: r > 0.9 ? '01{}</>;'[Math.floor(Math.random() * 8)] : '',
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
    g.font = `600 ${Math.max(9, cell + 4)}px "Fira Code", ui-monospace, monospace`;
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
      const size = Math.max(2, cell * (1 - 0.5 * e));
      g.fillStyle = lt < 0.34 ? p.c : p.e;
      g.globalAlpha = lt > 0.85 ? (1 - lt) / 0.15 : 1;
      if (p.ch && lt > 0.3) g.fillText(p.ch, x, y);
      else g.fillRect(x - size / 2, y - size / 2, size, size);
    }
    g.restore();
  }

  // Sprechblase über dem Kopf (Cursor blendet die Figur), bleibt innerhalb des Canvas der Station
  // Zwischenruf über dem Kopf, überall außer am Schreibtisch (dort steht er in der Sprechblase der Szene).
  // Gleiches Papier wie dort: feine Lichtkante von Emerald nach Tangerine, weicher Zipfel.
  function drawQuip(g, box, hb, text, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.font = '500 15.5px Karla, system-ui, sans-serif';
    const w = Math.ceil(g.measureText(text).width) + 33, h = 44;
    const bx = clamp(hb.x + hb.w / 2 - w / 2, box.x + 6, box.x + box.w - w - 6);
    const by = Math.max(box.y + 6, hb.y - h - 14);
    const tx = clamp(hb.x + hb.w / 2, bx + 22, bx + w - 22), ty = by + h;
    const paper = g.createLinearGradient(0, by, 0, ty);
    paper.addColorStop(0, '#fff'); paper.addColorStop(1, '#F4F7F5');
    g.fillStyle = paper;
    g.shadowColor = 'rgba(0, 0, 0, 0.5)'; g.shadowBlur = 16; g.shadowOffsetY = 10;
    g.beginPath();
    g.roundRect(bx, by, w, h, 16);
    // gleiche Umlaufrichtung wie das Rechteck, sonst bleibt am Ansatz des Zipfels ein Strich frei
    g.moveTo(tx + 9, ty - 1); g.lineTo(tx + 2.2, ty + 6.4); g.quadraticCurveTo(tx, ty + 8.8, tx - 2.2, ty + 6.4); g.lineTo(tx - 9, ty - 1);
    g.closePath(); g.fill();
    g.shadowColor = 'transparent';
    const edge = g.createLinearGradient(bx, by, bx + w, ty);
    edge.addColorStop(0, '#10B981'); edge.addColorStop(0.34, 'rgba(16, 185, 129, 0)');
    edge.addColorStop(0.66, 'rgba(245, 130, 32, 0)'); edge.addColorStop(1, '#F58220');
    g.strokeStyle = edge; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(bx + 0.75, by + 0.75, w - 1.5, h - 1.5, 15.25); g.stroke();
    g.fillStyle = '#101714'; g.textBaseline = 'middle';
    g.fillText(text, bx + 16.5, by + h / 2 + 1);
    g.restore();
  }

  // Klopfen an die Scheibe: Jeder Schlag hinterlässt zwei Ringe. Liefert true im Moment des Schlags.
  function knock(list, body, fx, fy, k, dt) {
    const hit = body.state.hit > 0.8, fresh = hit && !list.was;
    if (fresh) list.push({ x: fx + body.state.fist.x * k, y: fy + body.state.fist.y * k, t: 0 });
    list.was = hit;
    for (const r of list) r.t += dt / 0.5;
    while (list.length && list[0].t >= 1.25) list.shift();
    return fresh;
  }
  function drawRings(g, list, k) {
    g.save();
    g.strokeStyle = '#F4F7F5'; g.lineWidth = Math.max(1, 0.8 * k);
    for (const r of list) {
      for (let i = 0; i < 2; i++) {
        const t = r.t - i * 0.25;
        if (t <= 0 || t >= 1) continue;
        g.globalAlpha = (1 - t) * 0.7;
        g.beginPath(); g.arc(r.x, r.y, (5 + t * 16) * k, 0, Math.PI * 2); g.stroke();
      }
    }
    g.restore();
  }

  // ---------- Große Ansicht der Karte: dieselbe Figur noch einmal, mit eigenem Körper und Kopf ----------
  let view = null, viewKit = null;
  function paintView(dt) {
    const c = view.canvas, w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    sizeCanvas(view, w, h);
    const { body, face } = viewKit, g = view.ctx, kFit = (h * 0.97) / BUST, k = crisp(kFit, kFit * 1.04), fx = w / 2, fy = h + BUST_CUT * k;
    view.t += dt;
    body.update(dt, windowAct(view.t));
    face.state.look.x = hs.look.x; face.state.look.y = hs.look.y;
    face.update(dt, 0);
    if (knock(view.rings, body, fx, fy, k, dt)) face.nudge(0.22);
    g.setTransform(view.d, 0, 0, view.d, 0, 0);
    g.clearRect(0, 0, w, h);
    drawFigure(g, fx, fy, k, false, body, face);
    drawRings(g, view.rings, k);
  }

  // ---------- Ablauf ----------
  // phase: wait → walk → wave (Auftritt am Sender) · here (steht oder sitzt am Halt F.at) · out (zerfällt) ·
  //        wire (als Energie im Kabel) · in (setzt sich zusammen)
  const F = { phase: seen ? 'here' : 'wait', at: 'sender', t: 0, x: -50, speed: 95, len: 0, dir: 1, run: 0, low: false, burst: null, glow: 0 };
  let raf = 0, last = 0, talking = false, typing = false, seatDip = 0, seatV = 0, dazzle = 0, swept = false, quipT = 0, landed = false, live = false;
  // Takt: pace = Ergebnis des letzten Schritts (siehe step), calmTimer = Wecker des ruhigen Takts, paintedAt = letztes
  // gezeichnetes Bild, actAt = letzte Bewegung der Figur, wasActing = im letzten Schritt galt sie als bewegt, figOn = sie steht sichtbar im Bild,
  // flow = Stärke der Signale (0…1), flowAt = letzte Bewegung der Energie oder der Seite, headOk = Kopfbilder geladen
  let pace = 2, calmTimer = 0, paintedAt = 0, actAt = 0, wasActing = false, figOn = false, flow = 1, flowAt = performance.now(), headOk = false;
  // Lage des Kopfs im zuletzt gezeichneten Bild (für das Spotlight auf dem Kopf)
  let headBox = null, headIn = null;
  // Schreibtisch: Uhr der Stücke vom Rechner zu Monitor und Antenne (Sekunden), die Energie ist am Monitor angekommen,
  // Seite des Rechners, auf der die Energie steht, Rest seines Aufleuchtens. devFed: Die Energie steckt im Gerät
  // (Handy), fedOnce: Sie war schon einmal dort.
  let deskC = 0, monFed = false, fedOnce = false, pcSide = null, pcFlash = 0, pcLit = false, devFed = null;
  const rings = [];
  // Hämmern: Funken, zuletzt gezählter Treffer, letzte Mausbewegung, Blick vor der Arbeit
  const sparks = [];
  let blows = 0, lookAt = -1e9, look0 = null;
  const ptr = { x: -9999, y: -9999, fine: matchMedia('(hover: hover) and (pointer: fine)').matches };
  const emit = (name) => window.dispatchEvent(new Event(name));
  const setSignal = (on) => {
    const v = on ? 'on' : 'off';
    if (v === signal) return;
    signal = v;
    if (M.sigHost) M.sigHost.setAttribute('data-signal', v);
  };
  const setLanded = (on) => { if (on !== landed) { landed = on; emit(on ? 'wackel:land' : 'wackel:leave'); } };
  function setPhase(p) {
    F.phase = p; F.t = 0; swept = false;
    setLanded(p === 'here' && F.at === 'desk');
  }
  const nudge = (s) => { head.nudge(s); };

  // Sprechrhythmus ohne Ton: Silben unterschiedlicher Länge
  let syl = 0, sylLen = 0.17, amp = 0.7;
  function mouth(dt) {
    syl += dt / sylLen;
    if (syl >= 1) { syl -= 1; sylLen = 0.11 + Math.random() * 0.15; amp = 0.4 + Math.random() * 0.6; }
    return Math.sin(syl * Math.PI) * amp;
  }

  // Die Bühne rechnet nur, solange sich etwas bewegt. step() meldet, wie es weitergeht:
  //   2 = jedes Bild (Energie läuft, Figur bewegt sich, etwas blendet)
  //   3 = Gehtakt: Die Figur hämmert auf der Stelle, sonst tut sich nichts (alle STROLL_MS)
  //   1 = ruhiger Takt: Die Figur steht sichtbar da, atmet und blinzelt (alle CALM_MS)
  //   0 = Ruhe, bis kick() weckt: Scrollen, Maus bei sichtbarer Figur, neues Layout, Ereignisse der Szene
  // Schwache Geräte: Kommt die Bühne im vollen Takt eine Weile nicht mit (Bilder knapp zu spät, also unter etwa
  // 40 je Sekunde), schaltet sie die ganze Seite auf die sparsame Fassung (lib/lite.ts). Dort zeichnet sie höchstens
  // 30 Bilder je Sekunde, das halbiert ihre Last.
  const born = performance.now();
  let late = 0, fullAt = 0;
  function frame(now) {
    raf = 0;
    if (pace === 2 && fullAt) {
      const gap = now - fullAt;
      const lite = isLite();
      if (lite && gap < 30) { raf = requestAnimationFrame(frame); return; }
      // Ein einzelner Hänger schaltet nichts um, nur eine Reihe verspäteter Bilder. Eine Pause (Tab im Hintergrund) zählt nicht
      if (!lite && now - born > 4000 && gap < 1000) {
        late = gap > 24 ? late + 1 : Math.max(0, late - 2);
        if (late > 40) goLite();
      }
    }
    fullAt = now;
    let next = 1;       // wirft ein Schritt einen Fehler, geht es im ruhigen Takt weiter
    try { next = step(now); } finally {
      pace = next;
      // Ein Ereignis aus dem Schritt selbst kann schon geweckt haben: nie zwei Bilder zugleich bestellen
      if (!raf && !calmTimer) {
        if (next === 2) raf = requestAnimationFrame(frame);
        else if (next) calmTimer = setTimeout(() => { calmTimer = 0; if (!raf) raf = requestAnimationFrame(frame); }, next === 1 ? CALM_MS : isLite() ? STROLL_MS * 2 : STROLL_MS);
      }
    }
  }
  function kick() {
    if (calmTimer) { clearTimeout(calmTimer); calmTimer = 0; }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function step(now) {
    // Im Gehtakt liegen die Bilder weiter auseinander: Die Schritte müssen trotzdem zum Band passen
    const raw = (now - last) / 1000 || 0, dt = Math.min(pace === 3 ? 0.14 : 0.05, raw);
    // Im ruhigen Takt liegen die Bilder weit auseinander: Atmen, Lidschlag und Pausen laufen mit der echten Zeit weiter
    const lag = pace === 1 ? Math.min(0.4, raw) - dt : 0;
    last = now;
    const sy = window.scrollY, vh = window.innerHeight;
    if (dirty) {
      measure();
      // Kabellängen haben sich geändert: Energie an ihren Platz setzen
      const s = M.stops.find((q) => q.id === F.at);
      if (F.phase === 'wire') F.len = lookup(sy);
      else if (s) F.len = s.L;
    }
    const { A, B, C } = M;
    if (!A) return 0;
    const phase0 = F.phase, len0 = F.len;
    F.t += dt + lag;
    // Am Seitenende ist die Energie am Ziel, auch wenn das Fenster höher ist als der Rest der Seite
    const target = sy >= M.maxS - 2 ? M.total : lookup(sy);
    const onScreen = (st) => M.top + st.box.y - sy < vh && M.top + st.box.y + st.box.h - sy > 0;
    const visA = onScreen(A), visB = !!B && onScreen(B);
    // Auftritt am Band: sobald man die Figur dort gut sehen würde. Auf kurzen Bildschirmen darf das Band selbst noch
    // knapp unter dem Rand liegen, gut die Hälfte der Figur muss im Bild sein.
    const bandSeen = M.top + A.rest.y - 0.4 * A.H - sy < vh;
    const stopOf = (id) => M.stops.find((q) => q.id === id);
    const cStop = C && stopOf('window');
    // Erste Etappe: vom Band zum Schreibtisch (am Handy zum Gerät). Dort wartet man auf die Energie, deshalb eilt sie.
    const dS = B ? stopOf('desk') : null;
    const leg1 = dS ? dS.L : M.dev ? M.dev.L : 0;
    // Das Fenster kann seitlich aus dem Bild gewischt oder unter der Maus vergrößert sein: Lage frisch lesen,
    // aber nur, solange die Figur dort ist oder gleich ankommt
    let visC = false, landC = false;
    if (C && (F.at === 'window' || Math.abs(F.len - cStop.L) < 2)) {
      const r = C.canvas.getBoundingClientRect();
      C.rect = r;
      visC = r.width > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < window.innerWidth;
      landC = visC && r.top < vh - r.height * 0.4 && r.bottom > M.hb + r.height * 0.4 && r.left > -r.width * 0.35 && r.right < window.innerWidth + r.width * 0.35;
    }
    // Sitzplatz im Fenster: Die Figur setzt sich nur zusammen, wenn man ihren Kopf sehen kann, und sie gilt als
    // verlassen, sobald sie ganz nach oben aus dem Bild gescrollt ist. Dazwischen liegt eine Figurhöhe Abstand.
    const footB = B ? M.top + B.foot.y - sy : 0;
    const landB = visB && footB - RIG.chinY * B.k > M.hb + 10;
    const pastB = !!B && footB < M.hb - 20;
    // Spielfeld: Die Figur kommt nur, wenn man es gut sieht
    const gStop = M.G && stopOf('game');
    let landG = false;
    if (gStop && (F.at === 'game' || Math.abs(F.len - gStop.L) < 2)) {
      const r = M.G.el.getBoundingClientRect();
      landG = r.height > 0 && r.top < vh - r.height * 0.35 && r.bottom > M.hb + r.height * 0.35;
    }
    const canLand = (s) => (s.id === 'desk' ? landB : s.id === 'window' ? landC : s.id === 'game' ? landG : true);
    const shows = (s) => (s.id === 'desk' ? landB : s.id === 'window' ? landC : s.id === 'game' ? landG : visA);

    // Wo die Figur an einem Halt steht und durch welche Öffnung sie kommt und geht
    const anchor = (s) => {
      // Am Schreibtisch kommt und geht die Figur durch das Speisehorn der Antenne
      if (s.id === 'desk') return { st: B, x: B.foot.x, y: B.foot.y, k: B.k, pose: 'sit', tx: B.port.x, ty: B.port.y };
      if (s.id === 'window') {
        // nach unten weiter (oder von unten zurück): Öffnung am unteren Rand der Bildfläche
        const o = F.low ? C.out : C.port;
        return { st: C, x: C.foot.x, y: C.foot.y, k: C.k, pose: 'bust', tx: o.x, ty: o.y };
      }
      const x = F.x;
      return { st: A, x, y: A.top(x) + 1, k: A.k, pose: 'stand', tx: A.sender.x + ANT.feed.x * A.sender.ks, ty: A.sender.y + ANT.feed.y * A.sender.ks };
    };

    let walking = false, waving = false, knocking = false;
    // Laufband: Es läuft unter der Figur nach links weg. gait = ihr Tempo gegenüber dem Band (px je Sekunde), daran
    // hängen die Schritte. stroll = sie arbeitet ruhig auf der Stelle.
    const band = A.v > 0;
    let gait = 0, stroll = false;
    // working = sie steht am Peilradar, striking = sie hämmert gerade
    let working = false, striking = false;
    let figure = null;      // { st, x, y, k, pose }
    let burst = null;       // { st, x, y, tx, ty, t, fade, k, pose }
    let senderOn = 0, antOn = 0, pulse = false;

    let at = stopOf(F.at);
    if (F.phase === 'wait') {
      // Seite weiter unten geladen: Die Figur ist schon unterwegs und kommt gleich an
      if (target > 2) { F.len = Math.max(0, target - 260); F.x = A.rest.x; markSeen(); setPhase('wire'); }
      // sonst läuft sie los, sobald man das Band sieht
      else if (F.t > 0.7 && bandSeen) {
        // F.speed = Tempo gegenüber dem Band: Über den Bildschirm kommt sie um das Tempo des Bands langsamer voran
        F.x = -40 * A.k; F.speed = Math.max(95, (A.rest.x - F.x) / 2.4, A.v + 45);
        F.at = 'sender'; at = stopOf('sender');
        setPhase('walk');
      }
    }
    if (F.phase === 'walk') {
      walking = true; gait = F.speed;
      F.x += (F.speed - A.v) * dt;
      if (F.x >= A.rest.x) { F.x = A.rest.x; setPhase('wave'); nudge(0.6); markSeen(); }
    } else if (F.phase === 'wave') {
      // Auf dem laufenden Band winkt sie im Gehen
      waving = true; walking = band; gait = A.v;
      if (F.t > 1.7) setPhase('here');
    }
    if (F.phase === 'walk' || F.phase === 'wave' || F.phase === 'here') {
      if (!at) { F.len = target; setPhase('wire'); }
      else {
        F.len = at.L;
        if (at.id === 'sender' && F.phase === 'here') {
          F.x = Math.min(F.x, A.rest.x);
          if (!band || F.x < A.rest.x - A.drift - 1) { F.x = A.rest.x; swept = false; }
          if (band) {
            // Geblendet bleibt sie stehen und zappelt: Das Band nimmt sie ein Stück mit (swept), so lange beschwert
            // sie sich. Danach holt sie auf, doppelt so schnell wie das Band.
            if (!swept && dazzle > 0.3 && A.drift > 24 && F.x > A.rest.x - A.drift / 2) swept = true;
            if (swept) {
              F.x -= A.v * dt; dazzle = Math.max(dazzle, 0.6);
              if (F.x <= A.rest.x - A.drift) { F.x = A.rest.x - A.drift; swept = false; }
            } else {
              if (F.x >= A.rest.x) { working = true; striking = dazzle <= 0.3; }
              else { walking = true; F.x = Math.min(A.rest.x, F.x + A.v * dt); gait = A.v * 2; }
            }
          } else { working = true; striking = dazzle <= 0.3; }
          stroll = striking;
        } else swept = false;
        const gone = sy > at.yDep + at.down ? 1 : sy < at.yArr - at.up ? -1 : 0;
        if (gone || (at.id === 'desk' && pastB)) {
          markSeen();
          F.low = gone > 0;
          if (gone) F.dir = gone;
          // Halt nicht im Bild (Sprung, Direktlink, weitergescrollt): gleich ins Kabel
          if (gone && shows(at)) { F.burst = at.st.ext ? null : sample(at.pose, at.st.k); setPhase('out'); if (at.id === 'sender') nudge(1.2); }
          else setPhase('wire');
        } else {
          if (!at.st.ext) figure = anchor(at);
          if (at.id === 'window') ({ knocking, waving } = windowAct(F.t));
        }
      }
    }
    if (F.phase === 'out' || F.phase === 'in') {
      if (!at) { F.burst = null; F.len = target; setPhase('wire'); }
      else {
        const leaving = F.phase === 'out';
        // Am Sender zerfällt und entsteht sie an der Arbeit
        if (at.id === 'sender') working = true;
        // Am Schreibtisch läuft die Energie erst vom Rechner über den Monitor zur Antenne, und die Antenne muss auf
        // den Stuhl zeigen. So lange bleibt der Stuhl leer. Auch am Band wartet der Auftritt, bis das Peilradar steht.
        const held = !leaving && ((at.id === 'desk' && ((!!M.chain && deskC < M.chain.tAnt) || !antenna.locked())) || (at.id === 'sender' && !beacon.locked()));
        if (held) F.t = 0;
        // Am Band eilt der Zerfall, wenn die Seite schon weiter ist: ab einem Viertel der ersten Etappe schneller, ab
        // drei Vierteln fast doppelt so schnell
        if (leaving && at.id === 'sender' && leg1 > 0) F.t += dt * HURRY * clamp(((target - at.L) / leg1) * 2 - 0.5, 0, 1);
        const t = Math.min(1, F.t / DUR);
        // Im Spielfeld zeichnet das Spiel Zerfall und Auftritt selbst, die Bühne wartet nur die Dauer ab
        if (!at.st.ext && !held) burst = leaving ? { ...anchor(at), t, fade: 1 - t * 7 } : { ...anchor(at), t: 1 - t, fade: (t - 0.86) / 0.14 };
        F.len = at.L;
        if (at.id === 'sender') senderOn = leaving ? Math.min(1, t * 3) : Math.max(0, 1 - t * 1.2);
        else if (at.id === 'desk' && !held) { F.glow = 1; antOn = leaving ? Math.min(1, t * 3) : Math.max(0, 1 - t * 1.2); }
        if (t >= 1) {
          F.burst = null; burst = null;
          if (leaving) setPhase('wire');
          else {
            setPhase('here');
            if (!at.st.ext) { figure = anchor(at); nudge(at.id === 'sender' ? 1 : 1.2); }
            if (at.id === 'desk') seatV = 60;
          }
        }
      }
    }
    if (F.phase === 'wire') {
      // Energie folgt der Scrollposition, mit etwas Trägheit, damit man sie auch bei Sprüngen laufen sieht
      const gap = target - F.len;
      // Auf der ersten Etappe holt sie zügiger auf: Wer schnell zur Szene scrollt, soll dort nicht warten
      const lead = gap > 0 && F.len < leg1;
      let step = clamp(gap, -1, 1) * Math.min(Math.abs(gap), Math.max((lead ? 700 : 420) * dt, Math.abs(gap) * Math.min(1, dt * (lead ? 11 : 7))));
      const z = M.zone;
      if (z && z.y0 - sy < vh && z.y1 - sy > 0) {
        // in den sichtbaren Skills nicht schneller, als man zusehen kann
        const lo = Math.min(F.len, F.len + step), hi = Math.max(F.len, F.len + step);
        if (hi > z.a && lo < z.b) step = clamp(step, -ZONE_SPEED * dt, ZONE_SPEED * dt);
      }
      if (step) F.dir = step > 0 ? 1 : -1;
      F.len += step;
      F.run += (Math.min(1, Math.abs(step) / (dt || 0.016) / 140) - F.run) * Math.min(1, dt * 8);
      pulse = true;
      // Im Gerät (Handy) ruht die Spitze: Die Bahn geht erst an seiner Unterkante weiter
      if (M.dev && Math.abs(F.len - M.dev.L) < 0.6 && Math.abs(target - M.dev.L) < 0.6) pulse = false;
      const s = M.stops.find((q) => Math.abs(F.len - q.L) <= 1 && sy >= q.yArr - 0.5 && sy <= q.yDep + q.slack && canLand(q));
      if (s) {
        F.at = s.id; F.x = A.rest.x; F.len = s.L;
        F.low = F.dir < 0;
        rig.pose(false);
        if (s.id === 'sender') { rig.state.work = true; rig.state.u = 1; }
        F.burst = s.st.ext ? null : sample(s.pose, s.st.k);
        setPhase('in');
        pulse = false;
      }
    }

    // Peilradar am Schreibtisch: Es schwenkt auf den Stuhl, sobald die Energie dorthin unterwegs ist (die Seite steht
    // so, dass die Figur dort Platz nimmt, auch wenn sie am Band noch zerfällt), und bleibt eingerastet, solange die
    // Figur kommt oder geht. Sitzt sie oder ist sie fort, dreht es sich wieder.
    if (B && dS) {
      const coming = F.at === 'desk' && F.phase === 'in', going = F.at === 'desk' && F.phase === 'out';
      const far = Math.abs(dS.L - F.len);
      const bound = far > 1 && (F.phase === 'wire' || (F.phase === 'out' && F.at === 'sender'))
        && sy >= dS.yArr - 0.5 && sy <= dS.yDep + dS.slack && canLand(dS);
      const rest = M.chain ? Math.max(0, M.chain.tAnt - deskC) : 0;
      // eta = bis die Energie an der Antenne ist. Die Antenne gönnt sich selbst 0,45 s darüber hinaus (antenna.js):
      // Die zieht die Bühne hier ab, damit der Auftritt nicht auf sie wartet.
      const eta = bound ? Math.max(0, (F.phase === 'out' ? Math.max(0, DUR - F.t) / (1 + HURRY) : 0) + Math.min(0.42, 0.1 + far / 1600) + rest - 0.45) : rest;
      antenna.aim(coming || going || bound, eta, going);
      antenna.send(antOn);
    }
    // Peilradar am Band: Es dreht sich, solange die Figur neben ihm steht oder fort ist. Zerfällt sie, schwenkt es
    // schnell auf sie. Kommt die Energie zurück (die Seite steht wieder oben), peilt es schon, bevor sie da ist.
    {
      const sS = stopOf('sender');
      const coming = F.at === 'sender' && F.phase === 'in', going = F.at === 'sender' && F.phase === 'out';
      const back = !!sS && F.phase === 'wire' && F.len > 1 && target <= 1 && sy <= sS.yDep + sS.slack && visA;
      beacon.aim(coming || going || back, 0, going);
      beacon.send(senderOn);
      beacon.work(working);
    }

    // Körper, Mund und Trägheit der Augen
    const seated = !!figure && figure.pose === 'sit';
    // Geblendet (siehe unten, Stand des letzten Bildes) zappelt die Figur mit den Armen
    rig.update(dt, { walking, waving, flailing: dazzle > 0.3, knocking, typing: typing && seated, talking: talking && seated, speed: gait / A.k, step: A.step, working, striking });
    // Treffer: Das Peilradar wackelt, Funken fliegen, die Pupillen hüpfen
    if (rig.state.blows !== blows) {
      blows = rig.state.blows;
      beacon.hit();
      for (const e of hs.eyes) e.vy -= 70;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.12 + Math.random() * 0.76), v = (50 + Math.random() * 90) * A.k;
        sparks.push({ x: F.x + HIT_X * PX * A.k, y: A.sender.y + ANT.edge.y * A.sender.ks, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c: i % 3 ? '#F58220' : '#F4F7F5' });
      }
    }
    for (const p of sparks) { p.t += dt / 0.42; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * A.k * dt; }
    while (sparks.length && sparks[0].t >= 1) sparks.shift();
    // Beim Hämmern schaut sie auf die Arbeit. Bewegt sich die Maus, folgen die Augen ihr wie sonst auch.
    const eyesOnJob = striking && now - lookAt > 1600;
    if (eyesOnJob) { look0 = look0 || { ...hs.look }; hs.look.x = 0.85; hs.look.y = 0.55; }
    else if (look0) { if (!striking) Object.assign(hs.look, look0); look0 = null; }
    // Den Satz über ihrem Kopf (geblendet, siehe unten) spricht sie auch: gut eine Sekunde lang. Bleibt er stehen,
    // sagt sie ihn nach einer Pause noch einmal.
    quipT = dazzle > 0.3 ? quipT + dt : 0;
    const saying = dazzle > 0.3 && quipT % 2.7 < 1.15;
    hs.target = talking || saying ? mouth(dt) : 0;
    // Die Pupillen hüpfen mit den Schritten, auf der Stelle nur leicht. Die Federn im Kopf vertragen nur kurze
    // Zeitschritte: Im Gehtakt wird ein Schritt deshalb geteilt.
    const bounce = walking && gait > 0 ? Math.sin(rig.state.phase * 2) * 700 : 0, parts = Math.ceil(dt / 0.034) || 1;
    for (let i = 0; i < parts; i++) head.update(dt / parts, bounce);
    rig.state.t += lag; hs.nextBlink -= lag;

    // Stuhl federt beim Hinsetzen nach
    seatV += (-seatDip * 260 - seatV * 14) * dt; seatDip += seatV * dt;
    if (Math.abs(seatDip) < 0.004 && Math.abs(seatV) < 0.05) { seatDip = 0; seatV = 0; }
    const dip = seated ? clamp(seatDip, -1, 2.4) : 0;

    // Fenster: Schläge an die Scheibe und ihre Ringe laufen mit, auch wenn gerade nicht gezeichnet wird
    if (C && figure && figure.st === C && knock(rings, rig, C.foot.x, C.foot.y, C.k, dt)) nudge(0.22);

    // Bewegt sich die Figur oder ihre Umgebung? Dann wird jedes Bild gezeichnet, sonst nur im ruhigen Takt.
    const ok = head.ready();
    // Eine Feder steht im Umkehrpunkt kurz still: Deshalb gilt die Figur noch einen Moment als bewegt.
    if (walking || waving || knocking || striking || sparks.length > 0 || burst || (seated && (typing || talking)) || rig.busy() || head.busy()
      || seatDip !== 0 || senderOn > 0 || antOn > 0 || F.glow > 0 || rings.length > 0 || dazzle > 0 || hs.squint > 0.01) actAt = now;
    const acting = now - actAt < 220;
    const due = acting || wasActing || ok !== headOk || now - paintedAt >= CALM_MS - 10;
    wasActing = acting; headOk = ok;
    if (due) paintedAt = now;
    if (!figure) { headBox = null; headIn = null; }
    // Station zeichnen, wenn sie im Bild ist und ein Bild fällig ist. Was außer Sicht ein Bild verpasst hat,
    // wird nachgeholt, sobald es wieder ins Bild kommt (st.fresh).
    const paint = (st, vis, body) => {
      if (!vis) { if (due) st.fresh = false; return false; }
      if (!due && st.fresh) return false;
      st.fresh = true;
      const g = st.ctx;
      g.setTransform(st.d, 0, 0, st.d, 0, 0);
      g.clearRect(0, 0, st.box.w, st.box.h);
      g.translate(-st.box.x, -st.box.y);
      body(g);
      return true;
    };
    const paintWho = (g, st) => {
      if (burst && burst.st === st && F.burst) {
        if (burst.fade > 0) { g.save(); g.globalAlpha = Math.min(1, burst.fade); drawFigure(g, burst.x, burst.y, burst.k, burst.pose === 'sit', rig, head, burst.pose === 'stand'); g.restore(); }
        if (burst.fade < 1) drawBurst(g, F.burst, burst.x, burst.y, burst.tx, burst.ty, burst.t);
        return true;
      }
      if (figure && figure.st === st) {
        headBox = drawFigure(g, figure.x, figure.y + (st === B ? dip * figure.k : 0), figure.k, figure.pose === 'sit', rig, head, figure.pose === 'stand');
        headIn = st;
        return true;
      }
      return false;
    };

    const paintedA = paint(A, visA, (g) => {
      paintWho(g, A);
      for (const p of sparks) {
        const s = Math.max(2, PX * A.k * (1 - p.t * 0.5));
        g.globalAlpha = Math.min(1, (1 - p.t) * 2); g.fillStyle = p.c;
        g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    });
    if (B) {
      paint(B, visB, (g) => {
        g.save(); g.translate(B.foot.x, B.foot.y); g.scale(B.k, B.k); rig.chair(g, dip * 0.6); rig.keyboard(g); g.restore();
        paintWho(g, B);
        // Das Speisehorn der Antenne leuchtet kurz auf, wenn die Figur hinein- oder herausfließt
        if (F.glow > 0) {
          const p = B.port, rr = (22 + (1 - F.glow) * 16) * B.k;
          const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
          gr.addColorStop(0, `rgba(245, 130, 32, ${0.45 * F.glow})`); gr.addColorStop(1, 'rgba(245, 130, 32, 0)');
          g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, rr, 0, Math.PI * 2); g.fill();
        }
      });
    }
    F.glow = Math.max(0, F.glow - dt * 2.2);
    if (C) {
      // Im Fenster: Figur hinter Glas
      const busy = (figure && figure.st === C) || (burst && burst.st === C);
      if (busy) {
        C.used = true;
        paint(C, visC, (g) => {
          paintWho(g, C);
          drawRings(g, rings, C.k);
        });
      } else if (C.used) {
        C.used = false; rings.length = 0;
        C.fresh = false;
        paint(C, true, () => {});
      }
    }

    // Große Ansicht der Karte, falls sie offen ist (gesucht wird sie im Herzschlag, siehe beat)
    if (view) paintView(dt + lag);

    // Cursor-Spotlight direkt auf dem Kopf: Figur kneift die Augen zu und beschwert sich, der Satz steht über ihrem
    // Kopf im Canvas. Nur ganz am Anfang der Seite, auf dem Band (Station A): An den späteren Stationen reagiert sie
    // nicht auf das Spotlight.
    const px = ptr.x - M.left + window.scrollX, py = ptr.y + sy - M.top;
    const hovering = ptr.fine && headBox && headIn === A && px > headBox.x && px < headBox.x + headBox.w && py > headBox.y && py < headBox.y + headBox.h;
    dazzle = hovering ? Math.min(1.6, dazzle + dt) : Math.max(0, dazzle - dt * 2);
    hs.squint += ((dazzle > 0.2 ? 1 : 0) - hs.squint) * Math.min(1, dt * 14);
    if (paintedA && headBox && headIn === A && dazzle > 0.3) {
      const g = A.ctx;
      g.setTransform(A.d, 0, 0, A.d, 0, 0); g.translate(-A.box.x, -A.box.y);
      drawQuip(g, A.box, headBox, DAZZLE_TEXT[document.documentElement.lang === 'en' ? 'en' : 'de'], Math.min(1, (dazzle - 0.3) * 4));
    }

    // Ihr Zwischenruf steht dort, wo das Schild hängt: So lange tritt es zurück
    if (A.sign) A.sign.classList.toggle('is-quiet', dazzle > 0.3);

    // Kabel, Skills und Spitze der Energie
    let ticking = false;    // eine der Uhren (Schreibtisch, Sammelschiene) läuft noch
    for (const f of M.fills) fillWire(f.w, phased(F.len - f.L0, f.ph));
    for (const r of M.reveals) {
      const on = F.len >= r.L;
      if (on === r.on) continue;
      r.on = on;
      if (r.power) setPower(r.el, on); else r.el.classList.toggle('is-on', on);
      if (r.node) r.node.classList.toggle('is-on', on);
    }
    // Schreibtisch: Vom Rechner läuft die Energie mit der Zeit zu Monitor und Antenne, sobald sie in ihm steckt.
    // Der Monitor leuchtet auf, wenn sie bei ihm ankommt. Der Rechner blitzt, wenn die Spitze durch ihn läuft.
    const ch = M.chain, dStop = ch && stopOf('desk');
    if (dStop) {
      const want = F.len >= dStop.L - 1.5;
      const c0 = deskC;
      if (!visB) deskC = want ? ch.max : 0;           // außer Sicht: gleich am Ziel
      else deskC = clamp(deskC + (want ? dt : -3 * dt), 0, ch.max);
      if (deskC !== c0) ticking = true;
      for (const f of ch.fills) fillWire(f.w, (deskC - f.t0) * CHAIN_SPEED);
      // Die Energie kommt am Monitor an: Sein Rahmen leuchtet kurz auf (desktop/MonitorOS.tsx)
      const fed = deskC >= ch.tMon;
      if (fed && !monFed) emit('wackel:rx');
      monFed = fed;
      // Signal für den Monitor: an, solange die Figur am Schreibtisch sitzt oder dort gerade ankommt. Er fährt hoch,
      // während sie sich zusammensetzt, und geht aus, sobald sie zerfällt. Weil das Hochfahren etwas länger dauert als
      // das Zusammensetzen, geht das Signal um BOOT_LEAD früher an als der Auftritt: sobald Energie und Peilradar so
      // kurz vor dem Ziel sind. So stehen Bild und Figur im selben Moment, aus beiden Richtungen.
      const wait = Math.max(ch.tAnt - deskC, antenna.eta());
      const sits = F.at === 'desk' && (F.phase === 'here' || (F.phase === 'in' && (F.t > 0 || (fed && wait <= BOOT_LEAD))));
      setSignal(sits);
      const side = Math.abs(F.len - dStop.L) < 1.5 ? 0 : F.len < dStop.L ? -1 : 1;
      if (pcSide !== null && side !== pcSide && visB) pcFlash = 0.9;
      pcSide = side;
      pcFlash = Math.max(0, pcFlash - dt);
      if (pcFlash > 0 !== pcLit) { pcLit = pcFlash > 0; B.pc.classList.toggle('is-rx', pcLit); }
      if (pcFlash > 0) ticking = true;
    }
    // Gerät (Handy): Kommt die Energie an, fährt es hoch (components/desktop/MonitorOS.tsx hört auf 'wackel:rx')
    if (M.dev) {
      const fed = F.len >= M.dev.L - 1.5;
      if (fed !== devFed) { devFed = fed; if (fed) emit('wackel:rx'); }
      // Am Gerät sitzt keine Figur: Es läuft, sobald die Energie einmal angekommen ist, und bleibt an
      if (fed) fedOnce = true;
      setSignal(fedOnce);
    }
    // Sammelschiene der kleinen Karten: läuft mit der Zeit, sobald die Energie in der Brain-Food-Karte ist
    const bus = M.bus;
    if (bus) {
      const want = !!cStop && F.len >= cStop.L - 1.5;
      const seen = bus.y0 - sy < vh && bus.y1 - sy > 0;
      // Läuft die Energie auf der Hauptbahn schon weiter, ist die Schiene mindestens so weit wie ihre Spitze
      const lead = bus.lead && cStop && F.len > cStop.L + 1 ? Math.min(bus.max, BUS_LEAD + (F.len - cStop.L) / BUS_SPEED) : 0;
      let c0 = busC[0] || 0;
      const sum0 = busC.reduce((a, v) => a + (v || 0), 0);
      if (!seen) c0 = want ? bus.max : 0;              // außer Sicht: gleich am Ziel
      else c0 = Math.max(lead, clamp(c0 + (want ? dt : -3 * dt), 0, bus.max));
      busC[0] = c0;
      for (let i = 1; i < bus.groups.length; i++) {
        const g = bus.groups[i];
        g.on = g.on ? sy > g.off : sy >= g.arm;
        let c = busC[i] || 0;
        if (want && g.on) c = seen ? Math.min(c0, Math.max(c, g.t0) + dt) : c0;
        else c = Math.max(0, Math.min(c0, c) - 3 * dt);
        busC[i] = Math.max(c, lead);
      }
      for (const f of bus.fills) {
        if (!f.parts) { fillWire(f.w, (busC[f.g] - f.t0) * BUS_SPEED); continue; }
        // Hauptbahn im Raster: Stück für Stück, jedes mit der Uhr seiner Reihe
        let l = 0;
        for (const q of f.parts) {
          const d = (busC[q.g] - q.t0) * BUS_SPEED;
          l += clamp(d, 0, q.len);
          if (d < q.len) break;
        }
        fillWire(f.w, l);
      }
      for (const r of bus.revs) {
        const on = busC[r.g] >= r.t;
        if (on === r.on) continue;
        r.on = on;
        if (r.tile) setPower(r.el, on); else r.el.classList.toggle('is-on', on);
      }
      const on = want || c0 > 0;
      if (on !== bus.on) { bus.on = on; setPower(bus.src, on); }
      if (busC.reduce((a, v) => a + (v || 0), 0) !== sum0) ticking = true;
    }
    if (M.tiles.size) booted = true;
    // Weiche Übergänge erst, nachdem der Anfangszustand einmal gezeichnet ist
    if (M.wired && !live) {
      live = true;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('wst-live')));
    }
    const moving = Math.abs(F.len - len0) > 0.01;
    if (!pulse || (!moving && F.run < 0.004)) F.run = 0;
    setPulse(pulse, F.len, F.dir, now, F.run);
    // Signale: kurze helle Striche laufen auf dem leuchtenden Teil der Hauptbahn zur Spitze. Sie laufen nur, solange
    // sich etwas tut: Stehen Energie und Seite eine Weile still, blenden sie aus, und die Bühne kann ruhen.
    if (moving || F.phase !== phase0) flowAt = now;
    flow = clamp(flow + (now - flowAt < REST_MS ? dt / 0.35 : -dt / 0.7), 0, 1);
    const sig = F.len > 30 && M.spine.length > 0 && flow > 0;
    if (sig !== sigOn) { sigOn = sig; sigEl.classList.toggle('is-on', sig); }
    if (sig) {
      const range = SIGS * SIG_GAP, base = (now / 1000) * SIG_SPEED;
      sigBits.forEach((el, i) => {
        const back = range - ((base + i * SIG_GAP) % range), sAt = F.len - back;      // back = Abstand hinter der Spitze
        const o = sAt < 2 ? '0' : (Math.min(1, back / 50, (range - back) / 140) * flow).toFixed(2);
        if (el._o !== o) { el._o = o; el.style.opacity = o; }
        if (sAt < 2) return;
        const p = pointAt(sAt, 1), q = pointAt(sAt + 2, 1);
        put(el, `translate(${n1(p.x)}px, ${n1(p.y)}px) rotate(${n1((Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI)}deg)`);
      });
    }
    // Dem Spiel sagen, ob die Figur gerade im Spielfeld ist
    if (M.G) {
      const v = F.at === 'game' && (F.phase === 'in' || F.phase === 'here') ? '1' : '0';
      if (M.G.el.dataset.figure !== v) M.G.el.dataset.figure = v;
    }

    // ---- Wie geht es weiter? ----
    const who = figure || burst;
    figOn = !!who && (who.st === A ? visA : who.st === B ? visB : visC);
    if (dirty || view) return 2;
    // Die Figur wartet auf ihren Auftritt: nur wach bleiben, wenn man das Band sieht
    if (F.phase === 'wait') return bandSeen ? 2 : 0;
    if (F.phase !== phase0 || F.phase === 'walk' || F.phase === 'wave' || F.phase === 'out' || F.phase === 'in') return 2;
    if (moving || F.run > 0 || (F.phase === 'wire' && Math.abs(target - F.len) > 0.05)) return 2;
    if (ticking || sig || (M.wired && !root.classList.contains('wst-live'))) return 2;
    if (acting && figOn) return stroll && !waving && dazzle === 0 && hs.squint <= 0.01 && senderOn === 0 ? 3 : 2;
    return figOn ? 1 : 0;
  }

  // Herzschlag, auch während die Bühne ruht: Was sich ohne Scrollen und ohne neues Layout ändert, weckt sie.
  const lost = (el) => el && !el.isConnected;
  function beat() {
    if (document.hidden) return;
    // Ersetzt React Elemente, ohne dass sich das Layout ändert (Sprachwechsel), zeigen die Verweise ins Leere
    if (lost(M.C && M.C.canvas) || lost(M.B && M.B.canvas) || lost(M.B && M.B.pc) || lost(M.probe) || lost(M.G && M.G.el) || lost(M.dev && M.dev.el)) dirty = true;
    // Große Ansicht der Karte geöffnet oder geschlossen
    const c = document.querySelector('canvas.wst-view');
    if (c !== (view && view.canvas)) {
      view = c ? { canvas: c, t: 0, rings: [], d: 1, ctx: null } : null;
      if (view && !viewKit) viewKit = { body: createRig(), face: createHead(ASSETS) };
      kick();
    }
    // Kopfbilder fertig geladen: einmal neu zeichnen
    if (dirty || head.ready() !== headOk) kick();
  }

  // ---------- Eingaben ----------
  const onMove = (e) => {
    if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; }
    lookAt = performance.now();
    hs.look.x = clamp((e.clientX / window.innerWidth - 0.3) * 2, -1, 1);
    hs.look.y = clamp((e.clientY / window.innerHeight - 0.4) * 2, -1, 1);
    // Die Augen folgen der Maus: Nur dafür wecken, wenn die Figur gerade zu sehen ist
    if (figOn) kick();
  };
  const onScroll = () => { flowAt = performance.now(); kick(); };
  const onTalk = (e) => { talking = !!e.detail; kick(); };
  const onTyping = (e) => { typing = !!e.detail; kick(); };
  const onNudge = () => { nudge(1); kick(); };
  // Nachricht verschickt: Der Abzweig am Formular blitzt einmal auf
  let sentTimer = 0;
  const onSent = () => {
    const w = M.ct;
    if (!w) return;
    clearTimeout(sentTimer);
    w.svg.classList.remove('is-sent');
    void w.svg.getBoundingClientRect();
    w.svg.classList.add('is-sent');
    sentTimer = setTimeout(() => w.svg.classList.remove('is-sent'), 1600);
  };
  const remeasure = () => { dirty = true; kick(); };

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
  const wireTimer = setTimeout(remeasure, WIRE_WAIT + 50);

  last = performance.now();
  raf = requestAnimationFrame(frame);
  const beatTimer = setInterval(beat, 250);
  // Scrollen der Seite weckt die Bühne. Scrollen in einem Fenster des Monitors oder in einer Liste geht sie nichts an.
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('wackel:talk', onTalk);
  window.addEventListener('wackel:typing', onTyping);
  window.addEventListener('wackel:nudge', onNudge);
  window.addEventListener('contact:sent', onSent);

  return () => {
    cancelAnimationFrame(raf);
    antenna.destroy();
    beacon.destroy();
    clearTimeout(calmTimer); clearInterval(beatTimer);
    for (const t of powerTimers.values()) clearTimeout(t);
    ro.disconnect(); mo.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', remeasure);
    window.removeEventListener('load', remeasure);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('wackel:talk', onTalk);
    window.removeEventListener('wackel:typing', onTyping);
    window.removeEventListener('wackel:nudge', onNudge);
    window.removeEventListener('contact:sent', onSent);
    clearTimeout(wireTimer); clearTimeout(sentTimer);
    root.classList.remove('wst-on', 'wst-wired', 'wst-live');
    for (const el of document.querySelectorAll('[data-signal]')) el.removeAttribute('data-signal');
    if (M.G) delete M.G.el.dataset.figure;
    for (const w of wires.values()) w.svg.remove();
    for (const el of nodes) el.remove();
    for (const el of dotEls) el.remove();
    for (const el of M.tiles) { delete el.dataset.power; delete el.dataset.boot; el.style.removeProperty('--tap'); }
    sigEl.remove(); nodeMark.remove();
    pulseEl.remove();
  };
}
