// Everybody in the game, painted from a pose. Bodies are drawn in figure units, heads in a finer
// space of their own (HU to the unit) with the middle of the face at 0, 0. All look to the right.
const Figures = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb, add, sub, mix, lerp } = Brush;
    const LW = 0.8;          // ink round a body, in units
    const HU = 1 / 0.45;     // head units to the world unit
    const unit = (a, b) => { const v = sub(b, a), l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const across = u => [-u[1], u[0]];

    // ================================================================================ faces
    const FACE = {
        round:  'M-11.5 -7Q-13 6 -6 13Q2.5 19 10 12.5Q14.5 4 13 -7Z',
        oval:   'M-10.5 -7Q-11.5 6 -5 12.5Q2.6 18.6 8.8 12Q13 5 12 -7Z',
        long:   'M-10.5 -8Q-11.5 7 -5.5 16.5Q1 22.5 8 17.5Q13 9 12 -8Z',
        square: 'M-11.5 -8L-11.5 6Q-10.5 14.5 -4 17.5Q4 20.5 10.5 17Q14.5 10 13 -8Z',
        witch:  'M-9.8 -8Q-11 5 -4.5 12Q1 16 5.6 24Q10.6 22.5 9.6 14Q13 6 11.6 -8Z',
        fat:    'M-13 -8Q-17.5 6 -12 15Q0 24.5 13 15.5Q17 6 14 -8Z',
    };
    const MOOD = {
        calm: { open: 0, brow: 0 }, grit: { open: 0.3, brow: 1, teeth: true }, shout: { open: 1, brow: 1 }, hurt: { open: 0.8, eyes: 'shut' },
        ko: { open: 0.6, eyes: 'cross' },
    };

    function eyes(x, L, m) {
        const ex = [-1.2, 8.6], ey = -1.6, ink = L.ghost ? '#ff3420' : INK;
        ex.forEach((e, i) => {
            const w = i ? 2.9 : 3.4;
            if (m.eyes === 'cross') { line(x, [[e - 2.6, ey - 2.6], [e + 2.6, ey + 2.6]], 2, ink); line(x, [[e + 2.6, ey - 2.6], [e - 2.6, ey + 2.6]], 2, ink); return; }
            if (m.eyes === 'shut') { line(x, i ? [[e + 3, ey - 3], [e - 1.6, ey], [e + 3, ey + 2.6]] : [[e - 3, ey - 3], [e + 1.6, ey], [e - 3, ey + 2.6]], 2, ink); return; }
            if (L.ghost) glow(x, e, ey, 7, 'rgba(255,60,20,0.75)', 'rgba(255,40,10,0)');
            oval(x, e, ey, w, 4.1, L.ghost ? '#ffd040' : '#fffdf6', 1.2);
            oval(x, e + 0.9, ey + 0.3, 1.9, 2.3, L.eyes || INK, 0);
            oval(x, e + 0.9, ey + 0.3, 1.1, 1.4, INK, 0);
            oval(x, e + 1.5, ey - 0.6, 0.7, 0.7, '#fff', 0);
            if (L.lids) { // heavy lids
                x.save(); x.clip(ovalPath(e, ey, w, 4.1)); x.fillStyle = shade(L.skin, 0.86); x.fillRect(e - 5, ey - 5, 10, 5 - (1 - L.lids) * 4); x.restore();
                line(x, [[e - w, ey - (1 - L.lids) * 4], [e + w, ey - (1 - L.lids) * 4]], 1.2, INK);
            }
            if (L.lashes) curve(x, i ? `M${e + 1} ${ey - 4}Q${e + 3} ${ey - 4} ${e + 4.4} ${ey - 6}` : `M${e - 1} ${ey - 4}Q${e - 3} ${ey - 4} ${e - 4.6} ${ey - 6}`, 1.4, INK);
        });
        // brows: level, or drawn together for a fight
        const b = Math.max(m.brow || 0, L.mean || 0), w = L.browW || 2, c = L.brow || L.hair, y = ey - 5.2;
        if (m.eyes === 'cross') { curve(x, `M-5 ${y - 1}Q-1 ${y - 4} 2 ${y - 1.6}M6.4 ${y - 1.8}Q9 ${y - 4} 11.6 ${y - 1.2}`, w, c); return; }
        curve(x, `M-5.4 ${y - b * 1.6 + 0.4}Q-1 ${y - 2.4 + b * 1.6} 2.6 ${y - 0.4 + b * 2.4}M6 ${y - 0.4 + b * 2.4}Q9 ${y - 2.2 + b * 1.4} 12 ${y - b * 1.6}`, w, c);
    }
    function mouth(x, m, y = 8, w = 1) {
        if (m.open < 0.15) { curve(x, `M0 ${y + 1.4}Q4 ${y + 2.6} 7.6 ${y + 0.6}`, 1.3, INK); return; }
        const o = m.open, p = P(`M${4 - 5 * w} ${y}Q4 ${y + 1.4} ${4 + 5 * w} ${y}Q${4 + 4.6 * w} ${y + 6.6 * o} 4 ${y + 1 + 6 * o}Q${4 - 4.6 * w} ${y + 6.6 * o} ${4 - 5 * w} ${y}Z`);
        paint(x, p, '#7a1a1a', 1.2);
        x.save(); x.clip(p);
        if (m.teeth) { x.fillStyle = '#fffaf0'; x.fillRect(-4, y, 16, 3.4); for (const a of [1.6, 4, 6.4]) line(x, [[a, y], [a, y + 3.4]], 0.6, 'rgba(60,30,20,0.7)'); }
        else { x.fillStyle = '#fffaf0'; x.fillRect(-4, y, 16, 1.9); oval(x, 4, y + 6 * o + 1, 3.2, 2.2, '#e2565a', 0); }
        x.restore(); paint(x, p, null, 1.2);
    }
    function base(x, L, back) {
        // the back of the head, the face, rosy cheeks, the ear
        if (back !== false) solid(x, ovalPath(-1, -4, 14.4, 12.6), L.hair, 1.9, 2, 0.24, 0.12);
        const f = P(FACE[L.face]);
        solid(x, f, L.skin, 1.9, 2.6, 0.22, 0.35);
        x.save(); x.clip(f);
        const c = L.cheek || 'rgba(232,62,58,0.7)', out = c.replace(/[\d.]+\)$/, '0)');
        glow(x, -6.5, 5.5, 6, c, out); glow(x, 12, 5, 5, c, out);
        x.restore();
    }
    function ear(x, L) {
        solid(x, ovalPath(-12.2, 1.5, 3.1, 4.2), L.skin, 1.5, 1.2);
        curve(x, 'M-12.8 0Q-10.4 1 -11.8 3.4', 0.9, 'rgba(120,50,40,0.8)');
    }
    const nose = (x, L, rx = 4.1, ry = 3.7, cx = 5, cy = 3.2) => solid(x, ovalPath(cx, cy, rx, ry), L.nose || shade(L.skin, 0.93), 1.4, 1.2, 0.2, 0.45);

    // the hat both Dudeks wear; the good one has a carnation and a feather, the bad one horns
    function hat(x, L, m, flow) {
        const lift = m.eyes === 'cross' ? 7 : 0;
        x.save(); x.translate(0, -8.5 - lift); x.rotate(m.eyes === 'cross' ? -0.25 : -0.05);
        if (!L.ghost) { leaf(x, -8, -7, 21, 4.4, -2.05 - flow * 0.25, '#f8f2e2', 1.2); leaf(x, -8, -7, 14, 3.2, -2.55 - flow * 0.25, '#58a848', 1.1); }
        solid(x, P('M-11.5 0Q-12 -13 -8 -14.5Q0 -11.6 8 -14.5Q12 -13 11.5 0Z'), L.hat, 1.9, 2.6, 0.3, 0.2);
        paint(x, P('M-11.6 -6Q0 -2.6 11.6 -6L11.5 0L-11.5 0Z'), L.band, 1);
        solid(x, P('M-19.5 -2Q-10 -2.6 0 -1Q10 -2.6 19.5 -2Q17 4.6 0 4.6Q-17 4.6 -19.5 -2Z'), L.hat, 1.9, 1.6, 0.3, 0.3);
        if (L.ghost) for (const s of [-1, 1]) solid(x, P(`M${s * 6} -13Q${s * 13} -15 ${s * 12} -24Q${s * 19} -13 ${s * 10.5} -7Z`), '#a01418', 1.4, 1.6);
        else flower(x, -8.5, -5.5, 4.6, '#ee3a34', '#f6d050', 6);
        x.restore();
    }
    const curled = 'M4.6 5.4Q-1 3.6 -5 7.4Q-8 9 -9.6 4.4Q-10 11.5 -3.6 11.4Q2 11 4.6 8.4Q7.6 11 11 10.8Q17 10 16 3.6Q14.4 8 12 6.6Q8.6 3.6 4.6 5.4Z';

    // a kerchief tied at the nape, covering all but the face
    function kerchief(x, col, flow, sprig) {
        const ends = P(`M-10 9Q${-17 - flow * 6} ${12 - flow * 3} ${-21 - flow * 8} ${21 - flow * 9}L${-13 - flow * 5} ${20 - flow * 6}L${-11 - flow * 3} ${27 - flow * 8}Q-6 18 -7 11Z`);
        solid(x, ends, col, 1.7, 1.8, 0.28, 0.2);
        const p = P('M-9.4 14Q-18.5 6 -16 -7Q-13 -20 1 -19.5Q13 -19 14.6 -7.4Q6 -12.4 -1.4 -9.4Q-8.6 -6 -8.4 2Q-8.4 9 -5 13.6Q-7 16 -9.4 14Z');
        solid(x, p, col, 1.9, 2.6, 0.26, 0.24);
        x.save(); x.clip(p); sprig(); x.restore();
        paint(x, p, null, 1.9);
        curve(x, 'M13.4 -8.6Q5.4 -13.6 -2 -10.6Q-9.6 -7 -9.4 2Q-9.4 9 -6 13', 1.1, 'rgba(255,250,230,0.85)');
        solid(x, ovalPath(-9, 11.4, 3, 2.6), col, 1.4, 1);
    }

    const HEADS = {
        dudek(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
            eyes(x, L, m); mouth(x, m, 8.6);
            solid(x, P(curled), L.beard, 1.2, 1, 0.2, 0.25); nose(x, L);
            hat(x, L, m, flow);
        },
        regica(x, L, m, flow) {
            base(x, L);
            // a fringe parted in the middle under the kerchief
            solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q8 -5.4 4.6 -9.6Q0 -4.4 -6.8 -4.6Q-8.6 -2.6 -9.6 1Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            if (m.open < 0.15) { paint(x, P('M0.6 9.4Q2.6 7.8 4.4 8.9Q6.2 7.8 8 9.2Q4.6 13.2 0.6 9.4Z'), '#d8263a', 1); } else mouth(x, m, 8.4, 0.82);
            nose(x, L, 2.5, 2.3, 5.6, 4);
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b, r] of [[-11, -9, 3.4], [-3, -15, 3.4], [7, -14.5, 3], [-13, 2, 3], [-9.6, 8, 2]]) flower(x, a, b, r, '#fff6e4', '#f6c42c');
                for (const [a, b, t] of [[-7, -13, 0.4], [2, -17, 1], [-15, -4, 2], [-12, 6, 1.4], [11, -11, 0.6]]) leaf(x, a, b, 4.4, 1.6, t, '#7cc850', 0.6);
            });
            solid(x, ovalPath(-8.6, 8.4, 1.8, 1.8), '#f6c42c', 0.9, 0.6);
        },
        // the village witch: hooked nose, one tooth, wisps of grey
        coprnica(x, L, m, flow) {
            for (const [a, b, c] of [[-13, 10, -24], [-10, 14, -18], [-14, 4, -27]]) curve(x, `M${a} ${b}q${-6 - flow * 5} 4 ${c - a - flow * 6} ${12 - flow * 6}`, 1.8, '#a8a0b0');
            base(x, L); eyes(x, L, m); mouth(x, m, 10.4, 0.8);
            solid(x, boxPath(5, 10.2, 2, 3.4, 0.6), '#fff4b8', 0.7, 0.4);
            solid(x, P('M3.4 -2Q8 -5 11.4 0Q17.6 4 16.4 11.6Q13 8.6 9.6 8Q3.6 8 3.4 -2Z'), shade(L.skin, 0.94), 1.5, 1.4, 0.24, 0.4);
            oval(x, 10.4, 1.4, 1.5, 1.4, '#8a5a44', 0.7);
            for (const a of [-8, -5.6]) curve(x, `M${a} -5q3 -7 8 -7`, 1.4, '#b8b0c0');
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b] of [[-11, -9], [-3, -15], [7, -15], [-14, 1], [-9.8, 8], [3, -18], [-7, -17]]) { x.fillStyle = '#e8b030'; x.fill(starPath(a, b, 2.4)); }
            });
        },
        // an old village woman with round glasses and a kind face: Mamica and teta Jaga
        baka(x, L, m, flow) {
            base(x, L);
            solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q8 -5.4 4.6 -9.6Q0 -4.4 -6.8 -4.6Q-8.6 -2.6 -9.6 1Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            for (const [a, b, r] of [[-1, -1.4, 5.4], [9, -1.4, 4.8]]) { paint(x, ovalPath(a, b, r, 5.4), 'rgba(190,225,255,0.18)', 1.3, '#e8b838'); line(x, [[a - 2.4, b - 3], [a - 0.6, b - 3.8]], 1.1, 'rgba(255,255,255,0.8)'); }
            curve(x, 'M-6.6 7Q-5 9 -5.6 11.4M12 7Q11 9 11.4 10.6', 1, 'rgba(130,60,50,0.7)');
            nose(x, L, 3.4, 3, 5.4, 4); mouth(x, m, 9, 0.8);
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b] of [[-11, -9], [-3, -15], [7, -15], [-14, 1], [-9.8, 8], [3, -18], [-7, -17], [-13, -4], [0, -12]]) oval(x, a, b, 1.5, 1.5, L.dots, 0);
            });
        },
        // the parish priest: a white beard under a black biretta
        zupnik(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-13.6 -8L-8 -8Q-7 -1 -9 6Q-13 6 -14.6 1Z'), L.hair, 1.1, 1);
            eyes(x, L, m);
            const b = P('M-10 3Q-7 7 -3 7.6Q4 4.4 13 6.4Q15.6 14 11 21Q6 29 1 24Q-9 20 -10 3Z');
            solid(x, b, L.beard, 1.5, 2, 0.2, 0.4);
            for (const [a, c] of [[-4, 12], [1, 15], [6, 14], [3, 20], [-1, 19]]) curve(x, `M${a} ${c}q1.4 3 0 5`, 0.9, 'rgba(90,80,110,0.5)');
            mouth(x, { ...m, open: Math.max(0.2, m.open) }, 9, 0.7); nose(x, L);
            solid(x, P('M-13 -8L-14.6 -19L-6 -22L4 -21L14.4 -19.6L13 -8.6Q0 -5 -13 -8Z'), L.hat, 1.9, 2.4, 0.3, 0.26);
            curve(x, 'M-6 -22Q-3 -15 -5 -8M4 -21Q6 -15 5 -7.6', 1, 'rgba(170,150,210,0.5)');
            oval(x, 0, -23, 2.8, 2.2, '#8a2a6a', 1.1);
        },
        // drowned in the Drava: green, swollen and hung with weed
        utopljenik(x, L, m, flow) {
            solid(x, P('M-15 8Q-19 -14 -2 -18Q14 -19 14.6 -6L10 -10L6 -7L1 -11L-5 -6L-7 4L-10 14Z'), L.hair, 1.9, 2, 0.3, 0.16);
            base(x, L, false);
            eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.5, m.open), teeth: false }, 9, 0.95);
            nose(x, L, 3.4, 3, 5.4, 3.6);
            solid(x, P('M-13 -3Q-15 -17 1 -18Q14 -18 14.4 -6Q11 -12 8.6 -5Q5 -13 1.6 -6Q-2 -12 -5 -3Q-8 -8 -8.6 4L-11.4 9Z'), L.hair, 1.4, 1.4, 0.3, 0.2);
            for (const [a, b, l] of [[-12, 4, 18], [-9, 8, 15], [12, -6, 13]]) { curve(x, `M${a} ${b}q${-3 - flow * 5} ${l * 0.5} 1 ${l}`, 2.8, INK); curve(x, `M${a} ${b}q${-3 - flow * 5} ${l * 0.5} 1 ${l}`, 1.6, '#4a9a4a'); }
            for (const [a, b] of [[-4, 9], [11, 9]]) paint(x, P(`M${a} ${b}q-2 3 0 4.4q2 -1.4 0 -4.4Z`), '#a8e8f0', 0.7);
        },
        kostur(x, L, m) {
            const s = P('M-13 -4Q-14 -18 1 -18.6Q15 -18 14.4 -4Q14.6 3 10.6 5L10 11Q9.6 15 4.6 15Q-2 15 -2.6 9L-7 7Q-12.6 5 -13 -4Z');
            solid(x, s, L.skin, 1.9, 3, 0.26, 0.4);
            if (m.open > 0.4) solid(x, P('M-4 13Q3 17 9.6 13L9 19Q3 22 -3 18.6Z'), shade(L.skin, 0.9), 1.5, 1.4);
            for (const [a, r] of [[-1.4, 4.2], [8.4, 3.7]]) {
                oval(x, a, -2, r, 4.4, '#1c1024', 1.2);
                if (m.eyes !== 'cross') { glow(x, a + 0.8, -1.6, 4.6, L.glow || 'rgba(120,240,255,0.9)', 'rgba(60,120,255,0)'); oval(x, a + 0.8, -1.6, 1.2, 1.4, '#fff', 0); }
            }
            paint(x, P('M4.6 3L2.8 7L6.6 7Z'), '#1c1024', 0.7);
            line(x, [[-1.6, 10.8], [10, 10.8]], 1.1, INK); for (const a of [0.6, 3, 5.4, 7.8]) line(x, [[a, 8.8], [a, 13]], 0.9, INK);
            curve(x, 'M-7 -16L-5 -12L-8 -9.6L-5.6 -7', 1, 'rgba(60,40,50,0.7)');
            if (L.hat) {
                // the bowmen among the dead still wear their straw hats
                solid(x, P('M-10.6 -11Q-12 -22 -6 -23Q2 -24.4 9 -22.4Q12.6 -20 11.4 -11Z'), L.hat, 1.8, 2.4);
                paint(x, P('M-10.8 -14.4Q0 -11.4 11.4 -14.4L11.4 -10.6L-10.6 -10.6Z'), L.band, 1);
                solid(x, P('M-20 -11.4Q-8 -14 0 -11.6Q10 -14 19.6 -12.4Q18 -6 0 -6.8Q-14 -6 -20 -11.4Z'), L.hat, 1.8, 1.6);
                for (const a of [-14, -8, -2, 5, 13]) line(x, [[a, -10.6], [a + 2.4, -8]], 0.8, 'rgba(110,60,20,0.7)');
            }
        },
        vukodlak(x, L, m) {
            const wide = m.open > 0.6 ? 1 : 0;
            for (const [a, k] of [[-9, 0.8], [0, 1]]) {
                solid(x, P(`M${a - 4} -11L${a - 5} -27Q${a + 3} -23 ${a + 7} -12Z`), shade(L.skin, k), 1.8, 1.8);
                paint(x, P(`M${a - 2} -13L${a - 3} -22Q${a + 2} -19 ${a + 4} -13Z`), '#a85a6a', 0.7);
            }
            // lower jaw, then the skull and muzzle over it, and a ragged ruff behind the cheek
            solid(x, P(`M0 5L20 ${7 + wide * 6}Q22 ${10 + wide * 6} 17 ${12 + wide * 6}L2 13Z`), shade(L.skin, 0.86), 1.6, 1.4);
            if (wide) { paint(x, P('M4 4L21 5L19 13L4 9Z'), '#8a1a24', 0.6); curve(x, 'M6 8Q12 11 18 11', 2, '#e8606a'); }
            solid(x, P('M-14 -2Q-14 -15 0 -15.6Q8 -15.4 11 -7Q19 -5 25 -1Q27 3 22 6L6 8Q3 13 -2 13L-5 20L-8 14L-14 18L-13 10L-19 9L-14 4Z'), L.skin, 1.9, 2.8, 0.28, 0.24);
            for (const [a, b] of [[-9, 6], [-6, 11], [-11, 0]]) curve(x, `M${a} ${b}l-4 3`, 1.1, 'rgba(20,14,30,0.6)');
            for (const a of [11, 15, 19]) paint(x, P(`M${a} 6L${a + 1.4} 11L${a + 3} 5.6Z`), '#fffaf0', 0.8);
            oval(x, 24, -0.6, 2.7, 2.1, '#2a1a2a', 1);
            if (m.eyes === 'cross') { line(x, [[2, -7], [8, -2]], 2, INK); line(x, [[8, -7], [2, -2]], 2, INK); }
            else { glow(x, 6, -4, 8, 'rgba(255,200,40,0.8)', 'rgba(255,160,20,0)'); paint(x, P('M1.6 -5.4Q6 -8 10 -3.4Q5.6 -1 1.6 -5.4Z'), '#ffe04a', 1.1); oval(x, 6.6, -4.2, 1, 1.9, INK, 0); }
            line(x, [[0, -9], [9, -5.6]], 2.4, INK);
        },
        vrazic(x, L, m) {
            for (const s of [-1, 1]) solid(x, P(`M${s * 6} -12Q${s * 15} -14 ${s * 12} -26Q${s * 21} -14 ${s * 11.5} -5Z`), L.horn, 1.5, 1.6);
            solid(x, P('M-9 -4L-24 -9Q-20 3 -9 5Z'), L.skin, 1.6, 1.6); paint(x, P('M-11 -2L-20 -6Q-17 1 -11 2Z'), shade(L.skin, 0.7), 0.6);
            base(x, L, false);
            eyes(x, L, m);
            mouth(x, { ...m, open: Math.max(0.5, m.open), teeth: true }, 8.4, 1.05);
            solid(x, P('M2 1Q8 -3 13 1.6Q13.6 6.6 8 6.8Q2 7 2 1Z'), shade(L.skin, 1.12), 1.4, 1.2); for (const a of [6.4, 9.8]) oval(x, a, 4, 1, 1.4, INK, 0);
            solid(x, P('M0 16L5 27Q8 22 8 16Z'), '#1c1218', 1.2, 0.8);
            solid(x, P('M-8 -10Q-4 -19 3 -13Q8 -19 11 -10Q2 -13 -8 -10Z'), '#1c1218', 1.3, 1);
        },
        // the gendarme of hell: a spiked helmet, whiskers and nothing behind the eyes but fire
        zandar(x, L, m) {
            base(x, L); ear(x, L);
            eyes(x, L, m); mouth(x, { ...m, teeth: true }, 10.4, 0.9);
            solid(x, P('M-12 -4L-7.6 -5L-7 6Q-4 11 4.6 6Q9 10 13 5L13 -4L15.6 2Q18 13 9 13.6Q5 13 4.6 10Q1 17 -8 14.6Q-13 10 -12 -4Z'), L.beard, 1.4, 1.4, 0.24, 0.24);
            nose(x, L);
            solid(x, P('M-15 -7Q-16 -23 0 -24Q15 -23 15 -7.6Q0 -13 -15 -7Z'), L.hat, 1.9, 3, 0.34, 0.34);
            solid(x, P('M-16.4 -8.6Q0 -15 16 -9L20 -4Q12 -7.6 0 -8.6Q-10 -8 -17 -3Z'), shade(L.hat, 0.7), 1.6, 1.2);
            solid(x, P('M-2.4 -23L0.4 -38L3 -23Z'), '#f2bc34', 1.4, 1); solid(x, ovalPath(0.4, -23.4, 4.6, 2.4), '#f2bc34', 1.3, 1);
            // the two-headed eagle, more or less
            solid(x, P('M5 -20L8 -17L14 -20L13 -13L9 -10L4 -13Z'), '#f2bc34', 1, 0.8); oval(x, 9, -15, 1.6, 1.8, '#d62a22', 0.6);
        },
        // Grobar Štef: a battered top hat with a grave candle burning on the brim
        grobar(x, L, m) {
            solid(x, P('M-14 -6Q-19 8 -16 20L-11 16L-9 22L-7 6Z'), L.hair, 1.6, 1.8);
            base(x, L); ear(x, L);
            curve(x, 'M-4 4Q-1 6 2 4.4M7 4.4Q10 6 12 4', 1.2, 'rgba(60,30,60,0.7)');
            eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.35, m.open), teeth: true }, 11, 1);
            solid(x, P('M-10 10Q-5 22 4 23Q12 22 12 11L15 16L12 27L8 24L5 33L1 26L-4 31L-5 23L-11 24Z'), L.beard, 1.5, 1.8, 0.26, 0.2);
            nose(x, L, 4.4, 5, 5.6, 4);
            solid(x, P('M-11.6 -8L-13 -31Q-4 -29 1 -32Q8 -29 14 -30L11.6 -8.6Z'), L.hat, 1.9, 2.8, 0.34, 0.24);
            paint(x, P('M-12 -14.6Q0 -11 12 -14.6L11.8 -9L-11.8 -9Z'), L.band, 1);
            solid(x, boxPath(-9, -26, 6, 6, 0.6), '#6a5a4a', 0.9, 0.7); line(x, [[-9.6, -24], [-7, -26.6]], 0.8, '#d8c8a0');
            solid(x, P('M-22 -10Q-10 -13 0 -10.6Q12 -13 22 -10Q20 -4.6 1 -5Q-18 -4.4 -22 -10Z'), L.hat, 1.9, 1.8, 0.34, 0.3);
            solid(x, P('M12 -10L12.4 -19L17.4 -19L18 -10Q15 -8.6 12 -10Z'), '#fff2cc', 1.2, 1);
            glow(x, 15, -25, 15, 'rgba(255,170,50,0.75)', 'rgba(255,120,20,0)'); paint(x, P('M15 -31Q19.4 -24 15 -20Q10.6 -24 15 -31Z'), '#ffd048', 1, '#e8641c');
        },
    };

    // ================================================================================ bodies
    // Outlines along the spine, neck to hips: [t, distance to the front, distance to the back]
    const BUILD = {
        man:   [[0, 3.6, 4], [0.14, 6.2, 6.2], [0.34, 6.8, 6.2], [0.6, 5.8, 5.2], [0.86, 5.4, 5.4], [1, 5, 5.4]],
        woman: [[0, 3, 3.4], [0.15, 5, 5], [0.36, 6.8, 5], [0.62, 4.4, 4], [0.86, 4.6, 5], [1, 5, 5.6]],
        lean:  [[0, 3.2, 3.6], [0.14, 5.4, 5.6], [0.36, 5.4, 5.6], [0.66, 4.7, 4.5], [1, 4.6, 5]],
        pot:   [[0, 3.6, 4], [0.16, 5.8, 6], [0.4, 7.6, 5.8], [0.68, 9.8, 5.6], [0.9, 7.6, 5.6], [1, 5.4, 5.6]],
        ox:    [[0, 4.6, 5.4], [0.14, 8.8, 8.8], [0.36, 10, 8.6], [0.66, 9, 7.2], [1, 7, 7.2]],
    };

    // The body of one figure in one pose. Costumes ask it for points on the torso.
    function body(L, p) {
        const u = unit(p.N, p.H), fw = [u[1], -u[0]];         // down the spine, and out through the chest
        const top = add(p.N, u, -0.4), bot = add(p.H, u, 1.8), prof = BUILD[L.build];
        const reach = (t, k) => {
            t = Math.max(0, Math.min(1, t));
            for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) {
                const f = (t - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]);
                return mix(prof[i - 1][k], prof[i][k], (1 - Math.cos(f * Math.PI)) / 2);
            }
        };
        // t down the spine; f from -1 at the back edge to 1 at the front one
        const at = (t, f) => add(lerp(top, bot, t), fw, f >= 0 ? reach(t, 1) * f : reach(t, 2) * f);
        const strip = (t0, t1, f0, f1) => {
            const pts = [];
            for (let i = 0; i <= 14; i++) pts.push(at(mix(t0, t1, i / 14), typeof f1 === 'function' ? f1(i / 14) : f1));
            for (let i = 14; i >= 0; i--) pts.push(at(mix(t0, t1, i / 14), f0));
            return polyPath(pts);
        };
        const q = (...pts) => pts.map(v => `${v[0]} ${v[1]}`).join(' ');
        let d = `M${q(at(0, 1))}`;
        for (let i = 1; i <= 18; i++) d += `L${q(at(i / 18, 1))}`;
        d += `Q${q(add(bot, u, 2.4), at(1, -1))}`;
        for (let i = 17; i >= 0; i--) d += `L${q(at(i / 18, -1))}`;
        const outline = P(d + `Q${q(add(top, u, -2), at(0, 1))}Z`);
        return { u, fw, at, strip, outline, hipF: add(add(p.H, fw, 1.6), u, 0.6), hipB: add(p.H, fw, -1.8), shF: at(0.15, 0.12), shB: at(0.13, -0.05) };
    }

    const seam = (x, c, u, w, lw, col) => { const n = across(u); line(x, [add(c, n, -w), add(c, n, w)], lw, col); };

    function hand(x, L, el, ha, far, open) {
        const u = unit(el, ha), n = across(u), k = L.fist || 1, col = far ? shade(L.gloves || L.skin, 0.84) : L.gloves || L.skin;
        const c = add(ha, u, 0.7);
        if (open) {
            for (const a of [-1, 0, 1]) limb(x, [add(c, n, a * 1.3 * k), add(add(c, u, 3.7 * k), n, a * 2 * k)], [1.7 * k, 1.4 * k], col, 0.6);
            limb(x, [c, add(add(c, u, 1.4 * k), n, -3.4 * k)], [1.8 * k, 1.5 * k], col, 0.6);
            solid(x, ovalPath(c[0], c[1], 2.5 * k, 2.5 * k), col, 0.7, 0.7);
            return;
        }
        x.save(); x.translate(c[0], c[1]); x.rotate(Math.atan2(u[1], u[0])); x.scale(k, k);
        solid(x, boxPath(-2.4, -2.7, 5.4, 5.4, 2.2), col, 0.75, 0.9);
        for (const b of [-1.2, 0.1, 1.4]) line(x, [[1.1, b], [2.7, b]], 0.4, 'rgba(90,30,20,0.75)');
        solid(x, P('M-1.8 -1.4Q0 -3.6 1.8 -1.7Q2 0.2 0 0.2Q-1.4 0.4 -1.8 -1.4Z'), col, 0.55, 0.5);
        x.restore();
    }
    function arm(x, L, sh, el, ha, far, open) {
        const a = L.arm || 1, u = unit(el, ha), w = add(ha, u, -1.6), up = unit(sh, el);
        const skin = far ? shade(L.skin, 0.82) : L.skin, top = L.shirt || L.skin, cloth = far ? shade(top, 0.8) : top;
        const w5 = v => v.map(q => q * a);
        hand(x, L, el, ha, far, open);
        if (L.sleeve === 'linen') {
            // a full linen sleeve gathered at the wrist and embroidered twice over
            limb(x, [sh, lerp(sh, el, 0.5), el, lerp(el, w, 0.55), w], w5([6.6, 7.4, 7.4, 7.6, 5]), cloth, LW);
            const b = lerp(sh, el, 0.62);
            seam(x, b, up, 3.2 * a, 1.5, L.stitch); seam(x, b, up, 3 * a, 0.45, '#ffe9a0');
            seam(x, add(w, u, -0.4), u, 2.3 * a, 1.2, L.stitch);
            curve(x, `M${lerp(el, w, 0.2).join(' ')}L${lerp(el, w, 0.75).join(' ')}`, 0.45, 'rgba(90,70,110,0.45)');
        } else if (L.sleeve === 'long') {
            limb(x, [sh, lerp(sh, el, 0.5), el, w], w5([6.8, 6.4, 5.8, 5]), cloth, LW);
            seam(x, add(w, u, -0.7), u, 2.3 * a, 0.6, 'rgba(30,16,20,0.7)');
            curve(x, `M${add(el, across(u), 1.4).join(' ')}L${add(lerp(el, sh, 0.25), across(up), -1).join(' ')}`, 0.5, 'rgba(30,16,20,0.45)');
        } else {
            // bare arms: shoulder, biceps, elbow, forearm, wrist
            limb(x, [sh, lerp(sh, el, 0.45), el, lerp(el, w, 0.35), w], w5([7, 6.5, 4.8, 5.7, 3.8]), skin, LW);
            const m = add(lerp(sh, el, 0.5), across(up), 1.1 * a);
            x.lineWidth = 0.5; x.strokeStyle = 'rgba(110,50,40,0.5)'; x.beginPath(); x.arc(m[0], m[1], 1.9 * a, 0.3, 2.4); x.stroke();
            if (L.sleeve === 'rolled') {
                limb(x, [sh, lerp(sh, el, 0.5), lerp(sh, el, 0.92)], w5([7.2, 7, 6.6]), cloth, LW);
                seam(x, lerp(sh, el, 0.86), up, 3.1 * a, 1.5, shade(cloth, 1.35));
            }
        }
    }

    function foot(x, L, kn, ft, far) {
        // square to the shin in the air, flat when it carries weight
        const s = sub(ft, kn); let r = Math.atan2(s[1], s[0]) - Math.PI / 2;
        if (ft[1] > 61 && Math.abs(r) < 0.9) r = 0; else if (ft[1] > 55 && Math.abs(r) < 0.9) r *= 0.6;
        const c = far ? shade(L.shoes, 0.8) : L.shoes, k = L.foot || 1;
        x.save(); x.translate(ft[0], ft[1]); x.rotate(r); x.scale(k, Math.min(k, 1.05));
        solid(x, P('M-3 -2.6Q0.6 -4 2.9 -1.6Q6.8 -1.4 6.8 1.7L-3.1 1.7Z'), c, LW, 0.9, 0.24, 0.35);
        line(x, [[-3, 1.9], [6.7, 1.9]], 0.9, INK);
        x.restore();
    }
    function leg(x, L, hp, kn, ft, far) {
        const g = L.leg || 1, cloth = far ? shade(L.pants, 0.8) : L.pants, boot = far ? shade(L.shoes, 0.8) : L.shoes, w = v => v.map(q => q * g);
        const mid = lerp(hp, kn, 0.5), shin = unit(kn, ft), ankle = add(ft, shin, -0.6);
        foot(x, L, kn, ft, far);
        if (L.legs === 'boots') {
            // wide linen gaće gathered into tall boots
            const cuff = lerp(kn, ft, 0.36);
            limb(x, [cuff, lerp(kn, ft, 0.7), ankle], w([6.6, 5.6, 4.8]), boot, LW);
            limb(x, [hp, mid, kn, cuff], w([9.4, 9.2, 8.2, 6.8]), cloth, LW);
            seam(x, add(cuff, shin, 0.7), shin, 3.2 * g, 1.1, L.bootTop);
        } else {
            limb(x, [hp, mid, kn, lerp(kn, ft, 0.4), lerp(kn, ft, 0.88)], w([9.4, 8.8, 7, 6.8, 6]), cloth, LW);
            seam(x, lerp(kn, ft, 0.84), shin, 2.9 * g, 0.6, 'rgba(20,10,16,0.5)');
        }
        const n = across(shin);
        for (const q of [-0.8, 0.9]) { const a = add(kn, shin, q); line(x, [add(a, n, -2.6), add(add(a, n, -0.4), shin, 0.5)], 0.5, 'rgba(40,24,40,0.45)'); }
        if (L.patch && !far) { const c = add(lerp(hp, kn, 0.82), across(unit(hp, kn)), -1); x.save(); x.translate(c[0], c[1]); x.rotate(0.2); solid(x, boxPath(-2, -2, 4, 4.2, 0.4), L.patch, 0.5, 0.4); line(x, [[-1.4, -1.3], [1.4, -1.3]], 0.35, '#fff4d8'); x.restore(); }
    }

    // a wide folk skirt that follows the knees, with a pleated hem and a flowered apron
    function skirt(x, L, p, B) {
        const { u, fw } = B, wB = add(add(p.H, u, -2.6), fw, -5.2), wF = add(add(p.H, u, -2.6), fw, 4.8);
        const out = (k, t) => add(p.H, sub(k, p.H), t), kB = out(p.BK, 1.72), kF = out(p.FK, 1.72);
        const o = Math.hypot(kB[0] - kF[0], kB[1] - kF[1]) > 0.5 ? unit(kF, kB) : [-fw[0], -fw[1]];
        // when the legs cross, the hem still runs from the back of the skirt to the front of it
        const s = o[0] * -fw[0] + o[1] * -fw[1] >= 0 ? 1 : -1, sway = p.flow;
        const hB = add(add(s > 0 ? kB : kF, o, 5.6 * s), fw, -sway * 3.4), hF = add(s > 0 ? kF : kB, o, -5.6 * s);
        const mid = lerp(hB, hF, 0.5), low = add(mid, sub(mid, p.H), 0.14);
        const hem = t => { const a = lerp(hB, low, t), b = lerp(low, hF, t); return lerp(a, b, t); };
        const d = (a, b) => `${a[0]} ${a[1]} ${b[0]} ${b[1]}`;
        const c1 = add(lerp(wB, hB, 0.35), fw, -1.6), c2 = add(lerp(wF, hF, 0.35), fw, 1.6);
        const shape = P(`M${wB.join(' ')}Q${d(c1, hB)}Q${d(low, hF)}Q${d(c2, wF)}Z`);
        solid(x, shape, L.skirt, LW, 1.8, 0.24, 0.3);
        x.save(); x.clip(shape);
        const w = t => lerp(wB, wF, t);
        for (let t = 0.08; t < 1; t += 0.12) line(x, [lerp(w(t), hem(t), 0.2), hem(t)], 0.5, 'rgba(70,50,100,0.4)');
        const ring = (k, lw, c) => { x.beginPath(); for (let t = -0.02; t <= 1.03; t += 0.05) { const q = lerp(w(t), hem(t), k); x.lineTo(q[0], q[1]); } x.lineWidth = lw; x.strokeStyle = c; x.stroke(); };
        ring(0.95, 1.9, L.hem); ring(0.85, 0.7, L.hem); ring(0.95, 0.5, '#ffe9a0');
        if (L.robe) { x.restore(); paint(x, shape, null, LW); return; }
        // the apron covers the front half
        const ts = [0, 0.25, 0.5, 0.75, 1].map(k => mix(0.5, 1.02, k)), ap = polyPath([...ts.map(w), ...ts.reverse().map(t => lerp(w(t), hem(t), 0.86))]);
        solid(x, ap, L.apron, LW, 1.2, 0.26, 0.24);
        x.save(); x.clip(ap);
        ring(0.8, 1.1, L.trim); ring(0.72, 0.5, L.trim);
        for (const [t, k, r, c] of [[0.62, 0.55, 1.7, 0], [0.8, 0.5, 2.1, 1], [0.95, 0.58, 1.6, 0], [0.72, 0.28, 1.2, 1], [0.9, 0.26, 1.2, 0]]) {
            const q = lerp(w(t), hem(t), k);
            leaf(x, q[0], q[1] + r, 2.6, 0.9, 0.5, '#6cb84c', 0.35); leaf(x, q[0], q[1] + r, 2.6, 0.9, 2.6, '#6cb84c', 0.35);
            flower(x, q[0], q[1], r, L.posies[c], '#f6d23c');
        }
        x.restore(); x.restore();
        paint(x, shape, null, LW);
    }

    function belt(x, L, B) {
        x.save(); x.clip(B.outline);
        solid(x, B.strip(0.84, 0.99, -1.1, 1.1), L.belt, 0.7, 0.8, 0.26, 0.3);
        x.restore();
        const c = B.at(0.915, 0.62), a = Math.atan2(B.u[1], B.u[0]) - Math.PI / 2;
        x.save(); x.translate(c[0], c[1]); x.rotate(a);
        solid(x, boxPath(-1.7, -1.5, 3.4, 3, 0.6), '#f2bc34', 0.6, 0.5); x.strokeStyle = '#8a5a14'; x.lineWidth = 0.4; x.strokeRect(-0.7, -0.6, 1.4, 1.2);
        x.restore();
    }
    function sash(x, L, B, flow) {
        // tassels first, streaming from the back hip
        const o = B.at(0.93, -0.92);
        for (const k of [0, 1]) {
            const a = 2.0 + flow * 0.95 - k * 0.34, m = add(o, [Math.cos(a) * 4, Math.sin(a) * 4]), e = add(m, [Math.cos(a + flow * 0.3) * 5, Math.sin(a + flow * 0.3) * 5]);
            limb(x, [o, m, e], [2.2, 2.2, 1.9], L.belt, 0.6);
            for (let j = -1; j <= 1; j++) line(x, [e, add(e, [Math.cos(a + j * 0.3) * 2.2, Math.sin(a + j * 0.3) * 2.2])], 0.6, L.trim);
        }
        x.save(); x.clip(B.outline);
        solid(x, B.strip(0.79, 1.01, -1.1, 1.1), L.belt, 0.7, 0.8, 0.24, 0.3);
        for (const t of [0.86, 0.94]) line(x, [B.at(t, -1), B.at(t, 0), B.at(t, 1)], 0.45, L.trim);
        x.restore();
    }

    // What everyone wears over the torso.
    const TORSO = {
        folk(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.4);
            x.save(); x.clip(B.outline);
            // an open embroidered vest: the shirt shows down the front
            const edge = t => 0.3 + Math.sin(t * Math.PI) * 0.12;
            solid(x, B.strip(-0.05, 1.05, -1.3, edge), L.vest, LW, 1.2, 0.3, 0.2);
            solid(x, B.strip(-0.05, 1.05, 0.84, 1.3), L.vest, 0.6, 0.6, 0.3, 0.2);
            const hemline = []; for (let t = 0; t <= 1; t += 0.1) hemline.push(B.at(t, edge(t) - 0.13)); line(x, hemline, 0.55, L.trim);
            const f = B.at(0.42, -0.36);
            leaf(x, f[0], f[1] + 1.4, 3.6, 1.2, 0.5, '#4a9a3a', 0.4); leaf(x, f[0], f[1] + 1.4, 3.6, 1.2, 2.6, '#4a9a3a', 0.4);
            flower(x, f[0], f[1], 2.1, L.belt);
            for (let i = 0; i < 4; i++) oval(x, ...B.at(0.2 + i * 0.17, 0.56), 0.62, 0.62, L.trim, 0.35);
            x.restore(); paint(x, B.outline, null, LW);
            // a bow at the collar
            const c = B.at(0.1, 0.62); for (const s of [-1, 1]) solid(x, ovalPath(c[0] + s * 1.5, c[1] + 0.3, 1.6, 1, s * 0.4), L.belt, 0.5, 0.4);
            sash(x, L, B, p.flow);
        },
        blouse(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.4);
            x.save(); x.clip(B.outline);
            if (L.shawl) {
                solid(x, B.strip(-0.05, 0.62, -1.3, t => 1.3 - t * 1.5), L.shawl, LW, 1.2);
                for (let i = 0; i < 9; i++) { const q = B.at(0.04 + i * 0.065, 1.2 - i * 0.165); line(x, [q, add(q, [0.4, 2.6])], 0.6, L.trim); }
            } else {
                solid(x, B.strip(0.22, 1.05, -1.3, 0.12), L.vest, 0.7, 1, 0.26, 0.2); solid(x, B.strip(0.22, 1.05, 0.88, 1.3), L.vest, 0.6, 0.6, 0.26, 0.2);
                for (let i = 0; i < 4; i++) line(x, [B.at(0.4 + i * 0.13, 0.16), B.at(0.47 + i * 0.13, 0.86)], 0.5, L.trim);
                flower(x, ...B.at(0.5, -0.42), 1.8, '#fff6e4', '#f6c42c');
            }
            x.restore(); paint(x, B.outline, null, LW);
            if (!L.shawl) for (const [t, r] of [[0.1, 0.75], [0.17, 0.95]]) for (let i = 0; i < 7; i++) oval(x, ...B.at(t + Math.sin(i / 6 * Math.PI) * 0.05, -0.1 + i * 0.17), r, r, '#e8303a', 0.4);
            sash(x, L, B, p.flow);
        },
        // a wet linen shirt in tatters, with weed across it
        rags(x, L, p, B) {
            solid(x, B.outline, L.skin, LW, 1.6);
            x.save(); x.clip(B.outline);
            const pts = [B.at(-0.05, -1.3), B.at(-0.05, 1.3), B.at(0.55, 1.2), B.at(0.48, 0.7), B.at(0.7, 0.5), B.at(0.6, 0.1), B.at(0.9, -0.2), B.at(0.78, -0.5), B.at(1.05, -1.2)];
            solid(x, polyPath(pts), L.shirt, LW, 1.4, 0.3, 0.2);
            for (const [t, f] of [[0.2, 0.5], [0.36, -0.2]]) curve(x, `M${B.at(t, f).join(' ')}q1.6 1.4 0.6 4`, 0.6, 'rgba(20,50,60,0.7)');
            for (const t of [0.5, 0.64, 0.78]) curve(x, `M${B.at(t, 0.95).join(' ')}Q${B.at(t + 0.06, 0.6).join(' ')} ${B.at(t, 0.35).join(' ')}`, 0.6, 'rgba(20,60,60,0.7)');
            const w = [B.at(0.05, -0.8), B.at(0.35, 0), B.at(0.6, 0.9)]; line(x, w, 2, INK); line(x, w, 1.2, '#4a9a4a');
            for (const k of [0.2, 0.5, 0.8]) { const q = lerp(w[0], w[2], k); leaf(x, q[0], q[1], 3.4, 1.1, 1.4 + k, '#5cb04c', 0.4); }
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        fur(x, L, p, B) {
            solid(x, B.outline, L.skin, LW, 2, 0.3, 0.2);
            x.save(); x.clip(B.outline);
            solid(x, B.strip(0.1, 1.05, 0.25, 1.3), L.belly, 0.5, 1.2, 0.2, 0.2);
            const R = rng(7); for (let i = 0; i < 34; i++) { const q = B.at(R(), R() * 2 - 1); line(x, [q, add(q, [-1 + R(), 2 + R() * 1.4])], 0.55, i % 3 ? 'rgba(24,16,36,0.5)' : 'rgba(255,240,220,0.35)'); }
            x.restore(); paint(x, B.outline, null, LW);
            // tufts down the back
            for (let t = 0.02; t < 0.75; t += 0.12) { const q = B.at(t, -0.94), r = B.at(t + 0.12, -0.94); solid(x, P(`M${q.join(' ')}L${q[0] - 4} ${q[1] + 1.4}L${r.join(' ')}Z`), L.skin, 0.6, 0.6); }
            // what is left of his Sunday trousers' belt
            belt(x, L, B);
        },
        devil(x, L, p, B) {
            solid(x, B.outline, L.skin, LW, 1.6, 0.28, 0.3);
            x.save(); x.clip(B.outline);
            solid(x, B.strip(0.3, 1.05, 0.05, 1.3), L.belly, 0.5, 1, 0.2, 0.2);
            for (const t of [0.45, 0.58, 0.71, 0.84]) curve(x, `M${B.at(t, 0.12).join(' ')}L${B.at(t, 1).join(' ')}`, 0.5, 'rgba(110,20,20,0.6)');
            x.restore(); paint(x, B.outline, null, LW);
        },
        uniform(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.8, 0.32, 0.26);
            x.save(); x.clip(B.outline);
            solid(x, B.strip(-0.05, 0.1, -1.3, 1.3), L.trim, 0.6, 0.6);
            for (const f of [0.2, 0.84]) for (let i = 0; i < 5; i++) solid(x, ovalPath(...B.at(0.2 + i * 0.14, f), 0.9, 0.9), '#f2bc34', 0.4, 0.4);
            const s = [B.at(0, -0.5), B.at(0.5, 0.2), B.at(1, 0.9)]; line(x, s, 3, INK); line(x, s, 2, '#f4e8c8');
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
            const e = B.at(0.1, 0); solid(x, ovalPath(e[0], e[1], 4.4, 1.9, 0.1), '#f2bc34', 0.6, 0.6); for (let i = -3; i <= 3; i++) line(x, [[e[0] + i * 1.2, e[1] + 1], [e[0] + i * 1.3, e[1] + 3.4]], 0.6, '#d8941c');
        },
        cassock(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.6, 0.3, 0.3);
            x.save(); x.clip(B.outline);
            for (const f of [-0.2, 0.86]) { solid(x, B.strip(-0.05, 1.05, f - 0.16, f + 0.16), '#7a3a9a', 0.5, 0.5); flower(x, ...B.at(0.6, f), 1.2, '#f6d23c', '#fff'); }
            for (let i = 0; i < 6; i++) oval(x, ...B.at(0.12 + i * 0.15, 0.4), 0.5, 0.5, '#d8c8f0', 0.2);
            x.restore(); paint(x, B.outline, null, LW);
            const c = B.at(0.46, 0.4); line(x, [B.at(0, 0.1), c, B.at(0, 0.8)], 0.5, '#f2bc34'); line(x, [add(c, [0, -1.6]), add(c, [0, 3])], 1.1, '#f2bc34'); line(x, [add(c, [-1.6, 0]), add(c, [1.6, 0])], 1.1, '#f2bc34');
        },
        // a long gravedigger's coat, patched and muddy
        coat(x, L, p, B) {
            const b = lerp(p.H, p.BK, 1.1), k = lerp(p.H, p.FK, 1.1), f = p.flow;
            const back = add(b[0] < k[0] ? b : k, [-6 - f * 4, 3]), front = add(k[0] >= b[0] ? k : b, [6, 3]);
            solid(x, polyPath([B.at(0.7, -1), back, add(back, [4, -2.4]), add(lerp(back, front, 0.5), [0, 1.6]), add(front, [-3, -2]), front, B.at(0.7, 1)]), L.shirt, LW, 1.8, 0.32, 0.2);
            solid(x, B.outline, L.shirt, LW, 2, 0.32, 0.22);
            x.save(); x.clip(B.outline);
            solid(x, polyPath([B.at(-0.05, 0.1), B.at(-0.05, 1.2), B.at(0.4, 0.7)]), L.vest, 0.6, 0.8);
            line(x, [B.at(0, 0.1), B.at(0.4, 0.62), B.at(1, 0.56)], 0.8, INK);
            for (let i = 0; i < 3; i++) solid(x, ovalPath(...B.at(0.48 + i * 0.16, 0.76), 0.9, 0.9), '#c8a050', 0.4, 0.4);
            solid(x, boxPath(...B.at(0.52, -0.7), 4, 4, 0.4), '#7a6a3a', 0.5, 0.5);
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
    };
    function cape(x, L, p, B) {
        const f = p.flow, a = B.at(0.04, 0.3), b = B.at(0.05, -0.9), k = Math.max(p.BK[1], p.H[1]) + 7;
        const e0 = [b[0] - 9 - f * 13, k - Math.max(0, f) * 12], e1 = [p.H[0] + 1 - f * 5, k + 1 - Math.max(0, f) * 7];
        const m = [(e0[0] + e1[0]) / 2, Math.max(e0[1], e1[1])];
        const s = P(`M${a.join(' ')}L${b.join(' ')}Q${b[0] - 7 - f * 3} ${b[1] + 13} ${e0.join(' ')}Q${lerp(e0, m, 0.5)[0]} ${m[1] - 3} ${m.join(' ')}Q${lerp(m, e1, 0.5)[0]} ${m[1] - 3} ${e1.join(' ')}Z`);
        solid(x, s, L.cape, LW, 1.8, 0.3, 0.2);
        for (const t of [0.3, 0.6]) curve(x, `M${lerp(b, a, t).join(' ')}Q${lerp(b, e0, 0.6)[0] + 5 * t} ${lerp(b, e0, 0.6)[1]} ${lerp(e0, e1, t).join(' ')}`, 0.6, 'rgba(40,6,20,0.5)');
    }

    // ================================================================================ weapons
    // Each lies along +x with the hand at 0, 0.
    const WOOD = '#b07a42';
    function flames(x, a, b, s, seed = 0) {
        glow(x, a, b, 9 * s, 'rgba(255,140,30,0.7)', 'rgba(255,80,10,0)');
        for (const [u, v, r, c] of [[0, 0, 1, '#ff7a1c'], [0.4, 0.6, 0.6, '#ffd84a']]) paint(x, P(`M${a + 5 * r * s + u} ${b + (seed % 2 - 0.5) * 2}Q${a} ${b + 3.6 * r * s} ${a - 2.6 * r * s} ${b}Q${a} ${b - 3.6 * r * s} ${a + 5 * r * s + u} ${b + (seed % 2 - 0.5) * 2}Z`), c, r === 1 ? 0.5 : 0, '#a8280c');
    }
    const WEAPONS = {
        fork(x, L) {
            const m = L.metal || '#d4dae4';
            limb(x, [[-19, 0], [22, 0]], [1.9, 1.7], WOOD, 0.6);
            limb(x, [[21, -5], [20, 0], [21, 5]], [1.5, 1.9, 1.5], m, 0.6);
            for (const b of [-5, 0, 5]) limb(x, [[21, b], [29, b * 1.06], [35, b * 0.94]], [1.5, 1.3, 0.6], m, 0.6);
            if (L.burning) for (const [b, i] of [[-5, 0], [0, 1], [5, 2]]) flames(x, 32, b, 0.8, i);
        },
        axe(x) {
            limb(x, [[-9, 0], [23, 0]], [2, 1.9], WOOD, 0.6);
            solid(x, P('M15 -1.6L24 -1.6Q24 5 27 10.6Q19.6 14.6 12 10.6Q15 5 15 -1.6Z'), '#c4ccda', 0.8, 1.1, 0.3, 0.5);
            curve(x, 'M13 9.8Q19.6 13 26 9.8', 0.9, '#fbfdff');
        },
        mace(x) {
            limb(x, [[-7, 0], [10, 0], [25, 0]], [2, 3.4, 6.4], '#9a6434', 0.7);
            for (const [a, b] of [[14, -2.6], [18, 2.8], [22, -3.2], [24, 1.4], [18, -0.6]]) solid(x, ovalPath(a, b, 1.1, 1.1), '#d8dee8', 0.5, 0.4);
            for (const a of [11.6, 26]) line(x, [[a, -2.2 - (a - 11) * 0.06], [a, 2.2 + (a - 11) * 0.06]], 1, '#5a6070');
        },
        shovel(x) {
            limb(x, [[-16, 0], [20, 0]], [2, 1.9], '#8a6038', 0.6); limb(x, [[-16, -3], [-16, 3]], [1.7, 1.7], '#8a6038', 0.6);
            solid(x, P('M19 -6L30 -6.6Q37 -4 39 0Q37 4 30 6.6L19 6Q17 0 19 -6Z'), '#98a0b0', 0.8, 1.4, 0.3, 0.45);
            line(x, [[20, 0], [32, 0]], 0.7, 'rgba(40,40,60,0.6)'); paint(x, P('M31 -5.6Q37 -3 38 0Q36 3 31 5.6Q33 0 31 -5.6Z'), '#6a4a30', 0);
        },
        scythe(x) {
            limb(x, [[-18, 0], [26, 0]], [1.8, 1.7], '#9a7040', 0.6); limb(x, [[6, 0], [6, 4]], [1.4, 1.4], '#9a7040', 0.5);
            solid(x, P('M24 -1.6L28 -1Q27 14 12 21Q22 12 23 1Z'), '#ccd4e0', 0.8, 1, 0.3, 0.5); curve(x, 'M24 2Q23 12 15 18.6', 0.6, '#fff');
        },
        broom(x, L) {
            limb(x, [[-17, 0], [18, 0]], [1.8, 1.7], '#a8783e', 0.6);
            solid(x, P('M16 -2.2Q26 -8 37 -6.6L34.6 -3L38 -1L35 1.6L38 4L34 7Q25 8 16 2.2Z'), '#e0b050', 0.8, 1.3);
            for (const b of [-4, -1.6, 0.8, 3.4]) line(x, [[19, b * 0.4], [33, b]], 0.55, 'rgba(110,60,16,0.75)');
            line(x, [[20, -3.4], [20, 3.4]], 1.3, '#c8302a');
            if (L.magic) glow(x, 36, 0, 9, L.magic, 'rgba(0,0,0,0)');
        },
        sabre(x) {
            solid(x, P('M2 -1.6Q20 -4.6 37 3.4Q20 0.6 2 1.8Z'), '#ff8a3a', 0.8, 0.8, 0.2, 0.6); curve(x, 'M4 0Q20 -2.4 34 2.4', 0.8, '#ffe8a0');
            glow(x, 22, -1, 13, 'rgba(255,110,30,0.4)', 'rgba(255,60,10,0)');
            solid(x, P('M-2.6 -1.4L3 -4L3.4 4Q-1 6 -3.4 2Z'), '#f2bc34', 0.6, 0.6);
        },
        trident(x) {
            limb(x, [[-15, 0], [18, 0]], [1.7, 1.6], '#4a3038', 0.6);
            limb(x, [[17, -4], [16, 0], [17, 4]], [1.4, 1.8, 1.4], '#ffb040', 0.6); for (const b of [-4, 0, 4]) limb(x, [[17, b], [27 + (b ? 0 : 2), b]], [1.4, 0.6], '#ffb040', 0.6);
        },
        // a shepherd's staff with a lantern of light in its crook
        staff(x, L, p) {
            limb(x, [[-22, 0], [20, 0], [27, -4], [31, 1], [27, 5]], [2.1, 2, 1.9, 1.7, 1.4], '#8a5a34', 0.6);
            const k = p.blaze ? 1.7 : 1; glow(x, 27, 0.6, 12 * k, 'rgba(255,190,80,0.85)', 'rgba(255,120,20,0)'); oval(x, 27, 0.6, 2.5 * k, 2.5 * k, '#fff2a8', 0.5, '#e88a1c');
        },
        wand(x, L, p) {
            limb(x, [[-5, 0], [17, 0]], [2, 1.7], '#c8925a', 0.6); solid(x, ovalPath(21, 0, 5.4, 3.8), '#d8a468', 0.7, 1); oval(x, 21.4, 0.2, 3.6, 2.3, '#9a6434', 0.4);
            const k = p.blaze ? 1.8 : 1; glow(x, 22, 0, 8 * k, 'rgba(255,190,80,0.75)', 'rgba(255,120,20,0)'); oval(x, 22, 0, 1.7 * k, 1.5 * k, '#fff2a8', 0);
        },
        bow() { /* strung between both hands: see held() */ },
    };
    function held(x, L, p) {
        if (L.weapon === 'bow') {
            const h = p.FH, a = p.wa * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [h[0] + u * c - v * s, h[1] + u * s + v * c];
            const bend = p.draw ? 1.3 : 1, up = at(-7 * bend, -19), lo = at(-7 * bend, 19), nock = p.draw ? add(p.BH, [1, 0]) : at(-7, 0);
            line(x, [up, nock, lo], 0.7, '#fff8e0');
            limb(x, [up, at(0.6, -12), at(1.6, 0), at(0.6, 12), lo], [1.2, 2.2, 2.6, 2.2, 1.2], L.bowCol || '#b06a34', 0.6);
            line(x, [at(1.6, -2.6), at(1.6, 2.6)], 2.4, '#c8302a');
            if (p.draw) {
                line(x, [nock, at(8, 0)], 1.9, INK); line(x, [nock, at(8, 0)], 0.9, '#e8c890');
                paint(x, polyPath([at(12, 0), at(7.6, -1.8), at(7.6, 1.8)]), '#d8e0ec', 0.5);
            }
            return;
        }
        if (!L.weapon) return;
        x.save(); x.translate(p.FH[0], p.FH[1]); x.rotate(p.wa * Math.PI / 180);
        WEAPONS[L.weapon](x, L, p);
        x.restore();
    }
    // a pot lid makes a fine shield
    function lid(x, p) {
        const c = add(p.BH, [1.6, 0]);
        solid(x, ovalPath(c[0], c[1], 6.6, 9.6, 0.1), '#b4bcd0', 0.9, 1.8, 0.3, 0.5);
        x.lineWidth = 0.6; x.strokeStyle = 'rgba(40,40,70,0.6)'; x.stroke(ovalPath(c[0], c[1], 4.8, 7.4, 0.1));
        solid(x, ovalPath(c[0] + 1, c[1], 2, 2.2), '#c8302a', 0.6, 0.6);
    }
    function quiver(x, B) {
        const a = B.at(-0.06, -1.2), b = B.at(0.62, -1.5);
        for (const k of [-1.6, 0, 1.6]) { line(x, [[a[0] + k, a[1]], [a[0] + k - 1.4, a[1] - 5]], 0.9, INK); paint(x, P(`M${a[0] + k - 2.6} ${a[1] - 7}l2.4 0l0.6 4l-2 0Z`), k ? '#fff6e4' : '#e63a30', 0.4); }
        limb(x, [a, b], [5.4, 4.2], '#8a5228', 0.7); line(x, [add(a, [-2.4, 0.6]), add(a, [2.4, 0.6])], 1, '#f0b830');
    }
    function wings(x, L, p, B) {
        const o = B.at(0.12, -0.7), f = p.flow * 5, k = L.wings;
        for (const [s, c] of [[0.78, shade(L.wing, 0.72)], [1, L.wing]]) {
            const q = (u, v) => `${o[0] - u * k * s} ${o[1] + v * k * s}`;
            solid(x, P(`M${q(0, 0)}Q${q(8, -14 - f)} ${q(24, -17 - f)}Q${q(20, -9)} ${q(27, -1 + f)}Q${q(20, -2)} ${q(19, 7 + f)}Q${q(13, 3)} ${q(9, 11)}Q${q(5, 6)} ${q(0, 8)}Z`), c, LW, 1.8, 0.34, 0.24);
            for (const [u, v] of [[27, -1 + f], [19, 7 + f]]) curve(x, `M${q(22, -15 - f)}Q${q(u * 0.8, v - 6)} ${q(u, v)}`, 0.7, 'rgba(20,6,10,0.7)');
        }
    }
    function tail(x, L, p, B) {
        const o = B.at(0.96, -0.6), f = p.flow * 6;
        if (L.tail === 'fur') { limb(x, [o, [o[0] - 7, o[1] + 4 - f * 0.4], [o[0] - 13, o[1] + 11 - f]], [3.4, 5.4, 1.6], L.skin, 0.7); return; }
        curve(x, `M${o.join(' ')}q-8 12 -13 2t-7 ${-9 - f}`, 2.8, INK); curve(x, `M${o.join(' ')}q-8 12 -13 2t-7 ${-9 - f}`, 1.5, L.skin);
        solid(x, P(`M${o[0] - 20} ${o[1] - 11 - f}l-4 5l4.4 -0.6l3 3.6Z`), L.skin, 0.6, 0.6);
    }
    function claws(x, el, ha, k) {
        const u = unit(el, ha), n = across(u);
        for (const a of [-1.8, 0, 1.8]) { const b = add(add(ha, u, 3.4 * k), n, a * k); solid(x, polyPath([add(b, n, -0.6 * k), add(add(b, u, 4.4 * k), n, a * 0.3), add(b, n, 0.6 * k)]), '#fff4d8', 0.45, 0.3); }
    }

    // ================================================================================ the cast
    const DUDEK = { style: 'thrust', head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
        hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22' };
    const WITCH = { style: 'cast', weapon: 'broom', head: 'coprnica', face: 'witch', build: 'woman', torso: 'blouse', sleeve: 'long', legs: 'plain', arm: 0.86, leg: 0.8, fist: 0.9, mean: 0.9, skin: '#c0cc88', cheek: 'rgba(120,120,60,0.5)', hair: '#a8a0b0', brow: '#6a6070', eyes: '#e8481c',
        scarf: '#5a2a7a', shirt: '#8a4aa8', shawl: '#3e3052', trim: '#e8b030', belt: '#e8b030', skirt: '#4a3a66', hem: '#b04ad0', apron: '#74306a', posies: ['#e8b030', '#7cc850'], pants: '#3a2c48', shoes: '#241a2c', magic: 'rgba(120,255,80,0.6)', stoop: 0.9 };
    const BAKA = { head: 'baka', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'long', legs: 'plain', arm: 0.92, leg: 0.84, fist: 0.94, skin: '#f4c09a', hair: '#e8e2ea', brow: '#c8c0cc', browW: 1.6, posies: ['#fff6e4', '#f0483c'], pants: '#3a3040', shoes: '#2c2230', stoop: 0.5 };
    const LOOKS = {
        // ---- heroes: the weapon in hand comes from the picture's key ----
        barbarian: { ...DUDEK, shield: true },
        amazon: { style: 'bow', weapon: 'bow', quiver: true, head: 'regica', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.9, leg: 0.86, fist: 0.92, skin: '#fbcaa0', hair: '#6a3a1e', eyes: '#2f6ac0', lashes: true, browW: 1.5,
            scarf: '#dc2430', shirt: '#fdf8ec', stitch: '#d62a30', vest: '#c02432', trim: '#f0b830', belt: '#f0b830', skirt: '#fbf4e4', hem: '#d62a30', apron: '#2f62b8', posies: ['#fff6e4', '#f0483c'], pants: '#fbf4e4', shoes: '#a82420', bootTop: '#f0b830' },
        sorceress: { ...BAKA, style: 'cast', scarf: '#8a4a2c', dots: '#ffe0a0', shirt: '#6a5a96', shawl: '#3a3468', trim: '#f0b830', belt: '#d8402c', skirt: '#4a4478', hem: '#e8a030', apron: '#f4ecd8' },
        // ---- villagers ----
        jaga: { ...BAKA, style: 'claws', scarf: '#f4eedc', dots: '#d62a30', shirt: '#4a86c8', vest: '#2c4a86', trim: '#f0b830', belt: '#d62a30', skirt: '#3a6ab0', hem: '#f4eedc', apron: '#f4eedc', shawl: null },
        ivo: { style: 'thrust', weapon: 'staff', head: 'zupnik', face: 'round', build: 'man', torso: 'cassock', sleeve: 'long', legs: 'plain', robe: true, skin: '#f2bc98', hair: '#ece8f0', beard: '#f4f0f6', brow: '#d8d0dc',
            hat: '#2c2638', shirt: '#3a3450', skirt: '#3a3450', hem: '#3a3450', belt: '#8a2a6a', trim: '#f0b830', pants: '#2c2638', shoes: '#1c1824' },
        // ---- the enemy ----
        zombie: { style: 'claws', head: 'utopljenik', face: 'fat', build: 'pot', torso: 'rags', sleeve: 'rolled', legs: 'plain', arm: 1.06, fist: 1.15, lids: 0.45, stoop: 1.1, reach: true, skin: '#86b8a4', cheek: 'rgba(60,110,150,0.6)', nose: '#6a9c94', hair: '#2c5a48', brow: '#2c5a48', eyes: '#3a5a6a',
            shirt: '#a8c4c0', belt: '#5a4a3a', pants: '#4a6484', shoes: '#86b8a4', patch: '#3a7a5a' },
        skeleton: { style: 'swing', weapon: 'scythe', bones: true, head: 'kostur', skin: '#f0e6cc', build: 'lean', cloth: '#8a3a4a' },
        archer: { style: 'bow', weapon: 'bow', bowCol: '#7a5a8a', bones: true, quiver: true, head: 'kostur', skin: '#e4dcc8', build: 'lean', hat: '#d8a848', band: '#4a7a3a', cloth: '#4a7a3a', glow: 'rgba(255,190,60,0.95)' },
        shaman: WITCH,
        goatman: { style: 'claws', head: 'vukodlak', build: 'ox', torso: 'fur', sleeve: 'bare', legs: 'plain', arm: 1.24, leg: 1.04, fist: 1.2, claws: 1, tail: 'fur', stoop: 1.7, foot: 1.2, skin: '#7a6e8c', belly: '#b4a4ac', belt: '#7a4a28', pants: '#5a4a6a', shoes: '#7a6e8c' },
        imp: { style: 'cast', weapon: 'trident', head: 'vrazic', face: 'round', build: 'lean', torso: 'devil', sleeve: 'bare', legs: 'plain', arm: 0.94, leg: 0.8, fist: 0.95, wings: 0.86, wing: '#8a2438', tail: 'devil', ghost: true, headS: 1.12, mean: 0.8, skin: '#e8442c', cheek: 'rgba(120,10,40,0.5)', belly: '#f4884a', horn: '#f0d8a0', hair: '#1c1218', pants: '#a82a28', shoes: '#2a1620' },
        knight: { style: 'swing', weapon: 'sabre', head: 'zandar', face: 'square', build: 'ox', torso: 'uniform', sleeve: 'long', legs: 'boots', arm: 1.2, leg: 1.05, fist: 1.1, mean: 1.2, browW: 3, ghost: true, skin: '#b46a6a', cheek: 'rgba(120,10,40,0.6)', nose: '#9a4a54', hair: '#241824', beard: '#241824',
            hat: '#2c3a5c', shirt: '#2f4478', stitch: '#d62a22', trim: '#d62a22', cape: '#8a1424', gloves: '#f0e8d8', belt: '#1c1824', pants: '#3a3448', shoes: '#1a141e', bootTop: '#d62a22' },
        // ---- the three bosses ----
        gravekeeper: { style: 'swing', weapon: 'shovel', head: 'grobar', face: 'long', build: 'ox', torso: 'coat', sleeve: 'long', legs: 'boots', arm: 1.3, leg: 1.1, fist: 1.3, mean: 1.1, browW: 3, stoop: 1, skin: '#a8ae94', cheek: 'rgba(90,60,110,0.5)', nose: '#8c8c80', hair: '#8a8696', beard: '#a09cae', eyes: '#d82a1c',
            hat: '#2c2834', band: '#6a2a3a', shirt: '#5c5068', vest: '#7a6a3a', belt: '#7a4a28', pants: '#4a4238', shoes: '#33282a', bootTop: '#7a5a34' },
        venom: { ...WITCH, spider: true, scarf: '#1f7a4a', shirt: '#2f5a4a', shawl: '#1c3a3a', skirt: '#2a4a48', hem: '#7ae04a', apron: '#1c2c34', trim: '#a8e84a', belt: '#a8e84a', posies: ['#a8e84a', '#e04ad0'], hair: '#d8e0d0', arm: 1, headS: 1.12, magic: 'rgba(120,255,60,0.85)' },
        lord: { ...DUDEK, weapon: 'fork', burning: true, metal: '#ffb45a', wings: 1.35, wing: '#5a1a34', tail: 'devil', mean: 1.2, browW: 2.8, ghost: true, arm: 1.12, fist: 1.15, headS: 1.1, skin: '#b4849a', cheek: 'rgba(130,20,70,0.6)', hair: '#120c16', beard: '#1c121e', nose: '#94607a',
            hat: '#1c1626', band: '#c01c20', shirt: '#5a4e76', stitch: '#f0542c', vest: '#221c30', trim: '#f0542c', belt: '#c01c20', pants: '#4c4460', shoes: '#1a141e', bootTop: '#c01c20', claws: 0.8 },
    };

    function streak(x, pts) {
        // the tail a fast weapon leaves in the air: a ribbon, thin where it was and broad where it is
        const n = pts.length - 1, w = i => 0.4 + i / n * 4.6;
        const side = pts.map((q, i) => across(unit(pts[Math.max(0, i - 1)], pts[Math.min(n, i + 1)])));
        const p = polyPath([...pts.map((q, i) => add(q, side[i], w(i))), ...pts.map((q, i) => add(q, side[i], -w(i))).reverse()]);
        x.fillStyle = grad(x, ...pts[0], ...pts[n], 'rgba(255,246,210,0)', 'rgba(255,246,210,0.35)', 'rgba(255,250,225,0.8)'); x.fill(p);
    }

    function drawHead(x, L, p) {
        const v = sub(p.HD, p.N), s = (L.headS || 1) / HU;
        x.save(); x.translate(p.HD[0], p.HD[1]); x.rotate((Math.atan2(v[0], -v[1]) * 0.85 - 0.16) * (L.stoop && p.face !== 'ko' ? 0.35 : 1)); x.scale(s, s);
        HEADS[L.head](x, L, MOOD[p.face], p.flow);
        x.restore();
    }

    // a skeleton: ribs, pelvis and bare bones, with a rag of cloth left at the hip
    function drawBones(x, L, p) {
        const B = body(L, p), c = L.skin, far = shade(c, 0.7);
        const bone = (a, b, col, w = 2.2) => {
            const u = unit(a, b), n = across(u);
            for (const [q, s] of [[a, 1], [b, -1]]) for (const k of [-1, 1]) oval(x, ...add(add(q, u, s * 0.6), n, k * w * 0.42), w * 0.6 + 0.6, w * 0.6 + 0.6, INK, 0);
            line(x, [a, b], w + 1.2, INK); line(x, [a, b], w, col);
            for (const [q, s] of [[a, 1], [b, -1]]) for (const k of [-1, 1]) oval(x, ...add(add(q, u, s * 0.6), n, k * w * 0.42), w * 0.6, w * 0.6, col, 0);
        };
        const paw = (e, h, col) => { const u = unit(e, h), n = across(u); for (const k of [-1.2, 0, 1.2]) { line(x, [h, add(add(h, u, 3.6), n, k)], 1.9, INK); line(x, [h, add(add(h, u, 3.6), n, k)], 0.9, col); } };
        const ft = (f, col) => { solid(x, P(`M${f[0] - 2} ${f[1] - 2}Q${f[0] + 2} ${f[1] - 3} ${f[0] + 6} ${f[1] + 1.6}L${f[0] - 2.4} ${f[1] + 1.6}Z`), col, 0.7, 0.8); };
        if (L.quiver) quiver(x, B);
        bone(B.shB, p.BE, far); bone(p.BE, p.BH, far, 1.9); paw(p.BE, p.BH, far);
        bone(B.hipB, p.BK, far, 2.6); bone(p.BK, p.BF, far, 2.2); ft(p.BF, far);
        bone(B.hipF, p.FK, c, 2.6); bone(p.FK, p.FF, c, 2.2); ft(p.FF, c);
        for (let t = 0; t <= 1; t += 0.11) solid(x, ovalPath(...B.at(t, -0.3), 1.6, 1.2), c, 0.6, 0.5);
        for (let i = 0; i < 5; i++) {
            const t = 0.1 + i * 0.12, a = B.at(t, -0.5), b = B.at(t + 0.05, 0.95 - i * 0.07), m = B.at(t + 0.12, 0.3), d = `M${a.join(' ')}Q${m.join(' ')} ${b.join(' ')}`;
            curve(x, d, 2.7, INK); curve(x, d, 1.5, c);
        }
        solid(x, polyPath([B.at(0.86, -1), B.at(0.84, 1), B.at(1.02, 0.6), B.at(1.12, 0), B.at(1.02, -0.6)]), c, 0.7, 1);
        const r = B.at(0.88, 0), f = p.flow * 5;
        solid(x, P(`M${B.at(0.84, -1.05).join(' ')}L${B.at(0.84, 1.05).join(' ')}L${r[0] + 5 - f * 0.4} ${r[1] + 11}L${r[0] + 2 - f} ${r[1] + 9}L${r[0] - 1 - f} ${r[1] + 14}L${r[0] - 4 - f} ${r[1] + 9}L${r[0] - 7 - f} ${r[1] + 12}Z`), L.cloth, 0.7, 1.2, 0.3, 0.24);
        limb(x, [B.at(0, 0), lerp(p.N, p.HD, 0.5)], [1.8, 1.8], c, 0.6);
        drawHead(x, L, p);
        if (p.streak) streak(x, p.streak);
        held(x, L, p);
        bone(B.shF, p.FE, c); bone(p.FE, p.FH, c, 1.9); paw(p.FE, p.FH, c);
    }

    // anybody on two legs, in one of the pictures of Poses
    function person(x, who, name, weapon) {
        let L = LOOKS[who];
        if (weapon) L = { ...L, weapon, style: { fork: 'thrust', axe: 'swing', mace: 'swing', bow: 'bow', staff: 'cast', wand: 'cast' }[weapon] };
        let p = Poses.stoop(Poses.get(L.style, name), L.stoop);
        // the drowned walk with their arms held out in front of them
        if (L.reach && /^(idle|walk)/.test(name)) p = { ...p, FE: [p.N[0] + 8, p.N[1] + 9], FH: [p.N[0] + 17, p.N[1] + 6 + (name.slice(-1) % 2)], BE: [p.N[0] + 8, p.N[1] + 7], BH: [p.N[0] + 18, p.N[1] + 3 - (name.slice(-1) % 2)], open: true };
        const flat = name === 'down';
        if (L.bones) { drawBones(x, L, p); return; }
        const B = body(L, p), open = p.open && !L.weapon;
        if (L.spider && !flat) for (let i = 0; i < 4; i++) { // the legs of the queen of spiders, fanned out behind her
            const o = B.at(0.3 + i * 0.1, -0.7), s = (name.startsWith('walk') ? Math.sin((+name.slice(-1) / 8 + i * 0.3) * TAU) * 3 : 0) - p.flow * 3, k = [[-15, -26], [-22, -12], [-22, 2], [-16, 10]][i], e = [[-23, -2], [-33, 14], [-31, 27], [-23, 33]][i];
            limb(x, [o, add(o, [k[0], k[1] + s]), add(o, [e[0] - s * 0.5, e[1]])], [3.4, 2.6, 0.9], '#3a2a4a', 0.7);
            line(x, [add(o, [k[0] * 0.6, k[1] * 0.6 + s * 0.6]), add(o, [k[0] * 0.75, k[1] * 0.75 + s * 0.75])], 2.2, '#a8e84a');
        }
        if (L.wings) wings(x, L, p, B);
        if (L.tail) tail(x, L, p, B);
        if (L.cape) cape(x, L, p, B);
        if (L.quiver) quiver(x, B);
        arm(x, L, B.shB, p.BE, p.BH, true, open);
        if (L.claws && !L.weapon) claws(x, p.BE, p.BH, L.claws);
        if (L.shield && !flat) lid(x, p);
        leg(x, L, B.hipB, p.BK, p.BF, true);
        leg(x, L, B.hipF, p.FK, p.FF, false);
        if (L.skirt) skirt(x, L, p, B);
        limb(x, [add(p.N, B.u, 1), lerp(p.N, p.HD, 0.5)], [5.4 * (L.arm || 1), 5 * (L.arm || 1)], shade(L.skin, 0.86), LW);
        TORSO[L.torso](x, L, p, B);
        drawHead(x, L, p);
        if (p.streak) streak(x, p.streak);
        held(x, L, p);
        arm(x, L, B.shF, p.FE, p.FH, false, open);
        if (L.claws && !L.weapon) claws(x, p.FE, p.FH, L.claws);
    }

    // ================================================================================ beasts
    // Painted in the same box, standing on y = 63.
    const phase = name => (+name.slice(-1) || 0);
    function lisica(x, name) {
        const i = phase(name), walk = name.startsWith('walk'), t = i / 8 * TAU, bite = name.startsWith('strike'), crouch = name.startsWith('wind'), dead = name === 'down' || name === 'fall';
        const F = '#ee7424', W = '#fff4e0', D = '#3a2028';
        x.save();
        if (dead) { x.translate(24, 63); x.rotate(name === 'down' ? Math.PI : -0.9); x.translate(-24, name === 'down' ? -30 : -60); }
        const bob = walk ? Math.sin(t * 2) * 1.6 : crouch ? 4 : bite ? -4 : [0, 0.5, 0.8, 0.4][i % 4], dx = bite ? 9 : crouch ? -4 : 0;
        x.translate(dx, 0);
        const by = 43 + bob, sw = walk ? 7 : 0, foot = k => [Math.cos(t + k) * sw, Math.max(0, Math.sin(t + k)) * (walk ? 6 : 0)];
        const leg = (hx, k, c) => { let [a, l] = foot(k); if (bite) { a = hx > 24 ? 9 : -8; l = 6; } const e = [hx + a, 62 - l]; limb(x, [[hx, by + 3], [hx + a * 0.3 - 1.4, by + 11], e], [5, 3.4, 2.6], c, LW); limb(x, [lerp([hx, by + 10], e, 0.7), e, [e[0] + 2.6, e[1] + 0.4]], [2.8, 2.8, 2.4], D, 0.6); };
        leg(11, 0.6, shade(F, 0.74)); leg(35, 3.6, shade(F, 0.74));
        // the brush: as long as the rest of him
        const f = walk ? Math.sin(t) * 3 : [0, 1, 2, 1][i % 4];
        const T = P(`M9 ${by - 2}Q-4 ${by - 14 - f} -17 ${by - 10 - f}Q-25 ${by - 4 - f} -17 ${by + 2}Q-6 ${by + 9} 9 ${by + 4}Z`); solid(x, T, F, LW, 1.8);
        solid(x, P(`M-13 ${by - 11 - f}Q-24 ${by - 9 - f} -20.4 ${by - 2}Q-17 ${by + 1} -14 ${by + 2}L-15.4 ${by - 2}L-11.6 ${by - 4}Z`), W, 0.7, 1);
        solid(x, P(`M6 ${by - 3}Q16 ${by - 10} 30 ${by - 8}Q42 ${by - 9} 42 ${by + 1}Q40 ${by + 9} 30 ${by + 6}Q16 ${by + 10} 8 ${by + 5}Q4 ${by + 1} 6 ${by - 3}Z`), F, LW, 2.2);
        paint(x, P(`M42 ${by - 1}Q40 ${by + 9} 30 ${by + 5.6}Q34 ${by} 42 ${by - 1}Z`), W, 0.5);
        leg(15, 3.7, F); leg(38, 0.5, F);
        x.translate(45, by - 9 + (crouch ? 3 : 0)); x.rotate(bite ? -0.12 : crouch ? 0.24 : 0);
        for (const [a, c] of [[-6, shade(F, 0.8)], [0, F]]) { solid(x, P(`M${a - 4} -6L${a - 3} -17Q${a + 4} -13 ${a + 5} -5Z`), c, 0.8, 1); paint(x, P(`M${a - 2} -7L${a - 1.6} -13Q${a + 2} -10 ${a + 2.6} -6Z`), D, 0.3); }
        if (bite || crouch) { solid(x, P('M2 4L15 7Q14 11 4 9Z'), W, 0.7, 0.7); paint(x, P('M4 3L16 3L14 7Z'), '#a82030', 0.4); }
        solid(x, P('M-11 -2Q-9 -9.6 0 -9.4Q8 -8 11 -2.4L20 1Q20 4.4 15 4.6L6 6Q0 10 -7 7Q-11 5 -11 -2Z'), F, LW, 1.8);
        paint(x, P('M19 2.6Q16 4.4 6 5.8Q0 9.6 -6.6 6.8Q-1 3 6 2.4Z'), W, 0.5);
        for (const a of [10, 13]) if (bite || crouch) paint(x, P(`M${a} 4.8l0.9 2.8l1 -3Z`), '#fff', 0.3);
        oval(x, 19.6, 1.2, 1.7, 1.4, D, 0.4);
        if (dead) { line(x, [[1, -5], [5, -1]], 1, INK); line(x, [[5, -5], [1, -1]], 1, INK); }
        else { glow(x, 3.6, -2.6, 5, 'rgba(255,230,60,0.65)', 'rgba(255,200,0,0)'); paint(x, P('M0.6 -4Q4 -5.4 6.6 -1.6Q3 -0.4 0.6 -4Z'), '#fff06a', 0.6); oval(x, 4, -2.7, 0.6, 1.2, INK, 0); }
        x.restore();
    }
    function mora(x, name) {
        // the nightmare that sits on your chest: a drifting shroud, black hair and two cold eyes
        const i = phase(name), w = Math.sin(i / 4 * TAU) * 2, reach = name.startsWith('strike') ? 1 : name.startsWith('wind') ? -0.5 : 0, dead = name === 'down' ? 1 : name === 'fall' ? 0.5 : 0;
        x.save(); x.translate(0, w - 3 + dead * 22); x.globalAlpha = 1 - dead * 0.5; if (dead) { x.translate(24, 60); x.scale(1 + dead * 0.5, 1 - dead * 0.6); x.translate(-24, -60); }
        x.translate(reach * 5, 0);
        glow(x, 24, 34, 36, 'rgba(120,200,255,0.3)', 'rgba(120,200,255,0)');
        const body = P(`M17 14Q8 30 7 44Q${2 - w} 56 ${-6 - w * 2} 60Q4 61 8 55Q9 63 15 66Q18 60 20 56Q25 65 31 66Q31 59 32 54Q38 60 43 58Q40 40 34 26Q33 16 30 13Z`);
        solid(x, body, grad(x, 0, 12, 0, 66, '#f2f8ff', '#b8d4f4', 'rgba(110,140,220,0.55)'), LW, 2.4, 0.24, 0.4);
        x.save(); x.clip(body); for (const [a, b] of [[15, 9], [21, 18], [27, 27], [32, 38]]) curve(x, `M${a} 26Q${(a + b) / 2 - 3 + w * 0.6} 42 ${b} 66`, 0.8, 'rgba(70,90,170,0.55)'); x.restore();
        for (const [s, c] of [[0, '#c4d8f0'], [1, '#eaf4ff']]) {
            const hx = 42 + reach * 8 + s * 2, hy = 28 - reach * 2 + s * 6 + (reach < 0 ? -18 : 0);
            limb(x, [[27, 25 + s * 2], [34, 27 + s * 4 + (reach < 0 ? -8 : 0)], [hx - 3, hy]], [6, 6.6, 5], c, LW);
            for (const k of [-1.6, 0, 1.6]) limb(x, [[hx - 2, hy], [hx + 6, hy + k * 1.6]], [1.7, 0.6], '#9ac8e8', 0.5);
        }
        solid(x, P(`M13 12Q12 -4 26 -4Q38 -3 37 10Q38 22 33 32Q34 20 31 14Q22 6 18 14Q18 28 ${10 - w} 40Q${3 - w} 30 13 12Z`), '#1f1a3c', LW, 2, 0.3, 0.24);
        solid(x, P('M18 9Q19 1 28 1Q36 2 35 11Q34 21 28 22Q19 20 18 9Z'), '#dcecff', LW, 1.6);
        for (const [a, r] of [[24.4, 2.9], [31, 2.5]]) { oval(x, a, 9.6, r, 3.6, '#14142c', 0.5); glow(x, a + 0.3, 10, 4.6, 'rgba(110,240,255,1)', 'rgba(60,140,255,0)'); oval(x, a + 0.4, 10, 0.8, 1, '#fff', 0); }
        paint(x, reach > 0 ? P('M25 15Q28 13.6 31 15Q31 21 28 21Q25 21 25 15Z') : P('M26 16Q28 15 30 16Q30 19 28 19Q26 19 26 16Z'), '#14142c', 0.5);
        for (const [a, b] of [[21, 3], [33, 4]]) curve(x, `M${a} ${b}q${a < 28 ? -3 : 2} 9 ${a < 28 ? -2 : 1} 17`, 1.4, '#1f1a3c');
        x.restore();
    }
    function pauk(x, name) {
        const i = phase(name), walk = name.startsWith('walk'), wind = name.startsWith('wind'), hit = name.startsWith('strike'), dead = name === 'down' || name === 'fall';
        const C = '#6a4a8a', LEG_C = '#4a3468';
        x.save(); if (dead) { x.translate(24, 50); x.scale(1, -1); x.translate(-24, -53); }
        const by = 46 + (walk ? Math.sin(i / 8 * TAU * 2) : [0, 0.6, 1, 0.6][i % 4]) - (wind ? 3 : 0), dx = hit ? 8 : wind ? -4 : 0;
        x.translate(dx, 0);
        const legs = far => { for (let k = 0; k < 4; k++) {
            const s = walk ? Math.sin(i / 8 * TAU + k * 1.7 + (far ? 2 : 0)) : 0, o = [19 + k * 4, by], out = [-27, -11, 13, 28][k], lift = Math.max(0, s) * 5 + ((wind || hit) && k === 3 ? 17 : 0);
            const e = [24 + out * (far ? 0.86 : 1) + s * 4, (far ? 58 : 63) - lift], kn = [24 + out * 0.72 + s * 2, by - 15 - (k === 1 || k === 2 ? 3 : 0) - lift * 0.5];
            const q = dead ? [24 + out * 0.4, by - 14] : e;
            limb(x, [o, kn, q], [4, 3, 1], far ? shade(LEG_C, 0.7) : LEG_C, LW); line(x, [lerp(o, kn, 0.55), lerp(o, kn, 0.72)], 2.2, far ? '#a8742c' : '#f0a83a');
        } };
        legs(true);
        solid(x, ovalPath(12, by - 3, 15, 12.6, -0.2), C, LW, 3, 0.3, 0.3);
        // a cross on its back, as on any proper cellar spider
        x.save(); x.translate(10, by - 6); x.rotate(-0.2); for (const [w, c] of [[4.4, INK], [2.8, '#ffe08a']]) { line(x, [[0, -5], [0, 6]], w, c); line(x, [[-4, -1], [4, -1]], w, c); } x.restore();
        for (const [a, b] of [[3, 2], [20, 1], [16, 6], [6, 7]]) oval(x, a, by - 6 + b, 1.1, 1.1, '#e88ad0', 0);
        legs(false);
        solid(x, ovalPath(32, by, 8.6, 7.6), shade(C, 1.12), LW, 1.8);
        for (const [a, b, r] of [[33, -3, 2.1], [37.6, -2, 1.8], [35, 1, 1.3], [31, 0.6, 1.2], [38.4, 1.6, 1]]) { oval(x, a, by + b, r, r, '#ff4a34', 0.5); oval(x, a + 0.5, by + b - 0.5, r * 0.36, r * 0.36, '#fff', 0); }
        for (const a of [35, 38.6]) solid(x, P(`M${a} ${by + 4.6}Q${a + 3} ${by + 7} ${a + (hit ? 3 : 1)} ${by + 11}Q${a - 1.6} ${by + 8} ${a - 1.4} ${by + 5}Z`), '#fff0d0', 0.5, 0.4);
        if (wind) for (const a of [36, 40]) oval(x, a, by + 13, 0.9, 1.4, '#a8f04a', 0.4);
        x.restore();
    }
    const BEASTS = { fallen: lisica, wraith: mora, spider: pauk };

    // The frame every picture is painted in, in figure units: the soles are at (AX, AY) of it.
    const FW = 116, FH = 104, AX = 58, AY = 98.5;
    function draw(x, who, name, weapon) {
        x.save(); x.translate(AX - 24, AY - 63.5);
        if (BEASTS[who]) BEASTS[who](x, name); else person(x, who, name, weapon);
        x.restore();
    }

    return { draw, FW, FH, AX, AY, WEAPONS };
})();
