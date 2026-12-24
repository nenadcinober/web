'use strict';
// Title, opponent ladder, pre-fight card and the result screens around the fight.
const SAVE_KEY = 'punchout.save.v1';

// The league opens one fighter at a time: everybody up to the first one Dudek hasn't beaten yet.
function loadSave() {
    let beaten = [];
    try { beaten = (JSON.parse(localStorage.getItem(SAVE_KEY)) || {}).beaten || []; } catch (e) {}
    const next = OPPONENTS.findIndex(D => !beaten.includes(D.id));
    return { beaten, unlocked: next < 0 ? OPPONENTS.length - 1 : next };
}
function writeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }

// What the scenes around the fight share: the hall behind them and boxers who don't stand still.
class HallScene extends Phaser.Scene {
    setup(idx, dim) {
        setupCamera(this);
        Ui.build(this);
        this.hall = Hall.show(this, idx);
        if (dim) this.add.rectangle(W / 2, H / 2, W, H, 0x1a0a18, dim).setDepth(7);
        this.boxers = [];
        this.T = 0;
    }
    // move(t) may change the pose as time goes by
    boxer(who, x, y, scale, p, move) {
        this.add.image(x, y + 307 * scale, 'ui/sjena').setScale(1.35 * scale / K).setDepth(9).setVisible(!p.rot);
        const b = { puppet: new Boxers.Puppet(this, who), x, y, scale, p: pose(p), move, ph: this.boxers.length * 1.7 };
        b.puppet.box.setDepth(10);
        this.boxers.push(b);
        return b;
    }
    update(time, delta) {
        const dt = Math.min(delta, 50);
        this.T += dt;
        this.hall.update(dt);
        for (const b of this.boxers) {
            const t = this.T + b.ph * 1000, p = Object.assign({}, b.p, b.move ? b.move(t) : null);
            b.puppet.show(b.x, b.y, b.scale, p, { breath: Math.sin(t * 0.004) * 0.014, face: p.face === 'normal' && t % 3100 < 130 ? 'blink' : null });
        }
    }
}
// moves for the boxers outside the fight: keeping the gloves going, and celebrating
const sway = (lx, ly, rx, ry) => t => ({ lx, ly: ly + Math.sin(t * 0.005) * 7, rx, ry: ry - Math.sin(t * 0.005) * 7, y: Math.sin(t * 0.0025) * 4 });
const cheering = t => { const b = Math.abs(Math.sin(t * 0.007)) * 18; return { lx: -112, ly: -205 - b, rx: 112, ry: -205 - b, y: -b * 0.7 }; };

class TitleScene extends HallScene {
    constructor() { super('Title'); }
    create() {
        this.setup(4, 0.12);
        const save = loadSave(), rival = OPPONENTS[save.unlocked].id;
        this.boxer('dudek', 176, 470, 1.02, { face: 'grin' }, sway(-46, -96, 64, -70));
        this.boxer(rival, W - 176, 470, 1.02, { face: 'angry' }, sway(-64, -70, 46, -96));
        Ui.pic(this, 'vrpca', W / 2, 52).setScale(0.94 / K).setDepth(21);
        txt(this, W / 2, 46, 'GRUNTOVEČKI', 36).setDepth(23);
        Ui.title(this, 160, 0.96);
        const start = () => { Sound.init(); this.scene.start('Select'); };
        const go = Ui.button(this, W / 2, 312, 250, 'U RING!', start, 42);
        this.tweens.add({ targets: go, angle: 1.6, yoyo: true, repeat: -1, duration: 520, ease: 'Sine.inOut' });
        Ui.board(this, W / 2, 546, 440, 330);
        txt(this, W / 2, 440, 'Dudek kreće po pojas\nprvaka Podravine!', 21, Ui.RED, null).setDepth(22);
        [['← →', 'izmicanje'], ['↓', 'gard'], ['Z / X', 'udarac v trbuh'], ['↑ + Z / X', 'udarac v glavu'], ['ENTER / SPACE', 'zvjezdani aperkat'], ['P · M', 'pauza · glazba']].forEach(([k, what], i) => {
            txt(this, W / 2 - 14, 494 + i * 30, k, 17, '#2f62b8', null).setOrigin(1, 0.5); txt(this, W / 2 + 6, 494 + i * 30, what, 17, Ui.BROWN, null).setOrigin(0, 0.5);
        });
        txt(this, W / 2, H - 22, 'parodija u čast Punch-Outa', 13, '#fff6dc').setAlpha(0.8);
        this.input.keyboard.once('keydown-ENTER', start);
        this.input.keyboard.once('keydown-SPACE', start);
        this.input.keyboard.on('keydown-M', () => { Sound.init(); Sound.toggleMusic(); });
    }
}

