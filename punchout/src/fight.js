'use strict';
// The fight: Dudek, seen from behind, against one opponent over three three-minute rounds.
const ROUND_SECS = 180, CLOCK_RATE = 2.6;
const OPP_X = 512, OPP_Y = 330, OPP_SCALE = Boxers.FRONT_UNIT, PL_X = 512, PL_Y = 690, PL_SCALE = Boxers.BACK_UNIT;
const rand = (a, b) => a + Math.random() * (b - a);

// The attacking glove goes to (ax, ay), the other one stays up as a guard.
function atk(s, ax, ay, as, extra) {
    const base = s < 0 ? { lx: ax, ly: ay, ls: as, rx: 36, ry: -96 } : { rx: ax, ry: ay, rs: as, lx: -36, ly: -96 };
    return Object.assign(base, extra);
}

class FightScene extends Phaser.Scene {
    constructor() { super('Fight'); }

    init(data) {
        this.idx = data.idx;
        this.def = OPPONENTS[data.idx];
    }

    create() {
        const D = this.def;
        setupCamera(this);
        Ui.build(this);
        this.hall = Hall.show(this, this.idx);
        const pic = (key, x, y, d) => this.add.image(x, y, key).setScale(1 / K).setDepth(d);
        this.crowdG = this.add.graphics().setDepth(1.9);
        this.ref = pic('hall/ref0', 214, 470, 8).setOrigin(0.5, 1).setVisible(false);
        this.oppShade = pic('ui/sjena', OPP_X, 0, 9);
        this.opponent = new Boxers.Puppet(this, D.id);
        this.opponent.box.setDepth(10);
        this.tell = pic('ui/iskra', 0, 0, 11).setVisible(false);
        this.birds = [0, 1, 2].map(() => pic('ui/zvijezda', 0, 0, 12).setVisible(false));
        this.plShade = pic('ui/sjena', PL_X, 0, 19);
        this.dudek = new Boxers.Puppet(this, 'dudek', true);
        this.dudek.box.setDepth(20);
        this.fxG = this.add.graphics().setDepth(30);
        this.puffs = Array.from({ length: 26 }, (_, i) => pic('ui/dim' + i % 4, 0, 0, 35).setVisible(false));
        this.meterG = this.add.graphics().setDepth(52);

        this.hud = new Ui.Hud(this, D);
        this.bigT = txt(this, 512, 300, '', 78, Ui.GOLD).setDepth(55).setAlpha(0);
        this.subT = txt(this, 512, 560, '', 26).setDepth(55);
        this.countT = txt(this, 512, 450, '', 120).setDepth(55);

        this.round = 1;
        this.points = 0;
        this.oppPoints = 0;
        this.clock = 0;
        this.T = 0;
        this.pl = { hp: 100, hearts: D.hearts, maxHearts: D.hearts, stars: 0, state: 'idle', t: 0, downs: 0, totalDowns: 0, tired: false, dir: 1, hurtSide: 1 };
        this.opp = { hp: D.hp, state: 'guard', t: 0, guard: 'high', guardT: 1500, combo: 0, downs: 0, totalDowns: 0, nextAttack: 1500, move: null, side: 1, flinch: 0, hurtSide: 1, chainLeft: 0 };
        this.oppPose = pose({});
        this.plPose = pose({});
        this.drops = [];
        this.fire = 0;
        this.smoke = 0;
        this.flashes = [];
        this.cloud = 0;
        this.redFlash = 0;
        this.refShown = false;
        this.refArm = false;
        this.blinkAt = 2000;
        this.buffer = null;
        this.phase = 'intro';
        this.lastMove = null;
        // Phaser reuses this scene object for every fight, so nothing may carry over from the last one
        this.finished = false;
        this.overlay = null;
        this.bubble = null;
        this.countEv = null;
        this.cornerReady = false;
        this.count = 0;

        this.setupInput();
        this.startRound(1);
    }

    // ---- Input ----------------------------------------------------------------------------------

    setupInput() {
        this.held = { up: false, down: false };
        const K = Phaser.Input.Keyboard.KeyCodes;
        this.keys = this.input.keyboard.addKeys({ up: K.UP, down: K.DOWN, w: K.W, s: K.S });
        this.input.keyboard.on('keydown', e => {
            if (e.repeat) return;
            const map = {
                ArrowLeft: 'dodgeL', KeyA: 'dodgeL', ArrowRight: 'dodgeR', KeyD: 'dodgeR',
                KeyZ: 'punchL', KeyJ: 'punchL', KeyX: 'punchR', KeyK: 'punchR',
                Enter: 'star', Space: 'star', KeyP: 'pause', Escape: 'pause', KeyM: 'music',
            };
            const a = map[e.code];
            if (a) { Sound.init(); this.act(a); }
        });
        this.input.on('pointerdown', () => { Sound.init(); if (this.phase === 'roundEnd') this.act('star'); });
        if (this.sys.game.device.input.touch) this.makeTouchPad();
    }

    makeTouchPad() {
        this.input.addPointer(3);
        const btn = (x, y, r, label, down, up) => {
            const g = this.add.graphics().setDepth(70);
            g.fillStyle(0xfff6dc, 0.2); g.fillCircle(x, y, r);
            g.lineStyle(3, 0xfff6dc, 0.6); g.strokeCircle(x, y, r);
            txt(this, x, y, label, 22).setDepth(71).setAlpha(0.85);
            const z = this.add.zone(x, y, r * 2, r * 2).setInteractive().setDepth(72);
            z.on('pointerdown', () => { Sound.init(); down(); });
            if (up) { z.on('pointerup', up); z.on('pointerout', up); }
        };
        btn(66, 690, 46, '◀', () => this.act('dodgeL'));
        btn(266, 690, 46, '▶', () => this.act('dodgeR'));
        btn(166, 712, 46, 'GARD', () => { this.held.down = true; }, () => { this.held.down = false; });
        btn(800, 610, 44, 'L↑', () => this.act('punchL', true));
        btn(916, 610, 44, 'D↑', () => this.act('punchR', true));
        btn(800, 712, 44, 'L↓', () => this.act('punchL', false));
        btn(916, 712, 44, 'D↓', () => this.act('punchR', false));
        btn(976, 520, 40, '★', () => this.act('star'));
        btn(980, 140, 28, '❚❚', () => this.act('pause'));
    }

