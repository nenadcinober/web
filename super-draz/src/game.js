// The platforming itself: Dudek, the tile world, enemies, power-ups and the level endings.
const PLAYER_TEX = ['dudek_s', 'dudek_b', 'dudek_f'];
const STOMP_SCORES = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000];

const SNAKE_H = 70; // how far a snake goes down into its barrel
// box: the hitbox as [w, h, x, y]; loose: no block or other enemy gets in its way; spiky: can't be jumped on
const FOES = {
    goose: { box: [34, 32, 11, 16], speed: 75 },
    snail: { box: [32, 30, 8, 18], speed: 45 },
    hedgehog: { box: [34, 26, 5, 22], speed: 62, spiky: true },
    crow: { box: [36, 26, 10, 12], loose: true },
    frog: { box: [32, 26, 8, 22] },
    boar: { box: [52, 34, 10, 14] },
    snake: { box: [26, 62, 11, 8], loose: true, spiky: true },
};

class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }

    create() {
        this.st = this.registry.get('state');
        const L = this.L = Levels.build(this.st.level);
        this.worldW = L.width * T;
        this.clock = 0;
        this.mode = 'play'; this.phase = null; this.starOn = false; this.bumping = {};
        this.paused = false; this.frozen = false;
        this.combo = 0;
        this.headHits = [];
        this.multi = {};
        this.timeLeft = L.time; this.timeAcc = 0;
        this.firebars = [];
        // the rules' own view of the level: where the left edge of the screen is, in whole units
        this.viewLeft = 0;

        setupCamera(this);
        this.physics.world.setBounds(0, -400, this.worldW, VH + 800);
        this.physics.world.checkCollision.up = false;
        this.physics.world.checkCollision.down = false;

        this.world = new Worlds.World(this, L.theme, this.worldW);
        this.skins = new Skins(this);

        const map = this.make.tilemap({ data: L.grid, tileWidth: T, tileHeight: T });
        const ts = map.addTilesetImage('tiles', 'tiles', T, T, 0, 0);
        this.layer = this.skins.hide(map.createLayer(0, ts, 0, 0));
        this.layer.setCollision(SOLID);
        this.view = new Tiles.View(this, this.layer, L.theme);

        this.enemies = this.physics.add.group();
        this.items = this.physics.add.group();
        this.fireballs = this.physics.add.group();
        this.hazards = this.physics.add.group({ allowGravity: false });
        this.platforms = this.physics.add.group({ allowGravity: false, immovable: true });
        this.coinGroup = this.physics.add.staticGroup();

        for (const o of L.objects) this.spawn(o);

        const p = this.player = this.physics.add.sprite(L.start * T + T / 2, GROUND * T, 'dudek_s', 'stand').setOrigin(0.5, 1).setDepth(20);
        p.size = 0; p.facing = 1; p.inv = 0; p.star = 0; p.coyote = 0; p.jumpBuf = 0; p.jumping = false;
        p.throwUntil = 0; p.animT = 0; p.dead = false;
        this.setPower(this.st.power);
        p.prevBottom = p.body.bottom;
        this.skins.player(p);

        this.physics.add.collider(p, this.layer, (pl, tile) => this.onPlayerTile(tile));
        this.physics.add.collider(p, this.platforms);
        this.physics.add.collider(this.enemies, this.layer, null, e => !FOES[e.kind].loose && !e.dead);
        this.physics.add.collider(this.enemies, this.enemies, (a, b) => this.enemyBump(a, b), (a, b) => this.enemyProcess(a, b));
        this.physics.add.overlap(p, this.enemies, (pl, e) => this.touchEnemy(e));
        this.physics.add.collider(this.items, this.layer);
        this.physics.add.overlap(p, this.items, (pl, it) => this.collect(it));
        this.physics.add.overlap(p, this.coinGroup, (pl, c) => this.takeCoin(c));
        this.physics.add.collider(this.fireballs, this.layer);
        this.physics.add.overlap(this.fireballs, this.enemies, (f, e) => this.fireHit(f, e));
        this.physics.add.overlap(p, this.hazards, () => this.hurt());
        if (this.boss) {
            this.physics.add.collider(this.boss, this.layer, null, () => !this.boss.dead);
            this.physics.add.overlap(p, this.boss, () => { if (!this.boss.dead) this.hurt(); });
            this.physics.add.overlap(this.fireballs, this.boss, (a, b) => this.bossHit(a.texture.key === 'fireball' ? a : b));
        }
        if (this.axe) this.physics.add.overlap(p, this.axe, () => this.finishCastle());

        // Arcade copies body positions onto sprites only after update(), so a camera placed in
        // update() trails Dudek by one physics step and he jitters on screen
        this.events.on('postupdate', this.afterPhysics, this);
        this.events.once('shutdown', () => this.events.off('postupdate', this.afterPhysics, this));

        this.makeHud();
        this.ctrl = new Controller(this);
        Sound.music(L.music);
        this.cameras.main.fadeIn(250);
    }

    // ---- spawning -----------------------------------------------------------------------------
    spawn(o) {
        const px = o.x * T + T / 2, bottom = (o.y + 1) * T;
        switch (o.type) {
            case 'coin': {
                const c = this.coinGroup.create(px, o.y * T + T / 2, 'coin');
                c.body.setSize(26, 34);
                this.skins.coin(c.setDepth(14));
                break;
            }
            case 'goose': case 'snail': case 'hedgehog': case 'crow': case 'frog': case 'boar': case 'snake':
                this.spawnEnemy(o.type, px, bottom); break;
            case 'log': case 'mlog': {
                const pl = this.platforms.create(o.x * T, o.y * T, o.w === 2 ? 'log2' : 'log3').setOrigin(0, 0).setDepth(12);
                pl.body.setSize(o.w * T, 22, false); pl.body.setOffset(0, 1);
                pl.body.checkCollision.down = false; pl.body.checkCollision.left = false; pl.body.checkCollision.right = false;
                if (this.L.theme === 'castle') pl.setTint(0xb0a0b8);
                pl.axis = o.axis || null; pl.speed = o.speed || 0;
                if (pl.axis === 'x') { pl.min = o.x * T; pl.max = (o.x + o.range) * T; pl.body.setVelocityX(pl.speed); }
                if (pl.axis === 'y') { pl.min = o.y * T; pl.max = (o.y + o.range) * T; pl.body.setVelocityY(pl.speed); }
                this.skins.log(pl);
                break;
            }
            case 'pole':
                this.pole = Art.put(this, 'pole', px, bottom - T).setDepth(8);
                this.poleBase = bottom - T;
                this.flag = Art.put(this, 'flag', px - 3, this.poleBase - 432).setDepth(7).play('flag');
                break;
            case 'house':
                this.house = Art.house(this, this.L.theme, o.x * T + 144);
                break;
            case 'decor':
                prop(this, o.kind, (o.x + o.w / 2) * T, bottom);
                break;
            case 'firebar': {
                const fb = { cx: px, cy: o.y * T + T / 2, a: 0, speed: o.speed, parts: [] };
                for (let i = 0; i < o.len; i++) fb.parts.push(this.add.image(fb.cx, fb.cy, 'ember').setScale(TS).setDepth(16));
                this.firebars.push(fb);
                break;
            }
            case 'boss': {
                const B = this.boss = this.physics.add.sprite(px, bottom, 'boss', 'stand').setOrigin(0.5, 1).setDepth(18);
                B.body.setSize(54, 118, false); B.body.setOffset(21, 18);
                B.hp = 6; B.x0 = o.x0 * T; B.x1 = o.x1 * T; B.dir = -1; B.awake = false; B.dead = false;
                B.nextMove = 0; B.nextJump = 0; B.nextFire = 0; B.throwUntil = 0;
                this.skins.boss(B);
                break;
            }
            case 'axe':
                this.axe = this.skins.wear(this.physics.add.staticImage(px, bottom - T / 2, 'axe').setDepth(15), 'p_axe');
                this.tweens.add({ targets: this.axe, angle: 8, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
                break;
            case 'regica':
                this.regica = UI.act(UI.actor(this, 'p_regica', px, bottom).setFlipX(true).setDepth(15), 'wave', Figures.WAVE_N, 8);
                break;
        }
    }

    spawnEnemy(kind, x, bottom) {
        const e = this.physics.add.sprite(x, bottom, kind, kind === 'crow' ? 'fly1' : 'walk1').setOrigin(0.5, 1).setDepth(18);
        this.enemies.add(e);
        const box = FOES[kind].box;
        e.body.setSize(box[0], box[1], false); e.body.setOffset(box[2], box[3]);
        e.kind = kind; e.dir = -1; e.state = 'walk'; e.awake = false; e.dead = false; e.t = 0; e.baseY = e.y;
        if (FOES[kind].loose) e.body.setAllowGravity(false);
        if (kind === 'snake') { e.setDepth(9); e.y = e.baseY + SNAKE_H; e.body.reset(e.x, e.y); }
        e.since = 0; // when a boar last changed its mind
        e.body.enable = false;
        e.prevTop = e.body.top;
        this.skins.enemy(e);
    }

    // ---- player -------------------------------------------------------------------------------
    setPower(size) {
        const p = this.player, b = p.body;
        const bottom = b.bottom, vx = b.velocity.x, vy = b.velocity.y;
        p.size = size;
        p.setTexture(PLAYER_TEX[size], p.frame.name);
        if (size === 0) { b.setSize(26, 42, false); b.setOffset(19, 6); }
        else { b.setSize(30, 84, false); b.setOffset(17, 12); }
        b.reset(p.x, bottom);
        b.velocity.set(vx, vy);
    }

    grow(size) {
        const p = this.player, from = p.size;
        Sound.play(size === 2 ? 'power' : 'grow');
        this.frozen = true;
        this.physics.pause();
        let n = 0;
        this.time.addEvent({ delay: 75, repeat: 8, callback: () => {
            n++;
            this.setPower(n % 2 ? size : from);
            if (n === 9) { this.setPower(size); this.frozen = false; this.physics.resume(); }
        } });
    }

    updatePlayer(s) {
        const p = this.player, b = p.body, c = this.ctrl, now = this.clock;
        const onGround = b.blocked.down || b.touching.down;
        if (onGround) {
            p.coyote = now + 90;
            this.combo = 0;
            if (b.velocity.y >= 0) p.jumping = false;
        }
        if (c.pressed.jump) p.jumpBuf = now + 120;

        const dir = c.mx, maxV = c.held.run ? 390 : 240;
        let vx = b.velocity.x;
        if (dir !== 0) {
            const turning = Math.sign(vx) === -dir;
            p.skidding = onGround && turning && Math.abs(vx) > 120;
            vx += dir * (onGround ? (turning ? 1900 : 950) : 700) * s;
            if (Math.abs(vx) > maxV) vx = Math.sign(vx) * Math.max(maxV, Math.abs(vx) - 900 * s);
            p.facing = dir;
        } else {
            p.skidding = false;
            const fr = (onGround ? 1100 : 160) * s;
            vx = Math.abs(vx) <= fr ? 0 : vx - Math.sign(vx) * fr;
        }
        b.setVelocityX(vx);

        if (p.jumpBuf > now && p.coyote > now) {
            b.setVelocityY(-(790 + Math.abs(vx) * 0.13));
            p.jumping = true; p.coyote = 0; p.jumpBuf = 0;
            Sound.play(p.size ? 'bigjump' : 'jump');
        }
        b.setGravityY(p.jumping && c.held.jump && b.velocity.y < 0 ? -1100 : 0);
        if (b.velocity.y > 950) b.setVelocityY(950);

        // the screen never scrolls back, so its left edge is a wall
        if (b.left < this.viewLeft) { p.x += this.viewLeft - b.left; if (b.velocity.x < 0) b.setVelocityX(0); }

        if (p.size === 2 && c.pressed.run && this.fireballs.countActive(true) < 2) this.shoot();

        let frame = 'stand';
        if (now < p.throwUntil) frame = 'throw';
        else if (!onGround) frame = 'jump';
        else if (p.skidding) frame = 'skid';
        else if (Math.abs(vx) > 10) {
            p.animT += Math.abs(vx) * s;
            frame = ['walk1', 'walk2', 'walk3', 'walk2'][Math.floor(p.animT / 34) % 4];
        }
        p.setFrame(frame);
        p.setFlipX(p.facing < 0);

        if (p.star > now) {
            p.setTint([0xffffff, 0xff8080, 0xfff080, 0x80ff80][Math.floor(now / 70) % 4]);
        } else {
            if (this.starOn) { this.starOn = false; Sound.music(this.L.music); Sound.setRate(this.timeLeft <= 100 ? 1.25 : 1); }
            p.clearTint();
        }
        p.setAlpha(p.inv > now ? (Math.floor(now / 60) % 2 ? 0.3 : 1) : 1);

        if (b.bottom > GROUND * T + 30) this.die(true);
        else if (this.pole && b.right >= this.pole.x - 26) this.finishFlag();
    }

    shoot() {
        const p = this.player;
        const f = this.physics.add.sprite(p.x + p.facing * 22, p.y - 56, 'fireball').setDepth(19);
        this.fireballs.add(f);
        f.body.setCircle(9, 3, 4);
        f.body.setVelocity(p.facing * 560, 250);
        this.skins.fire(f);
        p.throwUntil = this.clock + 150;
        Sound.play('fire');
    }

    onPlayerTile(tile) {
        const b = this.player.body;
        if (b.blocked.up && tile.pixelY + T <= b.top + 3) this.headHits.push(tile);
    }

    processHeadHits() {
        if (!this.headHits.length) return;
        const px = this.player.x;
        let best = null, bd = 1e9;
        for (const t of this.headHits) {
            const d = Math.abs(t.pixelX + T / 2 - px);
            if (d < bd) { bd = d; best = t; }
        }
        this.headHits.length = 0;
        if (best && this.mode === 'play') this.hitBlock(best);
    }

    hurt() {
        const p = this.player;
        if (p.dead || this.mode !== 'play' || p.inv > this.clock || p.star > this.clock) return;
        if (p.size > 0) {
            Sound.play('shrink');
            this.setPower(0);
            p.inv = this.clock + 2200;
        } else this.die(false);
    }

    die(fell) {
        const p = this.player;
        if (p.dead) return;
        p.dead = true;
        this.mode = 'dead';
        Sound.stopMusic();
        Sound.play('die');
        p.body.enable = false;
        p.clearTint(); p.setAlpha(1);
        if (!fell) {
            p.setFrame('dead');
            this.tweens.add({ targets: p, y: p.y - 150, duration: 450, delay: 450, ease: 'Quad.out',
                onComplete: () => this.tweens.add({ targets: p, y: VH + 160, duration: 900, ease: 'Quad.in' }) });
        }
        this.time.delayedCall(3300, () => {
            this.st.lives--;
            this.st.power = 0;
            this.scene.start(this.st.lives <= 0 ? 'GameOver' : 'Intro');
        });
    }

    // ---- blocks -------------------------------------------------------------------------------
    hitBlock(tile) {
        const p = this.player, tx = tile.x, ty = tile.y, idx = tile.index, key = tx + ',' + ty;
        const content = this.L.contents[key];
        if (this.bumping && this.bumping[key]) return;
        this.bumpAbove(tx, ty);
        if (idx === TILE.Q || (idx === TILE.BRICK && content)) {
            if (content === 'multi') {
                this.popCoin(tx, ty);
                const m = this.multi[key] || (this.multi[key] = { left: 10, until: this.clock + 4000 });
                m.left--;
                const last = m.left <= 0 || this.clock > m.until;
                if (last) delete this.L.contents[key];
                this.bumpTile(tile, last ? TILE.USED : TILE.BRICK);
                return;
            }
            delete this.L.contents[key];
            if (content === 'power') this.spawnItem(p.size === 0 ? 'kobasica' : 'paprika', tx, ty);
            else if (content === 'heart') this.spawnItem('srce', tx, ty);
            else this.popCoin(tx, ty);
            this.bumpTile(tile, TILE.USED);
        } else if (idx === TILE.BRICK) {
            if (p.size > 0) this.breakBrick(tile);
            else { this.bumpTile(tile, TILE.BRICK); Sound.play('bump'); }
        } else Sound.play('bump');
    }

    bumpTile(tile, newIdx) {
        const tx = tile.x, ty = tile.y, key = tx + ',' + ty;
        this.bumping = this.bumping || {};
        this.bumping[key] = true;
        const img = this.view.lift(tx, ty).setDepth(11);
        this.tweens.add({ targets: img, y: img.y - 14, duration: 90, yoyo: true, onComplete: () => {
            img.destroy();
            this.view.set(tx, ty, newIdx);
            delete this.bumping[key];
        } });
    }

    breakBrick(tile) {
        const cx = tile.pixelX + T / 2, cy = tile.pixelY + T / 2;
        this.view.set(tile.x, tile.y, null);
        this.skins.dust(cx, cy, 5);
        Sound.play('break');
        this.addScore(50);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) {
            const d = this.add.image(cx + dx * 10, cy + dy * 10, this.L.theme === 'castle' ? 'debris_stone' : 'debris').setScale(TS).setDepth(21);
            const vx = dx * 160, vy = dy ? -620 : -400;
            this.tweens.addCounter({ from: 0, to: 1, duration: 1200, onUpdate: tw => {
                const t = tw.getValue() * 1.2;
                d.x = cx + dx * 10 + vx * t; d.y = cy + dy * 10 + vy * t + 1200 * t * t; d.angle += 12;
            }, onComplete: () => d.destroy() });
        }
    }

    bumpAbove(tx, ty) {
        const top = ty * T, l = tx * T, r = l + T;
        for (const e of this.enemies.getChildren()) {
            if (e.dead || !e.awake) continue;
            if (Math.abs(e.body.bottom - top) < 10 && e.body.right > l && e.body.left < r) this.flipKill(e, true);
        }
        for (const c of this.coinGroup.getChildren().slice()) if (Math.abs(c.x - (l + T / 2)) < 10 && Math.abs(c.y - (top - T / 2)) < 10) this.takeCoin(c);
        for (const it of this.items.getChildren()) if (!it.emerging && Math.abs(it.body.bottom - top) < 10 && it.body.right > l && it.body.left < r) it.body.setVelocityY(-450);
    }

    popCoin(tx, ty) {
        const c = this.add.sprite(tx * T + T / 2, ty * T - T / 2, 'p_coin').setScale(TS).play('spin').setDepth(9);
        this.addCoin();
        this.tweens.add({ targets: c, y: c.y - 110, duration: 260, ease: 'Quad.out', yoyo: true, hold: 0, onComplete: () => {
            this.popup('200', c.x, c.y - 20);
            c.destroy();
        } });
        this.addScore(200, null, null, true);
    }

    addCoin() {
        this.st.coins++;
        Sound.play('coin');
        if (this.st.coins >= 100) { this.st.coins -= 100; this.oneUp(this.player.x, this.player.y - 100); }
    }

    takeCoin(c) {
        if (!c.active) return;
        this.skins.burst('star', c.x, c.y, 5, { speed: 110, life: 0.36, size: 0.5, spin: 240 });
        c.destroy();
        this.addCoin();
        this.addScore(200, null, null, true);
    }

    oneUp(x, y) {
        this.st.lives++;
        Sound.play('oneup');
        this.popup('+1 ŽIVOT', x, y, '#7ae060');
    }

    spawnItem(kind, tx, ty) {
        const it = this.physics.add.sprite(tx * T + T / 2, (ty + 1) * T, kind).setOrigin(0.5, 1).setDepth(9);
        this.items.add(it);
        it.body.setSize(36, 40, false); it.body.setOffset(6, 8);
        it.kind = kind; it.emerging = true; it.dir = 1;
        it.body.enable = false;
        this.skins.item(it);
        Sound.play('item');
        this.tweens.add({ targets: it, y: ty * T, duration: 700, onComplete: () => {
            if (!it.active) return;
            it.emerging = false;
            it.body.enable = true;
            it.body.reset(it.x, it.y);
            it.setDepth(15);
        } });
    }

    collect(it) {
        if (it.emerging || !it.active || this.mode !== 'play') return;
        const p = this.player, kind = it.kind;
        this.skins.burst('star', it.x, it.y - 24, 9, { speed: 170, life: 0.5, size: 0.7, spin: 260 });
        it.destroy();
        this.addScore(1000, p.x, p.y - (p.size ? 100 : 50));
        if (kind === 'kobasica') { if (p.size === 0) this.grow(1); else Sound.play('power'); }
        else if (kind === 'paprika') { if (p.size < 2) this.grow(p.size + 1); else Sound.play('power'); }
        else if (kind === 'srce') {
            p.star = this.clock + 10000;
            this.starOn = true;
            Sound.play('power');
            Sound.music('zvijezda');
        }
    }

    // ---- enemies ------------------------------------------------------------------------------
    touchEnemy(e) {
        const p = this.player;
        if (this.mode !== 'play' || p.dead || e.dead || !e.awake) return;
        if (p.star > this.clock) { this.flipKill(e, true); return; }
        const stomp = p.body.velocity.y > 0 && p.prevBottom <= e.prevTop + 14;
        if (stomp && !FOES[e.kind].spiky) { this.stomp(e); return; }
        if (e.kind === 'snail' && e.state === 'shell') { this.kickShell(e, p.x < e.x ? 1 : -1); return; }
        if (e.kind === 'snail' && e.state === 'slide' && this.clock < e.safeUntil) return;
        this.hurt();
    }

    stomp(e) {
        const p = this.player;
        p.body.setVelocityY(this.ctrl.held.jump ? -780 : -470);
        p.jumping = true;
        const pts = STOMP_SCORES[Math.min(this.combo, STOMP_SCORES.length - 1)];
        this.combo++;
        Sound.play('stomp');
        this.skins.stomped(e);
        if (e.kind === 'snail') {
            if (e.state === 'shell') { this.kickShell(e, p.x < e.x ? 1 : -1); return; }
            e.state = 'shell'; e.shellT = this.clock;
            e.setFrame('shell'); e.body.setVelocityX(0);
            this.addScore(pts, e.x, e.y - 50);
            return;
        }
        if (e.kind === 'goose') {
            e.dead = true;
            e.setFrame('flat');
            e.body.enable = false;
            this.time.delayedCall(500, () => e.destroy());
        } else this.flipKill(e, false);
        this.addScore(pts, e.x, e.y - 50);
    }

    kickShell(e, dir) {
        e.state = 'slide'; e.dir = dir; e.safeUntil = this.clock + 250;
        Sound.play('kick');
        this.addScore(400, e.x, e.y - 50);
    }

    flipKill(e, scored) {
        if (e.dead) return;
        e.dead = true;
        e.body.enable = false;
        e.setFlipY(true);
        if (e.kind === 'snail') e.setFrame('shell');
        Sound.play('kick');
        if (scored) this.addScore(200, e.x, e.y - 50);
        const vx = (e.x < this.player.x ? -1 : 1) * 120;
        const x0 = e.x, y0 = e.y;
        this.tweens.addCounter({ from: 0, to: 1, duration: 1400, onUpdate: tw => {
            const t = tw.getValue() * 1.4;
            e.x = x0 + vx * t; e.y = y0 - 450 * t + 1100 * t * t;
        }, onComplete: () => e.destroy() });
    }

    enemyProcess(a, b) {
        if (a.dead || b.dead || !a.awake || !b.awake) return false;
        if (FOES[a.kind].loose || FOES[b.kind].loose) return false;
        const as = a.state === 'slide', bs = b.state === 'slide';
        if (as || bs) {
            if (as && bs) { this.flipKill(a, true); this.flipKill(b, true); }
            else this.flipKill(as ? b : a, true);
            return false;
        }
        return a.state !== 'charge' && b.state !== 'charge'; // a boar runs past the others
    }

    enemyBump(a, b) {
        const d = a.x < b.x ? -1 : 1;
        a.dir = d; b.dir = -d;
    }

    updateEnemies(s) {
        const left = this.viewLeft, now = this.clock;
        for (const e of this.enemies.getChildren().slice()) {
            if (e.dead) continue;
            if (!e.awake) {
                if (e.x < left + VW + 90) { e.awake = true; e.body.enable = true; }
                else continue;
            }
            if (e.y > VH + 140 || e.x < left - 600) { e.destroy(); continue; }
            const b = e.body;
            if (e.kind === 'crow') {
                e.t += s;
                b.setVelocity(-120, 0);
                e.y = e.baseY + Math.sin(e.t * 2.4) * 70;
                e.setFrame(Math.floor(now / 160) % 2 ? 'fly1' : 'fly2');
                e.setFlipX(true);
                continue;
            }
            if (e.kind === 'frog') { this.updateFrog(e, s); continue; }
            if (e.kind === 'snake') { this.updateSnake(e, s); continue; }
            if (b.blocked.left || b.touching.left) {
                if (e.state === 'slide' && e.dir < 0) this.shellWall(e);
                e.dir = 1;
            } else if (b.blocked.right || b.touching.right) {
                if (e.state === 'slide' && e.dir > 0) this.shellWall(e);
                e.dir = -1;
            }
            let speed = e.kind === 'boar' ? this.boarSpeed(e) : FOES[e.kind].speed;
            if (e.kind === 'snail' && e.state === 'shell') {
                speed = 0;
                const age = now - e.shellT;
                if (age > 7000) { e.state = 'walk'; e.setFrame('walk1'); e.setAngle(0); }
                else if (age > 5800) e.setAngle(Math.sin(now / 30) * 10);
            } else if (e.kind === 'snail' && e.state === 'slide') {
                speed = 560;
                e.setAngle(0);
            } else {
                e.setFrame(Math.floor(now / 180) % 2 ? 'walk1' : 'walk2');
            }
            b.setVelocityX(e.dir * speed);
            if (e.state !== 'shell' && e.state !== 'slide') e.setFlipX(e.dir < 0);
        }
        for (const e of this.enemies.getChildren()) e.prevTop = e.body.top;
    }

    // sits for a while, then leaps at Dudek
    updateFrog(e, s) {
        const b = e.body;
        if (b.blocked.down) {
            b.setVelocityX(0);
            e.t += s; e.setFrame('walk1');
            e.dir = this.player.x < e.x ? -1 : 1;
            if (e.t > 1.1) { e.t = 0; b.setVelocity(e.dir * 160, -660); }
        } else e.setFrame('walk2');
        e.setFlipX(e.dir < 0);
    }

    // comes out of its barrel by the clock, but never while Dudek stands on it or right beside it
    updateSnake(e, s) {
        const near = Math.abs(this.player.x - e.x) <= 84;
        e.t = near && e.t < 1.5 ? 0 : (e.t + s) % 4; // 1.5 s inside, 0.4 s coming up, 1.7 s out, 0.4 s going down
        const out = Phaser.Math.Clamp(Math.min(e.t - 1.5, 4 - e.t) / 0.4, 0, 1);
        e.y = e.baseY + SNAKE_H * (1 - out);
        e.setFlipX(this.player.x < e.x);
    }

    // a boar trots about until it sees Dudek on its own level; it paws the ground, charges, and is
    // dazed if it meets a wall
    boarSpeed(e) {
        const now = this.clock, p = this.player, b = e.body, age = now - e.since;
        const turn = state => { e.state = state; e.since = now; };
        if (e.state === 'walk' && b.blocked.down && !p.dead && age > 900 && Math.abs(p.x - e.x) < 430 && Math.abs(p.y - e.y) < 60) { e.aim = p.x < e.x ? -1 : 1; turn('paw'); }
        else if (e.state === 'paw' && age > 600) { e.dir = e.aim; turn('charge'); }
        else if (e.state === 'charge') {
            if (b.blocked.left || b.blocked.right) { this.shellWall(e); turn('dazed'); }
            else if (age > 1700) turn('walk');
        } else if (e.state === 'dazed' && age > 1500) turn('walk');
        if (e.state === 'paw') e.dir = e.aim; // whoever bumps into it, it keeps facing Dudek
        return { walk: 55, paw: 0, charge: 340, dazed: 0 }[e.state];
    }

    shellWall(e) {
        if (e.x > this.viewLeft && e.x < this.viewLeft + VW) Sound.play('bump');
    }

    // ---- items, fire, platforms, firebars -----------------------------------------------------
    updateItems(s) {
        for (const it of this.items.getChildren().slice()) {
            if (it.emerging) continue;
            if (it.y > VH + 100 || it.x < this.viewLeft - 200) { it.destroy(); continue; }
            const b = it.body;
            if (b.blocked.left) it.dir = 1; else if (b.blocked.right) it.dir = -1;
            if (it.kind === 'kobasica') b.setVelocityX(it.dir * 130);
            else if (it.kind === 'srce') {
                b.setVelocityX(it.dir * 170);
                if (b.blocked.down) b.setVelocityY(-560);
                it.angle = Math.sin(this.clock / 120) * 12;
            } else b.setVelocityX(0);
        }
    }

    updateFireballs() {
        const left = this.viewLeft;
        for (const f of this.fireballs.getChildren().slice()) {
            const b = f.body;
            f.angle += 24;
            if (b.blocked.down) b.setVelocityY(-420);
            if (b.blocked.left || b.blocked.right || f.x < left - 40 || f.x > left + VW + 40 || f.y > VH + 40) this.poof(f);
        }
        for (const h of this.hazards.getChildren().slice()) if (h.x < left - 120 || h.x > left + VW + 120) h.destroy();
    }

    poof(f) {
        const x = f.x, y = f.y;
        f.destroy();
        const b = this.add.image(x, y, 'ember').setScale(TS).setDepth(21);
        this.skins.burst('spark', x, y, 6, { speed: 150, life: 0.4, size: 1.2 });
        this.tweens.add({ targets: b, scale: 2.2 * TS, alpha: 0, duration: 200, onComplete: () => b.destroy() });
    }

    fireHit(f, e) {
        if (!f.active || e.dead || !e.awake) return;
        this.poof(f);
        this.flipKill(e, true);
    }

    updatePlatforms() {
        for (const pl of this.platforms.getChildren()) {
            if (pl.axis === 'x') {
                if (pl.x <= pl.min) pl.body.setVelocityX(pl.speed);
                else if (pl.x >= pl.max) pl.body.setVelocityX(-pl.speed);
            } else if (pl.axis === 'y') {
                if (pl.y <= pl.min) pl.body.setVelocityY(pl.speed);
                else if (pl.y >= pl.max) pl.body.setVelocityY(-pl.speed);
            }
        }
    }

    updateFirebars(s) {
        const b = this.player.body, left = this.viewLeft;
        for (const fb of this.firebars) {
            fb.a += fb.speed * s;
            if (fb.cx < left - 400 || fb.cx > left + VW + 400) continue;
            fb.parts.forEach((part, i) => {
                part.setPosition(fb.cx + Math.cos(fb.a) * i * 16, fb.cy + Math.sin(fb.a) * i * 16);
                if (this.mode !== 'play' || this.player.dead) return;
                const qx = Phaser.Math.Clamp(part.x, b.left, b.right), qy = Phaser.Math.Clamp(part.y, b.top, b.bottom);
                if ((part.x - qx) ** 2 + (part.y - qy) ** 2 < 64) this.hurt();
            });
        }
    }

    // ---- boss ---------------------------------------------------------------------------------
    updateBoss() {
        const B = this.boss;
        if (!B || !B.active) return;
        if (B.dead) { if (B.y > VH + 200) B.destroy(); return; }
        const now = this.clock;
        if (B.y > VH + 100) { B.dead = true; return; }
        if (!B.awake) {
            if (B.x < this.viewLeft + VW - 40) { B.awake = true; B.nextFire = now + 1200; B.nextJump = now + 2500; }
            else return;
        }
        const onG = B.body.blocked.down;
        if (this.mode !== 'play') {
            B.body.setVelocityX(0);
            B.setFrame(onG ? 'stand' : 'jump');
            return;
        }
        if (now > B.nextMove) { B.dir = Math.random() < 0.5 ? -1 : 1; B.nextMove = now + 700 + Math.random() * 900; }
        if (B.x < B.x0) B.dir = 1; else if (B.x > B.x1) B.dir = -1;
        B.body.setVelocityX(B.dir * 70);
        if (onG && now > B.nextJump) { B.body.setVelocityY(-640); B.nextJump = now + 2200 + Math.random() * 1800; }
        const facingLeft = this.player.x < B.x;
        if (now > B.nextFire) {
            const groundTop = 11 * T;
            const y = Math.random() < 0.5 ? groundTop - 28 : groundTop - 92;
            const f = this.physics.add.sprite(B.x + (facingLeft ? -50 : 50), y, 'bossfire').setDepth(19).setFlipX(!facingLeft);
            this.hazards.add(f);
            f.body.setSize(56, 16, false); f.body.setOffset(8, 7);
            f.body.setVelocityX(facingLeft ? -270 : 270);
            this.skins.fire(f, true);
            B.nextFire = now + 1700 + Math.random() * 1300;
            B.throwUntil = now + 380;
            Sound.play('bossfire');
        }
        let frame = 'stand';
        if (now < B.throwUntil) frame = 'throw';
        else if (!onG) frame = 'jump';
        else frame = ['walk1', 'walk2', 'walk3', 'walk2'][Math.floor(now / 140) % 4];
        B.setFrame(frame);
        B.setFlipX(facingLeft);
    }

    bossHit(f) {
        const B = this.boss;
        if (!f.active || B.dead) return;
        this.poof(f);
        B.hp--;
        Sound.play('hit');
        B.setTintFill(0xffffff);
        this.time.delayedCall(90, () => B.active && B.clearTint());
        if (B.hp <= 0) {
            B.dead = true;
            B.body.enable = false;
            B.setFrame('dead').setFlipY(true);
            Sound.play('bossfall');
            this.addScore(5000, B.x, B.y - 140);
            this.tweens.add({ targets: B, y: B.y - 80, duration: 300, ease: 'Quad.out',
                onComplete: () => this.tweens.add({ targets: B, y: VH + 220, duration: 900, ease: 'Quad.in' }) });
        }
    }

    // ---- level endings ------------------------------------------------------------------------
    finishFlag() {
        if (this.mode !== 'play') return;
        this.mode = 'flag'; this.phase = 'slide';
        const p = this.player, b = p.body;
        Sound.stopMusic();
        Sound.play('flag');
        b.setVelocity(0, 0); b.setAllowGravity(false); b.setGravityY(0);
        p.clearTint(); p.setAlpha(1);
        p.x = this.pole.x - 12;
        p.setFlipX(false).setFrame('climb');
        const h = this.poleBase - b.bottom;
        const pts = h > 360 ? 5000 : h > 270 ? 2000 : h > 180 ? 800 : h > 90 ? 400 : 100;
        this.addScore(pts, this.pole.x + 40, p.y - 60);
        const dur = Math.max(250, (this.poleBase - p.y) * 2.2);
        this.tweens.add({ targets: p, y: this.poleBase, duration: dur });
        this.tweens.add({ targets: this.flag, y: this.poleBase - 60, duration: 900 });
        const t = Math.max(dur, 900);
        this.time.delayedCall(t + 250, () => { p.x = this.pole.x + 14; p.setFlipX(true); });
        this.time.delayedCall(t + 650, () => {
            p.setFlipX(false);
            b.setAllowGravity(true);
            this.phase = 'walk';
            Sound.play('clear');
        });
    }

    finishCastle() {
        if (this.mode !== 'play' || this.player.dead) return;
        this.mode = 'castle'; this.phase = 'collapse';
        const p = this.player;
        Sound.stopMusic();
        p.star = 0; p.clearTint(); p.setAlpha(1);
        p.body.setVelocityX(0);
        this.axe.destroy();
        const tiles = [];
        for (let x = this.L.width - 1; x >= 0; x--) {
            const t = this.layer.getTileAt(x, 11);
            if (t && t.index === TILE.BRIDGE) tiles.push(x);
        }
        tiles.forEach((x, i) => this.time.delayedCall(80 + i * 70, () => { this.view.set(x, 11, null); this.skins.dust((x + 0.5) * T, 11 * T + 16, 3); Sound.play('bridge'); }));
        const endT = 80 + tiles.length * 70;
        this.time.delayedCall(endT + 200, () => {
            const B = this.boss;
            if (B && B.active && !B.dead) {
                B.dead = true;
                B.setFrame('dead');
                Sound.play('bossfall');
                this.addScore(5000, B.x, B.y - 140);
            }
        });
        this.time.delayedCall(endT + 1600, () => { this.phase = 'walk'; Sound.play('clear'); });
    }

    updateAuto(s) {
        const p = this.player, b = p.body;
        if (this.phase === 'collapse' || this.phase === 'slide') {
            if (this.phase === 'collapse') { b.setVelocityX(0); if (b.blocked.down) p.setFrame('stand'); }
            return;
        }
        if (this.phase === 'walk') {
            const target = this.mode === 'flag' ? this.house.x : this.regica.x - 64;
            b.setVelocityX(160);
            p.animT += 160 * s;
            p.setFrame(b.blocked.down ? ['walk1', 'walk2', 'walk3', 'walk2'][Math.floor(p.animT / 34) % 4] : 'jump');
            p.setFlipX(false);
            if (p.x >= target) {
                b.setVelocityX(0);
                if (this.mode === 'flag') {
                    p.setVisible(false);
                    this.phase = 'bonus';
                    this.time.delayedCall(400, () => this.countBonus(() => this.nextLevel()));
                } else {
                    this.phase = 'talk';
                    p.setFrame('stand');
                    UI.act(this.regica, 'cheer', Figures.WAVE_N, 9);
                    UI.speech(this, 'Dudek, moj junače!\nHvala ti kaj si me spasil!', this.regica.x, this.regica.y - 112);
                    this.time.addEvent({ delay: 400, repeat: 8, callback: () => {
                        const h = this.add.image((p.x + this.regica.x) / 2, p.y - 90, 'heart_small').setScale(TS).setDepth(30);
                        this.tweens.add({ targets: h, y: h.y - 120, x: h.x + Phaser.Math.Between(-40, 40), alpha: 0, duration: 1600, onComplete: () => h.destroy() });
                    } });
                    this.time.delayedCall(3500, () => this.countBonus(() => this.scene.start('Ending')));
                }
            }
        }
    }

    countBonus(next) {
        this.st.power = this.player.size;
        let i = 0;
        const step = () => {
            if (this.timeLeft <= 0) { this.time.delayedCall(1000, next); return; }
            const n = Math.min(this.timeLeft, 4);
            this.timeLeft -= n;
            this.st.score += 50 * n;
            if (i++ % 3 === 0) Sound.play('tick');
            this.time.delayedCall(16, step);
        };
        step();
    }

    nextLevel() {
        this.st.level++;
        this.scene.start(this.st.level >= Levels.count ? 'Ending' : 'Intro');
    }

    // ---- HUD and scoring ----------------------------------------------------------------------
    makeHud() {
        this.hud = new UI.Hud(this, this.L.world);
        this.pauseText = [this.add.rectangle(0, 0, VW, VH, 0x1a1210, 0.45).setOrigin(0).setScrollFactor(0).setDepth(119), UI.board(this, VW / 2, VH / 2, 420, 190, 120), UI.ink(this, VW / 2, VH / 2, 'PAUZA', 64, UI.RED).setDepth(121)];
        for (const o of this.pauseText) o.setVisible(false);
        UI.pic(this, 'lak', VW / 2, VH / 2, 90);
        this.updateHud();
    }

    updateHud() { this.hud.show(this.st, this.timeLeft); }

    addScore(v, x, y, silent) {
        this.st.score += v;
        if (!silent && x !== null && x !== undefined) this.popup(String(v), x, y);
    }

    popup(s, x, y, color = '#ffffff') {
        const t = this.add.text(x, y, s, txt(21, color)).setOrigin(0.5).setDepth(60);
        this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 900, delay: 200, onComplete: () => t.destroy() });
    }

    togglePause() {
        this.paused = !this.paused;
        for (const o of this.pauseText) o.setVisible(this.paused);
        if (this.paused) {
            this.physics.pause(); this.tweens.pauseAll(); this.time.paused = true;
            Sound.stopMusic(); Sound.play('pause');
        } else {
            this.physics.resume(); this.tweens.resumeAll(); this.time.paused = false;
            Sound.music(this.starOn ? 'zvijezda' : this.L.music);
            if (this.timeLeft <= 100) Sound.setRate(1.25);
        }
    }

    tickTimer(dt) {
        if (this.mode !== 'play') return;
        this.timeAcc += dt;
        while (this.timeAcc >= 400) {
            this.timeAcc -= 400;
            this.timeLeft--;
            if (this.timeLeft === 100) { Sound.play('hurry'); Sound.setRate(1.25); }
            if (this.timeLeft <= 0) { this.timeLeft = 0; this.die(false); break; }
        }
    }

    followCamera() {
        if (this.paused || this.player.dead) return;
        const at = this.player.x - VW * 0.42, end = this.worldW - VW;
        this.viewLeft = Math.max(this.viewLeft, Phaser.Math.Clamp(Math.round(at), 0, end));
        // what is seen moves in canvas pixels, finer than whole units
        const cam = this.cameras.main;
        cam.scrollX = Math.max(cam.scrollX, Phaser.Math.Clamp(Math.round(at * RES) / RES, 0, end));
    }

    afterPhysics(time, delta) {
        this.followCamera();
        this.skins.update(delta);
        if (this.paused) return;
        this.world.update(delta / 1000, this.cameras.main.scrollX);
        this.view.update(this.world.time, this.cameras.main.scrollX);
    }

    update(time, delta) {
        this.ctrl.update();
        if (this.ctrl.pressed.start && this.mode === 'play' && !this.frozen) this.togglePause();
        if (this.paused || this.frozen) return;
        const dt = Math.min(delta, 40), s = dt / 1000;
        this.clock += dt;
        this.tickTimer(dt);
        this.processHeadHits();
        if (this.mode === 'play' && !this.player.dead) this.updatePlayer(s);
        else if (this.mode === 'flag' || this.mode === 'castle') this.updateAuto(s);
        this.updateEnemies(s);
        this.updateItems(s);
        this.updateFireballs();
        this.updatePlatforms();
        this.updateFirebars(s);
        this.updateBoss();

        this.updateHud();
        if (this.player.body) this.player.prevBottom = this.player.body.bottom;
    }
}
