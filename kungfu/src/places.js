// The villages the masters live in, one each, and Gruntovec for the title and the end. A place is a sky,
// the picture in front of it and whatever moves there. All of it is only to look at: the rules never ask,
// and chance comes from a generator of its own.
const Places = (() => {
    const { INK, TAU, rng, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, line, curve, leaf, flower, mix } = Brush;
    const M = Motifs;
    // from the top: where the houses stand, and the two edges of the ground the fight is on
    const G = 590, ROAD = 614, EDGE = 736;

    // ---- skies and ground ---------------------------------------------------------------------------
    function sky(x, cols, seed, light = 0.05) {
        x.fillStyle = grad(x, 0, 60, 0, 540, ...cols); x.fillRect(0, 0, W, H);
        // long brush marks, so that it looks painted and not poured
        const R = rng(seed);
        for (let i = 0; i < 170; i++) {
            const a = R() * W * 1.2 - 100, b = 60 + R() * 480, l = 90 + R() * 260;
            curve(x, `M${a} ${b}q${l * 0.5} ${R() * 14 - 7} ${l} ${R() * 8 - 4}`, 3 + R() * 9, R() < 0.6 ? `rgba(255,250,232,${light})` : 'rgba(40,50,120,0.035)');
        }
    }
    const DAY = ['#fffaf0', '#f0382e', '#ffd43a', '#4a80e0', '#f07ab0'], FALL = ['#f8a02a', '#e8562c', '#ffd84a', '#fff0d0'], SPRING = ['#fffaf0', '#f8b0d0', '#ffe04a', '#a080e0'];
    const GREEN = ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'], OCHRE = ['#7a7a2c', '#b0a03c', '#8f8a34', '#dcc45c'], DUSK = ['#1c3a3c', '#2c5a4a', '#244a44', '#3e7a58'];
    function fringe(x, y, h, greens, bloom, R, gap = 3.4) {
        for (let q = -4; q < W + 4; q += gap) { const l = h * (0.5 + R() * 0.6); curve(x, `M${q} ${y + R() * 3}q${R() * 2 - 1} ${-l * 0.6} ${R() * 7 - 3.5} ${-l}`, 1.9, M.pick(R, greens)); }
        if (bloom) for (let q = 6; q < W; q += 16 + R() * 34) { const l = h * (0.5 + R() * 0.7); line(x, [[q, y], [q, y - l]], 1.3, greens[0]); flower(x, q, y - l, 3.8 + R() * 1.8, M.pick(R, bloom), '#ffd43a'); }
    }
    // pushes what is behind the road back into the air, so that the fighters stand out from it
    function haze(x, col) { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, W, ROAD + 2); x.restore(); }
    function yard(x, y, top, low, R, greens) {
        const f = q => y + Math.sin(q / 70) * 4 + Math.sin(q / 23) * 1.5;
        x.fillStyle = grad(x, 0, y, 0, ROAD, top, low); x.fill(M.under(f, W, ROAD + 2)); M.crest(x, f, W, 1.8);
        for (let i = 0; i < W / 8; i++) { const q = R() * W, b = f(q) + 5 + R() * (ROAD - y - 8); curve(x, `M${q} ${b}q1 -4 ${R() * 4 - 2} -8`, 1.5, M.pick(R, greens)); }
    }
    function dirt(x, R, o) {
        x.fillStyle = grad(x, 0, ROAD, 0, H, ...o.cols); x.fillRect(0, ROAD, W, H - ROAD);
        for (const [y, w, c] of [[640, 13, o.rut], [700, 19, o.rut], [668, 26, o.crown], [726, 22, o.crown]]) M.crest(x, q => y + Math.sin(q / 90 + y) * 4 + Math.sin(q / 37) * 1.6, W, w, c);
        for (let i = 0; i < 190; i++) { const q = R() * W, y = ROAD + 16 + R() * 136, k = 0.8 + (y - ROAD) / 150; curve(x, `M${q} ${y}q${8 * k} ${R() * 3 - 1.5} ${(12 + R() * 18) * k} 0`, 1.5, R() < 0.5 ? o.rut : 'rgba(255,248,220,0.32)'); }
        for (let i = 0; i < 40; i++) { const q = R() * W, y = ROAD + 20 + R() * 120, k = 2 + R() * 3; solid(x, ovalPath(q, y, k * 1.4, k), M.pick(R, o.stones), 0.9, 0.9); }
        x.fillStyle = grad(x, 0, ROAD, 0, ROAD + 34, 'rgba(60,30,50,0.28)', 'rgba(60,30,50,0)'); x.fillRect(0, ROAD, W, 34);
    }
    const EARTH = { cols: ['#d6ac74', '#e6c48c', '#d8b078'], rut: 'rgba(130,84,44,0.26)', crown: 'rgba(255,240,196,0.26)', stones: ['#c8b8a4', '#e4d4b8', '#b09c8c'] };
    const CLAY = { cols: ['#c49a68', '#d8b07c', '#c49a6c'], rut: 'rgba(110,66,44,0.27)', crown: 'rgba(255,226,170,0.26)', stones: ['#c0a898', '#dcc4a8', '#a08c84'] };
    const NIGHT = { cols: ['#4a4a78', '#6a6890', '#54527e'], rut: 'rgba(24,20,60,0.32)', crown: 'rgba(190,200,255,0.14)', stones: ['#8a88a8', '#a4a4c0', '#6c6a90'] };
    function verge(x, R, greens, bloom, low, high) {
        // a strip of grass hanging over the far edge of the road, and one along the near edge
        const top = ROAD - 10, p = new Path2D(); p.moveTo(-5, top);
        for (let q = -5; q <= W + 12; q += 12) p.lineTo(q, ROAD + 10 + Math.sin(q / 23) * 3 + Math.sin(q / 9) * 1.5);
        p.lineTo(W + 12, top); x.fillStyle = grad(x, 0, top, 0, ROAD + 12, high, low); x.fill(p); fringe(x, ROAD + 10, 15, greens, bloom, R);
        paint(x, M.under(q => EDGE + Math.sin(q / 31) * 3, W, H + 5), grad(x, 0, EDGE, 0, H, high, low), 0);
        fringe(x, EDGE + 5, 13, greens, bloom, R); fringe(x, EDGE + 22, 14, greens, bloom, R, 5);
    }
    const litter = (x, R, n, cols, l, w) => { for (let i = 0; i < n; i++) leaf(x, R() * W, ROAD + 16 + R() * 120, l + R() * 5, w, R() * TAU, M.pick(R, cols), 0.8); };
    const fences = (x, list, snow) => { for (const [a, w] of list) { x.save(); x.translate(a, ROAD + 4 - 48 * 1.4); x.scale(1.4, 1.4); M.wattle(x, w / 1.4, snow); x.restore(); } };
    // hills: a wooded blue line far away and a quilt of fields in front of it
    const HILLS = ['#8cc496', '#cfdc8c', '#a6d08c', '#e8d888', '#78b492', '#b8d87c'], FIELDS = ['#7cbc60', '#f0d070', '#a4d46c', '#e0a468', '#8cc868', '#f0e08c', '#74b46c'], AMBER = ['#c89a5c', '#dcb464', '#a88c5c', '#e8c878', '#b87c50'], GOLD = ['#f0d070', '#e8bc54', '#f6e08c', '#d8a448', '#c8c864'];
    function land(x, R, o = {}) {
        M.woods(x, M.ridge(396, [[20, 210], [8, 77]], o.ph || 0), W, H, ...(o.woods || ['#a8c8e4', '#c8dcea', '#7a96b8']), R);
        const f = M.ridge(o.y1 || 440, [[20, 260], [7, 90]], (o.ph || 0) + 2); M.patchwork(x, f, W, G, o.far || HILLS, R, 11, o.ink || '#5a7a5a');
        for (let q = 10; q < W; q += 34 + R() * 30) M.lollipop(x, q, f(q), 6 + R() * 4, R, o.trees || ['#2c6a4c', '#468a58', '#6cae68', '#98cc7c'], 1.3);
        for (const [q, s] of o.homes || []) M.cottage(x, q, f(q) + 3, s); if (o.chapel) M.chapel(x, o.chapel, f(o.chapel) + 3, 0.8);
        const g = M.ridge(492, [[15, 300], [6, 110]], (o.ph || 0) + 0.8); M.patchwork(x, g, W, G + 10, o.near || FIELDS, R, 14);
        for (let q = 30; q < W; q += 90 + R() * 90) M.lollipop(x, q, g(q), 12 + R() * 6, R, o.bush || M.GREENS, 1.7);
        return g;
    }
    function winterLand(x, R, trees) {
        M.woods(x, M.ridge(392, [[20, 200], [8, 75]]), W, H, '#5a68a8', '#8a98cc', '#363e7c', R);
        const f = M.ridge(438, [[14, 230], [5, 80]], 1.4); x.fillStyle = grad(x, 0, 420, 0, G, '#c0cdf0', '#98a8dc'); x.fill(M.under(f, W, G)); M.crest(x, f, W, 1.6, '#4a5494');
        for (let q = 14; q < W; q += 30 + R() * 34) { const b = f(q) + 4, h = 18 + R() * 14; for (let k = 0; k < 3; k++) solid(x, polyPath([[q - h * (0.42 - k * 0.1), b - k * h * 0.28], [q, b - h * 0.55 - k * h * 0.28], [q + h * (0.42 - k * 0.1), b - k * h * 0.28]]), '#40608c', 1, 1); }
        for (const q of [500, 560, 620]) { M.cottage(x, q, f(q) + 4, 0.9, true); glow(x, q, f(q) - 4, 18, 'rgba(255,210,90,0.5)', 'rgba(255,210,90,0)'); } M.chapel(x, 590, f(590) + 4, 0.9, true);
        const g = M.ridge(496, [[14, 290], [6, 105]], 0.5); x.fillStyle = grad(x, 0, 480, 0, G, '#d4def8', '#a8b8e8'); x.fill(M.under(g, W, G)); M.crest(x, g, W, 1.9, '#3c467e'); for (const q of trees) M.bareTree(x, q, g(q) + 6, 110, R);
    }

    // ================================================================================ the places
    const ALL = {
        // home: the church, the well and the stork
        gruntovec: { dust: 0xd6b482, sky: x => sky(x, ['#4a9ee0', '#86c4ec', '#d0ebf2', '#fdf0c8'], 61),
            paint(x, R) {
                land(x, R, { homes: [[440, 0.9], [610, 0.8]], chapel: 520 }); M.poplar(x, 396, G - 26, 250, R); M.poplar(x, 660, G - 26, 230, R);
                yard(x, 556, '#8ed05c', '#5aa844', R, GREEN); M.house(x, 14, G, 1.5, R, { stork: true }); M.well(x, 470, G, 1.3); M.haystack(x, 610, G, 1.1); M.church(x, 724, G, 1.08, R); M.fruitTree(x, 1002, G, 120, R);
                fences(x, [[372, 80], [560, 150]]); haze(x, 'rgba(226,240,246,0.24)'); dirt(x, R, EARTH); verge(x, R, GREEN, DAY, '#4a9a3a', '#7cc850');
            },
            live(s) { s.sun(560, 200, 1); s.clouds(5, 0xffffff); s.swallows(4); s.smoke([14 + 186 * 1.5, G - 158 * 1.5]); s.hens(4, 380, 700); s.butterflies(4, 380, 980); } },

        // Novigrad Podravski: the inn that Mišo's belly grew in
        novigrad: { dust: 0xd6b482, sky: x => sky(x, ['#3f94dc', '#7cc0ec', '#ccebf4', '#fff0cc'], 62),
            paint(x, R) {
                land(x, R, { ph: 1.2, homes: [[560, 0.9], [600, 0.7]] }); M.poplar(x, 470, G - 24, 260, R); M.poplar(x, 610, G - 24, 220, R);
                yard(x, 556, '#8ed05c', '#5aa844', R, GREEN); M.house(x, 40, G, 1.66, R, { wall: '#ffe49a', shutter: '#b0482c', plinth: '#a8683a', sign: 'BIRTIJA', signCol: '#8a3a22' });
                M.fruitTree(x, 530, G - 2, 136, R); M.house(x, 652, G, 1.46, R, { wall: '#dcefe6', shutter: '#3a72b8', plinth: '#6a8a7a', stork: true });
                M.bench(x, 456, G + 8); M.barrel(x, 590, G + 12, 1.1); M.barrel(x, 640, G + 14, 1.2); fences(x, [[1006, 40]]);
                haze(x, 'rgba(226,240,246,0.22)'); dirt(x, R, EARTH); verge(x, R, GREEN, DAY, '#4a9a3a', '#7cc850');
            },
            live(s) { s.sun(552, 190, 0.95); s.clouds(6, 0xffffff); s.swallows(4); s.smoke([40 + 186 * 1.66, G - 150 * 1.66]); s.hens(5, 420, 700); } },

        // Koprivnica on a fair day: gingerbread hearts and little flags
        koprivnica: { dust: 0xb4b0bc, sky: x => sky(x, ['#4a8ad8', '#8cc0ee', '#d8ecf4', '#ffeccc'], 83),
            paint(x, R) {
                M.woods(x, M.ridge(410, [[18, 220], [7, 80]]), W, H, '#a8c8e4', '#cfe0ea', '#7a96b8', R); M.church(x, 420, G - 40, 0.98, R); M.roofs(x, W, 540, R);
                const col = ['#ffe08a', '#f8c4b4', '#cfe4f0', '#dceebc'], shop = [['LICITARI', '#a82a2a', '#d86a5a'], ['PEKARA', '#8a4a20', '#c88a4a'], ['KAVANA', '#8a2a44', '#b85a6a'], ['OPANCI', '#6a4428', '#b0804a']];
                [[-20, 210, 250], [190, 206, 222], [636, 206, 230], [842, 220, 252]].forEach(([a, w, h], i) => M.townhouse(x, a, G + 6, w, h, col[i], shop[i], R)); for (const q of [436, 500, 564]) M.lollipop(x, q, G - 2, 24, R, M.GREENS, 1.8);
                haze(x, 'rgba(232,242,248,0.24)'); solid(x, boxPath(-6, G + 2, W + 12, 18), '#e4dccc', 1.8, 2); for (let a = 0; a < W; a += 34) line(x, [[a, G + 3], [a - 5, G + 19]], 1.1, 'rgba(90,70,70,0.45)');
                M.stall(x, 236, ROAD + 6, 130, '#d62a26', 'srca'); M.stall(x, 716, ROAD + 6, 130, '#2f62b8', 'srca'); for (const a of [404, 622]) M.lamp(x, a, ROAD + 4);
                for (const [a, b, y] of [[-30, 404, 400], [404, 622, 402], [622, 1054, 400]]) { const at = t => [mix(a, b, t), y + Math.sin(t * Math.PI) * 34], n = Math.round((b - a) / 20); line(x, [...Array(21).keys()].map(t => at(t / 20)), 1.4, INK); for (let j = 0; j < n; j++) { const u = at((j + 0.15) / n), v = at((j + 0.85) / n); solid(x, polyPath([u, v, [(u[0] + v[0]) / 2, u[1] + 18]]), ['#e63a30', '#fff8e8', '#3a72cc', '#f6c42c', '#48a848'][j % 5], 1.1, 1); } }
                // cobbles, larger the nearer they are
                x.fillStyle = '#a89c94'; x.fillRect(0, ROAD + 5, W, H); for (let y = ROAD + 10, r = 0; y < H + 14; r++) { const k = 5 + (y - ROAD) * 0.05, w = k * 3.6; for (let a = (r % 2) * w / 2 - w; a < W + w; a += w) solid(x, ovalPath(a, y, w * 0.47, k * 0.92), M.pick(R, ['#d0c4b4', '#bcb0a4', '#dcd2c2', '#b0a49c']), 1.2, 1.5); y += k * 1.7; }
                x.fillStyle = grad(x, 0, ROAD, 0, ROAD + 40, 'rgba(60,30,50,0.32)', 'rgba(60,30,50,0)'); x.fillRect(0, ROAD + 4, W, 40);
                for (let k = 0; k < 90; k++) { x.save(); x.translate(R() * W, ROAD + 14 + R() * 140); x.rotate(R() * TAU); x.fillStyle = M.pick(R, ['#e63a30', '#f6c42c', '#3a72cc', '#fff8e8', '#48a848']); x.fillRect(-3, -1.6, 6, 3.2); x.restore(); }
            },
            live(s) { s.sun(210, 210, 0.8); s.clouds(5, 0xffffff); s.pigeons(6, 120, 920); s.confetti(24); } },

        // Peteranec at threshing time
        peteranec: { dust: 0xe0c070, sky: x => sky(x, ['#5aa8e4', '#a0d4f0', '#f0ecc8', '#ffe494'], 64),
            paint(x, R) {
                land(x, R, { ph: 2.2, far: GOLD, near: GOLD, ink: '#8a7a3a', homes: [[300, 0.8], [760, 0.9], [810, 0.75]], chapel: 720 }); yard(x, 552, '#f0d070', '#d8ac4c', R, ['#c89a3c', '#f8e49c', '#b8842c']);
                M.haystack(x, 110, G + 2, 1.9); M.haystack(x, 236, G + 6, 1.35); M.barrow(x, 520, G + 12); M.wheat(x, 716, G + 4, 330, 70, R); M.haystack(x, 860, G - 12, 1.2);
                haze(x, 'rgba(255,240,196,0.2)'); dirt(x, R, { cols: ['#e8c06c', '#f2d488', '#e4bc68'], rut: 'rgba(160,108,30,0.24)', crown: 'rgba(255,250,210,0.3)', stones: ['#d8c4a0', '#e8d8b4', '#c0a884'] });
                for (let i = 0; i < 260; i++) { const q = R() * W, y = ROAD + 12 + R() * 134, a = R() * 6; line(x, [[q, y], [q + Math.cos(a) * 11, y + Math.sin(a) * 4]], 1.5, M.pick(R, ['#c8942c', '#fff0b4', '#b07c20'])); }
                verge(x, R, OCHRE, ['#f0302a', '#f0302a', '#4a7af0', '#fffaf0'], '#a89a38', '#dcc45c');
            },
            live(s) { s.sun(800, 214, 1.15); s.clouds(3, 0xfff6e0); s.swallows(6); s.butterflies(5, 60, 980); s.chaff(20); } },

        // the ferry over the Drava below Legrad, as the sun goes down
        legrad: { light: 0xfff0e4, dust: 0xc8a078, sky(x) { sky(x, ['#4a4a9c', '#9a5c9c', '#ec8474', '#ffbe6c', '#ffe6a0'], 71, 0.06); const R = rng(4); for (let i = 0; i < 26; i++) curve(x, `M${R() * 1000 - 60} ${230 + R() * 180}q80 ${R() * 16 - 8} ${160 + R() * 160} 0`, 3 + R() * 7, R() < 0.5 ? 'rgba(255,226,150,0.3)' : 'rgba(210,90,130,0.2)'); },
            paint(x, R) {
                M.woods(x, M.ridge(418, [[14, 190], [6, 71]]), W, H, '#a47aa8', '#d8a0a0', '#7a5488', R); const f = M.ridge(448, [[5, 170], [2, 60]]);
                x.fillStyle = grad(x, 0, 440, 0, 474, '#c8b04c', '#8a8a3c'); x.fill(M.under(f, W, 480)); M.crest(x, f, W, 1.8); for (let q = 20; q < W; q += 26 + R() * 58) M.lollipop(x, q, f(q) + 6, 9 + R() * 7, R, R() < 0.3 ? ['#8a3a1c', '#b8502a', '#dc7434', '#f4a04c'] : M.AUTUMN, 1.6);
                const w = M.ridge(464, [[3, 120]]), water = M.under(w, W, G); x.fillStyle = grad(x, 0, 460, 0, G, '#ffd08a', '#e8968c', '#8a86c0', '#5a7cc0'); x.fill(water); M.crest(x, w, W, 1.8);
                x.save(); x.clip(water); for (let i = 0; i < 200; i++) { const q = R() * W, y = 470 + R() * 110; curve(x, `M${q} ${y}q9 -4 18 0q9 4 18 0`, 1.6, R() < 0.55 ? 'rgba(255,240,190,0.55)' : 'rgba(70,60,140,0.32)'); } x.restore();
                yard(x, 570, '#d8bc58', '#a8943c', R, OCHRE); M.willow(x, 120, G + 6, 270, R); M.hut(x, 850, G + 8, R); M.willow(x, 800, G + 4, 210, R); x.save(); x.translate(250, G + 6); x.scale(1.5, 1.5); x.translate(0, -44); M.boat(x); x.restore();
                haze(x, 'rgba(255,214,160,0.2)'); dirt(x, R, CLAY); litter(x, R, 46, M.AUTUMN, 8, 2.8); verge(x, R, OCHRE, FALL, '#9a8a38', '#ccb450');
            },
            live(s) { s.sun(520, 372, 1.3, true); s.clouds(5, 0xffc8b8); s.wedge(); s.ferry(480, 520, 170); s.glints(26, 472, 562); s.leaves(18); s.smoke([888, G - 100]); } },

        // Molve at carnival: a bonfire in the snow
        molve: { light: 0xe2e0ff, dust: 0xe8eeff, sky(x) { sky(x, ['#0e1244', '#222a6c', '#454a94', '#8a78b0'], 91, 0.03); M.stars(x, W, 480); },
            paint(x, R) {
                winterLand(x, R, [420, 700]); yard(x, 556, '#e4ecfc', '#bccaee', R, ['#ffffff', '#a8b8e4']); const lit = [], home = (q, s, o) => { M.house(x, q, G, s, R, { snow: true, ...o }); for (const a of [26, 67, 166, 208]) lit.push([q + a * s, G - 40 * s, 46 * s]); };
                home(-40, 1.56); home(690, 1.6, { wall: '#ffe49a', shutter: '#b0482c', plinth: '#a8683a' }); M.snowman(x, 636, G + 6); fences(x, [[352, 70], [560, 60]], true);
                haze(x, 'rgba(52,62,140,0.32)'); M.pyre(x, 482, G + 14); lit.push([482, G - 30, 190]); x.save(); x.globalCompositeOperation = 'lighter'; for (const [a, b, r] of lit) glow(x, a, b, r, 'rgba(255,176,60,0.42)', 'rgba(255,150,40,0)'); x.restore();
                x.fillStyle = grad(x, 0, ROAD, 0, H, '#a9b8e2', '#c6d2f2', '#dbe4fa'); x.fillRect(0, ROAD, W, H); for (const y of [656, 684]) for (const [d, w, c] of [[0, 4, 'rgba(84,100,176,0.5)'], [3, 2, 'rgba(255,255,255,0.75)']]) M.crest(x, q => y + d + Math.sin(q / 130) * 7, W, w, c);
                for (let i = 0; i < 130; i++) { const q = R() * W, y = ROAD + 16 + R() * 130; curve(x, `M${q} ${y}q14 -4 ${24 + R() * 24} 0`, 2, R() < 0.6 ? 'rgba(255,255,255,0.55)' : 'rgba(96,112,190,0.2)'); }
                x.save(); x.beginPath(); x.rect(0, ROAD, W, H); x.clip(); x.translate(482, ROAD + 16); x.scale(1, 0.22); glow(x, 0, 0, 330, 'rgba(255,170,70,0.55)', 'rgba(255,150,50,0)'); x.restore();
                for (const [y, h] of [[ROAD + 6, 16], [H + 6, 30]]) { let d = `M-10 ${y + 6}L-10 ${y - h * 0.6}`; for (let q = -10; q < W + 20; q += 46) d += `Q${q + 23} ${y - h - R() * 7} ${q + 46} ${y - h * 0.6}`; solid(x, P(d + `L${W + 40} ${y + 6}Z`), '#f4f8ff', 1.8, 4, 0.16); }
            },
            live(s) { s.moon(520, 210, 0.9); s.twinkle(14); s.smoke([-40 + 186 * 1.56, G - 150 * 1.56], [690 + 186 * 1.6, G - 150 * 1.6]); s.fire(482, G - 8, 1.25); s.snow(80); } },

        // Virje: the smithy under the chestnut trees
        virje: { light: 0xfff6ec, dust: 0xc8a078, sky: x => sky(x, ['#5a86c0', '#a8bcd8', '#f0d4b8', '#ffd89a'], 65),
            paint(x, R) {
                land(x, R, { ph: 3.1, far: AMBER, near: AMBER, ink: '#7a5440', woods: ['#a8a0c8', '#d0b8c0', '#7a6c9c'], trees: ['#8a3a1c', '#b8502a', '#dc7434', '#f4a04c'], bush: M.AUTUMN, homes: [[500, 0.9]] });
                yard(x, 556, '#d8bc58', '#a8943c', R, OCHRE); x.save(); x.translate(80, G + 4); x.scale(1.3, 1.3); M.smithy(x, 0, 0, R); x.restore();
                for (const [q, r] of [[508, 46], [612, 52], [560, 62]]) M.lollipop(x, q, G + 2, r, R, M.AUTUMN, 2.2); M.house(x, 700, G, 1.4, R, { wall: '#fbe2d4', shutter: '#7a5a9a', plinth: '#8a6aa0' }); M.pumpkins(x, 596, G + 14, 5, R); fences(x, [[498, 40]]);
                haze(x, 'rgba(255,224,180,0.2)'); dirt(x, R, CLAY); litter(x, R, 70, M.AUTUMN, 8, 3); verge(x, R, OCHRE, FALL, '#9a8a38', '#ccb450');
            },
            live(s) { s.sun(610, 210, 0.9, true); s.clouds(5, 0xffe4d0); s.smoke([80 + 231 * 1.3, G - 226 * 1.3]); s.ember(80 + 150 * 1.3, G - 34 * 1.3, 5); s.sparks(80 + 150 * 1.3, G - 50); s.hens(3, 520, 760); s.leaves(22); } },

        // the vineyards under Kalnik
        kalnik: { light: 0xfff8ea, dust: 0xd0a878, sky: x => sky(x, ['#5a9cd8', '#a8d0ea', '#fbe8c0', '#ffd080'], 66),
            paint(x, R) {
                // the ridge of Kalnik with its ruin
                const m = q => 408 - 74 * Math.exp(-(((q - 640) / 190) ** 2)) - Math.sin(q / 34) * 6 - Math.sin(q / 13) * 3; M.woods(x, m, W, H, '#8aa8c8', '#c0d4d8', '#5a7698', R); for (const [a, h] of [[616, 34], [634, 24], [650, 40]]) solid(x, boxPath(a, m(a + 7) - h + 12, 15, h + 4), '#c8bcb4', 1.6, 1.6);
                const cols = [['#5a7a2c', '#88a038', '#b8b844', '#e0c850'], ['#7a5a20', '#b07c28', '#dca034', '#f4c850'], ['#7a3420', '#b04a28', '#dc7034', '#f4a04c']];
                const f = M.ridge(452, [[22, 260], [6, 90]], 1); M.patchwork(x, f, W, G + 20, ['#c8c060', '#dcb464', '#b8b858', '#e8c878'], R, 12, '#7a6a3a');
                for (let r = 0; r < 3; r++) for (let q = -20; q < W; q += 172) { const y = 480 + r * 34, h = 20 + r * 9; M.vines(x, q + r * 40, y + Math.sin(q / 190) * 9, q + 150 + r * 40, y + Math.sin((q + 150) / 190) * 9, h, R, cols[(r + Math.floor(q / 172) + 3) % 3]); }
                yard(x, 572, '#c8bc58', '#9a9440', R, OCHRE); M.klet(x, 60, G + 4, 1.7, R); M.barrel(x, 350, G + 14, 1.2); M.barrel(x, 402, G + 16, 1.3); M.vines(x, 470, G + 12, 1040, G + 12, 74, R, cols[1]);
                haze(x, 'rgba(255,236,190,0.18)'); dirt(x, R, CLAY); litter(x, R, 40, ['#c84a2c', '#e8a82e', '#f8c84a'], 9, 4); verge(x, R, OCHRE, FALL, '#8a8a38', '#c4b850');
            },
            live(s) { s.sun(870, 214, 1.05); s.clouds(5, 0xfff0dc); s.starlings(12); s.butterflies(4, 440, 980); s.leaves(12); } },

        // the common at Gotalovo, and nothing on it but geese
        gotalovo: { dust: 0xa8c878, sky: x => sky(x, ['#5ab0ec', '#a0d8f4', '#e4f4f4', '#fff6dc'], 67),
            paint(x, R) {
                land(x, R, { ph: 4.4, y1: 446, near: ['#8cd06c', '#a4dc7c', '#7cc460', '#b8e48c'], homes: [[180, 0.9], [230, 0.7], [700, 0.8]], chapel: 270 }); for (const [q, h] of [[640, 250], [700, 280], [764, 240]]) M.poplar(x, q, 556, h, R);
                yard(x, 540, '#a0e06c', '#6abc4c', R, GREEN); M.willow(x, 924, G, 200, R, M.GREENS); M.fruitTree(x, 80, G - 4, 150, R); M.pond(x, 430, 578, 200, 26, R); M.cross(x, 846, G, 1.3);
                haze(x, 'rgba(226,246,240,0.2)');
                // no road here, only trampled grass
                x.fillStyle = grad(x, 0, ROAD - 8, 0, H, '#86cc58', '#a4dc70', '#7cc454'); x.fillRect(0, ROAD - 8, W, H); for (let i = 0; i < 620; i++) { const q = R() * W, y = ROAD + R() * 150, k = 0.7 + (y - ROAD) / 130; curve(x, `M${q} ${y}q1 ${-5 * k} ${R() * 6 - 3} ${-10 * k}`, 1.7, M.pick(R, ['#4a9a3a', '#c4f090', '#5cb040', '#6abc4c'])); } for (let i = 0; i < 46; i++) flower(x, R() * W, ROAD + 6 + R() * 130, 3 + R() * 2, M.pick(R, SPRING), '#ffd43a');
                verge(x, R, GREEN, SPRING, '#4a9a3a', '#8ad458');
            },
            live(s) { s.sun(170, 220, 1); s.clouds(7, 0xffffff); s.swallows(5); s.geese([170, 640, 830]); s.swim(430, 574, 110); s.glints(14, 566, 592, 270, 590); s.butterflies(7, 40, 980); } },

        // Hlebine, where they paint on glass
        hlebine: { dust: 0xd6b482, sky: x => sky(x, ['#3a7ad8', '#74b0ec', '#c0e4f0', '#ffeab0'], 68),
            paint(x, R) {
                land(x, R, { ph: 5.2, near: ['#f0d070', '#8cc868', '#f6e08c', '#e0a468'], homes: [[420, 0.9], [480, 0.8]] }); yard(x, 554, '#8ed05c', '#5aa844', R, GREEN);
                M.wheat(x, 396, G - 6, 280, 76, R); M.house(x, 6, G, 1.6, R, { wall: '#cfe4f8', shutter: '#d8622a', plinth: '#2f62b8', sign: 'GALERIJA', signCol: '#2f62b8' }); M.house(x, 672, G, 1.5, R, { wall: '#ffd9cc', shutter: '#2f8a5a', plinth: '#b02a24' });
                [[430, 0], [520, 1], [610, 2]].forEach(([q, k]) => M.easel(x, q, G + 16, 1.15, k, R)); haze(x, 'rgba(232,242,248,0.2)'); dirt(x, R, EARTH); verge(x, R, GREEN, DAY, '#4a9a3a', '#7cc850');
            },
            live(s) { s.sun(520, 216, 1.2); s.clouds(4, 0xffffff); s.sunflowers([388, 660, 684, 1000]); s.hens(4, 380, 700); s.butterflies(5, 380, 900); s.smoke([672 + 186 * 1.5, G - 150 * 1.5]); } },

        // Drnje on the day of its saint
        drnje: { light: 0xfff4f0, dust: 0xd6b482, sky: x => sky(x, ['#6a7ad0', '#c08ac8', '#f8b0a8', '#ffdca0'], 69),
            paint(x, R) {
                land(x, R, { ph: 0.4, woods: ['#a49cd0', '#d4b0c8', '#7a68a8'], far: ['#a8b888', '#d8c088', '#c0c890', '#e0b078'], homes: [[180, 0.9], [860, 0.9]] }); yard(x, 556, '#a8c860', '#74a048', R, GREEN);
                M.church(x, 390, G, 1.16, R); M.fruitTree(x, 330, G, 130, R); M.house(x, 720, G, 1.42, R, { wall: '#ffe49a', shutter: '#2f62b8', plinth: '#d8622a' }); M.poplar(x, 40, G - 10, 270, R);
                haze(x, 'rgba(255,214,200,0.2)'); M.stall(x, 70, ROAD + 6, 150, '#3a9a48', 'kobase'); M.stall(x, 700, ROAD + 6, 150, '#e8a030', 'srca'); M.bench(x, 240, ROAD + 2); dirt(x, R, EARTH);
                for (let k = 0; k < 50; k++) flower(x, R() * W, ROAD + 16 + R() * 116, 3 + R() * 2, M.pick(R, ['#f07ab0', '#fffaf0', '#e8303a']), '#ffd43a'); verge(x, R, GREEN, DAY, '#5a943a', '#9cc458');
            },
            live(s) { s.sun(250, 236, 1, true); s.clouds(5, 0xffd0d0); s.pigeons(5, 260, 700); s.lanterns([[60, 430], [230, 446], [380, 420], [690, 424], [850, 444], [1000, 426]]); s.confetti(12); } },

        // the Old Town of Đurđevac at midnight
        djurdjevac: { light: 0xc8c4f4, dust: 0x8a88b8, sky(x) { sky(x, ['#0a0a2c', '#1c1a54', '#4a2c70', '#8a3a6c'], 92, 0.03); M.stars(x, W, 420); },
            paint(x, R) {
                M.woods(x, M.ridge(440, [[18, 190], [8, 70]]), W, H, '#2c2c64', '#4a3c78', '#16163c', R); const f = M.ridge(500, [[10, 240], [4, 80]], 1); x.fillStyle = grad(x, 0, 490, 0, G, '#2c4a54', '#1c3040'); x.fill(M.under(f, W, G)); M.crest(x, f, W, 1.8);
                x.save(); x.translate(270, 566); M.castle(x, 0, 0, 1.5, R); x.restore(); yard(x, 562, '#2f5a50', '#1c3c40', R, DUSK);
                haze(x, 'rgba(30,24,84,0.3)'); x.save(); x.globalCompositeOperation = 'lighter'; for (const [a, b] of [[270 + 149 * 1.5, 566 - 172 * 1.5], [270 + 76 * 1.5, 480], [270 + 168 * 1.5, 480], [270 + 260 * 1.5, 480]]) glow(x, a, b, 46, 'rgba(255,170,60,0.5)', 'rgba(255,140,40,0)'); x.restore();
                for (const [q, h] of [[100, 330], [930, 360]]) M.bareTree(x, q, G + 8, h, R, { ink: '#0e0a20', bark: '#4a3c60', shine: '#7a6c98', night: true }); M.cross(x, 214, G + 6, 1.3); fences(x, [[760, 100]]); dirt(x, R, NIGHT); verge(x, R, DUSK, null, '#1c3c3c', '#2f5a50');
            },
            live(s) { s.moon(800, 224, 1.15); s.twinkle(16); s.crows([[70, 392], [150, 430], [880, 380], [968, 420], [790, 556]]); s.bats(6); s.mist(5); s.fireflies(16); } },
    };
    return { ALL, G, ROAD };
})();

