// The battlefield, painted once for every kind of land: the ground below a Podravina village, with
// hills in stripes on the horizon, and the things that stand in the way on it. LANDS says what makes
// each land different. Also the walls, gate and towers of a besieged town.
const Field = (() => {
    const { INK, TAU, rng, pick, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, mix } = Brush;
    const W = 1024, H = 600, SKY = 80; // the horizon lies just above the first row of hexes

    // ---- the horizon --------------------------------------------------------------------------
    const LEAVES = ['#56a844', '#79c455', '#3b8a34', '#9ad45e'];
    function tree(x, a, b, r, R, col = '#3f8a38', leaves = LEAVES) {
        limb(x, [[a, b], [a, b - r]], [r * 0.3, r * 0.22], '#7a4a2a', 0.7);
        const c = b - r * 1.5; solid(x, ovalPath(a, c, r, r * 0.95), col, 1, r * 0.2, 0.3, 0.25);
        for (let i = 0; i < r * 2.6; i++) { const q = R() * TAU, d = Math.sqrt(R()) * r * 0.82; leaf(x, a + Math.cos(q) * d, c + Math.sin(q) * d, r * 0.34, r * 0.14, R() * TAU, pick(R, leaves), 0.4); }
    }
    function poplar(x, a, b, h, R, col = '#2f7a3c', leaves = ['#58a84a', '#3f8f40', '#83c65a']) {
        limb(x, [[a, b], [a, b - h * 0.3]], [2, 1.6], '#7a4a2a', 0.7);
        solid(x, P(`M${a} ${b - h}Q${a + h * 0.2} ${b - h * 0.55} ${a + h * 0.12} ${b - h * 0.14}Q${a} ${b - h * 0.05} ${a - h * 0.12} ${b - h * 0.14}Q${a - h * 0.2} ${b - h * 0.55} ${a} ${b - h}Z`), col, 1, 1.6);
        for (let i = 0; i < 26; i++) { const t = 0.16 + R() * 0.74, w = Math.sin((1 - t) * 2.6) * h * 0.12; leaf(x, a + (R() - 0.5) * 2 * w, b - h * t, 3.2, 1.1, -1.57 + (R() - 0.5), pick(R, leaves), 0.3); }
    }
    function house(x, a, b, s, wall, roof) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(-15, -12, 30, 12), wall, 1.2, 1.6); solid(x, P('M-18 -11L-11 -24L12 -24L18 -11Z'), roof, 1.2, 1.6);
        x.save(); x.clip(P('M-18 -11L-11 -24L12 -24L18 -11Z')); for (let r = 0; r < 4; r++) for (let i = -9; i < 9; i++) curve(x, `M${i * 3 + (r % 2) * 1.5} ${-22 + r * 3.4}q1.5 2 3 0`, 0.6, 'rgba(80,20,14,0.6)'); x.restore();
        for (const u of [-9, 6]) { paint(x, boxPath(u - 2.4, -9, 5, 5), '#4a72a8', 0.8); for (const v of [-4, 3.4]) paint(x, boxPath(u + v, -9, 1.4, 5), '#3c8a30', 0.5); oval(x, u, -3.2, 1, 1, '#e8412e', 0.3); oval(x, u + 1.8, -3.2, 0.9, 0.9, '#fff0d0', 0.3); }
        paint(x, boxPath(-2.6, -8.4, 4.4, 8.4, 1), '#8a4a26', 0.8); solid(x, boxPath(6, -29, 3.6, 6), '#c86a4a', 0.9, 0.7);
        x.restore();
    }
    function church(x, a, b, s, roof = '#cc4a34') {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(4, -20, 34, 20), '#fbf0d6', 1.2, 2); solid(x, P('M2 -19L8 -33L37 -33L42 -19Z'), roof, 1.2, 2);
        for (const u of [11, 20, 29]) { paint(x, P(`M${u} -4V-12Q${u + 2.4} -16 ${u + 4.8} -12V-4Z`), '#3a72cc', 0.8); line(x, [[u + 2.4, -13], [u + 2.4, -4]], 0.5, '#fff0c0'); }
        solid(x, boxPath(-9, -42, 15, 42), '#fff6e0', 1.2, 2); oval(x, -1.5, -34, 3.6, 3.6, '#fffaf0', 0.9); line(x, [[-1.5, -36.4], [-1.5, -34], [0.4, -33]], 0.7, INK); paint(x, P('M-4 0V-7Q-1.5 -11 1 -7V0Z'), '#8a4a26', 0.9); paint(x, P('M-4 -19V-24Q-1.5 -28 1 -24V-19Z'), '#4a3a4a', 0.8);
        solid(x, P('M-11 -42Q-11 -50 -5 -54Q-2.4 -56 -1.5 -62Q-0.6 -56 2 -54Q8 -50 8 -42Z'), '#4aa088', 1.2, 1.6); line(x, [[-1.5, -62], [-1.5, -70]], 1.3, '#d89a1c'); line(x, [[-4, -67.4], [1, -67.4]], 1.3, '#d89a1c');
        x.restore();
    }
    function horizon(x, R, L) {
        x.fillStyle = grad(x, 0, 0, 0, SKY, ...L.sky); x.fillRect(0, 0, W, SKY + 6);
        for (let i = 0; i < 46; i++) { const b = R() * 60, a = R() * W; curve(x, `M${a} ${b}q${30 + R() * 50} ${R() * 5 - 2.5} ${90 + R() * 70} 0`, 1 + R(), `rgba(255,255,255,${0.05 + R() * 0.1})`); }
        for (const [a, b, s] of [[186, 22, 1], [404, 15, 0.7], [660, 24, 1.1], [842, 17, 0.8]]) solid(x, P(`M${a - 34 * s} ${b + 8 * s}q-4 ${-11 * s} ${12 * s} ${-10 * s}q${4 * s} ${-13 * s} ${19 * s} ${-8 * s}q${12 * s} ${-9 * s} ${20 * s} ${3 * s}q${16 * s} ${-1 * s} ${13 * s} ${13 * s}q${-32 * s} ${6 * s} ${-64 * s} ${2 * s}Z`), L.cloud || '#fff', 0.8, 3, 0.12, 0);
        // hills, the nearer the greener, each parcelled out into fields
        const hill = (base, amp, seed, cols, step) => {
            const y = a => base - amp * (0.5 + 0.5 * Math.sin(a * 0.0062 + seed)) - amp * 0.35 * Math.sin(a * 0.017 + seed * 2);
            const top = new Path2D(); top.moveTo(0, SKY + 8); for (let a = 0; a <= W; a += 8) top.lineTo(a, y(a)); top.lineTo(W, SKY + 8); top.closePath();
            x.save(); x.clip(top); x.fillStyle = cols[0]; x.fillRect(0, 0, W, SKY + 8);
            for (let a = -40, i = 0; a < W; i++) {
                const w = step * (0.6 + R()), c = cols[i % cols.length], p = polyPath([[a + 12, 0], [a + w + 12, 0], [a + w - 14, SKY + 8], [a - 14, SKY + 8]]);
                paint(x, p, c, 0.8, 'rgba(50,60,30,0.55)'); x.save(); x.clip(p);
                for (let k = 3; k < w; k += 4) line(x, [[a + 12 + k, 0], [a - 14 + k, SKY + 8]], 0.8, shade(c, i % 2 ? 0.86 : 1.2)); x.restore(); a += w;
            }
            x.restore(); x.lineWidth = 1.3; x.strokeStyle = INK; x.stroke(top); return y;
        };
        hill(48, 16, 1.4, L.hills[0], 90);
        if (L.peak) L.peak(x, R);
        const y2 = hill(62, 15, 4.2, L.hills[1], 42), [greens, leaves] = L.trees || [];
        if (greens) for (let i = 0; i < 15; i++) { const a = 30 + i * 70 + R() * 30; tree(x, a, y2(a) + 3, 4 + R() * 3, R, pick(R, greens), leaves); }
        hill(76, 9, 2.2, L.hills[2], 60);
        if (L.village) L.village(x, R);
        if (L.houses) {
            church(x, 512, 82, 0.86, L.roofs[0]);
            for (const [a, s, w, r] of [[430, 0.95, 0, 0], [470, 0.75, 1, 1], [584, 0.9, 2, 0], [626, 0.76, 0, 2], [250, 0.7, 0, 0], [778, 0.8, 1, 0], [816, 0.66, 2, 2]]) house(x, a, 82, s, L.houses[w], L.roofs[r]);
        }
        if (L.poplars) for (const [a, h] of [[214, 44], [226, 52], [238, 46], [395, 40], [662, 50], [674, 58], [686, 48], [856, 42], [868, 48]]) poplar(x, a, 84, h, R, ...L.poplars);
        if (greens) for (const [a, r] of [[180, 9], [292, 8], [330, 10], [362, 8], [408, 7], [556, 6], [606, 7], [712, 9], [748, 8], [836, 7], [904, 10], [160, 7]]) tree(x, a, 84, r, R, greens[0], leaves);
        const haze = L.haze || '255,240,190';
        x.fillStyle = grad(x, 0, 34, 0, SKY + 6, `rgba(${haze},0)`, `rgba(${haze},0.3)`); x.fillRect(0, 30, W, SKY - 24);
    }

    // ---- the ground ---------------------------------------------------------------------------
    function tuft(x, a, b, s, col, R) { for (let i = 0; i < 5; i++) curve(x, `M${a + i * s * 0.5} ${b}q${(i - 2) * s * 0.3} ${-s} ${(i - 2) * s * 0.9} ${-s * (1.3 + R() * 0.8)}`, s * 0.26, col); }
    const TOP = SKY + 1, near = b => (b - TOP) / (H - TOP); // 0 at the horizon, 1 at our feet
    function ground(x, R, L) {
        x.fillStyle = grad(x, 0, TOP, 0, H, ...L.ground); x.fillRect(0, TOP, W, H - TOP);
        // mown or ploughed in swathes that open towards us
        if (L.swath) for (let i = -9; i <= 9; i++) {
            const p = P(`M${512 + i * 58} ${TOP}Q${512 + i * 78 + 10} 300 ${512 + i * 112} ${H}L${512 + (i + 0.5) * 112} ${H}Q${512 + (i + 0.5) * 78 + 10} 300 ${512 + (i + 0.5) * 58} ${TOP}Z`);
            x.fillStyle = L.swath; x.fill(p);
        }
        for (let i = 0; i < 26; i++) { const a = R() * W, b = TOP + 20 + R() * (H - TOP), c = L.patches[i % 2]; x.save(); x.translate(a, b); x.scale(1, 0.32); glow(x, 0, 0, 40 + R() * 80, c, c.replace(/[\d.]+\)$/, '0)')); x.restore(); }
        if (L.under) L.under(x, R);
        // blades of grass, one by one
        for (let i = 0; i < (L.blades ? L.many || 5200 : 0); i++) { const b = TOP + 3 + Math.pow(R(), 0.8) * (H - TOP), k = mix(0.5, 1.25, near(b)), a = R() * W; curve(x, `M${a} ${b}q${(R() - 0.5) * 2.4 * k} ${-2.6 * k} ${(R() - 0.5) * 5 * k} ${-5.4 * k}`, 0.8 * k, pick(R, L.blades)); }
        // flowers or tufts: a few on the field, thick along its edges
        const spots = [];
        for (let i = 0; i < 640; i++) { const a = R() * W, b = TOP + 8 + R() * (H - TOP - 8), edge = a < 100 || a > 930 || b > 575 || b < 98; if (edge || R() < 0.16) spots.push([a, b, edge]); }
        spots.sort((p, q) => p[1] - q[1]);
        for (const [a, b, edge] of spots) {
            const k = mix(0.55, 1.1, near(b)) * (edge ? 1.15 : 0.8), h = (edge ? 6 : 2.6) * k;
            if (L.tufts) tuft(x, a - 2 * k, b, 3.4 * k, pick(R, L.tufts), R);
            if (L.petals && R() < (L.bloom || 1)) { line(x, [[a, b], [a + 0.6, b - h]], 0.9 * k, '#2f7a30'); flower(x, a + 0.6, b - h, 2.7 * k, pick(R, L.petals), pick(R, ['#f6c42c', '#fff0b0'])); }
        }
    }
    // spots spread over the field, the far ones smaller: f(a, b, size)
    function strew(R, n, f) { const l = Array.from({ length: n }, () => [R() * W, TOP + 6 + Math.pow(R(), 0.85) * (H - TOP - 6)]).sort((p, q) => p[1] - q[1]); for (const [a, b] of l) f(a, b, mix(0.45, 1.2, near(b))); }
    const pebble = (x, a, b, k, c) => solid(x, ovalPath(a, b, 3.4 * k, 2 * k), c, 0.7 * k, 0.6 * k, 0.25, 0.4);
    const fallen = (x, R, n, cols) => strew(R, n, (a, b, k) => leaf(x, a, b, 6 * k, 2.4 * k, R() * TAU, pick(R, cols), 0.5 * k));
    // cracks with fire in them, running over the scorched ground
    function cracks(x, R) {
        const run = (a, b, d, n) => {
            const pts = [[a, b]]; for (let i = 0; i < n; i++) { d += (R() - 0.5) * 1.3; const k = mix(0.5, 1.2, near(b)); a += Math.cos(d) * 21 * k; b += Math.sin(d) * 9 * k; if (b < TOP + 5) break; pts.push([a, b]); if (n > 5 && R() < 0.22) run(a, b, d + (R() < 0.5 ? 1 : -1), 3); }
            if (pts.length < 2) return; const k = mix(0.5, 1.25, near(pts[0][1]));
            for (const [w, c] of [[11, 'rgba(255,90,20,0.16)'], [5.4, '#2a1418'], [3.2, '#e2481c'], [1.3, '#ffd25a']]) line(x, pts, w * k, c);
        };
        for (let i = 0; i < 34; i++) run(R() * W, TOP + 16 + R() * (H - TOP), R() * TAU, 7);
    }
    // shallow enough to walk through, so they must not look like something in the way
    function pools(x, R) {
        for (const [a, b, w] of [[150, 170, 60], [410, 128, 70], [700, 150, 64], [880, 236, 74], [250, 300, 84], [560, 268, 76], [760, 390, 96], [120, 440, 90], [440, 440, 104], [640, 540, 120], [260, 566, 104], [930, 520, 90]]) {
            const h = w * 0.24, p = P(`M${a - w} ${b}Q${a - w} ${b - h} ${a - w * 0.3} ${b - h * 0.8}Q${a + w * 0.2} ${b - h * 1.3} ${a + w * 0.7} ${b - h * 0.7}Q${a + w * 1.1} ${b} ${a + w * 0.6} ${b + h * 0.7}Q${a} ${b + h * 1.2} ${a - w * 0.5} ${b + h * 0.8}Q${a - w} ${b + h * 0.7} ${a - w} ${b}Z`);
            x.fillStyle = grad(x, 0, b - h, 0, b + h, 'rgba(120,184,160,0.5)', 'rgba(70,140,140,0.5)'); x.fill(p); x.lineWidth = 1; x.strokeStyle = 'rgba(40,80,56,0.4)'; x.stroke(p);
            x.save(); x.clip(p); for (let i = 0; i < 7; i++) { const u = a + (R() - 0.5) * w * 1.6, v = b + (R() - 0.5) * h * 1.6; curve(x, `M${u} ${v}q8 -1.6 ${16 + R() * 12} 0`, 0.9, 'rgba(210,244,230,0.5)'); } x.restore();
            const k = mix(0.6, 1.2, near(b)); for (let i = 0; i < 4; i++) { const u = a + (R() - 0.5) * w * 1.3, v = b + (R() - 0.5) * h; solid(x, P(`M${u} ${v}L${u + 6 * k} ${v - 1.4 * k}A${6 * k} ${2.6 * k} 0 1 1 ${u + 4 * k} ${v - 2.2 * k}Z`), '#5cae50', 0.7, 0.6); if (i < 2) flower(x, u - 2 * k, v - 2 * k, 2.8 * k, i ? '#fff6fa' : '#f2a0c0', '#f6d23c'); }
        }
    }

    // ---- what stands on it, each with its foot at 0, 0 -------------------------------------------
    const shadow = (x, w) => oval(x, 2, 0, w, w * 0.26, 'rgba(24,60,30,0.34)', 0);
    function bush(x, R, fruit) {
        shadow(x, 25);
        for (const [a, b, r] of [[-11, -11, 12], [11, -10, 12.6], [0, -19, 14]]) solid(x, ovalPath(a, b, r, r * 0.94), '#35803a', 1.3, 3, 0.3, 0.2);
        for (let i = 0; i < 74; i++) { const q = R() * TAU, d = Math.sqrt(R()); leaf(x, Math.cos(q) * d * 21, -14 + Math.sin(q) * d * 15, 6, 2.4, R() * TAU, pick(R, ['#4f9f42', '#6cb84c', '#3a8a3a', '#8fd05c']), 0.6); }
        for (let i = 0; i < 9; i++) { const q = i * 2.4, d = Math.sqrt((i + 0.5) / 9); if (fruit) solid(x, ovalPath(Math.cos(q) * d * 18, -14 + Math.sin(q) * d * 13, 2.4, 2.4), fruit, 0.9, 0.8); else flower(x, Math.cos(q) * d * 18, -14 + Math.sin(q) * d * 13, 3.6, '#fff6f0', '#f6a0b8'); }
    }
    const THINGS = {
        bush: (x, R) => bush(x, R, '#e23a2e'), rose: (x, R) => bush(x, R),
        stog(x, R) { // a haystack round its pole
            shadow(x, 26); line(x, [[0, -40], [0, -54]], 4, INK); line(x, [[0, -40], [0, -53]], 2, '#a5642e');
            const p = P('M-23 0Q-25 -24 -10 -40Q0 -51 9 -40Q25 -22 23 0Q0 5 -23 0Z'); solid(x, p, '#eabb48', 1.5, 4, 0.28, 0.34); x.save(); x.clip(p);
            for (let i = 0; i < 90; i++) { const a = (R() - 0.5) * 46, b = -R() * 48; curve(x, `M${a} ${b}q${a * 0.05} 4 ${a * 0.18} 9`, 0.9, pick(R, ['#c8882a', '#f8dc80', '#b87420'])); } x.restore(); paint(x, p, null, 1.5);
        },
        stones(x, R) {
            shadow(x, 26);
            for (const [a, b, w, h, c] of [[-11, -8, 14, 11, '#a8a4b4'], [12, -7, 12.6, 9, '#bcb4b8'], [1, -15, 15, 14, '#c4bcc4'], [-1, -4, 9, 5.6, '#9a96aa']]) {
                const p = P(`M${a - w} ${b + h * 0.7}Q${a - w * 1.05} ${b - h * 0.6} ${a - w * 0.3} ${b - h}Q${a + w * 0.7} ${b - h * 0.95} ${a + w} ${b + h * 0.1}Q${a + w} ${b + h * 0.8} ${a + w * 0.5} ${b + h * 0.86}Z`); solid(x, p, c, 1.4, 3, 0.3, 0.45);
                x.save(); x.clip(p); for (let i = 0; i < 4; i++) oval(x, a + (R() - 0.6) * w, b - h * 0.5 + R() * h * 0.6, 1.6 + R() * 2, 1 + R(), pick(R, ['#8cba5a', '#e0b84a', '#74a44a']), 0); curve(x, `M${a - w * 0.3} ${b - h * 0.5}q4 3 2 8`, 0.9, 'rgba(50,40,70,0.5)'); x.restore();
            }
            for (const a of [-22, 19]) tuft(x, a, 1, 5, '#3f8f38', R); flower(x, 21, -5, 3.4, '#fffaf0');
        },
        stump(x) {
            shadow(x, 22); solid(x, P('M-15 -20Q-14 -8 -22 0Q-10 1 -6 -2Q0 3 6 -1Q14 3 21 0Q13 -8 14 -20Z'), '#8f5a34', 1.4, 3);
            for (const d of ['M-9 -17Q-9 -8 -13 -2', 'M-2 -16Q-2 -8 -3 -1', 'M6 -16Q5 -8 9 -2']) curve(x, d, 1, 'rgba(50,20,10,0.6)');
            solid(x, ovalPath(-0.5, -20, 14.6, 5.6), '#e8bf84', 1.3, 1.2); for (const r of [0.7, 0.42, 0.16]) { x.lineWidth = 0.8; x.strokeStyle = '#a8703c'; x.stroke(ovalPath(-0.5, -20, 14.6 * r, 5.6 * r)); }
            for (const [a, b, s] of [[18, 1, 1], [25, 2, 0.7], [-20, 2, 0.8]]) { solid(x, boxPath(a - 1.8 * s, b - 8 * s, 3.6 * s, 8 * s, 1.4), '#fff6e4', 0.9, 0.7); solid(x, P(`M${a - 7 * s} ${b - 7 * s}Q${a - 6 * s} ${b - 15 * s} ${a} ${b - 15 * s}Q${a + 6 * s} ${b - 15 * s} ${a + 7 * s} ${b - 7 * s}Z`), '#e23a2e', 1, 1); for (const [u, v] of [[-3, -10], [1, -13], [3.4, -9.4]]) oval(x, a + u * s, b + v * s, 1.1 * s, 1 * s, '#fff', 0); }
        },
        sunflowers(x) {
            shadow(x, 22);
            for (const [a, h, r] of [[-12, 40, 8], [12, 36, 7.4], [0, 50, 9]]) {
                limb(x, [[a * 0.7, 0], [a, -h]], [2.4, 2], '#4a9a3c', 0.9); for (const s of [-1, 1]) leaf(x, a * 0.85, -h * 0.5 - s * 3, 13, 5, s > 0 ? -0.4 : Math.PI + 0.4, '#5cae44', 0.9);
                for (let i = 0; i < 14; i++) leaf(x, a, -h, r + 3, 2.6, i / 14 * TAU, i % 2 ? '#f6c42c' : '#ffdc50', 0.7); solid(x, ovalPath(a, -h, r * 0.62, r * 0.62), '#7a4420', 1.1, 1.2); for (let i = 0; i < 7; i++) oval(x, a + Math.cos(i * 2.4) * i * 0.55, -h + Math.sin(i * 2.4) * i * 0.55, 0.6, 0.6, '#e0a040', 0);
            }
        },
        shrine(x) { // a wayside cross under its little roof
            shadow(x, 18); solid(x, P('M-13 0L-10 -8L11 -8L14 0Z'), '#c8bcb4', 1.2, 1.4);
            limb(x, [[0, -7], [0, -50]], [5, 5], '#9a5a2c', 1); limb(x, [[-13, -36], [13, -36]], [4.4, 4.4], '#9a5a2c', 1); solid(x, P('M-19 -40L0 -57L19 -40L15 -38L0 -51L-15 -38Z'), '#cc4a34', 1.3, 1.2);
            limb(x, [[0, -40], [0, -24]], [3, 2.2], '#f4c89a', 0.6); limb(x, [[-9, -37], [0, -35], [9, -37]], [1.8, 2, 1.8], '#f4c89a', 0.6); oval(x, 0, -41, 2.3, 2.6, '#f4c89a', 0.7); paint(x, P('M-2.6 -31L2.6 -31L2 -27L-2 -27Z'), '#fff', 0.5);
            for (const [a, b, c] of [[-7, -11, '#e8412e'], [-1, -13, '#fff6e4'], [5, -11, '#f6c42c'], [9, -9, '#e8412e'], [-10, -8, '#5a8ae0']]) flower(x, a, b, 3.6, c, '#f6c42c');
        },
        pumpkins(x) {
            shadow(x, 26); curve(x, 'M-24 -2Q-10 -14 2 -4Q14 -16 25 -3', 2.6, INK); curve(x, 'M-24 -2Q-10 -14 2 -4Q14 -16 25 -3', 1.4, '#5a9a3c');
            for (const [a, b, r, c] of [[-13, -10, 11, '#e8842a'], [13, -9, 10, '#f0a03a'], [0, -5, 8.6, '#ee7a24'], [1, -22, 9, '#f2b04a']]) { for (const [u, w] of [[-0.55, 0.5], [0.55, 0.5], [0, 0.56]]) solid(x, ovalPath(a + u * r, b, r * w, r * 0.82), u ? shade(c, 0.9) : c, 1.1, 1.6, 0.26, 0.35); curve(x, `M${a} ${b - r * 0.8}q0 -4 3 -5`, 3, INK); curve(x, `M${a} ${b - r * 0.8}q0 -4 3 -5`, 1.6, '#5a8a34'); }
            for (const [a, b, r] of [[-22, -5, -2.6], [22, -6, -0.5], [6, -15, -0.9]]) leaf(x, a, b, 12, 5.4, r, '#6aa844', 0.9);
        },
        corn(x, R) { // stalks stood up in a shock, with the cobs beside them
            shadow(x, 24); for (let i = 0; i < 26; i++) { const t = i / 25 * 2 - 1, k = [0, 9, 18, 4, 13, 22, 7, 16, 25, 2, 11, 20][i % 12] / 25; limb(x, [[t * 20, 0], [t * 5, -34], [t * 15 + k * 4 - 2, -52 - k * 8]], [2.4, 1.8, 1], pick(R, ['#e2bd62', '#c99a44', '#f0d488']), 0.7); }
            for (let i = 0; i < 12; i++) leaf(x, (i / 11 - 0.5) * 14, -36 - (i % 3) * 5, 17, 4, -2.4 + i / 11 * 1.7, pick(R, ['#d8b058', '#efd48a', '#b88a3c']), 0.7); for (const [w, c] of [[4.4, INK], [2.6, '#d8342c']]) curve(x, 'M-7 -33Q0 -29 7 -33', w, c);
            for (const [a, b, r] of [[-20, -3, -0.3], [18, -3, 0.4], [24, -7, -0.6]]) { leaf(x, a - 6, b + 2, 15, 5, r, '#f0dca0', 0.8); leaf(x, a - 3, b + 1, 14, 6, r, '#f6b82c', 1); }
        },
        autumn(x, R) { thicket(x, R, '#a8562a', ['#e8842a', '#f0b43a', '#c8482a', '#d8662a']); }, thorn(x, R) { thicket(x, R, '#7a7a3a', ['#9a9a4a', '#b8b45a', '#7a8a3a', '#c8b860'], '#d83a2e'); }, juniper(x, R) { thicket(x, R, '#3a6a58', ['#4f8a70', '#6aa886', '#3a7460', '#86bc98'], '#4a5aa8'); },
        marram(x, R) { shadow(x, 22); for (let i = 0; i < 46; i++) { const t = (i * 0.618) % 1 * 2 - 1, h = 24 + R() * 20; leaf(x, t * 14, -1 + Math.abs(t) * -1, h, 1.9, -Math.PI / 2 + t * 0.75, pick(R, ['#a8b45a', '#c8c878', '#8a9a48', '#dcd48c']), 0.6); } for (const [a, h, r] of [[-5, 50, -1.75], [5, 54, -1.4], [1, 58, -1.57]]) { const e = [a + Math.cos(r) * h, Math.sin(r) * h]; line(x, [[a, -4], e], 1, '#a88a48'); leaf(x, e[0], e[1] + 6, 14, 3, r, '#e8cc88', 0.7); } },
        pine(x, R) {
            shadow(x, 20); limb(x, [[0, 0], [1, -26], [-1, -50]], [6, 4.4, 2.6], '#b86a3a', 1.1); for (const [a, b, w] of [[-10, -30, 13], [11, -34, 12], [-6, -44, 12], [6, -50, 12], [0, -56, 10]]) { solid(x, ovalPath(a, b, w, w * 0.56), '#2f6a4a', 1.1, 2); for (let i = 0; i < 16; i++) { const q = R() * TAU, d = Math.sqrt(R()); leaf(x, a + Math.cos(q) * d * w * 0.9, b + Math.sin(q) * d * w * 0.46, 6, 1.3, -1.57 + (R() - 0.5) * 2, pick(R, ['#4a8f5a', '#6aaa66', '#357a52']), 0.4); } }
            solid(x, ovalPath(14, -3, 4, 3), '#a8703c', 0.9, 0.8);
        },
        driftwood(x) { shadow(x, 26); limb(x, [[-24, -4], [-6, -8], [14, -7], [24, -16]], [8, 11, 9, 3], '#c8b49a', 1.3); limb(x, [[2, -10], [-3, -24], [-12, -33]], [6, 4, 1.8], '#c8b49a', 1.2); limb(x, [[-2, -22], [6, -32]], [3, 1.4], '#c8b49a', 1); for (const d of ['M-20 -5Q-6 -10 12 -7', 'M-14 -2Q0 -5 10 -4']) curve(x, d, 0.9, 'rgba(90,64,50,0.6)'); solid(x, ovalPath(-24, -4, 3, 4.4), '#e8d8bc', 1.1, 0.8); for (const [a, c] of [[-10, '#fff0e0'], [16, '#f2b8a0']]) { solid(x, P(`M${a - 4} 1Q${a - 5} -6 ${a} -7Q${a + 5} -6 ${a + 4} 1Z`), c, 0.9, 0.8); for (const u of [-1.6, 1.6]) line(x, [[a + u * 0.6, -5.6], [a + u * 1.4, 0]], 0.6, 'rgba(120,60,50,0.6)'); } },
        fir(x) { shadow(x, 22); limb(x, [[0, 0], [0, -10]], [6, 6], '#8a5630', 1.1); for (const [b, w, h] of [[-6, 23, 22], [-20, 18, 20], [-34, 13, 20]]) { solid(x, P(`M0 ${b - h}Q${w * 0.4} ${b - h * 0.4} ${w} ${b}Q${w * 0.66} ${b + 3} ${w * 0.36} ${b - 1}Q0 ${b + 4} ${-w * 0.36} ${b - 1}Q${-w * 0.66} ${b + 3} ${-w} ${b}Q${-w * 0.4} ${b - h * 0.4} 0 ${b - h}Z`), '#2f7a5a', 1.3, 2.2); solid(x, P(`M0 ${b - h}Q${w * 0.4} ${b - h * 0.4} ${w * 0.8} ${b - 3}Q${w * 0.4} ${b - 1} ${w * 0.2} ${b - 7}Q${-w * 0.1} ${b - 2} ${-w * 0.36} ${b - 7}Q${-w * 0.6} ${b - 2} ${-w * 0.8} ${b - 3}Q${-w * 0.4} ${b - h * 0.4} 0 ${b - h}Z`), '#fbfdff', 0.9, 1.4, 0.12, 0); } for (const [a, b] of [[-9, -8], [8, -10], [-6, -23], [6, -25]]) solid(x, ovalPath(a, b, 2, 2), '#e23a2e', 0.8, 0.6); },
        snowman(x) { shadow(x, 20); for (const [b, r] of [[-13, 15], [-33, 10.6], [-49, 7.6]]) solid(x, ovalPath(0, b, r, r * 0.94), '#fbfdff', 1.4, 3, 0.14, 0); for (const s of [-1, 1]) { limb(x, [[s * 9, -35], [s * 22, -44]], [1.8, 1.2], '#7a4a2a', 0.8); line(x, [[s * 18, -41], [s * 20, -48]], 1.6, '#7a4a2a'); } for (const b of [-36, -30, -16]) oval(x, 1.6, b, 1.5, 1.5, INK, 0); for (const a of [-1.4, 4]) oval(x, a, -51, 1.1, 1.3, INK, 0); solid(x, P('M1 -48L13 -46L1 -45.6Z'), '#ee7a24', 0.8, 0.5); limb(x, [[-7, -42], [0, -40], [7, -42]], [4, 4, 4], '#d8342c', 0.9); limb(x, [[-5, -41], [-8, -29]], [4, 4], '#d8342c', 0.9); solid(x, P('M-9 -54L-6 -56L-6 -64L6 -64L6 -56L10 -54Z'), '#4a3a5a', 1.1, 1.2); },
        snowstog(x, R) { THINGS.stog(x, R); solid(x, P('M-15 -31Q-10 -40 -5 -44Q0 -50 7 -42Q15 -34 17 -26Q12 -30 9 -25Q4 -32 0 -26Q-5 -33 -9 -27Q-12 -32 -15 -31Z'), '#fbfdff', 1.1, 1.6, 0.12, 0); },
        snowstones(x, R) { THINGS.stones(x, R); for (const d of ['M-24 -12Q-20 -20 -12 -18Q-4 -17 -2 -12Q-10 -9 -14 -13Q-20 -9 -24 -12Z', 'M-12 -21Q-6 -31 4 -29Q14 -28 16 -20Q10 -16 5 -21Q-3 -16 -12 -21Z', 'M6 -12Q12 -18 20 -15Q25 -12 24 -8Q16 -12 6 -12Z']) solid(x, P(d), '#fbfdff', 1, 1.3, 0.12, 0); },
        logs(x) { shadow(x, 27); for (const [b, l] of [[-6, [-18, -6, 6, 18]], [-16, [-12, 0, 12]], [-26, [-6, 6]]]) for (const a of l) { solid(x, ovalPath(a, b, 6.4, 6), '#8a5630', 1.2, 1); solid(x, ovalPath(a, b, 4.8, 4.4), '#eac48a', 0.7, 0.8); oval(x, a, b, 2, 1.8, null, 0.7); } solid(x, P('M-19 -23Q-12 -36 0 -36Q12 -36 18 -22Q12 -26 8 -23Q2 -29 -4 -24Q-10 -28 -19 -23Z'), '#fbfdff', 1.1, 1.5, 0.12, 0); },
        reeds(x, R) { oval(x, 0, -1, 25, 7, '#3f7a80', 1.1); for (let i = 0; i < 34; i++) { const t = (i * 0.618) % 1 * 2 - 1; leaf(x, t * 17, -2 + (1 - Math.abs(t)) * 3, 30 + R() * 22, 2, -1.57 + t * 0.34 + (R() - 0.5) * 0.2, pick(R, ['#5a9a48', '#7ab458', '#3f8048', '#9cc468']), 0.6); } for (const [a, h] of [[-13, 42], [-5, 54], [4, 48], [12, 56], [17, 40]]) { line(x, [[a * 0.8, 0], [a, -h - 8]], 1.2, '#6a8a3c'); solid(x, boxPath(a - 2.4, -h - 4, 4.8, 13, 2.4), '#7a4420', 1, 0.9); } },
        willow(x, R) { shadow(x, 20); solid(x, P('M-10 0Q-6 -12 -10 -28Q0 -35 11 -28Q6 -12 11 0Q0 3 -10 0Z'), '#8a6a48', 1.4, 2.6); for (const d of ['M-4 -26Q-2 -12 -5 -2', 'M4 -26Q2 -12 5 -2']) curve(x, d, 1, 'rgba(50,30,16,0.6)'); for (let i = 0; i < 22; i++) { const t = i / 21 * 2 - 1, l = 20 + R() * 12, d = `M${t * 8} -29Q${t * 14} ${-36 - l} ${t * 25} ${-28 - l * 0.5}Q${t * 29} ${-20 - l * 0.2} ${t * 28} ${-14 + R() * 6}`; curve(x, d, 1.7, INK); curve(x, d, 0.9, '#7aa048'); for (const k of [0.5, 0.7, 0.86, 1]) leaf(x, t * (10 + 18 * k), -29 - Math.sin(k * 2.8) * l * 0.8 + k * k * 9, 8, 2, 1.57 - t * 0.5, pick(R, ['#8cc058', '#6aa84a', '#a8d06a']), 0.4); } },
        boat(x) { oval(x, 0, 0, 27, 7, '#3f7a80', 1.1); limb(x, [[-6, -8], [22, -30]], [2, 2], '#c89458', 0.9); solid(x, P('M-29 -15Q-14 -7 4 -8Q18 -8 28 -16Q24 -1 12 1L-14 1Q-25 -2 -29 -15Z'), '#3a7ac0', 1.5, 2.4); solid(x, P('M-29 -15Q-14 -22 2 -22Q18 -22 28 -16Q18 -8 4 -8Q-14 -7 -29 -15Z'), '#a86c3a', 1.3, 1.6); for (const a of [-12, 8]) solid(x, boxPath(a - 3, -20, 5, 11, 1), '#d8a868', 1, 0.8); curve(x, 'M-26 -10Q0 -1 25 -11', 1.6, '#fff0c8'); flower(x, 0, -2.4, 3, '#e8412e'); },
        vines(x) { shadow(x, 26); for (const a of [-19, 0, 19]) { limb(x, [[a, 0], [a, -46]], [3.4, 3], '#b8864e', 1); limb(x, [[a + 3, 0], [a - 1, -14], [a + 3, -30]], [3, 2.6, 1.6], '#7a4a2a', 0.8); } for (const b of [-20, -38]) line(x, [[-26, b], [26, b]], 1.2, '#6a5a5a'); for (let i = 0; i < 22; i++) { const a = -24 + (i * 0.618 % 1) * 48, b = -18 - (i * 0.755 % 1) * 28; for (const r of [-0.6, -1.57, -2.5]) leaf(x, a, b, 7, 3.6, r, ['#6cae48', '#8cc050', '#4f9440'][i % 3], 0.7); } for (const [a, b] of [[-12, -22], [7, -20], [17, -30], [-3, -33]]) for (const [u, v] of [[-2.6, 0], [2.6, 0], [0, 0.6], [-1.4, 3.8], [1.6, 3.8], [0, 7.4]]) solid(x, ovalPath(a + u, b + v, 2.1, 2.1), '#7a3a9a', 0.7, 0.7); },
        barrel(x) { shadow(x, 22); solid(x, P('M-15 -2Q-20 -20 -14 -38Q0 -43 14 -38Q20 -20 15 -2Q0 3 -15 -2Z'), '#a8683a', 1.5, 3.4); for (const a of [-7, 0, 7]) curve(x, `M${a} -39Q${a * 1.35} -20 ${a} -1`, 1, 'rgba(60,26,10,0.6)'); for (const [b, w] of [[-31, 16.6], [-10, 16.8]]) { curve(x, `M${-w} ${b}Q0 ${b + 5} ${w} ${b}`, 4.6, INK); curve(x, `M${-w} ${b}Q0 ${b + 5} ${w} ${b}`, 2.8, '#9aa6b8'); } solid(x, ovalPath(0, -38.6, 14, 4.2), '#d8a868', 1.3, 1); limb(x, [[0, -16], [0, -12]], [4, 3], '#e8c060', 0.9); solid(x, P('M20 0Q17 -8 22 -10Q28 -8 25 0Z'), '#c86a3a', 1.1, 1); },
        charred(x) { oval(x, 2, 0, 20, 5, 'rgba(20,6,10,0.5)', 0); limb(x, [[0, 0], [-2, -22], [3, -42]], [11, 8, 4], '#4a3438', 1.3); for (const [p, w] of [[[[-2, -22], [-15, -34], [-17, -48]], [5, 3, 1.2]], [[[1, -32], [15, -42], [22, -56]], [4.4, 2.6, 1]], [[[3, -41], [-3, -58]], [3.4, 1]], [[[13, -41], [24, -42]], [2.4, 1]], [[[-13, -33], [-24, -36]], [2.4, 1]]]) limb(x, p, w, '#4a3438', 1); for (const d of ['M-2 -4Q-5 -14 -2 -24', 'M3 -10Q1 -20 3 -30']) { curve(x, d, 2.4, '#e2481c'); curve(x, d, 1, '#ffd25a'); } for (const s of [-1, 1]) limb(x, [[s * 3, -3], [s * 14, 1]], [5, 1.8], '#4a3438', 1); },
        magma(x, R) { oval(x, 2, 0, 27, 6.4, 'rgba(20,6,10,0.5)', 0); glow(x, 0, -10, 34, 'rgba(255,110,30,0.4)', 'rgba(255,90,20,0)'); for (const p of [[[-26, 0], [-24, -15], [-13, -23], [-3, -12], [-2, 1]], [[2, 1], [4, -13], [14, -20], [25, -11], [26, 0]], [[-13, 0], [-12, -23], [-2, -37], [10, -29], [15, -8], [11, 2]]]) { solid(x, polyPath(p), '#5a4450', 1.5, 3, 0.35, 0.3); const [a, b] = p[1], [c, d] = p[p.length - 2]; for (const [w, k] of [[3.4, '#e2481c'], [1.4, '#ffd25a']]) line(x, [[a + 4, b + 3], [(a + c) / 2 + R(), (b + d) / 2 - 1], [c - 3, d + 5]], w, k); } },
        bones(x) { oval(x, 2, 0, 24, 6, 'rgba(20,6,10,0.45)', 0); for (let i = 0; i < 4; i++) for (const [w, c] of [[5, INK], [3, '#efe4c6']]) curve(x, `M${4 + i * 6} 0Q${-2 + i * 6} ${-26 + i * 4} ${13 + i * 5} ${-27 + i * 5}`, w, c); solid(x, P('M-24 -6Q-27 -22 -12 -23Q1 -22 1 -9L-3 -5L-4 1L-17 1L-18 -4Z'), '#efe4c6', 1.5, 2.8, 0.26, 0.5); for (const a of [-17, -7]) solid(x, ovalPath(a, -11, 3.6, 4), '#2a1418', 1, 0); paint(x, P('M-12 -7L-14 -3L-10 -3Z'), '#2a1418', 0.5); for (const a of [-13, -10, -7]) line(x, [[a, -2], [a, 1]], 0.9, INK); for (const s of [-1, 1]) solid(x, P(`M${-12 + s * 9} -20Q${-12 + s * 20} -22 ${-12 + s * 17} -34Q${-12 + s * 10} -28 ${-12 + s * 4} -22Z`), '#d8c090', 1.1, 1.1); },
        vent(x) { oval(x, 0, 0, 27, 6.4, 'rgba(20,6,10,0.5)', 0); glow(x, 0, -26, 30, 'rgba(255,120,30,0.6)', 'rgba(255,90,20,0)'); for (const [a, h] of [[-5, 13], [5, 15], [0, 21]]) Brush.leaf(x, a, -20, h, 4.6, -1.57 + a * 0.04, a ? '#ff8a2a' : '#ffd84a', 0.8); solid(x, P('M-26 1Q-17 -6 -13 -22Q0 -17 13 -22Q17 -6 26 1Q0 7 -26 1Z'), '#5a4450', 1.5, 3.4, 0.35, 0.3); for (const d of ['M-9 -19Q-9 -8 -15 -1', 'M3 -18Q6 -9 2 1', 'M10 -20Q11 -9 17 -2']) { curve(x, d, 3.4, '#e2481c'); curve(x, d, 1.5, '#ffd25a'); } },
    };
    function thicket(x, R, base, leaves, fruit) {
        shadow(x, 25); for (const [a, b, r] of [[-11, -11, 12], [11, -10, 12.6], [0, -19, 14]]) solid(x, ovalPath(a, b, r, r * 0.94), base, 1.3, 3, 0.3, 0.2);
        for (let i = 0; i < 74; i++) { const q = R() * TAU, d = Math.sqrt(R()); leaf(x, Math.cos(q) * d * 21, -14 + Math.sin(q) * d * 15, 6, 2.4, R() * TAU, pick(R, leaves), 0.6); }
        if (fruit) for (let i = 0; i < 9; i++) { const q = i * 2.4, d = Math.sqrt((i + 0.5) / 9); solid(x, ovalPath(Math.cos(q) * d * 18, -14 + Math.sin(q) * d * 13, 2.2, 2.2), fruit, 0.9, 0.8); }
    }
    const OW = 76, OH = 84;

    // the sides of the field, where nobody can stand; in a siege the towers
    // are on the right and the catapult in the middle of the left
    const SPOTS = [[36, 158, 0.86], [78, 196, 0.9], [22, 252, 0.95], [60, 330, 1], [24, 404, 1.1], [70, 442, 0.8], [30, 512, 1.15], [84, 560, 0.95], [988, 150, 0.86], [972, 214, 0.9], [1004, 268, 1], [984, 340, 1], [996, 430, 1.05], [966, 486, 0.8], [1000, 548, 1.15]];
    function sides(x, R, L, siege) {
        const fence = (a0, a1, b) => { for (const q of [-13, -6]) { limb(x, [[a0, b + q], [a1, b + q - 1]], [2.6, 2.6], L.fence, 0.9); } for (let a = a0 + 4; a < a1; a += 13) { solid(x, P(`M${a - 2.4} ${b + 2}V${b - 18}L${a} ${b - 21}L${a + 2.4} ${b - 18}V${b + 2}Z`), shade(L.fence, 1.1), 1, 0.8); } };
        if (L.fence) { fence(-4, 66, 118); if (!siege) fence(966, 1030, 114); }
        const items = SPOTS.map(([a, b, s], i) => [L.sides[i % L.sides.length], a, b, s]).filter(i => !siege || (i[1] < 500 && (i[2] < 300 || i[2] > 420)));
        const list = items.sort((p, q) => p[2] - q[2]).map(([kind, a, b, s]) => {
            const [c, y] = Brush.canvas(OW * s, OH * s, Brush.K, true); y.scale(s, s); y.translate(OW / 2, OH - 12); THINGS[kind](y, R);
            return [Light.relief(c, 3), a, b, OW * s, OH * s, 12 * s];
        });
        Light.shadows(x, W, H, list);
        for (const [c, a, b, w, h, foot] of list) x.drawImage(c, a - w / 2, b + foot - h, w, h);
    }

    // ---- the lands ----------------------------------------------------------------------------
    const WALLS = ['#fbf0d6', '#cfe0f0', '#f8dca0'], ROOFS = ['#d2523a', '#b8432e', '#a83c2c'];
    function volcano(x) {
        glow(x, 330, 18, 90, 'rgba(255,130,40,0.6)', 'rgba(255,90,20,0)'); solid(x, P('M210 84Q290 62 312 20Q330 26 350 19Q376 62 460 84Z'), '#5a3a4a', 1.4, 4, 0.35, 0.3);
        for (const d of ['M322 22Q326 44 312 62', 'M338 23Q342 40 356 58', 'M331 23Q332 50 336 74']) { curve(x, d, 4, '#e2481c'); curve(x, d, 1.8, '#ffd25a'); }
        for (const [a, b, r] of [[336, 12, 9], [350, 4, 12], [370, -2, 14]]) solid(x, ovalPath(a, b, r, r * 0.8), '#6a4a58', 0.9, 2);
    }
    const LANDS = {
        [T.GRASS]: {
            sky: ['#3f8fd6', '#8cc6ee', '#fbe9b8'], hills: [['#8fb8c8', '#a4c8c0', '#98c0b4'], ['#8cbc5a', '#e0c258', '#6ea84a', '#c8d46a', '#b88a4a'], ['#6cae48', '#83bf4e', '#a8cc58', '#5aa044']],
            trees: [['#3f8a38', '#4f9a3c', '#5a8a34'], LEAVES], poplars: [], houses: WALLS, roofs: ROOFS, fence: '#b8864e',
            ground: ['#93cc56', '#6cb544', '#55a03a', '#458c34'], swath: 'rgba(214,240,120,0.07)', patches: ['rgba(20,80,40,0.15)', 'rgba(240,250,150,0.16)'],
            blades: ['rgba(40,110,44,0.5)', 'rgba(60,140,50,0.45)', 'rgba(196,232,110,0.5)', 'rgba(150,210,90,0.5)'], tufts: ['#3f8f38', '#357e34', '#58a844'], petals: ['#fffaf0', '#fffaf0', '#f6d23c', '#e8412e', '#f2a0c0', '#5a8ae0'],
            things: ['bush', 'rose', 'stog', 'stones', 'stump', 'sunflowers', 'shrine'], sides: ['stog', 'sunflowers', 'bush', 'shrine', 'rose', 'stones', 'sunflowers', 'bush', 'bush', 'stump', 'sunflowers', 'rose', 'stog', 'stones', 'bush'], grid: 0xf6ffd0, reach: 0xfff4b0,
        },
        [T.DIRT]: { // ploughland in autumn
            sky: ['#5a8cc0', '#b8c8d0', '#fbd8a0'], hills: [['#a8a8b8', '#b8b0a8', '#a89ca8'], ['#c88a4a', '#e0b850', '#a8704a', '#8a5a3c', '#d8a044'], ['#a87848', '#8f6240', '#b88a50', '#c89a54']],
            trees: [['#b8602a', '#c88a2c', '#a8482a'], ['#e8842a', '#f0b43a', '#c8482a', '#f6d05a']], poplars: ['#c8922c', ['#f0c040', '#e0a030', '#f8dc70']], houses: WALLS, roofs: ROOFS, fence: '#a87848',
            ground: ['#c89a62', '#b07e4c', '#9a6a40', '#85583a'], patches: ['rgba(70,34,20,0.2)', 'rgba(250,214,140,0.2)'],
            under(x, R) { for (let i = -46; i <= 46; i++) for (const [o, w, c] of [[0, 3.4, 'rgba(80,42,26,0.34)'], [0.34, 2.2, 'rgba(246,206,146,0.3)']]) curve(x, `M${512 + (i + o) * 14} ${TOP}Q${512 + (i + o) * 19} 300 ${512 + (i + o) * 27} ${H}`, w, c); strew(R, 420, (a, b, k) => oval(x, a, b, 2.4 * k, 1.3 * k, pick(R, ['rgba(80,42,26,0.5)', 'rgba(240,200,140,0.5)']), 0)); fallen(x, R, 170, ['#e8842a', '#f0b43a', '#c8482a', '#f6d05a']); },
            tufts: ['#c8a850', '#a88a40', '#8a9a48'], petals: ['#fffaf0', '#c87ac0', '#f6d23c'], bloom: 0.14, things: ['pumpkins', 'corn', 'autumn', 'stones', 'stump', 'stog', 'shrine'], sides: ['corn', 'pumpkins', 'autumn', 'shrine', 'stog', 'pumpkins', 'corn', 'autumn', 'autumn', 'stump', 'corn', 'pumpkins', 'stog', 'stones', 'autumn'], grid: 0xffe8c0, reach: 0xfff0b0,
        },
        [T.SAND]: { // the sands of Đurđevac
            sky: ['#3f96d8', '#a0d0ec', '#fff0c0'], hills: [['#b8c8c0', '#c8d0b8', '#b0c4b8'], ['#f0d890', '#e8c878', '#f6e4a8', '#dcc070'], ['#f2dc98', '#e6ca80', '#f8e8b4', '#c8c078']],
            trees: [['#3a7050', '#4a8058', '#3a6848'], ['#4a8f5a', '#6aaa66', '#357a52']], houses: WALLS, roofs: ROOFS, fence: '#c8a068',
            ground: ['#fbe6ac', '#f2d48c', '#e8c478', '#dcb268'], patches: ['rgba(180,120,50,0.18)', 'rgba(255,250,220,0.35)'],
            under(x, R) { for (let i = 0; i < 260; i++) { const b = TOP + 6 + R() * (H - TOP), k = mix(0.4, 1.3, near(b)), a = R() * W - 40, w = (40 + R() * 60) * k, d = `q${w * 0.25} ${-5 * k} ${w * 0.5} 0t${w * 0.5} 0`; curve(x, `M${a} ${b}${d}`, 1.7 * k, 'rgba(190,134,60,0.4)'); curve(x, `M${a} ${b + 2 * k}${d}`, 1.1 * k, 'rgba(255,252,226,0.6)'); } strew(R, 60, (a, b, k) => pebble(x, a, b, k * 0.8, pick(R, ['#d8c0a8', '#c8a890', '#f0e0cc']))); },
            tufts: ['#a8b45a', '#c8c070', '#8a9a48'], petals: ['#f6d23c', '#fffaf0', '#b07ad0'], bloom: 0.2, things: ['marram', 'pine', 'juniper', 'driftwood', 'stones', 'marram', 'shrine'], sides: ['pine', 'marram', 'juniper', 'shrine', 'marram', 'driftwood', 'pine', 'juniper', 'pine', 'marram', 'juniper', 'pine', 'marram', 'stones', 'juniper'], grid: 0x7a4a1c, reach: 0xfffbe0,
        },
        [T.SNOW]: { // the village in winter
            sky: ['#6a9cd0', '#b8d0ec', '#fbdce0'], hills: [['#c0d0e8', '#d0dcf0', '#c8d4ec'], ['#f4f8ff', '#dfe8f8', '#e8f0fc', '#d4e0f4'], ['#ffffff', '#e6eefa', '#f4f8ff', '#dce6f6']],
            trees: [['#d8e4f4', '#e8f0fa', '#5a8a78'], ['#ffffff', '#eef4ff', '#c4d6ee', '#ffffff']], poplars: ['#c4d6ec', ['#ffffff', '#e8f0fc', '#a8c0dc']], houses: ['#f2d8a8', '#e8b0a0', '#a8c4e4'], roofs: ['#fbfdff', '#eef4ff', '#ffffff'], fence: '#a87848', haze: '255,230,236',
            ground: ['#ffffff', '#eef4ff', '#dfeafa', '#ccdcf2'], patches: ['rgba(110,140,210,0.2)', 'rgba(255,240,240,0.4)'],
            under(x, R) { for (let i = 0; i < 120; i++) { const b = TOP + 8 + R() * (H - TOP), k = mix(0.4, 1.3, near(b)), a = R() * W - 60, w = (50 + R() * 90) * k; curve(x, `M${a} ${b}q${w * 0.5} ${-9 * k} ${w} 0`, 2 * k, 'rgba(120,150,214,0.3)'); curve(x, `M${a} ${b - 2 * k}q${w * 0.5} ${-9 * k} ${w} 0`, 1.6 * k, 'rgba(255,255,255,0.9)'); } for (let j = 0; j < 5; j++) { let a = R() * W, b = TOP + 60 + R() * 400, d = R() * TAU; for (let i = 0; i < 16; i++) { d += (R() - 0.5) * 0.5; a += Math.cos(d) * 13; b += Math.sin(d) * 5; if (b > TOP + 8) oval(x, a, b + (i % 2) * 3, 2.6, 1.5, 'rgba(100,130,196,0.45)', 0); } } strew(R, 90, (a, b, k) => { x.fillStyle = '#fff'; x.fill(Brush.starPath(a, b, 2.6 * k, 4, 0.25)); }); },
            tufts: ['#b8a878', '#8aa0b8', '#c8b888'], things: ['fir', 'snowman', 'snowstog', 'snowstones', 'logs', 'fir', 'snowstones'], sides: ['snowstog', 'fir', 'snowstones', 'fir', 'snowman', 'logs', 'fir', 'snowstones', 'fir', 'logs', 'fir', 'snowstones', 'snowstog', 'snowstones', 'fir'], grid: 0x4a68a8, reach: 0xffe890, glare: true,
        },
        [T.SWAMP]: { // a backwater of the Drava
            sky: ['#5a90a8', '#a4c8bc', '#f0e8b8'], cloud: '#eef4e8', hills: [['#8ab0a8', '#9cbcac', '#90b0a0'], ['#6a9a58', '#88ac5c', '#5a8a54', '#a0b468'], ['#4f8a58', '#6a9c58', '#5a9080', '#7aa85c']],
            trees: [['#4a8048', '#5a8a44', '#3a7048'], ['#6aa050', '#8cb85c', '#4a8a48', '#a8c870']], poplars: ['#3a7450', ['#5a9a58', '#7ab060', '#4a8850']], houses: ['#d8c8a0', '#c8b08a', '#e0d0a8'], roofs: ['#b89858', '#a88848', '#c0a468'],
            ground: ['#8cb068', '#6c9a58', '#5a8a50', '#4a7848'], patches: ['rgba(20,60,50,0.24)', 'rgba(210,230,140,0.18)'], under: pools,
            blades: ['rgba(30,84,50,0.55)', 'rgba(60,120,60,0.5)', 'rgba(184,210,110,0.5)', 'rgba(130,180,90,0.5)'], many: 3600, tufts: ['#3f7a40', '#5a9a48', '#86ac50'], petals: ['#f6d23c', '#fffaf0', '#9a7ad8'], bloom: 0.5, things: ['reeds', 'willow', 'boat', 'reeds', 'stump', 'willow', 'stones'], sides: ['willow', 'reeds', 'bush', 'boat', 'reeds', 'stump', 'reeds', 'willow', 'willow', 'reeds', 'willow', 'boat', 'reeds', 'stump', 'reeds'], grid: 0xeaffd8, reach: 0xfff4b0,
        },
        [T.ROUGH]: { // stony slopes with vineyards
            sky: ['#4a8cd0', '#a8cce4', '#fbe4b0'], hills: [['#a0b0c0', '#b0b8b0', '#a8b0b4'], ['#8aa850', '#c8b058', '#7a9a48', '#b89a58', '#9ab458'], ['#a8a058', '#b8a860', '#90984c', '#c4b06a']],
            trees: [['#6a8a38', '#7a9440', '#5a7a34'], ['#8cac4a', '#a8c05a', '#6a9440', '#c0cc6a']], houses: WALLS, roofs: ROOFS, fence: '#b08c5c',
            ground: ['#c8bc78', '#b4a462', '#a08e54', '#8c7a4a'], patches: ['rgba(90,60,30,0.2)', 'rgba(210,220,130,0.28)'],
            under(x, R) { strew(R, 46, (a, b, k) => { const w = (20 + R() * 34) * k; oval(x, a, b, w, w * 0.26, pick(R, ['rgba(216,196,150,0.5)', 'rgba(120,96,64,0.28)']), 0); }); strew(R, 230, (a, b, k) => pebble(x, a, b, k * (0.6 + R() * 0.9), pick(R, ['#c4bcb8', '#a8a0a4', '#dcd0c0', '#b8a898']))); },
            blades: ['rgba(110,110,50,0.5)', 'rgba(140,140,64,0.5)', 'rgba(230,220,150,0.5)', 'rgba(160,170,80,0.5)'], many: 2600, tufts: ['#8a9440', '#a8a850', '#6a8438'], petals: ['#b07ad0', '#fffaf0', '#f6d23c', '#e8412e'], bloom: 0.45, things: ['vines', 'stones', 'thorn', 'barrel', 'vines', 'stump', 'shrine'], sides: ['vines', 'barrel', 'thorn', 'shrine', 'vines', 'stones', 'thorn', 'vines', 'vines', 'stones', 'thorn', 'vines', 'barrel', 'stones', 'thorn'], grid: 0xfff6d0, reach: 0xfff8c0,
        },
        [T.LAVA]: { // where the devils of Podravina live
            swell: 0.6, sky: ['#4a2440', '#a83c3a', '#ffb050'], cloud: '#8a5060', hills: [['#7a3a4a', '#8a4450', '#6a3444'], ['#5a3040', '#6a3844', '#4a2a38', '#7a4044'], ['#4a2e38', '#3f2832', '#5a3840', '#4a303a']], peak: volcano, haze: '255,140,50',
            village(x) { for (const [a, h] of [[60, 26], [150, 34], [214, 24], [520, 30], [596, 40], [690, 30], [790, 36], [900, 28], [980, 38]]) { limb(x, [[a, 86], [a + 2, 86 - h]], [4, 1.6], '#3a2430', 0.9); for (const [t, d] of [[0.5, 1], [0.66, -1], [0.8, 1]]) limb(x, [[a + 1, 86 - h * t], [a + d * h * 0.32, 86 - h * (t + 0.22)]], [2, 0.8], '#3a2430', 0.7); } },
            ground: ['#8a5450', '#754448', '#623840', '#523038'], patches: ['rgba(30,10,20,0.3)', 'rgba(255,130,60,0.2)'],
            under(x, R) { strew(R, 150, (a, b, k) => pebble(x, a, b, k, pick(R, ['#5a4450', '#7a5a60', '#4a3844']))); cracks(x, R); strew(R, 70, (a, b, k) => oval(x, a, b, 1.1 * k, 1 * k, '#ffc850', 0)); },
            tufts: ['#3a2430', '#5a3438', '#8a4a3a'], things: ['magma', 'charred', 'bones', 'vent', 'magma', 'charred', 'bones'], sides: ['charred', 'magma', 'vent', 'bones', 'charred', 'magma', 'vent', 'charred', 'charred', 'magma', 'charred', 'vent', 'magma', 'bones', 'charred'], grid: 0xffc890, reach: 0xffe0a0,
        },
    };
    const land = terrain => LANDS[terrain] || LANDS[T.GRASS];

    // The picture of a field is large, so only the last one is kept.
    function ready(scene, terrain, siege) {
        const L = land(terrain), key = `field_${LANDS[terrain] ? terrain : T.GRASS}${siege ? '_siege' : ''}`;
        if (!scene.textures.exists(key)) {
            for (const k of scene.textures.getTextureKeys()) if (/^field_\d/.test(k)) scene.textures.remove(k);
            Brush.image(scene, key, W, H, x => { 
                const R = rng(1931), [far, y] = Brush.canvas(W, TOP + 5, Brush.K, true);
                horizon(y, R, L); x.drawImage(Light.relief(far, 1.8, Brush.K, true), 0, 0, W, TOP + 5);
                ground(x, R, L);
                x.save(); x.translate(0, TOP); Light.roll(x, 0, TOP, W, H - TOP, { squash: 2.6, much: L.swell || 1.3 }); x.restore();
                sides(x, R, L, siege);
            });
        }
        return key;
    }
    // r, c: the hex it stands on, which decides what it is
    function obstacle(scene, terrain, r, c) {
        const kinds = land(terrain).things, kind = kinds[(r * 5 + c * 3) % kinds.length], key = 'field_' + kind;
        if (!scene.textures.exists(key)) Brush.image(scene, key, OW, OH, x => { x.translate(OW / 2, OH - 12); THINGS[kind](x, rng(77)); }, 3);
        return key;
    }

    // ---- a town under siege ---------------------------------------------------------------------
    const STONE = '#cfc4b4', masonry = (x, p, a, b, w, h) => { x.save(); x.clip(p); for (let r = 0; r * 9 < h; r++) { line(x, [[a, b + r * 9], [a + w, b + r * 9]], 0.9, 'rgba(70,54,60,0.45)'); for (let i = 0; i * 14 < w + 14; i++) line(x, [[a + i * 14 + (r % 2) * 7, b + r * 9], [a + i * 14 + (r % 2) * 7, b + r * 9 + 9]], 0.9, 'rgba(70,54,60,0.45)'); } x.restore(); };
    const block = (x, a, b, w, h) => { const p = boxPath(a, b, w, h, 1.5); solid(x, p, STONE, 1.5, 3.4, 0.26, 0.4); masonry(x, p, a, b, w, h); paint(x, p, null, 1.5); };
    const vine = (x, d, spots) => { curve(x, d, 1.6, '#4a7a34'); for (const [a, b] of spots) { leaf(x, a, b, 6, 2.6, -0.7, '#6cae48', 0.6); leaf(x, a, b, 6, 2.6, -2.5, '#4f9440', 0.6); } };
    // name: [w, h, draw], each with its foot in the middle of the lower edge, 4 units up
    const WORKS = {
        wall: [60, 88, x => { block(x, -26, -62, 52, 62); for (const a of [-26, -8, 10]) { solid(x, boxPath(a, -76, 16, 17, 1.5), STONE, 1.5, 2, 0.26, 0.4); } solid(x, boxPath(-28, -63, 56, 6, 1.5), shade(STONE, 1.08), 1.3, 1.2); vine(x, 'M-20 0Q-12 -16 -18 -30Q-22 -40 -14 -48', [[-15, -10], [-16, -22], [-19, -34], [-15, -46]]); flower(x, -17, -29, 3, '#e8412e'); }],
        cracked: [60, 88, x => { block(x, -26, -62, 52, 62); for (const [a, h] of [[-26, 17], [10, 9]]) solid(x, boxPath(a, -59 - h, 16, h, 1.5), STONE, 1.5, 2, 0.26, 0.4); solid(x, P('M-10 -63L-2 -46L-8 -40L4 -26L14 -36L10 -48L18 -63Z'), '#6a5a60', 1.3, 0); for (const d of ['M4 -26L0 -14L6 -4', 'M-8 -40L-18 -34', 'M14 -36L22 -28L20 -18']) curve(x, d, 1.8, INK); for (const [a, b, r] of [[-18, -2, 5], [16, -2, 6], [4, 0, 4]]) solid(x, ovalPath(a, b, r, r * 0.7), STONE, 1.1, 1.2); }],
        gate: [60, 88, x => { block(x, -28, -66, 56, 66); solid(x, P('M-31 -64L-22 -82L22 -82L31 -64Z'), '#cc4a34', 1.5, 2.4); x.save(); x.clip(P('M-31 -64L-22 -82L22 -82L31 -64Z')); for (let r = 0; r < 4; r++) for (let i = -9; i < 9; i++) curve(x, `M${i * 4 + (r % 2) * 2} ${-80 + r * 4.6}q2 2.6 4 0`, 0.8, 'rgba(80,20,14,0.6)'); x.restore(); const p = P('M-19 1V-32Q-19 -50 0 -50Q19 -50 19 -32V1Z'); solid(x, p, '#a5642e', 1.6, 2.4); x.save(); x.clip(p); for (const a of [-12, -6, 6, 12]) line(x, [[a, -50], [a, 0]], 1, 'rgba(60,26,10,0.6)'); for (const b of [-34, -12]) { line(x, [[-19, b], [19, b]], 5, INK); line(x, [[-19, b], [19, b]], 3, '#7a88a0'); } x.restore(); line(x, [[0, -50], [0, 1]], 1.8, INK); paint(x, p, null, 1.6); for (const a of [-4, 4]) oval(x, a, -22, 2, 2, '#f6d23c', 0.9); paint(x, Brush.heartPath(0, -58, 4), '#d8342c', 1); }],
        rubble: [60, 44, x => { for (const [a, b, w, h, r] of [[-17, -7, 20, 13, -0.2], [15, -7, 19, 13, 0.24], [-2, -5, 18, 11, 0.05], [-7, -17, 17, 12, 0.3], [8, -17, 15, 11, -0.4], [0, -26, 13, 9, 0.6], [22, 0, 9, 7, 0.1], [-24, 0, 9, 7, 0.5]]) { x.save(); x.translate(a, b); x.rotate(r); solid(x, boxPath(-w / 2, -h / 2, w, h, 2), shade(STONE, 0.94 + (a & 3) * 0.04), 1.3, 2, 0.28, 0.4); x.restore(); } }],
        tower: [84, 156, x => { const p = P('M-25 2L-22 -80H22L25 2Q0 7 -25 2Z'); solid(x, p, STONE, 1.7, 5, 0.3, 0.4); masonry(x, p, -30, -82, 60, 88); paint(x, p, null, 1.7); solid(x, P('M-29 -78Q0 -72 29 -78L28 -98Q0 -92 -28 -98Z'), shade(STONE, 1.06), 1.5, 2.4, 0.26, 0.4); for (const a of [-25, -8, 9]) solid(x, boxPath(a, -108, 15, 14, 1.5), STONE, 1.4, 1.8, 0.26, 0.4); for (const a of [-20, 19]) limb(x, [[a, -106], [a, -122]], [3.4, 3.4], '#9a6434', 1); solid(x, P('M-33 -116L0 -146L33 -116Q0 -108 -33 -116Z'), '#cc4a34', 1.6, 3); for (let r = 1; r < 4; r++) for (let i = -r * 2; i < r * 2; i++) curve(x, `M${i * 3.6} ${-142 + r * 8}q1.8 2.6 3.6 0`, 0.8, 'rgba(80,20,14,0.6)'); for (const b of [-60, -28]) { paint(x, P(`M-4 ${b + 8}V${b - 6}Q0 ${b - 11} 4 ${b - 6}V${b + 8}Z`), '#3a2c3a', 1.3); } vine(x, 'M-22 0Q-12 -14 -19 -34Q-22 -46 -14 -58', [[-16, -12], [-17, -26], [-19, -40], [-15, -54]]); for (const [a, b] of [[-17, -33], [-15, -56]]) flower(x, a, b, 3.2, '#e8412e'); }],
        catapult: [96, 60, x => { const wheel = (a, r) => { solid(x, ovalPath(a, -r, r, r), '#8a5630', 1.4, 1.6); oval(x, a, -r, r * 0.68, r * 0.68, '#d8b078', 1); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; line(x, [[a, -r], [a + Math.cos(t) * r * 0.72, -r + Math.sin(t) * r * 0.72]], 2, '#8a5630'); } oval(x, a, -r, 2.6, 2.6, '#f6c42c', 1); }; limb(x, [[2, -14], [10, -44]], [5, 5], '#9a6434', 1.2); limb(x, [[26, -14], [10, -44]], [5, 5], '#a86c3a', 1.2); solid(x, boxPath(-36, -19, 70, 8, 2), '#a86c3a', 1.5, 2); for (const a of [-28, 0, 24]) solid(x, boxPath(a, -19.6, 5, 9, 1), '#f0b83a', 1, 0.7); flower(x, -13, -15, 3, '#e8412e'); wheel(-24, 10); wheel(22, 10); }],
        arm: [64, 28, x => { x.translate(0, -8); limb(x, [[26, 0], [-18, 0]], [5, 4], '#c08a4c', 1.2); solid(x, P('M-30 -8Q-29 5 -20 5Q-11 5 -11 -8Q-20 -4 -30 -8Z'), '#8a5630', 1.3, 1.4); }],
        stone: [24, 24, x => { x.translate(0, -8); solid(x, P('M-9 2Q-10 -8 -1 -9Q9 -9 9 0Q8 9 -1 9Q-8 9 -9 2Z'), '#b0a8b0', 1.4, 2.6, 0.3, 0.45); curve(x, 'M-2 -6q4 3 2 7', 0.9, 'rgba(50,40,70,0.5)'); }],
    };
    const footOf = name => (WORKS[name][1] - 4) / WORKS[name][1];
    function work(scene, name) { const [w, h, draw] = WORKS[name], key = 'field_' + name; if (!scene.textures.exists(key)) Brush.image(scene, key, w, h, x => { x.lineCap = x.lineJoin = 'round'; x.translate(w / 2, h - 4); draw(x); }, 3); return key; }

    // what a chosen hex or the net of hexes looks like on this land
    const colours = terrain => { const { grid, reach, glare } = land(terrain); return { grid, reach, glare: !!glare }; };
    const FOOT = (OH - 12) / OH;
    return { TOP, ready, obstacle, FOOT, work, footOf, colours, LANDS, THINGS, tree, poplar, house, church, tuft }; // the motifs are for the map and the towns too
})();
