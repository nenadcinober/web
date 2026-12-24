// Small persistent settings (high score, mute). Storage can be missing or throw in private
// windows, so every access falls back to the default.
const Save = {
    get(k, d) { try { const v = localStorage.getItem('dupliZmaj2.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dupliZmaj2.' + k, JSON.stringify(v)); } catch (e) { /* not persisted */ } },
};
const toggleMute = () => Save.set('muted', Sound.toggleMute());

// Records the best score of a finished run; returns true when it beat the stored record.
// Each player's score gets its own chance at the online boards, best first.
function submitScores(scores) {
    if (!window.Leaderboard) return;
    (async () => {
        for (const score of [...scores].sort((a, b) => b - a)) await Leaderboard.gameOver({ game: 'double-dragon2', score });
    })();
}

function recordScore(scores) {
    const best = Math.max(0, ...scores), prev = Save.get('hiscore', 0);
    if (best <= prev) return false;
    Save.set('hiscore', best);
    return true;
}

// Croatian plural for the hit counter: 2-4 udarca, 5+ udaraca (but 12-14 udaraca).
const COMBO_MS = 1200;   // hits closer together than this count as one chain
const udarca = n => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'UDARCA' : 'UDARACA';

function startAudioOnInput(scene, onReady) {
    const go = () => { const first = !Sound.ready; Sound.init(); if (first && onReady) onReady(); };
    scene.input.keyboard.on('keydown', go);
    scene.input.on('pointerdown', go);
    if (scene.input.gamepad) scene.input.gamepad.on('down', go);
}

// ================================================================================================
class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        Sound.setMuted(Save.get('muted', false));
        const face = '12px ' + FONT;
        const fontReady = document.fonts ? Promise.all([document.fonts.load(face, 'ABC'), document.fonts.load(face, 'ČĆŽŠĐ')]) : Promise.resolve();
        // a font that fails to arrive must not keep the game from starting
        Promise.race([fontReady.catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => {
            Sprites.buildProps(this); Ui.build(this);
            this.scene.start('Title');
        });
    }
}

// ================================================================================================
class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
        setupCamera(this);
        // the street of the first mission, drifting by; the mission then finds it already painted
        this.scenery = new Scenery(this, STAGES[0].place, STAGES[0].width);
        this.add.rectangle(0, 0, GAME_W, GAME_H, 0x2a1030, 0.16).setOrigin(0).setScrollFactor(0).setDepth(3000);

        Ui.title(this, 24, 0.86);
        const dragon = Ui.pic(this, 'zmaj', GAME_W / 2, 68).setScale(0.86 / RES).setDepth(5001);
        this.tweens.add({ targets: dragon, y: 66.4, scaleX: 0.88 / RES, yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.inOut' });
        txt(this, GAME_W / 2, 108, 'OSVETA GRUNTOVČANA', 10, Ui.GOLD).setOrigin(0.5);

        this.heroes = ['dudek', 'regica'].map((who, i) => {
            const x = i ? GAME_W - 40 : 40;
            this.add.image(x, 226, 'blob').setScale(1.7 / RES).setScrollFactor(0).setDepth(3400);
            return Sprites.person(this, x, 226, who, 'idle:0', 1.6).setFlipX(i > 0).setScrollFactor(0).setDepth(3500);
        });

        this.sel = 0; this.lit = -1; this.started = false;
        const mid = GAME_W / 2, small = (y, s, c = Ui.BROWN, size = 5.4) => txt(this, mid, y, s, size, c, null).setOrigin(0.5);
        Ui.board(this, mid, 172, 172, 116);
        this.items = [txt(this, mid, 129, '1 IGRAČ', 10).setOrigin(0.5), txt(this, mid, 142, '2 IGRAČA', 10).setOrigin(0.5)];
        this.cursor = this.add.image(0, 0, 'bat').setScale(1 / RES).setScrollFactor(0).setDepth(5001);
        this.prompt = txt(this, mid, 157, 'PRITISNI START', 8, '#e8322a', '#fff6dc').setOrigin(0.5);
        small(170, 'HODANJE WASD/STRELICE   UDARAC J/Z');
        small(178, 'NOGA K/X   SKOK L/C/RAZMAK');
        small(186, '2. IGRAČ: STRELICE + NUM 1/2/3, ULAZ NUM 0');
        small(194, 'M ZVUK   P PAUZA');
        const hi = Save.get('hiscore', 0);
        if (hi > 0) small(205, 'REKORD ' + String(hi).padStart(6, '0'), '#b01c1c', 7);
        small(215, 'NEKOMERCIJALNI FAN HOMMAGE', '#9a7050', 4.6);

        this.ctrls = [new Controller(this, 0, 'solo'), new Controller(this, 1, 'p2')];
        startAudioOnInput(this, () => Sound.music('title'));
        if (Sound.ready) Sound.music('title');
        this.input.keyboard.on('keydown-M', toggleMute);
        this.input.keyboard.on('keydown-ONE', () => this.begin(0));
        this.input.keyboard.on('keydown-TWO', () => this.begin(1));
        this.input.on('pointerdown', () => { if (!document.body.classList.contains('touch')) this.begin(this.sel); });
    }
    update(time, delta) {
        const pan = (STAGES[0].width - GAME_W) / 2;
        this.cameras.main.scrollX = pan - Math.cos(this.time.now / 60000) * pan;
        this.scenery.update(delta);
        this.heroes.forEach((s, i) => Sprites.show(s, Poses.cycle('idle', time + i * 270)));
        let go = false;
        for (const c of this.ctrls) {
            c.update();
            if (c.pressed.start || c.pressed.punch || c.pressed.jump) go = true;
        }
        const nav = this.ctrls[0];
        if (nav.pressed.up || nav.pressed.down) { this.sel ^= 1; Sound.play('select'); }
        if (this.lit !== this.sel) { this.lit = this.sel; this.items.forEach((t, i) => t.setColor(i === this.sel ? Ui.GOLD : '#d8c4a4')); }
        this.cursor.setPosition(GAME_W / 2 - 46 + Math.sin(time / 160), this.items[this.sel].y);
        this.prompt.setVisible(Math.floor(this.time.now / 450) % 2 === 0);
        if (go) this.begin(this.sel);
    }
    begin(sel) {
        if (this.started) return;
        this.started = true;
        Sound.init(); Sound.play('select');
        if (window.Leaderboard) Leaderboard.start('double-dragon2');
        const players = [{ char: 'dudek', lives: 2, score: 0, out: false }];
        if (sel === 1) players.push({ char: 'regica', lives: 2, score: 0, out: false });
        this.scene.start('Story', { stage: 0, players, twoP: sel === 1 });
    }
}

