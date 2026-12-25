// UI toolkit: panels, buttons, text and promise-based modal dialogs shared by every scene.
const UI = {
    GOLD: 0xd8b860, GOLDS: '#f0d890', TXT: '#f0e6c8', DIM: '#a89878',
    init(scene) {
        const { paint, curve, line, oval, leaf, flower, solid, ovalPath, pick, INK } = Brush, S = 128;
        // boards painted dark, and stones: both join on every side
        const tile = (key, seed, f) => { const [c, x] = Brush.canvas(S, S, Brush.K, true); f(x, Brush.rng(seed)); Brush.register(scene, key, Light.relief(c, 2, Brush.K, true)); };
        const around = (x, u, v, w, h, f) => { for (const a of [0, -S]) for (const b of [0, -S]) if (u + a + w > 0 && v + b + h > 0) { x.save(); x.translate(u + a, v + b); f(); x.restore(); } };
        tile('panelbg', 42, (x, R) => {
            for (let i = 0; i < 4; i++) {
                x.fillStyle = ['#4a2a20', '#432419', '#4e2d22', '#46271c'][i]; x.fillRect(0, i * 32, S, 32);
                for (let j = 0; j < 5; j++) curve(x, `M0 ${i * 32 + 4 + j * 6}q32 ${R() * 5 - 2.5} 64 0t64 0`, 0.9, j % 2 ? 'rgba(20,6,8,0.4)' : 'rgba(224,150,90,0.13)');
                line(x, [[0, i * 32], [S, i * 32]], 1.6, 'rgba(18,6,10,0.75)'); line(x, [[0, i * 32 + 1.6], [S, i * 32 + 1.6]], 0.8, 'rgba(240,180,120,0.18)');
                const u = 14 + R() * 100; oval(x, u, i * 32 + 16, 3.4, 2, 'rgba(24,8,8,0.28)', 0); x.lineWidth = 0.8; x.strokeStyle = 'rgba(230,160,100,0.12)'; x.stroke(ovalPath(u, i * 32 + 16, 7, 4.4));
            }
        });
        tile('stonebg', 7, (x, R) => {
            x.fillStyle = '#2e2434'; x.fillRect(0, 0, S, S);
            for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const u = j * 32 + (i % 2) * 16, v = i * S / 6, col = pick(R, ['#5e5468', '#685a68', '#564c62', '#6c6070']); around(x, u, v, 34, 24, () => { solid(x, Brush.boxPath(1.4, 1.4, 29, 18.4, 5), col, 1, 2, 0.3, 0.22); }); }
        });
        // a sprig for the corners of a panel, growing to the right and down
        Brush.sprite(scene, 'sprig', 40, 40, x => {
            for (const d of ['M6 6Q20 3 34 8', 'M6 6Q3 20 8 34']) { curve(x, d, 3.2, INK); curve(x, d, 1.6, '#5a9a3c'); }
            for (const [u, v, r] of [[18, 5, -0.7], [26, 6, 0.8], [34, 8, 0.2], [5, 18, 2.2], [6, 26, 0.8], [8, 34, 1.4]]) leaf(x, u, v, 9, 3.6, r, '#6cb84a', 0.9);
            flower(x, 9, 9, 7.6, '#e8412e', '#ffd84a'); flower(x, 22, 7, 3.6, '#fff6e4'); flower(x, 7, 22, 3.6, '#fff6e4');
        }, 2);
    },
    tile(scene, x, y, w, h, key) { return scene.add.tileSprite(x, y, w, h, key).setOrigin(0).setTileScale(1 / Brush.K); },
    // every scene is laid out at 1024 x 768 and shown Brush.K times larger
    sharp(scene) { scene.cameras.main.setZoom(Brush.K).setOrigin(0); },
    at(p) { return { x: p.x / Brush.K, y: p.y / Brush.K }; },
    text(scene, x, y, s, size = 16, color = UI.TXT, opts = {}) {
        const t = scene.add.text(x, y, s, Object.assign({
            fontFamily: opts.title ? TFONT : FONT, fontSize: size + 'px', color,
            stroke: '#000000', strokeThickness: opts.stroke ?? 3, align: opts.align || 'left',
            wordWrap: opts.wrap ? { width: opts.wrap } : undefined, lineSpacing: opts.lineSpacing || 0,
        }, opts.style || {}));
        if (opts.origin !== undefined) t.setOrigin(...[].concat(opts.origin));
        if (opts.bold) t.setFontStyle('bold');
        t.setResolution(Brush.K);
        return t;
    },
    panel(scene, x, y, w, h, opts = {}) {
        const c = scene.add.container(x, y);
        const bg = UI.tile(scene, 0, 0, w, h, opts.stone ? 'stonebg' : 'panelbg');
        const g = UI.frame(scene, 2, 2, w - 4, h - 4);
        if (!opts.plain) for (const d of [12, 8, 4]) c.add(scene.add.rectangle(d, d, w, h, 0x0c0618, 0.16).setOrigin(0));
        c.add([bg, g]);
        if (w >= 300 && h >= 150 && !opts.plain) for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) c.add(scene.add.image(fx ? w - 1 : 1, fy ? h - 1 : 1, 'sprig').setOrigin(fx, fy).setScale(0.82).setFlip(!!fx, !!fy));
        return c;
    },
    // a gilded lath with an ink line on both sides
    frame(scene, x, y, w, h) {
        const g = scene.add.graphics();
        for (const [t, c] of [[6, 0x1c1018], [3.4, 0xc08a2c], [1.4, 0xffe08a]]) g.lineStyle(t, c, 1).strokeRect(x, y, w, h);
        return g;
    },
    button(scene, x, y, w, h, label, onClick, opts = {}) {
        const c = scene.add.container(x, y);
        const g = scene.add.graphics();
        let disabled = !!opts.disabled, hover = false;
        const draw = () => {
            g.clear();
            const r = Math.min(8, h * 0.28), [low, top, rim] = disabled ? [0x3a3238, 0x4c444a, 0x7a7070] : hover ? [0xa83a26, 0xd05a36, 0xffe890] : [0x7c2620, 0xa63c2a, UI.GOLD];
            g.fillStyle(0x1c1018).fillRoundedRect(0, 0, w, h, r).fillStyle(low).fillRoundedRect(1.6, 1.6, w - 3.2, h - 3.2, r - 1);
            g.fillStyle(top).fillRoundedRect(1.6, 1.6, w - 3.2, h * 0.52, { tl: r - 1, tr: r - 1, bl: 3, br: 3 });
            g.lineStyle(1.3, rim, 1).strokeRoundedRect(3.2, 3.2, w - 6.4, h - 6.4, r - 2);
        };
        draw();
        c.add(g);
        let lbl = null;
        if (opts.icon) {
            const im = scene.add.image(w / 2, h / 2, opts.icon);
            const s = Math.min((w - 6) / im.width, (h - 6) / im.height, opts.iconScale || 1);
            im.setScale(s); c.add(im);
            if (label) { lbl = UI.text(scene, w / 2, h - 2, label, 12, UI.TXT, { origin: [0.5, 1] }); c.add(lbl); }
        } else {
            lbl = UI.text(scene, w / 2, h / 2, label, opts.size || 16, disabled ? '#a09490' : '#fff0c0', { origin: 0.5, title: opts.title });
            c.add(lbl);
        }
        const zone = scene.add.zone(0, 0, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
        c.add(zone);
        zone.on('pointerover', () => { hover = true; draw(); if (opts.tip && scene.status) scene.status(opts.tip); });
        zone.on('pointerout', () => { hover = false; draw(); if (opts.tip && scene.status) scene.status(''); });
        zone.on('pointerup', (p) => { if (disabled || p.rightButtonReleased()) return; Sfx.play('click'); onClick && onClick(); });
        c.setDisabled = (d) => { disabled = d; draw(); if (lbl && !opts.icon) lbl.setColor(d ? '#a09490' : '#fff0c0'); return c; };
        c.setLabel = (s) => { if (lbl) lbl.setText(s); return c; };
        c.zone = zone;
        c.setSize(w, h);
        return c;
    },
    iconCount(scene, x, y, key, count, opts = {}) {
        const c = scene.add.container(x, y);
        const im = scene.add.image(0, 0, key).setOrigin(0.5);
        if (opts.size) im.setScale(opts.size / Math.max(im.width, im.height));
        c.add(im);
        if (count !== undefined && count !== null) c.add(UI.text(scene, 0, (opts.size || im.height) / 2 + 2, String(count), opts.font || 13, UI.TXT, { origin: [0.5, 0] }));
        return c;
    },

    // ---------------- modal dialogs ----------------
    modal(scene, w, h, opts = {}) {
        const depth = 5000 + (scene._modalDepth = (scene._modalDepth || 0) + 10);
        const blocker = scene.add.rectangle(0, 0, VW, VH, 0x000000, opts.dim ?? 0.45).setOrigin(0).setInteractive().setDepth(depth);
        blocker.on('pointerdown', (p, lx, ly, e) => e && e.stopPropagation && e.stopPropagation());
        const x = opts.x ?? Math.round((VW - w) / 2), y = opts.y ?? Math.round((VH - h) / 2);
        const pnl = UI.panel(scene, x, y, w, h).setDepth(depth + 1);
        const items = [blocker, pnl];
        const m = {
            x, y, w, h, c: pnl, depth: depth + 1,
            add(o) { pnl.add(o); return o; },
            close() { items.forEach(o => o.destroy()); scene._modalDepth -= 10; scene._modals = (scene._modals || 1) - 1; },
        };
        scene._modals = (scene._modals || 0) + 1;
        if (opts.title) m.add(UI.text(scene, w / 2, 14, opts.title, 20, UI.GOLDS, { origin: [0.5, 0], title: true }));
        return m;
    },
    anyModal(scene) { return (scene._modals || 0) > 0; },
    // icons: [{key, label, scale}]
    msg(scene, text, opts = {}) {
        return new Promise(resolve => {
            const icons = opts.icons || [];
            const w = opts.w || 440;
            const tmp = UI.text(scene, 0, 0, text, 17, UI.TXT, { wrap: w - 50, align: 'center' });
            const th = tmp.height; tmp.destroy();
            const extra = Math.max(0, ...icons.map(ic => (String(ic.label || '').split('\n').length - 1)));
            const boxH = 100 + extra * 20, iconH = icons.length ? boxH + 8 : 0;
            const btns = opts.buttons || [{ label: 'OK', value: true }];
            const h = (opts.title ? 44 : 22) + th + 18 + iconH + 64;
            const m = UI.modal(scene, w, h, { title: opts.title });
            let y = opts.title ? 48 : 22;
            m.add(UI.text(scene, w / 2, y, text, 17, UI.TXT, { origin: [0.5, 0], wrap: w - 50, align: 'center' }));
            y += th + 14;
            if (icons.length) {
                const step = Math.min(110, (w - 40) / icons.length), top = y;
                icons.forEach((ic, i) => {
                    const ix = w / 2 + (i - (icons.length - 1) / 2) * step;
                    const im = scene.add.image(ix, top + 34, ic.key);
                    im.setScale(ic.scale || Math.min(1, 64 / Math.max(im.width, im.height)));
                    m.add(im);
                    if (ic.label) m.add(UI.text(scene, ix, top + 72, ic.label, 14, UI.TXT, { origin: [0.5, 0], align: 'center' }));
                    if (opts.pick) {
                        const z = scene.add.zone(ix - step / 2 + 4, top - 4, step - 8, boxH).setOrigin(0).setInteractive({ useHandCursor: true });
                        const fr = scene.add.graphics(); m.add(fr);
                        const mark = () => fr.lineStyle(2, 0xffe080).strokeRect(ix - step / 2 + 4, top - 4, step - 8, boxH);
                        z.on('pointerup', () => { opts.picked = i; m.c.list.filter(o => o._pickFrame).forEach(o => o.clear()); mark(); });
                        fr._pickFrame = true;
                        m.add(z);
                        if (i === (opts.picked ?? 0)) mark();
                    }
                });
                y += iconH;
            }
            const bw = 110, gap = 16, tot = btns.length * bw + (btns.length - 1) * gap;
            const done = v => { m.close(); scene.input.keyboard.off('keydown', onKey); resolve(opts.pick ? (v === false ? -1 : opts.picked ?? 0) : v); };
            btns.forEach((b, i) => m.add(UI.button(scene, (w - tot) / 2 + i * (bw + gap), h - 52, bw, 36, b.label, () => done(b.value))));
            const onKey = (e) => { if (e.key === 'Enter') done(btns[0].value); if (e.key === 'Escape') done(btns[btns.length - 1].value); };
            scene.time.delayedCall(50, () => scene.input.keyboard.on('keydown', onKey));
        });
    },
    confirm(scene, text, opts = {}) {
        return UI.msg(scene, text, Object.assign({ buttons: [{ label: opts.yes || 'Yes', value: true }, { label: opts.no || 'No', value: false }] }, opts));
    },
    // pick one of several icon options; returns index
    pick(scene, text, icons, opts = {}) {
        return UI.msg(scene, text, Object.assign({ icons, pick: true, picked: 0, buttons: [{ label: 'OK', value: true }].concat(opts.cancel ? [{ label: 'Cancel', value: false }] : []) }, opts));
    },
    // amount slider dialog -> number or 0
    amount(scene, title, max, opts = {}) {
        return new Promise(resolve => {
            const w = 420, h = opts.h || 230;
            const m = UI.modal(scene, w, h, { title });
            let n = opts.start ?? max;
            const info = m.add(UI.text(scene, w / 2, 52, '', 16, UI.TXT, { origin: [0.5, 0], align: 'center', wrap: w - 40 }));
            const bar = scene.add.graphics(); m.add(bar);
            const bx = 60, by = 118, bw = w - 120;
            const draw = () => {
                bar.clear();
                bar.fillStyle(0x1a1008).fillRect(bx, by, bw, 12).lineStyle(1, UI.GOLD).strokeRect(bx, by, bw, 12);
                const f = max ? n / max : 0;
                bar.fillStyle(0xc89030).fillRect(bx, by, bw * f, 12);
                bar.fillStyle(0xf0e0a0).fillRect(bx + bw * f - 4, by - 5, 8, 22);
                info.setText(opts.render ? opts.render(n) : String(n));
            };
            const z = scene.add.zone(bx - 6, by - 10, bw + 12, 32).setOrigin(0).setInteractive({ useHandCursor: true, draggable: true });
            const setFrom = (px) => { n = Math.round(clamp((px - m.x - bx) / bw, 0, 1) * max); draw(); };
            z.on('pointerdown', p => setFrom(UI.at(p).x)); z.on('drag', p => setFrom(UI.at(p).x));
            m.add(z);
            m.add(UI.button(scene, 18, by - 6, 34, 24, '-', () => { n = Math.max(0, n - 1); draw(); }));
            m.add(UI.button(scene, w - 52, by - 6, 34, 24, '+', () => { n = Math.min(max, n + 1); draw(); }));
            m.add(UI.button(scene, w / 2 - 50, by + 24, 100, 24, 'Max', () => { n = max; draw(); }, { size: 14 }));
            m.add(UI.button(scene, w / 2 - 120, h - 50, 110, 36, opts.ok || 'OK', () => { m.close(); resolve(n); }));
            m.add(UI.button(scene, w / 2 + 10, h - 50, 110, 36, 'Cancel', () => { m.close(); resolve(0); }));
            draw();
        });
    },
    // floating info box (right-click popups); returns destroyable container
    popup(scene, x, y, lines, opts = {}) {
        const w = opts.w || 260;
        const t = UI.text(scene, 0, 0, lines.join('\n'), 15, UI.TXT, { wrap: w - 24, align: opts.align || 'left', lineSpacing: 2 });
        const h = t.height + 20 + (opts.icon ? 80 : 0);
        x = clamp(x, 4, VW - w - 4); y = clamp(y, 4, VH - h - 4);
        const p = UI.panel(scene, x, y, w, h).setDepth(9000);
        if (opts.icon) { const im = scene.add.image(w / 2, 44, opts.icon); im.setScale(Math.min(1, 72 / Math.max(im.width, im.height))); p.add(im); }
        t.setPosition(12, 10 + (opts.icon ? 80 : 0)); p.add(t);
        return p;
    },
    // creature stat card
    creatureInfo(scene, cid, n, extra = {}) {
        const c = CREATURES[cid] || cdef(cid);
        const lines = [
            `${n !== undefined ? (n + ' ') : ''}${c.name}`,
            `Attack: ${c.att}${extra.att !== undefined ? ` (${extra.att})` : ''}`,
            `Defense: ${c.def}${extra.def !== undefined ? ` (${extra.def})` : ''}`,
            `Damage: ${c.min}${c.max !== c.min ? '-' + c.max : ''}`,
            `Health: ${c.hp}${extra.hp !== undefined ? ` (left ${extra.hp})` : ''}`,
            `Speed: ${c.spd}${extra.spd !== undefined ? ` (${extra.spd})` : ''}`,
        ];
        if (c.shoot) lines.push(`Shots: ${extra.shots ?? c.shoot}`);
        if (c.grow) lines.push(`Growth: ${c.grow}/week   Cost: ${c.cost}g${c.extra ? ' +' + Object.entries(c.extra).map(([k, v]) => v + ' ' + k).join(' ') : ''}`);
        const ab = [];
        if (c.fly) ab.push('Flying'); if (c.shoot) ab.push('Ranged'); if (c.large) ab.push('Large'); if (c.dbl) ab.push('Strikes twice'); if (c.dshot) ab.push('Shoots twice');
        if (c.noRetal) ab.push('No enemy retaliation'); if (c.unlRetal) ab.push('Unlimited retaliations'); if (c.retals === 2) ab.push('Retaliates twice');
        if (c.undead) ab.push('Undead'); if (c.breath) ab.push('Breath attack'); if (c.nmp) ab.push('No melee penalty'); if (c.resist) ab.push(`Resists spells ${c.resist}%`);
        if (c.regen) ab.push('Regeneration'); if (c.drain) ab.push('Life drain'); if (c.aoe) ab.push('Area attack'); if (c.joust) ab.push('Jousting'); if (c.allAdj) ab.push('Attacks all adjacent');
        if (c.ignDef) ab.push(`Ignores ${c.ignDef * 100}% defense`); if (c.deathBlow) ab.push('Death blow');
        if (ab.length) lines.push('', ab.join(', '));
        if (extra.eff && extra.eff.length) lines.push('', 'Spells: ' + extra.eff.join(', '));
        return lines;
    },
};

