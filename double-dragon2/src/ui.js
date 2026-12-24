// Signs, boards and lettering: everything that is laid over the picture. Laid out in world units.
function txt(scene, x, y, s, size = 8, color = '#fff6dc', stroke = Brush.INK) {
    return scene.add.text(x, y, s, { fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: stroke ? size * 0.26 : 0, align: 'center', resolution: RES })
        .setScrollFactor(0).setDepth(5000);
}

// The game is laid out in world units (GAME_W x GAME_H); the camera zooms by RES to fill the canvas.
function setupCamera(scene) {
    scene.cameras.main.setOrigin(0, 0).setZoom(RES).setBackgroundColor('#1c1420');
}

const Ui = (() => {
    const { INK, TAU, grad, glow, P, ovalPath, boxPath, polyPath, paint, solid, oval, line, curve, leaf, flower, limb, image, sheet } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', BAR_W = 78, BAR_H = 7;

    // ---- the pictures; the lettering needs its font, so they are painted once that has arrived ----------
    function build(scene) {
        const tex = (key, w, h, fn) => Sprites.addTex(scene, 'ui/' + key, w, h, fn);
        tex('ploca', 102, 32, x => {
            solid(x, boxPath(1, 1, 99, 29, 5), grad(x, 0, 0, 0, 31, '#d8944e', '#a8622e'), 1, 1.2);
            x.lineWidth = 0.5; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(3, 3, 95, 25, 3.4));
            leaf(x, 93, 24, 6, 1.8, -2.4, '#6cb84c', 0.4); leaf(x, 93, 24, 6, 1.8, -0.8, '#6cb84c', 0.4); flower(x, 92.4, 24.4, 2.8, '#e63a30');
        });
        tex('utor', BAR_W + 4, BAR_H + 4, x => { paint(x, boxPath(0.8, 0.8, BAR_W + 2.4, BAR_H + 2.4, 3), '#3a1c1c', 0.9); });
        tex('puna', BAR_W, BAR_H, x => {
            x.fillStyle = grad(x, 0, 0, 0, BAR_H, '#ffffff', '#f0f0f0', '#b4b4b4'); x.fill(boxPath(0, 0, BAR_W, BAR_H, 2.2));
            x.fillStyle = 'rgba(255,255,255,0.85)'; x.fill(boxPath(1.6, 1.1, BAR_W - 3.2, 1.4, 0.7));
        });
        tex('sat', 34, 36, x => {
            for (const a of [-1, 1]) solid(x, ovalPath(17 + a * 9, 5.4, 4.4, 3.6, a * 0.6), '#f6c42c', 0.9, 0.8);
            solid(x, ovalPath(17, 19, 14.6, 14.6), '#d62a22', 1.1, 1.3); paint(x, ovalPath(17, 19, 11.4, 11.4), '#fffaf0', 0.8);
            for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(x, 17 + Math.cos(a) * 13, 19 + Math.sin(a) * 13, 0.7, 0.7, '#ffe9a0', 0); }
        });
        tex('srce', 9, 9, x => solid(x, Brush.heartPath(4.5, 4.4, 3.5), '#e8322a', 0.7, 0.6));
        tex('znak', 24, 22, x => { solid(x, P('M12 1.4Q13.4 1.4 14.4 3L22.6 18Q23 20.4 20.6 20.6L3.4 20.6Q1 20.4 1.4 18L9.6 3Q10.6 1.4 12 1.4Z'), '#ffd23a', 1.1, 1); paint(x, P('M10.7 7L13.3 7L12.7 14L11.3 14Z'), INK, 0); oval(x, 12, 16.8, 1.3, 1.3, INK, 0); });
        tex('dalje', 64, 40, x => {
            limb(x, [[26, 38], [26, 6]], [4, 4], '#a8683a', 0.9);
            solid(x, P('M3 8L48 7L61 17L48 27.6L3 27Q5 17 3 8Z'), grad(x, 0, 6, 0, 28, '#f0b860', '#c07c3c'), 1.1, 1.3); x.lineWidth = 0.5; x.strokeStyle = CREAM; x.stroke(P('M6 10.4L47 9.6L57 17L47 25L6 24.6Q7.4 17 6 10.4Z'));
            x.font = '11.5px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 2; x.strokeStyle = INK; x.strokeText('DALJE', 28.6, 18); x.fillStyle = CREAM; x.fillText('DALJE', 28.6, 18);
        });
        tex('vrpca', 270, 54, x => {
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(270, 0); x.scale(-1, 1); } solid(x, P('M40 14L2 17L12 32L3 48L48 46Z'), '#a81c1c', 1.1, 1.4); paint(x, P('M30 42L48 42L48 50Z'), '#5a0e10', 0.9); x.restore(); }
            solid(x, P('M30 5Q135 -1 240 5L240 43Q135 37 30 43Z'), grad(x, 0, 2, 0, 42, '#f04a38', '#cc241e'), 1.2, 1.6);
            for (const q of [9, 37]) curve(x, `M32 ${q}Q135 ${q - 6} 238 ${q}`, 0.8, GOLD);
            for (const a of [44, 226]) { leaf(x, a, 22, 9, 2.6, 0.5, '#6cb84c', 0.5); leaf(x, a, 22, 9, 2.6, 2.6, '#6cb84c', 0.5); flower(x, a, 21, 5.6, CREAM, '#f6c42c'); }
        });
        // the cloth a boss is announced on
        tex('traka', 320, 92, x => {
            x.fillStyle = grad(x, 0, 0, 0, 92, '#5a1424', '#8a1e28', '#4a1020'); x.fillRect(0, 3, 320, 86);
            x.save(); x.beginPath(); x.rect(0, 3, 320, 86); x.clip(); x.translate(70, 60);
            for (let i = 0; i < 22; i++) { x.rotate(TAU / 22); x.fillStyle = 'rgba(255,170,60,0.13)'; x.fill(P('M0 0L300 -20L300 20Z')); } glow(x, 0, 0, 70, 'rgba(255,190,80,0.6)', 'rgba(255,120,40,0)'); x.restore();
            for (const y of [3, 81]) { x.fillStyle = CREAM; x.fillRect(0, y, 320, 8); for (let a = 5; a < 320; a += 10) { solid(x, polyPath([[a - 4, y + 4], [a, y + 0.8], [a + 4, y + 4], [a, y + 7.2]]), a % 20 > 10 ? '#d62a22' : '#2f62b8', 0.4, 0.4); } line(x, [[0, y], [320, y]], 1.2, INK); line(x, [[0, y + 8], [320, y + 8]], 1.2, INK); }
        });
        for (const who in CHARS) tex('lik/' + who, 32, 32, x => {
            const c = ovalPath(16, 16, 14, 14), foe = !['dudek', 'regica'].includes(who);
            solid(x, ovalPath(16, 16, 15, 15), '#f0b830', 1, 1.1); paint(x, c, grad(x, 0, 2, 0, 30, ...(foe ? ['#f0a06a', '#b8404a'] : who === 'dudek' ? ['#bfe4f4', '#5a94d8'] : ['#ffe4a0', '#f09a5a'])), 0.8);
            x.save(); x.beginPath(); x.rect(0, -4, 32, 20); x.ellipse(16, 16, 14, 14, 0, 0, Math.PI); x.clip(); x.translate(15.4, 18.6); x.scale(0.62, 0.62); Figures.head(x, who, foe ? 'grit' : 'calm'); x.restore();
        });
        image(scene, 'ui/zmaj', 480, 250, dragon);
        sheet(scene, 'ui/krava', 4, 250, 164, (x, i) => { x.translate(8, 6); cow(x, i); });
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...'DUPLIZMAJ'].forEach((ch, i) => { image(scene, 'ui/slovo' + i, 130, 150, (x, w, h) => Brush.letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 40 + i)); LETTERS[i] = m.measureText(ch).width; });
    }
    const LETTERS = [];

    // the double dragon of the title: a folk dragon with two heads and a shield
    function dragon(x) {
        x.translate(240, 238);
        for (const s of [-1, 1]) {
            x.save(); x.scale(s, 1);
            const wing = P('M20 -70Q70 -190 200 -214Q176 -182 190 -152Q160 -160 152 -126Q124 -138 112 -100Q88 -108 74 -66Z');
            solid(x, wing, grad(x, 0, -210, 0, -60, '#ff9a3c', '#d62a22'), 2.4, 3); for (const [a, b] of [[186, -154], [150, -130], [110, -104]]) curve(x, `M34 -84Q${a * 0.55} ${b - 24} ${a} ${b}`, 2, 'rgba(90,16,10,0.7)');
            curve(x, 'M30 -10Q90 14 130 -14Q152 -34 138 -50', 17, INK); curve(x, 'M30 -10Q90 14 130 -14Q152 -34 138 -50', 12, '#3f9a44'); solid(x, P('M126 -46L136 -72L152 -48Z'), '#f6c42c', 1.8, 1.6);
            x.restore();
        }
        for (const s of [-1, 1]) {
            x.save(); x.scale(s, 1);
            const neck = [[4, -30], [52, -48], [70, -92], [104, -122], [140, -116]];
            limb(x, neck, [56, 50, 38, 32, 30], '#4aac4c', 2.4);
            for (const [a, b, r] of [[34, -64, -0.3], [52, -88, -0.9], [66, -112, -0.8], [88, -132, -0.4], [112, -138, 0]]) { x.save(); x.translate(a, b); x.rotate(r); solid(x, P('M-9 5L0 -13L9 5Z'), '#f6c42c', 1.6, 1.4); x.restore(); }
            for (const [a, b] of [[46, -36], [70, -58], [82, -80], [100, -100]]) oval(x, a, b, 5, 3, 'rgba(255,240,150,0.75)', 0);
            for (let i = 0; i < 7; i++) flower(x, [26, 44, 58, 68, 82, 100, 118][i], [-46, -58, -76, -98, -112, -120, -124][i], 5, ['#fff6e4', '#e63a30'][i % 2], '#f6c42c');
            // fire, then the head
            solid(x, P('M182 -98Q206 -112 200 -126Q222 -114 236 -122Q226 -104 238 -92Q218 -92 210 -76Q204 -92 182 -90Z'), '#ff7a1e', 2, 2); paint(x, P('M184 -97Q204 -104 214 -106Q208 -96 212 -90Q200 -94 184 -92Z'), '#ffe04a', 0);
            solid(x, P('M132 -98Q150 -84 184 -88L186 -96L146 -106Z'), '#3f9a44', 2, 1.8); paint(x, P('M148 -102L184 -96Q176 -92 150 -94Z'), '#8a1420', 1.2);
            solid(x, P('M122 -112Q116 -142 144 -146Q166 -146 176 -128Q194 -126 194 -108Q190 -98 178 -100L146 -102Q128 -100 122 -112Z'), '#4aac4c', 2.4, 3);
            for (const a of [156, 168, 180]) solid(x, P(`M${a} -101L${a + 4} -90L${a + 8} -101Z`), '#fffdf4', 1, 0.6);
            solid(x, P('M132 -140Q124 -160 104 -164Q128 -172 146 -144Z'), '#f6c42c', 1.9, 1.8);
            solid(x, ovalPath(153, -130, 8, 9), '#fffdf4', 1.6, 1.2); oval(x, 156, -129, 3.2, 4.4, INK, 0); curve(x, 'M142 -143L164 -136', 3.4, INK); oval(x, 186, -116, 2, 2.6, INK, 0);
            x.restore();
        }
        const shield = P('M-58 -108Q0 -122 58 -108Q64 -30 0 6Q-64 -30 -58 -108Z');
        solid(x, shield, grad(x, 0, -116, 0, 6, '#f6c42c', '#d8901e'), 2.8, 3); paint(x, P('M-47 -99Q0 -110 47 -99Q51 -34 0 -7Q-51 -34 -47 -99Z'), grad(x, 0, -110, 0, 0, '#e8322a', '#a81820'), 2);
        x.font = '78px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 11; x.strokeStyle = INK; x.strokeText('II', 0, -58); x.lineWidth = 4; x.strokeStyle = CREAM; x.strokeText('II', 0, -58); x.fillStyle = GOLD; x.fillText('II', 0, -58);
    }

    // Dudek's cow in four steps of a walk; hooves at y = 150
    function cow(x, i) {
        const step = k => { const a = (i / 4 + k) * TAU; return [Math.cos(a) * 11, Math.max(0, Math.sin(a)) * 9]; };
        const leg = (a, k, col) => { const [d, up] = step(k); limb(x, [[a, 88], [a + d * 0.4 - 2, 116], [a + d, 142 - up]], [20, 12, 10], col, 2); solid(x, boxPath(a + d - 7, 140 - up, 15, 10, 3), '#4a3438', 1.7, 1.4); };
        const coat = '#d8843c', white = '#fff8ec';
        leg(72, 0.5, '#d8ccc0'); leg(168, 0, '#d8ccc0');
        curve(x, 'M42 58Q20 70 24 108', 7, INK); curve(x, 'M42 58Q20 70 24 108', 3.8, coat); solid(x, P('M18 104Q14 122 24 128Q32 120 30 104Z'), white, 1.6, 1.4);
        solid(x, P('M84 100Q88 120 100 119Q114 120 114 102Z'), '#f6b0a8', 1.9, 2); for (const a of [94, 105]) solid(x, boxPath(a - 2, 115, 5, 9, 2), '#f09a94', 1.3, 0.8);
        const body = P('M40 56Q58 40 110 46Q152 38 176 48Q190 68 180 94Q152 108 110 106Q66 110 44 96Q30 78 40 56Z'); solid(x, body, coat, 2.4, 4);
        x.save(); x.clip(body); for (const d of ['M60 36Q92 40 88 66Q74 84 58 70Q50 50 60 36Z', 'M124 60Q152 54 150 88Q148 112 120 112Q112 84 124 60Z', 'M36 86Q60 88 56 112H30Z']) paint(x, P(d), white, 1.5, 'rgba(90,46,20,0.6)'); x.restore(); paint(x, body, null, 2.4);
        leg(56, 0, coat); leg(154, 0.5, coat);
        x.save(); x.translate(0, [0, 2, 0, -2][i]);
        solid(x, P('M158 50Q178 28 196 30L212 58Q196 82 170 88Q160 72 158 50Z'), coat, 2.2, 3);
        curve(x, 'M178 34Q196 50 188 78', 8, INK); curve(x, 'M178 34Q196 50 188 78', 5, '#d62a22'); solid(x, P('M182 76L178 96L200 96L196 76Z'), GOLD, 1.8, 1.6); oval(x, 189, 97, 3, 3, INK, 0);
        for (const [a, b] of [[196, -4], [212, 2]]) { curve(x, `M${a} 24Q${a - 3} 10 ${a + 9} ${b}`, 7, INK); curve(x, `M${a} 24Q${a - 3} 10 ${a + 9} ${b}`, 3.8, '#fff0c8'); }
        solid(x, P('M196 26Q180 20 172 30Q180 42 198 36Z'), coat, 1.8, 1.6);
        solid(x, P('M190 28Q204 14 220 24Q232 44 236 58Q234 74 216 72Q202 60 194 48Z'), white, 2.2, 2.6); solid(x, ovalPath(226, 63, 12, 9.4, 0.25), '#f6b0a8', 1.8, 1.8); for (const a of [223, 231]) oval(x, a, 61, 1.6, 2.2, INK, 0);
        solid(x, ovalPath(209, 38, 6, 7), '#fffdf4', 1.5, 1); oval(x, 211, 39, 2.8, 4, INK, 0); curve(x, 'M201 32Q208 26 216 32', 2.2, INK);
        for (const [q, w, c] of [[190, 18, '#e63a30'], [200, 13, '#f6c42c'], [210, 15, '#3a72cc']]) flower(x, q, w, 6, c === '#f6c42c' ? '#fff6e4' : c, GOLD);
        x.restore();
    }

    // ---- pieces put on the screen ------------------------------------------------------------------------
    const pic = (scene, key, x, y) => scene.add.image(x, y, 'ui/' + key).setScale(1 / RES).setScrollFactor(0).setDepth(4999);
    // a framed cream board, x and y its middle
    function board(scene, x, y, w, h) {
        const key = `ploca${w}x${h}`;
        if (!scene.textures.exists('ui/' + key)) image(scene, 'ui/' + key, w * PX, h * PX, Brush.panel);
        return pic(scene, key, x, y);
    }
    // the name of the game, letter by letter, each bobbing like it's on a spring
    function title(scene, y, s) {
        const gap = 8, wide = LETTERS.reduce((a, b) => a + b + gap, 34) * s; let q = (GAME_W * PX - wide) / 2;
        LETTERS.forEach((w, i) => {
            if (i === 5) q += 34 * s;
            const o = pic(scene, 'slovo' + i, (q + w * s / 2) / PX, y).setScale(s / RES).setDepth(5002); q += (w + gap) * s;
            scene.tweens.add({ targets: o, y: y - 1.6, angle: i % 2 ? 2 : -2, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });
    }

    // A health bar. What was just lost stays behind for a moment as a pale stripe.
    class Bar {
        constructor(scene, x, y, w, tint) {
            this.k = w / BAR_W; this.tint = tint; this.lag = 1;
            this.slot = pic(scene, 'utor', x - 2 * this.k, y - 2).setOrigin(0);
            this.pale = pic(scene, 'puna', x, y).setOrigin(0).setTint(0xfff0d0); this.fill = pic(scene, 'puna', x, y).setOrigin(0);
            for (const o of this.parts) o.setScale(this.k / RES, 1 / RES);
        }
        get parts() { return [this.slot, this.pale, this.fill]; }
        show(v) { for (const o of this.parts) o.setVisible(v); }
        set(hp, max, tint = this.tint) {
            const k = Phaser.Math.Clamp(hp / max, 0, 1), w = this.fill.frame.width, h = this.fill.frame.height;
            this.lag = k > this.lag ? k : Math.max(k, this.lag - 0.012);
            this.fill.setCrop(0, 0, w * k, h).setTint(tint); this.pale.setCrop(0, 0, w * this.lag, h);
        }
        reset() { this.lag = 0; }
    }

    return { build, pic, board, title, Bar, GOLD, CREAM, BROWN };
})();
