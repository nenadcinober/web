// The place where the match is played: a sandy bend of the Drava on a summer afternoon, the village
// on the far bank, and whatever moves there. All of it is only to look at: the match never asks.
const Place = (() => {
    const { INK, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, mix, image, sheet } = Brush;
    const M = Motifs;
    const SKY = 400;                  // how far down the sky is seen, above the hills
    const FAR = { y: 300, h: 370 };   // the hills, the village and the river
    const NEAR = { y: 330, h: 438 };  // the bank with the court
    const SHORE = GROUND - 50;                // where the river ends and the sand begins
    const GREEN = ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'];

    function sky(x) {
        x.fillStyle = grad(x, 0, 0, 0, 480, '#4a9ee0', '#86c4ec', '#cfeaf2', '#fdf0c8'); x.fillRect(0, 0, W, H);
        const r = rng(61); // long brush marks, so that it looks painted and not poured
        for (let i = 0; i < 170; i++) {
            const a = r() * W * 1.2 - 100, b = r() * 480, l = 90 + r() * 260;
            curve(x, `M${a} ${b}q${l * 0.5} ${r() * 14 - 7} ${l} ${r() * 8 - 4}`, 3 + r() * 9, r() < 0.6 ? 'rgba(255,250,232,0.06)' : 'rgba(40,50,120,0.035)');
        }
    }
    function tufts(x, a, b, y, h, r) {
        for (let q = a; q < b; q += 4) { const l = h * (0.5 + r() * 0.6); curve(x, `M${q} ${y + r() * 4}q${r() * 2 - 1} ${-l * 0.6} ${r() * 7 - 3.5} ${-l}`, 1.7, M.pick(r, GREEN)); }
        for (let q = a + 6; q < b; q += 16 + r() * 26) { const l = h * (0.5 + r() * 0.7); line(x, [[q, y], [q, y - l]], 1.3, GREEN[0]); flower(x, q, y - l, 3 + r() * 1.6, M.pick(r, ['#fffaf0', '#f0382e', '#ffd43a', '#4a80e0', '#f07ab0']), '#ffd43a'); }
    }
    function reeds(x, a, y, n, r) {
        for (let i = 0; i < n; i++) {
            const q = a + i * 8 + r() * 4, l = 44 + r() * 46, d = r() * 12 - 6;
            curve(x, `M${q} ${y}q0 ${-l * 0.6} ${d} ${-l}`, 4, INK); curve(x, `M${q} ${y}q0 ${-l * 0.6} ${d} ${-l}`, 2.4, GREEN[i % 4]);
            if (i % 3 === 0) solid(x, boxPath(q + d * 0.8 - 3, y - l * 0.98, 6, 17, 3), '#7a4030', 1.3, 1);
        }
    }

    // ---- the far bank ---------------------------------------------------------------------------
    function far(x) {
        const r = rng(12), h = FAR.h;
        M.woods(x, M.ridge(44, [[18, 210], [7, 77]]), W, h, '#a8c8e4', '#c8dcea', '#7a96b8', r);
        const f = M.ridge(98, [[20, 230], [6, 90]], 2);
        M.patchwork(x, f, W, 240, ['#8cc496', '#cfdc8c', '#a6d08c', '#e8d888', '#78b492', '#b8d87c'], r, 11, '#5a7a5a');
        for (let q = 10; q < W; q += 34 + r() * 26) M.lollipop(x, q, f(q), 6 + r() * 4, r, ['#2c6a4c', '#468a58', '#6cae68', '#98cc7c'], 1.3);
        M.chapel(x, 720, f(720) + 3, 0.7); for (const [d, s] of [[50, 0.7], [86, 0.6], [-56, 0.6]]) M.cottage(x, 720 + d, f(720 + d) + 3, s);
        const g = M.ridge(168, [[10, 260], [4, 80]], 0.8);
        M.patchwork(x, g, W, 260, ['#7cbc60', '#f0d070', '#a4d46c', '#e0a468', '#8cc868', '#f0e08c'], r, 13);

        // the village along the water
        for (const [q, s] of [[150, 74], [196, 92], [470, 84], [842, 96], [880, 78]]) M.poplar(x, q, 226, s, r);
        M.church(x, 330, 226, 0.36, r);
        M.house(x, 226, 228, 0.4, r, { stork: true });
        M.house(x, 640, 229, 0.42, r, { wall: '#f8dc9a', plinth: '#c86a4a', shutter: '#3a6ab8' });
        M.house(x, 752, 229, 0.38, r, { wall: '#d8ecf4' });
        for (let q = 6; q < W; q += 18 + r() * 34) if (q < 210 || (q > 430 && q < 630) || q > 850) M.lollipop(x, q, 230, 10 + r() * 7, r, M.GREENS, 1.6);
        const bank = M.ridge(226, [[2.5, 90]]);
        x.fillStyle = grad(x, 0, 222, 0, 250, '#8ecb58', '#4c8c3c'); x.fill(M.under(bank, W, 256)); M.crest(x, bank, W, 1.8);

        // the river, with the bank mirrored in it
        const w = M.ridge(244, [[1.6, 110]]), water = M.under(w, W, h);
        x.fillStyle = grad(x, 0, 242, 0, h, '#9ad4e4', '#5cb0d8', '#3a8cc8', '#2f78b8'); x.fill(water); M.crest(x, w, W, 1.8);
        x.save(); x.clip(water);
        for (let i = 0; i < 90; i++) { const q = r() * W; x.fillStyle = `rgba(40,110,70,${0.05 + r() * 0.09})`; x.fillRect(q, 246, 6 + r() * 26, 10 + r() * 30); }
        for (let i = 0; i < 330; i++) { const q = r() * W, y = 250 + r() * 110, k = 0.6 + (y - 250) / 110; curve(x, `M${q} ${y}q${9 * k} ${-4 * k} ${18 * k} 0q${9 * k} ${4 * k} ${18 * k} 0`, 1.5, r() < 0.55 ? 'rgba(240,252,255,0.5)' : 'rgba(24,70,140,0.3)'); }
        x.restore();
        // the air between: what the ball flies in front of stays pale
        x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(236,240,226,0.24)'; x.fillRect(0, 0, W, 246); x.restore();
    }

    // ---- the near bank --------------------------------------------------------------------------
    function parasol(x) {
        limb(x, [[0, 0], [10, -104]], [4.4, 4], '#c8884a', 1.5);
        const top = [12, -118], n = 6;
        for (let i = 0; i < n; i++) { // the panels, from the left edge to the right one
            const at = t => [mix(-52, 72, t), -76 + Math.sin(t * Math.PI) * 9], a = at(i / n), b = at((i + 1) / n), bow = q => (q[0] - top[0]) * 0.86;
            solid(x, P(`M${top}Q${top[0] + bow(a)} ${top[1] + 6} ${a}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 7} ${b}Q${top[0] + bow(b)} ${top[1] + 6} ${top}Z`), i % 2 ? '#fffaf0' : '#3c9a5a', 1.7, 2.4);
        }
        solid(x, ovalPath(top[0], top[1] - 3, 4, 4), '#f6c42c', 1.4, 1);
    }
    function picnic(x) {
        // a woven cloth with a melon, bread and a demijohn on it
        const p = P('M-52 6L-34 -14L54 -14L68 6Z');
        solid(x, p, '#fffaf0', 1.8, 2); x.save(); x.clip(p);
        for (const t of [0.14, 0.24, 0.76, 0.86]) line(x, [[mix(-34, 54, t), -14], [mix(-52, 68, t), 6]], 4.4, '#d62a22');
        for (const y of [-11, 2.6]) line(x, [[-60, y], [76, y]], 2.4, '#3468c0');
        x.restore(); paint(x, p, null, 1.8);
        solid(x, P('M-22 -8Q-4 14 16 -8Z'), '#3c9a3c', 1.6, 1.6); paint(x, P('M-18 -8Q-4 8 12 -8Z'), '#f0403a', 0.9);
        for (const q of [-11, -4, 3]) oval(x, q, -4.6, 0.9, 1.4, INK, 0);
        solid(x, P('M27 -4Q22 -22 32 -25L32 -32L38 -32L38 -25Q48 -22 43 -4Z'), '#4a9a5a', 1.6, 2); solid(x, P('M26 -4Q24 -14 27 -16L43 -16Q46 -14 44 -4Z'), '#c8965a', 1.4, 1.4);
        for (const q of [-13, -9]) line(x, [[27, q + 1], [43, q + 1]], 0.9, 'rgba(80,40,14,0.7)');
        solid(x, boxPath(32.4, -36, 5.2, 5, 1.5), '#e0b070', 1.1, 0.6);
    }
    function skiff(x) {
        // a flat Drava boat drawn up on the sand, an oar leaning on it
        solid(x, P('M-78 -22L-66 2Q0 12 62 2L88 -30Q60 -20 0 -19Q-50 -18 -78 -22Z'), '#2f78b8', 2, 3.4);
        paint(x, P('M-78 -22Q-50 -18 0 -19Q60 -20 88 -30Q58 -30 0 -28Q-50 -27 -78 -22Z'), '#7a4a28', 1.7);
        for (const q of [-34, 26]) solid(x, boxPath(q, -28, 16, 7, 2), '#c8884a', 1.4, 1);
        curve(x, 'M-73 -13Q0 -5 80 -20', 2, '#fff6e4');
        for (const [q, y] of [[-46, -5], [-6, -3], [36, -5]]) flower(x, q, y, 4.6, '#fff6e4', '#f6c42c');
        limb(x, [[-20, 2], [36, -54]], [3.4, 3], '#d8a05c', 1.3); solid(x, P('M32 -48Q38 -66 50 -70Q52 -58 40 -46Z'), '#d8a05c', 1.5, 1.4);
    }
    function near(x) {
        const r = rng(31), top = SHORE - NEAR.y;
        // the grassy points at both ends of the beach, with their willows
        for (const [a, b] of [[-40, 190], [856, 1070]]) solid(x, P(`M${a} ${top + 16}Q${a + 10} ${top - 14} ${(a + b) / 2} ${top - 13}Q${b - 26} ${top - 12} ${b} ${top + 16}Z`), grad(x, 0, top - 14, 0, top + 16, '#9cd45c', '#4c8c3c'), 2, 0);
        reeds(x, 150, top + 6, 7, r); reeds(x, 838, top + 6, 6, r);
        M.willow(x, 58, top - 4, 250, r); M.willow(x, 968, top - 4, 214, r);

        const f = M.ridge(top, [[2.4, 120], [1.2, 37]]), sand = M.under(f, W, NEAR.h);
        curve(x, `M150 ${top - 2}Q${W / 2} ${top - 7} 880 ${top - 2}`, 5, 'rgba(255,255,255,0.75)'); // the lip of the water
        x.fillStyle = grad(x, 0, top, 0, NEAR.h, '#e8c47c', '#f8de9c', '#f4d288', '#dca85c'); x.fill(sand);
        x.save(); x.clip(sand);
        x.fillStyle = 'rgba(150,96,50,0.28)'; x.fillRect(0, top - 6, W, 11); // wet sand
        for (let i = 0; i < 130; i++) { const q = r() * W * 1.1 - 50, y = top + 10 + r() * 120, l = 40 + r() * 90; curve(x, `M${q} ${y}q${l / 2} ${-3 - r() * 5} ${l} 0`, 1.2 + r() * 2, r() < 0.5 ? 'rgba(255,248,214,0.5)' : 'rgba(176,112,50,0.22)'); }
        for (let i = 0; i < 520; i++) { const q = r() * W, y = top + 6 + r() * 124, s = 0.6 + r() * 1.1; oval(x, q, y, s, s * 0.8, M.pick(r, ['#c08a44', '#fff4cc', '#a8703a', '#e8b868']), 0); }
        x.restore();
        M.crest(x, f, W, 1.8);

        // the court: ribbons pegged out on the sand
        const y0 = GROUND - 18 - NEAR.y, y1 = GROUND + 34 - NEAR.y, box = polyPath([[26, y0], [W - 26, y0], [W - 8, y1], [8, y1]]);
        x.save(); x.translate(0, 1.6); paint(x, box, null, 5, 'rgba(120,70,30,0.35)'); x.restore();
        paint(x, box, null, 5, '#c8241e'); paint(x, box, null, 2.4, '#fff6e4');
        line(x, [[NET_X, y0], [NET_X, y1]], 5, '#c8241e'); line(x, [[NET_X, y0], [NET_X, y1]], 2.4, '#fff6e4');
        for (const [q, y] of [[26, y0], [W - 26, y0], [8, y1], [W - 8, y1]]) solid(x, ovalPath(q, y, 4.4, 3.6), '#f6c42c', 1.4, 1);

        // things left lying about: behind the court, and along the lower edge
        x.save(); x.translate(214, top + 20); x.scale(0.86, 0.86); parasol(x); x.translate(78, 2); picnic(x); x.restore();
        x.save(); x.translate(806, top + 21); x.scale(0.9, 0.9); skiff(x); x.restore();
        for (const [q, y, s] of [[196, 418, 1], [838, 406, 0.8], [906, 424, 1.1], [120, 408, 0.9]]) { // river mussels
            x.save(); x.translate(q, y); x.scale(s, s); solid(x, P('M-9 2Q-8 -8 0 -8Q9 -8 10 1Q2 6 -9 2Z'), '#8a7ab0', 1.4, 1.6); for (const k of [-4, 0, 4]) curve(x, `M0 -7Q${k} -2 ${k * 1.4} 2`, 0.8, 'rgba(255,250,240,0.7)'); x.restore();
        }
        for (let i = 0; i < 16; i++) { const q = (i % 2 ? 800 : 70) + r() * 150, y = 404 + r() * 28, s = 3 + r() * 4; solid(x, ovalPath(q, y, s, s * 0.66), M.pick(r, ['#c8bcb4', '#a8a0a8', '#e0d4c0', '#c89a80']), 1.1, 1); }
        tufts(x, -4, 74, NEAR.h + 2, 30, r); tufts(x, W - 74, W + 4, NEAR.h + 2, 30, r);
    }

    // ---- the net --------------------------------------------------------------------------------
    // It is seen from its end, so it is the width of its post: exactly as wide as the ball finds it.
    const NW = 70, NTOP = 24;
    function net(x) {
        const tall = GROUND - NET_TOP, c = NW / 2, r = NET_HALF, y0 = NTOP, y1 = NTOP + tall + 12;
        oval(x, c + 6, y1 - 2, 27, 6, 'rgba(110,60,24,0.3)', 0);
        const p = P(`M${c - r} ${y1}V${y0}A${r} ${r} 0 0 1 ${c + r} ${y0}V${y1}Z`);
        solid(x, p, '#c8884a', 2.2, 3); x.save(); x.clip(p);
        for (let i = 0; i < 9; i++) curve(x, `M${c - 6 + i * 1.6} ${y0 + 90 + i * 9}q2 20 0 ${40 + i * 3}`, 0.9, 'rgba(80,36,12,0.45)');
        // the rolled meshes on the upper half, bound with a red and white band
        const low = y0 + 104;
        x.fillStyle = '#f8edd0'; x.fillRect(c - r, y0 + 8, r * 2, low - y0 - 8);
        for (let y = y0 - 8; y < low; y += 7) { line(x, [[c - r, y], [c + r, y + 14]], 1.2, '#7a5a3c'); line(x, [[c + r, y], [c - r, y + 14]], 1.2, '#7a5a3c'); }
        x.fillStyle = 'rgba(60,24,30,0.22)'; x.fillRect(c + r - 4, y0, 4, low - y0);
        for (const [y, h] of [[y0 - r, r + 9], [low - 5, 9]]) { x.fillStyle = '#d62a22'; x.fillRect(c - r, y, r * 2, h); }
        line(x, [[c - r, y0 + 9], [c + r, y0 + 9]], 2, '#ffe070'); for (const y of [low - 5, low + 4]) line(x, [[c - r, y], [c + r, y]], 1.6, '#ffe070');
        x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(c - r + 1.5, y0 - 2, 2.6, low - y0);
        x.restore(); paint(x, p, null, 2.2);
        flower(x, c, y0 + 1, 5, '#fff6e4', '#f6c42c');
        // a heap of sand and a few flowers at its foot
        solid(x, P(`M${c - 25} ${y1 + 3}Q${c - 13} ${y1 - 12} ${c} ${y1 - 12}Q${c + 14} ${y1 - 12} ${c + 25} ${y1 + 3}Q${c} ${y1 + 8} ${c - 25} ${y1 + 3}Z`), '#f0cc84', 1.8, 2.4);
        for (const [q, w, col] of [[-12, 0, '#e63a30'], [11, 1, '#3a72cc'], [0, -3, '#fff6e4']]) { leaf(x, c + q, y1 + w, 9, 2.6, -0.5, '#5cb040', 0.8); leaf(x, c + q, y1 + w, 9, 2.6, -2.6, '#5cb040', 0.8); flower(x, c + q, y1 + w - 4, 4.6, col); }
    }

    // ---- the animals that watch -------------------------------------------------------------------
    // a goose, 60 x 56, soles at the bottom; in the last frames it cranes its neck and flaps
    const GOOSE = ['mir0', 'mir1', 'mir2', 'vika0', 'vika1'];
    function goose(x, name, i) {
        const loud = i > 2, up = loud ? 5 : 0, nod = [0, 1.4, 0.4, -1, 1][i], white = '#fdfaf0', orange = '#f28a1c';
        for (const q of [22, 30]) { limb(x, [[q, 42], [q, 52]], [2.8, 2.6], orange, 1); solid(x, P(`M${q - 3} 54.6L${q + 8} 54.6L${q + 1} 50Z`), orange, 1.1, 0.7); }
        const neck = [[35, 34], [41, 25 - up / 2], [40 + nod, 15 - up]];
        limb(x, neck, [11, 7.4, 6.8], white, 1.8);
        solid(x, P('M3 27Q10 32 16 27Q29 21 40 29Q45 39 36 44Q15 49 3 27Z'), white, 2, 3.2, 0.2);
        limb(x, neck.slice(0, 2), [9.4, 6.4], white, 0);
        if (loud) solid(x, i === 3 ? P('M30 32Q22 8 4 6Q8 14 6 18Q14 34 30 38Z') : P('M30 32Q14 20 0 24Q6 30 6 34Q18 42 30 38Z'), '#f0e8d8', 1.6, 2);
        else solid(x, P('M12 31Q24 24 34 32Q27 43 12 31Z'), '#e6decc', 1.5, 1.8);
        const h = [42 + nod, 14 - up];
        solid(x, ovalPath(...h, 6.8, 6.4), white, 1.9, 1.7, 0.2);
        if (loud) { solid(x, P(`M${h[0] + 5} ${h[1] - 4}L${h[0] + 15} ${h[1] - 5}L${h[0] + 6} ${h[1] + 1}Z`), orange, 1.3, 0.8); solid(x, P(`M${h[0] + 5} ${h[1] + 2}L${h[0] + 13} ${h[1] + 6}L${h[0] + 3} ${h[1] + 5}Z`), shade(orange, 0.86), 1.2, 0.7); }
        else solid(x, P(`M${h[0] + 5} ${h[1] - 3}L${h[0] + 15.6} ${h[1] + 1.4}L${h[0] + 5} ${h[1] + 4}Z`), orange, 1.4, 1);
        oval(x, h[0] + 2, h[1] - 1.4, 2, 2.2, '#fff', 0.8); oval(x, h[0] + 2.7, h[1] - 1.2, 1.1, 1.4, INK, 0);
        glow(x, h[0] - 1, h[1] + 3, 3.2, 'rgba(236,80,80,0.6)', 'rgba(236,80,80,0)');
    }

    function build(scene) {
        image(scene, 'nebo', W, SKY, sky);
        image(scene, 'zrake', 200, 200, x => M.rays(x, 200));
        image(scene, 'sunce', 124, 124, x => M.sun(x, 124));
        for (const [i, w, h] of [[0, 220, 100], [1, 170, 82], [2, 130, 62]]) image(scene, 'oblak' + i, w, h, x => M.cloud(x, w, h, 5 + i * 3));
        image(scene, 'daleko', W, FAR.h, far);
        image(scene, 'obala', W, NEAR.h, near);
        image(scene, 'mreza', NW, NTOP + GROUND - NET_TOP + 24, net);
        image(scene, 'skela', 162, 60, M.ferry);
        image(scene, 'camac', 98, 50, M.boat);
        image(scene, 'odsjaj', 30, 6, x => paint(x, P('M0 3Q15 -1 30 3Q15 7 0 3Z'), '#fffdf0', 0));
        sheet(scene, 'lasta', [0, 1, 2, 3], 34, 22, (x, n) => M.swallow(x, n));
        sheet(scene, 'guska', GOOSE, 60, 56, goose);
        scene.anims.create({ key: 'let', frames: [0, 1, 2, 3].map(frame => ({ key: 'lasta', frame })), frameRate: 11, repeat: -1 });
        scene.anims.create({ key: 'mir', frames: [0, 0, 0, 1, 2, 0].map(i => ({ key: 'guska', frame: GOOSE[i] })), frameRate: 3, repeat: -1 });
        scene.anims.create({ key: 'vika', frames: [3, 4].map(i => ({ key: 'guska', frame: GOOSE[i] })), frameRate: 9, repeat: 7 });
    }

    // ---- the living picture: update(ms) moves it, cheer() sets the geese off --------------------------
    class View {
        constructor(scene) {
            const put = (key, x, y, k = 1) => scene.add.image(x, y, key).setScale(TS * k);
            put('nebo', W / 2, SKY / 2);
            this.t = 0;
            this.rays = put('zrake', W / 2, 108, 0.92); put('sunce', W / 2, 108, 0.92);
            this.clouds = [[120, 96, 0, 1], [610, 300, 2, 0.8], [700, 206, 1, 0.9], [300, 226, 2, 0.8], [980, 262, 1, 0.7]].map(([x, y, i, k]) => ({ o: put('oblak' + i, x, y, k), v: 5 + k * 5 }));
            this.swallows = [0, 1, 2].map(i => scene.add.sprite(0, 0, 'lasta').setScale(TS * (0.9 - i * 0.14)).play({ key: 'let', startFrame: i }));
            put('daleko', W / 2, FAR.y + FAR.h / 2);
            this.glints = [...Array(26)].map((_, i) => ({ o: put('odsjaj', (i * 173) % W, 556 + (i * 37) % 78, 0.5 + (i % 5) * 0.12), k: i * 1.7 }));
            this.ferry = put('skela', 0, 0, 0.62); this.boat = put('camac', 0, 0, 0.78);
            put('obala', W / 2, NEAR.y + NEAR.h / 2);
            this.geese = [[388, GROUND - 28, 0.8, 1], [432, GROUND - 24, 0.62, 1], [668, GROUND - 26, 0.76, -1]].map(([x, y, k, side], i) =>
                scene.add.sprite(x, y, 'guska').setOrigin(0.5, 0.98).setScale(TS * k).setFlipX(side < 0).play({ key: 'mir', startFrame: i * 2 }));
            put('mreza', NET_X, NET_TOP - NTOP).setOrigin(0.5, 0).setDepth(3);
        }
        update(ms) {
            const t = this.t += ms / 1000;
            this.rays.rotation = t * 0.06;
            for (const c of this.clouds) { c.o.x += c.v * ms / 1000; if (c.o.x > W + 120) c.o.x = -120; }
            this.swallows.forEach((s, i) => {
                const a = t * 0.24 + i * 0.5, x = W / 2 + Math.cos(a) * 560, y = 190 + Math.sin(a * 2) * 70 + i * 26;
                s.setFlipX(x < s.x).setPosition(x, y);
            });
            this.ferry.setPosition(520 + Math.sin(t * 0.05) * 330, 548 + Math.sin(t * 1.4));
            const b = Math.sin(t * 0.09 + 2);
            this.boat.setPosition(500 + b * 190, 594 + Math.sin(t * 1.3) * 2).setAngle(Math.sin(t * 1.1) * 2.4);
            for (const g of this.glints) g.o.setAlpha(0.35 + Math.sin(t * 2.2 + g.k) * 0.35);
        }
        cheer() { for (const g of this.geese) g.play('vika').chain('mir'); }
    }

    return { build, View };
})();
