// What a Podravina village, its fields and its fair are made of. Every motif is painted in picture
// pixels and stands on the ground line it is given. It is evening, so there is light in the windows.
const Motifs = (() => {
    const { INK, TAU, rng, pick, shade, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, limb } = Brush;

    // ---- trees and flowers --------------------------------------------------------------------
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
    function sunflower(x, h) {
        // stands on (0, 0); a picture of its own so that it can sway
        curve(x, `M0 0Q-3 ${-h * 0.5} 1 ${-h}`, 4.6, INK); curve(x, `M0 0Q-3 ${-h * 0.5} 1 ${-h}`, 2.8, '#4a9a38');
        leaf(x, -1, -h * 0.34, 17, 6, -2.7, '#5cac3e', 1.1); leaf(x, -1, -h * 0.52, 17, 6, -0.45, '#6cbc48', 1.1);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) leaf(x, 1, -h, k ? 14 : 17, 3.6, (i + k * 0.5) / 13 * TAU, k ? '#ffd83a' : '#ee9c1c', 0.9);
        solid(x, ovalPath(1, -h, 6.6, 6.6), '#7a4420', 1.3, 1.6);
        for (let i = 0; i < 14; i++) { const a = i * 2.4, d = Math.sqrt(i) * 1.45; oval(x, 1 + Math.cos(a) * d, -h + Math.sin(a) * d, 0.7, 0.7, i % 2 ? '#3a1c0c' : '#c8843c', 0); }
    }

    // ---- houses ---------------------------------------------------------------------------------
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
        paint(x, boxPath(a, b, w, h), grad(x, a, b, a + w, b + h, '#fff0a0', '#f8b444'), 1.8);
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
        // drying under the eaves. o: wall, plinth and shutter colours, stork
        const tone = o.wall || '#fdf6e4';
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
        curve(x, 'M-9 -62L46 -141L101 -62', 5.4, INK); curve(x, 'M-9 -62L46 -141L101 -62', 2.8, '#e8b464');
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

    // a fern; two sprays of tone, lit from the moon's or the sun's side
    function fern(x, a, b, h, tone) {
        for (let i = 0; i < 7; i++) {
            const t = i / 6 * 2 - 1, l = h * (1 - Math.abs(t) * 0.3), end = [a + t * h * 0.62, b - l * (1 - Math.abs(t) * 0.45)], mid = [a + t * h * 0.22, b - l * 0.75];
            curve(x, `M${a} ${b}Q${mid} ${end}`, 2.2, INK);
            for (let k = 0.2; k < 1; k += 0.1) { const u = 1 - k, p = [u * u * a + 2 * u * k * mid[0] + k * k * end[0], u * u * b + 2 * u * k * mid[1] + k * k * end[1]]; for (const s of [-1, 1]) leaf(x, p[0], p[1], h * 0.2 * (1.15 - k), 2.6, t * 1.1 - Math.PI / 2 + s * 1.1, shade(i % 2 ? '#5aa04a' : '#3c8048', tone), 0.7); }
        }
    }

    // ---- things that stand about --------------------------------------------------------------------------
    function cross(x, a, b, s) {
        // a wayside crucifix under its little roof, with a jar of flowers
        x.save(); x.translate(a, b); x.scale(s, s);
        limb(x, [[0, 0], [0, -92]], [6, 5], '#8a5a34', 1.6); limb(x, [[-19, -70], [19, -70]], [5, 5], '#8a5a34', 1.6);
        solid(x, P('M-26 -84L0 -106L26 -84L20 -82L0 -98L-20 -82Z'), '#c84a2c', 1.7, 1.4);
        limb(x, [[-13, -73], [0, -69], [13, -73]], [2.2, 3, 2.2], '#f6d8b4', 0.8); limb(x, [[0, -70], [0, -48]], [4.6, 2.6], '#f6d8b4', 0.8); oval(x, 0, -75, 3, 3.4, '#f6d8b4', 0.8);
        solid(x, P('M-7 0L-6 -11L6 -11L7 0Z'), '#5a94e0', 1.4, 1.2);
        for (const [q, w, c] of [[-6, -17, '#e63a30'], [0, -20, '#fff6e4'], [6, -16, '#f6c42c']]) flower(x, q, w, 5, c);
        x.restore();
    }

    return { ROOF, crown, fruitTree, sunflower, tiles, wall, house, church, wattle, haystack, fern, cross };
})();
