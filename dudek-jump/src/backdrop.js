// The landscape behind the climb, one picture per layer: far blue hills, patchwork fields, the
// Drava with its willows, the village street, and everything that hangs in the sky.
const Backdrop = (() => {
    const { rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, blobs, clipBlobs, leaf, flower, limb, sheet, image, mix } = Art.kit;
    const INK = Art.INK, TAU = Math.PI * 2;
    // the village picture: its ground line, and so world y = 0, is at VG
    const VG = 470, VILLAGE_H = 560;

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
    function poplar(x, bx, by, h, R) {
        limb(x, [[bx, by], [bx, by - h * 0.3]], [8, 5], '#7a5232', 1.8);
        crown(x, [[bx, by - h * 0.36, h * 0.1, h * 0.2], [bx, by - h * 0.55, h * 0.125, h * 0.3], [bx, by - h * 0.76, h * 0.085, h * 0.22]], 210, 4, R, ['#1c4a2c', '#2a6632', '#408a3a', '#66ae46', '#98d05c']);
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
            paint(x, P(`M${a} ${b - size}L${a + size} ${b - size}L${a + size} ${b - size * 0.35}Q${a + size / 2} ${b + size * 0.35} ${a} ${b - size * 0.35}Z`), cols[Math.floor(R() * cols.length)], 0.8, 'rgba(70,16,10,0.75)');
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
    function win(x, a, b, w = 24, h = 23) {
        for (const s of [0, 1]) { // green shutters
            const p = a + (s ? w : -9);
            solid(x, boxPath(p, b - 1, 9, h + 2), '#2f8a5a', 1.4, 1.2);
            for (let i = 1; i < 5; i++) line(x, [[p + 2, b + i * h / 5], [p + 7, b + i * h / 5]], 0.9, 'rgba(10,50,30,0.7)');
        }
        paint(x, boxPath(a, b, w, h), grad(x, a, b, a + w, b + h, '#ffe9a0', '#f6b84a'), 1.8);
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
    function house(x, bx, G, s, R, tone) {
        // a long Podravina house: painted gable to the street, whitewashed walls, corn and
        // paprika drying under the eaves, a stork on the chimney
        x.save(); x.translate(bx, G); x.scale(s, s);
        wall(x, 92, -70, 140, 70, shade(tone, 0.95), R);
        wall(x, 0, -70, 92, 70, tone, R);
        for (const [a, w] of [[0, 92], [92, 140]]) solid(x, boxPath(a, -11, w, 11), '#5a86c0', 1.6, 1.2);
        // door
        solid(x, P('M114 0V-46Q126 -56 138 -46V0Z'), '#8a5230', 2, 2);
        for (const a of [120, 126, 132]) line(x, [[a, -48], [a, -1]], 0.9, 'rgba(50,24,10,0.7)');
        solid(x, P('M126 -38q-5 -7 -7 0q1 5 7 9q6 -4 7 -9q-2 -7 -7 0Z'), '#e63a30', 1, 0.8);
        oval(x, 134.5, -22, 1.5, 1.5, '#f6d23c', 0.8);
        win(x, 154, -52); win(x, 196, -52);
        win(x, 14, -52); win(x, 55, -52);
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
        // nest
        solid(x, ovalPath(186.5, -148, 20, 6.5), '#9a7040', 1.8, 2);
        for (let i = 0; i < 22; i++) { const a = 168 + R() * 34; line(x, [[a, -148 + R() * 5], [a + R() * 12 - 6, -153 - R() * 3]], 1.2, R() < 0.5 ? '#5a3a1c' : '#c89a5a'); }
        x.translate(188, -150); nestStork(x);
        x.restore();
    }

    function archPath(a, b, w, h) { return P(`M${a} ${b}V${b - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${a + w} ${b - h + w / 2}V${b}Z`); }
    function church(x, bx, G, R) {
        x.save(); x.translate(bx, G);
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
    function well(x, bx, G) {
        // đeram: the long-armed sweep well
        x.save(); x.translate(bx, G);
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
        solid(x, P('M71 10Q65 2 70 -3L78 -3Q83 2 77 10Z'), '#d8743a', 1.5, 1.6); line(x, [[69, 2], [79, 2]], 1.4, '#fff0c8');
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

    // ---- animals in the street ---------------------------------------------------------------
    function rooster(x) {
        // stands on y = 60, facing right; the tail is every colour on the palette
        const tail = ['#3a72d0', '#3fae58', '#3a3654', '#f04a3c', '#ffd048', '#3aa6cc'];
        for (const ink of [true, false]) tail.forEach((c, i) => curve(x, `M22 40Q${2 + i * 2} ${34 - i * 2} ${3 + i * 3.4} ${40 - i * 7}`, ink ? 6.6 : 4, ink ? INK : c));
        for (const a of [27, 33]) { limb(x, [[a, 48], [a, 59]], [2, 2], '#f0b030', 0.9); line(x, [[a - 2, 60], [a + 4, 60]], 1.8, INK); }
        solid(x, P('M17 38Q24 48 32 50Q44 48 44 34Q46 24 42 18L34 18Q34 30 17 38Z'), '#e8602a', 2, 2.6);
        solid(x, P('M34 17Q33 28 27 33Q38 36 46 30Q45 22 43 16Z'), '#ffb83a', 1.5, 1.8);
        solid(x, P('M20 38Q28 32 36 38Q30 47 20 38Z'), '#b83420', 1.4, 1.6);
        solid(x, P('M33 10Q30 2 35 5Q36 -1 39 4Q42 0 43 6Q47 5 45 11Z'), '#f02a22', 1.3, 1);
        solid(x, ovalPath(39.5, 13.5, 7, 6.8), '#ffb83a', 1.7, 1.6);
        solid(x, P('M45.5 11L54 14.4L45 16.6Z'), '#ffd848', 1.3, 0.8);
        solid(x, ovalPath(44, 20, 2.6, 3.8), '#f02a22', 1, 0.8);
        oval(x, 42, 12.4, 1.7, 1.8, '#fff', 0.7); oval(x, 42.5, 12.5, 0.9, 1.1, INK, 0);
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

    // ---- the layers ----------------------------------------------------------------------------
    function village(x) {
        const R = rng(21), G = VG;
        for (const [px, h] of [[26, 236], [262, 190], [394, 262], [655, 216], [806, 250], [1004, 214]]) poplar(x, px, G, h, R);
        fruitTree(x, 962, G, 88, R);
        house(x, 12, G, 1, R, '#fdf6e4');
        church(x, 420, G, R);
        well(x, 680, G);
        house(x, 762, G, 0.78, R, '#ffeccc');
        haystack(x, 985, G + 4, 0.78);

        // the meadow
        const turf = new Path2D(); turf.moveTo(0, VILLAGE_H); turf.lineTo(0, G);
        for (let i = 0; i <= 64; i++) turf.lineTo(i * 16, G - 3 + Math.sin(i * 0.85) * 3);
        turf.lineTo(VW, VILLAGE_H); turf.closePath();
        solid(x, turf, grad(x, 0, G, 0, VILLAGE_H, '#7ac84a', '#4ea03a', '#2f7a34'), 2.4, 0);
        x.save(); x.clip(turf);
        // a lane from the church door down to the reader's feet
        const lane = P(`M438 ${G - 8}Q446 ${G + 26} 372 ${G + 48}Q300 ${G + 66} 286 ${VILLAGE_H + 4}L446 ${VILLAGE_H + 4}Q446 ${G + 60} 486 ${G + 40}Q520 ${G + 18} 468 ${G - 8}Z`);
        paint(x, lane, grad(x, 0, G, 0, VILLAGE_H, '#f2d698', '#d8ac68'), 1.8, '#8a6a34');
        for (let i = 0; i < 26; i++) { const t = R(); oval(x, mix(452, 366, t) + R() * 44 - 22, G + 4 + t * 84, 2 + R() * 3, 1.2 + R(), R() < 0.5 ? '#c08e50' : '#fbe8bc', 0); }
        for (let r = 0; r < 6; r++) {
            for (const [a, b] of [[-10, 330 - r * 12], [520 - r * 6, 1040]]) {
                x.beginPath();
                for (let q = a; q <= b; q += 12) x.lineTo(q, G + 12 + r * 14 + Math.sin(q * 0.03 + r * 1.4) * 3.4);
                x.lineWidth = 2; x.strokeStyle = r % 2 ? 'rgba(24,90,40,0.35)' : 'rgba(200,240,120,0.4)'; x.stroke();
            }
        }
        x.restore();
        // blades along the walls and flowers in the grass
        const free = q => q < 300 || q > 512;
        for (let q = 2; q < VW; q += 4.2) if (q < 428 || q > 482) {
            const b = G + 4 + R() * 4, l = 7 + R() * 9;
            curve(x, `M${q} ${b}q${R() * 2 - 1} ${-l * 0.6} ${R() * 6 - 3} ${-l}`, 1.7, ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'][Math.floor(R() * 4)]);
        }
        const bloom = ['#fffaf0', '#f0382e', '#ffd43a', '#4a80e0', '#f07ab0'];
        const spots = [];
        for (let i = 0; i < 110; i++) spots.push([R() * VW, G + 10 + R() * 78, i % 5]);
        spots.sort((a, b) => a[1] - b[1]);
        for (const [a, b, c] of spots) if (free(a)) {
            const s = 1 + (b - G) / 90;
            curve(x, `M${a - 4 * s} ${b}q1 ${-5 * s} -1 ${-7 * s}M${a + 3 * s} ${b}q0 ${-4 * s} 2 ${-6 * s}`, 1.3, '#2f7a2c');
            line(x, [[a, b], [a, b - 7 * s]], 1.2, '#2f7a2c');
            flower(x, a, b - 8 * s, 2.7 * s, bloom[c], c === 2 ? '#e08a1c' : '#ffd43a');
        }
    }

    const ridge = (y0, amp, ph) => i => y0 - Math.sin(i / 1024 * TAU + ph) * amp - Math.sin(i / 1024 * Math.PI * 5 + ph * 2) * amp * 0.35;
    function under(f, H) { const p = new Path2D(); p.moveTo(-8, H); for (let i = -8; i <= 1040; i += 8) p.lineTo(i, f(i)); p.lineTo(1040, H); p.closePath(); return p; }
    function crest(x, f, lw, c = INK) { x.beginPath(); for (let i = -8; i <= 1040; i += 8) x.lineTo(i, f(i)); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }

    function mountains(x, W, H) {
        const R = rng(12);
        const rows = [[ridge(70, 26, 0.4), '#a8c8e4', '#c8dcea', '#7a96b8'], [ridge(112, 20, 2.6), '#86b2c8', '#b4d4d0', '#58829c']];
        for (const [f, top, low, ink] of rows) {
            x.fillStyle = grad(x, 0, 40, 0, H, top, low, low); x.fill(under(f, H));
            for (let i = 0; i < 90; i++) { // woods, as soft brush dabs
                const a = R() * W, b = f(a) + 5 + R() * 50;
                oval(x, a, b, 7 + R() * 9, 3 + R() * 3, R() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(40,90,130,0.13)', 0);
            }
            crest(x, f, 1.8, ink);
        }
    }
    // One rolling hill sewn from patchwork fields. Every strip has a crop of its own: furrows,
    // stooks, vines or cabbages.
    function patchwork(x, f, H, cols, R, size) {
        const hill = under(f, H);
        x.fillStyle = cols[0]; x.fill(hill);
        x.save(); x.clip(hill);
        let a = -260;
        for (let i = 0; a < 1100; i++) {
            const w = 62 + R() * 46, c = cols[i % cols.length], lean = 150 + R() * 60;
            const strip = P(`M${a} ${H}Q${a + lean * 0.4} ${H * 0.55} ${a + lean} 0L${a + lean + w} 0Q${a + lean * 0.4 + w} ${H * 0.55} ${a + w} ${H}Z`);
            solid(x, strip, c, 1.3, 2.4, 0.14, 0.22);
            x.save(); x.clip(strip);
            const kind = i % 4;
            for (let k = 0; k < 9; k++) {
                const q = a + k * w / 8;
                if (kind < 2) curve(x, `M${q} ${H}Q${q + lean * 0.4} ${H * 0.55} ${q + lean} 0`, kind ? 1.6 : 1, shade(c, kind ? 0.84 : 0.76));
                else for (let b = 10; b < H; b += size * 1.5) {
                    const t = 1 - b / H, px = q + lean * (t * t * 0.45 + t * 0.55) + (Math.floor(b / size) % 2) * 3;
                    if (kind === 2) oval(x, px, b, size * 0.3, size * 0.26, shade(c, 0.72), 0.6, 'rgba(30,50,20,0.5)');
                    else line(x, [[px, b], [px + 1, b - size * 0.55]], 1.5, shade(c, 1.45));
                }
            }
            x.restore();
            a += w;
        }
        // the crest catches the light
        crest(x, i => f(i) + 6, 16, 'rgba(255,248,190,0.2)');
        x.restore();
        crest(x, f, 2.3);
    }
    function hills(x, W, H) {
        const R = rng(8), back = ridge(150, 34, 1.2), front = ridge(232, 26, 3.3);
        patchwork(x, back, H, ['#8cc496', '#cfdc8c', '#a6d08c', '#e8d888', '#78b492', '#b8d87c'], R, 11);
        for (let i = 0; i < 26; i++) { const a = 8 + i * 40 + R() * 22; lollipop(x, a, back(a), 6 + R() * 4, R, ['#2c6a4c', '#468a58', '#6cae68', '#98cc7c'], 1.3); }
        // the far chapel and a couple of cottages
        const cot = (a, s, wallC) => {
            x.save(); x.translate(a, back(a) + 3); x.scale(s, s);
            solid(x, boxPath(-13, -15, 26, 16), wallC, 1.4, 1.4); solid(x, polyPath([[-16, -14], [-9, -26], [11, -26], [17, -14]]), '#d05a3a', 1.4, 1.4);
            for (const q of [-8, 3]) paint(x, boxPath(q, -10, 5, 6), '#ffd870', 0.9);
            x.restore();
        };
        cot(330, 1, '#fff4dc'); cot(368, 0.8, '#f6e4c0'); cot(610, 0.9, '#fff4dc');
        const cx = 760, cy = back(cx) + 3;
        solid(x, boxPath(cx - 11, cy - 32, 22, 33), '#fff4dc', 1.6, 2);
        solid(x, polyPath([[cx - 14, cy - 31], [cx, cy - 52], [cx + 14, cy - 31]]), '#d05a3a', 1.6, 2);
        paint(x, archPath(cx - 4, cy, 8, 15), '#8a5230', 1.1); oval(x, cx, cy - 23, 2.8, 2.8, '#ffd870', 1);
        line(x, [[cx, cy - 52], [cx, cy - 63]], 1.8, INK); line(x, [[cx - 4, cy - 59], [cx + 4, cy - 59]], 1.8, INK);

        patchwork(x, front, H, ['#5cac48', '#f4c844', '#90cc4c', '#d87a3c', '#74bc50', '#f0dc6c', '#4a9a4c'], R, 14);
        for (let i = 0; i < 17; i++) { const a = 14 + i * 62 + R() * 30; lollipop(x, a, front(a), 10 + R() * 5, R, GREENS, 1.7); }
    }
    function river(x, W, H) {
        // the Drava winding through the meadows, willows leaning over it
        const R = rng(33), f = ridge(34, 9, 0.7);
        const bank = under(f, H);
        x.fillStyle = grad(x, 0, 20, 0, H, '#a4dc60', '#66b846', '#3f9440'); x.fill(bank);
        x.save(); x.clip(bank);
        const water = P('M-10 66C120 40 210 92 360 74C520 54 560 98 720 88C860 78 930 48 1034 62L1034 120C930 98 860 132 720 142C560 152 500 112 360 128C210 146 110 96 -10 122Z');
        paint(x, water, grad(x, 0, 56, 0, 144, '#d4f0fa', '#74bce8', '#3f86c8'), 2.2);
        x.clip(water);
        for (let i = 0; i < 60; i++) { const a = R() * W, b = 56 + R() * 90; curve(x, `M${a} ${b}q9 -4 18 0q9 4 18 0`, 1.5, R() < 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(30,84,150,0.35)'); }
        x.restore();
        crest(x, f, 2.2);
        const willow = (a, b, s) => {
            limb(x, [[a, b], [a + 3 * s, b - 24 * s], [a - 2 * s, b - 40 * s]], [9 * s, 7 * s, 5 * s], '#8a5e3a', 1.6);
            crown(x, [[a - 14 * s, b - 44 * s, 15 * s, 14 * s], [a + 14 * s, b - 45 * s, 16 * s, 14 * s], [a, b - 54 * s, 17 * s, 14 * s]], 90, 3.6 * s, R, ['#3a7a3c', '#5c9e46', '#8cc454', '#b8e070', '#d8f090'], 1.8);
            for (let i = 0; i < 17; i++) { const q = a - 27 * s + i * 3.4 * s, l = (18 + R() * 16) * s; curve(x, `M${q} ${b - 40 * s}q${R() * 4 - 2} ${l * 0.6} ${R() * 4 - 2} ${l}`, 1.7, i % 2 ? '#7cb84c' : '#4c8e40'); }
        };
        for (const [a, b, s] of [[60, 62, 0.9], [310, 74, 1], [340, 70, 0.7], [600, 74, 0.9], [716, 86, 1.1], [900, 66, 0.9]]) willow(a, b, s);
        for (let i = 0; i < 70; i++) { const a = R() * W, b = 150 + R() * 40; curve(x, `M${a} ${b}q1 -8 ${R() * 6 - 3} -13`, 1.6, R() < 0.5 ? '#2f7a34' : '#a8dc60'); }
        // a fisherman's boat
        solid(x, P('M486 88Q508 100 540 86Q534 104 512 104Q492 104 486 88Z'), '#a8683a', 1.7, 2);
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
    function strokes(x, W, H) {
        // long brush marks, so that the sky looks painted and not poured
        const R = rng(61);
        for (let i = 0; i < 260; i++) {
            const a = R() * W * 1.2 - W * 0.1, b = R() * H, l = 90 + R() * 260;
            curve(x, `M${a} ${b}q${l * 0.5} ${R() * 14 - 7} ${l} ${R() * 8 - 4}`, 3 + R() * 9, R() < 0.6 ? 'rgba(255,250,232,0.038)' : 'rgba(40,60,120,0.028)');
        }
    }
    function stars(x, W, H) {
        const R = rng(17);
        for (let i = 0; i < 12; i++) glow(x, R() * W, 120 + R() * (H - 240), 60 + R() * 60, 'rgba(150,130,230,0.13)', 'rgba(150,130,230,0)');
        for (let i = 0; i < 330; i++) { const r = 0.5 + R() * 1.2; oval(x, R() * W, R() * H, r, r, `rgba(255,248,214,${(0.35 + R() * 0.65).toFixed(2)})`, 0); }
        for (let i = 0; i < 24; i++) {
            const a = 20 + R() * (W - 40), b = 20 + R() * (H - 40), r = 5 + R() * 6;
            glow(x, a, b, r * 2.6, 'rgba(255,226,120,0.4)', 'rgba(255,226,120,0)');
            solid(x, starPath(a, b, r, R() < 0.25 ? 6 : 5, 0.45, R() * 0.6 - 0.3), R() < 0.25 ? '#fffdf0' : '#ffdc50', 1.2, 1);
        }
        // the Plough, joined up with a thin gold thread
        const plough = [[250, 420], [306, 398], [350, 420], [398, 440], [412, 496], [486, 506], [500, 446], [398, 440]];
        line(x, plough, 1, 'rgba(255,220,130,0.5)');
        for (const [a, b] of plough.slice(0, 7)) { glow(x, a, b, 14, 'rgba(255,240,190,0.6)', 'rgba(255,240,190,0)'); solid(x, starPath(a, b, 6, 4, 0.36), '#fff6d0', 0.9, 0.6); }
    }
    function face(x, c, s, night) {
        const cheek = night ? 'rgba(236,120,130,0.7)' : 'rgba(240,84,50,0.75)', out = night ? 'rgba(236,120,130,0)' : 'rgba(240,84,50,0)';
        for (const q of [-1, 1]) {
            glow(x, c + q * 27 * s, c + 12 * s, 13 * s, cheek, out);
            x.beginPath(); x.arc(c + q * 18 * s, c - 7 * s, 8.5 * s, 0.15, Math.PI - 0.15); x.lineWidth = 2.6 * s; x.strokeStyle = INK; x.stroke();
            for (const a of [0.5, 1.1]) { const t = q > 0 ? a : Math.PI - a; line(x, [[c + q * 18 * s + Math.cos(t) * 8.5 * s, c - 7 * s + Math.sin(t) * 8.5 * s], [c + q * 18 * s + Math.cos(t) * 13 * s, c - 7 * s + Math.sin(t) * 13 * s]], 1.7 * s, INK); }
            curve(x, `M${c + q * 10 * s} ${c - 20 * s}q${q * 8 * s} ${-5 * s} ${q * 16 * s} ${1 * s}`, 2 * s, 'rgba(120,60,20,0.8)');
        }
        curve(x, `M${c - 1 * s} ${c - 4 * s}q${8 * s} ${10 * s} ${-2 * s} ${13 * s}`, 2.2 * s, 'rgba(120,50,20,0.9)');
        paint(x, P(`M${c - 13 * s} ${c + 18 * s}Q${c} ${c + 24 * s} ${c + 13 * s} ${c + 18 * s}Q${c} ${c + 36 * s} ${c - 13 * s} ${c + 18 * s}Z`), '#d43a2c', 1.6 * s);
        curve(x, `M${c - 12 * s} ${c + 18.4 * s}Q${c} ${c + 25.5 * s} ${c + 12 * s} ${c + 18.4 * s}`, 1.2 * s, INK);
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
        face(x, c, 1, false);
    }
    function moon(x, W) {
        const c = W / 2;
        glow(x, c, c, W / 2, 'rgba(255,240,190,0.55)', 'rgba(255,240,190,0)');
        const g = x.createRadialGradient(c - 18, c - 20, 6, c, c, 62);
        g.addColorStop(0, '#fffdec'); g.addColorStop(0.6, '#f8ecb8'); g.addColorStop(1, '#d8bc7c');
        paint(x, ovalPath(c, c, 58, 58), g, 2.6);
        for (const [a, b, r] of [[-32, -30, 7], [38, 32, 8], [-40, 26, 5], [28, -38, 5], [4, -42, 3.4], [-12, 46, 4]]) { oval(x, c + a, c + b, r, r * 0.9, 'rgba(196,164,104,0.55)', 0); curve(x, `M${c + a - r} ${c + b}a${r} ${r * 0.9} 0 0 1 ${r * 1.6} ${-r * 0.6}`, 1.2, 'rgba(130,96,50,0.6)'); }
        face(x, c, 0.94, true);
        // a nightcap, because it is late
        solid(x, P(`M${c - 42} ${c - 41}Q${c - 10} ${c - 98} ${c + 40} ${c - 84}Q${c + 72} ${c - 74} ${c + 72} ${c - 42}Q${c + 58} ${c - 60} ${c + 42} ${c - 42}Q${c} ${c - 62} ${c - 42} ${c - 41}Z`), '#3a6ad0', 2.2, 3);
        solid(x, P(`M${c - 48} ${c - 38}Q${c} ${c - 66} ${c + 48} ${c - 38}Q${c + 50} ${c - 30} ${c + 44} ${c - 29}Q${c} ${c - 54} ${c - 44} ${c - 29}Q${c - 50} ${c - 30} ${c - 48} ${c - 38}Z`), '#fbf4e2', 2, 2);
        solid(x, starPath(c + 72, c - 36, 10), '#ffd848', 1.4, 1.2);
        for (const [a, b] of [[-8, -66], [14, -72], [34, -66], [54, -62]]) solid(x, starPath(c + a, c + b, 4), '#ffd848', 0.7, 0.4);
    }
    function paper(x, W, H) {
        // the painting's surface: fine grain and a soft varnish vignette
        const n = 256, tile = document.createElement('canvas'); tile.width = tile.height = n;
        const t = tile.getContext('2d'), img = t.createImageData(n, n), d = img.data, R = rng(99);
        for (let i = 0; i < d.length; i += 4) {
            const v = R() < 0.5 ? 255 : 60;
            d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v * 0.78; d[i + 3] = R() * 13;
        }
        t.putImageData(img, 0, 0);
        x.fillStyle = x.createPattern(tile, 'repeat'); x.fillRect(0, 0, W, H);
        const g = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 0.95);
        g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(60,30,10,0.26)');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
    }

    const CLOUDS = 5, SUNFLOWERS = 3, STEPS = ['0', '1', '2', '3'];
    function build(scene) {
        image(scene, 'gore', VW, 340, mountains);
        image(scene, 'brda', VW, 480, hills);
        image(scene, 'drava', VW, 240, river);
        image(scene, 'selo', VW, VILLAGE_H, village);
        for (let i = 0; i < SUNFLOWERS; i++) image(scene, 'suncokret' + i, 48, 104, x => { x.translate(24, 102); sunflower(x, 60 + i * 11); });
        image(scene, 'plot', 172, 56, x => { x.translate(4, 6); wattle(x, 154); });
        image(scene, 'pijetao', 60, 68, x => { x.translate(2, 5); rooster(x); });
        sheet(scene, 'guska', STEPS, 52, 48, (x, f, i) => { x.translate(1, 2); goose(x, i); });
        sheet(scene, 'leptir', STEPS, 24, 20, (x, f, i) => { x.translate(1, 0); butterfly(x, i); });
        sheet(scene, 'lasta', STEPS, 36, 24, (x, f, i) => { x.translate(1, 1); swallow(x, i); });
        image(scene, 'dim', 32, 32, x => { glow(x, 16, 16, 15, 'rgba(255,255,255,0.85)'); });
        for (let i = 0; i < CLOUDS; i++) image(scene, 'oblak' + i, 200 + i * 20, 108 + (i % 3) * 14, (x, w, h) => cloud(x, w, h, 7 + i * 5));
        // morning haze over the land, so that the boards in front of it are easy to tell apart
        image(scene, 'izmaglica', 16, 700, (x, w, h) => { x.fillStyle = grad(x, 0, 0, 0, 200, 'rgba(232,242,244,0)', 'rgba(232,242,244,0.5)', 'rgba(232,242,244,0.56)'); x.fillRect(0, 0, w, h); });
        image(scene, 'potezi', VW, VH, strokes);
        image(scene, 'zvijezde', VW, 900, stars);
        image(scene, 'zvijezda', 40, 40, x => { glow(x, 20, 20, 19, 'rgba(255,240,180,0.8)', 'rgba(255,240,180,0)'); paint(x, starPath(20, 20, 17, 4, 0.16), '#fffdf0', 0); });
        image(scene, 'repatica', 180, 60, x => {
            for (let i = 0; i < 5; i++) curve(x, `M160 ${44 - i * 2}Q90 ${28 - i} ${6 + i * 14} ${8 + i * 5}`, 3 - i * 0.3, ['rgba(255,220,90,0.8)', 'rgba(255,250,224,0.7)'][i % 2]);
            solid(x, starPath(160, 40, 13), '#fff2a0', 1.4, 1.4);
        });
        image(scene, 'sjaj', 440, 440, x => glow(x, 220, 220, 220, 'rgba(255,236,150,0.75)', 'rgba(255,220,120,0)'));
        image(scene, 'zrake', 200, 200, rays);
        image(scene, 'sunce', 124, 124, sun);
        image(scene, 'mjesec', 220, 220, moon);
        image(scene, 'papir', VW, VH, paper);
    }

    return { build, CLOUDS, SUNFLOWERS, STEPS };
})();
