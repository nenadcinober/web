// Menus and the pages between the levels. GameScene lives in game.js.
function hiScore(v) {
    try {
        const cur = parseInt(localStorage.getItem('superdraz.hi') || '0', 10) || 0;
        if (v !== undefined && v > cur) { localStorage.setItem('superdraz.hi', String(v)); return v; }
        return cur;
    } catch (e) { return v || 0; }
}
const points = v => String(v).padStart(6, '0');

function newGameState() { return { lives: 3, score: 0, coins: 0, level: 0, power: 0 }; }

function groundStrip(scene, theme) {
    for (let i = 0; i <= VW / T; i++) for (const [n, y, d] of [['top', GROUND, 0], ['soil', GROUND + 1, 0], ['grass', GROUND - 1, 12]])
        Tiles.picture(scene, theme, n + i % Tiles.RUN).setPosition((i + 0.5) * T, (y + 0.5) * T).setDepth(10 + d);
}
function prop(scene, kind, x, y = GROUND * T, k = 1) { return scene.add.image(x, y + 2, 'd_' + kind).setOrigin(0.5, 1).setScale(TS * k).setDepth(5); }
function hearts(scene, x, y, every) {
    scene.time.addEvent({ delay: every, loop: true, callback: () => {
        const h = scene.add.image(x + Phaser.Math.Between(-40, 40), y, 'heart_small').setScale(TS * 1.4).setDepth(30);
        scene.tweens.add({ targets: h, y: h.y - 160, x: h.x + Phaser.Math.Between(-40, 40), alpha: 0, duration: 2200, onComplete: () => h.destroy() });
    } });
}
const PRESS = () => document.body.classList.contains('touch') ? 'DOTAKNI ZA DALJE' : 'PRITISNI ENTER';
function blink(scene, o) { scene.tweens.add({ targets: o, alpha: 0.3, duration: 600, yoyo: true, repeat: -1 }); return o; }

class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        setupCamera(this);
        this.add.text(VW / 2, VH / 2, 'Slikam Podravinu…', { fontFamily: 'Georgia', fontSize: '28px', color: '#f4e8c8', resolution: RES }).setOrigin(0.5);
        const go = () => {
            Art.build(this);
            this.anims.create({ key: 'spin', frames: [...Array(Art.COIN_N).keys()].map(f => ({ key: 'p_coin', frame: String(f) })), frameRate: 12, repeat: -1 });
            this.anims.create({ key: 'flag', frames: [...Array(Art.FLAG_N).keys()].map(f => ({ key: 'flag', frame: String(f) })), frameRate: 10, repeat: -1 });
            this.scene.start('Title');
        };
        const face = '40px "Titan One"';
        const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load(face, 'AZaz09'), document.fonts.load(face, 'ČĆŽŠĐčćžšđ„"')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
        fonts.then(() => this.time.delayedCall(30, go), () => this.time.delayedCall(30, go));
    }
}

class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
        setupCamera(this);
        this.started = false;
        this.world = new Worlds.World(this, 'village', VW, { sun: [908, 262, 0.9] }); // beside the name
        groundStrip(this, 'village');
        prop(this, 'plast', 84); prop(this, 'suncokret', 158); prop(this, 'grm', 900); prop(this, 'suncokret', 968);
        UI.pic(this, 'lak', VW / 2, VH / 2, 90);

        UI.title(this, 128, 0.94);
        UI.pic(this, 'vrpca', VW / 2, 254); UI.say(this, VW / 2, 246, 'Dudek spašava Regicu', 28);

        UI.act(UI.actor(this, 'p_dudek_b', 330, GROUND * T, 1.35), 'wave', Figures.WAVE_N, 9);
        UI.act(UI.actor(this, 'p_regica', 694, GROUND * T, 1.35).setFlipX(true), 'wave', Figures.WAVE_N, 8);
        const heart = this.add.image(VW / 2, GROUND * T - 86, 'p_srce').setScale(TS * 1.3).setDepth(20);
        this.tweens.add({ targets: heart, scale: TS * 1.6, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

        UI.board(this, VW / 2, 402, 860, 196);
        const touch = document.body.classList.contains('touch');
        blink(this, UI.ink(this, VW / 2, 356, touch ? 'DOTAKNI ZA POČETAK' : 'PRITISNI ENTER ZA POČETAK', 32, UI.RED));
        if (touch) { // a touch screen may well have a keyboard too
            UI.ink(this, VW / 2, 396, 'TRK  trči i bacaj vatru      SKOK  skoči      START  pauza', 19);
            UI.ink(this, VW / 2, 423, '← →  hodaj    Z / RAZMAK  skok    X  trči i bacaj vatru    P  pauza    M  zvuk', 14, '#2f5ab0');
        }
        else [['← →', 'hodaj'], ['Z / RAZMAK', 'skok'], ['X', 'trči i bacaj vatru'], ['P', 'pauza'], ['M', 'zvuk']].forEach(([k, s], i) => {
            const x = [172, 312, 520, 716, 824][i]; UI.ink(this, x, 396, k, 20, '#2f5ab0'); UI.ink(this, x, 419, s, 15);
        });
        UI.ink(this, VW / 2, 454, 'NAJBOLJI REZULTAT  ' + points(hiScore()), 21);
        UI.say(this, 16, VH - 12, 'Podravina, 1970.', 17).setOrigin(0, 1);

        this.ctrl = new Controller(this);
        this.input.keyboard.on('keydown', () => Sound.init());
        this.input.on('pointerdown', () => { Sound.init(); this.start(); });
    }
    start() {
        if (this.started) return;
        this.started = true;
        Sound.init();
        Sound.play('coin');
        this.registry.set('state', newGameState());
        if (window.Leaderboard) Leaderboard.start('super-draz');
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(420, () => this.scene.start('Story'));
    }
    update(time, delta) {
        this.world.update(delta / 1000, 0);
        this.ctrl.update();
        if (this.ctrl.pressed.start || this.ctrl.pressed.jump) this.start();
    }
}