// ================================================================================================
class StoryScene extends Phaser.Scene {
    constructor() { super('Story'); }
    create(data) {
        this.data0 = data; this.done = false; this.t0 = undefined; this.t = 0;
        setupCamera(this);
        this.scenery = new Scenery(this, STAGES[0].place, STAGES[0].width);
        // ŠVERCER makes off with the cow, and her owners are not far behind
        this.shadows = [0, 1, 2, 3].map(i => this.add.image(0, 0, 'blob').setScale((i ? 1 : 2.4) / RES, 1 / RES).setDepth(100));
        this.cow = this.add.image(0, 0, 'ui/krava', 0).setOrigin(0.5, 0.95).setScale(0.92 / RES);
        this.rope = this.add.graphics().setDepth(300);
        this.walkers = ['williams', 'dudek', 'regica'].map(who => Sprites.person(this, 0, 0, who));

        Ui.board(this, GAME_W / 2, 57, 236, 106);
        const lines = ['ŠVERCERSKA BANDA UKRALA JE', 'DUDEKU KRAVU I POLA GRUNTA.', '', 'DUDEK I REGICA', 'KREĆU U OSVETU.', '', 'SAD BU GUŽVA!'];
        let y = 24;
        lines.forEach((l, i) => {
            if (!l) { y += 4; return; }
            const t = i >= 6 ? txt(this, GAME_W / 2, y + 1, l, 12, '#f04a38').setOrigin(0.5) : txt(this, GAME_W / 2, y, l, 9, Ui.BROWN, null).setOrigin(0.5);
            y += 13; t.setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, delay: 300 + i * 350, duration: 300 });
        });
        Sound.music('stage3');
        this.ctrl = new Controller(this, 0, 'solo');
        this.time.delayedCall(6000, () => this.next());
    }
    update(time, delta) {
        this.t += delta / 1000; this.scenery.update(delta);
        const lead = 150 + this.t * 26, at = [lead, Math.min(lead - 122, this.t * 58 - 110), Math.min(lead - 150, this.t * 58 - 142)], z = [190, 200, 184];
        this.cow.setPosition(lead - 60, 192).setFrame(Math.floor(lead / 7) % 4).setDepth(192); this.shadows[0].setPosition(lead - 60, 192);
        this.walkers.forEach((s, i) => { Sprites.show(s, Poses.stride(at[i])).setPosition(at[i], z[i]).setDepth(z[i]); this.shadows[i + 1].setPosition(at[i], z[i]); });
        this.rope.clear().lineStyle(1.2, 0x8a5a34).lineBetween(lead - 28, 164, lead - 6, 160);
        this.ctrl.update();
        if (this.t0 === undefined) this.t0 = this.time.now;
        if (this.time.now - this.t0 > 400 && this.ctrl.anyPressed()) this.next();
    }
    next() { if (this.done) return; this.done = true; this.scene.start('Game', this.data0); }
}

