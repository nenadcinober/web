// The land of the map in the Hlebine style, painted in units of the map (a tile is 32 x 32). The ground
// joins without seams wherever a picture of it begins, so the map can be painted in squares near the camera.
const Land = (() => {
    const { INK, TAU, canvas, rng, pick, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb } = Brush;
    const S = 256, T = 32, FINE = 2.5;
    const hash = (a, b, s = 0) => { let n = Math.imul(a * 374761393 + b * 668265263 + s * 974711, 1274126177); n ^= n >>> 13; n = Math.imul(n, 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

    // ---- the ground: squares of 256 units that join on every side ------------------------------------
    function strew(x, R, n, reach, f) {
        for (let i = 0; i < n; i++) {
            const a = R() * S, b = R() * S, seed = R() * 1e9;
            for (const u of [a - S, a, a + S]) for (const v of [b - S, b, b + S]) if (u > -reach && v > -reach && u < S + reach && v < S + reach) { x.save(); x.translate(u, v); f(rng(seed)); x.restore(); }
        }
    }
    const tuft = (x, a, b, s, col, R) => { for (let i = 0; i < 4; i++) curve(x, `M${a + i * s * 0.5} ${b}q${(i - 1.5) * s * 0.3} ${-s} ${(i - 1.5) * s * 0.9} ${-s * (1.3 + R() * 0.8)}`, s * 0.28, col); };
    const patches = (x, R, cols, n = 16) => strew(x, R, n, 70, r => { x.scale(1, 0.7); const c = pick(r, cols); glow(x, 0, 0, 24 + r() * 44, c, c.replace(/[\d.]+\)$/, '0)')); });
    const blades = (x, R, cols, n) => strew(x, R, n, 6, r => curve(x, `M0 0q${r() * 2 - 1} -2 ${r() * 4 - 2} ${-3.2 - r() * 1.6}`, 0.8, pick(r, cols)));
    const petals = (x, R, cols, n) => strew(x, R, n, 6, r => flower(x, 0, 0, 1.9, pick(r, cols)));
    const pebbles = (x, R, cols, n) => strew(x, R, n, 6, r => solid(x, ovalPath(0, 0, 1.2 + r() * 1.6, 0.9 + r() * 0.8), pick(r, cols), 0.6, 0.6, 0.25, 0.4));
    const waves = (x, R, n, w, up, low) => strew(x, R, n, 40, r => { const l = 10 + r() * 14, d = `q${l * 0.25} -2.6 ${l * 0.5} 0t${l * 0.5} 0`; curve(x, `M0 1.4${d}`, w, low); curve(x, `M0 0${d}`, w, up); });
    const GROUND = {
        ocean: ['#2f74b8', (x, R) => { patches(x, R, ['rgba(14,48,120,0.3)', 'rgba(90,180,220,0.2)'], 18); waves(x, R, 70, 1.1, 'rgba(200,234,255,0.42)', 'rgba(10,44,110,0.35)'); }],
        coast: ['#58aed6', (x, R) => {
            patches(x, R, ['rgba(30,110,170,0.24)', 'rgba(170,236,232,0.3)'], 18); waves(x, R, 80, 1.1, 'rgba(236,252,255,0.7)', 'rgba(24,90,150,0.3)');
            strew(x, R, 7, 10, r => { for (const [a, b] of [[0, 0], [6, 2.4]]) solid(x, P(`M${a} ${b}l4 -1A4 2.6 0 1 1 ${a + 3} ${b - 1.6}Z`), '#5cae50', 0.7, 0.6); if (r() < 0.7) flower(x, 1, -1.6, 2.6, r() < 0.5 ? '#fff6fa' : '#f2a0c0'); });
        }],
        grass: ['#84c44e', (x, R) => { patches(x, R, ['rgba(34,110,46,0.2)', 'rgba(230,244,130,0.28)']); blades(x, R, ['rgba(40,110,44,0.5)', 'rgba(214,240,130,0.7)', 'rgba(60,140,50,0.45)'], 640); petals(x, R, ['#fffaf0', '#fffaf0', '#f6d23c', '#e8412e', '#f2a0c0', '#5a8ae0'], 22); }],
        // fallow land with the furrows of last year
        plains: ['#dcc466', (x, R) => {
            for (let i = 0; i < 32; i++) for (const [o, w, c] of [[0, 1.6, 'rgba(150,110,40,0.24)'], [3.4, 1.2, 'rgba(255,246,190,0.4)']]) curve(x, `M-8 ${i * 8 + o}q34 3 68 0t68 0t68 0t68 0`, w, c);
            patches(x, R, ['rgba(160,110,40,0.2)', 'rgba(170,200,90,0.34)', 'rgba(255,240,170,0.3)']); blades(x, R, ['rgba(150,110,36,0.55)', 'rgba(120,150,60,0.55)', 'rgba(255,244,180,0.8)'], 420); petals(x, R, ['#e8412e', '#5a8ae0', '#fffaf0'], 12);
        }],
        desert: ['#f4dc9c', (x, R) => { patches(x, R, ['rgba(206,146,70,0.2)', 'rgba(255,253,232,0.5)']); waves(x, R, 90, 1.2, 'rgba(255,253,232,0.9)', 'rgba(196,142,70,0.45)'); pebbles(x, R, ['#d8c4a0', '#c8a878'], 14); strew(x, R, 14, 8, r => tuft(x, -2, 0, 2.6, pick(r, ['#a8b45a', '#8a9a48']), r)); }],
        tundra: ['#a9ac84', (x, R) => { patches(x, R, ['rgba(90,90,80,0.22)', 'rgba(220,226,200,0.34)', 'rgba(170,110,160,0.24)']); blades(x, R, ['rgba(100,104,70,0.6)', 'rgba(224,226,190,0.7)'], 420); pebbles(x, R, ['#c4c4c0', '#a8a8ac'], 50); petals(x, R, ['#b878c8', '#c890d4', '#f4eefa'], 60); }],
        snow: ['#eef3fc', (x, R) => { patches(x, R, ['rgba(130,160,220,0.24)', 'rgba(255,255,255,0.9)'], 24); waves(x, R, 46, 1.3, 'rgba(255,255,255,0.95)', 'rgba(130,160,216,0.4)'); strew(x, R, 10, 8, r => tuft(x, -2, 0, 2.2, pick(r, ['#b8a878', '#8aa0b8']), r)); }],
        forest: ['#5c9c44', (x, R) => { patches(x, R, ['rgba(16,70,40,0.3)', 'rgba(170,210,90,0.2)']); blades(x, R, ['rgba(24,84,36,0.6)', 'rgba(160,206,90,0.55)'], 520); petals(x, R, ['#fffaf0', '#e8412e'], 10); }],
        hills: ['#a8bc58', (x, R) => { patches(x, R, ['rgba(120,90,40,0.22)', 'rgba(230,236,140,0.3)']); blades(x, R, ['rgba(90,110,40,0.55)', 'rgba(232,238,150,0.7)'], 460); }],
        mountains: ['#b2a898', (x, R) => { patches(x, R, ['rgba(80,60,70,0.24)', 'rgba(236,226,204,0.36)']); pebbles(x, R, ['#cfc6b8', '#9a909a', '#e0d8c8'], 150); blades(x, R, ['rgba(110,120,70,0.5)'], 120); }],
    };
    const squares = {};
    function pattern(x, t) {
        if (!squares[t]) { const [c, y] = canvas(S, S, 2), [base, f] = GROUND[t]; y.fillStyle = base; y.fillRect(0, 0, S, S); f(y, rng(t.length * 977 + t.charCodeAt(0) * 31)); squares[t] = c; }
        const p = x.createPattern(squares[t], 'repeat');
        p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0]));
        return p;
    }

    // ---- what grows and rises on it, painted once and then stamped ---------------------------------------
    const crown = (x, cx, cy, r, R, cols) => {
        const p = P(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, b = (i + 0.5) / 9 * TAU, c = (i + 1) / 9 * TAU, q = (t, k) => `${cx + Math.cos(t) * r * k} ${cy + Math.sin(t) * r * k * 0.92}`; return `${i ? '' : 'M' + q(a, 0.94)}Q${q(b, 1.26)} ${q(c, 0.94)}`; }).join('') + 'Z');
        solid(x, p, cols[0], 1.1, r * 0.22, 0.3, 0.25);
        x.save(); x.clip(p);
        for (let i = 0; i < r * 3; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r, lit = -(Math.cos(a) * 0.5 + Math.sin(a) * 0.8) * d / r; oval(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.92, 1.5, 0.95, lit > 0.25 ? cols[3] : lit > -0.25 ? cols[2] : cols[1], 0.3, 'rgba(20,50,20,0.6)', R() * TAU); }
        x.restore(); paint(x, p, null, 1.1);
    };
    const GREENS = [['#3f8a38', '#357a32', '#5cab48', '#9ad660'], ['#4f9a3c', '#3f8434', '#70b84c', '#b0e070'], ['#2f7a44', '#286a3c', '#4a9c56', '#80c880']];
    const shadow = (x, w) => oval(x, 1.6, 0.4, w, w * 0.34, 'rgba(30,40,40,0.28)', 0);
    const tree = (r, cols, fruit) => (x, R) => {
        shadow(x, r); limb(x, [[0, 0], [0, -r * 0.9]], [r * 0.34, r * 0.24], '#8a5a34', 0.8); crown(x, 0, -r * 1.55, r, R, cols || pick(R, GREENS));
        if (fruit) for (let i = 0; i < 6; i++) solid(x, ovalPath(Math.cos(i * 2.4) * r * 0.6, -r * 1.5 + Math.sin(i * 2.4) * r * 0.55, 1.2, 1.2), fruit, 0.5, 0.4);
    };
    const fir = snowy => (x, R) => {
        shadow(x, 5); limb(x, [[0, 0], [0, -4]], [2, 1.8], '#7a4c2c', 0.7);
        for (const [y, w, h] of [[-2.6, 6.4, 7], [-7, 5, 6.6], [-11.4, 3.6, 6.6]]) { const p = P(`M0 ${y - h}Q${w * 0.4} ${y - h * 0.4} ${w} ${y}Q${w * 0.5} ${y + 1.6} 0 ${y + 0.4}Q${-w * 0.5} ${y + 1.6} ${-w} ${y}Q${-w * 0.4} ${y - h * 0.4} 0 ${y - h}Z`); solid(x, p, snowy ? '#5f9a8a' : '#2f7a4a', 1, 1.2, 0.3, 0.25); if (snowy) solid(x, P(`M0 ${y - h}Q${w * 0.3} ${y - h * 0.5} ${w * 0.6} ${y - h * 0.28}Q0 ${y - h * 0.2} ${-w * 0.6} ${y - h * 0.28}Q${-w * 0.3} ${y - h * 0.5} 0 ${y - h}Z`), '#fff', 0.6, 0.5, 0.1, 0); }
    };
    // a hill of Bilogora parcelled out into vineyards and fields
    const hill = (x, R) => {
        shadow(x, 15);
        const sets = [['#9cc452', '#c8d468', '#6fa040'], ['#d8c05a', '#a4c450', '#c89a4a'], ['#7cb048', '#e0cc6a', '#94bc50']];
        for (const [a, w, h] of [[5.4, 9.4, 12 + R() * 2], [-4.4, 11, 16 + R() * 2]]) {
            const cols = pick(R, sets), p = P(`M${a - w} 0Q${a - w * 0.8} ${-h} ${a} ${-h}Q${a + w * 0.8} ${-h} ${a + w} 0Q${a} 3 ${a - w} 0Z`);
            solid(x, p, cols[0], 1, 2, 0.3, 0.3); x.save(); x.clip(p);
            for (let i = 0; i < 5; i++) { const u = a + (i - 2.5) * w * 0.42, c = cols[i % 3]; paint(x, P(`M${a + (i - 2.5) * 1.6} ${-h - 1}Q${u} ${-h * 0.5} ${u * 1.1} 4L${u * 1.1 + w * 0.5} 4Q${u + w * 0.42} ${-h * 0.5} ${a + (i - 1.5) * 1.6} ${-h - 1}Z`), c, 0.6, 'rgba(60,60,20,0.5)'); if (i % 2) for (let j = 1; j < 5; j++) for (const s of [0.9, 2]) oval(x, u + s + j * 0.2, -h + j * h * 0.24, 0.75, 0.6, '#3f7a34', 0); }
            x.fillStyle = grad(x, a - w, 0, a + w, 0, 'rgba(255,250,210,0.25)', 'rgba(255,250,210,0)', 'rgba(40,20,50,0.3)'); x.fill(p); x.restore(); paint(x, p, null, 1);
        }
    };
    const crag = (x, R) => {
        shadow(x, 16);
        for (const [a, w, h] of [[6, 9.6, 17 + R() * 3], [-4.4, 11.6, 25 + R() * 4]]) {
            const p = polyPath([[a - w, 0.6], [a - w * 0.7, -h * 0.42], [a - w * 0.4, -h * 0.56], [a - w * 0.1, -h], [a + w * 0.18, -h * 0.84], [a + w * 0.36, -h * 0.5], [a + w * 0.74, -h * 0.34], [a + w, 0.6]]);
            solid(x, p, pick(R, ['#a498a4', '#b0a49c', '#9a94a8']), 1.1, 2, 0.34, 0.35); x.save(); x.clip(p);
            for (let i = 1; i < 6; i++) curve(x, `M${a - w} ${-i * h * 0.17 + 3}Q${a - w * 0.2} ${-i * h * 0.17 - 2} ${a + w} ${-i * h * 0.17 + 2}`, 0.7, i % 2 ? 'rgba(255,246,220,0.55)' : 'rgba(50,30,50,0.45)');
            solid(x, polyPath([[a - w * 0.6, -h * 0.5], [a - w * 0.1, -h - 2], [a + w * 0.3, -h * 0.84], [a + w * 0.4, -h * 0.46], [a + w * 0.2, -h * 0.58], [a + w * 0.06, -h * 0.46], [a - w * 0.12, -h * 0.62], [a - w * 0.34, -h * 0.46]]), '#fbfcff', 0.8, 1, 0.14, 0);
            x.restore(); paint(x, p, null, 1.1);
        }
    };
    const bush = (cols, petal) => (x, R) => { shadow(x, 5); crown(x, 0, -3, 4.2, R, cols); if (petal) for (const [a, b] of [[-2, -4], [1.6, -2.4], [1, -5.4]]) flower(x, a, b, 1.7, petal); };
    const dune = x => { const p = P('M-12 0Q-4 -8 2 -7Q5 -3 12 0Q0 2.4 -12 0Z'); solid(x, p, '#f6dea0', 0.9, 1.4, 0.2, 0.4); curve(x, 'M2 -7Q0 -3 -3 0', 0.7, 'rgba(180,124,56,0.6)'); };
    const stones = (x, R) => { for (const [a, b, r] of [[-4, 0, 3], [3, 0.6, 3.6], [0, -2.6, 3]]) solid(x, ovalPath(a, b, r, r * 0.76), pick(R, ['#c0b8b0', '#a8a0a8']), 0.8, 0.9); };
    const reeds = (x, R) => { for (let i = 0; i < 6; i++) { const a = i * 1.8 - 4.5, h = 7 + R() * 4; curve(x, `M${a} 0Q${a} ${-h * 0.5} ${a + R() * 2 - 1} ${-h}`, 0.9, '#4a8a3c'); if (i % 2) solid(x, ovalPath(a, -h, 0.9, 2), '#8a5028', 0.5, 0.3); } };
    const oaks = [5.6, 6.2, 5.2, 6].map(r => tree(r));
    const THINGS = { oak0: oaks[0], oak1: oaks[1], oak2: oaks[2], oak3: oaks[3], apple: tree(5.6, GREENS[0], '#ea3428'), plum: tree(5, ['#f0b4c8', '#e08cac', '#f8d4e0', '#fff4f8']), gold: tree(5.4, ['#d8942c', '#c0741c', '#eab03c', '#f8dc70']), fir0: fir(false), fir1: fir(false), snowfir0: fir(true), snowfir1: fir(true),
        hill0: hill, hill1: hill, hill2: hill, crag0: crag, crag1: crag, crag2: crag, bush: bush(GREENS[1]), rose: bush(GREENS[0], '#e8412e'), heather: bush(['#a868b8', '#8a4c9c', '#c48cd0', '#e4bcec']), dune, stones, reeds };
    const stamps = {};
    // things are 40 x 44, with the middle of the foot at 20, 40
    function stamp(x, name, a, b, s = 1) {
        const f = FINE * 1.2;
        if (!stamps[name]) { const [c, y] = canvas(40, 44, f); y.translate(20, 40); THINGS[name](y, rng(name.length * 91 + name.charCodeAt(name.length - 1) * 7)); stamps[name] = c; }
        x.drawImage(stamps[name], a - 20 * s, b - 40 * s, 40 * s, 44 * s);
    }

    // ---- what people have made of it -------------------------------------------------------------------
    const CROPS = {
        wheat(x) { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const a = -10.6 + i * 3 + (j % 2), b = -7.4 + j * 4.4; line(x, [[a, b + 2], [a, b - 1.4]], 0.7, '#a87420'); oval(x, a, b - 1.8, 0.9, 1.7, '#f8d450', 0.35, '#8a5a18'); } },
        cabbage(x) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { solid(x, ovalPath(-10 + i * 4, -7 + j * 4.8, 1.7, 1.5), '#8cd070', 0.6, 0.5); oval(x, -10 + i * 4, -7.2 + j * 4.8, 0.7, 0.6, '#d0f0a8', 0); } },
        corn(x) { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const a = -10 + i * 4, b = -4 + j * 6; line(x, [[a, b + 2], [a, b - 4]], 0.9, '#3f7a30'); leaf(x, a, b, 3.4, 1, -0.6, '#6cb848', 0.4); leaf(x, a, b - 1, 3.4, 1, -2.5, '#5aa840', 0.4); solid(x, ovalPath(a + 0.6, b - 3.2, 0.8, 1.7), '#f8c83a', 0.4, 0.3); } },
        sunflower(x) { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const a = -10 + i * 5, b = -4.6 + j * 6.4; line(x, [[a, b + 2.4], [a, b]], 0.8, '#3f7a30'); flower(x, a, b - 1, 2.6, '#f8c42c', '#7a4420', 7); } },
    };
    const DONE = {
        farm(x, h, res) {
            const kind = res === 'wheat' ? 'wheat' : pick(rng(h * 1e9), ['wheat', 'cabbage', 'corn', 'sunflower', 'wheat']), p = P('M-13 -11Q0 -12.6 13 -11Q14.4 0 13 11Q0 12.4 -13 11Q-14.4 0 -13 -11Z');
            solid(x, p, kind === 'wheat' ? '#e8b83c' : '#a06a3a', 1.1, 1.4, 0.25, 0.3); x.save(); x.clip(p); for (let j = 0; j < 6; j++) curve(x, `M-14 ${-9 + j * 4.4}q14 1.6 28 0`, 0.7, 'rgba(70,36,16,0.4)');
            CROPS[kind](x); x.restore(); paint(x, p, null, 1.1);
        },
        mine(x) {
            solid(x, P('M-1 11Q-1 -3 6 -4Q14 -3 14 11Z'), '#a89478', 1, 1.6); paint(x, P('M2 11V4Q6.4 0 11 4V11Z'), '#2a1a20', 0.8);
            for (const l of [[[2, 11], [2, 3]], [[11, 11], [11, 3]], [[1, 3.4], [12, 3.4]]]) limb(x, l, [1.6, 1.6], '#b07a40', 0.6);
            solid(x, P('M4 11L3 7.4H9.4L8.6 11Z'), '#7a6a70', 0.7, 0.6); for (const a of [4.4, 6.2, 8]) oval(x, a, 7, 1.1, 1, '#f2c23c', 0.4);
        },
        quarry(x) { solid(x, P('M0 11L1 0L7 -3L14 1L14 11Z'), '#c8bca8', 1, 1.4); for (const [a, b, w, h] of [[1.4, 6, 5, 4.4], [7, 5.4, 6, 5], [3.4, 1.6, 5, 4], [9, 0.8, 4.4, 4]]) solid(x, boxPath(a, b, w, h, 0.6), '#e6dccb', 0.7, 0.8); },
        lumber(x) { for (const [a, b] of [[3, 9], [7.4, 9], [11.8, 9], [5.2, 5.4], [9.6, 5.4], [7.4, 1.8]]) { solid(x, ovalPath(a, b, 2.3, 2.1), '#b07440', 0.8, 0.6); oval(x, a, b, 1.4, 1.3, '#f0cc90', 0.4); } },
        pasture(x) {
            for (const [y, w] of [[-10, 12], [10.4, 13]]) { for (const o of [0, -2.4]) { line(x, [[-w, y + o], [w, y + o]], 1.8, INK); line(x, [[-w, y + o], [w, y + o]], 0.9, '#d0985a'); } for (let a = -w; a <= w; a += w / 3) limb(x, [[a, y + 1.4], [a, y - 4]], [1.3, 1.1], '#a8703c', 0.5); }
            const p = P('M6 9Q5 1 9 -0.6Q13 1 12.4 9Z'); solid(x, p, '#eec04a', 0.9, 1.2); for (const a of [7, 9, 11]) line(x, [[9, 0.4], [a, 8]], 0.4, '#a8741e');
        },
    };

    // ---- a stretch of the map: w x h tiles from tile x0, y0 -------------------------------------------
    const LAYERS = ['mountains', 'tundra', 'desert', 'plains', 'hills', 'snow', 'grass', 'forest'];
    const EDGE = { mountains: '#8a7e78', tundra: '#86886a', desert: '#cfa85c', plains: '#b8983c', hills: '#86983c', snow: '#9ab0d8', grass: '#569a3a', forest: '#3a7436' };
    const TUFTS = { mountains: ['#8a9458'], tundra: ['#8a8c5c', '#b878c8'], desert: ['#a8b45a'], plains: ['#a8a048', '#88a848'], hills: ['#7a9a3c'], snow: ['#b8c4d8'], grass: ['#3f8f38', '#5fae48'], forest: ['#2f7434', '#4a9440'] };
    const RING = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
    const bend = (u, v) => [u * T / 2 + (hash(u, v) - 0.5) * 12, v * T / 2 + (hash(u, v, 1) - 0.5) * 12];

    function part(x, x0, y0, w, h) {
        const at = (a, b) => { const t = tileAt(a, b); return t ? t.t : 'ocean'; }, land = t => t !== 'ocean' && t !== 'coast';
        const each = f => { for (let b = y0 - 2; b < y0 + h + 2; b++) for (let a = x0 - 2; a < x0 + w + 2; a++) f(a, b, at(a, b)); };
        const area = want => { const p = new Path2D(); let any = false; each((a, b, t) => { if (!want(t)) return; any = true; RING.forEach(([u, v], i) => { const q = bend(a * 2 + u, b * 2 + v); i ? p.lineTo(...q) : p.moveTo(...q); }); p.closePath(); }); return any ? p : null; };
        const stroke = (p, lw, c) => { x.lineWidth = lw; x.strokeStyle = c; x.stroke(p); };
        const fill = (p, t, lw) => { x.fillStyle = x.strokeStyle = pattern(x, t); x.lineWidth = lw; x.stroke(p); x.fill(p); };
        x.save(); x.translate(-x0 * T, -y0 * T); x.lineCap = x.lineJoin = 'round';
        x.beginPath(); x.rect(x0 * T, y0 * T, w * T + 1, h * T + 1); x.clip();
        x.fillStyle = pattern(x, 'ocean'); x.fillRect(x0 * T, y0 * T, w * T + 1, h * T + 1);
        const shallow = area(t => t !== 'ocean'), dry = area(land);
        if (shallow) { stroke(shallow, 11, 'rgba(120,196,226,0.35)'); fill(shallow, 'coast', 3); }
        if (dry) for (const [lw, c] of [[22, 'rgba(200,242,240,0.4)'], [16, 'rgba(244,255,255,0.8)'], [12.6, '#a8783c'], [10.6, '#f3d690']]) stroke(dry, lw, c);
        for (const t of LAYERS) { const p = area(v => v === t); if (p) { stroke(p, 6.4, EDGE[t]); fill(p, t, 4.6); } }
        each((a, b, t) => { // grass grows over the borders
            if (!land(t)) return;
            for (const [da, db] of [[1, 0], [0, 1]]) {
                const o = at(a + da, b + db); if (o === t || !land(o)) continue;
                for (let i = 0; i < 3; i++) { const q = hash(a * 4 + i, b, 5 + da), R = rng(q * 1e9); tuft(x, (a + (da ? 1 : (i + q) / 3)) * T - 2 + R() * 5, (b + (db ? 1 : (i + q) / 3)) * T + R() * 5, 2.6, pick(R, TUFTS[i % 2 ? o : t]), R); }
            }
        });
        roads(x, each, stroke);
        for (let b = y0 - 1; b < y0 + h + 2; b++) for (let a = x0 - 1; a < x0 + w + 1; a++) if (inb(a, b)) tile(x, a, b);
        x.restore();
    }
    function roads(x, each, stroke) {
        const is = (a, b) => { const t = tileAt(a, b); return !!t && (t.road || !!cityAt(a, b)); }, way = new Path2D();
        let any = false;
        each((a, b) => {
            if (!is(a, b)) return;
            any = true;
            const m = [(a + 0.5) * T, (b + 0.5) * T], to = [];
            for (const [p, q] of DIRS8) if (is(a + p, b + q) && !(p && q && (is(a + p, b) || is(a, b + q)))) to.push([m[0] + p * T / 2, m[1] + q * T / 2]);
            if (to.length === 2) { way.moveTo(...to[0]); way.quadraticCurveTo(...m, ...to[1]); } else if (!to.length) { way.moveTo(...m); way.lineTo(m[0] + 0.1, m[1]); } else for (const e of to) { way.moveTo(...m); way.lineTo(...e); }
        });
        if (any) for (const [lw, c] of [[8.4, 'rgba(70,40,24,0.7)'], [6.8, '#c99f68'], [4.2, '#ecd0a0'], [1, '#c8a06a']]) stroke(way, lw, c);
    }
    function tile(x, a, b) {
        const t = tileAt(a, b), kind = t.t, R = rng(hash(a, b, 9) * 1e9), px = a * T, py = b * T, cx = px + 16, town = !!cityAt(a, b);
        const put = (name, u, v, s) => stamp(x, name, px + u, py + v, s), wild = !t.imp && !town && !t.res && !t.road;
        if (t.imp && kind !== 'hills' && kind !== 'forest' && DONE[t.imp] && !town) { x.save(); x.translate(cx, py + 16); DONE[t.imp](x, hash(a, b, 4), t.res); x.restore(); }
        if (!town) switch (kind) {
            case 'forest': for (const [u, v] of t.imp ? [[7, 14], [17, 12], [27, 14], [6, 29]] : [[8, 13], [18, 11], [27, 14], [5, 23], [28, 25], [12, 31], [22, 32]]) put(R() < 0.16 ? pick(R, ['fir0', 'gold']) : 'oak' + Math.floor(R() * 4), u + R() * 3 - 1.5, v + R() * 2, 0.86 + R() * 0.2); break;
            case 'hills': put('hill' + Math.floor(R() * 3), 16, t.imp ? 21 : 27, t.imp ? 0.9 : 1); break;
            case 'mountains': put('crag' + Math.floor(R() * 3), 16, 29); break;
            case 'grass': if (wild && R() < 0.2) put(pick(R, ['oak1', 'apple', 'plum', 'bush', 'rose']), 8 + R() * 16, 14 + R() * 14); break;
            case 'plains': if (wild && R() < 0.12) put(pick(R, ['gold', 'bush', 'apple']), 8 + R() * 16, 14 + R() * 14); break;
            case 'desert': if (wild && R() < 0.5) put(pick(R, ['dune', 'dune', 'stones', 'fir1']), 10 + R() * 12, 12 + R() * 16); break;
            case 'tundra': if (wild && R() < 0.5) put(pick(R, ['heather', 'stones', 'heather', 'fir0']), 8 + R() * 16, 14 + R() * 14); break;
            case 'snow': if (wild && R() < 0.55) put(pick(R, ['snowfir0', 'snowfir1', 'snowfir0', 'stones']), 8 + R() * 16, 16 + R() * 12); break;
            case 'coast': if (wild && R() < 0.12) put('reeds', 8 + R() * 16, 14 + R() * 14); break;
        }
        if (t.imp && (kind === 'hills' || kind === 'forest') && !town) { x.save(); x.translate(cx, py + 18); if (t.imp === 'farm' || t.imp === 'pasture') { x.translate(0, 3); x.scale(0.86, 0.66); } DONE[t.imp](x, hash(a, b, 4), t.res); x.restore(); }
        if (t.res && !town) { x.save(); x.translate(px + 9.5, py + 10.5); x.scale(0.56, 0.56); oval(x, 1, 13, 12, 3.4, 'rgba(30,40,40,0.24)', 0); Icons.draw(x, t.res); x.restore(); }
    }
    // what the pictures of a stretch depend on, apart from the land itself
    function made(x0, y0, w, h) {
        let s = '';
        for (let b = y0 - 1; b < y0 + h + 2; b++) for (let a = x0 - 1; a < x0 + w + 1; a++) { const t = tileAt(a, b); if (t && (t.imp || t.road || cityAt(a, b))) s += `${a}.${b}${t.imp || ''}${t.road ? 'r' : ''}${cityAt(a, b) ? 'c' : ''};`; }
        return s + owners(x0, y0, w, h);
    }
    // who owns the tiles, and their neighbours, as far as borders() shows it
    function owners(x0, y0, w, h) { let s = '|'; for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) { const t = tileAt(x, y); s += t ? t.owner + ',' : ','; } return s; }
    // an embroidered ribbon along the edge of every village's land
    function borders(x, x0, y0, w, h) {
        const m = 2.2, own = (a, b) => { const t = tileAt(a, b); return t ? t.owner : -1; }, runs = {};
        x.save(); x.lineCap = 'round';
        for (let b = y0; b < y0 + h; b++) for (let a = x0; a < x0 + w; a++) {
            const o = own(a, b); if (o < 0) continue;
            const px = (a - x0) * T, py = (b - y0) * T, n = own(a, b - 1) !== o, s = own(a, b + 1) !== o, l = own(a - 1, b) !== o, r = own(a + 1, b) !== o, L = runs[o] = runs[o] || [];
            x.fillStyle = People.css(G.players[o].color); x.globalAlpha = 0.07; x.fillRect(px, py, T, T); x.globalAlpha = 1;
            const X = px + T, Y = py + T, lx = px + (l ? m : 0), rx = X - (r ? m : 0), ty = py + (n ? m : 0), by = Y - (s ? m : 0);
            if (n) L.push([lx, py + m, rx, py + m]); if (s) L.push([lx, Y - m, rx, Y - m]); if (l) L.push([px + m, ty, px + m, by]); if (r) L.push([X - m, ty, X - m, by]);
            // at an inner corner the ribbons of two neighbours meet over this tile's own corner
            for (const [dx, dy, p, q, cx, cy] of [[-1, -1, n, l, px, py], [1, -1, n, r, X, py], [-1, 1, s, l, px, Y], [1, 1, s, r, X, Y]]) if (!p && !q && own(a + dx, b + dy) !== o) L.push([cx, cy - dy * m, cx - dx * m, cy - dy * m], [cx - dx * m, cy, cx - dx * m, cy - dy * m]);
        }
        for (const o in runs) {
            const p = new Path2D(); for (const [a, b, c, d] of runs[o]) { p.moveTo(a, b); p.lineTo(c, d); }
            for (const [lw, c] of [[3.8, 'rgba(42,26,20,0.8)'], [2.4, People.css(G.players[o].color)]]) { x.lineWidth = lw; x.strokeStyle = c; x.stroke(p); }
            x.setLineDash([0, 5.3]); x.lineDashOffset = -2.6; x.lineWidth = 1.25; x.strokeStyle = 'rgba(255,251,232,0.9)'; x.stroke(p); x.setLineDash([]);
        }
        x.restore();
    }
    return { part, borders, made, hash };
})();