    isHeld(k) {
        if (k === 'up') return this.keys.up.isDown || this.keys.w.isDown || this.held.up;
        return this.keys.down.isDown || this.keys.s.isDown || this.held.down;
    }

    act(a, high) {
        if (a === 'music') { Sound.toggleMusic(); return; }
        if (a === 'pause') { this.togglePause(); return; }
        if (this.phase === 'paused') return;
        if (this.phase === 'fight') {
            this.buffer = { a, at: this.T, high: high ?? this.isHeld('up') };
        } else if (this.phase === 'plDown' && (a === 'punchL' || a === 'punchR' || a === 'star')) {
            const P = this.pl;
            P.mash += 1;
            P.mashPose = !P.mashPose;
            if (P.mash >= P.mashNeed) this.plGetUp();
        } else if (this.phase === 'roundEnd' && this.cornerReady && a !== 'dodgeL' && a !== 'dodgeR') {
            this.cornerReady = false;
            Sound.sfx('select');
            this.startRound(this.round + 1);
        }
    }

    togglePause() {
        if (this.phase === 'paused') {
            this.phase = this.prevPhase;
            this.time.paused = false;
            this.tweens.resumeAll();
            this.pauseT.destroy();
        } else if (this.phase === 'fight' || this.phase === 'intro') {
            this.prevPhase = this.phase;
            this.phase = 'paused';
            this.time.paused = true;
            this.tweens.pauseAll();
            this.pauseT = this.add.container(0, 0, [Ui.board(this, 512, 400, 460, 210), txt(this, 512, 370, 'PAUZA', 60, Ui.RED, null), txt(this, 512, 440, 'P / ESC za nastavak', 22, Ui.BROWN, null)]).setDepth(80);
        }
    }

    // ---- Rounds, knockdowns and the end ---------------------------------------------------------

    startRound(n) {
        const P = this.pl, O = this.opp;
        this.round = n;
        this.clock = 0;
        P.downs = 0;
        O.downs = 0;
        this.phase = 'intro';
        if (this.overlay) { this.overlay.destroy(); this.overlay = null; }
        this.plSet('idle');
        this.oppToGuard();
        O.nextAttack = 1400;
        this.big(`${n}. RUNDA`, '#ffffff', 1100);
        Sound.sfx('bell1');
        this.time.delayedCall(1300, () => {
            this.big('BORBA!', '#ffdd33', 700);
            this.phase = 'fight';
        });
    }

    endRound() {
        this.phase = 'roundEnd';
        this.buffer = null;
        this.cloud = 0;
        this.plSet('idle');
        this.oppToGuard();
        Sound.sfx('bell');
        this.big('GONG!', '#ffffff', 1100);
        if (this.round >= 3) { this.time.delayedCall(1500, () => this.decision()); return; }
        this.time.delayedCall(1300, () => this.showCorner());
    }

    showCorner() {
        const D = this.def, P = this.pl, O = this.opp;
        P.hp = Math.min(100, P.hp + 30);
        P.hearts = P.maxHearts;
        P.tired = false;
        O.hp = Math.min(D.hp, O.hp + D.hp * 0.12);

        const c = this.add.container(0, 0).setDepth(60);
        this.overlay = c;
        const t = (x, y, s, col, str, o = {}) => {
            const tx = txt(this, x, y, str, s, col, null, o);
            c.add(tx);
            return tx;
        };
        c.add(this.add.rectangle(512, 384, W, H, 0x1a0a18, 0.62));
        c.add(Ui.board(this, 512, 384, 900, 500));
        const im = (key, x, y, s) => c.add(this.add.image(x, y, key).setScale(s / K));
        im('hall/bike', 224, 520, 0.95); im('hall/dida1', 216, 372, 1.12);
        t(560, 184, 38, Ui.RED, `KRAJ ${this.round}. RUNDE`);
        t(216, 598, 20, Ui.BROWN, DIDA);
        t(372, 226, 22, Ui.INK, '„' + D.tips[Math.min(this.round - 1, D.tips.length - 1)] + '“', { wordWrap: { width: 510 }, lineSpacing: 6, align: 'left' }).setOrigin(0, 0);
        const quip = D.quips[(this.round + this.idx) % D.quips.length];
        t(372, 442, 19, '#a8201c', `${D.name}: „${quip}“`, { wordWrap: { width: 510 }, align: 'left' }).setOrigin(0, 0);
        const go = t(600, 580, 20, '#2f62b8', 'SPACE, Z, X ili klik — sljedeća runda');
        this.tweens.add({ targets: go, alpha: 0.3, yoyo: true, repeat: -1, duration: 600 });
        this.cornerReady = false;
        this.time.delayedCall(700, () => { this.cornerReady = true; });
    }

    decision() {
        this.phase = 'over';
        this.big('ODLUKA SUDACA...', '#ffffff', 1600, 54);
        this.time.delayedCall(2000, () => this.finish(this.points > this.oppPoints, 'odluka'));
    }

    finish(win, how) {
        if (this.finished) return;
        this.finished = true;
        this.phase = 'over';
        if (this.countEv) this.countEv.remove();
        this.subT.setText('');
        if (win) {
            this.plSet('victory');
            if (this.opp.state !== 'down') this.opp.state = 'dizzy';
            this.big(how === 'odluka' ? 'POBJEDA NA BODOVE!' : how + '!', '#ffdd33', 2800, how === 'odluka' ? 60 : 110);
            Sound.sfx('win'); Sound.sfx('cheer');
            this.hall.cheer(9000, 1);
        } else {
            this.opp.state = 'victory';
            this.big(how === 'odluka' ? 'PORAZ NA BODOVE' : how + '!', '#ff5050', 2800, how === 'odluka' ? 60 : 110);
            Sound.sfx('lose'); Sound.sfx('boo');
        }
        this.time.delayedCall(3200, () => this.scene.start('Result', {
            idx: this.idx, win, how, points: this.points, round: this.round, time: this.clockStr(),
        }));
    }