// ================================================================================================
class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }

    create(data) {
        this.data0 = data;
        this.stageIdx = data.stage;
        this.stage = STAGES[data.stage];
        const st = this.stage;
        setupCamera(this);
        Sprites.cast(this, [...new Set([...data.players.map(p => p.char), ...st.waves.flatMap(w => w.e.map(e => e[0]))])]);
        this.scenery = new Scenery(this, st.place, st.width);
        this.light = this.scenery.place.light;
        this.camX = 0;
        this.fighters = [];
        this.players = [];
        this.pickups = [];
        this.knives = [];
        this.props = [];
        this.hitstopT = 0;

        data.players.forEach((p, i) => {
            const f = new Fighter(this, CHARS[p.char], 40 + i * 24, 186 + i * 22, 'player');
            f.ctrl = new Controller(this, i, data.twoP ? (i ? 'p2' : 'p1') : 'solo');
            f.lives = p.lives; f.score = p.score; f.pIndex = i;
            f.hits = 0; f.hitAt = 0;
            // a player who lost every life stays out for the rest of the run
            if (p.out) f.set('out');
            this.fighters.push(f); this.players.push(f);
        });
        // In a one-player game a second player can drop in with their START (NUM 0 / pad 2).
        this.joinCtrl = data.players.length === 1 ? new Controller(this, 1, 'p2') : null;
        for (const [type, x, z] of st.props) {
            const s = this.thing(type, x, z).setOrigin(0.5, 0.96).setDepth(z);
            const shadow = this.add.image(x, z, 'blob').setScale(1.05 / RES).setDepth(z - 200);
            this.props.push({ type, x, z, sprite: s, shadow, broken: false });
        }
        for (const [type, x, z] of st.pickups) this.spawnPickup(type, x, z, false);

        this.waveIdx = 0; this.wave = null; this.queue = [];
        this.time99 = 99; this.timerAcc = 0;
        this.ended = false; this.overT = 0; this.paused = false; this.introT = 0;
        this.cars = [];
        this.hazard = st.hazard ? { nextT: 6000, warn: null } : null;
        this.buildHud();
        this.banner(st.name, st.title, 2600);
        Sound.music(st.music);

        this.input.keyboard.on('keydown-M', toggleMute);
        this.input.keyboard.on('keydown-P', () => this.togglePause());
        this.input.keyboard.on('keydown-ESC', () => this.togglePause());
        startAudioOnInput(this, () => Sound.music(st.music));
    }

    togglePause() {
        if (this.ended) return;
        this.paused = !this.paused;
        this.showPause();
    }
    showPause() { for (const o of this.pauseSign) o.setVisible(this.paused); }

    // ---- HUD -------------------------------------------------------------------------------------
    buildHud() {
        this.hud = [];
        this.players.forEach((p, i) => this.addHud(p, i));
        // The join hint needs a keyboard or a second pad, so it is left off touch screens.
        this.joinText = this.joinCtrl && !document.body.classList.contains('touch')
            ? txt(this, GAME_W - 44, 7, '2. IGRAČ\nNUM 0 ZA ULAZ', 7, '#ffd0b0').setOrigin(0.5, 0) : null;
        Ui.pic(this, 'sat', GAME_W / 2, 18);
        this.timeText = txt(this, GAME_W / 2, 19, '', 12, Ui.BROWN, null).setOrigin(0.5);
        const mid = GAME_W / 2;
        this.foe = {
            face: Ui.pic(this, 'lik/abobo', 0, 47).setScale(0.62 / RES).setDepth(5000),
            name: txt(this, mid + 8, 42, '', 7, '#ffd0c0').setOrigin(0.5),
            // the big ones get the long bar
            bars: [new Ui.Bar(this, mid - 22, 47, 60, 0xf0486c), new Ui.Bar(this, mid - 42, 47, 100, 0xf0486c)],
        };
        this.warn = Ui.pic(this, 'znak', 0, 0).setVisible(false);
        this.go = Ui.pic(this, 'dalje', GAME_W - 38, 92).setVisible(false);
        this.pauseSign = [Ui.board(this, GAME_W / 2, 108, 150, 66).setDepth(5100), txt(this, GAME_W / 2, 108, 'PAUZA', 24, Ui.GOLD).setOrigin(0.5).setDepth(5101)];
        this.showPause();
        this.goUntil = 0; this.lastEnemy = null;
    }

    addHud(p, i) {
        const x0 = i === 0 ? 2 : GAME_W - 118;
        Ui.pic(this, 'ploca', x0 + 14, 3).setOrigin(0);
        Ui.pic(this, 'lik/' + p.def.key, x0 + 17, 17.5).setDepth(5000);
        const left = (x, y, size, color) => txt(this, x0 + x, y, '', size, color).setOrigin(0, 0.5);
        this.hud[i] = {
            name: left(35, 9.6, 7, i === 0 ? '#bfe0ff' : '#ffd890').setText(p.def.name),
            bar: new Ui.Bar(this, x0 + 34, 14.6, 76, 0xffc832),
            score: left(35, 27.4, 7), heart: Ui.pic(this, 'srce', x0 + 79, 27.4).setDepth(5000), lives: left(85, 27.4, 7, Ui.GOLD),
            combo: left(8, 41, 9, '#a0f088').setVisible(false),
        };
    }

    joinP2() {
        const f = new Fighter(this, CHARS.regica, this.camX + 60, 194, 'player');
        f.ctrl = new Controller(this, 1, 'p2');
        f.lives = 2; f.score = 0; f.pIndex = 1; f.hits = 0; f.hitAt = 0;
        f.h = 110; f.set('jump'); f.vh = 0; f.invuln = 2200;
        this.fighters.push(f); this.players.push(f);
        // The arrow keys now belong to player 2, so player 1 moves to the WASD half of the keyboard.
        this.players[0].ctrl = new Controller(this, 0, 'p1');
        this.data0 = { ...this.data0, twoP: true, players: [...this.data0.players, { char: 'regica', lives: 2, score: 0, out: false }] };
        this.addHud(f, 1);
        this.joinCtrl = null;
        if (this.joinText) { this.joinText.destroy(); this.joinText = null; }
        Sound.play('select');
    }

    updateHud() {
        const now = this.time.now;
        this.players.forEach((p, i) => {
            const h = this.hud[i], out = p.state === 'out';
            h.bar.set(out ? 0 : p.hp, p.maxHp, p.hp / p.maxHp < 0.3 ? 0xf04030 : undefined);
            h.score.setText(String(p.score).padStart(6, '0'));
            h.lives.setText(out ? 'VAN' : 'x' + p.lives); h.heart.setVisible(!out);
            const chain = p.hits >= 2 && now - p.hitAt < COMBO_MS;
            h.combo.setVisible(chain);
            if (chain) h.combo.setText(`${p.hits} ${udarca(p.hits)}`).setScale(1 + Math.max(0, 160 - (now - p.hitAt)) / 500);
        });
        if (this.joinText) this.joinText.setVisible(Math.floor(now / 600) % 2 === 0);
        // a road sign at the edge the car will come from, on its lane
        const w = this.hazard && this.hazard.warn;
        this.warn.setVisible(!!w && Math.floor(now / 160) % 2 === 0);
        if (w) this.warn.setPosition(w.side > 0 ? GAME_W - 15 : 15, w.z - 26);
        const left = Math.max(0, this.time99);
        // setColor paints the text again every time, so only when it changes
        const ink = left < 20 ? '#d62a22' : Ui.BROWN;
        if (this.timeText.style.color !== ink) this.timeText.setColor(ink);
        this.timeText.setText(String(left).padStart(2, '0'));
        this.updateFoe();
        const showGo = now < this.goUntil;
        this.go.setVisible(showGo);
        if (showGo) this.go.setX(GAME_W - 38 + Math.abs(Math.sin(now / 170)) * 5);
    }

    updateFoe() {
        const { face, name, bars } = this.foe, e = this.lastEnemy, on = !!e && !e.removed, big = on && (e.def.heavy || e.def.boss) ? 1 : 0;
        face.setVisible(on); name.setVisible(on);
        bars.forEach((b, i) => b.show(on && i === big));
        if (!on) return;
        if (this.foe.who !== e) { this.foe.who = e; bars[big].reset(); }
        face.setTexture('ui/lik/' + e.def.key).setX(GAME_W / 2 - (big ? 52 : 32)); name.setText(e.def.name);
        bars[big].set(e.hp, e.maxHp);
    }

    banner(a, b, ms) {
        const parts = [Ui.pic(this, 'vrpca', GAME_W / 2, 104), txt(this, GAME_W / 2, 95, a, 17, Ui.GOLD).setOrigin(0.5), txt(this, GAME_W / 2, 111, b, 9).setOrigin(0.5)];
        for (const o of parts) { const s = o.scale; o.setScale(s * 0.3); this.tweens.add({ targets: o, scale: s, duration: 320, ease: 'Back.out' }); }
        this.time.delayedCall(ms, () => this.tweens.add({ targets: parts, alpha: 0, duration: 400, onComplete: () => parts.forEach(o => o.destroy()) }));
    }

    // something lying, standing or flying in the street, in the light of the place
    thing(key, x = 0, y = 0) { return this.add.image(x, y, key).setScale(1 / RES).setTint(this.light); }

    // ---- services used by Fighter ----------------------------------------------------------------
    enemies() { return this.fighters.filter(f => f.team === 'enemy' && !f.removed); }
    alivePlayers() { return this.players.filter(p => p.state !== 'out' && p.state !== 'dead' && !(p.hp <= 0)); }
    attackers() { return this.enemies().filter(e => e.busyAttacking).length; }

    nearestPlayer(f) {
        let best = null, bd = 1e9;
        for (const p of this.alivePlayers()) {
            const d = Math.abs(p.x - f.x) + Math.abs(p.z - f.z) * 2;
            if (d < bd) { bd = d; best = p; }
        }
        return best;
    }

    clampFighter(f) {
        f.z = Phaser.Math.Clamp(f.z, FLOOR_TOP + 6, FLOOR_BOT - 2);
        if (f.isPlayer) f.x = Phaser.Math.Clamp(f.x, this.camX + 10, this.camX + GAME_W - 10);
        else f.x = Phaser.Math.Clamp(f.x, this.camX - 70, this.camX + GAME_W + 70);
    }

    hitstop(ms) { this.hitstopT = Math.max(this.hitstopT, ms); }
    shake(ms, k) { this.cameras.main.shake(ms, k / RES); }

    spark(x, y, big) {
        const s = this.add.sprite(x, y, 'spark', 0).setDepth(3000).setScale((big ? 1.35 : 0.9) / RES).setAngle((x * 7 + y * 13) % 360);
        let f = 0;
        this.time.addEvent({ delay: 45, repeat: 2, callback: () => { f++; if (f < 3) s.setFrame(f); else s.destroy(); } });
    }

    dust(x, z) {
        for (const d of [-1.3, -0.6, 0.6, 1.3]) {
            const s = this.thing('dust', x + d * 8, z - 2).setScale(0.6 / RES).setDepth(z + 1).setFlipX(d < 0);
            this.tweens.add({ targets: s, x: x + d * 22, y: z - 4 - Math.abs(d) * 2, alpha: 0, scale: 1.3 / RES, duration: 420, ease: 'Quad.out', onComplete: () => s.destroy() });
        }
    }

    // bits of something broken, thrown up and falling back to the ground at z
    shards(key, x, y, z, n) {
        for (let i = 0; i < n; i++) {
            const a = (i + 0.5) / n * 2 - 1, s = this.thing(key, x, y).setDepth(z + 2), up = 16 + (i * 7 % 5) * 5;
            this.tweens.add({ targets: s, x: x + a * 34, angle: a * 540, duration: 520 });
            this.tweens.chain({ targets: s, tweens: [{ y: y - up, duration: 180, ease: 'Quad.out' }, { y: z, duration: 340, ease: 'Quad.in' }, { alpha: 0, duration: 200 }], onComplete: () => s.destroy() });
        }
    }

    // Score and messages floating up from a spot in the world.
    popup(x, y, s, color = Ui.CREAM, size = 9) {
        x = Phaser.Math.Clamp(x, this.camX + s.length * 3 + 4, this.camX + GAME_W - s.length * 3 - 4);
        const t = txt(this, x, y, s, size, color).setOrigin(0.5).setScrollFactor(1).setDepth(4500);
        this.tweens.add({ targets: t, y: y - 18, alpha: 0, delay: 350, duration: 650, onComplete: () => t.destroy() });
    }

    onDamage(by, target, dmg) {
        target.lastHitBy = by;
        if (by && by.isPlayer) {
            by.score += dmg * 10;
            by.hits = this.time.now - by.hitAt < COMBO_MS ? by.hits + 1 : 1;
            by.hitAt = this.time.now;
        }
        if (target.team === 'enemy') this.lastEnemy = target;
    }

    // A chain of 4+ hits pays a bonus once it runs out.
    settleCombos() {
        for (const p of this.players) {
            if (!p.hits || this.time.now - p.hitAt < COMBO_MS) continue;
            if (p.hits >= 4) {
                const bonus = p.hits * 50;
                p.score += bonus;
                this.popup(p.x, p.z - p.h - 70, 'KOMBO +' + bonus, '#a0f088');
            }
            p.hits = 0;
        }
    }

    onKO(f) {
        if (f.team === 'enemy') {
            const by = f.lastHitBy;
            if (by && by.isPlayer) {
                const pts = f.def.score || 100;
                by.score += pts;
                this.popup(f.x, f.z - 50 * f.scale, '+' + pts, by.pIndex ? '#ffd890' : '#bfe0ff');
            }
            if (f.def.heavy || f.def.boss) Sound.play('ko');
        } else Sound.play('ko');
    }

    eat(f, heal) {
        f.hp = Math.min(f.maxHp, f.hp + heal);
        Sound.play('eat');
        this.popup(f.x, f.z - f.h - 66, 'NJAM! +' + heal, '#a0f088');
    }

    onDeathDone(f) {
        if (f.team === 'enemy') {
            f.destroy();
            this.fighters = this.fighters.filter(o => o !== f);
            return;
        }
        if (f.lives > 0) {
            f.lives--;
            f.hp = f.maxHp; f.weapon = null;
            f.x = this.camX + 40 + f.pIndex * 20; f.z = 194; f.h = 110;
            f.set('jump'); f.vh = 0; f.vx = 0; f.air = null;
            f.invuln = 2200;
        } else {
            f.set('out');
        }
    }

    // Food is only for players; foodOnly is for a player whose hands are already full.
    pickupNear(f, r = 14, foodOnly = false) {
        let best = null, bd = 1e9;
        for (const p of this.pickups) {
            if (FOOD[p.type] ? !f.isPlayer : foodOnly) continue;
            const dx = Math.abs(p.x - f.x), dz = Math.abs(p.z - f.z);
            if (dx < r && dz < (r > 20 ? 60 : 8) && dx + dz < bd) { bd = dx + dz; best = p; }
        }
        return best;
    }

    spawnPickup(type, x, z, bounce) {
        z = Phaser.Math.Clamp(z, FLOOR_TOP + 6, FLOOR_BOT - 2);
        const s = this.thing(type, x, z - 2).setDepth(z - 100);
        const p = { type, x, z, sprite: s };
        if (bounce) { s.y = z - 30; this.tweens.add({ targets: s, y: z - 2, duration: 380, ease: 'Bounce.out' }); }
        this.pickups.push(p);
        return p;
    }

    removePickup(p) { p.sprite.destroy(); this.pickups = this.pickups.filter(o => o !== p); }

    spawnKnife(f) {
        const s = this.thing('knife').setFlipX(f.facing < 0);
        this.knives.push({ x: f.x + f.facing * 12, z: f.z, h: f.h + 34 * f.scale, vx: f.facing * 250, owner: f, sprite: s, hit: { dmg: 12, knock: [90, 200] } });
        Sound.play('knife');
    }

    // A lobbed bottle: flies in an arc, spinning, and shatters where it lands.
    spawnBottle(f) {
        const s = this.thing('bottle');
        const tgt = this.nearestPlayer(f), dist = tgt ? Math.abs(tgt.x - f.x) : 100;
        const vh = 150, flight = 2 * vh / (GRAV * 0.7);
        this.knives.push({ x: f.x + f.facing * 10, z: f.z, h: f.h + 40 * f.scale, vx: f.facing * Phaser.Math.Clamp(dist / flight, 60, 260), vh, grav: GRAV * 0.7,
                           spin: f.facing * 900, owner: f, sprite: s, hit: { dmg: 8 } });
        Sound.play('whoosh');
    }

    updateKnives(sec) {
        for (const k of this.knives) {
            k.x += k.vx * sec;
            if (k.grav) {
                k.vh -= k.grav * sec; k.h += k.vh * sec;
                k.sprite.angle += k.spin * sec;
                if (k.h <= 0) { k.dead = true; this.spark(k.x, k.z - 4, false); this.shards('staklo', k.x, k.z - 4, k.z, 6); Sound.play('glass'); }
            }
            k.sprite.setPosition(k.x, k.z - k.h).setDepth(k.z);
            for (const o of this.fighters) {
                if (k.dead || o.team === k.owner.team || !o.hittable()) continue;
                if (Math.abs(o.x - k.x) < 9 && Math.abs(o.z - k.z) < 8 && Math.abs(o.h + 30 * o.scale - k.h) < 26) {
                    o.takeHit(k.owner, k.hit, Math.sign(k.vx));
                    if (k.grav) { Sound.play('glass'); this.shards('staklo', k.x, k.z - k.h, k.z, 6); }
                    k.dead = true; break;
                }
            }
            if (k.x < this.camX - 30 || k.x > this.camX + GAME_W + 30) k.dead = true;
            if (k.dead) k.sprite.destroy();
        }
        this.knives = this.knives.filter(k => !k.dead);
    }

    // ---- road traffic hazard: a horn and a warning sign, then a car sweeps the lane -----------
    updateHazard(dt, sec) {
        const hz = this.hazard;
        if (hz && !this.ended) {
            if (!hz.warn && (hz.nextT -= dt) <= 0) {
                const ps = this.alivePlayers(), tgt = ps[Math.floor(Math.random() * ps.length)];
                hz.warn = { z: tgt ? tgt.z : 196, side: Math.random() < 0.5 ? -1 : 1, t: 1300 };
                Sound.play('horn');
            }
            if (hz.warn && (hz.warn.t -= dt) <= 0) {
                const { z, side } = hz.warn;
                const x = side > 0 ? this.camX + GAME_W + 50 : this.camX - 50;
                const sprite = this.thing('car', x, z).setOrigin(0.5, 0.955).setFlipX(side < 0);
                const shadow = this.add.image(x, z, 'blob').setScale(2.6 / RES, 1.4 / RES);
                this.cars.push({ x, z, vx: -side * 290, sprite, shadow, hitSet: new Set() });
                Sound.play('car');
                hz.warn = null; hz.nextT = 7000 + Math.random() * 6000;
            }
        }
        for (const c of this.cars) {
            c.x += c.vx * sec;
            c.sprite.setPosition(c.x, c.z + 1).setDepth(c.z);
            c.shadow.setPosition(c.x, c.z).setDepth(c.z - 200);
            for (const o of this.fighters) {
                if (c.hitSet.has(o) || !o.hittable() || o.h > 24) continue;
                if (Math.abs(o.x - c.x) < 32 && Math.abs(o.z - c.z) < 9) {
                    c.hitSet.add(o);
                    o.takeHit(null, { dmg: 14, knock: [170, 240] }, Math.sign(c.vx));
                }
            }
            if ((c.vx > 0 && c.x > this.camX + GAME_W + 80) || (c.vx < 0 && c.x < this.camX - 80)) {
                c.dead = true; c.sprite.destroy(); c.shadow.destroy();
            }
        }
        this.cars = this.cars.filter(c => !c.dead);
    }

    // ---- boss intro: everything freezes while the boss gets a name card ------------------------
    bossIntro(wave) {
        const type = wave.e.map(e => e[0]).find(t => CHARS[t].boss || CHARS[t].heavy);
        if (!wave.intro || !type) return;
        const def = CHARS[type];
        this.introT = 2200;
        Sound.play('boss');
        const band = Ui.pic(this, 'traka', 0, 75).setOrigin(0).setDepth(5000);
        const face = Sprites.person(this, -60, 163, def.key, 'ready', 1.15).setScrollFactor(0).setDepth(5001);
        const name = txt(this, GAME_W + 120, 112, wave.intro[0], 22, Ui.GOLD).setOrigin(0.5).setDepth(5001);
        const sub = txt(this, GAME_W + 120, 134, wave.intro[1], 9).setOrigin(0.5).setDepth(5001);
        this.tweens.add({ targets: face, x: 70, duration: 350, ease: 'Back.out' });
        this.tweens.add({ targets: [name, sub], x: 208, duration: 350, delay: 120, ease: 'Back.out' });
        const parts = [band, face, name, sub];
        this.time.delayedCall(1900, () => this.tweens.add({ targets: parts, alpha: 0, duration: 300, onComplete: () => parts.forEach(o => o.destroy()) }));
    }

    hitProps(f, a) {
        for (const p of this.props) {
            if (p.broken || f.hitSet.has(p)) continue;
            const rel = (p.x - f.x) * f.facing;
            if (rel < a.reach[0] - 8 || rel > a.reach[1] + 8 || Math.abs(p.z - f.z) > 10) continue;
            f.hitSet.add(p);
            p.broken = true;
            Sound.play('heavy');
            this.spark(p.x, p.z - 14, true);
            this.shards('iver', p.x, p.z - 14, p.z, 9); p.shadow.destroy();
            const dir = Math.sign(p.x - f.x) || 1;
            this.tweens.add({ targets: p.sprite, x: p.x + dir * 50, y: p.z - 30, angle: dir * 200, alpha: 0, duration: 500, onComplete: () => p.sprite.destroy() });
            const r = Math.random();
            this.spawnPickup(r < 0.15 ? 'kobasica' : r < 0.4 ? 'jabuka' : r < 0.7 ? 'knife' : 'bat', p.x, p.z, true);
        }
    }

    bodyCollide(body) {
        for (const o of this.enemies()) {
            if (o === body || !o.hittable() || o.h > 30) continue;
            if (Math.abs(o.x - body.x) < 16 && Math.abs(o.z - body.z) < 10) {
                o.takeHit(body.thrownBy, { dmg: 8, knock: [100, 200] }, Math.sign(body.vx) || 1);
            }
        }
    }

    // ---- waves & camera ----------------------------------------------------------------------
    updateCamera() {
        const alive = this.players.filter(p => p.state !== 'out');
        if (!alive.length) return;
        const maxX = Math.max(...alive.map(p => p.x)), minX = Math.min(...alive.map(p => p.x));
        let limit = this.stage.width - GAME_W;
        const w = this.stage.waves[this.waveIdx];
        if (w) limit = Math.min(limit, w.x);
        let target = Math.min(maxX - 140, limit, minX - 14);
        this.camX = Math.max(this.camX, Math.min(target, this.camX + 2.5));
        this.camX = Phaser.Math.Clamp(this.camX, 0, this.stage.width - GAME_W);
        this.cameras.main.scrollX = this.camX;
    }

    updateWaves(dt) {
        const waves = this.stage.waves;
        if (!this.wave && this.waveIdx < waves.length && this.camX >= waves[this.waveIdx].x - 0.5) {
            this.wave = waves[this.waveIdx];
            this.waveT = 0;
            this.queue = this.wave.e.map(e => ({ type: e[0], side: e[1], delay: e[2], weapon: e[3] }));
            if (this.wave.boss) { Sound.music('boss'); this.bossIntro(this.wave); }
        }
        if (!this.wave) return;
        this.waveT += dt;
        for (const q of this.queue) {
            if (q.spawned || this.waveT < q.delay) continue;
            q.spawned = true;
            const x = q.side === 'r' ? this.camX + GAME_W + 30 : this.camX - 30;
            const z = FLOOR_TOP + 12 + Math.random() * (FLOOR_BOT - FLOOR_TOP - 20);
            const e = new Fighter(this, CHARS[q.type], x, z, 'enemy');
            e.facing = q.side === 'r' ? -1 : 1;
            e.weapon = q.weapon || null;
            this.fighters.push(e);
            if (CHARS[q.type].heavy || CHARS[q.type].boss) this.lastEnemy = e;
        }
        if (this.queue.every(q => q.spawned) && this.enemies().length === 0) {
            this.wave = null;
            this.waveIdx++;
            // The clock keeps what's left on the final wave so stageClear() can pay it out as the bonus.
            if (this.waveIdx >= waves.length) this.stageClear();
            else { this.time99 = 99; this.goUntil = this.time.now + 3000; Sound.play('go'); }
        }
    }

    stageClear() {
        this.ended = true;
        Sound.stopMusic(); Sound.play('clear');
        const bonus = Math.max(0, this.time99) * 100;
        for (const p of this.players) if (p.state !== 'out') { p.score += bonus; if (p.state === 'idle' || p.state === 'walk') p.set('win'); }
        this.banner('MISIJA GOTOVA', 'BONUS ZA VRIJEME ' + bonus, 3200);
        this.time.delayedCall(4000, () => {
            const players = this.players.map(p => ({ char: this.data0.players[p.pIndex].char, lives: p.lives, score: p.score, out: p.state === 'out' }));
            if (this.stageIdx + 1 < STAGES.length) this.scene.start('Game', { ...this.data0, stage: this.stageIdx + 1, players });
            else this.scene.start('Ending', { players });
        });
    }

    update(time, delta) {
        const dt = Math.min(delta, 50), sec = dt / 1000;
        for (const p of this.players) p.ctrl.update();
        if (!this.paused) this.scenery.update(dt);
        if (this.players.some(p => p.ctrl.pressed.start) && !this.ended) this.togglePause();
        if (this.paused) return;
        if (this.joinCtrl) {
            this.joinCtrl.update();
            if (this.joinCtrl.pressed.start && !this.ended) this.joinP2();
        }

        if (this.introT > 0) { this.introT -= dt; this.updateHud(); return; }
        if (this.hitstopT > 0) { this.hitstopT -= dt; this.updateHud(); return; }
        for (const f of this.fighters.slice()) f.update(dt);
        if (this.ended) {
            for (const p of this.players) if (p.state === 'idle' || p.state === 'walk') p.set('win');
        }
        this.updateKnives(sec);
        this.updateHazard(dt, sec);
        this.settleCombos();
        this.updateCamera();
        if (!this.ended) this.updateWaves(dt);

        if (!this.ended) {
            this.timerAcc += dt;
            if (this.timerAcc > 1300) {
                this.timerAcc = 0; this.time99--;
                if (this.time99 < 0) {
                    this.time99 = 99;
                    for (const p of this.alivePlayers()) { p.hp = 0; p.knockdown(-p.facing, [40, 160]); }
                }
            }
            if (this.players.every(p => p.state === 'out')) {
                this.overT += dt;
                if (this.overT > 1200) {
                    this.ended = true;
                    this.scene.start('GameOver', { stage: this.stageIdx, scores: this.players.map(p => p.score) });
                }
            }
        }
        this.updateHud();
    }
}

