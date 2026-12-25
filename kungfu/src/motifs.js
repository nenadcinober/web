// What a Podravina village, its fields and its fair are made of. Every motif is painted in picture
// pixels (1024 to the screen's width) and stands on the ground line it is given.
const Motifs = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, blobs, clipBlobs, leaf, flower, limb, mix } = Brush;
    const SNOW = ['#f4f8ff', '#e6eefc', '#ffffff', '#dce6f8', '#eef4ff'];
    const pick = (R, list) => list[Math.floor(R() * list.length)];

    // snow hanging over the eaves from a to b, with icicles
    function snowEdge(x, a, b, y, R) {
        let d = `M${a} ${y - 9}L${b} ${y - 9}L${b + 3} ${y + 2}`;
        for (let q = b; q > a; q -= 12) d += `Q${q - 6} ${y + 5 + R() * 7} ${q - 12} ${y + 1}`;
        solid(x, P(d + 'Z'), '#fbfdff', 1.6, 1.6, 0.14);
        for (let q = a + 8; q < b - 4; q += 9 + R() * 12) paint(x, P(`M${q - 1.8} ${y + 3}L${q + 1.8} ${y + 3}L${q} ${y + 9 + R() * 9}Z`), '#d4ecff', 0.8, '#6a86b8');
    }
    // a painted signboard, s big, its middle at cx, cy
    function sign(x, cx, cy, text, col, s) {
        x.save(); x.font = `${s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
        const w = x.measureText(text).width / 2 + s * 0.7, h = s * 0.86;
        solid(x, boxPath(cx - w, cy - h, w * 2, h * 2, 4), col, 2, 2, 0.26, 0.26);
        x.lineWidth = 1.2; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(cx - w + 3, cy - h + 3, w * 2 - 6, h * 2 - 6, 2));
        x.lineWidth = 3; x.strokeStyle = INK; x.strokeText(text, cx, cy + 1); x.fillStyle = '#fff6dc'; x.fillText(text, cx, cy + 1);
        x.restore();
    }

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
        paint(x, boxPath(a, b, w, h), grad(x, a, b, a + w, b + h, ...(o.snow ? ['#fff2b0', '#ffb83c'] : ['#cfeaf6', '#7fb4d8'])), 1.8);
        paint(x, P(`M${a} ${b}H${a + w}Q${a + w - 2} ${b + 9} ${a + w / 2 + 2} ${b + 5}Q${a + w / 2} ${b + 3} ${a + w / 2 - 2} ${b + 5}Q${a + 2} ${b + 9} ${a} ${b}Z`), 'rgba(255,253,244,0.92)', 0.8, 'rgba(120,90,60,0.6)');
        line(x, [[a + w / 2, b], [a + w / 2, b + h]], 1.8, '#5a3420'); line(x, [[a, b + h / 2], [a + w, b + h / 2]], 1.8, '#5a3420');
        paint(x, boxPath(a, b, w, h), null, 1.8);
        solid(x, boxPath(a - 3, b + h, w + 6, 5), '#a8683a', 1.3, 1);
        if (o.snow) { solid(x, P(`M${a - 5} ${b + h + 2}Q${a - 3} ${b + h - 5} ${a + w / 2} ${b + h - 4}Q${a + w + 3} ${b + h - 5} ${a + w + 5} ${b + h + 2}Z`), '#f6faff', 1.2, 1); return; }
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
        // drying under the eaves. o: wall, plinth and shutter colours, stork, snow, sign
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
        tiles(x, polyPath([[46, -136], [214, -136], [241, -64], [88, -64]]), 40, -136, 246, -64, 11, R, o.snow ? SNOW : ROOF);
        solid(x, boxPath(44, -140, 172, 6, 3), o.snow ? '#ffffff' : '#e07a4a', 1.6, 1);
        if (o.snow) snowEdge(x, 86, 243, -64, R);
        // carved wooden gable
        const gable = polyPath([[-8, -64], [46, -140], [100, -64]]);
        solid(x, gable, grad(x, 0, -140, 0, -64, '#c08448', '#965c2e'), 2.4, 3);
        x.save(); x.clip(gable);
        for (let i = 0; i < 13; i++) line(x, [[46, -112], [-14 + i * 10, -62]], 1.2, 'rgba(70,34,12,0.7)');
        x.restore();
        curve(x, 'M-9 -62L46 -141L101 -62', 5.4, INK); curve(x, 'M-9 -62L46 -141L101 -62', 2.8, '#e8b464');
        if (o.snow) solid(x, P('M-13 -60Q-14 -67 -8 -69L41 -143Q46 -150 52 -143L101 -69Q107 -67 105 -60L99 -61L46 -135L-6 -61Z'), '#fbfdff', 1.8, 2, 0.14);
        for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; for (const q of [-1, 1]) oval(x, 46 + q * 54 * t, -133 + 76 * t, 2, 2, '#e63a30', 0.7); }
        solid(x, ovalPath(46, -100, 9, 9), '#f6d23c', 1.6, 1.6);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(x, [[46 + Math.cos(a) * 11, -100 + Math.sin(a) * 11], [46 + Math.cos(a) * 15, -100 + Math.sin(a) * 15]], 1.6, '#f6d23c'); }
        flower(x, 46, -100, 6, '#e63a30', '#fff0b0', 6);
        // corn cobs and strings of paprika under the eaves
        if (!o.sign) for (let i = 0; i < 6; i++) { solid(x, ovalPath(104 + i * 5, -58, 2.4, 6), i % 2 ? '#f6b42a' : '#ffd048', 0.9, 0.8); leaf(x, 104 + i * 5, -63, 5, 1.8, -1.9, '#e8dca0', 0.5); }
        if (!o.snow && !o.sign) for (const a of [146, 188, 226]) for (let i = 0; i < 5; i++) leaf(x, a, -61 + i * 4.6, 7, 2.6, i % 2 ? 0.9 : 2.2, '#dc2a20', 0.7);
        if (o.sign) sign(x, 166, -84, o.sign, o.signCol || '#8a3a22', 17);
        if (o.snow) solid(x, P('M174 -146Q176 -155 186 -154Q197 -155 199 -146Z'), '#fbfdff', 1.6, 1.4);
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
    function well(x, bx, G, s) {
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
    function wattle(x, w, snow = false) {
        // a woven fence standing on y = 48, with a jug left on one of the stakes
        const G = 48;
        for (let i = 0; i <= w / 14; i++) limb(x, [[4 + i * 14, G], [4 + i * 14, G - 40 - (i % 3) * 3]], [4, 3.4], '#8a5a34', 1.2);
        for (let r = 0; r < 6; r++) for (const [lw, c] of [[5, INK], [3, r % 2 ? '#c8965a' : '#a87440']]) {
            x.beginPath();
            for (let i = 0; i <= w / 7; i++) x.lineTo(4 + i * 7, G - 5 - r * 6 + ((i + r * 2) % 4 < 2 ? 1.6 : -1.6));
            x.lineWidth = lw; x.strokeStyle = c; x.stroke();
        }
        if (snow) for (let i = 0; i <= w / 14; i++) { const a = 4 + i * 14; solid(x, P(`M${a - 8} 13Q${a - 5} 6 ${a} 7Q${a + 5} 6 ${a + 8} 13Z`), '#fbfdff', 1, 0.8, 0.14); }
        else if (w > 90) { solid(x, P('M71 10Q65 2 70 -3L78 -3Q83 2 77 10Z'), '#d8743a', 1.5, 1.6); line(x, [[69, 2], [79, 2]], 1.4, '#fff0c8'); }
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
    function stars(x, W, H) {
        const R = rng(17);
        for (let i = 0; i < 12; i++) glow(x, R() * W, 120 + R() * (H - 240), 60 + R() * 60, 'rgba(150,130,230,0.13)', 'rgba(150,130,230,0)');
        for (let i = 0; i < 330; i++) { const r = 0.5 + R() * 1.2; oval(x, R() * W, R() * H, r, r, `rgba(255,248,214,${(0.35 + R() * 0.65).toFixed(2)})`, 0); }
        for (let i = 0; i < 24; i++) {
            const a = 20 + R() * (W - 40), b = 20 + R() * (H - 40), r = 5 + R() * 6;
            glow(x, a, b, r * 2.6, 'rgba(255,226,120,0.4)', 'rgba(255,226,120,0)');
            solid(x, starPath(a, b, r, R() < 0.25 ? 6 : 5, 0.45, R() * 0.6 - 0.3), R() < 0.25 ? '#fffdf0' : '#ffdc50', 1.2, 1);
        }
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

    // ---- fields and hills ---------------------------------------------------------------------------
    // hills roll on for w pixels; each pair of numbers is a wave's height and length
    const ridge = (y0, waves, ph = 0) => q => y0 + waves.reduce((s, [h, l], i) => s - Math.sin(q / l + ph + i * 1.7) * h, 0);
    function under(f, W, H) { const p = new Path2D(); p.moveTo(-8, H); for (let q = -8; q <= W + 16; q += 8) p.lineTo(q, f(q)); p.lineTo(W + 16, H); p.closePath(); return p; }
    function crest(x, f, W, lw, c = INK) { x.beginPath(); for (let q = -8; q <= W + 16; q += 8) x.lineTo(q, f(q)); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }
    // One rolling hill sewn from patchwork fields, every strip with a crop of its own.
    function patchwork(x, f, W, H, cols, R, size, ink = INK) {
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
        crest(x, f, W, 2, ink);
    }
    function woods(x, f, W, H, top, low, ink, R) {
        x.fillStyle = grad(x, 0, f(0) - 30, 0, H, top, low); x.fill(under(f, W, H));
        for (let i = 0; i < W / 11; i++) { const a = R() * W; oval(x, a, f(a) + 5 + R() * 40, 7 + R() * 9, 3 + R() * 3, R() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(40,70,130,0.12)', 0); }
        crest(x, f, W, 1.6, ink);
    }
    // a cottage far off: s about 1
    function cottage(x, a, b, s, snow) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(-15, -17, 30, 18), '#fff4dc', 1.5, 1.6); solid(x, polyPath([[-19, -16], [-10, -31], [12, -31], [20, -16]]), snow ? '#f6faff' : '#d05a3a', 1.5, 1.6);
        for (const q of [-10, 4]) paint(x, boxPath(q, -11, 6, 7), snow ? '#ffd050' : '#8ac0dc', 1);
        x.restore();
    }
    function chapel(x, a, b, s, snow) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, boxPath(-10, -24, 40, 25), '#fff4dc', 1.5, 1.8); solid(x, polyPath([[6, -23], [12, -38], [30, -38], [35, -23]]), snow ? '#f6faff' : '#d05a3a', 1.5, 1.6);
        solid(x, boxPath(-12, -48, 18, 49), '#fff8e8', 1.5, 1.8);
        solid(x, P('M-15 -47Q-14 -60 -3 -72Q8 -60 9 -47Z'), snow ? '#dce8fa' : '#52b08c', 1.5, 1.8);
        for (const [w, c] of [[3, INK], [1.4, '#f6c42c']]) { line(x, [[-3, -72], [-3, -84]], w, c); line(x, [[-6.4, -80], [0.4, -80]], w, c); }
        oval(x, -3, -36, 4, 4, '#fffdf4', 1.1); for (const q of [14, 23]) paint(x, archPath(q, -5, 5, 11), snow ? '#ffd050' : '#5a8ad0', 0.9);
        x.restore();
    }

    // ---- trees ----------------------------------------------------------------------------------------
    // a willow s high: a leafy crown and long hanging strands
    const AUTUMN = ['#a8601c', '#cc8424', '#e8a82e', '#f8c84a', '#ffe48a'];
    function willow(x, a, b, s, R, cols = AUTUMN) {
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
    // a leafless tree with snow on its boughs, or with moonlight
    function bareTree(x, a, b, h, R, { ink = INK, bark = '#7a5a4c', shine = '#fbfdff', night } = {}) {
        const twigs = [];
        const branch = (p, ang, l, w, d) => {
            const e = [p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l]; twigs.push([p, e, w, d]);
            if (d) { branch(e, ang - 0.32 - R() * 0.32, l * 0.74, w * 0.64, d - 1); branch(e, ang + 0.3 + R() * 0.32, l * 0.72, w * 0.64, d - 1); }
        };
        branch([a, b], -Math.PI / 2 + R() * 0.1 - 0.05, h * 0.32, h * 0.055, 5);
        for (const [p, e, w] of twigs) line(x, [p, e], w + 2.4, ink);
        for (const [p, e, w] of twigs) line(x, [p, e], w, bark);
        if (night) for (const [p, e, w] of twigs) line(x, [[p[0] - w * 0.24, p[1]], [e[0] - w * 0.2, e[1]]], w * 0.3, shine);
        else for (const [p, e, w, d] of twigs) if (Math.abs(e[0] - p[0]) > 3 && d < 5) line(x, [[p[0], p[1] - w * 0.4], [e[0], e[1] - w * 0.4]], Math.max(1.3, w * 0.55), shine);
    }
    function pumpkins(x, a, b, n, R) {
        for (let i = 0; i < n; i++) {
            const q = a + i * 21, r = 11 + R() * 4, c = pick(R, ['#f08a24', '#f6a63a', '#e2721c']);
            for (const o of [-0.62, 0.62, 0]) solid(x, ovalPath(q + o * r, b - r * 0.8, r * 0.62, r * 0.84), c, 1.4, 1.8);
            curve(x, `M${q} ${b - r * 1.6}q1 -5 5 -6`, 3, '#4a7a2c');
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
    function bench(x, a, b) {
        for (const q of [8, 78]) limb(x, [[a + q, b - 20], [a + q - 3, b]], [5, 4], '#8a5a34', 1.5);
        solid(x, boxPath(a, b - 25, 88, 7, 2), '#c8884a', 1.7, 1.4);
        solid(x, P(`M${a + 32} ${b - 26}L${a + 33} ${b - 42}Q${a + 40} ${b - 45} ${a + 47} ${b - 42}L${a + 48} ${b - 26}Z`), '#8ac0dc', 1.5, 1.4); solid(x, ovalPath(a + 40, b - 43, 8, 3.4), '#fffdf4', 1.2, 0.8);
        solid(x, boxPath(a + 56, b - 35, 8, 10, 2), '#d8743a', 1.3, 1);
    }
    function barrow(x, a, b) {
        // a cart of straw and the horse that has to pull it
        x.save(); x.translate(a, b);
        const hair = '#4a2c1c', coat = '#b06c3a';
        for (const [q, w] of [[122, -4], [170, 3]]) limb(x, [[q, -46], [q + w, -22], [q + w * 0.4, -1]], [10, 7, 6], shade(coat, 0.8), 1.7);
        curve(x, 'M112 -62Q98 -52 102 -26', 9, INK); curve(x, 'M112 -62Q98 -52 102 -26', 6, hair);
        solid(x, P('M112 -66Q138 -78 166 -68Q180 -70 190 -92L206 -84Q200 -56 178 -42Q144 -34 116 -42Q106 -52 112 -66Z'), coat, 2, 3);
        for (const [q, w] of [[116, -3], [178, 4]]) limb(x, [[q, -46], [q + w, -22], [q + w * 0.4, 0]], [11, 8, 7], coat, 1.8);
        for (const [q, w] of [[116, -1], [178, 2]]) solid(x, boxPath(q + w - 5, -5, 10, 6, 2), hair, 1.3, 1);
        solid(x, P('M188 -90Q190 -106 204 -106Q216 -102 228 -88Q230 -80 222 -79Q210 -84 204 -82Z'), coat, 1.9, 2.2);
        solid(x, P('M192 -104L194 -116L201 -106Z'), coat, 1.5, 1); solid(x, P('M200 -108Q184 -104 180 -78Q174 -72 170 -70Q176 -96 190 -108Q196 -114 200 -108Z'), hair, 1.5, 1.4);
        oval(x, 209, -97, 1.8, 2.2, INK, 0); oval(x, 225, -84, 1, 1, INK, 0);
        curve(x, 'M204 -84L214 -100M212 -84L206 -106', 2, '#d62a22'); flower(x, 205, -104, 4.4, '#e63a30');
        line(x, [[-6, -34], [150, -50]], 5, INK); line(x, [[-6, -34], [150, -50]], 2.8, '#c8884a');
        // straw piled on the wagon
        haystack(x, -66, -38, 0.92);
        solid(x, P('M-126 -44L6 -44L-2 -24L-118 -24Z'), '#c8884a', 2, 2); for (let q = -112; q < 0; q += 16) line(x, [[q, -43], [q + 1, -25]], 1.1, 'rgba(80,40,16,0.7)');
        for (const q of [-98, -20]) { x.beginPath(); x.arc(q, -18, 16, 0, TAU); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#a8683a'; x.stroke(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4; line(x, [[q - Math.cos(t) * 14, -18 - Math.sin(t) * 14], [q + Math.cos(t) * 14, -18 + Math.sin(t) * 14]], 2.4, '#8a5230'); } solid(x, ovalPath(q, -18, 4, 4), '#f0b830', 1.3, 1); }
        x.restore();
    }
    function hut(x, a, b, R) {
        // a fisherman's hut under thatch, his nets drying on the wall
        x.save(); x.translate(a, b);
        solid(x, boxPath(0, -66, 118, 66), '#b87c46', 2, 2.6); for (let q = 11; q < 118; q += 12) line(x, [[q, -65], [q, -1]], 1.2, 'rgba(70,36,14,0.6)');
        solid(x, boxPath(18, -48, 28, 48, 2), '#6a4028', 1.9, 1.8); oval(x, 40, -24, 2, 2, '#f6d23c', 0.9);
        x.save(); x.beginPath(); x.rect(62, -58, 46, 42); x.clip(); for (let i = -6; i < 10; i++) { line(x, [[62 + i * 8, -58], [92 + i * 8, -16]], 0.9, '#fff6dc'); line(x, [[62 + i * 8, -16], [92 + i * 8, -58]], 0.9, '#fff6dc'); } x.restore();
        solid(x, P('M72 -36Q82 -45 94 -36L102 -42L100 -30L94 -34Q82 -27 72 -36Z'), '#8ab4d0', 1.4, 1.4); oval(x, 77, -37, 1.1, 1.1, INK, 0);
        const roof = P('M-16 -58Q8 -92 26 -112L94 -112Q112 -90 134 -58Q60 -50 -16 -58Z');
        solid(x, roof, grad(x, 0, -112, 0, -54, '#f0cc70', '#b8863a'), 2.2, 3); x.save(); x.clip(roof);
        for (let i = 0; i < 120; i++) { const q = -10 + R() * 140, w = -112 + R() * 54; line(x, [[q, w], [q + (q - 60) * 0.12, w + 14]], 1.1, pick(R, ['#8a6024', '#ffe8a8', '#c8963c'])); } x.restore(); paint(x, roof, null, 2.2);
        x.restore();
    }
    function bricks(x, a, b, w, h, cols, R) {
        const p = boxPath(a, b, w, h); solid(x, p, cols[0], 2.2, 3); x.save(); x.clip(p);
        for (let q = b, r = 0; q < b + h; q += 12, r++) for (let c = a - (r % 2) * 13; c < a + w; c += 26) if (R() < 0.72) paint(x, boxPath(c + 1, q + 1, 24, 10, 2), pick(R, cols), 0.8, 'rgba(60,30,26,0.6)');
        x.restore(); paint(x, p, null, 2.2);
    }
    function smithy(x, a, b, R) {
        x.save(); x.translate(a, b);
        bricks(x, 0, -118, 300, 118, ['#a89488', '#b8a498', '#988478', '#c4b0a0'], R);
        tiles(x, polyPath([[-16, -112], [46, -186], [254, -186], [316, -112]]), -16, -186, 316, -112, 14, R, ROOF);
        solid(x, boxPath(214, -226, 34, 60), '#a86a50', 2, 2.4);
        const door = archPath(96, 0, 108, 96); paint(x, door, '#2a1418', 2.4);
        x.save(); x.clip(door); glow(x, 150, -26, 78, 'rgba(255,130,30,0.95)', 'rgba(255,60,10,0)'); solid(x, boxPath(122, -34, 56, 34, 3), '#6a4a48', 1.8, 2); for (const [q, r] of [[134, 9], [148, 13], [162, 9]]) solid(x, P(`M${q - 7} -34Q${q - 8} ${-38 - r} ${q} ${-42 - r * 1.6}Q${q + 8} ${-38 - r} ${q + 7} -34Z`), '#ffb02a', 1.2, 1.4); x.restore(); paint(x, door, null, 2.4);
        solid(x, P('M36 0L40 -16L48 -20L46 -26Q30 -28 24 -36L82 -36L80 -26L66 -24L66 -18L74 -14L78 0Z'), '#6a7488', 2, 2.2);
        for (const [q, w] of [[230, -56], [262, -50], [246, -26]]) { x.beginPath(); x.arc(q, w, 10, 2.2, 7.2); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#a8b4c8'; x.stroke(); }
        sign(x, 150, -138, 'KOVAČNICA', '#4a3a44', 24);
        x.restore();
    }

    // ---- the town ------------------------------------------------------------------------------------------
    // A baroque house on the main street: pastel plaster, white frames, a shop on the ground floor.
    function townhouse(x, a, b, w, h, col, shop, R) {
        x.save(); x.translate(a, b);
        tiles(x, polyPath([[-6, -h + 2], [22, -h - 62], [w - 22, -h - 62], [w + 6, -h + 2]]), -6, -h - 62, w + 6, -h, 13, R, ROOF);
        const dx = w * (R() < 0.5 ? 0.3 : 0.7);
        solid(x, P(`M${dx - 17} ${-h - 12}V${-h - 38}Q${dx} ${-h - 58} ${dx + 17} ${-h - 38}V${-h - 12}Z`), '#fff8e8', 1.8, 1.6); paint(x, archPath(dx - 8, -h - 16, 16, 24), '#5a86b0', 1.5);
        wall(x, 0, -h, w, h, col, R);
        for (const [q, k] of [[-h - 5, 11], [-h * 0.52 - 4, 9]]) solid(x, boxPath(-5, q, w + 10, k, 2), '#fff8e8', 1.8, 1.6);
        for (const q of [0, w - 11]) for (let i = 0; i < h / 22; i++) solid(x, boxPath(q, -h + 8 + i * 22, 11, i % 2 ? 14 : 18), '#fff8e8', 1, 0.8);
        const n = Math.max(2, Math.round((w - 20) / 58)), y = -h + 26;
        for (let i = 0; i < n; i++) {
            const q = 12 + (i + 0.5) * (w - 24) / n - 13;
            solid(x, boxPath(q - 5, y - 5, 36, 53, 2), '#fff8e8', 1.4, 1.2);
            paint(x, boxPath(q, y, 26, 42), grad(x, q, y, q + 26, y + 42, '#cfeaf6', '#6a9cc4'), 1.6);
            paint(x, P(`M${q} ${y}H${q + 26}Q${q + 24} ${y + 14} ${q + 15} ${y + 7}Q${q + 13} ${y + 4} ${q + 11} ${y + 7}Q${q + 2} ${y + 14} ${q} ${y}Z`), 'rgba(255,253,244,0.9)', 0.8, 'rgba(90,90,120,0.6)');
            line(x, [[q + 13, y], [q + 13, y + 42]], 1.7, '#fff8e8'); line(x, [[q, y + 17], [q + 26, y + 17]], 1.7, '#fff8e8');
            solid(x, i % 2 ? P(`M${q - 8} ${y - 5}Q${q + 13} ${y - 24} ${q + 34} ${y - 5}Z`) : polyPath([[q - 8, y - 5], [q + 13, y - 19], [q + 34, y - 5]]), '#fff8e8', 1.4, 1.2);
            if ((i + n) % 2) for (let k = 0; k < 5; k++) flower(x, q + 1 + k * 6, y + 45, 4.4, k % 2 ? '#f0383a' : '#f86a8a', '#ffe070');
        }
        // the shop: a big window, a door, a signboard
        const top = -h * 0.52 + 32, ww = w * 0.55;
        solid(x, boxPath(14, top, ww, -top - 14, 3), shop[2], 1.9, 2); paint(x, boxPath(20, top + 6, ww - 12, -top - 30), grad(x, 20, top, 20 + ww, 0, '#dff2fa', '#7aacd0'), 1.7);
        x.fillStyle = 'rgba(255,255,255,0.4)'; x.fill(polyPath([[32, top + 7], [52, top + 7], [30, -25], [21, -25], [21, top + 40]]));
        const dq = 14 + ww + (w - ww - 14) / 2 - 20;
        solid(x, archPath(dq, 0, 40, -top - 2), shade(shop[2], 0.8), 1.9, 2); paint(x, archPath(dq + 8, -34, 24, -top - 46), '#a8d4ea', 1.4); oval(x, dq + 33, -26, 2.2, 2.2, '#f6d23c', 0.9);
        sign(x, w / 2, -h * 0.52 + 19, shop[0], shop[1], 17);
        x.restore();
    }
    // a stall under a striped awning, with licitar hearts or sausages
    function stall(x, a, b, w, col, goods) {
        x.save(); x.translate(a, b);
        for (const q of [4, w - 4]) limb(x, [[q, 0], [q, -96]], [5, 5], '#a8683a', 1.6);
        if (goods === 'srca') for (let i = 0; i < 5; i++) licitar(x, 16 + i * (w - 32) / 4, -66 + (i % 2) * 12, 9.5);
        else if (goods === 'kobase') for (let i = 0; i < 8; i++) { const q = 13 + i * (w - 26) / 7; line(x, [[q, -88], [q, -76]], 1.2, INK); solid(x, P(`M${q - 4} -78Q${q - 6} -58 ${q} -48Q${q + 6} -58 ${q + 4} -78Z`), i % 2 ? '#b8402a' : '#d05a38', 1.4, 1.5); }
        solid(x, boxPath(-3, -40, w + 6, 38, 2), '#c8884a', 2, 2); for (let q = 12; q < w; q += 14) line(x, [[q, -39], [q, -3]], 1, 'rgba(80,40,16,0.55)');
        solid(x, P(`M-6 -43H${w + 6}V-34${[...Array(8).keys()].map(i => `q${-(w + 12) / 16} 9 ${-(w + 12) / 8} 0`).join('')}Z`), '#fffaf0', 1.6, 1.2);
        for (let i = 0; i < 4; i++) flower(x, (i + 0.5) * w / 4, -20, 6, ['#e63a30', '#3a72cc'][i % 2]);
        if (goods === 'srca') for (let i = 0; i < 6; i++) solid(x, ovalPath(12 + i * (w - 24) / 5, -48, 7, 5), ['#f6c42c', '#e08a3c'][i % 2], 1.3, 1.3);
        const n = 8, k = (w + 24) / n;
        for (let i = 0; i < n; i++) solid(x, P(`M${-4 + i * (w + 8) / n} -124L${-4 + (i + 1) * (w + 8) / n} -124L${-12 + (i + 1) * k} -94Q${-12 + (i + 0.5) * k} -82 ${-12 + i * k} -94Z`), i % 2 ? '#fff8e8' : col, 1.5, 1.4);
        x.restore();
    }
    // the red gingerbread heart of northern Croatia, iced in white
    function licitar(x, a, b, s) {
        line(x, [[a, b - s * 0.4], [a, b - s * 2.2]], 1.1, INK);
        Things.srce(x, a, b, s);
    }
    function lamp(x, a, b) {
        limb(x, [[a, b], [a, b - 186]], [6, 4], '#3e5a58', 1.7); solid(x, P(`M${a - 9} ${b}L${a - 6} ${b - 24}L${a + 6} ${b - 24}L${a + 9} ${b}Z`), '#3e5a58', 1.7, 1.6);
        curve(x, `M${a - 17} ${b - 178}Q${a} ${b - 166} ${a + 17} ${b - 178}`, 3, INK);
        solid(x, P(`M${a - 7} ${b - 188}L${a - 11} ${b - 212}L${a + 11} ${b - 212}L${a + 7} ${b - 188}Z`), '#fff0a8', 1.6, 1.6); solid(x, P(`M${a - 14} ${b - 211}L${a} ${b - 226}L${a + 14} ${b - 211}Z`), '#3e5a58', 1.6, 1.4);
    }
    function roofs(x, W, b, R) {
        // the old town behind the street
        for (let r = 0; r < 2; r++) for (let q = -30; q < W + 20;) {
            const w = 62 + R() * 56, h = 52 + R() * 52 - r * 26, y = b - h, c = pick(R, ['#fae6a8', '#f6cdb8', '#e6ecdc', '#cfe0ea', '#fdf0d0']);
            solid(x, boxPath(q, y, w, h + 60), c, 1.6, 2, 0.16); const k = 22 + R() * 16;
            solid(x, polyPath([[q - 6, y + 2], [q + w * 0.24, y - k], [q + w * 0.76, y - k], [q + w + 6, y + 2]]), pick(R, ['#c8553a', '#d4663f', '#b84a32']), 1.6, 2);
            for (let i = 1; i < 4; i++) line(x, [[q - 4 + i * w * 0.07, y - i * k * 0.24], [q + w + 4 - i * w * 0.07, y - i * k * 0.24]], 0.8, 'rgba(110,30,20,0.5)');
            for (let i = 0; i < w / 22 - 1; i++) paint(x, boxPath(q + 9 + i * 21, y + 13, 9, 14), '#5a86b0', 1.1);
            q += w - 3;
        }
    }

    // ---- winter ------------------------------------------------------------------------------------------------
    function snowman(x, a, b) {
        const s = (cy, r) => solid(x, ovalPath(a, b + cy, r, r * 0.94), '#fbfdff', 2, 3.4, 0.16);
        limb(x, [[a - 14, b - 50], [a - 34, b - 68], [a - 42, b - 66]], [3.4, 2.6, 2], '#8a5a34', 1.3); line(x, [[a - 34, b - 68], [a - 36, b - 78]], 3, INK);
        limb(x, [[a + 14, b - 50], [a + 34, b - 62]], [3.4, 2.4], '#8a5a34', 1.3);
        s(-20, 25); s(-52, 18); s(-78, 13);
        solid(x, P(`M${a - 15} ${b - 68}Q${a} ${b - 60} ${a + 15} ${b - 68}L${a + 16} ${b - 61}Q${a + 8} ${b - 57} ${a + 5} ${b - 57}L${a + 9} ${b - 38}L${a + 1} ${b - 38}L${a - 2} ${b - 56}Q${a - 12} ${b - 58} ${a - 16} ${b - 61}Z`), '#e63a30', 1.6, 1.6);
        solid(x, P(`M${a + 2} ${b - 81}L${a + 22} ${b - 77}L${a + 2} ${b - 74}Z`), '#f08a24', 1.4, 1); for (const q of [-4, 6]) oval(x, a + q, b - 84, 1.9, 2.2, INK, 0);
        for (const q of [-48, -34, -20]) oval(x, a + 3, b + q, 2, 2, INK, 0);
        solid(x, P(`M${a - 11} ${b - 88}L${a - 9} ${b - 107}L${a + 10} ${b - 108}L${a + 11} ${b - 89}Z`), '#5a86c0', 1.8, 2); curve(x, `M${a - 11} ${b - 99}Q${a - 22} ${b - 98} ${a - 12} ${b - 91}`, 2.6, INK);
    }

    // ---- the villages' own sights -------------------------------------------------------------------------
    // rows of vines climbing a slope: row r of n runs from (a0, b0) to (a1, b1), growing towards the viewer
    function vines(x, a0, b0, a1, b1, h, R, cols) {
        const n = Math.round(Math.hypot(a1 - a0, b1 - b0) / (h * 0.62));
        for (let i = 0; i <= n; i++) { const q = mix(a0, a1, i / n), y = mix(b0, b1, i / n); if (i % 3 === 0) limb(x, [[q, y + 2], [q, y - h]], [h * 0.07, h * 0.06], '#9a6a3c', 1); }
        for (const k of [0.95, 0.6]) line(x, [[a0, b0 - h * k], [a1, b1 - h * k]], 1, 'rgba(60,40,30,0.7)');
        for (let i = 0; i < n; i++) {
            const q = mix(a0, a1, (i + 0.5) / n), y = mix(b0, b1, (i + 0.5) / n);
            curve(x, `M${q} ${y}q${R() * 6 - 3} ${-h * 0.3} 0 ${-h * 0.55}`, h * 0.07, '#5a3a24');
            crown(x, [[q, y - h * 0.68, h * 0.36, h * 0.3]], Math.round(16 + h * 0.2), Math.max(2.6, h * 0.1), R, cols, 1.3);
            if (h > 34) for (const d of [-0.16, 0.14]) { const c = [q + d * h, y - h * (0.5 + R() * 0.1)]; for (const [u, v] of [[-1, 0], [1, 0], [0, 0.4], [-0.5, 1.3], [0.6, 1.4], [0, 2.4]]) oval(x, c[0] + u * h * 0.05, c[1] + v * h * 0.05, h * 0.05, h * 0.05, '#6a2a8a', 0.9); }
        }
    }
    // a wine-grower's cabin on a stone cellar
    function klet(x, a, b, s, R) {
        x.save(); x.translate(a, b); x.scale(s, s);
        bricks(x, 0, -44, 150, 44, ['#c8bcb0', '#b8aca4', '#d8ccbc', '#a89c98'], R);
        const d = archPath(16, 0, 40, 40); solid(x, d, '#6a3c22', 2, 2); line(x, [[36, -40], [36, 0]], 1.2, INK); for (const q of [26, 46]) oval(x, q, -17, 1.6, 1.6, '#f6d23c', 0.8);
        solid(x, boxPath(4, -92, 142, 50), '#c8884a', 2, 2.4); for (const y of [-82, -71, -60, -50]) line(x, [[5, y], [145, y]], 1, 'rgba(80,40,16,0.6)');
        win(x, 26, -80, {}); win(x, 92, -80, {});
        tiles(x, polyPath([[-14, -88], [30, -142], [120, -142], [164, -88]]), -14, -142, 164, -88, 11, R, ROOF);
        // a vine over the door and a wind rattle on the ridge, against the starlings
        for (let i = 0; i < 9; i++) leaf(x, 60 + i * 9, -44 + Math.sin(i) * 3, 11, 5, R() * TAU, pick(R, ['#5cb040', '#e8a82e', '#c84a2c']), 0.9);
        line(x, [[75, -142], [75, -176]], 4, INK); line(x, [[75, -142], [75, -176]], 2, '#a8683a'); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.5; solid(x, P(`M75 -176L${75 + Math.cos(t) * 17} ${-176 + Math.sin(t) * 17}L${75 + Math.cos(t + 0.4) * 14} ${-176 + Math.sin(t + 0.4) * 14}Z`), i % 2 ? '#e63a30' : '#fff6dc', 1.2, 0.8); }
        sign(x, 98, -26, 'KLET', '#5a2a6a', 13);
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
    // the Old Town of Đurđevac, a round water castle with a square tower
    function castle(x, a, b, s, R) {
        x.save(); x.translate(a, b); x.scale(s, s);
        const wallCols = ['#b86a58', '#a85c50', '#c87a64', '#98504a'];
        bricks(x, 116, -214, 66, 130, wallCols, R); tiles(x, polyPath([[106, -210], [149, -282], [192, -210]]), 106, -282, 192, -210, 11, R, ROOF);
        line(x, [[149, -282], [149, -304]], 3, INK); solid(x, P('M150 -304L174 -298L150 -291Z'), '#e63a30', 1.4, 1);
        for (const y of [-180]) { paint(x, archPath(140, y + 22, 18, 28), '#ffd050', 1.8); line(x, [[149, y - 6], [149, y + 22]], 1.4, INK); }
        const body = P('M0 0V-84Q0 -96 16 -98H284Q300 -96 300 -84V0Z'); solid(x, body, wallCols[0], 2.4, 4); x.save(); x.clip(body);
        for (let q = -100, r = 0; q < 4; q += 11, r++) for (let c = -(r % 2) * 12; c < 300; c += 24) if (R() < 0.7) paint(x, boxPath(c + 1, q + 1, 22, 9, 2), pick(R, wallCols), 0.8, 'rgba(60,24,26,0.55)');
        x.fillStyle = grad(x, 0, 0, 300, 0, 'rgba(20,8,40,0.45)', 'rgba(20,8,40,0)', 'rgba(255,220,180,0.12)', 'rgba(20,8,40,0.45)'); x.fillRect(0, -100, 300, 100); x.restore(); paint(x, body, null, 2.4);
        tiles(x, polyPath([[-10, -92], [34, -134], [266, -134], [310, -92]]), -10, -134, 310, -92, 11, R, ROOF);
        for (let i = 0; i < 6; i++) { const q = 22 + i * 46; if (i === 2) continue; paint(x, archPath(q, -46, 16, 26), i % 2 ? '#ffd050' : '#2a1c34', 1.8); if (i % 2) line(x, [[q + 8, -72], [q + 8, -46]], 1.4, INK); }
        solid(x, archPath(108, 0, 40, 56), '#e0c098', 1.8, 1.6); solid(x, archPath(114, 0, 28, 48), '#4a2c1c', 1.8, 1.8); for (const q of [120, 128, 136]) line(x, [[q, -44], [q, 0]], 1, 'rgba(0,0,0,0.5)');
        x.restore();
    }
    function wheat(x, a, b, w, h, R) {
        // a wall of ripe wheat with poppies and cornflowers in it
        for (let r = 0; r < 3; r++) for (let q = a + r * 3; q < a + w; q += 6.5) {
            const l = h * (0.86 + R() * 0.24) - r * h * 0.14, y = b + r * 3, d = R() * 10 - 3; curve(x, `M${q} ${y}q0 ${-l * 0.6} ${d} ${-l}`, 2, ['#b8842c', '#d8a83c', '#ecc658'][r]);
            for (let i = 0; i < 4; i++) for (const s of [-1, 1]) leaf(x, q + d + i * 0.5, y - l - i * 4, 6, 2, -1.57 + s * 0.6, ['#c8942c', '#ecb83c', '#ffdc6c'][r], 0.7);
        }
        for (let i = 0; i < w / 26; i++) { const q = a + R() * w, l = h * (0.35 + R() * 0.45); line(x, [[q, b + 6], [q, b - l]], 1.4, '#3f9434'); flower(x, q, b - l, 6, i % 3 ? '#f0302a' : '#4a7af0', i % 3 ? '#2a1a14' : '#24407e', 5); }
    }
    function pond(x, a, b, rx, ry, R) {
        const p = ovalPath(a, b, rx, ry); solid(x, p, grad(x, 0, b - ry, 0, b + ry, '#c8ecf6', '#7ab8e0', '#4a88c4'), 2, 4, 0.2, 0.5); x.save(); x.clip(p);
        for (let i = 0; i < 26; i++) { const q = a - rx + R() * rx * 2, y = b - ry + R() * ry * 2; curve(x, `M${q} ${y}q9 -4 18 0q9 4 18 0`, 1.5, R() < 0.6 ? 'rgba(255,255,255,0.65)' : 'rgba(40,80,150,0.3)'); }
        x.restore();
        for (let i = 0; i < 14; i++) { const t = Math.PI * (0.9 + R() * 0.45), q = a + Math.cos(t) * rx * 1.02, y = b + Math.sin(t) * ry, l = 26 + R() * 22; curve(x, `M${q} ${y + 4}q2 ${-l * 0.6} ${R() * 8 - 4} ${-l}`, 2.4, '#3f8434'); if (i % 2) limb(x, [[q + 1, y - l], [q + 2, y - l - 12]], [5, 5], '#7a4420', 1); }
        for (const [q, w] of [[-0.4, 0.3], [0.3, -0.2], [0.05, 0.5]]) { oval(x, a + q * rx, b + w * ry, 15, 5, '#4a9a48', 1.3); flower(x, a + q * rx, b + w * ry - 4, 6, '#fff6fa', '#f6c42c', 6); }
    }
    // a Hlebine painting on an easel, a village as big as a tray
    function easel(x, a, b, s, k, R) {
        x.save(); x.translate(a, b); x.scale(s, s);
        for (const [p, q] of [[[-6, -96], [-24, 0]], [[6, -96], [24, 0]], [[0, -96], [4, -4]]]) limb(x, [p, q], [4, 4], '#a8683a', 1.4);
        solid(x, boxPath(-36, -88, 72, 56, 2), '#f0b830', 1.8, 2.2); const p = boxPath(-30, -82, 60, 44); paint(x, p, grad(x, 0, -82, 0, -38, ...[['#3a72cc', '#cfeaf6'], ['#f07a3a', '#ffe08a'], ['#1c2460', '#6a7ac0']][k]), 1.4);
        x.save(); x.clip(p); oval(x, 18, -72, 6, 6, ['#ffdc48', '#e63a30', '#fff6dc'][k], 1); oval(x, -12, -34, 34, 16, ['#5cb040', '#c88a3a', '#dce8fa'][k], 1.2); oval(x, 22, -34, 26, 12, ['#8ad458', '#e8b84a', '#b8c8f0'][k], 1.2);
        solid(x, boxPath(-18, -56, 16, 11), '#fff4dc', 1, 0.8); solid(x, polyPath([[-21, -55], [-10, -65], [1, -55]]), k === 2 ? '#fff' : '#d05a3a', 1, 0.8); crown(x, [[14, -54, 7, 9]], 22, 2.4, R, k === 1 ? AUTUMN : GREENS, 1); x.restore(); paint(x, p, null, 1.4);
        solid(x, boxPath(-30, -33, 60, 5, 1), '#c8884a', 1.3, 1);
        x.restore();
    }
    function pyre(x, a, b) {
        // the carnival bonfire's logs; the flames are pictures that move
        for (const [p, q] of [[[-38, 0], [26, -22]], [[38, 0], [-26, -22]], [[-30, -2], [30, -4]], [[-14, 2], [8, -34]], [[16, 2], [-6, -34]]]) limb(x, [[a + p[0], b + p[1]], [a + q[0], b + q[1]]], [10, 9], '#7a4a2c', 1.7);
        for (let i = 0; i < 9; i++) solid(x, ovalPath(a - 48 + i * 12, b + 5 + Math.sin(i * 2) * 2, 7, 5), '#8a8494', 1.4, 1.4);
    }
    function flame(x, i) {
        // three licks of a fire standing at (50, 104)
        const w = [0, 7, -6][i], f = (k, c, l) => solid(x, P(`M${50 - 34 * k} 104Q${50 - 44 * k + w} ${104 - 40 * k} ${50 - 14 * k - w} ${104 - 66 * k}Q${50 - 6 * k} ${104 - 44 * k} ${50 + w * k} ${104 - 98 * k}Q${50 + 12 * k} ${104 - 56 * k} ${50 + 24 * k + w} ${104 - 64 * k}Q${50 + 46 * k - w} ${104 - 34 * k} ${50 + 34 * k} 104Z`), c, l, 1.6, 0.1);
        f(1, '#f0501e', 1.8); f(0.7, '#ffa02a', 0); f(0.42, '#fff0a0', 0);
    }

    // ---- small moving pictures ---------------------------------------------------------------------------------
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
    function boat(x) {
        // floats on y = 40
        solid(x, P('M34 34Q33 18 44 17Q54 18 54 34Z'), '#5a86c0', 1.4, 1.6); solid(x, ovalPath(45, 12, 5, 5.4), '#f6bd90', 1.3, 1.1); solid(x, P('M35 10Q45 6 55 10L51 7Q50 2 45 2Q40 2 39 7Z'), '#e8c060', 1.3, 1); curve(x, 'M52 24L84 4Q88 18 88 40', 1.3, INK);
        solid(x, P('M4 28Q46 40 92 26Q86 44 70 45L24 45Q8 44 4 28Z'), '#a8683a', 1.8, 2.2); curve(x, 'M9 34Q46 43 87 33', 1.2, 'rgba(255,230,180,0.6)');
    }
    function ferry(x) {
        // the skela: a raft on a cable with a wagon's worth of passengers
        solid(x, boxPath(4, 42, 152, 14, 4), '#a8683a', 1.9, 2.4); for (const q of [14, 80, 146]) limb(x, [[q, 42], [q, 14]], [4, 3.4], '#8a5a34', 1.3); line(x, [[12, 24], [148, 24]], 3.6, INK); line(x, [[12, 24], [148, 24]], 2, '#c8884a');
        for (const [q, c, h] of [[36, '#e63a30', 1], [54, '#fffaf0', 0], [104, '#3a72cc', 0], [122, '#f6c42c', 1]]) { solid(x, P(`M${q - 8} 42Q${q - 7} 22 ${q} 21Q${q + 7} 22 ${q + 8} 42Z`), c, 1.4, 1.5); solid(x, ovalPath(q, 15, 5, 5.6), '#f6bd90', 1.2, 1); solid(x, h ? P(`M${q - 6} 19Q${q - 7} 7 ${q} 7.4Q${q + 7} 7 ${q + 4} 13Q${q - 2} 11 ${q - 6} 19Z`) : P(`M${q - 8} 12Q${q} 9 ${q + 8} 12Q${q + 5} 9 ${q + 4} 5L${q - 4} 5Q${q - 5} 9 ${q - 8} 12Z`), h ? '#d62a22' : '#2a2430', 1.1, 0.9); }
    }

    return { AUTUMN, GREENS, pick, poplar, fruitTree, lollipop, sunflower, house, church, well, wattle, haystack, goose, butterfly, swallow, cloud, stars, rays, sun, moon,
        ridge, under, crest, patchwork, woods, cottage, chapel, willow, bareTree, pumpkins, cross, bench, barrow, hut, smithy, townhouse, stall, lamp, roofs, snowman, hen, crow, boat, ferry, vines, klet, barrel, castle, wheat, pond, easel, pyre, flame };
})();
