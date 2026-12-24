// The Gruntovec fire station, cleared out for boxing: the wall with its two gateways, the village in
// the stands, the ring, and the people at it (Dida Imbro in the corner, Mirko the referee).
const Hall = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, blobs, clipBlobs, leaf, flower, limb, mix, lerp, image } = Brush;

    // The league is fought through one long day, and what comes after midnight.
    const HOURS = [
        { sky: ['#4fa4e4', '#bfe6f4'], light: 'rgba(255,240,190,0.30)', wall: 1, mat: '#7fb4c4', sun: '#ffe04a', at: 60 },
        { sky: ['#5aa8dc', '#ffe6a0'], light: 'rgba(255,226,150,0.32)', wall: 1, mat: '#8ab88e', sun: '#ffd23a', at: 74 },
        { sky: ['#e8663a', '#ffd070'], light: 'rgba(255,196,110,0.34)', wall: 0.95, mat: '#d8a868', sun: '#ff8a2e', at: 96 },
        { sky: ['#5a3a86', '#f08a6a'], light: 'rgba(255,190,110,0.36)', wall: 0.86, mat: '#8a9cc4', sun: '#ff6a3a', at: 112 },
        { sky: ['#101c4c', '#3a5aa0'], light: 'rgba(255,220,140,0.40)', wall: 0.8, mat: '#6a92c8', moon: true, at: 60 },
        { sky: ['#1a0a26', '#7a1c3a'], light: 'rgba(214,120,255,0.26)', wall: 0.6, mat: '#7a6c9c', moon: true, blood: true, at: 62 },
    ];

    // ================================================================================ the wall
    function view(x, T, w, h, flip) {
        x.fillStyle = grad(x, 0, 0, 0, h, ...T.sky); x.fillRect(0, 0, w, h);
        const sx = flip ? w * 0.72 : w * 0.24;
        if (T.moon) {
            const R = rng(flip ? 5 : 8); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,248,214,0.9)'; x.fill(starPath(R() * w, R() * h * 0.6, 1.4 + R() * 2.4, 4, 0.3)); }
            if (!flip) { glow(x, sx, T.at - 14, 46, T.blood ? 'rgba(255,70,60,0.6)' : 'rgba(255,248,200,0.6)', 'rgba(255,240,180,0)'); solid(x, ovalPath(sx, T.at - 14, 19, 19), T.blood ? '#e84a3a' : '#fff4c4', 2, 3); }
        } else if (!flip) { glow(x, sx, T.at - 14, 60, 'rgba(255,246,190,0.9)', 'rgba(255,230,120,0)'); solid(x, ovalPath(sx, T.at - 14, 17, 17), T.sun, 2, 3); }
        const dim = T.moon ? 0.45 : 1, c = q => shade(q, dim);
        const ridge = (y, a, col) => { const p = P(`M-5 ${y}Q${w * 0.25} ${y - a} ${w * 0.5} ${y - 2}T${w + 5} ${y - 4}V${h + 5}H-5Z`); paint(x, p, c(col), 2); return p; };
        ridge(h - 48, 26, '#7aa4c4');
        const f = ridge(h - 32, 18, '#6cae48');
        x.save(); x.clip(f); for (let i = -2; i < 14; i++) { x.fillStyle = c(['#e8c048', '#4e9438', '#a8cc58', '#c8883c'][(i + 8) % 4]); x.fill(P(`M${i * 26} ${h}L${i * 26 + 26} ${h}L${i * 20 + 50} ${h - 60}L${i * 20 + 36} ${h - 60}Z`)); line(x, [[i * 26, h], [i * 20 + 36, h - 60]], 1.2, 'rgba(40,24,16,0.5)'); } x.restore();
        const cx = flip ? w * 0.3 : w * 0.66, lit = T.moon ? '#ffd86a' : c('#4a78b8');
        if (!flip) { // the church
            solid(x, boxPath(cx - 11, h - 76, 22, 60, 1), c('#fff2d4'), 2, 3); solid(x, P(`M${cx - 13} ${h - 75}Q${cx - 18} ${h - 92} ${cx - 4} ${h - 100}L${cx} ${h - 112}L${cx + 4} ${h - 100}Q${cx + 18} ${h - 92} ${cx + 13} ${h - 75}Z`), c('#2f9a6a'), 2, 3);
            line(x, [[cx, h - 111], [cx, h - 122]], 2.4, '#f6c42c'); line(x, [[cx - 4, h - 118], [cx + 4, h - 118]], 2.4, '#f6c42c');
            oval(x, cx, h - 62, 6, 6, '#fffaf0', 1.6); line(x, [[cx, h - 66], [cx, h - 62], [cx + 3, h - 61]], 1.4, INK); solid(x, P(`M${cx + 11} ${h - 48}H${cx + 58}L${cx + 66} ${h - 28}H${cx + 11}Z`), c('#cc4a2c'), 2, 2.4); solid(x, boxPath(cx + 11, h - 28, 48, 24), c('#fff2d4'), 2, 2);
            for (const a of [22, 38]) solid(x, boxPath(cx + a, h - 24, 8, 14, 4), lit, 1.4, 1);
        } else for (const [a, s, r] of [[w * 0.2, 1, '#cc4a2c'], [w * 0.52, 0.86, '#b8602c']]) {
            solid(x, boxPath(a, h - 52 * s, 56 * s, 50), c('#fff2d4'), 2, 2.4); solid(x, P(`M${a - 7} ${h - 50 * s}L${a + 28 * s} ${h - 84 * s}L${a + 63 * s} ${h - 50 * s}Z`), c(r), 2, 3); for (const q of [8, 32]) solid(x, boxPath(a + q * s, h - 40 * s, 14 * s, 14 * s, 2), lit, 1.6, 1);
        }
        for (const [a, b, r] of flip ? [[8, 34, 15], [w - 14, 40, 18], [w * 0.47, 28, 11]] : [[10, 32, 17], [w * 0.4, 30, 14], [w - 8, 34, 14]]) { const l = [[a, h - b, r], [a - r * 0.7, h - b + 7, r * 0.7], [a + r * 0.7, h - b + 7, r * 0.7]]; line(x, [[a, h - b], [a, h]], 5, INK); blobs(x, l, c('#3a8a34'), 2); x.save(); clipBlobs(x, l); const R = rng(a | 0); for (let i = 0; i < 34; i++) leaf(x, a + (R() - 0.5) * r * 3, h - b + (R() - 0.5) * r * 2.4, 6, 2, R() * TAU, c(['#58a848', '#86c850', '#2c6a2a'][i % 3]), 0.5); x.restore(); }
    }
    function gate(x, a, w, T, text, flip) {
        const y0 = 118, h = 112;
        x.save(); x.beginPath(); x.rect(a, y0, w, h); x.clip(); x.translate(a, y0); view(x, T, w, h, flip); x.restore();
        const k = q => shade(q, T.wall);
        for (const s of [0, 1]) { // the doors, folded back
            const d = s ? a + w - 20 : a; solid(x, boxPath(d, y0, 20, h), k('#c8301e'), 2.4, 3); line(x, [[d + 10, y0], [d + 10, y0 + h]], 1.6, INK); for (const b of [30, 74]) solid(x, boxPath(d + 1, y0 + b, 18, 5), k('#4a4450'), 1.4, 1);
        }
        solid(x, boxPath(a - 14, y0 - 28, w + 28, 32, 6), k('#fff2d4'), 3, 3.6); x.lineWidth = 1.6; x.strokeStyle = '#d62a22'; x.stroke(boxPath(a - 9, y0 - 23.5, w + 18, 23, 4));
        x.font = '18px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b01c1c'; x.fillText(text, a + w / 2, y0 - 11.4); 
        for (const q of [a - 1, a + w + 1]) flower(x, q, y0 - 12, 6.4, '#2f72d8');
    }
    function helmet(x, a, b, s, k) {
        x.save(); x.translate(a, b); x.scale(s, s);
        solid(x, P('M-20 4Q-22 -20 0 -22Q22 -20 20 4Z'), k('#f2b828'), 2.4, 4, 0.3, 0.5); solid(x, P('M-4 -24Q0 -32 4 -24L5 2H-5Z'), k('#ffd860'), 2, 2); solid(x, P('M-27 5Q0 -5 27 5Q22 12 0 9Q-22 12 -27 5Z'), k('#e0a01e'), 2.4, 2); solid(x, starPath(0, -5, 7), '#fff0a8', 1.4, 1); x.restore();
    }
    function wall(x, T) {
        const R = rng(12), k = q => shade(q, T.wall);
        x.fillStyle = k('#8a5430'); x.fillRect(0, 0, W, 340);
        for (let i = 0, a = 0; a < W; i++) { // upright boards, every one its own brown
            const w = 26 + R() * 14; x.fillStyle = k(['#a4683a', '#965c32', '#b07444', '#8c542c'][Math.floor(R() * 4)]); x.fillRect(a, 80, w, 260); line(x, [[a, 80], [a, 340]], 2, k('#3a1e14'));
            for (let j = 0; j < 3; j++) { const q = a + 5 + R() * (w - 10); curve(x, `M${q} 80Q${q + 5 * (R() - 0.5)} 160 ${q} 340`, 1, 'rgba(60,26,14,0.35)'); }
            if (R() < 0.4) oval(x, a + w / 2, 100 + R() * 90, 3, 4.6, k('#6a3a20'), 1.2); a += w;
        }
        gate(x, 84, 250, T, 'DVD GRUNTOVEC', false); gate(x, 690, 250, T, 'PODRAVSKA LIGA', true);
        // between them St Florian's cross over a shelf of helmets, hoses at either end
        solid(x, boxPath(364, 150, 296, 11, 3), k('#7a4424'), 2.4, 2.4); for (const a of [392, 436, 588, 632]) helmet(x, a, 142, 0.86, k);
        for (const a of [30, 994]) { for (const r of [25, 18, 11]) { oval(x, a, 150, r, r, null, 8, INK); oval(x, a, 150, r, r, null, 5, k('#e8dcc0')); } solid(x, ovalPath(a, 150, 5, 5), k('#d62a22'), 1.8, 1.6); line(x, [[a + 23, 156], [a + 21, 196]], 8, INK); line(x, [[a + 23, 156], [a + 21, 196]], 5, k('#e8dcc0')); }
        solid(x, starPath(512, 118, 30, 8, 0.72), k('#f2b828'), 2.6, 3); solid(x, P('M502 98H522V108H532V128H522V138H502V128H492V108H502Z'), '#d62a22', 2.2, 2.4);
        // a beam along the top, and bunting
        solid(x, boxPath(-6, 78, W + 12, 14, 0), k('#6a3a20'), 2.6, 3);
        const cols = ['#e02a26', '#fffaf0', '#2f62b8', '#f6c42c']; let n = 0;
        for (const a0 of [350, 520]) { curve(x, `M${a0} 90Q${a0 + 77} 134 ${a0 + 154} 90`, 2.4, INK); for (let t = 0.06; t < 0.97; t += 0.17) { const a = a0 + 154 * t, b = 90 + 88 * t * (1 - t); solid(x, P(`M${a - 9} ${b}L${a + 9} ${b + (0.5 - t) * -4}L${a + 1} ${b + 21}Z`), cols[n++ % 4], 1.6, 1.8); } }
        // down where the crowd sits it's dim
        x.fillStyle = grad(x, 0, 176, 0, 320, 'rgba(26,12,24,0)', 'rgba(26,12,24,0.75)'); x.fillRect(0, 176, W, 170);
    }

    // ================================================================================ the village
    // One villager to the waist, 90 x 130, the face at 45, 58; up: on his feet and cheering.
    const FOLK = 16;
    function villager(x, i, up) {
        const R = rng(100 + i * 17), pick = l => l[Math.floor(R() * l.length)], kind = i % 8, woman = kind === 1 || kind === 4 || kind === 6;
        const skin = pick(['#f6bd90', '#fad0ae', '#eeb083', '#e2a076']), coat = pick(['#a83232', '#2f62b8', '#3a8a4a', '#d8901e', '#7a4a9a', '#fff6e0', '#2f8a94']), hair = pick(['#4e3524', '#2a2028', '#b07428', '#b8b0b8', '#7a4a2a']);
        if (up) for (const s of [-1, 1]) { limb(x, [[45 + s * 19, 94], [45 + s * 33, 66], [45 + s * 30, 34]], [16, 13, 11], coat, 2); solid(x, ovalPath(45 + s * 30, 28, 7, 7.6), skin, 2, 1.8); }
        const b = P('M13 132Q12 92 30 86Q45 80 60 86Q78 92 77 132Z'); solid(x, b, coat, 2.4, 4);
        if (woman) { for (const a of [34, 45, 56]) flower(x, a, 100 + Math.abs(a - 45) * -0.3, 5, '#fff6e4'); curve(x, 'M29 88Q45 104 61 88', 3, '#fffaf0'); }
        else { paint(x, P('M36 84L45 100L54 84Z'), '#fffaf0', 1.6); line(x, [[45, 101], [45, 130]], 1.8, INK); if (kind === 0) for (const s of [-1, 1]) line(x, [[45 + s * 14, 88], [45 + s * 14, 130]], 4, '#d62a22'); }
        if (!up) for (const s of [-1, 1]) curve(x, `M${45 + s * 22} 100Q${45 + s * 26} 116 ${45 + s * 20} 132`, 2, 'rgba(30,14,20,0.55)');
        if (woman) solid(x, P('M24 60Q22 32 45 32Q68 32 66 60Q66 82 45 84Q24 82 24 60Z'), kind === 4 ? hair : coat === '#a83232' ? '#f6c42c' : '#d62a22', 2.2, 3);
        else for (const s of [-1, 1]) solid(x, ovalPath(45 + s * 18, 60, 4, 5.6), skin, 1.8, 1.2);
        const f = ovalPath(45, 60, woman ? 15 : 18, woman ? 18 : 20.5); solid(x, f, skin, 2.2, 2.6); x.save(); x.clip(f); for (const s of [-1, 1]) glow(x, 45 + s * 11, 67, 7, 'rgba(236,70,62,0.65)', 'rgba(236,70,62,0)'); x.restore();
        for (const s of [-1, 1]) if (up) curve(x, `M${45 + s * 7 - 4} 58Q${45 + s * 7} 52 ${45 + s * 7 + 4} 58`, 2.2, INK); else { oval(x, 45 + s * 7, 57, 3, 3.6, '#fffdf6', 1.2); oval(x, 45 + s * 7, 58, 1.6, 2, INK, 0); curve(x, `M${45 + s * 3} 51L${45 + s * 11} 50.4`, 2, hair); }
        if (up) { paint(x, P('M37 68Q45 71 53 68Q52 79 45 79Q38 79 37 68Z'), '#7a1a1a', 1.6); x.fillStyle = '#fffaf0'; x.fillRect(40, 69.6, 10, 2.4); } else curve(x, 'M40 72Q45 74.6 50 72', 1.8, INK);
        if (kind === 0 || kind === 3 || kind === 5) solid(x, P('M45 66Q36 63 31 70Q38 74 45 70.6Q52 74 59 70Q54 63 45 66Z'), hair, 1.6, 1.2);
        solid(x, ovalPath(45, 64, 3.8, 3.4), shade(skin, 0.94), 1.5, 1);
        if (kind === 0 || kind === 5) { solid(x, P('M29 46Q28 24 36 22Q45 26 54 22Q62 24 61 46Z'), kind ? '#4a5a34' : '#2a2430', 2.2, 2.6); paint(x, P('M29 39Q45 44 61 39V46H29Z'), '#d62a22', 1.4); solid(x, P('M17 44Q45 40 73 44Q70 52 45 51Q20 52 17 44Z'), kind ? '#4a5a34' : '#2a2430', 2.2, 2); }
        if (kind === 3) helmet(x, 45, 43, 0.92, q => q);
        if (kind === 2) { solid(x, P('M26 52Q24 34 45 33Q66 34 64 52Q56 44 45 45Q34 44 26 52Z'), hair, 2, 2); }
        if (kind === 7) { solid(x, P('M25 48Q22 28 46 28Q68 28 65 46Z'), '#5a606c', 2.2, 2.6); solid(x, P('M22 48Q40 40 66 45Q60 52 45 50Q30 50 22 48Z'), '#3a404c', 2, 1.4); }
        if (woman) {
            const col = coat === '#a83232' ? '#f6c42c' : '#d62a22';
            if (kind === 4) { solid(x, P('M29 58Q28 40 45 39Q62 40 61 58Q56 48 45 47Q34 48 29 58Z'), hair, 2, 2); for (const s of [-1, 1]) { limb(x, [[45 + s * 19, 72], [45 + s * 21, 96]], [9, 7], hair, 1.8); solid(x, ovalPath(45 + s * 21, 98, 5, 4), '#e63a30', 1.6, 1); } }
            else { solid(x, P('M28 62Q24 34 45 34Q66 34 62 62Q59 46 45 45Q31 46 28 62Z'), col, 2, 2); for (const [a, c] of [[34, 45], [45, 39.6], [56, 45]]) flower(x, a, c, 3.4, '#fff6e4'); for (const s of [-1, 1]) solid(x, P(`M45 81L${45 + s * 13} 90L${45 + s * 8} 96Z`), col, 1.6, 1.2); }
        }
        if (up && i % 5 === 2) { line(x, [[75, 28], [75, -2]], 3.4, INK); for (const [j, c] of ['#e02a26', '#fffaf0', '#2f62b8'].entries()) { x.fillStyle = c; x.fillRect(48, -1 + j * 6, 26, 6.2); } x.lineWidth = 1.8; x.strokeStyle = INK; x.strokeRect(48, -1, 26, 18); }
    }

    // ================================================================================ the ring
    const BACK = 312;                                // where the mat ends at the back
    const edge = y => 150 - (y - BACK) * 386 / 456;     // the left edge of the mat at a height; the right one mirrors it
    function ring(x, T) {
        const dim = q => shade(q, T.wall);
        for (const s of [1, -1]) { // the floor beside the ring, with the cloth that hangs round it
            x.save(); if (s < 0) { x.translate(W, 0); x.scale(-1, 1); }
            x.fillStyle = dim('#5a3422'); x.fill(P('M0 330H150V312L-236 768H-240Z')); for (let i = 0; i < 9; i++) line(x, [[0, 334 + i * 20], [150 - i * 17, 334 + i * 20]], 1.8, 'rgba(30,12,10,0.6)');
            const skirt = P(`M150 ${BACK}L-236 768V812L150 ${BACK + 26}Z`); solid(x, skirt, dim('#c42822'), 2.6, 4);
            for (let i = 0; i < 9; i++) { const y = BACK + 12 + i * 26, a = edge(y) - 1, r = 5 + i * 1.3; x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(a - 2, y + 12 + i, r, 0, TAU); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK; x.stroke(); }
            x.restore();
        }
        const mat = polyPath([[edge(BACK), BACK], [W - edge(BACK), BACK], [W - edge(H), H], [edge(H), H]]);
        x.fillStyle = grad(x, 0, BACK, 0, H, shade(T.mat, 0.72), T.mat, shade(T.mat, 1.22)); x.fill(mat);
        x.save(); x.clip(mat);
        const at = (u, y) => [mix(edge(y), W - edge(y), u), y], row = v => BACK + (H - BACK) * v * v * 0.55 + (H - BACK) * v * 0.45;
        for (let i = 1; i < 10; i++) line(x, [at(i / 10, BACK), at(i / 10, H)], 1.6, 'rgba(40,40,70,0.14)');
        for (let i = 1; i < 8; i++) line(x, [at(0, row(i / 8)), at(1, row(i / 8))], 1.4, 'rgba(40,40,70,0.12)');
        // a checked border along the back and down the sides
        for (let i = 0; i < 40; i++) { const u0 = i / 40, u1 = (i + 1) / 40; x.fillStyle = i % 2 ? '#e02a26' : '#fffaf0'; x.fill(polyPath([at(u0, BACK), at(u1, BACK), at(u1, BACK + 12), at(u0, BACK + 12)])); }
        line(x, [at(0, BACK + 12), at(1, BACK + 12)], 2, INK);
        for (let i = 0; i < 26; i++) for (const s of [0, 1]) { const y0 = row(i / 26), y1 = row((i + 1) / 26), u = 0.024; x.fillStyle = i % 2 ? '#e02a26' : '#fffaf0'; x.fill(polyPath(s ? [at(1, y0), at(1 - u, y0), at(1 - u, y1), at(1, y1)] : [at(0, y0), at(u, y0), at(u, y1), at(0, y1)])); }
        for (const u of [0.024, 0.976]) line(x, [at(u, BACK + 12), at(u, H)], 2, INK);
        // the medallion in the middle, a ginger heart in a wreath, lying flat
        x.save(); x.translate(512, 520); x.scale(1, 0.4);
        oval(x, 0, 0, 292, 292, 'rgba(255,250,235,0.35)', 0); oval(x, 0, 0, 284, 284, null, 13, 'rgba(200,40,36,0.75)'); oval(x, 0, 0, 252, 252, null, 4, 'rgba(255,250,235,0.8)');
        for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; x.save(); x.rotate(a); x.translate(226, 0); leaf(x, 0, 0, 34, 10, 1.1, 'rgba(70,140,60,0.8)', 1.6); leaf(x, 0, 0, 34, 10, 2.1, 'rgba(70,140,60,0.8)', 1.6); if (i % 2) flower(x, 0, 0, 19, i % 4 === 1 ? '#e84a40' : '#fff6e4', '#f6c42c'); x.restore(); }
        solid(x, heartPath(0, 0, 118), 'rgba(214,42,34,0.85)', 4, 8); x.lineWidth = 7; x.strokeStyle = 'rgba(255,250,235,0.9)'; x.stroke(heartPath(0, 2, 94)); x.restore();
        x.restore(); paint(x, mat, null, 3);
        x.fillStyle = grad(x, 0, BACK, 0, BACK + 80, 'rgba(26,12,40,0.4)', 'rgba(26,12,40,0)'); x.save(); x.clip(mat); x.fillRect(0, BACK, W, 80); x.restore();
        // ropes in the national colours, wound with a lighter thread, and the padded posts
        const rope = (pts, c, w) => { line(x, pts, w + 4, INK); line(x, pts, w, c); const [[a, b], [d, e]] = pts, l = Math.hypot(d - a, e - b), n = Math.round(l / 15); for (let i = 0; i < n; i++) { const p = lerp([a, b], [d, e], (i + 0.3) / n), q = lerp([a, b], [d, e], (i + 0.62) / n); line(x, [[p[0], p[1] - w * 0.3], [q[0], q[1] + w * 0.3]], 1.6, 'rgba(70,20,40,0.42)'); } line(x, [[a, b - w * 0.22], [d, e - w * 0.22]], w * 0.2, 'rgba(255,255,255,0.55)'); };
        for (const [y, c] of [[236, '#e02a26'], [264, '#fffaf0'], [292, '#2f62b8']]) { rope([[150, y], [874, y]], c, 6); rope([[150, y], [-120, y + 420]], c, 7.5); rope([[874, y], [1144, y + 420]], c, 7.5); }
        for (const a of [150, 874]) {
            solid(x, boxPath(a - 10, 214, 20, 106, 5), '#c8ccd4', 2.6, 4); for (const y of [236, 264, 292]) solid(x, boxPath(a - 15, y - 10, 30, 20, 7), '#d62a22', 2.4, 3.4); solid(x, ovalPath(a, 211, 12, 10), '#f2b828', 2.6, 3); 
        }
    }
    // lamps over the ring, and the pools of light they throw; laid over everything but the boxers
    function lamp(x) {
        line(x, [[50, 0], [50, 22]], 4, INK); solid(x, P('M40 22H60L64 32H36Z'), '#4a4450', 2, 2); solid(x, P('M12 58Q18 32 50 31Q82 32 88 58Z'), '#2f8a5a', 2.6, 4, 0.3, 0.3); paint(x, P('M12 58H88Q80 66 50 66Q20 66 12 58Z'), '#fff6c0', 2.2);
    }

    // ================================================================================ the people at the ring
    function bike(x) { // wheels at 50, 90 and 150, 90
        for (const a of [50, 150]) { oval(x, a, 90, 34, 34, null, 8, INK); oval(x, a, 90, 34, 34, null, 3, '#8a8f9c'); for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI; line(x, [[a - Math.cos(t) * 31, 90 - Math.sin(t) * 31], [a + Math.cos(t) * 31, 90 + Math.sin(t) * 31]], 1.1, '#c8ccd4'); } oval(x, a, 90, 5, 5, '#c8ccd4', 2); }
        for (const [w, c] of [[9, INK], [5, '#d62a22']]) { line(x, [[50, 90], [84, 42], [132, 42], [98, 90], [50, 90]], w, c); line(x, [[84, 42], [98, 90]], w, c); line(x, [[150, 90], [128, 24]], w, c); }
        line(x, [[82, 40], [78, 28]], 7, INK); solid(x, P('M62 24Q80 16 96 25Q92 33 78 32Q66 33 62 24Z'), '#6a3a20', 2.4, 2); curve(x, 'M128 24Q122 12 108 14', 6, INK); curve(x, 'M128 24Q122 12 108 14', 3, '#c8ccd4');
        solid(x, P('M134 34H176L170 62H140Z'), '#d8a050', 2.4, 3); for (let a = 142; a < 172; a += 8) line(x, [[a, 35], [a, 61]], 1.4, 'rgba(90,50,20,0.7)'); line(x, [[138, 48], [173, 48]], 1.4, 'rgba(90,50,20,0.7)'); for (const [a, c] of [[146, '#e63a30'], [157, '#f6c42c'], [167, '#36a044']]) solid(x, ovalPath(a, 32, 6, 5.4), c, 1.8, 1.6);
    }
    // Dida Imbro to the waist in a 200 x 220 picture; i 1: shouting advice
    function dida(x, i) {
        const skin = '#eeb083', coat = '#5a7a3c';
        if (i) { limb(x, [[150, 146], [182, 112], [170, 66]], [34, 28, 22], coat, 3); solid(x, ovalPath(168, 54, 14, 15), skin, 2.8, 3); line(x, [[168, 44], [166, 22]], 13, INK); line(x, [[168, 46], [166, 23]], 8, skin); }
        solid(x, P('M30 222Q28 150 62 138Q100 126 138 138Q172 150 170 222Z'), coat, 3, 6);
        paint(x, P('M76 134L100 172L124 134Z'), '#fffaf0', 2.4); solid(x, P('M72 134Q62 160 74 222H88Q82 168 100 172Q118 168 112 222H126Q138 160 128 134Q112 160 100 162Q88 160 72 134Z'), '#fffaf0', 2.4, 3); for (let y = 176; y < 220; y += 12) for (const a of [80, 119]) line(x, [[a - 5, y], [a + 5, y]], 3.4, '#d62a22');
        for (const s of [-1, 1]) { solid(x, ovalPath(100 + s * 45, 84, 10, 14), skin, 2.8, 3); solid(x, ovalPath(100 + s * 40, 68, 9, 14), '#e4e0e8', 2.4, 2.4); }
        const f = P('M58 74Q54 40 100 40Q146 40 142 74Q146 112 124 126Q100 138 76 126Q54 112 58 74Z'); solid(x, f, skin, 3, 5); x.save(); x.clip(f); for (const s of [-1, 1]) glow(x, 100 + s * 28, 98, 17, 'rgba(236,70,62,0.65)', 'rgba(236,70,62,0)'); x.restore();
        for (const s of [-1, 1]) { oval(x, 100 + s * 17, 78, 8.6, 9.6, '#fffdf6', 2.4); oval(x, 100 + s * 16, 80, 4.4, 5.2, INK, 0); oval(x, 101.6 + s * 16, 77.6, 1.6, 1.6, '#fff', 0); curve(x, `M${100 + s * 6} ${i ? 64 : 67}Q${100 + s * 18} ${i ? 54 : 60} ${100 + s * 31} ${i ? 62 : 67}`, 7, '#f4f0f4'); curve(x, `M${100 + s * 28} 76L${100 + s * 36} 72M${100 + s * 28} 81L${100 + s * 37} 82`, 1.8, 'rgba(130,46,40,0.55)'); }
        if (i) { paint(x, P('M84 112Q100 108 116 112Q116 132 100 132Q84 132 84 112Z'), '#6a1418', 2.4); oval(x, 100, 128, 9, 4, '#e2565a', 0); solid(x, boxPath(92, 111, 7, 7, 1), '#fffaf0', 1.4, 1); }
        solid(x, P('M100 101Q80 94 62 108Q52 116 50 106Q50 126 72 122Q90 120 100 111Q110 120 128 122Q150 126 150 106Q148 116 138 108Q120 94 100 101Z'), '#f4f0f4', 2.6, 3); solid(x, ovalPath(100, 95, 12, 10.6), '#e8886a', 2.6, 3); oval(x, 96, 91, 3.4, 2.4, 'rgba(255,255,255,0.65)', 0);
        solid(x, P('M54 58Q48 18 98 16Q150 14 146 56Q100 40 54 58Z'), '#3a4a6a', 3, 5, 0.3, 0.24); solid(x, P('M56 58Q100 36 148 56Q160 66 140 66Q100 50 66 66Q50 68 56 58Z'), '#2a3450', 2.8, 2.6); solid(x, ovalPath(98, 15, 6, 4.6), '#3a4a6a', 2.2, 2);
        if (!i) solid(x, P('M40 158Q30 180 38 222H58Q50 182 58 160Z'), '#fffaf0', 2.4, 3);   // the towel
    }
    // Referee Mirko in a 220 x 330 picture; i 1: the arm comes down
    function referee(x, i) {
        const skin = '#f6bd90';
        for (const s of [-1, 1]) { limb(x, [[110 + s * 20, 220], [110 + s * 22, 296]], [34, 26], '#2e2a3c', 3); solid(x, P(`M${110 + s * 22 - 18} 312Q${110 + s * 22 - 18} 296 ${110 + s * 22} 294Q${110 + s * 22 + 18} 296 ${110 + s * 22 + 18} 312Z`), '#1e1a26', 2.6, 2.4); }
        limb(x, [[70, 136], [48, 172], [66, 206]], [30, 24, 20], '#fffaf0', 3); solid(x, ovalPath(70, 212, 11, 12), skin, 2.6, 2.4);
        solid(x, P('M62 224Q58 150 66 132Q80 118 110 118Q140 118 154 132Q162 150 158 224Q110 236 62 224Z'), '#fffaf0', 3, 6); for (const a of [80, 96, 124, 140]) line(x, [[a, 126], [a, 224]], 5, '#2e2a3c'); solid(x, boxPath(60, 214, 100, 14, 4), '#2e2a3c', 2.6, 2.4); solid(x, boxPath(102, 213, 16, 16, 3), '#f2b828', 2, 2);
        for (const s of [-1, 1]) solid(x, ovalPath(110 + s * 36, 74, 8, 11), skin, 2.6, 2.4);
        solid(x, P('M74 62Q72 28 110 28Q148 28 146 62Q150 100 130 110Q110 120 90 110Q70 100 74 62Z'), skin, 3, 5); for (const s of [-1, 1]) { glow(x, 110 + s * 22, 86, 13, 'rgba(236,70,62,0.6)', 'rgba(236,70,62,0)'); oval(x, 110 + s * 14, 68, 7, 8, '#fffdf6', 2.2); oval(x, 110 + s * 13, 69, 3.6, 4.4, INK, 0); curve(x, `M${110 + s * 6} 56Q${110 + s * 16} 50 ${110 + s * 24} 56`, 4.6, '#7a4a2a'); }
        solid(x, P('M72 60Q66 20 108 22Q150 18 148 60Q144 42 124 40Q96 44 72 60Z'), '#7a4a2a', 2.8, 4); curve(x, 'M84 40Q104 28 132 34', 2, 'rgba(255,220,170,0.5)');
        paint(x, ovalPath(110, 100, 9, i ? 5 : 8), '#6a1418', 2.4); solid(x, P('M110 88Q98 84 90 93Q100 98 110 93Q120 98 130 93Q122 84 110 88Z'), '#7a4a2a', 2, 1.6); solid(x, ovalPath(110, 81, 8.6, 7.4), shade(skin, 0.94), 2.4, 2.4);
        for (const s of [-1, 1]) solid(x, P(`M110 123L${110 + s * 20} 113V135Z`), '#d62a22', 2.4, 2); solid(x, ovalPath(110, 124, 5, 5), '#d62a22', 2, 1);
        const el = i ? [184, 150] : [184, 116], ha = i ? [198, 192] : [186, 60]; limb(x, [[150, 136], el, ha], [32, 25, 20], '#fffaf0', 3); solid(x, ovalPath(ha[0], ha[1] + (i ? 8 : -8), 11, 12), skin, 2.6, 2.4); if (!i) { line(x, [[ha[0], 44], [ha[0], 26]], 11, INK); line(x, [[ha[0], 46], [ha[0], 27]], 6.4, skin); }
    }

    // ================================================================================ putting it on the screen
    const tex = (scene, key, w, h, fn) => { if (!scene.textures.exists(key)) image(scene, key, w, h, fn); return key; };
    // The whole village on one sheet, so that a phone can draw the crowd in one go. Frames: kind-up.
    function folk(scene) {
        if (scene.textures.exists('hall/folk')) return;
        const w = Math.ceil(90 * K), h = Math.ceil(132 * K), [c, x] = Brush.canvas(FOLK * w, 2 * h, 1), t = [];
        for (let i = 0; i < FOLK; i++) for (const up of [0, 1]) {
            x.save(); x.translate(i * w, up * h); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.scale(K, K); villager(x, i, up); x.restore();
            t.push([`${i}-${up}`, 0, i * w, up * h, w, h]);
        }
        const sheet = Brush.register(scene, 'hall/folk', c); for (const f of t) sheet.add(...f);
    }
    // The hall for fight `idx`, below depth 7. cheer(n) gets the village to its feet for n milliseconds.
    function show(scene, idx) {
        // only one hour of the day stays in memory, the big pictures are too much for a phone otherwise
        HOURS.forEach((_, i) => { if (i !== idx) for (const n of ['wall', 'ring', 'beam']) if (scene.textures.exists(`hall/${n}${i}`)) scene.textures.remove(`hall/${n}${i}`); });
        const T = HOURS[idx % HOURS.length], pic = (key, x, y, d) => scene.add.image(x, y, key).setScale(1 / K).setDepth(d);
        pic(tex(scene, 'hall/wall' + idx, W, 345, x => wall(x, T)), 0, 0, 0).setOrigin(0);
        folk(scene);
        const crowd = [], R = rng(31 + idx), shadeOf = Phaser.Display.Color.GetColor;
        for (let r = 0; r < 4; r++) {
            const s = 0.56 + r * 0.1, gap = 62 * s + 8, v = (150 + r * 34) * (0.6 + T.wall * 0.4);
            for (let a = -10 + (r % 2) * gap / 2; a < W + 20; a += gap) {
                const kind = Math.floor(R() * FOLK), o = pic('hall/folk', a + R() * 8 - 4, 262 + r * 26 + R() * 5, 1 + r * 0.1).setFrame(kind + '-0').setOrigin(0.5, 1).setScale(s / K).setTint(shadeOf(v, v * 0.94, Math.min(255, v * 1.02)));
                crowd.push({ o, kind, y: o.y, ph: R() * TAU, eager: R(), up: false });
            }
        }
        pic(tex(scene, 'hall/ring' + idx, W, H, x => ring(x, T)), 0, 0, 2).setOrigin(0);
        for (const i of [0, 1]) tex(scene, 'hall/dida' + i, 200, 222, x => dida(x, i));
        pic(tex(scene, 'hall/bike', 200, 130, bike), 60, 384, 3).setScale(0.5 / K);
        const imbro = pic('hall/dida0', 44, 424, 3.1).setOrigin(0.5, 1).setScale(0.56 / K);
        for (const a of [360, 664]) {
            pic(tex(scene, 'hall/lamp', 100, 70, lamp), a, 92, 4).setOrigin(0.5, 0);
            pic(tex(scene, 'hall/beam' + idx, 460, 660, x => { x.fillStyle = grad(x, 0, 0, 0, 660, T.light, T.light.replace(/[\d.]+\)$/, '0)')); x.fill(P('M196 0H264L460 660H0Z')); }), a, 150, 5).setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
        }
        let until = 0, level = 0, now = 0, shout = 0;
        return {
            cheer(ms, much = 1) { until = Math.max(until, now + ms); level = Math.max(now < until ? level : 0, much); },
            advise(ms) { shout = now + ms; },
            update(dt) {
                now += dt; const on = now < until; if (!on) level = 0;
                for (const c of crowd) {
                    const up = on && c.eager < level; if (up !== c.up) { c.up = up; c.o.setFrame(`${c.kind}-${up ? 1 : 0}`); }
                    c.o.y = c.y - (up ? Math.abs(Math.sin(now * 0.009 + c.ph)) * 13 : Math.sin(now * 0.002 + c.ph) * 1.4);
                }
                imbro.setTexture('hall/dida' + (on || now < shout ? 1 : 0)).y = 424 - (on ? Math.abs(Math.sin(now * 0.01)) * 8 : 0);
            },
        };
    }

    return { show, tex, referee };
})();