// ================================================================================================
// No continues: once every player has used up all three lives the run is over.
class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOver'); }
    create(data) {
        setupCamera(this);
        const st = STAGES[data.stage], mid = GAME_W / 2;
        this.scenery = new Scenery(this, st.place, st.width);
        this.cameras.main.scrollX = st.width - GAME_W;
        this.add.rectangle(0, 0, GAME_W, GAME_H, 0x180a28, 0.55).setOrigin(0).setScrollFactor(0).setDepth(3000);
        this.heroes = data.scores.map((_, i) => {
            const x = mid + (data.scores.length > 1 ? (i ? 30 : -30) : 0);
            this.add.image(x, 220, 'blob').setScale(1.3 / RES).setScrollFactor(0).setDepth(3400);
            return Sprites.person(this, x, 220, i ? 'regica' : 'dudek', 'dazed:0', 1.2).setFlipX(i > 0).setScrollFactor(0).setDepth(3500);
        });
        Ui.board(this, mid, 86, 216, 124);
        txt(this, mid, 50, 'KRAJ IGRE', 24, '#f04a38').setOrigin(0.5);
        txt(this, mid, 72, st.name + ' - ' + st.title, 8, '#9a7050', null).setOrigin(0.5);
        data.scores.forEach((sc, i) => txt(this, mid, 90 + i * 14, `${i + 1}. IGRAČ  ${String(sc).padStart(6, '0')}`, 11, Ui.BROWN, null).setOrigin(0.5));
        if (recordScore(data.scores)) txt(this, mid, 123, 'NOVI REKORD!', 11, '#a0f088').setOrigin(0.5);
        submitScores(data.scores);
        Sound.music('gameover');
        this.ctrls = [new Controller(this, 0, 'solo'), new Controller(this, 1, 'p2')];
        this.t0 = this.time.now;
        this.time.delayedCall(8000, () => this.scene.start('Title'));
    }
    update(time, delta) {
        this.scenery.update(delta);
        this.heroes.forEach(s => Sprites.show(s, Poses.cycle('dazed', time)));
        let go = false;
        for (const c of this.ctrls) { c.update(); if (c.anyPressed()) go = true; }
        if (go && this.time.now - this.t0 > 1500) this.scene.start('Title');
    }
}