// A row of 7 army slots. onClick(slotIndex, pointer) is called; selection highlight managed externally.
class ArmyRow {
    constructor(scene, x, y, army, opts = {}) {
        this.scene = scene; this.army = army; this.opts = opts;
        this.size = opts.size || 58;
        this.gap = opts.gap ?? 4;
        this.c = scene.add.container(x, y);
        this.sel = -1;
        this.slots = [];
        for (let i = 0; i < 7; i++) {
            const sx = i * (this.size + this.gap);
            const bg = scene.add.rectangle(sx, 0, this.size, this.size, 0x140c06, 0.85).setOrigin(0).setStrokeStyle(1, 0x8a6a30);
            const z = scene.add.zone(sx, 0, this.size, this.size).setOrigin(0).setInteractive({ useHandCursor: true });
            z.on('pointerup', (p) => {
                if (p.rightButtonReleased()) return;
                opts.onClick && opts.onClick(i, this, p);
            });
            z.on('pointerdown', (p) => {
                if (!p.rightButtonDown()) return;
                const s = this.army[i]; if (!s) return;
                const pop = UI.popup(scene, UI.at(p).x + 10, UI.at(p).y - 100, UI.creatureInfo(scene, s.cid, s.n), { icon: Art.creature(scene, s.cid) });
                scene.input.once('pointerup', () => pop.destroy());
            });
            z.on('pointerover', () => { const s = this.army[i]; if (scene.status) scene.status(s ? `${s.n} ${CREATURES[s.cid].name} (right-click for info)` : 'Empty slot'); });
            this.c.add([bg, z]);
            this.slots.push({ bg, items: [] });
        }
        this.refresh();
    }
    setArmy(a) { this.army = a; this.refresh(); }
    refresh() {
        for (let i = 0; i < 7; i++) {
            const sl = this.slots[i];
            sl.items.forEach(o => o.destroy()); sl.items = [];
            const sx = i * (this.size + this.gap);
            sl.bg.setStrokeStyle(this.sel === i ? 3 : 1, this.sel === i ? 0xffe060 : 0x8a6a30);
            const s = this.army && this.army[i];
            if (!s) continue;
            const key = Art.creature(this.scene, s.cid);
            const im = this.scene.add.image(sx + this.size / 2, this.size - 4, key).setOrigin(0.5, 1);
            im.setScale(this.size / 150);
            const t = UI.text(this.scene, sx + this.size - 3, this.size - 2, fmt(s.n), 13, '#ffffff', { origin: [1, 1] });
            this.c.add([im, t]);
            sl.items.push(im, t);
        }
    }
    destroy() { this.c.destroy(); }
}

