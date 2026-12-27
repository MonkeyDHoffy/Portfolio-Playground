// Körper der Wackelkopf-Figur in Pixeloptik, wie im Vortrag, aus dem die Figur stammt: Fotokopf auf Pixelkörper.
// Gezeichnet wird per Code in ein kleines Raster aus Körper-Pixeln (1 Körper-Pixel = PX Figur-Einheiten), jedes Bild
// neu. Gestochen scharf ist das Raster, wenn ein Körper-Pixel auf ganze Canvas-Pixel fällt: Dafür rundet die Bühne
// ihre Größen mit snapK(). Bei jeder anderen Größe bleiben die Körper-Pixel gleich groß, nur ihre Kanten werden weich.
// Ursprung = Fußpunkt, x nach rechts, y nach unten (oben ist negativ). Licht kommt von oben links.

/** Farben der Kleidung. Auch das Minispiel (game/flug.js) und die Möbel (game/rig.js) nehmen sie von hier. */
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

/** Figur-Einheiten je Körper-Pixel. */
export const PX = 2;
/** Oberkante des Rumpfs (Kragen) in Körper-Pixeln über dem Fußpunkt. */
export const CHIN = 44;
/**
 * So viele Körper-Pixel sitzt der Kopf im Rumpf. Die Figur hat keinen Hals: Das Kinn liegt vor Kragen und Brust, die
 * Schultern kommen links und rechts hinter dem Kiefer hervor. Darunter wirft der Kopf einen Schatten auf den Rumpf.
 */
export const SINK = 6;

/**
 * Größe so runden, dass ein Körper-Pixel auf ganze Canvas-Pixel fällt.
 * @param {number} k   Bildschirm-px je Figur-Einheit
 * @param {number} d   Canvas-Pixel je Bildschirm-px
 * @param {number} max größer darf k nicht werden
 */
export function snapK(k, d = 1, max = Infinity) {
  let n = Math.max(1, Math.round(PX * k * d));
  if (n > 1 && n / (PX * d) > max) n -= 1;
  return n / (PX * d);
}

// Zeichenfläche in Körper-Pixeln, Fußpunkt bei (OX, OY)
const AW = 84, AH = 80, OX = 34, OY = 76;

// Ein Buchstabe je Farbton: Hemd L S s d (hell nach dunkel), hinterer Ärmel F f e, T-Shirt W w v, Hose P p q,
// hinteres Hosenbein G g x, Haut H h k, hintere Hand J j, Schuh B b, hinterer Schuh c, Sohle n, o = Kontur,
// Hammer: Stiel T t, Kopf U u V
const TONE = {
  o: '#101714',
  L: '#687d72', S: PAL.shirt[0], s: PAL.shirt[1], d: PAL.shirt[2],
  F: PAL.shirtFar[0], f: PAL.shirtFar[1], e: PAL.shirtFar[2],
  W: '#ffffff', w: PAL.tee[2], v: '#a9b5ae',
  P: PAL.pants[0], p: PAL.pants[1], q: PAL.pants[2],
  G: PAL.pantsFar[0], g: PAL.pantsFar[1], x: PAL.pantsFar[2],
  H: PAL.skin[0], h: PAL.skin[1], k: PAL.skin[2], J: PAL.skinFar[0], j: PAL.skinFar[1],
  B: '#ffffff', b: PAL.shoe[2], c: '#d2d9d5', n: PAL.sole[2],
  E: PAL.emerald, N: '#1b2420',
  T: PAL.tangerine, t: '#b45a10', U: '#e3eae6', u: '#a3afa8', V: '#66736c',
};
const KEYS = Object.keys(TONE);
const IDX = Object.fromEntries(KEYS.map((ch, i) => [ch, i + 1]));
const RGBA = new Uint32Array(KEYS.length + 1);
KEYS.forEach((ch, i) => {
  const h = TONE[ch];
  // Byte-Reihenfolge von ImageData: R, G, B, A
  RGBA[i + 1] = (255 << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16);
});
const INK = IDX.o;
// Schatten des Kopfs: Jeder Ton fällt eine Stufe dunkler aus. Was schon der dunkelste seiner Reihe ist, bleibt.
const DARK = new Uint8Array(KEYS.length + 1).map((_, i) => i);
for (const [from, to] of Object.entries({ L: 'S', S: 's', s: 'd', F: 'f', f: 'e', W: 'w', w: 'v', H: 'h', h: 'k', J: 'j', E: 'e' })) DARK[IDX[from]] = IDX[to];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Zwei-Knochen-Gelenk: Anfang (sx, sy), Ziel (tx, ty), Längen a und b. bend = ±1 wählt die Knickrichtung.
function ik(sx, sy, tx, ty, a, b, bend) {
  let dx = tx - sx, dy = ty - sy, dist = Math.hypot(dx, dy) || 1e-4;
  const dd = clamp(dist, Math.abs(a - b) + 0.05, a + b - 0.05);
  dx *= dd / dist; dy *= dd / dist;
  const ang = Math.atan2(dy, dx) + bend * Math.acos(clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1));
  return { ex: sx + Math.cos(ang) * a, ey: sy + Math.sin(ang) * a, hx: sx + dx, hy: sy + dy };
}