class StoryScene extends Phaser.Scene {
    constructor() { super('Story'); }
    create() {
        setupCamera(this);
        this.done = false;
        this.world = new Worlds.World(this, 'castle', VW);
        groundStrip(this, 'castle');
        UI.pic(this, 'lak', VW / 2, VH / 2, 90);
        UI.board(this, VW / 2, 250, 900, 440);
        const lines = [
            'Ljeto je 1970. U Gruntovcu se sprema proštenje.',
            'Ali Crni Dudek, najgori razbojnik u cijeloj Podravini,',
            'oteo je Regicu i odveo ju u svoju kulu!',
            '',
            'Dudek mora proći selo, podrum, Dravu,',
            'vinograde i mračnu šumu Repaš.',
            '',
            '„Bormeš, Regica, idem po tebe!"',
        ];
        lines.forEach((l, i) => {
            const t = UI.ink(this, VW / 2, 92 + i * 45, l, i === 7 ? 32 : 25, i === 7 ? UI.RED : UI.BROWN).setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, duration: 500, delay: 300 + i * 450 });
        });
        UI.act(UI.actor(this, 'p_dudek_b', 170, GROUND * T, 1.35), 'wave', Figures.WAVE_N, 9);
        UI.act(UI.actor(this, 'p_boss', 850, GROUND * T, 1.05).setFlipX(true), 'loom', 4, 5);
        UI.act(UI.actor(this, 'p_regica', 716, GROUND * T).setFlipX(true).setDepth(18), 'wave', Figures.WAVE_N, 9);
        blink(this, UI.say(this, VW / 2, 720, PRESS(), 22));
        this.ctrl = new Controller(this);
        this.input.on('pointerdown', () => this.next());
        this.time.delayedCall(9000, () => this.next());
        this.cameras.main.fadeIn(250);
    }
    next() {
        if (this.done) return;
        this.done = true;
        this.scene.start('Intro');
    }
    update(time, delta) { this.world.update(delta / 1000, 0); this.ctrl.update(); if (this.ctrl.anyPressed()) this.next(); }
}

// The card before a level. The level's world is painted while it is up, a layer at a time.
class IntroScene extends Phaser.Scene {
    constructor() { super('Intro'); }
    create() {
        setupCamera(this);
        const st = this.registry.get('state'), meta = Levels.build(st.level), W = meta.width * T;
        this.world = null;
        const dark = this.add.rectangle(0, 0, VW, VH, 0x1a1210).setOrigin(0).setDepth(95);
        UI.board(this, VW / 2, VH / 2 - 20, 620, 380);
        UI.ink(this, VW / 2, 262, 'SVIJET ' + meta.world, 46, '#2f5ab0');
        UI.ink(this, VW / 2, 318, meta.name, 32, UI.RED);
        UI.act(UI.actor(this, 'p_dudek_s', VW / 2 - 56, 440, 1.6).setDepth(102), 'walk', Figures.WALK_N, 14);
        UI.ink(this, VW / 2 + 10, 408, '×  ' + st.lives, 38).setOrigin(0, 0.5);
        UI.ink(this, VW / 2, 488, 'BODOVI ' + points(st.score) + '      DINARI ' + String(st.coins).padStart(2, '0'), 21);
        const first = [() => Tiles.build(this, meta.theme)], land = Worlds.jobs(this, meta.theme, W);
        if (meta.objects.some(o => o.type === 'house')) first.push(() => Art.paintHouse(this, meta.theme));
        this.time.addEvent({ delay: 60, repeat: first.length + land.length, callback: () => {
            const list = first.length ? first : land;
            if (list.length) { list.shift()(); return; }
            this.world = new Worlds.World(this, meta.theme, W);
            this.tweens.add({ targets: dark, alpha: 0.25, duration: 500 });
        } });
        this.time.delayedCall(2300, () => this.scene.start('Game'));
    }
    update(time, delta) { if (this.world) this.world.update(delta / 1000, 0); }
}