    oppKnockdown() {
        const O = this.opp, D = this.def;
        O.state = 'down';
        O.t = 0;
        O.downs++;
        O.totalDowns++;
        O.flinch = 0;
        O.move = null;
        O.downDir = O.hurtSide || 1;
        this.phase = 'oppDown';
        this.cloud = 0;
        this.buffer = null;
        this.points += 500 * O.totalDowns;
        this.plSet('idle');
        Sound.sfx('down'); Sound.sfx('cheer');
        this.big('DOLJE!', '#ffdd33', 1000);
        this.hall.cheer(3200, 1);
        this.burstFlashes(14);
        if (O.downs >= 3) { this.time.delayedCall(1600, () => this.finish(true, 'T.K.O.')); return; }
        let upAt = D.getUp[Math.min(O.totalDowns - 1, D.getUp.length - 1)];
        if (upAt < 10) upAt = Phaser.Math.Clamp(upAt + Phaser.Math.Between(-1, 1), 2, 9);
        this.time.delayedCall(900, () => this.say(D.quips[O.totalDowns % D.quips.length]));
        this.startCount(upAt, () => {
            O.state = 'getup';
            O.t = 0;
            this.time.delayedCall(900, () => {
                O.hp = D.hp * D.getUpHp[Math.min(O.totalDowns - 1, D.getUpHp.length - 1)];
                this.hideCount();
                this.oppToGuard();
                O.nextAttack = 900;
                this.phase = 'fight';
                this.big('BORBA!', '#ffdd33', 700);
            });
        }, () => this.finish(true, 'K.O.'));
    }

    plKnockdown() {
        const P = this.pl, O = this.opp;
        P.state = 'down';
        P.t = 0;
        P.downs++;
        P.totalDowns++;
        P.tired = false;
        this.phase = 'plDown';
        this.cloud = 0;
        this.buffer = null;
        O.state = 'victory';
        O.t = 0;
        Sound.sfx('down'); Sound.sfx('boo');
        this.big('DUDEK DOLJE!', '#ff5a4a', 1100, 70);
        this.hall.advise(9000);
        if (P.downs >= 3) { this.time.delayedCall(1600, () => this.finish(false, 'T.K.O.')); return; }
        P.mash = 0;
        P.mashNeed = 10 + P.totalDowns * 6 + this.def.mash;
        this.time.delayedCall(1100, () => { if (this.phase === 'plDown') this.subT.setText('Lupaj Z / X da se digneš!'); });
        this.startCount(10, null, () => this.finish(false, 'K.O.'));
    }

    plGetUp() {
        const P = this.pl;
        if (this.countEv) this.countEv.remove();
        this.hideCount();
        P.hp = 100 * [0.65, 0.45, 0.3][Math.min(P.totalDowns - 1, 2)];
        P.hearts = Math.max(P.hearts, Math.ceil(P.maxHearts / 2));
        this.plSet('idle');
        this.oppToGuard();
        this.opp.nextAttack = 1200;
        this.phase = 'fight';
        Sound.sfx('cheer');
        this.hall.cheer(1800, 0.8);
        this.big('BORBA!', '#ffdd33', 700);
    }

    startCount(upAt, onUp, onOut) {
        this.count = 0;
        this.refShown = true;
        const phase = this.phase;
        const tick = () => {
            if (this.phase !== phase) return;
            this.count++;
            this.refArm = !this.refArm;
            Sound.sfx('count');
            this.countT.setText(String(this.count)).setScale(1.4);
            this.tweens.add({ targets: this.countT, scale: 1, duration: 200 });
            if (this.count >= 10) { this.hideCount(); onOut(); return; }
            if (onUp && this.count >= upAt) { onUp(); return; }
            this.countEv = this.time.delayedCall(950, tick);
        };
        this.countEv = this.time.delayedCall(1200, tick);
    }

    hideCount() {
        this.refShown = false;
        this.countT.setText('');
        this.subT.setText('');
    }

    // ---- Dudek ----------------------------------------------------------------------------------

    plSet(s) {
        this.pl.state = s;
        this.pl.t = 0;
    }

    updatePlayer(dt) {
        const P = this.pl;
        P.t += dt;
        if (this.phase === 'plDown') { P.mash = Math.max(0, P.mash - dt / 1000 * 2.2); return; }
        switch (P.state) {
            case 'dodge': if (P.t >= 560) this.plSet('idle'); break;
            case 'punch':
                if (!P.done && P.t >= 85) { P.done = true; this.resolvePunch(P.hand, P.high, false); }
                if (P.t >= 250) this.plSet('idle');
                break;
            case 'star':
                if (!P.done && P.t >= 340) { P.done = true; this.resolvePunch('R', true, true); }
                if (P.t >= 640) this.plSet('idle');
                break;
            case 'recoil': if (P.t >= 330) this.plSet('idle'); break;
            case 'hurt': if (P.t >= 420) this.plSet('idle'); break;
            case 'block': if (!this.isHeld('down')) this.plSet('idle'); break;
        }
        if (this.phase !== 'fight') return;
        const ready = P.state === 'idle' || P.state === 'block' || (P.state === 'punch' && P.t >= 190);
        if (!ready) return;
        if (this.buffer && this.T - this.buffer.at < 220) {
            const b = this.buffer;
            this.buffer = null;
            this.doAction(b);
        } else if (P.state === 'idle' && this.isHeld('down')) this.plSet('block');
    }

