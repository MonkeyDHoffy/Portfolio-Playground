// hoffja.de, Entwurf "Modulkiste". Kein Framework, keine Abhängigkeiten.
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  // Speicher darf fehlen (privates Fenster). Dann läuft alles ohne Merken.
  function storage(kind) {
    return {
      get(key) {
        try { return window[kind].getItem(key); } catch { return null; }
      },
      set(key, value) {
        try { window[kind].setItem(key, value); } catch { /* ohne Speicher weiter */ }
      },
    };
  }
  const session = storage('sessionStorage');
  const local = storage('localStorage');

  // ---------- Konsole und Modulkiste ----------
  function initConsole() {
    const dataEl = $('#data');
    const box = $('#box');
    if (!dataEl || !box) return;

    const data = JSON.parse(dataEl.textContent);
    const byId = new Map(data.projects.map((p) => [p.id, p]));
    const order = data.projects.map((p) => p.id);
    const total = order.length;

    const consoleEl = $('#console');
    const screen = $('#screen');
    const slot = $('#slot-cart');
    const led = $('#led');
    const btnEject = $('#btn-eject');
    const btnStart = $('#btn-start');
    const count = $('#count');
    const hint = $('#bonus-hint');
    const idle = screen.innerHTML;

    let current = null;
    let busy = false;
    let runToken = 0;
    let level = 0;
    const seen = new Set((session.get('jh.seen') || '').split(',').filter((id) => byId.has(id)));
    let bonusOpen = session.get('jh.bonus') === '1';

    const btnOf = (id) => box.querySelector(`[data-cart="${id}"]`);
    const nameOf = (id) => (id === 'bonus' ? 'Bonus' : byId.get(id).cartTitle);

    function updateCount() {
      count.textContent = `${seen.size} von ${total} Modulen gesteckt`;
      session.set('jh.seen', [...seen].join(','));
      if (seen.size === total && !bonusOpen) unlockBonus();
    }

    function unlockBonus() {
      bonusOpen = true;
      session.set('jh.bonus', '1');
      const b = btnOf('bonus');
      b.removeAttribute('data-locked');
      b.classList.add('is-unlocked');
      hint.textContent = 'Das Bonus-Modul ist offen: Kabelsalat.';
    }

    function visible(node) {
      const r = node.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight;
    }

    function showConsole() {
      const r = consoleEl.getBoundingClientRect();
      const fits = r.top >= 190 && r.top + Math.min(r.height, 420) <= innerHeight;
      if (fits) return;
      window.scrollTo({ top: scrollY + r.top - 200, behavior: reduce ? 'auto' : 'smooth' });
    }

    function fillSlot(btn) {
      const copy = el('div', btn.className.replace('is-unlocked', '').replace('was-in', ''));
      copy.innerHTML = btn.innerHTML;
      if (btn.dataset.cart === 'bonus') copy.classList.add('tone-tang');
      slot.replaceChildren(copy);
    }

    async function fly(btn) {
      const slotBox = slot.parentElement;
      if (reduce || !visible(btn) || !visible(slotBox)) return;
      const from = btn.getBoundingClientRect();
      const to = slotBox.getBoundingClientRect();
      const ghost = el('div', `${btn.className} fly`);
      ghost.innerHTML = btn.innerHTML;
      ghost.setAttribute('aria-hidden', 'true');
      Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, transformOrigin: '0 0' });
      document.body.append(ghost);
      const scale = to.width / from.width;
      const move = ghost.animate(
        [
          { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
          { transform: `translate(${(to.left - from.left) * 0.55}px, ${Math.min(0, to.top - from.top) - 46}px) scale(${(1 + scale) / 2}) rotate(-7deg)`, offset: 0.55 },
          { transform: `translate(${to.left - from.left}px, ${to.top + 6 - from.top}px) scale(${scale}) rotate(0deg)` },
        ],
        { duration: 460, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'forwards' },
      );
      await move.finished.catch(() => {});
      ghost.remove();
    }

    async function insert(id) {
      if (busy || current === id) return;
      busy = true;
      if (current) await eject(true);
      const btn = btnOf(id);
      btn.setAttribute('aria-pressed', 'true');
      await fly(btn);
      fillSlot(btn);
      slot.className = 'slot-cart is-entering';
      void slot.offsetWidth;
      slot.className = 'slot-cart is-in';

      current = id;
      btn.setAttribute('aria-label', `Modul ${nameOf(id)} auswerfen`);
      led.classList.add('is-on');
      btnEject.disabled = false;
      btnStart.textContent = 'Start';
      if (id === 'bonus') {
        btnStart.disabled = true;
        level = 0;
        renderPuzzle();
      } else {
        btnStart.disabled = false;
        btnStart.classList.add('is-ready');
        seen.add(id);
        renderProject(byId.get(id));
        updateCount();
      }
      showConsole();
      busy = false;
    }

    async function eject(quick) {
      if (!current) return;
      runToken++;
      const btn = btnOf(current);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', `Modul ${nameOf(current)} einstecken`);
      if (current !== 'bonus') btn.classList.add('was-in');
      current = null;
      led.classList.remove('is-on');
      btnEject.disabled = true;
      btnStart.disabled = true;
      btnStart.textContent = 'Start';
      btnStart.classList.remove('is-ready');
      slot.className = 'slot-cart is-out';
      if (!quick) screen.innerHTML = idle;
      await wait(quick || reduce ? 0 : 240);
      slot.className = 'slot-cart';
      slot.replaceChildren();
    }

    function nextId() {
      const start = order.indexOf(current);
      for (let i = 1; i <= total; i++) {
        const id = order[(start + i) % total];
        if (!seen.has(id)) return id;
      }
      return order[(start + 1) % total];
    }

    function renderProject(p) {
      const flowHead = el('div', 'scr-flow-h');
      flowHead.append(el('span', '', p.flowTitle), el('span', '', p.demoNote));

      const nodes = el('ol', 'nodes');
      p.nodes.forEach((n, i) => {
        if (i) nodes.append(el('li', 'node-arrow', '→'));
        const node = el('li', 'node');
        node.append(el('span', 'node-n', String(i + 1)), el('span', '', n.label));
        nodes.append(node);
      });
      $$('.node-arrow', nodes).forEach((a) => a.setAttribute('aria-hidden', 'true'));

      const log = el('div', 'log');
      log.append(el('p', 'is-hint', 'Bereit. Drück Start.'));

      const foot = el('div', 'scr-foot');
      p.facts.forEach((f) => foot.append(el('span', 'scr-fact', f)));
      const more = el('a', 'scr-more', 'Zum Projekt');
      more.href = `/projekte/${p.id}/`;
      const next = el('button', 'scr-next', 'Nächstes Modul');
      next.type = 'button';
      next.addEventListener('click', () => insert(nextId()));
      foot.append(more, next);

      screen.replaceChildren(
        el('p', 'scr-kicker', `Modul ${p.nr} · ${p.origin} · ${p.kind}`),
        el('h3', 'scr-title', p.title),
        el('p', 'scr-line', p.line),
        flowHead,
        nodes,
        log,
        foot,
      );
    }

    async function run() {
      if (!current || current === 'bonus') return;
      const p = byId.get(current);
      const token = ++runToken;
      const alive = () => token === runToken;
      const step = reduce ? 0 : 1;
      btnStart.disabled = true;
      btnStart.classList.remove('is-ready');
      const nodes = $$('.node', screen);
      const log = $('.log', screen);
      nodes.forEach((n) => n.classList.remove('is-active', 'is-done'));
      log.replaceChildren();

      for (let i = 0; i < p.nodes.length; i++) {
        nodes[i].classList.add('is-active');
        await wait(480 * step);
        if (!alive()) return;
        for (const line of p.nodes[i].log.split('\n')) {
          log.append(el('p', line.startsWith('Fund') ? 'is-find' : '', line));
          while (log.children.length > 6) log.firstElementChild.remove();
          await wait(300 * step);
          if (!alive()) return;
        }
        nodes[i].classList.remove('is-active');
        nodes[i].classList.add('is-done');
      }
      log.append(el('p', 'is-hint', 'Fertig. Mehr steht auf der Projektseite.'));
      while (log.children.length > 6) log.firstElementChild.remove();
      btnStart.disabled = false;
      btnStart.textContent = 'Nochmal';
    }

    // Bonus: Schritte eines Workflows in die richtige Reihenfolge bringen.
    function renderPuzzle() {
      const pz = data.puzzle[level];
      let next = 0;
      const chain = el('ol', 'pz-chain');
      const tiles = el('div', 'pz-tiles');
      const msg = el('p', 'pz-msg', 'Tipp die Schritte in der richtigen Reihenfolge an.');

      let mixed = pz.steps.map((text, i) => ({ text, i }));
      do {
        mixed = mixed.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
      } while (mixed.every((v, i) => v.i === i));

      mixed.forEach((stepItem) => {
        const tile = el('button', 'pz-tile', stepItem.text);
        tile.type = 'button';
        tile.addEventListener('click', () => {
          if (stepItem.i !== next) {
            tile.classList.remove('is-wrong');
            void tile.offsetWidth;
            tile.classList.add('is-wrong');
            msg.textContent = 'Noch nicht. Was muss vorher passieren?';
            return;
          }
          if (next) {
            const arrow = el('li', 'node-arrow', '→');
            arrow.setAttribute('aria-hidden', 'true');
            chain.append(arrow);
          }
          const node = el('li', 'node is-done');
          node.append(el('span', 'node-n', String(next + 1)), el('span', '', stepItem.text));
          chain.append(node);
          tile.remove();
          next++;
          msg.textContent = next < pz.steps.length ? 'Passt. Weiter.' : '';
          if (next === pz.steps.length) solved();
        });
        tiles.append(tile);
      });

      function solved() {
        if (level < data.puzzle.length - 1) {
          msg.textContent = 'Läuft. Der Workflow steht.';
          const go = el('button', 'scr-next pz-next', 'Nächste Aufgabe');
          go.type = 'button';
          go.addEventListener('click', () => {
            level++;
            renderPuzzle();
          });
          screen.append(go);
          go.focus();
        } else {
          msg.textContent = 'Alle drei gelöst. Wer so denkt, sollte mir schreiben.';
          const link = el('a', 'scr-more pz-next', 'Zum Kontakt');
          link.href = '#kontakt';
          screen.append(link);
        }
      }

      screen.replaceChildren(
        el('p', 'scr-kicker', `Bonus · Aufgabe ${level + 1} von ${data.puzzle.length}`),
        el('h3', 'scr-title', 'Kabelsalat'),
        el('p', 'pz-task', pz.task),
        chain,
        tiles,
        msg,
      );
    }

    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cart]');
      if (!btn) return;
      const id = btn.dataset.cart;
      if (btn.dataset.locked) {
        const left = total - seen.size;
        hint.firstChild.textContent = `Noch gesperrt. Es ${left === 1 ? 'fehlt' : 'fehlen'} noch ${left} ${left === 1 ? 'Modul' : 'Module'}. `;
        hint.classList.remove('is-flash');
        void hint.offsetWidth;
        hint.classList.add('is-flash');
        return;
      }
      if (current === id) eject(false);
      else insert(id);
    });
    btnEject.addEventListener('click', () => eject(false));
    btnStart.addEventListener('click', run);
    $('#bonus-skip')?.addEventListener('click', () => {
      unlockBonus();
      insert('bonus');
    });

    seen.forEach((id) => btnOf(id).classList.add('was-in'));
    if (bonusOpen) unlockBonus();
    updateCount();
  }

  // ---------- Kurzfassung ----------
  function initShort() {
    const dialog = $('#kurz');
    if (!dialog || !dialog.showModal) return;
    $$('[data-open-short]').forEach((b) => b.addEventListener('click', () => dialog.showModal()));
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    $$('a[href^="/#"], a[href^="#"]', dialog).forEach((a) => a.addEventListener('click', () => dialog.close()));
  }

  // ---------- Kontakt: der Weg der Nachricht als sichtbarer Ablauf ----------
  function initForm() {
    const form = $('#form');
    if (!form) return;
    const name = $('#f-name');
    const mail = $('#f-mail');
    const msg = $('#f-msg');
    const trap = $('#f-web');
    const err = $('#form-err');
    const out = $('#form-out');
    const steps = Object.fromEntries($$('#pipe li').map((li) => [li.dataset.step, li]));
    const live = /^(www\.)?hoffja\.de$/.test(location.hostname);
    const address = ($('.kontakt-links a[href^="mailto:"]')?.getAttribute('href') || '').replace('mailto:', '');
    const pace = reduce ? 0 : 380;
    let sending = false;

    function set(key, state, text) {
      steps[key].className = state;
      $('.pipe-state', steps[key]).textContent = text;
    }
    function reset() {
      Object.keys(steps).forEach((k) => set(k, '', ''));
      err.textContent = '';
      out.textContent = '';
    }
    function mailLink(text) {
      const a = el('a', '', text);
      const body = `${msg.value.trim()}\n\n${name.value.trim()}`;
      a.href = `mailto:${address}?subject=${encodeURIComponent('Nachricht über hoffja.de')}&body=${encodeURIComponent(body)}`;
      return a;
    }
    function fail(field, text) {
      set('check', 'is-bad', 'Fehler');
      err.textContent = text;
      field.focus();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      sending = true;
      try {
        reset();
        set('check', 'is-active', 'läuft');
        await wait(pace);
        if (!name.value.trim()) return fail(name, 'Bitte gib deinen Namen an.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) return fail(mail, 'Die E-Mail-Adresse sieht nicht richtig aus.');
        if (msg.value.trim().length < 10) return fail(msg, 'Schreib bitte ein paar Worte mehr.');
        set('check', 'is-ok', 'in Ordnung');

        set('bot', 'is-active', 'läuft');
        await wait(pace);
        set('bot', 'is-ok', 'kein Bot');
        if (trap.value) {
          // Bots bekommen dieselbe Antwort wie Menschen, verschickt wird nichts.
          set('send', 'is-ok', 'gesendet');
          set('done', 'is-ok', 'fertig');
          out.textContent = 'Danke. Ich melde mich bei dir.';
          return;
        }

        if (!live) {
          set('send', 'is-skip', 'Vorschau, kein Versand');
          set('done', 'is-skip', 'entfällt');
          out.append('Das ist die Vorschau, hier wird noch nichts verschickt. ', mailLink('Schick mir die Nachricht per Mail.'));
          return;
        }

        set('send', 'is-active', 'läuft');
        try {
          const res = await fetch('https://api.hoffja.de/api/send-mail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name.value.trim(), email: mail.value.trim(), message: msg.value.trim() }),
          });
          if (!res.ok) throw new Error(String(res.status));
          set('send', 'is-ok', 'gesendet');
          set('done', 'is-ok', 'fertig');
          out.textContent = 'Danke. Ich melde mich bei dir.';
          form.reset();
        } catch {
          set('send', 'is-bad', 'fehlgeschlagen');
          out.append('Das hat gerade nicht geklappt. ', mailLink('Schick mir die Nachricht per Mail.'));
        }
      } finally {
        sending = false;
      }
    });
  }

  // ---------- Spotlight, Aura und Schrift, die auf den Cursor reagiert ----------
  function initPointer() {
    if (!finePointer) return;
    const RADIUS = 120;

    const heads = reduce
      ? []
      : $$('[data-react]').map((head) => {
          const text = head.textContent.trim();
          head.setAttribute('aria-label', text);
          head.textContent = '';
          const chars = [];
          text.split(' ').forEach((word, i) => {
            if (i) head.append(' ');
            const wd = el('span', 'wd');
            wd.setAttribute('aria-hidden', 'true');
            for (const letter of word) {
              const ch = el('span', 'ch', letter);
              wd.append(ch);
              chars.push(ch);
            }
            head.append(wd);
          });
          return { head, chars, lit: false };
        });

    const spots = reduce
      ? []
      : ['spot spot-light', 'spot spot-dark'].map((cls) => {
          const s = el('div', cls);
          s.setAttribute('aria-hidden', 'true');
          document.body.append(s);
          return s;
        });

    let x = 0;
    let y = 0;
    let inside = false;
    let queued = false;
    let aura = null;

    function react() {
      for (const h of heads) {
        const r = h.head.getBoundingClientRect();
        const close = inside && x > r.left - RADIUS && x < r.right + RADIUS && y > r.top - RADIUS && y < r.bottom + RADIUS;
        if (!close) {
          if (h.lit) {
            h.chars.forEach((c) => c.classList.remove('is-near'));
            h.lit = false;
          }
          continue;
        }
        h.lit = true;
        for (const c of h.chars) {
          const b = c.getBoundingClientRect();
          const dx = b.left + b.width / 2 - x;
          const dy = b.top + b.height / 2 - y;
          c.classList.toggle('is-near', dx * dx + dy * dy < RADIUS * RADIUS);
        }
      }
    }

    function frame() {
      queued = false;
      spots.forEach((s) => {
        s.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        s.classList.toggle('is-on', inside);
      });
      react();
      if (aura) {
        const r = aura.getBoundingClientRect();
        aura.style.setProperty('--mx', `${x - r.left}px`);
        aura.style.setProperty('--my', `${y - r.top}px`);
      }
    }
    function queue() {
      if (!queued) {
        queued = true;
        requestAnimationFrame(frame);
      }
    }

    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        x = e.clientX;
        y = e.clientY;
        inside = true;
        aura = e.target.closest ? e.target.closest('.aura') : null;
        queue();
      },
      { passive: true },
    );
    addEventListener('scroll', queue, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      inside = false;
      queue();
    });
  }

  initConsole();
  initShort();
  initForm();
  initPointer();
})();