// Builds a place in a scene and keeps it moving.
class Scenery {
    constructor(scene, name) {
        const { rng } = Brush, place = Places.ALL[name], tex = scene.textures;
        this.scene = scene; this.light = place.light || 0xffffff; this.dust = place.dust;
        this.t = 0; this.moves = []; this.R = rng(77);
        // a place is the biggest thing in memory, so there is only ever one
        if (Scenery.painted !== name) for (const k of ['bg/nebo', 'bg/selo']) if (tex.exists(k)) tex.remove(k);
        Scenery.painted = name;
        this.pictures();
        this.image('nebo', W, H, x => place.sky(x)); this.put('nebo', 0, 0, { depth: -1000, ox: 0, oy: 0 });
        this.image('selo', W, H, x => place.paint(x, rng(1970))); this.put('selo', 0, 0, { depth: -900, ox: 0, oy: 0 });
        place.live(this); this.update(0);
    }
    image(key, w, h, draw) { Brush.image(this.scene, 'bg/' + key, w, h, draw); }
    sheet(key, n, w, h, draw) { Brush.sheet(this.scene, 'bg/' + key, n, w, h, draw); }
    put(key, x, y, { depth = -850, ox = 0.5, oy = 1, s = 1, frame } = {}) {
        const o = this.scene.add.image(x, y, 'bg/' + key, frame).setOrigin(ox, oy).setScale(s / K).setDepth(depth);
        o.size = k => o.setScale(k / K);
        return o;
    }
    each(fn) { this.moves.push(fn); }
    update(ms) { this.t += ms / 1000; for (const m of this.moves) m(this.t); }