    doAction(b) {
        const P = this.pl;
        if (b.a === 'dodgeL' || b.a === 'dodgeR') {
            this.plSet('dodge');
            P.dir = b.a === 'dodgeL' ? -1 : 1;
        } else if (b.a === 'punchL' || b.a === 'punchR') {
            if (P.tired) { Sound.sfx('tired'); this.pop('UMORAN!', '#ff7ab0', 512, 520); return; }
            this.plSet('punch');
            P.hand = b.a === 'punchL' ? 'L' : 'R';
            P.high = b.high;
            P.done = false;
            Sound.sfx('swing');
        } else if (b.a === 'star') {
            if (P.stars > 0 && !P.tired) {
                P.stars--;
                this.plSet('star');
                P.done = false;
                Sound.sfx('swing');
            } else Sound.sfx('nostar');
        }
    }

    setTired() {
        if (this.pl.tired) return;
        this.pl.tired = true;
        this.pop('UMORAN! Izmakni se ili blokiraj!', '#ff7ab0', 512, 540);
    }

    untire() {
        const P = this.pl;
        if (!P.tired) return;
        P.tired = false;
        P.hearts = Math.min(P.maxHearts, 5);
    }

    gainStar() {
        const P = this.pl;
        if (P.stars < 3) P.stars++;
        Sound.sfx('star');
        this.pop('★ ZVIJEZDA!', '#ffe040', 512, 160);
    }

    // A punch from Dudek reaches the opponent.
    resolvePunch(hand, high, isStar) {
        const O = this.opp, D = this.def, P = this.pl;
        if (this.phase !== 'fight') return;
        const st = O.state, s = hand === 'L' ? -1 : 1;
        if (st === 'strike' || st === 'down' || st === 'getup' || st === 'victory') return;
        let lands, star = false, mult = 1, boing = false, clang = false;
        if (isStar) lands = true;
        else switch (st) {
            case 'guard':
            case 'recover':
                lands = !((O.guard === 'high' && high) || (O.guard === 'low' && !high));
                break;
            case 'hurt':
                lands = O.combo < D.comboLimit;
                break;
            case 'windup':
                lands = !!(O.move.interrupt && high && O.t >= O.move.windup - O.move.tell);
                if (lands) { star = true; mult = 1.5; }
                break;
            case 'open':
                lands = true; mult = 1.3;
                if (O.openStar && O.openHits === 0) star = true;
                break;
            case 'taunt': lands = true; star = true; mult = 1.2; break;
            case 'crow': lands = true; if (high) star = true; break;
            case 'dizzy': lands = true; break;
            default: lands = false;
        }
        // Štef's belly swallows body punches unless he's reeling
        if (lands && !isStar && !high && D.bodyMult < 0.5 && st !== 'dizzy') { lands = false; boing = true; }

        const op = this.oppPose, hx = OPP_X + op.x + s * 26, hy = OPP_Y + op.y + (high ? -112 + op.hy : 30) * OPP_SCALE;
        if (!isStar && D.helmet && high && ['guard', 'recover', 'hurt'].includes(st)) { lands = false; clang = true; }
        if (!lands) {
            Sound.sfx('block');
            this.spark(hx, hy - (high ? 10 : 0), 'blok');
            if (clang) this.pop('KLANG!', '#ffe27a', hx, hy - 60);
            if (boing) this.pop('BOING!', '#ffd0a0', hx, hy - 40);
            P.hearts = Math.max(0, P.hearts - 1);
            if (P.hearts === 0) this.setTired();
            this.plSet('recoil');
            O.combo = 0;
            if (st === 'hurt') { O.state = 'guard'; O.t = 0; }
            if (D.adapt && Math.random() < D.adapt) { O.guard = high ? 'high' : 'low'; O.guardHold = 1600; }
            if (Math.random() < D.counter && (st === 'guard' || st === 'recover' || st === 'hurt')) O.nextAttack = Math.min(O.nextAttack, 180);
            return;
        }

        let dmg = (isStar ? 24 : high ? 4 : 3.5) * mult;
        if (st === 'dizzy' && !high) dmg *= D.dizzyBodyMult || 1.5;
        else dmg *= high ? D.faceMult : D.bodyMult;
        O.hp -= dmg;
        this.points += Math.round(dmg * 10);
        O.combo++;
        if (st === 'open') O.openHits++;
        if (star) this.gainStar();
        Sound.sfx(isStar ? 'bighit' : 'hit');
        this.spark(hx, hy, isStar ? 'bum' : 'tres');
        this.sweat(hx, hy, s, isStar ? 14 : 6);
        this.hall.cheer(isStar ? 1800 : 500, isStar ? 0.9 : 0.25);
        if (isStar) { this.shake(220, 0.012); this.burstFlashes(8); }
        else if (Math.random() < 0.2) this.burstFlashes(2);
        O.hurtSide = s;
        O.hurtHigh = high;
        if (D.adapt && st === 'guard' && Math.random() < D.adapt * 0.6) { O.guard = high ? 'high' : 'low'; O.guardHold = 1800; }
        if (O.hp <= 0) { O.hp = 0; this.oppKnockdown(); return; }
        if (st === 'crow' && high) {
            O.state = 'dizzy';
            O.t = 0;
            this.say('Kukuri... joj!');
            return;
        }
        if (st === 'dizzy' || st === 'open' || st === 'taunt') { O.flinch = 170; return; }
        O.state = 'hurt';
        O.t = 0;
        O.move = null;
    }

    // ---- The opponent ---------------------------------------------------------------------------

    oppToGuard() {
        const O = this.opp, D = this.def;
        O.state = 'guard';
        O.t = 0;
        O.move = null;
        if (D.guard === 'high' && !(O.guardHold > 0)) O.guard = 'high';
        O.guardT = D.guardSwitch ? rand(...D.guardSwitch) : 0;
        const speed = (O.hp < D.hp * 0.4 ? 0.72 : 1) * Math.pow(0.88, this.round - 1);
        O.nextAttack = rand(...D.idle) * speed;
    }

