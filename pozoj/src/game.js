// The world: walking, fighting, creatures, the two pozoji, the hand bell and what the story waits for.
const SOLID = {
    church: [170, 46, 6], house1: [200, 46], house2: [200, 46], ducan: [200, 46], foundry: [200, 46], market: [200, 46], forge: [130, 44], hall: [282, 56], hut: [112, 40], klet: [134, 44],
    ruin_tower: [116, 50], ruin_wall: [124, 22], burrow: [150, 34], well: [58, 26], haystack: [56, 22], sunflowers: [150, 12], cross: [10, 8], lantern: [8, 6], empty_frame: [74, 10], stall: [106, 24], stall2: [106, 24],
    cart: [92, 22], boat: [100, 20], sign: [8, 6], shrine: [38, 12], tent: [92, 26], barrel: [26, 12], fire: [44, 16], chest: [38, 14], vines: [174, 10], nest: [110, 30], great_oak: [52, 22], willow_vila: [22, 12], molehill: [44, 12],
    ring_bell: [56, 10], cage: [52, 12], bell_heap: [150, 34],
};
const GLOWS = { lantern: [14, -48, 170, '#ffc860'], fire: [0, -14, 230, '#ff9a40'], torch: [0, -30, 230, '#ffa850'], forge: [-25, -20, 170, '#ff8a30'], glow_shroom: [0, -16, 140, '#5ac8ff'], ladder: [0, -60, 220, '#fff0c0'], shrine: [0, -34, 120, '#ffe08a'], bell_heap: [0, -70, 210, '#ffc850'], willow_vila: [0, -60, 230, '#8ad8ff'] };
// how tall somebody is, for the bar over the head and the place to hit; people are 62
const TALL = { voluharica: 20, lisica: 38, vuk: 42, vepar: 44, gubavica: 40, krtica: 50, krtolin: 66 };
const BELL_ORDER = [1, 0, 2];
const LAMP_LIT = ['lantern', 'fire', 'torch'];
const strength = () => 1 + (S.level - 1) * 0.05;
const DODGE = { cost: 20, speed: 560, ms: 200, safe: 260, wait: 450 };
// where each pozoj lives, in tiles: how near wakes it and where it comes from; beyond HUNT it gives up
const LAIRS = { young: { x: 105, y: 78, wake: 330, from: [109, 74] }, old: { x: 17, y: 79, wake: 270, from: [17, 72] } };
const HUNT = 900;
// how long the old one hears nothing after he has come, and after he has got up again
const DEAF = 7000;
const fighting = d => d.state !== 'dead' && d.state !== 'leave';