    pictures() {
        const { glow, ovalPath, leaf, starPath, paint } = Brush, M = Motifs;
        this.image('dim', 32, 32, x => glow(x, 16, 16, 15, 'rgba(255,255,255,0.85)'));
        this.image('zar', 64, 64, x => glow(x, 32, 32, 31, 'rgba(255,190,80,0.8)', 'rgba(255,140,40,0)'));
        for (let i = 0; i < 4; i++) this.image('oblak' + i, 200 + i * 20, 108 + (i % 3) * 14, (x, w, h) => M.cloud(x, w, h, 7 + i * 5));
        this.sheet('guska', 4, 52, 48, (x, i) => { x.translate(1, 2); M.goose(x, i); });
        this.sheet('leptir', 4, 24, 20, (x, i) => { x.translate(1, 0); M.butterfly(x, i); });
        this.sheet('lasta', 4, 36, 24, (x, i) => { x.translate(1, 1); M.swallow(x, i); });
        ['#fffaf0', '#d8843c', '#5a5468', '#a8b0c8'].forEach((c, k) => this.sheet('kokos' + k, 3, 46, 38, (x, i) => { x.translate(2, 2); M.hen(x, i, c); }));
        this.image('pahulja', 12, 12, x => { glow(x, 6, 6, 5.6, '#ffffff'); glow(x, 6, 6, 3.4, '#ffffff'); });
        this.sheet('list', 4, 18, 10, (x, i) => leaf(x, 1.5, 5, 15, 4.2, 0, M.AUTUMN[i], 1));
        this.sheet('papiric', 4, 8, 6, (x, i) => { x.fillStyle = ['#e63a30', '#f6c42c', '#3a72cc', '#48a848'][i]; x.fillRect(1, 1, 6, 4); });
        this.image('iskra', 40, 10, x => { glow(x, 20, 5, 5, 'rgba(255,250,220,0.9)'); paint(x, ovalPath(20, 5, 18, 1.5), 'rgba(255,250,214,0.95)', 0); });
        this.image('zvijezda', 32, 32, x => { glow(x, 16, 16, 15, 'rgba(255,240,180,0.8)', 'rgba(255,240,180,0)'); paint(x, starPath(16, 16, 14, 4, 0.16), '#fffdf0', 0); });
        this.image('krijesnica', 24, 24, x => { glow(x, 12, 12, 11, 'rgba(208,255,96,0.7)', 'rgba(208,255,96,0)'); paint(x, ovalPath(12, 12, 2, 2), '#f8ffd0', 0); });
    }

