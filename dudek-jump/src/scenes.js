// Boot paints every texture; the title screen shows the village and Dudek warming up.
class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        setupCamera(this);
        const t = this.add.text(VW / 2, VH / 2, 'Slikam Podravinu…', { fontFamily: 'Georgia', fontSize: '28px', color: '#f4e8c8', resolution: RES }).setOrigin(0.5);
        const go = () => {
            Art.build(this);
            const loop = (key, tex, frames, frameRate) => this.anims.create({ key, frames: this.anims.generateFrameNames(tex, { frames }), frameRate, repeat: -1 });
            loop('flap', 'roda', Art.flaps, 13);
            loop('caw', 'vrana', Art.flaps, 15);
            loop('guska', 'guska', Backdrop.STEPS, 6);
            loop('leptir', 'leptir', Backdrop.STEPS, 12);
            loop('lasta', 'lasta', Backdrop.STEPS, 9);
            t.destroy();
            this.scene.start('Title');
        };
        const fonts = document.fonts
            ? Promise.race([document.fonts.load('40px "Lilita One"', 'AZaz09ČĆŽŠĐčćžšđ'), new Promise(r => setTimeout(r, 2500))])
            : Promise.resolve();
        fonts.then(() => this.time.delayedCall(30, go), () => this.time.delayedCall(30, go));
    }
}

class TitleScene extends Phaser.Scene {
    constructor() { super('Title'); }
    create() {
        this.ctrl = new Controller(this);
        setupCamera(this).setScroll(0, START_SCROLL);
        this.scenery = new Scenery(this);
        this.scenery.haze.setAlpha(0); // no boards to pick out here: show the village in full colour
        const ui = o => o.setScrollFactor(0).setDepth(60);

        // the title, letter by letter in folk colours, each one bobbing like it's on a spring
        const spacing = 94, x0 = VW / 2 - 2 * spacing;
        for (let i = 0; i < 5; i++) {
            const l = ui(this.add.image(x0 + i * spacing, 128, 'slovo' + i)).setScale(TS).setAngle((i % 2 ? 1 : -1) * 5);
            this.tweens.add({ targets: l, y: 104, duration: 380, yoyo: true, repeat: -1, ease: 'Quad.out', delay: i * 120, repeatDelay: 600 });
        }
        ui(this.add.image(VW / 2, 232, 'traka')).setScale(TS);

        // Dudek bouncing on a painted board, with a stork circling overhead
        this.add.image(300, -250 - Art.PLAT_TOP, 'p_daska0').setScale(TS).setOrigin(0.5, Art.BOARD_OY).setDepth(10);
        this.dudek = this.add.sprite(300, -250, 'dudek', Art.airFrame(0)).setScale(PS * 1.15 * TS).setDepth(20);
        this.dy = 0; this.dvy = -JUMP * 0.6;
        this.roda = this.add.sprite(-120, -380, 'roda', 'fly0').play('flap').setDepth(21).setScale(0.8 * TS);
        this.tweens.add({ targets: this.roda, x: VW + 160, duration: 9000, repeat: -1, repeatDelay: 2500 });

        ui(this.add.image(VW / 2 + 250, 425, 'plocica')).setScale(TS);
        const lines = [
            ['← →  ili  A D', 'skakanje levo-desno'],
            ['↑  /  RAZMAK', 'hitanje jabuka'],
            ['ENTER  ·  M', 'pauza  ·  zvuk'],
        ];
        lines.forEach(([k, v], i) => {
            ui(this.add.text(VW / 2 + 226, 372 + i * 34, k, txt(21, '#c8261e', '#2a1a14', 0)).setOrigin(1, 0.5));
            ui(this.add.text(VW / 2 + 244, 372 + i * 34, v, txt(19, '#2a1a14', '#2a1a14', 0)).setOrigin(0, 0.5));
        });
        ui(this.add.text(VW / 2 + 250, 487, 'Pazi na vrane i Crnoga Dudeka!\nRoda te nosi, opruga baca visoko.', txt(17, '#2a5a9c', '#2a1a14', 0)).setOrigin(0.5));
        ui(this.add.text(VW - 22, 18, 'NAJBOLJE ' + hiScore(), txt(22, '#f2c230', '#2a1a14', 5)).setOrigin(1, 0));
        const go = ui(this.add.text(VW / 2, 650, document.body.classList.contains('touch') ? 'DOTAKNI ZA POČETAK' : 'PRITISNI RAZMAK', txt(36, '#f8f2e2', '#2a1a14', 7)).setOrigin(0.5));
        this.tweens.add({ targets: go, alpha: 0.3, duration: 650, yoyo: true, repeat: -1 });

        this.input.on('pointerdown', () => this.start());
        playMusic('drava');
    }

    start() {
        if (this.leaving) return;
        this.leaving = true;
        wakeAudio();
        this.scene.start('Game');
    }

    update(time, delta) {
        const dt = Math.min(delta / 1000, 1 / 30);
        this.ctrl.update();
        if (this.ctrl.anyPressed()) this.start();
        this.dvy += GRAV * dt; this.dy += this.dvy * dt;
        if (this.dy >= 0 && this.dvy > 0) { this.dy = 0; this.dvy = -JUMP * 0.6; }
        this.dudek.setPosition(300, -250 + this.dy - PH * 1.15 / 2).setFrame(this.dy > -12 ? 'squat' : Art.airFrame(this.dvy / JUMP / 0.6));
        this.scenery.update(START_SCROLL, dt);
    }
}
