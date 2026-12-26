// Everything on top of the picture: the bars and the little map, and every page with writing on it.
// It is all HTML in one sheet of 1024 x 768 that is kept over the canvas.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CONTROLS = [['WASD', 'hodanje'], ['Shift', 'trčanje'], ['Lijevi klik', 'udarac'], ['Shift + klik', 'snažan udarac'], ['Space', 'odskok'], ['Desni klik / F', 'čarolija'], ['R', 'druga čarolija'], ['Q', 'oružje / luk'], ['E', 'razgovor, škrinje, vrata'], ['Z X C', 'ručno zvonce'], ['1 2 3', 'zdravlje, čarolija, snaga'], ['I', 'torba'], ['J', 'dnevnik'], ['M', 'karta'], ['L', 'nova razina'], ['N', 'zvuk'], ['Esc', 'stanka']];
const STAT = { hp: 'zdravlja', mp: 'čarolije', sp: 'snage' };

class GameUI {
    constructor() {
        this.root = document.getElementById('ui'); this.menuType = null; this.bigQ = []; this.target = null; this.targetAt = 0; this.frame = 0; this.pain = 0;
        const bar = k => `<div class="bar ${k}"><i></i>${this.img(k)}</div>`, slot = (id, key) => `<div class="slot" id="s-${id}"><img alt=""><i></i><b>${key}</b><u></u></div>`;
        this.root.innerHTML = `<div id="hud" hidden><div id="pain"></div>
            <div id="me"><img id="face" src="${Art.face('dudek')}" alt=""><span id="lvl"></span><div class="bars">${bar('hp')}${bar('mp')}${bar('sp')}<div id="xp"><i></i></div></div><div id="gold">${this.img('gold')}<span></span></div></div>
            <div id="mini"><canvas width="300" height="300"></canvas><div id="where"></div><div id="clock"></div></div>
            <div id="boss" hidden><span></span><div><i></i></div></div><div id="big"><h2></h2><p></p></div><div id="notes"></div><div id="prompt"></div>
            <div id="slots">${slot('arm', 'Q')}${slot('spell', 'R')}<hr>${slot('grom', 'Z')}${slot('vihor', 'X')}${slot('olovo', 'C')}<hr>${slot('hp', '1')}${slot('mp', '2')}${slot('sp', '3')}</div></div><div id="menu" hidden></div>`;
        this.$ = s => this.root.querySelector(s);
        this.hud = this.$('#hud'); this.menu = this.$('#menu'); this.g = this.$('#mini canvas').getContext('2d');
        this.menu.addEventListener('pointerdown', e => { Sfx.init(); const b = e.target.closest('[data-i]'); if (e.button !== 0) return; if (this.menuAction) this.menuAction(); else if (b && !b.disabled) { Sfx.play('click'); this.acts[+b.dataset.i](); } });
        this.root.addEventListener('contextmenu', e => e.preventDefault());
        window.addEventListener('keydown', e => this.onKey(e));
        window.addEventListener('resize', () => this.fit()); this.fit();
    }
    fit() { const s = Math.min(innerWidth / W, innerHeight / H); this.root.style.transform = `translate(${(innerWidth - W * s) / 2}px,${(innerHeight - H * s) / 2}px) scale(${s})`; }

    onMapLoaded() { this.target = null; Art.mini(G.M); this.hud.hidden = false; this.last = {}; if (G.M.dark) this.big('Krtine', 'Hodnici pod pijeskom'); }

    // ---------- while playing ----------
    questTargets() {
        const out = [];
        for (const id in QUESTS) {
            const q = QUESTS[id], st = q.stages[q.get()]; if (!st || st.done || !st.m) continue;
            const m = G.M.dark && st.mb ? st.mb : st.m; let pos;
            if (m[0] !== G.M.id) { const door = G.objs.find(o => o.o.door); pos = { x: door.o.x, y: door.o.y }; }
            else if (typeof m[1] === 'string') { const n = G.npcs.find(x => x.id === m[1]); pos = { x: n.spr.x, y: n.spr.y }; }
            else pos = spot(m[1].x, m[1].y);
            out.push({ ...pos, main: !q.side });
        }
        return out;
    }
    place() { if (G.M.dark) return G.M.name; let best = 'Podravina', bd = 1e9; for (const k in G.M.locs) { const L = G.M.locs[k], d = dist(G.player.x, G.player.y, tilePx(L.x), tilePx(L.y)); if (d < (Math.max(L.r, 8) + 5) * TILE && d < bd) { bd = d; best = L.name; } } return best; }
    // writes to the page only what has changed
    set(sel, key, v) { const k = sel + key; if (this.last[k] === v) return; this.last[k] = v; const el = this.$(sel); if (key === 'text') el.textContent = v; else if (key === 'hidden') el.hidden = v; else if (key === 'src') el.src = v; else if (key === 'class') el.className = v; else el.style[key] = v; }

