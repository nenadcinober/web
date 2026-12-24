// The ground and the blocks. The level's own grid of plain tile numbers decides what is solid;
// here it is only read, to pick for every cell the picture that fits its neighbours: rounded edges
// beside a gap, a barrel's rim, a fringe of grass over the turf.
const Tiles = (() => {
    const { INK, TAU, rng, shade, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, mix } = Brush;
    const pick = Motifs.pick;
    const THEMES = {
        village: { stone: false, soil: ['#b87a48', '#8a5230', '#5e3420'], turf: ['#8ed850', '#58ac3c', '#2f7a34'], blades: ['#3c8a30', '#6cc04a', '#4a9c38', '#9ae060'], bloom: ['#fbf4e2', '#f6d23c', '#ee5a4a', '#7aa8f0', '#f07ab0'],
            brick: ['#d8643c', '#c8502c', '#e07a4c', '#b8442a'], mortar: '#f0dcb0', hard: '#d0c0a8' },
        river: { stone: false, soil: ['#a06a4c', '#74442f', '#4a2a28'], turf: ['#b8cc50', '#7a9c3c', '#45703a'], blades: ['#4a7a34', '#8aac40', '#648e38', '#d0d868'], bloom: ['#f8c0a0', '#f6d23c', '#e87a9a', '#fff0d0'],
            brick: ['#c85a40', '#b84a34', '#d47050', '#a43e30'], mortar: '#ecd0a8', hard: '#c8b0a4' },
        cellar: { stone: true, soil: ['#6e5444', '#4c382e', '#2e2220'], flag: ['#a88c70', '#947860', '#b89c7c'], brick: ['#a85a3e', '#944a34', '#b86a48', '#84402e'], mortar: '#5a4234', hard: '#a89480' },
        vineyard: { stone: false, soil: ['#cc9a58', '#a06c3a', '#6c4428'], turf: ['#b4d850', '#7cae3c', '#4a8034'], blades: ['#4c8a30', '#9ac044', '#6ca038', '#d0e068'], bloom: ['#fbf4e2', '#f6b43c', '#c86ad0', '#ee5a4a'],
            brick: ['#d8643c', '#c8502c', '#e07a4c', '#b8442a'], mortar: '#f0dcb0', hard: '#dcc8a0' },
        forest: { stone: false, soil: ['#6e5048', '#4c3638', '#2e222c'], turf: ['#5cb07c', '#34805c', '#1e5448'], blades: ['#23644c', '#58a874', '#357e58', '#88d09a'], bloom: ['#e8f0ff', '#b8a0f0', '#ffd86a', '#8ad0f0'],
            brick: ['#a4604a', '#8e4e40', '#b47256', '#7a4238'], mortar: '#c8b498', hard: '#a4a4b0', water: ['#c8ecf0', '#4a90a8', '#26587c', '#16305c'] },
        castle: { stone: true, soil: ['#565068', '#3a3450', '#221e34'], flag: ['#8a84a0', '#76708c', '#9c96b0'], brick: ['#7a6c8c', '#6a5c7c', '#8a7c9c', '#5c5070'], mortar: '#302a42', hard: '#9890ac' },
    };
    const DRAVA = ['#ffd8a0', '#8a9cd8', '#4a6cb8', '#2c3f88']; // the river at sunset, from the crest down
    const RUN = 6;       // the ground repeats after this many cells
    const WAVES = 8;     // frames of water and lava
    const SHINE = 8;     // frames of the light running over a ? block

    // ---- painters, each in a cell of its own ------------------------------------------------------------
    function soilStrip(x, th, W, seed, deep) {
        // RUN cells of earth, two deep and seamless at the ends; deep: for the lower half alone, which
        // is then stacked on itself, so nothing may cross its edges
        const R = rng(seed);
        x.fillStyle = grad(x, 0, 0, 0, T * 2, ...th.soil); x.fillRect(0, 0, W, T * 2);
        const wrapped = (a, r, draw) => { draw(a); if (a < r) draw(a + W); if (a > W - r) draw(a - W); };
        for (let i = 0; i < 46; i++) { // layers of clay, as long brush marks
            const a = R() * W, b = deep ? T + 5 + R() * (T - 10) : 14 + R() * 82, l = 30 + R() * 60, c = R() < 0.5 ? 'rgba(255,220,160,0.13)' : 'rgba(40,14,20,0.16)', w = 2 + R() * 4, d = R() * 5 - 2.5;
            wrapped(a, 100, q => curve(x, `M${q} ${b}q${l / 2} ${d} ${l} 0`, w, c));
        }
        for (let i = 0; i < 17; i++) { // stones
            const a = R() * W, b = deep ? T + 10 + R() * (T - 20) : 24 + R() * 66, r = 3 + R() * 5, c = pick(R, th.stone ? th.flag : ['#c8b49c', '#a8907c', '#dccab0']), t = R();
            wrapped(a, 12, q => solid(x, ovalPath(q, b, r * 1.35, r, t), shade(c, 1 - b / 300), 1.3, 1.4));
        }
        if (!th.stone && !deep) {
            for (let i = 0; i < 12; i++) { const a = R() * W, l = 8 + R() * 16, d = R() * 8 - 4; wrapped(a, 12, q => curve(x, `M${q} 14q${d} ${l * 0.5} ${d * 0.4} ${l}`, 1.4, 'rgba(240,214,160,0.5)')); }
            for (const [a, b] of [[58, 66], [214, 78]]) { // a worm at home
                curve(x, `M${a} ${b}q5 -6 10 0t10 0`, 5, INK); curve(x, `M${a} ${b}q5 -6 10 0t10 0`, 2.8, '#ee9a94');
            }
        }
    }
    function turf(x, th, W) {
        const wave = q => 13 + Math.sin(q / W * TAU * 6) * 2.4 + Math.sin(q / W * TAU * 11 + 1) * 1.4, p = new Path2D();
        p.moveTo(-8, -6); for (let q = -8; q <= W + 8; q += 4) p.lineTo(q, wave(q)); p.lineTo(W + 8, -6); p.closePath();
        x.fillStyle = 'rgba(30,10,20,0.3)'; x.save(); x.translate(0, 4); x.fill(p); x.restore();
        x.fillStyle = grad(x, 0, 0, 0, 16, ...th.turf); x.fill(p);
        const R = rng(8);
        for (let i = 0; i < W / 3; i++) { const q = i * 3, l = 5 + R() * 6; curve(x, `M${q} ${wave(q) - 1}q${R() * 2 - 1} ${-l * 0.5} ${R() * 3 - 1.5} ${-l}`, 1.6, pick(R, th.blades)); }
        x.beginPath(); for (let q = -8; q <= W + 8; q += 4) x.lineTo(q, wave(q)); x.lineWidth = 2; x.strokeStyle = INK; x.stroke();
        line(x, [[-8, 1.2], [W + 8, 1.2]], 2.4, 'rgba(255,255,190,0.5)');
    }
    function flags(x, th, W) {
        // worn paving stones on top of the earth
        const R = rng(31);
        for (const [y, h, off, w] of [[0, 17, 0, 48], [17, 13, 24, 48]]) for (let a = -48 + off; a < W + 48; a += w) {
            const k = Math.round((a - off) / w + 6) % (W / w), c = th.flag[(k * 5 + (y ? 1 : 0)) % 3];
            solid(x, boxPath(a + 0.8, y + 0.8, w - 1.6, h - 1, 3), c, 1.6, 2, 0.24, 0.34);
            const s = rng(k * 7 + y); curve(x, `M${a + 8 + s() * 20} ${y + 4}l${3 + s() * 5} ${h * 0.5}`, 1, 'rgba(30,16,26,0.4)');
        }
        x.fillStyle = 'rgba(20,8,20,0.35)'; x.fillRect(0, 31, W, 4);
    }
    // the side of the ground where a gap begins: k -1 left, 1 right
    function edge(x, th, k, top) {
        const a = k < 0 ? 0 : T, i = k < 0 ? 1 : -1;
        x.save(); x.globalCompositeOperation = 'source-atop';
        x.fillStyle = grad(x, a, 0, a + i * 15, 0, 'rgba(30,8,24,0.55)', 'rgba(30,8,24,0)'); x.fillRect(0, 0, T, T);
        x.restore();
        if (top) { // round off the shoulder
            x.save(); x.globalCompositeOperation = 'destination-out'; x.fill(P(`M${a} 0L${a + i * 9} 0Q${a + i * 1} 1 ${a} 10Z`)); x.restore();
            curve(x, `M${a + i * 12} 0.8Q${a + i * 1.4} 1 ${a + i * 1.2} 12L${a + i * 1.2} 50`, 2.4, INK);
        } else line(x, [[a + i * 1.2, -2], [a + i * 1.2, 52]], 2.4, INK);
        if (!th.stone && top) for (const [b, l] of [[14, 9], [19, 6]]) leaf(x, a + i * 3, b, l, 2.6, k < 0 ? 1.2 : 1.9, th.blades[1], 0.8);
    }
    function brick(x, th, v) {
        const R = rng(50 + v);
        x.fillStyle = th.mortar; x.fillRect(0, 0, T, T);
        for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) {
            const a = i * 24 - (r % 2) * 12 + 1, c = shade(pick(R, th.brick), 0.94 + R() * 0.14);
            solid(x, boxPath(a, r * 12 + 1, 22, 10, 2), c, 1.2, 1.6, 0.26, 0.36);
            if (R() < 0.3) curve(x, `M${a + 5} ${r * 12 + 6}q4 -2 8 0`, 0.9, 'rgba(60,20,16,0.45)');
        }
        x.lineWidth = 2; x.strokeStyle = INK; x.strokeRect(1, 1, T - 2, T - 2);
    }
    // a painted dowry chest. shine: where the light is, or null for one that has been emptied
    function chest(x, shine) {
        const open = shine === null, base = open ? ['#a87a54', '#8a5e3e', '#64402c'] : ['#ffe07a', '#f6b42a', '#d8841c'];
        const p = boxPath(1.4, 1.4, T - 2.8, T - 2.8, 5);
        solid(x, p, grad(x, 0, 0, 0, T, ...base), 2.6, 3, 0.28, 0.42);
        paint(x, boxPath(7, 7, 34, 34, 4), open ? 'rgba(50,24,16,0.35)' : '#ffeeb4', 1.6, open ? 'rgba(40,20,14,0.7)' : '#a8501c');
        for (const [a, b] of [[7, 7], [41, 7], [7, 41], [41, 41]]) solid(x, ovalPath(a, b, 3, 3), open ? '#7a5a44' : '#e02c26', 1.2, 0.8);
        if (open) { for (let i = 0; i < 3; i++) line(x, [[10, 16 + i * 8], [38, 16 + i * 8]], 1.1, 'rgba(40,18,12,0.4)'); return; }
        for (const [a, b, r] of [[14, 13, 0.6], [34, 13, 2.5], [14, 35, -0.6], [34, 35, -2.5]]) leaf(x, a, b, 7, 2.4, r, '#5cac3e', 0.7);
        x.font = '30px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        x.lineWidth = 6; x.strokeStyle = INK; x.strokeText('?', 24, 35); x.fillStyle = '#e02c26'; x.fillText('?', 24, 35);
        x.save(); x.beginPath(); x.rect(18, 8, 14, 11); x.clip(); x.fillStyle = '#ff7a5a'; x.fillText('?', 24, 35); x.restore();
        x.save(); x.clip(p); x.fillStyle = 'rgba(255,255,255,0.62)';
        const a = mix(-30, 76, shine); x.fill(polyPath([[a, 0], [a + 9, 0], [a - 7, T], [a - 16, T]])); x.fill(polyPath([[a + 13, 0], [a + 16, 0], [a, T], [a - 3, T]]));
        x.restore();
    }
    function stoneBlock(x, th, v) {
        const p = boxPath(1.2, 1.2, T - 2.4, T - 2.4, 4), c = th.hard;
        solid(x, p, grad(x, 0, 0, T, T, shade(c, 1.16), c, shade(c, 0.82)), 2.4, 4, 0.28, 0.44);
        paint(x, boxPath(9, 9, 30, 30, 3), shade(c, 0.94), 1.4, 'rgba(50,30,40,0.55)');
        curve(x, 'M10 38L38 38L38 10', 1.4, 'rgba(255,255,255,0.4)');
        const dark = shade(c, 0.66); // a rosette, a tulip or a heart cut into the face
        if (v === 0) for (let i = 0; i < 6; i++) leaf(x, 24, 24, 11, 3.4, i / 6 * TAU, dark, 0.7);
        if (v === 1) { curve(x, 'M24 34V22M24 32q-8 0 -9 -7M24 32q8 0 9 -7', 2.4, dark); paint(x, P('M17 14L21 18L24 12L27 18L31 14Q33 25 24 25Q15 25 17 14Z'), dark, 0); }
        if (v === 2) paint(x, Brush.heartPath(24, 24, 10), dark, 0);
        const R = rng(90 + v); for (let i = 0; i < 5; i++) oval(x, 6 + R() * 36, 4 + R() * 40, 1.2, 0.9, 'rgba(50,30,40,0.35)', 0);
    }
    // two cells wide; part: 0 the rim, 1 the staves below it
    function barrel(x, part) {
        const W = T * 2, wood = ['#b87440', '#a4622e', '#c88650'];
        x.save(); x.beginPath(); x.rect(0, 0, W, T); x.clip();
        const body = boxPath(4, part ? -10 : 4, W - 8, T + 20, part ? 0 : 6);
        x.save(); x.clip(body);
        for (let i = 0; i < 7; i++) { const a = 4 + i * 12.6; x.fillStyle = wood[(i * 2) % 3]; x.fillRect(a, 0, 13, T); line(x, [[a, 0], [a, T]], 1.5, 'rgba(60,26,12,0.75)'); curve(x, `M${a + 5} 0q2 ${T / 2} 0 ${T}`, 0.9, 'rgba(70,30,12,0.4)'); }
        x.fillStyle = grad(x, 4, 0, W - 4, 0, 'rgba(50,14,24,0.5)', 'rgba(255,236,190,0.34)', 'rgba(255,220,170,0.06)', 'rgba(50,14,24,0.3)', 'rgba(50,14,24,0.6)'); x.fillRect(0, 0, W, T);
        x.restore();
        paint(x, body, null, 2.6);
        const hoop = y => { const p = boxPath(2.4, y, W - 4.8, 8, 2); solid(x, p, grad(x, 0, 0, W, 0, '#5a5464', '#a8a4b8', '#6a6478', '#46404e'), 1.8, 1.4); for (const a of [12, 48, 84]) oval(x, a, y + 4, 1.5, 1.5, '#e0d8c8', 0.7); };
        if (part) { hoop(28); }
        else {
            hoop(30);
            const rim = boxPath(1.4, 1.4, W - 2.8, 12, 4); solid(x, rim, grad(x, 0, 0, W, 0, '#8a5230', '#e0a468', '#c08448', '#7a4628'), 2.4, 2.2, 0.26, 0.4);
            // a bunch of grapes painted on the front
            for (const [a, b] of [[44, 20], [50, 20], [47, 25]]) solid(x, ovalPath(a + 1, b, 3.4, 3.4), '#8a4aa8', 1, 1); leaf(x, 53, 18, 9, 3.6, -0.3, '#6cb84c', 0.9); leaf(x, 42, 18, 9, 3.6, 3.5, '#6cb84c', 0.9);
        }
        x.restore();
    }
    function bridge(x) {
        solid(x, boxPath(-3, 1.4, T + 6, 15, 2), '#b87440', 2.2, 2.4);
        for (const a of [0, 16, 32, 48]) line(x, [[a, 2], [a, 16]], 1.8, INK);
        for (const a of [8, 24, 40]) { oval(x, a, 5.4, 1.3, 1.3, '#4a3a40', 0); curve(x, `M${a - 5} 11q5 -2 10 0`, 1, 'rgba(70,30,12,0.55)'); }
        for (let i = 0; i < 4; i++) for (const [w, c] of [[4.4, INK], [2.2, '#8a849c']]) { x.beginPath(); x.ellipse(6 + i * 12, 23, 5, 3.4, 0, 0, TAU); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
    }
    function rampart(x, th, v) {
        const R = rng(120 + v);
        x.fillStyle = th.mortar; x.fillRect(0, 0, T, T);
        for (const [a, b, w, h] of v % 2 ? [[1, 1, 28, 22], [31, 1, 16, 22], [1, 25, 14, 22], [17, 25, 30, 22]] : [[1, 1, 18, 22], [21, 1, 26, 22], [1, 25, 30, 22], [33, 25, 14, 22]]) solid(x, boxPath(a, b, w, h, 3), shade(pick(R, th.stone ? th.flag : [th.hard]), 0.72 + R() * 0.16), 1.6, 2.4, 0.3, 0.26);
        if (v === 2) for (let i = 0; i < 9; i++) leaf(x, 4 + R() * 40, R() * 20, 6, 2.6, R() * TAU, '#5a7a4a', 0.6);
        if (v === 3) curve(x, 'M20 6l5 9l-4 7l6 9', 1.5, 'rgba(20,10,26,0.7)');
    }
    // the surface of the river or of the embers; two cells to a wave, c 0 or 1, f the frame
    function surface(x, c, f, lava, [foam, mid, low] = DRAVA) {
        const ph = f / WAVES * TAU, y = q => 14 + Math.sin((q + c * T) / (T * 2) * TAU * 2 - ph) * 3 + Math.sin((q + c * T) / (T * 2) * TAU + ph) * 2, p = new Path2D();
        p.moveTo(-4, T + 4); for (let q = -4; q <= T + 4; q += 3) p.lineTo(q, y(q)); p.lineTo(T + 4, T + 4); p.closePath();
        x.fillStyle = lava ? grad(x, 0, 8, 0, T, '#ffe25a', '#ff8a1c', '#e2401a') : grad(x, 0, 8, 0, T, foam, mid, low); x.fill(p);
        const ridge = (d, w, col) => { x.beginPath(); for (let q = -4; q <= T + 4; q += 3) x.lineTo(q, y(q) + d); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
        ridge(4.4, 2.6, lava ? 'rgba(255,250,180,0.9)' : 'rgba(255,250,236,0.85)'); ridge(0, 2.2, lava ? '#7a1a08' : INK);
        for (const [a, b, l] of [[8, 28, 14], [28, 37, 16]]) curve(x, `M${a + Math.sin(ph + b) * 4} ${b}q${l / 2} ${lava ? 3 : -3} ${l} 0`, 2, lava ? 'rgba(255,230,90,0.7)' : 'rgba(255,240,220,0.5)');
        if (lava) { const b = f / WAVES; oval(x, 30, 32 - b * 14, 3 + b * 3, 3 + b * 2.4, b < 0.85 ? '#ffd23c' : null, 1.2, 'rgba(160,40,10,0.7)'); }
    }
    function deep(x, c, f, lava, [, , top, bed] = DRAVA) {
        x.fillStyle = lava ? grad(x, 0, 0, 0, T, '#e2401a', '#a81e14') : grad(x, 0, 0, 0, T, top, bed); x.fillRect(0, 0, T, T);
        const ph = f / WAVES * TAU;
        for (const [a, b, l] of [[4, 10, 16], [24, 24, 18], [8, 38, 14]]) curve(x, `M${a + Math.sin(ph + b + c * 2) * 4} ${b}q${l / 2} -3 ${l} 0`, 2, lava ? 'rgba(255,170,50,0.55)' : 'rgba(200,214,255,0.32)');
        if (lava) for (const [a, b] of [[14, 20], [38, 34]]) oval(x, a + c * 5, b, 5, 2.6, 'rgba(90,14,14,0.45)', 0);
    }
    // blades and flowers standing on the turf, in a cell of their own above it
    function fringe(x, th, W) {
        const R = rng(77);
        for (let i = 0; i < W / 4.6; i++) { const q = i * 4.6 + R() * 3, l = 4 + R() * 8, d = R() * 6 - 3, c = pick(R, th.blades); for (const o of [0, W, -W]) if (q + o > -9 && q + o < W + 9) curve(x, `M${q + o} ${T + 2}q${d * 0.2} ${-l * 0.6} ${d} ${-l - 2}`, 1.7, c); }
        for (let i = 0; i < 7; i++) { const q = 18 + i * (W - 36) / 6 + R() * 8 - 4, l = 8 + R() * 6; line(x, [[q, T + 1], [q + 1, T - l]], 1.4, th.blades[0]); flower(x, q + 1, T - l, 3.2 + R(), th.bloom[i % th.bloom.length], i % 2 ? '#e8801c' : '#ffd43a'); }
    }

    // ---- the atlas -----------------------------------------------------------------------------------------
    // name → index in the theme's sheet; the same for every theme
    const NAMES = [], INDEX = {};
    const name = n => { INDEX[n] = NAMES.length; NAMES.push(n); };
    for (const row of ['top', 'soil', 'core']) for (const e of ['', 'L', 'R', 'LR']) for (let i = 0; i < RUN; i++) name(row + e + i);
    for (let i = 0; i < RUN; i++) name('grass' + i);
    for (let i = 0; i < 4; i++) name('brick' + i);
    for (let i = 0; i < SHINE; i++) name('chest' + i);
    name('used');
    for (let i = 0; i < 3; i++) name('hard' + i);
    for (const n of ['btl', 'btr', 'bl', 'br', 'bridge']) name(n);
    for (let i = 0; i < 4; i++) name('wall' + i);
    for (const n of ['water', 'waterDeep', 'lava', 'lavaDeep']) for (const c of [0, 1]) for (let f = 0; f < WAVES; f++) name(`${n}${c}_${f}`);
    const COLS = 16, GAP = 2; // cells stand GAP pixels apart, each one painted a little past its edge

    function build(scene, theme) {
        const key = 'plocice_' + theme;
        if (scene.textures.exists(key)) return key;
        const th = THEMES[theme], W = RUN * T, px = T * RES + GAP * 2, rows = Math.ceil(NAMES.length / COLS);
        const [c, x] = Brush.canvas(px * COLS, px * rows, 1);
        const cell = (n, draw) => {
            const i = INDEX[n], a = (i % COLS) * px, b = Math.floor(i / COLS) * px;
            x.save(); x.beginPath(); x.rect(a, b, px, px); x.clip(); x.translate(a + GAP, b + GAP); x.scale(RES, RES); draw(x); x.restore();
        };
        // the ground is painted as one long strip and cut up
        const strip = (h, draw) => { const [s, y] = Brush.canvas(W, h); draw(y); return s; };
        const ground = strip(T * 2, y => { soilStrip(y, th, W, theme.length * 77); (th.stone ? flags : turf)(y, th, W); });
        // below that the same darkest earth goes on however deep a terrace is
        const core = strip(T, y => { y.translate(0, -T); soilStrip(y, { ...th, soil: [th.soil[2], th.soil[2]] }, W, theme.length * 91, true); });
        const cut = (img, i, y) => { for (const o of [0, W, -W]) x.drawImage(img, o - i * T, -y, W, img.height / RES); };
        for (let i = 0; i < RUN; i++) {
            for (const [row, img, y] of [['top', ground, 0], ['soil', ground, T], ['core', core, 0]]) for (const e of ['', 'L', 'R', 'LR']) cell(row + e + i, () => { cut(img, i, y); if (e.includes('L')) edge(x, th, -1, row === 'top'); if (e.includes('R')) edge(x, th, 1, row === 'top'); });
        }
        if (!th.stone) { const g = strip(T + 2, y => fringe(y, th, W)); for (let i = 0; i < RUN; i++) cell('grass' + i, () => cut(g, i, 0)); }
        for (let i = 0; i < 4; i++) { cell('brick' + i, () => brick(x, th, i)); cell('wall' + i, () => rampart(x, th, i)); }
        for (let i = 0; i < SHINE; i++) cell('chest' + i, () => chest(x, i / (SHINE - 1)));
        cell('used', () => chest(x, null));
        for (let i = 0; i < 3; i++) cell('hard' + i, () => stoneBlock(x, th, i));
        for (const [n, part, o] of [['btl', 0, 0], ['btr', 0, T], ['bl', 1, 0], ['br', 1, T]]) cell(n, () => { x.translate(-o, 0); barrel(x, part); });
        cell('bridge', () => bridge(x));
        for (const c of [0, 1]) for (let f = 0; f < WAVES; f++) for (const l of ['water', 'lava']) {
            cell(`${l}${c}_${f}`, () => surface(x, c, f, l === 'lava', th.water)); cell(`${l}Deep${c}_${f}`, () => deep(x, c, f, l === 'lava', th.water));
        }
        const tex = Brush.register(scene, key, c);
        NAMES.forEach((n, i) => tex.add(n, 0, (i % COLS) * px + GAP, Math.floor(i / COLS) * px + GAP, T * RES, T * RES));
        tex.firstFrame = '__BASE'; // a tileset is measured by the texture's first frame
        return key;
    }

    // ---- the level as it is seen -----------------------------------------------------------------------------
    // Follows the solid layer; `set` is the way to alter a cell of both.
    class View {
        constructor(scene, layer, theme) {
            this.solid = layer; this.theme = theme;
            const w = this.w = layer.layer.width, h = layer.layer.height, key = build(scene, theme), cells = T * RES;
            const lay = depth => {
                const map = scene.make.tilemap({ tileWidth: cells, tileHeight: cells, width: w, height: h });
                const l = map.createBlankLayer('l', map.addTilesetImage(key, key, cells, cells, GAP, GAP * 2), 0, 0).setScale(TS).setDepth(depth);
                // the camera's zoom is not something Phaser's own culling reckons with here
                l.cullCallback = (data, cam, out) => {
                    out.length = 0;
                    const a = Math.max(0, Math.floor(cam.scrollX / T)), b = Math.min(w - 1, a + VW / T + 1);
                    for (let y = 0; y < h; y++) for (let q = a; q <= b; q++) { const t = data.data[y][q]; if (t && t.index >= 0 && t.visible) out.push(t); }
                    return out;
                };
                return l;
            };
            this.layer = lay(10); this.grass = lay(22);
            this.moving = [];
            for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) this.paint(q, y);
        }
        at(q, y) { const t = q < 0 || q >= this.w ? null : this.solid.getTileAt(q, y); return t ? t.index : -1; }
        show(layer, q, y, n) { if (n === null) layer.removeTileAt(q, y); else layer.putTileAt(INDEX[n], q, y); }
        // the picture for one cell
        look(q, y) {
            const t = this.at(q, y), v = (q * 7 + y * 13) % 11;
            const earth = i => i === TILE.TOP || i === TILE.DIRT;
            if (earth(t)) {
                const ends = (earth(this.at(q - 1, y)) || q === 0 ? '' : 'L') + (earth(this.at(q + 1, y)) || q === this.w - 1 ? '' : 'R');
                if (t === TILE.TOP || this.at(q, y - 1) === TILE.TOP) return (t === TILE.TOP ? 'top' : 'soil') + ends + q % RUN;
                return 'core' + ends + (q + y * 2) % RUN; // each row shifted, or the stones would stand in columns
            }
            const wet = { [TILE.WATER_T]: 'water', [TILE.WATER]: 'waterDeep', [TILE.LAVA_T]: 'lava', [TILE.LAVA]: 'lavaDeep' }[t];
            if (wet) return wet + q % 2 + '_0';
            switch (t) {
                case TILE.BRICK: return 'brick' + v % 4;
                case TILE.Q: return 'chest0';
                case TILE.USED: return 'used';
                case TILE.HARD: return 'hard' + v % 3;
                case TILE.BTL: return 'btl'; case TILE.BTR: return 'btr'; case TILE.BL: return 'bl'; case TILE.BR: return 'br';
                case TILE.BRIDGE: return 'bridge';
                case TILE.WALL: return 'wall' + (v === 4 ? 2 : v === 7 ? 3 : v % 2);
            }
            return null;
        }
        set(q, y, index) { // null empties the cell
            if (index === null) this.solid.removeTileAt(q, y); else this.solid.putTileAt(index, q, y);
            this.paint(q, y);
        }
        paint(q, y) {
            const n = this.look(q, y);
            this.hide(q, y);
            this.show(this.layer, q, y, n);
            if (n === 'chest0') this.moving.push([q, y, 'chest', SHINE, 14, 26]);
            else if (n && n.endsWith('_0')) this.moving.push([q, y, n.slice(0, -1), WAVES, 7]);
            if (y > 0) this.show(this.grass, q, y - 1, !THEMES[this.theme].stone && this.at(q, y) === TILE.TOP && !SOLID.includes(this.at(q, y - 1)) ? 'grass' + q % RUN : null);
        }
        // takes a block out of the picture for as long as it jumps, and returns one to throw up instead
        lift(q, y) {
            const n = this.look(q, y);
            this.hide(q, y);
            return picture(this.solid.scene, this.theme, n).setPosition((q + 0.5) * T, (y + 0.5) * T);
        }
        hide(q, y) { this.show(this.layer, q, y, null); this.moving = this.moving.filter(m => m[0] !== q || m[1] !== y); }
        // runs the water, the embers and the light on the chests; rest is how many frames it waits between
        update(seconds, left) {
            const a = left / T - 1, b = a + VW / T + 2;
            for (const [q, y, n, frames, rate, rest = 0] of this.moving) {
                if (q < a || q > b) continue;
                const f = Math.floor(seconds * rate) % (frames + rest), t = this.layer.getTileAt(q, y);
                if (t) t.index = INDEX[n + (f < frames ? f : 0)];
            }
        }
    }
    // one cell as a picture
    const picture = (scene, theme, n) => scene.add.image(0, 0, build(scene, theme), n).setScale(TS);

    return { View, build, picture, RUN };
})();