// ================================================================================================
class EndingScene extends Phaser.Scene {
    constructor() { super('Ending'); }
    create(data) {
        setupCamera(this);
        Sound.music('ending');
        const mid = GAME_W / 2;
        // home again, and the cow with them
        this.scenery = new Scenery(this, STAGES[0].place, STAGES[0].width);
        this.scenery.confetti(60);
        this.add.image(62, 204, 'blob').setScale(3 / RES, 1.2 / RES).setDepth(100);
        this.cow = this.add.image(62, 204, 'ui/krava', 1).setOrigin(0.5, 0.95).setScale(1.1 / RES).setDepth(204);
        // only the heroes still standing at the end take the bow
        const standing = data.players.filter(p => !p.out);
        this.heroes = standing.map((p, i) => {
            const x = mid + (standing.length > 1 ? (i ? 34 : -14) : 8);
            this.add.image(x, 218, 'blob').setScale(1.4 / RES).setDepth(100);
            return Sprites.person(this, x, 218, p.char, 'win:0', 1.3).setFlipX(i > 0).setDepth(218);
        });
        Ui.board(this, mid, 72, 216, 102);
        const lines = ['CRNI DUDEK JE PORAŽEN.', 'BANDE VIŠE NEMA.', '', 'KRAVA JE DOMA,', 'GRUNT JE NAŠ.', '', 'KRAJ'];
        let y = 40;
        lines.forEach((l, i) => {
            if (!l) { y += 3; return; }
            const t = l === 'KRAJ' ? txt(this, mid, y + 2, l, 15, Ui.GOLD).setOrigin(0.5) : txt(this, mid, y, l, 9, Ui.BROWN, null).setOrigin(0.5);
            y += 12; t.setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, delay: 500 + i * 500, duration: 400 });
        });
        data.players.forEach((p, i) => txt(this, i ? GAME_W - 8 : 8, 4, `${i + 1}. ${String(p.score).padStart(6, '0')}`, 10, Ui.GOLD).setOrigin(i, 0));
        if (recordScore(data.players.map(p => p.score))) txt(this, mid, 4, 'NOVI REKORD!', 10, '#a0f088').setOrigin(0.5, 0);
        submitScores(data.players.map(p => p.score));
        this.ctrl = new Controller(this, 0, 'solo');
        this.t0 = this.time.now;
    }
    update(time, delta) {
        this.scenery.update(delta);
        this.cow.setAngle(Math.sin(time / 500) * 1.2);
        for (const s of this.heroes) Sprites.show(s, Poses.cycle('win', time));
        this.ctrl.update();
        if (this.time.now - this.t0 > 4500 && this.ctrl.anyPressed()) this.scene.start('Title');
    }
}
