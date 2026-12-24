// What the player sees of the bodies that the rules move about. A Skins object lays a painted
// figure over every unseen physics sprite, after each physics step, and picks the frame that suits
// what the sprite is doing. It only reads the game, and its chance comes from a generator of its
// own, so that nothing here can change how a level plays.
class Skins {
    constructor(scene) {
        this.scene = scene; this.worn = []; this.bits = []; this.R = Brush.rng(5); this.time = 0;
        this.pool = [];
    }
    get left() { return this.scene.viewLeft; }

    // the rules' own sprite is never drawn, but stays "visible" so that they can hide it themselves
    hide(src) { this.scene.cameras.main.ignore(src); return src; }
    // pick(src, skin) → frame; turned: the picture faces the other way than the sprite
    wear(src, key, pick = null, turned = false) {
        this.hide(src);
        const pic = Art.put(this.scene, key, src.x, src.y), skin = { src, pic, pick, turned };
        this.worn.push(skin); this.dress(skin);
        return src;
    }

    dress(skin) {
        const { src, pic } = skin, off = src.x < this.left - 260 || src.x > this.left + VW + 260;
        pic.setVisible(src.visible && !off);
        if (!pic.visible) return;
        // whole canvas pixels, like the camera: otherwise a figure the camera follows shivers by one
        pic.setPosition(Math.round(src.x * RES) / RES, Math.round(src.y * RES) / RES).setDepth(src.depth).setAngle(src.angle).setAlpha(src.alpha)
            .setFlip(src.flipX !== skin.turned, src.flipY);
        if (!src.isTinted) pic.clearTint(); else if (src.tintFill) pic.setTintFill(src.tintTopLeft); else pic.setTint(src.tintTopLeft);
        if (skin.pick) pic.setFrame(skin.pick(src, skin));
    }

    update(dt) {
        if (this.scene.paused) return;
        const s = Math.min(dt, 40) / 1000; this.time += s;
        this.worn = this.worn.filter(k => { if (k.src.active) return true; k.pic.destroy(); return false; });
        for (const k of this.worn) this.dress(k);
        this.bits = this.bits.filter(b => {
            b.age += s;
            if (b.age >= b.life) { b.o.setVisible(false); this.pool.push(b.o); return false; }
            const t = b.age / b.life;
            b.vy += b.fall * s; b.o.x += b.vx * s; b.o.y += b.vy * s; b.o.angle += b.spin * s;
            b.o.setAlpha(t < 0.5 ? 1 : 2 - t * 2).setScale(TS * b.size * (1 + b.grow * t));
            return true;
        });
    }
    // throws a handful of pictures into the air
    burst(key, x, y, n, { speed = 120, up = 0, fall = 0, life = 0.5, size = 1, grow = 0, spin = 0, spread = 6, depth = 21, flat = 1 } = {}) {
        const R = this.R;
        for (let i = 0; i < n; i++) {
            const a = (i + R()) / n * Math.PI * 2, v = speed * (0.5 + R() * 0.6);
            const o = (this.pool.pop() || this.scene.add.image(0, 0, key)).setTexture(key).setVisible(true).setAlpha(1).setAngle(spin ? R() * 360 : 0)
                .setPosition(x + (R() - 0.5) * spread, y + (R() - 0.5) * spread * flat).setDepth(depth).setScale(TS * size);
            this.bits.push({ o, vx: Math.cos(a) * v, vy: Math.sin(a) * v * flat - up, fall, life: life * (0.7 + R() * 0.5), age: 0, size: size * (0.7 + R() * 0.5), grow, spin: spin * (R() < 0.5 ? -1 : 1) });
        }
    }
    dust(x, y, n = 2) { this.burst('puff', x, y - 5, n, { speed: 46, up: 14, life: 0.36, size: 0.55, grow: 0.8, flat: 0.3, depth: 19 }); }

