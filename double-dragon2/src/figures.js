// Everybody in the game, painted from a pose. Bodies are drawn in world units, heads in a finer
// space of their own (HU to the unit) with the middle of the face at 0, 0. All look to the right.
const Figures = (() => {
    const { INK, TAU, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb, add, sub, mix, lerp } = Brush;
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
        dazed: { open: 0.5, eyes: 'swirl' }, ko: { open: 0.6, eyes: 'cross' }, win: { open: 0.9, eyes: 'glad' },
    };

    function eyes(x, L, m) {
        const ex = [-1.2, 8.6], ey = -1.6, ink = L.ghost ? '#ff3420' : INK;
        ex.forEach((e, i) => {
            const w = i ? 2.9 : 3.4;
            if (m.eyes === 'cross') { line(x, [[e - 2.6, ey - 2.6], [e + 2.6, ey + 2.6]], 2, ink); line(x, [[e + 2.6, ey - 2.6], [e - 2.6, ey + 2.6]], 2, ink); return; }
            if (m.eyes === 'shut') { line(x, i ? [[e + 3, ey - 3], [e - 1.6, ey], [e + 3, ey + 2.6]] : [[e - 3, ey - 3], [e + 1.6, ey], [e - 3, ey + 2.6]], 2, ink); return; }
            if (m.eyes === 'glad') { curve(x, `M${e - 3.2} ${ey + 1.6}Q${e} ${ey - 4} ${e + 3.2} ${ey + 1.6}`, 2.1, ink); return; }
            if (L.ghost) glow(x, e, ey, 7, 'rgba(255,60,20,0.75)', 'rgba(255,40,10,0)');
            oval(x, e, ey, w, 4.1, L.ghost ? '#ffd040' : '#fffdf6', 1.2);
            if (m.eyes === 'swirl') {
                x.beginPath(); for (let k = 0; k < 15; k++) x.lineTo(e + Math.cos(k * 0.9) * k * 0.2, ey + Math.sin(k * 0.9) * k * 0.25);
                x.lineWidth = 0.9; x.strokeStyle = ink; x.stroke(); return;
            }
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
        if (m.eyes === 'glad' || m.eyes === 'swirl' || m.eyes === 'cross') { curve(x, `M-5 ${y - 1}Q-1 ${y - 4} 2 ${y - 1.6}M6.4 ${y - 1.8}Q9 ${y - 4} 11.6 ${y - 1.2}`, w, c); return; }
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
        if (L.stubble) { x.fillStyle = L.stubble; x.fill(ovalPath(3, 15, 13, 9)); }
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
        // the smuggler: a long shifty face under a flat cap, a cigarette in the corner of the mouth
        svercer(x, L, m) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.4 -8L-7.6 -8L-8 4L-11 6Q-12.4 0 -12.4 -8Z'), L.hair, 0.8);
            eyes(x, L, m); mouth(x, m, 11);
            solid(x, P('M4.4 8Q0 6.8 -2.4 10.4Q1 11.4 4.4 9.8Q8 11.4 11 10Q8.6 6.8 4.4 8Z'), L.beard, 0.9, 0.6);
            solid(x, P('M3 -1Q5 -3 6.6 0Q9 3.6 13.6 5.2Q15.4 7.6 11 8Q4 8.6 2.6 5.4Z'), shade(L.skin, 0.95), 1.4, 1.2, 0.2, 0.4);
            if (m.open < 0.15) { line(x, [[7.6, 12.6], [15.4, 14]], 2.8, INK); line(x, [[7.6, 12.6], [15, 13.9]], 1.5, '#fffaf0'); oval(x, 15.6, 14, 1.1, 1.1, '#ff6a20', 0.4); }
            const cap = P('M-15 -5Q-17 -17 -3 -19.6Q12 -20.6 15 -9.6Q4 -11.6 -4 -8Q-10 -4 -15 -5Z');
            solid(x, cap, L.hat, 1.9, 2.4, 0.3, 0.2);
            x.save(); x.clip(cap);
            for (let i = -4; i < 6; i++) { line(x, [[i * 4 - 4, -24], [i * 4 + 2, -2]], 0.8, 'rgba(255,240,200,0.28)'); line(x, [[-20, -20 + i * 3.6], [20, -22 + i * 3.6]], 0.8, 'rgba(30,14,10,0.35)'); }
            x.restore(); paint(x, cap, null, 1.9);
            solid(x, P('M2 -9.6Q12 -12.6 19 -6.4Q19.6 -4.2 17 -4.4Q9 -7.6 2.6 -5.6Z'), shade(L.hat, 0.72), 1.6, 1.2);
            oval(x, -2, -19.4, 1.8, 1.4, L.hat, 1.2);
        },
        // the bully: a tall greased quiff, sunglasses, a jaw like a shovel
        probisvijet(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-13.4 -9L-7 -10L-7.6 7L-11.6 9Q-13.4 1 -13.4 -9Z'), L.hair, 1.2, 1);
            curve(x, 'M4 14.6Q5 16 4.6 17.4', 1, 'rgba(110,50,30,0.8)');
            mouth(x, m, 9.6, 0.95);
            nose(x, L, 3.6, 3.2, 6, 4);
            x.save(); x.translate(4, -1.6); x.rotate(m.eyes ? 0.24 : 0); if (m.eyes) x.translate(1, 2.6);
            if (m.eyes === 'cross' || m.eyes === 'swirl') { x.save(); x.translate(-4, -2); eyes(x, L, m); x.restore(); x.translate(0, 5); }
            curve(x, 'M-5 -2.6L-16 -1', 1.6, INK);
            for (const [a, w] of [[-5.4, 6], [5.6, 5]]) {
                const g = P(`M${a - w} -3.8H${a + w}Q${a + w} 5.2 ${a} 5.2Q${a - w} 5.2 ${a - w} -3.8Z`);
                paint(x, g, grad(x, a - w, -4, a + w, 5, '#4a3a6a', '#1c1428', '#7a3a4a'), 1.7, '#e8b838');
                line(x, [[a - w * 0.5, -1.8], [a - w * 0.1, 2.4]], 1.4, 'rgba(255,255,255,0.7)');
            }
            x.restore();
            if (m.brow) line(x, [[-5, -9.6], [2.4, -6.4]], 2.2, L.hair);
            // the quiff
            solid(x, P('M-14 -4Q-18 -20 -4 -22Q4 -29 15 -24.6Q22 -20.4 17.6 -14.6Q15 -10 10.6 -11.6Q3 -13 -2 -10Q-8 -8.6 -9 -3Q-12 -1 -14 -4Z'), L.hair, 1.9, 2.6, 0.3, 0.2);
            curve(x, 'M-10 -13Q-3 -19 6 -21Q14 -22.4 15.4 -18.4Q15 -15.4 11 -16', 1.7, 'rgba(150,170,230,0.75)');
            curve(x, 'M-12 -8Q-6 -14 3 -16', 1.1, 'rgba(150,170,230,0.5)');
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
        // the brandy man: a lamp of a nose, a walrus moustache and a holed straw hat
        rakijas(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-13.6 -8L-8 -8Q-7 -1 -9 5Q-13 5 -14.6 1Z'), L.hair, 1.1, 1);
            eyes(x, L, m); mouth(x, m, 9.6);
            curve(x, 'M-4 3.4Q-1 5 1 3.4M10.6 3.4Q12 4.6 13 3.4', 1, 'rgba(130,40,40,0.7)');
            const w = P('M5 5.4Q-2 3.6 -5.6 9Q-7 15 -3.6 16.4Q-1 12.6 5 11.6Q10.6 12.6 13 16Q16 14 14.6 8.6Q11 3.8 5 5.4Z');
            solid(x, w, L.beard, 1.4, 1.6, 0.22, 0.4);
            for (const [a, b] of [[-3, 13.4], [0, 11.6], [9, 11.6], [12.4, 13]]) line(x, [[a, b - 4], [a, b]], 0.8, 'rgba(60,50,60,0.55)');
            nose(x, L, 5.4, 4.9, 5.8, 3.4); oval(x, 4.4, 1.8, 1.4, 1.1, 'rgba(255,255,255,0.65)', 0);
            solid(x, P('M-10.6 -9Q-12 -20 -6 -21Q2 -22.4 9 -20.4Q12.6 -18 11.4 -9Z'), '#e8c060', 1.8, 2.4);
            for (let i = 0; i < 4; i++) curve(x, `M-10.4 ${-18 + i * 2.6}Q0 ${-16 + i * 2.6} 11 ${-18 + i * 2.6}`, 0.8, 'rgba(130,80,20,0.6)');
            paint(x, P('M-10.8 -12.4Q0 -9.4 11.4 -12.4L11.4 -8.6L-10.6 -8.6Z'), '#3a7a4a', 1);
            solid(x, P('M-20 -9.4Q-8 -12 0 -9.6Q10 -12 19.6 -10.4Q18 -4 12 -5.4L9.4 -8L7.4 -4.6Q-10 -3.4 -20 -9.4Z'), '#e8c060', 1.8, 1.6);
            for (const a of [-14, -8, -2, 13]) line(x, [[a, -8.6], [a + 2.4, -6]], 0.8, 'rgba(130,80,20,0.7)');
        },
        // the butcher: bald, three chins, handlebars
        mesar(x, L, m) {
            solid(x, ovalPath(0, -5, 15, 14), L.skin, 1.9, 3, 0.2, 0.35);
            x.save(); x.beginPath(); x.rect(-40, -5, 80, 60); x.clip(); base(x, L, false); x.restore();
            glow(x, -4, -13, 6, 'rgba(255,255,255,0.75)');
            ear(x, L);
            eyes(x, L, m); mouth(x, m, 9.4, 1.05);
            solid(x, P('M5 5.4Q-1 4.4 -5 8Q-9.6 10 -10.6 17.4Q-6.4 15.6 -3 12Q1.6 10.8 5 9.4Q9 10.8 12 12Q15 15.4 18 15Q17.4 9 14.6 7.6Q10 4 5 5.4Z'), L.beard, 1.3, 1.2, 0.2, 0.24);
            nose(x, L, 4.8, 4.2, 5.4, 3);
            curve(x, 'M-5 20Q2 23 10 20', 1.1, 'rgba(120,50,40,0.7)');
            // a plaster on the pate
            x.save(); x.translate(-6, -13); x.rotate(-0.5);
            for (const r of [0, 1.57]) { x.rotate(r); solid(x, boxPath(-5, -1.7, 10, 3.4, 1.4), '#f4dcb0', 0.9, 0.6); }
            x.restore();
            oval(x, -12.4, 7, 1.7, 1.9, null, 1.3, '#f0b830');
        },
        // the blacksmith: a red headband and a beard like a hedge
        kovac(x, L, m) {
            solid(x, P('M-15 4Q-20 -20 0 -21Q17 -20.6 15 -5L-8 -2L-9 8Z'), L.hair, 1.9, 2.4, 0.26, 0.16);
            base(x, L, false);
            glow(x, 9, -9, 4, 'rgba(40,24,30,0.55)', 'rgba(40,24,30,0)'); glow(x, -5, 3, 4.4, 'rgba(40,24,30,0.5)', 'rgba(40,24,30,0)');
            const b = P('M-12 -2Q-8.6 1 -7 5Q-3 7.6 4.6 5.6Q10 7 13.4 2Q17.6 9 15.4 15L16.6 21L11.6 22.4L9.4 29L4.6 25.4L0 30.4L-3 24.6L-8.6 26.6L-8.6 20L-14 19.4L-11.6 13Q-14.6 7 -12 -2Z');
            solid(x, b, L.beard, 1.7, 2.4, 0.26, 0.2);
            for (const [a, c] of [[-6, 12], [-1, 18], [5, 20], [10, 15], [-7, 19]]) curve(x, `M${a} ${c}q2 3 0 6`, 1, 'rgba(255,220,180,0.3)');
            mouth(x, { ...m, open: Math.max(m.open, 0.24) }, 9.6, 0.9);
            ear(x, L); eyes(x, L, m); nose(x, L, 4.6, 4, 5.4, 3);
            // headband
            const h = P('M-15.4 -8Q0 -15.6 14.8 -9L14.4 -14.6Q0 -20.6 -15.6 -13.6Z');
            solid(x, P('M-14 -11Q-22 -9 -26 -1L-20 -3L-19 4Q-14 -2 -12 -8Z'), L.band, 1.5, 1.4);
            solid(x, h, L.band, 1.6, 1.6);
            for (const a of [-9, -2, 5, 11]) oval(x, a, -14.2 + Math.abs(a - 1) * 0.12, 1.1, 1.1, '#fff4d8', 0);
            x.save(); x.beginPath(); x.rect(-20, -30, 40, 14.6); x.clip(); solid(x, P('M-15 -10Q-15 -25 0 -25.6Q14 -25 14.4 -12Q0 -19 -15 -10Z'), L.hair, 1.9, 2.4); x.restore();
            curve(x, 'M-14 -14.2Q0 -20.6 14.6 -14.8', 1.6, INK);
            oval(x, -12.4, 7, 1.7, 1.9, null, 1.3, '#f0b830');
        },
        // the highwayman: nothing to be seen but two red eyes between hood and hat
        razbojnik(x, L, m) {
            solid(x, P('M-15 12Q-19 -12 -4 -18Q12 -20 14.6 -7Q17 8 12 15.6Q3 24 -7 20Z'), L.hair, 1.9, 3, 0.34, 0.16);
            // a red kerchief over the mouth
            solid(x, P('M-15.4 5Q0 8.6 15.4 3.6Q15 13 7 21.4Q2 28 -2 21Q-12 17 -15.4 5Z'), L.band, 1.7, 2.2, 0.3, 0.2);
            for (const [a, b] of [[-9, 9.4], [-3, 13], [4, 11], [10, 9], [2, 18.6]]) oval(x, a, b, 1.2, 1.2, '#fff4d8', 0);
            curve(x, 'M-10 11Q-4 14.4 -4 19M12 10Q8 14 8 18', 1, 'rgba(60,10,20,0.6)');
            paint(x, P('M-6.6 -5Q3 -8 14 -5Q14.4 2.6 9 3Q3.6 0.6 -2 3Q-7 2 -6.6 -5Z'), '#1a0e16', 1.2);
            eyes(x, L, m);
            solid(x, P('M-11 -11Q-13 -25 -4 -26.6Q2 -24 8 -26.4Q14 -23.6 11.6 -11Z'), L.hat, 1.9, 2.6, 0.32, 0.22);
            paint(x, P('M-11.4 -16Q0 -12.4 12 -16L11.8 -10.6L-11.2 -10.6Z'), L.band, 1.1);
            solid(x, boxPath(1, -16.6, 5.6, 5.6, 1), '#f0b830', 1.1, 0.8);
            solid(x, P('M-25 -13.6Q-13 -10 0 -11Q14 -10 24 -15Q22 -5.6 1 -5.6Q-20 -5 -25 -13.6Z'), L.hat, 1.9, 2, 0.32, 0.26);
        },
    };

    // ================================================================================ bodies
    // Outlines along the spine, neck to hips: [t, distance to the front, distance to the back]
    const BUILD = {
        man:   [[0, 3.6, 4], [0.14, 6.2, 6.2], [0.34, 6.8, 6.2], [0.6, 5.8, 5.2], [0.86, 5.4, 5.4], [1, 5, 5.4]],
        woman: [[0, 3, 3.4], [0.15, 5, 5], [0.36, 6.8, 5], [0.62, 4.4, 4], [0.86, 4.6, 5], [1, 5, 5.6]],
        lean:  [[0, 3.2, 3.6], [0.14, 5.4, 5.6], [0.36, 5.4, 5.6], [0.66, 4.7, 4.5], [1, 4.6, 5]],
        vee:   [[0, 3.8, 4.4], [0.14, 7.2, 7], [0.34, 7.6, 6.6], [0.64, 5.1, 4.8], [1, 4.8, 5]],
        pot:   [[0, 3.6, 4], [0.16, 5.8, 6], [0.4, 7.6, 5.8], [0.68, 9.8, 5.6], [0.9, 7.6, 5.6], [1, 5.4, 5.6]],
        ox:    [[0, 4.6, 5.4], [0.14, 8.8, 8.8], [0.36, 10, 8.6], [0.66, 9, 7.2], [1, 7, 7.2]],
        barrel:[[0, 4.6, 5.4], [0.14, 8.6, 8.6], [0.4, 10.6, 8.4], [0.7, 12.4, 7.8], [0.92, 9.4, 7.6], [1, 7.4, 7.4]],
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
        const skin = far ? shade(L.skin, 0.82) : L.skin, cloth = far ? shade(L.shirt, 0.8) : L.shirt;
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
            } else if (L.tattoo && !far) solid(x, heartPath(...lerp(sh, el, 0.46), 1.7), '#e02a30', 0.45, 0.4);
            if (L.bracer) { const c0 = lerp(el, w, 0.4), c1 = lerp(el, w, 0.92); limb(x, [c0, c1], w5([6.2, 5.2]), far ? shade(L.bracer, 0.8) : L.bracer, LW); for (const t of [0.2, 0.8]) seam(x, lerp(c0, c1, t), u, 2.2 * a, 0.5, '#f0b830'); }
        }
    }

    function foot(x, L, kn, ft, far) {
        // square to the shin in the air, flat when it carries weight
        const s = sub(ft, kn); let r = Math.atan2(s[1], s[0]) - Math.PI / 2;
        if (ft[1] > 61 && Math.abs(r) < 0.9) r = 0; else if (ft[1] > 55 && Math.abs(r) < 0.9) r *= 0.6;
        const c = far ? shade(L.shoes, 0.8) : L.shoes, k = L.foot || 1;
        x.save(); x.translate(ft[0], ft[1]); x.rotate(r); x.scale(k, Math.min(k, 1.05));
        solid(x, P('M-3 -2.6Q0.6 -4 2.9 -1.6Q6.8 -1.4 6.8 1.7L-3.1 1.7Z'), c, LW, 0.9, 0.24, 0.35);
        line(x, [[-3, 1.9], [6.7, 1.9]], 0.9, L.sole || INK);
        if (L.laces) for (const a of [1, 2.4]) line(x, [[a, -2.2], [a + 1.3, -0.9]], 0.5, L.laces);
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
        } else if (L.legs === 'bell') {
            // from the knee the trouser leg flares into a wide straight hem over the shoe
            const n = across(shin), h = lerp(kn, ft, 0.93), c = lerp(kn, ft, 0.3), e = (o, k) => add(o, n, k * g).join(' ');
            solid(x, P(`M${e(kn, 3.1)}Q${e(c, 2.9)} ${e(h, 5)}L${e(h, -5)}Q${e(c, -2.9)} ${e(kn, -3.1)}Z`), cloth, LW, 1.1, 0.26, 0.24);
            limb(x, [hp, mid, kn], w([9, 8, 6.2]), cloth, LW);
            seam(x, add(h, shin, -1.1), shin, 4.5 * g, 0.55, 'rgba(255,240,200,0.6)');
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

    // a leather or linen apron from the chest to the knees, hung from the neck
    function longApron(x, L, p, B) {
        const { at, fw } = B, k = lerp(p.H, p.FK, 1.12), b = lerp(p.H, p.BK, 1.05), back = add(b[0] < k[0] ? b : k, fw, -2.4), front = add(k[0] >= b[0] ? k : b, fw, 5.4);
        const pts = [at(0.26, -0.18), at(0.24, 0.78)];
        for (let t = 0.3; t <= 1; t += 0.1) pts.push(at(t, 1.03));
        pts.push(front, back); for (let t = 1; t > 0.4; t -= 0.12) pts.push(at(t, -0.42));
        const shape = polyPath(pts);
        line(x, [at(0.27, 0.65), at(0.02, 0.35)], 1.7, INK); line(x, [at(0.27, 0.65), at(0.02, 0.35)], 0.9, shade(L.bib, 0.8));
        solid(x, shape, L.bib, LW, 1.4, 0.24, 0.26);
        x.save(); x.clip(shape); L.soil(x, B, lerp(front, back, 0.5)); x.restore();
        paint(x, shape, null, LW);
        const s = [at(0.8, -1), at(0.83, 1.02)]; line(x, s, 2.1, INK); line(x, s, 1.2, shade(L.bib, 0.72));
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
        jacket(x, L, p, B) {
            // a leather jacket over a sailor's striped vest
            solid(x, B.outline, '#fdf6e6', LW, 1.4);
            x.save(); x.clip(B.outline);
            for (let t = 0.08; t < 0.9; t += 0.11) line(x, [B.at(t, 0), B.at(t, 1.1)], 1.1, '#2f5a9c');
            solid(x, B.strip(-0.05, 1.05, -1.3, t => 0.42 - t * 0.12), L.shirt, LW, 1.3, 0.3, 0.24);
            solid(x, B.strip(-0.05, 1.05, 0.86, 1.3), L.shirt, 0.6, 0.6);
            solid(x, polyPath([B.at(0, 0.1), B.at(0.05, 0.62), B.at(0.34, 0.5), B.at(0.24, 0.1)]), shade(L.shirt, 1.25), 0.6, 0.6);
            solid(x, B.strip(0.58, 0.8, -0.55, 0.05), shade(L.shirt, 0.86), 0.5, 0.5);
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        biker(x, L, p, B) {
            solid(x, B.outline, L.skin, LW, 1.5);
            x.save(); x.clip(B.outline);
            curve(x, `M${B.at(0.32, 0.98).join(' ')}Q${B.at(0.46, 0.7).join(' ')} ${B.at(0.4, 0.3).join(' ')}`, 0.6, 'rgba(110,50,40,0.65)');
            for (const t of [0.56, 0.67, 0.78]) line(x, [B.at(t, 0.92), B.at(t, 0.45)], 0.45, 'rgba(110,50,40,0.5)');
            solid(x, B.strip(-0.05, 1.05, -1.3, t => 0.36 - t * 0.1), L.vest, LW, 1.3, 0.3, 0.3);
            solid(x, B.strip(-0.05, 1.05, 0.9, 1.3), L.vest, 0.6, 0.5);
            // a flaming heart on the back panel, studs down the edge
            const h = B.at(0.42, -0.42); solid(x, heartPath(h[0], h[1], 2), '#f04a2c', 0.5, 0.5);
            for (let i = 0; i < 6; i++) oval(x, ...B.at(0.08 + i * 0.15, 0.24 - i * 0.015), 0.5, 0.5, '#f4f0ff', 0.3);
            curve(x, `M${B.at(0.1, 0.4).join(' ')}Q${B.at(0.42, 0.7).join(' ')} ${B.at(0.12, 0.8).join(' ')}`, 0.7, '#f2bc34');
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        braces(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.8);
            x.save(); x.clip(B.outline);
            for (let t = 0.1; t < 1; t += 0.13) line(x, [B.at(t, -1.1), B.at(t, 1.1)], 0.4, 'rgba(180,70,60,0.35)');
            for (const [f, g] of [[-0.42, -0.5], [0.42, 0.62]]) { const s = [B.at(0, f), B.at(0.5, (f + g) / 2 + 0.04), B.at(1, g)]; line(x, s, 2.4, INK); line(x, s, 1.5, L.straps); }
            // what is left of the last tasting
            for (const [t, f, r] of [[0.5, 0.2, 1.5], [0.6, 0.78, 1], [0.4, 0.7, 0.7]]) oval(x, ...B.at(t, f), r, r * 0.8, 'rgba(140,40,80,0.45)', 0);
            for (let i = 0; i < 4; i++) oval(x, ...B.at(0.16 + i * 0.18, 0.86), 0.5, 0.5, '#8a6a4a', 0.3);
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        apron(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 2);
            x.save(); x.clip(B.outline);
            if (L.stripes) for (let t = 0.06; t < 1; t += 0.12) line(x, [B.at(t, -1.1), B.at(t, 0), B.at(t, 1.1)], 1.5, L.stripes);
            x.restore(); paint(x, B.outline, null, LW);
            longApron(x, L, p, B);
        },
        bandit(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 2, 0.3, 0.2);
            x.save(); x.clip(B.outline);
            const s = [B.at(0.02, -0.7), B.at(0.4, 0.05), B.at(0.86, 0.95)]; line(x, s, 4, INK); line(x, s, 3, '#8a5228');
            for (let k = 0.08; k < 1; k += 0.13) { const q = k < 0.5 ? lerp(s[0], s[1], k * 2) : lerp(s[1], s[2], k * 2 - 1); solid(x, boxPath(q[0] - 0.7, q[1] - 1.5, 1.4, 3, 0.5), '#f2bc34', 0.4, 0.4); }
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

    // ================================================================================ the cast
    const meatStains = (x, B, low) => {
        for (const [t, f, r] of [[0.5, 0.5, 1.7], [0.62, 0.86, 1.1], [0.44, 0.1, 0.9]]) oval(x, ...B.at(t, f), r, r * 0.8, '#d8423a', 0);
        for (const s of [-1, 0.2, 1.3]) { const a = add(low, [s * 2.4, -5]); limb(x, [a, add(a, [1.6, 3])], [1.2, 0.8], '#d8423a', 0); }
        solid(x, B.strip(0.88, 1.02, 0.05, 0.75), '#e8dcc4', 0.5, 0.5);
    };
    const smithBurns = (x, B, low) => {
        for (let i = 0; i < 5; i++) oval(x, ...B.at(0.3 + i * 0.005, -0.1 + i * 0.22), 0.5, 0.5, '#f2bc34', 0.3);
        for (const [t, f, r] of [[0.55, 0.3, 1.6], [0.7, 0.8, 1.2], [0.5, 0.85, 0.8]]) { oval(x, ...B.at(t, f), r, r * 0.7, 'rgba(24,12,12,0.55)', 0); }
        line(x, [B.at(0.46, 0.1), B.at(0.46, 0.7), B.at(0.62, 0.68)], 0.45, '#e8b878');
        oval(x, low[0], low[1] - 4, 1.6, 1.1, 'rgba(24,12,12,0.5)', 0);
    };
    const LOOKS = {
        dudek: { head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
            hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22' },
        regica: { head: 'regica', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.9, leg: 0.86, fist: 0.92, skin: '#fbcaa0', hair: '#6a3a1e', eyes: '#2f6ac0', lashes: true, browW: 1.5,
            scarf: '#dc2430', shirt: '#fdf8ec', stitch: '#d62a30', vest: '#c02432', trim: '#f0b830', belt: '#f0b830', skirt: '#fbf4e4', hem: '#d62a30', apron: '#2f62b8', posies: ['#fff6e4', '#f0483c'], pants: '#fbf4e4', shoes: '#a82420', bootTop: '#f0b830' },
        williams: { head: 'svercer', face: 'long', build: 'lean', torso: 'jacket', sleeve: 'long', legs: 'bell', arm: 0.9, leg: 0.88, mean: 0.5, lids: 0.35, skin: '#eab488', hair: '#3a2418', beard: '#3a2418', stubble: 'rgba(80,60,70,0.28)',
            hat: '#8a7a4a', shirt: '#c8702a', belt: '#5a3418', pants: '#4a74b4', shoes: '#7a4a28' },
        roper: { head: 'probisvijet', face: 'square', build: 'vee', torso: 'biker', sleeve: 'bare', legs: 'bell', arm: 1.02, leg: 0.94, mean: 1, tattoo: true, skin: '#e0a070', hair: '#241c34',
            shirt: '#2c2836', vest: '#2c2836', belt: '#1c1820', pants: '#c23a34', shoes: '#f4ecd8', sole: '#c23a34' },
        linda: { head: 'coprnica', face: 'witch', build: 'woman', torso: 'blouse', sleeve: 'long', legs: 'plain', arm: 0.86, leg: 0.8, fist: 0.9, mean: 0.9, skin: '#d8c490', cheek: 'rgba(170,90,90,0.5)', hair: '#a8a0b0', brow: '#6a6070', eyes: '#3aa040',
            scarf: '#5a2a7a', shirt: '#8a4aa8', shawl: '#3e3052', trim: '#e8b030', belt: '#e8b030', skirt: '#4a3a66', hem: '#b04ad0', apron: '#74306a', posies: ['#e8b030', '#7cc850'], pants: '#3a2c48', shoes: '#241a2c' },
        rakijas: { head: 'rakijas', face: 'fat', build: 'pot', torso: 'braces', sleeve: 'rolled', legs: 'plain', lids: 0.6, skin: '#f2ab8c', cheek: 'rgba(224,40,50,0.9)', nose: '#e8483c', hair: '#c8c0b8', beard: '#d8d0c4', brow: '#a8a098',
            shirt: '#f0e6cc', straps: '#8a5228', belt: '#5a3a1e', pants: '#6a7a44', patch: '#c87a3a', shoes: '#8a5a30', laces: '#e8d0a0' },
        abobo: { head: 'mesar', face: 'fat', build: 'barrel', torso: 'apron', sleeve: 'rolled', legs: 'plain', arm: 1.42, leg: 1.22, fist: 1.35, foot: 1.15, headS: 1.06, mean: 1, browW: 3, skin: '#f0b08a', hair: '#3a2418', beard: '#3a2418',
            shirt: '#fbf4e6', stripes: '#d84a44', bib: '#fbf6ea', soil: meatStains, pants: '#56607c', shoes: '#4a3020' },
        bolo: { head: 'kovac', face: 'square', build: 'ox', torso: 'apron', sleeve: 'bare', legs: 'plain', arm: 1.5, leg: 1.2, fist: 1.4, foot: 1.15, headS: 1.06, mean: 1, browW: 3.2, skin: '#d08a58', hair: '#2a1c18', beard: '#30201a', band: '#d62a22',
            shirt: '#d08a58', bib: '#9a5e34', soil: smithBurns, gloves: '#7a4a28', bracer: '#7a4a28', pants: '#4a4656', shoes: '#2c2224' },
        burnov: { head: 'razbojnik', build: 'ox', torso: 'bandit', sleeve: 'long', legs: 'boots', arm: 1.46, leg: 1.2, fist: 1.35, foot: 1.15, headS: 1.06, mean: 1, ghost: true, skin: '#c89a80', hair: '#2c2636', hat: '#241e2c', band: '#b01c28',
            shirt: '#4c5648', cape: '#8a1a2c', gloves: '#6a3a1c', belt: '#5a3418', pants: '#5a4c3c', shoes: '#241c20', bootTop: '#8a5a34' },
        shadow: { head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', mean: 1.2, browW: 2.8, ghost: true, skin: '#a08aa0', cheek: 'rgba(130,20,70,0.6)', hair: '#120c16', beard: '#1c121e', nose: '#8a6a84',
            hat: '#1c1626', band: '#a01418', shirt: '#5a4e6e', stitch: '#c01c20', vest: '#221c30', trim: '#c02a20', belt: '#a01418', pants: '#4c4460', shoes: '#1a141e', bootTop: '#a01418' },
    };

    function streak(x, pts) {
        // the tail a fast fist or boot leaves in the air
        const n = pts.length - 1;
        for (let i = 0; i < n; i++) {
            x.lineWidth = 1.5 + i * 1.5; x.strokeStyle = `rgba(255,250,220,${(0.16 + i * 0.13).toFixed(2)})`;
            x.beginPath(); x.moveTo(...pts[i]); x.lineTo(...pts[i + 1]); x.stroke();
        }
    }

    function draw(x, who, p) {
        const L = LOOKS[who], B = body(L, p), open = p.open;
        if (L.cape) cape(x, L, p, B);
        arm(x, L, B.shB, p.BE, p.BH, true, open);
        leg(x, L, B.hipB, p.BK, p.BF, true);
        leg(x, L, B.hipF, p.FK, p.FF, false);
        if (L.skirt) skirt(x, L, p, B);
        limb(x, [add(p.N, B.u, 1), lerp(p.N, p.HD, 0.5)], [5.4 * (L.arm || 1), 5 * (L.arm || 1)], shade(L.skin, 0.86), LW);
        TORSO[L.torso](x, L, p, B);
        const v = sub(p.HD, p.N), s = (L.headS || 1) / HU;
        x.save(); x.translate(p.HD[0], p.HD[1]); x.rotate(Math.atan2(v[0], -v[1]) * 0.85 - 0.16); x.scale(s, s);
        HEADS[L.head](x, L, MOOD[p.face], p.flow);
        x.restore();
        if (p.streak) streak(x, p.streak);
        arm(x, L, B.shF, p.FE, p.FH, false, open);
        if (p.stars !== undefined) for (let i = 0; i < 4; i++) {
            const a = (p.stars + i / 4) * TAU, k = 0.8 + Math.sin(a) * 0.3;
            solid(x, starPath(p.HD[0] + Math.cos(a) * 9, p.HD[1] - 10 + Math.sin(a) * 2.6, 2.4 * k), '#ffdc48', 0.6, 0.5);
        }
    }
    // only the head, for portraits: the middle of the face at 0, 0, in head units
    function head(x, who, mood) { const L = LOOKS[who]; HEADS[L.head](x, L, MOOD[mood], 0); }

    return { draw, head };
})();
