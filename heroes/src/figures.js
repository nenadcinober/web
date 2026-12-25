// The creatures of the battlefield, painted from a pose (poses.js) in the manner of the Hlebine
// glass painters. Bodies are drawn in figure units with the ground at y = 0, heads in a finer space
// of their own with the middle of the face at 0, 0. Everybody looks to the right.
const Figures = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb, joint, add, sub, mix, lerp } = Brush;
    const HU = 0.47, RAD = Math.PI / 180;
    const GOLD = '#f2b832', STEEL = '#b9c6d8', SKIN = '#f4bd90', LINEN = '#fbf4e4';
    const dir = deg => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
    const at = (x, p, a, fn, s = 1) => { x.save(); x.translate(p[0], p[1]); x.rotate(a); x.scale(s, s); fn(); x.restore(); };

    // ================================================================================ faces
    const MOOD = {
        calm: { open: 0, brow: 0.2 }, grit: { open: 0.35, brow: 1, teeth: true }, shout: { open: 1, brow: 1 },
        hurt: { open: 0.8, eyes: 'shut' }, dead: { open: 0.5, eyes: 'cross' },
    };
    function eyes(x, L, m, ey = -1.6) {
        const evil = L.eye;
        [-1, 8.4].forEach((e, i) => {
            const w = i ? 2.9 : 3.3;
            if (m.eyes === 'cross') { line(x, [[e - 2.5, ey - 2.5], [e + 2.5, ey + 2.5]], 2, INK); line(x, [[e + 2.5, ey - 2.5], [e - 2.5, ey + 2.5]], 2, INK); return; }
            if (m.eyes === 'shut') { line(x, i ? [[e + 3, ey - 3], [e - 1.6, ey], [e + 3, ey + 2.6]] : [[e - 3, ey - 3], [e + 1.6, ey], [e - 3, ey + 2.6]], 2, INK); return; }
            if (evil) glow(x, e, ey, 7, 'rgba(255,190,40,0.7)', 'rgba(255,120,10,0)');
            oval(x, e, ey, w, 3.9, evil || '#fffdf6', 1.2);
            oval(x, e + 0.9, ey + 0.3, evil ? 1 : 1.8, 2.2, evil ? INK : L.iris || '#3a2a2a', 0);
            if (!evil) oval(x, e + 1.5, ey - 0.6, 0.7, 0.7, '#fff', 0);
        });
        const b = Math.max(m.brow || 0, L.mean || 0), y = ey - 5, c = L.brow || L.hair || '#4a2a1a', w = L.browW || 2;
        curve(x, `M-5 ${y - b * 1.6 + 0.4}Q-1 ${y - 2.4 + b * 1.6} 2.6 ${y - 0.4 + b * 2.4}M6 ${y - 0.4 + b * 2.4}Q9 ${y - 2.2 + b * 1.4} 12 ${y - b * 1.6}`, w, c);
    }
    function mouth(x, m, y = 8.6, w = 1, fangs) {
        if (m.open < 0.15) { curve(x, fangs ? `M-1 ${y + 0.6}Q4 ${y + 4} 9.6 ${y - 0.4}` : `M0 ${y + 1.2}Q4 ${y + 2.8} 7.8 ${y + 0.6}`, 1.4, INK); }
        else {
            const o = m.open, p = P(`M${4 - 5 * w} ${y}Q4 ${y + 1.4} ${4 + 5 * w} ${y}Q${4 + 4.6 * w} ${y + 6.6 * o} 4 ${y + 1 + 6 * o}Q${4 - 4.6 * w} ${y + 6.6 * o} ${4 - 5 * w} ${y}Z`);
            paint(x, p, '#7a1a1a', 1.2);
            x.save(); x.clip(p); x.fillStyle = '#fffaf0'; x.fillRect(-4, y, 17, m.teeth ? 3.2 : 1.9);
            if (m.teeth) for (const a of [1.6, 4, 6.4]) line(x, [[a, y], [a, y + 3.2]], 0.6, 'rgba(60,30,20,0.7)');
            else oval(x, 4, y + 6 * o + 1, 3.2, 2.2, '#e2565a', 0);
            x.restore(); paint(x, p, null, 1.2);
        }
        if (fangs) for (const a of [-0.4, 7.4]) paint(x, P(`M${a} ${y + 1.6}l0.9 -4.6l1.9 4.2Z`), '#fff6d8', 0.9);
    }
    const FACE = {
        round: 'M-11.5 -7Q-13 6 -6 13Q2.5 18.6 10 12.5Q14.5 4 13 -7Z',
        soft: 'M-10.5 -7Q-11.5 6 -5 12.5Q2.6 18.6 8.8 12Q13 5 12 -7Z',
        jaw: 'M-11.5 -8L-11.5 6Q-10.5 14.5 -4 17.5Q4 20.5 10.5 17Q14.5 10 13 -8Z',
        chin: 'M-10.8 -8Q-12 5 -5 13Q1 19 6 22Q10 18 11 12Q14 4 12.4 -8Z',
    };
    function face(x, L) {
        const f = P(FACE[L.face || 'round']);
        solid(x, f, L.skin, 1.9, 2.6, 0.22, 0.35);
        x.save(); x.clip(f);
        const c = L.cheek || 'rgba(232,62,58,0.6)', out = c.replace(/[\d.]+\)$/, '0)');
        glow(x, -6.5, 5.5, 6, c, out); glow(x, 12, 5, 5, c, out);
        x.restore();
    }
    const nose = (x, L, rx = 3.8, ry = 3.4) => solid(x, ovalPath(5, 3.4, rx, ry), shade(L.skin, 0.95), 1.4, 1.2, 0.2, 0.45);
    const ear = (x, L) => solid(x, ovalPath(-12, 1.5, 3, 4.2), L.skin, 1.5, 1.2);
    const whiskers = (x, c) => solid(x, P('M4.6 5.6Q-1 4 -5 7.4Q-8 9 -9.4 4.6Q-10 11.4 -3.6 11.2Q2 11 4.6 8.4Q7.6 11 11 10.6Q16.6 10 15.6 3.8Q14 8 12 6.6Q8.6 4 4.6 5.6Z'), c, 1.2, 1, 0.2, 0.25);
    // plumes that trail behind with the movement
    function plume(x, a, b, L, col, flow) {
        for (let i = 0; i < 5; i++) leaf(x, a, b, L - i * 2.4, 5, -2.2 - i * 0.24 - flow * 0.5, i % 2 ? shade(col, 1.25) : col, 1.2);
    }
    const horns = (x, L, big) => {
        for (const s of [-1, 1]) {
            const d = big ? `M${s * 6 + 1} -11Q${s * 17} -13 ${s * 20} -25Q${s * 20} -33 ${s * 12 + 1} -37Q${s * 30} -34 ${s * 27} -20Q${s * 24} -6 ${s * 11} -5Z` : `M${s * 6 + 1} -12Q${s * 13} -15 ${s * 11} -28Q${s * 20} -15 ${s * 11.5} -5Z`;
            solid(x, P(d), L.horn || '#f0dcae', 1.7, 1.8);
            for (const [q, r] of big ? [[14, -11], [20, -17], [22.6, -25]] : [[11, -12], [13.4, -18]]) curve(x, `M${s * q - 2} ${r - 1.6}q2 3 5 1.4`, 1, 'rgba(90,50,20,0.65)');
        }
    };

    const HEADS = {
        // a pikeman under his iron hat
        kettle(x, L, m) {
            solid(x, ovalPath(-1, -4, 14, 12), L.hair, 1.8, 2); face(x, L); ear(x, L); eyes(x, L, m); mouth(x, m, 9.6, 0.8); whiskers(x, L.hair); nose(x, L);
            solid(x, P('M-13 -8Q-12 -22 1 -23.6Q13 -22 13.6 -8Z'), STEEL, 1.9, 3, 0.3, 0.6); curve(x, 'M1 -23Q3 -15 1.6 -8', 1.3, 'rgba(50,60,90,0.55)');
            solid(x, P('M-22 -4.6Q-12 -12 0 -11.4Q13 -12 23 -5.4Q12 -5.6 0 -6Q-12 -6 -22 -4.6Z'), shade(STEEL, 0.94), 1.8, 1.4, 0.3, 0.6);
            for (const a of [-9, -3, 3, 9]) oval(x, a, -8.6, 0.9, 0.9, GOLD, 0.6);
        },
        sallet(x, L, m, flow) {
            plume(x, -2, -21, 30, L.plume, flow);
            solid(x, ovalPath(-1, -4, 14, 12), L.hair, 1.8, 2); face(x, L); eyes(x, L, m); mouth(x, m, 9.8, 0.8); whiskers(x, L.hair); nose(x, L);
            solid(x, P('M-16 11L-17.6 9Q-16 2 -14.4 -7Q-13 -23.4 1 -24Q14 -23 14.6 -7L13 -5Q3 -8.6 -4.6 -5.4Q-8 1 -9.6 8Q-12 11 -16 11Z'), STEEL, 1.9, 3, 0.3, 0.6);
            paint(x, P('M-14 -9Q0 -14.4 14.4 -9L14.6 -6Q0 -11 -14.4 -5.6Z'), GOLD, 1.1); solid(x, ovalPath(-1, -21.6, 3, 2.6), GOLD, 1.2, 1);
        },
        cap(x, L, m, flow) {
            solid(x, P('M-13 -6Q-17 6 -11 11L-7 8L-8 -4Z'), L.hair, 1.6, 1.6); face(x, L); ear(x, L); eyes(x, L, m); mouth(x, m); nose(x, L);
            leaf(x, -6, -12, 25, 4.4, -2.5 - flow * 0.3, '#e8412e', 1.3);
            solid(x, P('M-14 -7Q-16 -17 -6 -21Q6 -23 12 -15Q17 -11 24 -9Q12 -4.6 0 -7.6Q-8 -8 -14 -7Z'), L.hat, 1.9, 2.4, 0.3, 0.3);
            curve(x, 'M-14 -8.6Q-3 -11.4 9 -8.6', 2.6, INK); curve(x, 'M-14 -8.6Q-3 -11.4 9 -8.6', 1.4, GOLD); flower(x, -7, -11.4, 3.8, '#fff6e4');
        },
        nasal(x, L, m) {
            solid(x, P('M-15 -8Q-17 10 -11 20L9 20Q15 8 14 -8Z'), '#8f9db4', 1.9, 2.4);
            for (let i = 0; i < 9; i++) curve(x, `M${-13 + (i % 3) * 2.4} ${2 + Math.floor(i / 3) * 5}q1.4 2 2.6 0`, 0.9, 'rgba(40,46,70,0.7)');
            x.save(); x.translate(1.4, 0.6); x.scale(0.84, 0.9); face(x, L); eyes(x, L, m); mouth(x, m); x.restore();
            solid(x, P('M-14.6 -7Q-13 -24 1 -26Q14 -23 14.6 -7L8 -7.6L7.4 4.6L3.6 4.6L3 -7.6Z'), STEEL, 1.9, 2.6, 0.3, 0.6);
            paint(x, P('M-14.8 -10Q0 -14 14.6 -10L14.8 -6.6Q0 -10 -14.8 -6.4Z'), L.trim, 1.1);
        },
        // the bucket helm, with nothing but a slit to see out of
        great(x, L, m, flow) {
            if (L.plume) plume(x, 0, -20, 27, L.plume, flow);
            solid(x, P('M-14.6 -17Q0 -23 14 -17L15.6 6L11 17Q1 21.6 -10 17L-14 6Z'), STEEL, 2, 3.4, 0.32, 0.65);
            paint(x, P('M3 -20.4L7 -20L8.4 18.6L4 19.4Z'), GOLD, 1.1); paint(x, P('M-14.6 -4.6L15.2 -4.6L15.4 1.4L-14.4 1.4Z'), GOLD, 1.1);
            const slit = m.eyes ? '#2a2030' : '#1a1220'; paint(x, P('M-9 -3L4 -3L4 0L-9 0ZM8 -3L14 -3L14 0L8 0Z'), slit, 0.8);
            if (!m.eyes) for (const a of [-1, 11]) oval(x, a, -1.4, 1.5, 1.1, '#fff', 0);
            for (const [a, b] of [[-8, 6], [-4.4, 6], [-8, 9.6], [-4.4, 9.6], [-6.2, 13], [11, 6], [11, 10]]) oval(x, a, b, 0.9, 0.9, '#33304a', 0);
            curve(x, 'M-11 -14Q-12 -4 -11 4', 1.6, 'rgba(255,255,255,0.7)');
        },
        // a monk with his crown shaved; the zealot keeps his hood up
        monk(x, L, m) {
            if (L.hood) {
                solid(x, P('M-17 14Q-20 -10 -10 -20Q-2 -28 6 -22Q17 -14 15 0L16 14Z'), L.hood, 2, 3); paint(x, P('M-10 14Q-13 -8 -3 -14Q8 -17 13.4 -4L14 14Z'), '#5a3a2a', 1.2);
                x.save(); x.translate(1.6, 1.4); x.scale(0.86, 0.9); face(x, L); eyes(x, L, m); mouth(x, m); nose(x, L); x.restore();
                curve(x, 'M-11 13Q-13.6 -9 -3 -15Q8 -18 14 -4.6', 2.2, INK); curve(x, 'M-11 13Q-13.6 -9 -3 -15Q8 -18 14 -4.6', 1.2, GOLD); return;
            }
            solid(x, ovalPath(0, -8, 13, 10.6), L.skin, 1.9, 2.4, 0.2, 0.5); face(x, L);
            solid(x, P('M-13.6 -11Q-18 0 -13 9Q-8 9 -8.6 1Q-9 -4 -7.6 -7Q2 -11 8 -7.6L12.6 -4Q16 -8 12.6 -12.6Q0 -17 -13.6 -11Z'), L.hair, 1.5, 1.6);
            ear(x, L); eyes(x, L, m); mouth(x, m, 9); nose(x, L, 4.4, 3.8);
        },
        angel(x, L, m, flow) {
            glow(x, 0, -4, 34, 'rgba(255,236,150,0.75)', 'rgba(255,220,110,0)');
            solid(x, P(`M-6 -16Q-20 -12 ${-18 - flow * 4} 6Q${-24 - flow * 10} 18 ${-20 - flow * 12} ${28 - flow * 5}Q-12 26 -8 18L-6 6Z`), L.hair, 1.8, 2.2);
            face(x, { ...L, face: 'soft' }); eyes(x, L, m); mouth(x, m, 8.8, 0.8); nose(x, L, 2.6, 2.4);
            solid(x, P('M-9.8 4Q-13 -10 -4 -16Q8 -20 13.6 -6Q8 -7 4 -11Q-1 -5.6 -7.4 -5Q-9 -1 -9.8 4Z'), L.hair, 1.5, 1.8);
            if (L.crown) {
                solid(x, P('M-12 -8L-13.6 -19L-7 -14L-2 -23L3.6 -14.6L11 -19L12.6 -8Q0 -12.6 -12 -8Z'), GOLD, 1.6, 1.8); for (const [a, c] of [[-6, '#e23a34'], [0.6, '#3a72cc'], [7, '#e23a34']]) solid(x, ovalPath(a, -12.4, 1.8, 1.9), c, 0.9, 0.6);
            } else for (const [a, r] of [[-9, 2.6], [-4, 3], [1.4, 3], [6.4, 2.6]]) flower(x, a, -13.4 - r * 0.5 + Math.abs(a) * 0.15, r + 0.6, a % 2 ? '#fff' : '#f58aa0');
            for (const [w, c] of [[4.6, INK], [2.4, '#ffe88a']]) { x.lineWidth = w; x.strokeStyle = c; x.stroke(ovalPath(-1, -27, 12, 3.6, -0.12)); }
        },
        imp(x, L, m) {
            horns(x, L); solid(x, P('M-8 -5L-27 -14Q-24 2 -9 5Z'), L.skin, 1.7, 1.8); paint(x, P('M-11 -3L-22 -10Q-19 0 -11 2Z'), shade(L.skin, 0.66), 0.6);
            face(x, L); eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.55, m.open), teeth: true }, 7.6, 1.25); nose(x, L, 3, 4);
            solid(x, P('M-7 -11Q-3 -19 1 -25Q3 -17 9 -11Q2 -14 -7 -11Z'), L.hair, 1.3, 1);
        },
        // a heavy brow and tusks
        brute(x, L, m) {
            if (!L.hornless) horns(x, L, L.big); if (L.topknot) for (let i = 0; i < 4; i++) leaf(x, -2, -15, 20 - i * 2, 4.4, -1.7 - i * 0.34, i % 2 ? shade(L.topknot, 1.25) : L.topknot, 1.2);
            solid(x, P('M-9 -3L-20 -6Q-18 5 -9 6Z'), L.skin, 1.6, 1.6);
            solid(x, ovalPath(0, -7, 13.6, 10), L.skin, 1.9, 2.6, 0.26, 0.3); face(x, { ...L, face: 'jaw' });
            eyes(x, { ...L, mean: 0.8 }, m, -0.4); solid(x, P('M-9 -7Q1 -10 4 -5.4Q8 -10 14.6 -7Q13 -2.4 5 -3.4Q-4 -2.4 -9 -7Z'), shade(L.skin, 0.84), 1.3, 1.2);
            solid(x, P('M0 1.6Q5 -1.4 11 1.8Q12 7 5.6 7Q0 7 0 1.6Z'), shade(L.skin, 1.12), 1.4, 1.2); for (const a of [3.6, 8]) oval(x, a, 4.6, 1, 1.3, INK, 0);
            mouth(x, { ...m, teeth: true }, 10, 1.15, true);
            if (L.ring) { x.lineWidth = 2.4; x.strokeStyle = INK; x.stroke(ovalPath(5.8, 8, 2.6, 2.4)); x.lineWidth = 1.2; x.strokeStyle = GOLD; x.stroke(ovalPath(5.8, 8, 2.6, 2.4)); }
            if (L.mane) solid(x, P('M-6 -16Q-16 -14 -17 2Q-20 12 -14 18Q-11 6 -8 0Q-6 -8 2 -15Z'), L.mane, 1.5, 1.6);
        },
        devil(x, L, m, flow) {
            if (L.crown) glow(x, 0, -8, 32, 'rgba(255,130,30,0.6)', 'rgba(255,80,10,0)');
            solid(x, P(`M-8 -14Q-19 -8 -17 8Q${-23 - flow * 8} 18 ${-22 - flow * 9} ${26 - flow * 4}Q-12 22 -8 10Z`), L.hair, 1.6, 1.8);
            horns(x, L, true); solid(x, P('M-9 -3L-22 -11Q-20 4 -9 5Z'), L.skin, 1.6, 1.6); face(x, { ...L, face: 'chin' });
            solid(x, P('M-10 -4Q-12 -16 0 -16Q12 -16 12.6 -5Q8 -11 3.6 -7Q-3 -12 -10 -4Z'), L.hair, 1.4, 1.4);
            eyes(x, { ...L, mean: 1 }, m); mouth(x, m, 9.6, 0.95, true);
            solid(x, P('M3 -1Q9 1 11.4 6Q7 8 3.6 6.4Z'), shade(L.skin, 0.95), 1.4, 1);
            solid(x, P('M-1 15.4Q4 18.6 9.4 15L8 27L11 33L3 27Z'), L.hair, 1.3, 1);
            if (L.crown) { solid(x, P('M-11 -12L-13 -21L-7 -17L-3 -26L1 -18L7 -24L8.6 -16L13 -19L12 -11Q0 -16 -11 -12Z'), GOLD, 1.5, 1.6); solid(x, ovalPath(-1.4, -16, 1.8, 2), '#e23a34', 0.9, 0.6); }
        },
        efreet(x, L, m, flow, t) {
            const f = Math.sin(t * 1.7) * 2;
            glow(x, 0, -14, 34, L.aura || 'rgba(255,190,50,0.75)', (L.aura || 'rgba(255,120,10,0)').replace(/[\d.]+\)$/, '0)'));
            if (L.tuft) { for (let i = 0; i < 4; i++) leaf(x, 0, -17, 26 - i * 3, 5, -1.9 - i * 0.3 - flow * 0.5, i % 2 ? shade(L.hair, 1.3) : L.hair, 1.2); solid(x, ovalPath(0, -8, 13, 9), L.skin, 1.8, 2.4); solid(x, boxPath(-3.4, -20, 7, 5, 1.6), GOLD, 1.1, 0.9); }
            else if (!L.turban) for (const [c, k] of [['#e8421c', 1], ['#ff9a28', 0.72], ['#ffe26a', 0.42]]) paint(x, P(`M${-13 * k} -8Q${-20 * k - flow * 6} ${-24 * k - 4} ${-12 * k - flow * 12} ${-42 * k - 6 + f}Q${-2 * k} ${-34 * k - 4} ${-2 * k - flow * 6} ${-48 * k - 6 - f}Q${8 * k} ${-34 * k - 4} ${13 * k} ${-36 * k - 6 + f}Q${19 * k} -18 ${12 * k} -8Z`), c, k === 1 ? 1.8 : 0);
            solid(x, P('M-9 -2L-20 -8Q-18 4 -9 5Z'), L.skin, 1.5, 1.4); face(x, { ...L, face: 'jaw' }); eyes(x, { ...L, mean: 0.8 }, m); mouth(x, m, 9.4, 1, true); nose(x, L);
            solid(x, P('M-3 15Q4 20 10 15.4L8 24Q5 28 6 35Q-1 28 -1 23Z'), L.hair, 1.4, 1.4); whiskers(x, L.hair);
            solid(x, ovalPath(-12.6, 6, 2.6, 2.8), GOLD, 1.1, 0.8);
            if (L.turban) {
                leaf(x, 5, -22, 22, 5, -1.9 - flow * 0.3, '#3aa0a8', 1.3);
                solid(x, P('M-16 -5Q-20 -20 -6 -26Q10 -29 16 -16Q18 -9 14.6 -5Q0 -10 -16 -5Z'), L.turban, 1.9, 3);
                for (const d of ['M-15 -8Q-4 -18 10 -25', 'M-16 -14Q-8 -22 2 -26.6', 'M-8 -8Q6 -14 16 -17']) curve(x, d, 1.2, 'rgba(120,50,20,0.6)');
                solid(x, ovalPath(5, -14, 3.4, 4), '#2aa06a', 1.3, 1);
            }
        },
    };

    // ================================================================================ wings, fire
    // up: 1 raised, -1 down
    function feathers(x, sx, sy, up, L, light, dark) {
        const turn = up > 0 ? mix(0.12, 1.25, up) : mix(0.12, -0.9, -up), lw = 1.2;
        at(x, [sx, sy], turn, () => {
            for (let i = 0; i < 11; i++) {
                const t = i / 10;
                leaf(x, -L * mix(0.12, 0.62, t), L * mix(0.17, -0.02, t), L * mix(0.32, 0.46, t), L * 0.08, mix(Math.PI * 0.6, Math.PI * 1.04, t), i % 2 ? dark : shade(dark, 1.16), lw * 0.75);
            }
            for (let i = 0; i < 8; i++) { const t = i / 7; leaf(x, -L * mix(0.06, 0.6, t), L * mix(0.1, -0.05, t), L * mix(0.22, 0.27, t), L * 0.055, mix(Math.PI * 0.6, Math.PI * 1.02, t), shade(light, 0.93), lw * 0.65); }
            solid(x, P(`M${L * 0.14} ${L * 0.05}Q${-L * 0.08} ${-L * 0.21} ${-L * 0.46} ${-L * 0.17}Q${-L * 0.72} ${-L * 0.14} ${-L * 0.76} ${-L * 0.02}Q${-L * 0.6} ${L * 0.07} ${-L * 0.42} ${L * 0.05}Q${-L * 0.24} ${L * 0.15} ${-L * 0.04} ${L * 0.16}Q${L * 0.12} ${L * 0.16} ${L * 0.14} ${L * 0.05}Z`), light, lw, L * 0.04, 0.2, 0.3);
            for (const [a, b] of [[-0.6, -0.07], [-0.46, -0.04], [-0.32, -0.01], [-0.18, 0.02], [-0.39, -0.12], [-0.24, -0.08], [-0.08, -0.03]]) curve(x, `M${L * a} ${L * b}q${L * 0.03} ${L * 0.07} ${L * 0.1} ${L * 0.03}`, 0.7, shade(light, 0.7));
        });
    }
    function batwing(x, sx, sy, up, L, skin, bone) {
        at(x, [sx, sy], up > 0 ? mix(-0.18, 0.42, up) : mix(-0.18, -1.15, -up), () => {
            const q = (a, b) => `${a * L} ${b * L}`;
            const p = P(`M${q(0.04, 0.06)}Q${q(-0.05, -0.3)} ${q(-0.2, -0.52)}L${q(-0.5, -0.9)}Q${q(-0.6, -0.55)} ${q(-0.98, -0.5)}Q${q(-0.76, -0.24)} ${q(-0.92, 0.06)}Q${q(-0.62, 0.02)} ${q(-0.52, 0.32)}Q${q(-0.3, 0.12)} ${q(0.02, 0.24)}Z`);
            solid(x, p, grad(x, 0, 0, -L * 0.9, -L * 0.3, shade(skin, 0.7), skin, shade(skin, 1.2)), 1.4, L * 0.03, 0.3, 0.2);
            for (const [a, b] of [[-0.5, -0.9], [-0.98, -0.5], [-0.92, 0.06], [-0.52, 0.32]]) { line(x, [[-0.2 * L, -0.52 * L], [a * L, b * L]], 2.6, INK); line(x, [[-0.2 * L, -0.52 * L], [a * L, b * L]], 1.3, bone); }
            limb(x, [[0, 0.05 * L], [-0.2 * L, -0.52 * L]], [4.4, 2.8], bone, 1);
            paint(x, P(`M${q(-0.22, -0.5)}L${q(-0.16, -0.68)}L${q(-0.14, -0.5)}Z`), '#f0dcae', 0.9);
        });
    }
    function flame(x, cx, cy, s, t = 0) {
        glow(x, cx, cy - s * 0.4, s * 2, 'rgba(255,170,40,0.6)', 'rgba(255,100,10,0)');
        for (const [c, k] of [['#e8421c', 1], ['#ff9a28', 0.7], ['#ffec90', 0.38]]) {
            const w = Math.sin(t * 2.1 + s) * s * 0.18;
            paint(x, P(`M${cx - s * 0.7 * k} ${cy}Q${cx - s * k} ${cy - s * 0.9 * k} ${cx - s * 0.3 * k + w} ${cy - s * 1.1 * k}Q${cx - s * 0.1 * k} ${cy - s * 1.5 * k} ${cx + s * 0.12 * k + w} ${cy - s * 1.9 * k}Q${cx + s * 0.3 * k} ${cy - s * 1.2 * k} ${cx + s * 0.6 * k} ${cy - s * 1.3 * k}Q${cx + s * k} ${cy - s * 0.6 * k} ${cx + s * 0.7 * k} ${cy}Q${cx} ${cy + s * 0.5 * k} ${cx - s * 0.7 * k} ${cy}Z`), c, k === 1 ? 1 : 0);
        }
    }
    function orb(x, cx, cy, r, inner, outer) {
        glow(x, cx, cy, r * 3, outer, outer.replace(/[\d.]+\)$/, '0)'));
        oval(x, cx, cy, r, r, inner, 0); oval(x, cx - r * 0.2, cy - r * 0.2, r * 0.5, r * 0.5, '#fff', 0);
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(x, [[cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 1.3], [cx + Math.cos(a) * r * (i % 2 ? 1.9 : 2.5), cy + Math.sin(a) * r * (i % 2 ? 1.9 : 2.5)]], r * 0.22, inner); }
    }

    // ================================================================================ weapons
    // Drawn along +x from the near hand.
    const shaft = (x, a, b, w = 2.2, c = '#b87a40') => limb(x, [[a, 0], [b, 0]], [w, w], c, 0.9);
    const steel = (x, d) => solid(x, P(d), '#dbe6f2', 1.1, 1.2, 0.26, 0.7);
    const WEAPONS = {
        spear(x, L, p) {
            shaft(x, -22, 34);
            const f = p.flow * 3; solid(x, P(`M26 -0.6Q22 ${-6 - f} 15 ${-5 - f}Q9 ${-5 + f} 5 -9L7 -1Z`), L.c1, 1, 1);
            steel(x, 'M33 -1.6L36 -3.6L47 0L36 3.6L33 1.6Z'); solid(x, ovalPath(32.6, 0, 1.7, 2.4), GOLD, 0.9, 0.6);
        },
        halberd(x) {
            shaft(x, -20, 36, 2.4, '#9a3a2c'); steel(x, 'M35 -1.4L48 0L35 1.4Z'); steel(x, 'M24 1Q21 8 20 11Q28 15 35 10Q32 6 32 1Z'); steel(x, 'M25 -1L27 -8L31 -1Z');
            for (const a of [23, 33]) solid(x, boxPath(a, -2, 2, 4, 0.6), GOLD, 0.8, 0.5);
        },
        sword(x) {
            steel(x, 'M4 -2.1L30 -1.6L35.5 0L30 1.6L4 2.1Z'); line(x, [[6, 0], [28, 0]], 0.7, 'rgba(60,80,120,0.6)');
            limb(x, [[-4, 0], [3, 0]], [2, 2], '#8a3a2a', 0.8); solid(x, boxPath(2.6, -5.4, 2.6, 10.8, 1.2), GOLD, 1, 0.8); solid(x, ovalPath(-5.4, 0, 2, 2), GOLD, 0.9, 0.7);
        },
        flamesword(x, L, p) {
            glow(x, 20, 0, 22, 'rgba(255,180,50,0.7)', 'rgba(255,120,20,0)');
            const w = Math.sin((p.t || 0) * 1.7) * 1.4;
            for (const [c, k] of [['#e8421c', 1], ['#ffa62e', 0.68], ['#fff0a0', 0.34]]) paint(x, P(`M4 ${-4 * k}Q12 ${-7 * k + w} 17 ${-4 * k}Q23 ${-8 * k - w} 28 ${-4 * k}Q34 ${-5 * k} ${43 * (0.8 + k * 0.2)} ${w}Q34 ${4 * k} 28 ${5 * k}Q22 ${8 * k - w} 17 ${4.4 * k}Q11 ${7 * k + w} 4 ${4 * k}Z`), c, k === 1 ? 1.1 : 0);
            limb(x, [[-4, 0], [3, 0]], [2, 2], LINEN, 0.8); solid(x, boxPath(2.4, -6, 3, 12, 1.4), GOLD, 1, 0.8); solid(x, ovalPath(-5.4, 0, 2.2, 2.2), '#e23a34', 0.9, 0.7);
        },
        crossbow(x, L, p) {
            solid(x, P('M-13 -1.6L-6 -1.4L18 -1.6L18 1.4L-4 2Q-10 6 -14 4.6Z'), '#a5642e', 1.2, 1.2);
            const b = p.loaded ? 3 : 0; line(x, [[12 - b, -11], [p.loaded ? 3 : 13, -1.6], [12 - b, 9]], 0.8, '#fff6e0');
            for (const [w, c] of [[4, INK], [2.2, '#8fa2bc']]) curve(x, `M${12 - b} -11Q18 -7 18 -0.6Q18 6 ${12 - b} 9`, w, c);
            if (p.loaded) { line(x, [[3, -2], [22, -2]], 1.6, INK); line(x, [[3, -2], [22, -2]], 0.8, '#f0d8a0'); steel(x, 'M21 -3.8L26 -2L21 -0.2Z'); }
        },
        staff(x, L, p) {
            shaft(x, -24, 25, 2.4, '#9a6434');
            if (L.top) { L.top(x, p); return; }
            if (L.glory) { solid(x, starPath(29, 0, 7.4, 8, 0.56), GOLD, 1.1, 1); solid(x, ovalPath(29, 0, 3, 3), '#fff6d8', 0.9, 0.6); }
            else { solid(x, P('M24 -1.5L28 -1.5L28 -5.4L31.4 -5.4L31.4 -1.5L36 -1.5L36 1.5L31.4 1.5L31.4 5.4L28 5.4L28 1.5L24 1.5Z'), GOLD, 1, 0.8); }
            if (p.spark) orb(x, 30, 0, 5, '#ffe878', 'rgba(255,226,110,0.75)');
        },
        trident(x) {
            shaft(x, -26, 28, 2.4, '#4a2a30');
            for (const d of ['M28 -1Q26 -8 34 -8.4L43 -8L35 -5.6Q31 -5 32 -1Z', 'M28 1Q26 8 34 8.4L43 8L35 5.6Q31 5 32 1Z', 'M28 -1.6L36 -2.2L47 0L36 2.2L28 1.6Z']) solid(x, P(d), '#f0a43a', 1.1, 1);
            solid(x, boxPath(25.6, -2.2, 3, 4.4, 0.8), '#c83a24', 0.9, 0.6);
        },
        scythe(x) {
            shaft(x, -22, 32, 2.4, '#4a2a30'); steel(x, 'M29 -1Q36 8 30 20Q24 29 14 32Q24 22 25 12Q26 5 27 0Z'); solid(x, boxPath(26.6, -2.2, 4.6, 4.4, 1), GOLD, 0.9, 0.6);
        },
        lance(x, L, p) {
            const f = p.flow * 3;
            shaft(x, -14, 44, 2.6, LINEN); for (let i = -11; i < 42; i += 6) if (i < -3 || i > 7) line(x, [[i, -1.2], [i + 2.6, 1.2]], 1.6, L.c1);
            solid(x, P('M3 -1.6L10 -5Q12 0 10 5L3 1.6Z'), GOLD, 1.1, 1); steel(x, 'M43 -2L46 -3L56 0L46 3L43 2Z');
            solid(x, P(`M41 1Q36 ${8 + f} 29 ${6 + f}Q22 ${6 - f} 16 11L19 1Z`), L.c1, 1, 1); solid(x, heartPath(32, 3.6, 2), '#fff6e4', 0.6, 0.4);
        },
        whip(x, L, p) {
            const d = p.lash === 1 ? 'M4 0Q18 -14 32 -4Q42 4 54 -3' : p.lash === -1 ? 'M4 0Q16 10 10 22Q0 34 -14 26Q-24 18 -34 24' : 'M4 0Q14 4 12 14Q8 22 1 18Q-3 13 4 10Q12 10 14 20Q14 28 22 27';
            curve(x, d, 3.4, INK); curve(x, d, 1.8, '#e8702a'); limb(x, [[-4, 0], [5, 0]], [2.6, 2.2], '#4a2428', 0.9);
            if (p.lash === 1) { x.fillStyle = '#fff0a0'; x.fill(starPath(54, -3, 6, 6, 0.4)); }
        },
        fire(x, L, p) { if (!p.empty) x.save(), x.rotate(-(p.wa || 0) * RAD), flame(x, 0, -2.4, 5.6, p.t), x.restore(); },
    };
    // the bow is held in the far hand and drawn with the near one
    function bow(x, p) {
        const d = p.wa * RAD, c = p.BH, tip = s => add(c, [Math.cos(d) * -5 - Math.sin(d) * s * 17, Math.sin(d) * -5 + Math.cos(d) * s * 17]);
        const a = tip(-1), b = tip(1), pull = p.drawn ? p.FH : lerp(a, b, 0.5);
        line(x, [a, pull, b], 0.7, '#fff6e0');
        const m = add(c, dir(p.wa), 3);
        for (const [w, k] of [[3.8, INK], [2.1, '#c0763a']]) { x.lineWidth = w; x.strokeStyle = k; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(m[0] + (a[0] - c[0]) * 0.4 + 2, m[1] + (a[1] - c[1]) * 0.4, ...m); x.quadraticCurveTo(m[0] + (b[0] - c[0]) * 0.4 + 2, m[1] + (b[1] - c[1]) * 0.4, ...b); x.stroke(); }
        if (p.drawn) { const e = add(c, dir(p.wa), 9); line(x, [p.FH, e], 1.7, INK); line(x, [p.FH, e], 0.9, '#f0d8a0'); at(x, e, d, () => steel(x, 'M-1 -2L6 0L-1 2Z')); at(x, p.FH, d, () => { leaf(x, 1, 0, 6, 1.8, -0.5, '#e8412e', 0.6); leaf(x, 1, 0, 6, 1.8, 0.5, '#e8412e', 0.6); }); }
    }
    function shield(x, L, c, a) {
        at(x, c, a, () => {
            const s = P('M-8 -12Q0 -9.4 8.4 -12.4Q10 2 0.6 13.4Q-9.4 4 -8 -12Z');
            solid(x, s, L.shield, 1.6, 2, 0.26, 0.3);
            x.lineWidth = 1.2; x.strokeStyle = GOLD; x.save(); x.scale(0.8, 0.82); x.stroke(s); x.restore();
            if (L.cross) { for (const [w, k] of [[4.4, INK], [3, '#d8302a']]) { line(x, [[0.2, -8.4], [0.4, 8]], w, k); line(x, [[-5.4, -2.6], [6, -3]], w, k); } }
            else if (L.heart) { solid(x, heartPath(0.3, -1.6, 5), '#fff6e4', 0.9, 0.8); flower(x, 0.3, -1.6, 2.6, '#e8412e'); }
            else { curve(x, 'M0.4 9Q-0.6 3 0.2 -2', 1, '#7cc850'); leaf(x, 0.2, 5, 6, 2, -2.5, '#7cc850', 0.6); leaf(x, 0.2, 5, 6, 2, -0.6, '#7cc850', 0.6); flower(x, 0.2, -3.6, 4.8, '#e8412e'); }
        });
    }

    // ================================================================================ bodies
    const ARM = 21, LEG = 23;
    function clampTo(a, b, L) { const v = sub(b, a), l = Math.hypot(v[0], v[1]); return l > L ? add(a, v, L / l) : b; }
    function skeleton(L, p) {
        const a = Math.atan2(p.N[0] - p.H[0], p.H[1] - p.N[1]), c = Math.cos(a), s = Math.sin(a), rot = (u, v) => [p.N[0] + u * c - v * s, p.N[1] + u * s + v * c];
        const w = L.build === 'ox' ? 1.5 : 1, SN = rot(-2.6 * w, 4), SF = rot(3.4 * w, 4), arm = ARM * (L.arm || 1);
        const q = { ...p, a, SN, SF, FH: clampTo(SN, p.FH, arm), len: Math.hypot(p.N[0] - p.H[0], p.N[1] - p.H[1]) };
        if (L.two && !p.lying && !p.empty) q.BH = add(q.FH, dir(p.wa), L.two);
        q.BH = clampTo(SF, q.BH, arm);
        const bend = p.lying ? [0, -1] : [-0.5, 1];
        q.FE = joint(SN, q.FH, arm, bend); q.BE = joint(SF, q.BH, arm, bend);
        const HN = [p.H[0] - 1.6 * w, p.H[1]], HF = [p.H[0] + 1.8 * w, p.H[1]], knee = p.lying ? [0, -1] : [1, -0.2];
        q.HN = HN; q.HF = HF; q.FK = joint(HN, p.FF, LEG, knee); q.BK = joint(HF, p.BF, LEG, knee);
        return q;
    }
    const inBody = (x, q, fn) => at(x, q.H, q.a, () => fn(q.len));

    function leg(x, L, hip, kn, ft, far) {
        const dim = c => far ? shade(c, 0.76) : c, w = L.build === 'ox' ? 1.35 : L.build === 'lean' ? 0.85 : 1;
        const up = Math.max(-0.5, Math.min(0.9, Math.atan2(ft[1] - kn[1], ft[0] - kn[0]) - Math.PI / 2)) * -0.0 + (ft[1] < -1 ? 0.35 : 0);
        if (L.legs === 'hoof') { // a goat's leg, shaggy above and thin below
            const hock = add(ft, [-4.4, -8.6]); kn = joint(hip, hock, LEG * 0.72, [1, -0.1]);
            limb(x, [hip, kn, hock, ft], [9.4 * w, 7.6 * w, 4.6 * w, 4 * w], dim(L.fur), 1);
            for (const [a, b] of [[0.35, 0], [0.7, 1]]) { const m = lerp(hip, kn, a); curve(x, `M${m[0] - 2} ${m[1]}q-1 3 ${1 + b} 4`, 0.8, 'rgba(20,6,6,0.5)'); }
            solid(x, P(`M${ft[0] - 3} ${ft[1] - 4}L${ft[0] + 2.4} ${ft[1] - 4}L${ft[0] + 5.4} ${ft[1]}L${ft[0] - 3.4} ${ft[1]}Z`), dim('#3a2a30'), 1, 0.8); return;
        }
        if (L.legs === 'bone') {
            limb(x, [hip, kn], [3.4, 3], dim(L.bone), 0.9); limb(x, [kn, add(ft, [-0.6, -2])], [3, 2.6], dim(L.bone), 0.9); solid(x, ovalPath(kn[0], kn[1], 2.7, 2.6), dim(L.bone), 0.9, 0.7);
            at(x, ft, up, () => solid(x, P('M-3 -3Q1 -4.4 3 -2.8L8.4 -1.6L8.4 0L-3 0Z'), dim(L.bone), 0.9, 0.7)); return;
        }
        const c = L.legs === 'plate' ? '#aebcd0' : L.legs === 'bare' ? L.skin : L.hose || '#5a4a6a';
        limb(x, [hip, kn, ft[1] < -14 ? ft : add(ft, [-0.6, -3])], [7.6 * w, 6.2 * w, 4.6 * w], dim(c), 0.9);
        if (L.legs === 'plate') { solid(x, ovalPath(kn[0] + 0.4, kn[1], 3.3 * w, 3.5 * w), dim(L.trim || STEEL), 0.9, 0.8); }
        else if (L.legs === 'boots') limb(x, [lerp(kn, ft, 0.35), add(ft, [-0.6, -2.6])], [6.4, 5.2], dim(L.boot || '#7a4424'), 0.9);
        const toe = L.legs === 'plate' ? '#9fb0c8' : L.legs === 'bare' ? L.skin : L.boot || '#7a4424';
        at(x, ft, up, () => { solid(x, P('M-3.8 -4.6Q0 -6 2.4 -4Q8.4 -3.2 8.6 0L-3.8 0Z'), dim(toe), 1, 1); if (L.legs === 'bare') for (const a of [6, 4]) paint(x, P(`M${a} -2.4l3.6 2.2l-3 0.4Z`), '#f0dcae', 0.6); });
    }
    function arm(x, L, sh, el, ha, far, hold) {
        const dim = c => far ? shade(c, 0.78) : c, w = L.build === 'ox' ? 1.45 : L.build === 'lean' ? 0.85 : 1, bare = L.sleeve === 'bare';
        if (L.sleeve === 'bone') {
            limb(x, [sh, el], [3.2, 2.8], dim(L.bone), 0.9); limb(x, [el, ha], [2.8, 2.4], dim(L.bone), 0.9); solid(x, ovalPath(el[0], el[1], 2.4, 2.3), dim(L.bone), 0.9, 0.6); solid(x, ovalPath(sh[0], sh[1], 3, 2.8), dim(L.bone), 0.9, 0.7);
            solid(x, ovalPath(ha[0], ha[1], 2.6, 2.5), dim(L.bone), 0.9, 0.7); if (!hold) { const d = Math.atan2(ha[1] - el[1], ha[0] - el[0]); for (const o of [-0.5, 0, 0.5]) limb(x, [ha, add(ha, [Math.cos(d + o), Math.sin(d + o)], 5)], [1.4, 0.9], dim(L.bone), 0.6); } return;
        }
        limb(x, [sh, el, ha], bare ? [7.4 * w, 6 * w, 4.4 * w] : L.sleeve === 'wide' ? [7.4, 7.4, 8] : [6.8 * w, 5.8 * w, 4.8 * w], dim(bare ? L.skin : L.sleeveC || L.c1), 0.9);
        if (L.sleeve === 'plate') { limb(x, [lerp(el, ha, 0.2), lerp(el, ha, 0.86)], [5.8, 5], dim(STEEL), 0.9); solid(x, ovalPath(el[0], el[1], 3, 3), dim(L.trim || STEEL), 0.8, 0.7); }
        if (bare) { const u = lerp(el, ha, 0.7), v = lerp(el, ha, 0.9); limb(x, [u, v], [5.4 * w, 5.2 * w], dim(L.cuff || '#5a3428'), 0.8); }
        const g = L.sleeve === 'plate' ? '#a8b8ce' : L.skin;
        solid(x, ovalPath(ha[0], ha[1], 3.1 * (w > 1 ? 1.2 : 1), 3 * (w > 1 ? 1.2 : 1)), dim(g), 1, 1);
        if (L.claws || (bare && !hold)) { const d = Math.atan2(ha[1] - el[1], ha[0] - el[0]); for (const o of [-0.55, 0, 0.55]) at(x, add(ha, [Math.cos(d + o), Math.sin(d + o)], 2.6), d + o * 0.7, () => paint(x, P('M-0.6 -1.3Q3 -1.4 5.6 1Q2.4 1.2 -0.6 1.3Z'), '#fff0c8', 0.7)); }
    }
    const pauldron = (x, c, L, k = 1) => { solid(x, ovalPath(c[0], c[1], 5.2 * k, 4.7 * k), STEEL, 1.1, 1.4, 0.3, 0.6); curve(x, `M${c[0] - 4 * k} ${c[1] + 2 * k}Q${c[0]} ${c[1] + 5 * k} ${c[0] + 4 * k} ${c[1] + 1.6 * k}`, 1.1, L.trim || GOLD); };

    // cloth hanging from the hips: len 1 reaches the feet
    function skirt(x, L, q, len, col, deco) {
        const ends = [lerp(q.HN, q.FF, len), lerp(q.HF, q.BF, len)], m = lerp(ends[0], ends[1], 0.5), v = sub(m, q.H), l = Math.hypot(v[0], v[1]) || 1, n = [-v[1] / l, v[0] / l];
        const spread = Math.min(17, Math.abs((ends[0][0] - ends[1][0]) * n[0] + (ends[0][1] - ends[1][1]) * n[1]) / 2 + 4.6 + len * 3.4), sway = p => p * -2.5 * q.flow;
        const top = 6.4, c = Math.cos(q.a), s = Math.sin(q.a);
        const A = [q.H[0] + top * c, q.H[1] + top * s - 1.4], B = [q.H[0] - top * c, q.H[1] - top * s - 1.4];
        const E1 = add(m, n, -spread), E2 = add(m, n, spread); E1[0] += sway(0.6); E2[0] += sway(1);
        const R = E1[0] > E2[0] ? [E1, E2] : [E2, E1], low = lerp(E1, E2, 0.5); low[0] += v[0] / l * 2.4; low[1] = Math.min(q.lying ? 0 : -0.4, low[1] + v[1] / l * 2.4);
        const [F, K] = q.lying ? [E1, E2] : R;
        const p = P(`M${B[0]} ${B[1]}L${A[0]} ${A[1]}Q${mix(A[0], F[0], 0.5) + 1} ${mix(A[1], F[1], 0.5) - 1} ${F[0]} ${F[1]}Q${low[0]} ${low[1]} ${K[0]} ${K[1]}Q${mix(B[0], K[0], 0.5) - 1} ${mix(B[1], K[1], 0.5) - 1} ${B[0]} ${B[1]}Z`);
        solid(x, p, col, 1.1, 2, 0.26, 0.26);
        x.save(); x.clip(p);
        for (const t of [0.24, 0.5, 0.76]) { const a = lerp(B, A, t), b = lerp(K, F, t); curve(x, `M${a[0]} ${a[1] + 3}Q${mix(a[0], b[0], 0.5) + 1} ${mix(a[1], b[1], 0.5)} ${b[0]} ${b[1] + 2}`, 1, 'rgba(50,20,40,0.28)'); }
        if (deco) deco(K, F, lerp(K, F, 0.5));
        x.restore(); paint(x, p, null, 1.1);
    }
    const hem = (x, c, w = 2) => (K, F, m) => { curve(x, `M${K[0]} ${K[1] - 1.6}Q${m[0]} ${m[1] + 1.6} ${F[0]} ${F[1] - 1.6}`, w, c); };

    const outline = (L, len) => {
        if (L.build === 'ox') return P(`M-5 ${-len}Q-13 ${-len + 1} -11.6 ${-len + 9}Q-9 -6 -8 1.6L8.4 1.6Q10.6 -5 11.6 ${-len + 9}Q13.4 ${-len + 1} 5 ${-len}Z`);
        const w = L.build === 'lean' ? 0.84 : 1;
        return P(`M${-3.6 * w} ${-len}Q${-9 * w} ${-len + 0.6} ${-8 * w} ${-len + 7}Q${-6.4 * w} -6 ${-6.4 * w} 1.6L${6.4 * w} 1.6Q${7.2 * w} -6 ${8.6 * w} ${-len + 7}Q${9 * w} ${-len + 0.6} ${3.6 * w} ${-len}Z`);
    };
    const belt = (x, L, w = 6.6) => { solid(x, boxPath(-w, -1.8, w * 2, 3.4, 1), L.belt || '#6a3a20', 1, 0.8); solid(x, boxPath(0.4, -2.2, 4, 4.2, 0.8), GOLD, 0.9, 0.6); };
    const TORSO = {
        // a linen or woollen coat embroidered as for a village feast
        tunic(x, L, len) {
            const p = outline(L, len); solid(x, p, L.c1, 1.1, 2.2);
            x.save(); x.clip(p); paint(x, P(`M1.4 ${-len - 1}L6 ${-len - 1}L5.4 3L2 3Z`), L.trim || '#fff0d0', 0.8);
            for (let i = 0; i < 3; i++) flower(x, 3.6, -len + 4 + i * 5, 1.8, i % 2 ? '#3a72cc' : '#e8412e'); leaf(x, -3, -7, 4, 1.4, -0.9, '#fff0d0', 0.5); leaf(x, -3, -7, 4, 1.4, -2.2, '#fff0d0', 0.5); x.restore();
            belt(x, L);
        },
        plate(x, L, len) {
            const p = outline(L, len); solid(x, p, STEEL, 1.1, 2.6, 0.32, 0.65);
            x.save(); x.clip(p); curve(x, `M3.6 ${-len}Q6 -9 3 2`, 1, 'rgba(40,56,90,0.6)'); curve(x, `M-8 -5.6Q1 -3 8 -6M-7 -2.6Q1 0 8 -3`, 0.9, 'rgba(40,56,90,0.5)'); curve(x, `M-5 ${-len + 4}Q-6 -9 -4.6 -7`, 1.5, 'rgba(255,255,255,0.8)');
            curve(x, `M-6 ${-len + 1}Q2 ${-len + 5} 7 ${-len + 1}`, 1.6, L.trim || GOLD); x.restore();
            belt(x, L);
        },
        // plate under a long surcoat
        surcoat(x, L, len) {
            const p = outline(L, len); solid(x, p, L.c1, 1.1, 2.4);
            x.save(); x.clip(p);
            if (L.cross) for (const [w, k] of [[4.6, INK], [3.2, '#d8302a']]) { line(x, [[1.6, -len + 3], [1.6, -3]], w, k); line(x, [[-4, -len + 8], [7, -len + 8]], w, k); }
            else { solid(x, heartPath(1.8, -len + 8.6, 4.6), '#fff6e4', 0.8, 0.8); flower(x, 1.8, -len + 8.8, 2.4, '#3a72cc'); }
            curve(x, `M-6 ${-len + 1}Q2 ${-len + 5} 7 ${-len + 1}`, 1.8, L.trim || GOLD); x.restore(); belt(x, L);
        },
        robe(x, L, len) {
            const p = outline(L, len); solid(x, p, L.c1, 1.1, 2.4);
            x.save(); x.clip(p); curve(x, `M-2 ${-len}Q3 ${-len + 8} 2 2`, 1, 'rgba(50,20,30,0.35)');
            if (L.stole) { paint(x, P(`M-1 ${-len - 1}L3.4 ${-len - 1}L5 3L1 3Z`), L.stole, 0.8); for (const b of [-13, -7]) { line(x, [[1.2, b], [4.2, b]], 0.9, GOLD); line(x, [[2.7, b - 1.6], [2.7, b + 2]], 0.9, GOLD); } } x.restore();
            for (const [w, k] of [[3.2, INK], [1.8, L.rope || '#f0dcae']]) { line(x, [[-6.4, 0], [6.4, 0]], w, k); line(x, [[3.6, 0], [4.6, 9]], w, k); }
        },
        bare(x, L, len) {
            const p = outline(L, len), k = L.build === 'ox' ? 1.35 : 1; solid(x, p, L.skin, 1.1, 2.8, 0.3, 0.34);
            x.save(); x.clip(p); const c = 'rgba(70,10,20,0.45)';
            curve(x, `M${-5 * k} ${-len + 8}Q${-1 * k} ${-len + 11} ${2.6 * k} ${-len + 8}Q${6 * k} ${-len + 11} ${8.6 * k} ${-len + 7}`, 1.1, c); curve(x, `M${2.6 * k} ${-len + 8}Q${3.4 * k} -4 ${2.4 * k} 0`, 0.9, c);
            for (const b of [-6.6, -3.2]) curve(x, `M${-2 * k} ${b}q${2.4 * k} 1.6 ${4.6 * k} 0M${2.8 * k} ${b}q${2 * k} 1.6 ${3.6 * k} -0.4`, 0.9, c);
            if (L.straps) { for (const d of [`M${-8 * k} ${-len + 3}Q0 -9 ${8 * k} -3`]) { curve(x, d, 4, INK); curve(x, d, 2.4, L.straps); } solid(x, ovalPath(1, -9.6, 2.6, 2.6), GOLD, 0.9, 0.8); }
            x.restore(); belt(x, L, L.build === 'ox' ? 8.4 : 6.6);
        },
    };
    function tail(x, L, q) {
        const h = q.H, f = q.flow * 5, y = q.lying ? 0 : 6, d = `M${h[0] - 4} ${h[1] + 1}Q${h[0] - 16} ${h[1] + y + 4} ${h[0] - 20 - f} ${h[1] + y - 6 - f * 0.4}Q${h[0] - 22 - f} ${h[1] + y - 14} ${h[0] - 28 - f} ${h[1] + y - 13 - f}`;
        curve(x, d, 4.4, INK); curve(x, d, 2.6, L.skin); at(x, [h[0] - 28 - f, h[1] + y - 13 - f], -2.6, () => solid(x, P('M-2 -4L8 0L-2 4L0 0Z'), L.skin, 1, 0.8));
    }
    // the lower half of an efreet is a whirl of fire, that of a genie or a ghost one of smoke
    const FIRE = ['#d8381c', '#f8842a', '#ffd860', 'rgba(255,170,40,0.6)'];
    function whirl(x, q, W = FIRE) {
        const h = q.H, t = q.t || 0, w = Math.sin(t / 8 * TAU) * 3, k = q.lying ? 0.5 : 1.04, f = q.flow * 9;
        glow(x, h[0] - f * 0.4, h[1] + 10 * k, 26, W[3], W[3].replace(/[\d.]+\)$/, '0)'));
        for (const [c, s] of [[W[0], 1], [W[1], 0.72], [W[2], 0.42]]) paint(x, P(`M${h[0] - 8 * s} ${h[1]}Q${h[0] - 17 * s + w} ${h[1] + 8 * k} ${h[0] - 9 * s - w - f * 0.5} ${h[1] + 15 * k}Q${h[0] - 6 * s - f} ${h[1] + 20 * k} ${h[0] - 10 * s + w - f * 1.6} ${h[1] + 23 * k}Q${h[0] + 2 * s - f} ${h[1] + 23 * k} ${h[0] + 6 * s - w - f * 0.6} ${h[1] + 16 * k}Q${h[0] + 15 * s + w} ${h[1] + 9 * k} ${h[0] + 8 * s} ${h[1]}Z`), c, s === 1 ? 1.2 : 0);
    }

    function person(x, L, pose, upper) {
        const q = skeleton(L, pose), W = L.wings;
        if (L.body) { L.body(x, L, q); return; }
        if (W) {
            const c = add(q.N, [-3, 5]), up = q.wing;
            if (W.bat) { batwing(x, c[0] + 5, c[1] - 1, up + 0.12, W.L * 0.94, shade(W.bat, 0.7), shade(W.bone, 0.75)); batwing(x, c[0], c[1], up, W.L, W.bat, W.bone); }
            else { feathers(x, c[0] + 5, c[1] - 1, up + 0.14, W.L * 0.94, shade(W.light, 0.86), shade(W.dark, 0.86)); feathers(x, c[0], c[1], up, W.L, W.light, W.dark); }
        }
        if (L.tail) tail(x, L, q);
        if (L.cape) { const f = q.flow * 7, n = q.N, h = q.lying ? -1 : q.H[1] + 14; solid(x, P(`M${n[0] + 3} ${n[1] + 1}Q${n[0] - 10} ${n[1] + 2} ${n[0] - 12 - f} ${h}Q${n[0] - 4 - f * 0.5} ${h + 2} ${q.H[0] + 3} ${h - 1}Z`), L.cape, 1.1, 2); }
        if (L.quiver) at(x, add(q.N, [-6, 5]), q.a - 0.5, () => { for (const a of [-2, 0.4, 2.6]) { line(x, [[a, -2], [a, -11]], 1, '#f0d8a0'); leaf(x, a, -8, 5, 1.6, -Math.PI / 2, a > 1 ? '#fff6e4' : '#e8412e', 0.6); } solid(x, boxPath(-4, -3, 8, 18, 2.4), '#a5642e', 1, 1.2); });
        arm(x, L, q.SF, q.BE, q.BH, true, true);
        if (!upper) {
            if (L.legs === 'fire') whirl(x, q, L.whirl);
            else if (L.gown) { for (const f of [q.BF, q.FF]) solid(x, P(`M${f[0] - 3} ${f[1] - 3}Q${f[0] + 7} ${f[1] - 4} ${f[0] + 7} ${f[1]}L${f[0] - 3} ${f[1]}Z`), f === q.BF ? shade(L.boot || '#7a4424', 0.8) : L.boot || '#7a4424', 1, 0.8); }
            else { leg(x, L, q.HF, q.BK, q.BF, true); leg(x, L, q.HN, q.FK, q.FF, false); }
        }
        if (L.gown) skirt(x, L, q, upper ? 0.5 : 0.93, L.c1, hem(x, L.hemC || GOLD, 2.2)); else if (L.skirt) skirt(x, L, q, upper ? 0.4 : L.skirt, L.skirtC || L.c1, hem(x, L.trim || GOLD));
        inBody(x, q, len => TORSO[L.torso](x, L, len));
        limb(x, [add(q.N, [0, 1]), lerp(q.N, q.HD, 0.55)], [6.4, 6], L.torso === 'bare' ? L.skin : L.neck || L.skin, 0.8);
        at(x, q.HD, q.ha * RAD, () => HEADS[L.head](x, L, MOOD[q.face], q.flow, q.t || 0), HU * (L.headS || 1));
        if (L.collar) inBody(x, q, len => solid(x, P(`M-7 ${-len + 2}Q0 ${-len - 5} 8 ${-len + 2}Q1 ${-len + 6} -7 ${-len + 2}Z`), L.collar, 1, 1));

        if (L.shield) shield(x, L, add(q.BH, [2, 2]), q.a * 0.5 + (q.lying ? 1.2 : 0));
        if (q.arc) { // the sweep of a blade
            const R = L.reach || (L.weapon ? 50 : 33), [a, b] = q.arc.map(v => v * RAD), c = q.SN, out = [], back = [];
            for (let i = 0; i <= 12; i++) { const t = i / 12, d = mix(a, b, t), r = R * (1 - 0.34 * t * t); out.push([c[0] + Math.cos(d) * R, c[1] + Math.sin(d) * R]); back.unshift([c[0] + Math.cos(d) * r, c[1] + Math.sin(d) * r]); }
            x.fillStyle = L.sweep || 'rgba(255,250,225,0.5)'; x.fill(polyPath([...out, ...back]));
        }
        if (L.weapon === 'bow') { if (!q.lying) bow(x, q); }
        else if (L.weapon && !(q.empty && L.weapon !== 'fire')) at(x, q.FH, q.wa * RAD, () => WEAPONS[L.weapon](x, L, q));
        else if (L.weapon && q.lying && L.weapon !== 'fire') at(x, [4, -1.4], 0.03, () => WEAPONS[L.weapon](x, L, { ...q, lash: 0 }));
        if (L.two && !q.empty) solid(x, ovalPath(q.BH[0], q.BH[1], 2.9, 2.8), shade(L.sleeve === 'plate' ? '#a8b8ce' : L.skin, 0.86), 1, 0.8);
        arm(x, L, q.SN, q.FE, q.FH, false, !!L.weapon && !q.empty);
        if (L.pauldron) pauldron(x, q.SN, L, L.build === 'ox' ? 1.3 : 1);
        if (L.spikes) for (const [u, v] of [[-3, -3], [0, -5], [3, -3.6]]) solid(x, P(`M${q.SN[0] + u - 1.6} ${q.SN[1] + v + 1}l1.4 -6l2 5.6Z`), '#f0dcae', 0.8, 0.6);
    }

    // ================================================================================ on four legs
    // A body turned about its middle, and four legs that end where the pose puts the feet.
    function frame4(p, tall, half) {
        const y = p.lying ? -half : -tall - p.rise, a = p.pitch * RAD, c = Math.cos(a), s = Math.sin(a);
        return { y, a, to: (u, v) => [u * c - v * s, y + u * s + v * c] };
    }
    function hindleg(x, h, f, L, ws, col, hoof) {
        const hock = f[1] < -5 ? add(f, [-3, -7]) : add(f, [-3.6, -L * 0.36]), kn = joint(h, hock, L * 0.72, [1, 0.1]);
        limb(x, [h, kn, hock, f], ws, col, 1); hoof(f);
    }
    function foreleg(x, h, f, L, ws, col, hoof) { const kn = joint(h, f, L, [1, -0.1]); limb(x, [h, kn, f], ws, col, 1); hoof(f); }
    const dimmed = (c, far) => far ? shade(c, 0.74) : c;

    function eagle(x, L, p) {
        for (const r of [-2.6, -2.95, -3.35]) leaf(x, -3, -4, 11 + p.flow * 2, 3, r, L.w1, 0.9);
        solid(x, ovalPath(0, 0, 8, 7.4), L.c2, 1.3, 1.8, 0.2, 0.4);
        if (p.jaw > 0.15) solid(x, P(`M5 3L${14 - p.jaw} ${4 + p.jaw * 5}Q9 ${7 + p.jaw * 3} 3 6Z`), '#d8902a', 1, 0.8);
        solid(x, P('M4 -4.6Q15 -5.4 17 3Q17 6 15 7.6Q14.6 3.6 4.6 3.4Z'), '#f6b43a', 1.2, 1.2);
        eye4(x, 2.6, -2, p, '#ffe04a'); line(x, [[-1, -5], [6.4, -3.2]], 1.6, INK);
        if (L.crown) solid(x, P('M-6 -6L-6.4 -13L-2.6 -9.6L0.4 -15L3 -9.6L6.6 -12.4L5.6 -5.6Q0 -8.6 -6 -6Z'), GOLD, 1.1, 1);
    }
    function griffin(x, L, p) {
        const F = frame4(p, 25, 9), S = [[13, 0], [-17, 0], [19, -1], [-11, -1]], leg = i => add(S[i], p.legs[i]);
        const talon = far => f => { for (const [a, b] of [[7, 0], [5, -2], [-4, 0]]) { line(x, [add(f, [0, -2]), add(f, [a, b])], 3.2, INK); line(x, [add(f, [0, -2]), add(f, [a, b])], 1.8, dimmed('#f0a43a', far)); } };
        const paw = far => f => solid(x, P(`M${f[0] - 4} ${f[1]}Q${f[0] - 4} ${f[1] - 5} ${f[0] + 1} ${f[1] - 5}Q${f[0] + 7} ${f[1] - 4} ${f[0] + 7} ${f[1]}Z`), dimmed(L.c1, far), 1, 1);
        const sh = F.to(11, 0), hp = F.to(-13, 0), front = (i, far) => { const f = leg(i), h = add(sh, [far ? 4 : 0, 0]); foreleg(x, h, f, 25, [11, 7, 4], dimmed('#f0a43a', far), talon(far)); limb(x, [h, lerp(h, joint(h, f, 25, [1, -0.1]), 0.9)], [12, 8], dimmed(L.c2, far), 0.9); };
        const hind = (i, far) => hindleg(x, add(hp, [far ? 5 : 0, 0]), leg(i), 26, [14, 9, 5.4, 5], dimmed(L.c1, far), paw(far));
        // the tail
        const t0 = F.to(-20, -4), f = p.flow * 6, d = `M${t0[0]} ${t0[1]}Q${t0[0] - 15} ${t0[1] + 2} ${t0[0] - 16 - f} ${t0[1] - 12}q-1 -7 -7 -8`; curve(x, d, 5, INK); curve(x, d, 3, L.c1);
        for (const r of [2.6, 3.2, 3.8]) leaf(x, t0[0] - 22 - f, t0[1] - 19, 11, 3.4, r, '#8a4a1c', 0.9);
        const w = F.to(4, -8); feathers(x, w[0] + 6, w[1] - 1, p.wing + 0.14, L.wingL * 0.92, shade(L.w1, 0.8), shade(L.w2, 0.8));
        hind(3, true); front(2, true);
        at(x, [0, F.y], F.a, () => {
            solid(x, P('M-21 -3Q-21 -11 -10 -11Q2 -8 12 -12Q21 -9 20 0Q16 9 6 7Q-4 5 -10 8Q-21 9 -21 -3Z'), L.c1, 1.3, 3, 0.28, 0.34);
            for (const [a, b] of [[-14, -6], [-8, -3], [-15, 1], [-3, -5], [-7, 3]]) curve(x, `M${a} ${b}q-3 0.6 -4 2.6`, 0.9, 'rgba(110,56,14,0.55)');
        });
        hind(1, false); front(0, false);
        // neck, breast and the eagle's head
        const nb = F.to(13, -4), na = F.a + p.neck * RAD;
        at(x, nb, na, () => {
            const h = [9 + p.reach, -19];
            limb(x, [[0, 0], [5 + p.reach * 0.6, -10], h], [21, 15, 13], L.c2, 1.1);
            for (let i = 0; i < 11; i++) { const t = i / 10, a = mix(-7, h[0] - 6, t) + (i % 2) * 3.4, b = mix(6, h[1] + 7, t); leaf(x, a + 3, b - 2, 8, 2.8, 1.9 - t * 0.4, i % 2 ? shade(L.c2, 0.88) : L.c2, 0.75); leaf(x, a + 8, b - 1, 8, 2.6, 1.3 - t * 0.3, i % 2 ? L.c2 : shade(L.c2, 0.9), 0.7); }
            at(x, h, -na * 0.6, () => eagle(x, L, p));
        });
        feathers(x, w[0], w[1], p.wing, L.wingL, L.w1, L.w2);
    }
    function eye4(x, a, b, p, c) {
        if (p.face === 'dead') { line(x, [[a - 1.8, b - 1.8], [a + 1.8, b + 1.8]], 1.2, INK); line(x, [[a + 1.8, b - 1.8], [a - 1.8, b + 1.8]], 1.2, INK); return; }
        if (p.face === 'hurt') { line(x, [[a - 2, b - 1.6], [a + 1.4, b], [a - 2, b + 1.6]], 1.2, INK); return; }
        oval(x, a, b, 2.1, 2, c, 0.8); oval(x, a + 0.5, b + 0.1, 0.9, 1.2, INK, 0);
    }

    function hound(x, L, p, over) {
        const many = L.heads === 3, low = Math.min(p.neck, p.lying ? 34 : many ? 3 : 14), F = frame4(p, 20, 8), S = [[15, 0], [-17, 0], [20, -1], [-11, -1]], leg = i => add(S[i], p.legs[i]), t = p.t || 0;
        const paw = far => f => { solid(x, P(`M${f[0] - 3.6} ${f[1]}Q${f[0] - 3} ${f[1] - 4.6} ${f[0] + 1} ${f[1] - 4.6}Q${f[0] + 7} ${f[1] - 4} ${f[0] + 7} ${f[1]}Z`), dimmed(L.c2, far), 1, 0.8); for (const a of [3, 5.6]) paint(x, P(`M${f[0] + a} ${f[1] - 1.4}l3.6 1.4l-3 0.2Z`), '#fff0c8', 0.5); };
        const sh = F.to(13, 1), hp = F.to(-14, 0);
        const front = (i, far) => foreleg(x, add(sh, [far ? 4 : 0, 0]), leg(i), 20.5, [11, 7, 5], dimmed(L.c1, far), paw(far)), hind = (i, far) => hindleg(x, add(hp, [far ? 5 : 0, 0]), leg(i), 22, [12.5, 8, 5, 4.6], dimmed(L.c1, far), paw(far));
        const t0 = F.to(-20, -5), f = p.flow * 6, d = `M${t0[0]} ${t0[1]}q-12 0 ${-15 - f} ${-12 + Math.abs(f) * 0.6}`; curve(x, d, 5.4, INK); curve(x, d, 3.4, L.c1);
        if (L.tame) for (let i = 0; i < 6; i++) leaf(x, t0[0] - 4 - i * 2.4 - f * i / 5, t0[1] - i * 2.2, 11, 3.8, 2.7 + (i % 2) * 0.7, i % 2 ? L.c1 : shade(L.c1, 1.25), 0.9); else flame(x, t0[0] - 15 - f, t0[1] - 12, 4.6, t);
        hind(3, true); front(2, true);
        at(x, [0, F.y], F.a, () => { // fire along the spine
            if (L.tame) for (let i = 0; i < 9; i++) leaf(x, -14 + i * 3.6, -6, 9, 3, -2.5, i % 2 ? L.c2 : shade(L.c2, 1.3), 0.8); else for (let i = 0; i < 7; i++) flame(x, -16 + i * 5, -6.4 - Math.sin(i / 6 * 3) * 1.4, 4.4 + Math.sin(t * 1.1 + i * 2) * 0.7, t + i);
            solid(x, P('M-21 -3Q-20 -10 -11 -9Q2 -7 12 -11Q21 -9 21 0Q18 10 8 8.6Q-2 4 -11 5.6Q-21 6 -21 -3Z'), L.c1, 1.3, 3, 0.32, 0.26);
            for (const a of [-1, 3.4, 7.8]) curve(x, `M${a} -5q2.6 5 0.6 10`, 0.9, 'rgba(30,4,6,0.5)');
            for (const [a, b] of [[-14, -4], [-9, 0], [-16, 1]]) line(x, [[a, b], [a + 3, b + 1.6], [a + 2, b + 4]], 1.1, L.tame ? 'rgba(30,20,20,0.4)' : '#ff9a28');
        });
        hind(1, false); front(0, false);
        const heads = many ? [[-3, -5, -28], [5, 2, 15], [2, 0, -4]] : [[0, 0, 0]], nb = F.to(15, -4);
        heads.forEach(([dx, dy, turn], i) => at(x, add(nb, [dx, dy]), F.a + (low + turn) * RAD, () => {
            const h = [13 + p.reach, -9], far = heads.length > 1 && i === 0, c = dimmed(L.c1, far);
            limb(x, [[0, 0], h], [15, 11], c, 1.1);
            if (L.tame) for (let i = 0; i < 6; i++) leaf(x, 1 + i * 2, 5 - i * 3, 9, 3.4, 2.4, i % 2 ? c : shade(c, 1.25), 0.8);
            else for (const [w, k] of [[5.4, INK], [3.4, '#5a4a5a']]) line(x, [[3.4, -9.4], [9, 1.6]], w, k); if (!L.tame) for (const [a, b] of [[4, -8], [6.2, -4], [8.4, 0]]) solid(x, P(`M${a - 1.4} ${b + 1}l-1 -4.4l4 2.6Z`), '#e6ecf4', 0.7, 0.4);
            at(x, h, -F.a * 0.5, () => {
                const j = p.jaw;
                for (const [a, k] of [[-5, 0.8], [-1, 1]]) solid(x, P(`M${a - 2} -4L${a - 5} -14Q${a + 2} -12 ${a + 4} -5Z`), shade(c, k), 1.1, 1);
                solid(x, P(`M0 3L${17 - j * 2} ${4 + j * 7}Q${17 - j * 2} ${8 + j * 7} ${12 - j * 2} ${8 + j * 6}L0 8Z`), shade(c, 0.84), 1.1, 1);
                if (j > 0.2) { paint(x, P(`M2 2L18 3L${15 - j * 2} ${3.4 + j * 6.6}L3 6Z`), '#8a1220', 0.5); if (!L.tame) glow(x, 13, 5, 9, 'rgba(255,160,40,0.75)', 'rgba(255,90,10,0)'); }
                solid(x, P('M-8 0Q-8 -8 1 -8.4Q7 -8 9 -4Q15 -3 19.4 0Q20.6 3 17 4.4L3 5Q-1 8 -4 6Q-8 5 -8 0Z'), c, 1.3, 1.8, 0.28, 0.28);
                for (const a of [8, 11.4, 14.8]) paint(x, P(`M${a} 3.8l1 3.6l1.3 -3.8Z`), '#fffaf0', 0.6); if (j > 0.3) for (const a of [9, 12]) paint(x, P(`M${a} ${5 + j * 5}l1 -3.4l1.3 3.6Z`), '#fffaf0', 0.6);
                oval(x, 18.6, -0.4, 1.9, 1.5, '#1c1218', 0.8); if (!L.tame) glow(x, 4.4, -3, 5.4, 'rgba(255,220,60,0.8)', 'rgba(255,150,10,0)'); eye4(x, 4.4, -3, p, '#ffe04a'); line(x, [[0.6, -6.2], [7.4, -3.8]], 1.5, INK);
            });
        }));
        if (over && !p.lying) at(x, [0, F.y], F.a, () => { solid(x, P('M-13 -8Q-3 -10 9 -10L8 4Q-2 7 -12 4Z'), L.pad, 1.1, 1.4); curve(x, 'M-11.6 1.6Q-2 4.4 8 1.6', 1.6, L.pad2); over(); });
    }

    function horse(x, L, p, over) {
        const F = frame4(p, 31, 10), S = [[17, 0], [-19, 0], [22, -1], [-14, -1]], leg = i => add(S[i], p.legs[i]);
        const hoof = far => f => { solid(x, P(`M${f[0] - 2.8} ${f[1] - 4.4}L${f[0] + 2.6} ${f[1] - 4.4}L${f[0] + 4.6} ${f[1]}L${f[0] - 3.6} ${f[1]}Z`), dimmed('#4a3a3a', far), 1, 0.7); if (L.sock) limb(x, [add(f, [-0.4, -8]), add(f, [-0.2, -5])], [4.6, 5], dimmed('#fff6ea', far), 0.8); };
        const sh = F.to(15, 2), hp = F.to(-16, 0);
        const front = (i, far) => foreleg(x, add(sh, [far ? 4 : 0, 0]), leg(i), 31.5, [11.5, 6.4, 4], dimmed(L.mc, far), hoof(far)), hind = (i, far) => hindleg(x, add(hp, [far ? 4 : 0, 0]), leg(i), 33, [15, 9, 5.4, 4], dimmed(L.mc, far), hoof(far));
        const t0 = F.to(-22, -6), f = p.flow * 9, W = L.wings, w0 = F.to(5, -8);
        if (W) { feathers(x, w0[0] + 6, w0[1] - 1, p.wing + 0.14, W.L * 0.92, shade(W.light, 0.84), shade(W.dark, 0.84)); feathers(x, w0[0], w0[1], p.wing, W.L, W.light, W.dark); }
        if (L.camel) { curve(x, `M${t0[0]} ${t0[1]}q-7 6 ${-5 - f} 16`, 4, INK); curve(x, `M${t0[0]} ${t0[1]}q-7 6 ${-5 - f} 16`, 2.2, L.mc); leaf(x, t0[0] - 5 - f, t0[1] + 14, 7, 2.4, 1.7, L.mane, 0.8); }
        else for (let i = 0; i < 6; i++) leaf(x, t0[0], t0[1], 27 - i, 4.2, 1.72 + i * 0.13 + f * 0.07, i % 2 ? L.mane : shade(L.mane, 1.25), 0.9);
        hind(3, true); front(2, true);
        if (L.camel) at(x, [0, F.y], F.a, () => solid(x, P('M-20 -6Q-15 -12 -11 -20Q-7 -27 -2 -20Q2 -11 8 -8Z'), L.mc, 1.3, 3, 0.26, 0.34));
        at(x, [0, F.y], F.a, () => solid(x, P('M-23 -3Q-23 -12 -12 -11Q2 -8 13 -12Q22 -9 22 0Q19 11 8 9.4Q-3 7 -11 9Q-23 8 -23 -3Z'), L.mc, 1.3, 3.4, 0.28, 0.34));
        hind(1, false); front(0, false);
        const nb = F.to(16, -5), na = F.a + p.neck * RAD;
        if (L.man) { L.man(x, L, p, nb); return; }
        at(x, nb, na, () => {
            const h = L.camel ? [17 + p.reach, -24] : [13 + p.reach, -21];
            if (!L.camel) for (let i = 0; i < 7; i++) { const t = i / 6; leaf(x, mix(-6, h[0] - 7, t), mix(-3, h[1] - 5, t), 12, 3.8, 2.6 - p.flow * 0.25 + t * 0.2, i % 2 ? L.mane : shade(L.mane, 1.25), 0.9); }
            if (L.camel) limb(x, [[-2, 2], [10 + p.reach * 0.6, -3], [14 + p.reach * 0.8, -13], h], [17, 11.6, 9.6, 9], L.mc, 1.1); else limb(x, [[0, 0], [7 + p.reach * 0.6, -12], h], [20, 13.6, 11], L.mc, 1.1);
            at(x, h, 0.18 - na * 0.4, () => {
                for (const a of [-3, 0.6]) solid(x, P(`M${a - 2} -4L${a - 1} -12Q${a + 4} -9 ${a + 3} -4Z`), L.mc, 1, 1);
                if (p.jaw > 0.3) solid(x, P(`M8 7L16 ${12 + p.jaw * 3}Q13 ${16 + p.jaw * 2} 7 11Z`), shade(L.mc, 0.84), 1, 0.8);
                solid(x, P('M-7 0Q-7 -7 0 -7Q6 -7 9 -1L18 8Q20 13 15 14.4Q10 14 6 9Q-6 9 -7 0Z'), L.mc, 1.3, 2, 0.26, 0.34);
                if (L.chanfron) { solid(x, P('M-2 -7.4Q5 -8 8.6 -2L17 7Q12 6 8 2.6Q3 -1 -2 -7.4Z'), STEEL, 1, 1); solid(x, P('M4 -6L9 -15L8.4 -3.4Z'), GOLD, 0.9, 0.6); }
                if (L.horn) { solid(x, P('M2 -6L16 -27L8 -3.4Z'), L.horn, 1.1, 1); for (const t of [0.25, 0.45, 0.65]) line(x, [[mix(3, 15, t), mix(-7, -26, t)], [mix(7.4, 15.6, t), mix(-4.4, -26, t)]], 0.9, 'rgba(120,70,20,0.7)'); }
                if (L.eye) glow(x, 3, -0.6, 6, L.eye, L.eye.replace(/[\d.]+\)$/, '0)'));
                eye4(x, 3, -0.6, p, L.eye ? '#fff0c0' : '#fffdf6'); oval(x, 15.8, 10, 1, 1.4, INK, 0);
                if (L.c1) for (const d of ['M8.4 -1.6Q8 5 5 9', 'M13 3.6Q11.6 8 10 12', 'M-6.4 2Q4 6 11.6 9']) { curve(x, d, 2.4, INK); curve(x, d, 1.3, L.c1); } if (L.c1) solid(x, ovalPath(7, 6.6, 1.7, 1.7), GOLD, 0.8, 0.5);
                if (L.plume) for (const r of [-1.3, -1.7, -2.1]) leaf(x, -1, -8, 13, 3, r - p.flow * 0.3, L.plume, 0.9);
            });
        });
        if (!L.cloth2) return;
        // the cloth, embroidered like a Sunday table
        at(x, [0, F.y], F.a, () => {
            const s = p.flow * 2.6, cl = P(`M-22 -8Q-12 -13 -3 -10.6Q6 -9.6 14 -12.6Q19 -10 19 -5L${17 - s} 13Q${12 - s} 17 ${8 - s} 13Q${3 - s} 17 ${-2 - s} 13Q${-7 - s} 17 ${-12 - s} 13Q${-17 - s} 17 ${-22 - s} 12Z`);
            solid(x, cl, L.c1, 1.2, 2.6, 0.26, 0.26); x.save(); x.clip(cl);
            curve(x, `M${-23 - s} 9.4Q${-2 - s} 13 ${19 - s} 9.6`, 2.4, L.cloth2); flower(x, -14 - s * 0.4, 1, 5, '#e8412e'); solid(x, heartPath(-1 - s * 0.4, 0.4, 4.6), L.cloth2, 0.9, 0.8); flower(x, 11 - s * 0.4, 1, 5, '#e8412e');
            for (const [a, r] of [[-8, 2.6], [-8, 0.4], [5, 2.6], [5, 0.4]]) leaf(x, a - s * 0.4, 3, 5, 1.8, r, '#7cc850', 0.6); x.restore(); paint(x, cl, null, 1.2);
            if (over && !p.lying) { solid(x, P('M-11 -9.4Q-13 -16 -9 -16.4Q-2 -10.6 5 -14.4Q8 -14 7 -9Q-2 -7 -11 -9.4Z'), '#8a4424', 1.1, 1.2); over(); }
        });
    }
    // the upper body of somebody in the saddle, or of a centaur
    function mounted(L, name, p) {
        const st = L.seat || 'lance', get = n => Poses.get(st, n);
        const up = name.startsWith('idle') ? get(name) : name.startsWith('walk') ? { ...get(st === 'lance' ? 'wind' : 'idle0'), face: 'calm' } : get(name === 'fall' ? 'hurt' : name);
        return { ...up, t: p.t, flow: p.flow };
    }
    function rider(x, L, name, p) {
        const R = L.rider, up = mounted(L, name, p), k = R.s4 || 1;
        (L.mount || horse)(x, L, p, () => {
            x.save(); x.translate(-2, 9.4 + (k - 1) * 22); x.scale(k, k); if (name === 'fall') x.rotate(-0.4);
            person(x, R, up, true);
            const plate = R.legs === 'plate';
            limb(x, [[0, -21], [8, -13], [5, -2]], R.legs === 'bone' ? [4, 3.6, 3] : [8.4, 7, 5], plate ? R.iron || '#aebcd0' : R.legs === 'bone' ? R.bone : R.hose || R.skin, 1);
            if (plate) solid(x, ovalPath(8.4, -13, 3.6, 3.6), R.trim, 0.9, 0.8);
            solid(x, P('M1.6 -4.4Q8 -5 13 -0.4L1.4 0Z'), plate ? R.iron || '#9fb0c8' : R.boot || '#7a4424', 1, 0.8);
            x.restore();
        });
        if (p.lying) { x.save(); x.translate(-10, 1.6); x.scale(k, k); person(x, R, up); x.restore(); }
    }

    // ================================================================================ who is who
    // s: canvas-independent size on the field; box: units left, right and above the feet.
    const man = o => ({ skin: SKIN, hair: '#6a3e20', build: 'man', s: 1.2, box: [44, 62, 82], ...o });
    const knight = o => man({ legs: 'plate', sleeve: 'plate', pauldron: true, ...o });
    const fiend = o => man({ torso: 'bare', sleeve: 'bare', legs: 'hoof', fur: '#84322c', tail: true, eye: '#ffe04a', cheek: 'rgba(90,0,20,0.4)', hair: '#2a1420', belt: '#4a2428', skirt: 0.36, skirtC: '#5a2430', trim: GOLD, ...o });
    const LOOKS = {
        pikeman: knight({ style: 'pike', head: 'kettle', torso: 'tunic', c1: '#3a68c0', sleeve: 'coat', sleeveC: '#3a68c0', pauldron: false, legs: 'boots', hose: '#e8dcc4', weapon: 'spear', shield: '#3a68c0', skirt: 0.44, trim: '#fff0d0', box: [44, 76, 84] }),
        halberdier: knight({ style: 'chop', head: 'sallet', plume: '#e8412e', torso: 'plate', c1: '#2c56b0', weapon: 'halberd', two: 12, skirt: 0.46, skirtC: '#2c56b0', reach: 60, box: [54, 70, 96] }),
        archer: man({ style: 'bow', head: 'cap', hat: '#3c8a3a', torso: 'tunic', c1: '#4a9a42', sleeve: 'coat', sleeveC: '#f6ecd6', legs: 'boots', hose: '#8a5a34', weapon: 'bow', quiver: true, skirt: 0.42, trim: '#f6d23c', shoots: 'arrow' }),
        marksman: man({ style: 'crossbow', head: 'nasal', trim: GOLD, torso: 'surcoat', c1: '#2f62ac', sleeve: 'plate', legs: 'boots', hose: '#c8382e', weapon: 'crossbow', two: 11, quiver: true, pauldron: true, skirt: 0.46, shoots: 'bolt' }),
        griffin: { beast: griffin, s: 1.12, box: [62, 56, 89], c1: '#d8953a', c2: '#fbf4e4', w1: '#d09048', w2: '#8a4e22', wingL: 48 },
        royalgriffin: { beast: griffin, s: 1.2, box: [64, 56, 93], c1: '#eeb43c', c2: '#fffaf0', w1: '#f6d680', w2: '#d8352c', wingL: 52, crown: true },
        swordsman: knight({ style: 'sword', head: 'great', torso: 'surcoat', c1: '#c8342c', weapon: 'sword', shield: '#c8342c', heart: true, skirt: 0.5, box: [45, 65, 87] }),
        crusader: knight({ style: 'sword', head: 'great', plume: '#fff6e4', torso: 'surcoat', c1: '#fbf4e4', weapon: 'sword', shield: '#fbf4e4', cross: true, skirt: 0.56, cape: '#c8302a', s: 1.24, box: [45, 65, 87] }),
        monk: man({ style: 'staff', head: 'monk', hair: '#7a4a26', torso: 'robe', c1: '#9a6838', gown: true, hemC: '#7a4c26', sleeve: 'wide', weapon: 'staff', shoots: 'light', sweep: 'rgba(255,240,170,0.5)', box: [44, 62, 93] }),
        zealot: man({ style: 'staff', head: 'monk', hood: '#fbf4e4', torso: 'robe', c1: '#fbf4e4', stole: '#c8302a', rope: GOLD, gown: true, sleeve: 'wide', weapon: 'staff', glory: true, shoots: 'light', sweep: 'rgba(255,240,170,0.5)', s: 1.24, box: [44, 62, 93] }),
        cavalier: { rides: true, s: 1.12, box: [54, 76, 113], mc: '#a8622e', mane: '#4a2818', c1: '#3a68c0', cloth2: '#fff0d0', sock: true, rider: knight({ head: 'great', plume: '#3a72cc', torso: 'surcoat', c1: '#3a68c0', trim: GOLD, weapon: 'lance', shield: '#3a68c0' }) },
        champion: { rides: true, s: 1.16, box: [54, 76, 113], mc: '#fbf6ec', mane: '#d8c4a0', c1: '#d8342c', cloth2: '#ffe08a', plume: '#d8342c', chanfron: true, rider: knight({ head: 'great', plume: '#f6c42c', torso: 'surcoat', c1: '#d8342c', trim: GOLD, weapon: 'lance', shield: '#d8342c', heart: true, cape: '#e8b030' }) },
        angel: man({ style: 'sword', head: 'angel', skin: '#fbd4b0', hair: '#f6c84a', iris: '#2a62b8', torso: 'robe', c1: '#fdfaf2', rope: GOLD, gown: true, sleeve: 'wide', boot: '#e8b050', weapon: 'sword', wings: { L: 52, light: '#ffffff', dark: '#cfe0f6' }, s: 1.3, box: [62, 66, 100] }),
        archangel: knight({ style: 'sword', head: 'angel', crown: true, skin: '#fbd4b0', hair: '#f6c84a', iris: '#2a62b8', torso: 'surcoat', c1: '#d8342c', trim: GOLD, weapon: 'flamesword', skirt: 0.62, wings: { L: 60, light: '#fff8e0', dark: '#f6c860' }, sweep: 'rgba(255,190,70,0.55)', s: 1.36, box: [70, 74, 108], reach: 60 }),

        imp: fiend({ style: 'thrust', two: 13, head: 'imp', headS: 1.35, build: 'lean', skin: '#e0432e', weapon: 'trident', s: 0.86, skirt: 0, box: [48, 66, 86] }),
        familiar: fiend({ style: 'claws', head: 'imp', headS: 1.35, build: 'lean', skin: '#f0622e', claws: true, wings: { L: 40, bat: '#b02a3a', bone: '#f0843a' }, s: 0.92, skirt: 0, box: [54, 52, 90] }),
        gog: fiend({ style: 'fling', head: 'brute', skin: '#c8683e', weapon: 'fire', straps: '#6a3a28', build: 'ox', s: 1.0, shoots: 'fire', box: [48, 52, 88] }),
        magog: fiend({ style: 'fling', head: 'brute', skin: '#a83a34', weapon: 'fire', straps: '#2c2030', build: 'ox', spikes: true, ring: true, mane: '#2a1420', s: 1.08, shoots: 'fire', box: [48, 52, 90] }),
        hellhound: { beast: hound, s: 1.16, box: [52, 58, 62], c1: '#a83426', c2: '#4a1a1c' },
        cerberus: { beast: hound, s: 1.24, box: [52, 64, 66], c1: '#6e2230', c2: '#341018', heads: 3 },
        demon: fiend({ style: 'claws', head: 'brute', skin: '#d04a34', build: 'ox', claws: true, straps: '#7a4424', s: 1.12 }),
        horneddemon: fiend({ style: 'claws', head: 'brute', big: true, skin: '#a82a38', build: 'ox', claws: true, straps: '#2c2030', spikes: true, ring: true, s: 1.18, box: [44, 60, 88] }),
        pitfiend: fiend({ style: 'whip', head: 'brute', skin: '#a02a4c', hair: '#1c1020', build: 'ox', weapon: 'whip', wings: { L: 41, bat: '#6e1c3c', bone: '#c8486a' }, s: 1.14, box: [62, 92, 102] }),
        pitlord: fiend({ style: 'chop', two: 12, head: 'brute', big: true, skin: '#b8305a', build: 'ox', weapon: 'scythe', spikes: true, wings: { L: 45, bat: '#7a1c44', bone: '#e05a7a' }, s: 1.2, reach: 56, sweep: 'rgba(255,150,90,0.5)', box: [66, 70, 100] }),
        efreeti: fiend({ style: 'fists', head: 'efreet', skin: '#e8582a', hair: '#7a1c14', legs: 'fire', tail: false, skirt: 0, build: 'ox', belt: '#3a72a8', cuff: GOLD, s: 1.2, box: [50, 60, 98] }),
        efreetsultan: fiend({ style: 'fists', head: 'efreet', turban: '#fbf0d8', skin: '#f0762e', hair: '#5a1814', legs: 'fire', tail: false, skirt: 0, build: 'ox', straps: '#2a8a8a', belt: '#2a8a8a', cuff: GOLD, s: 1.28, box: [50, 60, 98] }),
        devil: fiend({ style: 'thrust', two: 13, head: 'devil', skin: '#cc2c2c', fur: '#6a2434', weapon: 'trident', cape: '#2c1a2c', wings: { L: 46, bat: '#4a1428', bone: '#a83040' }, s: 1.28, box: [68, 72, 104] }),
        archdevil: fiend({ style: 'thrust', two: 13, head: 'devil', crown: true, skin: '#e03a24', fur: '#5a1e2a', horn: '#f6c860', weapon: 'trident', cape: '#1c1220', collar: '#f2b832', pauldron: true, straps: '#f2b832', wings: { L: 53, bat: '#7a1420', bone: '#f0843a' }, s: 1.36, box: [76, 76, 110] }),
    };

    // name: a frame of poses.js; t makes fire and flags flicker
    function draw(x, cid, name) {
        const L = LOOKS[cid], four = L.beast || L.rides, p = { ...(four ? Poses.beast(name) : Poses.get(L.style, name)), t: /\d$/.test(name) ? +name.slice(-1) : 3 };
        if (L.beast) L.beast(x, L, { ...p, name }); else if (L.rides) rider(x, L, name, p); else person(x, L, p);
    }
    // what the painters of the other creatures (folk.js, beasts.js) work with
    const kit = { HU, RAD, GOLD, STEEL, SKIN, LINEN, dir, at, MOOD, eyes, mouth, face, nose, ear, whiskers, plume, horns, HEADS, WEAPONS, TORSO, feathers, batwing, whirl, shaft, steel, outline, belt,
        skeleton, inBody, arm, skirt, hem, person, mounted, ride: rider, frame4, hindleg, foreleg, dimmed, eye4, eagle, hound, horse, man, knight, fiend };
    return { LOOKS, draw, flame, orb, kit };
})();