// ---------- Vorlagen (eine Zeile je Pixelreihe, '.' = leer) ----------
// Rumpf von vorn: offenes Overshirt mit Kragen, Brusttasche und Knöpfen, darunter das weiße T-Shirt
const FRONT_TOP = [
  '.........LLLWWWWSSS.........',
  '......SSLLLdWWWWdSSSss......',
  '..SSSSSLLLLdwWWWdSSSSsssss..',
  '.SSSSSSLLLLdwWWWdSSSSssssss.',
  'LSSSSSSdLLLdwWWWdSSSdsssssss',
];
const FRONT_BODY = [
  'SSSdLLdwWWWdSSdsss',
  'SSSSdddwWWWdddsssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdEssssd',
  'SddddSdwWWWdsssssd',
  'SLLLLSdwWWWdsssssd',
  'SdSSdSdwWWWdsssssd',
  'SdSSdSdwWWWdsssssd',
  'SddddSdwWWWdsssssd',
  'SSSSSSdwWWWdNssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdNssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSSdwWWWdsssssd',
  'SSSSSsdwWWWdssssdd',
  'dddddddwwwwddddddd',
];
// Beine und Schuhe von vorn
const FRONT_LEGS = [
  'qqqqqqqqqqqqqqqq',
  'Pppppppppppppppq',
  'Ppppppqppppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'Ppppppq..Ppppppq',
  'qqqqqqq..qqqqqqq',
];
const FRONT_SHOES = [
  '..BBBBBBB...BBBBBBB.',
  '.BBBBBBBBb.BBBBBBBBb',
  '.nnnnnnnnn.nnnnnnnnn',
];
// Rumpf in Dreiviertelansicht, Blick nach rechts: Man sieht die vordere Schulter und den Rücken im Licht, die
// Knopfleiste mit dem T-Shirt sitzt rechts der Mitte. Kopf, dann eine Zeile, die sich bis zum Saum wiederholt.
const Q_TOP = [
  '.......LLLLwWWs...',
  '....SSSLLLLwWWss..',
  '..SSSSSdLLLwWWdss.',
  '.SSSSSSSdLLwWWdsss',
  'LSSSSSSSSdLwWWdsss',
];
const Q_ROW = 'SSSSSSSSSSdwWWdssd';
const Q_HEM = 'dddddddddddwwwdddd';
const HAND_L = ['HHHh', 'HHHhh', 'HHhk', '.hk.'];
const HAND_R = ['.HHHh', 'hHHHh', '.HHhk', '..hk.'];
// offene Hand, winkt: Die Lücken zwischen den Fingern füllt die Kontur
const HAND_OPEN = ['..H.H.H.H', '..H.H.H.H', '..H.H.H.H', '..HHHHHHH', 'HHHHHHHHh', '.hHHHHHhk', '...HHHhk.'];
// dieselbe Hand am anderen Arm: Daumen zur Körpermitte, das Licht bleibt links
const HAND_OPEN_L = ['H.H.H.H..', 'H.H.H.H..', 'H.H.H.H..', 'HHHHHHH..', 'HHHHHHHHh', 'HHHHHHhk.', '.HHHhk...'];
// Faust von vorn, klopft an die Scheibe (klein und im Schlag größer)
const FIST = ['.HHHH.', 'HhHhHH', 'HhHhHh', 'hHHHHk', '.hhkk.'];
const FIST_BIG = ['..HHHHH.', '.HHhHhHH', 'HHhHhHHh', 'HHhHhHHh', 'hHHHHHHk', 'hhHHHHkk', '.hhhkkk.'];
// Hand von der Seite, hängt am Arm, und Hand auf der Tastatur
const HAND_SIDE = ['HHHh', 'HHhk', '.hk.'];
const HAND_SIDE_FAR = ['JJJj', 'JJjj', '.jj.'];
const HAND_KEYS = ['.HH.', 'HHHh', 'HHhk'];
const HAND_KEYS_FAR = ['.JJ.', 'JJJj', 'JJjj'];
// Schuh von der Seite, Spitze nach rechts. Ursprung = Knöchel (vierte Spalte, erste Reihe)
const SHOE_SIDE = ['EBBBBB....', 'BBBBBBBBBb', 'nnnnnnnnnn'];
const SHOE_SIDE_FAR = ['cccccc....', 'cccccccccb', 'nnnnnnnnnn'];

