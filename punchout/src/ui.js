// Lettering, boards, buttons, the league's pictures and what's on top of the screen in a fight.
function txt(scene, x, y, s, size = 24, color = '#fff6dc', stroke = Brush.INK, o = {}) {
    return scene.add.text(x, y, s, Object.assign({ fontFamily: FONT, fontSize: size + 'px', color, stroke: stroke || color, strokeThickness: stroke ? Math.max(4, size * 0.2) : 0, align: 'center', resolution: K }, o)).setOrigin(0.5).setDepth(21);
}
// The game is laid out at W x H; the camera zooms by K to fill the canvas.
function setupCamera(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(K); }

const Ui = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, curve, starPath, heartPath, blobs, clipBlobs, leaf, flower } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#c8241e', TITLE = 'PUNCH-OUT!!', LETTERS = [];

    // the pictures every scene may need; the lettering wants its font, which has arrived by now
    function build(scene) {
        const tex = (key, w, h, fn) => Hall.tex(scene, 'ui/' + key, w, h, fn);
        tex('sjena', 200, 46, x => { x.save(); x.scale(1, 0.23); glow(x, 100, 100, 100, 'rgba(30,14,40,0.62)', 'rgba(30,14,40,0)'); x.restore(); });
        tex('iskra', 64, 64, x => { glow(x, 32, 32, 30, 'rgba(255,250,190,0.95)', 'rgba(255,240,120,0)'); paint(x, starPath(32, 32, 28, 4, 0.2), '#ffffff', 1.6, '#e8a020'); });
        tex('zvijezda', 44, 44, x => solid(x, starPath(22, 23, 19, 5, 0.5), GOLD, 2.6, 3));
        tex('zvijezda0', 44, 44, x => { x.globalAlpha = 0.75; paint(x, starPath(22, 23, 18, 5, 0.5), '#4a2a22', 2.2, '#2a1410'); });
        const burst = (key, r, n, cols, seed) => tex(key, r * 2 + 12, r * 2 + 12, x => {
            const R = rng(seed), c = r + 6; cols.forEach((col, j) => { const q = r * (1 - j * 0.27), pts = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, l = i % 2 ? q * 0.62 : q * (0.82 + R() * 0.18); pts.push([c + Math.cos(a) * l, c + Math.sin(a) * l]); } paint(x, polyPath(pts), col, j ? 0 : 3.4); });
        });
        burst('tres', 52, 10, ['#fffaf0', '#ffe27a'], 2); burst('bum', 84, 12, ['#e8321e', '#ffb02a', '#fff2a0'], 5); burst('blok', 40, 8, ['#c4dcf4', '#ffffff'], 7);
        ['#c8781e', '#e0a040', '#a86a28', '#e8c878'].forEach((c, i) => tex('dim' + i, 136, 136, x => {
            const R = rng(20 + i), l = [[68, 68, 38]]; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; l.push([68 + Math.cos(a) * 34, 68 + Math.sin(a) * 34, 17 + R() * 9]); }
            blobs(x, l, c, 2, shade(c, 0.6)); x.save(); clipBlobs(x, l); glow(x, 52, 46, 52, 'rgba(255,250,220,0.5)', 'rgba(255,250,220,0)');
            for (let j = 0; j < 26; j++) oval(x, 20 + R() * 96, 20 + R() * 96, 2.2, 2, ['#5a8a2c', '#e8621e', '#fff6dc'][j % 3], 0); x.restore();
        }));
        for (const i of [0, 1]) Hall.tex(scene, 'hall/ref' + i, 220, 330, x => Hall.referee(x, i));
        // the strip along the top of a fight
        tex('traka', W, 92, x => {
            solid(x, boxPath(-8, -14, W + 16, 98, 12), grad(x, 0, 0, 0, 84, '#c07c42', '#8a4c26'), 3, 4); x.lineWidth = 1.6; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(-2, -10, W + 4, 88, 9));
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(W, 0); x.scale(-1, 1); } paint(x, boxPath(92, 31, 306, 26, 9), '#3a1a1c', 2.4); leaf(x, 384, 69, 16, 4.6, 2.8, '#6cb84c', 1); leaf(x, 384, 69, 16, 4.6, -2.5, '#6cb84c', 1); flower(x, 387, 69, 7.4, '#e63a30'); x.restore(); }
            solid(x, boxPath(414, 5, 196, 72, 12), grad(x, 0, 5, 0, 77, '#fff9e8', '#f0deb4'), 2.6, 3); for (const a of [426, 598]) flower(x, a, 17, 5.6, '#2f72d8');
        });
        tex('puna', 300, 20, x => { x.fillStyle = grad(x, 0, 0, 0, 20, '#ffffff', '#f0f0f0', '#b0b0b0'); x.fill(boxPath(0, 0, 300, 20, 6)); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fill(boxPath(5, 3, 290, 4, 2)); });
        tex('srce', 34, 32, x => solid(x, heartPath(17, 15, 13), '#e8322a', 2.4, 3));
        for (const who in LOOKS) tex('lik-' + who, 84, 84, x => {
            solid(x, ovalPath(42, 42, 38, 38), '#f0b830', 3, 4); const c = ovalPath(42, 42, 32, 32); paint(x, c, grad(x, 0, 8, 0, 76, ...(who === 'dudek' ? ['#bfe4f4', '#5a94d8'] : ['#ffc48a', '#c8504a'])), 2.2);
            x.save(); x.beginPath(); x.rect(0, -10, 84, 52); x.ellipse(42, 42, 32, 32, 0, 0, Math.PI); x.clip(); x.translate(42, 50); x.scale(0.58, 0.58); Boxers.head(x, who, who === 'dudek' ? 'normal' : 'angry'); x.restore();
        });
        tex('vrpca', 520, 76, x => {
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(520, 0); x.scale(-1, 1); } solid(x, P('M84 22L6 26L26 46L8 70L96 66Z'), '#a81c1c', 3, 4); paint(x, P('M64 58L96 58L96 70Z'), '#5a0e10', 2.2); x.restore(); }
            solid(x, P('M62 10Q260 0 458 10L458 60Q260 50 62 60Z'), grad(x, 0, 4, 0, 60, '#f04a38', '#cc241e'), 3, 4); for (const q of [16, 53]) curve(x, `M66 ${q}Q260 ${q - 10} 454 ${q}`, 1.8, GOLD); for (const a of [88, 432]) { leaf(x, a, 34, 20, 6, 0.5, '#6cb84c', 1.2); leaf(x, a, 34, 20, 6, 2.6, '#6cb84c', 1.2); flower(x, a, 32, 12, CREAM); }
        });
        // a painter's signature against one: the sunburst behind the VS
        tex('zraka', 300, 300, x => { x.translate(150, 150); for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); paint(x, P('M0 0L145 -17L128 0L145 17Z'), i % 2 ? '#ffb02a' : '#e8321e', 2.4); } solid(x, ovalPath(0, 0, 76, 76), '#fff2c8', 3, 5); });
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...TITLE].forEach((ch, i) => { tex('slovo' + i, 170, 150, (x, w, h) => Brush.letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 60 + i)); LETTERS[i] = m.measureText(ch).width; });
    }

    const pic = (scene, key, x, y) => scene.add.image(x, y, 'ui/' + key).setScale(1 / K).setDepth(20);
    // a framed cream board, x and y its middle
    function board(scene, x, y, w, h) { const key = `ploca${w}x${h}`; Hall.tex(scene, 'ui/' + key, w, h, Brush.panel); return pic(scene, key, x, y); }
    // the name of the game, every letter bobbing on its own
    function title(scene, y, s) {
        const gap = 7, wide = LETTERS.reduce((a, b) => a + b + gap, -gap) * s; let q = (W - wide) / 2;
        LETTERS.forEach((w, i) => {
            const o = pic(scene, 'slovo' + i, q + w * s / 2, y).setScale(s / K).setDepth(22); q += (w + gap) * s;
            scene.tweens.add({ targets: o, y: y - 6, angle: i % 2 ? 2 : -2, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });
    }
    function button(scene, x, y, w, label, fn, size = 28) {
        const h = Math.round(size * 2.05), key = `gumb${w}x${h}`;
        Hall.tex(scene, 'ui/' + key, w, h, g => { solid(g, boxPath(3, 3, w - 6, h - 6, h * 0.3), grad(g, 0, 0, 0, h, '#f04a38', '#b81e1a'), 3, 4); g.lineWidth = 1.8; g.strokeStyle = GOLD; g.stroke(boxPath(9, 9, w - 18, h - 18, h * 0.2)); });
        const c = scene.add.container(x, y, [pic(scene, key, 0, 0), txt(scene, 0, 0, label, size, GOLD)]).setDepth(24);
        return clickable(c, w, h, 1.06, fn);
    }
    // turns a container into something to press; it grows a little under the pointer
    function clickable(c, w, h, grow, fn) {
        c.setSize(w, h).setInteractive({ useHandCursor: true });
        c.on('pointerover', () => c.setScale(grow)); c.on('pointerout', () => c.setScale(1));
        c.on('pointerdown', () => { Sound.init(); Sound.sfx('select'); fn(); });
        return c;
    }
    function bubble(scene, x, y, text) {
        const t = txt(scene, 0, 0, text, 19, INK, null, { wordWrap: { width: 270 } }), w = t.width + 38, h = t.height + 26, g = scene.add.graphics();
        const c = scene.add.container(Math.min(x + w / 2 - 60, W - w / 2 - 12), y, [g, t]), a = -w / 2, b = h / 2;
        g.fillStyle(0x2a1a14); g.fillRoundedRect(a - 3, -b - 3, w + 6, h + 6, 19); g.fillTriangle(a + 14, b - 4, a + 52, b - 4, a - 10, b + 34);
        g.fillStyle(0xfffaf0); g.fillRoundedRect(a, -b, w, h, 16); g.fillTriangle(a + 19, b - 5, a + 46, b - 5, a - 3, b + 27);
        c.setScale(0.3); scene.tweens.add({ targets: c, scale: 1, duration: 160, ease: 'Back.Out' });
        return c;
    }

    // Faces, health bars, hearts, stars, the clock and the points. What a punch just took off a bar
    // stays behind for a moment as a pale stripe.
    class Hud {
        constructor(scene, D) {
            const at = (o, d) => o.setDepth(d);
            at(pic(scene, 'traka', 0, 0).setOrigin(0), 50);
            at(pic(scene, 'lik-dudek', 45, 45), 53); at(pic(scene, 'lik-' + D.id, W - 45, 45), 53);
            const t = (x, y, s, size, col, ox, stroke) => at(txt(scene, x, y, s, size, col, stroke).setOrigin(ox, 0.5), 53);
            t(98, 18, 'DUDEK', 17, CREAM, 0); t(W - 98, 18, D.name.toUpperCase(), 17, CREAM, 1);
            t(W - 98, 69, `„${D.nick}“`, 14, GOLD, 1);
            this.bars = [0, 1].map(i => [1, 2].map(k => at(pic(scene, 'puna', i ? W - 95 : 95, 34).setOrigin(i, 0), 50 + k)));
            this.lag = [1, 1];
            at(pic(scene, 'srce', 112, 70).setScale(0.8 / K), 53); this.hearts = t(130, 70, '', 20, CREAM, 0);
            this.stars = [0, 1, 2].map(i => at(pic(scene, 'zvijezda0', 208 + i * 32, 69).setScale(0.68 / K), 53));
            this.round = t(446, 26, '', 20, RED, 0.5, null); this.clock = t(530, 27, '', 30, INK, 0.5, null); this.points = t(512, 58, '', 17, BROWN, 0.5, null);
        }
        set(s) {
            [s.hp, s.opp].forEach((v, i) => {
                v = Phaser.Math.Clamp(v, 0, 1);
                this.lag[i] = v > this.lag[i] ? v : Math.max(v, this.lag[i] - 0.006);
                const [pale, full] = this.bars[i], fw = full.frame.width, fh = full.frame.height, crop = (o, k) => o.setCrop(i ? fw * (1 - k) : 0, 0, fw * k, fh);
                crop(pale, this.lag[i]).setTint(0xffe9c0); crop(full, v).setTint(i ? 0xf0a020 : v < 0.3 ? 0xf0402e : 0x4ab848);
            });
            const col = s.tired ? '#ff7ab0' : CREAM;
            this.hearts.setText(String(s.hearts)); if (col !== this.heartCol) this.hearts.setColor(this.heartCol = col);   // setColor paints the text again every time
            this.stars.forEach((o, i) => o.setTexture('ui/zvijezda' + (i < s.stars ? '' : '0')));
            this.points.setText('BODOVI ' + String(s.points).padStart(6, '0')); this.round.setText('R' + s.round); this.clock.setText(s.clock);
        }
    }

    // One picture of the league, framed; locked fighters are only a shadow.
    const PLACE = { jozek: ['#8fd0ee', '#e8f4d8'], ferenc: ['#5ab0d8', '#d8f0c0'], stef: ['#ffb45a', '#ffe9a8'], duka: ['#b89ad8', '#ffc8a0'], lojz: ['#3a62b8', '#a8d0f4'], crni: ['#3a1040', '#c83a4a'] };
    function card(scene, D, open) {
        const key = `slika-${D.id}-${open ? 1 : 0}`, w = 318, h = 214;
        Hall.tex(scene, 'ui/' + key, w, h, x => {
            solid(x, boxPath(4, 4, w - 8, h - 8, 12), grad(x, 0, 0, 0, h, ...(open ? ['#e0a058', '#a8622e'] : ['#7a6a60', '#4a3c38'])), 3, 4); x.lineWidth = 1.6; x.strokeStyle = open ? '#f6d23c' : '#9a8a80'; x.stroke(boxPath(10, 10, w - 20, h - 20, 8));
            const q = boxPath(16, 16, 136, h - 32, 6); paint(x, q, grad(x, 0, 16, 0, h - 16, ...(open ? PLACE[D.id] : ['#5a5060', '#2e2836'])), 2.4);
            x.save(); x.clip(q);
            if (open) { x.fillStyle = 'rgba(255,255,255,0.2)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(84, 100); x.arc(84, 100, 200, a, a + TAU / 24); x.fill(); } paint(x, P('M10 170Q84 140 160 172V210H10Z'), D.id === 'crni' ? '#2a1430' : '#6cae48', 2.2); }
            x.translate(84, 146); x.scale(0.57, 0.57); Boxers.still(x, D.id, pose({ lx: -52, ly: -2, rx: 52, ry: -2, face: 'angry' }), open ? {} : { dark: '#17101e' }); x.restore(); paint(x, q, null, 2.4);
            paint(x, boxPath(160, 16, w - 176, h - 32, 6), open ? grad(x, 0, 16, 0, h, '#fff9e8', '#f0deb4') : '#8a7e78', 2.4);
            if (open) { leaf(x, 288, 184, 16, 4.6, -2.6, '#6cb84c', 1); leaf(x, 288, 184, 16, 4.6, -1.0, '#6cb84c', 1); flower(x, 286, 184, 7, '#e63a30'); }
        });
        return key;
    }

    return { build, pic, board, title, button, clickable, bubble, card, Hud, GOLD, CREAM, BROWN, RED, INK };
})();