class SelectScene extends HallScene {
    constructor() { super('Select'); }
    create() {
        const save = loadSave();
        this.setup(save.unlocked, 0.5);
        Ui.pic(this, 'vrpca', W / 2, 62).setScale(1.12 / K);
        txt(this, W / 2, 55, 'PODRAVSKA LIGA', 38).setDepth(22);
        const all = save.beaten.length >= OPPONENTS.length;
        txt(this, W / 2, 126, all ? '★ Dudek je prvak Podravine! Možeš se boriti s kim god hoćeš.' : 'Pobijedi sve redom i pojas prvaka ide v Gruntovec', 20, all ? Ui.GOLD : Ui.CREAM);
        OPPONENTS.forEach((D, i) => {
            const beaten = save.beaten.includes(D.id), open = i <= save.unlocked || beaten, x = 184 + (i % 3) * 328, y = 262 + Math.floor(i / 3) * 226;
            const c = this.add.container(x, y).setDepth(21), left = 7, mid = left + 66;
            const t = (yy, str, size, col) => { const o = txt(this, mid, yy, str, size, col, null, { wordWrap: { width: 128 } }).setOrigin(0.5, 0); c.add(o); return o; };
            c.add(this.add.image(0, 0, 'ui/' + Ui.card(this, D, open)).setScale(1 / K));
            t(-80, `${i + 1}.`, 15, open ? '#2f62b8' : '#4a3c40');
            const name = t(-60, open ? D.name : '???', 19, open ? Ui.BROWN : '#4a3c40');
            if (open) { const nick = t(-58 + name.height, `„${D.nick}“`, 14, Ui.RED); t(-54 + name.height + nick.height, `${D.from}\n${D.record}`, 14, '#7a5a40'); }
            t(56, beaten ? 'POBIJEĐEN' : open ? 'BORI SE!' : 'zaključano', beaten ? 15 : 17, beaten ? '#2f8a3a' : open ? Ui.RED : '#4a3c40');
            if (beaten) c.add(this.add.image(-128, -78, 'ui/zvijezda').setScale(1.1 / K).setAngle(-12));
            if (!open) return;
            Ui.clickable(c, 310, 206, 1.04, () => this.scene.start('Intro', { idx: i }));
        });
        const go = () => { Sound.init(); this.scene.start('Intro', { idx: save.unlocked }); }, back = () => this.scene.start('Title');
        Ui.button(this, 146, 672, 210, '← NAZAJ', back, 24);
        Ui.button(this, W - 206, 672, 330, 'SLJEDEĆA BORBA →', go, 24);
        this.input.keyboard.once('keydown-ENTER', go);
        this.input.keyboard.once('keydown-ESC', back);
    }
}

class IntroScene extends HallScene {
    constructor() { super('Intro'); }
    init(data) { this.idx = data.idx; }
    create() {
        const D = OPPONENTS[this.idx];
        this.setup(this.idx, 0.22);
        this.boxer('dudek', 220, 372, 1.05, {}, sway(-40, -92, 52, -72));
        this.boxer(D.id, W - 220, 372, 1.05, { face: 'angry' }, sway(-52, -72, 40, -92));
        const rays = Ui.pic(this, 'zraka', W / 2, 330).setDepth(12);
        this.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });
        txt(this, W / 2, 328, 'VS', 92, Ui.RED, '#fff6dc').setStroke(Brush.INK, 14).setDepth(22);
        txt(this, W / 2, 128, `${this.idx + 1}. BORBA`, 34, Ui.GOLD);
        const plate = (x, name, a, b) => { Ui.board(this, x, 64, 400, 120); txt(this, x, 41, name, 27, Ui.RED, null).setDepth(22); txt(this, x, 67, a, 15, Ui.BROWN, null).setDepth(22); if (b) txt(this, x, 88, b, 13, '#7a5a40', null).setDepth(22); };
        plate(212, 'DUDEK', 'Gruntovec · 0 – 0', 'seljak i sanjar');
        plate(W - 212, D.name.toUpperCase(), `„${D.nick}“ · ${D.from} · ${D.record}`, D.job);
        Ui.board(this, W / 2, 644, 980, 232).setDepth(20);
        const say = (y, who, s, col) => txt(this, W / 2, y, `${who}: „${s}“`, 19, col, null, { wordWrap: { width: 880 }, lineSpacing: 3 }).setDepth(22);
        say(596, D.name, D.intro, '#a8201c');
        say(662, DIDA, D.tips[0], '#2f62b8');
        const go = txt(this, W / 2, 724, 'SPACE ili klik — u ring!', 20, Ui.GOLD).setDepth(23);
        this.tweens.add({ targets: go, scale: 1.07, yoyo: true, repeat: -1, duration: 600 });
        const start = () => { Sound.init(); Sound.sfx('bell1'); this.scene.start('Fight', { idx: this.idx }); };
        this.input.once('pointerdown', start);
        this.input.keyboard.once('keydown-SPACE', start);
        this.input.keyboard.once('keydown-ENTER', start);
        this.input.keyboard.once('keydown-ESC', () => this.scene.start('Select'));
    }
}