// Faust um den Stiel des Hammers
const FIST_TOOL = ['.HHH.', 'HHHHh', 'HhHhk', '.hkk.'];

const TAU = Math.PI * 2;
/** Halbe Schrittlänge in Körper-Pixeln: So weit steht der Fuß beim Gehen vor und hinter der Hüfte. */
export const STEP = 5.5;
/** Weiter als so reichen die Beine nicht (gestreckt, Fuß am Boden). */
export const STEP_MAX = 6.5;
/** Länge des Hammerstiels vor der Hand in Körper-Pixeln. */
const HAMMER = 12;
/** Beim Hämmern: Hier trifft der Kopf des Hammers (Körper-Pixel rechts vom Fußpunkt). */
export const HIT_X = 31;

export function createBody() {
  const art = new Uint8Array(AW * AH), lay = new Uint8Array(AW * AH);
  let cur = art;
  let cv = null, cx = null, img = null, out = null, big = null, bx = null;

  // ---------- Zeichnen ins Raster (x, y in Körper-Pixeln relativ zum Fußpunkt) ----------
  const put = (x, y, c) => {
    x += OX; y += OY;
    if (x >= 0 && x < AW && y >= 0 && y < AH) cur[y * AW + x] = c;
  };
  const R = (x, y, w, h, ch) => {
    const c = IDX[ch];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  };
  const M = (x, y, rows) => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') put(x + i, y + j, IDX[row[i]]);
    });
  };
  // Glied als Kette von Quadraten: w breit, Töne [hell, mittel, dunkel]. Die helle Spalte liegt links, die dunkle rechts.
  const limb = (x0, y0, x1, y1, w, tones) => {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, x = Math.round(x0 + (x1 - x0) * t - w / 2), y = Math.round(y0 + (y1 - y0) * t - w / 2);
        if (pass === 0) R(x, y, w, w, tones[2]);
        else if (pass === 1) R(x, y, w - 1, w, tones[1]);
        else R(x, y, 1, w, tones[0]);
      }
    }
  };
  // Ein Teil, das vor dem bisher Gezeichneten liegt: Es bekommt dort eine dunkle Kante, wo es etwas überdeckt.
  const part = (draw) => {
    lay.fill(0);
    cur = lay; draw(); cur = art;
    for (let y = 1; y < AH - 1; y++) {
      for (let x = 1; x < AW - 1; x++) {
        const i = y * AW + x;
        if (lay[i] || !art[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - AW] || lay[i + AW]) art[i] = INK;
      }
    }
    for (let i = 0; i < art.length; i++) if (lay[i]) art[i] = lay[i];
  };

  // ---------- Teile ----------
  // Hammer in der Hand (x, y). a = Richtung des Stiels (0 = nach rechts, negativ = nach oben), der Kopf sitzt quer davor
  const hammer = (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a), ex = x + c * HAMMER, ey = y + s * HAMMER;
    limb(x - c * 3, y - s * 3, ex, ey, 2, ['T', 'T', 't']);
    limb(ex + s * 3, ey - c * 3, ex - s * 3, ey + c * 3, 4, ['U', 'u', 'V']);
  };
  // Hängender Arm von vorn. side = −1 links (hell), +1 rechts (im Schatten)
  const armDown = (side) => {
    const x = side < 0 ? -14 : 10, rows = side < 0 ? 'LSSS' : 'sssd';
    for (let y = -39; y <= -23; y++) M(x, y, [y === -25 ? 'dddd' : rows]);
    if (side < 0) M(x, -22, HAND_L); else M(x - 1, -22, HAND_R);
  };
  // Rechter Arm winkt: Oberarm schräg nach außen, Unterarm nach oben, f = −1…1 neigt den Unterarm
  const armWave = (f) => {
    const ex = 18, ey = -42, wx = ex + 1 + f * 2.6, wy = -53;
    limb(11.5, -39, ex, ey, 5, ['S', 's', 'd']);
    limb(ex, ey, wx, wy, 4, ['S', 's', 'd']);
    const hx = Math.round(wx - 2);
    R(hx, -56, 4, 1, 'd');
    M(hx - 3, -63, HAND_OPEN);
  };
  // Hinterer Arm winkt im Gehen: derselbe Schwung wie von vorn, der Ärmel liegt im Schatten des Körpers
  // Der Unterarm zeigt schräg nach außen: So steht die Hand frei neben dem Kopf.
  const armWaveFar = (f) => {
    const ex = 12, ey = -41, wx = 19 + f * 2.6, wy = -50;
    limb(5, -39, ex, ey, 5, ['F', 'f', 'e']);
    limb(ex, ey, wx, wy, 4, ['F', 'f', 'e']);
    const hx = Math.round(wx - 2);
    R(hx, wy - 3, 4, 1, 'e');
    M(hx - 3, wy - 10, HAND_OPEN);
  };
  // Arm zappelt: wie beim Winken erhoben, der Unterarm schlägt hin und her und hebt und senkt sich dabei.
  // side = −1 links, +1 rechts, p = Phase
  const armFlail = (side, p, tool) => {
    const mid = -0.5, f = Math.sin(p), lift = Math.cos(p);
    const ex = mid + side * 18.5, ey = -42 - lift * 1.5;
    const wx = ex + side + f * 3.4, wy = -54 - lift * 3.2;
    const tones = side < 0 ? ['L', 'S', 'd'] : ['S', 's', 'd'];
    limb(mid + side * 12, -39, ex, ey, 5, tones);
    limb(ex, ey, wx, wy, 4, tones);
    const hx = Math.round(wx - 2), hy = Math.round(wy);
    R(hx, hy - 3, 4, 1, 'd');
    if (side < 0) M(hx - 2, hy - 10, HAND_OPEN_L);
    else if (tool) { hammer(hx + 2, hy - 5, -1.35 + f * 0.35); M(hx, hy - 7, FIST_TOOL); }
    else M(hx - 3, hy - 10, HAND_OPEN);
  };
  // Rechter Arm klopft: Faust neben dem Gesicht, Unterarm senkrecht. big = Faust im Schlag
  const armKnock = (big) => {
    limb(12, -38.5, 15.5, -35, 5, ['s', 's', 'd']);
    for (let y = -45; y <= -35; y++) M(14, y, [y === -43 ? 'dddd' : 'Sssd']);
    if (big) M(12, -53, FIST_BIG); else M(13, -50, FIST);
  };
  // Rumpf in Dreiviertelansicht. Linke Spalte x, hem = Reihe des Saums
  const torsoQ = (x, hem) => {
    const top = -CHIN;
    M(x, top, Q_TOP);
    for (let y = top + Q_TOP.length; y < hem; y++) M(x, y, [Q_ROW]);
    M(x, hem, [Q_HEM]);
    R(x, top + 4, 1, 12, 'L');                                   // Rücken im Licht
    put(x + 15, top + 7, IDX.E); put(x + 15, top + 13, IDX.N); put(x + 15, top + 19, IDX.N);
  };
  // Schatten des Kopfs auf dem Rumpf: ein flacher Bogen, der zwei Pixel unter dem Kinn endet. cx = Mitte des Kopfs.
  // Den oberen Teil verdeckt der Kopf selbst, zu sehen bleibt ein schmaler Rand entlang des Kiefers.
  const headShadow = (cx) => {
    const cy = SINK - CHIN - 4, rx = 11.5, ry = 6;
    for (let y = Math.floor(cy); y < cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, i = (y + OY) * AW + x + OX;
        if (dx * dx + dy * dy < 1 && x + OX >= 0 && x + OX < AW && y + OY >= 0 && y + OY < AH) art[i] = DARK[art[i]];
      }
    }
  };
  // Fuß beim Gehen relativ zur Hüfte: Im Stand wandert er gleichmäßig nach hinten (so rutscht er nicht über den
  // Boden), im Schwung hebt er sich und holt nach vorn aus.
  const stepAt = (p, step) => {
    p = ((p % TAU) + TAU) % TAU;
    if (p < Math.PI) {
      const u = p / Math.PI;
      return { x: -step + step * (1 - Math.cos(u * Math.PI)), lift: Math.sin(u * Math.PI) * 3.2 };
    }
    return { x: step - 2 * step * ((p - Math.PI) / Math.PI), lift: 0 };
  };

  // ---------- Haltungen ----------
  /** Von vorn: steht, winkt (wave 0…1, f = Neigung des Unterarms), klopft (knock 0…1, hit = Schlag) oder zappelt
   *  mit beiden Armen (flail 0…1, fp = Phase). tool = sie hat dabei den Hammer in der Hand. */
  function front({ wave = 0, f = 0, knock = 0, hit = 0, flail = 0, fp = 0, tool = false }) {
    M(-10, -3, FRONT_SHOES);
    M(-8, -17, FRONT_LEGS);
    M(-14, -44, FRONT_TOP);
    M(-9, -39, FRONT_BODY);
    headShadow(0);
    if (flail > 0.5) {
      part(() => armFlail(-1, fp));
      part(() => armFlail(1, fp + Math.PI, tool));
      return;
    }
    armDown(-1);
    if (knock > 0.5) part(() => armKnock(hit > 0.5));
    else if (wave > 0.5) part(() => armWave(f));
    else armDown(1);
  }

  /** Geht nach rechts. ph = Phase des Schritts: Ein halber Umlauf ist ein Schritt. step = halbe Schrittlänge,
   *  wave 0…1 = der hintere Arm winkt dabei (f = Neigung des Unterarms), tool = der vordere Arm trägt den Hammer. */
  function side(ph, { step = STEP, wave = 0, f = 0, tool = false } = {}) {
    const hipY = -17;
    const leg = (near) => {
      const s = stepAt(ph + (near ? 0 : Math.PI), step), hx = near ? -2 : 2;
      const k = ik(hx, hipY, hx + 1 + s.x, -3 - s.lift, 7.8, 7.8, -1);
      const tones = near ? ['P', 'p', 'q'] : ['G', 'g', 'x'];
      limb(hx, hipY + 1, k.ex, k.ey, 6, tones);
      limb(k.ex, k.ey, k.hx, k.hy - 1, 5, tones);
      M(Math.round(k.hx) - 3, Math.round(k.hy), near ? SHOE_SIDE : SHOE_SIDE_FAR);
    };
    const arm = (near) => {
      const p = ph + (near ? Math.PI : 0), sx = near ? -7 : 4, sy = -39;
      const hx = sx + 1 - Math.cos(p) * 4.6, hy = sy + 17.5 - Math.abs(Math.cos(p)) * 1.4;
      const k = ik(sx, sy, hx, hy, 9.2, 9.2, 1);
      const tones = near ? ['L', 'S', 'd'] : ['F', 'f', 'e'];
      limb(sx, sy, k.ex, k.ey, 4, tones);
      limb(k.ex, k.ey, k.hx, k.hy, 4, tones);
      const wx = Math.round(k.hx), wy = Math.round(k.hy);
      R(wx - 2, wy + 1, 4, 1, near ? 'd' : 'e');
      if (near && tool) { hammer(wx, wy + 3, 0.25); M(wx - 2, wy + 2, FIST_TOOL); }
      else M(wx - 2, wy + 2, near ? HAND_SIDE : HAND_SIDE_FAR);
    };
    if (wave > 0.5) armWaveFar(f); else arm(false);
    leg(false);
    part(() => leg(true));
    part(() => torsoQ(-10, -18));
    headShadow(0);
    part(() => arm(true));
  }

  /** Steht mit festem Stand und hämmert nach rechts. u = Schlag (0 = ausgeholt, 1 = getroffen), top = Höhe der
   *  getroffenen Kante über dem Boden (Körper-Pixel). Der hintere Arm schlägt: So bleibt das Gesicht frei. */
  function work({ u = 0, top = 28 }) {
    const leg = (near) => {
      const hx = near ? -2 : 2, k = ik(hx, -17, near ? -7 : 8, -3, 8, 8, -1), tones = near ? ['P', 'p', 'q'] : ['G', 'g', 'x'];
      limb(hx, -16, k.ex, k.ey, 6, tones);
      limb(k.ex, k.ey, k.hx, k.hy - 1, 5, tones);
      M(Math.round(k.hx) - 3, Math.round(k.hy), near ? SHOE_SIDE : SHOE_SIDE_FAR);
    };
    // schlagender Arm: Der Hammer dreht sich im Schlag nach vorn und trifft mit dem Kopf von oben
    const hy = -(top + 5), k = ik(4, -39, 16 + 2 * u, -53 + (hy + 53) * u, 9.2, 9.2, u > 0.5 ? 1 : -1);
    const x = Math.round(k.hx), y = Math.round(k.hy);
    leg(false);
    limb(4, -39, k.ex, k.ey, 5, ['F', 'f', 'e']);
    limb(k.ex, k.ey, k.hx, k.hy, 4, ['F', 'f', 'e']);
    part(() => { hammer(x + 1, y, -1.75 + 1.75 * u); M(x - 1, y - 2, FIST_TOOL); });
    part(() => leg(true));
    part(() => torsoQ(-10, -18));
    headShadow(0);
    // vorderer Arm: angewinkelt, die Hand hält vor dem Bauch dagegen
    part(() => {
      limb(-7, -39, -9, -30.5, 4, ['L', 'S', 'd']);
      limb(-9, -30.5, 1, -25.5, 4, ['L', 'S', 'd']);
      M(2, -28, HAND_KEYS);
    });
  }

  /** Sitzt am Schreibtisch, Blick nach rechts. near/far = Hand hebt sich beim Tippen (0/1), drift = Hände wandern,
   *  gest = vordere Hand redet mit (gx, gy = ihre Lage). */
  function seat({ near = 0, far = 0, drift = 0, gest = 0, gx = 0, gy = 0 }) {
    // hinteres Bein und hinterer Unterarm
    R(11, -15, 5, 12, 'g'); R(11, -15, 1, 12, 'G'); R(15, -15, 1, 12, 'x'); R(11, -4, 5, 1, 'x');
    M(9, -3, SHOE_SIDE_FAR);
    R(4, -32 - far, 11, 4, 'f'); R(4, -32 - far, 11, 1, 'F'); R(4, -29 - far, 11, 1, 'e'); R(14, -32 - far, 1, 4, 'e');
    M(15 - drift, -32 - far, HAND_KEYS_FAR);
    // vorderes Bein: Oberschenkel waagrecht, Unterschenkel senkrecht
    part(() => {
      R(-8, -21, 20, 6, 'p'); R(-8, -21, 19, 1, 'P'); R(-8, -16, 14, 1, 'q'); R(11, -20, 1, 5, 'q');
      R(6, -16, 6, 12, 'p'); R(6, -15, 1, 11, 'P'); R(11, -16, 1, 12, 'q'); R(6, -5, 6, 1, 'q');
      cur[(-21 + OY) * AW + 11 + OX] = 0;
      M(4, -3, SHOE_SIDE);
    });
    part(() => torsoQ(-11, -20));
    headShadow(0.5);
    // vorderer Arm: Oberarm nach unten, Unterarm zur Tastatur oder beim Reden erhoben
    part(() => {
      limb(-6, -38, -3, -31.5, 5, ['L', 'S', 'd']);
      if (gest > 0.45) {
        const wx = 15 + gx, wy = -35 + gy;
        limb(-2, -31, wx, wy, 4, ['L', 'S', 'd']);
        R(wx - 2, wy - 3, 4, 1, 'd');
        M(wx - 4, wy - 10, HAND_OPEN);
      } else {
        const y = -32 - near;
        R(-4, y, 11, 4, 'S'); R(-4, y, 11, 1, 'L'); R(-4, y + 3, 11, 1, 'd'); R(6, y, 1, 4, 'd');
        M(7 + drift, y, HAND_KEYS);
      }
    });
  }

  // ---------- Raster ins Ziel setzen ----------
  function render(g, draw) {
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = AW; cv.height = AH;
      cx = cv.getContext('2d'); img = cx.createImageData(AW, AH); out = new Uint32Array(img.data.buffer);
      big = document.createElement('canvas'); bx = big.getContext('2d');
    }
    art.fill(0);
    cur = art;
    draw();
    // Kontur: jedes leere Pixel, das an ein gefülltes grenzt
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x, c = art[i];
        if (c) { out[i] = RGBA[c]; continue; }
        const edge = (x > 0 && art[i - 1]) || (x < AW - 1 && art[i + 1]) || (y > 0 && art[i - AW]) || (y < AH - 1 && art[i + AW]);
        out[i] = edge ? RGBA[INK] : 0;
      }
    }
    cx.putImageData(img, 0, 0);
    // n = Canvas-Pixel je Körper-Pixel. Ganze Zahl: Raster ohne Glättung auf ganze Pixel setzen, gestochen scharf.
    // Sonst erst ohne Glättung auf die nächste ganze Zahl vergrößern und das dann geglättet verkleinern: So bleiben
    // alle Körper-Pixel gleich groß, nur ihre Kanten werden um weniger als ein Canvas-Pixel weich.
    const m = g.getTransform(), s = m.a * PX, whole = Math.abs(s - Math.round(s)) < 0.02 && s > 0.9;
    const n = whole ? Math.round(s) : s;
    const x = m.e - OX * n, y = m.f - OY * n;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (whole) {
      g.imageSmoothingEnabled = false;
      g.drawImage(cv, Math.round(x), Math.round(y), AW * n, AH * n);
    } else {
      const up = Math.max(2, Math.ceil(n));
      if (big.width !== AW * up) { big.width = AW * up; big.height = AH * up; }
      else bx.clearRect(0, 0, big.width, big.height);
      bx.imageSmoothingEnabled = false;
      bx.drawImage(cv, 0, 0, big.width, big.height);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(big, x, y, AW * n, AH * n);
    }
    g.restore();
  }

  return {
    front: (g, o) => render(g, () => front(o)),
    side: (g, ph, o) => render(g, () => side(ph, o)),
    work: (g, o) => render(g, () => work(o)),
    seat: (g, o) => render(g, () => seat(o)),
  };
}
