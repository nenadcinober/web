'use strict';
// Sraz — a quiz-conquest board game: capture fields by answering questions,
// then clash with neighbours for their territory and topple their fortresses.
const W = 1024, H = 768;
const FONT = '"Rubik", "Segoe UI", Arial, sans-serif';
const LOGO_FONT = '"Pixelify Sans", monospace';
const SAVE_KEY = 'sraz.save.v1';

const PALETTE = [
    { c: 0xd8423a, css: '#ff6a5e', label: 'Crveni' },
    { c: 0x3a72e0, css: '#7aa8ff', label: 'Plavi' },
    { c: 0x34a84a, css: '#6ee07e', label: 'Zeleni' },
    { c: 0xe0b42a, css: '#ffd85a', label: 'Žuti' },
];
const NEUTRAL = 0x34406e;
const LEVELS = [
    { label: 'Lako', acc: 0.45, rel: 0.35, yr: 60, think: [2200, 4200] },
    { label: 'Srednje', acc: 0.65, rel: 0.18, yr: 25, think: [1600, 3400] },
    { label: 'Teško', acc: 0.86, rel: 0.07, yr: 8, think: [1100, 2600] },
];
const NAMES = ['Ana', 'Marko', 'Ivana', 'Luka', 'Petra', 'Tomislav', 'Maja', 'Josip', 'Lucija', 'Ivan', 'Nika', 'Filip'];
const CPU_NAMES = ['Kompjuter', 'Procesor', 'Disketa', 'Turbo XT', 'Amiga', 'Modem'];

// Hexagonal board of 19 towns, laid out roughly north (top) to south.
const TOWN_ROWS = [
    ['Čakovec', 'Koprivnica', 'Virovitica'],
    ['Krapina', 'Varaždin', 'Bjelovar', 'Osijek'],
    ['Rijeka', 'Karlovac', 'Zagreb', 'Požega', 'Vukovar'],
    ['Pula', 'Gospić', 'Sisak', 'Sl. Brod'],
    ['Zadar', 'Split', 'Dubrovnik'],
];
const HEX = 60, BX = 345, BY = 408;
const CASTLES = { 2: ['Čakovec', 'Dubrovnik'], 3: ['Čakovec', 'Vukovar', 'Zadar'], 4: ['Čakovec', 'Virovitica', 'Dubrovnik', 'Zadar'] };
const CAPTURE_VALUE = 200, CAPITAL_VALUE = 400, CASTLE_VALUE = 1000, CLASH_BONUS = 100, TOWERS = 3;
const MC_TIME = 20, EST_TIME = 25;

function loadSave() {
    try { return Object.assign({ best: 0, bestName: '' }, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) { return { best: 0, bestName: '' }; }
}
function writeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }

function shade(c, f) {
    const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
    return (m(r) << 16) | (m(g) << 8) | m(b);
}
function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function txt(scene, x, y, s, size, color = '#ffffff', extra = {}) {
    return scene.add.text(x, y, s, Object.assign({
        fontFamily: FONT, fontStyle: '500', fontSize: size + 'px', color, stroke: '#000000', strokeThickness: Math.max(2, Math.round(size / 8)),
    }, extra));
}

// A raised, DOS-style bevelled box.
function bevel(g, x, y, w, h, fill, depth = 3) {
    g.fillStyle(fill); g.fillRect(x, y, w, h);
    g.fillStyle(shade(fill, 0.45)); g.fillRect(x, y, w, depth); g.fillRect(x, y, depth, h);
    g.fillStyle(shade(fill, -0.55)); g.fillRect(x, y + h - depth, w, depth); g.fillRect(x + w - depth, y, depth, h);
}

function button(scene, x, y, w, h, label, fn, opts = {}) {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    const t = scene.add.text(0, 0, label, {
        fontFamily: FONT, fontStyle: '500', fontSize: (opts.size || 24) + 'px', color: opts.color || '#ffffff', align: 'center',
        stroke: '#000000', strokeThickness: 3, wordWrap: { width: w - 28 },
    }).setOrigin(0.5);
    c.add([g, t]);
    c.fill = opts.fill || 0x2448a8;
    c.hover = false;
    c.enabled = true;
    c.redraw = () => { g.clear(); bevel(g, -w / 2, -h / 2, w, h, c.hover && c.enabled ? shade(c.fill, 0.25) : c.fill); };
    c.setFill = col => { c.fill = col; c.redraw(); };
    c.label = t;
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerover', () => { c.hover = true; c.redraw(); });
    c.on('pointerout', () => { c.hover = false; c.redraw(); });
    c.on('pointerdown', () => { if (!c.enabled) return; Sound.init(); Sound.sfx('select'); fn(c); });
    c.redraw();
    if (opts.depth) c.setDepth(opts.depth);
    return c;
}

