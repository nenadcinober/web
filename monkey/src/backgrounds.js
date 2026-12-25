// The rooms, painted like Hlebine glass paintings. Outdoors a room is two pictures, the sky and the
// land in front of it, so that the sun, clouds and birds of life.js can pass between them. The doors,
// windows and other things stand where the hotspots in data.js expect them.
const Backgrounds = (() => {
    const { INK, TAU, rng, shade, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb, mix, inked, text } = Brush;
    const M = Motifs, W = VW, H = SH;
    const CROPS = ['#a8cc5c', '#ecd060', '#7fb850', '#dcaa50', '#96c25a', '#cfdc74', '#6aa84a'];
    const WOOD = ['#a8683a', '#b87840', '#9a5c32', '#c08448'];

    // ================================================================================ outdoors
    // a sky from the top down to b, laid on with a wide brush
    function heaven(x, b, R, ...cols) {
        x.fillStyle = grad(x, 0, 0, 0, b, ...cols); x.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) {
            const a = R() * W - 60, y = R() * b, l = 60 + R() * 160;
            curve(x, `M${a} ${y}q${l / 2} ${R() * 8 - 4} ${l} 0`, 2 + R() * 5, i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(60,80,170,0.05)');
        }
    }
    // hills far away: a blue wood, then fields sewn together, with trees and cottages on the ridge
    function hills(x, y, low, R, { sights = [], trees = [] } = {}) {
        const far = M.ridge(y - 26, [[9, 90], [5, 37]], R() * 6), near = M.ridge(y, [[8, 120], [4, 45]], R() * 6);
        M.woods(x, far, W, low, '#9cc6d8', '#7fb4a4', 'rgba(60,90,130,0.8)', R);
        M.patchwork(x, near, W, low, CROPS, R, 7);
        for (const [a, r] of trees) M.lollipop(x, a, near(a) + 5, r, R, undefined, 1.4);
        for (const [kind, a, s] of sights) M[kind](x, a, near(a) + 6, s);
    }
    function meadow(x, y0, y1, R, dark = '#4f9c3a', pale = '#8cc850') {
        const edge = M.ridge(y0, [[4, 70], [2, 29]], 1);
        x.save(); x.clip(M.under(edge, W, y1));
        x.fillStyle = grad(x, 0, y0 - 6, 0, y1, pale, dark); x.fillRect(-10, y0 - 12, W + 20, y1 - y0 + 12);
        tufts(x, 0, W, y0 + 8, y1, 300, R, shade(dark, 0.72));
        x.restore(); M.crest(x, edge, W, 2);
    }
    function tufts(x, a0, a1, y0, y1, n, R, col) {
        const list = [...Array(n)].map(() => [a0 + R() * (a1 - a0), y0 + R() * (y1 - y0)]).sort((p, q) => p[1] - q[1]);
        for (const [a, b] of list) {
            const s = 5 + (b - y0) / (y1 - y0) * 7;
            for (const d of [-0.4, 0, 0.45]) curve(x, `M${a + d * 3} ${b}q${d * s * 0.3} ${-s * 0.6} ${d * s} ${-s}`, 1.5, d ? col : shade(col, 1.4));
        }
    }
    function blossoms(x, list) { for (const [a, b, r, c] of list) { curve(x, `M${a} ${b + r * 2.2}q-1 ${-r} 0 ${-r * 2.2}`, 1.6, '#3a8030'); leaf(x, a, b + r * 1.6, r * 1.3, r * 0.4, -0.5, '#5cac3e', 0.7); flower(x, a, b, r, c); } }
    function daisies(x, a0, a1, y0, y1, n, R) {
        const cols = ['#fff6e4', '#e8383a', '#f6b42a', '#5a86e0', '#f08ab0'];
        blossoms(x, [...Array(n)].map(() => { const b = y0 + R() * (y1 - y0); return [a0 + R() * (a1 - a0), b, 3 + (b - y0) / (y1 - y0 + 1) * 2.4, M.pick(R, cols)]; }));
    }
    // trodden earth from an upper edge down to the bottom of the scene
    function earth(x, edge, R, cols, stones = '#c8b090') {
        x.save(); x.clip(M.under(edge, W, H));
        x.fillStyle = grad(x, 0, edge(W / 2), 0, H, ...cols); x.fillRect(-10, 0, W + 20, H);
        const y0 = edge(W / 2), deep = shade(cols[cols.length - 1], 0.78);
        for (let i = 0; i < 80; i++) { const a = R() * W - 40, b = y0 + 6 + Math.pow(R(), 0.8) * (H - y0), l = 30 + (b - y0) * 0.7; curve(x, `M${a} ${b}q${l / 2} ${R() * 6 - 3} ${l} ${R() * 4 - 2}`, 1.2 + R() * 2.4, i % 3 ? 'rgba(110,66,24,0.17)' : 'rgba(255,240,196,0.3)'); }
        for (let i = 0; i < 46; i++) { const a = R() * W, b = y0 + 8 + R() * (H - y0 - 10), r = 2 + (b - y0) / (H - y0) * 5; solid(x, ovalPath(a, b, r * (1 + R() * 0.5), r * 0.62), M.pick(R, [stones, shade(stones, 0.84), shade(stones, 1.3)]), 1, r * 0.24); }
        for (let i = 0; i < 60; i++) { const a = R() * W, b = y0 + 6 + R() * (H - y0); oval(x, a, b, 1.6, 1, deep, 0); }
        x.restore(); M.crest(x, edge, W, 2.2);
        for (let a = R() * 12; a < W; a += 7 + R() * 17) { const b = edge(a) + 3, s = 6 + R() * 7; for (const d of [-0.5, 0, 0.5]) { curve(x, `M${a} ${b}q${d * 3} ${-s * 0.6} ${d * s} ${-s}`, 3, INK); curve(x, `M${a} ${b}q${d * 3} ${-s * 0.6} ${d * s} ${-s}`, 1.7, d ? '#5aa83e' : '#8cc850'); } }
    }
    function signpost(x, a, b, words, left) {
        // the board's middle is at a, b; it points off the screen
        const w = 48, s = left ? -1 : 1, foot = left ? a - 26 : a + 26;
        limb(x, [[foot, b + 64], [foot, b - 20]], [7, 6], '#9a6638', 1.8);
        solid(x, polyPath([[a - s * w, b - 13], [a + s * (w - 10), b - 13], [a + s * (w + 4), b], [a + s * (w - 10), b + 13], [a - s * w, b + 13]]), grad(x, 0, b - 13, 0, b + 13, '#fff2cc', '#ecd29a'), 2, 2);
        for (const q of [-5, 5]) curve(x, `M${a - s * (w - 4)} ${b + q}q30 -2 ${s * 78} 0`, 0.8, 'rgba(150,100,40,0.35)');
        text(x, words, a - s * 3, b + 1, 16, '#c8302a', '#fff8e4', 2);
        tufts(x, foot - 12, foot + 12, b + 60, b + 68, 7, rng(a), '#3f8a30');
    }
    // the Drava between y0 and y1
    function river(x, y0, y1, R, cols, shine = 'rgba(255,255,255,0.62)', deep = 'rgba(20,60,120,0.3)') {
        x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip();
        x.fillStyle = grad(x, 0, y0, 0, y1, ...cols); x.fillRect(0, y0, W, y1 - y0);
        for (let r = 0, y = y0 + 6; y < y1; r++, y += 5 + (y - y0) * 0.085) {
            const s = 9 + (y - y0) * 0.17;
            for (let a = -R() * 60; a < W; a += s * (2.2 + R() * 4)) {
                curve(x, `M${a} ${y}q${s * 0.5} ${-s * 0.34} ${s} 0q${s * 0.5} ${s * 0.3} ${s} 0`, 1 + (y - y0) * 0.009, R() < 0.6 ? shine : deep);
            }
        }
        x.restore();
    }
    function reeds(x, a0, a1, b, n, R) {
        for (let i = 0; i < n; i++) {
            const a = a0 + R() * (a1 - a0), h = 40 + R() * 34, d = R() * 12 - 6, y = b + R() * 8;
            curve(x, `M${a} ${y}q0 ${-h * 0.6} ${d} ${-h}`, 4, INK); curve(x, `M${a} ${y}q0 ${-h * 0.6} ${d} ${-h}`, 2.3, i % 2 ? '#5a9a3c' : '#86b84c');
            leaf(x, a, y - h * 0.2, 28, 3.6, -1.57 + (i % 2 ? 0.45 : -0.45), i % 2 ? '#6cb048' : '#4c8c38', 1);
            if (i % 3 === 0) { limb(x, [[a + d, y - h + 4], [a + d * 1.1, y - h - 12]], [6, 6], '#8a5028', 1.5); line(x, [[a + d * 1.1, y - h - 14], [a + d * 1.2, y - h - 22]], 1.6, INK); }
        }
    }
    // the far bank, a row of willows over their own reflections
    function farBank(x, y, R, tone, trees) {
        solid(x, P(`M-6 ${y - 14}Q200 ${y - 24} 420 ${y - 15}T${W + 6} ${y - 18}V${y + 4}H-6Z`), tone, 1.8, 2);
        for (let a = 8, i = 0; a < W; a += 44 + R() * 30, i++) {
            if (i % 4 === 3) M.poplar(x, a, y - 8, 74 + R() * 26, R, trees); else M.lollipop(x, a, y - 8, 13 + R() * 8, R, trees, 1.4);
        }
        curve(x, `M0 ${y + 3}H${W}`, 2, INK); curve(x, `M0 ${y + 7}H${W}`, 3, 'rgba(255,255,255,0.35)');
    }

    // ---- Regica's side of the village and the tavern ---------------------------------------------
    // a window with shutters, w x h, geraniums on the sill
    function bigWindow(x, a, b, w, h, shutter = '#2f8a5a') {
        x.save(); x.translate(a, b); x.scale(w / 24, h / 23); M.win(x, 0, 0, { shutter }); x.restore();
    }
    function plankDoor(x, a, b, w, h, col = '#8a4e2c') {
        solid(x, boxPath(a - 6, b - 6, w + 12, h + 6, 3), '#d8a860', 2, 2);
        solid(x, boxPath(a, b, w, h, 2), col, 2, 2.6);
        for (let q = a + w / 5; q < a + w - 4; q += w / 5) line(x, [[q, b + 2], [q, b + h - 2]], 1.2, 'rgba(40,16,6,0.6)');
        for (const q of [b + h * 0.12, b + h * 0.8]) solid(x, boxPath(a + 3, q, w - 6, 8, 2), shade(col, 0.74), 1.4, 1.2);
        solid(x, heartPath(a + w / 2, b + h * 0.36, w * 0.13), '#e63a30', 1.5, 1.4);
        solid(x, ovalPath(a + w - 10, b + h * 0.56, 3.6, 3.6), '#f6d23c', 1.4, 1.2);
        solid(x, boxPath(a - 12, b + h - 2, w + 24, 8, 2), '#c4b8b0', 1.8, 1.6);
    }
    function beams(x, a, b, w, h, n) {
        for (let i = 0; i <= n; i++) { const q = a + i * (w - 8) / n; solid(x, boxPath(q, b, 8, h), '#8a5230', 1.4, 1.4); }
        solid(x, boxPath(a, b + h * 0.56, w, 7), '#8a5230', 1.4, 1.4);
    }
    function chilli(x, a, b, n) { for (let i = 0; i < n; i++) leaf(x, a, b + i * 5, 9, 3.2, i % 2 ? 0.9 : 2.2, '#dc2a20', 0.9); }
    function cobs(x, a, b, n) { for (let i = 0; i < n; i++) { solid(x, ovalPath(a + i * 8, b, 3.6, 8.4), i % 2 ? '#f6b42a' : '#ffd048', 1.1, 1.2); leaf(x, a + i * 8, b - 7, 7, 2.4, -1.9, '#e8dca0', 0.7); } }

    function tavern(x, R) {
        M.wall(x, 716, 232, 296, 158, '#fff2d2', R);
        solid(x, boxPath(716, 366, 296, 26), '#4a7cc0', 2, 2); for (let a = 726; a < 1010; a += 22) flower(x, a, 379, 4, a % 44 ? '#fff6e4' : '#f6c42c', '#e63a30');
        plankDoor(x, 824, 300, 60, 88);
        bigWindow(x, 746, 292, 46, 46); bigWindow(x, 918, 292, 46, 46);
        // roof, chimney and a carved gable over the door
        solid(x, boxPath(936, 96, 26, 60), '#e0ccaa', 2, 2.4); for (let i = 0; i < 5; i++) line(x, [[938, 106 + i * 10], [960, 106 + i * 10]], 1, 'rgba(120,70,40,0.6)'); solid(x, boxPath(932, 92, 34, 8, 2), '#c84a2c', 1.8, 1.4);
        M.tiles(x, polyPath([[694, 240], [748, 130], [984, 130], [1040, 240]]), 690, 130, 1040, 240, 15, R, M.ROOF);
        solid(x, boxPath(744, 125, 246, 9, 4), '#e07a4a', 1.8, 1.4);
        const g = polyPath([[776, 240], [854, 146], [932, 240]]);
        solid(x, g, grad(x, 0, 146, 0, 240, '#cc9050', '#9a5e30'), 2.4, 3.4);
        x.save(); x.clip(g); for (let i = 0; i < 17; i++) line(x, [[854, 180], [766 + i * 11, 244]], 1.3, 'rgba(70,34,12,0.6)'); x.restore();
        inked(x, 'M770 244L854 143L938 244', 4.4, '#f0bc6c', 8);
        for (let i = 0; i < 10; i++) for (const s of [-1, 1]) oval(x, 854 + s * (i + 0.5) * 7.6, 156 + (i + 0.5) * 8.8, 2.6, 2.6, '#e63a30', 0.9);
        // a grape in the gable: what the house is about
        leaf(x, 852, 190, 24, 9, -2.7, '#5cb040', 1.4); leaf(x, 856, 190, 24, 9, -0.45, '#5cb040', 1.4);
        for (const [a, b] of [[-11, 0], [0, 0], [11, 0], [-5.6, 9.6], [5.6, 9.6], [0, 19]]) { solid(x, ovalPath(854 + a, 197 + b, 6.4, 6.4), '#8a3aa8', 1.3, 1.8); oval(x, 852 + a, 195 + b, 1.6, 1.3, 'rgba(255,255,255,0.7)', 0); }
        solid(x, boxPath(694, 236, 346, 8, 2), '#c8884a', 2, 1.6);
        M.sign(x, 858, 264, 'BIRTIJA KOD CINOBERA', '#c02a22', 17);
        chilli(x, 727, 246, 7); cobs(x, 984, 256, 3);
        M.barrel(x, 992, 392, 0.62); M.barrel(x, 726, 393, 0.5);
    }
    function walnut(x, R) {
        const bark = '#8a5e3a';
        solid(x, P('M604 400Q622 384 622 340L618 268L664 268L660 340Q662 386 684 400Q664 396 654 402Q640 394 628 403Q618 396 604 400Z'), bark, 2.4, 5);
        for (const d of ['M632 390Q636 340 632 282', 'M646 388Q650 330 648 282', 'M640 350q5 12 0 22', 'M628 330q3 10 0 20']) curve(x, d, 1.6, 'rgba(50,24,10,0.55)');
        limb(x, [[640, 290], [604, 236], [566, 204]], [24, 15, 8], bark, 2.2); limb(x, [[642, 290], [688, 232], [716, 200]], [24, 15, 8], bark, 2.2); limb(x, [[642, 296], [644, 214], [636, 150]], [26, 17, 8], bark, 2.2);
        const parts = [[566, 176, 50, 46], [710, 172, 50, 46], [600, 118, 58, 52], [676, 112, 62, 52], [638, 78, 62, 44], [640, 168, 74, 54], [588, 212, 40, 28], [694, 212, 42, 28]];
        M.crown(x, parts, 760, 7.4, R, ['#1f5030', '#30742f', '#4c983a', '#7cc048', '#b0e06c'], 2.6);
        for (let i = 0; i < 26; i++) { const [a, b, rx, ry] = parts[i % 8], t = R() * TAU, d = Math.sqrt(R()) * 0.8; solid(x, ovalPath(a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry, 5, 5.6), '#9ccc50', 1.3, 1.6); }
    }
    function stump(x, a, top, w, h) {
        solid(x, P(`M${a - w} ${top}Q${a - w + 2} ${top + h * 0.7} ${a - w - 6} ${top + h}H${a + w + 6}Q${a + w - 2} ${top + h * 0.7} ${a + w} ${top}Z`), '#9a6a40', 2, 2.6);
        for (const d of [-0.5, 0, 0.5]) curve(x, `M${a + w * d} ${top + 8}q2 ${h * 0.4} -2 ${h * 0.7}`, 1.2, 'rgba(60,30,10,0.55)');
        solid(x, ovalPath(a, top, w, w * 0.3), '#ecc68c', 2, 1.4); for (const k of [0.64, 0.32]) oval(x, a, top, w * k, w * 0.3 * k, null, 1, 'rgba(140,86,40,0.8)');
    }

    // ================================================================================ indoors
    // boards of slightly different browns
    function boards(x, a, b, w, h, step, R, cols) {
        for (let q = b; q < b + h; q += step) for (let p = a - R() * 160; p < a + w;) {
            const l = 150 + R() * 170, c = M.pick(R, cols), y1 = Math.min(step, b + h - q);
            x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
            solid(x, boxPath(p, q, l, y1), c, 1.3, 1.6, 0.2, 0.2);
            for (let i = 0; i < 3; i++) curve(x, `M${p + 8} ${q + y1 * (0.25 + i * 0.25)}q${l * 0.4} ${R() * 5 - 2.5} ${l - 18} 0`, 0.8, 'rgba(60,26,8,0.3)');
            x.restore(); p += l;
        }
    }
    // a floor of boards running away from us, between y and the bottom of the scene
    function floor(x, y, R, near, far, cols) {
        x.save(); x.beginPath(); x.rect(0, y, W, H - y); x.clip();
        for (let i = -14; i < 14; i++) {
            const p = polyPath([[512 + i * far, y], [512 + (i + 1) * far, y], [512 + (i + 1) * near, H], [512 + i * near, H]]), c = M.pick(R, cols);
            solid(x, p, c, 1.4, 1.4, 0.16, 0.16);
            x.save(); x.clip(p);
            for (let k = 0; k < 4; k++) { const t = 0.2 + k * 0.2; line(x, [[512 + (i + t) * far, y], [512 + (i + t) * near, H]], 0.9, 'rgba(60,26,8,0.25)'); }
            const s = R(), yy = mix(y, H, 0.15 + s * 0.8); line(x, [[0, yy], [W, yy]], 1.5, 'rgba(50,20,6,0.7)');
            for (const t of [0.2, 0.8]) { const u = (yy - y) / (H - y), q = 512 + (i + t) * mix(far, near, u); oval(x, q, yy + 5, 1.5, 1.1, '#3a1c0c', 0); }
            x.restore();
        }
        x.fillStyle = grad(x, 0, y, 0, y + 44, 'rgba(40,14,20,0.4)', 'rgba(40,14,20,0)'); x.fillRect(0, y, W, 44);
        x.restore();
    }
    function bottle(x, a, b, h, col, kind) {
        const w = kind ? 7.4 : 6;
        solid(x, P(`M${a - w} ${b}V${b - h * 0.56}Q${a - w} ${b - h * 0.7} ${a - 2.6} ${b - h * 0.76}V${b - h}H${a + 2.6}V${b - h * 0.76}Q${a + w} ${b - h * 0.7} ${a + w} ${b - h * 0.56}V${b}Z`), col, 1.5, 1.8);
        solid(x, boxPath(a - 3, b - h - 4, 6, 6, 1), '#c89a5a', 1.1, 0.8);
        paint(x, boxPath(a - w + 1, b - h * 0.46, w * 2 - 2, h * 0.26, 1), '#fff4d8', 0.8); if (kind) oval(x, a, b - h * 0.33, 2, 2, '#d62a30', 0); else line(x, [[a - 3, b - h * 0.33], [a + 3, b - h * 0.33]], 1, '#3a62b8');
        line(x, [[a - w + 2.2, b - h * 0.54], [a - w + 2.2, b - 4]], 1.4, 'rgba(255,255,255,0.6)');
    }
    function garland(x, f, a0, a1, step) {
        for (let a = a0, i = 0; a <= a1; a += step, i++) {
            const b = f(a); curve(x, `M${a} ${b}Q${a + step / 2} ${b + 8} ${a + step} ${f(a + step)}`, 2, '#4a9a3c');
            for (const s of [-1, 1]) leaf(x, a + step * 0.5, b + 4, 9, 3.2, s * 0.8 + (s < 0 ? 0 : 1.6), '#6cbc48', 0.8);
            flower(x, a, b, 7.4, ['#e63a30', '#2f68c8', '#f2b62a'][i % 3], i % 3 === 2 ? '#e63a30' : '#ffe070', i % 2 ? 5 : 6);
        }
    }
    function frame(x, a, b, w, h) {
        solid(x, boxPath(a, b, w, h, 3), grad(x, a, b, a + w, b + h, '#ffe07a', '#c88a24', '#f0c040'), 2.4, 2.6);
        for (const [p, q] of [[a + 5, b + 5], [a + w - 5, b + 5], [a + 5, b + h - 5], [a + w - 5, b + h - 5]]) oval(x, p, q, 3, 3, '#e63a30', 1);
    }

    // ================================================================================ the rooms
    const DAY = ['#4a9ae0', '#94ccf0', '#f2f2dc'];
    const ROOMS = {
        birtija: {
            land(x) {
                const R = rng(5);
                x.fillStyle = grad(x, 0, 0, 0, 310, '#e8c88a', '#fff0cc', '#f4dcaa'); x.fillRect(0, 0, W, 310);
                for (let i = 0; i < 160; i++) { const a = R() * W, b = 50 + R() * 250; curve(x, `M${a} ${b}q14 ${R() * 6 - 3} 28 0`, 2, i % 2 ? 'rgba(190,130,60,0.12)' : 'rgba(255,255,255,0.25)'); }
                // ceiling and beams
                boards(x, 0, 0, W, 40, 20, R, ['#7a4a2a', '#6e4024', '#845030']);
                for (let i = 0; i < 8; i++) { solid(x, P(`M${i * 140 - 14} -4H${i * 140 + 24}L${i * 140 + 20} 52Q${i * 140 + 5} 60 ${i * 140 - 10} 52Z`), '#8a5230', 2.2, 3); flower(x, i * 140 + 5, 36, 7, '#e63a30'); }
                x.fillStyle = grad(x, 0, 40, 0, 76, 'rgba(60,20,10,0.4)', 'rgba(60,20,10,0)'); x.fillRect(0, 40, W, 36);
                garland(x, a => 74 + Math.sin(a / 40) * 3, 14, 1010, 37);
                // the wainscot
                for (let a = -4; a < W; a += 34) { solid(x, boxPath(a, 304, 34, 80), M.pick(R, WOOD), 1.5, 2.2); solid(x, heartPath(a + 17, 336, 5), '#8a4e2a', 1, 1); }
                solid(x, boxPath(-6, 296, W + 12, 13, 3), '#d8985a', 2, 2); solid(x, boxPath(-6, 370, W + 12, 14, 2), '#8a5230', 2, 2);
                floor(x, 382, R, 150, 62, ['#c88a50', '#b87a44', '#d0965a', '#c08048']);
                // shelves behind the bar
                solid(x, boxPath(44, 92, 312, 204, 4), '#8a5230', 2.4, 4); solid(x, boxPath(54, 102, 292, 188, 2), '#5a3020', 2, 3, 0.4, 0.1);
                solid(x, P('M40 98Q200 70 360 98L356 106H44Z'), '#c8884a', 2.2, 2.4); for (const a of [120, 200, 280]) flower(x, a, 92, 7, a === 200 ? '#f2b62a' : '#e63a30');
                const cols = ['#3a9a4a', '#c8302a', '#f0c850', '#7a4a2a', '#6ab0e0', '#e8f0e0', '#8a3a9a'];
                for (const [i, y] of [160, 222, 284].entries()) {
                    for (let a = 68, k = 0; a < 338; a += 17 + R() * 3, k++) bottle(x, a, y, 34 + R() * 12, cols[(k * 3 + i * 2 + (R() < 0.3 ? 1 : 0)) % 7], k % 2);
                    solid(x, boxPath(50, y, 300, 9, 1), '#c8884a', 1.8, 1.8);
                }
                // the demijohn in its basket
                solid(x, ovalPath(381, 256, 33, 40), 'rgba(170,214,150,0.95)', 2.2, 5); solid(x, boxPath(371, 204, 20, 18, 3), 'rgba(190,226,170,0.95)', 2, 2); solid(x, boxPath(373, 196, 16, 11, 2), '#c89a5a', 1.6, 1.4);
                const b = P('M348 262Q381 274 414 262Q414 296 398 300H364Q348 296 348 262Z'); solid(x, b, '#d8a050', 2, 2.4); x.save(); x.clip(b); for (let r = 0; r < 5; r++) for (let q = 346; q < 418; q += 10) curve(x, `M${q + (r % 2) * 5} ${268 + r * 8}q5 -5 10 0`, 1.6, 'rgba(110,60,20,0.75)'); x.restore();
                curve(x, 'M360 236Q364 226 372 224', 3, 'rgba(255,255,255,0.8)'); solid(x, boxPath(353, 238, 56, 20, 2), '#fff4d8', 1.5, 1.2); text(x, 'ŠLJIVA', 381, 249, 12.5, '#5a2a8a', null);
                // the window: the walnut tree outside, and Đuka under it
                solid(x, boxPath(424, 104, 162, 142, 3), '#c8884a', 2.4, 3); const w = boxPath(434, 114, 142, 122);
                paint(x, w, grad(x, 0, 114, 0, 200, '#6ab4ec', '#d8f0f4'), 2); x.save(); x.clip(w);
                M.patchwork(x, M.ridge(186, [[4, 30]]), 600, 240, CROPS, rng(4), 5); meadow(x, 206, 240, rng(3)); M.crown(x, [[480, 166, 25, 22], [464, 178, 18, 15], [498, 178, 18, 15]], 90, 4, R); limb(x, [[481, 218], [481, 190]], [8, 7], '#8a5e3a', 1.5);
                solid(x, P('M494 222Q495 208 501 208Q507 208 508 222Z'), '#fdf4dc', 1.1, 1); solid(x, ovalPath(500, 204, 4, 4.4), '#f0b482', 1, 0.8); solid(x, P('M491 201Q500 197 509 201Q505 198 504 194H496Q495 198 491 201Z'), '#f0cc60', 1, 0.8);
                x.fillStyle = 'rgba(255,255,255,0.22)'; x.fill(polyPath([[440, 114], [474, 114], [440, 170]])); x.restore();
                solid(x, boxPath(501, 112, 8, 126), '#c8884a', 1.6, 1.6); solid(x, boxPath(432, 170, 146, 7), '#c8884a', 1.6, 1.6);
                for (const s of [-1, 1]) {
                    x.save(); x.translate(505, 0); x.scale(s, 1);
                    const c = P('M8 98H92Q96 180 88 252Q70 256 58 248Q66 190 40 142Q24 116 8 112Z'); solid(x, c, '#e03a32', 2.2, 4);
                    x.save(); x.clip(c); for (const d of ['M30 98Q62 140 72 250', 'M56 98Q82 150 82 250', 'M76 98Q92 160 90 250']) curve(x, d, 1.6, 'rgba(110,10,20,0.5)'); for (let i = 0; i < 16; i++) oval(x, 16 + R() * 76, 102 + R() * 146, 2.6, 2.6, '#fff6e4', 0); x.restore();
                    solid(x, boxPath(56, 200, 34, 8, 4), '#f6c42c', 1.6, 1.4); x.restore();
                }
                solid(x, boxPath(400, 92, 210, 8, 4), '#c8884a', 1.8, 1.6); for (const a of [398, 612]) solid(x, ovalPath(a, 96, 7, 7), '#f6c42c', 1.8, 1.6);
                // a hook for the chicken
                inked(x, 'M616 116v8q0 6 -6 6', 2.6, '#a0a8b8', 5);
                // the tamburica
                line(x, [[680, 92], [680, 106]], 2, INK); solid(x, boxPath(674, 104, 12, 72, 3), '#6a3a20', 1.8, 1.8); solid(x, P('M671 90H689L691 106H669Z'), '#8a4e2a', 1.8, 1.6); for (const s of [-1, 1]) for (const y of [94, 101]) oval(x, 680 + s * 13, y, 2.6, 2.2, '#f6d23c', 1);
                solid(x, P('M680 158Q700 160 706 186Q716 222 680 236Q644 222 654 186Q660 160 680 158Z'), grad(x, 650, 0, 710, 0, '#f0b050', '#c8742c'), 2.2, 4); oval(x, 680, 194, 10, 10, '#3a1c10', 1.8); oval(x, 680, 194, 13, 13, null, 1.4, '#fff0c0'); solid(x, boxPath(668, 218, 24, 5, 1), '#5a2e18', 1.2, 1);
                for (let i = 0; i < 4; i++) line(x, [[677 + i * 2, 106], [676 + i * 2.6, 220]], 0.8, '#fff8e8'); flower(x, 662, 214, 5, '#e63a30'); flower(x, 698, 214, 5, '#e63a30');
                // the Drava in a gilt frame, willows a little too big
                frame(x, 752, 112, 126, 96); const f = boxPath(764, 124, 102, 72); paint(x, f, grad(x, 0, 124, 0, 170, '#7ab8ec', '#f6ecd0'), 2); x.save(); x.clip(f); river(x, 166, 198, rng(2), ['#7ac0e0', '#3a7ab8']); M.willow(x, 792, 184, 56, rng(4)); M.willow(x, 838, 180, 46, rng(6)); x.restore(); paint(x, f, null, 2);
                // garlic, paprika, and the year on the wall
                for (let i = 0; i < 6; i++) solid(x, ovalPath(728 + (i % 2) * 9 - 4, 116 + i * 10, 6, 5.6), '#fff4e4', 1.3, 1.6); line(x, [[728, 96], [728, 112]], 2, '#8a6a3a'); chilli(x, 896, 108, 16);
                solid(x, boxPath(784, 226, 54, 58, 2), '#fffaf0', 1.8, 1.6); solid(x, boxPath(784, 226, 54, 20, 2), '#d62a30', 1.6, 1.2); text(x, '1974', 811, 237, 13, '#fff6dc', null); text(x, '29', 811, 266, 24, '#2a1a14', null);
                // the doorway and the village in the sun
                solid(x, polyPath([[922, 134], [1016, 108], [1016, 400], [922, 390]]), '#c8884a', 2.6, 4); const d = polyPath([[934, 146], [1006, 126], [1006, 392], [934, 384]]); paint(x, d, grad(x, 0, 126, 0, 270, '#6ab4ec', '#e8f6f0'), 2.2);
                x.save(); x.clip(d); M.patchwork(x, M.ridge(256, [[5, 40]]), W, 330, CROPS, rng(9), 6); M.house(x, 958, 316, 0.52, rng(4)); x.fillStyle = grad(x, 0, 312, 0, 392, '#8cc850', '#dcb878', '#c89a5a'); x.fillRect(930, 314, 90, 80); M.crest(x, () => 314, W, 1.6); daisies(x, 936, 1004, 322, 340, 9, R); x.restore();
                solid(x, polyPath([[1006, 126], [1030, 120], [1030, 404], [1006, 392]]), '#8a4e2c', 2.2, 2.4);
                x.save(); x.globalCompositeOperation = 'soft-light'; x.fillStyle = grad(x, 940, 0, 700, 0, 'rgba(255,240,180,0.9)', 'rgba(255,240,180,0)'); x.fill(polyPath([[934, 388], [1010, 396], [900, 544], [640, 544]])); x.restore();
                // stools for Dudek and Lojzek
                for (const a of [557, 921]) { for (const [s, t] of [[-1, 20], [1, 20], [-0.4, 11], [0.4, 11]]) limb(x, [[a + s * 13, 416], [a + s * t, 452]], [6, 5], '#8a5230', 1.6); solid(x, boxPath(a - 23, 409, 46, 9, 4), '#c8884a', 2, 1.8); }
                // the lamp, off its flame
                curve(x, 'M512 50V78', 3.4, INK); solid(x, P('M500 76H524L544 104Q512 112 480 104Z'), '#3a8a5a', 2.2, 3); curve(x, 'M482 103Q512 111 542 103', 2, '#f6d23c'); solid(x, ovalPath(512, 110, 10, 8), '#fff4b0', 1.8, 1.4);
            },
        },
        selo: {
            sky(x) { heaven(x, 240, rng(2), ...DAY); },
            land(x) {
                const R = rng(11);
                hills(x, 208, 330, R, { trees: [[330, 9], [352, 7], [470, 10], [492, 8], [540, 7], [706, 9]], sights: [['cottage', 402, 0.8], ['chapel', 440, 0.8], ['cottage', 520, 0.7]] });
                meadow(x, 292, 420, R);
                M.poplar(x, 214, 330, 150, R); M.poplar(x, 238, 334, 118, R); M.poplar(x, 548, 330, 110, R);
                M.house(x, 250, 352, 0.86, R, { stork: true, shutter: '#3a72c0', plinth: '#c87a3a' });
                M.fruitTree(x, 512, 356, 40, R);
                // the chapel stands with its nave to the left
                x.save(); x.translate(187, 0); x.scale(-1, 1); M.church(x, 0, 385, 1, rng(6)); x.restore();
                tavern(x, R); walnut(x, R);
                M.well(x, 355, 412, 1.5);
                for (const [a, b, w] of [[196, 362, 92], [566, 352, 44], [690, 356, 22]]) { x.save(); x.translate(a, b); M.wattle(x, w); x.restore(); }
                daisies(x, 200, 300, 370, 396, 12, R); daisies(x, 430, 590, 362, 392, 20, R);
                earth(x, M.ridge(400, [[3, 60], [2, 23]]), R, ['#e8c890', '#d8ae70', '#c4925a']);
                stump(x, 660, 390, 22, 32);
                signpost(x, 50, 352, 'Regica', true); signpost(x, 974, 414, 'Polje', false);
            },
        },
        kapelica: {
            land(x) {
                const R = rng(3);
                x.fillStyle = grad(x, 0, 60, 0, 400, '#fff8e4', '#f8e6c0'); x.fillRect(0, 0, W, H);
                // side walls and the painted vault
                solid(x, polyPath([[-10, 76], [130, 122], [130, 402], [-10, 476]]), grad(x, 0, 0, 130, 0, '#e0c898', '#f4e0b4'), 2.2, 3); solid(x, polyPath([[W + 10, 76], [894, 122], [894, 402], [W + 10, 476]]), grad(x, 894, 0, W, 0, '#f4e0b4', '#e0c898'), 2.2, 3);
                const v = P('M-10 -10H1034V80L894 122Q512 60 130 122L-10 80Z'); solid(x, v, grad(x, 0, 0, 0, 120, '#1c3a82', '#3a6ac8'), 2.6, 4);
                x.save(); x.clip(v);
                for (let i = 0; i < 64; i++) { const a = R() * W, b = R() * 108, r = 4 + R() * 5; solid(x, starPath(a, b, r, 5, 0.45, R()), '#ffdc50', 1, 0.8); }
                for (const [a, b] of [[-10, 130], [256, 300], [512, 512], [768, 724], [1034, 894]]) { inked(x, `M${a} -10L${b} 122`, 8.6, '#f4d088', 13); curve(x, `M${a} -10L${b} 122`, 1.6, '#d62a30'); }
                x.restore(); inked(x, 'M130 122Q512 60 894 122', 7, '#f0bc5a', 11);
                garland(x, a => 133 - Math.sin((a - 130) / 764 * Math.PI) * 32, 166, 836, 48);
                // tiles underfoot
                x.save(); x.clip(polyPath([[130, 400], [894, 400], [W + 10, 470], [W + 10, H], [-10, H], [-10, 470]])); x.fillStyle = '#c86a40'; x.fillRect(0, 398, W, 150);
                const rows = [400, 414, 432, 455, 484, 520, 566];
                for (let r = 0; r < 6; r++) for (let i = -12; i < 12; i++) { const q = (k, y) => 512 + k * (46 + (y - 400) * 0.62); paint(x, polyPath([[q(i, rows[r]), rows[r]], [q(i + 1, rows[r]), rows[r]], [q(i + 1, rows[r + 1]), rows[r + 1]], [q(i, rows[r + 1]), rows[r + 1]]]), (r + i) & 1 ? M.pick(R, ['#d87a4c', '#cc6c42', '#e08656']) : M.pick(R, ['#fbe8c4', '#f2dab0']), 1.4, 'rgba(90,36,20,0.75)'); }
                x.fillStyle = grad(x, 0, 400, 0, 446, 'rgba(60,20,40,0.35)', 'rgba(60,20,40,0)'); x.fillRect(0, 398, W, 50); x.restore();
                curve(x, 'M-10 474L130 400H894L1034 474', 2.6, INK);
                solid(x, boxPath(130, 386, 764, 15), '#c89a5a', 1.8, 1.8);
                // a red carpet up to the altar
                const k = polyPath([[454, 402], [570, 402], [660, H + 4], [364, H + 4]]); solid(x, k, '#c8282c', 2, 3); for (const s of [-1, 1]) line(x, [[512 + s * 50, 402], [512 + s * 128, H + 4]], 3, '#ffd84a'); for (let i = 0; i < 4; i++) { const y = 420 + i * i * 11 + i * 6; flower(x, 512, y, 7 + i * 2.6, '#ffd84a', '#fff6e4', 6); }
                // the altar: gilt columns, the Virgin between them, a cloth sewn by Regica
                solid(x, P('M414 306V176Q512 96 610 176V306Z'), '#2f68b0', 2.4, 4); solid(x, P('M404 182Q420 128 512 118Q604 128 620 182Q606 178 596 184Q560 140 512 140Q464 140 428 184Q418 178 404 182Z'), '#ffce48', 2.2, 3); solid(x, starPath(512, 126, 11, 8, 0.5), '#fff6c0', 1.6, 1.2);
                for (const s of [-1, 1]) { const a = 512 + s * 82; solid(x, boxPath(a - 10, 190, 20, 104, 3), grad(x, a - 10, 0, a + 10, 0, '#fff0a8', '#f0b838', '#b87820'), 2, 2); for (let i = 0; i < 6; i++) curve(x, `M${a - 10} ${206 + i * 16}Q${a} ${200 + i * 16} ${a + 10} ${194 + i * 16}`, 2, '#c8302a'); solid(x, boxPath(a - 14, 180, 28, 12, 3), '#ffce48', 1.8, 1.6); solid(x, boxPath(a - 14, 288, 28, 12, 3), '#ffce48', 1.8, 1.6); }
                frame(x, 462, 146, 100, 144); const f = P('M474 282V178Q512 146 550 178V282Z'); paint(x, f, grad(x, 0, 150, 0, 282, '#5aa0e8', '#cfe8f0'), 2); x.save(); x.clip(f);
                for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; line(x, [[512 + Math.cos(t) * 24, 194 + Math.sin(t) * 24], [512 + Math.cos(t) * 60, 194 + Math.sin(t) * 60]], 3, 'rgba(255,236,150,0.8)'); }
                solid(x, ovalPath(512, 194, 24, 25), '#ffd84a', 1.8, 2); solid(x, P('M512 172Q534 174 534 200Q548 246 552 290H472Q476 246 490 200Q490 174 512 172Z'), '#2f5cb8', 2, 3); solid(x, P('M498 214Q512 224 526 214Q532 250 530 290H494Q492 250 498 214Z'), '#e0383a', 1.6, 2); solid(x, ovalPath(512, 198, 12, 14), '#fbcaa0', 1.6, 1.8);
                for (const s of [-1, 1]) { curve(x, `M${512 + s * 7.6} 197q${-s * 2.6} 2.6 ${-s * 5.2} 0`, 1.4, INK); oval(x, 512 + s * 7, 202, 2.6, 2, 'rgba(230,80,70,0.55)', 0); } curve(x, 'M509 206Q512 208 515 206', 1.4, '#c8302a'); limb(x, [[500, 240], [512, 246]], [5, 4], '#fbcaa0', 1); limb(x, [[524, 240], [512, 246]], [5, 4], '#fbcaa0', 1); solid(x, heartPath(512, 230, 5), '#ffd84a', 1.1, 0.8); for (let i = 0; i < 5; i++) solid(x, starPath(496 + i * 8, 176 - Math.sin(i / 4 * Math.PI) * 7, 3), '#fff6c0', 0.8, 0.5); x.restore(); paint(x, f, null, 2);
                solid(x, boxPath(388, 296, 248, 14, 3), '#e8d0a0', 2.2, 2); solid(x, boxPath(400, 308, 224, 94), '#fff2d8', 2.2, 3);
                const c = P(`M396 306H628V356${[...Array(8)].map(() => 'q-14.5 16 -29 0').join('')}Z`); solid(x, c, '#fffdf4', 1.8, 2); for (let i = 0; i < 8; i++) flower(x, 411 + i * 29, 340, 8, i % 2 ? '#2f68c8' : '#e0302c'); line(x, [[398, 318], [626, 318]], 2.4, '#e0302c'); line(x, [[398, 323], [626, 323]], 1.2, '#e0302c');
                for (const a of [452, 512, 572]) { solid(x, heartPath(a, 383, 9), '#e0302c', 1.6, 1.4); }
                for (const a of [424, 600]) { solid(x, P(`M${a - 12} 297L${a - 5} 288V282H${a + 5}V288L${a + 12} 297Z`), '#f6c42c', 1.6, 1.4); solid(x, boxPath(a - 5, 246, 10, 38, 2), '#fffaf0', 1.6, 1.6); }
                for (const [a, cs] of [[446, ['#e63a30', '#fff6e4']], [578, ['#f6b42a', '#f08ab0']]]) { solid(x, P(`M${a - 8} 297L${a - 10} 280H${a + 10}L${a + 8} 297Z`), '#4a86d0', 1.6, 1.6); for (const [p, q, i] of [[-8, 272, 0], [8, 272, 0], [0, 264, 1], [0, 276, 1]]) { leaf(x, a + p, q + 4, 9, 3, p < 0 ? 2.8 : 0.3, '#5cac3e', 0.8); flower(x, a + p, q, 6.4, cs[i]); } }
                // the stained window, seen askew, and the colours it throws on the wall
                solid(x, P('M922 326V190Q950 128 996 152V340Z'), '#e8c480', 2.4, 3); const g = P('M930 318V192Q954 140 988 160V328Z'); paint(x, g, '#5aa0f0', 2); x.save(); x.clip(g); const glass = ['#e63a30', '#f6c42c', '#48a848', '#5aa0f0', '#b04ab0', '#fff0b0'];
                for (let r = 0; r < 8; r++) for (let i = 0; i < 3; i++) paint(x, polyPath([[928 + i * 21, 150 + r * 23 - i * 5], [949 + i * 21, 145 + r * 23 - i * 5], [949 + i * 21, 168 + r * 23 - i * 5], [928 + i * 21, 173 + r * 23 - i * 5]]), glass[(r * 2 + i * 3) % 6], 2); solid(x, ovalPath(959, 220, 15, 19), '#ffdc50', 2, 2); solid(x, heartPath(959, 218, 9), '#e63a30', 1.6, 1.4); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fill(polyPath([[930, 150], [952, 140], [936, 318], [930, 318]])); x.restore(); paint(x, g, null, 2.2);
                // a banner from the last procession
                limb(x, [[716, 400], [716, 158]], [6, 5], '#c89030', 1.8); solid(x, ovalPath(716, 154, 6, 6), '#ffd84a', 1.6, 1.4); solid(x, boxPath(674, 172, 84, 6, 3), '#ffce48', 1.6, 1.4);
                solid(x, P('M680 177H752V286L734 272L716 290L698 272L680 286Z'), '#c8282c', 2, 2.6); curve(x, 'M686 183H746V270L734 262L716 279L698 262L686 270Z', 1.8, '#ffd84a'); solid(x, heartPath(716, 222, 17), '#ffd84a', 1.8, 2.2); for (const [a, b] of [[698, 196], [734, 196], [698, 250], [734, 250]]) flower(x, a, b, 6, '#fff6e4');
                // the door, open to the sunlight
                solid(x, polyPath([[14, 214], [108, 178], [108, 424], [14, 470]]), '#c89a5a', 2.6, 3); const d = polyPath([[26, 226], [98, 196], [98, 420], [26, 456]]); paint(x, d, grad(x, 0, 200, 0, 350, '#7ac0f0', '#f0f8ea'), 2.2); x.save(); x.clip(d); M.patchwork(x, M.ridge(320, [[4, 20]]), 120, 380, CROPS, rng(6), 6); x.fillStyle = grad(x, 0, 360, 0, 450, '#8cc850', '#dcb878'); x.fillRect(20, 366, 90, 100); M.crest(x, () => 366, 120, 1.6); M.lollipop(x, 50, 368, 17, R); x.restore(); paint(x, d, null, 2.2);
                // the poor box and the candle stand
                solid(x, boxPath(784, 398, 52, 6), '#6a3a20', 1.8, 1.4); solid(x, boxPath(780, 332, 60, 68, 3), '#a8683a', 2.2, 3); solid(x, P('M774 334L784 322H836L846 334Z'), '#c8884a', 2, 1.8); solid(x, boxPath(798, 325, 24, 4, 1), INK, 0, 0); solid(x, boxPath(785, 344, 50, 20, 2), '#fff4d8', 1.6, 1.2); text(x, 'MILODAR', 810, 355, 9.6, '#a81c1c', null); solid(x, boxPath(803, 374, 14, 12, 2), '#f0b830', 1.6, 1.4); curve(x, 'M806 374v-4q4 -5 8 0v4', 2.4, INK);
                limb(x, [[252, 398], [252, 350]], [7, 6], '#c89030', 1.8); solid(x, P('M232 402Q252 388 272 402Z'), '#e0a838', 2, 1.8); solid(x, P('M196 340H308L300 354H204Z'), '#f0b838', 2, 2);
                for (let i = 0; i < 5; i++) { const h = 14 + (i * 7) % 11; solid(x, boxPath(212 + i * 18, 340 - h, 8, h, 1.6), '#fffaf0', 1.4, 1.2); }
            },
        },
        dvoriste: {
            sky(x) { heaven(x, 230, rng(7), ...DAY); },
            land(x) {
                const R = rng(17);
                hills(x, 206, 330, R, { trees: [[16, 9], [560, 10], [582, 8], [984, 9]], sights: [['chapel', 548, 0.75], ['cottage', 1000, 0.7]] });
                meadow(x, 270, 436, R); M.fruitTree(x, 566, 344, 56, R); M.poplar(x, 22, 330, 130, R); M.poplar(x, 1004, 324, 120, R);
                // Regica's house: white walls, beams, reed thatch, and the window where the pie cools
                M.wall(x, 70, 232, 440, 178, '#fffaf0', R); beams(x, 70, 236, 440, 160, 5); solid(x, boxPath(66, 386, 448, 24), '#4a7cc0', 2, 2); for (let a = 80; a < 510; a += 26) flower(x, a, 398, 4.4, a % 52 ? '#fff6e4' : '#f6c42c', '#e63a30');
                plankDoor(x, 124, 300, 74, 106, '#2f7a5a'); solid(x, P('M112 292Q161 268 210 292L204 298H118Z'), '#c8884a', 2, 1.8);
                bigWindow(x, 444, 288, 38, 40);
                solid(x, boxPath(288, 238, 134, 92, 3), '#c8884a', 2.2, 2.4); const w = boxPath(299, 249, 112, 78); paint(x, w, grad(x, 0, 249, 0, 327, '#7a5038', '#a8744a'), 2); x.save(); x.clip(w);
                solid(x, boxPath(306, 262, 22, 26, 1), '#f0b838', 1.4, 1.2); solid(x, boxPath(310, 266, 14, 18), '#9ccce8', 1, 0.8); solid(x, ovalPath(317, 274, 4, 5), '#f6bd90', 0.9, 0.6); solid(x, P('M311 271Q317 267 323 271L321 266H313Z'), '#5a7a3a', 0.8, 0.5);
                solid(x, boxPath(372, 286, 46, 44, 2), '#4a4454', 1.6, 2); solid(x, P('M380 286Q378 270 386 268H402Q410 270 408 286Z'), '#d8503a', 1.5, 1.8); curve(x, 'M384 268Q394 260 404 268', 2, INK); solid(x, boxPath(300, 306, 66, 8, 1), '#c8884a', 1.4, 1.2); solid(x, P('M338 306Q336 294 344 294H356Q362 296 360 306Z'), '#fffaf0', 1.3, 1.2); for (const [a, b] of [[336, 256], [346, 256], [356, 256]]) { line(x, [[a, 250], [a, b + 6]], 2, '#e0e4ea'); solid(x, ovalPath(a, b + 10, 4, 5), '#c8ccd8', 1.1, 0.8); } x.restore(); paint(x, w, null, 2);
                for (const s of [-1, 1]) { x.save(); x.translate(355, 0); x.scale(s, 1); const c = P('M20 244H62Q66 290 60 330Q50 332 44 326Q50 284 20 252Z'); solid(x, c, '#e03a32', 1.8, 2.6); x.save(); x.clip(c); for (let i = 0; i < 9; i++) oval(x, 28 + R() * 34, 248 + R() * 78, 2.2, 2.2, '#fff6e4', 0); x.restore(); solid(x, boxPath(68, 240, 24, 88, 2), '#2f8a5a', 1.8, 1.8); for (let i = 0; i < 7; i++) line(x, [[71, 250 + i * 11], [89, 250 + i * 11]], 1.4, 'rgba(10,40,24,0.6)'); solid(x, heartPath(80, 262, 5), '#fff6dc', 1, 0.6); x.restore(); }
                solid(x, boxPath(282, 326, 146, 12, 2), '#e0a860', 2, 2);
                const roof = P('M38 246Q74 150 122 88Q290 78 458 88Q506 150 542 246Q290 232 38 246Z'); solid(x, roof, grad(x, 0, 84, 0, 246, '#f6d47c', '#d8a850', '#a8742c'), 2.6, 5); x.save(); x.clip(roof);
                for (let i = 0; i < 520; i++) { const a = 40 + R() * 500, b = 84 + R() * 158, l = 14 + R() * 12; line(x, [[a, b], [a + (a - 290) * 0.035, b + l]], 1.3, M.pick(R, ['#8a5a20', '#ffeab0', '#c08a34', '#e8bc5c'])); } for (const y of [140, 192]) { curve(x, `M30 ${y}Q290 ${y - 12} 550 ${y}`, 3.4, 'rgba(110,66,20,0.6)'); } x.restore(); paint(x, roof, null, 2.6);
                solid(x, P('M112 92Q290 70 468 92L462 104Q290 84 118 104Z'), '#c89038', 2.2, 2); for (let a = 130; a < 460; a += 22) line(x, [[a, 80], [a + 13, 102]], 2.2, '#7a4a1c');
                solid(x, boxPath(388, 44, 30, 50), '#e8d4b4', 2.2, 2.6); solid(x, boxPath(383, 38, 40, 9, 2), '#c84a2c', 2, 1.6); cobs(x, 226, 256, 7); chilli(x, 216, 246, 8); chilli(x, 434, 246, 7);
                // the barn
                for (let a = 620, i = 0; a < 960; a += 24.3, i++) solid(x, boxPath(a, 196, 24.3, 216), M.pick(R, ['#b8703c', '#a86434', '#c47c46', '#b06a38']), 1.4, 2); paint(x, boxPath(620, 196, 340, 216), null, 2.4);
                for (const [a, b] of [[640, 260], [690, 300], [900, 250], [930, 330], [650, 350], [884, 370]]) oval(x, a, b, 3, 4.4, 'rgba(70,30,12,0.7)', 0); solid(x, boxPath(612, 404, 356, 10, 2), '#a89c98', 2, 1.6);
                M.tiles(x, polyPath([[594, 212], [676, 92], [904, 92], [986, 212]]), 590, 92, 990, 212, 16, R, ['#a8503a', '#b85c40', '#984632', '#c46a48']); solid(x, boxPath(672, 86, 236, 10, 4), '#d87a50', 1.8, 1.6);
                const g = P('M738 212V160L790 112L842 160V212Z'); solid(x, g, '#c47c46', 2.2, 3); for (let a = 750; a < 840; a += 12) line(x, [[a, 158], [a, 210]], 1.1, 'rgba(70,30,12,0.5)'); inked(x, 'M732 166L790 108L848 166', 4, '#e8b464', 7); solid(x, boxPath(764, 162, 52, 40, 2), '#3a1c14', 2, 1.4); solid(x, P('M766 200Q770 176 790 178Q812 174 814 200Z'), '#f0c850', 1.8, 2); for (let i = 0; i < 16; i++) { const a = 770 + R() * 40; line(x, [[a, 184 + R() * 12], [a + R() * 8 - 4, 192 + R() * 16]], 1.4, i % 2 ? '#b88424' : '#fff0b0'); }
                solid(x, boxPath(704, 248, 168, 164), '#6a3a20', 2.4, 2.6); for (const a of [648, 912]) { x.beginPath(); x.arc(a, 300, 13, 0.6, Math.PI - 0.6, true); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#a8b0c0'; x.stroke(); }
                x.save(); x.translate(0, 372); M.wattle(x, 58); x.restore(); x.save(); x.translate(966, 372); M.wattle(x, 58); x.restore(); daisies(x, 8, 60, 396, 414, 8, R); daisies(x, 966, 1020, 396, 414, 8, R);
                earth(x, M.ridge(420, [[3, 55], [2, 21]]), R, ['#e4bf84', '#d2a468', '#bc8850']);
                // the laundry poles and Garo's kennel
                for (const a of [538, 612]) limb(x, [[a, 418], [a, 256]], [6, 5], '#9a6638', 1.7); curve(x, 'M538 260Q575 268 612 260', 1.8, INK);
                solid(x, P('M464 442V396L508 366L552 396V442Z'), '#c8743c', 2.4, 3.4); for (const y of [408, 422]) line(x, [[466, y], [550, y]], 1.3, 'rgba(70,30,12,0.55)'); solid(x, P('M452 402L508 356L564 402L558 410L508 370L458 410Z'), '#c8402c', 2.2, 2.4); solid(x, P('M488 442V416Q508 396 528 416V442Z'), '#3a1a14', 2, 1.6);
                solid(x, boxPath(484, 383, 48, 15, 3), '#fff4d8', 1.7, 1.2); text(x, 'GARO', 508, 391, 12, '#c8302a', null);
                solid(x, P('M560 452L564 440H596L600 452Z'), '#4a86d0', 1.8, 1.6); solid(x, ovalPath(580, 440, 16, 4), '#a8dcf4', 1.5, 1);
                signpost(x, 972, 312, 'Selo', false);
            },
        },
        polje: {
            sky(x) { heaven(x, 210, rng(8), ...DAY); },
            land(x) {
                const R = rng(31);
                hills(x, 176, 300, R, { trees: [[90, 8], [112, 10], [230, 8], [610, 9], [640, 7], [960, 9]], sights: [['cottage', 180, 0.75], ['chapel', 700, 0.85], ['cottage', 740, 0.7], ['cottage', 330, 0.6]] });
                meadow(x, 236, 410, R);
                M.corn(x, -10, 296, 1050, R); M.corn(x, -14, 330, 1050, R); M.corn(x, -8, 366, 318, R); M.corn(x, 462, 366, 340, R); M.corn(x, 964, 366, 70, R);
                daisies(x, 320, 460, 362, 386, 14, R);
                // the scarecrow in Dudek's old coat
                limb(x, [[386, 392], [386, 226]], [8, 7], '#9a6638', 2); limb(x, [[334, 266], [438, 260]], [7, 7], '#9a6638', 2);
                for (const [a, b, s] of [[334, 268, -1], [438, 262, 1]]) for (let i = 0; i < 7; i++) line(x, [[a, b], [a + s * (3 + i * 1.6), b + 14 - Math.abs(i - 3) * 1.6]], 2.2, i % 2 ? '#f6d060' : '#c89030');
                const coat = P('M346 252Q386 240 426 250L440 256L438 292L420 290Q424 320 422 344L406 336L398 350L386 338L372 352L364 338L350 346Q348 316 354 290L334 294L332 262Z'); solid(x, coat, '#4a4668', 2.4, 4); curve(x, 'M386 248V338', 2, INK); for (let i = 0; i < 3; i++) solid(x, ovalPath(392, 270 + i * 20, 3, 3), '#f6c42c', 1.2, 1); curve(x, 'M356 256Q358 300 354 336M416 254Q414 300 418 332', 1.4, 'rgba(20,14,40,0.5)');
                for (const [a, b, c] of [[362, 296, '#e63a30'], [404, 306, '#5a94e0'], [368, 322, '#f0b830']]) { solid(x, boxPath(a, b, 16, 15, 1), c, 1.4, 1.4); for (let i = 0; i < 3; i++) line(x, [[a - 2, b + 3 + i * 5], [a + 3, b + 3 + i * 5]], 1, '#fff6dc'); }
                solid(x, P('M364 252Q386 264 408 250L404 262Q386 270 368 262Z'), '#d62a22', 1.6, 1.6);
                solid(x, ovalPath(386, 230, 21, 22), '#f0d49c', 2.2, 3.4); for (const a of [377, 395]) { line(x, [[a - 4, 223], [a + 4, 231]], 2.6, INK); line(x, [[a + 4, 223], [a - 4, 231]], 2.6, INK); } solid(x, polyPath([[383, 232], [391, 232], [387, 240]]), '#f08a24', 1.4, 1.2); curve(x, 'M374 241Q386 250 398 241', 2, INK); for (let i = 0; i < 4; i++) line(x, [[377 + i * 6, 241 + (i % 3 ? 3 : 1)], [377 + i * 6, 247 + (i % 3 ? 3 : 1)]], 1.4, INK);
                for (const [a, r] of [[366, 2.4], [369, 1.9], [406, 0.8], [403, 1.3]]) leaf(x, a, 218, 14, 3, r, '#f6d060', 1);
                solid(x, P('M366 216Q366 190 374 188Q388 194 398 187Q408 192 408 216Z'), '#33304a', 2.2, 3); paint(x, P('M366 206Q386 212 408 206V216H366Z'), '#d62a22', 1.3); solid(x, P('M352 214Q386 206 422 213Q420 222 386 221Q356 222 352 214Z'), '#33304a', 2.2, 2); solid(x, boxPath(376, 192, 11, 10, 1), '#5a9a4a', 1.2, 1);
                earth(x, M.ridge(392, [[4, 66], [2, 27]]), R, ['#f0d48c', '#e0b866', '#cc9c4e']);
                for (let i = 0; i < 190; i++) { const a = R() * W, b = 404 + R() * 138, s = 5 + (b - 400) * 0.05; for (const d of [-0.3, 0.2]) line(x, [[a, b], [a + d * s, b - s]], 1.6, i % 2 ? '#a87a28' : '#fbe49a'); }
                M.haystack(x, 880, 392, 1.22);
                // the stone with a face and a beard
                oval(x, 714, 450, 66, 9, 'rgba(70,40,20,0.35)', 0);
                const s = P('M656 446Q650 410 668 388Q684 366 714 366Q748 366 760 392Q772 416 766 446Q740 454 714 453Q680 454 656 446Z'); solid(x, s, grad(x, 660, 366, 760, 450, '#d0ccc4', '#a8a4a4', '#827c84'), 2.6, 5); x.save(); x.clip(s); for (let i = 0; i < 46; i++) oval(x, 656 + R() * 110, 368 + R() * 84, 1 + R() * 2.4, 1 + R() * 1.4, i % 2 ? 'rgba(255,255,255,0.4)' : 'rgba(60,54,70,0.35)', 0); curve(x, 'M746 374q-8 12 2 20q-6 8 0 14', 1.6, 'rgba(50,44,60,0.7)'); x.restore();
                curve(x, 'M678 392Q690 384 702 392M718 392Q730 384 742 391', 4.4, '#5a545e'); for (const a of [690, 730]) { oval(x, a, 400, 7, 5, '#6a6470', 1.8); oval(x, a + 2, 401, 2.4, 2.4, INK, 0); } solid(x, P('M706 396Q710 390 714 398L720 414Q710 422 702 414Z'), '#bcb6b2', 1.8, 2);
                solid(x, P('M674 420Q694 432 710 424Q728 432 750 418Q756 440 740 448Q732 462 718 456Q708 466 698 456Q682 456 678 444Q668 434 674 420Z'), '#6cae48', 2, 3); for (let i = 0; i < 24; i++) { const a = 682 + R() * 64, b = 430 + R() * 20; curve(x, `M${a} ${b}q2 4 0 8`, 1.4, i % 2 ? '#3f7a30' : '#a8dc70'); } curve(x, 'M702 428Q712 433 722 427', 2.6, INK);
                // poppies
                const list = []; for (let i = 0; i < 36; i++) list.push([72 + (i % 9) * 24 + (Math.floor(i / 9) % 2) * 12 + R() * 14 - 7, 428 + Math.floor(i / 9) * 25 + R() * 14 - 7]); list.sort((p, q) => p[1] - q[1]);
                for (const [a, b] of list) { const r = 7 + (b - 424) * 0.034; inked(x, `M${a} ${b + 20}q-3 -10 0 -20`, 1.9, '#4a9a38', 3.4); leaf(x, a - 1, b + 14, 11, 3, -0.4, '#5cac3e', 0.8); M.poppy(x, a, b, r); }
                signpost(x, 50, 342, 'Selo', true); signpost(x, 974, 342, 'Drava', false);
            },
        },
        obala: {
            sky(x) { heaven(x, 226, rng(12), '#4a94dc', '#9cd0ee', '#fbf0d4'); },
            land(x) {
                const R = rng(40);
                hills(x, 186, 236, R, { sights: [['chapel', 260, 0.7], ['cottage', 300, 0.6]] });
                farBank(x, 232, R, '#7ab84a'); river(x, 236, 412, R, ['#a8dcee', '#5aacd8', '#2f7cb8']);
                // the ada, with the Direktor's tent and his yellow digger
                oval(x, 750, 284, 172, 9, 'rgba(20,60,110,0.3)', 0); solid(x, P('M578 276Q610 252 680 254Q760 246 850 252Q910 256 924 274Q880 288 750 287Q620 288 578 276Z'), grad(x, 0, 250, 0, 288, '#fbe6ac', '#dcb870'), 2, 2.4); tufts(x, 600, 900, 262, 278, 34, R, '#5a9a3c');
                M.willow(x, 640, 268, 66, R); M.willow(x, 694, 264, 54, R); M.lollipop(x, 892, 268, 12, R);
                solid(x, P('M732 266L758 230L784 266Z'), '#fff6e0', 1.8, 2); solid(x, P('M751 266L758 240L765 266Z'), '#6a4a3a', 1.2, 1); line(x, [[758, 230], [758, 220]], 2, INK); solid(x, P('M758 220L770 223L758 227Z'), '#e63a30', 1.1, 0.8);
                limb(x, [[836, 250], [852, 228], [864, 248]], [5, 4, 4], '#f6c42c', 1.6); solid(x, P('M808 262V246H820V236H834V246H842V262Z'), '#f6c42c', 1.7, 1.6); paint(x, boxPath(822, 239, 9, 8), '#bfe4f4', 1); solid(x, boxPath(804, 260, 42, 8, 4), '#4a4450', 1.5, 1.2);
                reeds(x, 372, 690, 404, 34, R);
                earth(x, M.ridge(402, [[4, 80], [2, 31]], 1), R, ['#fae4ac', '#ecc988', '#d8ac68'], '#d8ccc0');
                tufts(x, 0, W, 430, 540, 60, R, '#5a9a3c'); daisies(x, 420, 700, 420, 440, 9, R);
                // the ferry's cable and its post
                inked(x, 'M988 350Q900 344 700 262', 1.6, '#d8b070', 3.4); solid(x, P('M976 424L980 340H996L1000 424Z'), '#9a6638', 2.2, 2.6); solid(x, ovalPath(988, 340, 9, 4), '#e8c088', 1.8, 1.2); for (let i = 0; i < 3; i++) curve(x, `M978 ${352 + i * 5}q10 5 20 0`, 2.8, '#e0bc7c');
                // Jaga's plank and her basket
                for (const a of [166, 316]) limb(x, [[a, 410], [a, 440]], [9, 8], '#8a5a34', 1.8); solid(x, P('M150 398H330L338 412H142Z'), '#d89a58', 2.2, 2); for (const y of [402, 407]) line(x, [[152, y], [330, y + 0.6]], 0.9, 'rgba(90,46,16,0.6)');
                solid(x, P('M292 398Q296 388 306 390Q318 386 324 398Q330 404 326 412Q318 408 312 414Q304 406 298 410Q290 406 292 398Z'), '#5a94e0', 1.7, 1.8); solid(x, boxPath(268, 390, 16, 9, 2), '#f6e08a', 1.4, 1.4);
                const b = P('M58 442H132L122 482Q95 488 68 482Z'); solid(x, b, '#dca654', 2.2, 3.4); x.save(); x.clip(b); for (let r = 0; r < 5; r++) for (let q = 54; q < 136; q += 12) curve(x, `M${q + (r % 2) * 6} ${450 + r * 8}q6 -6 12 0`, 2, 'rgba(110,60,20,0.7)'); x.restore();
                solid(x, P('M60 442Q62 424 78 428Q88 418 98 426Q114 418 118 430Q132 430 130 442Q122 452 112 444Q96 452 84 444Q70 452 60 442Z'), '#fffaf0', 1.9, 2.6); solid(x, P('M96 428Q106 420 116 430Q122 440 108 442Q98 440 96 428Z'), '#f08a9a', 1.4, 1.4); solid(x, boxPath(54, 438, 82, 7, 3), '#c88a3c', 1.8, 1.4);
                M.willow(x, 16, 424, 190, R); M.willow(x, 1010, 404, 150, R);
                signpost(x, 56, 342, 'Polje', true);
            },
        },
        ada: {
            sky(x) { heaven(x, 210, rng(15), '#8a4a9a', '#f07a4a', '#ffcf6a', '#fff0b8'); },
            land(x) {
                const R = rng(60), DUSK = ['#2c4a34', '#4a6a34', '#7a8c3c', '#b8ac48', '#f0cc6a'];
                M.woods(x, M.ridge(170, [[8, 100], [4, 41]]), W, 206, '#c87a8a', '#8a6a7a', 'rgba(110,50,80,0.8)', R);
                farBank(x, 202, R, '#8a9a48', DUSK); river(x, 206, 366, R, ['#ffd890', '#e88a5a', '#8a5a9a', '#4a4a92'], 'rgba(255,236,170,0.7)', 'rgba(60,20,90,0.3)');
                for (let i = 0; i < 26; i++) { const y = 212 + i * 5.6, w = 10 + R() * (18 + i * 1.6); curve(x, `M${200 - w + R() * 14 - 7} ${y}q${w} ${R() * 4 - 2} ${w * 2} 0`, 2 + i * 0.09, 'rgba(255,248,190,0.75)'); }
                reeds(x, 180, 330, 362, 12, R); reeds(x, 780, 1010, 362, 16, R);
                earth(x, M.ridge(358, [[5, 90], [3, 33]], 2), R, ['#ffe0a0', '#f0bc78', '#d08f5a'], '#d8b8a8');
                tufts(x, 0, W, 372, 540, 70, R, '#8a8a34');
                M.willow(x, 384, 384, 176, R, DUSK);
                // the tent
                oval(x, 664, 404, 118, 10, 'rgba(80,30,40,0.35)', 0); for (const [a, b, c] of [[600, 330, 530], [724, 330, 794]]) { line(x, [[a, b], [c, 408]], 2.6, INK); line(x, [[a, b], [c, 408]], 1.2, '#f0d8a0'); solid(x, boxPath(c - 2.4, 398, 5, 14, 1), '#8a5a34', 1.2, 0.8); }
                solid(x, P('M552 404Q612 330 660 246Q708 330 768 404Q660 410 552 404Z'), grad(x, 552, 0, 768, 0, '#fff4d8', '#ecd8ac', '#c0a07c'), 2.6, 5); curve(x, 'M660 250Q640 330 596 404M660 250Q684 330 726 404', 1.5, 'rgba(110,70,50,0.6)');
                solid(x, P('M632 406Q652 360 660 306Q668 360 690 406Z'), '#4a2c34', 2, 2); solid(x, P('M660 306Q650 360 632 406L616 402Q646 356 660 306Z'), '#fff8e4', 1.7, 1.6); solid(x, boxPath(650, 384, 28, 9, 2), '#5a7ab0', 1.3, 1); solid(x, boxPath(650, 379, 10, 7, 2), '#fffaf0', 1.1, 0.8);
                limb(x, [[660, 250], [660, 214]], [4, 3.4], '#9a6638', 1.6); solid(x, P('M661 214Q676 208 694 216Q684 222 696 230Q676 226 661 232Z'), '#d62a2c', 1.8, 2); solid(x, starPath(674, 221, 4.4), '#ffd84a', 0.9, 0.6);
                // what is to become of the ada
                for (const a of [444, 516]) limb(x, [[a, 396], [a, 270]], [7, 6], '#9a6638', 1.8); solid(x, boxPath(412, 204, 136, 80, 4), '#fffaf0', 2.6, 2.6); paint(x, boxPath(418, 210, 124, 68, 2), null, 2.4, '#d62a2c');
                text(x, 'KOMBINAT', 480, 225, 18, '#c8242a', null); text(x, 'ŠLJUNKA', 480, 243, 16, '#c8242a', null); text(x, 'Investitor:', 480, 258, 9.4, '#4a4450', null); text(x, 'Drug Direktor', 480, 270, 10.6, '#2a1a14', null);
                // the folding table with his papers
                for (const [a, c] of [[242, 230], [250, 262], [352, 340], [360, 374]]) limb(x, [[a, 392], [c, 442]], [4.4, 4], '#8a92a4', 1.5); solid(x, P('M226 378H376L386 395H216Z'), '#c8d0dc', 2.2, 2.4); solid(x, P('M244 382H272L268 391H238Z'), '#fffaf0', 1.3, 1); solid(x, P('M330 381H356L362 391H334Z'), '#fffaf0', 1.3, 1); for (const y of [384, 387]) { line(x, [[246, y], [264, y]], 0.8, '#6a7a9a'); line(x, [[336, y], [354, y]], 0.8, '#6a7a9a'); } solid(x, boxPath(230, 370, 9, 13, 2), '#d8743a', 1.4, 1.2); inked(x, 'M348 381L362 372', 1.2, '#e63a30', 2.6);
                // the ferry's post
                inked(x, 'M37 338Q180 316 330 214', 1.6, '#e0b070', 3.4); solid(x, P('M26 408L30 330H44L48 408Z'), '#9a6638', 2.2, 2.6); solid(x, ovalPath(37, 330, 8, 3.6), '#e8c088', 1.8, 1.2); for (let i = 0; i < 3; i++) curve(x, `M28 ${342 + i * 5}q9 5 18 0`, 2.8, '#e8c078');
            },
        },
    };

    // Adds the pictures of a room behind everything else in the scene and returns them. They are big,
    // so only the last few rooms stay painted.
    let recent = [];
    function show(scene, id) {
        recent = [id, ...recent.filter(r => r !== id)];
        for (const old of recent.splice(3)) for (const k of ['sky', 'land']) if (scene.textures.exists(`bg_${old}_${k}`)) scene.textures.remove(`bg_${old}_${k}`);
        return ['sky', 'land'].filter(k => ROOMS[id][k]).map(k => {
            const key = Brush.sheet(scene, `bg_${id}_${k}`, ['0'], W, H, ROOMS[id][k]);
            return scene.add.image(0, 0, key, '0').setOrigin(0, 0).setScale(PX).setDepth(k === 'sky' ? -1100 : -1000);
        });
    }

    return { show };
})();
