// Nimmt kurze Rohclips der Live-Projekte auf (Playwright recordVideo, danach auf die Szene zugeschnitten).
// Aufruf: node aufnehmen.cjs [schluessel ...]   (ohne Angabe: alle)
// Playwright kommt aus einem vorhandenen Projekt, ffmpeg aus dem Playwright-Cache. Nichts wird installiert.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { chromium } = require(process.env.PW || 'C:/Users/jonek/Desktop/Brain-Food/node_modules/playwright');
const FFMPEG = process.env.FFMPEG || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'ffmpeg-1013', 'ffmpeg-win64.exe');

const W = 1280, H = 960;
const OUT = __dirname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- ruhige Maus ----------
function maus(page) {
  let x = W / 2, y = H / 2;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  return {
    async zu(tx, ty, ms = 700) {
      const steps = Math.max(8, Math.round(ms / 40));
      const sx = x, sy = y;
      const bend = (Math.random() - 0.5) * 60;
      for (let i = 1; i <= steps; i++) {
        const t = ease(i / steps);
        const arc = Math.sin(Math.PI * t) * bend;
        await page.mouse.move(sx + (tx - sx) * t + arc * 0.3, sy + (ty - sy) * t + arc);
        await sleep(Math.max(0, ms / steps - 12));
      }
      x = tx; y = ty;
    },
    async klick(tx, ty, ms) { await this.zu(tx, ty, ms); await sleep(180); await page.mouse.down(); await sleep(90); await page.mouse.up(); },
    async ziehen(tx, ty, ms = 1200) { await page.mouse.down(); await sleep(250); await this.zu(tx, ty, ms); await sleep(250); await page.mouse.up(); },
    async scroll(px, ms = 1500) {
      const steps = Math.round(ms / 30);
      for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, px / steps); await sleep(30); }
    },
    get pos() { return { x, y }; },
  };
}
const mitte = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

async function cookiesAblehnen(page) {
  const re = /^(alle ablehnen|ablehnen|nur notwendige|nur erforderliche|reject( all)?|decline|only necessary|necessary only|optionale cookies ablehnen)$/i;
  for (const b of await page.locator('button, a[role=button]').all()) {
    try { if ((await b.isVisible()) && re.test(((await b.innerText()) || '').trim())) { await b.click(); await sleep(500); return; } } catch {}
  }
}