// Blue gradient with a faint scanline grid, like an early-90s VGA screen.
function backdrop(scene) {
    const g = scene.add.graphics();
    for (let i = 0; i < 48; i++) {
        g.fillStyle(Phaser.Display.Color.GetColor(8 + i * 0.3, 14 + i * 0.9, 60 + i * 1.6));
        g.fillRect(0, i * 16, W, 16);
    }
    g.lineStyle(1, 0x5a78d8, 0.08);
    for (let x = 0; x <= W; x += 32) g.lineBetween(x, 0, x, H);
    for (let y = 0; y <= H; y += 32) g.lineBetween(0, y, W, y);
    return g;
}

function hexPoints(x, y, s) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
        const a = Math.PI / 180 * (60 * i - 30);
        pts.push(new Phaser.Math.Vector2(x + s * Math.cos(a), y + s * Math.sin(a)));
    }
    return pts;
}

function logo(scene, x, y, size) {
    const letters = 'SRAZ'.split('');
    const step = size * 0.78;
    letters.forEach((l, i) => {
        const lx = x + (i - 1.5) * step;
        txt(scene, lx + 6, y + 6, l, size, '#000000', { strokeThickness: 0, fontFamily: LOGO_FONT, fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0.5);
        const t = txt(scene, lx, y, l, size, PALETTE[i].css, { strokeThickness: size / 9, fontStyle: 'bold', fontFamily: LOGO_FONT }).setOrigin(0.5);
        scene.tweens.add({ targets: t, y: y - 8, duration: 700, yoyo: true, repeat: -1, delay: i * 140, ease: 'Sine.inOut' });
    });
}

class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
        backdrop(this);
        const g = this.add.graphics();
        // Decorative ring of coloured hexes behind the logo.
        for (let i = 0; i < 14; i++) {
            const a = i / 14 * Math.PI * 2;
            const col = i % 3 === 0 ? PALETTE[i % 4].c : NEUTRAL;
            g.fillStyle(col, 0.55);
            g.fillPoints(hexPoints(W / 2 + Math.cos(a) * 380, 170 + Math.sin(a) * 120, 34), true);
        }
        logo(this, W / 2, 150, 150);
        txt(this, W / 2, 262, 'kviz osvajanja', 30, '#bfe0ff').setOrigin(0.5);

        const pg = this.add.graphics();
        bevel(pg, 132, 312, 760, 300, 0x14286a);
        const rules = [
            '1. OSVAJANJE — odaberi slobodan grad uz svoj teritorij i odgovori',
            '    na pitanje. Točan odgovor i grad je tvoj.',
            '2. SRAZ — napadni susjedni protivnički grad. Oba igrača odgovaraju',
            '    na isto pitanje. Ako su oba u pravu, odlučuje procjena broja.',
            '3. UTVRDA ima tri kule. Tko je sruši, preuzima sav teritorij.',
            '4. Nakon zadnjeg kruga pobjeđuje igrač s najviše bodova.',
        ];
        txt(this, 160, 330, rules.join('\n'), 21, '#e8f0ff', { lineSpacing: 12, strokeThickness: 3 });

        const s = loadSave();
        if (s.best) txt(this, W / 2, 586, `Rekord: ${fmt(s.best)} bodova — ${s.bestName}`, 20, '#ffd85a').setOrigin(0.5);

        const go = button(this, W / 2, 670, 320, 70, 'NOVA IGRA', () => this.scene.start('Setup'), { size: 36, fill: 0xb83a2a });
        this.tweens.add({ targets: go, scale: 1.05, yoyo: true, repeat: -1, duration: 600 });
        txt(this, W - 12, H - 10, 'kviz za 2–4 igrača · tipke 1–4 ili miš', 14, '#8aa0d8').setOrigin(1, 1);
        this.input.keyboard.on('keydown-ENTER', () => { Sound.init(); this.scene.start('Setup'); });
    }
}

