// Lettering, boards and signs: everything laid over the picture.
const txt = (size, color = '#fff6dc', stroke = Brush.INK, thick = size * 0.24) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: thick, align: 'center', resolution: RES });

// Everything is laid out in 1024x768 units; the camera zooms by RES to fill the canvas.
function setupCamera(scene) { return scene.cameras.main.setOrigin(0, 0).setZoom(RES).setBackgroundColor('#1a1210'); }

const UI = (() => {
    const { INK, TAU, rng, grad, P, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, image } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#cc2028';
    const WORD = 'SUPER DRAŽ', LW = 130, LH = 178, WIDTHS = [];

    // the painting's surface: fine grain and a varnish that darkens towards the frame
    function varnish(x, W, H) {
        const n = 256, tile = document.createElement('canvas'); tile.width = tile.height = n;
        const t = tile.getContext('2d'), img = t.createImageData(n, n), d = img.data, R = rng(99);
        for (let i = 0; i < d.length; i += 4) { const v = R() < 0.5 ? 255 : 60; d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v * 0.78; d[i + 3] = R() * 13; }
        t.putImageData(img, 0, 0);
        x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(0, 0, W, H);
        const g = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 0.95);
        g.addColorStop(0, 'rgba(40,18,20,0)'); g.addColorStop(1, 'rgba(40,18,20,0.3)');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    function plank(x, w, h) {
        solid(x, boxPath(2, 2, w - 5, h - 6, 11), grad(x, 0, 0, 0, h, '#c07c40', '#8a4c24'), 2.4, 3);
        const R = rng(w); for (let i = 0; i < 7; i++) curve(x, `M${10 + R() * (w - 80)} ${9 + R() * (h - 22)}q20 ${R() * 4 - 2} ${34 + R() * 26} 0`, 1.1, 'rgba(70,30,12,0.4)');
        x.lineWidth = 1.2; x.strokeStyle = GOLD; x.stroke(boxPath(6.5, 6.5, w - 14, h - 15, 7));
    }
    // the light band the words of the story stand on
    function ribbon(x, w, h) {
        for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w, 0); x.scale(-1, 1); } solid(x, P(`M70 22L4 28L22 ${h / 2 + 8}L6 ${h - 4}L84 ${h - 8}Z`), '#a81c1c', 2, 3); paint(x, P(`M54 ${h - 14}L84 ${h - 14}L84 ${h}Z`), '#5a0e10', 1.6); x.restore(); }
        solid(x, P(`M54 9Q${w / 2} -3 ${w - 54} 9L${w - 54} ${h - 14}Q${w / 2} ${h - 26} 54 ${h - 14}Z`), grad(x, 0, 2, 0, h - 14, '#f04a38', '#cc241e'), 2.4, 3.4);
        for (const q of [16, h - 22]) curve(x, `M58 ${q}Q${w / 2} ${q - 12} ${w - 58} ${q}`, 1.6, GOLD);
        for (const a of [84, w - 84]) { leaf(x, a, h / 2 - 5, 18, 5, 0.5, '#6cb84c', 0.9); leaf(x, a, h / 2 - 5, 18, 5, 2.6, '#6cb84c', 0.9); flower(x, a, h / 2 - 6, 10, CREAM, '#f6c42c'); }
    }
    function bubble(x, w, h) {
        solid(x, P(`M18 4H${w - 18}Q${w - 4} 4 ${w - 4} 18V${h - 44}Q${w - 4} ${h - 30} ${w - 18} ${h - 30}H${w - 70}L${w - 80} ${h - 5}L${w - 96} ${h - 30}H18Q4 ${h - 30} 4 ${h - 44}V18Q4 4 18 4Z`), '#fffaec', 2.8, 3);
    }

    function build(scene) {
        image(scene, 'lak', VW, VH, varnish);
        image(scene, 'vrpca', 520, 84, ribbon);
        image(scene, 'lice', 44, 44, x => {
            solid(x, ovalPath(22, 22, 19, 19), '#f0b830', 2, 2); paint(x, ovalPath(22, 22, 16, 16), grad(x, 0, 6, 0, 38, '#bfe4f4', '#5a94d8'), 1.3);
            x.save(); x.translate(20.6, 25); x.scale(0.82, 0.82); Figures.dudekHead(x, Figures.DUDEK, Figures.POSES.idle0); x.restore();
        });
        image(scene, 'sat', 34, 38, x => {
            for (const a of [-1, 1]) solid(x, ovalPath(17 + a * 9, 6.4, 4.6, 3.8, a * 0.6), '#f6c42c', 1.4, 1);
            solid(x, ovalPath(17, 21, 14, 14), '#d62a22', 1.8, 1.8); paint(x, ovalPath(17, 21, 10.6, 10.6), '#fffaf0', 1.3);
            for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(x, 17 + Math.cos(a) * 8.4, 21 + Math.sin(a) * 8.4, 0.8, 0.8, INK, 0); }
            line(x, [[17, 21], [17, 14]], 2, INK); line(x, [[17, 21], [21.6, 23.4]], 2, '#d62a22');
        });
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...WORD].forEach((ch, i) => { WIDTHS[i] = ch === ' ' ? 30 : m.measureText(ch).width; if (ch !== ' ') image(scene, 'slovo' + i, LW, LH, (x, w, h) => Brush.letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 40 + i)); });
    }

    // ---- pieces put on the screen; they stay where they are when the camera moves ------------------------------
    const pic = (scene, key, x, y, depth = 100) => scene.add.image(x, y, key).setScale(TS).setScrollFactor(0).setDepth(depth);
    const say = (scene, x, y, s, size, color, stroke, thick) => scene.add.text(x, y, s, txt(size, color, stroke, thick)).setOrigin(0.5).setScrollFactor(0).setDepth(102);
    const ink = (scene, x, y, s, size, color = BROWN) => say(scene, x, y, s, size, color, '#fff6dc', 0);
    const made = (scene, kind, draw) => (x, y, w, h, depth) => { const key = `${kind}${w}x${h}`; if (!scene.textures.exists(key)) image(scene, key, w, h, draw); return pic(scene, key, x, y, depth); };
    const board = (scene, ...at) => made(scene, 'ploca', Brush.panel)(...at);
    const sign = (scene, ...at) => made(scene, 'daska', plank)(...at);
    function speech(scene, s, x, y) { // x, y: the tip of the bubble's tail
        const t = scene.add.text(0, 0, s, txt(23, RED, CREAM, 0)).setOrigin(0.5).setDepth(41), w = Math.ceil(t.width) + 44, h = Math.ceil(t.height) + 56;
        const o = made(scene, 'oblacic', bubble)(0, 0, w, h, 40).setScrollFactor(1), left = x - w + 80;
        o.setPosition(left + w / 2, y - h / 2); t.setPosition(left + w / 2, y - h / 2 - 13);
    }
    // the name of the game, every letter bobbing on its own
    function title(scene, y, k) {
        const gap = 9, wide = WIDTHS.reduce((a, b) => a + b + gap, -gap) * k; let q = (VW - wide) / 2;
        WIDTHS.forEach((w, i) => {
            if (WORD[i] !== ' ') {
                const o = pic(scene, 'slovo' + i, q + w * k / 2, y, 103).setScale(TS * k).setAngle(i % 2 ? 2.4 : -2.4);
                scene.tweens.add({ targets: o, y: y - 8, angle: -o.angle, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
            }
            q += (w + gap) * k;
        });
    }
    // a figure that acts on its own: act(sprite, 'wave', 6, 9)
    function act(sprite, name, n, rate) {
        const key = sprite.texture.key, id = key + ':' + name, anims = sprite.scene.anims;
        if (!anims.exists(id)) anims.create({ key: id, frames: [...Array(n).keys()].map(i => ({ key, frame: name + i })), frameRate: rate, repeat: -1 });
        return sprite.play(id);
    }
    const actor = (scene, key, x, y, k = 1) => Art.put(scene, key, x, y).setScale(TS * k).setDepth(20);

    // ---- what is shown during play -------------------------------------------------------------------------------------
    class Hud {
        constructor(scene, world) {
            const y = 36, put = (x, w) => sign(scene, x, y, w, 58);
            const word = (x, s, size = 24, color, ax = 0) => say(scene, x, y - 1, s, size, color).setOrigin(ax, 0.5);
            put(94, 164); pic(scene, 'lice', 42, y - 2, 101); this.lives = word(74, '');
            put(290, 212); word(202, 'BODOVI', 12, GOLD).setY(y - 13); this.score = word(202, '', 23).setY(y + 6);
            // the middle stays free: on phones the leaderboard's button hangs there
            put(692, 136); scene.add.sprite(650, y - 2, 'p_coin', '0').setScale(TS * 0.8).setScrollFactor(0).setDepth(101).play('spin'); this.coins = word(674, '', 22);
            put(830, 134); word(829, 'SVIJET ' + world, 17, undefined, 0.5);
            put(958, 114); pic(scene, 'sat', 926, y - 2, 101); this.time = word(948, '', 22); this.late = false;
        }
        show(st, time) {
            this.lives.setText('× ' + st.lives); this.score.setText(points(st.score));
            this.coins.setText('× ' + String(st.coins).padStart(2, '0')); this.time.setText(String(Math.max(0, time)).padStart(3, '0'));
            const late = time <= 100; if (late !== this.late) { this.late = late; this.time.setColor(late ? '#ff8a6a' : CREAM); }
        }
    }

    return { build, pic, say, ink, board, speech, title, act, actor, Hud, BROWN, RED };
})();
