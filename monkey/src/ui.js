// Lettering, the painted panel with the verbs and the pockets, and buttons.
function txt(scene, x, y, s, size = 24, color = '#fff6dc', stroke = Brush.INK, o = {}) {
    return scene.add.text(x, y, s, Object.assign({ fontFamily: FONT, fontSize: size + 'px', color, stroke: stroke || color, strokeThickness: stroke ? Math.max(4, size * 0.24) : 0, align: 'center', resolution: K }, o)).setOrigin(0.5);
}
// The game is laid out at VW x VH; the camera zooms by K to fill the canvas.
function setupCamera(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(K); }

const Ui = (() => {
    const { INK, rng, grad, glow, P, ovalPath, boxPath, solid, line, curve, leaf, flower, paint } = Brush;
    const GOLD = '#ffd84a', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#c8241e', PH = VH - SH;
    const TITLE = ['TAJNA', 'GRUNTOVEČKE ADE'], wide = {};

    function tablet(x, w, h, fill, rim, wood) {
        solid(x, boxPath(3, 3, w - 6, h - 6, 9), fill, 2.4, 3); paint(x, boxPath(7.5, 7.5, w - 15, h - 15, 6), null, 1.5, rim);
        if (wood) for (const [a, l] of [[h * 0.3, 0.6], [h * 0.7, 0.5]]) curve(x, `M14 ${a}q${w * l * 0.5} 4 ${w * l} 0`, 1, 'rgba(70,30,8,0.28)');
    }
    function build(scene) {
        const tex = (key, w, h, draw) => Brush.sheet(scene, 'ui/' + key, ['0'], w, h, x => draw(x, w, h));
        // the whole panel: carved wood, and an embroidered ribbon on top for the sentence
        tex('ploca', VW, PH, (x, w, h) => {
            const R = rng(9); x.fillStyle = grad(x, 0, 0, 0, h, '#a8683a', '#7a4424'); x.fillRect(0, 0, w, h);
            for (let i = 0; i < 90; i++) curve(x, `M${R() * w - 80} ${38 + R() * (h - 40)}q${60 + R() * 60} ${R() * 8 - 4} ${120 + R() * 140} 0`, 1 + R() * 1.6, i % 2 ? 'rgba(50,20,6,0.25)' : 'rgba(255,210,150,0.13)');
            solid(x, boxPath(-6, -6, w + 12, 44), grad(x, 0, 0, 0, 38, '#d8302a', '#a01a1c'), 2.6, 0);
            for (const b of [4, 34]) line(x, [[0, b], [w, b]], 1.8, GOLD);
            for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w, 0); x.scale(-1, 1); } for (let i = 0; i < 6; i++) { const a = 20 + i * 38; curve(x, `M${a} 19q9 -9 19 0t19 0`, 1.8, '#6cb84c'); leaf(x, a + 14, 15, 10, 3.4, -0.6, '#7cc850', 0.8); leaf(x, a + 26, 23, 10, 3.4, 0.6, '#7cc850', 0.8); flower(x, a, 19, i % 2 ? 6 : 8, i % 2 ? '#5a94e8' : CREAM, '#f6b42a', i % 2 ? 5 : 6); } x.restore(); }
        });
        const G = [130, 52], S = [82, 80], A = [44, 80];
        tex('glagol0', ...G, (x, w, h) => tablet(x, w, h, grad(x, 0, 0, 0, h, '#fff4d4', '#e8cc94'), '#c8903c', true));
        tex('glagol1', ...G, (x, w, h) => tablet(x, w, h, grad(x, 0, 0, 0, h, '#f04a38', '#b81e1a'), GOLD));
        tex('dzep0', ...S, (x, w, h) => tablet(x, w, h, grad(x, 0, 0, 0, h, '#fbeccb', '#e4c894'), '#c8903c'));
        tex('dzep1', ...S, (x, w, h) => tablet(x, w, h, grad(x, 0, 0, 0, h, '#fffdf2', '#ffe9a8'), '#e63a30'));
        tex('strelica', ...A, (x, w, h) => { tablet(x, w, h, grad(x, 0, 0, 0, h, '#fbeccb', '#e4c894'), '#c8903c'); solid(x, P('M22 26L35 48H9Z'), '#e63a30', 2.2, 2.4); });
        tex('izbor', VW, PH - 38, (x, w, h) => { solid(x, boxPath(7, 5, w - 14, h - 11, 12), grad(x, 0, 0, 0, h, '#fff9e8', '#f0deb4'), 2.8, 3); paint(x, boxPath(13, 11, w - 26, h - 23, 9), null, 1.6, '#d8a040'); });
        for (const on of [0, 1]) tex('nota' + on, 40, 40, x => {
            solid(x, ovalPath(20, 20, 16, 16), on ? RED : '#8a7a74', 2.4, 3); curve(x, 'M16 27V12L27 10V24', 3, CREAM); for (const [a, b] of [[13.4, 27], [24.4, 24.4]]) { x.fillStyle = CREAM; x.fill(ovalPath(a, b, 4, 3)); } if (!on) line(x, [[8, 8], [32, 32]], 3.4, INK);
        });
        tex('sjena', 160, 36, x => { x.scale(1, 0.225); glow(x, 80, 80, 80, 'rgba(40,16,30,0.55)', 'rgba(40,16,30,0)'); });
        const [, m] = Brush.canvas(1, 1); m.font = '128px ' + FONT;
        [...new Set(TITLE.join(''))].forEach(ch => { if (ch !== ' ') wide[ch] = m.measureText(ch).width; });
        TITLE.join('').replace(/ /g, '').split('').forEach((ch, i) => Brush.sheet(scene, 'ui/slovo' + i, ['0'], 170, 170, x => { x.translate(0, 20); Brush.letter(x, 170, 150, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 40 + i); }));
    }
    const pic = (scene, key, x, y) => scene.add.image(x, y, 'ui/' + key).setScale(PX);

    // the name of the game in two rows, every letter bobbing on its own
    function title(scene, rows) {
        let n = 0;
        TITLE.forEach((s, r) => {
            const [y, size] = rows[r], gap = 8, w = [...s].map(ch => ch === ' ' ? 40 : wide[ch]);
            let q = (VW - (w.reduce((a, b) => a + b + gap, -gap)) * size) / 2;
            [...s].forEach((ch, i) => {
                if (ch !== ' ') {
                    const o = pic(scene, 'slovo' + n, q + w[i] * size / 2, y).setScale(size * PX).setDepth(6000 + n); n++;
                    scene.tweens.add({ targets: o, y: y - 6, angle: i % 2 ? 2 : -2, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
                }
                q += (w[i] + gap) * size;
            });
        });
    }
    function button(scene, x, y, w, label, fn, size = 28) {
        const h = Math.round(size * 2.05), key = `gumb${w}x${h}`;
        Brush.sheet(scene, 'ui/' + key, ['0'], w, h, g => { solid(g, boxPath(3, 3, w - 6, h - 6, h * 0.3), grad(g, 0, 0, 0, h, '#f04a38', '#b81e1a'), 3, 4); paint(g, boxPath(9, 9, w - 18, h - 18, h * 0.2), null, 1.8, GOLD); });
        const c = scene.add.container(x, y, [pic(scene, key, 0, 0), txt(scene, 0, 0, label, size, GOLD)]).setSize(w, h).setInteractive({ useHandCursor: true });
        c.on('pointerover', () => c.setScale(1.06)); c.on('pointerout', () => c.setScale(1));
        c.on('pointerdown', () => { Sound.init(); Sound.play('click'); fn(); });
        return c;
    }
    return { build, pic, title, button, GOLD, CREAM, BROWN, RED };
})();
