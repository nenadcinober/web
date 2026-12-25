// What the masters throw, at 0, 0 and in arena units.
const Things = (() => {
    const { solid, heartPath, leaf, flower, limb } = Brush;
    // a gingerbread heart, iced and with a little mirror
    function srce(x, a, b, s) {
        solid(x, heartPath(a, b, s), '#e0262a', s * 0.2, s * 0.16); x.lineWidth = s * 0.14; x.strokeStyle = '#fff6ec'; x.stroke(heartPath(a, b + s * 0.02, s * 0.74));
        flower(x, a, b, s * 0.36, '#fff6ec', '#8ad0f0');
    }
    // a goose wing, the kind every kitchen sweeps flour with; it points along x
    function peruska(x, l) {
        for (let i = 4; i >= 0; i--) { const t = i / 4; leaf(x, 0, 0, l * (0.8 + 0.34 * Math.sin(t * Math.PI * 0.8 + 0.3)), l * 0.36, -0.75 + t * 1.4, i % 2 ? '#ffffff' : '#dce6f4', 0.6); }
        for (let i = 0; i < 3; i++) leaf(x, 0, 0, l * 0.6, l * 0.26, -0.45 + i * 0.4, '#fff8e8', 0.5);
        limb(x, [[-1.6, 0], [1.6, 0]], [2, 2.6], '#d62a22', 0.6);
    }
    return { srce, peruska };
})();