class SetupScene extends Phaser.Scene {
    constructor() { super('Setup'); }
    create() {
        backdrop(this);
        logo(this, W / 2, 70, 80);
        txt(this, W / 2, 140, 'Tko igra?', 30, '#bfe0ff').setOrigin(0.5);
        if (!this.registry.get('slots')) {
            this.registry.set('slots', [
                { name: 'Ana', type: 'human', level: 1 },
                { name: 'Kompjuter', type: 'cpu', level: 1 },
                { name: 'Procesor', type: 'off', level: 1 },
                { name: 'Disketa', type: 'off', level: 1 },
            ]);
            this.registry.set('rounds', 4);
        }
        this.slots = this.registry.get('slots');
        this.editing = -1;
        this.rows = [];
        this.slots.forEach((s, i) => this.buildRow(i, 210 + i * 92));

        const rg = this.add.graphics();
        bevel(rg, 162, 590, 700, 64, 0x14286a);
        txt(this, 190, 622, 'Krugova srazova:', 24, '#e8f0ff').setOrigin(0, 0.5);
        this.roundBtns = [3, 4, 5, 6].map((n, i) => button(this, 520 + i * 90, 622, 76, 46, String(n), () => {
            this.registry.set('rounds', n); this.refresh();
        }, { size: 24 }));

        this.startBtn = button(this, W / 2, 712, 300, 64, 'KRENI!', () => this.start(), { size: 34, fill: 0xb83a2a });
        this.warn = txt(this, W / 2, 750, '', 16, '#ffb0a0').setOrigin(0.5);
        button(this, 90, 712, 130, 50, '← Natrag', () => this.scene.start('Title'), { size: 20 });

        this.input.keyboard.on('keydown', e => this.onKey(e));
        this.input.on('pointerdown', (p, over) => { if (!over.length) this.stopEdit(); });
        this.refresh();
    }
    buildRow(i, y) {
        const g = this.add.graphics();
        bevel(g, 162, y - 38, 700, 76, 0x14286a);
        g.fillStyle(PALETTE[i].c); g.fillPoints(hexPoints(208, y, 28), true);
        g.lineStyle(3, shade(PALETTE[i].c, -0.5)); g.strokePoints(hexPoints(208, y, 28), true);
        const name = button(this, 360, y, 230, 52, '', () => this.startEdit(i), { size: 24, fill: 0x0c1840 });
        const type = button(this, 560, y, 150, 52, '', () => {
            const order = ['human', 'cpu', 'off'];
            const s = this.slots[i];
            s.type = order[(order.indexOf(s.type) + 1) % 3];
            if (s.type === 'off' && i < 2) s.type = 'human';
            if (s.type === 'cpu' && NAMES.includes(s.name)) s.name = CPU_NAMES[i];
            if (s.type === 'human' && CPU_NAMES.includes(s.name)) s.name = NAMES[i];
            this.stopEdit(); this.refresh();
        }, { size: 22 });
        const level = button(this, 745, y, 170, 52, '', () => {
            const s = this.slots[i]; s.level = (s.level + 1) % 3; this.refresh();
        }, { size: 22 });
        this.rows.push({ name, type, level, g });
    }
    startEdit(i) { if (this.slots[i].type === 'off') return; this.editing = i; this.refresh(); }
    stopEdit() { if (this.editing < 0) return; const s = this.slots[this.editing]; if (!s.name.trim()) s.name = PALETTE[this.editing].label; this.editing = -1; this.refresh(); }
    onKey(e) {
        if (this.editing < 0) { if (e.key === 'Enter') this.start(); return; }
        const s = this.slots[this.editing];
        if (e.key === 'Enter' || e.key === 'Escape') this.stopEdit();
        else if (e.key === 'Backspace') s.name = s.name.slice(0, -1);
        else if (e.key.length === 1 && s.name.length < 11 && /[\p{L}\d .\-]/u.test(e.key)) s.name += e.key;
        this.refresh();
    }
    refresh() {
        this.slots.forEach((s, i) => {
            const r = this.rows[i];
            const off = s.type === 'off';
            r.name.label.setText(off ? '—' : s.name + (this.editing === i ? '_' : ''));
            r.name.setFill(this.editing === i ? 0x2a3f8a : 0x0c1840);
            r.type.label.setText({ human: 'Čovjek', cpu: 'Računalo', off: 'Isključen' }[s.type]);
            r.type.setFill(off ? 0x303850 : s.type === 'cpu' ? 0x6a3aa8 : 0x2448a8);
            r.level.setVisible(s.type === 'cpu');
            r.level.label.setText(LEVELS[s.level].label);
            r.g.setAlpha(off ? 0.4 : 1);
        });
        const rounds = this.registry.get('rounds');
        this.roundBtns.forEach((b, i) => b.setFill([3, 4, 5, 6][i] === rounds ? 0xb83a2a : 0x2448a8));
        const active = this.slots.filter(s => s.type !== 'off').length;
        this.warn.setText(active < 2 ? 'Potrebna su barem dva igrača.' : 'Klikni ime da ga promijeniš.');
    }
    start() {
        this.stopEdit();
        const players = this.slots.map((s, i) => ({ ...s, slot: i })).filter(s => s.type !== 'off');
        if (players.length < 2) return;
        this.scene.start('Game', { players, rounds: this.registry.get('rounds') });
    }
}