class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOver'); }
    create() {
        setupCamera(this);
        const st = this.registry.get('state');
        hiScore(st.score);
        if (window.Leaderboard) Leaderboard.gameOver({ game: 'super-draz', score: st.score });
        Sound.stopMusic();
        Sound.play('gameover');
        this.world = new Worlds.World(this, 'castle', VW);
        groundStrip(this, 'castle');
        UI.pic(this, 'lak', VW / 2, VH / 2, 90);
        this.add.rectangle(0, 0, VW, VH, 0x140a1a, 0.4).setOrigin(0).setDepth(9);
        UI.board(this, VW / 2, 300, 720, 300);
        UI.ink(this, VW / 2, 236, 'IGRA JE GOTOVA', 54, UI.RED);
        UI.ink(this, VW / 2, 306, '„Joj meni, kaj bu sad?"', 27);
        UI.ink(this, VW / 2, 366, 'BODOVI ' + points(st.score), 28, '#2f5ab0');
        UI.actor(this, 'p_dudek_s', VW / 2, GROUND * T, 1.9).setFrame('dead');
        this.ctrl = new Controller(this);
        this.canLeave = false;
        this.time.delayedCall(1500, () => { this.canLeave = true; });
        this.time.delayedCall(7000, () => this.scene.start('Title'));
        this.input.on('pointerdown', () => { if (this.canLeave) this.scene.start('Title'); });
    }
    update(time, delta) { this.world.update(delta / 1000, 0); this.ctrl.update(); if (this.canLeave && this.ctrl.anyPressed()) this.scene.start('Title'); }
}

class EndingScene extends Phaser.Scene {
    constructor() { super('Ending'); }
    create() {
        setupCamera(this);
        const st = this.registry.get('state');
        const best = hiScore(st.score);
        if (window.Leaderboard) Leaderboard.gameOver({ game: 'super-draz', score: st.score });
        this.world = new Worlds.World(this, 'village', VW);
        groundStrip(this, 'village');
        Art.house(this, 'village', 760);
        prop(this, 'suncokret', 70); prop(this, 'suncokret', 122, undefined, 0.9); prop(this, 'grm', 200);
        UI.pic(this, 'lak', VW / 2, VH / 2, 90);
        UI.act(UI.actor(this, 'p_dudek_b', 340, GROUND * T, 1.35), 'cheer', Figures.WAVE_N, 9);
        UI.act(UI.actor(this, 'p_regica', 448, GROUND * T, 1.35).setFlipX(true), 'cheer', Figures.WAVE_N, 8);
        hearts(this, 394, GROUND * T - 150, 400);
        UI.board(this, VW / 2, 212, 880, 390);
        const lines = [
            ['„Dudek, moj junače! Hvala ti kaj si me spasil!"', UI.RED, 26],
            ['Crni Dudek je pao u žeravicu,', UI.BROWN, 23],
            ['a Gruntovec opet ima mir.', UI.BROWN, 23],
            ['Na proštenju se svira, pleše i jede do jutra.', UI.BROWN, 23],
            ['KRAJ', '#2f5ab0', 42],
        ];
        lines.forEach(([l, c, s], i) => {
            const t = UI.ink(this, VW / 2, 84 + i * 46, l, s, c).setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, duration: 600, delay: 400 + i * 900 });
        });
        UI.ink(this, VW / 2, 322, 'BODOVI ' + points(st.score) + '     NAJBOLJI ' + points(best), 23);
        Sound.music('polka');
        this.ctrl = new Controller(this);
        this.canLeave = false;
        this.time.delayedCall(4500, () => { this.canLeave = true; blink(this, UI.ink(this, VW / 2, 358, PRESS(), 20, UI.RED)); });
        this.input.on('pointerdown', () => this.leave());
    }
    leave() { if (this.canLeave) { Sound.stopMusic(); this.scene.start('Title'); } }
    update(time, delta) { this.world.update(delta / 1000, 0); this.ctrl.update(); if (this.ctrl.anyPressed()) this.leave(); }
}