    tick(ms) {
        this.frame++;
        const pct = f => (clamp(f, 0, 1) * 100).toFixed(1) + '%';
        for (const k of ['hp', 'mp', 'sp']) this.set(`.bar.${k} i`, 'width', pct(S[k] / S[k + 'Max']));
        this.set('#xp i', 'width', pct(S.xp / xpNeed(S.level))); this.set('#lvl', 'text', S.lvlPending ? 'L!' : String(S.level)); this.set('#lvl', 'class', S.lvlPending ? 'up' : ''); this.set('#gold span', 'text', String(S.gold));
        this.pain = Math.max(0, this.pain - ms * 0.0014); const low = S.hp / S.hpMax < 0.25 && !G.dead ? 0.35 + Math.sin(G.now / 180) * 0.15 : 0; this.set('#pain', 'opacity', Math.max(this.pain, low).toFixed(2));
        const boss = G.dragons.find(fighting) || G.foes.find(f => f.def.boss && f.hunting);
        const t = boss || (this.target && this.target.hp > 0 && G.now - this.targetAt < 5000 ? this.target : null);
        this.set('#boss', 'hidden', !t); if (t) { this.set('#boss span', 'text', t.def.name); this.set('#boss i', 'width', pct(t.hp / t.maxHp)); this.set('#boss', 'class', t.def.boss ? 'chief' : ''); }
        const f = G.focus; this.set('#prompt', 'text', f ? f.label : ''); this.set('#prompt', 'opacity', f ? '1' : '0');
        const bow = S.hand === 'bow' && S.bow, slot = (id, icon, n, off, wait) => { this.set(`#s-${id} img`, 'src', Art.icon(icon)); this.set(`#s-${id} u`, 'text', n === '' ? '' : String(n)); this.set(`#s-${id}`, 'class', 'slot' + (off ? ' off' : '')); this.set(`#s-${id} i`, 'height', pct(wait || 0)); };
        const cnt = (...ids) => ids.reduce((a, i) => a + (S.inv[i] || 0), 0), hp = cnt('caj', 'gibanica'), mp = cnt('medica'), sp = cnt('gemist', 'jabuka');
        slot('arm', bow ? S.bow : S.weapon, bow ? S.arrows : ''); slot('spell', S.spells[S.spell], '', S.mp < 1);
        for (const id in TOLLS) { const l = S.tolls[id] || 0; slot(id, id, '', !l, l ? (G.tollReady[id] - G.now) / TOLLS[id].cd[l] || 0 : 0); }
        slot('hp', 'caj', hp, !hp); slot('mp', 'medica', mp, !mp); slot('sp', 'gemist', sp, !sp);
        if (this.frame % 3 === 0) this.drawMini();
        if (this.frame % 20 === 0) { this.set('#where', 'text', this.place()); const h = Math.floor(S.time / 60), m = Math.floor(S.time % 60 / 10) * 10; this.set('#clock', 'text', `${h}:${m < 10 ? '0' : ''}${m}`); }
    }
    drawMini() {
        const g = this.g, m = Art.mini(G.M), s = Art.MINI / TILE, z = 1.5, px = G.player.x * s, py = G.player.y * s, R = 150;
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = G.M.dark ? '#33222c' : '#2f6e38'; g.fillRect(0, 0, 300, 300); g.drawImage(m, px - R / z, py - R / z, 300 / z, 300 / z, 0, 0, 300, 300);
        const at = (x, y) => [(x * s - px) * z, (y * s - py) * z], dot = (x, y, r, c) => { g.beginPath(); g.arc(R + x, R + y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = Brush.INK; g.stroke(); };
        for (const n of G.npcs) dot(...at(n.spr.x, n.spr.y), 5, '#fff6e4');
        for (const f of G.foes) if (f.hunting) dot(...at(f.x, f.y), 6, '#e0302a');
        for (const d of G.dragons) if (fighting(d)) dot(...at(d.x, d.y), 13, '#e0302a');
        for (const t of this.questTargets()) {
            let [x, y] = at(t.x, t.y); const d = Math.hypot(x, y), far = d > 122, a = Math.atan2(y, x); if (far) { x = Math.cos(a) * 122; y = Math.sin(a) * 122; }
            g.save(); g.translate(R + x, R + y); g.fillStyle = t.main ? '#ffd02c' : '#d8ecff'; g.strokeStyle = Brush.INK; g.lineWidth = 3.4; g.beginPath();
            if (far) { g.rotate(a); g.moveTo(17, 0); g.lineTo(-10, -12); g.lineTo(-4, 0); g.lineTo(-10, 12); } else { g.moveTo(0, 4); g.lineTo(-11, -17); g.lineTo(11, -17); } g.closePath(); g.stroke(); g.fill(); g.restore();
        }
        g.save(); g.translate(R, R); g.fillStyle = '#e0302a'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke(); g.fill(); g.restore();
    }
    hurt(n) { this.pain = Math.min(0.9, this.pain + 0.3 + n / 60); }
    notify(text, icon) {
        const box = this.$('#notes'), el = document.createElement('div'); el.innerHTML = (icon ? this.img(icon) : '') + esc(text);
        box.append(el); while (box.children.length > 5) box.firstChild.remove(); setTimeout(() => el.classList.add('gone'), 5200); setTimeout(() => el.remove(), 6000);
    }
    big(title, sub = '') { this.bigQ.push([title, sub]); if (this.bigQ.length > 3) this.bigQ.shift(); if (!this.bigBusy) this.nextBig(); }
    nextBig() {
        const it = this.bigQ.shift(), el = this.$('#big'); this.bigBusy = !!it; if (!it) return;
        el.querySelector('h2').textContent = it[0]; el.querySelector('p').textContent = it[1]; el.classList.add('on');
        setTimeout(() => el.classList.remove('on'), 2300); setTimeout(() => this.nextBig(), 2700);
    }

    // ---------- pages ----------
    // acts are what the buttons do, btn() makes a button for the next one; any is what a click anywhere does
    page(type, build, any = null) {
        this.acts = []; this.menuAction = any; this.menuType = type; this.menu.className = type; this.menu.innerHTML = build((label, fn, cls = '', off = false) => { this.acts.push(fn); return `<button data-i="${this.acts.length - 1}" class="${cls}" ${off ? 'disabled' : ''}>${label}</button>`; });
        this.menu.hidden = false;
        if (G && G.sys.isActive()) G.scene.pause();
    }
    board(title, body, foot = '', cls = '') { return `<div class="board ${cls}"><h1>${esc(title)}</h1>${body}<footer>${foot}</footer></div>`; }
    // pausing waits for the next frame, so resume even if the game does not look paused yet
    closeMenu() { this.menu.hidden = true; this.menu.innerHTML = ''; this.menuType = null; this.menuAction = null; if (G) G.scene.resume(); }
    img(name, cls = '') { return `<img class="${cls}" src="${Art.icon(name)}" alt="">`; }

    onKey(e) {
        const c = e.code; if (c === 'Tab') e.preventDefault(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        Sfx.init();
        const ok = ['Enter', 'NumpadEnter', 'Space'].includes(c);
        if (this.menuAction) { if (ok || c === 'Escape') this.menuAction(); return; }
        if (this.menuType === 'title') { if (ok) this.acts[0](); return; }
        if (this.menuType === 'dialog') { const m = /^(?:Digit|Numpad)([1-9])$/.exec(c), k = m ? +m[1] - 1 : (ok || c === 'KeyE') && this.acts.length === 1 ? 0 : -1; if (this.acts[k]) this.acts[k](); else if (c === 'Escape' && this.canLeave) this.closeMenu(); return; }
        if (!G || !G.player) return;
        if (c === 'KeyN') { this.notify(Sfx.toggleMute() ? 'Zvuk isključen.' : 'Zvuk uključen.'); return; }
        const want = { KeyI: 'bag', Tab: 'bag', KeyJ: 'journal', KeyM: 'map', KeyL: 'level', Escape: 'pause' }[c]; if (!want) return;
        if (this.menuType && (want === 'pause' || want === this.menuType || this.menuType === 'shop')) { if (want === 'pause' || want === this.menuType) this.closeMenu(); return; }
        if (G.dead || G.changing || !G.sys.isActive() && !this.menuType) return;
        if (want === 'level' && !S.lvlPending) { if (!this.menuType) this.notify('Za novu razinu treba još iskustva.'); return; }
        this[want]();
    }

    openDialog(id) { this.who = id; Sfx.play('click'); this.node(NPCS[id].talk()); }
    node(n) {
        this.canLeave = n.c.some(ch => !ch.go);
        this.page('dialog', btn => `<div class="talk"><img class="face" src="${Art.face(this.who)}" alt=""><h1>${esc(NPCS[this.who].name)}</h1><p>${esc(n.t)}</p><nav>${n.c.map((ch, i) => btn(`<b>${i + 1}</b>${esc(ch.l)}`, () => { const next = ch.go && ch.go(); if (this.menuType !== 'dialog') return; if (next) this.node(next); else this.closeMenu(); })).join('')}</nav></div>`);
    }

    info(id) { const it = ITEMS[id]; return it.kind === 'weapon' || it.kind === 'bow' ? 'šteta ' + it.dmg : it.kind === 'armor' ? 'zaštita ' + it.armor : it.kind === 'potion' ? `+${it.amt} ${STAT[it.stat]}` : it.kind === 'tome' ? 'nova čarolija' : it.kind === 'arrows' ? '' : 'za zadatak'; }
    openShop(title, list) {
        this.page('shop', btn => {
            const buy = list.map(id => {
                const it = ITEMS[id], owned = ['weapon', 'armor', 'bow'].includes(it.kind) && G.has(id) ? 'već imaš' : it.kind === 'tome' && S.spells.includes(it.spell) ? 'već znaš' : '', why = owned || (S.gold < it.price ? 'premalo zlata' : '');
                return btn(`${this.img(id)}<span>${esc(it.name)}<small>${why || this.info(id)}</small></span><em>${it.price}</em>`, () => {
                    S.gold -= it.price; Sfx.play('coin');
                    if (it.kind === 'arrows') S.arrows += it.qty; else S.inv[id] = (S.inv[id] || 0) + 1;
                    if (it.kind === 'tome') G.useItem(id); if (it.kind === 'bow') Art.figure(G, 'dudek', 'bow');
                    const worth = { weapon: 'dmg', bow: 'dmg', armor: 'armor' }[it.kind], now = ITEMS[S[it.kind]];
                    if (worth && (!now || it[worth] > now[worth])) S[it.kind] = id;
                    G.dressHero(); G.save(); this.openShop(title, list);
                }, 'item', !!why);
            }).join('');
            const worn = [S.weapon, S.armor, S.bow], sell = Object.keys(S.inv).filter(id => ITEMS[id].price && !worn.includes(id)).map(id => { const v = Math.max(1, Math.floor(ITEMS[id].price * 0.4)); return btn(`${this.img(id)}<span>${esc(ITEMS[id].name)}${S.inv[id] > 1 ? ' ×' + S.inv[id] : ''}<small>${this.info(id)}</small></span><em>${v}</em>`, () => { G.take(id); S.gold += v; Sfx.play('coin'); G.save(); this.openShop(title, list); }, 'item'); }).join('');
            return this.board(title, `<div class="purse">${this.img('gold')}${S.gold}</div><div class="cols"><section><h3>Kupi</h3>${buy}</section><section><h3>Prodaj</h3>${sell || '<p class="none">Nemaš ništa za prodati.</p>'}</section></div>`, btn('Zatvori', () => this.closeMenu(), 'main'));
        });
    }
    bag() {
        const ORDER = ['weapon', 'bow', 'armor', 'potion', 'tome', 'quest'];
        this.page('bag', btn => {
            const ids = Object.keys(S.inv).sort((a, b) => ORDER.indexOf(ITEMS[a].kind) - ORDER.indexOf(ITEMS[b].kind));
            const items = ids.map(id => { const it = ITEMS[id], on = [S.weapon, S.armor, S.bow].includes(id); return btn(`${this.img(id)}<span>${esc(it.name)}${S.inv[id] > 1 ? ' ×' + S.inv[id] : ''}<small>${this.info(id)}</small></span>${on ? '<em>✓</em>' : ''}`, () => { G.useItem(id); G.save(); this.bag(); }, 'item' + (on ? ' on' : ''), it.kind === 'quest'); }).join('');
            const stats = [['Razina', S.level], ['Iskustvo', `${S.xp} / ${xpNeed(S.level)}`], ['Zdravlje', `${Math.ceil(S.hp)} / ${S.hpMax}`], ['Čarolija', `${Math.ceil(S.mp)} / ${S.mpMax}`], ['Snaga', `${Math.ceil(S.sp)} / ${S.spMax}`], ['Zlatnici', S.gold], ['Strijele', S.arrows], ['Savladano', S.kills]].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
            const spells = S.spells.map((id, i) => btn(`${this.img(id)}<span>${SPELLS[id].name}<small>${SPELLS[id].cost}${SPELLS[id].kind === 'bolt' ? '' : ' u sekundi'}</small></span>${i === S.spell ? '<em>✓</em>' : ''}`, () => { S.spell = i; this.bag(); }, 'item' + (i === S.spell ? ' on' : ''))).join('');
            const tolls = Object.keys(TOLLS).filter(id => S.tolls[id]).map(id => `<div class="item">${this.img(id)}<span>${TOLLS[id].name}<small>${TOLLS[id].key} — ${TOLLS[id].what}</small></span></div>`).join('');
            return this.board('Torba', `<div class="cols"><section>${items}</section><section><dl>${stats}</dl><h3>Čarolije</h3>${spells}${tolls ? '<h3>Ručno zvonce</h3>' + tolls : ''}</section></div>`, btn('Zatvori', () => this.closeMenu(), 'main'));
        });
    }
    journal() {
        const all = Object.keys(QUESTS).map(id => [id, QUESTS[id], QUESTS[id].stages[QUESTS[id].get()]]).filter(q => q[2]).sort((a, b) => !!a[2].done - !!b[2].done);
        this.page('journal', btn => this.board('Dnevnik', `<div class="list">${all.map(([, q, st]) => `<article class="${st.done ? 'done' : ''}"><h3>${st.done ? '✓ ' : ''}${esc(q.name)}</h3><p>${esc(st.d)}</p></article>`).join('')}</div>`, btn('Zatvori', () => this.closeMenu(), 'main')));
    }
    map() {
        const M = G.M, s = Math.min(900 / M.w, 590 / M.h), pos = (x, y) => `left:${x / TILE * s}px;top:${y / TILE * s}px`;
        this.page('map', btn => {
            const places = Object.keys(M.locs).filter(k => S.found[k]).map(k => { const L = M.locs[k]; return `<div class="spot" style="${pos(tilePx(L.x), tilePx(L.y))}">${btn(esc(L.name), () => { G.fastTravel(k); this.closeMenu(); })}</div>`; }).join('');
            const marks = this.questTargets().map(t => `<div class="mark ${t.main ? '' : 'side'}" style="${pos(t.x, t.y)}"></div>`).join('');
            return this.board(M.name, `<div class="sheet" style="width:${M.w * s}px;height:${M.h * s}px"><img src="${this.mapURL(M)}" alt="">${places}${marks}<img class="you" style="${pos(G.player.x, G.player.y)}" src="${Art.face('dudek')}" alt=""></div>`, `<small>${M.dark ? '' : 'Klikni mjesto koje znaš i put te sam odnese.'}</small>` + btn('Zatvori', () => this.closeMenu(), 'main'), 'wide');
        });
    }
    mapURL(M) { this.maps = this.maps || {}; return this.maps[M.id] || (this.maps[M.id] = Art.mini(M).toDataURL()); }
    level() {
        this.page('level', btn => this.board('Razina ' + S.level, `<p>Što ćeš ojačati? ${S.lvlPending > 1 ? 'Izbora: ' + S.lvlPending : ''}</p><div class="three">${[['hp', 'Zdravlje'], ['mp', 'Čarolija'], ['sp', 'Snaga']].map(([k, n]) => btn(`${this.img(k)}<strong>${n}</strong><small>${S[k + 'Max']} → ${S[k + 'Max'] + 10}</small>`, () => { S[k + 'Max'] += 10; restore(); S.lvlPending--; Sfx.play('level'); G.save(); if (S.lvlPending > 0) this.level(); else this.closeMenu(); })).join('')}</div>`, btn('Kasnije', () => this.closeMenu(), 'main'), 'small'));
    }
    keysHTML() { return `<div class="keys">${CONTROLS.map(([k, v]) => `<kbd>${k}</kbd><span>${v}</span>`).join('')}</div>`; }
    pause() {
        this.page('pause', btn => this.board('Stanka', `<div class="stack">${btn('Nastavi', () => this.closeMenu(), 'main')}${btn(Sfx.muted ? 'Uključi zvuk' : 'Isključi zvuk', () => { Sfx.toggleMute(); this.pause(); })}${btn('Glavni izbornik', () => { G.save(); this.closeMenu(); G.scene.stop(); G = null; this.title(); })}</div>${this.keysHTML()}`, '', 'small'));
    }

    // a page that waits for one click anywhere
    wait(type, html, fn) { this.page(type, () => html, fn); }
    death() {
        this.wait('death', '<h1>Dudek je pao</h1><p>Teta Jaga veli da još nije tvoje vrijeme.</p><p class="go">Klikni ili Enter za nastavak</p>', () => {
            S = loadSave() || newState(); restore(); this.closeMenu(); G.scene.restart();
        });
    }
    victory() {
        Sfx.play('win');
        this.wait('victory', `<div class="bells">${this.img('mara').repeat(3)}</div><h1>Tri sestre zvone</h1><p>Jana prva, pa Bara, pa Mara. Čulo se do Drave i natrag.<br>Stari Pozoj spava pod Kalnikom, a Regica je već zamijesila gibanicu.</p><p>Razina ${S.level} · savladano ${S.kills} · zlatnika ${S.gold}</p><p class="go">Klikni za nastavak. Podravina je i dalje tvoja.</p>`, () => { this.closeMenu(); G.save(); });
    }
    intro() {
        this.wait('intro', '<p>Pod Kalnikom spava pozoj, zmaj iz jajca crnog pevca.</p><p>Tri zvona drže ga u snu: Jana, Bara i Mara. Tri sestre iz iste peći.</p><p>Noćas su sve tri nestale.</p><p>Jutros se Dudek probudio, a zvono nije.</p><p class="go">Klikni ili Enter</p>', () => {
            S.intro = true; this.closeMenu(); G.questUpdate('main', 'Novi zadatak'); this.notify('WASD hodanje, klik udarac, Space odskok, desni klik čarolija, E razgovor. Esc pokazuje sve tipke.');
        });
    }
    title() {
        this.hud.hidden = true; G = null; const save = loadSave(), run = s => { S = s; this.page('intro', () => '<p>Lijevam zvona…</p>'); setTimeout(() => { this.closeMenu(); game.scene.start('Game'); }, 60); };
        this.back = this.back || Art.menuPicture();
        const fresh = () => { if (save) this.page('title', btn => this.titleHTML(`<p class="ask">Nova igra briše spremljenu. Sigurno?</p>${btn('Ipak ne', () => this.title(), 'main')}${btn('Kreni ispočetka', () => run(newState()))}`)); else run(newState()); };
        this.page('title', btn => this.titleHTML((save ? btn('Nastavi', () => run(save), 'main') : '') + btn('Nova igra', fresh, save ? '' : 'main')));
    }
    titleHTML(body) { return `<img class="back" src="${this.back}" alt=""><img class="name" src="${Art.title()}" alt="Pozoj"><h2>Tri ukradena zvona</h2><div class="stack">${body}</div><p class="tip">WASD hodanje · klik udarac · Space odskok · desni klik čarolija · E razgovor · Esc sve tipke</p>`; }
}