// ---------- Szenen ----------
// vorbereiten: läuft vor der Szene (wird weggeschnitten). szene: das, was im Clip zu sehen ist.
const CLIPS = {
  pollapp: {
    // Ohne Konto gibt es derzeit keine öffentlichen Umfragen. Gezeigt wird der Gastmodus mit Filtern und Suche.
    url: 'https://pollapp.hoffja.de',
    async szene(p, m) {
      await m.zu(700, 400, 600);
      const [gx, gy] = await mitte(p.locator('button.home__guest-btn'));
      await m.klick(gx, gy, 800);
      await sleep(500);
      await p.locator('input.guest-modal__input').click();
      await p.keyboard.type('Gast', { delay: 110 });
      const [cx, cy] = await mitte(p.locator('button.guest-modal__confirm'));
      await m.klick(cx, cy, 600);
      await sleep(900);
      await m.zu(640, 600, 500);
      await m.scroll(600, 1300);
      await sleep(300);
      const [px, py] = await mitte(p.locator('button.ui-button--filter', { hasText: 'Past' }));
      await m.klick(px, py, 700);
      await sleep(600);
      const [ax, ay] = await mitte(p.locator('button.ui-button--filter', { hasText: 'Active' }));
      await m.klick(ax, ay, 500);
      await sleep(500);
      const [dx, dy] = await mitte(p.locator('button.ui-dropdown__trigger').first());
      await m.klick(dx, dy, 700);
      await sleep(1100);
      await p.keyboard.press('Escape');
      const suche = p.locator('input[placeholder*="Search"]').first();
      const [sx, sy] = await mitte(suche);
      await m.klick(sx, sy, 700);
      await p.keyboard.type('Team-Event', { delay: 90 });
      await sleep(900);
    },
  },
  join: {
    url: 'https://join.hoffja.de',
    async vorbereiten(p, m) {
      await p.click('button.guest-login');
      await sleep(3000);
      await p.mouse.click(687, 920);
      await p.waitForSelector('#toDo .board-card', { timeout: 15000 });
      await sleep(1500);
    },
    async szene(p, m) {
      const karte = p.locator('#toDo .board-card').first();
      p.verschoben = (await karte.locator('h3').first().innerText()).trim();
      const [kx, ky] = await mitte(karte);
      await m.zu(kx - 120, ky + 40, 900);
      await sleep(400);
      await m.zu(kx, ky, 600);
      await sleep(500);
      const ziel = p.locator('#inProgress');
      const zb = await ziel.boundingBox();
      await m.ziehen(zb.x + zb.width * 0.62, zb.y + zb.height / 2, 1500);
      await sleep(1800);
      await m.zu(640, 500, 900);
      await sleep(1500);
    },
    // Karte danach wieder zurücklegen, damit das Gast-Board unverändert bleibt
    async aufraeumen(p, m) {
      // genau die verschobene Karte über ihren Titel zurücklegen
      await p.locator('#inProgress .board-card', { hasText: p.verschoben }).first().dragTo(p.locator('#toDo'));
      await sleep(2000);
    },
  },
  pollo: {
    url: 'https://pollo.hoffja.de',
    async szene(p, m) {
      await m.klick(640, 377, 900);
      await sleep(1600);
      const k = p.keyboard;
      await k.down('ArrowRight'); await sleep(1300);
      await k.press('ArrowUp'); await sleep(700);
      await sleep(600);
      await k.press('Space'); await sleep(500);
      await sleep(700);
      await k.press('ArrowUp'); await sleep(500);
      await k.press('Space'); await sleep(900);
      await k.up('ArrowRight'); await sleep(300);
      await k.press('Space'); await sleep(600);
      await k.down('ArrowRight'); await sleep(900);
      await k.press('ArrowUp'); await sleep(900);
      await k.up('ArrowRight'); await sleep(500);
    },
  },
  bubble: {
    url: 'https://pokedex.hoffja.de',
    async vorbereiten(p) { await p.waitForSelector('.my-card', { timeout: 20000 }); await sleep(1500); },
    async szene(p, m) {
      await m.zu(640, 600, 600);
      await m.scroll(500, 1000);
      await sleep(200);
      const karte = p.locator('.my-card').nth(4);
      const [cx, cy] = await mitte(karte);
      await m.zu(cx, cy, 600);
      await sleep(200);
      await m.klick(cx, cy, 150);
      await sleep(2000);
      await p.keyboard.press('Escape');
      await sleep(300);
      if (await p.locator('.my-card').first().isVisible().catch(() => false)) {}
      await m.klick(60, 500, 600); // daneben klicken schließt die Ansicht
      await sleep(600);
      await m.scroll(-500, 900);
      const suche = p.locator('#searchInput');
      const [sx, sy] = await mitte(suche);
      await m.klick(sx, sy, 600);
      await p.keyboard.type('pika', { delay: 110 });
      await sleep(200);
      const go = p.locator('#search-btn');
      const [gx, gy] = await mitte(go);
      await m.klick(gx, gy, 400);
      await sleep(1800);
    },
  },
  memory: {
    url: 'https://memory.hoffja.de',
    async vorbereiten(p) { await p.click('button.play-button'); await sleep(1200); for (const v of ['code-vibes', 'blue', '16']) await p.check(`input[value="${v}"]`); await sleep(400); },
    async szene(p, m) {
      const start = p.locator('button.start-button');
      const [sx, sy] = await mitte(start);
      await m.klick(sx, sy, 700);
      await sleep(1100);
      const karten = p.locator('button.memory-card');
      for (const [n, i] of [0, 5, 2, 7, 9, 12, 14, 3].entries()) {
        const [cx, cy] = await mitte(karten.nth(i));
        await m.klick(cx, cy, 380);
        await sleep(n % 2 ? 1000 : 300);
      }
      await sleep(500);
    },
  },
  'old-portfolio': {
    url: 'https://angular.hoffja.de',
    async szene(p, m) {
      await m.zu(700, 480, 1000);
      await sleep(800);
      for (const px of [700, 800, 900]) { await m.scroll(px, 1500); await sleep(500); }
      await m.zu(560, 420, 800);
    },
  },
  // Lokales Projekt: vorher in C:/Users/jonek/Desktop/Brain-Food "npx vite --port 5180" starten.
  'brain-food': {
    url: 'http://localhost:5180/',
    groesse: [960, 720],
    async vorbereiten(p) {
      await p.click('button.power');
      await sleep(3500);
      await p.keyboard.press('Enter');
      await sleep(2400);
      await p.keyboard.press('Enter');
      await sleep(2500);
    },
    async szene(p) {
      const k = p.keyboard;
      await k.down('ArrowRight'); await sleep(1400);
      await k.press('Space'); await sleep(900);
      await sleep(700); await k.up('ArrowRight'); await sleep(400);
      await k.down('ArrowRight'); await sleep(500); await k.press('Space'); await sleep(1100); await k.up('ArrowRight');
      await sleep(500);
      await k.down('ArrowLeft'); await sleep(1100); await k.press('Space'); await sleep(800); await k.up('ArrowLeft');
      await sleep(300);
      await k.down('ArrowRight'); await sleep(1500); await k.up('ArrowRight');
      await sleep(600);
    },
  },
  'github-profile': {
    url: 'https://github.com/MonkeyDHoffy',
    async szene(p, m) {
      await m.zu(640, 420, 800);
      await sleep(600);
      for (const px of [500, 600, 600]) { await m.scroll(px, 1500); await sleep(600); }
      await sleep(400);
    },
  },
};