// Everybody in the game, painted from a pose. Bodies are drawn in world units, heads in a finer
// space of their own (HU to the unit) with the middle of the face at 0, 0. All look to the right.
const Figures = (() => {
    const { INK, TAU, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, rng, blobs, heartPath, leaf, flower, limb, add, sub, mix, lerp } = Brush;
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
        fat:    'M-13 -8Q-17.5 6 -12 15Q0 24.5 13 15.5Q17 6 14 -8Z',
    };
    const MOOD = {
        calm: { open: 0, brow: 0 }, grit: { open: 0.3, brow: 1, teeth: true }, shout: { open: 1, brow: 1 }, hurt: { open: 0.8, eyes: 'shut' },
        ko: { open: 0.6, eyes: 'cross' }, win: { open: 0.9, eyes: 'glad' },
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
            oval(x, e + 0.9, ey + 0.3, 1.9, 2.3, L.eyes || INK, 0);
            oval(x, e + 0.9, ey + 0.3, 1.1, 1.4, INK, 0);
            oval(x, e + 1.5, ey - 0.6, 0.7, 0.7, '#fff', 0);
            if (L.lashes) curve(x, i ? `M${e + 1} ${ey - 4}Q${e + 3} ${ey - 4} ${e + 4.4} ${ey - 6}` : `M${e - 1} ${ey - 4}Q${e - 3} ${ey - 4} ${e - 4.6} ${ey - 6}`, 1.4, INK);
        });
        // brows: level, or drawn together for a fight
        const b = Math.max(m.brow || 0, L.mean || 0), w = L.browW || 2, c = L.brow || L.hair, y = ey - 5.2;
        if (m.eyes === 'glad' || m.eyes === 'cross') { curve(x, `M-5 ${y - 1}Q-1 ${y - 4} 2 ${y - 1.6}M6.4 ${y - 1.8}Q9 ${y - 4} 11.6 ${y - 1.2}`, w, c); return; }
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
        // the innkeeper: a beret, three chins and a moustache like a brush
        trbuh(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-14 -7L-9 -8Q-8 -2 -10 3Q-13 3 -14 -7Z'), L.hair, 1.1, 1);
            eyes(x, L, m); mouth(x, m, 9.8, 1.05);
            if (m.open > 0.5) solid(x, boxPath(2.4, 9.8, 3, 2.8, 0.5), '#ffe08a', 0.7, 0.4);
            solid(x, P('M5 6Q0 4.2 -2.6 9.8Q2 11 5 9.4Q8.4 11 12.4 9.6Q10 4.2 5 6Z'), L.beard, 1.2, 1);
            for (const a of [0.4, 3, 7, 9.6]) line(x, [[a, 7], [a - 0.4, 9.6]], 0.6, 'rgba(255,220,170,0.4)');
            nose(x, L, 5, 4.4, 5.4, 3); oval(x, 4, 1.6, 1.3, 1, 'rgba(255,255,255,0.6)', 0);
            curve(x, 'M-7 17Q2 22 11 17', 1.1, 'rgba(120,50,40,0.7)');
            const b = P('M-15.6 -8Q-22 -19 -6 -22Q12 -24 17.4 -14Q19 -8 13.6 -8.4Q0 -13 -15.6 -8Z');
            solid(x, b, L.hat, 1.9, 2.8, 0.3, 0.24); solid(x, P('M-14.6 -10.4Q0 -16 14.4 -10.8L13.8 -7.6Q0 -12.4 -14.4 -7Z'), L.band, 1.3, 1);
            line(x, [[-1, -22], [0, -26]], 2.8, INK);
        },
        // the gingerbread maker: a flower crown and two honey plaits
        kata(x, L, m, flow) {
            const plait = (a, b, k) => { for (let i = 0; i < 6; i++) solid(x, ovalPath(a - i * (1.1 + flow * 3.4) * k, b + i * (5 - flow * 2.2), 3.7 - i * 0.2, 3.4, 0.5), L.hair, 1.2, 1); const q = [a - 6 * (1.1 + flow * 3.4) * k, b + 6 * (5 - flow * 2.2)]; for (const s of [-1, 1]) solid(x, ovalPath(q[0] + s * 2.8, q[1], 3, 2, s * 0.5), L.band, 1, 0.8); };
            plait(-12, 8, 1);
            base(x, L);
            solid(x, P('M-13 6Q-16 -14 1 -16.6Q14 -15 14 -3Q7 -5 4 -11Q-1 -4.6 -8 -4Q-9.6 1 -9.8 7Z'), L.hair, 1.6, 1.8, 0.22, 0.4);
            for (const d of ['M-11 -6Q-6 -13 2 -14', 'M-11.6 -1Q-10 -7 -4 -9', 'M6 -13Q11 -11 12.4 -6']) curve(x, d, 1, 'rgba(140,80,10,0.5)');
            eyes(x, L, m);
            if (m.open < 0.15) paint(x, P('M0.6 9.4Q2.6 7.8 4.4 8.9Q6.2 7.8 8 9.2Q4.6 13.2 0.6 9.4Z'), '#d8263a', 1); else mouth(x, m, 8.4, 0.82);
            nose(x, L, 2.5, 2.3, 5.6, 4);
            solid(x, heartPath(-10.4, 9, 2.6), '#e0262a', 0.9, 0.6);
            for (const [a, b, r] of [[-14.6, -8, 1.8], [-6, -16.6, 2.6], [8, -17.4, 0.2], [14, -11, 0.8]]) leaf(x, a, b, 7, 2.6, r, '#5cb040', 0.8);
            for (const [a, b, r, c] of [[-12.6, -11, 4.2, 0], [-6, -15.6, 4.6, 1], [1.6, -17.4, 5, 0], [9, -15.4, 4.4, 2], [14, -10, 3.6, 1]]) flower(x, a, b, r, ['#e8303a', '#fff6e4', '#4a80e0'][c], '#f6c42c');
        },
        // the thresher: freckles, a torn straw hat and a stalk between his teeth
        franc(x, L, m) {
            base(x, L); ear(x, L);
            solid(x, P('M-13.4 -9L-6 -9Q-7 -3 -10 0L-9 4L-12 2L-13 6Q-15 -2 -13.4 -9Z'), L.hair, 1.2, 1);
            eyes(x, L, m); mouth(x, m, 9, 0.95);
            for (const [a, b] of [[-5, 4.6], [-3, 6.2], [-6, 7], [11, 4.4], [12.4, 6], [10, 6.4]]) oval(x, a, b, 0.7, 0.6, 'rgba(160,70,20,0.75)', 0);
            nose(x, L, 3.6, 3.2, 5.6, 3.6);
            if (!m.eyes) { line(x, [[7, 11], [18, 7]], 2.2, INK); line(x, [[7, 11], [18, 7]], 1.1, '#f6d060'); for (let i = 0; i < 4; i++) leaf(x, 15 + i * 1.6, 8 - i * 0.6, 4, 1.3, i % 2 ? -1.1 : 0.4, '#f0bc3c', 0.6); }
            for (const [a, b, r] of [[2, -9, 0.5], [6, -9.6, 1.1], [-3, -9, 2.2]]) leaf(x, a, b, 7, 2.2, r, L.hair, 1);
            solid(x, P('M-10.6 -9Q-13 -21 -5 -22.6Q3 -24 9.6 -21.4Q13 -18 11.4 -9Z'), L.hat, 1.8, 2.4);
            for (let i = 0; i < 4; i++) curve(x, `M-10.8 ${-19 + i * 2.8}Q0 ${-17 + i * 2.8} 11.4 ${-19 + i * 2.8}`, 0.8, 'rgba(130,80,20,0.6)');
            paint(x, P('M-11 -13Q0 -10 11.6 -13L11.4 -8.8L-10.6 -8.8Z'), L.band, 1); flower(x, -7, -11, 3.6, '#e8303a', '#2a1a14');
            solid(x, P('M-22 -8.4Q-9 -12.6 0 -10Q11 -12.6 21 -11.4L18 -8L19.6 -5.6L14 -5.6L10 -7.6L7.4 -4.8Q-11 -3.4 -22 -8.4Z'), L.hat, 1.8, 1.6);
            for (const a of [-15, -8, -1, 13]) line(x, [[a, -8.8], [a + 2.6, -6.2]], 0.8, 'rgba(130,80,20,0.7)');
        },
        // the old ferryman: a river of a beard under a sheepskin cap
        skelar(x, L, m, flow) {
            base(x, L); ear(x, L);
            curve(x, 'M-5 3.4Q-2 5 0 3.6M-7 0.6L-10 -0.6M-7 2.4L-10 3', 0.9, 'rgba(120,60,40,0.65)');
            const e = -flow * 9, b = P(`M-12.6 1Q-9 4 -6 6.6Q-1 5 4.8 7.4Q10 5 13.8 3Q17.6 12 13 22Q${13 + e * 0.6} 32 ${6 + e} 43Q${4 + e * 0.8} 36 ${0 + e * 0.8} 39Q${-1 + e * 0.6} 31 -6 32Q-6 25 -11 23Q-15.6 12 -12.6 1Z`);
            solid(x, b, L.beard, 1.8, 2.6, 0.2, 0.4);
            for (const [a, c, l] of [[-7, 12, 8], [-2, 16, 12], [4, 16, 16], [9, 13, 12]]) curve(x, `M${a} ${c}q${2 + e * 0.1} ${l * 0.5} ${e * 0.4} ${l}`, 1, 'rgba(110,120,160,0.5)');
            mouth(x, { ...m, open: Math.max(m.open, 0.2) }, 10.4, 0.7);
            solid(x, P('M5 7.6Q-1 4.6 -7 9.6Q-3 13 5 10.4Q12 13 16.4 8.6Q11 4.6 5 7.6Z'), L.beard, 1.3, 1.2, 0.2, 0.4);
            eyes(x, L, m); nose(x, L, 4.4, 4.2, 5.6, 3.4);
            const list = []; for (let i = 0; i < 9; i++) list.push([-14 + i * 3.6, -10.6 - Math.sin(i / 8 * Math.PI) * 2, 3.4]); for (let i = 0; i < 7; i++) list.push([-11 + i * 3.8, -16 - Math.sin(i / 6 * Math.PI) * 3, 3.8]); for (let i = 0; i < 4; i++) list.push([-5 + i * 3.8, -21.4, 3.4]);
            blobs(x, list, L.hat, 1.7); for (const [a, c, r] of list) { x.beginPath(); x.arc(a, c, r * 0.55, 0.4, 4); x.lineWidth = 0.9; x.strokeStyle = 'rgba(255,240,210,0.4)'; x.stroke(); }
        },
        // the carnival demon: a carved mask with real horns, straw for hair
        fasnik(x, L, m, flow) {
            const R = rng(8);
            for (let i = 0; i < 26; i++) { const a = -2.9 - i / 25 * 3.3 + 1.4, r = 20 + R() * 7; line(x, [[Math.cos(a) * 9 - 2, Math.sin(a) * 9], [Math.cos(a) * r - 3 - flow * 5, Math.sin(a) * r + 2]], 2.6, INK); line(x, [[Math.cos(a) * 9 - 2, Math.sin(a) * 9], [Math.cos(a) * r - 3 - flow * 5, Math.sin(a) * r + 2]], 1.5, i % 3 ? '#e8b83c' : '#ffe08a'); }
            for (const s of [-1, 1]) solid(x, P(`M${2 + s * 5} -13Q${2 + s * 14} -15 ${2 + s * 14} -29Q${2 + s * 22} -16 ${2 + s * 11} -6Z`), '#fff0c8', 1.6, 1.8);
            const f = P('M-12 -10Q-14 6 -7 14Q-2 21 5 22Q13 20 15 11Q18 0 14.6 -10Q2 -18 -12 -10Z');
            solid(x, f, L.skin, 2, 3, 0.3, 0.3);
            paint(x, P('M-8 -4Q-2 -9 2.4 -3Q0 3.6 -5 2.6Q-8.6 1 -8 -4ZM6 -3Q11 -9 14.6 -4Q14 2 10 3Q6 2 6 -3Z'), '#fff2c0', 1.4);
            if (m.eyes && m.eyes !== 'glad') for (const e of [-3, 10]) { line(x, [[e - 2, -3], [e + 2, 1]], 1.8, INK); line(x, [[e + 2, -3], [e - 2, 1]], 1.8, INK); }
            else for (const e of [-2.4, 10.6]) oval(x, e, -1.6, 1.7, 2, INK, 0);
            curve(x, 'M-9 -7Q-3 -12 3.6 -5.4M5.4 -5.4Q11 -12 15.6 -7', 2.8, '#2a1a14');
            const o = 2 + m.open * 5; paint(x, P(`M-4 10Q5 14 13 9Q12 ${12 + o} 4.6 ${13 + o}Q-2 ${12 + o} -4 10Z`), '#5a0e10', 1.4);
            for (const a of [-1.4, 2.6, 6.8, 10]) solid(x, P(`M${a - 1.7} 11L${a} ${14.6 + m.open * 1.6}L${a + 1.7} 11Z`), '#fff8e0', 0.7, 0.4);
            solid(x, P('M3 -3Q7 -5 8.4 0Q14 4 18.4 9Q12 11 6 9Q1.6 6 3 -3Z'), shade(L.skin, 0.8), 1.5, 1.4, 0.24, 0.4);
            for (const [a, b] of [[-8, 7], [-6, 10.4], [13, 6]]) oval(x, a, b, 1.6, 1.6, '#f6c42c', 0.8);
        },
        // the cooper: bald as his barrels, side-whiskers and a pencil behind the ear
        pintar(x, L, m) {
            solid(x, ovalPath(0, -5, 14.6, 13.6), L.skin, 1.9, 3, 0.2, 0.35);
            x.save(); x.beginPath(); x.rect(-40, -5, 80, 60); x.clip(); base(x, L, false); x.restore();
            glow(x, -3, -13, 6, 'rgba(255,255,255,0.75)');
            eyes(x, L, m); mouth(x, m, 10, 1);
            // whiskers that run from the ears into the moustache
            solid(x, P('M-14.4 -4Q-18 6 -12.6 14Q-6 18 -3 12Q0 10.4 5 9.4Q9.6 10.4 12.6 13.4Q17 12 15.4 4Q13.6 7.4 11 6.6Q8 4.4 5 6Q1 4.4 -3.4 7.6Q-9 8 -9.6 -3Z'), L.beard, 1.5, 1.6, 0.24, 0.2);
            for (const [a, b] of [[-12, 4], [-11, 9], [-7, 11]]) curve(x, `M${a} ${b}q2 2 1 4`, 0.9, 'rgba(255,220,180,0.4)');
            nose(x, L, 4.6, 4.2, 5.4, 3); ear(x, L);
            x.save(); x.translate(-13, -4); x.rotate(-0.34); solid(x, boxPath(-9, -1.6, 21, 3.2, 0.6), '#f0b830', 1.1, 0.8); solid(x, P('M12 -1.6L16.4 0L12 1.6Z'), '#fbe0b0', 0.9, 0.4); x.restore();
        },
        // the goose girl: a sky-blue kerchief, a freckled nose in the air
        mara(x, L, m, flow) {
            base(x, L);
            solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q6 -4 1 -8.6Q-2 -4 -7 -3Q-8.6 -1.6 -9.6 1Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            if (m.open < 0.15) paint(x, P('M1 9.6Q3 8.2 4.6 9.2Q6.2 8.2 7.8 9.4Q4.6 12.4 1 9.6Z'), '#c83a4a', 1); else mouth(x, m, 8.4, 0.82);
            nose(x, L, 2.7, 2.4, 5.8, 3.6); for (const [a, b] of [[-4, 4.8], [-2.4, 6], [10.6, 4.6]]) oval(x, a, b, 0.6, 0.5, 'rgba(160,70,20,0.7)', 0);
            kerchief(x, L.scarf, flow, () => { for (const [a, b] of [[-11, -9], [-3, -15], [6, -16], [-14, -1], [-10, 6], [1, -19], [-8, -14], [12, -12]]) oval(x, a, b, 1.8, 1.8, '#fffaf0', 0); });
            leaf(x, -8, -14, 20, 4.4, -2.3 - flow * 0.2, '#fffdf4', 1.2); leaf(x, -8, -13, 15, 3.6, -2.8 - flow * 0.2, '#e4ecf4', 1.1);
        },
        // the mower: a long face, a moustache hung out to dry, ears of wheat in the hat
        kosac(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.4 -8L-7.6 -8L-8 3L-11 5Q-12.4 0 -12.4 -8Z'), L.hair, 0.8);
            eyes(x, L, m); mouth(x, m, 11.6, 0.8);
            solid(x, P('M5 7.4Q-1 5.6 -4.4 10Q-7 15 -6.4 25Q-3.6 27 -2.4 21Q-1 13.6 5 11Q10 13.6 11.6 20Q13 25.4 15.4 23Q16.6 14 13.6 9.6Q10 5.6 5 7.4Z'), L.beard, 1.3, 1.2, 0.2, 0.26);
            solid(x, P('M3 -1Q5 -3 6.6 0Q8.6 3.6 11.8 4.8Q13.6 7.4 9.8 8Q3.6 8.4 2.6 5.4Z'), shade(L.skin, 0.94), 1.4, 1.2, 0.2, 0.4);
            for (const [r, l] of [[-2.2, 23], [-1.8, 24], [-2.6, 20]]) { x.save(); x.translate(-9, -13); x.rotate(r + 0 - flow * 0.2); line(x, [[0, 0], [l, 0]], 2, INK); line(x, [[0, 0], [l, 0]], 1, '#e8b83c'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) leaf(x, l - 9 + i * 2.2, 0, 4.6, 1.5, s * 0.6, '#ffd050', 0.7); x.restore(); }
            solid(x, P('M-11.4 -8.6Q-13 -20 -7 -21Q1 -19 8 -21.4Q13 -19 11.6 -8.6Z'), L.hat, 1.9, 2.6, 0.3, 0.24); paint(x, P('M-11.6 -14Q0 -11 12 -14L11.6 -8.6L-11.4 -8.6Z'), L.band, 1);
            solid(x, P('M-23 -11Q-11 -10.4 0 -9.4Q12 -10.4 23 -11.6Q20 -4.8 0 -4.8Q-19 -4.6 -23 -11Z'), L.hat, 1.9, 1.8, 0.3, 0.3);
        },
        // the wedding cook: a white cloth knotted on top, cheeks like apples
        slava(x, L, m, flow) {
            base(x, L);
            solid(x, P('M-10 3Q-13 -9 1 -13Q14 -12 14 -3Q8 -6 5 -9Q-1 -5 -7 -5Q-8 -1 -10 3Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            if (m.open < 0.15) paint(x, P('M-0.4 9.6Q2.4 7.6 4.4 8.8Q6.6 7.6 9.2 9.2Q4.6 14 -0.4 9.6Z'), '#e02a34', 1); else mouth(x, m, 8.8, 0.95);
            nose(x, L, 3.6, 3.1, 5.6, 3.8); oval(x, -4.6, 9, 0.9, 0.9, '#6a3a24', 0);
            kerchief(x, L.scarf, flow, () => { for (const [a, b, r] of [[-12, -8, 2.6], [-4, -15, 2.6], [7, -15, 2.4], [-13, 3, 2.2]]) flower(x, a, b, r, '#e8303a', '#f6c42c'); });
            for (const s of [-1, 1]) solid(x, P(`M4 -17Q${4 + s * 9} ${-29 - s} ${4 + s * 14} -22Q${4 + s * 12} -14 4 -17Z`), L.scarf, 1.5, 1.6, 0.2, 0.3);
            solid(x, ovalPath(4, -17.6, 3.2, 2.8), L.scarf, 1.4, 1);
            solid(x, ovalPath(-9.4, 9, 2, 2.4), '#f6c42c', 1, 0.7);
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
    };

    // ================================================================================ bodies
    // Outlines along the spine, neck to hips: [t, distance to the front, distance to the back]
    const BUILD = {
        man:   [[0, 3.6, 4], [0.14, 6.2, 6.2], [0.34, 6.8, 6.2], [0.6, 5.8, 5.2], [0.86, 5.4, 5.4], [1, 5, 5.4]],
        woman: [[0, 3, 3.4], [0.15, 5, 5], [0.36, 6.8, 5], [0.62, 4.4, 4], [0.86, 4.6, 5], [1, 5, 5.6]],
        matron:[[0, 3.6, 4], [0.15, 6, 5.8], [0.36, 8.2, 6], [0.62, 6.6, 5.4], [0.86, 6, 5.8], [1, 5.6, 5.8]],
        lean:  [[0, 3.2, 3.6], [0.14, 5.4, 5.6], [0.36, 5.4, 5.6], [0.66, 4.7, 4.5], [1, 4.6, 5]],
        vee:   [[0, 3.8, 4.4], [0.14, 7.2, 7], [0.34, 7.6, 6.6], [0.64, 5.1, 4.8], [1, 4.8, 5]],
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
            }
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
            solid(x, B.strip(0.22, 1.05, -1.3, 0.12), L.vest, 0.7, 1, 0.26, 0.2); solid(x, B.strip(0.22, 1.05, 0.88, 1.3), L.vest, 0.6, 0.6, 0.26, 0.2);
            for (let i = 0; i < 4; i++) line(x, [B.at(0.4 + i * 0.13, 0.16), B.at(0.47 + i * 0.13, 0.86)], 0.5, L.trim);
            flower(x, ...B.at(0.5, -0.42), 1.8, '#fff6e4', '#f6c42c');
            x.restore(); paint(x, B.outline, null, LW);
            for (const [t, r] of [[0.1, 0.75], [0.17, 0.95]]) for (let i = 0; i < 7; i++) oval(x, ...B.at(t + Math.sin(i / 6 * Math.PI) * 0.05, -0.1 + i * 0.17), r, r, '#e8303a', 0.4);
            sash(x, L, B, p.flow);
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
        // an innkeeper's vest that gave up on its buttons long ago
        belly(x, L, p, B) {
            solid(x, B.outline, L.skin, LW, 2);
            x.save(); x.clip(B.outline);
            solid(x, B.strip(-0.05, 0.46, -1.3, 1.3), L.shirt, LW, 1.4); for (let t = 0.04; t < 0.44; t += 0.1) line(x, [B.at(t, -1.1), B.at(t, 0), B.at(t, 1.1)], 1.7, L.stripes);
            curve(x, `M${B.at(0.46, -1).join(' ')}L${B.at(0.48, 0.2).join(' ')}L${B.at(0.46, 1.1).join(' ')}`, 0.8, INK);
            glow(x, ...B.at(0.62, 0.62), 4, 'rgba(255,246,220,0.6)', 'rgba(255,246,220,0)');
            oval(x, ...B.at(0.74, 0.62), 0.9, 1.1, 'rgba(110,40,30,0.8)', 0.4); curve(x, `M${B.at(0.86, 0.1).join(' ')}Q${B.at(0.93, 0.6).join(' ')} ${B.at(0.84, 1).join(' ')}`, 0.6, 'rgba(120,50,40,0.6)');
            for (const [t, f] of [[0.56, 0.2], [0.6, 0.36], [0.54, 0.5]]) line(x, [B.at(t, f), B.at(t + 0.03, f + 0.05)], 0.4, 'rgba(80,40,30,0.6)');
            solid(x, B.strip(-0.05, 1.05, -1.3, t => -0.02 - t * 0.26), L.vest, LW, 1.4, 0.28, 0.22); solid(x, B.strip(-0.05, 0.62, 0.82, 1.3), L.vest, 0.6, 0.7, 0.28, 0.2);
            for (let i = 0; i < 4; i++) oval(x, ...B.at(0.14 + i * 0.19, -0.14 - i * 0.05), 0.7, 0.7, L.trim, 0.35);
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
        // carnival rags: rows of cut cloth in every colour, and cowbells
        rags(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.6);
            const cols = ['#e8303a', '#f6c42c', '#3a72cc', '#48a848', '#fff6e4', '#b04ab0'];
            x.save(); x.clip(P(`M-40 -40H120V120H-40Z`));
            for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) {
                const f = -1.15 + i * 0.33, a = B.at(0.04 + r * 0.165, f), b = B.at(0.04 + r * 0.165, f + 0.36), d = 5.4 + (i % 2);
                const c = [(a[0] + b[0]) / 2 + B.u[0] * d - p.flow * 1.6, (a[1] + b[1]) / 2 + B.u[1] * d];
                solid(x, P(`M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}Z`), cols[(r * 5 + i * 2) % 6], 0.5, 0.5);
            }
            x.restore();
            line(x, [B.at(0.92, -1.1), B.at(0.92, 1.1)], 2.2, INK); line(x, [B.at(0.92, -1.1), B.at(0.92, 1.1)], 1.2, L.belt);
            for (const f of [-0.6, 0.1, 0.8]) { const q = B.at(1.06, f); solid(x, P(`M${q[0] - 1.2} ${q[1] - 1.4}L${q[0] + 1.2} ${q[1] - 1.4}L${q[0] + 1.9} ${q[1] + 1.8}L${q[0] - 1.9} ${q[1] + 1.8}Z`), '#f0b830', 0.6, 0.6); }
        },
        apron(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 2);
            x.save(); x.clip(B.outline);
            if (L.stripes) for (let t = 0.06; t < 1; t += 0.12) line(x, [B.at(t, -1.1), B.at(t, 0), B.at(t, 1.1)], 1.5, L.stripes);
            x.restore(); paint(x, B.outline, null, LW);
            longApron(x, L, p, B);
        },
    };

    // ================================================================================ tools of the trade
    // w runs from the fist outwards along the forearm; s is the side of it
    const wood = (x, a, b, w0, w1, col = '#c08444') => { limb(x, [a, b], [w0, w1], col, 0.8); };
    const TOOLS = {
        // the ferryman's pole, iron-shod at both ends
        motka(x, p, at) {
            wood(x, at(-18), at(28), 2.2, 2.2, '#b87c46');
            for (const k of [-14, -5, 10, 20]) line(x, [at(k), at(k + 3, 0.2)], 0.5, 'rgba(80,40,16,0.6)');
            for (const [a, b] of [[-19, -15], [24, 29]]) limb(x, [at(a), at(b)], [2.6, 2], '#8a92a4', 0.7);
            for (const k of [-11, 6]) limb(x, [at(k), at(k + 1.6)], [2.5, 2.5], '#d62a22', 0.6);
        },
        // a flail: two sticks and a strap. That is all a nunchaku ever was
        cijep(x, p, at, u) {
            wood(x, at(-5), at(8), 1.9, 1.9, '#c8884a');
            const a = at(8), out = p.active, b0 = out ? at(10.6) : [a[0] + 1.4, a[1] + 2.6], b1 = out ? at(19) : [a[0] + 1.8 - p.flow * 3, a[1] + 12];
            line(x, [a, b0], 1.8, INK); line(x, [a, b0], 0.9, '#8a5228'); limb(x, [b0, b1], [2.2, 3], '#a86a34', 0.8);
            for (const k of [0.25, 0.7]) { const q = lerp(b0, b1, k); oval(x, q[0], q[1], 0.6, 0.6, '#ffe0a0', 0); }
        },
        // an ox chain with a horseshoe for a sting
        lanac(x, p, at, u, n) {
            const links = [], h = at(0);
            if (p.active) for (let k = 1; k <= 38; k += 2.1) links.push(at(k, Math.sin(k * 0.42) * 1.2));
            else for (let i = 0; i < 17; i++) { const t = i / 16; links.push([h[0] + 1 + Math.sin(t * Math.PI) * 5 - p.flow * t * 4, h[1] + 1 + t * 17 - Math.sin(t * Math.PI * 2) * 1.6]); }
            links.forEach((q, i) => { const r = links[Math.min(links.length - 1, i + 1)], o = links[Math.max(0, i - 1)], a = Math.atan2(r[1] - o[1], r[0] - o[0]); x.beginPath(); x.ellipse(q[0], q[1], 1.7, i % 2 ? 0.5 : 1.05, a, 0, TAU); x.lineWidth = 1.5; x.strokeStyle = INK; x.stroke(); x.lineWidth = 0.75; x.strokeStyle = i % 2 ? '#e4ecf8' : '#9aa4b8'; x.stroke(); });
            const e = links[links.length - 1], a = p.active ? Math.atan2(u[1], u[0]) : Math.PI / 2;
            x.save(); x.translate(e[0], e[1]); x.rotate(a);
            for (const [w, c] of [[3.4, INK], [2, '#c0c8d8']]) { x.beginPath(); x.arc(3.4, 0, 3.4, 0.7, TAU - 0.7); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
            for (const t of [1.4, 2.3, 3.14, 4, 4.9]) oval(x, 3.4 + Math.cos(t) * 3.4, Math.sin(t) * 3.4, 0.4, 0.4, INK, 0);
            x.restore();
        },
        // a cooper's mallet
        bat(x, p, at, u, n) {
            wood(x, at(-3), at(13), 2, 2, '#c8884a');
            const a = Math.atan2(u[1], u[0]), c = at(14.4); x.save(); x.translate(c[0], c[1]); x.rotate(a);
            solid(x, boxPath(-4.2, -7, 8.4, 14, 1.6), grad(x, -4, 0, 4, 0, '#d89850', '#a86a34'), 0.9, 1.2); for (const k of [-5, 4]) solid(x, boxPath(-4.6, k - 0.5, 9.2, 2, 0.5), '#8a92a4', 0.6, 0.5); flower(x, 0, 0.2, 2, '#e8303a');
            x.restore();
        },
        // half a scythe on a short handle
        kosa(x, p, at) {
            wood(x, at(-5), at(3), 2, 2, '#a8683a');
            const q = (...v) => v.map(([a, b]) => at(a, b).join(' ')), [a, b, c, d, e, f] = q([2, -1.4], [10, -4.4], [22, 2.4], [13, 0], [3, 1.4], [8, -0.2]);
            solid(x, P(`M${a}Q${b} ${c}Q${d} ${e}Z`), '#dce6f2', 0.8, 0.8, 0.26, 0.6); curve(x, `M${at(4, -1.6).join(' ')}Q${at(11, -3.2).join(' ')} ${at(20, 1).join(' ')}`, 0.5, 'rgba(90,110,150,0.8)');
            limb(x, [at(1.6, -1.8), at(1.6, 1.8)], [1.6, 1.6], '#f0b830', 0.6);
        },
        // a rolling pin, laid back along the arm until it is needed
        valjak(x, p, at) {
            const [a, b] = p.active ? [0, 9.4] : [3, -8.4], d = Math.sign(b - a);
            wood(x, at(a - d * 2.4), at(b + d * 2.6), 1.6, 1.6, '#a8683a'); limb(x, [at(a + d * 1.6), at(b - d * 0.4)], [3.9, 3.9], '#f0c078', 0.8); line(x, [at(a + d * 2, -0.9), at(b - d, -0.9)], 0.6, 'rgba(255,250,220,0.8)');
        },
        srce(x, p, at) { Things.srce(x, ...at(5.4), 4.6); },
        peruska(x, p, at, u) { const c = at(2); x.save(); x.translate(c[0], c[1]); x.rotate(Math.atan2(u[1], u[0])); Things.peruska(x, 11); x.restore(); },
    };
    function tool(x, name, p, far) {
        const E = far ? p.BE : p.FE, h = far ? p.BH : p.FH, u = unit(E, h), n = across(u);
        TOOLS[name](x, p, (k, o = 0) => add(add(h, u, k), n, o), u, n);
    }
    // the head of a wine barrel on the far arm, painted like everything he makes
    function shield(x, p) {
        const [a, b] = p.BH; solid(x, ovalPath(a, b, 9.6, 10), '#c8884a', 1, 1.5);
        x.save(); x.clip(ovalPath(a, b, 9.6, 10)); for (const k of [-6, -2.4, 1.4, 5.2]) line(x, [[a + k, b - 11], [a + k, b + 11]], 0.5, 'rgba(80,40,16,0.7)'); x.restore();
        for (const [w, c] of [[2.4, INK], [1.5, '#8a92a4']]) { x.beginPath(); x.ellipse(a, b, 8.7, 9.1, 0, 0, TAU); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
        leaf(x, a - 0.5, b - 3, 5, 2, -2.6, '#5cb040', 0.5); leaf(x, a + 0.5, b - 3, 5, 2, -0.5, '#5cb040', 0.5);
        for (const [q, r] of [[-2.6, -1.4], [0, -1.6], [2.6, -1.4], [-1.3, 0.8], [1.3, 0.8], [0, 3]]) solid(x, ovalPath(a + q, b + r, 1.5, 1.5), '#7a3a9a', 0.5, 0.5);
    }

    // ================================================================================ the cast
    const burns = (x, B, low) => {
        for (let i = 0; i < 5; i++) oval(x, ...B.at(0.3 + i * 0.005, -0.1 + i * 0.22), 0.5, 0.5, '#f2bc34', 0.3);
        for (const [t, f, r] of [[0.55, 0.3, 1.6], [0.7, 0.8, 1.2], [0.5, 0.85, 0.8]]) oval(x, ...B.at(t, f), r, r * 0.7, 'rgba(24,12,12,0.55)', 0);
        line(x, [B.at(0.46, 0.1), B.at(0.46, 0.7), B.at(0.62, 0.68)], 0.45, '#e8b878'); oval(x, low[0], low[1] - 4, 1.6, 1.1, 'rgba(24,12,12,0.5)', 0);
    };
    const wine = (x, B, low) => {
        for (const [t, f, r] of [[0.46, 0.7, 1.5], [0.58, 0.3, 1]]) oval(x, ...B.at(t, f), r, r * 0.8, 'rgba(120,30,90,0.5)', 0);
        solid(x, B.strip(0.62, 0.8, -0.1, 0.7), '#4a6a3a', 0.6, 0.6); for (const f of [0.1, 0.3, 0.5]) line(x, [B.at(0.66, f), B.at(0.55, f)], 1, '#8a92a4'); oval(x, low[0], low[1] - 4, 1.4, 1, 'rgba(120,30,90,0.45)', 0);
    };
    // Clothes and colours. What somebody holds is in OPPONENTS, where the rules find it too.
    const held = who => (OPPONENTS.find(D => D.id === who) || { look: {} }).look;
    const LOOKS = {
        dudek: { head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
            hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22' },
        trbuh: { head: 'trbuh', face: 'fat', build: 'barrel', torso: 'belly', sleeve: 'rolled', legs: 'plain', arm: 1.36, leg: 1.2, fist: 1.3, foot: 1.12, mean: 0.7, browW: 2.8, skin: '#f4b48e', nose: '#ee7a5c', hair: '#3a2820', beard: '#3a2820',
            hat: '#2f62b8', band: '#24487e', shirt: '#fdf6e6', stripes: '#2f62b8', vest: '#a8342c', trim: '#f0b830', belt: '#5a3418', pants: '#5a5a74', patch: '#c87a3a', shoes: '#4a3020' },
        kata: { head: 'kata', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.88, leg: 0.84, fist: 0.9, skin: '#fdd0aa', hair: '#f0b43c', brow: '#a86a1c', eyes: '#3a8ad0', lashes: true, browW: 1.5, band: '#e8303a',
            shirt: '#fffaf0', stitch: '#c02aa0', vest: '#8a2a8a', trim: '#ffd84a', belt: '#e8303a', skirt: '#c83a9a', hem: '#ffe9a0', apron: '#fff6ea', posies: ['#e8303a', '#8a2a8a'], pants: '#fbf4e4', shoes: '#6a1c3a', bootTop: '#ffd84a' },
        franc: { head: 'franc', face: 'square', build: 'vee', torso: 'braces', sleeve: 'rolled', legs: 'plain', mean: 0.3, skin: '#f0ae78', hair: '#e8a038', brow: '#a86820', hat: '#f0cc60', band: '#3a7a4a',
            shirt: '#fff0b8', straps: '#3a6a44', belt: '#6a4020', pants: '#7a5a3c', patch: '#3a72cc', shoes: '#5a3a24', laces: '#f0d090' },
        skelar: { head: 'skelar', face: 'long', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', mean: 0.4, browW: 3.4, skin: '#e8ac84', nose: '#dc8868', hair: '#e8e8ee', beard: '#f4f4f8', brow: '#f4f4f8', eyes: '#3a7ab0',
            hat: '#6a5a50', shirt: '#dfe8ee', stitch: '#2f62b8', vest: '#2a5a7a', trim: '#e8d8a0', belt: '#c86a2c', pants: '#8a94a4', shoes: '#3a3430', bootTop: '#6a7a8a' },
        fasnik: { head: 'fasnik', build: 'man', torso: 'rags', sleeve: 'long', legs: 'plain', skin: '#c8342a', gloves: '#6a4028', shirt: '#6a4a34', belt: '#8a5228', pants: '#8a6a48', shoes: '#4a2c1c' },
        kovac: { head: 'kovac', face: 'square', build: 'ox', torso: 'apron', sleeve: 'bare', legs: 'plain', arm: 1.4, leg: 1.16, fist: 1.3, foot: 1.12, headS: 1.04, mean: 1, browW: 3.2, skin: '#dc9868', hair: '#a8401c', beard: '#b84a20', band: '#2f62b8',
            shirt: '#dc9868', bib: '#8a5230', soil: burns, bracer: '#5a3a28', pants: '#4a4656', shoes: '#2c2224' },
        pintar: { head: 'pintar', face: 'square', build: 'ox', torso: 'apron', sleeve: 'rolled', legs: 'plain', arm: 1.34, leg: 1.14, fist: 1.26, foot: 1.12, mean: 0.8, browW: 3, skin: '#f0b48c', nose: '#e07a68', hair: '#6a3c24', beard: '#7a4628',
            shirt: '#f6e8d0', stripes: '#7a3a8a', bib: '#5a8a4a', soil: wine, pants: '#6a5440', shoes: '#3a2620' },
        mara: { head: 'mara', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 0.88, leg: 0.84, fist: 0.9, mean: 0.7, skin: '#fbc89c', hair: '#8a4a24', eyes: '#3a9a5a', lashes: true, browW: 1.7,
            scarf: '#4a9ae0', shirt: '#fffdf6', stitch: '#2f62b8', vest: '#2a7a5a', trim: '#fff0b0', belt: '#f0a030', skirt: '#4a9ae0', hem: '#fffdf6', apron: '#fffaf0', posies: ['#4a80e0', '#f6c42c'], pants: '#fbf4e4', shoes: '#7a4a28', bootTop: '#4a9ae0' },
        kosac: { head: 'kosac', face: 'long', build: 'lean', torso: 'folk', sleeve: 'linen', legs: 'boots', mean: 0.7, browW: 2.4, skin: '#dca070', hair: '#2e221e', beard: '#3a2a24',
            hat: '#5a7a3a', band: '#f0b830', shirt: '#fbf0d0', stitch: '#3a8a4a', vest: '#7a4a24', trim: '#ffd84a', belt: '#3a8a4a', pants: '#d8c49a', shoes: '#4a3020', bootTop: '#3a8a4a' },
        slava: { head: 'slava', face: 'fat', build: 'matron', torso: 'blouse', sleeve: 'linen', legs: 'boots', arm: 1.06, leg: 0.96, headS: 0.94, mean: 0.5, skin: '#fcc4a0', cheek: 'rgba(238,50,60,0.85)', hair: '#5a3422', eyes: '#6a4020', lashes: true, browW: 2,
            scarf: '#fffaf0', shirt: '#fff2dc', stitch: '#3a9a48', vest: '#d8622a', trim: '#fff0b0', belt: '#3a9a48', skirt: '#e8a030', hem: '#d62a30', apron: '#fffaf0', posies: ['#e8303a', '#e8303a'], pants: '#fbf4e4', shoes: '#8a2a20', bootTop: '#3a9a48' },
        crni: { head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', mean: 1.2, browW: 2.8, ghost: true, skin: '#a08aa0', cheek: 'rgba(130,20,70,0.6)', hair: '#120c16', beard: '#1c121e', nose: '#8a6a84',
            hat: '#1c1626', band: '#a01418', shirt: '#6a5c80', stitch: '#c01c20', vest: '#221c30', trim: '#c02a20', belt: '#a01418', pants: '#5a5070', shoes: '#1a141e', bootTop: '#a01418' },
    };

    function draw(x, who, p) {
        const L = LOOKS[who], { weapon, shield: shielded } = held(who), B = body(L, p), open = p.open;
        arm(x, L, B.shB, p.BE, p.BH, true, open);
        if (weapon === 'valjak' && !p.bare) tool(x, weapon, p, true);
        leg(x, L, B.hipB, p.BK, p.BF, true);
        leg(x, L, B.hipF, p.FK, p.FF, false);
        if (L.skirt) skirt(x, L, p, B);
        limb(x, [add(p.N, B.u, 1), lerp(p.N, p.HD, 0.5)], [5.4 * (L.arm || 1), 5 * (L.arm || 1)], shade(L.skin, 0.86), LW);
        TORSO[L.torso](x, L, p, B);
        if (shielded) shield(x, p);
        const v = sub(p.HD, p.N), s = (L.headS || 1) / HU;
        x.save(); x.translate(p.HD[0], p.HD[1]); x.rotate(Math.atan2(v[0], -v[1]) * 0.85 - 0.16); x.scale(s, s);
        HEADS[L.head](x, L, MOOD[p.face], p.flow);
        x.restore();
        // the tool lies in the fist: it is painted first and the fingers close over it
        if (weapon && !p.bare) tool(x, weapon, p, false);
        arm(x, L, B.shF, p.FE, p.FH, false, open);
    }
    // only the head, for portraits: the middle of the face at 0, 0, in head units
    function head(x, who, mood) { const L = LOOKS[who]; HEADS[L.head](x, L, MOOD[mood], 0); }
    // how far a tool sticks out of the fist, with some room for its head
    const reach = who => { const { weapon } = held(who); return weapon ? (WEAPON_LEN[weapon] || 8) + 8 : 0; };

    return { draw, head, reach };
})();