class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }
    init(data) {
        this.players = data.players.map((p, i) => ({
            id: i, name: p.name, type: p.type, level: p.level, color: PALETTE[p.slot], alive: true,
        }));
        this.rounds = data.rounds;
        this.qDeck = []; this.eDeck = [];
        this.keyHandler = null; this.clickHandler = null;
        this.dead = false; this.current = null; this.allowed = null;
    }
    create() {
        backdrop(this);
        this.buildFields();
        this.boardG = this.add.graphics();
        this.hlG = this.add.graphics().setDepth(5);
        this.tweens.add({ targets: this.hlG, alpha: 0.35, duration: 450, yoyo: true, repeat: -1 });
        this.fields.forEach(f => {
            f.nameT = txt(this, f.x, f.y - 14, f.name, 16, '#ffffff', { strokeThickness: 4 }).setOrigin(0.5).setDepth(3);
            f.valT = txt(this, f.x, f.y + 12, '', 18, '#ffe9a0', { strokeThickness: 4 }).setOrigin(0.5).setDepth(3);
        });

        const hg = this.add.graphics();
        bevel(hg, 0, 0, W, 64, 0x14286a);
        this.add.text(18, 32, 'SRAZ', { fontFamily: LOGO_FONT, fontSize: '40px', color: '#ffd85a', stroke: '#8a1a10', strokeThickness: 6, fontStyle: 'bold' }).setOrigin(0, 0.5);
        this.phaseT = txt(this, 150, 32, '', 24, '#bfe0ff').setOrigin(0, 0.5);
        this.roundT = txt(this, 676, 32, '', 22, '#ffffff').setOrigin(1, 0.5);
        button(this, 960, 32, 100, 42, 'Izlaz', () => this.scene.start('Title'), { size: 18, fill: 0x58202a });

        const mg = this.add.graphics();
        bevel(mg, 0, 704, W, 64, 0x0c1840);
        this.msgT = txt(this, W / 2, 736, '', 22, '#ffffff', { align: 'center', wordWrap: { width: W - 40 } }).setOrigin(0.5);

        this.panel = this.add.container(0, 0);
        this.input.keyboard.on('keydown', e => { if (this.keyHandler) this.keyHandler(e); });
        this.input.on('pointerdown', p => {
            if (!this.clickHandler) return;
            const f = this.fieldAt(p.x, p.y);
            if (f) this.clickHandler(f);
        });
        this.input.on('pointermove', p => {
            const f = this.clickHandler && this.fieldAt(p.x, p.y);
            this.input.setDefaultCursor(f && this.allowed && this.allowed.includes(f) ? 'pointer' : 'default');
        });
        this.events.once('shutdown', () => { this.dead = true; this.input.setDefaultCursor('default'); });

        this.redraw();
        this.run().catch(e => { if (!this.dead) console.error(e); });
    }

    buildFields() {
        this.fields = [];
        TOWN_ROWS.forEach((row, ri) => {
            const r = ri - 2;
            const qMin = Math.max(-2, -2 - r);
            row.forEach((name, i) => {
                const q = qMin + i;
                this.fields.push({
                    id: this.fields.length, name, q, r,
                    x: BX + HEX * Math.sqrt(3) * (q + r / 2), y: BY + HEX * 1.5 * r,
                    owner: -1, value: 0, castle: false, towers: 0,
                });
            });
        });
        this.fields.forEach(f => {
            f.adj = this.fields.filter(o => o !== f && (Math.abs(o.q - f.q) + Math.abs(o.r - f.r) + Math.abs(o.q + o.r - f.q - f.r)) === 2);
        });
        const castles = shuffle(CASTLES[this.players.length].slice());
        this.players.forEach((p, i) => {
            const f = this.fields.find(x => x.name === castles[i]);
            Object.assign(f, { owner: p.id, value: CASTLE_VALUE, castle: true, towers: TOWERS });
        });
    }
    fieldAt(x, y) {
        let best = null, bd = HEX * 0.9;
        this.fields.forEach(f => { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } });
        return best;
    }
    score(p) { return this.fields.filter(f => f.owner === p.id).reduce((s, f) => s + f.value, 0); }

    redraw() {
        const g = this.boardG;
        g.clear();
        this.fields.forEach(f => {
            const col = f.owner >= 0 ? this.players[f.owner].color.c : NEUTRAL;
            g.fillStyle(0x000000, 0.35); g.fillPoints(hexPoints(f.x + 4, f.y + 5, HEX - 2), true);
            g.fillStyle(col); g.fillPoints(hexPoints(f.x, f.y, HEX - 2), true);
            g.fillStyle(shade(col, 0.18)); g.fillPoints(hexPoints(f.x, f.y - 3, HEX - 12), true);
            g.lineStyle(3, shade(col, -0.55)); g.strokePoints(hexPoints(f.x, f.y, HEX - 2), true);
            if (f.castle) this.drawCastle(g, f.x, f.y + 34, f.towers, col);
            f.valT.setText(f.owner >= 0 ? String(f.value) : '?');
            f.valT.setY(f.castle ? f.y + 6 : f.y + 12);
            f.nameT.setY(f.castle ? f.y - 22 : f.y - 14);
        });
        this.drawPanel();
    }
    drawCastle(g, x, y, towers, col) {
        g.fillStyle(0x000000, 0.5); g.fillRect(x - 25, y - 9, 50, 14);
        for (let i = 0; i < TOWERS; i++) {
            const tx = x - 18 + i * 18;
            const up = i < towers;
            g.fillStyle(up ? 0xe8e0c8 : 0x4a4a4a);
            g.fillRect(tx - 6, y - (up ? 14 : 4), 12, up ? 18 : 8);
            if (up) { g.fillRect(tx - 7, y - 18, 4, 5); g.fillRect(tx - 2, y - 18, 4, 5); g.fillRect(tx + 3, y - 18, 4, 5); }
        }
    }
    drawPanel() {
        this.panel.removeAll(true);
        const x = 690, w = 318;
        const lead = Math.max(...this.players.map(p => this.score(p)));
        this.players.forEach((p, i) => {
            const y = 82 + i * 150;
            const g = this.add.graphics();
            const active = this.current === p;
            bevel(g, x, y, w, 136, active ? 0x2a3f8a : 0x14286a);
            if (active) { g.lineStyle(3, 0xffffff, 0.9); g.strokeRect(x - 2, y - 2, w + 4, 140); }
            g.fillStyle(p.alive ? p.color.c : 0x404040); g.fillPoints(hexPoints(x + 36, y + 40, 24), true);
            g.lineStyle(2, 0x000000); g.strokePoints(hexPoints(x + 36, y + 40, 24), true);
            const fields = this.fields.filter(f => f.owner === p.id);
            const castle = fields.find(f => f.castle);
            this.panel.add(g);
            const sc = this.score(p);
            this.panel.add(txt(this, x + 72, y + 22, p.name, 26, p.alive ? p.color.css : '#808080'));
            this.panel.add(txt(this, x + 72, y + 56, p.type === 'cpu' ? `računalo · ${LEVELS[p.level].label.toLowerCase()}` : 'čovjek', 16, '#a8b8e8'));
            this.panel.add(txt(this, x + 20, y + 86, `${fmt(sc)} bod.`, 26, sc === lead && sc > 0 ? '#ffd85a' : '#ffffff'));
            this.panel.add(txt(this, x + w - 16, y + 92, p.alive ? `gradova: ${fields.length}\nkula: ${castle ? castle.towers : 0}` : 'ISPAO', 16, p.alive ? '#e8f0ff' : '#ff8070', { align: 'right' }).setOrigin(1, 0));
        });
    }

    say(s) { this.msgT.setText(s); }
    wait(ms) {
        return new Promise((res, rej) => this.time.delayedCall(ms, () => this.dead ? rej(new Error('scene closed')) : res()));
    }
    nextQ() {
        if (!this.qDeck.length) this.qDeck = shuffle(QUESTIONS.slice());
        const [k, q, a] = this.qDeck.pop();
        const order = shuffle([0, 1, 2, 3]);
        return { k, q, answers: order.map(i => a[i]), correct: order.indexOf(0) };
    }
    nextE() {
        if (!this.eDeck.length) this.eDeck = shuffle(ESTIMATES.slice());
        const [k, q, v, u] = this.eDeck.pop();
        return { k, q, v, u };
    }

    async banner(text, color = '#ffd85a', ms = 1300) {
        const t = txt(this, BX, BY, text, 64, color, { strokeThickness: 8, fontStyle: 'bold', align: 'center' }).setOrigin(0.5).setDepth(50).setScale(0.3);
        this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.out' });
        await this.wait(ms);
        this.tweens.add({ targets: t, alpha: 0, duration: 200, onComplete: () => t.destroy() });
    }
    flash(f, col = 0xffffff) {
        const g = this.add.graphics().setDepth(4);
        g.fillStyle(col, 0.8); g.fillPoints(hexPoints(f.x, f.y, HEX - 2), true);
        this.tweens.add({ targets: g, alpha: 0, duration: 700, onComplete: () => g.destroy() });
    }

    async run() {
        await this.wait(300);
        this.phaseT.setText('OSVAJANJE');
        this.say('Svaki igrač ima utvrdu s tri kule. Osvojite slobodne gradove!');
        await this.banner('OSVAJANJE');
        let turn = 0;
        while (this.fields.some(f => f.owner < 0)) {
            const p = this.players[turn % this.players.length];
            turn++;
            this.current = p;
            this.roundT.setText(`slobodnih gradova: ${this.fields.filter(f => f.owner < 0).length}`);
            this.redraw();
            const free = this.fields.filter(f => f.owner < 0);
            const near = free.filter(f => f.adj.some(a => a.owner === p.id));
            const allowed = near.length ? near : free;
            const f = await this.pickField(p, allowed, `${p.name}, odaberi slobodan grad.`);
            const [ok] = await this.askMC(this.nextQ(), [p], `${p.name} osvaja grad ${f.name}`);
            if (ok) {
                f.owner = p.id; f.value = f.name === 'Zagreb' ? CAPITAL_VALUE : CAPTURE_VALUE;
                Sound.sfx('capture'); this.flash(f);
                this.say(`${p.name} osvaja grad ${f.name}!`);
            } else {
                this.say(`${f.name} ostaje slobodan.`);
            }
            this.redraw();
            await this.wait(900);
        }

        this.phaseT.setText('SRAZ');
        this.say('Svi su gradovi podijeljeni. Počinju srazovi!');
        await this.banner('SRAZ!', '#ff6a5e');
        for (let round = 1; round <= this.rounds; round++) {
            for (const p of this.players) {
                if (this.players.filter(x => x.alive).length < 2) break;
                if (!p.alive) continue;
                this.current = p;
                this.roundT.setText(`krug ${round} / ${this.rounds}`);
                this.redraw();
                const targets = this.fields.filter(f => f.owner >= 0 && f.owner !== p.id && f.adj.some(a => a.owner === p.id));
                if (!targets.length) { this.say(`${p.name} nema koga napasti.`); await this.wait(1200); continue; }
                const f = await this.pickField(p, targets, `${p.name}, odaberi protivnički grad za napad.`);
                await this.duel(p, this.players[f.owner], f);
                this.redraw();
                await this.wait(900);
            }
        }
        this.current = null;
        this.redraw();
        await this.banner('KRAJ!');
        const results = this.players.map(p => ({ name: p.name, css: p.color.css, color: p.color.c, score: this.score(p), alive: p.alive, human: p.type === 'human' }))
            .sort((a, b) => b.score - a.score);
        this.scene.start('End', { results });
    }

    async duel(att, def, f) {
        Sound.sfx('clash');
        this.say(`${att.name} napada grad ${f.name} (${def.name})!`);
        await this.banner(`${att.name} ⚔ ${def.name}`, '#ffffff', 1100);
        const [a, d] = await this.askMC(this.nextQ(), [att, def], `SRAZ za ${f.name}: ${att.name} protiv ${def.name}`);
        let attWins;
        if (!a) attWins = false;
        else if (!d) attWins = true;
        else {
            this.say('Oba odgovora su točna — odlučuje procjena!');
            await this.wait(1100);
            const e = this.nextE();
            const [ga, gd] = await this.askEst(e, [att, def]);
            const da = ga == null ? Infinity : Math.abs(ga - e.v);
            const dd = gd == null ? Infinity : Math.abs(gd - e.v);
            attWins = da < dd;
        }
        if (!attWins) {
            if (d) f.value += CLASH_BONUS;
            Sound.sfx('hold'); this.flash(f, def.color.c);
            this.say(d ? `${def.name} brani grad ${f.name}! Vrijednost raste na ${f.value}.` : `${def.name} zadržava grad ${f.name}.`);
            return;
        }
        if (f.castle && f.towers > 1) {
            f.towers--;
            Sound.sfx('tower'); this.flash(f, 0xff4020);
            this.say(`${att.name} ruši kulu! Utvrdi igrača ${def.name} ostalo je kula: ${f.towers}.`);
            return;
        }
        if (f.castle) {
            f.towers = 0; f.castle = false;
            this.fields.forEach(x => { if (x.owner === def.id) { x.owner = att.id; this.flash(x, att.color.c); } });
            def.alive = false;
            Sound.sfx('capture');
            this.say(`Utvrda je pala! ${att.name} preuzima cijeli teritorij igrača ${def.name}.`);
            this.redraw();
            await this.banner(`${def.name} ispada!`, '#ff6a5e', 1500);
            return;
        }
        f.owner = att.id; f.value += CLASH_BONUS;
        Sound.sfx('capture'); this.flash(f);
        this.say(`${att.name} osvaja grad ${f.name}!`);
    }

    pickField(p, allowed, prompt) {
        this.say(prompt);
        this.allowed = allowed;
        const g = this.hlG;
        g.clear();
        allowed.forEach(f => { g.lineStyle(6, 0xffffff); g.strokePoints(hexPoints(f.x, f.y, HEX - 6), true); });
        const done = f => { this.allowed = null; this.clickHandler = null; g.clear(); this.input.setDefaultCursor('default'); return f; };
        if (p.type === 'cpu') {
            return this.wait(rand(700, 1300)).then(() => done(this.cpuPick(p, allowed)));
        }
        return new Promise(res => {
            this.clickHandler = f => { if (allowed.includes(f)) { Sound.sfx('select'); res(done(f)); } };
        });
    }
    cpuPick(p, allowed) {
        const lead = this.players.filter(o => o !== p && o.alive).sort((a, b) => this.score(b) - this.score(a))[0];
        let best = null, bs = -Infinity;
        allowed.forEach(f => {
            let s = Math.random() * 120;
            if (f.owner < 0) {
                if (f.name === 'Zagreb') s += 300;
                s += f.adj.filter(a => a.owner < 0).length * 15;
            } else {
                s += f.value * 0.3;
                if (f.castle) s += f.towers === 1 ? 600 : 120;
                if (lead && f.owner === lead.id) s += 80;
            }
            if (s > bs) { bs = s; best = f; }
        });
        return best;
    }

    // Shared overlay: dark veil + panel + header and a timer bar. Returns the container and a timer helper.
    overlay(title, cat) {
        const c = this.add.container(0, 0).setDepth(100);
        const g = this.add.graphics();
        g.fillStyle(0x000010, 0.7); g.fillRect(0, 0, W, H);
        bevel(g, 40, 90, W - 80, 600, 0x1a2e78, 4);
        bevel(g, 56, 106, W - 112, 46, 0x0c1840);
        c.add(g);
        c.add(txt(this, 74, 129, cat.toUpperCase(), 20, '#ffd85a').setOrigin(0, 0.5));
        c.add(txt(this, W - 74, 129, title, 20, '#ffffff').setOrigin(1, 0.5));
        const bar = this.add.graphics();
        c.add(bar);
        c.who = txt(this, W / 2, 646, '', 26, '#ffffff').setOrigin(0.5);
        c.add(c.who);
        c.bar = bar;
        return c;
    }
    // Wait for one player's answer: humans via keyHandler/buttons, CPU after a "thinking" delay.
    // Resolves to the answer, or null when the time runs out.
    collect(ov, p, seconds, human, cpu) {
        return new Promise(resolve => {
            let left = seconds * 1000, last = Math.ceil(seconds);
            let finished = false;
            const finish = v => {
                if (finished) return; finished = true;
                ev.remove(); this.keyHandler = null; ov.answer = null;
                resolve(v);
            };
            const ev = this.time.addEvent({
                delay: 50, loop: true, callback: () => {
                    left -= 50;
                    const g = ov.bar; g.clear();
                    g.fillStyle(0x000000, 0.6); g.fillRect(80, 670, W - 160, 10);
                    g.fillStyle(left < 5000 ? 0xff5040 : 0x50e070); g.fillRect(80, 670, (W - 160) * Math.max(0, left) / (seconds * 1000), 10);
                    const sec = Math.ceil(left / 1000);
                    if (sec < last) { last = sec; if (sec <= 5 && sec > 0) Sound.sfx('tick'); }
                    if (left <= 0) finish(null);
                },
            });
            if (p.type === 'cpu') {
                const lv = LEVELS[p.level];
                this.time.delayedCall(rand(lv.think[0], lv.think[1]), () => finish(cpu()));
            } else {
                ov.answer = finish;
                human(finish);
            }
        });
    }

    async askMC(q, answerers, title) {
        const ov = this.overlay(title, q.k);
        ov.add(txt(this, W / 2, 230, q.q, 32, '#ffffff', { align: 'center', wordWrap: { width: 840 }, strokeThickness: 5 }).setOrigin(0.5));
        const letters = ['A', 'B', 'C', 'D'];
        const btns = q.answers.map((a, i) => {
            const b = button(this, 280 + (i % 2) * 464, 380 + Math.floor(i / 2) * 110, 440, 92, '', () => { if (ov.answer) ov.answer(i); }, { size: 24 });
            b.label.setText(a);
            const l = txt(this, -200, 0, letters[i], 26, '#ffd85a').setOrigin(0.5);
            b.add(l);
            ov.add(b);
            return b;
        });
        const picks = [];
        for (const p of answerers) {
            ov.who.setText(p.type === 'cpu' ? `${p.name} razmišlja…` : `Odgovara: ${p.name}  (tipke 1–4 ili A–D)`).setColor(p.color.css);
            btns.forEach(b => b.setFill(0x2448a8));
            const v = await this.collect(ov, p, MC_TIME, finish => {
                this.keyHandler = e => {
                    const k = e.key.toLowerCase();
                    const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
                    if (i >= 0) { Sound.sfx('select'); finish(i); }
                };
            }, () => Math.random() < LEVELS[p.level].acc ? q.correct : pick([0, 1, 2, 3].filter(i => i !== q.correct)));
            picks.push(v);
            if (v != null) btns[v].setFill(p.color.c);
            ov.who.setText(v == null ? `${p.name}: isteklo vrijeme!` : `${p.name}: odgovor predan.`);
            await this.wait(answerers.length > 1 ? 650 : 350);
        }
        // Reveal.
        ov.bar.clear();
        btns.forEach((b, i) => { b.enabled = false; b.setFill(i === q.correct ? 0x2a9a40 : 0x2a3050); });
        answerers.forEach((p, n) => {
            const v = picks[n];
            if (v == null) return;
            const b = btns[v];
            const tag = this.add.graphics();
            const tx = 140 - n * 52;
            tag.fillStyle(p.color.c); tag.fillRoundedRect(tx, -20, 44, 40, 6);
            tag.lineStyle(2, 0x000000); tag.strokeRoundedRect(tx, -20, 44, 40, 6);
            b.add(tag);
            b.add(txt(this, tx + 22, 0, p.name[0].toUpperCase(), 24, '#ffffff').setOrigin(0.5));
            if (v !== q.correct) b.setFill(0x8a2a2a);
        });
        const res = picks.map(v => v === q.correct);
        ov.who.setColor('#ffffff').setText(answerers.map((p, i) => `${p.name}: ${res[i] ? 'TOČNO' : 'NETOČNO'}`).join('     '));
        Sound.sfx(res[0] ? 'right' : 'wrong');
        await this.waitOrClick(2400);
        ov.destroy();
        return res;
    }

    async askEst(e, answerers) {
        const ov = this.overlay('PROCJENA — bliži broj pobjeđuje', e.k);
        ov.add(txt(this, W / 2, 210, e.q, 30, '#ffffff', { align: 'center', wordWrap: { width: 840 }, strokeThickness: 5 }).setOrigin(0.5));
        const dg = this.add.graphics();
        bevel(dg, 312, 270, 400, 64, 0x050a20);
        ov.add(dg);
        const disp = txt(this, W / 2, 302, '', 40, '#50ff70').setOrigin(0.5);
        ov.add(disp);
        let val = '';
        const show = (hidden) => disp.setText((hidden ? '•'.repeat(val.length) : fmt(val)) + (e.u ? ` ${e.u}` : ''));
        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'OK'];
        let press = null;
        keys.forEach((k, i) => {
            const b = button(this, 392 + (i % 3) * 120, 380 + Math.floor(i / 3) * 62, 108, 54, k, () => press && press(k), { size: 26, fill: k === 'OK' ? 0x2a8a40 : 0x2448a8 });
            ov.add(b);
        });
        const guesses = [];
        for (const p of answerers) {
            val = ''; show(false);
            ov.who.setText(p.type === 'cpu' ? `${p.name} procjenjuje…` : `Upisuje: ${p.name}  (brojke, Enter)`).setColor(p.color.css);
            const v = await this.collect(ov, p, EST_TIME, finish => {
                press = k => {
                    if (k === 'OK') { if (val) finish(parseInt(val, 10)); }
                    else if (k === '←') val = val.slice(0, -1);
                    else if (val.length < 7) val = (val + k).replace(/^0+(?=\d)/, '');
                    show(false);
                };
                this.keyHandler = ev => {
                    if (/^[0-9]$/.test(ev.key)) press(ev.key);
                    else if (ev.key === 'Backspace') press('←');
                    else if (ev.key === 'Enter') press('OK');
                };
            }, () => this.cpuGuess(e, p));
            press = null;
            guesses.push(v);
            if (v != null && p.type === 'cpu') val = String(v);
            show(answerers.length > 1);
            ov.who.setText(v == null ? `${p.name}: isteklo vrijeme!` : `${p.name}: broj upisan.`);
            await this.wait(700);
        }
        ov.bar.clear();
        disp.setText(`${fmt(e.v)}${e.u ? ' ' + e.u : ''}`).setColor('#ffd85a');
        const diffs = guesses.map(g => g == null ? Infinity : Math.abs(g - e.v));
        const lines = answerers.map((p, i) => guesses[i] == null ? `${p.name}: —` : `${p.name}: ${fmt(guesses[i])} (razlika ${fmt(diffs[i])})`);
        ov.who.setColor('#ffffff').setText(lines.join('     '));
        Sound.sfx(diffs[0] < diffs[1] ? 'right' : 'wrong');
        await this.waitOrClick(3000);
        ov.destroy();
        return guesses;
    }
    cpuGuess(e, p) {
        const lv = LEVELS[p.level];
        const yearLike = !e.u && e.v > 400 && e.v < 2100 && /godin/.test(e.q);
        const g = yearLike ? e.v + gauss() * lv.yr : e.v * (1 + gauss() * lv.rel);
        return Math.max(0, Math.round(g));
    }
    waitOrClick(ms) {
        return new Promise(res => {
            let done = false;
            const fin = () => { if (done) return; done = true; this.keyHandler = null; this.input.off('pointerdown', fin); res(); };
            this.time.delayedCall(250, () => { if (!done) { this.input.on('pointerdown', fin); this.keyHandler = fin; } });
            this.time.delayedCall(ms, fin);
        });
    }
}