    pickMove() {
        const moves = this.def.moves.filter(m => !(m.kind === 'cloud' && this.cloud > 0) && !(m === this.lastMove && (m.kind === 'taunt' || m.kind === 'crow' || m.kind === 'cloud')));
        let total = moves.reduce((a, m) => a + m.w, 0), r = Math.random() * total;
        for (const m of moves) { r -= m.w; if (r <= 0) return m; }
        return moves[0];
    }

    oppStart(M) {
        const O = this.opp;
        this.lastMove = M;
        O.move = M;
        O.t = 0;
        O.told = false;
        O.combo = 0;
        O.side = M.side === 'L' ? -1 : M.side === 'R' ? 1 : (Math.random() < 0.5 ? -1 : 1);
        if (M.kind === 'taunt' || M.kind === 'crow') {
            O.state = M.kind;
            this.say(M.say);
            if (M.kind === 'crow') Sound.sfx('crow');
            return;
        }
        O.state = 'windup';
        O.chainLeft = M.chain || 0;
        if (M.kind === 'vanish') { this.smoke = 900; Sound.sfx('cloud'); }
    }

    chainNext() {
        const O = this.opp;
        O.chainLeft--;
        O.state = 'windup';
        O.t = O.move.windup * 0.45;
        O.told = false;
        O.side = -O.side;
    }

    updateOpp(dt) {
        const O = this.opp, D = this.def, M = O.move;
        O.t += dt;
        if (O.flinch > 0) O.flinch -= dt;
        if (O.guardHold > 0) O.guardHold -= dt;
        if (this.phase !== 'fight') return;
        switch (O.state) {
            case 'guard':
                if (D.guardSwitch) {
                    O.guardT -= dt;
                    if (O.guardT <= 0) { O.guard = O.guard === 'high' ? 'low' : 'high'; O.guardT = rand(...D.guardSwitch); }
                }
                if (O.t > 700) O.combo = 0;
                if (this.pl.state !== 'hurt') O.nextAttack -= dt;
                if (O.nextAttack <= 0) this.oppStart(this.pickMove());
                break;
            case 'recover': if (O.t >= 380) this.oppToGuard(); break;
            case 'hurt':
                if (O.t >= 330) {
                    this.oppToGuard();
                    if (Math.random() < D.counter * 0.6) O.nextAttack = 260;
                }
                break;
            case 'windup':
                if (!O.told && O.t >= M.windup - M.tell) {
                    O.told = true;
                    Sound.sfx('tell');
                    if (M.say) this.say(M.say);
                }
                if (O.t >= M.windup) {
                    if (M.kind === 'feint') { this.oppToGuard(); O.nextAttack = 260; this.say('Hehe!'); }
                    else { O.state = 'strike'; O.t = 0; O.resolved = false; if (M.kind === 'gas') { this.fire = 520; Sound.sfx('cloud'); } }
                }
                break;
            case 'strike':
                if (!O.resolved && O.t >= M.strike) { O.resolved = true; this.resolveAttack(); }
                break;
            case 'open': if (O.t >= O.openDur) this.oppToGuard(); break;
            case 'taunt':
            case 'crow': if (O.t >= M.dur) this.oppToGuard(); break;
            case 'dizzy': if (O.t >= 2600) this.oppToGuard(); break;
        }
    }

    openUp(M) {
        const O = this.opp;
        O.state = 'open';
        O.t = 0;
        O.openDur = M.open;
        O.openStar = !!M.star;
        O.openHits = 0;
    }

    // The opponent's punch arrives: dodged, blocked or taken.
    resolveAttack() {
        const O = this.opp, M = O.move, P = this.pl;
        if (M.kind === 'cloud') {
            this.cloud = M.dur;
            Sound.sfx('cloud');
            O.state = 'recover';
            O.t = 0;
            return;
        }
        const dodging = P.state === 'dodge' && P.t >= 20 && P.t <= 520;
        const blocking = P.state === 'block';
        if (dodging && M.dodge !== false) {
            Sound.sfx('whoosh');
            this.untire();
            if (O.chainLeft > 0) this.chainNext();
            else this.openUp(M);
        } else if (blocking && M.block !== false) {
            Sound.sfx('block');
            this.untire();
            this.spark(PL_X, 520, 'blok');
            this.shake(80, 0.004);
            if (O.chainLeft > 0) this.chainNext();
            else if (M.openOnBlock) this.openUp(M);
            else { O.state = 'recover'; O.t = 0; }
        } else {
            const dmg = M.dmg * (1 + (this.round - 1) * 0.1);
            P.hp -= dmg;
            this.oppPoints += Math.round(dmg * 10);
            P.hearts = Math.max(0, P.hearts - 3);
            if (P.stars > 0) P.stars--;
            P.hurtSide = M.kind === 'hook' ? -O.side : (Math.random() < 0.5 ? -1 : 1);
            this.plSet('hurt');
            this.buffer = null;
            this.redFlash = 1;
            Sound.sfx('ouch');
            this.spark(PL_X + P.hurtSide * -20, 530, 'bum');
            this.shake(180, M.dmg > 15 ? 0.014 : 0.008);
            if (P.hearts === 0) this.setTired();
            if (P.hp <= 0) { P.hp = 0; this.plKnockdown(); return; }
            if (Math.random() < 0.15) this.say(this.def.quips[Math.floor(Math.random() * this.def.quips.length)]);
            if (O.chainLeft > 0) this.chainNext();
            else { O.state = 'recover'; O.t = 0; }
        }
    }

    // ---- Effects --------------------------------------------------------------------------------

    big(text, color, dur = 1000, size = 84) {
        const t = this.bigT;
        this.tweens.killTweensOf(t);
        t.setText(text).setColor(color).setFontSize(size).setAlpha(1).setScale(0.4);
        this.tweens.add({ targets: t, scale: 1, duration: 220, ease: 'Back.Out' });
        this.tweens.add({ targets: t, alpha: 0, delay: dur, duration: 300 });
    }

    pop(text, color, x, y) {
        const t = txt(this, x, y, text, 30, color).setDepth(56);
        this.tweens.add({ targets: t, y: y - 50, alpha: 0, delay: 500, duration: 700, onComplete: () => t.destroy() });
    }

