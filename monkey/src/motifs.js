// What a Podravina village and its fields are made of. Every motif stands on the ground line it is
// given.
const Motifs = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, blobs, clipBlobs, leaf, flower, limb, mix, inked, text } = Brush;
    const pick = (R, list) => list[Math.floor(R() * list.length)];
    const GREENS = ['#235428', '#357a30', '#56a03c', '#86c850', '#bce474'];
    // a crown made of ellipses [x, y, rx, ry], every leaf painted, brighter towards the light
    function crown(x, parts, n, size, R, cols = GREENS, lw = 2.2) {
        for (const [a, b, rx, ry] of parts) oval(x, a, b, rx + lw, ry + lw, INK, 0);
        for (const [a, b, rx, ry] of parts) oval(x, a, b, rx, ry, cols[0], 0);
        const leaves = [];
        for (let i = 0; i < n; i++) {
            const [a, b, rx, ry] = parts[i % parts.length], t = R() * TAU, d = Math.sqrt(R()) * 0.94;
            const lit = -(Math.cos(t) * 0.55 + Math.sin(t) * 0.8) * d;
            leaves.push([a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry, lit + R() * 0.5 - 0.25, R() * TAU]);
        }
        leaves.sort((p, q) => p[2] - q[2]);
        for (const [a, b, lit, rot] of leaves) {
            const k = Math.max(0, Math.min(cols.length - 1, Math.floor((lit + 1) / 2 * cols.length)));
            oval(x, a, b, size, size * 0.58, cols[k], size * 0.13, 'rgba(20,40,16,0.75)', rot);
        }
    }
    function poplar(x, bx, by, h, R, cols = ['#1c4a2c', '#2a6632', '#408a3a', '#66ae46', '#98d05c']) {
        limb(x, [[bx, by], [bx, by - h * 0.3]], [8, 5], '#7a5232', 1.8);
        crown(x, [[bx, by - h * 0.36, h * 0.1, h * 0.2], [bx, by - h * 0.55, h * 0.125, h * 0.3], [bx, by - h * 0.76, h * 0.085, h * 0.22]], 210, 4, R, cols);
    }
    function fruitTree(x, bx, by, s, R) {
        limb(x, [[bx, by], [bx - 2, by - s * 0.45], [bx - s * 0.3, by - s * 0.9]], [s * 0.17, s * 0.12, s * 0.06], '#8a5a36', 1.8);
        limb(x, [[bx - 1, by - s * 0.45], [bx + s * 0.32, by - s * 0.9]], [s * 0.1, s * 0.06], '#8a5a36', 1.6);
        const y = by - s * 1.1;
        const parts = [[bx - s * 0.32, y + s * 0.1, s * 0.33, s * 0.3], [bx + s * 0.32, y + s * 0.08, s * 0.34, s * 0.31], [bx, y - s * 0.16, s * 0.4, s * 0.35], [bx, y + s * 0.14, s * 0.36, s * 0.28]];
        crown(x, parts, 260, 4, R);
        for (let i = 0; i < 17; i++) {
            const [a, b, rx, ry] = parts[i % 4], t = R() * TAU, d = Math.sqrt(R()) * 0.8;
            solid(x, ovalPath(a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry, 4, 4), '#ea3428', 1, 1.2);
        }
    }
    function lollipop(x, bx, by, r, R, cols, lw) {
        line(x, [[bx, by + 2], [bx, by - r]], r * 0.28, INK);
        crown(x, [[bx, by - r * 1.8, r, r * 1.15]], 34, r * 0.24, R, cols, lw);
    }
    // the head of a poppy, r across a petal
    function poppy(x, a, b, r) {
        for (let k = 0; k < 4; k++) { const t = k / 4 * TAU + 0.5; solid(x, ovalPath(a + Math.cos(t) * r * 0.55, b + Math.sin(t) * r * 0.5, r * 0.72, r * 0.64), k % 2 ? '#f0342c' : '#d8221e', 1.4, 1.4); }
        oval(x, a, b, r * 0.3, r * 0.3, '#241418', 0); for (let k = 0; k < 6; k++) { const t = k / 6 * TAU; oval(x, a + Math.cos(t) * r * 0.44, b + Math.sin(t) * r * 0.42, 0.9, 0.9, '#ffe070', 0); }
    }
    function sunflower(x, h) {
        // stands on (0, 0); a picture of its own so that it can sway
        inked(x, `M0 0Q-3 ${-h * 0.5} 1 ${-h}`, 2.8, '#4a9a38', 4.6);
        leaf(x, -1, -h * 0.34, 17, 6, -2.7, '#5cac3e', 1.1); leaf(x, -1, -h * 0.52, 17, 6, -0.45, '#6cbc48', 1.1);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) leaf(x, 1, -h, k ? 14 : 17, 3.6, (i + k * 0.5) / 13 * TAU, k ? '#ffd83a' : '#ee9c1c', 0.9);
        solid(x, ovalPath(1, -h, 6.6, 6.6), '#7a4420', 1.3, 1.6);
        for (let i = 0; i < 14; i++) { const a = i * 2.4, d = Math.sqrt(i) * 1.45; oval(x, 1 + Math.cos(a) * d, -h + Math.sin(a) * d, 0.7, 0.7, i % 2 ? '#3a1c0c' : '#c8843c', 0); }
    }
    function willow(x, a, b, s, R, cols = GREENS) {
        const k = s / 100;
        limb(x, [[a, b + 2], [a + 4 * k, b - 34 * k], [a - 3 * k, b - 60 * k]], [15 * k, 11 * k, 8 * k], '#8a5e3a', 2);
        for (const [u, v] of [[-26, -80], [26, -82]]) limb(x, [[a + k, b - 48 * k], [a + u * k, b + v * k]], [6 * k, 3 * k], '#8a5e3a', 1.6);
        // long hanging boughs, thick with leaves; the dark ones behind give the crown its depth
        const boughs = (n, dark) => {
            for (let i = 0; i < n; i++) {
                const q = (i + 0.5) / n * 2 - 1, l = (38 + R() * 22 - q * q * 6) * k, px = a + q * 46 * k, py = b - (70 - q * q * 8) * k, bend = q * 9 * k;
                const at = t => [px + bend * Math.sin(t * 2.2), py + l * t], w = (dark ? 7.5 : 4.6) * k;
                limb(x, [at(0), at(0.5), at(0.95)], [w, w * 0.8, w * 0.3], dark ? cols[0] : shade(cols[1], 0.94), 1.2);
                for (let t = 0.08; t < 1; t += 5 / l) { const c = at(t); for (const d of [-1, 1]) leaf(x, c[0], c[1], (dark ? 7 : 8.4) * (1.1 - t * 0.4), 2.5, Math.PI / 2 + d * (0.6 + R() * 0.4), dark ? shade(cols[0], 0.8 + R() * 0.3) : pick(R, cols.slice(1)), 0.6); }
            }
        };
        boughs(13, true);
        crown(x, [[a - 25 * k, b - 74 * k, 22 * k, 16 * k], [a + 25 * k, b - 75 * k, 22 * k, 16 * k], [a, b - 86 * k, 31 * k, 18 * k]], Math.round(130 * k), 5.4, R, cols, 2);
        boughs(9, false);
    }
    function corn(x, a, b, w, R) {
        const st = ['#4a9438', '#6cb84c', '#8ad05c'];
        for (let r = 0; r < 2; r++) for (let q = a + r * 9; q < a + w; q += 17 + R() * 5) {
            const h = 92 + R() * 30 - r * 12, lean = R() * 8 - 4, base = b - 4 + r * 5;
            curve(x, `M${q} ${base}q0 ${-h * 0.5} ${lean} ${-h}`, 4.4, INK); curve(x, `M${q} ${base}q0 ${-h * 0.5} ${lean} ${-h}`, 2.6, st[2]);
            for (let i = 0; i < 6; i++) leaf(x, q + lean * i / 6, base - h * (0.16 + i * 0.13), 26 - i * 1.6, 4, i % 2 ? -0.5 + R() * 0.3 : -2.6 - R() * 0.3, st[i % 2], 1.1);
            for (let i = -1; i <= 1; i++) line(x, [[q + lean, base - h], [q + lean + i * 5, base - h - 11]], 1.6, '#f0d890');
            if (R() < 0.7) { const c = [q + 5, base - h * 0.5]; solid(x, ovalPath(c[0], c[1], 4.4, 10, 0.25), '#ffce3c', 1.2, 1.2); for (let i = -2; i <= 2; i++) line(x, [[c[0] - 3, c[1] + i * 3.2], [c[0] + 3, c[1] + i * 3.2 + 1]], 0.6, 'rgba(160,90,10,0.6)'); leaf(x, c[0] - 1, c[1] + 10, 13, 3.6, -2, st[0], 0.9); }
        }
    }
    // a painted signboard, s big, its middle at cx, cy
    function sign(x, cx, cy, words, col, s) {
        x.save(); x.font = `${s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        const w = x.measureText(words).width / 2 + s * 0.7, h = s * 0.86;
        solid(x, boxPath(cx - w, cy - h, w * 2, h * 2, 4), col, 2, 2, 0.26, 0.26);
        paint(x, boxPath(cx - w + 3, cy - h + 3, w * 2 - 6, h * 2 - 6, 2), null, 1.2, '#f6d23c');
        text(x, words, cx, cy + 1, s, '#fff6dc', INK, 3);
        x.restore();
    }
    // rows of rounded tiles inside a roof shape, each one a slightly different red
    function tiles(x, shape, a0, b0, a1, b1, size, R, cols) {
        solid(x, shape, cols[0], 2.4, 0);
        x.save(); x.clip(shape);
        for (let b = b1, r = 0; b > b0 - size; b -= size * 0.72, r++) for (let a = a0 + (r % 2) * size * 0.5; a < a1 + size; a += size) {
            paint(x, P(`M${a} ${b - size}L${a + size} ${b - size}L${a + size} ${b - size * 0.35}Q${a + size / 2} ${b + size * 0.35} ${a} ${b - size * 0.35}Z`), pick(R, cols), 0.8, 'rgba(70,16,10,0.75)');
        }
        x.fillStyle = grad(x, 0, b0, 0, b1, 'rgba(255,226,160,0.3)', 'rgba(255,226,160,0)', 'rgba(60,10,40,0.28)'); x.fillRect(a0 - 40, b0 - 10, a1 - a0 + 80, b1 - b0 + 20);
        x.restore();
        paint(x, shape, null, 2.4);
    }
    const ROOF = ['#c84a2c', '#d85a34', '#b83e26', '#e06c40', '#c24428'];
    function wall(x, a, b, w, h, c, R) {
        const p = boxPath(a, b, w, h);
        solid(x, p, grad(x, a, b, a, b + h, shade(c, 0.86), c, c), 2.2, 2, 0.12, 0.4);
        x.save(); x.clip(p);
        for (let i = 0; i < w * h / 420; i++) curve(x, `M${a + R() * w} ${b + R() * h}q${4 + R() * 5} ${R() * 2 - 1} ${8 + R() * 8} 0`, 1, 'rgba(150,110,60,0.16)');
        x.restore();
    }
    function win(x, a, b, o) {
        const w = 24, h = 23;
        for (const s of [0, 1]) { // green shutters
            const p = a + (s ? w : -9);
            solid(x, boxPath(p, b - 1, 9, h + 2), o.shutter || '#2f8a5a', 1.4, 1.2);
            for (let i = 1; i < 5; i++) line(x, [[p + 2, b + i * h / 5], [p + 7, b + i * h / 5]], 0.9, 'rgba(20,16,20,0.55)');
        }
        paint(x, boxPath(a, b, w, h), grad(x, a, b, a + w, b + h, ...['#cfeaf6', '#7fb4d8']), 1.8);
        paint(x, P(`M${a} ${b}H${a + w}Q${a + w - 2} ${b + 9} ${a + w / 2 + 2} ${b + 5}Q${a + w / 2} ${b + 3} ${a + w / 2 - 2} ${b + 5}Q${a + 2} ${b + 9} ${a} ${b}Z`), 'rgba(255,253,244,0.92)', 0.8, 'rgba(120,90,60,0.6)');
        line(x, [[a + w / 2, b], [a + w / 2, b + h]], 1.8, '#5a3420'); line(x, [[a, b + h / 2], [a + w, b + h / 2]], 1.8, '#5a3420');
        paint(x, boxPath(a, b, w, h), null, 1.8);
        solid(x, boxPath(a - 3, b + h, w + 6, 5), '#a8683a', 1.3, 1);
        for (let i = 0; i < 5; i++) { // geraniums
            leaf(x, a + 1 + i * w / 4.4, b + h, 5, 2.2, -1 - i * 0.3, '#4a9a38', 0.6);
            flower(x, a + 1 + i * w / 4.4, b + h - 3, 3.4, i % 2 ? '#f0383a' : '#f86a8a', '#ffe070');
        }
    }
    function nestStork(x) {
        // on its nest at (0, 0)
        limb(x, [[-1, -2], [-1, -14]], [1.6, 1.6], '#ee4a26', 0.8);
        limb(x, [[3, -13], [7, -8], [2, -4]], [1.6, 1.6, 1.6], '#ee4a26', 0.8);
        for (let i = 0; i < 3; i++) leaf(x, -7, -20 + i, 12, 2.6, Math.PI - 0.5 - i * 0.2, '#221e28', 0.9);
        solid(x, P('M-12 -20Q-4 -29 8 -25Q13 -20 8 -15Q-2 -11 -12 -20Z'), '#fbf8ee', 1.5, 1.8, 0.2);
        limb(x, [[8, -21], [12, -29], [10, -36]], [6, 4, 4], '#fbf8ee', 1.2);
        solid(x, ovalPath(11, -38, 4.4, 4), '#fbf8ee', 1.3, 1);
        solid(x, P('M14.4 -40L28 -35L14 -35.6Z'), '#f0502a', 1.1, 0.8);
        oval(x, 12.2, -38.8, 0.9, 1, INK, 0);
    }
    function house(x, bx, G, s, R, o = {}) {
        // a long Podravina house: painted gable to the street, whitewashed walls, corn and paprika
        // drying under the eaves. o: plinth and shutter colours, stork
        const tone = '#fdf6e4';
        x.save(); x.translate(bx, G); x.scale(s, s);
        wall(x, 92, -70, 140, 70, shade(tone, 0.95), R);
        wall(x, 0, -70, 92, 70, tone, R);
        for (const [a, w] of [[0, 92], [92, 140]]) solid(x, boxPath(a, -11, w, 11), o.plinth || '#5a86c0', 1.6, 1.2);
        // door
        solid(x, P('M114 0V-46Q126 -56 138 -46V0Z'), '#8a5230', 2, 2);
        for (const a of [120, 126, 132]) line(x, [[a, -48], [a, -1]], 0.9, 'rgba(50,24,10,0.7)');
        solid(x, P('M126 -38q-5 -7 -7 0q1 5 7 9q6 -4 7 -9q-2 -7 -7 0Z'), '#e63a30', 1, 0.8);
        oval(x, 134.5, -22, 1.5, 1.5, '#f6d23c', 0.8);
        win(x, 154, -52, o); win(x, 196, -52, o);
        win(x, 14, -52, o); win(x, 55, -52, o);
        // chimney
        solid(x, boxPath(178, -146, 17, 40), '#d8c4a4', 2, 2);
        for (let i = 0; i < 4; i++) line(x, [[179, -140 + i * 7], [194, -140 + i * 7]], 0.8, 'rgba(110,70,40,0.6)');
        tiles(x, polyPath([[46, -136], [214, -136], [241, -64], [88, -64]]), 40, -136, 246, -64, 11, R, ROOF);
        solid(x, boxPath(44, -140, 172, 6, 3), '#e07a4a', 1.6, 1);
        // carved wooden gable
        const gable = polyPath([[-8, -64], [46, -140], [100, -64]]);
        solid(x, gable, grad(x, 0, -140, 0, -64, '#c08448', '#965c2e'), 2.4, 3);
        x.save(); x.clip(gable);
        for (let i = 0; i < 13; i++) line(x, [[46, -112], [-14 + i * 10, -62]], 1.2, 'rgba(70,34,12,0.7)');
        x.restore();
        inked(x, 'M-9 -62L46 -141L101 -62', 2.8, '#e8b464', 5.4);
        for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; for (const q of [-1, 1]) oval(x, 46 + q * 54 * t, -133 + 76 * t, 2, 2, '#e63a30', 0.7); }
        solid(x, ovalPath(46, -100, 9, 9), '#f6d23c', 1.6, 1.6);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(x, [[46 + Math.cos(a) * 11, -100 + Math.sin(a) * 11], [46 + Math.cos(a) * 15, -100 + Math.sin(a) * 15]], 1.6, '#f6d23c'); }
        flower(x, 46, -100, 6, '#e63a30', '#fff0b0', 6);
        // corn cobs and strings of paprika under the eaves
        for (let i = 0; i < 6; i++) { solid(x, ovalPath(104 + i * 5, -58, 2.4, 6), i % 2 ? '#f6b42a' : '#ffd048', 0.9, 0.8); leaf(x, 104 + i * 5, -63, 5, 1.8, -1.9, '#e8dca0', 0.5); }
        for (const a of [146, 188, 226]) for (let i = 0; i < 5; i++) leaf(x, a, -61 + i * 4.6, 7, 2.6, i % 2 ? 0.9 : 2.2, '#dc2a20', 0.7);
        if (o.stork) {
        // nest
        solid(x, ovalPath(186.5, -148, 20, 6.5), '#9a7040', 1.8, 2);
        for (let i = 0; i < 22; i++) { const a = 168 + R() * 34; line(x, [[a, -148 + R() * 5], [a + R() * 12 - 6, -153 - R() * 3]], 1.2, R() < 0.5 ? '#5a3a1c' : '#c89a5a'); }
        x.translate(188, -150); nestStork(x);
        }
        x.restore();
    }
    function archPath(a, b, w, h) { return P(`M${a} ${b}V${b - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${a + w} ${b - h + w / 2}V${b}Z`); }
    function church(x, bx, G, s, R) {
        x.save(); x.translate(bx, G); x.scale(s, s);
        // nave
        wall(x, 50, -112, 172, 112, '#fae6a8', R);
        solid(x, boxPath(50, -12, 172, 12), '#d8b478', 1.8, 1.4);
        for (let i = 0; i < 3; i++) {
            const a = 96 + i * 42;
            solid(x, archPath(a - 4, -26, 28, 62), '#fff6da', 1.8, 1.2);
            const p = archPath(a, -30, 20, 54);
            paint(x, p, '#3a6ad0', 1.8);
            x.save(); x.clip(p);
            const glass = ['#e63a30', '#f6c42c', '#48a848', '#5aa0f0', '#b04ab0'];
            for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) paint(x, boxPath(a + c * 10, -86 + r * 10, 10, 10), glass[(r * 2 + c * 3 + i) % 5], 1, 'rgba(30,20,40,0.9)');
            x.fillStyle = 'rgba(255,255,255,0.22)'; x.fill(polyPath([[a, -30], [a, -90], [a + 9, -90]]));
            x.restore();
            paint(x, p, null, 1.8);
        }
        for (const a of [84, 214]) solid(x, boxPath(a, -108, 7, 96), '#fff6da', 1.3, 1);
        tiles(x, polyPath([[44, -106], [74, -172], [222, -172], [234, -106]]), 40, -172, 238, -106, 11, R, ROOF);
        solid(x, boxPath(72, -176, 152, 6, 3), '#e07a4a', 1.6, 1);
        // baroque tower
        wall(x, 0, -252, 64, 252, '#fdf0d0', R);
        for (const a of [0, 57]) for (let i = 0; i < 14; i++) solid(x, boxPath(a, -250 + i * 18, 7, i % 2 ? 12 : 14), '#eacb90', 0.9, 0.8);
        for (const [b, h] of [[-256, 10], [-164, 7], [-12, 12]]) solid(x, boxPath(-4, b, 72, h, 2), '#eacb90', 1.9, 1.6);
        // door with a stone frame, a niche with a saint's light above it
        solid(x, archPath(14, 0, 36, 60), '#eacb90', 1.8, 1.6);
        const door = archPath(20, 0, 24, 50);
        solid(x, door, '#8a4a26', 2, 1.8);
        line(x, [[32, -50], [32, 0]], 1.4, INK);
        for (const a of [26, 38]) for (const b of [-34, -18]) paint(x, boxPath(a - 3.4, b, 6.8, 11, 1.5), '#a8623a', 1);
        solid(x, archPath(24, -84, 16, 32), '#4a7ac8', 1.6, 1.4);
        solid(x, starPath(32, -98, 5), '#ffd848', 0.9, 0.6);
        // clock
        solid(x, ovalPath(32, -200, 18, 18), '#eacb90', 1.8, 1.6);
        paint(x, ovalPath(32, -200, 14.4, 14.4), '#fffdf4', 1.6);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(x, 32 + Math.cos(a) * 11.6, -200 + Math.sin(a) * 11.6, i % 3 ? 0.7 : 1.3, i % 3 ? 0.7 : 1.3, INK, 0); }
        line(x, [[32, -200], [32, -209]], 2, INK); line(x, [[32, -200], [38.6, -197]], 2.2, INK); oval(x, 32, -200, 1.6, 1.6, '#e63a30', 0.7);
        // belfry with the bell in it
        const bel = archPath(20, -221, 24, 28);
        paint(x, bel, '#2c2844', 1.8);
        solid(x, P('M26 -226Q28 -230 28 -236Q32 -243 36 -236Q36 -230 38 -226Z'), '#f0b830', 1.2, 1.2);
        oval(x, 32, -225, 1.7, 1.7, '#a87a1c', 0.8);
        // onion dome in old copper
        const dome = P('M-6 -256C-18 -290 20 -296 27 -324L37 -324C44 -296 82 -290 70 -256Z');
        solid(x, dome, grad(x, -8, 0, 72, 0, '#7ad0a4', '#3f9a78', '#1f6456'), 2.4, 4, 0.25, 0.3);
        x.save(); x.clip(dome);
        for (const k of [-26, -13, 0, 13, 26]) curve(x, `M${32 + k * 1.2} -256C${32 + k * 1.7} -286 ${32 + k * 0.35} -298 ${32 + k * 0.12} -324`, 1.1, 'rgba(12,60,50,0.65)');
        curve(x, 'M6 -266C2 -284 22 -294 27 -312', 3, 'rgba(236,255,240,0.5)');
        x.restore();
        solid(x, ovalPath(32, -326, 9, 5), '#52b08c', 1.8, 1.4);
        solid(x, P('M28 -330Q32 -344 36 -330Z'), '#52b08c', 1.6, 1);
        limb(x, [[32, -336], [32, -346]], [2, 2], '#f6c42c', 1.2);
        solid(x, ovalPath(32, -346, 6, 6), '#ffce38', 1.7, 1.8);
        for (const [w, c] of [[5.4, INK], [2.8, '#ffce38']]) { line(x, [[32, -353], [32, -374]], w, c); line(x, [[25, -366], [39, -366]], w, c); }
        x.restore();
    }
    // a cottage far off: s about 1
    function cottage(x, a, b, s) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(-15, -17, 30, 18), '#fff4dc', 1.5, 1.6); solid(x, polyPath([[-19, -16], [-10, -31], [12, -31], [20, -16]]), '#d05a3a', 1.5, 1.6);
        for (const q of [-10, 4]) paint(x, boxPath(q, -11, 6, 7), '#8ac0dc', 1);
        x.restore();
    }
    function chapel(x, a, b, s) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(-10, -24, 40, 25), '#fff4dc', 1.5, 1.8); solid(x, polyPath([[6, -23], [12, -38], [30, -38], [35, -23]]), '#d05a3a', 1.5, 1.6);
        solid(x, boxPath(-12, -48, 18, 49), '#fff8e8', 1.5, 1.8);
        solid(x, P('M-15 -47Q-14 -60 -3 -72Q8 -60 9 -47Z'), '#52b08c', 1.5, 1.8);
        for (const [w, c] of [[3, INK], [1.4, '#f6c42c']]) { line(x, [[-3, -72], [-3, -84]], w, c); line(x, [[-6.4, -80], [0.4, -80]], w, c); }
        oval(x, -3, -36, 4, 4, '#fffdf4', 1.1); for (const q of [14, 23]) paint(x, archPath(q, -5, 5, 11), '#5a8ad0', 0.9);
        x.restore();
    }
    function well(x, bx, G, s = 1) {
        // đeram: the long-armed sweep well
        x.save(); x.translate(bx, G); x.scale(s, s);
        limb(x, [[44, 2], [40, -112]], [7, 5], '#9a6638', 1.8);
        limb(x, [[92, -58], [-16, -154]], [6, 3], '#b87c46', 1.8);
        solid(x, ovalPath(88, -60, 10, 8), '#a098a0', 1.8, 2);
        line(x, [[-14, -152], [-6, -56]], 1.4, INK);
        const p = boxPath(-24, -35, 48, 36, 3);
        solid(x, p, '#b8b0b4', 2, 2.6);
        x.save(); x.clip(p);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) paint(x, boxPath(-30 + c * 13 + (r % 2) * 6, -35 + r * 9.4, 13, 9.4, 3), ['#c4bcbe', '#aaa2aa', '#d2cac6'][(r * 2 + c) % 3], 1, 'rgba(50,36,46,0.8)');
        x.restore(); paint(x, p, null, 2);
        solid(x, boxPath(-27, -39, 54, 6, 2), '#b87c46', 1.7, 1.2);
        solid(x, P('M-14 -57L2 -57L0 -43L-12 -43Z'), '#a8683a', 1.7, 1.6); line(x, [[-13, -52], [1, -52]], 1.6, '#6a7078');
        x.restore();
    }
    function wattle(x, w) {
        // a woven fence standing on y = 48, with a jug left on one of the stakes
        const G = 48;
        for (let i = 0; i <= w / 14; i++) limb(x, [[4 + i * 14, G], [4 + i * 14, G - 40 - (i % 3) * 3]], [4, 3.4], '#8a5a34', 1.2);
        for (let r = 0; r < 6; r++) for (const [lw, c] of [[5, INK], [3, r % 2 ? '#c8965a' : '#a87440']]) {
            x.beginPath();
            for (let i = 0; i <= w / 7; i++) x.lineTo(4 + i * 7, G - 5 - r * 6 + ((i + r * 2) % 4 < 2 ? 1.6 : -1.6));
            x.lineWidth = lw; x.strokeStyle = c; x.stroke();
        }
        if (w > 90) { solid(x, P('M71 10Q65 2 70 -3L78 -3Q83 2 77 10Z'), '#d8743a', 1.5, 1.6); line(x, [[69, 2], [79, 2]], 1.4, '#fff0c8'); }
    }
    function haystack(x, bx, G, s) {
        x.save(); x.translate(bx, G); x.scale(s, s);
        limb(x, [[0, -84], [0, -114]], [4, 3], '#8a5a34', 1.4);
        const p = P('M-44 0Q-50 -58 -14 -90Q0 -100 14 -90Q50 -58 44 0Z'), R = rng(3);
        solid(x, p, grad(x, -40, -90, 40, 0, '#ffe38a', '#ecbc48', '#b47c22'), 2.4, 4);
        x.save(); x.clip(p);
        for (let i = 0; i < 150; i++) {
            const a = R() * 96 - 48, b = -R() * 96;
            line(x, [[a, b], [a * 1.12 + R() * 3, b + 10 + R() * 8]], 1.1, ['#a8741e', '#fff0b4', '#d49c34'][i % 3]);
        }
        x.restore(); paint(x, p, null, 2.4);
        x.restore();
    }
    function barrel(x, a, b, s) {
        // lying on its side, the head towards us
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, P('M-26 0L-18 -8L18 -8L26 0Z'), '#8a5a34', 1.5, 1.2); solid(x, ovalPath(0, -27, 25, 25), '#b87436', 2, 3);
        solid(x, ovalPath(0, -27, 19, 19), '#e0a864', 1.6, 1.8); x.save(); x.clip(ovalPath(0, -27, 19, 19)); for (const q of [-11, -4, 4, 11]) line(x, [[q, -48], [q, -6]], 0.9, 'rgba(80,40,16,0.6)'); x.restore();
        x.beginPath(); x.arc(0, -27, 22.4, 0, TAU); x.lineWidth = 3; x.strokeStyle = '#8a92a4'; x.stroke();
        leaf(x, 0, -34, 11, 4, -2.6, '#5cb040', 0.8); leaf(x, 0, -34, 11, 4, -0.5, '#5cb040', 0.8); for (const [q, w] of [[-5, -31], [0, -31], [5, -31], [-2.5, -26.6], [2.5, -26.6], [0, -22]]) solid(x, ovalPath(q, w, 2.9, 2.9), '#7a3a9a', 0.8, 0.8);
        solid(x, boxPath(-2, -14, 4, 7, 1), '#f0b830', 1, 0.8);
        x.restore();
    }
    function goose(x, i) {
        // four steps of a waddle; soles at y = 44, facing right
        const t = i / 4 * TAU, s = Math.sin(t), nod = Math.cos(t) * 1.4;
        for (const k of [-1, 1]) {
            const fx = 20 + k * s * 5, fy = 43 - Math.max(0, k * Math.cos(t)) * 3;
            limb(x, [[20, 34], [fx, fy]], [2.2, 2.2], '#f08a1c', 0.9);
            solid(x, P(`M${fx - 2} ${fy + 1}L${fx + 6} ${fy + 1}L${fx + 1} ${fy - 2.4}Z`), '#f08a1c', 1, 0.6);
        }
        limb(x, [[29, 27], [34, 19], [33 + nod * 0.6, 9]], [9, 6, 5.4], '#fdfaf0', 1.6);
        solid(x, P('M3 22Q8 26 13 21Q24 16 33 23Q37 31 29 36Q12 40 3 22Z'), '#fdfaf0', 1.8, 2.6, 0.18);
        limb(x, [[29, 27], [33, 20]], [8, 5.4], '#fdfaf0', 0);
        solid(x, P('M11 25Q20 20 28 26Q22 34 11 25Z'), '#ece6d6', 1.3, 1.4);
        solid(x, ovalPath(35 + nod, 7.5, 5.4, 5), '#fdfaf0', 1.6, 1.3, 0.18);
        solid(x, P(`M${39.4 + nod} 5.4L${47 + nod} 8.6L${39.4 + nod} 10.6Z`), '#f59a24', 1.2, 0.8);
        oval(x, 36.6 + nod, 6.6, 1, 1.2, INK, 0);
    }
    function butterfly(x, i) {
        const w = [1, 0.55, 0.2, 0.55][i];
        for (const s of [-1, 1]) {
            solid(x, ovalPath(11 + s * 5 * w, 7, 5 * w + 0.4, 5, s * 0.5), '#f6a02a', 1, 1);
            solid(x, ovalPath(11 + s * 4 * w, 13, 3.6 * w + 0.4, 3.6, s * -0.4), '#ffd048', 1, 0.8);
        }
        line(x, [[11, 5], [11, 15]], 2, INK);
    }
    function swallow(x, i) {
        const u = [-7, -2, 4, -2][i];
        solid(x, P(`M16 11Q10 ${8 + u * 0.4} 1 ${11 + u}Q8 ${14 + u * 0.2} 14 13Z`), '#34344e', 1.1, 0.8);
        solid(x, P(`M18 11Q24 ${8 + u * 0.4} 32 ${11 + u}Q25 ${14 + u * 0.2} 19 13Z`), '#34344e', 1.1, 0.8);
        solid(x, P('M8 14.5L2 17L9 16.5Q18 17 25 11.5Q21 8.6 16 11Z'), '#3e3e60', 1.1, 0.9);
        oval(x, 20, 13.4, 3.4, 1.4, '#fbf4e2', 0, INK, -0.4);
    }
    function hen(x, i, col) {
        // three steps of a peck; feet at y = 34
        const d = [0, 6, 13][i];
        for (const a of [15, 20]) { limb(x, [[a, 26], [a, 33]], [1.6, 1.6], '#f0a030', 0.8); line(x, [[a - 2, 34], [a + 3, 34]], 1.5, INK); }
        solid(x, P('M2 11Q8 14 13 12Q20 10 25 15Q28 27 17 28Q6 27 2 11Z'), col, 1.7, 2);
        solid(x, P('M8 17Q14 15 19 19Q15 25 8 17Z'), shade(col, 0.86), 1.1, 1);
        const h = [27 + d * 0.35, 9 + d];
        limb(x, [[23, 18], h], [8, 6], col, 1.5); solid(x, P(`M${h[0] - 3} ${h[1] - 3}q0 -5 3 -3q2 -4 4 0q3 0 1 4Z`), '#e8281e', 1, 0.7);
        solid(x, ovalPath(h[0], h[1], 3.8, 3.6), col, 1.4, 1); solid(x, P(`M${h[0] + 3} ${h[1] - 1.4}L${h[0] + 8} ${h[1] + 0.8 + d * 0.15}L${h[0] + 2.6} ${h[1] + 2.4}Z`), '#f6b42a', 0.9, 0.6); oval(x, h[0] + 1, h[1] - 0.8, 0.9, 0.9, INK, 0);
    }
    function crow(x) {
        // perched; claws at y = 26
        for (const a of [13, 17]) line(x, [[a, 20], [a, 26]], 1.6, INK);
        solid(x, P('M2 21Q10 8 20 8Q25 10 23 16Q18 23 10 21L1 25Z'), '#4a4460', 1.5, 1.6); solid(x, ovalPath(22, 8, 5, 4.6), '#4a4460', 1.4, 1.2); solid(x, P('M26 6L33 9L26 11Z'), '#8a8494', 1.1, 0.7); oval(x, 23, 7, 1.1, 1.1, '#fff6c0', 0);
    }
    function laundry(x, i) {
        // a shirt and a towel, each a picture of its own hanging from y = 4
        if (i === 0) solid(x, P('M8 4H44L54 26L45 30L41 22V58H11V22L7 30L-1 26Z'), '#fffaf0', 1.7, 2);
        else { solid(x, boxPath(4, 4, 48, 40, 1), '#5a94e0', 1.7, 2); for (let k = 1; k < 4; k++) line(x, [[5, 4 + k * 10], [51, 4 + k * 10]], 2, '#fff6e4'); }
        for (const a of [13, 41]) solid(x, boxPath(a, 0, 3.4, 8, 1), '#c8884a', 0.9, 0.6);
    }
    function cloud(x, w, h, seed) {
        const R = rng(seed), list = [], n = 6, base = h * 0.66;
        for (let i = 0; i < n; i++) {
            const t = i / (n - 1) - 0.5;
            list.push([w / 2 + t * w * 0.68, base - Math.cos(t * Math.PI) * h * (0.16 + R() * 0.14), h * (0.17 + (0.5 - Math.abs(t)) * 0.2 + R() * 0.05)]);
        }
        for (const t of [-0.22, 0, 0.22]) list.push([w / 2 + t * w, base + h * 0.06, h * 0.21]);
        blobs(x, list, '#fffdf8', 1.8, '#8c94bc'); // softer than the ink of the boards one can stand on
        x.save(); clipBlobs(x, list);
        x.fillStyle = grad(x, 0, h * 0.2, 0, h * 0.95, 'rgba(255,255,255,0)', 'rgba(206,208,240,0.4)', 'rgba(150,158,220,0.9)'); x.fillRect(0, 0, w, h);
        for (const b of list.slice(0, n)) { // every puff lit from the sun's side
            glow(x, b[0] - b[2] * 0.25, b[1] - b[2] * 0.35, b[2] * 0.85, 'rgba(255,255,255,0.95)');
            x.beginPath(); x.arc(b[0], b[1], b[2] * 0.82, 0.3, 1.9); x.lineWidth = 2; x.strokeStyle = 'rgba(130,138,200,0.4)'; x.stroke();
        }
        x.restore();
    }
    function face(x, c) {
        const cheek = 'rgba(240,84,50,0.75)', out = 'rgba(240,84,50,0)';
        for (const q of [-1, 1]) {
            glow(x, c + q * 27, c + 12, 13, cheek, out);
            x.beginPath(); x.arc(c + q * 18, c - 7, 8.5, 0.15, Math.PI - 0.15); x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke();
            for (const a of [0.5, 1.1]) { const t = q > 0 ? a : Math.PI - a; line(x, [[c + q * 18 + Math.cos(t) * 8.5, c - 7 + Math.sin(t) * 8.5], [c + q * 18 + Math.cos(t) * 13, c - 7 + Math.sin(t) * 13]], 1.7, INK); }
            curve(x, `M${c + q * 10} ${c - 20}q${q * 8} ${-5} ${q * 16} ${1}`, 2, 'rgba(120,60,20,0.8)');
        }
        curve(x, `M${c - 1} ${c - 4}q${8} ${10} ${-2} ${13}`, 2.2, 'rgba(120,50,20,0.9)');
        paint(x, P(`M${c - 13} ${c + 18}Q${c} ${c + 24} ${c + 13} ${c + 18}Q${c} ${c + 36} ${c - 13} ${c + 18}Z`), '#d43a2c', 1.6);
        curve(x, `M${c - 12} ${c + 18.4}Q${c} ${c + 25.5} ${c + 12} ${c + 18.4}`, 1.2, INK);
    }
    function rays(x, W) {
        const c = W / 2;
        for (let i = 0; i < 24; i++) {
            const a = i / 24 * TAU, long = i % 2 === 0, r = long ? 96 : 80, w = long ? 0.13 : 0.1;
            const q = (t, d) => `${c + Math.cos(t) * d} ${c + Math.sin(t) * d}`;
            // wavy flames between straight spikes
            solid(x, long ? P(`M${q(a - w, 54)}Q${q(a - w * 1.4, 76)} ${q(a + 0.05, r)}Q${q(a + w * 0.5, 74)} ${q(a + w, 54)}Z`) : P(`M${q(a - w, 54)}L${q(a, r)}L${q(a + w, 54)}Z`), long ? '#ffb21e' : '#f4701e', 1.6, 1.6);
        }
    }
    function sun(x, W) {
        const c = W / 2, g = x.createRadialGradient(c - 16, c - 20, 6, c, c, 60);
        g.addColorStop(0, '#fff6b0'); g.addColorStop(0.5, '#ffdc48'); g.addColorStop(1, '#f6a21c');
        paint(x, ovalPath(c, c, 58, 58), g, 2.6);
        x.strokeStyle = 'rgba(200,90,10,0.55)'; x.setLineDash([0.1, 6]); x.lineWidth = 2.6; x.beginPath(); x.arc(c, c, 52, 0, TAU); x.stroke(); x.setLineDash([]);
        face(x, c);
    }
    // hills roll on for w pixels; each pair of numbers is a wave's height and length
    const ridge = (y0, waves, ph = 0) => q => y0 + waves.reduce((s, [h, l], i) => s - Math.sin(q / l + ph + i * 1.7) * h, 0);
    function under(f, W, H) { const p = new Path2D(); p.moveTo(-8, H); for (let q = -8; q <= W + 16; q += 8) p.lineTo(q, f(q)); p.lineTo(W + 16, H); p.closePath(); return p; }
    function crest(x, f, W, lw, c = INK) { x.beginPath(); for (let q = -8; q <= W + 16; q += 8) x.lineTo(q, f(q)); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }
    // One rolling hill sewn from patchwork fields, every strip with a crop of its own.
    function patchwork(x, f, W, H, cols, R, size) {
        x.save(); x.clip(under(f, W, H));
        for (let a = -260, i = 0; a < W + 80; i++) {
            const w = 62 + R() * 60, c = cols[i % cols.length], lean = 150 + R() * 60, top = f(a + lean) - 40;
            const strip = P(`M${a} ${H}Q${a + lean * 0.4} ${mix(top, H, 0.55)} ${a + lean} ${top}L${a + lean + w} ${top}Q${a + lean * 0.4 + w} ${mix(top, H, 0.55)} ${a + w} ${H}Z`);
            solid(x, strip, c, 1.2, 2.4, 0.12, 0.2);
            x.save(); x.clip(strip);
            const kind = i % 4;
            for (let k = 0; k < 9; k++) {
                const q = a + k * w / 8;
                if (kind < 2) curve(x, `M${q} ${H}Q${q + lean * 0.4} ${mix(top, H, 0.55)} ${q + lean} ${top}`, kind ? 1.6 : 1, shade(c, kind ? 0.86 : 0.78));
                else for (let b = top + 8, r = 0; b < H; b += size * 1.5, r++) {
                    const t = 1 - (b - top) / (H - top), px = q + lean * (t * t * 0.45 + t * 0.55) + (r % 2) * 3;
                    if (kind === 2) oval(x, px, b, size * 0.3, size * 0.26, shade(c, 0.76), 0);
                    else line(x, [[px, b], [px + 1, b - size * 0.55]], 1.5, shade(c, 1.45));
                }
            }
            x.restore();
            a += w;
        }
        crest(x, q => f(q) + 6, W, 14, 'rgba(255,248,190,0.2)');
        x.restore();
        crest(x, f, W, 2);
    }
    function woods(x, f, W, H, top, low, ink, R) {
        x.fillStyle = grad(x, 0, f(0) - 30, 0, H, top, low); x.fill(under(f, W, H));
        for (let i = 0; i < W / 11; i++) { const a = R() * W; oval(x, a, f(a) + 5 + R() * 40, 7 + R() * 9, 3 + R() * 3, R() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(40,70,130,0.12)', 0); }
        crest(x, f, W, 1.6, ink);
    }

    return { pick, crown, poplar, fruitTree, lollipop, poppy, sunflower, willow, corn, sign, tiles, ROOF, wall, win, house, church, cottage, chapel, well, wattle, haystack, barrel, goose, butterfly, swallow, hen, crow, laundry, cloud, rays, sun, ridge, under, crest, patchwork, woods };
})();
