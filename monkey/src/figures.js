// Everybody in the story, painted from a pose. Bodies are drawn in figure units, heads in a finer
// space of their own (HU to the unit) with the middle of the face at 0, 0. All look to the right; the
// game mirrors them to look left. A sheet of pictures is painted when a character first appears.
const Figures = (() => {
    const { INK, TAU, shade, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, joint, add, sub, mix, lerp } = Brush;
    const LW = 0.8;          // ink round a body, in units
    const HU = 1 / 0.45;     // head units to the figure unit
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
        calm: { open: 0 }, blink: { open: 0, eyes: 'shut' }, asleep: { open: 0.35, eyes: 'shut' },
        talk: { open: 0.85 }, say: { open: 0.4 }, laugh: { open: 1, eyes: 'glad' }, strain: { open: 0.3, brow: 0.8, teeth: true },
    };

    function eyes(x, L, m) {
        const ex = [-1.2, 8.6], ey = -1.6;
        ex.forEach((e, i) => {
            const w = i ? 2.9 : 3.4;
            if (m.eyes === 'shut') { curve(x, `M${e - 3.2} ${ey + 0.6}Q${e} ${ey + 3.8} ${e + 3.2} ${ey + 0.6}`, 1.9, INK); return; }
            if (m.eyes === 'glad') { curve(x, `M${e - 3.2} ${ey + 1.6}Q${e} ${ey - 4} ${e + 3.2} ${ey + 1.6}`, 2.1, INK); return; }
            oval(x, e, ey, w, 4.1, '#fffdf6', 1.2);
            oval(x, e + 0.9, ey + 0.3, 1.9, 2.3, L.eyes || INK, 0);
            oval(x, e + 0.9, ey + 0.3, 1.1, 1.4, INK, 0);
            oval(x, e + 1.5, ey - 0.6, 0.7, 0.7, '#fff', 0);
            if (L.lids) { // heavy lids
                x.save(); x.clip(ovalPath(e, ey, w, 4.1)); x.fillStyle = shade(L.skin, 0.86); x.fillRect(e - 5, ey - 5, 10, 5 - (1 - L.lids) * 4); x.restore();
                line(x, [[e - w, ey - (1 - L.lids) * 4], [e + w, ey - (1 - L.lids) * 4]], 1.2, INK);
            }
            if (L.lashes) curve(x, i ? `M${e + 1} ${ey - 4}Q${e + 3} ${ey - 4} ${e + 4.4} ${ey - 6}` : `M${e - 1} ${ey - 4}Q${e - 3} ${ey - 4} ${e - 4.6} ${ey - 6}`, 1.4, INK);
        });
        // brows: level, raised over shut eyes, or drawn together
        const b = Math.max(m.brow || 0, L.mean || 0), w = L.browW || 2, c = L.brow || L.hair, y = ey - 5.2;
        if (m.eyes) { curve(x, `M-5 ${y - 1}Q-1 ${y - 4} 2 ${y - 1.6}M6.4 ${y - 1.8}Q9 ${y - 4} 11.6 ${y - 1.2}`, w, c); return; }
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

    // Dudek's hat, with a carnation and a feather
    function hat(x, L, flow) {
        x.save(); x.translate(0, -8.5); x.rotate(-0.05);
        leaf(x, -8, -7, 21, 4.4, -2.05 - flow * 0.25, '#f8f2e2', 1.2); leaf(x, -8, -7, 14, 3.2, -2.55 - flow * 0.25, '#58a848', 1.1);
        solid(x, P('M-11.5 0Q-12 -13 -8 -14.5Q0 -11.6 8 -14.5Q12 -13 11.5 0Z'), L.hat, 1.9, 2.6, 0.3, 0.2);
        paint(x, P('M-11.6 -6Q0 -2.6 11.6 -6L11.5 0L-11.5 0Z'), L.band, 1);
        solid(x, P('M-19.5 -2Q-10 -2.6 0 -1Q10 -2.6 19.5 -2Q17 4.6 0 4.6Q-17 4.6 -19.5 -2Z'), L.hat, 1.9, 1.6, 0.3, 0.3);
        flower(x, -8.5, -5.5, 4.6, '#ee3a34', '#f6d050', 6);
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

    // a checked flat cap
    function cap(x, L) {
        const c = P('M-15 -5Q-17 -17 -3 -19.6Q12 -20.6 15 -9.6Q4 -11.6 -4 -8Q-10 -4 -15 -5Z');
        solid(x, c, L.hat, 1.9, 2.4, 0.3, 0.2);
        x.save(); x.clip(c);
        for (let i = -4; i < 6; i++) { line(x, [[i * 4 - 4, -24], [i * 4 + 2, -2]], 0.8, 'rgba(255,240,200,0.28)'); line(x, [[-20, -20 + i * 3.6], [20, -22 + i * 3.6]], 0.8, 'rgba(30,14,10,0.35)'); }
        x.restore(); paint(x, c, null, 1.9);
        solid(x, P('M2 -9.6Q12 -12.6 19 -6.4Q19.6 -4.2 17 -4.4Q9 -7.6 2.6 -5.6Z'), shade(L.hat, 0.72), 1.6, 1.2);
        oval(x, -2, -19.4, 1.8, 1.4, L.hat, 1.2);
    }

    const HEADS = {
        dudek(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
            eyes(x, L, m); mouth(x, m, 8.6);
            solid(x, P(curled), L.beard, 1.2, 1, 0.2, 0.25); nose(x, L);
            hat(x, L, flow);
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
        // Draž: a blond mane tied with a red ribbon, and not a hair on his chin yet
        draz(x, L, m, flow) {
            const e = flow * 9;
            solid(x, P(`M-9 -1Q${-22 - e} 0 ${-26 - e} ${14 - e * 0.5}Q${-28 - e} ${22 - e * 0.7} ${-22 - e} ${30 - e}Q${-22 - e * 0.8} ${21 - e * 0.6} ${-15 - e * 0.5} ${17 - e * 0.4}Q-9 12 -7 7Z`), L.hair, 1.7, 2.2, 0.22, 0.4);
            curve(x, `M-13 5Q${-20 - e} 8 ${-23 - e} ${20 - e * 0.7}`, 1, 'rgba(150,90,10,0.5)');
            for (const s of [-1, 1]) solid(x, P(`M-14.6 5Q-19 ${5 + s * 8} -22 ${5 + s * 4}Q-20 5 -14.6 5Z`), L.band, 1.3, 1);
            base(x, L); ear(x, L);
            eyes(x, L, m);
            for (const [a, b] of [[-5, 4.4], [-3, 6], [11, 4.6], [12.4, 5.8]]) oval(x, a, b, 0.7, 0.6, 'rgba(180,90,40,0.7)', 0);
            if (m.open < 0.15) curve(x, 'M-0.6 9Q4.4 13.4 9.4 8.6M-1.6 8.2L-0.2 9.6M10.2 7.6L9 9.2', 1.4, INK); else mouth(x, m, 8.4, 0.95);
            nose(x, L, 3.2, 2.9, 5.6, 3.6);
            solid(x, P('M-10 8Q-17 0 -14.6 -11Q-9 -22 3 -20.4Q8 -25 15.4 -21.6Q12.6 -20.6 12.4 -18.8Q19 -15.6 18.4 -7.6Q15 -11.6 11.4 -11.4Q13.6 -9 13.2 -4.8Q7 -10 0.6 -8.6Q-6 -7.6 -7.6 -1.6Q-8 4 -10 8Z'), L.hair, 1.9, 2.4, 0.22, 0.45);
            for (const d of ['M-11.6 -3Q-10 -14 2 -16.6', 'M-7 -9Q-1 -14.6 8 -14.4', 'M5 -18.4Q11 -18.6 15 -13']) curve(x, d, 1.1, 'rgba(150,90,10,0.5)');
        },
        // Cinober: bald, with a moustache big enough for three
        cinober(x, L, m) {
            solid(x, ovalPath(0, -5, 15, 14), L.skin, 1.9, 3, 0.2, 0.35);
            x.save(); x.beginPath(); x.rect(-40, -5, 80, 60); x.clip(); base(x, L, false); x.restore();
            glow(x, -4, -13, 6, 'rgba(255,255,255,0.75)');
            solid(x, P('M-14.6 -8Q-10 -8.6 -8.6 -5Q-8 1 -10 6Q-14.6 5 -14.6 -8Z'), L.hair, 1.3, 1);
            ear(x, L);
            eyes(x, L, m); mouth(x, m, 10.4, 1.05);
            const up = m.open * 1.6;
            solid(x, P(`M5 5Q-1 3 -7 7.6Q-13 13 -18.6 ${8 - up}Q-21.6 ${4 - up} -17.6 ${1.4 - up}Q-23.6 ${1 - up} -23.6 ${8 - up}Q-22 16 -11 15.8Q-1 15 5 9.6Q10 15 18 15.4Q27 15 27.6 ${7 - up}Q27 ${0.6 - up} 22 ${1.4 - up}Q25 ${4 - up} 22.4 ${7.6 - up}Q18 12 14 7.4Q10 3 5 5Z`), L.beard, 1.6, 1.6, 0.2, 0.28);
            for (const d of ['M2 7.4Q-6 11 -13 12.4', 'M8.6 7.4Q14 11 20 12']) curve(x, d, 1, 'rgba(255,220,180,0.35)');
            nose(x, L, 5, 4.4, 5.4, 2.8); oval(x, 4, 1.4, 1.3, 1, 'rgba(255,255,255,0.6)', 0);
            curve(x, 'M-6 20Q2 23.4 10 20', 1.1, 'rgba(120,50,40,0.7)');
        },
        // Joža: a flat cap, a grey brush under the nose and eyes that are always laughing
        joza(x, L, m) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.4 -8L-7.6 -8L-8 3L-10.6 5Q-12.4 0 -12.4 -8Z'), L.hair, 0.8);
            eyes(x, L, m); mouth(x, m, 10.4, 1.05);
            curve(x, 'M-5.6 2.8L-8.4 3.8M-5.4 1.2L-8.6 0.8M12.6 2.8L14 3.6', 0.9, 'rgba(130,60,40,0.7)');
            solid(x, P('M5 6Q-1 4 -5 9.4Q-6 13 -2.6 12.6Q2 9.6 5 9.8Q8.6 9.6 12.6 12.4Q15.4 12.4 14.4 9Q10.4 4 5 6Z'), L.beard, 1.2, 1, 0.22, 0.4);
            for (const a of [-2, 1.4, 8.6, 11.8]) line(x, [[a, 7.8], [a - 0.4, 10.8]], 0.7, 'rgba(70,70,90,0.5)');
            nose(x, L, 4.4, 3.9, 5.6, 3);
            cap(x, L);
        },
        // old Lojzek: a red lamp of a nose, white tufts and a walrus moustache
        lojzek(x, L, m) {
            solid(x, ovalPath(-1, -6, 14, 13), L.skin, 1.9, 3, 0.2, 0.35);
            x.save(); x.beginPath(); x.rect(-40, -6, 80, 60); x.clip(); base(x, L, false); x.restore();
            glow(x, -3, -14, 5, 'rgba(255,255,255,0.75)');
            for (const [d, w] of [['M-4 -17.6Q-8 -23 -5 -26', 3], ['M-1 -18.4Q-1 -25 3 -27', 3.4], ['M2 -18.4Q5 -22 9 -22', 3]]) { curve(x, d, w + 2, INK); curve(x, d, w, L.hair); }
            solid(x, P('M-13.6 -9Q-7.6 -9 -8 -3Q-7.6 5 -11 8.6Q-14 8 -13 5Q-18.6 5 -16.6 0Q-20 -3 -16.4 -5.4Q-17 -9 -13.6 -9Z'), L.hair, 1.4, 1.3, 0.18, 0.4);
            ear(x, L);
            eyes(x, L, m); mouth(x, m, 11);
            curve(x, 'M-4.6 3.4Q-1.4 5.4 1 3.6M10.6 3.6Q12.4 5 13.6 3.4', 1, 'rgba(130,40,40,0.7)');
            const w = P('M5 5.4Q-2 3.6 -6.6 9Q-9 16 -5 19Q-2 13.6 5 12Q10.6 13.4 14 18.4Q17.6 15 15 8.6Q11 3.8 5 5.4Z');
            solid(x, w, L.beard, 1.4, 1.6, 0.2, 0.4);
            for (const [a, b] of [[-4, 14.4], [0, 12], [9.4, 12], [13, 14]]) line(x, [[a, b - 5], [a, b]], 0.8, 'rgba(60,50,60,0.5)');
            nose(x, L, 5.8, 5.2, 6, 3.2); oval(x, 4.4, 1.4, 1.6, 1.2, 'rgba(255,255,255,0.7)', 0);
        },
        // Đuka: straw on his head and a straw between his teeth
        duka(x, L, m) {
            base(x, L);
            solid(x, P('M-13.4 -9L-6 -9Q-7 -3 -10 0L-9 5L-12 3L-13.4 8Q-15.4 -2 -13.4 -9Z'), L.hair, 1.2, 1); ear(x, L);
            eyes(x, L, m); mouth(x, m, 9, 0.95);
            nose(x, L, 3.8, 3.4, 5.6, 3.6);
            if (m.open < 0.5) { line(x, [[7, 10.8], [19, 6]], 2.4, INK); line(x, [[7, 10.8], [19, 6]], 1.2, '#f6d060'); for (let i = 0; i < 4; i++) leaf(x, 16 + i * 1.6, 7 - i * 0.6, 4.4, 1.4, i % 2 ? -1.1 : 0.4, '#f0bc3c', 0.6); }
            for (const [a, b, r] of [[2, -9, 0.5], [6, -9.6, 1.1], [-3, -9, 2.2]]) leaf(x, a, b, 8, 2.4, r, L.hair, 1);
            solid(x, P('M-10.6 -9Q-13 -21 -5 -22.6Q3 -24 9.6 -21.4Q13 -18 11.4 -9Z'), L.hat, 1.8, 2.4);
            for (let i = 0; i < 4; i++) curve(x, `M-10.8 ${-19 + i * 2.8}Q0 ${-17 + i * 2.8} 11.4 ${-19 + i * 2.8}`, 0.8, 'rgba(130,80,20,0.6)');
            paint(x, P('M-11 -13Q0 -10 11.6 -13L11.4 -8.8L-10.6 -8.8Z'), L.band, 1);
            solid(x, P('M-23 -8Q-9 -12.6 0 -10Q11 -12.6 22 -11L19 -8L20.4 -5.4L14 -5.6L10 -7.6L7.4 -4.8Q-11 -3 -23 -8Z'), L.hat, 1.8, 1.6);
            for (const a of [-16, -9, -1, 13]) line(x, [[a, -8.8], [a + 2.6, -6.2]], 0.8, 'rgba(130,80,20,0.7)');
        },
        // old Jaga: a nose and a tongue one could cut oneself on
        jaga(x, L, m, flow) {
            for (const [a, b, c] of [[-13, 10, -20], [-14, 4, -22]]) curve(x, `M${a} ${b}q-5 3 ${c - a} 9`, 1.6, L.hair);
            base(x, L); eyes(x, L, m); mouth(x, m, 10.6, 0.85);
            solid(x, boxPath(5.4, 10.6, 2, 3.2, 0.6), '#fff4b8', 0.7, 0.4);
            curve(x, 'M-6 6.6Q-4 9 -5 12M-5.6 2.8L-8.4 4M12.4 7Q11.4 9 11.8 11', 1, 'rgba(130,60,50,0.7)');
            solid(x, P('M3.4 -2.4Q8 -5 11 0Q17.4 3 16.6 9.6Q13 9.6 9.6 8.4Q3.6 8 3.4 -2.4Z'), shade(L.skin, 0.95), 1.5, 1.4, 0.24, 0.45);
            oval(x, 11, 0.6, 1.4, 1.3, '#a0603c', 0.7);
            for (const a of [-7.6, -5]) curve(x, `M${a} -4.6q3 -6 8 -6.6`, 1.4, L.hair);
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b, r] of [[-11, -9, 3], [-3, -15, 3], [7, -14.8, 2.8], [-13.4, 2, 2.8], [-9.8, 8.6, 2]]) flower(x, a, b, r, '#fff6e4', '#f6c42c');
                for (const [a, b, t] of [[-7, -13, 0.4], [2, -17, 1], [-15, -4, 2], [-12, 6, 1.4]]) leaf(x, a, b, 4.2, 1.5, t, '#8ab4f0', 0.6);
            });
        },
        // Pepek: forty years of Drava in his beard
        pepek(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-13.6 -8L-8 -8Q-7 -1 -9 6Q-13 6 -14.6 1Z'), L.hair, 1.1, 1);
            curve(x, 'M-5 3.6Q-2 5.4 0 3.8M-6.6 0.4L-9 -0.6M-6.6 2.2L-9.2 2.8', 0.9, 'rgba(120,60,40,0.7)');
            eyes(x, L, m);
            solid(x, P('M-10.6 3Q-7 8 -3 8Q4 5 13.4 6.6Q17 13 13.4 19Q13 25 8 24.6Q6 30 1 26.6Q-4 28 -6 22.4Q-11 19 -10.6 13Q-13 8 -10.6 3Z'), L.beard, 1.6, 2.2, 0.2, 0.4);
            for (const [a, c] of [[-6, 13], [-1, 17], [4, 16], [9, 14], [2, 21], [-3, 20], [7, 20]]) curve(x, `M${a} ${c}q1.6 2.6 0 5`, 1, 'rgba(70,80,110,0.5)');
            mouth(x, { ...m, open: Math.max(0.2, m.open) }, 10, 0.75);
            solid(x, P('M5 6.4Q-1 4.6 -5.4 9.4Q0 11.6 5 9.6Q10 11.6 14.4 9Q10.6 4.6 5 6.4Z'), L.beard, 1.2, 1, 0.2, 0.4);
            nose(x, L, 4.4, 4, 5.6, 3.2);
            // a sailor's cap with an anchor
            solid(x, P('M-14.6 -11Q-19 -22 -4 -23.6Q14 -25 17.4 -16.6Q18 -12 14 -11Z'), L.hat, 1.9, 2.6, 0.3, 0.28);
            solid(x, P('M-14.4 -13.4Q0 -17.4 14.6 -13.6L14.2 -7.6Q0 -11 -14 -7Z'), shade(L.hat, 0.72), 1.6, 1);
            solid(x, P('M1 -9Q12 -11.4 20 -5Q19.6 -2.4 16.4 -3.2Q9 -6.4 1.6 -5.6Z'), '#1c1a24', 1.5, 1.2, 0.3, 0.4);
            curve(x, 'M5.4 -18.4V-12.6M3.6 -16.6H7.2M2.6 -14Q5.4 -10.8 8.2 -14', 1.3, '#ffd84a');
        },
        // Drug Direktor: six hairs combed over a great deal of head
        direktor(x, L, m) {
            solid(x, ovalPath(0, -5, 14.6, 14), L.skin, 1.9, 3, 0.2, 0.35);
            x.save(); x.beginPath(); x.rect(-40, -5, 80, 60); x.clip(); base(x, L, false); x.restore();
            glow(x, 2, -13, 5, 'rgba(255,255,255,0.7)');
            for (let i = 0; i < 4; i++) curve(x, `M-12.6 ${-7 - i * 2.4}Q${-3 + i} ${-15 - i * 2.2} ${11 - i * 1.6} ${-10 - i * 2.4}`, 1.1, L.hair);
            solid(x, P('M-14.4 -10Q-9.4 -10 -8.6 -5Q-8 1 -10 5Q-14.4 4 -14.4 -10Z'), L.hair, 1.3, 1);
            ear(x, L);
            eyes(x, L, m);
            for (const [a, w] of [[-1.2, 5.8], [9.2, 5]]) { const g = boxPath(a - w, -6.4, w * 2, 9.4, 2.4); paint(x, g, 'rgba(190,225,255,0.3)', 2); line(x, [[a - w * 0.5, -4], [a - w * 0.1, -0.6]], 1.2, 'rgba(255,255,255,0.75)'); }
            line(x, [[-7, -3], [-12.4, -1.6]], 1.8, INK);
            if (m.open < 0.15) curve(x, 'M-0.4 12Q4.6 9.4 9.4 11.6', 1.5, INK); else mouth(x, m, 9.8);
            nose(x, L, 4.2, 3.9, 5.4, 4);
            curve(x, 'M-7 17.6Q2 22.4 11 17.4', 1.2, 'rgba(120,50,40,0.75)');
        },
    };

    // ================================================================================ bodies
    // Outlines along the spine, neck to hips: [t, distance to the front, distance to the back]
    const BUILD = {
        man:   [[0, 3.6, 4], [0.14, 6.2, 6.2], [0.34, 6.8, 6.2], [0.6, 5.8, 5.2], [0.86, 5.4, 5.4], [1, 5, 5.4]],
        woman: [[0, 3, 3.4], [0.15, 5, 5], [0.36, 6.8, 5], [0.62, 4.4, 4], [0.86, 4.6, 5], [1, 5, 5.6]],
        lean:  [[0, 3.2, 3.6], [0.14, 5.4, 5.6], [0.36, 5.4, 5.6], [0.66, 4.7, 4.5], [1, 4.6, 5]],
        pot:   [[0, 3.6, 4], [0.16, 5.8, 6], [0.4, 7.6, 5.8], [0.68, 9.8, 5.6], [0.9, 7.6, 5.6], [1, 5.4, 5.6]],
        barrel:[[0, 4.6, 5.4], [0.14, 8.2, 8], [0.4, 10.6, 8], [0.7, 12.4, 7.6], [0.92, 9.4, 7.4], [1, 7.4, 7.2]],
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
        const u = unit(el, ha), n = across(u), k = L.fist || 1, col = far ? shade(L.skin, 0.84) : L.skin;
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
        // a sailor's striped vest under an open jacket
        sailor(x, L, p, B) {
            solid(x, B.outline, '#fdf6e6', LW, 1.4);
            x.save(); x.clip(B.outline);
            for (let t = 0.08; t < 0.95; t += 0.11) line(x, [B.at(t, -0.2), B.at(t, 1.1)], 1.1, L.stripes);
            solid(x, B.strip(-0.05, 1.05, -1.3, t => 0.2 - t * 0.06), L.shirt, LW, 1.3, 0.3, 0.24);
            solid(x, B.strip(-0.05, 1.05, 0.9, 1.3), L.shirt, 0.6, 0.6);
            for (let i = 0; i < 3; i++) oval(x, ...B.at(0.36 + i * 0.19, 0.03), 0.75, 0.75, L.trim, 0.4);
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        // a grey suit from Zagreb, the button doing what it can
        suit(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.8);
            x.save(); x.clip(B.outline);
            solid(x, polyPath([B.at(-0.05, 0.3), B.at(-0.05, 1.2), B.at(0.52, 0.72), B.at(0.3, 0.42)]), '#fdf8ee', 0.6, 0.6);
            solid(x, polyPath([B.at(0.05, 0.62), B.at(0.05, 0.94), B.at(0.12, 0.84), B.at(0.46, 0.84), B.at(0.54, 0.72), B.at(0.44, 0.58), B.at(0.12, 0.72)]), L.tie, 0.6, 0.6);
            for (let i = 0; i < 3; i++) line(x, [B.at(0.2 + i * 0.09, 0.66), B.at(0.17 + i * 0.09, 0.84)], 0.4, '#ffd84a');
            solid(x, polyPath([B.at(-0.05, 0.12), B.at(-0.02, 0.5), B.at(0.5, 0.7), B.at(0.34, 0.24), B.at(0.24, 0.3)]), shade(L.shirt, 1.22), 0.6, 0.7);
            curve(x, `M${B.at(0.52, 0.72).join(' ')}Q${B.at(0.72, 0.66).join(' ')} ${B.at(1.02, 0.78).join(' ')}`, 0.7, INK);
            for (const t of [0.6, 0.76]) oval(x, ...B.at(t, 0.58), 0.8, 0.8, '#2a2430', 0.4);
            solid(x, polyPath([B.at(0.28, -0.12), B.at(0.28, 0.16), B.at(0.33, 0.16), B.at(0.33, -0.12)]), shade(L.shirt, 0.86), 0.4, 0.4);
            solid(x, polyPath([B.at(0.19, -0.08), B.at(0.2, 0.1), B.at(0.29, 0.08), B.at(0.29, -0.08)]), '#e8303a', 0.4, 0.4);
            line(x, [B.at(0.72, -0.5), B.at(0.74, 0.14)], 0.7, 'rgba(20,16,30,0.6)');
            x.restore(); paint(x, B.outline, null, LW);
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
            longApron(x, L, p, B);
        },
    };

    // ================================================================================ the cast
    const wine = (x, B, low) => {
        for (const [t, f, r] of [[0.46, 0.7, 1.5], [0.58, 0.3, 1]]) oval(x, ...B.at(t, f), r, r * 0.8, 'rgba(120,30,90,0.45)', 0);
        oval(x, low[0], low[1] - 4, 1.4, 1, 'rgba(120,30,90,0.4)', 0);
    };
    // col is the colour of what somebody says. arms, stoop and holds are how he stands about.
    const LOOKS = {
        draz: { col: '#ffe680', head: 'draz', face: 'oval', build: 'lean', torso: 'folk', sleeve: 'linen', legs: 'boots', leg: 0.94, skin: '#fbc89e', hair: '#f6c848', brow: '#b87a24', eyes: '#2f6ac0', band: '#e0282a',
            shirt: '#fdf8ec', stitch: '#2f62b8', vest: '#2f6cc0', trim: '#ffd048', belt: '#e0282a', pants: '#8a5e38', shoes: '#4a2e20', bootTop: '#d8a050' },
        dudek: { col: '#ff9a7a', head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
            hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22',
            holds: 'glass', arms: { FE: [32, 34], FH: [37.5, 29] } },
        regica: { col: '#ff8fb0', head: 'regica', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.9, leg: 0.86, fist: 0.92, skin: '#fbcaa0', hair: '#6a3a1e', eyes: '#2f6ac0', lashes: true, browW: 1.5,
            scarf: '#dc2430', shirt: '#fdf8ec', stitch: '#d62a30', vest: '#c02432', trim: '#f0b830', belt: '#f0b830', skirt: '#fbf4e4', hem: '#d62a30', apron: '#2f62b8', posies: ['#fff6e4', '#f0483c'], pants: '#fbf4e4', shoes: '#a82420', bootTop: '#f0b830',
            arms: { FE: [29, 32], FH: [33.6, 35.4], BE: [24, 32], BH: [34, 34.4] } },
        cinober: { col: '#ffb060', head: 'cinober', face: 'fat', build: 'barrel', torso: 'apron', sleeve: 'rolled', legs: 'plain', arm: 1.3, leg: 1.16, fist: 1.24, foot: 1.12, browW: 2.8, skin: '#f4b48e', nose: '#ee8a68', hair: '#3a2820', beard: '#3a2820',
            shirt: '#cc3a30', bib: '#fbf6ea', soil: wine, pants: '#56506a', shoes: '#3a2620', holds: 'cloth', arms: { FE: [33, 33], FH: [38, 28.6], BE: [29, 34], BH: [36, 30.6] } },
        joza: { col: '#a8e890', head: 'joza', face: 'long', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', lids: 0.3, skin: '#eab48c', nose: '#e09070', hair: '#b8b4b4', beard: '#d8d6da', brow: '#a8a4a8', hat: '#7a6248', merry: true, stoop: 1.6,
            shirt: '#f6eedc', stitch: '#3a8a4a', vest: '#3f7a3c', trim: '#f0c860', belt: '#8a5228', pants: '#6a5440', shoes: '#33262a', bootTop: '#8a5a34', arms: { FE: [30, 34], FH: [36, 39] } },
        lojzek: { col: '#e8d0a8', head: 'lojzek', face: 'fat', build: 'pot', torso: 'folk', sleeve: 'linen', legs: 'plain', lids: 0.5, skin: '#f4b496', cheek: 'rgba(224,40,50,0.85)', nose: '#ee3c34', hair: '#f6f4f0', beard: '#f6f4f0', brow: '#e4e0dc', stoop: 2.2,
            shirt: '#eadfc4', stitch: '#8a5228', vest: '#8a5a34', trim: '#e8c878', belt: '#5a3a1e', pants: '#6a5a4c', shoes: '#4a3428', patch: '#4a7ab0' },
        duka: { col: '#9ad0ff', head: 'duka', face: 'square', build: 'lean', torso: 'braces', sleeve: 'rolled', legs: 'plain', lids: 0.62, skin: '#f0b482', hair: '#9a5a28', brow: '#7a4420', hat: '#f0cc60', band: '#3a72c0', stoop: 1.8,
            shirt: '#fdf4dc', straps: '#a8502c', belt: '#6a4020', pants: '#5a78a8', patch: '#e0a040', shoes: '#7a5234', laces: '#f0d090', arms: { FE: [30, 35], FH: [35, 41] } },
        jaga: { col: '#d8a8ff', head: 'jaga', face: 'witch', build: 'woman', torso: 'blouse', sleeve: 'long', legs: 'plain', arm: 0.9, leg: 0.8, fist: 0.92, mean: 0.5, lids: 0.2, skin: '#eab890', hair: '#c4c0c8', brow: '#8a8690', eyes: '#3a8a5a', stoop: 2.4,
            scarf: '#24408a', shirt: '#dce4f4', shawl: '#5a3a7a', trim: '#e8b84a', belt: '#e8b84a', skirt: '#5a4a72', hem: '#8ab4f0', apron: '#f0e6cc', posies: ['#3a62b8', '#d6303a'], pants: '#e8dcc8', shoes: '#3a2a30',
            arms: { FE: [21, 32.5], FH: [28.6, 36.6] } },
        pepek: { col: '#80e0e0', head: 'pepek', face: 'long', build: 'man', torso: 'sailor', sleeve: 'long', legs: 'boots', browW: 2.8, skin: '#e4a47c', nose: '#d88464', hair: '#c8ccd4', beard: '#d8dce4', brow: '#e8ecf2', eyes: '#2f7ab0', hat: '#2c4a86',
            shirt: '#34507e', stripes: '#2f62b0', trim: '#ffd84a', belt: '#7a4a28', pants: '#7a7468', shoes: '#3a3034', bootTop: '#6a5a50', holds: 'pole', arms: { BE: [28, 31], BH: [36.6, 26] } },
        direktor: { col: '#d0daf0', head: 'direktor', face: 'fat', build: 'pot', torso: 'suit', sleeve: 'long', legs: 'plain', mean: 0.7, browW: 2.6, skin: '#f8c4a0', hair: '#3a3038', shirt: '#7a8298', tie: '#d62a2c', pants: '#6a7288', shoes: '#2a2228',
            holds: 'case', arms: { BE: [19, 31], BH: [17.6, 40.4] } },
    };

    // ---- what they hold ------------------------------------------------------------------------
    const THINGS = {
        glass(x, p) {
            const [a, b] = p.FH;
            solid(x, P(`M${a - 1.7} ${b - 6}L${a + 3.7} ${b - 6}L${a + 3} ${b + 1.6}L${a - 1} ${b + 1.6}Z`), 'rgba(214,236,246,0.9)', 0.6, 0.6);
            paint(x, P(`M${a - 1.5} ${b - 3.8}L${a + 3.5} ${b - 3.8}L${a + 3} ${b + 1.4}L${a - 1} ${b + 1.4}Z`), '#f0c040', 0.4);
        },
        cloth(x, p) {
            // a glass that has been getting clean since morning
            const [a, b] = p.BH;
            solid(x, P(`M${a - 2.6} ${b - 9}L${a + 3} ${b - 9}L${a + 2.4} ${b + 1}L${a - 2} ${b + 1}Z`), 'rgba(224,242,250,0.95)', 0.7, 0.8);
            solid(x, P(`M${a - 3} ${b - 3}Q${a + 1} ${b - 5} ${a + 5} ${b - 2}L${a + 6} ${b + 6}Q${a + 3} ${b + 4.6} ${a + 1.6} ${b + 8}Q${a - 1} ${b + 4} ${a - 3} ${b + 5}Z`), '#fffaf0', 0.7, 0.8);
            for (const k of [0, 2]) line(x, [[a - 2, b - 1 + k], [a + 5, b + k]], 0.6, '#d62a30');
        },
        pole(x, p) {
            const a = p.BH[0] + 0.6;
            limb(x, [[a + 1, 2.5], [a - 1, 63]], [2, 2.2], '#b87c46', 0.7);
            for (const b of [9, 20, 38, 51]) line(x, [[a + 0.6, b], [a, b + 3.4]], 0.5, 'rgba(80,40,16,0.6)');
        },
        case(x, p) {
            const [a, b] = p.BH;
            for (const [w, c] of [[1.7, INK], [0.8, '#8a5228']]) curve(x, `M${a - 2.6} ${b + 4}V${b + 1}H${a + 2.6}V${b + 4}`, w, c);
            solid(x, boxPath(a - 7, b + 3.4, 14, 10.4, 1.2), '#a86434', 0.8, 1.2); line(x, [[a - 6.8, b + 7], [a + 6.8, b + 7]], 0.5, 'rgba(60,24,10,0.7)');
            solid(x, boxPath(a - 1.4, b + 6, 2.8, 2.4, 0.4), '#f6c42c', 0.5, 0.4);
        },
    };

    // ---- poses -----------------------------------------------------------------------------------
    // Joints in figure units, the soles at y = 62: H hip, N neck, HD head, then the far (B) and the near
    // (F) limbs: E elbow, H hand, K knee, F foot.
    const STAND = { H: [24, 40], N: [25, 21], HD: [26.5, 13], BE: [21.6, 31], BH: [24, 40], FE: [26.6, 31.4], FH: [29.6, 39.6], BK: [22.6, 51], BF: [20, 62], FK: [27.4, 51], FF: [28.6, 62], face: 'calm', flow: 0 };
    const SIT = { ...STAND, H: [22, 46], N: [23.6, 27.4], HD: [25.4, 19.4], BE: [22, 38], BH: [30, 42.6], FE: [25.6, 38.6], FH: [32, 42.4], BK: [33.6, 47], BF: [31, 62], FK: [35.4, 48], FF: [36, 62] };
    const TAKES = {
        blink: { face: 'blink' }, talk2: { face: 'say', dip: 0.5 },
        talk: { face: 'talk', FE: [32, 31], FH: [39, 25.4], open: true, dip: -0.3 },
        reach: { face: 'strain', FE: [34, 29], FH: [43, 34], BE: [30, 31], BH: [39, 36], N: [28, 23], HD: [31.6, 16], open: true },
        up: { face: 'strain', FE: [34, 18], FH: [36.6, 8], BE: [31, 17], BH: [33, 8.6], open: true },
    };
    const LEG = 23.5, WALK = 10;
    function walk(i) {
        const a = i / WALK, bob = Math.cos(a * TAU * 2) * 0.8;
        const H = [24, 40 + bob], N = [25.5, 21 + bob];
        const foot = t => {
            t = ((t % 1) + 1) % 1;
            if (t < 0.5) return [24.5 + 8.5 - t * 34, 62];                // on the ground, sliding back
            const s = (t - 0.5) * 2;
            return [16 + 17 * (0.5 - Math.cos(s * Math.PI) / 2), 62 - Math.sin(Math.pow(s, 0.7) * Math.PI) * 6.5];
        };
        const FF = foot(a), BF = foot(a + 0.5), sw = Math.cos(a * TAU);  // the near arm goes against the near leg
        const hand = k => [26.5 - k * 8.5, 38.6 - Math.abs(k) * 2 - Math.max(0, -k) * 2];
        const arm = k => [24.4 - k * 5, 31 + bob];
        return { H, N, HD: [N[0] + 1.8, N[1] - 8], FE: arm(sw), FH: hand(sw), BE: arm(-sw), BH: hand(-sw),
            FF, BF, FK: joint(H, FF, LEG, [1, -0.1]), BK: joint(H, BF, LEG, [1, -0.1]), face: 'calm', flow: 0.35 + Math.sin(a * TAU * 2) * 0.12 };
    }
    function pose(L, name) {
        if (name.startsWith('walk')) return walk(+name.slice(4));
        // head on the table, arms round it
        if (name === 'sleep') return { ...SIT, N: [33, 35.4], HD: [41.4, 34], BE: [40, 40], BH: [48, 37], FE: [38, 41.6], FH: [46, 38.6], face: 'asleep', bare: true };
        const sits = name.startsWith('sit'), take = TAKES[sits ? name.slice(3) : name] || {}, from = sits ? SIT : STAND, low = sits ? 6.4 : 0;
        const p = { ...from }, arms = L.arms || {};
        for (const j in arms) p[j] = low ? add(arms[j], [-1, low]) : arms[j];
        for (const j in take) p[j] = Array.isArray(take[j]) ? add(take[j], [sits ? -1 : 0, low]) : take[j];
        // a stoop, and the nod that goes with talking
        const s = L.stoop || 0, dip = take.dip || 0;
        if (!take.N) { p.N = add(p.N, [s, s * 0.4 + dip * 0.4]); p.HD = add(p.HD, [s * 1.7 + dip * 0.6, s * 0.7 + dip]); }
        if (L.merry && take.face === 'talk') p.face = 'laugh';
        return p;
    }

    function draw(x, who, name) {
        const L = LOOKS[who], p = pose(L, name), B = body(L, p), hold = !p.bare && L.holds;
        if (hold === 'pole' || hold === 'case') THINGS[hold](x, p);
        arm(x, L, B.shB, p.BE, p.BH, true, p.open && name !== 'talk' && name !== 'sittalk');
        leg(x, L, B.hipB, p.BK, p.BF, true);
        leg(x, L, B.hipF, p.FK, p.FF, false);
        if (L.skirt) skirt(x, L, p, B);
        limb(x, [add(p.N, B.u, 1), lerp(p.N, p.HD, 0.5)], [5.4 * (L.arm || 1), 5 * (L.arm || 1)], shade(L.skin, 0.86), LW);
        TORSO[L.torso](x, L, p, B);
        const v = sub(p.HD, p.N), s = 1 / HU;
        x.save(); x.translate(p.HD[0], p.HD[1]); x.rotate(Math.atan2(v[0] - (L.stoop || 0) * 0.7, -v[1]) * 0.85 - 0.16); x.scale(s, s);
        HEADS[L.head](x, L, MOOD[p.face], p.flow);
        x.restore();
        if (hold === 'cloth') THINGS.cloth(x, p);
        if (hold === 'glass' && !p.open) THINGS.glass(x, p);
        arm(x, L, B.shF, p.FE, p.FH, false, p.open);
    }

    // ---- sheets of pictures ----------------------------------------------------------------------
    const FW = 200, FH = 232, S = 3.55;
    const STANDING = ['stand', 'blink', 'talk', 'talk2'], SITTING = ['sit', 'sitblink', 'sittalk', 'sittalk2'];
    const WALKING = [...Array(WALK).keys()].map(i => 'walk' + i);
    const FRAMES = {
        draz: [...STANDING, 'reach', 'up', ...WALKING], direktor: [...STANDING, ...WALKING],
        dudek: SITTING, joza: SITTING, lojzek: [...SITTING, 'sleep'], duka: [...STANDING, ...SITTING],
    };
    const ANIMALS = { garo: Garo };
    function ensure(scene, who) {
        const key = 'ch_' + who, a = ANIMALS[who];
        if (a) return Brush.sheet(scene, key, a.FRAMES, 150, 120, a.draw);
        return Brush.sheet(scene, key, FRAMES[who] || STANDING, FW, FH, (x, name) => {
            // the middle of a standing figure in the middle of the picture, the soles at y = 224
            x.translate(FW / 2 - 24.5 * S, 224 - 63.6 * S); x.scale(S, S);
            draw(x, who, name);
        });
    }

    // ---- somebody on the screen ------------------------------------------------------------------
    // how much of his picture somebody fills, dx units ahead of its middle, and where his words begin
    const BOX = {
        stand: { w: 0.32, h: 0.92, dx: 0, head: 0.97 },
        sit: { w: 0.44, h: 0.84, dx: 8, head: 0.86 },
        sleep: { w: 0.62, h: 0.66, dx: 24, head: 0.7 },
    };
    const box = s => (ANIMALS[s.who] || {}).BOX || BOX[s.base] || BOX.stand;
    // base is the picture he goes back to when he has nothing else to do
    function put(scene, who, base, x, y) {
        const s = scene.add.sprite(x, y, ensure(scene, who), base).setOrigin(0.5, 1);
        const shadow = ANIMALS[who] ? null : Ui.pic(scene, 'sjena', x, y);
        return Object.assign(s, { who, base, shadow, col: (LOOKS[who] || {}).col || '#ffffff', nextBlink: scene.time.now + Math.random() * 3000 });
    }
    // size is 1 for somebody as big as his pictures
    function resize(s, size) { s.size = size; return s.setScale(size * PX); }
    // whoever has nothing else to do breathes and blinks
    const LIDS = { stand: 'blink', sit: 'sitblink' };
    function idle(s, time) {
        if (s.shadow) s.shadow.setVisible(s.visible).setPosition(s.x, s.y - 6 * s.size).setScale(s.size * PX).setDepth(s.depth - 0.1);
        if (s.mv) return;
        s.scaleY = s.size * PX * (1 + Math.sin(time / 620 + s.x) * 0.004);
        const lid = LIDS[s.base];
        if (!lid || s.talking) return;
        if (s.frame.name === lid) { if (time > s.nextBlink) { s.setFrame(s.base); s.nextBlink = time + 1600 + Math.random() * 3600; } }
        else if (time > s.nextBlink && s.frame.name === s.base) { s.setFrame(lid); s.nextBlink = time + 130; }
    }
    // how far a walker gets, in pixels at full size, before the next picture of the walk
    const STRIDE = 34 / WALK * S;

    return { put, resize, idle, box, WALK, STRIDE };
})();
