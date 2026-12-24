// The six worlds behind the levels: a sky that stands still, layers of land that slide by more
// slowly than the ground, each painted once along the whole level, and whatever moves in them. All
// of it is only to look at: the rules never ask, and chance comes from generators of its own.
const Worlds = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, limb, STRIP } = Brush;
    const M = Motifs, pick = M.pick;
    const G = 634; // where the houses of the nearest layer stand; the ground Dudek runs on begins at 672
    const wrap = (v, n) => ((v % n) + n) % n;

    function sky(x, cols, seed, low = 560) {
        x.fillStyle = grad(x, 0, 0, 0, low, ...cols); x.fillRect(0, 0, VW, VH);
        const R = rng(seed); // long brush marks, so that it looks painted and not poured
        for (let i = 0; i < 170; i++) {
            const a = R() * VW * 1.2 - 100, b = R() * low, l = 90 + R() * 260;
            curve(x, `M${a} ${b}q${l * 0.5} ${R() * 14 - 7} ${l} ${R() * 8 - 4}`, 3 + R() * 9, R() < 0.6 ? 'rgba(255,250,232,0.05)' : 'rgba(40,50,120,0.035)');
        }
    }
    function tufts(x, W, y, h, greens, bloom, R) {
        for (let q = -4; q < W + 4; q += 4) { const l = h * (0.5 + R() * 0.6); curve(x, `M${q} ${y + R() * 4}q${R() * 2 - 1} ${-l * 0.6} ${R() * 7 - 3.5} ${-l}`, 1.7, pick(R, greens)); }
        for (let q = 6; q < W; q += 20 + R() * 40) { const l = h * (0.5 + R() * 0.7); line(x, [[q, y], [q, y - l]], 1.3, greens[0]); flower(x, q, y - l, 3 + R() * 1.6, pick(R, bloom), '#ffd43a'); }
    }
    function yard(x, W, H, y, top, low, R, greens) {
        const f = q => y + Math.sin(q / 70) * 4 + Math.sin(q / 23) * 1.5;
        x.fillStyle = grad(x, 0, y, 0, H, top, low); x.fill(M.under(f, W, H)); M.crest(x, f, W, 2);
        for (let i = 0; i < W / 5; i++) { const q = R() * W, b = f(q) + 5 + R() * (H - y); curve(x, `M${q} ${b}q1 -4 ${R() * 4 - 2} -8`, 1.5, pick(R, greens)); }
    }
    // pushes a layer back into the air, so that what one can stand on or run into stands out from it
    function haze(x, W, H, col) { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, W, H); x.restore(); }
    const GREEN = ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'], OCHRE = ['#6a7a30', '#a8a044', '#8a8c38', '#d0c060'];
    const DAY = ['#fffaf0', '#f0382e', '#ffd43a', '#4a80e0', '#f07ab0'], DUSK = ['#f8a06a', '#f07a8a', '#ffd84a', '#fff0d0'];

    // Every layer: f how fast it slides (1 = with the ground), y and h where it is, paint(x, W, H, R).
    // ---------------------------------------------------------------------------------------- the village
    const HOUSE = 1.26; // how large the houses are
    // what stands along the street, in order: [what, x, which one]
    function street(W) {
        const list = [];
        for (let q = 40, n = 0; q < W - 120; n++) {
            const k = n % 5;
            if (n === 3) { list.push(['church', q + 20, n]); q += 290; }
            else if (k === 1 || k === 3) { list.push(['orchard', q + 60, n]); if (k === 1) list.push(['well', q + 280, n]); q += k === 1 ? 390 : 260; }
            else { list.push(['house', q + 14, n]); q += 330; }
            if (k === 2) { list.push(['corn', q, n]); q += 180; } else if (k === 4) { list.push(['cross', q + 26, n]); q += 70; }
        }
        return list;
    }
    const every = (from, step, W) => { const at = []; for (let a = from; a < W; a += step) at.push(a); return at; };
    const pillars = W => every(90, 400, W), columns = W => every(0, 440, W), CANDLE = 56, TORCHES = [98, 402];
    const village = {
        sky: x => sky(x, ['#4a9ee0', '#86c4ec', '#d0ebf2', '#fdf0c8'], 61),
        layers: [
            { f: 0.1, y: 330, h: 230, paint(x, W, H, R) {
                M.woods(x, M.ridge(62, [[20, 210], [8, 77]]), W, H, '#a8c8e4', '#c8dcea', '#7a96b8', R);
                const f = M.ridge(116, [[22, 260], [7, 90]], 2); M.patchwork(x, f, W, H, ['#8cc496', '#cfdc8c', '#a6d08c', '#e8d888', '#78b492', '#b8d87c'], R, 11, '#5a7a5a');
                for (let q = 10; q < W; q += 34 + R() * 26) M.lollipop(x, q, f(q), 6 + R() * 4, R, ['#2c6a4c', '#468a58', '#6cae68', '#98cc7c'], 1.3);
                for (let q = 300; q < W; q += 620) { M.chapel(x, q, f(q) + 3, 0.8); for (const [d, s] of [[60, 0.8], [104, 0.65], [-70, 0.7]]) M.cottage(x, q + d, f(q + d) + 3, s); }
            } },
            { f: 0.28, y: 430, h: 240, paint(x, W, H, R) {
                const f = M.ridge(70, [[22, 300], [7, 110]], 0.8); M.patchwork(x, f, W, H, ['#7cbc60', '#f0d070', '#a4d46c', '#e0a468', '#8cc868', '#f0e08c', '#74b46c'], R, 14);
                for (let q = 30; q < W; q += 90 + R() * 80) M.lollipop(x, q, f(q), 11 + R() * 7, R, M.GREENS, 1.7);
                for (let q = 200; q < W; q += 480 + R() * 130) { M.cottage(x, q, f(q) + 6, 1.5); M.haystack(x, q + 66, f(q + 66) + 6, 0.36); M.cottage(x, q + 120, f(q + 120) + 6, 1.2); }
                haze(x, W, H, 'rgba(226,240,246,0.2)');
            } },
            { f: 0.5, y: 230, h: 538, paint(x, W, H, R) {
                const g = G - 230, looks = [{}, { wall: '#ffe49a', shutter: '#b0482c', plinth: '#a8683a' }, { wall: '#dcefe6', shutter: '#3a72b8', plinth: '#6a8a7a' }, { wall: '#fbe2d4', shutter: '#7a5a9a', plinth: '#8a6aa0' }];
                const trees = []; for (let q = 330; q < W; q += 420 + R() * 200) trees.push(q);
                for (const q of trees) M.poplar(x, q, g - 6, 210 + R() * 60, R);
                yard(x, W, H, g - 22, '#8ed05c', '#4a9a3a', R, GREEN);
                // a street of houses with orchards, wells and corn between them, and one church
                for (const [what, q, n] of street(W)) {
                    if (what === 'house') M.house(x, q, g, HOUSE, R, { ...looks[n % 4], stork: n % 2 === 0 });
                    if (what === 'church') M.church(x, q, g, 0.98, R);
                    if (what === 'orchard') { M.fruitTree(x, q, g - 2, 104 + R() * 24, R); M.haystack(x, q + 110, g + 2, 0.95); }
                    if (what === 'well') M.well(x, q, g, 1.05);
                    if (what === 'corn') M.corn(x, q, g + 4, 150, R);
                    if (what === 'cross') M.cross(x, q, g + 2, 1.1);
                }
                tufts(x, W, g + 12, 16, GREEN, DAY, R);
                haze(x, W, H, 'rgba(222,238,248,0.3)');
            } },
        ],
        live(s, o) {
            s.sun(...(o.sun || [196, 150, 1]));
            s.clouds(6, 0xffffff); s.swallows(5);
            // storks nest on the other chimneys
            for (const [what, q, n] of street(s.width(0.5))) if (what === 'house' && n % 2) s.smoke(q + 186.5 * HOUSE, G - 146 * HOUSE, 0.5);
            s.butterflies(7);
        },
    };

    // ---------------------------------------------------------------------------------------- the wine cellar
    function vault(x, a, y, w, h, R, cols, fill) {
        const p = M.archPath(a, y, w, h);
        fill(p);
        const n = Math.round(w / 13), r = w / 2, cx = a + r, cy = y - h + r;
        for (let i = 0; i < n; i++) { // the ring of bricks round it
            const t = Math.PI + (i + 0.5) / n * Math.PI; x.save(); x.translate(cx + Math.cos(t) * (r + 8), cy + Math.sin(t) * (r + 8)); x.rotate(t);
            solid(x, boxPath(-9, -Math.PI * r / n / 2 - 1, 18, Math.PI * r / n + 1, 2), pick(R, cols), 1.5, 1.8); x.restore();
        }
        for (let b = cy; b < y; b += 15) for (const s of [a - 17, a + w - 1]) solid(x, boxPath(s, b, 18, 14, 2), pick(R, cols), 1.5, 1.8);
    }
    function masonry(x, a, b, w, h, bw, bh, cols, R) {
        for (let r = 0, y = b; y < b + h; y += bh, r++) for (let q = a - (r % 2) * bw / 2; q < a + w; q += bw) paint(x, boxPath(q + 1, y + 1, bw - 2, bh - 2, 3), shade(pick(R, cols), 0.92 + R() * 0.16), 1.1, 'rgba(24,12,18,0.7)');
    }
    function cask(x, a, b, r) {
        solid(x, ovalPath(a, b, r, r), '#9a5c30', 2.4, 4); x.save(); x.clip(ovalPath(a, b, r * 0.8, r * 0.8));
        x.fillStyle = '#b87440'; x.fillRect(a - r, b - r, r * 2, r * 2); for (let i = -4; i < 5; i++) line(x, [[a + i * r * 0.2, b - r], [a + i * r * 0.2, b + r]], 1.5, 'rgba(70,30,12,0.6)');
        solid(x, boxPath(a - r, b - r * 0.12, r * 2, r * 0.24), '#a4622e', 1.4, 1.2); x.restore();
        x.beginPath(); x.arc(a, b, r * 0.88, 0, TAU); x.lineWidth = r * 0.1; x.strokeStyle = '#6a6070'; x.stroke();
        x.beginPath(); x.arc(a, b, r * 0.8, 0, TAU); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke();
        for (const [u, v] of [[-0.12, -0.42], [0.12, -0.42], [0, -0.24]]) solid(x, ovalPath(a + u * r, b + v * r, r * 0.12, r * 0.12), '#8a4aa8', 1.1, 1); leaf(x, a + 0.05 * r, b - 0.56 * r, r * 0.4, r * 0.14, -0.4, '#6cb84c', 1);
        solid(x, boxPath(a - 4, b + r * 0.42, 8, 13, 2), '#f0b830', 1.4, 1);
    }
    function hanging(x, a, b, kind) {
        // a string of paprika, garlic or sausages from the beam
        line(x, [[a, b], [a, b + 18]], 2.4, INK); line(x, [[a, b], [a, b + 18]], 1.1, '#e8dca8');
        if (kind === 0) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) leaf(x, a, b + 18 + i * 9, 17, 5.4, s > 0 ? 0.9 : 2.24, i % 3 ? '#dc2a20' : '#f0522a', 1.1);
        if (kind === 1) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const u = a + s * 7, v = b + 24 + i * 12; solid(x, P(`M${u} ${v - 8}Q${u + 9} ${v} ${u + 5} ${v + 6}Q${u} ${v + 9} ${u - 5} ${v + 6}Q${u - 9} ${v} ${u} ${v - 8}Z`), '#fbf4e2', 1.3, 1.8); curve(x, `M${u} ${v - 6}q2 6 0 12`, 0.8, 'rgba(150,110,140,0.7)'); }
        if (kind === 2) for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(a, b + 38 + i * 27, 13, 17, 0, 0, TAU); for (const [w, c] of [[11, INK], [7.4, '#b84428']]) { x.lineWidth = w; x.strokeStyle = c; x.stroke(); } x.beginPath(); x.ellipse(a - 1.6, b + 37 + i * 27, 13, 17, 0, 2.4, 4.4); x.lineWidth = 1.8; x.strokeStyle = 'rgba(255,210,180,0.7)'; x.stroke(); }
    }
    const BRICKS = ['#7a4636', '#8a5240', '#6a3c30', '#94604a'];
    const cellar = {
        sky: x => { x.fillStyle = grad(x, 0, 0, 0, VH, '#2a1a1c', '#3a2422', '#241618'); x.fillRect(0, 0, VW, VH); },
        layers: [
            { f: 0.16, y: 0, h: 768, paint(x, W, H, R) {
                masonry(x, 0, 0, W, H, 54, 21, ['#5a3630', '#64403a', '#50302c'], R);
                for (let a = 40, n = 0; a < W; a += 270, n++) vault(x, a, 690, 200, 470, R, ['#7a4a3c', '#865444', '#6c4034'], p => {
                    paint(x, p, grad(x, 0, 220, 0, 690, '#1c1016', '#382024', '#4a2c26'), 2.4);
                    x.save(); x.clip(p); glow(x, a + 100, 420, 190, 'rgba(255,170,80,0.32)', 'rgba(255,140,60,0)');
                    if (n % 2) { cask(x, a + 52, 640, 44); cask(x, a + 146, 640, 44); cask(x, a + 99, 562, 44); } else cask(x, a + 100, 588, 92);
                    x.restore();
                });
                haze(x, W, H, 'rgba(44,24,34,0.4)');
            } },
            { f: 0.5, y: 0, h: 768, paint(x, W, H, R) {
                solid(x, boxPath(-10, 98, W + 20, 22), '#6e4430', 2.4, 4); for (let i = 0; i < W / 40; i++) curve(x, `M${R() * W} ${103 + R() * 12}q14 -2 30 0`, 1.4, 'rgba(30,14,12,0.5)');
                for (const [n, a] of pillars(W).entries()) {
                    // a pillar with a candle on a bracket either side
                    solid(x, boxPath(a - 30, 116, 60, 600), BRICKS[0], 2.4, 5); x.save(); x.clip(boxPath(a - 30, 116, 60, 600)); masonry(x, a - 30, 116, 60, 600, 30, 15, BRICKS, R); x.fillStyle = grad(x, a - 30, 0, a + 30, 0, 'rgba(255,200,130,0.16)', 'rgba(20,8,20,0.42)'); x.fillRect(a - 30, 116, 60, 600); x.restore(); paint(x, boxPath(a - 30, 116, 60, 600), null, 2.4);
                    for (const [y, h] of [[116, 20], [650, 24]]) solid(x, boxPath(a - 40, y, 80, h, 3), '#b09078', 2.2, 3);
                    for (const s of [-1, 1]) { const c = a + s * CANDLE; curve(x, `M${a + s * 30} 372Q${a + s * 34} 392 ${c} 390`, 6, INK); curve(x, `M${a + s * 30} 372Q${a + s * 34} 392 ${c} 390`, 3, '#8a849c'); solid(x, boxPath(c - 13, 384, 26, 6, 3), '#8a849c', 1.6, 1.2); solid(x, boxPath(c - 5, 356, 10, 29, 2), '#fff4d8', 1.7, 1.8); }
                    const m = a + 200; // between the pillars, in turn: a rack of bottles, shelves of jars, the old press
                    for (const [d, k] of [[-108, n], [-74, n + 1], [80, n + 2], [112, n]]) hanging(x, m + d, 120, k % 3);
                    if (n % 3 === 0) { solid(x, boxPath(m - 80, 470, 160, 190, 3), '#7a4a30', 2.2, 3); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const u = m - 58 + c * 39, v = 495 + r * 46; solid(x, ovalPath(u, v, 15, 15), '#2c1a20', 1.7, 0); solid(x, ovalPath(u, v, 10.5, 10.5), ['#3e7a4a', '#4a8a5a', '#6a3050'][(r + c * 2) % 3], 1.4, 2); oval(x, u, v, 4.4, 4.4, '#d8b888', 1); oval(x, u - 4, v - 4, 2, 1.3, 'rgba(255,255,255,0.6)', 0); } }
                    else if (n % 3 === 1) for (const y of [470, 560, 648]) { solid(x, boxPath(m - 88, y, 176, 9, 2), '#8a5636', 2, 1.8); for (let i = 0; i < 6; i++) { const u = m - 80 + i * 28, col = ['#d8402a', '#f0a824', '#8a3a7a', '#5a9a3c', '#e87a2a'][(i + y) % 5]; solid(x, boxPath(u, y - 33, 21, 33, 5), col, 1.7, 2.4, 0.26, 0.5); solid(x, P(`M${u - 2} ${y - 30}Q${u + 10} ${y - 44} ${u + 23} ${y - 30}Q${u + 10} ${y - 26} ${u - 2} ${y - 30}Z`), i % 2 ? '#fff6e4' : '#e02c26', 1.4, 1); } }
                    else { // the press
                        for (const s of [-1, 1]) solid(x, boxPath(m + s * 66 - 9, 430, 18, 232, 2), '#8a5636', 2.2, 2.4); solid(x, boxPath(m - 90, 420, 180, 26, 3), '#a4683e', 2.2, 2.6); solid(x, boxPath(m - 84, 636, 168, 26, 3), '#a4683e', 2.2, 2.6);
                        solid(x, boxPath(m - 7, 380, 14, 160), '#8a849c', 2, 2); for (let i = 0; i < 9; i++) line(x, [[m - 7, 392 + i * 15], [m + 7, 385 + i * 15]], 1.5, INK); limb(x, [[m - 60, 386], [m + 60, 386]], [7, 7], '#a4683e', 1.8);
                        solid(x, boxPath(m - 52, 540, 104, 96, 3), '#b87440', 2.2, 3); for (let i = 1; i < 8; i++) line(x, [[m - 52 + i * 13, 540], [m - 52 + i * 13, 636]], 3, 'rgba(50,20,14,0.75)'); for (const y of [556, 612]) solid(x, boxPath(m - 55, y, 110, 7, 2), '#6a6478', 1.6, 1.2);
                    }
                }
                haze(x, W, H, 'rgba(54,28,34,0.36)');
            } },
        ],
        live(s) {
            for (const a of pillars(s.width(0.5))) for (const d of [-CANDLE, CANDLE]) s.flame(a + d, 357, 0.5, 0.62, 0.85);
            s.motes('spark', 16, 0.35);
        },
    };

    // ---------------------------------------------------------------------------------------- the Drava at sunset
    const river = {
        sky(x) {
            sky(x, ['#43408e', '#8a5496', '#e47a78', '#ffb869', '#ffe6a0'], 71, 500);
            const R = rng(4); for (let i = 0; i < 34; i++) curve(x, `M${R() * 1000 - 60} ${150 + R() * 260}q80 ${R() * 16 - 8} ${160 + R() * 160} 0`, 3 + R() * 7, R() < 0.5 ? 'rgba(255,226,150,0.3)' : 'rgba(210,90,130,0.2)');
        },
        layers: [
            { f: 0.1, y: 372, h: 170, paint(x, W, H, R) {
                M.woods(x, M.ridge(56, [[20, 190], [8, 71]]), W, H, '#a47aa8', '#d8a0a0', '#7a5488', R);
                const f = M.ridge(104, [[12, 240], [5, 80]], 2); M.patchwork(x, f, W, H, ['#b88a64', '#d0a46c', '#9a7c60', '#dcb878', '#a87458'], R, 10, '#7a5440');
                for (let q = 260; q < W; q += 540) { M.chapel(x, q, f(q) + 3, 0.7); for (const d of [44, 78, -60]) M.cottage(x, q + d, f(q + d) + 3, 0.7); }
            } },
            { f: 0.26, y: 440, h: 328, paint(x, W, H, R) {
                const f = M.ridge(56, [[5, 170], [2, 60]]);
                x.fillStyle = grad(x, 0, 48, 0, 84, '#b8a85c', '#7a7c4c'); x.fill(M.under(f, W, 100)); M.crest(x, f, W, 1.8);
                for (let q = 10; q < W; q += 24 + R() * 46) M.lollipop(x, q, f(q) + 6, 11 + R() * 9, R, R() < 0.3 ? ['#7a3a3c', '#a4504a', '#cc7450', '#ec9c5c'] : ['#4a4a50', '#5e6a54', '#86885a', '#b8a868'], 1.6);
                const w = M.ridge(78, [[3, 120]]), water = M.under(w, W, H);
                x.fillStyle = grad(x, 0, 70, 0, H, '#ffd08a', '#ee9c8c', '#a486b8', '#6a7ac4', '#4a62ac'); x.fill(water); M.crest(x, w, W, 1.8);
                x.save(); x.clip(water);
                for (let i = 0; i < W / 3; i++) { const q = R() * W, y = 84 + R() * 220, k = 0.7 + (y - 84) / 150; curve(x, `M${q} ${y}q${9 * k} ${-4 * k} ${18 * k} 0q${9 * k} ${4 * k} ${18 * k} 0`, 1.6, R() < 0.55 ? 'rgba(255,240,190,0.5)' : 'rgba(70,60,140,0.3)'); }
                x.restore();
            } },
            { f: 0.5, y: 330, h: 438, paint(x, W, H, R) {
                // the near bank: islands of willow and reeds with open water between them
                const g = 306;
                for (let a = 60, n = 0; a < W; n++) {
                    const w = 330 + R() * 160, p = P(`M${a - 30} ${g + 24}Q${a + 10} ${g - 8} ${a + w * 0.3} ${g - 6}Q${a + w * 0.7} ${g - 12} ${a + w - 10} ${g + 2}Q${a + w + 20} ${g + 14} ${a + w + 34} ${g + 24}Z`);
                    if (n % 3 === 1) M.hut(x, a + 110, g + 2, R);
                    solid(x, p, grad(x, 0, g - 10, 0, g + 26, '#a8a850', '#5e7040'), 2, 0);
                    M.willow(x, a + 60, g + 2, 205 + R() * 40, R); if (n % 3 !== 1) M.willow(x, a + w - 90, g + 2, 170 + R() * 40, R); if (n % 3 === 2) M.cross(x, a + w * 0.5, g + 2, 1);
                    x.save(); x.beginPath(); x.rect(a - 30, 0, w + 64, H); x.clip(); x.translate(a - 20, 0); tufts(x, w + 40, g + 14, 22, OCHRE, DUSK, R); x.restore();
                    for (let i = 0; i < 9; i++) { const q = a + w - 40 + i * 9, l = 40 + R() * 44; curve(x, `M${q} ${g + 26}q0 ${-l * 0.6} ${R() * 12 - 6} ${-l}`, 2.6, ['#5a6a3a', '#94984c'][i % 2]); if (i % 3 === 0) solid(x, boxPath(q - 3, g + 14 - l * 0.92, 6, 17, 3), '#7a4030', 1.3, 1); }
                    curve(x, `M${a - 40} ${g + 28}q${w / 2 + 40} 10 ${w + 84} 0`, 3, 'rgba(255,240,200,0.6)');
                    a += w + 170 + R() * 200;
                }
                haze(x, W, H, 'rgba(240,170,140,0.26)');
            } },
        ],
        live(s) {
            s.sun(690, 418, 1.5, true); s.clouds(5, 0xffc8b8); s.wedge();
            s.picture('skela', 162, 60, M.ferry); s.picture('camac', 98, 50, M.boat);
            const ferry = s.put('skela', 0, 0, { f: 0.26, depth: 2.5, oy: 0.95 }); s.each(t => ferry.setPosition(900 + Math.sin(t * 0.05) * 500, 566 + Math.sin(t * 1.4) * 1.5));
            for (const [q, y, k] of [[380, 600, 0], [1500, 590, 2], [2500, 604, 4]]) { const b = s.put('camac', q, y, { f: 0.26, depth: 2.5, oy: 0.9 }); s.each(t => { b.setPosition(q + Math.sin(t * 0.11 + k) * 60, y + Math.sin(t * 1.3 + k) * 2); b.angle = Math.sin(t * 1.1 + k) * 2.4; }); }
            s.glints(34, 530, 660, 0.26); s.motes('spark', 18, 0.7);
        },
    };

    // ---------------------------------------------------------------------------------------- the tower of Crni Dudek
    function spire(x, a, b, w, h, R) {
        const c = '#3a3058';
        solid(x, boxPath(a - w / 2, b - h, w, h + 40), c, 2, 3, 0.3, 0.16);
        solid(x, polyPath([[a - w * 0.68, b - h + 2], [a, b - h - w * 1.7], [a + w * 0.68, b - h + 2]]), '#5a2848', 2, 3, 0.3, 0.2);
        line(x, [[a, b - h - w * 1.7], [a, b - h - w * 1.7 - 18]], 2, INK); solid(x, polyPath([[a, b - h - w * 1.7 - 18], [a + 18, b - h - w * 1.7 - 12], [a, b - h - w * 1.7 - 6]]), '#c8281e', 1.3, 1);
        for (let i = 0; i < h / 34; i++) if (R() < 0.6) { const q = a - w * 0.24 + R() * w * 0.4, y = b - h + 34 + i * 34; paint(x, M.archPath(q - 4, y, 9, 15), '#ffc850', 1.3); glow(x, q, y - 7, 15, 'rgba(255,190,80,0.4)', 'rgba(255,170,60,0)'); }
    }
    function banner(x, a, y) {
        const p = P(`M${a - 36} ${y}L${a + 36} ${y}L${a + 36} ${y + 150}L${a} ${y + 124}L${a - 36} ${y + 150}Z`);
        solid(x, boxPath(a - 44, y - 8, 88, 9, 4), '#b8923a', 1.9, 1.6); solid(x, p, grad(x, 0, y, 0, y + 150, '#b8242a', '#6e1420'), 2.2, 3);
        curve(x, `M${a - 29} ${y + 2}L${a - 29} ${y + 134}L${a} ${y + 113}L${a + 29} ${y + 134}L${a + 29} ${y + 2}`, 1.8, '#e8b838');
        x.save(); x.translate(a - 22, y + 38); x.scale(1.4, 1.4); // the crow
        solid(x, P('M0 22Q8 6 20 6Q27 8 25 16Q20 25 10 23L-1 28Z'), '#1c1626', 1.4, 1.4); solid(x, ovalPath(22, 6, 6, 5.4), '#1c1626', 1.3, 1.2); solid(x, P('M27 3L36 7L27 9Z'), '#e8b838', 1, 0.7); oval(x, 23.4, 5, 1.5, 1.5, '#ff4a2a', 0); for (const q of [11, 17]) line(x, [[q, 22], [q, 30]], 1.8, '#e8b838');
        x.restore();
    }
    const castle = {
        sky(x) { sky(x, ['#10103a', '#2c2060', '#6a2f66', '#b04a54'], 81, 640); const R = rng(17); for (let i = 0; i < 260; i++) { const r = 0.5 + R() * 1.2; oval(x, R() * VW, R() * 460, r, r, `rgba(255,248,214,${(0.35 + R() * 0.65).toFixed(2)})`, 0); } for (let i = 0; i < 12; i++) solid(x, starPath(R() * VW, 20 + R() * 260, 4 + R() * 3, 5), '#ffdc50', 1, 0.7); },
        layers: [
            { f: 0.1, y: 250, h: 518, paint(x, W, H, R) {
                M.woods(x, M.ridge(250, [[46, 170], [14, 60]]), W, H, '#4a3a78', '#3a2450', '#241a40', R);
                for (let q = 90; q < W; q += 330) { for (const [d, w, h] of [[-60, 40, 150], [66, 46, 190], [0, 60, 280]]) spire(x, q + d, 400, w, h, R); solid(x, boxPath(q - 96, 350, 200, 90), '#3a3058', 2, 3, 0.3, 0.16); for (let i = 0; i < 9; i++) solid(x, boxPath(q - 98 + i * 23, 336, 14, 16), '#3a3058', 1.6, 1.6, 0.3, 0.2); }
                x.fillStyle = grad(x, 0, 380, 0, H, 'rgba(190,70,70,0)', 'rgba(230,90,60,0.5)'); x.fillRect(0, 0, W, H);
            } },
            { f: 0.5, y: 150, h: 618, paint(x, W, H, R) {
                // the great hall; the night shows through its windows
                const stones = ['#4c4468', '#443c5e', '#565078', '#3e3656'];
                x.fillStyle = '#2a2440'; x.fillRect(0, 0, W, H); masonry(x, 0, 0, W, H, 62, 31, stones, R);
                for (const [n, a] of columns(W).entries()) {
                    const c = a + 250;
                    for (const d of [-62, 62]) vault(x, c + d - 42, 400, 84, 250, R, ['#7a7296', '#6c6488', '#8a82a6'], p => {
                        x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fill(p); x.restore();
                        paint(x, p, 'rgba(90,110,200,0.12)', 2.4); for (const o of [28, 56]) line(x, [[c + d - 42 + o, 160], [c + d - 42 + o, 400]], 4, INK); line(x, [[c + d - 42, 290], [c + d + 42, 290]], 4, INK);
                    });
                    solid(x, boxPath(c - 118, 400, 236, 14, 3), '#8a82a6', 2, 2.6);
                    // column, crow banner and the brackets of the torches
                    const p = boxPath(a - 6, 0, 76, H); solid(x, p, '#6c6488', 2.4, 6, 0.34, 0.24); x.save(); x.clip(p); masonry(x, a - 6, 0, 76, H, 76, 40, ['#6c6488', '#767098', '#625a7e'], R); x.fillStyle = grad(x, a - 6, 0, a + 70, 0, 'rgba(255,220,220,0.12)', 'rgba(14,6,30,0.5)'); x.fillRect(a - 6, 0, 76, H); x.restore(); paint(x, p, null, 2.4);
                    banner(x, a + 32, 70 + (n % 2) * 24);
                    for (const q of TORCHES.map(d => a + d)) { solid(x, boxPath(q - 3.4, 240, 7, 34, 2), '#7a4a30', 1.7, 1.4); solid(x, P(`M${q - 10} 236L${q + 10} 236L${q + 6} 248L${q - 6} 248Z`), '#8a849c', 1.7, 1.4); }
                    for (const q of [c - 118, c + 118]) for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(q, 424 + i * 12, i % 2 ? 2.4 : 4.4, 7, 0, 0, TAU); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.lineWidth = 2; x.strokeStyle = '#8a849c'; x.stroke(); }
                }
                haze(x, W, H, 'rgba(34,20,62,0.3)');
                haze(x, W, H, grad(x, 0, 330, 0, 560, 'rgba(255,90,40,0)', 'rgba(255,90,40,0.34)'));
            } },
        ],
        live(s) {
            s.moon(560, 330); s.bats(7);
            for (const a of columns(s.width(0.5))) for (const d of TORCHES) s.flame(a + d, 386, 0.5, 1.1, 1.25);
            s.motes('spark', 26, 0.8);
        },
    };

    // ---------------------------------------------------------------------------------------- the vineyards, late afternoon
    // rows of vines running down a hillside from its crest f
    function rows(x, f, W, H, R, step, size, cols) {
        for (let q = -40, n = 0; q < W + 40; q += step, n++) {
            const lean = Math.sin(q / 330) * 0.7;
            for (let d = size * 2; d < H; d += size * 1.5) { const a = q + lean * d, b = f(a) + d; if (b > H + size) break; const s = size * (0.7 + d / H * 0.9); oval(x, a, b, s, s * 0.8, INK, 0); oval(x, a, b - s * 0.12, s * 0.82, s * 0.62, pick(R, cols), 0); }
        }
    }
    // a klet, the little house where the wine is made: stone below, whitewash above
    function klet(x, a, b, s, R, cols) {
        x.save(); x.translate(a, b); x.scale(s, s);
        M.wall(x, 0, -112, 150, 70, '#fdf0d0', R); solid(x, boxPath(-3, -46, 156, 46), '#a8987c', 2, 3); x.save(); x.clip(boxPath(-3, -46, 156, 46)); masonry(x, -3, -46, 156, 46, 26, 13, ['#b4a488', '#9c8c72', '#c4b498'], R); x.restore(); paint(x, boxPath(-3, -46, 156, 46), null, 2);
        const door = M.archPath(52, 0, 46, 62); solid(x, door, '#7a4a2c', 2, 2.4); for (let i = 1; i < 5; i++) line(x, [[52 + i * 9.2, -56], [52 + i * 9.2, -2]], 1.3, 'rgba(40,18,10,0.7)'); solid(x, ovalPath(75, -34, 9, 9), '#b87440', 1.6, 1.4);
        for (const q of [16, 108]) { solid(x, boxPath(q, -96, 26, 28, 2), '#ffe49a', 1.8, 1); line(x, [[q + 13, -96], [q + 13, -68]], 2, '#6a4028'); for (const d of [-9, 27]) solid(x, boxPath(q + d, -97, 8, 30), cols[0], 1.4, 1.2); }
        const roof = polyPath([[14, -164], [136, -164], [166, -108], [-16, -108]]); M.tiles(x, roof, -16, -164, 166, -108, 12, R, M.ROOF); solid(x, boxPath(10, -169, 130, 8, 4), '#e07a4a', 1.7, 1.2);
        for (let i = 0; i < 26; i++) leaf(x, -6 + R() * 24, -108 + R() * 66, 11, 4.4, R() * TAU, pick(R, ['#4a8a34', '#7ab040', '#d8a83c', '#c85a30']), 0.9); // a creeper up the corner
        x.restore();
    }
    // what stands among the near vines: [what, x, which one]
    function slopes(W) {
        const list = [];
        for (let q = 60, n = 0; q < W - 60; n++) { const what = ['klet', 'mill', 'tree'][n % 3]; list.push([what, q, n]); q += what === 'klet' ? 420 : 330; }
        return list;
    }
    const MILL = 236; // how high the wind rattles' hubs are
    const vineyard = {
        sky: x => sky(x, ['#5a96d0', '#a8c4dc', '#f8dca8', '#ffc878'], 91, 540),
        layers: [
            { f: 0.1, y: 320, h: 250, paint(x, W, H, R) {
                M.woods(x, M.ridge(66, [[30, 230], [9, 84]]), W, H, '#b8b4d4', '#e0c8c0', '#8a82a8', R);
                const f = M.ridge(122, [[26, 210], [8, 74]], 1.4); M.patchwork(x, f, W, H, ['#c8cc7c', '#e0c878', '#a8c070', '#d8b868', '#b8c878'], R, 11, '#7a7a4a');
                for (let q = 180; q < W; q += 560) { M.chapel(x, q, f(q) + 3, 0.85); M.cottage(x, q + 66, f(q + 66) + 3, 0.7); }
                for (let q = 20; q < W; q += 40 + R() * 40) M.lollipop(x, q, f(q), 6 + R() * 4, R, ['#4a6a3c', '#6c8a44', '#98a850', '#c8c068'], 1.3);
            } },
            { f: 0.28, y: 360, h: 310, paint(x, W, H, R) {
                const f = M.ridge(114, [[44, 280], [10, 96]], 2.2);
                x.fillStyle = grad(x, 0, 70, 0, H, '#d8d070', '#a8a848', '#86903c'); x.fill(M.under(f, W, H)); rows(x, f, W, H, R, 27, 6.4, ['#4a7c30', '#6a9a38', '#8cb440', '#c0b844']); M.crest(x, f, W, 2);
                for (let q = 240; q < W; q += 470 + R() * 140) { M.cottage(x, q, f(q) + 8, 1.6); M.lollipop(x, q - 46, f(q - 46) + 6, 17, R, M.GREENS, 1.7); }
                haze(x, W, H, 'rgba(255,226,170,0.24)');
            } },
            { f: 0.5, y: 330, h: 438, paint(x, W, H, R) {
                const g = G - 330, looks = [['#3f8a4a'], ['#b0482c'], ['#3a72b8']];
                yard(x, W, H, g - 26, '#c4d05c', '#7a9438', R, GREEN);
                for (const [what, q, n] of slopes(W)) {
                    if (what === 'klet') klet(x, q, g, 1.08, R, looks[n / 3 % 3]);
                    if (what === 'tree') M.fruitTree(x, q + 60, g - 2, 100 + R() * 20, R);
                    if (what === 'mill') { limb(x, [[q, g + 4], [q, g - MILL]], [11, 7], '#8a6038', 2); for (const s of [-1, 1]) limb(x, [[q + s * 34, g + 4], [q, g - 64]], [6, 5], '#8a6038', 1.7); solid(x, boxPath(q - 40, g - MILL - 5, 60, 10, 3), '#a8743e', 1.8, 1.6); for (let i = 0; i < 6; i++) leaf(x, q - 38, g - MILL, 26 - i * 2, 4, 2.4 + i * 0.28, i % 2 ? '#8aa040' : '#c09a40', 1); }
                    for (let a = q + (what === 'klet' ? 200 : 110); a < q + (what === 'klet' ? 400 : 300); a += 50) M.vine(x, a, g + 6, 84 + R() * 12, R);
                }
                tufts(x, W, g + 12, 15, GREEN, ['#fffaf0', '#f6b43c', '#c86ad0', '#ee5a4a'], R);
                haze(x, W, H, 'rgba(255,224,170,0.3)');
            } },
        ],
        live(s) {
            s.sun(820, 230, 1.1); s.clouds(6, 0xffecd0); s.swallows(6);
            // the klopotec, a wind rattle that keeps starlings off the grapes
            s.picture('klopotec', 124, 124, x => { for (let i = 0; i < 4; i++) { x.save(); x.translate(62, 62); x.rotate(i / 4 * TAU); solid(x, P('M-3 -6L-4 -30Q-11 -40 -8 -59L8 -59Q8 -40 4 -30L3 -6Z'), i % 2 ? '#e8c080' : '#d04a34', 1.9, 2); x.restore(); } solid(x, ovalPath(62, 62, 8, 8), '#8a6038', 1.8, 1.6); });
            for (const [what, q, n] of slopes(s.width(0.5))) {
                if (what === 'klet' && n % 2) s.smoke(q + 120, G - 182, 0.5);
                if (what === 'mill') { const o = s.put('klopotec', q + 18, G - MILL, { f: 0.5, depth: 3.1 }).setTint(0xffecd0); s.each(t => { o.rotation = t * 2.1 + Math.sin(t * 0.7 + n) * 1.4; }); }
            }
            s.butterflies(6);
        },
    };

    // ---------------------------------------------------------------------------------------- the forest of Repaš by moonlight
    const PINES = ['#122c3c', '#1a3e4c', '#25565c', '#3a7470', '#5c9a86'];
    // an old oak whose crown is above the picture: only the trunk, its roots and a hollow are seen
    function oak(x, a, b, w, R, hollow) {
        const p = P(`M${a - w * 1.5} ${b + 6}Q${a - w * 0.6} ${b - 26} ${a - w * 0.5} ${b - 120}Q${a - w * 0.42} ${b - 330} ${a - w * 0.7} ${b - 640}L${a + w * 0.7} ${b - 640}Q${a + w * 0.46} ${b - 330} ${a + w * 0.52} ${b - 120}Q${a + w * 0.66} ${b - 24} ${a + w * 1.5} ${b + 6}Q${a + w * 0.4} ${b - 8} ${a} ${b + 4}Q${a - w * 0.5} ${b - 8} ${a - w * 1.5} ${b + 6}Z`);
        solid(x, p, grad(x, a - w * 0.6, 0, a + w * 0.6, 0, '#7a7490', '#54486a', '#2e2848'), 2.4, 5, 0.3, 0.3);
        x.save(); x.clip(p); for (let i = 0; i < 46; i++) { const q = a + (R() - 0.5) * w * 1.2, y = b - R() * 640, l = 26 + R() * 60; curve(x, `M${q} ${y}q${R() * 8 - 4} ${l / 2} 0 ${l}`, 1.6 + R() * 1.6, R() < 0.4 ? 'rgba(190,200,240,0.24)' : 'rgba(16,10,36,0.5)'); }
        for (let i = 0; i < 20; i++) leaf(x, a - w * 0.5 + R() * w * 0.5, b - R() * 200, 9, 3.6, R() * TAU, pick(R, ['#3a7a5c', '#58a074']), 0.7); x.restore();
        if (hollow) { solid(x, ovalPath(a, b - 230, w * 0.24, w * 0.34), '#1a1230', 2.2, 0); oval(x, a, b - 230, w * 0.31, w * 0.42, null, 4, '#8a80a0'); }
    }
    const oaks = W => every(150, 390, W);
    const forest = {
        sky(x) { sky(x, ['#0e1a44', '#1c3a68', '#2e6a84', '#6aa89a'], 101, 600); const R = rng(23); for (let i = 0; i < 220; i++) { const r = 0.5 + R() * 1.1; oval(x, R() * VW, R() * 400, r, r, `rgba(240,250,255,${(0.3 + R() * 0.6).toFixed(2)})`, 0); } for (let i = 0; i < 9; i++) solid(x, starPath(R() * VW, 90 + R() * 220, 4 + R() * 3, 5), '#ffe880', 1, 0.7); },
        layers: [
            { f: 0.1, y: 250, h: 330, paint(x, W, H, R) {
                M.woods(x, M.ridge(170, [[24, 180], [9, 66]]), W, H, '#3a6484', '#5a8c98', '#1c3450', R);
                // the tower already shows over the trees
                for (let q = 760; q < W; q += 900) { for (const [d, w, h] of [[-34, 24, 90], [36, 26, 110], [0, 36, 160]]) spire(x, q + d, 190, w, h, R); }
                const f = M.ridge(214, [[14, 150], [6, 60]], 1); x.fillStyle = '#2c5a72'; x.fill(M.under(q => f(q) - 34, W, H)); for (let q = -10; q < W + 20; q += 17 + R() * 10) { const h = 44 + R() * 44, b = f(q) + 14; for (let k = 0; k < 3; k++) solid(x, polyPath([[q - 13 + k * 3, b - h * k * 0.27], [q, b - h * (0.52 + k * 0.25)], [q + 13 - k * 3, b - h * k * 0.27]]), pick(R, ['#24506a', '#2c5e74', '#1e4660']), 1.2, 1.4); }
                x.fillStyle = '#24506a'; x.fill(M.under(q => f(q) + 8, W, H)); haze(x, W, H, grad(x, 0, 150, 0, H, 'rgba(120,190,190,0)', 'rgba(130,200,190,0.45)'));
            } },
            { f: 0.28, y: 0, h: 690, paint(x, W, H, R) {
                const f = M.ridge(590, [[8, 200], [3, 70]]);
                for (let q = 20; q < W; q += 74 + R() * 60) { const w = 9 + R() * 9; limb(x, [[q, f(q) + 14], [q + R() * 10 - 5, 330], [q + R() * 16 - 8, -20]], [w * 1.3, w, w * 0.8], pick(R, ['#34506c', '#3e5c74', '#2c4462']), 1.8); if (R() < 0.7) limb(x, [[q, 380 + R() * 60], [q + (R() < 0.5 ? -1 : 1) * 40, 320 + R() * 40]], [5, 2.4], '#34506c', 1.4); }
                for (let q = 0; q < W; q += 120) crown(x, q, R);
                x.fillStyle = grad(x, 0, 580, 0, H, '#3a7a70', '#1e4c50'); x.fill(M.under(f, W, H)); M.crest(x, f, W, 1.8);
                for (let q = 30; q < W; q += 46 + R() * 70) M.fern(x, q, f(q) + 14, 30 + R() * 14, 0.72);
                haze(x, W, H, 'rgba(70,130,150,0.34)');
            } },
            { f: 0.5, y: 0, h: 768, paint(x, W, H, R) {
                yard(x, W, H, G - 16, '#3e8a64', '#1e5448', R, ['#23644c', '#4a9c70', '#2f7a58']);
                for (const [n, a] of oaks(W).entries()) {
                    oak(x, a, G + 4, 62 + n % 3 * 12, R, n % 2 === 0);
                    for (const d of [-150, -96, 110, 176]) M.fern(x, a + d + R() * 24, G + 8, 46 + R() * 22, 0.86);
                    const q = a + 220; for (const [d, s] of [[0, 1], [22, 0.7], [-20, 0.8]]) { solid(x, P(`M${q + d - 4 * s} ${G + 8}q2 -12 0 -${24 * s}h${8 * s}q-2 12 0 ${24 * s}Z`), '#e8e4f0', 1.5, 1.2); solid(x, P(`M${q + d - 15 * s} ${G + 8 - 22 * s}Q${q + d} ${G + 8 - 52 * s} ${q + d + 15 * s} ${G + 8 - 22 * s}Q${q + d} ${G + 8 - 17 * s} ${q + d - 15 * s} ${G + 8 - 22 * s}Z`), '#8a5ab0', 1.8, 2); glow(x, q + d, G - 26 * s, 26 * s, 'rgba(200,160,255,0.35)', 'rgba(200,160,255,0)'); }
                }
                tufts(x, W, G + 12, 17, ['#23644c', '#4a9c70', '#2f7a58', '#6cc090'], ['#e8f0ff', '#b8a0f0', '#ffd86a', '#8ad0f0'], R);
                haze(x, W, H, 'rgba(36,72,110,0.3)');
            } },
        ],
        live(s) {
            s.moon(250, 210); s.bats(6);
            // an owl looks out of every hollow and blinks
            s.picture('sova', 52, 46, x => { solid(x, P('M8 12L6 1L16 7Q26 4 36 7L46 1L44 12Q48 36 26 44Q4 36 8 12Z'), '#8a6a5a', 2, 2.6); for (const q of [17, 35]) { oval(x, q, 18, 8.6, 8.8, '#ffe06a', 1.7); oval(x, q, 18, 3.8, 4.4, INK, 0); oval(x, q + 1.4, 16.4, 1.2, 1.2, '#fff', 0); } solid(x, P('M23 23L29 23L26 30Z'), '#f0a030', 1.2, 0.8); });
            for (const [n, a] of oaks(s.width(0.5)).entries()) if (n % 2 === 0) { const o = s.put('sova', a, G - 224, { f: 0.5, depth: 3.1, s: 0.72 }); s.each(t => { const k = wrap(t + n * 1.7, 5.3); o.setScale(TS * 0.72, TS * 0.72 * (k < 0.12 ? 0.86 : 1)); o.y = G - 224 + (wrap(t + n, 9) < 3 ? 5 : 0); }); }
            s.motes('star', 12, 0.55); s.motes('spark', 16, 0.8);
        },
    };
    // boughs hanging into the picture from above
    function crown(x, q, R) { M.crown(x, [[q, 10, 86, 46], [q + 60, 26, 60, 34], [q - 40, 34, 46, 26]], 150, 8, R, PINES, 2); }

    const ALL = { village, cellar, river, vineyard, forest, castle };

    // ---- what moves -------------------------------------------------------------------------------------
    class Live {
        constructor(scene, W) { this.scene = scene; this.W = W; this.R = rng(W); this.acts = []; }
        width(f) { return VW + (this.W - VW) * f; }
        each(fn) { this.acts.push(fn); }
        picture(key, w, h, draw) { if (!this.scene.textures.exists(key)) Brush.image(this.scene, key, w, h, draw); }
        frames(key, n, w, h, draw) { if (!this.scene.textures.exists(key)) Brush.sheet(this.scene, key, [...Array(n).keys()].map(String), w, h, (x, f, i) => draw(x, i)); }
        put(key, q, y, { f = 0, depth = 1, s = 1, oy = 0.5 } = {}) { return this.scene.add.image(q, y, key).setScale(TS * s).setOrigin(0.5, oy).setScrollFactor(f).setDepth(depth); }
        sun(q, y, s, low) {
            this.picture('sjaj', 440, 440, x => glow(x, 220, 220, 220, 'rgba(255,236,150,0.75)', 'rgba(255,220,120,0)'));
            this.picture('zrake', 200, 200, M.rays); this.picture('sunce', 124, 124, M.sun);
            const shine = this.put('sjaj', q, y, { depth: 0.2, s }), rays = low ? null : this.put('zrake', q, y, { depth: 0.7, s }); this.put('sunce', q, y, { depth: low ? 0.4 : 0.75, s });
            this.each(t => { shine.setAlpha(0.8 + Math.sin(t * 1.6) * 0.1); if (rays) { rays.rotation = t * 0.09; rays.setScale(TS * s * (1 + Math.sin(t * 1.6) * 0.025)); } });
        }
        moon(q, y) { this.picture('mjesec', 220, 220, M.moon); const o = this.put('mjesec', q, y, { depth: 0.4, s: 0.95 }); this.each(t => { o.angle = Math.sin(t * 0.5) * 3; }); }
        clouds(n, tint) {
            for (let i = 0; i < n; i++) {
                const k = i % 5; this.picture('oblak' + k, 200 + k * 20, 108 + (k % 3) * 14, (x, w, h) => M.cloud(x, w, h, 7 + k * 5));
                const far = i % 2, f = far ? 0.04 : 0.08, o = this.put('oblak' + k, 0, 70 + this.R() * 230, { f: 0, depth: 0.6, s: far ? 0.6 : 1 }).setTint(tint).setAlpha(far ? 0.8 : 1), at = i * 260 + this.R() * 120;
                this.each((t, left) => { o.x = wrap(at + t * (far ? 4 : 8) - left * f, VW + 340) - 170; });
            }
        }
        swallows(n) {
            this.frames('lasta', 4, 36, 24, (x, i) => { x.translate(1, 1); M.swallow(x, i); });
            for (let i = 0; i < n; i++) { const o = this.put('lasta', 0, 0, { depth: 0.8 }), y = 130 + (i % 3) * 26, at = 300 + i * 46 + this.R() * 20; this.each((t, left) => { o.setPosition(wrap(at + t * 36 - left * 0.1, VW + 300) - 100, y + Math.sin(t * 1.4 + i) * 9).setFrame(String(Math.floor(t * 9 + i) % 4)); }); }
        }
        wedge() { // cranes going south, far off
            for (let i = 0; i < 9; i++) { const o = this.scene.add.graphics().setScrollFactor(0).setDepth(0.8), a = Math.abs(i - 4); this.each((t, left) => { const u = Math.sin(t * 5 + i) * 4; o.clear().lineStyle(2, 0x3a2440, 0.8).lineBetween(-8, -2 - u, 0, 0).lineBetween(0, 0, 8, -2 - u); o.setPosition(wrap(700 - a * 22 + t * 14 - left * 0.06, VW + 400) - 200, 190 + (i - 4) * 9); }); }
        }
        bats(n) { for (let i = 0; i < n; i++) { const o = this.scene.add.graphics().setScrollFactor(0).setDepth(0.8), at = this.R() * VW, y = 240 + this.R() * 160, v = 26 + this.R() * 26; this.each((t, left) => { const u = Math.sin(t * 14 + i * 2) * 6; o.clear().fillStyle(0x120c22, 1).fillTriangle(-13, -3 - u, 0, -3, -4, 4).fillTriangle(13, -3 - u, 0, -3, 4, 4).fillCircle(0, 0, 3.4); o.setPosition(wrap(at + t * v - left * 0.12, VW + 200) - 100, y + Math.sin(t * 1.7 + i) * 22); }); } }
        flame(q, y, f, s, light) {
            const g = this.put('glow', q, y - 10, { f, depth: 3.1, s: light }), o = Art.put(this.scene, 'flame', q, y).setScale(TS * s).setScrollFactor(f).setDepth(3.2), k = this.R() * 8;
            this.each((t, left) => { const on = q - left * f > -150 && q - left * f < VW + 150; o.setVisible(on); g.setVisible(on); if (on) { o.setFrame(String(Math.floor(t * 11 + k) % 8)); g.setAlpha(0.75 + Math.sin(t * 9 + k) * 0.12 + Math.sin(t * 23 + k) * 0.08); } });
        }
        smoke(q, y, f) { for (let i = 0; i < 6; i++) { const o = this.put('puff', q, y, { f, depth: 2.9 }); this.each(t => { const k = wrap(t * 0.14 + i / 6 + q * 0.13, 1); o.setPosition(q + Math.sin(k * 5 + i) * 8 * k + k * 22, y - k * 90).setScale(TS * (0.4 + k * 1.3)).setAlpha((1 - k) * Math.min(1, k * 6) * 0.6); }); } }
        butterflies(n) {
            this.frames('leptir', 4, 24, 20, (x, i) => { x.translate(1, 0); M.butterfly(x, i); });
            const W = this.width(0.8);
            for (let i = 0; i < n; i++) { const o = this.put('leptir', 0, 0, { f: 0.8, depth: 3.4, s: 0.9 }), q = (i + 0.5) / n * W, y = 560 + this.R() * 60; this.each(t => { o.setPosition(q + Math.sin(t * 0.7 + i) * 70, y + Math.sin(t * 1.9 + i) * 16).setFrame(String(Math.floor(t * 12 + i) % 4)); }); }
        }
        glints(n, top, low, f) { const W = this.width(f); for (let i = 0; i < n; i++) { const o = this.put('star', this.R() * W, top + this.R() * (low - top), { f, depth: 2.4, s: 0.5 }), k = this.R() * 6; this.each(t => { const a = Math.max(0, Math.sin(t * 1.6 + k)); o.setAlpha(a * a).setAngle(t * 20 + k * 50); }); } }
        // sparks or fireflies drifting up through the picture
        motes(key, n, alpha) { for (let i = 0; i < n; i++) { const o = this.put(key, 0, 0, { depth: 3.6, s: 0.6 + this.R() * 0.7 }), q = this.R() * VW, y = this.R() * 560, v = 12 + this.R() * 26, k = this.R() * 6; this.each((t, left) => { o.setPosition(wrap(q + Math.sin(t * 0.8 + k) * 30 - left * 0.7, VW + 40) - 20, 700 - wrap(y + t * v, 600)).setAlpha(alpha * (0.5 + 0.5 * Math.sin(t * 3 + k))); }); } }
    }

    // ---- painting and laying out ---------------------------------------------------------------------------------
    const LPX = 1.5; // canvas pixels to a unit: the land is hazy, so it needs fewer than what stands in front
    // { name, strips: the keys of every layer, the sky first, todo: what is not painted yet }: one world
    // at a time, they are big
    let painted = null;
    const nameOf = (theme, W) => theme + W;
    // returns the work still to be done as a list of jobs, so that a loading screen can stay alive;
    // whoever takes one off the list has to run it
    function jobs(scene, theme, W) {
        const name = nameOf(theme, W);
        if (painted && painted.name === name) return painted.todo;
        if (painted) for (const k of painted.strips.flat()) Brush.discard(scene, k);
        const w = ALL[theme], base = 'svijet_' + name + '_', strips = [];
        const todo = [() => { Brush.image(scene, base + 'nebo', VW, VH, w.sky); strips[0] = [base + 'nebo']; },
            ...w.layers.map((l, i) => () => {
                const lw = Math.ceil(VW + (W - VW) * l.f) + 2, key = base + i + '_', n = Brush.strips(scene, key, lw, l.h, LPX, x => l.paint(x, lw, l.h, rng(100 + i)));
                strips[i + 1] = [...Array(n).keys()].map(k => key + k);
            })];
        painted = { name, strips, todo };
        return todo;
    }
    class World {
        constructor(scene, theme, W, opts = {}) { // opts.sun: where the sun stands, if not in its usual place
            const todo = jobs(scene, theme, W); while (todo.length) todo.shift()();
            const w = ALL[theme], lay = (k, x, y, f, px, d) => scene.add.image(x, y, k).setOrigin(0).setScale(1 / px).setScrollFactor(f, 1).setDepth(d);
            lay(painted.strips[0][0], 0, 0, 0, RES, 0);
            w.layers.forEach((l, i) => painted.strips[i + 1].forEach((k, n) => lay(k, n * STRIP, l.y, l.f, LPX, 1 + i)));
            this.live = new Live(scene, W); w.live(this.live, opts); this.time = 0;
            this.update(0, 0);
        }
        update(seconds, left) { this.time += seconds; for (const act of this.live.acts) act(this.time, left); }
    }
    return { World, jobs };
})();
