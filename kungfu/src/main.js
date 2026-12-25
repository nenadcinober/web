'use strict';
// The title, the card before each fight and the end screens.
const SAVE_KEY = 'kungfu.save.v1';
function loadSave() {
    try { return Object.assign({ hi: 20000 }, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) { return { hi: 20000 }; }
}
function saveHi(score) {
    const s = loadSave();
    if (score > s.hi) { s.hi = score; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
    return s.hi;
}
const FLOOR = GROUND * PX;

// What the pages around the fight share: a village behind them, and keys that work once.
class PageScene extends Phaser.Scene {
    setup(place, cast) {
        setupCamera(this);
        Ui.build(this);
        Sprites.cast(this, cast);
        this.stage = new Scenery(this, place);
        this.left = false;
        this.crowd = [];
    }
    update(t, dt) { this.stage.update(Math.min(dt, 50)); for (const move of this.crowd) move(t); }
    leave(scene, run) {
        if (this.left) return;
        this.left = true;
        Sound.init(); Sound.sfx('select');
        this.scene.start(scene, run);
    }
    newGame() {
        if (this.left) return;
        Sound.init(); Sound.music(true);
        if (window.Leaderboard) Leaderboard.start('kungfu');
        this.leave('Stage', { stage: 0, loop: 0, score: 0, lives: 3 });
    }
    // `any`: every key that has no other use will do
    onKeys(go, any) {
        this.input.keyboard.on('keydown', e => {
            if (e.code === 'Escape' && this.scene.key !== 'Title') this.leave('Title');
            else if (e.code === 'KeyM') Sound.toggleMusic();
            else if (any || e.code === 'Space' || e.code === 'Enter') go();
        });
    }
}

class TitleScene extends PageScene {
    constructor() { super('Title'); }
    create() {
        this.setup('gruntovec', ['dudek', 'skelar']);
        Sprites.standing(this, 176, FLOOR, 'dudek', { act: 'highkick', size: 1.5 });
        Sprites.standing(this, W - 190, FLOOR, 'skelar', { act: 'thrust!', size: 1.5, face: -1 });
        Ui.pic(this, 'vrpca', W / 2, 56).setScale(0.94 / K);
        txt(this, W / 2, 50, 'PODRAVSKI', 38);
        Ui.title(this, 168, 1.12);
        const start = () => this.newGame();
        Ui.button(this, W / 2, 312, 270, 'U BORBU!', start, 42);
        Ui.board(this, W / 2, 548, 400, 352);
        const t = (y, s, size, col) => txt(this, W / 2, y, s, size, col, null, { lineSpacing: 5 });
        t(430, 'Jedanaest sela,\njedanaest majstora', 21, Ui.RED);
        t(547, ['← →  hod      ↑  skok      ↓  čučanj', 'Z / Y  ruka      X  noga', 'C  visoka noga', 'u skoku  X  leteći udarac', 'u čučnju  Z / X  niski udarci', 'P  pauza      M  glazba'].join('\n'), 17, Ui.BROWN);
        t(658, 'REKORD ' + pad6(loadSave().hi), 20, Ui.BLUE);
        t(683, 'u čast igre Yie Ar Kung-Fu (1985)', 12, '#8a6a4a');
        this.input.keyboard.once('keydown', () => { Sound.init(); Sound.music(true); });
        this.onKeys(start);
        this.input.on('pointerdown', start);
    }
}

// Who is next, what they fight with, and all the masters in a row.
class StageScene extends PageScene {
    constructor() { super('Stage'); }
    init(run) { this.run = run; }
    create() {
        const run = this.run, D = OPPONENTS[run.stage];
        this.setup(D.place, ['dudek', D.id]);
        this.painter = new Sprites.Painter(this, D);
        const s = 1.55 * Math.min(D.look.size || 1, 1.1);
        if (D.minions) for (const [x, face] of [[70, 1], [386, -1]]) Sprites.standing(this, x, FLOOR - 14, D.id, { size: 0.86, face });
        Sprites.standing(this, 226, FLOOR, D.id, { size: s });
        Ui.ladder(this, run.stage);
        Ui.board(this, 704, 412, 560, 560);
        const t = (y, str, size, col) => txt(this, 704, y, str, size, col, null, { wordWrap: { width: 480 }, lineSpacing: 4 });
        t(176, `${run.stage + 1}. BORBA` + (run.loop ? ` · ${run.loop + 1}. KRUG` : '') + ` · ${D.village.toUpperCase()}`, 19, Ui.BLUE);
        t(222, D.name.toUpperCase(), D.name.length > 13 ? 38 : 44, Ui.RED);
        t(266, D.arms, 20, Ui.GREEN);
        t(344, `„${D.taunt}“`, 25, Ui.BROWN);
        t(476, D.tip, 20, '#3a5a8a');
        const go = () => this.leave('Fight', run);
        Ui.button(this, 704, 588, 220, 'BORBA!', go, 34);
        t(656, `Bodovi ${pad6(run.score)}     Životi ${run.lives}`, 17, Ui.BROWN);
        Sound.sfx('select');
        this.time.delayedCall(6000, go);
        this.onKeys(go, true);
        this.input.on('pointerdown', go);
    }
    update(t, dt) { super.update(t, dt); this.painter.work(); }
}

class GameOverScene extends PageScene {
    constructor() { super('GameOver'); }
    init(run) { this.run = run; }
    create() {
        const run = this.run, D = OPPONENTS[run.stage], hi = saveHi(run.score);
        if (window.Leaderboard) Leaderboard.gameOver({ game: 'kungfu', score: run.score });
        this.setup(D.place, ['dudek', D.id]);
        this.add.rectangle(0, 0, W, H, 0x1a1040, 0.35).setOrigin(0).setDepth(-1);
        Sprites.standing(this, 330, FLOOR, 'dudek', { act: 'down', size: 1.35 });
        Sprites.standing(this, 700, FLOOR, D.id, { act: 'win', size: 1.2 * Math.min(D.look.size || 1, 1.1), face: -1 });
        Sound.music(false);
        Sound.sfx('lose');
        Ui.board(this, W / 2, 178, 620, 300);
        const t = (y, s, size, col) => txt(this, W / 2, y, s, size, col, null, { wordWrap: { width: 540 } });
        t(88, 'KRAJ IGRE', 52, Ui.RED);
        t(148, `${D.name} je ${D.she ? 'pobijedila' : 'pobijedio'} Dudeka u ${run.stage + 1}. borbi` + (run.loop ? ` (${run.loop + 1}. krug)` : '') + '.', 21, Ui.BROWN);
        t(196, 'Bodovi ' + pad6(run.score), 26, Ui.GREEN);
        t(230, 'Rekord ' + pad6(hi), 18, Ui.BLUE);
        this.time.delayedCall(600, () => { Ui.button(this, W / 2, 284, 270, 'NOVA IGRA', () => this.newGame(), 30); this.onKeys(() => this.newGame()); });
    }
}

class VictoryScene extends PageScene {
    constructor() { super('Victory'); }
    init(run) { this.run = run; }
    create() {
        const run = this.run, hi = saveHi(run.score);
        this.setup('gruntovec', ['dudek']);
        this.stage.confetti(40);
        OPPONENTS.forEach((D, i) => {
            const back = i % 2, x = i < 6 ? 52 + i * 74 : 636 + (i - 6) * 84;   // Dudek stands in the gap
            Sprites.standing(this, x, FLOOR - (back ? 52 : 4), D.id, { act: 'win', size: 0.86 * (D.look.size || 1), face: x < W / 2 ? 1 : -1, depth: back ? 1 : 2 });
        });
        Sprites.standing(this, W / 2, FLOOR + 34, 'dudek', { act: 'win', size: 1.25, depth: 3 });
        Sound.sfx('gong');
        this.time.delayedCall(600, () => Sound.sfx('win'));
        Ui.board(this, W / 2, 168, 700, 300);
        const t = (y, s, size, col) => txt(this, W / 2, y, s, size, col, null, { lineSpacing: 5 });
        t(76, 'VELIKI MAJSTOR!', 48, Ui.RED);
        t(140, 'Dudek je pobijedio svih jedanaest majstora.\nSad se u cijeloj Podravini zna tko je glavni.', 21, Ui.BROWN);
        t(196, `Bodovi ${pad6(run.score)}     Rekord ${pad6(hi)}`, 21, Ui.GREEN);
        const go = () => this.leave('Stage', { stage: 0, loop: run.loop + 1, score: run.score, lives: run.lives });
        this.time.delayedCall(800, () => { Ui.button(this, W / 2, 262, 440, `${run.loop + 2}. KRUG, BRŽI MAJSTORI`, go, 26); this.onKeys(go); });
    }
}

const config = {
    type: Phaser.AUTO,
    width: W * K,
    height: H * K,
    parent: 'game-container',
    backgroundColor: '#1c1014',
    // clicks in the leaderboard's dialog are not for the buttons underneath it
    input: { windowEvents: false },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [TitleScene, StageScene, FightScene, GameOverScene, VictoryScene],
};

function startGame() { window.game = new Phaser.Game(config); }

// The lettering is painted into pictures, so wait (briefly) for the font, including its Latin
// Extended subset for č ć š ž đ, before the first scene paints any.
if (document.fonts && document.fonts.load) {
    Promise.race([
        document.fonts.load('24px "Titan One"', 'AaČčĆćŠšŽžĐđ'),
        new Promise(r => setTimeout(r, 2500)),
    ]).then(startGame, startGame);
} else startGame();
