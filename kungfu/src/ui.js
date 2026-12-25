// Lettering, boards, buttons, portraits and the strip along the top of a fight.
function txt(scene, x, y, s, size = 24, color = '#fff6dc', stroke = Brush.INK, o = {}) {
    return scene.add.text(x, y, s, Object.assign({ fontFamily: FONT, fontSize: size + 'px', color, stroke: stroke || color, strokeThickness: stroke ? Math.max(4, size * 0.2) : 0, align: 'center', resolution: K }, o)).setOrigin(0.5).setDepth(210);
}
// The game is laid out at W x H; the camera zooms by K to fill the canvas.
function setupCamera(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(K); }
const pad6 = n => String(n).padStart(6, '0');

const Ui = (() => {
    const { grad, P, ovalPath, boxPath, paint, solid, curve, leaf, flower } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#c8241e', BLUE = '#2f62b8', GREEN = '#2f7a34', TITLE = 'KUNG-FU', LETTERS = [];
    const STRIP = 108;
    // the sky behind each face
    const SKY = { dudek: ['#bfe4f4', '#5a94d8'], fasnik: ['#4a58b0', '#1c2460'], crni: ['#8a3a6c', '#1c1a54'] };

    const tex = (scene, key, w, h, fn) => { Brush.image(scene, 'ui/' + key, w, h, fn); };

    // the pictures every scene may need; the lettering wants its font, which has arrived by now
    function build(scene) {
        Sprites.build(scene);
        const t = (key, w, h, fn) => tex(scene, key, w, h, fn);
        t('daska', W, STRIP, x => { solid(x, boxPath(-8, -14, W + 16, STRIP + 8, 12), grad(x, 0, 0, 0, STRIP, '#c07c42', '#8a4c26'), 3, 4); x.lineWidth = 1.6; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(-2, -10, W + 4, STRIP - 2, 9)); });
        t('traka', W, STRIP, x => {
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(W, 0); x.scale(-1, 1); } paint(x, boxPath(104, 34, 292, 32, 9), '#3a1a1c', 2.4); leaf(x, 384, 84, 17, 4.8, 2.8, '#6cb84c', 1); leaf(x, 384, 84, 17, 4.8, -2.5, '#6cb84c', 1); flower(x, 387, 84, 8, '#e63a30'); x.restore(); }
            solid(x, boxPath(408, 6, 208, 86, 12), grad(x, 0, 6, 0, 92, '#fff9e8', '#f0deb4'), 2.6, 3); for (const a of [420, 604]) flower(x, a, 18, 5.6, '#2f72d8');
        });
        for (const who of ['dudek', ...OPPONENTS.map(D => D.id)]) t('lik-' + who, 92, 92, x => {
            solid(x, ovalPath(46, 46, 42, 42), '#f0b830', 3, 4); const c = ovalPath(46, 46, 36, 36); paint(x, c, grad(x, 0, 10, 0, 82, ...(SKY[who] || ['#ffd48a', '#d8644a'])), 2.2);
            // hats and horns stick out over the top of the frame
            x.save(); x.beginPath(); x.rect(0, -10, 92, 56); x.ellipse(46, 46, 36, 36, 0, 0, Math.PI); x.clip(); x.translate(44, 54); x.scale(1.5, 1.5); Figures.head(x, who, 'calm'); x.restore();
        });
        t('zivot', 30, 30, x => { x.translate(14, 20); x.scale(0.6, 0.6); Figures.head(x, 'dudek', 'calm'); });
        t('vrpca', 520, 76, x => {
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(520, 0); x.scale(-1, 1); } solid(x, P('M84 22L6 26L26 46L8 70L96 66Z'), '#a81c1c', 3, 4); paint(x, P('M64 58L96 58L96 70Z'), '#5a0e10', 2.2); x.restore(); }
            solid(x, P('M62 10Q260 0 458 10L458 60Q260 50 62 60Z'), grad(x, 0, 4, 0, 60, '#f04a38', '#cc241e'), 3, 4); for (const q of [16, 53]) curve(x, `M66 ${q}Q260 ${q - 10} 454 ${q}`, 1.8, GOLD); for (const a of [88, 432]) { leaf(x, a, 34, 20, 6, 0.5, '#6cb84c', 1.2); leaf(x, a, 34, 20, 6, 2.6, '#6cb84c', 1.2); flower(x, a, 32, 12, CREAM); }
        });
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...TITLE].forEach((ch, i) => { t('slovo' + i, 170, 150, (x, w, h) => Brush.letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 60 + i)); LETTERS[i] = m.measureText(ch).width; });
    }

    const pic = (scene, key, x, y) => scene.add.image(x, y, 'ui/' + key).setScale(1 / K).setDepth(200);
    // a framed cream board, x and y its middle
    function board(scene, x, y, w, h) { const key = `ploca${w}x${h}`; tex(scene, key, w, h, Brush.panel); return pic(scene, key, x, y); }
    // the name of the game, every letter bobbing on its own
    function title(scene, y, s) {
        const gap = 7, wide = LETTERS.reduce((a, b) => a + b + gap, -gap) * s; let q = (W - wide) / 2;
        LETTERS.forEach((w, i) => {
            const o = pic(scene, 'slovo' + i, q + w * s / 2, y).setScale(s / K).setDepth(205); q += (w + gap) * s;
            scene.tweens.add({ targets: o, y: y - 6, angle: i % 2 ? 2 : -2, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });
    }
    function button(scene, x, y, w, label, fn, size = 28) {
        const h = Math.round(size * 2.05), key = `gumb${w}x${h}`;
        tex(scene, key, w, h, g => { solid(g, boxPath(3, 3, w - 6, h - 6, h * 0.3), grad(g, 0, 0, 0, h, '#f04a38', '#b81e1a'), 3, 4); g.lineWidth = 1.8; g.strokeStyle = GOLD; g.stroke(boxPath(9, 9, w - 18, h - 18, h * 0.2)); });
        const c = scene.add.container(x, y, [pic(scene, key, 0, 0), txt(scene, 0, 0, label, size, GOLD)]).setDepth(220).setSize(w, h).setInteractive({ useHandCursor: true });
        c.on('pointerover', () => c.setScale(1.06)); c.on('pointerout', () => c.setScale(1)); c.on('pointerdown', fn);
        scene.tweens.add({ targets: c, angle: 1.4, yoyo: true, repeat: -1, duration: 520, ease: 'Sine.inOut' });
        return c;
    }
    // the masters in a row on the strip at the top; those already beaten have gone pale
    function ladder(scene, stage) {
        pic(scene, 'daska', 0, 0).setOrigin(0);
        OPPONENTS.forEach((D, i) => {
            const now = i === stage, o = pic(scene, 'lik-' + D.id, 62 + i * 90, 50).setScale((now ? 0.98 : 0.78) / K);
            if (i < stage) o.setTint(0x8a7060).setAlpha(0.6);
            if (now) { o.setDepth(202); scene.tweens.add({ targets: o, y: 54, yoyo: true, repeat: -1, duration: 420, ease: 'Sine.inOut' }); }
        });
    }

    // Faces, strength, lives and points. Strength is counted in blows, so the bars are cut into pieces.
    class Hud {
        constructor(scene, D, run) {
            const up = o => o.setDepth(202), t = (x, y, s, size, col, ox, stroke) => up(txt(scene, x, y, s, size, col, stroke).setOrigin(ox, 0.5));
            pic(scene, 'daska', 0, 0).setOrigin(0); pic(scene, 'traka', 0, 0).setOrigin(0).setDepth(201);
            up(pic(scene, 'lik-dudek', 52, 50)); up(pic(scene, 'lik-' + D.id, W - 52, 50)).setFlipX(true);
            t(108, 19, 'DUDEK', 19, CREAM, 0); t(W - 108, 19, D.name.toUpperCase(), 19, CREAM, 1); t(W - 108, 84, D.arms, 15, GOLD, 1).setX(W - 156);
            this.points = t(W / 2, 32, '', 32, RED, 0.5, null); this.best = t(W / 2, 58, '', 14, BROWN, 0.5, null);
            t(W / 2, 77, `${run.stage + 1}. borba od ${OPPONENTS.length}` + (run.loop ? ` · ${run.loop + 1}. krug` : ''), 14, BLUE, 0.5, null);
            this.lives = [...Array(8).keys()].map(i => up(pic(scene, 'zivot', 122 + i * 30, 84)));
            this.bars = scene.add.graphics().setDepth(202);
        }
        set(s) {
            const key = [s.hp, s.max, s.opp, s.oppMax].join();
            if (key !== this.key) { this.key = key; this.bars.clear(); this.bar(s.hp, s.max, s.hp <= 2 ? [0xff7a5a, 0xd8281e] : [0x8ae05c, 0x3a9a34], 0); this.bar(s.opp, s.oppMax, [0xffc84a, 0xe07a1a], 1); }
            if (s.points !== this.shown) { this.shown = s.points; this.points.setText(pad6(s.points)); this.best.setText('REKORD ' + pad6(Math.max(s.best, s.points))); }
            this.lives.forEach((o, i) => o.setVisible(i < s.lives));
        }
        bar(n, max, [c0, c1], right) {
            const g = this.bars, step = 284 / max;
            for (let i = 0; i < n; i++) {
                const x = right ? W - 108 - (i + 1) * step : 108 + i * step;
                g.fillStyle(c1); g.fillRoundedRect(x + 1.2, 38, step - 2.4, 24, 4); g.fillStyle(c0); g.fillRoundedRect(x + 1.2, 38, step - 2.4, 13, { tl: 4, tr: 4, bl: 0, br: 0 }); g.fillStyle(0xffffff, 0.5); g.fillRect(x + 4, 41, step - 8, 3);
            }
        }
    }

    return { build, pic, board, title, button, ladder, Hud, GOLD, CREAM, BROWN, RED, BLUE, GREEN };
})();