    // ---- Dudek --------------------------------------------------------------------------------------------
    player(p) {
        const g = this.scene, me = { air: false, landed: -1, dustAt: 0, vy: 0, in: false };
        return this.wear(p, 'p_dudek_s', (src, skin) => {
            skin.pic.setTexture('p_' + src.texture.key); // his size
            const now = g.clock, b = src.body, vx = Math.abs(b.velocity.x), low = src.frame.name, n = Figures.WALK_N;
            if (src.star > now && g.mode === 'play' && now > me.dustAt) { me.dustAt = now + 45; this.burst('star', src.x, src.y - (src.size ? 46 : 24), 1, { speed: 30, life: 0.5, size: 0.75, spin: 200, spread: 44, depth: 19 }); }
            if (src.dead || low === 'dead') {
                const wet = [TILE.WATER_T, TILE.LAVA_T].indexOf(g.L.grid[GROUND][Phaser.Math.Clamp(Math.floor(src.x / T), 0, g.L.width - 1)]);
                if (!me.in && low !== 'dead') { me.in = true; if (wet >= 0) this.burst(wet ? 'ember' : 'drop', src.x, GROUND * T + 12, 14, { speed: 130, up: 330, fall: 900, life: 0.8, size: wet ? 0.8 : 1.1, spread: 26 }); }
                return 'dead';
            }
            if (low === 'climb') return 'climb' + Math.floor(src.y / 13) % Figures.CLIMB_N;
            if (low === 'throw') return 'throw';
            if (low === 'jump') { me.air = true; me.vy = b.velocity.y; return Figures.airFrame(b.velocity.y / 700); }
            if (me.air) { me.air = false; if (me.vy > 250) { me.landed = now; this.dust(src.x - 8, src.y); this.dust(src.x + 8, src.y); } }
            if (low === 'skid') { if (now > me.dustAt) { me.dustAt = now + 60; this.dust(src.x + src.facing * -12, src.y, 1); } return 'skid'; }
            if (low === 'stand') return g.phase === 'talk' ? 'cheer' + Math.floor(this.time * 9) % Figures.WAVE_N : now - me.landed < 90 ? 'crouch' : 'idle' + Math.floor(this.time * 7) % Figures.IDLE_N;
            const run = vx > 280, stride = (run ? 150 : 96) * (src.size ? 1 : 0.8), i = Math.floor(src.animT / stride * n) % n;
            if (run && now > me.dustAt) { me.dustAt = now + 170; this.dust(src.x - src.facing * 14, src.y, 1); }
            return (run ? 'run' : 'walk') + i;
        });
    }

    // ---- the others -------------------------------------------------------------------------------------------
    enemy(e) {
        const g = this.scene, walk = (name, n, ms) => name + Math.floor(g.clock / ms) % n;
        return this.wear(e, 'p_' + e.texture.key, {
            goose: () => e.frame.name === 'flat' ? 'flat' : walk('walk', Figures.GOOSE_N, 85),
            hedgehog: () => walk('walk', Figures.HEDGE_N, 90),
            crow: () => e.dead ? 'dead' : walk('fly', Figures.FLAP_N, 65),
            frog: () => e.frame.name === 'walk2' ? 'leap' : walk('sit', Figures.FROG_N, 170),
            boar: () => walk(e.state, Figures.BOAR_N, { walk: 100, paw: 60, charge: 45, dazed: 110 }[e.state]),
            snake: () => walk('sway', Figures.SNAKE_N, 90),
            snail: () => e.dead || e.state === 'shell' ? (!e.dead && g.clock - e.shellT > 5800 ? 'peek' : 'shell') : e.state === 'slide' ? walk('spin', 6, 45) : walk('walk', Figures.SNAIL_N, 130),
        }[e.texture.key]);
    }
    stomped(e) {
        const y = e.body.top + 6;
        this.burst('star', e.x, y, 6, { speed: 170, life: 0.42, size: 0.7, spin: 260 });
        if (e.kind === 'goose' || e.kind === 'crow') this.burst(e.kind === 'crow' ? 'feather_dark' : 'feather', e.x, y, 6, { speed: 90, up: 110, fall: 260, life: 0.9, size: 0.9, spin: 150, spread: 20 });
    }
    boss(b) {
        const g = this.scene;
        return this.wear(b, 'p_boss', () => ({ dead: 'dead', throw: 'roar', jump: 'leap' })[b.frame.name] || 'loom' + (b.awake ? Math.floor(g.clock / 140) % 4 : 0));
    }
    coin(c) { const g = this.scene, at = c.x / T * 1.5; return this.wear(c, 'p_coin', () => String(Math.floor(g.clock / 85 + at) % Art.COIN_N)); }
    item(it) { return this.wear(it, 'p_' + it.texture.key); }
    log(pl) { return this.wear(pl, 'p_' + pl.texture.key); }
    fire(f, turned) { const g = this.scene, n = Art.FIRE_N; return this.wear(f, 'p_' + f.texture.key, () => String(Math.floor(g.clock / 55) % n), turned); }
}