class ResultScene extends HallScene {
    constructor() { super('Result'); }
    init(data) { this.r = data; }
    create() {
        const r = this.r, D = OPPONENTS[r.idx], last = r.idx === OPPONENTS.length - 1;
        if (r.win) {
            const save = loadSave();
            if (!save.beaten.includes(D.id)) save.beaten.push(D.id);
            writeSave({ beaten: save.beaten });
        }
        this.setup(r.idx, 0.2);
        const finale = r.win && D.finale, [winner, loser] = r.win ? ['dudek', D.id] : [D.id, 'dudek'];
        this.boxer(loser, 800, 600, 0.86, { face: 'ko', rot: 1.35, lx: -135, ly: -10, rx: 135, ry: 10 });
        this.boxer(winner, 178, 430, 1, { face: 'grin' }, cheering);
        if (r.win) { this.hall.cheer(finale ? 1e9 : 9000, 1); if (finale) Sound.sfx('cheer'); }
        if (finale) for (let i = 0; i < 70; i++) {
            const o = this.add.rectangle(Math.random() * W, -20, 9, 15, [0xe02a26, 0xfffaf0, 0x2f62b8, 0xf6c42c][i % 4]).setStrokeStyle(1.6, 0x2a1a14).setDepth(19);
            this.tweens.add({ targets: o, y: H + 20, angle: 720, duration: 3200 + Math.random() * 2600, delay: Math.random() * 3000, repeat: -1 });
        }
        const how = r.how === 'odluka' ? 'odlukom sudaca' : `${r.how} u ${r.round}. rundi (${r.time})`;
        txt(this, 676, 86, finale ? finale.head : r.win ? 'POBJEDA!' : 'PORAZ!', finale ? 58 : 80, r.win ? Ui.GOLD : '#ff5a4a').setDepth(23);
        Ui.board(this, 676, finale ? 288 : 252, 640, finale ? 290 : 220);
        const t = (y, str, size, col) => txt(this, 676, y, str, size, col, null, { wordWrap: { width: 530 }, lineSpacing: 4 }).setDepth(22);
        t(186, `${r.win ? 'Dudek je pobijedil' : 'Dudek je izgubil'} ${how}`, 21, Ui.BROWN);
        t(218, `Bodovi: ${r.points}`, 19, '#2f62b8');
        t(276, r.win ? D.win : D.lose, 23, r.win ? '#2f8a3a' : '#a8201c');
        if (finale) t(360, finale.story, 19, Ui.BROWN);
        const intro = idx => () => this.scene.start('Intro', { idx }), league = () => this.scene.start('Select');
        const [label, next] = !r.win ? ['REVANŠ!', intro(r.idx)] : last ? ['LIGA', league] : ['SLJEDEĆI PROTIVNIK →', intro(r.idx + 1)];
        Ui.button(this, W / 2, 668, last || !r.win ? 260 : 460, label, next, 32);
        if (next !== league) Ui.button(this, W / 2, 733, 150, 'LIGA', league, 21);
    }
}

const config = {
    type: Phaser.AUTO,
    width: W * K,
    height: H * K,
    parent: 'game-container',
    backgroundColor: '#1c1014',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [TitleScene, SelectScene, IntroScene, FightScene, ResultScene],
};

function startGame() { new Phaser.Game(config); }

// The lettering is painted into pictures, so wait (briefly) for the font, including its Latin
// Extended subset for č ć š ž đ, before the first scene paints any.
if (document.fonts && document.fonts.load) {
    Promise.race([
        document.fonts.load('24px "Titan One"', 'AaČčĆćŠšŽžĐđ'),
        new Promise(r => setTimeout(r, 2500)),
    ]).then(startGame, startGame);
} else startGame();