// Shared army-slot interaction: select a slot, then click another to move/merge/swap. Works across two rows.
class ArmyLink {
    constructor(scene, rows, opts = {}) {
        this.scene = scene; this.rows = rows; this.opts = opts;
        this.sel = null; // {row, i}
        rows.forEach(r => r.opts.onClick = (i, row, p) => this.click(row, i, p));
        this.splitMode = false;
    }
    clear() { this.sel = null; this.rows.forEach(r => { r.sel = -1; r.refresh(); }); this.opts.onSelect && this.opts.onSelect(null); }
    async click(row, i, p) {
        const a = row.army;
        if (!this.sel) {
            if (a[i]) { this.sel = { row, i }; row.sel = i; row.refresh(); this.opts.onSelect && this.opts.onSelect(this.sel); }
            return;
        }
        const src = this.sel.row.army, si = this.sel.i;
        if (row === this.sel.row && i === si) {
            this.opts.onInfo && this.opts.onInfo(src[si]);
            this.clear();
            return;
        }
        const s = src[si], d = a[i];
        const canEmpty = (arr) => arr !== src || this.opts.allowEmpty?.(arr) || arr.filter(Boolean).length > 1;
        const shift = p && p.event && p.event.shiftKey;
        if ((shift || this.splitMode) && s && (!d || d.cid === s.cid)) {
            this.splitMode = false;
            const total = s.n + (d ? d.n : 0);
            const keepMin = (src !== a && this.mustKeep(src)) && src.filter(Boolean).length === 1 ? 1 : 0;
            const n = await UI.amount(this.scene, 'Split Stack', total - keepMin, { start: d ? d.n : Math.floor(s.n / 2), render: v => `${CREATURES[s.cid].name}\nLeft: ${total - v}   Right: ${v}`, ok: 'Split' });
            if (n > 0 || d) {
                if (total - n <= 0) { if (!this.mustKeep(src) || src.filter(Boolean).length > 1) src[si] = null; else { this.clear(); return; } }
                else src[si] = { cid: s.cid, n: total - n };
                a[i] = n > 0 ? { cid: s.cid, n } : null;
            }
        } else if (!d) {
            if (src !== a && this.mustKeep(src) && src.filter(Boolean).length === 1) { this.clear(); return; }
            a[i] = s; src[si] = null;
        } else if (d.cid === s.cid) {
            if (src !== a && this.mustKeep(src) && src.filter(Boolean).length === 1) { this.clear(); return; }
            d.n += s.n; src[si] = null;
        } else {
            a[i] = s; src[si] = d;
        }
        this.clear();
        this.opts.onChange && this.opts.onChange();
    }
    mustKeep(arr) { return this.opts.mustKeep ? this.opts.mustKeep(arr) : false; }
}
