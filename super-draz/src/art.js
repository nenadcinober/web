// Items, props and the registration of every picture that does not belong to one world.
//
// The rules never look at a picture. Each body that takes part in them is an unseen sprite with a
// "box" texture: nothing but a frame of the size the hitboxes are measured in. Skins (skins.js)
// lays the painted figure over it.
const Art = (() => {
    const { INK, TAU, rng, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, blobs, leaf, flower, limb, sheet, image } = Brush;
    const F = Figures;

    // ---- items, 48 x 48 ---------------------------------------------------------------------------
    function sausage(x) {
        // a kulen tied with string, still warm
        curve(x, 'M5 36Q2 38 3 43M43 27Q48 25 46 19', 2.6, INK); curve(x, 'M5 36Q2 38 3 43M43 27Q48 25 46 19', 1.3, '#f4e6c0');
        const p = P('M5 37Q5 20 22 17Q38 13 44 24Q47 34 37 38Q31 32 24 35Q17 38 14 43Q6 45 5 37Z');
        solid(x, p, grad(x, 10, 16, 30, 44, '#f07a4a', '#c8402a', '#8a2418'), 2.2, 3.4, 0.3, 0.36);
        x.save(); x.clip(p);
        for (const [a, b] of [[12, 34], [18, 26], [26, 24], [33, 28], [40, 28], [36, 20], [24, 31], [10, 40]]) oval(x, a, b, 1.9, 1.3, '#ffe0c0', 0.5, 'rgba(120,30,20,0.7)');
        for (const q of [15, 25, 35]) curve(x, `M${q - 5} 14Q${q + 3} 26 ${q - 1} 42`, 1.5, '#f4e6c0');
        x.restore();
        curve(x, 'M12 27Q18 20 28 19', 2.6, 'rgba(255,240,220,0.75)');
    }
    function pepper(x) {
        const p = P('M14 15Q9 28 17 38Q24 46 33 46Q35 34 34 24Q34 14 28 12Q18 9 14 15Z');
        solid(x, p, grad(x, 12, 10, 34, 46, '#ff6a3a', '#e0281e', '#9a1418'), 2.2, 3.6, 0.3, 0.4);
        curve(x, 'M18 17Q15 27 21 37', 3.4, 'rgba(255,236,220,0.7)'); curve(x, 'M27 15Q31 26 31 40', 1.2, 'rgba(120,10,20,0.45)');
        solid(x, P('M11 16Q14 7 24 8Q34 7 35 16Q30 13 28 18Q24 13 21 18Q17 13 11 16Z'), '#58ac3c', 1.8, 1.8);
        curve(x, 'M24 10Q23 4 29 2', 5.4, INK); curve(x, 'M24 10Q23 4 29 2', 3, '#4a9434');
        // embers at the tip: it burns
        for (const [a, b, r] of [[38, 40, 2.4], [40, 32, 1.6]]) oval(x, a, b, r, r, '#ffc83a', 0.9, '#c8401a');
    }
    function licitar(x) {
        solid(x, heartPath(24, 25, 21), '#dc1f2c', 2.4, 3.4, 0.3, 0.38);
        x.save(); x.setLineDash([0.1, 4]); x.lineWidth = 2; x.strokeStyle = '#fff4dc'; x.stroke(heartPath(24, 25, 17)); x.restore();
        for (const [a, b, r] of [[10, 22, 0.6], [38, 22, 2.5], [18, 35, 0.6], [30, 35, 2.5]]) leaf(x, a, b, 6, 2.2, r, '#6cc04a', 0.6);
        solid(x, ovalPath(24, 24, 7.4, 7.4), '#f6c42c', 1.4, 1); paint(x, ovalPath(24, 24, 5.2, 5.2), grad(x, 19, 19, 29, 29, '#ffffff', '#a8c8e4'), 1); line(x, [[21, 25], [25, 21]], 1.4, '#fff');
    }
    const COIN_N = 10;
    function coin(x, i) {
        // a dinar on its edge, turning; the picture swaps to its back half way round
        const c = Math.cos(i / COIN_N * Math.PI), rx = Math.max(2.2, Math.abs(c) * 13), side = Math.sin(i / COIN_N * Math.PI) * 3.4;
        solid(x, ovalPath(24 + side * 0.5, 24, rx + 0.4, 15.4), '#a8681a', 2, 0);
        solid(x, ovalPath(24 - side * 0.5, 24, rx, 15.4), grad(x, 14, 10, 34, 40, '#fff0a0', '#ffc82e', '#e08e18'), 1.8, 1.8, 0.24, 0.5);
        if (rx < 5) return;
        x.save(); x.translate(24 - side * 0.5, 24); x.scale(rx / 13, 1);
        x.beginPath(); x.ellipse(0, 0, 9.6, 11.6, 0, 0, TAU); x.lineWidth = 1.3; x.strokeStyle = 'rgba(150,84,14,0.8)'; x.stroke();
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5; leaf(x, 0, 0, 7.6, 2.6, a, '#c87a14', 0); }
        oval(x, 0, 0, 2.4, 2.4, '#fff2b0', 0.9, '#a8681a');
        curve(x, 'M-9 -8Q-5 -13 0 -13.4', 1.8, 'rgba(255,255,255,0.9)');
        x.restore();
    }
    const FIRE_N = 6;
    function fireball(x, i) { // 36 x 36
        glow(x, 18, 18, 17, 'rgba(255,190,60,0.75)', 'rgba(255,120,20,0)');
        x.save(); x.translate(18, 18); x.rotate(i / FIRE_N * TAU);
        for (let k = 0; k < 5; k++) { x.rotate(TAU / 5); solid(x, P('M-3 -6Q2 -9 1 -15Q8 -10 6 -3Z'), '#ff7a1c', 1.2, 0.8); }
        solid(x, ovalPath(0, 0, 8, 8), '#ff9a20', 1.4, 1.4); oval(x, 0, 0, 5, 5, '#ffe25a', 0); oval(x, -1, -1, 2.6, 2.6, '#fffbe0', 0);
        x.restore();
    }
    function bossfire(x, i) { // 88 x 44, flying to the right; the ball itself is where the hitbox is
        const w = Math.sin(i / FIRE_N * TAU);
        glow(x, 58, 22, 22, 'rgba(255,150,40,0.7)', 'rgba(255,80,20,0)');
        solid(x, P(`M84 22Q82 9 64 8Q44 8 ${22 + w * 5} ${3 + w * 2}Q32 11 28 14Q14 13 ${4 - w * 3} ${17 + w * 3}Q18 21 20 24Q10 29 ${8 + w * 4} ${36 - w * 2}Q28 31 34 32Q34 37 ${30 - w * 4} 41Q48 38 64 36Q82 35 84 22Z`), '#e83a1a', 2, 2.4);
        solid(x, P(`M80 22Q78 13 64 13Q46 13 ${34 + w * 3} 16Q38 20 ${28 - w * 3} 23Q40 26 ${38 + w * 2} 31Q52 31 64 31Q78 31 80 22Z`), '#ff9a20', 0, 0);
        oval(x, 65, 22, 11, 6.6, '#ffe25a', 0); oval(x, 68, 22, 6, 3.6, '#fffbe0', 0);
        for (const [a, b] of [[62, 19], [72, 19]]) line(x, [[a - 2, b - 2], [a + 2, b]], 2, '#7a1408'); // it scowls
    }
    function axe(x) {
        limb(x, [[9, 45], [36, 9]], [5, 4.4], '#b87440', 1.8);
        solid(x, P('M26 6Q34 0 46 4Q50 16 44 28Q38 20 30 18Z'), grad(x, 26, 4, 48, 20, '#eef2fa', '#a4aabc'), 2.2, 2.4, 0.26, 0.5);
        curve(x, 'M46 5Q49.6 16 44 27', 1.6, '#fff'); for (const q of [0, 1]) { const b = [14 + q * 5, 38.4 - q * 6.6]; line(x, [[b[0] - 3, b[1] - 2], [b[0] + 3, b[1] + 2.6]], 2.4, '#d62a22'); }
    }

    // ---- props -------------------------------------------------------------------------------------------
    // the maypole at the end of a level, 60 x 480; its middle is x = 30 and it stands on y = 480
    function pole(x) {
        const p = boxPath(26, 26, 8, 454, 2);
        solid(x, p, '#fff6e4', 2, 1.8);
        x.save(); x.clip(p); for (let y = 20; y < 490; y += 22) solid(x, polyPath([[24, y], [36, y - 10], [36, y], [24, y + 10]]), '#e02c26', 0, 0); x.fillStyle = 'rgba(60,20,40,0.22)'; x.fillRect(31, 20, 4, 470); x.restore();
        paint(x, p, null, 2);
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; leaf(x, 30 + Math.cos(a) * 9, 40 + Math.sin(a) * 4, 9, 3.4, a, i % 2 ? '#5cac3e' : '#3c8a30', 0.9); }
        for (const [a, c] of [[20, '#f6d23c'], [40, '#7aa8f0'], [30, '#fbf4e2']]) flower(x, a, 41, 4.6, c, '#e63a30');
        for (const [a, c, l] of [[21, '#e02c26', 26], [26, '#f6d23c', 34], [36, '#3a72cc', 30]]) { curve(x, `M${a} 44q-5 ${l / 2} 0 ${l}`, 4, INK); curve(x, `M${a} 44q-5 ${l / 2} 0 ${l}`, 2.4, c); }
        solid(x, ovalPath(30, 16, 11, 11), grad(x, 20, 6, 40, 28, '#ffe88a', '#f0b024'), 2.2, 2.6, 0.26, 0.5);
        solid(x, starPath(30, 16.4, 6.4), '#e02c26', 1, 0.8);
    }
    const FLAG_N = 8;
    function flag(x, i) {
        // an embroidered towel blowing from the pole on its right; 72 x 60
        const ph = i / FLAG_N * TAU, at = (q, y) => [66 - q, y + Math.sin(q / 60 * 5 - ph) * q * 0.07], run = (a, b, y) => { const pts = []; for (let q = a; q <= b; q += 3) pts.push(at(q, y)); return pts; };
        solid(x, polyPath([...run(0, 60, 5), ...run(0, 60, 43).reverse()]), '#fffaf0', 2.2, 2.6);
        line(x, run(1, 59, 10), 2.6, '#e02c26'); line(x, run(1, 59, 38), 2.6, '#e02c26'); line(x, run(1, 59, 14), 1.2, '#2f62b8'); line(x, run(1, 59, 34), 1.2, '#2f62b8');
        for (const [q, c] of [[13, '#2f62b8'], [30, '#e02c26'], [47, '#2f62b8']]) { const c0 = at(q, 24); flower(x, c0[0], c0[1], q === 30 ? 7.4 : 5.4, c, '#f6d23c', 6); }
        for (let y = 6; y < 44; y += 4) { const a = at(60, y); line(x, [a, [a[0] - 5, a[1] + Math.sin(ph + y) * 1.4]], 1.6, '#e02c26'); }
    }
    function log(x, w) {
        // two trunks lashed together; the surface to stand on is y = 5
        const L = w * T, R = rng(w);
        for (const [y, h, a] of [[14, 11, 9], [4, 14, 3]]) {
            const p = boxPath(a, y, L - a * 2, h, 6);
            solid(x, p, grad(x, 0, y, 0, y + h, '#d89a5c', '#a8683a', '#6e3e24'), 2.2, 2.2);
            x.save(); x.clip(p); for (let i = 0; i < w * 6; i++) curve(x, `M${R() * L} ${y + 3 + R() * (h - 5)}q8 ${R() * 3 - 1.5} ${14 + R() * 14} 0`, 1.1, 'rgba(70,30,14,0.55)'); x.restore();
        }
        for (const s of [9, L - 9]) { solid(x, ovalPath(s, 11, 5.4, 7), '#f0cc90', 1.8, 1); x.beginPath(); x.ellipse(s, 11, 2.8, 4, 0, 0, TAU); x.lineWidth = 1; x.strokeStyle = '#a8683a'; x.stroke(); }
        for (const s of [26, L - 26]) for (const d of [-3, 1, 5]) { curve(x, `M${s + d} 3.4q2 11 0 22`, 3.4, INK); curve(x, `M${s + d} 3.4q2 11 0 22`, 1.8, '#f0dca8'); }
        for (let i = 0; i < w * 2; i++) { const a = 40 + R() * (L - 80); solid(x, ovalPath(a, 4.6, 5, 2.2), '#6cb84c', 0.9, 0.7); }
        leaf(x, L / 2, 4, 11, 3.6, -0.9, '#6cb84c', 0.9);
    }

    // ---- what grows and stands on the ground, each on the bottom edge of its box --------------------------------
    const DECOR = {
        grm: [96, 60, x => {
            const R = rng(7);
            Motifs.crown(x, [[24, 40, 21, 16], [70, 41, 22, 15], [47, 32, 25, 22]], 230, 4.4, R);
            for (let i = 0; i < 11; i++) flower(x, 10 + i * 7.6 + R() * 5, 24 + R() * 24, 4 + R() * 1.4, ['#f0383a', '#fff6e4', '#f07ab0'][i % 3]);
        }],
        plot: [144, 62, x => { x.translate(2, 12); Motifs.wattle(x, 138); }],
        suncokret: [56, 110, x => { x.translate(28, 109); Motifs.sunflower(x, 84); }],
        plast: [100, 118, x => Motifs.haystack(x, 50, 117, 1)],
        trska: [56, 90, x => {
            const R = rng(5);
            for (let i = 0; i < 15; i++) {
                const a = 5 + i * 3.3, l = 42 + R() * 38, d = R() * 12 - 6;
                curve(x, `M${a} 91Q${a} ${91 - l * 0.6} ${a + d} ${91 - l}`, 4, INK); curve(x, `M${a} 91Q${a} ${91 - l * 0.6} ${a + d} ${91 - l}`, 2.2, ['#5c8a34', '#88b04a', '#42702e'][i % 3]);
                if (i % 3 === 1) { solid(x, boxPath(a + d - 2.8, 88 - l, 5.6, 16, 2.8), '#8a4a26', 1.4, 1.2); line(x, [[a + d, 88 - l], [a + d, 82 - l]], 1.4, INK); }
            }
        }],
        trs: [64, 96, x => Motifs.vine(x, 32, 95, 86, rng(12))],
        gljiva: [60, 58, x => {
            // two fly agarics
            for (const [a, b, s] of [[21, 57, 1], [43, 57, 0.66]]) {
                x.save(); x.translate(a, b); x.scale(s, s);
                solid(x, P('M-6 0Q-3 -14 -5 -30L5 -30Q3 -14 7 0Z'), '#fff6e0', 1.9, 1.8); solid(x, P('M-9 -20Q0 -15 9 -20L7 -25L-7 -25Z'), '#f4e4c0', 1.3, 0.8);
                solid(x, P('M-20 -28Q-18 -52 0 -53Q18 -52 20 -28Q0 -22 -20 -28Z'), '#e02c26', 2.2, 3, 0.3, 0.42);
                for (const [q, w, r] of [[-10, -36, 3.4], [1, -45, 3.6], [10, -35, 3], [-1, -32, 2.4], [-13, -29, 2]]) oval(x, q, w, r, r * 0.8, '#fff6e4', 0.8);
                x.restore();
            }
        }],
        panj: [96, 56, x => {
            // an oak stump with a mushroom shelf
            solid(x, P('M6 55Q18 46 18 22L74 22Q76 46 92 55L70 52L60 55L46 52L32 55L22 52Z'), '#7a5232', 2.2, 4);
            for (const [a, b] of [[28, 30], [40, 28], [54, 31], [65, 29]]) curve(x, `M${a} ${b}q-3 10 0 20`, 1.4, 'rgba(40,20,12,0.6)');
            solid(x, ovalPath(46, 21, 29, 10), '#e0b478', 2.2, 1.6); for (const r of [0.72, 0.46, 0.2]) oval(x, 45, 21, 29 * r, 10 * r, null, 1.2, '#a8703c');
            for (const [a, b, s] of [[72, 36, 1], [77, 43, 0.8]]) solid(x, P(`M${a - 7 * s} ${b}Q${a} ${b - 9 * s} ${a + 11 * s} ${b}Q${a + 2} ${b + 4 * s} ${a - 7 * s} ${b}Z`), '#f0a040', 1.5, 1.4);
            leaf(x, 24, 20, 13, 4.4, -2.2, '#6cb84c', 1); leaf(x, 26, 20, 10, 3.6, -1.2, '#8ad458', 1);
        }],
        paprat: [64, 60, x => Motifs.fern(x, 32, 60, 52, 1)],
        bacvica: [56, 56, x => {
            // a small cask on its side, with a tap and a jug under it
            for (const a of [12, 40]) solid(x, P(`M${a - 7} 55L${a - 3} 45L${a + 3} 45L${a + 7} 55Z`), '#7a4628', 1.6, 1.4);
            solid(x, ovalPath(28, 28, 23, 22), '#b87440', 2.2, 3.4); x.beginPath(); x.arc(28, 28, 17.6, 0, TAU); x.lineWidth = 3; x.strokeStyle = '#6a6478'; x.stroke();
            for (const a of [18, 28, 38]) line(x, [[a, 13], [a, 43]], 1.3, 'rgba(70,30,12,0.6)');
            for (const [a, b] of [[24, 23], [31, 23], [27.6, 29]]) solid(x, ovalPath(a, b, 3.7, 3.7), '#8a4aa8', 1, 1); leaf(x, 28, 19, 10, 3.6, -0.6, '#6cb84c', 0.9);
            solid(x, boxPath(25, 38, 6, 9, 2), '#f0b830', 1.3, 1);
        }],
    };
    // the house a level ends at, 330 x 290, the doorway in the middle of the bottom edge
    function goalHouse(x, theme) {
        const R = rng(theme.length * 5), c = 165, G = 288;
        const O = { village: ['#fdf6e4', '#5a86c0', '#3a72b8'], cellar: ['#d8c8b0', '#7a6a60', '#8a3a4a'], river: ['#f6dcc0', '#8a5a4a', '#b0482c'], vineyard: ['#fbe8b4', '#8a7a5a', '#3f8a4a'], forest: ['#d8b080', '#5a5248', '#3a6a5a'] }[theme];
        // chimney with a stork's nest
        solid(x, boxPath(232, 44, 26, 64), '#d8c4a4', 2.2, 2.6); for (let i = 0; i < 6; i++) line(x, [[233, 54 + i * 9], [257, 54 + i * 9]], 1, 'rgba(110,70,40,0.6)');
        Motifs.wall(x, 32, 136, 266, G - 136, O[0], R);
        solid(x, boxPath(32, G - 24, 266, 24), O[1], 2, 2);
        // porch arches either side of the door
        for (const a of [48, 224]) {
            const p = Motifs.archPath(a, G - 24, 58, 88); solid(x, p, '#fff6da', 1.8, 2);
            const q = Motifs.archPath(a + 6, G - 26, 46, 76); paint(x, q, grad(x, 0, G - 100, 0, G - 26, '#ffe9a0', '#f0a848'), 1.8);
            line(x, [[a + 29, G - 100], [a + 29, G - 26]], 2.4, '#5a3420'); line(x, [[a + 6, G - 66], [a + 52, G - 66]], 2.4, '#5a3420');
            for (const s of [0, 1]) { const w = a + (s ? 53 : -7); solid(x, boxPath(w, G - 92, 12, 66), O[2], 1.6, 1.6); for (let i = 1; i < 9; i++) line(x, [[w + 2.6, G - 92 + i * 7.3], [w + 9.4, G - 92 + i * 7.3]], 1, 'rgba(20,16,30,0.5)'); }
            solid(x, boxPath(a, G - 30, 58, 8), '#a8683a', 1.6, 1.2);
            for (let i = 0; i < 8; i++) { leaf(x, a + 3 + i * 7.4, G - 28, 8, 3, 0.6 + i * 0.25, '#4a9a38', 0.7); flower(x, a + 3 + i * 7.4, G - 33, 5, i % 2 ? '#f0383a' : '#f86a8a', '#ffe070'); }
        }
        // the door, wide open: he walks in
        solid(x, Motifs.archPath(c - 38, G, 76, 122), '#fff6da', 2.2, 2.4);
        const d = Motifs.archPath(c - 29, G, 58, 110); paint(x, d, grad(x, 0, G - 110, 0, G, '#5a3020', '#ffb84a'), 2.2);
        for (const s of [-1, 1]) { solid(x, polyPath([[c + s * 29, G - 92], [c + s * 42, G - 100], [c + s * 42, G + 1], [c + s * 29, G]]), '#8a5230', 1.8, 1.8); oval(x, c + s * 34, G - 48, 2, 2, '#f6d23c', 0.9); }
        // roof: tiles, thatch by the river, and a painted gable over the door
        const roof = polyPath([[62, 66], [268, 66], [318, 146], [12, 146]]);
        if (theme === 'river') { solid(x, roof, grad(x, 0, 66, 0, 146, '#f0cc70', '#b8863a'), 2.4, 3); x.save(); x.clip(roof); for (let i = 0; i < 300; i++) { const a = 10 + R() * 310, b = 60 + R() * 84; line(x, [[a, b], [a + (a - c) * 0.1, b + 17]], 1.2, ['#8a6024', '#ffe8a8', '#c8963c'][i % 3]); } x.restore(); paint(x, roof, null, 2.4); }
        else Motifs.tiles(x, roof, 6, 66, 324, 146, 14, R, { cellar: ['#8a4a4a', '#9a5a54', '#7a3e42', '#a86860'], forest: ['#4a6a52', '#5a7c5a', '#3e5a4a', '#6c8e62'] }[theme] || Motifs.ROOF);
        solid(x, boxPath(58, 61, 214, 8, 4), theme === 'river' ? '#c8963c' : '#e07a4a', 1.8, 1.2);
        const g = polyPath([[c - 70, 150], [c, 56], [c + 70, 150]]);
        solid(x, g, grad(x, 0, 56, 0, 150, '#c88c4c', '#965c2e'), 2.4, 3); x.save(); x.clip(g); for (let i = 0; i < 17; i++) line(x, [[c, 84], [c - 80 + i * 10, 152]], 1.3, 'rgba(70,34,12,0.6)'); x.restore();
        curve(x, `M${c - 72} 152L${c} 54L${c + 72} 152`, 7, INK); curve(x, `M${c - 72} 152L${c} 54L${c + 72} 152`, 4, '#f0c070');
        solid(x, ovalPath(c, 112, 15, 15), '#f6d23c', 1.8, 2); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line(x, [[c + Math.cos(a) * 18, 112 + Math.sin(a) * 18], [c + Math.cos(a) * 24, 112 + Math.sin(a) * 24]], 2.2, '#f6d23c'); } flower(x, c, 112, 10, '#e63a30', '#fff0b0', 6);
        // nest
        solid(x, ovalPath(245, 43, 25, 8), '#9a7040', 2, 2.2); for (let i = 0; i < 26; i++) { const a = 222 + R() * 44; line(x, [[a, 42 + R() * 7], [a + R() * 14 - 7, 36 - R() * 4]], 1.4, R() < 0.5 ? '#5a3a1c' : '#c89a5a'); }
    }
    function flame(x, i, n, r) {
        // stands on (0, 0), r wide; licks sideways as it burns
        const w = Math.sin(i / n * TAU) * r * 0.3, v = Math.cos(i / n * TAU) * r * 0.2;
        const lick = (s, c, lw) => paint(x, P(`M${-r * s} ${-r * 0.7 * s}Q${-r * 1.1 * s + w} ${-r * 1.7 * s} ${w * 1.6} ${-r * (3.1 + v / r) * s}Q${r * 0.5 * s + w * 0.4} ${-r * 2 * s} ${r * 0.9 * s} ${-r * 1.4 * s}Q${r * 1.5 * s} ${0.1 * r} 0 0Q${-r * 1.2 * s} 0 ${-r * s} ${-r * 0.7 * s}Z`), c, lw, '#8a1a10');
        lick(1, '#f04a1c', r * 0.16); lick(0.74, '#ff9a20', 0); lick(0.46, '#ffe460', 0);
    }

    // ---- registration -------------------------------------------------------------------------------------------
    // a texture with frames of w x h and nothing in them
    function boxes(scene, key, w, h, frames) {
        const c = document.createElement('canvas'); c.width = c.height = 1;
        const tex = scene.textures.addImage(key, c);
        for (const f of frames) tex.add(f, 0, 0, 0, w, h);
    }
    const PERSON_BOX = ['stand', 'walk1', 'walk2', 'walk3', 'jump', 'skid', 'throw', 'climb', 'dead'];
    const nums = (name, n) => [...Array(n).keys()].map(i => name + i);
    const HERO = [...nums('idle', F.IDLE_N), ...nums('walk', F.WALK_N), ...nums('run', F.WALK_N), ...nums('air', F.AIR_N), ...nums('climb', F.CLIMB_N), ...nums('cheer', F.WAVE_N), 'crouch', 'skid', 'throw', 'dead'];
    // the point of a picture that goes on the spot it is put at, as setOrigin wants it; the middle if
    // it is not here. A figure's is the bottom of its box: margins at the sides and top, `foot` below.
    const PIC = { house: { ox: 0.5, oy: 288 / 290 }, pole: { ox: 0.5, oy: 480 / 482 }, flag: { ox: 66 / 72, oy: 0 }, flame: { ox: 0.5, oy: 49 / 52 } };
    for (const k of ['kobasica', 'paprika', 'srce']) PIC['p_' + k] = { ox: 0.5, oy: 50 / 52 };
    for (const w of [2, 3]) PIC['p_log' + w] = { ox: 0, oy: 2 / 32 };
    const MIDDLE = { ox: 0.5, oy: 0.5 };
    function put(scene, key, x, y, pic = PIC[key] || MIDDLE) { return scene.add.sprite(x, y, key).setOrigin(pic.ox, pic.oy).setScale(TS); }
    function figure(scene, key, w, h, mx, my, foot, frames, draw) {
        PIC[key] = { ox: 0.5, oy: (my + h) / (h + my + foot) };
        sheet(scene, key, frames, w + mx * 2, h + my + foot, (x, f, i) => { x.translate(mx, my); draw(x, f, i); });
    }

    function build(scene) {
        for (const [k, w, h] of [['dudek_s', 64, 48], ['dudek_b', 64, 96], ['dudek_f', 64, 96], ['boss', 96, 136]]) boxes(scene, k, w, h, PERSON_BOX);
        boxes(scene, 'goose', 56, 48, ['walk1', 'walk2', 'flat']); boxes(scene, 'snail', 48, 48, ['walk1', 'walk2', 'shell']);
        boxes(scene, 'hedgehog', 48, 48, ['walk1', 'walk2']); boxes(scene, 'crow', 56, 48, ['fly1', 'fly2']);
        boxes(scene, 'frog', 48, 48, ['walk1', 'walk2']); boxes(scene, 'boar', 72, 48, ['walk1', 'walk2']); boxes(scene, 'snake', 48, 70, ['walk1']);
        for (const k of ['coin', 'kobasica', 'paprika', 'srce', 'axe']) boxes(scene, k, 48, 48, ['box']);
        boxes(scene, 'fireball', 24, 24, ['box']); boxes(scene, 'bossfire', 72, 30, ['box']);
        boxes(scene, 'log2', 96, 24, ['box']); boxes(scene, 'log3', 144, 24, ['box']);
        const [grid] = Brush.canvas(17 * T, T, 1); scene.textures.addImage('tiles', grid); // the solid layer wants a picture of the right size

        const person = (key, L, b, frames) => { const B = F.BUILDS[b]; figure(scene, key, B.w, B.h, B.mx, B.my, 6, frames, (x, f) => F.person(x, L, f, B)); };
        person('p_dudek_s', F.DUDEK, 'small', HERO); person('p_dudek_b', F.DUDEK, 'big', [...HERO, ...nums('wave', F.WAVE_N)]); person('p_dudek_f', F.FIRE, 'big', HERO);
        person('p_boss', F.CRNI, 'boss', ['loom0', 'loom1', 'loom2', 'loom3', 'roar', 'leap', 'dead']);
        figure(scene, 'p_regica', 64, 96, 22, 18, 6, [...nums('wave', F.WAVE_N), ...nums('cheer', F.WAVE_N)], (x, f) => F.regica(x, f));
        figure(scene, 'p_goose', 56, 48, 5, 5, 3, [...nums('walk', F.GOOSE_N), 'flat'], (x, f, i) => f === 'flat' ? F.gooseFlat(x) : F.goose(x, i));
        figure(scene, 'p_snail', 48, 48, 7, 8, 3, [...nums('walk', F.SNAIL_N), 'shell', 'peek', ...nums('spin', 6)], (x, f, i) => f === 'shell' ? F.snailShell(x, 0) : f === 'peek' ? F.snailShell(x, 0.4, true) : f.startsWith('spin') ? F.snailShell(x, (i - F.SNAIL_N - 2) / 6 * TAU) : F.snail(x, i));
        figure(scene, 'p_hedgehog', 48, 48, 10, 6, 3, nums('walk', F.HEDGE_N), (x, f, i) => F.hedgehog(x, i));
        figure(scene, 'p_crow', 56, 48, 18, 18, 18, [...nums('fly', F.FLAP_N), 'dead'], (x, f, i) => { x.translate(-3, 1); x.scale(0.8, 0.8); F.crow(x, i, f === 'dead'); });

        figure(scene, 'p_frog', 48, 48, 6, 4, 4, [...nums('sit', F.FROG_N), 'leap'], (x, f, i) => F.frog(x, f === 'leap' ? null : i));
        figure(scene, 'p_boar', 72, 48, 14, 12, 3, ['walk', 'paw', 'charge', 'dazed'].flatMap(n => nums(n, F.BOAR_N)), (x, f, i) => F.boar(x, i % F.BOAR_N, f.replace(/\d/, '')));
        figure(scene, 'p_snake', 48, 70, 10, 6, 0, nums('sway', F.SNAKE_N), (x, f, i) => F.snake(x, i));

        sheet(scene, 'p_coin', nums('', COIN_N), 48, 48, (x, f, i) => coin(x, i));
        for (const [k, d] of [['kobasica', sausage], ['paprika', pepper], ['srce', licitar], ['axe', axe]]) image(scene, 'p_' + k, 52, 52, x => { x.translate(2, 2); d(x); });
        sheet(scene, 'p_fireball', nums('', FIRE_N), 36, 36, (x, f, i) => fireball(x, i)); sheet(scene, 'p_bossfire', nums('', FIRE_N), 88, 44, (x, f, i) => bossfire(x, i));
        for (const w of [2, 3]) image(scene, 'p_log' + w, w * T, 32, x => { x.translate(0, 2); log(x, w); });
        image(scene, 'pole', 60, 482, pole); sheet(scene, 'flag', nums('', FLAG_N), 72, 60, (x, f, i) => flag(x, i));
        for (const k in DECOR) image(scene, 'd_' + k, ...DECOR[k]);
        sheet(scene, 'flame', nums('', 8), 40, 52, (x, f, i) => { x.translate(20, 49); flame(x, i, 8, 12); });
        image(scene, 'glow', 200, 200, x => glow(x, 100, 100, 100, 'rgba(255,190,90,0.6)', 'rgba(255,150,60,0)'));
        image(scene, 'ember', 28, 28, x => { glow(x, 14, 14, 14, 'rgba(255,170,50,0.8)', 'rgba(255,110,20,0)'); solid(x, ovalPath(14, 14, 8, 8), '#ff7a1c', 1.6, 1.4); oval(x, 14, 14, 4.8, 4.8, '#ffe25a', 0); });
        image(scene, 'spark', 14, 14, x => { glow(x, 7, 7, 7, 'rgba(255,200,90,0.9)', 'rgba(255,120,30,0)'); oval(x, 7, 7, 2.4, 2.4, '#fff2b0', 0); });
        image(scene, 'star', 24, 24, x => solid(x, starPath(12, 12.6, 10.6), '#ffdc48', 1.6, 1.6));
        image(scene, 'puff', 26, 26, x => blobs(x, [[9, 15, 6], [17, 15, 6], [13, 10, 6.4]], '#fff8e8', 1.4, '#a88c78'));
        image(scene, 'heart_small', 24, 24, x => { solid(x, heartPath(12, 12, 10), '#ee3340', 1.8, 1.8); oval(x, 8, 8.4, 2, 1.4, 'rgba(255,255,255,0.8)', 0, INK, -0.6); });
        for (const [k, cols] of [['debris', ['#d8643c', '#b8442a']], ['debris_stone', ['#9a8c9c', '#6a5c7c']]]) image(scene, k, 24, 20, x => { solid(x, P('M2 5L9 1.6L22 4L21 15L12 18L3 15Z'), cols[0], 1.8, 2.6); line(x, [[4, 9], [20, 10]], 1.4, cols[1]); });
        image(scene, 'drop', 12, 14, x => solid(x, P('M6 1Q11 8 6 12.6Q1 8 6 1Z'), '#a8c8f4', 1.2, 1));
        image(scene, 'feather', 22, 10, x => leaf(x, 1, 5, 20, 4.6, 0, '#fffdf6', 1.1)); image(scene, 'feather_dark', 22, 10, x => leaf(x, 1, 5, 20, 4.6, 0, '#30304a', 1.1));
        UI.build(scene);
    }
    function paintHouse(scene, theme) { const k = 'house_' + theme; if (!scene.textures.exists(k)) image(scene, k, 330, 290, x => goalHouse(x, theme)); return k; }
    const house = (scene, theme, x) => put(scene, paintHouse(scene, theme), x, GROUND * T, PIC.house).setDepth(4);

    return { build, house, paintHouse, put, COIN_N, FIRE_N, FLAG_N };
})();
