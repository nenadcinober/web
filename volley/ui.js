// Lettering, boards and buttons: everything laid over the picture.
const txt = (size, color = '#fff6dc', stroke = Brush.INK, thick = size * 0.24) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: thick, align: 'center', resolution: RES });

const UI = (() => {
    const { INK, rng, grad, P, boxPath, ovalPath, paint, solid, curve, leaf, flower, image } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#cc2028';
    const WORD = 'BUBBLE VOLLEY', LW = 130, LH = 178, WIDTHS = [];

    // the painting's surface: fine grain and a varnish that darkens towards the frame
    function varnish(x) {
        const n = 256, [tile, t] = Brush.canvas(n, n, 1), img = t.createImageData(n, n), d = img.data, r = rng(99);
        for (let i = 0; i < d.length; i += 4) { const v = r() < 0.5 ? 255 : 60; d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v * 0.78; d[i + 3] = r() * 13; }
        t.putImageData(img, 0, 0);
        x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(0, 0, W, H);
        const g = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 0.95);
        g.addColorStop(0, 'rgba(40,18,20,0)'); g.addColorStop(1, 'rgba(40,18,20,0.26)');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    function plank(x, w, h) {
        solid(x, boxPath(2, 2, w - 5, h - 6, 11), grad(x, 0, 0, 0, h, '#c07c40', '#8a4c24'), 2.4, 3);
        const r = rng(w); for (let i = 0; i < 7; i++) curve(x, `M${10 + r() * (w - 80)} ${9 + r() * (h - 22)}q20 ${r() * 4 - 2} ${34 + r() * 26} 0`, 1.1, 'rgba(70,30,12,0.4)');
        x.lineWidth = 1.2; x.strokeStyle = GOLD; x.stroke(boxPath(6.5, 6.5, w - 14, h - 15, 7));
    }
    function key(x, w, h) { // a button of the menu, with a sprig at each end
        plank(x, w, h);
        for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w - 3, 0); x.scale(-1, 1); } for (const a of [0.45, -0.45]) leaf(x, 34, h / 2 - 2, 20, 5, a, '#6cb84c', 1); flower(x, 32, h / 2 - 2, 10, '#e63a30'); x.restore(); }
    }
    function ribbon(x, w, h) {
        for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w, 0); x.scale(-1, 1); } solid(x, P(`M70 22L4 28L22 ${h / 2 + 8}L6 ${h - 4}L84 ${h - 8}Z`), '#a81c1c', 2, 3); paint(x, P(`M54 ${h - 14}L84 ${h - 14}L84 ${h}Z`), '#5a0e10', 1.6); x.restore(); }
        solid(x, P(`M54 9Q${w / 2} -3 ${w - 54} 9L${w - 54} ${h - 14}Q${w / 2} ${h - 26} 54 ${h - 14}Z`), grad(x, 0, 2, 0, h - 14, '#f04a38', '#cc241e'), 2.4, 3.4);
        for (const q of [16, h - 22]) curve(x, `M58 ${q}Q${w / 2} ${q - 12} ${w - 58} ${q}`, 1.6, GOLD);
        for (const a of [84, w - 84]) { leaf(x, a, h / 2 - 5, 18, 5, 0.5, '#6cb84c', 0.9); leaf(x, a, h / 2 - 5, 18, 5, 2.6, '#6cb84c', 0.9); flower(x, a, h / 2 - 6, 10, CREAM, '#f6c42c'); }
    }
    function touchKey(arrow) {
        return x => {
            solid(x, ovalPath(64, 64, 59, 59), '#a8622e', 3, 4); paint(x, ovalPath(64, 64, 49, 49), '#fff6e0', 2);
            x.translate(64, 64); x.rotate(arrow); solid(x, P('M34 0L2 -30V-13H-30V13H2V30Z'), '#d62a22', 2.4, 3);
        };
    }

    function build(scene) {
        image(scene, 'lak', W, H, varnish, 1); // soft enough for one pixel to a unit
        image(scene, 'vrpca', 560, 84, ribbon);
        image(scene, 'gumb', 560, 72, key);
        image(scene, 'semafor', 268, 104, plank);
        image(scene, 'dodir0', 24, 24, x => paint(x, ovalPath(12, 12, 7, 7), 'rgba(50,20,8,0.45)', 1.4));
        image(scene, 'dodir1', 24, 24, x => flower(x, 12, 12, 10, '#e63a30', '#ffe070'));
        for (const [k, a] of [['tipkaL', Math.PI], ['tipkaR', 0], ['tipkaJ', -Math.PI / 2]]) image(scene, k, 128, 128, touchKey(a));
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...WORD].forEach((ch, i) => { WIDTHS[i] = ch === ' ' ? 34 : m.measureText(ch).width; if (ch !== ' ') image(scene, 'slovo' + i, LW, LH, (x, w, h) => Brush.letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 40 + i)); });
    }

    // Everything is laid out in 1024x768 units; the camera zooms by RES to fill the canvas.
    const camera = scene => scene.cameras.main.setOrigin(0, 0).setZoom(RES);
    const pic = (scene, name, x, y, depth = 0) => scene.add.image(x, y, name).setScale(TS).setDepth(depth);
    const say = (scene, x, y, s, size, color, stroke, thick) => scene.add.text(x, y, s, txt(size, color, stroke, thick)).setOrigin(0.5);
    const ink = (scene, x, y, s, size, color = BROWN) => say(scene, x, y, s, size, color, '#fff6dc', 0);
    function board(scene, x, y, w, h, depth) {
        const name = `ploca${w}x${h}`;
        if (!scene.textures.exists(name)) image(scene, name, w, h, Brush.panel);
        return pic(scene, name, x, y, depth);
    }
    function button(scene, y, label, cb) {
        const o = pic(scene, 'gumb', W / 2, y).setInteractive({ useHandCursor: true }), t = say(scene, W / 2, y - 2, label, 27);
        const size = k => { o.setScale(TS * k); t.setScale(k).setColor(k > 1 ? GOLD : CREAM); };
        o.on('pointerover', () => size(1.05)).on('pointerout', () => size(1)).on('pointerup', cb);
    }
    // the name of the game, every letter bobbing on its own
    function title(scene, y, k) {
        const gap = 8, wide = WIDTHS.reduce((a, b) => a + b + gap, -gap) * k; let q = (W - wide) / 2;
        WIDTHS.forEach((w, i) => {
            if (WORD[i] !== ' ') {
                const o = pic(scene, 'slovo' + i, q + w * k / 2, y).setScale(TS * k).setAngle(i % 2 ? 2.4 : -2.4);
                scene.tweens.add({ targets: o, y: y - 7, angle: -o.angle, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
            }
            q += (w + gap) * k;
        });
    }

    // ---- during play: a board for each side, under the ball, and the words in the middle ---------------
    class Hud {
        constructor(scene, names) {
            this.sides = names.map((name, i) => {
                const x = W * (i ? 0.75 : 0.25), y = 60, out = i ? 1 : -1;
                pic(scene, 'semafor', x, y, 1);
                pic(scene, 'lice' + i, x + out * 86, y - 8, 1).setFlipX(i === 1);
                const t = say(scene, x - out * 36, y - 33, name, 16, GOLD).setDepth(1);
                if (t.width > 170) t.setScale(170 / t.width);
                return {
                    score: say(scene, x - out * 36, y + 9, '0', 50).setDepth(1), n: 0,
                    pips: [...Array(MAX_TOUCHES)].map((_, k) => pic(scene, 'dodir0', x + out * 86 + (k - (MAX_TOUCHES - 1) / 2) * 24, y + 29, 1)),
                };
            });
            this.scene = scene; this.said = '';
            this.band = pic(scene, 'vrpca', W / 2, 250, 9).setVisible(false);
            this.board = board(scene, W / 2, 290, 620, 250, 9).setVisible(false);
            this.words = say(scene, W / 2, 240, '', 32).setDepth(10);
            this.more = ink(scene, W / 2, 324, '', 22).setDepth(10).setLineSpacing(4);
        }
        show(score, side, touches) {
            this.sides.forEach((s, i) => {
                if (s.n !== score[i]) {
                    s.n = score[i]; s.score.setText(s.n);
                    if (s.n) this.scene.tweens.add({ targets: s.score, scale: { from: 1.7, to: 1 }, duration: 420, ease: 'Back.out' });
                }
                s.pips.forEach((p, k) => p.setTexture(i === side && k < touches ? 'dodir1' : 'dodir0'));
            });
        }
        // one line goes on the ribbon; the end of a match gets a board with a second line under it
        say(words, more = '', big = false) {
            const id = words + '|' + more; if (id === this.said) return;
            this.said = id;
            this.band.setVisible(!!words && !big); this.board.setVisible(big);
            this.words.setText(words).setY(big ? 236 : 240).setScale(1);
            this.words.setStyle(big ? { fontSize: '46px', color: RED, strokeThickness: 0 } : { fontSize: '32px', color: CREAM, strokeThickness: 7 });
            if (this.words.width > (big ? 540 : 370)) this.words.setScale((big ? 540 : 370) / this.words.width);
            this.more.setText(more);
        }
    }

    return { build, camera, pic, say, ink, board, button, title, Hud, RED };
})();