class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }

    create() {
        G = this;
        const M = this.M = World.maps[S.map];
        this.now = 0; this.unlockAt = 0; this.dead = false; this.changing = false;
        this.atkReady = 0; this.castReady = 0; this.dodgeReady = 0; this.tollReady = {}; this.invulnUntil = 0; this.slowUntil = 0;
        this.lastHurt = -99999; this.mpUseAt = -99999; this.spUseAt = -99999; this.tick = 0; this.saveAt = 20000;
        this.dash = null; this.kb = null; this.focus = null; this.ringing = 0; this.rung = [];

        const map = this.make.tilemap({ data: M.data, tileWidth: TILE, tileHeight: TILE });
        this.layer = map.createLayer(0, map.addTilesetImage('blank', 'blank', 8, 8), 0, 0).setVisible(false);
        this.layer.setCollision(SOLID_TILES);
        this.ground = new Ground.Painter(this, M);
        const cam = this.cameras.main;
        this.physics.world.setBounds(0, 0, M.w * TILE, M.h * TILE);
        cam.setZoom(K).setBounds(0, 0, M.w * TILE, M.h * TILE).setBackgroundColor(M.dark ? '#33222c' : '#4f9a42');
        this.lights = new Lights(this, M.dark);

        this.solids = this.physics.add.staticGroup();
        this.foeGroup = this.physics.add.group();
        this.objs = []; this.npcs = []; this.foes = []; this.dragons = []; this.proj = []; this.fx = []; this.tallThings = []; this.plants = [];
        M.trees.forEach(t => this.addTree(t));
        M.objs.forEach(o => this.addObj(o));
        M.npcs.forEach(n => this.addNpc(n));
        M.foes.forEach(f => { if (!(f.uid && S.killed[f.uid])) this.spawnFoe(f.k, f.x, f.y, f); });

        const p = this.player = this.stand(this.heroSheet(), S.x, S.y, 1);
        p.setCollideWorldBounds(true); p.motion = new Motion(); p.body.setSize(18 * RES, 10 * RES).setOffset((Figures.AX - 9) * RES, (Figures.AY - 10) * RES);
        this.hand = Things.place(this, 'handbell', 0, 0).setVisible(false);
        this.gfx = this.add.graphics().setDepth(90010);
        for (const [a, b] of [[p, this.layer], [p, this.solids], [this.foeGroup, this.layer], [this.foeGroup, this.solids], [this.foeGroup, this.foeGroup]]) this.physics.add.collider(a, b);
        cam.startFollow(p, false, 0.12, 0.12); cam.centerOn(p.x, p.y); cam.fadeIn(500);
        this.motes = Array.from({ length: 46 }, () => ({ img: this.add.image(0, 0, 'fluff'), u: Math.random(), v: Math.random(), p: rnd(0, 6), s: rnd(0.5, 1.2) }));

        const keys = this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE,F,Q,R,Z,X,C,ONE,TWO,THREE');
        this.input.mouse.disableContextMenu();
        this.input.on('pointerdown', ptr => { Sfx.init(); if (!this.locked()) { if (ptr.rightButtonDown()) this.castPress(); else this.attack(); } });
        const on = (k, fn) => keys[k].on('down', () => { if (!this.locked()) fn(); });
        on('SPACE', () => this.dodge()); on('F', () => this.castPress()); on('E', () => this.interact()); on('Q', () => this.toggleHand()); on('R', () => this.cycleSpell());
        on('Z', () => this.toll('grom')); on('X', () => this.toll('vihor')); on('C', () => this.toll('olovo'));
        on('ONE', () => this.quickPotion('hp')); on('TWO', () => this.quickPotion('mp')); on('THREE', () => this.quickPotion('sp'));
        this.events.off('resume', this.onResume, this).on('resume', this.onResume, this);

        this.physics.world.once('worldstep', () => cam.centerOn(p.x, p.y));
        UI.onMapLoaded();
        if (!S.intro) this.events.once('create', () => UI.intro());
        Sfx.startMusic();
    }

    // the key that closed a page must not act in the game as well
    onResume() { this.input.keyboard.resetKeys(); this.unlockAt = this.now + 120; }
    locked() { return this.dead || this.changing || this.now < this.unlockAt; }

    // ---------- people and things ----------
    // somebody standing with the feet at x, y, with a shadow that update() keeps under them
    stand(sheet, x, y, size) {
        const s = this.physics.add.sprite(x, y, sheet, 'idle0').setOrigin(...Art.ORIGIN).setScale(TS);
        s.shadow = this.add.image(x, y, 'shadow').setDepth(-60).setScale(size, size * 0.9); s.size = size; s.sheet = sheet;
        s.once('destroy', () => s.shadow.destroy());
        return s;
    }
    show(s, frame) { s.setFrame(frame).setDepth(s.y); s.shadow.setPosition(s.x, s.y - 2); }
    heroSheet() { return Art.figure(this, 'dudek', S.hand === 'bow' && S.bow ? 'bow' : ITEMS[S.weapon].look); }
    dressHero() { if (!S.bow) S.hand = 'melee'; const p = this.player, k = this.heroSheet(); if (p.sheet !== k) { p.setTexture(k, 'idle0'); p.sheet = k; } }

    addSolid(x, y, w, h) { const z = this.add.zone(x, y, w, h); this.physics.add.existing(z, true); this.solids.add(z); return z; }
    addTree(t) {
        const img = Things.place(this, t.t, t.x, t.y).setDepth(t.y);
        this.plants.push({ img, sways: !t.deco, time: rnd(1900, 3300), from: rnd(0, 1500) });
        if (t.deco) return;
        this.addSolid(t.x, t.y - 5, 14, 10); this.tallThings.push(img);
    }
    // trees sway in the wind; Phaser draws even what is off the screen, so that is hidden
    sway() {
        const v = this.cameras.main.worldView; if (!v.width) return;
        for (const a of this.plants) {
            const i = a.img, on = i.x > v.x - 150 && i.x < v.right + 150 && i.y > v.y - 40 && i.y < v.bottom + 300;
            if (i.visible !== on) i.setVisible(on);
            if (on && a.sways) i.setAngle(-0.6 * Math.cos(Math.PI * Math.max(0, this.now - a.from) / a.time));
        }
    }
    addObj(o) {
        if ((o.t === 'gate' && S.flags.gateOpen) || (o.t === 'darkdoor' && S.flags.darkOpen)) return;
        let key = o.t;
        if (o.t === 'gate') key = o.vertical ? 'gate_v' : 'gate_h';
        if (o.t === 'darkdoor') key = o.vertical ? 'darkdoor_v' : 'darkdoor_h';
        if (o.t === 'chest' && S.opened[o.id]) key = 'chest_open';
        if (o.t === 'ring_bell') key = 'ring_bell' + o.idx;
        if (o.t === 'cage' && S.f.pevec >= 2) key = 'cage_open';
        if (o.t === 'empty_frame' && S.q >= 4) key = 'full_frame';
        const img = Things.place(this, key, o.x, o.y).setDepth(o.t === 'torch' || o.t === 'hint' ? o.y - 40 : o.y), ob = { o, img }, box = SOLID[key] || SOLID[o.t];
        if (o.center) { img.setDepth(o.y + 16); ob.solid = o.vertical ? this.addSolid(o.x, o.y, 32, 100) : this.addSolid(o.x, o.y, 100, 32); }
        else if (box) ob.solid = this.addSolid(o.x + (box[2] || 0), o.y - box[1] / 2, box[0], box[1]);
        if (Things.PICTURES[key][1] > 130) this.tallThings.push(img);
        const L = GLOWS[o.t];
        if (L) this.lights.add(o.x + L[0], o.y + L[1], L[2], L[3], LAMP_LIT.includes(o.t) ? o.x % 7 : null);
        if (o.t === 'fire' || o.t === 'torch') this.add.sprite(o.x, o.y - (o.t === 'fire' ? 4 : 23), 'flame').setOrigin(0.5, 44 / 52).setScale(TS * (o.t === 'fire' ? 1.25 : 0.7)).setDepth(img.depth + 1).play({ key: 'flame', startFrame: rint(0, Things.FLAMES - 1) });
        this.objs.push(ob);
    }
    addNpc(n) {
        const spr = this.stand(Art.figure(this, n.id), n.x, n.y, 1);
        spr.body.enable = false; spr.setFlipX(n.x % 64 > 32);
        this.npcs.push({ id: n.id, def: NPCS[n.id], spr, home: { x: n.x, y: n.y }, wander: n.wander, tx: n.x, ty: n.y, waitUntil: rnd(0, 3000), motion: new Motion(Math.random()) });
        this.addSolid(n.x, n.y - 4, n.wander ? 1 : 20, n.wander ? 1 : 8);
    }

    // ---------- creatures ----------
    spawnFoe(k, x, y, opt = {}) {
        const def = FOES[k], size = def.size || 1, free = (a, b) => { const t = this.layer.getTileAtWorldXY(a, b); return t && !t.collides; };
        // never start inside a rock or the water: step out to the nearest open tile
        for (let r = 1; r < 8 && !free(x, y); r++) {
            const s = [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]].find(([a, b]) => free(x + a * TILE, y + b * TILE));
            if (s) { x += s[0] * TILE; y += s[1] * TILE; }
        }
        const f = this.stand(Art.figure(this, k, undefined, size), x, y, size), bw = Math.min(16 * size + 6, 26);
        this.foeGroup.add(f);
        f.body.setSize(bw * RES, 10 * RES).setOffset((Figures.AX * size - bw / 2) * RES, (Figures.AY * size - 10) * RES);
        Object.assign(f, { def, k, hp: def.hp, maxHp: def.hp, home: { x, y }, uid: opt.uid, sleep: !!opt.sleep, dormant: !!opt.dormant, neutral: !!def.neutral, tall: (TALL[k] || 62) * size, motion: new Motion(Math.random()),
            nextAtk: 0, hunting: false, stunUntil: 0, wanderUntil: 0, windAt: 0, spitReady: 0, clangReady: 0, slowUntil: 0, detourUntil: 0, detour: 1, hitAt: -99999, shoves: 0, wa: 0, wv: 0 });
        this.foes.push(f);
        return f;
    }
    wake(f) {
        f.sleep = f.dormant = false; f.hunting = true; f.clearTint();
        Sfx.play('groan'); this.floatText(f.x, f.y - f.tall - 10, '!', '#ffe08a', 26);
    }

    updateFoe(f, dt) {
        const now = this.now, p = this.player, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), v = f.body.velocity, stride = 46 * f.size;
        if (d > 1000 && !f.hunting) { f.body.setVelocity(0, 0); return; }
        if (f.def.regen && f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + f.def.regen * dt);
        if (f.sleep) {
            f.body.setVelocity(0, 0); f.setTint(0x9a90a0); this.show(f, 'idle0');
            if (!f.dormant && (d < 150 || now - f.hitAt < 500)) this.wake(f);
            else if (f.dormant && d < 330) { this.wake(f); UI.big(f.def.name, f.def.cry); this.cameras.main.shake(500, 0.006); }
            return;
        }
        if (now < f.stunUntil) { v.scale(Math.pow(0.02, dt)); this.show(f, 'hurt'); return; }
        const slow = now < f.slowUntil ? 0.5 : 1;
        if (now - f.hitAt > 70) { if (slow < 1) f.setTint(0x9fd8ff); else f.clearTint(); }
        if (!f.hunting && !f.neutral && d < f.def.aggro && !this.dead) { f.hunting = true; if (f.def.beast) Sfx.play('growl'); }
        if (f.hunting && ((dist(f.x, f.y, f.home.x, f.home.y) > 900 && d > 350) || this.dead)) f.hunting = false;

        let vx = 0, vy = 0, wind = -1;
        if (f.hunting) {
            const ang = Math.atan2(dy, dx), sp = f.def.speed * slow, windup = f.def.boss || f.def.heavy ? 420 : 320;
            if (f.windAt) {
                wind = (now - f.windAt) / windup;
                if (wind >= 1) { wind = -1; f.windAt = 0; f.motion.strike(); this.strikeFrom(f, ang); }
            } else {
                // somebody with a bow keeps his distance, the others close in
                const r = f.def.ranged, go = d > f.def.range * (r ? 1 : 0.8) ? 1 : r && d < 120 ? -0.7 : 0;
                vx = Math.cos(ang) * sp * go; vy = Math.sin(ang) * sp * go;
                if (d < f.def.range + (r ? 30 : 6) && now > f.nextAtk) { f.nextAtk = now + f.def.cd; f.windAt = now; }
            }
            if (f.def.spit && d > 90 && d < 300 && now > f.spitReady) { f.spitReady = now + 2600; f.motion.strike(); this.shoot({ x: f.x, y: f.y - 28, ang: Math.atan2(p.y - 28 - (f.y - 28), dx), speed: 330, dmg: 10, tex: 'slime', foe: true, slow: true }); }
            if (f.def.clang && d < 200 && now > f.clangReady) {
                f.clangReady = now + 9000; this.floatText(f.x, f.y - f.tall - 26, 'BOOONG!', '#ffd84a', 30); Sfx.play('gong'); this.cameras.main.shake(300, 0.01);
                this.wave(f.x, f.y - 30, ang, 220, 0xffd060, 3.2); this.hurtPlayer(10, f.x, f.y, 700);
            }
            // slide round whatever is in the way
            const b = f.body.blocked;
            if ((b.left || b.right || b.up || b.down) && now > f.detourUntil) { f.detourUntil = now + 500; f.detour = Math.random() < 0.5 ? 1 : -1; }
            if (now < f.detourUntil) { const t = vx; vx = -vy * f.detour + vx * 0.3; vy = t * f.detour + vy * 0.3; }
        } else {
            if (now > f.wanderUntil) {
                const back = dist(f.x, f.y, f.home.x, f.home.y) > 140;
                f.wanderUntil = now + rnd(1500, 3500); f.wa = back ? Math.atan2(f.home.y - f.y, f.home.x - f.x) : rnd(0, Math.PI * 2); f.wv = Math.random() < 0.45 && !back ? 0 : f.def.speed * 0.35;
            }
            vx = Math.cos(f.wa) * f.wv; vy = Math.sin(f.wa) * f.wv;
        }
        f.body.setVelocity(vx, vy);
        if (f.hunting) f.setFlipX(dx < 0); else if (Math.abs(vx) > 5) f.setFlipX(vx < 0);
        this.show(f, f.motion.pick(dt, f.x, f.y, Math.abs(vx) + Math.abs(vy) > 10, wind, stride));
    }
    // the blow somebody has drawn back for
    strikeFrom(f, ang) {
        const p = this.player; f.shoves = 0;
        if (f.def.ranged) { this.shoot({ x: f.x, y: f.y - 38, ang: Math.atan2(p.y - 30 - (f.y - 38), p.x - f.x), speed: 430, dmg: f.def.dmg, tex: 'arrow', foe: true }); Sfx.play('arrow'); return; }
        Sfx.play('swing');
        if (dist(f.x, f.y, p.x, p.y) < f.def.range + 18) this.hurtPlayer(f.def.dmg, f.x, f.y, f.def.heavy ? 520 : 120);
    }

    hurtFoe(f, dmg, ang, kb = 120, opts = {}) {
        if (!f.active || f.hp <= 0 || f.dormant) return;
        if (this.now - f.hitAt > 1500) f.shoves = 0;
        f.hp -= dmg; f.hitAt = this.now; f.hunting = true; f.neutral = false; f.motion.flinch();
        if (f.sleep) this.wake(f);
        f.setTintFill(0xffffff);
        this.time.delayedCall(70, () => f.active && f.clearTint());
        this.floatText(f.x + rnd(-8, 8), f.y - f.tall - 8, String(Math.max(1, Math.round(dmg))), opts.col || '#fff0b0', 19);
        // two shoves, or one that spoils a blow, and it stands firm until it has struck; only the bell and a power blow get through
        if (kb && (opts.breaks || f.shoves < 2)) {
            f.body.setVelocity(Math.cos(ang) * kb * 2.2, Math.sin(ang) * kb * 2.2); f.stunUntil = this.now + (opts.stun || 160); f.shoves++;
            if (f.windAt && !f.def.boss && (opts.breaks || !f.def.heavy)) { f.windAt = 0; f.shoves = 2; }
        }
        if (opts.slow) f.slowUntil = this.now + 3000;
        UI.target = f; UI.targetAt = this.now;
        Sfx.play('hit');
        this.sparks(f.x, f.y - f.tall * 0.5);
        if (f.hp <= 0) this.killFoe(f);
    }
    killFoe(f) {
        f.hp = 0; f.body.enable = false;
        this.foes = this.foes.filter(x => x !== f);
        this.show(f, 'fall'); f.setDepth(f.y - 8);
        this.time.delayedCall(170, () => f.active && f.clearTint().setFrame('down'));
        this.tweens.add({ targets: [f, f.shadow], alpha: 0, delay: 9000, duration: 1500, onComplete: () => f.destroy() });
        Sfx.play('die'); S.kills++;
        this.addXP(f.def.xp);
        const g = rint(...f.def.gold); if (g > 0) this.addGold(g);
        if (f.def.loot && Math.random() < f.def.loot) this.give(pick(['caj', 'caj', 'medica', 'gemist']), 1);
        if (UI.target === f) UI.target = null;
        if (!f.uid) return;
        S.killed[f.uid] = true;
        if (f.uid === 'martin') this.winBell('bara');
        if (f.uid === 'krtolin') UI.notify('Kralj krtica je pao. Zvona su u hrpi iza njega.');
        if (f.uid === 'gubavica') UI.notify('Iz krletke u kutu čuje se tiho, uvrijeđeno kokodakanje.');
        if (f.uid === 'vepar' && S.f.vepar <= 1) { S.f.vepar = 2; this.questUpdate('vepar', 'Zadatak ažuriran'); }
        this.save();
    }
    winBell(id) { this.give(id); S.f[id] = 2; this.questUpdate(id, 'Zvono ' + BELLS[id].name + '!'); }

    // ---------- pozoji ----------
    spawnDragon(k, x, y) {
        const def = FOES[k], d = { k, def, hp: def.hp, maxHp: def.hp, x, y, alt: 340, dir: -1, circ: rnd(0, 6), breathReady: this.now + 3500, biteReady: 0, biteAt: 0, biteUntil: 0, breathFrom: 0, breathUntil: 0, burnTick: 0, felled: false, way: 0, turnAt: 0, rage: false };
        this.takeOff(d, 10000);
        d.spr = Art.pozoj(this, k); d.shadow = this.add.image(x, y, 'shadow').setDepth(-50);
        this.dragons.push(d);
        Sfx.play('roar'); this.cameras.main.shake(900, 0.008); UI.big(def.name, def.cry);
        return d;
    }
    // up for ms; the old one comes down only when felled, so for him it is until he can hear the bell
    takeOff(d, ms) { d.state = 'fly'; d.felled = false; d.deafUntil = this.now + DEAF; d.stateUntil = this.now + (d.def.skyborn ? DEAF : ms); }
    // how far a point on the ground is from the body lying along x; lift is how high above it to look
    dragonGap(d, x, y, lift = 0) { const s = d.def.size, a = clamp(x, d.x - 110 * s, d.x + 130 * s); return Math.max(0, dist(x, y, a, d.y - 20 - lift) - 34 * s); }

    // whether the nearest part of the body lies within spread of the direction ang; touching it always counts
    dragonAhead(d, x, y, ang, spread) { const s = d.def.size, a = clamp(x, d.x - 110 * s, d.x + 130 * s); return this.dragonGap(d, x, y) < 10 || Math.abs(angDiff(Math.atan2(d.y - 60 * s - y, a - x), ang)) < spread; }

    updateDragon(d, dt) {
        const now = this.now, p = this.player, dx = p.x - d.x, dy = p.y - d.y, dd = Math.hypot(dx, dy), s = d.def.size;
        let frame = 'fly' + Math.floor(now / 95) % 6;
        const glide = (tx, ty, top, pull) => { const a = Math.atan2(ty - d.y, tx - d.x), v = Math.min(top, dist(d.x, d.y, tx, ty) * pull + 20); d.x += Math.cos(a) * v * dt; d.y += Math.sin(a) * v * dt; if (Math.abs(tx - d.x) > 30 && now > d.turnAt) { const n = tx > d.x ? 1 : -1; if (n !== d.dir) { d.dir = n; d.turnAt = now + 700; } } };
        const lair = LAIRS[d.k], hx = tilePx(lair.x), hy = tilePx(lair.y);
        if (fighting(d) && !this.dead && dist(p.x, p.y, hx, hy) > HUNT) this.dragonLeave(d);
        if (d.rage && fighting(d)) {
            this.lights.now(d.x, d.y - d.alt - 90 * s, 330, '#ff5a20');
            if (Math.random() < dt * 26) this.puff(d.x + rnd(-150, 110) * s, d.y - d.alt - rnd(70, 150) * s, 'glow', { vx: rnd(-25, 25), vy: rnd(-110, -50), life: rnd(500, 1000), s0: 0.32, s1: 0.04, tint: pick([0xff7a1c, 0xffc040]), blend: true, depth: d.alt > 30 ? 80001 : d.y + 5 });
        }
        if (d.state === 'dead') { d.alt = Math.max(0, d.alt - 340 * dt); frame = d.alt > 6 ? 'fly3' : 'down'; }
        else if (d.state === 'leave') { glide(hx, hy, 420, 2.2); d.alt += 150 * dt; }
        else if (d.state === 'fly') {
            d.circ += dt * 0.55; glide(p.x + Math.cos(d.circ) * 320, p.y + 130 + Math.sin(d.circ) * 150, 330, 2.2);
            d.alt += (170 - d.alt) * Math.min(1, dt * 1.5);
            if (now > d.breathReady && dd < 600 && !this.dead) {
                d.breathReady = now + (d.rage ? 2000 : d.def.skyborn ? 2600 : 3300); d.dir = dx > 0 ? 1 : -1; d.turnAt = now + 900;
                if (d.def.skyborn && Math.random() < 0.55) this.dropBells(d);
                else {
                    Sfx.play('breath');
                    const fan = d.rage ? 2 : 1;
                    for (let i = -fan; i <= fan; i++) this.time.delayedCall((i + fan) * 120, () => {
                        if (!fighting(d)) return;
                        const mx = d.x + d.dir * 190 * s, my = d.y - d.alt - 120 * s;
                        this.shoot({ x: mx, y: my, ang: Math.atan2(p.y - 24 - my, p.x - mx) + i * 0.16, speed: 380, dmg: d.def.dmg * 0.6, tex: d.def.shot, foe: true, fire: d.def.shot === 'fireball', high: true, life: 1.8 });
                    });
                }
            }
            if (now > d.stateUntil) {
                if (d.def.skyborn) { d.stateUntil = now + 7000; UI.notify('U zraku mu ne možeš ništa, ali opet čuje. Obori ga Olovnim zvonom (C)!'); }
                else { d.state = 'land'; d.landX = p.x + rnd(-1, 1) * 120 - Math.sign(dx || 1) * 150; d.landY = p.y - 20; }
            }
        } else if (d.state === 'land') {
            glide(d.landX, d.landY, 280, 3); d.alt = Math.max(0, d.alt - (d.felled ? 420 : 210) * dt);
            if (dist(d.x, d.y, d.landX, d.landY) < 14 && d.alt < 5) {
                d.state = 'ground'; d.alt = 0; d.stateUntil = now + (d.rage ? 8000 : d.felled ? 11000 : 8500); d.stunUntil = now + (d.felled ? 1600 : 500); d.breathReady = Math.max(d.breathReady, now + 2400);
                Sfx.play('boom'); this.cameras.main.shake(400, 0.012); this.dust(d.x, d.y, 22, 130 * s);
            }
        } else {
            frame = 'step0';
            if (now < d.stunUntil) { if (d.felled) { frame = 'down'; } }
            else if (now < d.breathUntil) { frame = 'breath'; if (now > d.breathFrom) this.dragonBreath(d); }
            else if (d.biteAt) {
                frame = 'breath';
                if (now > d.biteAt) { d.biteAt = 0; d.biteUntil = now + 260; Sfx.play('growl'); if (this.inJaws(d) && !this.dead) this.hurtPlayer(d.def.dmg, d.x, d.y, 420); this.dust(d.x + d.dir * 180 * s, d.y, 6, 30); }
            } else if (now < d.biteUntil) frame = 'bite';
            else {
                const tx = p.x - d.dir * 170 * s, away = dist(d.x, d.y, tx, p.y);
                if (away > 26) { glide(tx, p.y, 90, 3); if (Math.sign(dx) !== d.dir && Math.abs(dx) > 40 && now > d.turnAt) { d.dir = Math.sign(dx); d.turnAt = now + 1200; } d.way += dt * 5; frame = 'step' + Math.floor(d.way) % 4; }
                if (this.inJaws(d) && now > d.biteReady && !this.dead) { d.biteReady = now + (d.rage ? 1250 : 1700); d.biteAt = now + 420; }
                else if (now > d.breathReady && dd < 460 && !this.dead) {
                    if (Math.sign(dx)) d.dir = Math.sign(dx);
                    d.breathReady = now + 5200; d.breathFrom = now + 480; d.breathUntil = now + 1900;
                    this.floatText(d.x + d.dir * 150 * s, d.y - 230 * s, d.k === 'old' ? 'HRRRAAA!' : 'KUKU-RAAA!', '#ffb060', 26); Sfx.play('roar'); this.time.delayedCall(480, () => Sfx.play('breath'));
                }
            }
            if (now > d.stateUntil && now > d.breathUntil && !d.biteAt) { this.takeOff(d, 9000); Sfx.play('roar'); this.dust(d.x, d.y, 16, 120 * s); }
        }
        d.spr.setTexture(`poz_${d.rage && d.state !== 'dead' ? 'rage' : d.k}_${frame}`).setPosition(d.x, d.y - d.alt).setFlipX(d.dir < 0).setDepth(d.alt > 30 ? 80000 : d.y + 4);
        const h = clamp(1 - d.alt / 500, 0.35, 1);
        d.shadow.setPosition(d.x, d.y).setScale(8 * s * h, 3.6 * s * h).setAlpha(d.spr.alpha * (0.4 + 0.6 * h));
    }
    inJaws(d) { const s = d.def.size, ux = (this.player.x - d.x) * d.dir; return ux > 20 * s && ux < 250 * s && Math.abs(this.player.y - d.y) < 62 * s; }

    dragonBreath(d) {
        const s = d.def.size, p = this.player, cold = d.def.shot === 'hail', mx = d.x + d.dir * 195 * s, my = d.y - 128 * s, gx = d.x + d.dir * 60 * s;
        for (let i = 0; i < 3; i++) {
            const tx = d.x + d.dir * rnd(240, 440) * s, ty = d.y + rnd(-90, 90) * s, l = 0.55;
            if (cold && i) this.puff(mx, my, 'hail', { vx: (tx - mx) / l, vy: (ty - my) / l, life: l * 1000, s0: TS * 0.5, s1: TS * 0.9, depth: d.y + 130 });
            else this.puff(mx, my, 'glow', { vx: (tx - mx) / l, vy: (ty - my) / l, life: l * 1000, s0: 0.5, s1: 1.8, blend: true, tint: cold ? 0x9fe0ff : pick([0xff6a1c, 0xffa030, 0xffd060]), depth: d.y + 130 });
        }
        this.lights.now(mx + d.dir * 90, d.y - 40, 260, cold ? '#8ad8ff' : '#ff8a30');
        if (this.now < d.burnTick) return;
        d.burnTick = this.now + 150;
        const ux = (p.x - gx) * d.dir;
        if (ux > 60 * s && ux < 420 * s && Math.abs(p.y - d.y) < (40 + ux * 0.2) * s) this.hurtPlayer(d.def.dmg * 0.22, mx, d.y, 0);
    }
    // the old one shakes the stolen bells loose over the hero
    dropBells(d) {
        Sfx.play('roar'); UI.notify('Pozoj trese ukradena zvona. Pazi glavu!');
        for (let i = 0; i < (d.rage ? 10 : 6); i++) {
            const tx = this.player.x + rnd(-200, 200), ty = this.player.y + rnd(-150, 150);
            this.time.delayedCall(i * 260, () => {
                if (!fighting(d)) return;
                const ring = this.add.ellipse(tx, ty, 110, 48, 0xff5020, 0.3).setDepth(-40).setStrokeStyle(3, 0xffd060, 0.95);
                const b = Things.place(this, 'falling', tx, ty - 640).setDepth(80001).setAngle(rnd(-14, 14));
                this.tweens.add({ targets: ring, scale: { from: 0.4, to: 1 }, duration: 1100 });
                this.tweens.add({ targets: b, y: ty - 24, duration: 1100, ease: 'Quad.in', onComplete: () => {
                    ring.destroy(); Sfx.play('gong'); this.cameras.main.shake(200, 0.008); this.dust(tx, ty, 9, 50);
                    this.tweens.add({ targets: b, y: ty - 60, angle: b.angle * 3, alpha: 0, duration: 420, ease: 'Quad.out', onComplete: () => b.destroy() });
                    if (fighting(d) && dist(tx, ty, this.player.x, this.player.y) < 62) this.hurtPlayer(32, tx, ty, 300);
                } });
            });
        }
    }
    hurtDragon(d, dmg, opts = {}) {
        if (!fighting(d)) return;
        if (d.def.skyborn && d.state === 'fly') { if (this.now > (d.shrugAt || 0)) { d.shrugAt = this.now + 1200; this.floatText(d.x, d.y - d.alt - 200, 'Ni ne osjeća!', '#e0e0e0', 20); } return; }
        // he is too big to turn white with every blow, so he only darkens and sparks fly
        d.hp -= dmg; d.spr.setTint(0xffa090); this.sparks(d.x + rnd(-60, 60) * d.def.size, d.y - d.alt - 100 * d.def.size, d.alt > 30 ? 80001 : d.y + 6);
        this.time.delayedCall(90, () => d.spr.active && d.spr.clearTint());
        this.floatText(d.x + rnd(-50, 50), d.y - d.alt - 150 * d.def.size, String(Math.max(1, Math.round(dmg))), opts.col || '#fff0b0', 23);
        Sfx.play('hit');
        if (d.hp <= 0) this.dragonDie(d);
        else if (d.def.skyborn && !d.rage && d.hp < d.maxHp / 2) {
            d.rage = true; d.stateUntil = this.now; while (Art.pozojFrame(this, d.k, 'rage'));
            UI.big('Pozoj se razbjesnio', 'Tek se sad probudio do kraja!'); this.cameras.main.shake(700, 0.01);
        }
    }
    // too far from its lair it gives up, and it is whole again when somebody comes back
    dragonLeave(d) {
        d.state = 'leave'; Sfx.play('roar'); UI.notify(d.def.name + ' se vraća u svoje gnijezdo.');
        this.tweens.add({ targets: d.spr, alpha: 0, delay: 1200, duration: 1300, onComplete: () => this.dropDragon(d) });
    }
    dropDragon(d) { d.spr.destroy(); d.shadow.destroy(); this.dragons = this.dragons.filter(x => x !== d); }
    dragonDie(d) {
        d.hp = 0; d.state = 'dead'; S.killed[d.k] = true;
        Sfx.play('roar'); this.cameras.main.shake(800, 0.01); this.addXP(d.def.xp);
        for (const pr of this.proj) if (pr.foe) pr.life = 0;
        if (d.k === 'young') { this.give('zub'); this.winBell('mara'); } else this.setQ(4);
        this.time.delayedCall(1600, () => {
            Sfx.play('gift');
            for (let i = 0; i < 50; i++) this.puff(d.x + rnd(-150, 150), d.y - rnd(0, 90), 'glow', { vx: rnd(-30, 30), vy: rnd(-150, -50), life: rnd(1200, 2400), s0: 0.9, s1: 0.1, tint: pick([0xffd060, 0xffa040, 0xfff0c0]), blend: true, depth: 80002 });
            UI.big(d.k === 'old' ? 'Stari Pozoj spava' : 'Tučonosac je pao', d.k === 'old' ? 'Ovaj put zauvijek.' : 'Među granama gnijezda leži Mara.');
            this.tweens.add({ targets: [d.spr], alpha: 0, delay: 14000, duration: 2500, onComplete: () => this.dropDragon(d) });
        });
        this.save();
    }

    // ---------- what Dudek does ----------
    pointer() { const q = this.input.activePointer; return this.cameras.main.getWorldPoint(q.x, q.y); }
    aimAngle() { const w = this.pointer(); return Math.atan2(w.y - (this.player.y - 28), w.x - this.player.x); }

    attack() {
        if (this.now < this.atkReady) return;
        if (S.hand === 'bow' && S.bow) { this.fireArrow(); return; }
        const p = this.player, power = this.keys.SHIFT.isDown && S.sp >= 25, ang = this.aimAngle(), dmg = ITEMS[S.weapon].dmg * (power ? 2.2 : 1) * strength(), reach = power ? 72 : 62, px = p.x, py = p.y - 20;
        if (power) { S.sp -= 25; this.spUseAt = this.now; }
        this.atkReady = this.now + (power ? 750 : 420); p.motion.strike(); Sfx.play('swing');
        this.slash(px + Math.cos(ang) * 22, py - 6 + Math.sin(ang) * 22, ang, power);
        for (const f of this.foes.slice()) { const fy = f.y - 20 * f.size, fd = dist(px, py, f.x, fy); if (fd < reach + f.def.rad && (fd < f.def.rad || Math.abs(angDiff(Math.atan2(fy - py, f.x - px), ang)) < 1.25)) this.hurtFoe(f, dmg, ang, power ? 260 : 120, { breaks: power }); }
        for (const d of this.dragons) if (d.alt < 40 && this.dragonGap(d, px, py) < reach && (Math.abs(p.y - d.y) < 50 || Math.sign(d.y - 40 - py) === Math.sign(Math.sin(ang)) || Math.abs(Math.cos(ang)) > 0.7)) this.hurtDragon(d, dmg);
    }
    // a quick leap out of the way, back from the pointer when standing still
    dodge() {
        if (this.now < this.dodgeReady || this.dash && this.now < this.dash.until) return;
        if (S.sp < DODGE.cost) { UI.notify('Nemaš snage za odskok.'); this.dodgeReady = this.now + 400; return; }
        S.sp -= DODGE.cost; this.spUseAt = this.now; this.dodgeReady = this.now + DODGE.wait; this.atkReady = Math.max(this.atkReady, this.now + DODGE.ms);
        this.rush(this.aimAngle() + Math.PI, DODGE.speed, DODGE.ms, DODGE.safe); this.dash.leap = true;
        this.dust(this.player.x, this.player.y, 5, 10); Sfx.play('swing');
    }
    // carries the hero the way he is walking, or along ang, and nothing can hurt him meanwhile
    rush(ang, speed, ms, safe) {
        const [vx, vy] = this.steer(), a = vx || vy ? Math.atan2(vy, vx) : ang;
        this.dash = { until: this.now + ms, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed }; this.invulnUntil = Math.max(this.invulnUntil, this.now + safe);
    }
    fireArrow() {
        if (S.arrows <= 0) { UI.notify('Nemaš strijela. Tipka Q vraća oružje u ruke.'); this.atkReady = this.now + 400; return; }
        const p = this.player, dir = p.flipX ? -1 : 1;
        S.arrows--; this.atkReady = this.now + 650; p.motion.strike();
        this.shoot({ x: p.x + dir * 12, y: p.y - 38, ang: this.aimFrom(p.x + dir * 12, p.y - 38), speed: 720, dmg: ITEMS[S.bow].dmg * strength(), tex: 'arrow' });
        Sfx.play('arrow');
    }
    aimFrom(x, y) { const w = this.pointer(); return dist(x, y, w.x, w.y) < 30 ? this.aimAngle() : Math.atan2(w.y - y, w.x - x); }
    get spell() { return SPELLS[S.spells[S.spell]]; }
    castPress() {
        const sp = this.spell, p = this.player, dir = p.flipX ? -1 : 1;
        if (sp.kind !== 'bolt' || this.now < this.castReady) return;
        if (S.mp < sp.cost) { UI.notify('Nemaš dovoljno čarolije.'); this.castReady = this.now + 400; return; }
        S.mp -= sp.cost; this.mpUseAt = this.now; this.castReady = this.now + 550; p.motion.strike();
        this.shoot({ x: p.x + dir * 18, y: p.y - 34, ang: this.aimFrom(p.x + dir * 18, p.y - 34), speed: sp.speed, dmg: sp.dmg * strength(), tex: sp.tex, slow: sp.slow, spell: true });
        Sfx.play(sp.slow ? 'ice' : 'bolt');
    }
    castHold(dt) {
        const sp = this.spell, p = this.player;
        if (this.locked() || !(this.input.activePointer.rightButtonDown() || this.keys.F.isDown) || sp.kind === 'bolt' || S.mp <= 0) return;
        S.mp = Math.max(0, S.mp - sp.cost * dt); this.mpUseAt = this.now;
        const ang = this.aimAngle(), ox = p.x + Math.cos(ang) * 18, oy = p.y - 30 + Math.sin(ang) * 14;
        this.lights.now(ox, oy, 170, sp.kind === 'heal' ? '#ffe08a' : '#ff9a40');
        if (sp.kind === 'heal') {
            S.hp = Math.min(S.hpMax, S.hp + sp.amt * dt);
            if (Math.random() < 0.5) this.puff(p.x + rnd(-20, 20), p.y - rnd(0, 50), 'glow', { vy: -55, life: 650, s0: 0.35, s1: 0.05, tint: pick([0xfff0a0, 0xffffff]), blend: true, depth: p.y + 2 });
            if (this.now > this.tick) { this.tick = this.now + 400; Sfx.play('heal'); }
            return;
        }
        for (let i = 0; i < 2; i++) { const s = ang + rnd(-0.25, 0.25), v = rnd(270, 350); this.puff(ox, oy, 'glow', { vx: Math.cos(s) * v, vy: Math.sin(s) * v, life: 380, s0: 0.25, s1: 1.1, tint: pick([0xff6a1c, 0xffa030, 0xffe070]), blend: true, depth: p.y + 5 }); }
        if (this.now < this.tick) return;
        this.tick = this.now + 150; Sfx.play('fire');
        const dmg = sp.dmg * 0.15 * strength();
        for (const f of this.foes.slice()) { const fy = f.y - f.tall * 0.45; if (dist(ox, oy, f.x, fy) < 135 + f.def.rad && Math.abs(angDiff(Math.atan2(fy - oy, f.x - ox), ang)) < 0.45) this.hurtFoe(f, dmg, ang, 0, { col: '#ffb050' }); }
        for (const d of this.dragons) if (d.alt < 40 && this.dragonGap(d, ox, oy) < 130 && this.dragonAhead(d, ox, oy, ang, 0.8)) this.hurtDragon(d, dmg, { col: '#ffb050' });
    }
    toggleHand() { if (!S.bow) { UI.notify('Nemaš luk. Kovač Miška ima jedan.'); return; } S.hand = S.hand === 'bow' ? 'melee' : 'bow'; this.dressHero(); Sfx.play('click'); }
    cycleSpell() { S.spell = (S.spell + 1) % S.spells.length; UI.notify('Čarolija: ' + this.spell.name); Sfx.play('click'); }

    // the hand bell with the voices of the three sisters
    toll(id) {
        const lvl = S.tolls[id] || 0, T = TOLLS[id], p = this.player;
        if (!lvl) { if (!Object.keys(S.tolls).length) UI.notify('Još nemaš ručno zvonce.'); return; }
        if (this.now < (this.tollReady[id] || 0)) { UI.notify('Zvonce još bruji.'); return; }
        this.tollReady[id] = this.now + T.cd[lvl]; this.ringing = this.now + 520;
        const ang = this.aimAngle(), px = p.x, py = p.y - 26;
        this.floatText(px, py - 62, T.cries[lvl], '#ffe070', 30); Sfx.play(id);
        if (id === 'grom') {
            const range = [0, 150, 200, 260][lvl], kb = [0, 350, 550, 850][lvl], dmg = [0, 8, 14, 22][lvl];
            this.cameras.main.shake(300 + lvl * 100, 0.004 * lvl); this.wave(px, py, ang, range, 0xffe08a, 0.75);
            for (const f of this.foes.slice()) { const a = Math.atan2(f.y - 20 - py, f.x - px); if (dist(px, py, f.x, f.y - 20) < range + f.def.rad && Math.abs(angDiff(a, ang)) < 0.75) this.hurtFoe(f, dmg, a, kb * (f.def.heavy || f.def.boss ? 0.4 : 1) / 2.2, { stun: 700 + lvl * 400, col: '#ffe9a0', breaks: true }); }
            for (const d of this.dragons) if (d.alt < 40 && this.dragonGap(d, px, py) < range && this.dragonAhead(d, px, py, ang, 1)) this.hurtDragon(d, dmg * 1.5, { col: '#ffe9a0' });
            for (const pr of this.proj) if (pr.foe && dist(px, py, pr.x, pr.y) < range) pr.life = 0;
        } else if (id === 'vihor') {
            this.rush(ang, 1150, 240, 300);
        } else {
            this.cameras.main.shake(500, 0.008); this.wave(px, py, ang, 520, 0xb8a0ff, 0.9);
            for (const d of this.dragons) {
                const dy = d.y - d.alt * 0.6;
                if (d.state !== 'fly' || dist(px, py, d.x, dy) > 640) continue;
                // no use yet: the bell is ready again as soon as he can hear it
                if (this.now < d.deafUntil) { this.tollReady[id] = d.deafUntil; UI.notify('Još mu tutnji u ušima i ne čuje zvono. Izdrži!'); }
                else { d.felled = true; d.state = 'land'; d.landX = d.x; d.landY = clamp(d.y, p.y - 60, p.y + 60); this.floatText(d.x, d.y - d.alt - 190, 'Pada!', '#d8c8ff', 28); }
            }
        }
    }

    quickPotion(stat) {
        const id = { hp: ['gibanica', 'caj'], mp: ['medica'], sp: ['jabuka', 'gemist'] }[stat], miss = S[stat + 'Max'] - S[stat];
        // the small bite first when it is enough
        const have = id.filter(i => this.has(i)).sort((a, b) => (ITEMS[a].amt >= miss ? 0 : 1) - (ITEMS[b].amt >= miss ? 0 : 1) || (miss > 40 ? ITEMS[b].amt - ITEMS[a].amt : ITEMS[a].amt - ITEMS[b].amt));
        if (!have.length) { UI.notify('Nemaš ništa takvo u torbi.'); return; }
        if (miss < 1) { UI.notify('Ne treba ti.'); return; }
        this.useItem(have[0]);
    }
    useItem(id) {
        const it = ITEMS[id]; if (!it || !this.has(id)) return;
        if (it.kind === 'potion') { S[it.stat] = Math.min(S[it.stat + 'Max'], S[it.stat] + it.amt); this.take(id); Sfx.play('heal'); UI.notify('Potrošeno: ' + it.name); }
        else if (it.kind === 'weapon') { S.weapon = id; S.hand = 'melee'; Sfx.play('clang'); } else if (it.kind === 'armor') { S.armor = id; Sfx.play('clang'); } else if (it.kind === 'bow') { S.bow = id; S.hand = 'bow'; Sfx.play('click'); }
        else if (it.kind === 'tome') { if (!S.spells.includes(it.spell)) S.spells.push(it.spell); S.spell = S.spells.indexOf(it.spell); this.take(id); UI.big('Nova čarolija', SPELLS[it.spell].name); Sfx.play('level'); }
        this.dressHero();
    }

    interact() {
        const t = this.focus; if (!t) return;
        if (t.npc) { t.npc.spr.setFlipX(this.player.x < t.npc.spr.x); UI.openDialog(t.npc.id); return; }
        const ob = t.obj, o = ob.o;
        if (o.door) this.changeMap(o.door);
        else if (o.t === 'chest') { S.opened[o.id] = true; Things.change(this, ob.img, 'chest_open'); Sfx.play('open'); this.sparkle(o.x, o.y - 20); for (const k in o.loot) if (k === 'gold') this.addGold(o.loot[k]); else this.give(k, o.loot[k]); this.save(); }
        else if (o.t === 'shrine') { restore(); Sfx.play('heal'); this.sparkle(o.x, o.y - 40); UI.big('Mir', 'Zdravlje, čarolija i snaga su obnovljeni.'); this.save(); }
        else if (o.t === 'sign') UI.notify(o.label);
        else if (o.t === 'hint') UI.notify('Na dasci su urezana tri zvona: najprije veliko, onda malo, pa srednje. Ispod piše: "Otac, dijete, mati."');
        else if (o.t === 'ring_bell') this.ringPuzzle(ob);
        else if (o.t === 'cage') {
            if (this.alive('gubavica')) { UI.notify('Gubavica ne da nikome blizu krletke!'); return; }
            Things.change(this, ob.img, 'cage_open'); this.give('pevec'); Sfx.play('crow'); S.f.pevec = 2; this.questUpdate('pevec', 'Vikač je slobodan!');
        } else if (o.t === 'darkdoor') {
            if (!this.has('pevec')) { UI.notify('Mrak je ovdje gust kao pekmez i gleda te. Boji se samo jutra... ili onoga tko ga najavljuje.'); return; }
            S.flags.darkOpen = true; Sfx.play('crow'); UI.big('KUKURIKU!', 'Mrak pomisli da je jutro i pobjegne.');
            for (let i = 0; i < 24; i++) this.puff(o.x + rnd(-50, 50), o.y + rnd(-30, 20), 'glow', { vx: rnd(-90, 90), vy: rnd(-90, 90), life: 900, s0: 1, s1: 0.1, tint: 0x4a2a6a, depth: o.y + 60 });
            this.openBarrier(ob); this.save();
        } else if (o.t === 'bell_heap') { this.winBell('jana'); this.sparkle(o.x, o.y - 80); Sfx.play('gift'); }
    }
    ringPuzzle(ob) {
        const i = ob.o.idx; Sfx.play('bell' + i); this.wave(ob.o.x, ob.o.y - 50, 0, 60, 0xffe08a, Math.PI);
        this.tweens.add({ targets: ob.img, angle: { from: -5, to: 5 }, duration: 110, yoyo: true, repeat: 3, onComplete: () => ob.img.setAngle(0) });
        if (S.flags.gateOpen) return;
        this.rung.push(i);
        if (this.rung.some((v, k) => v !== BELL_ORDER[k])) { const first = i === BELL_ORDER[0]; UI.notify('Odjek zvuči krivo. Zvona se smire, a nešto u zidu zaškripi zubima.'); this.rung = first ? [i] : []; if (this.foes.length < 40) this.spawnFoe('voluharica', ob.o.x + 60, ob.o.y + 50).hunting = true; return; }
        if (this.rung.length < 3) return;
        S.flags.gateOpen = true; const gate = this.objs.find(x => x.o.t === 'gate'); if (gate) this.openBarrier(gate);
        UI.notify('Tri se glasa slože i vrata u tunelu na zapadu popuste.'); Sfx.play('gift'); this.save();
    }
    openBarrier(ob) {
        Sfx.play('door'); this.cameras.main.shake(600, 0.003);
        if (ob.solid) { ob.solid.destroy(); ob.solid = null; }
        this.tweens.add({ targets: ob.img, alpha: 0, duration: 1000, onComplete: () => ob.img.destroy() });
        this.objs = this.objs.filter(x => x !== ob);
    }

    // ---------- bag, purse, story ----------
    has(id) { return (S.inv[id] || 0) > 0; }
    give(id, n = 1) {
        if (id === 'strijele') S.arrows += n; else S.inv[id] = (S.inv[id] || 0) + n;
        UI.notify('Dobiveno: ' + (id === 'strijele' ? 'strijele' : ITEMS[id].name) + (n > 1 ? ' (' + n + ')' : ''), id); Sfx.play('pickup');
    }
    take(id, n = 1) { S.inv[id] = Math.max(0, (S.inv[id] || 0) - n); if (!S.inv[id]) delete S.inv[id]; }
    addGold(n) { S.gold += n; UI.notify('+' + n + ' zlatnika', 'gold'); Sfx.play('coin'); }
    addXP(n) {
        S.xp += n;
        while (S.xp >= xpNeed(S.level)) { S.xp -= xpNeed(S.level); S.level++; S.lvlPending++; Sfx.play('level'); UI.big('Razina ' + S.level, 'Pritisni L i odaberi što ćeš ojačati.'); }
    }
    alive(uid) { return this.foes.some(f => f.uid === uid && f.hp > 0); }
    setQ(n) {
        S.q = n; this.questUpdate('main', n === 5 ? 'Zadatak dovršen' : n === 1 ? 'Novi zadatak' : 'Zadatak ažuriran');
        if (n >= 4) for (const ob of this.objs) if (ob.o.t === 'empty_frame') Things.change(this, ob.img, 'full_frame');
    }
    questUpdate(id, title) { const q = QUESTS[id], st = q.stages[q.get()]; UI.big(title, q.name); if (st) UI.notify(st.d); Sfx.play('quest'); this.save(); }
    learnToll(id, lvl) { S.tolls[id] = Math.max(S.tolls[id] || 0, lvl); UI.big(TOLLS[id].name, 'Tipka ' + TOLLS[id].key + ' — ' + TOLLS[id].what); Sfx.play('gift'); }
    save() { if (this.dead || this.changing) return; if (this.player) { S.x = this.player.x; S.y = this.player.y; } S.map = this.M.id; saveGame(); }

    changeMap(door) {
        if (this.changing) return;
        this.changing = true; S.map = door.to; S.x = door.x; S.y = door.y; saveGame(); Sfx.play('door');
        this.player.body.setVelocity(0, 0); this.cameras.main.fadeOut(450);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
    }
    fastTravel(id) {
        if (this.inCombat()) { UI.notify('Ne možeš na put dok te netko lovi.'); return; }
        const { x, y } = spot(...this.M.locs[id].to);
        S.time = (S.time + 60 + dist(this.player.x, this.player.y, x, y) / TILE * 3) % 1440;
        this.player.body.reset(x, y); this.cameras.main.centerOn(x, y).fadeIn(600); this.save();
    }
    inCombat() { return this.dragons.some(fighting) || this.foes.some(f => f.hunting && dist(f.x, f.y, this.player.x, this.player.y) < 700); }

    hurtPlayer(dmg, sx, sy, kb = 0) {
        const p = this.player;
        if (this.dead || this.changing || this.now < this.invulnUntil) return;
        const real = Math.max(1, dmg * 100 / (100 + ITEMS[S.armor].armor * 1.6));
        S.hp -= real; this.lastHurt = this.now; p.motion.flinch();
        p.setTintFill(0xff6040); this.time.delayedCall(90, () => p.active && p.clearTint());
        Sfx.play('hurt'); UI.hurt(real); this.cameras.main.shake(120, 0.003);
        if (kb) { const a = Math.atan2(p.y - sy, p.x - sx); this.kb = { until: this.now + 180, vx: Math.cos(a) * kb, vy: Math.sin(a) * kb }; }
        if (S.hp <= 0) this.die();
    }
    die() {
        S.hp = 0; this.dead = true; this.player.body.setVelocity(0, 0); this.show(this.player, 'fall');
        this.time.delayedCall(200, () => this.player.setFrame('down')); Sfx.play('die'); Sfx.setMood(this.M.dark ? 'under' : 'calm');
        this.time.delayedCall(1100, () => UI.death());
    }

    // ---------- things that fly, sparks and waves ----------
    shoot(o) { const spr = Things.place(this, o.tex, o.x, o.y).setRotation(o.ang).setDepth(o.high ? 80000 : o.y + 40); this.proj.push({ ...o, spr, vx: Math.cos(o.ang) * o.speed, vy: Math.sin(o.ang) * o.speed, life: o.life || 1.4 }); }
    updateProj(dt) {
        const p = this.player;
        for (const pr of this.proj) {
            if (pr.life <= 0) { this.burst(pr); continue; }
            pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt; pr.spr.setPosition(pr.x, pr.y);
            if (!pr.high) pr.spr.setDepth(pr.y + 40);
            if (pr.tex === 'hail') pr.spr.rotation += dt * 9;
            if (pr.fire || pr.spell) { this.lights.now(pr.x, pr.y, 130, pr.slow ? '#8ad8ff' : '#ff9a40'); if (Math.random() < 0.6) this.puff(pr.x, pr.y, 'glow', { life: 300, s0: 0.4, s1: 0.05, tint: pr.slow ? 0x9fe8ff : 0xff8a2a, blend: true, depth: pr.spr.depth - 1 }); }
            const tile = this.layer.getTileAtWorldXY(pr.x, pr.y + 26);
            if (!pr.high && (!tile || (tile.collides && tile.index !== TL.WATER))) pr.life = 0;
            else if (pr.foe) { if (!this.dead && dist(pr.x, pr.y, p.x, p.y - 28) < 22) { if (pr.slow && this.now >= this.invulnUntil) this.slowUntil = this.now + 2500; this.hurtPlayer(pr.dmg, pr.x - pr.vx, pr.y - pr.vy, pr.high ? 120 : 40); pr.life = 0; } }
            else {
                const f = this.foes.find(q => !q.dormant && dist(pr.x, pr.y, q.x, q.y - q.tall * 0.48) < q.def.rad + 10);
                if (f) { this.hurtFoe(f, pr.dmg, Math.atan2(pr.vy, pr.vx), 90, { slow: pr.slow, col: pr.spell ? (pr.slow ? '#9fe8ff' : '#ffb050') : undefined }); pr.life = 0; }
                else for (const d of this.dragons) if (fighting(d) && Math.min(this.dragonGap(d, pr.x, pr.y, d.alt + 50), this.dragonGap(d, pr.x, pr.y)) < 34) { this.hurtDragon(d, pr.dmg); pr.life = 0; break; }
            }
            if (pr.life <= 0) this.burst(pr);
        }
        this.proj = this.proj.filter(pr => pr.life > 0 || void pr.spr.destroy());
    }
    burst(pr) {
        const c = pr.tex === 'arrow' ? 0xe8c890 : pr.tex === 'slime' ? 0xa8e03a : pr.slow || pr.tex === 'hail' ? 0xbfeaff : 0xff8a2a, small = pr.tex === 'arrow';
        for (let i = 0; i < (small ? 3 : 10); i++) this.puff(pr.x, pr.y, small ? 'spark' : 'glow', { vx: rnd(-130, 130), vy: rnd(-130, 130), life: 380, s0: small ? 1 : 0.45, s1: 0.05, blend: !small, tint: c, depth: pr.y + 45 });
    }
    // one cheap particle: it moves, changes size and fades
    puff(x, y, tex, o) {
        if (this.fx.length > 420) return;
        if (tex === 'hail') Things.ensure(this, tex);
        const img = this.add.image(x, y, tex).setDepth(o.depth || y + 30).setScale(o.s0).setBlendMode(o.blend ? 'ADD' : 'NORMAL'); if (o.tint !== undefined) img.setTint(o.tint);
        this.fx.push({ img, x, y, vx: o.vx || 0, vy: o.vy || 0, life: o.life, max: o.life, s0: o.s0, s1: o.s1, a0: o.alpha || 1 });
    }
    updateFx(ms) {
        for (const f of this.fx) { f.life -= ms; f.x += f.vx * ms / 1000; f.y += f.vy * ms / 1000; const t = clamp(1 - f.life / f.max, 0, 1); f.img.setPosition(f.x, f.y).setScale(f.s0 + (f.s1 - f.s0) * t).setAlpha(f.a0 * (1 - t * t)); if (f.life <= 0) f.img.destroy(); }
        this.fx = this.fx.filter(f => f.life > 0);
    }
    dust(x, y, n, r) { for (let i = 0; i < n; i++) this.puff(x + rnd(-r, r), y + rnd(-r, r) * 0.25, 'glow', { vx: rnd(-60, 60), vy: rnd(-45, 0), life: rnd(500, 900), s0: 0.6, s1: 1.4, tint: this.M.dark ? 0xb08a60 : 0xd8c090, alpha: 0.45, depth: y + 6 }); }
    sparks(x, y, depth) { for (let i = 0; i < 6; i++) this.puff(x, y, 'spark', { vx: rnd(-150, 150), vy: rnd(-180, 40), life: 320, s0: 1.6, s1: 0.3, tint: pick([0xffe08a, 0xff8a4a, 0xffffff]), depth }); }
    sparkle(x, y) { for (let i = 0; i < 16; i++) this.puff(x + rnd(-20, 20), y + rnd(-14, 14), 'glow', { vx: rnd(-50, 50), vy: rnd(-120, -30), life: rnd(500, 1000), s0: 0.35, s1: 0.04, tint: pick([0xffe08a, 0xffffff, 0xffb040]), blend: true, depth: y + 90 }); }
    slash(x, y, ang, big) {
        const g = this.add.graphics().setDepth(this.player.y + 40), r = big ? 46 : 36;
        for (const [w, c, a] of [[big ? 15 : 10, big ? 0xffc850 : 0xfff6dc, 0.35], [big ? 6 : 4, 0xffffff, 0.9]]) { g.lineStyle(w, c, a); g.beginPath(); g.arc(x - Math.cos(ang) * 14, y - Math.sin(ang) * 14, r, ang - 1.05, ang + 1.05); g.strokePath(); }
        this.tweens.add({ targets: g, alpha: 0, duration: 190, onComplete: () => g.destroy() });
    }
    // rings of sound spreading over an arc
    wave(x, y, ang, range, col, spread) {
        for (const wait of [0, 110, 220]) {
            const g = this.add.graphics().setDepth(80003);
            this.tweens.addCounter({ from: 0.08, to: 1, duration: 420, delay: wait, ease: 'Quad.out', onUpdate: t => { const v = t.getValue(); g.clear(); for (const [w, a] of [[13, 0.25], [5, 0.9]]) { g.lineStyle(w * (1.3 - v), col, a * (1 - v)); g.beginPath(); g.arc(x, y, range * v, ang - spread, ang + spread); g.strokePath(); } }, onComplete: () => g.destroy() });
        }
    }
    floatText(x, y, str, col = '#ffffff', size = 18) {
        const t = this.add.text(x, y, str, { fontFamily: FONT, fontSize: size + 'px', color: col, stroke: Brush.INK, strokeThickness: 5 }).setOrigin(0.5).setDepth(90020).setResolution(K).setScale(0.6);
        this.tweens.add({ targets: t, scale: 1, duration: 130, ease: 'Back.out' }); this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 900, delay: 350, onComplete: () => t.destroy() });
    }

    // ---------- every frame ----------
    steer() { const k = this.keys, d = (a, b) => (k[a].isDown || k[b].isDown ? 1 : 0); return [d('D', 'RIGHT') - d('A', 'LEFT'), d('S', 'DOWN') - d('W', 'UP')]; }
    update(time, ms) {
        ms = Math.min(ms, 50); this.now += ms;
        const dt = ms / 1000, now = this.now, p = this.player;
        S.time = (S.time + dt * 2) % 1440;
        this.ground.update(this.cameras.main.worldView.width ? this.cameras.main.worldView : new Phaser.Geom.Rectangle(p.x - W / 2, p.y - H / 2, W, H), now < 200 ? 0 : 1);

        let [vx, vy] = this.locked() ? [0, 0] : this.steer();
        const moving = !!(vx || vy), sprint = moving && this.keys.SHIFT.isDown && S.sp > 1;
        if (vx && vy) { vx *= Math.SQRT1_2; vy *= Math.SQRT1_2; }
        if (sprint) { S.sp = Math.max(0, S.sp - 22 * dt); this.spUseAt = now; if (Math.random() < 0.18) this.dust(p.x, p.y, 1, 8); }
        const speed = (sprint ? 235 : 150) * (now < this.slowUntil ? 0.6 : 1);
        const push = this.dash && now < this.dash.until ? this.dash : this.kb && now < this.kb.until && !this.dead ? this.kb : null;
        if (push) p.body.setVelocity(push.vx, push.vy); else p.body.setVelocity(vx * speed, vy * speed);
        if (push && push === this.dash) { const s = this.add.image(p.x, p.y, p.sheet, p.frame.name).setOrigin(...Art.ORIGIN).setScale(TS).setFlipX(p.flipX).setTint(0x9fe0ff).setAlpha(0.5).setDepth(p.y - 1); this.tweens.add({ targets: s, alpha: 0, duration: 260, onComplete: () => s.destroy() }); }
        if (!this.dead) {
            if (now - this.spUseAt > 700) S.sp = Math.min(S.spMax, S.sp + 20 * dt);
            if (now - this.mpUseAt > 1000) S.mp = Math.min(S.mpMax, S.mp + 7 * dt);
            if (now - this.lastHurt > 4000) S.hp = Math.min(S.hpMax, S.hp + 1.5 * dt);
            p.setFlipX(Math.cos(this.aimAngle()) < 0);
            const frame = p.motion.pick(dt, p.x, p.y, moving, -1, sprint ? 62 : 46), ring = now < this.ringing;
            this.show(p, ring ? 'shout' : push && push.leap ? 'leap' : frame); this.hand.setVisible(ring);
            if (ring) this.hand.setPosition(p.x + (p.flipX ? -16 : 16), p.y - 56).setAngle(Math.sin(now / 45) * 26).setDepth(p.y + 1);
        }
        this.castHold(dt);

        for (const n of this.npcs) {
            const s = n.spr; if (Math.abs(s.x - p.x) > 700 || Math.abs(s.y - p.y) > 560) continue;
            let walk = false;
            if (n.wander && now > n.waitUntil) {
                if (dist(s.x, s.y, n.tx, n.ty) < 3) { n.waitUntil = now + rnd(1500, 4500); const tx = n.home.x + rnd(-n.wander, n.wander), ty = n.home.y + rnd(-n.wander, n.wander) * 0.4; if (this.clear(s.x, s.y, tx, ty)) { n.tx = tx; n.ty = ty; } }
                else { const a = Math.atan2(n.ty - s.y, n.tx - s.x); s.x += Math.cos(a) * 42 * dt; s.y += Math.sin(a) * 42 * dt; s.setFlipX(Math.cos(a) < 0); walk = true; }
            }
            this.show(s, n.motion.pick(dt, s.x, s.y, walk, -1));
        }
        for (const f of this.foes.slice()) this.updateFoe(f, dt);
        for (const d of this.dragons) this.updateDragon(d, dt);
        this.updateProj(dt); this.updateFx(ms); this.triggers(); this.lookAround(); this.sway(); this.fade();
        Sfx.setMood(!this.dead && this.inCombat() ? 'battle' : this.M.dark ? 'under' : 'calm');
        if (now > this.saveAt) { this.saveAt = now + 20000; if (!this.inCombat()) this.save(); }
        this.drawBars(); this.lights.update(p, time / 1000); this.life(time, dt); UI.tick(ms);
    }
    // nothing solid between two spots close to each other
    clear(x0, y0, x1, y1) { const hit = this.solids.getChildren(), n = Math.ceil(dist(x0, y0, x1, y1) / 10); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, t = this.layer.getTileAtWorldXY(x, y); if (!t || t.collides || hit.some(z => Math.abs(x - z.x) < z.width / 2 + 12 && Math.abs(y - z.y) < z.height / 2 + 8 && z.width > 1)) return false; } return true; }
    triggers() {
        if (this.M.dark || this.locked()) return;
        const p = this.player, near = (x, y, r) => dist(p.x, p.y, tilePx(x), tilePx(y)) < r;
        const awake = { young: S.q >= 1 && !S.killed.young, old: S.q === 3 && !S.killed.old };
        // the pozoji are painted picture by picture while the hero is still on the way
        for (const k in LAIRS) {
            const L = LAIRS[k]; if (!awake[k]) continue;
            if (near(L.x, L.y, 1000) && !Art.pozojFrame(this, k) && FOES[k].skyborn) Art.pozojFrame(this, k, 'rage');
            if (!this.dragons.length && near(L.x, L.y, L.wake)) this.spawnDragon(k, ...L.from.map(tilePx));
        }
        for (const k in this.M.locs) { const L = this.M.locs[k]; if (!S.found[k] && near(L.x, L.y, (Math.max(L.r, 3) + 4) * TILE)) { S.found[k] = true; UI.big(L.name, 'Novo mjesto na karti'); Sfx.play('quest'); this.save(); } }
    }
    // what the hero can use right now
    lookAround() {
        this.focus = null; if (this.locked()) return;
        const p = this.player; let best = 9999;
        const offer = (d, range, f) => { if (d < range && d < best) { best = d; this.focus = f; } };
        for (const n of this.npcs) offer(dist(p.x, p.y, n.spr.x, n.spr.y), 58, { npc: n, label: n.def.name });
        for (const ob of this.objs) {
            const o = ob.o, d = dist(p.x, p.y, o.x, o.y + 6), use = (label, range = 54) => offer(d, range, { obj: ob, label });
            if (d > 110) continue;
            if (o.door) use(o.label, 74); else if (o.t === 'chest') { if (!S.opened[o.id]) use('Otvori škrinju'); } else if (o.t === 'shrine') use('Zastani kraj kapelice'); else if (o.t === 'sign') use('Pročitaj putokaz');
            else if (o.t === 'hint') use('Pogledaj dasku', 74); else if (o.t === 'ring_bell') use('Pozvoni', 62); else if (o.t === 'darkdoor') use('Zagledaj se u mrak', 90);
            else if (o.t === 'cage') { if (S.f.pevec < 2) use('Otvori krletku', 64); } else if (o.t === 'bell_heap') { if (S.f.jana < 2 && S.killed.krtolin) use('Uzmi zvono Janu', 100); }
        }
    }
    // whatever hides the hero turns half see-through
    fade() {
        const p = this.player;
        for (const t of this.tallThings) { if (!t.visible || Math.abs(t.x - p.x) > 700) continue; const w = t.displayWidth * 0.4, h = t.displayHeight * 0.86, to = p.y < t.y - 8 && p.y > t.y - h && Math.abs(p.x - t.x) < w ? 0.42 : 1; if (t.alpha !== to) t.setAlpha(Math.abs(to - t.alpha) < 0.03 ? to : t.alpha + (to - t.alpha) * 0.2); }
    }
    // fluff off the poplars by the water, fireflies at night, dust under the ground; rings on the river
    life(time, dt) {
        const v = this.cameras.main.worldView, dark = this.M.dark, night = this.lights.night > 0.6 && !dark, river = !dark && this.player.y < tilePx(32);
        this.motes.forEach((m, i) => {
            const on = night ? i < 34 : dark ? i < 26 : i < (river ? 46 : 8); m.img.setVisible(on); if (!on) return;
            const s = time / 1000 + m.p;
            m.u += dt * (night ? Math.sin(s * 0.7) * 0.03 : dark ? 0.004 : 0.03); m.v += dt * (night ? Math.cos(s * 0.9) * 0.03 : Math.sin(s) * 0.02 + 0.008);
            const x = ((m.u - v.x / v.width) % 1 + 1) % 1, y = ((m.v - v.y / v.height) % 1 + 1) % 1;
            m.img.setTexture(night || dark ? 'glow' : 'fluff').setPosition(v.x + x * v.width, v.y + y * v.height).setDepth(night ? 90005 : 79000).setBlendMode(night ? 'ADD' : 'NORMAL').setTint(night ? 0xd8ff6a : dark ? 0xe8c890 : 0xffffff)
                .setScale(night ? 0.16 * m.s : dark ? 0.07 * m.s : m.s * 0.7).setAlpha(night ? Math.max(0, Math.sin(s * 1.7)) : dark ? 0.5 : 0.8);
        });
        if (!dark && Math.random() < dt * 14) { const x = rnd(v.x, v.right), y = rnd(v.y, v.bottom), t = this.layer.getTileAtWorldXY(x, y); if (t && t.index === TL.WATER) { const r = this.add.image(x, y, 'ripple').setDepth(-900).setScale(0.3).setAlpha(0.9); this.tweens.add({ targets: r, scale: 1.1, alpha: 0, x: x + 16, duration: 1700, onComplete: () => r.destroy() }); } }
    }
    drawBars() {
        const g = this.gfx.clear(), v = this.cameras.main.worldView;
        for (const f of this.foes) { if (f.hp >= f.maxHp || f.sleep || f.def.boss || !v.contains(f.x, f.y)) continue; const w = 40, y = f.y - f.tall - 12; g.fillStyle(0x2a1a14, 0.9).fillRoundedRect(f.x - w / 2 - 2, y - 2, w + 4, 9, 4); g.fillStyle(0xe0302a, 1).fillRoundedRect(f.x - w / 2, y, Math.max(5, w * f.hp / f.maxHp), 5, 2); }
    }
}
