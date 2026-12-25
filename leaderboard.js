// Daily / monthly / yearly / all-time top-10 boards shared by the games on cinober.com.
// Scores live in the site's Cloudflare Worker (D1). Plain DOM, no dependencies:
//
//   Leaderboard.start('kungfu')  -> call when a new run starts: gets the
//     signed run token the Worker needs before it accepts a score.
//     It returns a promise of the token, for games that are saved and continued:
//   Leaderboard.resume('tower', token) -> goes on with a saved run.
//   Leaderboard.gameOver({ game: 'kungfu', score: 12345, name: 'Nenad' })
//     -> Promise; if the score makes a board, asks for a name and saves it.
//   Leaderboard.show('kungfu')   -> Promise; just shows the boards.
//   Leaderboard.button('kungfu') -> adds a small "Ljestvica" button to the page.
//
// While the dialog is open, key events never reach the game (Phaser listens on
// window and would otherwise swallow letters typed into the name field).
(function () {
  const API = (() => {
    try { return localStorage.getItem('cinober.leaderboard.api') || 'https://worker1.nenad-c1f.workers.dev'; }
    catch (e) { return 'https://worker1.nenad-c1f.workers.dev'; }
  })();
  const NAME_KEY = 'cinober.leaderboard.name';
  const SIZE = 10;
  const TOKEN_TTL = 4 * 3600 * 1000;
  const PERIODS = [['day', 'Danas'], ['month', 'Ovaj mjesec'], ['year', 'Ova godina'], ['all', 'Svih vremena']];

  const css = `
.lb-overlay{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;
  background:rgba(0,0,0,.72);font:16px/1.35 'Trebuchet MS','Segoe UI',sans-serif;color:#f4ead2}
.lb-box{background:#1d1510;border:3px solid #e8b53a;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.6);
  padding:22px 26px;max-width:min(1120px,96vw);max-height:92vh;overflow:auto;text-align:center}
.lb-title{font-size:26px;font-weight:bold;color:#ffd23f;margin:0 0 6px;letter-spacing:1px;text-transform:uppercase}
.lb-sub{margin:0 0 16px;color:#d9c9a3}
.lb-score{font-size:34px;font-weight:bold;color:#fff;margin:4px 0 12px}
.lb-input{font:inherit;font-size:22px;padding:8px 12px;width:min(320px,80vw);border-radius:6px;border:2px solid #e8b53a;
  background:#0f0a07;color:#fff;text-align:center;outline:none}
.lb-btns{margin-top:16px;display:flex;gap:10px;justify-content:center}
.lb-btn{font:inherit;font-weight:bold;padding:8px 18px;border-radius:6px;border:2px solid #e8b53a;cursor:pointer;
  background:#e8b53a;color:#1d1510}
.lb-btn.lb-ghost{background:transparent;color:#e8b53a}
.lb-btn:focus-visible{outline:3px solid #fff}
.lb-boards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;text-align:left}
@media (max-width:1040px){.lb-boards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:540px){.lb-boards{grid-template-columns:1fr}}
.lb-board{background:#2a1f17;border-radius:8px;padding:10px 12px;min-width:0}
.lb-board h3{margin:0 0 6px;font-size:17px;color:#ffd23f;text-align:center}
.lb-board ol{margin:0;padding:0;list-style:none}
.lb-board li{display:flex;gap:8px;padding:2px 4px;border-radius:4px}
.lb-board li.lb-me{background:#e8b53a;color:#1d1510;font-weight:bold}
.lb-rank{width:24px;text-align:right;opacity:.8}
.lb-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lb-pts{font-variant-numeric:tabular-nums}
.lb-empty{opacity:.6;text-align:center;padding:6px}
.lb-err{color:#ff8a7a;margin-top:10px;min-height:1em}
.lb-open{position:fixed;right:10px;bottom:10px;z-index:99999;font:bold 13px 'Trebuchet MS',sans-serif;padding:6px 10px;
  border-radius:6px;border:2px solid #e8b53a;background:rgba(29,21,16,.8);color:#ffd23f;cursor:pointer;opacity:.75}
.lb-open:hover{opacity:1}
@media (pointer:coarse){.lb-open{bottom:auto;top:6px;right:50%;transform:translateX(50%)}}`;

  let styled = false;
  function style() {
    if (styled) return;
    styled = true;
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  const fmt = n => Number(n).toLocaleString('hr-HR');
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  async function api(path, opts) {
    const res = await fetch(API + path, opts);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(body.error || ('HTTP ' + res.status)), { status: res.status });
    return body;
  }
  const getBoards = game => api('/?cmd=scores&game=' + encodeURIComponent(game));
  const post = (cmd, body) => api('/?cmd=' + cmd, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });

  // The current run's token per game, as a promise (null if the Worker was unreachable).
  const runs = {};
  function start(game) {
    return runs[game] = post('start', { game }).then(r => r.token, () => null);
  }
  // Goes on with a run whose token was kept in a saved game; null for a run that can't be scored.
  function resume(game, token) { runs[game] = Promise.resolve(token || null); }
  // Can a saved run { token, born } still be scored? born: Date.now() when it was started.
  const fresh = run => !!(run && run.token) && Date.now() - run.born < TOKEN_TTL; // as LB_TOKEN_TTL in the Worker

  // Mirrors the server: equal scores rank below the ones already there.
  const makes = (list, score) => list.filter(r => r.score >= score).length < SIZE;

  // One modal at a time; resolves when closed.
  function modal(build) {
    style();
    return new Promise(resolve => {
      const overlay = el('div', 'lb-overlay');
      const box = el('div', 'lb-box');
      box.tabIndex = -1;
      overlay.appendChild(box);
      const block = e => e.stopPropagation();
      // Keys aimed outside the dialog (focus lost to the page) are swallowed too.
      const guard = e => {
        if (overlay.contains(e.target)) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (e.key === 'Escape' || e.key === 'Enter') close();
      };
      let closed = false;
      function close(value) {
        if (closed) return;
        closed = true;
        window.removeEventListener('keydown', guard, true);
        overlay.remove();
        resolve(value);
      }
      // keyup still reaches the game, so a key held when the dialog opened is not left stuck down.
      ['keydown', 'keypress'].forEach(t => overlay.addEventListener(t, block));
      window.addEventListener('keydown', guard, true);
      document.body.appendChild(overlay);
      build(box, close);
    });
  }

  function boardsView(boards, myId) {
    const wrap = el('div', 'lb-boards');
    for (const [key, label] of PERIODS) {
      const b = el('div', 'lb-board');
      b.appendChild(el('h3', null, label));
      const list = (boards && boards[key]) || [];
      if (!list.length) b.appendChild(el('div', 'lb-empty', 'Još nitko'));
      const ol = el('ol');
      list.forEach((r, i) => {
        const li = el('li', r.id === myId ? 'lb-me' : '');
        li.append(el('span', 'lb-rank', (i + 1) + '.'), el('span', 'lb-name', r.name), el('span', 'lb-pts', fmt(r.score)));
        ol.appendChild(li);
      });
      b.appendChild(ol);
      wrap.appendChild(b);
    }
    return wrap;
  }

  function closeButton(box, close, label) {
    const btns = el('div', 'lb-btns');
    const ok = el('button', 'lb-btn', label || 'Zatvori');
    ok.onclick = () => close();
    btns.appendChild(ok);
    box.appendChild(btns);
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    setTimeout(() => ok.focus(), 0);
  }

  function show(game, title) {
    return modal(async (box, close) => {
      box.appendChild(el('h2', 'lb-title', title || 'Ljestvica najboljih'));
      const msg = el('p', 'lb-sub', 'Učitavam…');
      box.appendChild(msg);
      closeButton(box, close);
      try {
        const boards = await getBoards(game);
        msg.remove();
        box.insertBefore(boardsView(boards), box.lastChild);
      } catch (e) {
        msg.textContent = 'Ljestvica trenutno nije dostupna.';
      }
    });
  }

  async function gameOver({ game, score, name }) {
    score = Math.floor(Number(score) || 0);
    if (score <= 0) return null;
    const token = await (runs[game] || null);
    if (!token) return null;   // no run token: the Worker would refuse the score
    let boards;
    try { boards = await getBoards(game); } catch (e) { return null; }   // offline: just let the game go on
    const hits = PERIODS.filter(([k]) => boards[k] && makes(boards[k], score)).map(([, l]) => l.toLowerCase());
    if (!hits.length) return null;

    return modal((box, close) => {
      box.appendChild(el('h2', 'lb-title', 'Novi rezultat na ljestvici!'));
      box.appendChild(el('div', 'lb-score', fmt(score)));
      box.appendChild(el('p', 'lb-sub', 'Na ljestvici: ' + hits.join(', ') + '. Upiši svoje ime:'));
      const input = el('input', 'lb-input');
      input.maxLength = 16;
      input.autocomplete = 'nickname';
      input.spellcheck = false;
      let saved = '';
      try { saved = localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* storage blocked */ }
      input.value = name || saved;
      box.appendChild(input);
      const err = el('div', 'lb-err');
      box.appendChild(err);
      const btns = el('div', 'lb-btns');
      const save = el('button', 'lb-btn', 'Spremi');
      const skip = el('button', 'lb-btn lb-ghost', 'Preskoči');
      btns.append(save, skip);
      box.appendChild(btns);

      let busy = false;
      async function submit() {
        const n = input.value.replace(/\s+/g, ' ').trim();
        if (!n) { err.textContent = 'Upiši ime.'; input.focus(); return; }
        if (busy) return;
        busy = true; save.disabled = skip.disabled = true; err.textContent = '';
        try {
          const res = await post('score', { game, name: n, score, token });
          try { localStorage.setItem(NAME_KEY, n); } catch (e) { /* storage blocked */ }
          box.textContent = '';
          box.appendChild(el('h2', 'lb-title', 'Ljestvica najboljih'));
          box.appendChild(boardsView(res, res.id));
          closeButton(box, close, 'Dalje');
        } catch (e) {
          if (e.status >= 400 && e.status < 500 && e.status !== 429) {
            // Refused for good (overtaken, token used or expired): retrying will not help.
            err.textContent = e.status === 409 && /top/i.test(e.message) ? 'U međuvremenu su te drugi prestigli. Žao nam je!' : 'Rezultat nije prihvaćen.';
            save.remove(); skip.disabled = false; skip.textContent = 'Zatvori';
          } else {
            busy = false; save.disabled = skip.disabled = false;
            err.textContent = 'Spremanje nije uspjelo, pokušaj ponovno.';
          }
        }
      }
      save.onclick = submit;
      skip.onclick = () => close();
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') close();
      });
      setTimeout(() => { input.focus(); input.select(); }, 0);
    });
  }

  function button(game, title) {
    style();
    const b = el('button', 'lb-open', '🏆 Ljestvica');
    b.title = 'Ljestvice najboljih: danas, ovaj mjesec, ova godina i svih vremena';
    b.onclick = () => { b.blur(); show(game, title); };
    const add = () => document.body.appendChild(b);
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
    return b;
  }

  window.Leaderboard = { start, resume, fresh, gameOver, show, button };
})();
