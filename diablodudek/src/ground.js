// The ground of a floor: paving, water, fire and walls. It is painted in square chunks as the hero
// comes near them, straight from the layout, so no two spots look alike. Every cell brings its own
// random numbers, so a chunk always comes out the same and neighbours fit together.
const Ground = (() => {
    const { INK, TAU, rng, pick, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, mix } = Brush;
    const T = D.TILE, CELLS = 8, SIZE = CELLS * T;

    // What is let into the wall of a cell: name -> how many cells in a hundred have it. Things that
    // shine also say how: [colour, radius, height over the bottom of the cell].
    const FEATURES = {
        crypt: { barrel: 17, bottles: 10, candle: 7, garlic: 9, picture: 4, crack: 9 },
        caves: { roots: 22, shrooms: 10, stones: 16, bones: 5, drip: 10 },
        hell: { mask: 9, window: 9, chain: 12, cracks: 20, skulls: 7 },
        town: {},
    };
    const SHINE = { candle: ['#ffb858', 120, 24], shrooms: ['#5ad8ff', 105, 16], mask: ['#ff6a24', 135, 16], window: ['#ff5230', 125, 22], cracks: ['#ff5a1c', 70, 20] };

    // ================================================================================ walls
    function bricks(x, a, b, R, cols, h = 12, w = 24) {
        for (let r = 0; r * h < T; r++) for (let c = -1; c < T / w; c++) {
            const q = Math.max(a, a + c * w + (r % 2) * w / 2), e = Math.min(a + T, a + (c + 1) * w + (r % 2) * w / 2);
            if (e - q > 1) { paint(x, boxPath(q + 0.6, b + r * h + 0.6, e - q - 1.2, h - 1.2, 2), pick(R, cols), 1, '#3a2030'); line(x, [[q + 3, b + r * h + 2.6], [e - 4, b + r * h + 2.6]], 1, 'rgba(255,230,190,0.28)'); }
        }
    }
    const FACES = {
        crypt(x, a, b, R, what) {
            bricks(x, a, b, R, ['#b0664a', '#a25a44', '#bc7350', '#98523e', '#a8604a']);
            // plaster that has not fallen off yet
            const k = R();
            if (k < 0.5) solid(x, P(`M${a} ${b}H${a + T}V${b + 12 + R() * 8}Q${a + 36} ${b + 10 + R() * 10} ${a + 26} ${b + 17 + R() * 6}Q${a + 12} ${b + 12 + R() * 14} ${a} ${b + 15 + R() * 6}Z`), '#dcc8a8', 1, 1.6, 0.2, 0.3);
            if (what === 'barrel') {
                // the end of a great wine barrel
                oval(x, a + 24, b + 25, 21.6, 21.6, INK, 0); solid(x, ovalPath(a + 24, b + 25, 20, 20), '#b8783c', 1.4, 3, 0.34, 0.3);
                x.save(); x.clip(ovalPath(a + 24, b + 25, 16.4, 16.4)); x.fillStyle = '#d89a54'; x.fillRect(a, b, T, T);
                for (let i = 0; i < 6; i++) line(x, [[a + 9 + i * 6, b + 6], [a + 9 + i * 6, b + 46]], 1.1, 'rgba(80,36,14,0.8)');
                x.restore(); paint(x, ovalPath(a + 24, b + 25, 16.4, 16.4), null, 1.4);
                solid(x, boxPath(a + 9, b + 21, 30, 6, 2), '#a8683a', 1, 1);
                for (const [u, v] of [[-3, -8], [3, -8], [0, -4]]) solid(x, ovalPath(a + 24 + u, b + 23 + v, 3, 3), '#7a3a9a', 0.8, 0.8);
                leaf(x, a + 24, b + 12, 8, 3, 0.3, '#8ac048', 0.7);
                solid(x, boxPath(a + 21.6, b + 33, 5, 5, 1), '#e8b838', 1, 0.8); line(x, [[a + 24, b + 38], [a + 24, b + 42]], 2.6, INK); line(x, [[a + 24, b + 38], [a + 24, b + 41.4]], 1.4, '#e8b838');
            } else if (what === 'bottles') {
                solid(x, boxPath(a + 5, b + 6, 38, 36, 2), '#7a4a2a', 1.6, 2); paint(x, boxPath(a + 8, b + 9, 32, 30), '#2a1826', 1);
                for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (R() < 0.85) { const q = a + 12 + c * 8, w = b + 14 + r * 10; solid(x, ovalPath(q, w, 3.7, 3.7), pick(R, ['#3a8a4a', '#2f6a8a', '#8a3a4a', '#4a9a5a']), 0.9, 1.1, 0.3, 0.6); oval(x, q, w, 1.3, 1.3, '#d8a868', 0.5); }
                for (const w of [b + 19, b + 29]) line(x, [[a + 8, w], [a + 40, w]], 1.6, '#7a4a2a');
            } else if (what === 'candle') {
                const n = P(`M${a + 13} ${b + 40}V${b + 18}Q${a + 24} ${b + 2} ${a + 35} ${b + 18}V${b + 40}Z`);
                paint(x, n, '#4a2a34', 1.6); x.save(); x.clip(n); glow(x, a + 24, b + 25, 20, 'rgba(255,190,80,0.9)', 'rgba(255,120,20,0)'); x.restore();
                for (const [q, h] of [[18.5, 9], [24, 14], [30, 7]]) { solid(x, boxPath(a + q - 2, b + 40 - h, 4.4, h, 1), '#fff2cc', 0.9, 0.9); paint(x, P(`M${a + q} ${b + 33 - h}q3 5 0 7q-3 -2 0 -7Z`), '#ffd84a', 0.6, '#e8641c'); }
                solid(x, boxPath(a + 10, b + 39.6, 28, 4, 1), '#c8b494', 1.2, 1);
            } else if (what === 'garlic') {
                for (const [q, kind] of [[12, 0], [24, 1], [36, 0]]) {
                    line(x, [[a + q, b + 2], [a + q, b + 12]], 1.4, '#c8a868');
                    for (let i = 0; i < 5; i++) if (kind) leaf(x, a + q, b + 9 + i * 5, 10, 3, i % 2 ? 0.8 : 2.3, '#e0341f', 0.8);
                        else solid(x, ovalPath(a + q + (i % 2 ? 3 : -3), b + 11 + i * 5, 3.6, 3.4), '#f8eedc', 0.9, 1.1);
                }
            } else if (what === 'picture') {
                solid(x, boxPath(a + 11, b + 7, 26, 31, 2), '#d8a03c', 1.4, 1.8); paint(x, boxPath(a + 15, b + 11, 18, 23), '#3a5aa8', 1);
                glow(x, a + 24, b + 18, 8, 'rgba(255,224,120,0.9)', 'rgba(255,224,120,0)'); solid(x, P(`M${a + 17} ${b + 34}Q${a + 17} ${b + 22} ${a + 24} ${b + 21}Q${a + 31} ${b + 22} ${a + 31} ${b + 34}Z`), '#d8302c', 0.9, 1); solid(x, ovalPath(a + 24, b + 18, 3.4, 4), '#f6c8a0', 0.9, 0.8);
            } else if (what === 'crack') { curve(x, `M${a + 10 + R() * 10} ${b}l4 9l-6 8l7 8l-3 9`, 2, 'rgba(40,16,30,0.85)'); }
        },
        caves(x, a, b, R, what) {
            x.fillStyle = grad(x, 0, b, 0, b + T, '#9a7a4e', '#7a5a44', '#4c3c44'); x.fillRect(a - 0.5, b, T + 1, T);
            for (let i = 0; i < 3; i++) curve(x, `M${a - 1} ${b + 12 + i * 11 + (i % 2)}q12 ${R() * 5 - 2} 24 0t26 0`, 1.6, i % 2 ? 'rgba(255,220,150,0.22)' : 'rgba(40,20,36,0.35)');
            const n = what === 'stones' ? 6 : 2;
            for (let i = 0; i < n; i++) solid(x, ovalPath(a + 7 + R() * 34, b + 14 + R() * 26, 4 + R() * 4.6, 3 + R() * 3.6, R()), pick(R, ['#a89a90', '#8a8494', '#b8a68c']), 1.1, 1.8);
            if (what === 'roots' || R() < 0.25) for (let i = 0; i < 4; i++) { const q = a + 6 + R() * 36, l = 16 + R() * 22, s = R() * 14 - 7, d = `M${q} ${b - 1}q${s} ${l * 0.4} ${-s * 0.4} ${l * 0.7}t${s} ${l * 0.3}`; curve(x, d, 4.4, INK); curve(x, d, 2.6, '#a8764a'); }
            if (what === 'shrooms') for (const [q, w, r] of [[14, 40, 7], [27, 43, 5], [34, 38, 8]]) shroom(x, a + q, b + w, r);
            if (what === 'bones') { x.save(); x.translate(a + 24, b + 26); fishBones(x); x.restore(); }
            if (what === 'drip') { const q = a + 14 + R() * 20; paint(x, P(`M${q - 5} ${b}Q${q - 2} ${b + 24} ${q - 4} ${b + T}L${q + 6} ${b + T}Q${q + 3} ${b + 22} ${q + 5} ${b}Z`), grad(x, 0, b, 0, b + T, '#7ad8e0', '#3a92b8'), 1, 'rgba(20,50,80,0.8)'); curve(x, `M${q - 1} ${b + 3}Q${q + 1} ${b + 24} ${q} ${b + 44}`, 1.4, 'rgba(240,255,255,0.8)'); }
        },
        hell(x, a, b, R, what) {
            for (const [u, v, w, h] of [[0, 0, 28, 24], [28, 0, 20, 24], [0, 24, 18, 24], [18, 24, 30, 24]]) solid(x, boxPath(a + u + 0.6, b + v + 0.6, w - 1.2, h - 1.2, 3), pick(R, ['#5e3450', '#54304a', '#6a3a52', '#4c2a46']), 1.2, 2.4, 0.4, 0.2);
            if (what === 'cracks') { const d = `M${a + 8 + R() * 8} ${b + 2}l6 9l-4 9l9 7l-2 11l6 6m-11 -19l12 -8`; curve(x, d, 5, 'rgba(255,90,20,0.4)'); curve(x, d, 2.4, '#ff7a24'); curve(x, d, 0.9, '#ffe88a'); }
            else if (what === 'window') {
                const p = P(`M${a + 11} ${b + 42}V${b + 20}Q${a + 12} ${b + 8} ${a + 24} ${b + 3}Q${a + 36} ${b + 8} ${a + 37} ${b + 20}V${b + 42}Z`);
                solid(x, p, grad(x, 0, b, 0, b + T, '#ffd84a', '#ff5a1c', '#a81c1c'), 2, 1.4); for (const q of [18.4, 24, 30]) line(x, [[a + q, b + 7], [a + q, b + 42]], 2, INK); line(x, [[a + 11, b + 24], [a + 37, b + 24]], 2, INK);
            } else if (what === 'mask') {
                // a carved devil's face with fire in its mouth
                for (const s of [-1, 1]) solid(x, P(`M${a + 24 + s * 9} ${b + 14}Q${a + 24 + s * 21} ${b + 13} ${a + 24 + s * 19} ${b + 1}Q${a + 24 + s * 28} ${b + 14} ${a + 24 + s * 13} ${b + 22}Z`), '#8a5a6a', 1.3, 1.4);
                solid(x, P(`M${a + 9} ${b + 12}Q${a + 24} ${b + 4} ${a + 39} ${b + 12}Q${a + 40} ${b + 32} ${a + 24} ${b + 46}Q${a + 8} ${b + 32} ${a + 9} ${b + 12}Z`), '#9a6276', 1.6, 3, 0.34, 0.26);
                for (const s of [-1, 1]) paint(x, P(`M${a + 24 + s * 3} ${b + 21}L${a + 24 + s * 12} ${b + 15}L${a + 24 + s * 11} ${b + 22}Z`), '#ffd84a', 1);
                const m = P(`M${a + 14} ${b + 28}Q${a + 24} ${b + 24} ${a + 34} ${b + 28}Q${a + 31} ${b + 41} ${a + 24} ${b + 41}Q${a + 17} ${b + 41} ${a + 14} ${b + 28}Z`); paint(x, m, grad(x, 0, b + 26, 0, b + 41, '#a81c1c', '#ff7a1c', '#ffe45a'), 1.3); for (const q of [18, 24, 30]) paint(x, P(`M${a + q - 2} ${b + 26.6}l2 5l2 -5Z`), '#fff4d8', 0.6);
            } else if (what === 'chain') for (const q of [14, 33]) { const n = 4 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { x.lineWidth = 3; x.strokeStyle = INK; const o = ovalPath(a + q, b + 3 + i * 5.4, i % 2 ? 1 : 2.4, 3.4); x.stroke(o); x.lineWidth = 1.5; x.strokeStyle = '#a89ab0'; x.stroke(o); } curve(x, `M${a + q} ${b + 3 + n * 5.4}q0 7 5 5t0 -6`, 3.2, INK); curve(x, `M${a + q} ${b + 3 + n * 5.4}q0 7 5 5t0 -6`, 1.7, '#c8bcd0'); }
            else if (what === 'skulls') { paint(x, boxPath(a + 5, b + 17, 38, 24, 3), '#241020', 1.4); for (const [q, w] of [[13, 34], [24, 35], [35, 34], [18.6, 26], [30, 26]]) skull(x, a + q, b + w, 1.02); }
        },
    };
    function skull(x, a, b, s) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, P('M-5.6 -1Q-6 -7 0 -7Q6 -7 5.6 -1Q5.4 2 3 2.4L2.6 5L-2.6 5L-3 2.4Q-5.4 2 -5.6 -1Z'), '#eee2c8', 0.9, 1.2);
        for (const q of [-2.3, 2.3]) oval(x, q, -1.4, 1.5, 1.8, '#241020', 0); for (const q of [-1, 1]) line(x, [[q, 3], [q, 5]], 0.6, INK);
        x.restore();
    }
    function bone(x, a, b, l, r) {
        x.save(); x.translate(a, b); x.rotate(r);
        for (const [w, c, k] of [[4, INK, 3.1], [2.2, '#eee2c8', 2.2]]) { line(x, [[-l, 0], [l, 0]], w, c); for (const s of [-1, 1]) for (const v of [-1.5, 1.5]) oval(x, s * l, v, k, k * 0.9, c, 0); }
        x.restore();
    }
    function fishBones(x) {
        line(x, [[-13, 0], [9, 0]], 3, INK); line(x, [[-13, 0], [9, 0]], 1.6, '#eee2c8');
        for (let i = 0; i < 5; i++) line(x, [[-9 + i * 3.6, -5 + Math.abs(i - 3)], [-7 + i * 3.6, 0], [-9 + i * 3.6, 5 - Math.abs(i - 3)]], 1.4, '#eee2c8');
        solid(x, P('M7 -5Q17 -5 19 1Q15 6 7 5Z'), '#eee2c8', 1, 1); oval(x, 13, -0.6, 1.4, 1.4, INK, 0); solid(x, P('M-12 0L-19 -6L-17 0L-19 6Z'), '#eee2c8', 0.9, 0.7);
    }
    function shroom(x, a, b, r) {
        glow(x, a, b - r, r * 2.6, 'rgba(90,220,255,0.5)', 'rgba(60,160,255,0)');
        solid(x, P(`M${a - r * 0.26} ${b}L${a - r * 0.2} ${b - r}L${a + r * 0.2} ${b - r}L${a + r * 0.3} ${b}Z`), '#e0f4ec', 0.9, 0.8);
        solid(x, P(`M${a - r} ${b - r * 0.8}Q${a - r * 0.8} ${b - r * 2} ${a} ${b - r * 2}Q${a + r * 0.8} ${b - r * 2} ${a + r} ${b - r * 0.8}Q${a} ${b - r * 0.4} ${a - r} ${b - r * 0.8}Z`), '#3ab4e0', 1.1, 1.6, 0.3, 0.5);
        for (const [u, v, k] of [[-0.4, -1.3, 0.2], [0.3, -1.5, 0.16], [0.5, -1, 0.14]]) oval(x, a + u * r, b + v * r, k * r, k * r * 0.8, '#eafcff', 0);
    }

    // ================================================================================ floors
    const FLOORS = {
        crypt(x, a, b, R) {
            const stones = pick(R, [[[0, 0, 24, 24], [24, 0, 24, 24], [0, 24, 24, 24], [24, 24, 24, 24]], [[0, 0, 48, 24], [0, 24, 20, 24], [20, 24, 28, 24]], [[0, 0, 30, 24], [30, 0, 18, 24], [0, 24, 48, 24]], [[0, 0, 24, 48], [24, 0, 24, 22], [24, 22, 24, 26]]]);
            for (const [u, v, w, h] of stones) {
                const c = pick(R, ['#8c6c64', '#967468', '#80625e', '#a07c6a', '#8a6660', '#76606a']);
                solid(x, boxPath(a + u + 0.8, b + v + 0.8, w - 1.6, h - 1.6, 4), c, 1.1, 2, 0.26, 0.2);
                for (let i = 0; i < 2; i++) curve(x, `M${a + u + 4 + R() * (w - 14)} ${b + v + 5 + R() * (h - 10)}q3 ${R() * 3 - 1.5} 7 0`, 0.9, 'rgba(40,16,36,0.3)');
            }
        },
        caves(x, a, b, R) {
            for (let i = 0; i < 2; i++) oval(x, a + R() * T, b + R() * T, 14 + R() * 22, 9 + R() * 14, pick(R, ['rgba(150,176,92,0.4)', 'rgba(50,74,74,0.4)', 'rgba(176,146,86,0.45)', 'rgba(64,122,88,0.45)']), 0);
            for (let i = 0; i < 3; i++) if (R() < 0.62) { const r = 1.8 + R() * 3; solid(x, ovalPath(a + 4 + R() * 40, b + 4 + R() * 40, r * 1.3, r), pick(R, ['#a89c94', '#8c8a94', '#bcae96']), 0.9, 1); }
            for (let i = 0; i < 3; i++) if (R() < 0.6) { const q = a + R() * T, w = b + R() * T; for (const s of [-1, 0, 1]) line(x, [[q, w], [q + s * 3, w - 6 - R() * 3]], 1.3, pick(R, ['#7cac50', '#5c9048', '#98bc5c'])); }
            if (R() < 0.3) leaf(x, a + R() * T, b + R() * T, 7, 2.4, R() * 6, pick(R, ['#d8943a', '#c86a34', '#a8b04a']), 0.8);
        },
        hell(x, a, b, R) {
            const j = () => R() * 5 - 2.5, m = [a + 24 + j() * 2, b + 24 + j() * 2], hot = R() < 0.2;
            const s = [[a + 1, b + 1], [a + 47, b + 1], [a + 47, b + 47], [a + 1, b + 47]], e = [[a + 24 + j() * 3, b + 1], [a + 47, b + 24 + j() * 3], [a + 24 + j() * 3, b + 47], [a + 1, b + 24 + j() * 3]];
            if (hot) { x.fillStyle = '#ff7a24'; x.fillRect(a + 0.5, b + 0.5, 47, 47); }
            for (let i = 0; i < 4; i++) {
                const q = [s[i], e[i], m, e[(i + 3) % 4]], c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], k = hot ? 0.88 : 0.97;
                solid(x, polyPath(q.map(v => [mix(c[0], v[0], k), mix(c[1], v[1], k)])), pick(R, ['#6a4252', '#744858', '#5e3c50', '#7a4a52', '#644456']), 1.2, 2.2, 0.32, 0.18);
            }
        },
    };
    // things lying about on the floor, one cell in a few
    const LITTER = {
        crypt(x, a, b, R) {
            const k = R();
            if (k < 0.07) for (let i = 0; i < 9; i++) { const q = a + 8 + R() * 32, w = b + 10 + R() * 28, r = R() * 3; line(x, [[q, w], [q + Math.cos(r) * 11, w + Math.sin(r) * 11]], 1.5, pick(R, ['#e8c464', '#c89a3c', '#f4dc90'])); }
            else if (k < 0.1) { solid(x, P(`M${a + 8} ${b + 24}Q${a + 12} ${b + 12} ${a + 24} ${b + 15}Q${a + 42} ${b + 13} ${a + 40} ${b + 27}Q${a + 34} ${b + 37} ${a + 22} ${b + 34}Q${a + 10} ${b + 36} ${a + 8} ${b + 24}Z`), 'rgba(122,26,70,0.85)', 0, 2); oval(x, a + 18, b + 20, 5, 1.8, 'rgba(255,200,230,0.5)', 0, INK, -0.3); }
            else if (k < 0.11) { bone(x, a + 20, b + 28, 8, R() * 3); bone(x, a + 30, b + 22, 6, R() * 3); skull(x, a + 26, b + 34, 1.1); }
            else if (k < 0.13) { x.save(); x.translate(a + 24, b + 26); x.rotate(R() * 6); solid(x, P('M-13 -3.6H3Q6 -3.4 7 -1.6H15V1.6H7Q6 3.4 3 3.6H-13Z'), '#3a8a5a', 1.2, 1.4, 0.3, 0.5); solid(x, boxPath(-9, -3.4, 8, 6.8), '#f4e8c8', 0.7, 0.6); x.restore(); }
            else if (k < 0.15) for (const [u, v] of [[0, 0], [5, 1], [2, 5], [-4, 4], [7, 6]]) solid(x, ovalPath(a + 22 + u, b + 24 + v, 3, 3), '#7a3a9a', 0.9, 1);
        },
        caves(x, a, b, R) {
            const k = R();
            if (k < 0.03) { // a puddle with a glint and rushes
                const q = a + 24, w = b + 24, s = 1 + R() * 0.5;
                solid(x, P(`M${q - 24 * s} ${w}Q${q - 22 * s} ${w - 13 * s} ${q - 4} ${w - 11 * s}Q${q + 18 * s} ${w - 16 * s} ${q + 24 * s} ${w - 2}Q${q + 22 * s} ${w + 13 * s} ${q + 4} ${w + 11 * s}Q${q - 20 * s} ${w + 14 * s} ${q - 24 * s} ${w}Z`), grad(x, 0, w - 14, 0, w + 14, '#2f7a94', '#4ab0b8'), 1.6, 2, 0.4, 0.2);
                for (const [u, v, l] of [[-10, -3, 9], [4, 4, 12], [10, -5, 6]]) curve(x, `M${q + u} ${w + v}q${l / 2} -2 ${l} 0`, 1.4, 'rgba(230,255,250,0.7)');
                for (let i = 0; i < 4; i++) { const u = q - 20 * s + i * 3; line(x, [[u, w + 3], [u - 3 + i * 2, w - 16 - i % 2 * 5]], 1.7, '#6aa04a'); if (i % 2) limb(x, [[u - 3 + i * 2, w - 21], [u - 3 + i * 2, w - 15]], [3, 3], '#8a5030', 0.8); }
            } else if (k < 0.04) { x.save(); x.translate(a + 24, b + 26); x.rotate(R() * 6); fishBones(x); x.restore(); }
            else if (k < 0.1) { Motifs.fern(x, a + 24, b + 34, 21, 1); }
            else if (k < 0.13) for (const [u, v, r] of [[18, 32, 5], [26, 36, 6.4], [32, 30, 4]]) shroom(x, a + u, b + v, r);
            else if (k < 0.16) { const h = R() * 40 - 20, d = `M${a - 14} ${b + 24 - h}Q${a + 12} ${b + 6 - h * 0.4} ${a + 24} ${b + 22}T${a + 62} ${b + 24 + h}`; curve(x, d, 6.4, INK); curve(x, d, 4.2, '#8a6242'); curve(x, d, 1.1, 'rgba(255,220,160,0.5)'); }
        },
        hell(x, a, b, R) {
            const k = R();
            if (k < 0.05) { skull(x, a + 22, b + 26, 1.4); bone(x, a + 34, b + 32, 7, 0.5); }
            else if (k < 0.08) for (let i = 0; i < 6; i++) { const q = a + 12 + R() * 24, w = b + 14 + R() * 20; glow(x, q, w, 8, 'rgba(255,110,30,0.5)', 'rgba(255,60,10,0)'); solid(x, ovalPath(q, w, 3.6, 2.8), i % 2 ? '#ff8a34' : '#3a2230', 0.9, 1); }
            else if (k < 0.1) { const c = [a + 24, b + 24]; x.lineWidth = 1.8; x.strokeStyle = 'rgba(255,90,50,0.75)'; x.stroke(ovalPath(...c, 19, 17)); const q = [0, 1, 2, 3, 4, 5].map(i => { const t = -Math.PI / 2 + i * Math.PI * 0.8; return [c[0] + Math.cos(t) * 18, c[1] + Math.sin(t) * 16]; }); line(x, q, 1.6, 'rgba(255,90,50,0.75)'); }
            else if (k < 0.13) { bone(x, a + 18, b + 20, 8, 0.4); bone(x, a + 28, b + 30, 7, 2); bone(x, a + 14, b + 34, 5, 1.2); }
        },
    };

    const BASE = { crypt: '#4a3440', caves: '#5e7450', hell: '#38202e', town: '#4f8a44' };
    const CAP = { crypt: '#4a3444', caves: '#34463e', hell: '#38202f', town: '#3f7a3c' };

    class Painter {
        constructor(scene, theme, gen, seed) {
            this.scene = scene; this.theme = theme; this.racks = gen.racks || new Set(); this.seed = seed >>> 0;
            this.w = gen.w; this.h = gen.h; this.grid = gen.grid;
            this.torch = new Set((gen.torches || []).map(t => t.y * gen.w + t.x));
            this.chunks = new Map();
            this.lights = [];
            for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
                const f = this.face(i, j) && this.feature(i, j), s = SHINE[f];
                if (s) this.lights.push({ x: i * T + T / 2, y: (j + 1) * T - s[2], color: s[0], r: s[1], wave: i * 1.7 + j });
                if (theme === 'hell' && this.at(i, j) === 2) this.lights.push({ x: i * T + T / 2, y: j * T + T / 2, color: '#ff6a1c', r: 110, wave: i + j * 0.6 });
            }
            scene.events.once('shutdown', () => { for (const k of this.chunks.keys()) this.drop(k); });
        }
        at(i, j) { return i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.grid[j * this.w + i]; }
        rng(i, j, salt = 0) { return rng((this.seed ^ Math.imul(i + 7, 73856093) ^ Math.imul(j + 13, 19349663) ^ Math.imul(salt + 1, 83492791)) >>> 0); }
        face(i, j) { return this.theme !== 'town' && this.at(i, j) === 0 && this.at(i, j + 1) !== 0; }
        feature(i, j) {
            if (this.torch.has(j * this.w + i)) return null;
            let k = this.rng(i, j, 5)() * 100;
            if (this.racks.has(j * this.w + i)) return k < 72 ? 'barrel' : 'bottles';
            for (const [name, p] of Object.entries(FEATURES[this.theme])) { k -= p; if (k < 0) return name; }
            return null;
        }

        // Keeps what the camera sees painted, and whatever is about to come into view: at most one
        // chunk a call beyond the visible ones.
        update(view) {
            const span = (m) => [Math.max(0, Math.floor((view.x - m) / SIZE)), Math.max(0, Math.floor((view.y - m) / SIZE)),
                Math.min(Math.ceil(this.w / CELLS) - 1, Math.floor((view.right + m) / SIZE)), Math.min(Math.ceil(this.h / CELLS) - 1, Math.floor((view.bottom + m) / SIZE))];
            for (const m of [0, 240]) {
                const [i0, j0, i1, j1] = span(m);
                for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!this.chunks.has(i + ',' + j)) { this.paint(i, j); if (m) return; }
            }
            for (const [k, c] of this.chunks) if (c.x > view.right + SIZE * 2 || c.x < view.x - SIZE * 3 || c.y > view.bottom + SIZE * 2 || c.y < view.y - SIZE * 3) this.drop(k);
        }
        drop(k) {
            const c = this.chunks.get(k); this.chunks.delete(k);
            const src = this.scene.textures.get(c.key).getSourceImage();
            c.img.destroy(); this.scene.textures.remove(c.key); src.width = src.height = 0;
        }
        paint(ci, cj) {
            const [c, x] = Brush.canvas(SIZE, SIZE), i0 = ci * CELLS, j0 = cj * CELLS, th = this.theme;
            x.translate(-i0 * T, -j0 * T);
            x.fillStyle = th === 'town' ? BASE.town : '#0a060e'; x.fillRect(i0 * T, j0 * T, SIZE, SIZE);
            const each = (m, f) => { for (let j = j0 - m; j < j0 + CELLS + m; j++) for (let i = i0 - m; i < i0 + CELLS + m; i++) f(i, j, i * T, j * T); };
            if (th === 'town') Village.ground(x, each, (i, j, s) => this.rng(i, j, s));
            else {
                each(1, (i, j, a, b) => { if (this.at(i, j) === 1) { x.fillStyle = BASE[th]; x.fillRect(a - 0.5, b - 0.5, T + 1, T + 1); } });
                each(th === 'caves' ? 1 : 0, (i, j, a, b) => { if (this.at(i, j) === 1) FLOORS[th](x, a, b, this.rng(i, j)); });
                this.pools(x, each);
                each(2, (i, j) => { if (this.at(i, j) === 2) this.ripples(x, i, j); });
                each(1, (i, j, a, b) => { if (this.at(i, j) === 1 && this.at(i, j - 1) === 1 && this.at(i, j + 1) === 1 && this.at(i - 1, j) === 1 && this.at(i + 1, j) === 1) { const R = this.rng(i, j, 3); LITTER[th](x, a + R() * 26 - 13, b + R() * 26 - 13, R); } });
                each(1, (i, j, a, b) => { if (this.at(i, j)) this.shadow(x, i, j, a, b); });
                each(2, (i, j, a, b) => { if (!this.at(i, j) && !this.face(i, j)) this.cap(x, i, j, a, b); });
                each(1, (i, j, a, b) => {
                    if (!this.face(i, j)) return;
                    if (i >= i0 && j >= j0 && i < i0 + CELLS && j < j0 + CELLS) {
                        x.save(); x.beginPath(); x.rect(a - 0.5, b, T + 1, T); x.clip();
                        FACES[th](x, a, b, this.rng(i, j, 1), this.feature(i, j));
                        x.fillStyle = grad(x, 0, b, 0, b + T, 'rgba(255,235,200,0.12)', 'rgba(20,6,30,0)', 'rgba(20,6,30,0.42)'); x.fillRect(a - 1, b, T + 2, T);
                        x.restore();
                    }
                    line(x, [[a, b + T], [a + T, b + T]], 2.2, INK);
                });
                each(2, (i, j, a, b) => { if (!this.at(i, j)) this.rim(x, i, j, a, b); });
                if (th === 'crypt') each(1, (i, j, a, b) => { if (this.at(i, j) === 1 && !this.at(i, j - 1) && !this.at(i - 1, j) && this.rng(i, j, 4)() < 0.6) cobweb(x, a, b - 40); });
            }
            const key = `ground_${ci}_${cj}`;
            Brush.register(this.scene, key, c);
            this.chunks.set(ci + ',' + cj, { key, x: i0 * T, y: j0 * T, img: this.scene.add.image(i0 * T, j0 * T, key).setOrigin(0).setScale(TS).setDepth(-100) });
        }
        shadow(x, i, j, a, b) {
            if (!this.at(i, j - 1)) { x.fillStyle = grad(x, 0, b, 0, b + 20, 'rgba(14,4,24,0.6)', 'rgba(14,4,24,0)'); x.fillRect(a, b, T, 20); }
            if (!this.at(i - 1, j)) { x.fillStyle = grad(x, a, 0, a + 13, 0, 'rgba(14,4,24,0.5)', 'rgba(14,4,24,0)'); x.fillRect(a, b, 13, T); }
            if (!this.at(i + 1, j)) { x.fillStyle = grad(x, a + T, 0, a + T - 8, 0, 'rgba(14,4,24,0.35)', 'rgba(14,4,24,0)'); x.fillRect(a + T - 8, b, 8, T); }
        }
        // the top of a wall
        cap(x, i, j, a, b) {
            const R = this.rng(i, j, 2);
            x.fillStyle = CAP[this.theme]; x.fillRect(a - 0.5, b - 0.5, T + 1, T + 1);
            for (let k = 0; k < 4; k++) curve(x, `M${a + R() * 40} ${b + R() * T}q5 ${R() * 4 - 2} 11 0`, 1.4, k % 2 ? 'rgba(0,0,0,0.3)' : 'rgba(255,230,200,0.08)');
        }
        // the edge of a wall: coping, boulders or thorns, wherever its top meets the floor or a wall face
        rim(x, i, j, a, b) {
            const f = this.face(i, j), R = this.rng(i, j, 6), open = (u, v) => this.at(i + u, j + v) !== 0, th = this.theme;
            const sides = [];
            if (open(0, -1)) sides.push([a, b, 1, 0]);
            if (f) sides.push([a, b, 1, 0]);
            if (open(-1, 0)) sides.push([a, b, 0, 1]);
            if (open(1, 0)) sides.push([a + T, b, 0, 1]);
            for (const [q, w, dx, dy] of sides) {
                if (th === 'crypt') for (let k = 0; k < 2; k++) solid(x, boxPath(q + dx * k * 24 - (dy ? 5 : -0.6), w + dy * k * 24 - (dx ? 5 : -0.6), dx ? 22.8 : 10, dy ? 22.8 : 10, 3), pick(R, ['#c49a84', '#b48874', '#d0a88e']), 1.3, 2.2, 0.3, 0.32);
                else if (th === 'caves') {
                    for (let k = 0; k < 3; k++) { const t = (k + 0.5) * 16 + R() * 6 - 3, r = 8 + R() * 6; solid(x, ovalPath(q + dx * t, w + dy * t, r * 1.15, r * 0.9, R()), pick(R, ['#8a8478', '#787482', '#9a907e']), 1.4, 2.8, 0.36, 0.26); }
                    for (let k = 0; k < 5; k++) { const t = R() * T, l = 8 + R() * 7; leaf(x, q + dx * t + (dy ? R() * 8 - 4 : 0), w + dy * t - 3, l, 2.6, -Math.PI / 2 + R() * 1.8 - 0.9, pick(R, ['#4a8a48', '#66a850', '#86bc58', '#3a7050']), 0.9); }
                } else for (let k = 0; k < 3; k++) { const t = k * 16 + 8, u = q + dx * t, v = w + dy * t, s = 7 + R() * 3, h = 12 + R() * 12; solid(x, P(`M${u - s} ${v + 6}L${u + R() * 6 - 3} ${v - h}L${u + s} ${v + 6}Z`), pick(R, ['#6c405c', '#583450', '#7a4862']), 1.4, 2.4, 0.4, 0.26); }
            }
        }
        // Fire in hell, an arm of the Drava in the caves: cells nobody can walk on but arrows fly over.
        // Every layer is one shape over all the cells, so that neighbours flow together.
        pools(x, each) {
            const wet = this.theme === 'caves', cells = [];
            each(2, (i, j, a, b) => { if (this.at(i, j) === 2) cells.push([i, j, a + 24, b + 24]); });
            if (!cells.length) return;
            const spot = (i, j) => { const R = this.rng(i, j, 9); return [i * T + 24 + R() * 9 - 4.5, j * T + 24 + R() * 9 - 4.5, 0.92 + R() * 0.18]; };
            const layer = (r, c, dy = 0) => {
                x.fillStyle = c; x.strokeStyle = c; x.lineCap = x.lineJoin = 'round';
                for (const [i, j] of cells) {
                    const [q, w, k] = spot(i, j), wide = r * k;
                    x.beginPath(); x.ellipse(q, w + dy, wide, wide * 0.94, 0, 0, TAU); x.fill();
                    for (const [u, v] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
                        if (this.at(i + u, j + v) !== 2 || (u && v && (this.at(i + u, j) !== 2 || this.at(i, j + v) !== 2))) continue;
                        const [q2, w2, k2] = spot(i + u, j + v);
                        x.lineWidth = r * Math.min(k, k2) * 1.86; x.beginPath(); x.moveTo(q, w + dy); x.lineTo(q2, w2 + dy); x.stroke();
                    }
                }
            };
            for (const l of wet ? [[37, INK, 1], [35, '#a88a56'], [30, '#6a5236'], [29, '#1f5a78', 2], [25, '#2c86a4', 2], [17, '#42b0c0', 2]]
                : [[37, INK, 1], [35, '#5a3040'], [30, '#2c1424'], [29, '#d8341c', 2], [24, '#ff6a1c', 2], [16, '#ff9a2c', 2]]) layer(...l);
        }
        ripples(x, i, j) {
            const a = i * T, b = j * T, R = this.rng(i, j, 8), wet = this.theme === 'caves';
            if (wet) {
                for (let k = 0; k < 2; k++) curve(x, `M${a + 4 + R() * 22} ${b + 8 + R() * 32}q8 ${R() * 5 - 2.5} 17 0`, 1.5, 'rgba(225,255,250,0.65)');
                if (R() < 0.2) { const q = a + 14 + R() * 18, w = b + 16 + R() * 14; solid(x, ovalPath(q, w, 8, 5), '#5cb04c', 1.1, 1.2); flower(x, q + 2, w - 2, 5, '#fff', '#ffd83a', 8); }
                const bank = [[-1, 0], [1, 0], [0, 1]].filter(([u, v]) => this.at(i + u, j + v) === 1);
                for (const [u, v] of bank) if (R() < 0.5) for (let k = 0; k < 4; k++) { const q = a + 24 + u * 26 + (v ? R() * 30 - 15 : R() * 8 - 4), w = b + 30 + v * 20 + (u ? R() * 20 - 10 : 0); line(x, [[q, w], [q + R() * 6 - 3, w - 20 - R() * 8]], 2, k % 2 ? '#6aa04a' : '#4c8840'); if (!k) limb(x, [[q, w - 28], [q, w - 20]], [3.6, 3.6], '#8a5030', 0.9); }
                return;
            }
            for (let k = 0; k < 4; k++) { const q = a + 8 + R() * 32, w = b + 8 + R() * 32; oval(x, q, w, 3 + R() * 6, 2 + R() * 3, pick(R, ['#ffd84a', '#ffe88a', '#c8401c']), 0); }
            if (R() < 0.6) solid(x, ovalPath(a + 12 + R() * 24, b + 12 + R() * 24, 6, 4), '#5a2c34', 1, 1.4);
        }
    }
    function cobweb(x, a, b) {
        for (let k = 0; k < 5; k++) { const t = k / 4 * Math.PI / 2; line(x, [[a, b], [a + Math.cos(t) * 27, b + Math.sin(t) * 27]], 0.9, 'rgba(240,235,255,0.55)'); }
        for (const r of [8, 15, 22]) { const q = [0, 1, 2, 3, 4].map(k => [a + Math.cos(k / 4 * Math.PI / 2) * r, b + Math.sin(k / 4 * Math.PI / 2) * r]); for (let k = 0; k < 4; k++) curve(x, `M${q[k].join(' ')}Q${a + (q[k][0] + q[k + 1][0] - 2 * a) * 0.42} ${b + (q[k][1] + q[k + 1][1] - 2 * b) * 0.42} ${q[k + 1].join(' ')}`, 0.8, 'rgba(240,235,255,0.5)'); }
    }
    return { Painter, CAP };
})();