    // ---- what moves -------------------------------------------------------------------------------------
    sun(x, y, s, low) {
        const depth = -995;
        this.image('sjaj', 440, 440, c => Brush.glow(c, 220, 220, 220, 'rgba(255,236,150,0.75)', 'rgba(255,220,120,0)'));
        this.image('zrake', 200, 200, Motifs.rays); this.image('sunce', 124, 124, Motifs.sun);
        const at = { depth, oy: 0.5, s }, shine = this.put('sjaj', x, y, at), rays = this.put('zrake', x, y, at), disc = this.put('sunce', x, y, at);
        if (low) for (const o of [rays, disc]) o.setTint(0xffc0a0);
        this.each(t => { rays.rotation = t * 0.09; rays.size(s * (1 + Math.sin(t * 1.6) * 0.025)); shine.setAlpha(0.8 + Math.sin(t * 1.6) * 0.1); });
    }
    moon(x, y, s) { this.image('mjesec', 220, 220, Motifs.moon); const m = this.put('mjesec', x, y, { depth: -995, oy: 0.5, s }); this.each(t => { m.angle = Math.sin(t * 0.4) * 2; }); }
    twinkle(n) { for (let i = 0; i < n; i++) { const s = this.put('zvijezda', this.R() * W, 120 + this.R() * 260, { depth: -996, oy: 0.5 }), k = 0.4 + this.R() * 0.6, r = 1 + this.R() * 2, p = this.R() * 6; this.each(t => { const v = 0.5 + 0.5 * Math.sin(t * r + p); s.setAlpha(v).size(k * (0.7 + v * 0.4)); }); } }
    clouds(n, tint) {
        for (let i = 0; i < n; i++) {
            const far = i % 2, c = this.put('oblak' + i % 4, 0, 0, { depth: far ? -990 : -985, oy: 0.5, s: far ? 0.6 : 1 }).setTint(tint).setAlpha(far ? 0.8 : 1), a = i * 1500 / n + this.R() * 90, y = 150 + this.R() * 180, v = far ? 5 : 10;
            this.each(t => c.setPosition((a + t * v) % 1500 - 170, y));
        }
    }
    flock(n, s, tint, at) { for (let i = 0; i < n; i++) { const b = this.put('lasta', 0, 0, { depth: -980, frame: 0, oy: 0.5, s }).setTint(tint); this.each(t => { b.setFrame(Math.floor(t * 9 + i) % 4); b.setPosition(...at(t, i)); }); } }
    swallows(n) { this.flock(n, 0.95, 0xffffff, (t, i) => [(i * 40 + t * 44) % 1500 - 100, 190 + (i % 3) * 26 + Math.sin(t * 1.4 + i * 1.3) * 12]); }
    starlings(n) { this.flock(n, 0.6, 0x9a90b0, (t, i) => [(i * 21 + t * 60) % 1700 - 100, 300 + Math.sin(t * 0.7) * 40 + Math.sin(i * 2.1 + t * 2) * 30]); }
    wedge() { this.flock(9, 0.75, 0x8a6a8a, (t, i) => { const r = Math.ceil(i / 2); return [(t * 26 + 500 - r * 26) % 1400 - 60, 210 + (i % 2 ? r : -r) * 11 + Math.sin(t + i) * 3]; }); }
    bats(n) { this.flock(n, 0.9, 0x6a4a8a, (t, i) => [(i * 230 + t * 70 * (i % 2 ? 1 : 0.8)) % 1300 - 120, 240 + i * 22 + Math.sin(t * 3 + i * 2) * 34]); }
    smoke(...pots) {
        for (const [x, y] of pots) for (let i = 0; i < 6; i++) {
            const p = this.put('dim', x, y, { depth: -905, oy: 0.5 });
            this.each(t => { const k = (t * 0.15 + i / 6) % 1; p.setPosition(x + Math.sin(k * 5 + i) * 8 * k + k * 30, y - k * 120).setAlpha((1 - k) * Math.min(1, k * 6) * 0.75); p.size(0.6 + k * 1.8); });
        }
    }
    hens(n, a, b) {
        for (let i = 0; i < n; i++) {
            const h = this.put('kokos' + (i * 2) % 3, 0, 0, { frame: 0, depth: -800, s: 1.1 }), x = a + (i + this.R() * 0.7) * (b - a) / n, y = Places.ROAD + 14 + this.R() * 14, p = this.R() * 9;
            this.each(t => { const u = t * 0.5 + p, step = Math.floor(u), k = u - step; h.setPosition(x + Math.sin(step * 2.3) * 16, y).setFrame(k > 0.5 ? 1 + Math.floor(t * 7) % 2 : 0).setFlipX(Math.sin(step * 1.7) < 0); });
        }
    }
    pigeons(n, a, b) { for (let i = 0; i < n; i++) { const h = this.put('kokos3', 0, 0, { frame: 0, depth: -800, s: 0.75 }), x = a + (i + this.R() * 0.6) * (b - a) / n, p = this.R() * 9; this.each(t => { h.setPosition(x + Math.sin(t * 0.25 + p) * 46, Places.ROAD + 16 + (i % 3) * 6).setFrame(Math.floor(t * 5 + p) % 6 < 3 ? Math.floor(t * 5 + p) % 3 : 0).setFlipX(Math.cos(t * 0.25 + p) < 0); }); } }
    geese(list) {
        for (const x of list) for (let i = 0; i < 3; i++) {
            const g = this.put('guska', 0, 0, { frame: 0, depth: -800, s: 1.15 + i * 0.12 });
            this.each(t => { const a = t * 0.13 + i * 0.22 + x; g.setPosition(x + Math.sin(a) * 100 - i * 8, Places.ROAD + 14 + i * 7).setFrame(Math.floor(t * 6 + i) % 4).setFlipX(Math.cos(a) < 0); });
        }
    }
    // geese on the pond, seen from the waterline up
    swim(x, y, r) { for (let i = 0; i < 4; i++) { const g = this.put('guska', 0, 0, { frame: 0, depth: -845, s: 0.8 }); g.setCrop(0, 0, 52 * K, 37 * K); this.each(t => { const a = t * 0.16 + i * 1.6; g.setPosition(x + Math.sin(a) * r, y + 12 + Math.cos(a) * 8 + Math.sin(t * 1.6 + i) * 1.2).setFlipX(Math.cos(a) < 0); }); } }
    butterflies(n, a, b) { for (let i = 0; i < n; i++) { const f = this.put('leptir', 0, 0, { frame: 0, depth: -790, oy: 0.5 }), x = a + (i + 0.5) * (b - a) / n; this.each(t => f.setFrame(Math.floor(t * 12 + i) % 4).setPosition(x + Math.sin(t * 0.7 + i * 2) * 60, Places.G - 40 + Math.sin(t * 1.9 + i * 2) * 26)); } }
    glints(n, y0, y1, x0 = 0, x1 = W) { for (let i = 0; i < n; i++) { const g = this.put('iskra', x0 + this.R() * (x1 - x0), y0 + this.R() * (y1 - y0), { depth: -848, oy: 0.5 }), p = this.R() * 9, r = 0.8 + this.R(); this.each(t => g.setAlpha(Math.max(0, Math.sin(t * r + p)))); } }
    ferry(x, y, r) { this.image('skela', 162, 60, Motifs.ferry); const f = this.put('skela', 0, 0, { depth: -848, s: 1.05, oy: 0.95 }); this.each(t => f.setPosition(x + Math.sin(t * 0.07) * r, y + Math.sin(t * 1.4) * 1.5)); }
    sunflowers(list) { for (let i = 0; i < 3; i++) this.image('suncokret' + i, 48, 104, x => { x.translate(24, 102); Motifs.sunflower(x, 60 + i * 11); }); list.forEach((q, i) => { const o = this.put('suncokret' + i % 3, q, Places.ROAD + 2, { s: 1.4 }); this.each(t => { o.angle = Math.sin(t * 1.2 + i * 0.9) * 3.4; }); }); }
    fire(x, y, s) {
        this.sheet('plamen', 3, 100, 108, Motifs.flame); const f = this.put('plamen', x, y, { s, frame: 0 }), g = this.put('zar', x, y - 40, { oy: 0.5, s: 6, depth: -849 });
        this.each(t => { const i = Math.floor(t * 9) % 4; f.setFrame([0, 1, 0, 2][i]).setFlipX(Math.floor(t * 4) % 2 > 0); f.scaleY = s / K * (1 + Math.sin(t * 13) * 0.06); g.setAlpha(0.6 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.08); }); this.sparks(x, y - 60);
    }
    ember(x, y, s) { const g = this.put('zar', x, y, { oy: 0.5, s, depth: -840 }); this.each(t => g.setAlpha(0.5 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.08)); }
    sparks(x, y) { for (let i = 0; i < 12; i++) { const g = this.put('zar', x, y, { oy: 0.5, s: 0.16, depth: -839 }), p = this.R(), w = this.R() * 60 - 30; this.each(t => { const k = (t * 0.5 + p) % 1; g.setPosition(x + w * k + Math.sin(k * 9 + i) * 8, y - k * 170).setAlpha(1 - k); }); } }
    // paper lanterns on a string over the fair
    lanterns(list) {
        const { INK, solid, ovalPath, boxPath, line } = Brush, g = this.scene.add.graphics().setDepth(-846); g.lineStyle(1.6, 0x2a1a14); g.beginPath(); list.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(-10, q[1] - 16)); g.lineTo(W + 10, list[0][1] - 20); g.strokePath();
        ['#e8303a', '#f6c42c', '#4a80e0'].forEach((c, i) => this.image('lampion' + i, 34, 46, x => { line(x, [[17, 0], [17, 8]], 1.6, INK); solid(x, ovalPath(17, 25, 14, 15), c, 1.7, 3, 0.2, 0.4); for (const q of [-6, 0, 6]) { x.beginPath(); x.ellipse(17, 25, Math.abs(q) + 1, 15, 0, 0, 7); x.lineWidth = 0.7; x.strokeStyle = 'rgba(60,20,20,0.4)'; x.stroke(); } for (const y of [8, 38]) solid(x, boxPath(11, y, 12, 4, 1), '#f0b830', 1.2, 0.8); }));
        list.forEach(([x, y], i) => { const g2 = this.put('zar', x, y + 24, { oy: 0.5, s: 1.5, depth: -846 }), o = this.put('lampion' + i % 3, x, y - 2, { oy: 0, depth: -845 }); this.each(t => { o.angle = Math.sin(t * 1.3 + i) * 6; g2.setAlpha(0.6 + Math.sin(t * 3 + i) * 0.12); }); });
    }
    crows(list) { this.image('vrana', 36, 28, Motifs.crow); list.forEach(([x, y], i) => { const c = this.put('vrana', x, y, { s: 1.1, depth: -845 }).setFlipX(i % 2 > 0).setTint(0xb0a8d8); this.each(t => { const k = (t * 0.35 + i * 0.37) % 1; c.y = y - (k < 0.08 ? Math.sin(k / 0.08 * Math.PI) * 9 : 0); }); }); }
    mist(n) { for (let i = 0; i < n; i++) { const m = this.put('dim', 0, 0, { oy: 0.5, depth: i % 2 ? -844 : -780 }).setTint(0xa8a0e0), a = i * 320, y = Places.ROAD - 6 + (i % 3) * 14; m.setScale(15 / K, 2.4 / K); this.each(t => m.setPosition((a + t * (8 + i * 2)) % 1700 - 340, y).setAlpha(0.3 + Math.sin(t * 0.5 + i) * 0.1)); } }
    fireflies(n) { for (let i = 0; i < n; i++) { const f = this.put('krijesnica', 0, 0, { oy: 0.5, depth: i % 4 ? -770 : 40 }), a = this.R() * W, b = 520 + this.R() * 190, p = this.R() * 6; this.each(t => f.setPosition(a + Math.sin(t * 0.5 + p) * 46, b + Math.sin(t * 0.8 + p * 2) * 24).setAlpha(Math.max(0, Math.sin(t * 1.5 + p)))); } }
    // things that drift down past the camera, some behind the fighters and some in front of them
    fall(n, make, fly) {
        for (let i = 0; i < n; i++) {
            const near = i % 4 === 0, k = near ? 1.25 : 0.55 + this.R() * 0.4, o = make(i, near).setDepth(near ? 40 : -780), a = this.R() * 1100, b = this.R() * 800, p = this.R() * 9, wrap = (v, m) => ((v % m) + m) % m;
            this.each(t => { const q = fly(t, p, k); o.setPosition(wrap(a + q[0], 1100) - 38, wrap(b + q[1], 800) - 20); });
        }
    }
    snow(n) { this.fall(n, (i, near) => this.put('pahulja', 0, 0, { oy: 0.5, s: near ? 1.2 : 0.5 + this.R() * 0.4 }).setAlpha(near ? 0.85 : 0.9), (t, p, k) => [Math.sin(t * 0.8 + p) * 24 - t * 14 * k, t * 62 * k]); }
    leaves(n) { this.fall(n, i => { const o = this.put('list', 0, 0, { oy: 0.5, frame: i % 4, s: 1.2 }); this.each(t => { o.rotation = Math.sin(t * 1.7 + i) * 1.5 + i; o.scaleY = o.scaleX * (0.3 + Math.abs(Math.sin(t * 2.3 + i)) * 0.7); }); return o; }, (t, p, k) => [Math.sin(t * 1.1 + p) * 50 - t * 30 * k, t * 46 * k]); }
    chaff(n) { this.fall(n, i => { const o = this.put('list', 0, 0, { oy: 0.5, frame: 3, s: 0.6 }); this.each(t => { o.rotation = t * 2 + i; }); return o; }, (t, p, k) => [t * 40 * k + Math.sin(t + p) * 30, t * 20 * k + Math.sin(t * 1.7 + p) * 24]); }
    confetti(n) { this.fall(n, i => { const o = this.put('papiric', 0, 0, { oy: 0.5, frame: i % 4 }); this.each(t => { o.rotation = t * (1 + i % 3) + i; o.scaleY = o.scaleX * Math.sin(t * 5 + i); }); return o; }, (t, p, k) => [Math.sin(t * 1.3 + p) * 30 - t * 10 * k, t * 40 * k]); }
}
