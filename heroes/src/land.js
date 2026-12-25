// The land of the adventure map, painted in squares of 256 units that join on every side, and what
// grows and rises on it. Whatever is painted here can't be walked through, apart from the ground.
const Land = (() => {
    const { INK, TAU, K, canvas, rng, pick, shade, grad, glow, P, polyPath, ovalPath, paint, solid, oval, line, curve, leaf, flower } = Brush;
    const { THINGS, tree, poplar, tuft } = Field;
    const S = 256, TILE = 32;

    // ---- the ground -----------------------------------------------------------------------------
    // n things strewn over the square; what crosses an edge comes in again on the other side
    function strew(x, R, n, reach, f) {
        for (let i = 0; i < n; i++) {
            const a = R() * S, b = R() * S, seed = R() * 1e9;
            for (const u of [a - S, a, a + S]) for (const v of [b - S, b, b + S]) if (u > -reach && v > -reach && u < S + reach && v < S + reach) { x.save(); x.translate(u, v); f(rng(seed)); x.restore(); }
        }
    }
    const patches = (x, R, cols, n = 16) => strew(x, R, n, 70, r => { x.scale(1, 0.7); const c = pick(r, cols); glow(x, 0, 0, 24 + r() * 44, c, c.replace(/[\d.]+\)$/, '0)')); });
    const blades = (x, R, cols, n) => strew(x, R, n, 6, r => curve(x, `M0 0q${r() * 2 - 1} -2 ${r() * 4 - 2} ${-3.4 - r() * 1.8}`, 0.75, pick(r, cols)));
    const petals = (x, R, cols, n) => strew(x, R, n, 6, r => { line(x, [[0, 0], [0.4, -2.6]], 0.7, '#2f7a30'); flower(x, 0.4, -3, 1.9, pick(r, cols)); });
    const pebbles = (x, R, cols, n) => strew(x, R, n, 6, r => solid(x, ovalPath(0, 0, 1.4 + r() * 1.8, 1 + r() * 0.9), pick(r, cols), 0.6, 0.6, 0.25, 0.4));
    const waves = (x, R, n, w, up, low) => strew(x, R, n, 40, r => { const l = 10 + r() * 16, d = `q${l * 0.25} -2.6 ${l * 0.5} 0t${l * 0.5} 0`; curve(x, `M0 1.4${d}`, w, low); curve(x, `M0 0${d}`, w, up); });
    const GROUND = {
        [T.WATER]: ['#3f8fc8', (x, R) => {
            patches(x, R, ['rgba(20,70,150,0.3)', 'rgba(120,214,226,0.26)'], 18); waves(x, R, 110, 1.1, 'rgba(214,244,255,0.6)', 'rgba(16,62,130,0.35)');
            strew(x, R, 5, 10, r => { for (const [a, b] of [[0, 0], [6, 2.4]]) solid(x, P(`M${a} ${b}l4 -1A4 2.6 0 1 1 ${a + 3} ${b - 1.6}Z`), '#5cae50', 0.7, 0.6); if (r() < 0.7) flower(x, 1, -1.6, 2.6, r() < 0.5 ? '#fff6fa' : '#f2a0c0', '#f6d23c'); });
        }],
        [T.GRASS]: ['#74ba4a', (x, R) => { patches(x, R, ['rgba(24,96,46,0.2)', 'rgba(224,240,120,0.26)']); blades(x, R, ['rgba(40,110,44,0.6)', 'rgba(60,140,50,0.55)', 'rgba(204,236,120,0.7)', 'rgba(150,210,90,0.7)'], 1300); petals(x, R, ['#fffaf0', '#fffaf0', '#f6d23c', '#e8412e', '#f2a0c0', '#5a8ae0'], 26); }],
        [T.DIRT]: ['#b98852', (x, R) => { // ploughed for the winter
            for (let i = 0; i < 32; i++) for (const [o, w, c] of [[0, 2.6, 'rgba(84,44,26,0.36)'], [3.4, 1.7, 'rgba(250,212,154,0.36)']]) curve(x, `M-8 ${i * 8 + o}q34 3 68 0t68 0t68 0t68 0`, w, c);
            patches(x, R, ['rgba(80,40,24,0.24)', 'rgba(250,206,130,0.24)']); pebbles(x, R, ['#d8b484', '#8f6240', '#c8a078'], 60); strew(x, R, 46, 8, r => leaf(x, 0, 0, 4.4, 1.9, r() * TAU, pick(r, ['#e8842a', '#f0b43a', '#c8482a']), 0.5)); blades(x, R, ['#c8a850', '#8a9a48'], 60);
        }],
        [T.SAND]: ['#f3d690', (x, R) => { patches(x, R, ['rgba(196,132,58,0.2)', 'rgba(255,252,226,0.5)']); waves(x, R, 120, 1.2, 'rgba(255,252,226,0.85)', 'rgba(190,134,60,0.45)'); pebbles(x, R, ['#d8c4a0', '#c8a878', '#f8ecd0'], 26); strew(x, R, 12, 8, r => tuft(x, -2, 0, 2.6, pick(r, ['#a8b45a', '#8a9a48']), r)); }],
        [T.SNOW]: ['#eaf1fc', (x, R) => { patches(x, R, ['rgba(120,150,216,0.26)', 'rgba(255,255,255,0.9)'], 24); waves(x, R, 46, 1.4, 'rgba(255,255,255,0.95)', 'rgba(120,150,214,0.36)'); strew(x, R, 40, 3, r => paint(x, Brush.starPath(0, 0, 1.4 + r(), 4, 0.3), '#fff', 0.3, 'rgba(110,150,220,0.6)')); strew(x, R, 8, 8, r => tuft(x, -2, 0, 2.2, pick(r, ['#b8a878', '#8aa0b8']), r)); }],
        [T.SWAMP]: ['#6c9858', (x, R) => {
            patches(x, R, ['rgba(20,60,50,0.3)', 'rgba(210,230,140,0.22)']); blades(x, R, ['rgba(30,84,50,0.6)', 'rgba(60,120,60,0.6)', 'rgba(184,210,110,0.6)'], 620);
            strew(x, R, 15, 30, r => { const w = 10 + r() * 13, p = P(`M${-w} 0Q${-w} -5 ${-w * 0.2} -5Q${w} -6 ${w} 0Q${w} 5 0 5Q${-w} 6 ${-w} 0Z`); x.fillStyle = 'rgba(92,168,168,0.75)'; x.fill(p); x.lineWidth = 0.9; x.strokeStyle = 'rgba(30,70,56,0.6)'; x.stroke(p); curve(x, `M${-w * 0.5} -1q4 -1.6 9 0M-1 2q3 -1.4 7 0`, 0.8, 'rgba(220,248,236,0.8)'); if (r() < 0.6) { solid(x, ovalPath(w * 0.4, 1, 3, 1.7), '#5cae50', 0.6, 0.5); flower(x, w * 0.4, 0, 1.9, '#fff6fa'); } });
            strew(x, R, 34, 8, r => tuft(x, -2, 0, 3, pick(r, ['#3f7a40', '#5a9a48', '#86ac50']), r));
        }],
        [T.ROUGH]: ['#b8a862', (x, R) => { patches(x, R, ['rgba(100,66,34,0.24)', 'rgba(214,224,130,0.32)']); strew(x, R, 12, 26, r => oval(x, 0, 0, 10 + r() * 14, 4 + r() * 4, 'rgba(226,206,160,0.5)', 0)); blades(x, R, ['rgba(110,110,50,0.6)', 'rgba(140,140,64,0.6)', 'rgba(236,226,156,0.7)'], 640); pebbles(x, R, ['#c4bcb8', '#a8a0a4', '#dcd0c0'], 100); petals(x, R, ['#b07ad0', '#fffaf0', '#f6d23c'], 12); }],
        [T.LAVA]: ['#6c4048', (x, R) => {
            patches(x, R, ['rgba(26,8,18,0.34)', 'rgba(255,120,50,0.16)']); pebbles(x, R, ['#5a4450', '#7f5f66', '#4a3844'], 110);
            strew(x, R, 15, 60, r => { let a = 0, b = 0, d = r() * TAU; const pts = [[0, 0]]; for (let i = 0; i < 5; i++) { d += (r() - 0.5) * 1.5; a += Math.cos(d) * 9; b += Math.sin(d) * 6; pts.push([a, b]); } for (const [w, c] of [[6.4, 'rgba(255,90,20,0.2)'], [3.4, '#2a1418'], [2, '#e2481c'], [0.9, '#ffd25a']]) line(x, pts, w, c); });
            strew(x, R, 40, 3, () => oval(x, 0, 0, 0.8, 0.7, '#ffc850', 0));
        }],
    };
    const squares = {};
    // a brush dipped in this land, for a context whose unit is one unit of the map
    function pattern(x, t) {
        if (!squares[t]) { const [c, y] = canvas(S, S), [base, f] = GROUND[t]; y.fillStyle = base; y.fillRect(0, 0, S, S); f(y, rng(t * 977 + 13)); squares[t] = c; }
        const p = x.createPattern(squares[t], 'repeat');
        p.setTransform(new DOMMatrix([1 / K, 0, 0, 1 / K, 0, 0]));
        return p;
    }

    // ---- one part of the map: n x n tiles from tile x0, y0 -------------------------------------------
    const LAYERS = [T.SWAMP, T.DIRT, T.SAND, T.ROUGH, T.LAVA, T.GRASS, T.SNOW];
    const hash = (a, b, s = 0) => { let n = Math.imul(a * 374761393 + b * 668265263 + s * 974711, 1274126177); n ^= n >>> 13; n = Math.imul(n, 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    // corners and middles of the sides of the tiles, a little out of place so that borders wander
    const bend = (u, v) => [u * TILE / 2 + (hash(u, v) - 0.5) * 13, v * TILE / 2 + (hash(u, v, 1) - 0.5) * 13];
    const RING = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
    const EDGE = { [T.SWAMP]: '#3f6a40', [T.DIRT]: '#7a5030', [T.SAND]: '#b88a4a', [T.ROUGH]: '#7a6a3a', [T.LAVA]: '#34202c', [T.GRASS]: '#3f8038', [T.SNOW]: '#8aa4d4' };
    const TUFTS = { [T.SWAMP]: ['#3f7a40', '#86ac50'], [T.DIRT]: ['#c8a850', '#8a9a48'], [T.SAND]: ['#a8b45a', '#8a9a48'], [T.ROUGH]: ['#8a9440', '#6a8438'], [T.LAVA]: ['#3a2430', '#8a4a3a'], [T.GRASS]: ['#3f8f38', '#5fae48'], [T.SNOW]: ['#b8a878', '#8aa0b8'] };
    // plants: what stands there, [picture, x, y, mirrored] with its foot at x, y; its shadow falls on the ground
    function part(x, x0, y0, n, plants) {
        const { W, H, terrain, road } = G, at = (a, b) => a < 0 || b < 0 || a >= W || b >= H ? -1 : terrain[b * W + a];
        x.save(); x.translate(-x0 * TILE, -y0 * TILE); x.lineCap = x.lineJoin = 'round';
        const each = f => { for (let b = y0 - 2; b < y0 + n + 2; b++) for (let a = x0 - 2; a < x0 + n + 2; a++) f(a, b, at(a, b)); };
        const area = want => { const p = new Path2D(); let any = false; each((a, b, t) => { if (!want(t)) return; any = true; RING.forEach(([u, v], i) => { const q = bend(a * 2 + u, b * 2 + v); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }); p.closePath(); }); return any ? p : null; };
        const stroke = (p, w, c) => { x.lineWidth = w; x.strokeStyle = c; x.stroke(p); };
        x.fillStyle = pattern(x, T.WATER); x.fillRect(x0 * TILE, y0 * TILE, n * TILE + 1, n * TILE + 1);
        const land = area(t => t > 0);
        if (land) for (const [w, c] of [[25, 'rgba(190,236,240,0.35)'], [19, 'rgba(240,255,255,0.75)'], [16, '#a8783c'], [13.4, '#f3d690']]) stroke(land, w, c);
        for (const t of LAYERS) {
            const p = area(v => v === t); if (!p) continue;
            stroke(p, 8.6, EDGE[t]); x.fillStyle = x.strokeStyle = pattern(x, t); x.lineWidth = 6.4; x.stroke(p); x.fill(p);
        }
        // grass and flowers grow over the borders
        each((a, b, t) => {
            if (t <= 0) return;
            for (const [da, db] of [[1, 0], [0, 1]]) {
                const o = at(a + da, b + db); if (o === t || o < 0) continue;
                for (let i = 0; i < 4; i++) { const q = hash(a * 4 + i, b, 5 + da), u = a + (da ? 1 : (i + q) / 4), v = b + (db ? 1 : (i + q) / 4), c = o > 0 && i % 2 ? o : t, R = rng(q * 1e9); tuft(x, u * TILE - 2 + (R() - 0.5) * 7, v * TILE + 2 + (R() - 0.5) * 7, 3, pick(R, TUFTS[c]), R); }
            }
        });
        // roads bend through the middle of their tiles
        const isRoad = (a, b) => a >= 0 && b >= 0 && a < W && b < H && road[b * W + a], way = new Path2D(), square = new Path2D(); // square: where two roads run side by side
        each((a, b) => {
            if (!isRoad(a, b)) return;
            const m = [(a + 0.5) * TILE, (b + 0.5) * TILE], to = [];
            if (isRoad(a + 1, b) && isRoad(a, b + 1) && isRoad(a + 1, b + 1)) square.rect(...m, TILE, TILE);
            for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (isRoad(a + p, b + q) && !(p && q && (isRoad(a + p, b) || isRoad(a, b + q)))) to.push([m[0] + p * TILE / 2, m[1] + q * TILE / 2]);
            if (to.length === 2) { way.moveTo(...to[0]); way.quadraticCurveTo(...m, ...to[1]); }
            else if (!to.length) { way.moveTo(...m); way.lineTo(m[0] + 0.1, m[1]); } else for (const e of to) { way.moveTo(...m); way.lineTo(...e); }
        });
        for (const [w, c] of [[17.5, 'rgba(70,40,24,0.65)'], [15, '#c99f68'], [10, '#e4c48e'], [2.4, '#d0a870']]) { stroke(way, w, c); if (w > 3) { stroke(square, w, c); x.fillStyle = c; x.fill(square); } }
        each((a, b) => {
            if (!isRoad(a, b)) return;
            const R = rng(hash(a, b, 3) * 1e9), m = [(a + 0.5) * TILE, (b + 0.5) * TILE];
            for (let i = 0; i < 5; i++) oval(x, m[0] + (R() - 0.5) * 12, m[1] + (R() - 0.5) * 12, 0.8 + R(), 0.6 + R() * 0.5, pick(R, ['#a87a4a', '#f4dcb0']), 0);
        });
        x.restore();
        const size = n * TILE + 1, left = x0 * TILE, top = y0 * TILE;
        Light.roll(x, left, top, size, size, { hold: (a, b) => ({ [T.WATER]: 0.25, [T.LAVA]: 0.6 })[at(Math.floor(a / TILE), Math.floor(b / TILE))] ?? 1 });
        Light.shadows(x, size, size, plants.filter(p => p[1] > left - 110 && p[1] < left + size + 40 && p[2] > top - 10 && p[2] < top + size + 40).map(([pic, a, b, flip]) => [pic, a - left, b - top, PW, PH, 8, flip]));
    }

    // ---- what grows on it, with its foot in the middle of the lower edge ---------------------------------
    const PW = 76, PH = 84;
    const thing = (name, s = 0.62) => (x, R) => { x.scale(s, s); THINGS[name](x, R); };
    const shadow = (x, w) => oval(x, 2, 0, w, w * 0.28, 'rgba(24,50,36,0.34)', 0);
    const oak = (r, cols, leaves, fruit) => (x, R) => {
        shadow(x, r); tree(x, 0, 0, r, R, pick(R, cols), leaves);
        if (fruit) for (let i = 0; i < 7; i++) { const q = i * 2.4, d = Math.sqrt((i + 0.5) / 7) * r * 0.7; solid(x, ovalPath(Math.cos(q) * d, -r * 1.5 + Math.sin(q) * d, 1.7, 1.7), fruit, 0.7, 0.6); }
    };
    const poplars = (...cols) => (x, R) => { shadow(x, 13); poplar(x, -6, -1, 42, R, ...cols); poplar(x, 5, 0, 50, R, ...cols); };
    const pair = (f, g, d = 9) => (x, R) => { x.save(); x.translate(d, -4); x.scale(0.8, 0.8); g(x, R); x.restore(); x.save(); x.translate(-d * 0.5, 0); f(x, R); x.restore(); };
    const wood = (...kinds) => (x, R) => { for (const [a, b, s] of [[-14, -11, 0.9], [15, -12, 0.95], [1, -7, 1.02], [-15, 0, 0.92], [14, 1, 0.98]]) { x.save(); x.translate(a, b); x.scale(s, s); pick(R, kinds)(x, R); x.restore(); } };
    // a hill parcelled out into fields, or a bare one with its rock in stripes
    const hill = (cols, top, h = 40) => (x, R) => {
        shadow(x, 34);
        for (const [a, w, k] of [[11, 24, 0.72 + R() * 0.2], [-7, 28, 1]]) {
            const t = h * k, p = P(`M${a - w} 1Q${a - w * 0.86} ${-t * 0.72} ${a - w * 0.16} ${-t}Q${a + w * 0.5} ${-t * 1.04} ${a + w * 0.8} ${-t * 0.4}Q${a + w} ${-t * 0.12} ${a + w} 1Q${a} 5 ${a - w} 1Z`);
            solid(x, p, cols[0], 1.2, 4, 0.3, 0.3); x.save(); x.clip(p);
            for (let i = 0; i < 7; i++) { const u = a - w * 0.1 + (i - 3) * w * 0.3, c = cols[(i + (k < 1 ? 1 : 0)) % cols.length]; paint(x, P(`M${a - w * 0.1 + (i - 3) * 3} ${-t - 2}Q${u - 2} ${-t * 0.5} ${u * 1.1 - a * 0.1} 6L${u * 1.1 - a * 0.1 + w * 0.34} 6Q${u + w * 0.27} ${-t * 0.5} ${a - w * 0.1 + (i - 2) * 3} ${-t - 2}Z`), c, 0.6, 'rgba(50,40,30,0.5)'); if (i % 2) for (let j = 1; j < 5; j++) curve(x, `M${u + j * 1.7} ${-t * 0.86}Q${u + j * 1.7} ${-t * 0.4} ${u + j * 2} 4`, 0.5, shade(c, 0.78)); }
            x.fillStyle = grad(x, a - w, 0, a + w, 0, 'rgba(255,250,210,0.22)', 'rgba(255,250,210,0)', 'rgba(40,20,50,0.34)'); x.fill(p); x.restore(); paint(x, p, null, 1.2);
            if (top) { x.save(); x.translate(a - w * 0.1, -t); top(x, R, w, t); x.restore(); }
        }
    };
    const crag = (c, cap) => (x, R) => {
        shadow(x, 34);
        for (const [a, w, h, d] of [[13, 21, 40, 0], [-9, 26, 54, 1]]) {
            const p = polyPath([[a - w, 1], [a - w * 0.72, -h * 0.4], [a - w * 0.4, -h * 0.56], [a - w * 0.12, -h], [a + w * 0.16, -h * 0.86], [a + w * 0.34, -h * 0.5], [a + w * 0.74, -h * 0.34], [a + w, 1]]);
            solid(x, p, c, 1.3, 3.4, 0.34, 0.35); x.save(); x.clip(p);
            x.fillStyle = 'rgba(40,20,50,0.24)'; x.fill(polyPath([[a - w * 0.12, -h], [a + w * 0.02, -h * 0.5], [a - w * 0.1, 4], [a + w * 1.2, 4], [a + w * 0.4, -h]]));
            for (let i = 1; i < 6; i++) curve(x, `M${a - w} ${-i * h * 0.17 + 5}Q${a - w * 0.2} ${-i * h * 0.17 - 3} ${a + w} ${-i * h * 0.17 + 4}`, 0.8, i % 2 ? 'rgba(255,246,220,0.45)' : 'rgba(50,30,50,0.5)');
            if (cap) solid(x, polyPath([[a - w * 0.62, -h * 0.48], [a - w * 0.12, -h - 2], [a + w * 0.2, -h * 0.86], [a + w * 0.42, -h * 0.42], [a + w * 0.22, -h * 0.54], [a + w * 0.08, -h * 0.4], [a - w * 0.12, -h * 0.58], [a - w * 0.34, -h * 0.4]]), cap, 1, 1.4, 0.14, 0);
            x.restore(); paint(x, p, null, 1.3);
            if (d) for (const [u, v] of [[-22, 0], [16, 1]]) tuft(x, u, v, 3, '#7a8a4a', R);
        }
    };
    const chapel = (x, R) => { x.scale(0.42, 0.42); Field.church(x, 0, 4, 1, '#d2523a'); };
    const vineyard = (x, R, w, t) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4 + i; j++) leaf(x, (j - 1.5 - i * 0.5) * 6, t * (0.16 + i * 0.2), 4.4, 2, -0.9 - (j % 2), i % 2 ? '#8cb44a' : '#6a9a3c', 0.5); };
    const crown = (r, kind) => (x, R) => { for (const a of [-6, 5]) { x.save(); x.translate(a, 3 + Math.abs(a) * 0.4); kind(r)(x, R); x.restore(); } };
    const eruption = x => { for (const d of ['M-3 0Q-1 14 -8 28', 'M2 0Q4 16 9 26']) { curve(x, d, 3.4, INK); curve(x, d, 2.4, '#e2481c'); curve(x, d, 1, '#ffd25a'); } for (const [a, b, r] of [[2, -5, 4], [8, -10, 5]]) solid(x, ovalPath(a, b, r, r * 0.8), '#7a5a68', 0.8, 1.2); };

    const greens = Field.LANDS[T.GRASS].trees, of = t => Field.LANDS[t].trees;
    const oaks = r => oak(r, ...greens), golden = r => oak(r, ...of(T.DIRT)), snowy = r => oak(r, ...of(T.SNOW)), alder = r => oak(r, ...of(T.SWAMP)), dry = r => oak(r, ...of(T.ROUGH));
    const blossom = oak(12, ['#e8a8b8', '#f4d4dc'], ['#fff6fa', '#f8c4d4', '#fff', '#8fc860']), apple = oak(12, greens[0], greens[1], '#e23a2e'), fir = thing('fir', 0.6), pine = thing('pine', 0.62), char = thing('charred', 0.66);
    const GROWS = {
        [T.GRASS]: [oaks(13), pair(oaks(12), oaks(11)), apple, blossom, poplars(), thing('bush'), thing('rose'), thing('stones', 0.56)],
        [T.DIRT]: [golden(13), pair(golden(12), golden(11)), thing('corn', 0.66), thing('autumn'), poplars(...Field.LANDS[T.DIRT].poplars), golden(11), thing('stump', 0.6), thing('stones', 0.56)],
        [T.SAND]: [pine, thing('marram', 0.6), thing('juniper'), pair(pine, thing('juniper')), thing('driftwood', 0.56), pine, thing('marram', 0.56), thing('stones', 0.56)],
        [T.SNOW]: [fir, pair(fir, fir), snowy(12), thing('snowstones', 0.58), fir, pair(snowy(11), fir), thing('snowstog', 0.6), thing('snowman', 0.56)],
        [T.SWAMP]: [thing('willow', 0.7), thing('reeds', 0.62), alder(12), thing('willow', 0.64), thing('reeds', 0.56), pair(alder(12), alder(11)), thing('stump', 0.6), thing('stones', 0.56)],
        [T.ROUGH]: [thing('vines'), thing('thorn'), thing('stones', 0.62), dry(12), thing('vines', 0.58), thing('stones', 0.52), dry(11), thing('thorn', 0.56)],
        [T.LAVA]: [char, thing('magma', 0.62), thing('bones', 0.56), thing('vent', 0.62), thing('charred', 0.58), thing('magma', 0.56), char, thing('vent', 0.56)],
    };
    const RISES = {
        [T.GRASS]: [wood(oaks(12)), wood(oaks(11), fir, oaks(12)), wood(oaks(12), poplars(), oaks(11)), hill(['#7fc04e', '#e2c258', '#5aa044', '#c8d46a'], crown(8, oaks)), hill(['#6cae48', '#c8d46a', '#a8cc58', '#e0b850'], null, 36), wood(fir, fir, oaks(11))],
        [T.DIRT]: [wood(golden(12)), wood(golden(11), golden(12)), hill(['#c88a4a', '#e0b850', '#a8704a', '#d8a044'], crown(8, golden)), crag('#b89a80'), hill(['#a87848', '#d8a044', '#8f6240', '#e0c070'], null, 36), wood(golden(12), poplars(...Field.LANDS[T.DIRT].poplars))],
        [T.SAND]: [wood(pine), hill(['#f6e0a0', '#e8c878', '#f8e8b4', '#dcc070'], (x, R) => { for (const a of [-5, 3]) tuft(x, a, 2, 4, '#8a9a48', R); }, 34), crag('#dcb878'), hill(['#f2d48c', '#f8e8b4', '#e0bc6c'], null, 38), wood(pine, thing('juniper')), crag('#d0a468')],
        [T.SNOW]: [wood(fir), wood(fir, snowy(11)), crag('#a8b8d8', '#fbfdff'), hill(['#ffffff', '#dfe8f8', '#f4f8ff', '#cfdcf2'], crown(8, snowy)), crag('#98a8cc', '#fbfdff'), wood(fir, fir, snowy(12))],
        [T.SWAMP]: [wood(alder(12)), wood(alder(11), thing('willow', 0.6)), wood(thing('willow', 0.62), alder(12)), hill(['#6a9a58', '#88ac5c', '#5a8a54'], crown(8, alder), 32), wood(alder(12), alder(11), thing('reeds', 0.6)), wood(alder(13))],
        [T.ROUGH]: [crag('#c0aa88'), hill(['#a8a858', '#c8b46a', '#90984c'], vineyard), crag('#b09a80'), hill(['#b8a860', '#9ab458', '#c8b058'], chapel, 32), wood(dry(12), thing('thorn', 0.6)), crag('#c8b494')],
        [T.LAVA]: [crag('#6a4c5a'), hill(['#6a3e4a', '#4f3240', '#7a4850'], eruption, 42), crag('#5a4050'), wood(char, char, thing('magma', 0.6)), hill(['#5a3a4a', '#42303c', '#6a4250'], eruption, 46), crag('#745464')],
    };
    // rise: the woods and heights between two lands, else what stands about inside one
    function plant(scene, t, v, rise) {
        const list = (rise ? RISES : GROWS)[t], i = v % list.length, key = `${rise ? 'rise' : 'grow'}_${t}_${i}`;
        if (!scene.textures.exists(key)) Brush.sprite(scene, key, PW, PH, x => { x.translate(PW / 2, PH - 8); list[i](x, rng(t * 131 + i * 7 + (rise ? 999 : 0))); }, 2.6);
        return key;
    }
    return { pattern, part, plant, hash, FOOT: (PH - 8) / PH, GROWS };
})();