    say(text) {
        if (!text) return;
        if (this.bubble) this.bubble.destroy();
        const c = Ui.bubble(this, OPP_X + 168, 160, text).setDepth(45);
        this.bubble = c;
        this.time.delayedCall(1700, () => { if (this.bubble === c) { c.destroy(); this.bubble = null; } });
    }

    // shaking is measured in screen widths before the camera's zoom
    shake(ms, much) { this.cameras.main.shake(ms, much / K); }

    spark(x, y, kind) {
        const big = kind === 'bum', o = this.add.image(x, y, 'ui/' + kind).setDepth(31).setScale(0.3 / K).setAngle(rand(-25, 25));
        this.tweens.add({ targets: o, scale: (big ? 1.25 : 0.85) / K, duration: big ? 170 : 110, ease: 'Back.Out' });
        this.tweens.add({ targets: o, alpha: 0, delay: big ? 210 : 120, duration: 170, onComplete: () => o.destroy() });
    }

    sweat(x, y, dir, n) {
        for (let i = 0; i < n; i++) this.drops.push({ x, y, vx: -dir * rand(-0.1, 0.42), vy: rand(-0.5, -0.1), r: rand(3, 6), t: 0 });
    }

    burstFlashes(n) {
        for (let i = 0; i < n; i++) this.flashes.push({ x: rand(10, W - 10), y: rand(170, 290), t: -rand(0, 500), life: 160 });
    }