async function aufnehmen(browser, key) {
  const c = CLIPS[key];
  const tmpDir = path.join(OUT, 'tmp', 'video-' + key);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  const [w, h] = c.groesse || [W, H];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, recordVideo: { dir: tmpDir, size: { width: w, height: h } }, locale: 'de-DE' });
  const t0 = Date.now();
  const page = await ctx.newPage();
  const m = maus(page);
  await page.goto(c.url, { waitUntil: 'networkidle', timeout: 45000 });
  await sleep(1200);
  await cookiesAblehnen(page);
  if (c.vorbereiten) await c.vorbereiten(page, m);
  await page.mouse.move(w / 2, h / 2);
  await sleep(500);
  let start = (Date.now() - t0) / 1000;
  await c.szene(page, m);
  const ende = (Date.now() - t0) / 1000;
  if (ende - start > 12) start = ende - 12; // höchstens 12 s, das Ende der Szene bleibt erhalten
  if (c.aufraeumen) { try { await c.aufraeumen(page, m); } catch (e) { console.log(key + ': aufräumen fehlgeschlagen: ' + e.message); } }
  const video = page.video();
  await ctx.close();
  const roh = await video.path();
  const ziel = path.join(OUT, key + '.webm');
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', roh, '-ss', start.toFixed(2), '-to', ende.toFixed(2),
    '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', ziel]);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`${key}: ${(ende - start).toFixed(1)} s, ${(fs.statSync(ziel).size / 1024).toFixed(0)} KB`);
}

(async () => {
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
  const browser = await chromium.launch();
  for (const k of keys) {
    try { await aufnehmen(browser, k); } catch (e) { console.log(`${k}: FEHLER ${e.message.split('\n')[0]}`); }
  }
  await browser.close();
})();