class EndScene extends Phaser.Scene {
    constructor() { super('End'); }
    create(data) {
        backdrop(this);
        const res = data.results;
        const win = res[0];
        Sound.sfx('win');
        logo(this, W / 2, 80, 90);
        txt(this, W / 2, 180, `Pobjednik: ${win.name}!`, 52, win.css, { strokeThickness: 8 }).setOrigin(0.5);
        const g = this.add.graphics();
        res.forEach((r, i) => {
            const y = 260 + i * 86;
            bevel(g, 212, y, 600, 72, i === 0 ? 0x2a3f8a : 0x14286a);
            g.fillStyle(r.color); g.fillPoints(hexPoints(262, y + 36, 24), true);
            txt(this, 300, y + 36, `${i + 1}. ${r.name}`, 30, r.css).setOrigin(0, 0.5);
            txt(this, 790, y + 36, `${fmt(r.score)} bod.`, 30, '#ffffff').setOrigin(1, 0.5);
        });
        const s = loadSave();
        const bestHuman = res.find(r => r.human);
        if (bestHuman && bestHuman.score > s.best) {
            writeSave({ best: bestHuman.score, bestName: bestHuman.name });
            txt(this, W / 2, 620, `Novi rekord: ${fmt(bestHuman.score)} bodova!`, 26, '#ffd85a').setOrigin(0.5);
        }
        button(this, W / 2 - 170, 700, 300, 64, 'IGRAJ PONOVO', () => this.scene.start('Setup'), { size: 28, fill: 0xb83a2a });
        button(this, W / 2 + 170, 700, 300, 64, 'NASLOVNICA', () => this.scene.start('Title'), { size: 28 });
    }
}

const game = new Phaser.Game({
    type: Phaser.AUTO,
    width: W, height: H,
    parent: 'game-container',
    backgroundColor: '#08103a',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [TitleScene, SetupScene, GameScene, EndScene],
});
// Make sure the font is ready before the first scene draws text.
if (document.fonts && document.fonts.load) {
    Promise.all(['500 24px "Rubik"', 'bold 24px "Rubik"', 'bold 24px "Pixelify Sans"'].map(f => document.fonts.load(f, 'AaČčĆćŽžŠšĐđ'))).then(() => game.scene.getScenes(true).forEach(s => s.scene.restart()));
}