    clockStr() {
        const s = Math.min(ROUND_SECS, Math.floor(this.clock));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    // ---- Poses ----------------------------------------------------------------------------------

    oppTarget() {
        const O = this.opp, M = O.move, s = O.side, T = this.T;
        const bob = Math.sin(T * 0.005) * 4;
        const guard = O.guard === 'high' ? { lx: -34, ly: -106, rx: 34, ry: -106 } : { lx: -50, ly: 30, rx: 50, ry: 30 };
        if ((O.flinch > 0 || O.state === 'hurt') && O.state !== 'down') {
            const h = O.hurtSide;
            return O.hurtHigh
                ? pose({ hx: h * 14, hy: -14, x: h * 12, rot: h * 0.05, lx: -105, ly: -20, rx: 105, ry: -20, face: 'hurt' })
                : pose({ y: 22, hy: 16, lx: -55, ly: 50, rx: 55, ry: 50, face: 'hurt' });
        }
        switch (O.state) {
            case 'guard':
            case 'recover':
                return pose(Object.assign({ y: bob, face: O.state === 'recover' ? 'grin' : 'normal' }, guard));
            case 'windup': {
                const p = pose(this.windupPose(M, s));
                p.face = 'angry';
                if (O.told) { p.flash = 0.3 + 0.25 * Math.sin(T * 0.045); p.flashColor = M.flash ?? 0xffffff; }
                else if (M.flash) { p.flash = 0.45 * O.t / M.windup; p.flashColor = M.flash; }
                return p;
            }
            case 'strike': return pose(Object.assign({ face: 'angry' }, this.strikePose(M, s)));
            case 'open': return pose(Object.assign(this.openPose(M, s), { face: 'surprised' }));
            case 'taunt': {
                const w = Math.sin(T * 0.012) * 24;
                return pose({ lx: -120, ly: -170 + w, rx: 120, ry: -170 - w, x: Math.sin(T * 0.006) * 16, face: 'grin' });
            }
            case 'crow': return pose({ lx: -115, ly: 40, rx: 115, ry: 40, hy: -18, y: -6, face: 'crow' });
            case 'dizzy': {
                const w = Math.sin(T * 0.006);
                return pose({ x: w * 30, rot: w * 0.08, lx: -85, ly: 60, rx: 85, ry: 60, face: 'dizzy' });
            }
            case 'down': return pose({ y: 210, rot: (O.downDir || 1) * 1.35, s: 0.95, lx: -140, ly: -10, rx: 140, ry: -10, face: 'ko' });
            case 'getup': return pose({ y: 50, lx: -60, ly: 40, rx: 60, ry: 40, face: 'hurt' });
            case 'victory': {
                const b = Math.abs(Math.sin(T * 0.008)) * 20;
                return pose({ lx: -110, ly: -210 - b, rx: 110, ry: -210 - b, y: -b * 0.3, face: 'grin' });
            }
        }
        return pose(guard);
    }

    windupPose(M, s) {
        const O = this.opp;
        switch (M.kind) {
            case 'jab': return atk(s, s * 60, -60, 0.9, { x: s * 6 });
            case 'upper': return atk(s, s * 95, 75, 0.9, { y: 38, rot: s * 0.08, hy: 10 });
            case 'bump': return { lx: -150, ly: -60, rx: 150, ry: -60, y: -14, s: 0.96 };
            case 'slam': return { lx: -55, ly: -240, rx: 55, ry: -240, y: -10, hy: 6 };
            case 'cloud': return atk(s, s * 150, -130, 0.9, { x: s * 10 });
            case 'drill': return { lx: -46, ly: -10, rx: 46, ry: -10, y: 20, hy: 10, ls: 1.1, rs: 1.1, x: O.told ? Math.sin(this.T * 0.09) * 6 : 0 };
            case 'gas': return { lx: -112, ly: -6, rx: 112, ry: -6, y: -12, hy: -16, s: 1 + 0.06 * Math.min(1, O.t / M.windup) };
            // gone in the smoke, then back on the side he'll hit from
            case 'vanish': return atk(s, s * 165, -80, 0.9, { x: O.told ? s * 95 : 0, fade: O.told ? 0.25 : 0.93, rot: s * 0.05 });
            default: return atk(s, s * 170, -70, 0.85, { x: s * 20, rot: s * 0.06, hx: s * 10 });
        }
    }

    strikePose(M, s) {
        switch (M.kind) {
            case 'jab': return atk(s, s * 8, 175, 1.75, { x: -s * 4, s: 1.03 });
            case 'upper': return atk(s, s * 6, 160, 2.0, { y: -24, rot: -s * 0.06, hy: -8 });
            case 'bump': return { lx: -200, ly: -40, rx: 200, ry: -40, y: 70, s: 1.28 };
            case 'slam': return { lx: -36, ly: 175, rx: 36, ry: 175, ls: 1.8, rs: 1.8, y: 22 };
            case 'cloud': return atk(s, s * 20, 100, 1.4, {});
            case 'drill': return atk(s, s * 14, 170, 1.7, { y: 26, hy: 12, x: -s * 6 });
            case 'gas': return { lx: -120, ly: 30, rx: 120, ry: 30, y: 26, hy: 20, s: 1.05, face: 'crow' };
            default: return atk(s, s * 5, 175, 1.9, { x: -s * 22, rot: -s * 0.07, hx: -s * 8 });
        }
    }

    openPose(M, s) {
        switch (M.kind) {
            case 'jab': return atk(s, -s * 20, 60, 1.3, { x: -s * 10 });
            case 'upper': return atk(s, s * 10, -170, 1.0, { y: -16, hy: -10 });
            case 'bump': return { y: 40, s: 1.12, lx: -170, ly: 20, rx: 170, ry: 20 };
            case 'drill':
            case 'slam': return { lx: -60, ly: 95, rx: 60, ry: 95, y: 30, hy: 12 };
            case 'gas': return { lx: -95, ly: 40, rx: 95, ry: 40, y: 18, hy: 8 };
            default: return atk(s, -s * 90, 60, 1.2, { x: -s * 50, rot: -s * 0.12, hx: -s * 10 });
        }
    }

    plTarget() {
        const P = this.pl, T = this.T, bob = Math.sin(T * 0.006) * 3;
        const tint = P.tired ? 0.45 + 0.15 * Math.sin(T * 0.01) : 0;
        const idle = { lx: -92, ly: -236 + bob, rx: 92, ry: -236 - bob, ls: 1.2, rs: 1.2, y: bob, tint };
        switch (P.state) {
            case 'block': return pose({ lx: -58, ly: -268, rx: 58, ry: -272, ls: 1.35, rs: 1.35, y: 34, hy: 26, tint });
            case 'dodge': {
                const k = P.t < 430 ? 1 : Math.max(0, 1 - (P.t - 430) / 130);
                return pose(Object.assign({}, idle, { x: P.dir * 170 * k, rot: P.dir * 0.32 * k, y: 18 * k }));
            }
            case 'punch': {
                if (P.t >= 150) return pose(idle);
                const p = pose(Object.assign({}, idle, { x: (P.hand === 'L' ? -1 : 1) * 14, y: P.high ? -170 : -60 }));
                const gy = P.high ? -472 : -347, gs = P.high ? 0.95 : 1.05;
                if (P.hand === 'L') { p.lx = -18; p.ly = gy; p.ls = gs; } else { p.rx = 18; p.ry = gy; p.rs = gs; }
                return p;
            }
            case 'star':
                if (P.t < 330) return pose({ lx: -50, ly: -220, rx: 95, ry: -90, y: 36, rot: 0.1, x: 20, tint });
                return pose({ lx: -50, ly: -230, rx: 6, ry: -465, rs: 1.1, y: -180, rot: -0.04 });
            case 'recoil': return pose({ lx: -80, ly: -200, rx: 80, ry: -200, y: 28, tint });
            case 'hurt': return pose({ x: P.hurtSide * 40 + Math.sin(P.t * 0.08) * 8, rot: P.hurtSide * 0.15, y: 26, lx: -100, ly: -170, rx: 100, ry: -170, tint });
            case 'down': {
                const m = P.mashPose ? 10 : 0;
                return pose({ y: 130 - m, rot: 0.25, lx: -130, ly: -150 - m * 3, rx: 130, ry: -150 + m * 3, tint: 0.3 });
            }
            case 'victory': {
                const j = Math.abs(Math.sin(T * 0.008)) * 22;
                return pose({ lx: -100, ly: -390, rx: 100, ry: -390, y: -j });
            }
        }
        return pose(idle);
    }

    // ---- Frame ----------------------------------------------------------------------------------

    update(time, delta) {
        if (this.phase === 'paused') return;
        const dt = Math.min(delta, 50);
        this.T += dt;
        if (this.phase === 'fight') {
            this.clock += dt / 1000 * CLOCK_RATE;
            if (this.clock >= ROUND_SECS) { this.clock = ROUND_SECS; this.endRound(); }
        }
        this.updatePlayer(dt);
        this.updateOpp(dt);
        if (this.cloud > 0) this.cloud -= dt;
        this.render(dt);
    }

    render(dt) {
        const O = this.opp, D = this.def, T = this.T;
        const fast = O.state === 'strike' || O.flinch > 0 || O.state === 'hurt';
        lerpPose(this.oppPose, this.oppTarget(), 1 - Math.pow(fast ? 0.35 : 0.78, dt / 16.7));
        const op = this.oppPose;
        this.hall.update(dt);
        // he blinks now and then while he waits
        if (T > this.blinkAt + 130) this.blinkAt = T + rand(1600, 4200);
        const waiting = O.state === 'guard' || O.state === 'recover', breath = Math.sin(T * 0.0045) * 0.014;
        this.opponent.show(OPP_X, OPP_Y, OPP_SCALE, op, { breath, bruised: O.hp < D.hp * 0.45 || O.totalDowns > 0, face: waiting && op.face === 'normal' && T > this.blinkAt ? 'blink' : null });
        this.oppShade.setPosition(OPP_X + op.x * (O.state === 'down' ? 1 : 0.6) + op.rot * 60, OPP_Y + 384).setScale((LOOKS[D.id].width + 90 + Math.abs(op.rot) * 130) / 200 / K, 1 / K).setAlpha(1 - op.fade * 0.8);

        lerpPose(this.plPose, this.plTarget(), 1 - Math.pow(0.55, dt / 16.7));
        const pp = this.plPose;
        this.dudek.show(PL_X, PL_Y, PL_SCALE, pp, { breath: Math.sin(T * 0.006) * 0.01 });
        this.plShade.setPosition(PL_X + pp.x * 0.5, 806).setScale(1.2 / K);

        // The tell: a glint in the eye before the punch
        const sc = op.s * OPP_SCALE, at = (dx, dy) => { const a = op.hx + dx, b = op.hy + dy, c = Math.cos(op.rot), n = Math.sin(op.rot); return [OPP_X + op.x + (a * c - b * n) * sc, OPP_Y + op.y + (a * n + b * c) * sc]; };
        this.tell.setVisible(O.state === 'windup' && O.told).setPosition(...at(16, -120)).setScale((0.9 + Math.sin(T * 0.05) * 0.3) / K).setAngle(T * 0.2);
        // Stars going round the head of a man who has had enough
        const dazed = O.state === 'dizzy' || O.state === 'down';
        this.birds.forEach((o, i) => {
            const a = T * 0.005 + i * 2.094, [hx, hy] = at(0, O.state === 'down' ? -120 : -166);
            o.setVisible(dazed).setPosition(hx + Math.cos(a) * 74, hy + Math.sin(a) * 20).setDepth(Math.sin(a) > 0 ? 12 : 9.5).setScale((0.8 + Math.sin(a) * 0.18) / K).setAngle(T * 0.15 + i * 40);
        });

        // Crowd camera flashes
        const cg = this.crowdG;
        cg.clear();
        if (Math.random() < 0.02) this.burstFlashes(1);
        this.flashes = this.flashes.filter(f => (f.t += dt) < f.life);
        for (const f of this.flashes) if (f.t > 0) { cg.fillStyle(0xffffff, 1 - f.t / f.life); cg.fillCircle(f.x, f.y, 6 + f.t / 20); }

        // Sweat, fire out of Đuka's mouth, and the red flash of taking a punch
        const g = this.fxG;
        g.clear();
        this.drops = this.drops.filter(d => (d.t += dt) < 620);
        for (const d of this.drops) {
            d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 0.0016 * dt;
            g.fillStyle(0x2a1a14, 1 - d.t / 620); g.fillCircle(d.x, d.y, d.r + 1.6);
            g.fillStyle(0xa8e4ff, 1 - d.t / 620); g.fillCircle(d.x, d.y, d.r);
        }
        if (this.fire > 0) {
            this.fire -= dt;
            const [fx, fy] = at(0, -80), k = Math.min(1, this.fire / 200);
            for (const [col, w, len] of [[0x2a1a14, 1.12, 1.02], [0xe8421a, 1, 1], [0xff9a22, 0.72, 0.86], [0xffe860, 0.42, 0.66]]) {
                const pts = [{ x: fx - 8 * w, y: fy }], n = 7;
                for (let i = 1; i <= n; i++) pts.push({ x: fx - (14 + i * 13) * w * k + Math.sin(T * 0.03 + i * 2.1) * 9, y: fy + i * 38 * len });
                pts.push({ x: fx, y: fy + (n + 1) * 40 * len + Math.sin(T * 0.05) * 12 });
                for (let i = n; i >= 1; i--) pts.push({ x: fx + (14 + i * 13) * w * k + Math.sin(T * 0.034 + i * 1.7) * 9, y: fy + i * 38 * len });
                pts.push({ x: fx + 8 * w, y: fy });
                g.fillStyle(col, 0.94 * k); g.fillPoints(pts, true);
            }
        }
        if (this.redFlash > 0) {
            g.fillStyle(0xff2020, this.redFlash * 0.25); g.fillRect(0, 0, W, H);
            this.redFlash = Math.max(0, this.redFlash - dt / 250);
        }

        // Lojz's cloud of seasoning hides his tells; the black smoke is only for show
        if (this.smoke > 0) this.smoke -= dt;
        const cloud = this.cloud > 0, puff = cloud ? Math.min(1, this.cloud / 600) * 0.92 : this.smoke > 0 ? Math.min(1, this.smoke / 500) * 0.8 : 0;
        this.puffs.forEach((o, i) => {
            o.setVisible(puff > 0);
            if (puff <= 0) return;
            const wide = cloud ? 1 : 0.55;
            o.setPosition(512 + (Math.sin(i * 2.3 + T * 0.0009) * 260 + Math.cos(i * 1.7) * 60) * wide, 250 + Math.cos(i * 1.9 + T * 0.0011) * 110 * (cloud ? 1 : 1.5)).setScale((60 + (i % 5) * 14) / 60 / K).setAlpha(puff).setAngle(i * 47 + T * 0.01);
            if (cloud) o.clearTint(); else o.setTint(0x5a3a78);
        });

        // Referee
        this.ref.setVisible(this.refShown).setTexture('hall/ref' + (this.refArm ? 1 : 0));

        this.drawHud();
    }

    drawHud() {
        const P = this.pl, O = this.opp, D = this.def;
        this.hud.set({ hp: P.hp / 100, opp: O.hp / D.hp, hearts: P.hearts, stars: P.stars, tired: P.tired && Math.floor(this.T / 200) % 2, points: this.points, round: this.round, clock: this.clockStr() });
        // Get-up meter while Dudek is down
        const g = this.meterG;
        g.clear();
        if (this.phase === 'plDown' && P.mashNeed) {
            g.fillStyle(0x2a1a14); g.fillRoundedRect(308, 596, 408, 38, 12);
            g.fillStyle(0x5a2a2a); g.fillRoundedRect(313, 601, 398, 28, 8);
            const w = 398 * Math.min(1, P.mash / P.mashNeed);
            if (w > 16) { g.fillStyle(0x4ab848); g.fillRoundedRect(313, 601, w, 28, 8); g.fillStyle(0xffffff, 0.4); g.fillRoundedRect(318, 605, w - 10, 6, 3); }
        }
    }
}
