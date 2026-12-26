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

    // what men wear on their heads
    const HATS = {
        none(x, L) { solid(x, P('M-13 -4Q-15 -19 0 -19Q14 -19 13.6 -7Q8 -11 2 -10Q-6 -10 -9 -3Z'), L.hair, 1.5, 1.6); },
        straw(x, L) {
            solid(x, P('M-10.6 -9Q-12 -20 -6 -21Q2 -22.4 9 -20.4Q12.6 -18 11.4 -9Z'), L.hat, 1.8, 2.4);
            paint(x, P('M-10.8 -12.4Q0 -9.4 11.4 -12.4L11.4 -8.6L-10.6 -8.6Z'), L.band, 1);
            solid(x, P('M-20 -9.4Q-8 -12 0 -9.6Q10 -12 19.6 -10.4Q18 -4 0 -4.8Q-14 -4 -20 -9.4Z'), L.hat, 1.8, 1.6);
            for (const a of [-14, -8, -2, 5, 13]) line(x, [[a, -8.6], [a + 2.4, -6]], 0.8, 'rgba(110,60,20,0.7)');
        },
        cap(x, L) {
            solid(x, P('M-14 -7Q-18 -17 -4 -20Q12 -21 15 -9Q4 -12 -14 -7Z'), L.hat, 1.9, 2.4, 0.3, 0.24);
            solid(x, P('M1 -11Q14 -12 20 -5.6Q12 -7 2 -7Z'), shade(L.hat, 0.76), 1.5, 1); oval(x, -2, -20, 1.8, 1.4, L.hat, 1);
        },
        // the tall cap of the town guard, with a cock's feather
        guard(x, L, flow) {
            leaf(x, -6, -20, 20, 4.6, -2.1 - flow * 0.2, '#2f8a5a', 1.1); leaf(x, -6, -20, 15, 3.6, -2.6 - flow * 0.2, '#e8b030', 1);
            solid(x, P('M-13 -7L-11 -25Q0 -28 12 -25L13.6 -7.6Q0 -11 -13 -7Z'), L.hat, 1.9, 2.6, 0.3, 0.26);
            paint(x, P('M-13 -11Q0 -14.6 13.4 -11.6L13.6 -7.6Q0 -11 -13 -7Z'), L.band, 1.2); solid(x, starPath(4, -18.6, 4.4, 6), '#f2bc34', 1, 0.8);
        },
        // a hood pulled low and a kerchief over the mouth: smugglers
        hood(x, L, flow) {
            solid(x, P('M-9 4Q-1 7 14 4.4Q14 12 9 16Q2 21 -6 15Z'), L.band, 1.5, 1.6); for (const [a, b] of [[-2, 10], [4, 9], [9, 10], [1, 15]]) oval(x, a, b, 1, 1, '#fff6e4', 0);
            solid(x, P(`M-10 14Q-19 6 -17 -8Q-12 -23 3 -21Q14 -18 15 -7Q6 -12 -2 -9.6Q-9 -6 -9 3Z`), L.hat, 1.9, 2.6, 0.3, 0.2);
        },
        // the pointed black hat of a student of the dark school
        student(x, L, flow) {
            solid(x, P(`M-10 -8Q-9 -22 ${-14 - flow * 4} -36Q2 -30 11 -9Z`), L.hat, 1.9, 2.6, 0.3, 0.26); paint(x, P('M-10 -12Q0 -8 10 -12L11 -8L-10.4 -7Z'), L.band, 1);
            solid(x, P('M-23 -6Q-10 -11 0 -8.6Q12 -11 23 -7Q17 -2 0 -3.4Q-16 -1.6 -23 -6Z'), L.hat, 1.9, 1.8, 0.3, 0.3); solid(x, starPath(-1, -17, 3.4), '#ffd84a', 0.9, 0.6);
        },
    };

    const HEADS = {
        // any other man: what grows on his face and what he wears on his head come from his looks
        man(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
            eyes(x, L, m);
            if (L.facial === 'beard') {
                solid(x, P('M-10 2Q-7 7 -3 7.6Q4 4.4 13 6.4Q15.6 13 11 19Q6 25 1 21Q-9 18 -10 2Z'), L.beard, 1.5, 2, 0.2, 0.3);
                for (const [a, c] of [[-4, 12], [1, 14], [6, 13], [2, 18]]) curve(x, `M${a} ${c}q1.4 3 0 4`, 0.9, 'rgba(60,40,40,0.4)');
                mouth(x, { ...m, open: Math.max(0.2, m.open) }, 9, 0.7);
            } else mouth(x, m, 8.8);
            if (L.facial === 'curl') solid(x, P(curled), L.beard, 1.2, 1, 0.2, 0.25);
            nose(x, L);
            HATS[L.lid || 'none'](x, L, flow);
        },
        // the vila of the river: loose hair the colour of ripe wheat and a wreath of field flowers
        vila(x, L, m, flow) {
            const w = flow * 8;
            solid(x, P(`M-6 -17Q-22 -14 -19 6Q${-26 - w} 26 ${-20 - w} 46Q${-12 - w} 40 ${-12 - w} 50Q-4 38 -4 18L8 10Q16 0 13 -10Q8 -19 -6 -17Z`), L.hair, 1.8, 2.4, 0.26, 0.3);
            for (const a of [-15, -11, -7]) curve(x, `M${a} 4Q${a - 6 - w * 0.6} 24 ${a - 3 - w} 42`, 1, 'rgba(120,70,10,0.5)');
            base(x, L, false);
            solid(x, P('M-11 4Q-12 -14 2 -16Q14 -14 13.4 -3Q8 -5 4.6 -10Q0 -4 -6.8 -4Q-9 0 -11 4Z'), L.hair, 1.3, 1.6);
            eyes(x, L, m); paint(x, P('M0.6 9.4Q2.6 7.8 4.4 8.9Q6.2 7.8 8 9.2Q4.6 13.2 0.6 9.4Z'), '#d8263a', 1); nose(x, L, 2.3, 2.2, 5.6, 4);
            for (const [a, b, r, c] of [[-13, -7, 4.4, 0], [-8, -13, 4.8, 1], [-1, -16.4, 5, 2], [6, -15.4, 4.8, 0], [11.6, -11, 4.2, 1]]) { leaf(x, a, b, 9, 3, a > 0 ? -0.7 : -2.4, '#58a848', 0.9); flower(x, a, b, r, ['#e63a30', '#fff6e4', '#5a8ae8'][c], '#f6c42c', 6); }
        },
        // a sack stuffed with straw: painted eyes, a stitched mouth and a hat the sparrows know well
        strasilo(x, L, m) {
            for (let i = 0; i < 9; i++) { const a = -9 + i * 2.4; line(x, [[a, 14], [a * 1.5, 23 + (i % 3) * 2]], 1.8, i % 2 ? '#e8bc4c' : '#c8922c'); }
            solid(x, P('M-12 -8Q-15 6 -8 14Q2 18 11 13Q16 4 13 -9Q2 -14 -12 -8Z'), L.skin, 1.9, 2.8, 0.26, 0.24);
            for (const [a, b] of [[-9, 2], [-5, 11], [9, 9], [2, -5]]) for (const d of [0, 2]) line(x, [[a + d, b], [a + d, b + 3]], 0.7, 'rgba(110,70,20,0.55)');
            const lit = m.eyes !== 'cross' && m.eyes !== 'shut' && m.open > 0.1;
            for (const [a, r] of [[-1.4, 3.6], [8.2, 3.2]]) {
                if (lit) { oval(x, a, -1.6, r, r, '#4a1a10', 1.2); glow(x, a, -1.6, r * 1.8, 'rgba(255,170,40,0.95)', 'rgba(255,90,10,0)'); oval(x, a, -1.6, 1.4, 1.6, '#fff2b0', 0); }
                else { line(x, [[a - 2.4, -4], [a + 2.4, 0.8]], 1.7, INK); line(x, [[a + 2.4, -4], [a - 2.4, 0.8]], 1.7, INK); }
            }
            solid(x, P('M3 2L6 6.4L1 6Z'), '#e8842c', 1.1, 0.8);
            curve(x, `M-3 9.6Q4 ${lit ? 14 : 11} 11 8.4`, 1.5, INK); for (const a of [-1, 2, 5, 8]) line(x, [[a, 9], [a + 0.4, 13]], 1.1, INK);
            HATS.straw(x, L);
        },
        // the moss man of the Repaš woods: bark, moss and two twigs for horns
        mahovnjak(x, L, m, flow) {
            for (const s of [-1, 1]) { limb(x, [[s * 6, -10], [s * 11, -20], [s * 9, -28]], [3.4, 2.6, 1.2], '#7a5434', 1.2); limb(x, [[s * 10.4, -18], [s * 17, -23]], [2, 1], '#7a5434', 1); leaf(x, s * 16, -23, 8, 3, s > 0 ? -0.6 : -2.5, '#7cc04a', 1); }
            base(x, L, false);
            eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.35, m.open), teeth: true }, 9, 1);
            nose(x, L, 4.8, 5.2, 5.6, 4.4);
            const R = rng(12); for (let i = 0; i < 42; i++) { const a = -14 + R() * 27, b = Math.abs(a - 1) * -0.1 + 12 + R() * 13; leaf(x, a, b, 7, 2.6, 1.57 + (R() - 0.5) * 1.2 + flow * 0.4, ['#3f7a34', '#5a9a40', '#86b850'][i % 3], 0.8); }
            for (let i = 0; i < 26; i++) { const a = -14 + R() * 27; leaf(x, a, -9 - R() * 6, 8, 3, -1.57 + a * 0.06, ['#3f7a34', '#5a9a40', '#86b850'][i % 3], 0.8); }
            solid(x, P('M-13 -13Q-14 -20 -8 -20Q-2 -20 -3 -13Z'), '#d8402c', 1.1, 1.2); for (const [a, b] of [[-10, -17], [-6, -16]]) oval(x, a, b, 1, 1, '#fff6e4', 0);
        },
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
        // a scythe whose blade is a tooth of the young pozoj
        tooth(x) {
            limb(x, [[-14, 0], [24, 0]], [2, 1.9], '#6a4030', 0.6); for (const a of [-4, 4, 12]) line(x, [[a, -1.4], [a + 1.6, 1.4]], 0.9, '#f0b830');
            glow(x, 24, 8, 12, 'rgba(130,240,200,0.55)', 'rgba(60,200,160,0)');
            solid(x, P('M21 -3L29 -3Q31 14 13 23Q22 12 21 2Z'), '#f6ecd0', 0.9, 1.3, 0.3, 0.6); curve(x, 'M27 -1Q27 12 17 19', 0.8, '#fff');
        },
        mace(x) {
            limb(x, [[-7, 0], [10, 0], [25, 0]], [2, 3.4, 6.4], '#9a6434', 0.7);
            for (const [a, b] of [[14, -2.6], [18, 2.8], [22, -3.2], [24, 1.4], [18, -0.6]]) solid(x, ovalPath(a, b, 1.1, 1.1), '#d8dee8', 0.5, 0.4);
            for (const a of [11.6, 26]) line(x, [[a, -2.2 - (a - 11) * 0.06], [a, 2.2 + (a - 11) * 0.06]], 1, '#5a6070');
        },
        scythe(x) {
            limb(x, [[-18, 0], [26, 0]], [1.8, 1.7], '#9a7040', 0.6); limb(x, [[6, 0], [6, 4]], [1.4, 1.4], '#9a7040', 0.5);
            solid(x, P('M24 -1.6L28 -1Q27 14 12 21Q22 12 23 1Z'), '#ccd4e0', 0.8, 1, 0.3, 0.5); curve(x, 'M24 2Q23 12 15 18.6', 0.6, '#fff');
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
    function claws(x, el, ha, k) {
        const u = unit(el, ha), n = across(u);
        for (const a of [-1.8, 0, 1.8]) { const b = add(add(ha, u, 3.4 * k), n, a * k); solid(x, polyPath([add(b, n, -0.6 * k), add(add(b, u, 4.4 * k), n, a * 0.3), add(b, n, 0.6 * k)]), '#fff4d8', 0.45, 0.3); }
    }

    // ================================================================================ the cast
    const DUDEK = { style: 'thrust', head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
        hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22' };
    const MAN = { ...DUDEK, head: 'man', style: 'swing', weapon: null };
    const WOMAN = { style: 'claws', head: 'regica', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.9, leg: 0.86, fist: 0.92, skin: '#fbcaa0', hair: '#6a3a1e', eyes: '#2f6ac0', lashes: true, browW: 1.5,
        scarf: '#dc2430', shirt: '#fdf8ec', stitch: '#d62a30', vest: '#c02432', trim: '#f0b830', belt: '#f0b830', skirt: '#fbf4e4', hem: '#d62a30', apron: '#2f62b8', posies: ['#fff6e4', '#f0483c'], pants: '#fbf4e4', shoes: '#a82420', bootTop: '#f0b830' };
    const BAKA = { ...WOMAN, head: 'baka', sleeve: 'long', legs: 'plain', arm: 0.92, leg: 0.84, skin: '#f4c09a', hair: '#e8e2ea', brow: '#c8c0cc', eyes: null, lashes: false, pants: '#3a3040', shoes: '#2c2230', stoop: 0.5 };
    const THIEF = { ...MAN, lid: 'hood', mean: 1, skin: '#e0a884', hair: '#2a2028', hat: '#4a4258', band: '#a8302c', shirt: '#8a8478', stitch: '#5a5448', sleeve: 'long', vest: '#5a3a2c', trim: '#a87a3a', belt: '#7a4a28', pants: '#4a4a58', shoes: '#2a2024', bootTop: '#7a4a28' };
    const LOOKS = {
        dudek: { ...DUDEK, shield: true },
        // ---- Gruntovec ----
        regica: WOMAN,
        imbro: { ...MAN, facial: 'beard', beard: '#f0ecf2', hair: '#e4dee8', brow: '#d0c8d4', lid: 'none', vest: '#4a6a3a', belt: '#e8b030', stoop: 0.5, skin: '#f0b894' },
        miska: { ...MAN, build: 'ox', facial: 'curl', beard: '#2a1c18', hair: '#2a1c18', lid: 'cap', hat: '#5a4a3c', sleeve: 'rolled', arm: 1.2, fist: 1.2, vest: '#7a4a2c', pants: '#4a4450', skin: '#e8a67c' },
        jaga: { ...BAKA, scarf: '#f4eedc', dots: '#d62a30', shirt: '#4a86c8', vest: '#2c4a86', belt: '#d62a30', skirt: '#3a6ab0', hem: '#f4eedc', apron: '#f4eedc' },
        joza: { ...MAN, face: 'round', headS: 1.25, lid: 'straw', hat: '#e8bc4c', band: '#d62a22', hair: '#c8843a', build: 'lean', leg: 0.9, shirt: '#f4e8c8', vest: '#3a78b8', facial: null },
        // ---- Koprivnica ----
        jelka: { ...WOMAN, scarf: '#2c4a86', torso: 'uniform', shirt: '#3a5a9a', sleeve: 'long', trim: '#d62a22', skirt: '#2c4a86', hem: '#f0b830', apron: '#3a5a9a', mean: 0.6 },
        guard: { ...MAN, facial: 'curl', lid: 'guard', hat: '#c8302a', band: '#f0b830', torso: 'uniform', shirt: '#c8302a', trim: '#f0b830', sleeve: 'long', pants: '#34406a', style: 'thrust', weapon: 'fork' },
        lojz: { ...MAN, build: 'pot', facial: 'curl', beard: '#a8a0a4', hair: '#a8a0a4', lid: 'cap', hat: '#8a3a2c', shirt: '#e0d0b0', vest: '#8a5a34', belt: '#4a3a34', pants: '#5a4a44', skin: '#eeb088', sleeve: 'rolled', arm: 1.1 },
        franca: { ...WOMAN, scarf: '#2f8a5a', vest: '#2f6a4a', skirt: '#f0c860', hem: '#2f8a5a', apron: '#fbf4e4', posies: ['#2f8a5a', '#e8742c'], build: 'woman', face: 'round' },
        student: { ...MAN, face: 'long', lid: 'student', hat: '#2a2440', band: '#7a3ab0', facial: 'beard', beard: '#3a2c3c', hair: '#3a2c3c', torso: 'cassock', robe: true, sleeve: 'long', shirt: '#3c3460', skirt: '#3c3460', hem: '#7a3ab0', cape: '#2a2440', build: 'lean', skin: '#ecc4a4' },
        gospon: { ...MAN, build: 'pot', face: 'fat', facial: 'curl', beard: '#6a4a30', hair: '#6a4a30', hat: '#4a5a3a', band: '#f0b830', lid: 'cap', vest: '#8a2a5a', trim: '#f0b830', shirt: '#f4ecf4', belt: '#f0b830', pants: '#5a4a6a' },
        kuma: { ...WOMAN, scarf: '#e8842c', vest: '#7a3a9a', apron: '#7a3a9a', skirt: '#f4e4d0', hem: '#e8842c', hair: '#8a5a2c' },
        // ---- by the water ----
        djura: { ...MAN, facial: 'beard', beard: '#8a5a34', hair: '#8a5a34', lid: 'straw', hat: '#d8a848', band: '#3a78b8', vest: '#3a6a8a', belt: '#d8a848', sleeve: 'rolled', pants: '#4a6484' },
        vila: { ...WOMAN, head: 'vila', hair: '#f0c44c', skin: '#fde0c4', eyes: '#2f9a8a', shirt: '#eafaf4', vest: '#7ad0c0', skirt: '#d4f4ec', hem: '#3aa89a', apron: '#aee8dc', posies: ['#fff6e4', '#f59ab0'], belt: '#f59ab0', shoes: '#fde0c4', bootTop: '#3aa89a', pants: '#eafaf4' },
        // ---- the enemy ----
        thief: { ...THIEF, weapon: 'mace' },
        bowman: { ...THIEF, style: 'bow', weapon: 'bow', quiver: true, hat: '#3e5a44', vest: '#4a4a2c', band: '#c8a03a' },
        martin: { ...THIEF, weapon: 'axe', build: 'ox', arm: 1.24, leg: 1.05, fist: 1.2, lid: 'cap', facial: 'beard', beard: '#1c141c', hair: '#1c141c', hat: '#2c2434', cape: '#7a1c2c', vest: '#2c2434', shirt: '#c8b8a0', mean: 1.2, browW: 3 },
        strasilo: { ...MAN, style: 'claws', weapon: null, head: 'strasilo', skin: '#d8b478', hat: '#d8a848', band: '#4a7a3a', build: 'lean', shirt: '#a85a3a', stitch: '#7a3a24', vest: '#4a6a5a', belt: '#c8a868', pants: '#5a6a8a', patch: '#c8843a', gloves: '#e0b04a', shoes: '#c8982c', bootTop: '#a87a2c', straw: true, reach: true },
        mahovnjak: { style: 'claws', head: 'mahovnjak', face: 'square', build: 'ox', torso: 'fur', sleeve: 'bare', legs: 'plain', arm: 1.3, leg: 1.05, fist: 1.3, claws: 0.8, stoop: 1.2, foot: 1.2, mean: 0.9, skin: '#8a7a54', cheek: 'rgba(90,140,60,0.6)', eyes: '#d8a01c', hair: '#4a6a34', brow: '#3f5a2c', browW: 3, belly: '#7aa04c', belt: '#5a3a24', pants: '#5a7a3c', shoes: '#6a5a3c' },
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


    // anybody on two legs, in one of the pictures of Poses
    function person(x, who, name, weapon) {
        let L = LOOKS[who];
        if (weapon) L = { ...L, weapon, style: { fork: 'thrust', axe: 'swing', mace: 'swing', scythe: 'swing', tooth: 'swing', bow: 'bow' }[weapon] };
        let p = Poses.stoop(Poses.get(L.style, name), L.stoop);
        // scarecrows walk with their arms held out, as they stood in the field
        if (L.reach && /^(idle|walk)/.test(name)) p = { ...p, FE: [p.N[0] + 8, p.N[1] + 9], FH: [p.N[0] + 17, p.N[1] + 6 + (name.slice(-1) % 2)], BE: [p.N[0] + 8, p.N[1] + 7], BH: [p.N[0] + 18, p.N[1] + 3 - (name.slice(-1) % 2)], open: true };
        const flat = name === 'down';
        const B = body(L, p), open = p.open && !L.weapon;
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
        if (L.straw) for (const [e, h] of [[p.BE, p.BH], [p.FE, p.FH]]) { const u = unit(e, h), n = across(u); for (let i = -3; i <= 3; i++) line(x, [add(h, u, -1), add(add(h, u, 5), n, i * 1.3)], 0.9, i % 2 ? '#f0cc60' : '#b8842a'); }
    }

    // ================================================================================ beasts
    // Painted in the same box, standing on y = 63.
    const phase = name => (+name.slice(-1) || 0);
    // How a beast on four legs is carried in each picture: how far forward, how high, how the feet go.
    function gait(name) {
        const i = phase(name), walk = name.startsWith('walk'), bite = name.startsWith('strike'), wind = name.startsWith('wind'), dead = name === 'down' || name === 'fall', hurt = name === 'hurt', t = i / 8 * TAU;
        return { i, t, walk, bite, wind, dead, hurt, bob: walk ? Math.sin(t * 2) * 1.4 : wind ? 3 : bite ? -2 : hurt ? 2 : [0, 0.5, 0.8, 0.4][i % 4], dx: bite ? 8 : wind || hurt ? -4 : 0,
            foot: (k, sw = 6) => [walk ? Math.cos(t + k) * sw : 0, walk ? Math.max(0, Math.sin(t + k)) * 5 : 0] };
    }
    // over on its back; back is how high the back is when it stands, so that it lies on the ground
    const topple = (x, name, back) => { x.translate(24, 63); x.rotate(name === 'down' ? Math.PI : -0.8); if (name === 'down') x.translate(-24, -back); else x.translate(-14, -60); };
    // a blow throws the front up and back
    const recoil = x => { x.translate(8, 63); x.rotate(-0.15); x.translate(-8, -63); };
    const squint = (x, a, b, r) => line(x, [[a - r, b - r], [a + r, b], [a - r, b + r]], 1.4, INK);
    const xEye = (x, a, b, r = 2) => { line(x, [[a - r, b - r], [a + r, b + r]], 1.1, INK); line(x, [[a + r, b - r], [a - r, b + r]], 1.1, INK); };

    // a fox, or a wolf: heavier, with a blunt muzzle, hackles and a tail that hangs
    const FOX = { F: '#ee7424', W: '#fff4e0', D: '#3a2028', thick: 1 }, WOLF = { F: '#7c7a86', W: '#d6d0c8', D: '#2a2430', back: '#4c4a58', thick: 1.4, wolf: true };
    function dog(x, name, { F, W, D, back, thick, wolf }) {
        const g = gait(name), { walk, bite, wind: crouch, dead, hurt, i, t } = g;
        x.save();
        if (wolf) { x.translate(24, 63); x.scale(1.08, 1.08); x.translate(-24, -63); }
        if (dead) topple(x, name, 33); if (hurt) recoil(x);
        x.translate(bite ? 9 : g.dx, 0);
        const by = 43 + (crouch ? 4 : bite ? -4 : g.bob);
        const leg = (hx, k, c) => { let [a, l] = g.foot(k, 7); if (bite) { a = hx > 24 ? 9 : -8; l = 6; } const e = [hx + a, 62 - l]; limb(x, [[hx, by + 3], [hx + a * 0.3 - 1.4, by + 11], e], [5 * thick, 3.4 * thick, 2.6 * thick], c, LW); limb(x, [lerp([hx, by + 10], e, 0.7), e, [e[0] + 2.6, e[1] + 0.4]], [2.8 * thick, 2.8 * thick, 2.4 * thick], wolf ? shade(c, 0.8) : D, 0.6); };
        leg(11, 0.6, shade(F, 0.74)); leg(35, 3.6, shade(F, 0.74));
        const f = walk ? Math.sin(t) * 3 : [0, 1, 2, 1][i % 4];
        if (wolf) {
            solid(x, P(`M10 ${by - 4}Q-3 ${by - 7} ${-10 - f} ${by + 4}Q${-15 - f} ${by + 13} ${-9 - f} ${by + 17}Q${-3 - f} ${by + 12} 2 ${by + 7}Q6 ${by + 5} 10 ${by + 3}Z`), F, LW, 1.8);
            paint(x, P(`M${-12.4 - f} ${by + 9}Q${-14 - f} ${by + 14} ${-9 - f} ${by + 17}Q${-5.4 - f} ${by + 14} ${-3 - f} ${by + 11.6}L${-7 - f} ${by + 12}Z`), D, 0.5);
            const B = P(`M4 ${by - 3}Q14 ${by - 11} 30 ${by - 12}Q46 ${by - 12} 46 ${by + 1}Q42 ${by + 12} 30 ${by + 8}Q16 ${by + 10} 8 ${by + 6}Q2 ${by + 2} 4 ${by - 3}Z`);
            solid(x, B, F, LW, 2.2); x.save(); x.clip(B); paint(x, P(`M0 ${by - 14}H50V${by - 6}L42 ${by - 3}L36 ${by - 6}L29 ${by - 2}L22 ${by - 5}L14 ${by - 1}L8 ${by - 4}L0 ${by}Z`), back, 0.5); x.restore(); paint(x, P(`M45 ${by + 2}Q41 ${by + 11.6} 30 ${by + 7.6}Q35 ${by + 2} 45 ${by + 2}Z`), W, 0.5);
            for (let k = 0; k < 6; k++) { const a = 22 + k * 4, h = crouch || bite ? 7 : 3.6; solid(x, P(`M${a - 2.6} ${by - 10}L${a - 3.6} ${by - 11 - h}L${a + 3} ${by - 10.4}Z`), back, 0.6, 0.6); }
        } else {
            // the brush: as long as the rest of him
            solid(x, P(`M9 ${by - 2}Q-4 ${by - 14 - f} -17 ${by - 10 - f}Q-25 ${by - 4 - f} -17 ${by + 2}Q-6 ${by + 9} 9 ${by + 4}Z`), F, LW, 1.8);
            solid(x, P(`M-13 ${by - 11 - f}Q-24 ${by - 9 - f} -20.4 ${by - 2}Q-17 ${by + 1} -14 ${by + 2}L-15.4 ${by - 2}L-11.6 ${by - 4}Z`), W, 0.7, 1);
            solid(x, P(`M6 ${by - 3}Q16 ${by - 10} 30 ${by - 8}Q42 ${by - 9} 42 ${by + 1}Q40 ${by + 9} 30 ${by + 6}Q16 ${by + 10} 8 ${by + 5}Q4 ${by + 1} 6 ${by - 3}Z`), F, LW, 2.2);
            paint(x, P(`M42 ${by - 1}Q40 ${by + 9} 30 ${by + 5.6}Q34 ${by} 42 ${by - 1}Z`), W, 0.5);
        }
        leg(15, 3.7, F); leg(38, 0.5, F);
        x.translate(wolf ? 47 : 45, by - 9 + (crouch ? 3 : 0)); x.rotate(bite ? -0.12 : crouch ? 0.24 : hurt ? 0.3 : 0);
        for (const [a, c] of [[-6, shade(F, 0.8)], [0, F]]) {
            x.save(); x.translate(a, -6); if (hurt || crouch) x.rotate(-0.8);
            if (wolf) { solid(x, P('M-4.6 1L-2 -8.6Q4 -5 5 1Z'), c, 0.8, 1); paint(x, P('M-2.4 -0.4L-1 -5.4Q2 -3 2.6 0Z'), D, 0.3); }
            else { solid(x, P('M-4 0L-3 -11Q4 -7 5 1Z'), c, 0.8, 1); paint(x, P('M-2 -1L-1.6 -7Q2 -4 2.6 0Z'), D, 0.3); }
            x.restore();
        }
        if (bite || crouch || hurt) { solid(x, P('M2 4L15 7Q14 11 4 9Z'), W, 0.7, 0.7); paint(x, P('M4 3L16 3L14 7Z'), '#a82030', 0.4); }
        solid(x, P(wolf ? 'M-13 -1Q-12 -11 0 -11Q7 -10.6 9.4 -5.6L18 -4.6Q21.6 -3.6 21 1.4Q20.4 5.2 15 5.4L6 7Q-1 12.6 -9 8.4Q-13 5 -13 -1Z' : 'M-11 -2Q-9 -9.6 0 -9.4Q8 -8 11 -2.4L20 1Q20 4.4 15 4.6L6 6Q0 10 -7 7Q-11 5 -11 -2Z'), F, LW, 1.8);
        paint(x, P(wolf ? 'M20.6 2.8Q15 5.2 6 6.6Q-1 12 -8.6 8L-10 3.6L-5 5L-3 1L2 3.4Q12 3.4 20.6 2.8Z' : 'M19 2.6Q16 4.4 6 5.8Q0 9.6 -6.6 6.8Q-1 3 6 2.4Z'), W, 0.5);
        for (const a of [10, 13]) if (bite || crouch) paint(x, P(`M${a} 4.8l0.9 2.8l1 -3Z`), '#fff', 0.3);
        if (wolf) oval(x, 20, -2.6, 2.3, 1.9, D, 0.4); else oval(x, 19.6, 1.2, 1.7, 1.4, D, 0.4);
        if (dead) xEye(x, 3, -3);
        else if (hurt) squint(x, 3.4, -2.8, 2);
        else { glow(x, 3.6, -2.6, 5, 'rgba(255,230,60,0.65)', 'rgba(255,200,0,0)'); paint(x, P('M0.6 -4Q4 -5.4 6.6 -1.6Q3 -0.4 0.6 -4Z'), '#fff06a', 0.6); oval(x, 4, -2.7, 0.6, 1.2, INK, 0); }
        x.restore();
    }

    function vepar(x, name) {
        const g = gait(name), C = '#6a5040', by = 38 + g.bob;
        x.save(); if (g.dead) topple(x, name, 17); if (g.hurt) recoil(x); x.translate(g.dx, 0);
        const leg = (hx, k, c) => { let [a, l] = g.foot(k); if (g.wind && hx === 38) { a = 6; l = 9; } limb(x, [[hx, by + 8], [hx + a * 0.4, by + 16], [hx + a, 60 - l]], [8, 5.6, 4], c, LW); solid(x, boxPath(hx + a - 2.6, 59 - l, 6, 3.6, 1), '#2c2024', 0.7, 0.6); };
        leg(10, 0.4, shade(C, 0.7)); leg(34, 3.4, shade(C, 0.7));
        curve(x, `M-4 ${by - 4}q-9 -2 -7 5t-5 5`, 2.6, INK); curve(x, `M-4 ${by - 4}q-9 -2 -7 5t-5 5`, 1.3, C);
        const b = P(`M-5 ${by - 2}Q-5 ${by - 17} 14 ${by - 19}Q30 ${by - 25} 40 ${by - 12}Q46 ${by + 2} 38 ${by + 11}Q18 ${by + 17} 4 ${by + 11}Q-5 ${by + 7} -5 ${by - 2}Z`);
        solid(x, b, C, LW, 3, 0.3, 0.22);
        x.save(); x.clip(b); const R = rng(5); for (let i = 0; i < 60; i++) { const a = R() * 46 - 4, c = by - 20 + R() * 34; line(x, [[a, c], [a - 3, c + 3.4]], 0.7, i % 3 ? 'rgba(30,16,16,0.45)' : 'rgba(240,210,170,0.35)'); } x.restore();
        for (let i = 0; i < 11; i++) { const a = -1 + i * 4, c = by - 13 - Math.sin(i / 10 * 3.1) * 9; solid(x, P(`M${a} ${c + 3}L${a - 3} ${c - 5}L${a + 4} ${c + 1}Z`), '#33262a', 0.6, 0.6); }
        leg(15, 3.6, C); leg(38, 0.3, C);
        if (g.wind) for (const [a, c, r] of [[72, 18, 5], [79, 14, 3.6], [68, 24, 3.4]]) oval(x, a, by + c, r, r * 0.8, 'rgba(255,255,255,0.8)', 0.7);
        x.translate(42, by - 4 + (g.wind ? 6 : 0)); x.rotate(g.bite ? -0.3 : g.wind ? 0.35 : 0.08);
        for (const [a, k] of [[-5, 0.76], [1, 1]]) solid(x, P(`M${a - 3} -8L${a - 6} -19Q${a + 4} -17 ${a + 6} -7Z`), shade(C, k), 0.8, 1);
        solid(x, P('M-12 -4Q-10 -13 2 -11Q12 -8 22 -1L23 6Q14 9 6 10Q-10 11 -12 -4Z'), shade(C, 1.06), LW, 2.2, 0.28, 0.24);
        solid(x, ovalPath(22.4, 2.6, 2.8, 4.4), '#e8a08c', 0.8, 0.9); for (const q of [1, 4.2]) oval(x, 23, q, 0.8, 1, INK, 0);
        solid(x, P('M13 7Q19 6 18 -5Q23 4 17 10Z'), '#fff8e4', 0.7, 0.7);
        if (g.dead) xEye(x, 4, -3); else if (g.hurt) squint(x, 4, -3, 2.4); else { oval(x, 4, -3, 2, 2, '#ffd84a', 0.7); oval(x, 4.6, -2.8, 0.9, 1.1, INK, 0); line(x, [[0, -7], [8, -4.4]], 1.7, INK); }
        x.restore();
    }
    // the warty toad of the flooded cellar, as big as a calf
    function gubavica(x, name) {
        const g = gait(name), C = '#6a9a3c', hop = g.walk ? Math.max(0, Math.sin(g.t)) * 12 : 0, by = 47 - hop + (g.bite ? -3 : g.wind ? 3 : 0);
        x.save(); if (g.dead) topple(x, name, 25); if (g.hurt) recoil(x); x.translate(g.dx, 0);
        for (const [s, k] of [[5, 0.7], [0, 1]]) limb(x, [[6 + s, by + 3], [-6 + s, by - 3 + hop * 0.6], [2 + s, 60 - hop * 0.7], [12 + s, 62 - hop * 0.7]], [10, 8, 5, 3.4], shade(C, k), LW);
        const b = P(`M-4 ${by}Q0 ${by - 20} 22 ${by - 22}Q42 ${by - 24} 47 ${by - 8}Q50 ${by + 6} 36 ${by + 13}Q12 ${by + 16} 1 ${by + 11}Q-5 ${by + 7} -4 ${by}Z`);
        solid(x, b, C, LW, 3, 0.28, 0.3);
        solid(x, P(`M20 ${by + 13}Q24 ${by - 3} 47 ${by - 3}Q52 ${by + 8} 38 ${by + 13}Q28 ${by + 16} 20 ${by + 13}Z`), '#e8dc8a', LW, 2);
        for (const [a, c, r] of [[6, -8, 3], [14, -14, 3.6], [22, -8, 2.6], [12, -2, 2.4], [26, -17, 2.8], [4, 2, 2], [31, -10, 2]]) solid(x, ovalPath(a, by + c, r, r * 0.86), '#8fc04a', 0.7, 0.9);
        for (const [s, k] of [[-6, 0.72], [0, 1]]) limb(x, [[34 + s, by + 5], [37 + s, by + 11 - hop * 0.2], [40 + s, 62 - hop]], [7, 5, 3], shade(C, k), LW);
        // it blows up its throat before it strikes
        if (g.wind) { solid(x, ovalPath(47, by + 4, 14, 12), '#f4e49a', LW, 2.6, 0.24, 0.45); for (const a of [40, 47, 54]) curve(x, `M${a} ${by - 4}q3 8 0 16`, 0.8, 'rgba(120,100,40,0.5)'); }
        curve(x, `M27 ${by - 5}Q40 ${by + (g.bite || g.hurt ? 6 : 1)} 49 ${by - 6}`, 1.6, INK); if (g.bite) { limb(x, [[45, by - 4], [58, by - 2], [66, by - 7]], [4, 3.4, 5], '#f0607a', 0.7); }
        for (const [a, k] of [[30, 0.86], [40, 1]]) { solid(x, ovalPath(a, by - 20, 6.4, 6.4), shade(C, k), LW, 1.4); if (g.dead) xEye(x, a + 1, by - 20, 2.6); else if (g.hurt) squint(x, a + 1, by - 20, 3); else if (g.wind) { oval(x, a + 1, by - 20.4, 5, 5, '#ff9a2c', 0.8); oval(x, a + 2, by - 20, 1.8, 3, INK, 0); } else { oval(x, a + 1, by - 20.4, 4.4, 4.2, '#ffd84a', 0.8); paint(x, boxPath(a - 1.6, by - 21.4, 5.6, 2, 1), INK, 0); } }
        x.restore();
    }
    // moles of the Sands. The king of them wears a bell for a crown.
    function krtica(x, name, king) {
        const g = gait(name), C = king ? '#4a3a5e' : '#54465a', by = 36 + g.bob, sw = g.walk ? Math.sin(g.t) * 5 : 0;
        x.save(); if (g.dead) topple(x, name, 7); if (g.hurt) recoil(x); x.translate(g.dx * 0.8, 0);
        const paw = (a, b, far) => { const c = far ? '#d88a84' : '#f6aca0'; for (let i = -2; i <= 2; i++) { const r = (g.bite ? 0.5 : -0.1) + i * 0.32; limb(x, [[a, b], [a + Math.cos(r) * 7, b + Math.sin(r) * 7]], [3.6, 2.4], c, 0.6); solid(x, polyPath([[a + Math.cos(r - 0.16) * 7, b + Math.sin(r - 0.16) * 7], [a + Math.cos(r) * 13, b + Math.sin(r) * 13], [a + Math.cos(r + 0.16) * 7, b + Math.sin(r + 0.16) * 7]]), '#fff4d8', 0.5, 0.3); } solid(x, ovalPath(a, b, 4.8, 4.6), c, 0.8, 1); };
        const up = g.wind ? -20 : g.hurt ? -12 : 0, out = g.bite ? 9 : 0;
        limb(x, [[27, by - 2], [35 + out * 0.4, by + up * 0.6], [40 + out - sw, by + 4 + up]], [10, 9, 6], shade(C, 0.72), LW); paw(42 + out - sw, by + 5 + up, true);
        for (const [a, k] of [[12 - sw, 0.74], [28 + sw, 1]]) { limb(x, [[a, by + 16], [a, 59]], [9, 6], shade(C, k), LW); solid(x, P(`M${a - 4} 62.6Q${a - 3} 57 ${a + 3} 57Q${a + 11} 58 ${a + 11} 62.6Z`), k < 1 ? '#d88a84' : '#f6aca0', 0.8, 1); }
        curve(x, `M4 ${by + 16}q-8 4 -11 -3`, 3, INK); curve(x, `M4 ${by + 16}q-8 4 -11 -3`, 1.7, '#f6aca0');
        const b = P(`M3 ${by + 12}Q-3 ${by - 8} 8 ${by - 20}Q18 ${by - 31} 30 ${by - 23}Q42 ${by - 12} 40 ${by + 8}Q38 ${by + 23} 21 ${by + 24}Q6 ${by + 23} 3 ${by + 12}Z`);
        solid(x, b, C, LW, 3.4, 0.3, 0.26); x.save(); x.clip(b); solid(x, ovalPath(32, by + 7, 13, 17), shade(C, 1.25), 0.5, 1.4); const R = rng(3); for (let i = 0; i < 46; i++) { const a = R() * 40, c = by - 28 + R() * 50; line(x, [[a, c], [a - 0.6, c + 3]], 0.6, 'rgba(240,220,255,0.28)'); } x.restore();
        // a snout like a carrot with whiskers, hardly any eyes
        solid(x, P(`M24 ${by - 24}Q38 ${by - 25} 55 ${by - 13 + (g.bite ? 3 : 0)}Q56 ${by - 8} 51 ${by - 8}Q36 ${by - 5} 25 ${by - 9}Z`), shade(C, 1.1), LW, 1.8);
        solid(x, ovalPath(54, by - 11 + (g.bite ? 3 : 0), 4.4, 4), '#f4788a', 0.9, 1); for (const q of [-3, 0, 3]) line(x, [[46, by - 11], [55, by - 3 + q]], 0.5, '#fff');
        if (g.wind || g.bite || g.hurt) { paint(x, P(`M36 ${by - 8}Q44 ${by - 5} 50 ${by - 8}Q46 ${by + 1} 38 ${by - 2}Z`), '#8a1a24', 0.8); for (const a of [39, 45]) paint(x, P(`M${a} ${by - 7.4}h3.4l-0.4 4h-2.6Z`), '#fff', 0.5); }
        if (g.dead) xEye(x, 34, by - 18); else if (g.hurt) squint(x, 34, by - 18, 2.4); else { oval(x, 34, by - 18, 1.6, 1.8, king ? '#ffb02c' : '#1c1218', 0.6); oval(x, 34.5, by - 18.6, 0.5, 0.5, '#fff', 0); if (king) line(x, [[29, by - 23], [38, by - 20]], 2, INK); }
        limb(x, [[14, by - 4], [24 + out * 0.5, by + 6 + up * 0.5], [35 + out + sw, by + 8 + up]], [12, 10, 7], C, LW); paw(38 + out + sw, by + 9 + up);
        if (king) {
            x.save(); x.translate(17, by - 29); x.rotate(-0.22);
            solid(x, P('M-13 5Q-9 0 -9 -10Q-7 -19 0 -19Q7 -19 9 -10Q9 0 13 5Z'), '#e8ac34', 1, 2.4, 0.3, 0.5); for (const q of [-9, -1]) curve(x, `M${q < -5 ? -8.6 : -10} ${q}Q0 ${q + 3} ${q < -5 ? 8.6 : 10} ${q}`, 1, '#a86c14'); limb(x, [[-3, -19], [0, -23], [3, -19]], [2, 2, 2], '#e8ac34', 0.7); oval(x, 0, 6, 3, 2.4, '#a86c14', 0.8);
            x.restore();
        }
        x.restore();
    }
    function voluharica(x, name) {
        const g = gait(name), C = '#a8784a', by = 53 + g.bob * 0.6;
        x.save(); if (g.dead) topple(x, name, 42); if (g.hurt || g.wind) recoil(x); x.translate(g.dx, 0);
        curve(x, `M8 ${by + 3}q-12 5 -16 -4t-10 -1`, 2.8, INK); curve(x, `M8 ${by + 3}q-12 5 -16 -4t-10 -1`, 1.5, '#e8a8a0');
        for (const [a, k] of [[13, 0], [30, 3]]) { const [d, l] = g.foot(k, 4); limb(x, [[a, by + 5], [a + d, 62 - l]], [4, 2.8], '#e8a8a0', 0.7); }
        solid(x, P(`M6 ${by + 2}Q6 ${by - 11} 20 ${by - 11}Q34 ${by - 12} 38 ${by - 4}L46 ${by + 1}Q44 ${by + 6} 36 ${by + 7}Q14 ${by + 11} 6 ${by + 2}Z`), C, LW, 2.2);
        solid(x, ovalPath(30, by - 10, 4, 4.4), shade(C, 1.15), 0.8, 1); oval(x, 30.4, by - 9.6, 2.2, 2.6, '#f0a8a0', 0);
        if (g.dead) xEye(x, 38, by - 3, 1.6); else if (g.hurt) squint(x, 38, by - 3.4, 1.8); else { oval(x, 38, by - 3.4, 1.7, 1.9, '#d8281c', 0.6); oval(x, 38.5, by - 4, 0.5, 0.5, '#fff', 0); }
        oval(x, 46, by + 0.6, 1.6, 1.4, '#f0788a', 0.6); for (const q of [-2, 1, 4]) line(x, [[42, by + 2], [48, by + 3 + q]], 0.4, INK);
        solid(x, boxPath(41, by + 4.6, 2.4, g.bite || g.wind ? 6 : 3.4, 0.5), '#fff', 0.5, 0.3);
        x.restore();
    }
    const BEASTS = { lisica: (x, n) => dog(x, n, FOX), vuk: (x, n) => dog(x, n, WOLF), vepar, gubavica, krtica, krtolin: (x, n) => krtica(x, n, true), voluharica };

    // The frame every picture is painted in, in figure units: the soles are at (AX, AY) of it.
    const FW = 116, FH = 122, AX = 58, AY = 98.5;
    function draw(x, who, name, weapon) {
        x.save(); x.translate(AX - 24, AY - 63.5);
        if (BEASTS[who]) BEASTS[who](x, name); else person(x, who, name, weapon);
        x.restore();
    }

    return { draw, FW, FH, AX, AY, LOOKS, WEAPONS };
})();
