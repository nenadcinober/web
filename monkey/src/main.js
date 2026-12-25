// Boot, title and ending screens. The adventure itself is GameScene in engine.js.
class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        setupCamera(this);
        this.add.text(VW / 2, VH / 2, 'Slikam Podravinu…', { fontFamily: 'Georgia', fontSize: '28px', color: '#f4e8c8', resolution: K }).setOrigin(0.5);
        const go = () => { Props.build(this); Ui.build(this); this.scene.start('Title'); };
        const fonts = document.fonts
            ? Promise.race([Promise.all(['AZaz09', 'ČĆŽŠĐčćžšđ„“'].map(s => document.fonts.load('40px "Titan One"', s))), new Promise(r => setTimeout(r, 2500))])
            : Promise.resolve();
        fonts.then(() => this.time.delayedCall(30, go), () => this.time.delayedCall(30, go));
    }
}

// A room shown behind a title, with somebody standing in it.
function stage(scene, room, people) {
    setupCamera(scene);
    Backgrounds.show(scene, room);
    scene.life = Life.start(scene, room);
    return scene.people = people.map(([who, base, x, y, size, left]) =>
        Figures.resize(Figures.put(scene, who, base, x, y), size).setFlipX(!!left).setDepth(y));
}
function live(scene, time) {
    scene.life.tick(time / 1000);
    scene.people.forEach(s => Figures.idle(s, time));
}

class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
        Ui.pic(this, 'ploca', 0, SH).setOrigin(0, 0).setDepth(5000);
        const [draz, jaga] = stage(this, 'obala', [['draz', 'stand', 400, 528, 1.05], ['jaga', 'stand', 600, 520, 1, true]]);
        // the two of them can't stop bickering
        let n = 0;
        this.time.addEvent({ delay: 170, loop: true, callback: () => {
            const k = n++ % 44, [a, b] = k < 22 ? [draz, jaga] : [jaga, draz], i = k % 22;
            a.talking = i < 12; b.talking = false;
            if (i <= 12) a.setFrame(i < 12 ? ['talk', 'talk2', 'talk', 'stand'][i % 4] : 'stand');
        } });
        Ui.title(this, [[88, 0.86], [194, 0.62]]);
        txt(this, VW / 2, 262, 'avantura Draža Gruntovčana', 25).setDepth(6100);

        const saved = GameScene.hasSave();
        const fresh = () => {
            try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ }
            this.scene.start('Game', {});
        };
        if (saved) Ui.button(this, VW / 2 - 150, SH + 104, 270, 'Nastavi', () => this.scene.start('Game', { load: true })).setDepth(6000);
        Ui.button(this, VW / 2 + (saved ? 150 : 0), SH + 104, 270, 'Nova igra', fresh).setDepth(6000);
        txt(this, VW / 2, VH - 42, 'Klikni glagol pa stvar. Desni klik radi ono očito.\nTočka preskače rečenicu, M gasi glazbu.', 16, Ui.CREAM).setDepth(6000);
        this.input.once('pointerdown', () => { Sound.init(); Sound.music('drava'); });
        Sound.music('drava');
    }
    update(time) { live(this, time); }
}

class EndScene extends Phaser.Scene {
    constructor() { super('End'); }
    create() {
        Ui.pic(this, 'ploca', 0, SH).setOrigin(0, 0).setDepth(5000);
        const [draz] = stage(this, 'selo', [['draz', 'up', 440, 524, 1.02], ['regica', 'stand', 590, 520, 1, true]]);
        this.cameras.main.fadeIn(800);
        this.time.addEvent({ delay: 900, loop: true, callback: () => draz.setFrame(draz.frame.name === 'up' ? 'talk' : 'up') });
        const t = txt(this, VW / 2, 92, 'KRAJ', 92, Ui.GOLD).setDepth(6000);
        this.tweens.add({ targets: t, y: 86, angle: 1.5, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        txt(this, VW / 2, SH + 88, 'Draž je postal pravi Gruntovčan, gruntovnica se vratila v Gruntovec,\na bager i danas leži na dnu Drave.\nRegica peče bučnicu. Garo i dalje ne voli nikoga.', 20, Ui.CREAM).setDepth(6000);
        Ui.button(this, VW / 2, VH - 48, 250, 'Igraj opet', () => this.scene.start('Title'), 25).setDepth(6000);
        Sound.music('slavlje');
    }
    update(time) { live(this, time); }
}

window.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: VW * K,
    height: VH * K,
    backgroundColor: '#000000',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, TitleScene, GameScene, EndScene],
});
