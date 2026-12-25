// The creatures on two legs from Rampart, Tower, Necropolis, Stronghold and the wilds, on the bodies
// of figures.js: their heads, what they carry, and the few that have a body of their own.
(() => {
    const { INK, TAU, shade, glow, P, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, limb, add, sub, lerp } = Brush;
    const { LOOKS, orb, kit } = Figures;
    const { RAD, GOLD, STEEL, at, eyes, mouth, face, nose, ear, whiskers, plume, HEADS, WEAPONS, TORSO, shaft, steel, outline, belt, inBody, arm, man } = kit;
    const BONE = '#efe4c6', GREEN = 'rgba(20,60,10,0.35)', NONE = 'rgba(0,0,0,0)';
    const clear = c => c.replace(/[\d.]+\)$/, '0)');

    // ================================================================================ heads
    const beard = (x, c, len, w = 12) => {
        solid(x, P(`M${-w} 1Q${-w - 4} ${len * 0.62} ${1 - w * 0.2} ${len}Q3 ${len + 4} 7 ${len - 1}Q${w + 6} ${len * 0.6} ${w + 2} 2Q10 8.6 4.6 7Q-2 9 ${-w} 1Z`), c, 1.6, 2.2, 0.2, 0.3);
        for (const [a, k] of [[-6, 0.5], [0, 0.72], [6, 0.62]]) curve(x, `M${a} ${11}Q${a - 1.6} ${len * 0.6} ${a * 0.5 + 2} ${11 + (len - 13) * k * 1.2}`, 1, shade(c, 0.66));
    };
    const pointed = (x, L, l = 20) => { solid(x, P(`M-8 -3L${-10 - l} -12Q${-9 - l * 0.6} 4 -8 6Z`), L.skin, 1.6, 1.6); paint(x, P(`M-10 -1.6L${-8 - l * 0.8} -9Q${-9 - l * 0.4} 2 -10 3Z`), shade(L.skin, 0.72), 0.5); };
    const crown = (x, y = -12) => { solid(x, P(`M-12 ${y + 3}L-14 ${y - 10}L-7 ${y - 4}L-3 ${y - 14}L1.6 ${y - 5}L7.4 ${y - 13}L9 ${y - 4}L14.6 ${y - 9}L13.4 ${y + 3}Q0 ${y - 2} -12 ${y + 3}Z`), GOLD, 1.6, 1.8); for (const [a, c] of [[-7, '#e23a34'], [0.8, '#3a72cc'], [8, '#e23a34']]) solid(x, ovalPath(a, y - 1, 1.8, 1.9), c, 0.9, 0.6); };
    const hood = (x, c, inside = '#4a3030') => { solid(x, P('M-17 15Q-21 -10 -11 -20Q-5 -27 4 -24Q17 -15 15.4 0L17 15Z'), c, 2, 3); paint(x, P('M-10 15Q-13 -8 -3 -14.6Q8 -18 14 -4L14.6 15Z'), inside, 1.2); };
    const rimOfHood = (x, c) => { for (const [w, k] of [[2.8, INK], [1.5, c]]) curve(x, 'M-11 14Q-13.6 -9 -3 -15.4Q8 -18.6 14.6 -4.6', w, k); };

    Object.assign(HEADS, {
        dwarf(x, L, m, flow) {
            solid(x, ovalPath(-1, -4, 14, 12), L.hair, 1.8, 2); face(x, L); eyes(x, L, m); mouth(x, m, 10, 0.8); beard(x, L.hair, 36 + flow * 2, 13); whiskers(x, shade(L.hair, 1.2)); nose(x, L, 5, 4.4);
            if (L.horned) for (const s of [-1, 1]) solid(x, P(`M${s * 10} -10Q${s * 24} -10 ${s * 24} -27Q${s * 16} -20 ${s * 8} -18Z`), '#f0dcae', 1.6, 1.8);
            solid(x, P('M-14.6 -5Q-14 -24 1 -25Q14.6 -24 15 -5Q0 -9.6 -14.6 -5Z'), STEEL, 1.9, 3, 0.3, 0.6); paint(x, P('M-15 -8.6Q0 -13.6 15 -8.6L15 -4.6Q0 -9.6 -15 -4.6Z'), L.trim, 1.1); for (const a of [-9, -3, 3, 9]) oval(x, a, -9.4 - (9 - Math.abs(a)) * 0.12, 1, 1, INK, 0);
        },
        elf(x, L, m, flow) {
            if (L.hood) solid(x, P(`M-6 -20Q-20 -14 -17 4L${-24 - flow * 6} 26L-4 24Z`), L.hood, 1.7, 2.4);
            solid(x, P(`M-6 -16Q-18 -12 ${-16 - flow * 3} 5Q${-20 - flow * 8} 16 ${-16 - flow * 10} ${27 - flow * 4}Q-10 24 -7 14Z`), L.hair, 1.6, 2); face(x, { ...L, face: 'chin' }); eyes(x, L, m); mouth(x, m, 8.8, 0.7); nose(x, L, 2.6, 2.6);
            solid(x, P('M-10 3Q-14 -10 -5 -16.6Q8 -21 13.4 -7Q7 -7.6 3 -11.6Q-2 -6 -7.6 -5Q-9 -1 -10 3Z'), L.hair, 1.5, 1.8); pointed(x, L, 13);
            if (L.queen) crown(x, -13); else { for (const [w, k] of [[3.4, INK], [1.8, GOLD]]) curve(x, 'M-12 -8Q0 -14 13 -7', w, k); leaf(x, 6, -11, 12, 4, -1.9, '#6cc050', 1); leaf(x, 4, -11, 11, 4, -2.7, '#4a9a40', 1); }
        },
        goblin(x, L, m, flow) {
            face(x, L); pointed(x, L, 22); eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.35, m.open), teeth: true }, 8.4, 1.2, true); solid(x, P('M3 -1Q12 0 16 6.4Q11 9.6 4 7Q1 4 3 -1Z'), shade(L.skin, 1.08), 1.4, 1.3);
            if (L.helm) { solid(x, P('M-13 -7Q-12 -21 1 -22.6Q13 -21 13.6 -7Q0 -11 -13 -7Z'), STEEL, 1.8, 2.6, 0.3, 0.6); solid(x, P('M-1 -22L2 -34L5 -22Z'), '#f0dcae', 1.3, 1); }
            else if (L.goggles) { curve(x, 'M-12 -7Q0 -11 13 -7', 4, INK); curve(x, 'M-12 -7Q0 -11 13 -7', 2.4, '#8a4a26'); for (const a of [-3, 7]) { solid(x, ovalPath(a, -11, 5, 4.6), GOLD, 1.4, 1); oval(x, a, -11, 3, 2.8, '#8fd8f0', 0.8); } }
            else for (const [r, l] of [[-1.2, 13], [-1.6, 17], [-2.1, 15]]) leaf(x, 0, -11, l + flow * 2, 3.6, r - flow * 0.3, L.hair, 1.2);
        },
        wizard(x, L, m, flow) {
            solid(x, P(`M-12 -8Q-19 6 ${-17 - flow * 3} 20L-7 14Z`), L.hair, 1.6, 2); face(x, L); eyes(x, L, m); mouth(x, m, 10, 0.8); beard(x, L.hair, 46 + flow * 2, 11); whiskers(x, L.hair); nose(x, L);
            solid(x, P(`M-15 -9Q-8 -30 ${-8 - flow * 6} -50Q${-14 - flow * 9} -57 ${-19 - flow * 11} -53Q${-10 - flow * 8} -65 ${1 - flow * 4} -54Q10 -30 16 -9Z`), L.hat, 1.9, 3.2); solid(x, P('M-25 -5Q-10 -15 2 -14Q16 -14 26 -5Q12 -7 0 -6.4Q-13 -7 -25 -5Z'), shade(L.hat, 0.9), 1.8, 1.6);
            curve(x, 'M-15 -13Q0 -18.6 16 -12.6', 4, INK); curve(x, 'M-15 -13Q0 -18.6 16 -12.6', 2.4, GOLD); for (const [a, b, r] of [[-4, -27, 4], [5, -23, 2.6], [-6, -41, 2.8]]) paint(x, starPath(a, b, r), '#ffe88a', 0.8);
        },
        skull(x, L, m, flow) {
            if (L.hood) hood(x, L.hood, '#1c1420');
            const c = L.bone, d = m.open; if (L.crown) glow(x, 0, -4, 30, L.glow, clear(L.glow));
            solid(x, P(`M-7 ${9 + d * 3}Q3 ${12 + d * 3} 11 ${8 + d * 3}L10.6 ${15 + d * 5}Q3 ${19 + d * 5} -4 ${15 + d * 5}Z`), shade(c, 0.88), 1.5, 1.4); solid(x, P('M-13 -4Q-14 -19 1 -20Q14.6 -19 14 -3Q14 4 11 6L10 11L-4 11.6L-5.6 7Q-12 5 -13 -4Z'), c, 1.8, 2.8, 0.26, 0.5);
            for (const [a, r] of [[-1.6, 4.4], [8.6, 3.8]]) { solid(x, ovalPath(a, -2, r, 4.6), '#1c1418', 1, 0); if (m.eyes !== 'cross') { glow(x, a + 0.6, -1.6, 6, L.glow, clear(L.glow)); oval(x, a + 0.8, -1.6, 1.4, 1.5, '#fffbe0', 0); } }
            paint(x, P('M4 3.6L6.6 7.6L2.6 7.6Z'), '#1c1418', 0.5); for (const a of [-1.6, 1.2, 4, 6.8]) line(x, [[a, 8.6], [a, 11.4]], 0.9, INK); for (const a of [-0.6, 2.6, 5.8]) line(x, [[a, 11.4 + d * 3.4], [a, 14 + d * 3.8]], 0.9, INK); curve(x, 'M-8 -13q3 2 2 6', 1, 'rgba(90,60,40,0.6)');
            if (L.hood) rimOfHood(x, L.trim);
            if (L.helm) { if (L.plume) plume(x, -2, -21, 26, L.plume, flow); solid(x, P('M-15 5L-15.4 -7Q-14 -24 1 -25Q14.6 -24 15 -6Q4 -11 -7 -6L-9 6Z'), L.helm, 1.8, 2.6, 0.3, 0.55); paint(x, P('M-15 -8Q0 -14 15 -8L15 -5Q0 -10.6 -15 -4.6Z'), L.trim, 1); }
            if (L.crown) crown(x, -14);
        },
        rotten(x, L, m) {
            solid(x, ovalPath(-1, -5, 13.6, 12), L.skin, 1.8, 2.6); face(x, L); ear(x, L); eyes(x, { ...L, brow: shade(L.skin, 0.5) }, m); oval(x, 8.6, -1.6, 4.4, 4.6, null, 1); mouth(x, { ...m, open: Math.max(0.7, m.open), teeth: true }, 8.6, 0.95); nose(x, L, 3, 2.6);
            for (const [r, l] of [[-2.7, 15], [-2.3, 12], [-1.4, 11], [-3.1, 17]]) leaf(x, -5, -13, l, 2.6, r, L.hair, 1); for (const [a, b] of [[-8, 5], [5, -13]]) { line(x, [[a - 3, b], [a + 3, b + 2]], 1.2, '#8a2430'); for (const t of [-1.6, 0.6]) line(x, [[a + t, b - 1.4], [a + t - 0.4, b + 3]], 0.8, INK); }
        },
        vampire(x, L, m) {
            solid(x, P('M-20 24L-19 -2Q-13 8 -8 16L9 20L17 1L19 24Z'), L.cape, 1.8, 2.4); face(x, { ...L, face: 'chin' }); pointed(x, L, 9); eyes(x, L, m); mouth(x, { ...m, open: Math.max(0.3, m.open) }, 9, 0.85); for (const a of [0.6, 6]) paint(x, P(`M${a} 9.4l1 4.6l1.4 -4.4Z`), '#fff', 0.7); nose(x, L, 2.8, 3);
            solid(x, P('M-12 4Q-16 -12 -6 -18Q8 -23 14 -8L13 -5Q9 -12 3.6 -6Q-3 -13 -8 -7Q-10 -2 -12 4Z'), L.hair, 1.5, 2, 0.2, 0.4); if (L.lord) { solid(x, P('M-2 15L7 14.6L3.6 23Z'), L.hair, 1.1, 0.8); oval(x, -10.6, 7, 1.8, 2, '#e23a34', 0.9); }
        },
        // nothing under the hood but two lights
        shadow(x, L, m, flow) {
            solid(x, P(`M-16 16Q${-24 - flow * 8} -8 -12 -20Q${-16 - flow * 6} -30 ${-24 - flow * 9} -30Q-4 -36 8 -24Q18 -14 15 2L17 16Z`), L.c1, 2, 3); solid(x, P('M-8 14Q-12 -9 0 -15Q12 -16 14 -2L13 14Z'), '#141018', 1.2, 0);
            if (m.eyes !== 'cross') for (const a of [0, 8.6]) { glow(x, a, -2, 9, L.glow, clear(L.glow)); solid(x, P(`M${a - 3} -4L${a + 3.4} -1.6L${a - 2} 1Z`), '#fffbe0', 0.5, 0); } if (m.open > 0.6) oval(x, 4.6, 8, 3.4, 4.6, L.glow, 0);
        },
        orc(x, L, m, flow) {
            if (!L.helm) for (let i = 0; i < 5; i++) leaf(x, -3, -14, 21 - i * 2, 5, -1.5 - i * 0.36 - flow * 0.4, i % 2 ? shade(L.hair, 1.3) : L.hair, 1.3);
            solid(x, ovalPath(0, -7, 13.4, 10), L.skin, 1.9, 2.6); face(x, { ...L, face: 'jaw' }); pointed(x, L, 9); eyes(x, { ...L, mean: 0.8 }, m, -1); solid(x, P('M-9 -8Q1 -11 4 -6.4Q8 -11 14.6 -8Q13 -3.6 5 -4.6Q-4 -3.6 -9 -8Z'), shade(L.skin, 0.84), 1.2, 1.1);
            mouth(x, { ...m, open: Math.max(0.3, m.open), teeth: true }, 9.6, 1.05); for (const a of [-2.4, 9.4]) solid(x, P(`M${a} 12.6Q${a - 1.4} 6 ${a + 1} 2Q${a + 3.4} 6 ${a + 3.6} 12Z`), '#fff4d4', 1, 0.9); solid(x, ovalPath(5.4, 4, L.snout || 4.4, L.snout ? 6 : 3.4), shade(L.skin, 1.1), 1.4, 1.2);
            if (L.warpaint) for (const b of [2, 5]) line(x, [[-9, b], [-3.6, b + 1.6]], 1.6, L.warpaint);
            if (L.helm) { for (const s of [-1, 1]) solid(x, P(`M${s * 10} -10Q${s * 24} -10 ${s * 23} -28Q${s * 16} -20 ${s * 8} -19Z`), '#f0dcae', 1.6, 1.8); solid(x, P('M-14 -7Q-13 -23 1 -24Q14 -23 14.4 -7Q0 -12 -14 -7Z'), STEEL, 1.8, 2.6, 0.3, 0.6); paint(x, P('M-14.4 -9.6Q0 -15 14.6 -9.6L14.8 -6Q0 -11 -14.6 -6Z'), L.trim, 1); }
        },
        cyclops(x, L, m) {
            solid(x, ovalPath(0, -8, 14, 11), L.skin, 1.9, 2.8); face(x, { ...L, face: 'jaw' }); ear(x, L);
            if (m.eyes) line(x, m.eyes === 'cross' ? [[0, -9], [9, 0]] : [[-1, -8], [6, -4], [-1, 0]], 2.4, INK); if (m.eyes === 'cross') line(x, [[9, -9], [0, 0]], 2.4, INK); if (!m.eyes) { solid(x, ovalPath(4.6, -4.4, 7, 6.6), '#fffdf4', 1.6, 0.8, 0.12, 0); oval(x, 6, -4, 3.4, 4, '#3a8ac0', 0.8); oval(x, 6.4, -4, 1.7, 2.4, INK, 0); oval(x, 7.4, -5.6, 1.1, 1.1, '#fff', 0); }
            const b = (m.brow || 0) * 2.4; solid(x, P(`M-6 -11Q5 ${-17 + b} 15 -11Q5 ${-11.4 + b} -6 -11Z`), L.hair, 1.3, 1); mouth(x, { ...m, teeth: true }, 10, 1.1, true); solid(x, ovalPath(5.4, 5.4, 4.4, 3.2), shade(L.skin, 1.06), 1.4, 1.2);
            if (L.crown) crown(x, -15); else solid(x, P('M-13 -8Q-15 -22 0 -21Q10 -22 13 -13Q4 -17 -4 -14Q-10 -12 -13 -8Z'), L.hair, 1.4, 1.6);
        },
        giant(x, L, m, flow) {
            solid(x, P(`M-8 -16Q-19 -10 ${-17 - flow * 3} 8L${-19 - flow * 7} 20L-7 16Z`), L.hair, 1.7, 2.2); if (L.titan) glow(x, 0, -4, 34, 'rgba(190,230,255,0.7)', 'rgba(150,200,255,0)');
            face(x, { ...L, face: 'jaw' }); ear(x, L); eyes(x, L, m); mouth(x, m, 10, 0.95); beard(x, L.hair, 30, 13); whiskers(x, shade(L.hair, 1.15)); nose(x, L); solid(x, P('M-12 -2Q-16 -14 -5 -18Q9 -21 13.4 -6Q6 -11 0 -9Q-7 -9 -12 -2Z'), L.hair, 1.5, 1.8);
            if (L.titan) { solid(x, P('M-13 -6Q-13 -22 1 -24Q13 -22 14 -6L10 -8Q2 -13 -9 -8Z'), GOLD, 1.7, 2.4, 0.26, 0.6); for (const k of [1, 0.7]) leaf(x, -8, -14, 27 * k, 7 * k, -2.2 - (1 - k), '#fff', 1.3); solid(x, ovalPath(3, -14, 2.8, 3), '#3a8ae0', 1.1, 0.8); } else { for (const [w, k] of [[4, INK], [2.2, '#a5642e']]) curve(x, 'M-13 -8Q0 -14.6 13.6 -8', w, k); }
        },
        straw(x, L, m) {
            solid(x, ovalPath(-1, -4, 13.6, 11), L.hair, 1.6, 2); face(x, L); ear(x, L); eyes(x, L, m); mouth(x, m, 9.6, 0.8); whiskers(x, L.hair); nose(x, L, 4.4, 3.8);
            solid(x, P('M-12 -8Q-11 -24 1 -24.6Q12 -24 13 -8Z'), '#eec05a', 1.8, 2.4); solid(x, P('M-27 -5Q-12 -13 0 -12Q14 -13 28 -6Q14 -5.4 0 -6Q-14 -5.4 -27 -5Z'), '#f2ca68', 1.8, 1.6); curve(x, 'M-12 -11Q0 -15 13 -11', 3.8, INK); curve(x, 'M-12 -11Q0 -15 13 -11', 2.4, '#d8342c'); for (const [a, b] of [[-7, -19], [0, -21], [6, -18]]) curve(x, `M${a} ${b}q2 3 1 6`, 0.9, 'rgba(140,80,20,0.6)');
        },
        curly(x, L, m) {
            for (const [a, b] of [[-11, 0], [-13, -7], [-9, -13], [-3, -17], [4, -17.6], [10, -14]]) solid(x, ovalPath(a, b, 5.6, 5.2), L.hair, 1.4, 1.6); face(x, L); pointed(x, L, 5); eyes(x, L, m); mouth(x, m, 8.4, 0.9); nose(x, L, 4, 3.6); for (const [a, b] of [[-7, -11], [-1, -12.6], [5, -12], [10.6, -9]]) solid(x, ovalPath(a, b, 4.2, 3.8), L.hair, 1.3, 1.3);
        },
        masked(x, L, m) {
            hood(x, L.hood, '#241c28'); x.save(); x.translate(1.6, 1.4); x.scale(0.86, 0.9); face(x, L); eyes(x, L, m); paint(x, P('M-12 3Q1 -1 13.4 2.6Q14 14 3 19Q-9 15 -12 3Z'), L.mask, 1.5); curve(x, 'M-9 8Q2 6 11 7', 1, 'rgba(0,0,0,0.35)'); x.restore(); rimOfHood(x, L.trim);
        },
        turban(x, L, m, flow) {
            solid(x, P(`M-9 -10L-15 2Q${-22 - flow * 10} 14 ${-19 - flow * 12} ${26 - flow * 5}L-7 14Z`), L.turban, 1.6, 2); face(x, L); ear(x, L); eyes(x, L, m); mouth(x, m, 9.6, 0.8); whiskers(x, L.hair); nose(x, L, 4, 4); solid(x, P('M-2 15Q4 19 9 15L5 24Z'), L.hair, 1.2, 1);
            solid(x, P('M-16 -5Q-19 -20 -5 -25Q10 -27 16 -15Q17 -9 14.6 -5Q0 -10 -16 -5Z'), L.turban, 1.9, 3); for (const d of ['M-15 -8Q-4 -18 11 -23', 'M-16 -14Q-8 -21 2 -25', 'M-8 -8Q6 -14 16 -16']) curve(x, d, 1.1, 'rgba(110,70,50,0.6)'); solid(x, ovalPath(6, -13, 3, 3.6), '#e23a34', 1.2, 1);
        },
    });

    // ================================================================================ clothes and weapons
    TORSO.ribs = (x, L, len) => {
        limb(x, [[0, -len], [0.6, 1]], [3, 3.4], L.bone, 0.9);
        for (let i = 0; i < 4; i++) { const b = -len + 3.6 + i * 3.1, w = 7 - i * 0.7; for (const [k, c] of [[3, INK], [1.7, i % 2 ? shade(L.bone, 0.92) : L.bone]]) curve(x, `M${-w} ${b}Q0 ${b + 4.4} ${w + 0.8} ${b - 0.6}`, k, c); }
        solid(x, P('M-6.6 -2.4Q0 0 6.8 -2.6L5.6 2.6L1 1L-5 2.6Z'), L.bone, 1, 1); if (L.iron) { solid(x, P(`M-8 ${-len + 1}Q1 ${-len + 4} 8.6 ${-len + 1}L8 -8Q1 -4.6 -7.4 -8Z`), L.iron, 1.1, 2, 0.3, 0.5); curve(x, `M-6.6 -9.6Q1 -6.4 7.4 -9.6`, 1.3, L.trim); }
    };
    TORSO.rags = (x, L, len) => { TORSO.bare(x, L, len); const p = outline(L, len); x.save(); x.clip(p); solid(x, P(`M-12 ${-len - 1}L3 ${-len - 1}L-1 ${-len + 7}L4 -9L0 -5L3 3L-12 3Z`), L.c1, 1, 1.6); x.restore(); paint(x, p, null, 1.1); };
    TORSO.coat = (x, L, len) => {
        const p = outline(L, len); solid(x, p, L.c1, 1.1, 2.2, 0.24, 0.3); x.save(); x.clip(p); paint(x, P(`M0 ${-len - 1}L7 ${-len - 1}L3.6 -8Z`), '#fff', 0.8); paint(x, P(`M1 ${-len}L6 ${-len}L3.6 ${-len + 5}Z`), '#d8302a', 0.7); for (const b of [-6.6, -3.6]) oval(x, 3.6, b, 0.8, 0.8, GOLD, 0.5); x.restore();
        for (const [w, k] of [[3.6, INK], [2.2, L.belt || '#d8302a']]) line(x, [[-6.4, 0], [6.6, 0]], w, k);
    };
    TORSO.bodice = (x, L, len) => { const p = outline({ build: 'lean' }, len); solid(x, p, L.skin, 1.1, 2); x.save(); x.clip(p); solid(x, P(`M-9 ${-len + 4}Q2 ${-len + 7} 9 ${-len + 4}L8 -8Q2 -5 -8 -8Z`), L.c2, 1, 1.4); flower(x, 2.4, -len + 8, 2.4, '#e8412e'); curve(x, 'M1.4 -5v2', 0.9, 'rgba(120,50,30,0.6)'); x.restore(); };

    const axehead = (x, a, k = 1) => { steel(x, `M${a} ${-1.4 * k}Q${a + 1} ${-7 * k} ${a - 3 * k} ${-11 * k}Q${a + 8 * k} ${-12 * k} ${a + 9 * k} ${-1 * k}Q${a + 5 * k} ${-3 * k} ${a + 5 * k} ${1.4 * k}Z`); solid(x, boxPath(a - 0.6, -2.2 * k, 6, 4.4 * k, 1), GOLD, 0.9, 0.6); };
    Object.assign(WEAPONS, {
        axe(x) { shaft(x, -9, 26, 2.3, '#9a6434'); axehead(x, 18); at(x, [0, 0], 0, () => { x.scale(1, -1); steel(x, 'M18 -1.4L15 -8L23 -6L23 1Z'); }); },
        bigaxe(x) { shaft(x, -16, 34, 2.4, '#9a6434'); axehead(x, 25, 1.2); x.save(); x.scale(1, -1); axehead(x, 25, 1.2); x.restore(); },
        club(x, L) { solid(x, P('M-5 -1.4L10 -2.4Q22 -7.4 30 -5Q35 0 30 5Q22 7 10 2.4L-5 1.4Z'), '#9a6434', 1.3, 2); for (const [a, b] of [[20, -4], [26, 2], [27, -4], [19, 3]]) { if (L.nails) solid(x, P(`M${a - 1} ${b}l1.4 ${b > 0 ? 6 : -6}l1.6 ${b > 0 ? -6 : 6}Z`), '#dbe6f2', 0.8, 0.4); else oval(x, a, b * 0.6, 1.3, 0.9, 'rgba(70,30,10,0.6)', 0); } },
        spanner(x) { limb(x, [[-5, 0], [16, 0]], [2.6, 2.6], '#8fa2bc', 0.9); steel(x, 'M15 -2Q15 -6 21 -6.4L19 -2L20 2L24 6Q15 7 15 2Z'); },
        ball(x) { orb(x, 3, -3, 4, '#bdf0ff', 'rgba(90,190,255,0.8)'); },
        rock(x) { solid(x, P('M-7 -6Q-4 -15 6 -14Q15 -12 14 -3Q12 5 2 5Q-7 4 -7 -6Z'), '#b0a8b0', 1.4, 3, 0.3, 0.45); curve(x, 'M0 -11q4 3 2 8', 1, 'rgba(50,40,70,0.5)'); },
        stone(x) { solid(x, ovalPath(2, -2, 3.4, 3), '#b0a8b0', 1, 1); },
        lightning(x) { glow(x, 14, 0, 22, 'rgba(150,210,255,0.75)', 'rgba(110,170,255,0)'); for (const [c, w] of [['#3a72cc', 1.1], ['#fffbd0', 0]]) { const k = w ? 1 : 0.5; paint(x, P(`M-12 ${2 * k}L6 ${-6 * k}L6 ${-1 * k}L20 ${-5 * k}L18 ${-0.6 * k}L36 ${-1 * k}L16 ${7 * k}L17 ${2.4 * k}L2 ${7 * k}L4 ${1.6 * k}Z`), w ? '#8cd0ff' : c, w); } },
        fork(x) { shaft(x, -24, 28, 2.2); for (const b of [-5, 0, 5]) { curve(x, `M27 0Q28 ${b} 31 ${b}L43 ${b * 0.9}`, 2.8, INK); curve(x, `M27 0Q28 ${b} 31 ${b}L43 ${b * 0.9}`, 1.4, '#c4d0e0'); } },
        dagger(x) { steel(x, 'M3 -1.8L16 -1.4L21 0L16 1.6L3 1.8Z'); limb(x, [[-4, 0], [2, 0]], [2, 2], '#4a2a30', 0.8); solid(x, boxPath(1.8, -3.6, 2, 7.2, 0.9), GOLD, 0.9, 0.6); },
        scimitar(x) { steel(x, 'M4 -1.6Q18 -1 26 -8Q34 -15 35 -20Q38 -8 28 0Q18 6 4 2.4Z'); limb(x, [[-4, 0], [3, 0]], [2, 2], '#8a3a2a', 0.8); solid(x, boxPath(2.4, -4.6, 2.4, 9.2, 1), GOLD, 1, 0.8); },
        cursed(x, L) { glow(x, 20, 0, 18, L.glow, clear(L.glow)); solid(x, P('M4 -2.6L13 -2.4L15 -5L17 -2.4L30 -2L37 0L30 2L17 2.4L15 5L13 2.4L4 2.6Z'), '#8a8ca4', 1.1, 1.2, 0.3, 0.6); line(x, [[6, 0], [30, 0]], 1, '#fff6d0'); limb(x, [[-4, 0], [3, 0]], [2.2, 2.2], '#2a2030', 0.8); solid(x, P('M2 -7L6 -3L6 3L2 7L3.4 0Z'), '#4a4658', 1, 0.8); },
    });
    // tops of staffs
    const crystal = (c, inner, outer) => (x, p) => { const r = p.spark ? 6 : 3.8; if (p.spark) orb(x, 30, 0, r, inner, outer); else glow(x, 30, 0, 12, outer, clear(outer)); for (const s of [-1, 1]) { curve(x, `M24 0Q28 ${s * 7} 34 ${s * 5}`, 3.2, INK); curve(x, `M24 0Q28 ${s * 7} 34 ${s * 5}`, 1.7, GOLD); } solid(x, P('M25.6 0L30 -4L36 0L30 4Z'), c, 1, 1, 0.2, 0.6); };
    const deathshead = (x, p) => { if (p.spark) orb(x, 31, 0, 6, '#b8ff90', 'rgba(110,240,90,0.8)'); at(x, [31, 0], Math.PI / 2, () => { solid(x, P('M-4 1Q-5 -6 0 -6.4Q5 -6 4 1L2.4 4L-2.4 4Z'), BONE, 1, 1); for (const a of [-1.7, 1.7]) oval(x, a, -1, 1.1, 1.3, INK, 0); }); };

    // ================================================================================ bodies of their own
    const along = (x, a, b, w, c, lw = 1.2, r = 2.4) => { const v = sub(b, a), l = Math.hypot(v[0], v[1]); at(x, a, Math.atan2(v[1], v[0]), () => solid(x, boxPath(-w * 0.24, -w / 2, l + w * 0.48, w, r), c, lw, w * 0.24, 0.3, L_LIGHT)); }, L_LIGHT = 0.42;
    // built of blocks
    function golem(x, L, q) {
        const c = L.c1, far = shade(c, 0.74), R = L.gem ? 0.6 : 2.6;
        const limbOf = (a, b, e, w, k) => { along(x, a, b, w, k, 1.2, R); along(x, b, e, w * 1.12, k, 1.2, R); };
        const fist = (h, k) => solid(x, L.gem ? P(`M${h[0] - 6} ${h[1] - 1}L${h[0] - 2} ${h[1] - 6.4}L${h[0] + 5} ${h[1] - 5}L${h[0] + 7} ${h[1] + 1.4}L${h[0] + 1} ${h[1] + 6.4}L${h[0] - 5} ${h[1] + 4}Z`) : boxPath(h[0] - 6, h[1] - 5.6, 12.6, 11.4, 3.4), k, 1.3, 2, 0.28, L_LIGHT);
        const foot = (f, k) => solid(x, P(`M${f[0] - 6} ${f[1]}L${f[0] - 5} ${f[1] - 7}L${f[0] + 5} ${f[1] - 7}L${f[0] + 9} ${f[1]}Z`), k, 1.2, 1.6, 0.28, L_LIGHT);
        const up = f => add(f, [0, -4]);
        limbOf(add(q.SF, [3, 1]), q.BE, q.BH, 8.4, far); fist(q.BH, far); limbOf(q.HF, q.BK, up(q.BF), 9, far); foot(q.BF, far); limbOf(q.HN, q.FK, up(q.FF), 9.6, c); foot(q.FF, c);
        inBody(x, q, len => {
            solid(x, L.gem ? P(`M-15 ${-len + 2}L-6 ${-len - 5}L7 ${-len - 5}L15 ${-len + 2}L10 -5L6 3L-6 3L-10 -5Z`) : P(`M-15 ${-len}Q-14 ${-len - 5} 0 ${-len - 5}Q14 ${-len - 5} 15 ${-len}L11 -7L8.6 3L-8.6 3L-11 -7Z`), c, 1.5, 3.4, 0.28, L_LIGHT);
            if (L.gem) for (const d of [`M-6 ${-len - 5}L-2 ${-len + 6}L7 ${-len - 5}M-15 ${-len + 2}L-2 ${-len + 6}L15 ${-len + 2}M-2 ${-len + 6}L-6 3M-2 ${-len + 6}L6 3`]) curve(x, d, 0.9, 'rgba(255,255,255,0.75)');
            else { curve(x, `M-13 ${-len + 6}L12 ${-len + 7}M-1 ${-len + 7}L-2 2M-11 -7L10 -6`, 1.1, 'rgba(40,30,50,0.45)'); if (L.rivets) for (const [a, b] of [[-11, -len], [11, -len + 1], [-8.6, -4], [8, -3.4], [-9, -len + 9.4], [9, -len + 10]]) solid(x, ovalPath(a, b, 1.4, 1.4), shade(c, 1.35), 0.8, 0.5); else for (const [a, b] of [[-10, -len + 2], [7, -4]]) { leaf(x, a, b, 6, 2, -0.6, '#6cae48', 0.6); leaf(x, a, b, 5, 2, -2, '#8cc85a', 0.6); } }
            glow(x, 2, -10, 9, L.glow, clear(L.glow)); solid(x, L.gem ? P('M-2 -10L2 -14L6 -10L2 -6Z') : ovalPath(2, -10, 3.4, 3.4), L.core, 1.1, 0.9);
        });
        at(x, add(q.HD, [0, 2.4]), q.ha * RAD, () => {
            solid(x, L.gem ? P('M-7 4L-8 -4L-3 -9L4 -9L9 -3L7.6 5L0 7Z') : P('M-7.4 5.6L-8 -5Q-7 -8.6 0 -8.6Q8 -8.6 8.4 -5L8.4 3L6 6Z'), c, 1.4, 2.4, 0.28, L_LIGHT);
            if (q.face === 'dead') for (const a of [0.4, 5.4]) line(x, [[a - 1.6, -1.6], [a + 1.6, -1.6]], 1.4, INK); else for (const a of [0, 5.4]) { glow(x, a, -1.6, 5, L.glow, clear(L.glow)); solid(x, boxPath(a - 1.7, -3, 3.4, 2.7, 0.5), L.core, 0.9, 0); }
            line(x, [[-0.6, 3.2], [6, 3]], q.face === 'shout' ? 2.6 : 1.3, INK); if (!L.gem) solid(x, P('M-3 -5.4L8.6 -5L8 -3L-3 -3.6Z'), shade(c, 0.86), 0.9, 0.6);
        });
        limbOf(add(q.SN, [-4, 1]), q.FE, q.FH, 9, c); solid(x, L.gem ? P(`M${q.SN[0] - 11} ${q.SN[1]}L${q.SN[0] - 5} ${q.SN[1] - 7}L${q.SN[0] + 3} ${q.SN[1] - 3}L${q.SN[0] - 2} ${q.SN[1] + 6}Z`) : ovalPath(q.SN[0] - 4, q.SN[1], 7, 6.4), shade(c, 1.08), 1.2, 1.8, 0.28, L_LIGHT); fist(q.FH, c);
        if (L.gem) for (const [a, b, r] of [[-9, -34, 3.6], [8, -22, 2.8], [q.FH[0], q.FH[1] - 3, 3]]) { x.fillStyle = '#fff'; x.fill(starPath(a, b, r, 4, 0.25)); }
    }
    // a walking tree: roots for feet, twigs for fingers, the face in the bark
    function dendroid(x, L, q) {
        const c = L.c1, far = shade(c, 0.76), sway = q.flow * 2;
        const twigs = (e, h, k) => { const d = Math.atan2(h[1] - e[1], h[0] - e[0]); for (const o of [-0.7, -0.15, 0.45]) limb(x, [h, add(h, [Math.cos(d + o), Math.sin(d + o)], 9)], [2.6, 1], k, 0.8); for (const o of [-1, 0.9]) leaf(x, h[0], h[1], 8, 2.8, d + o, L.c2, 0.7); };
        const branch = (s, e, h, k) => { limb(x, [s, e, h], [8, 6.4, 4.4], k, 1.1); twigs(e, h, k); leaf(x, e[0], e[1], 9, 3.4, -2.1, L.c2, 0.8); leaf(x, e[0], e[1], 8, 3, -1.2, shade(L.c2, 1.2), 0.8); };
        const root = (h, kn, f, k) => { limb(x, [h, kn, add(f, [0, -3])], [10, 8.4, 6.6], k, 1.1); for (const [a, b] of [[9, 0], [3, 0.4], [-6, 0]]) limb(x, [add(f, [0, -3]), add(f, [a, b - 1])], [4.6, 1.4], k, 0.8); };
        const crownOf = (n, r, w, h, cx, cy, k) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / n); leaf(x, cx + Math.cos(a) * d * w - sway, cy + Math.sin(a) * d * h, r, r * 0.36, a + 0.5, [k, shade(k, 1.18), shade(k, 0.86)][i % 3], 0.8); } };
        const hd = add(q.HD, [-1, 1]);
        solid(x, ovalPath(hd[0] - 3 - sway, hd[1] - 10, 21, 15), shade(L.c2, 0.72), 1.3, 3); crownOf(46, 10, 20, 14, hd[0] - 6 - sway, hd[1] - 10, L.c2);
        branch(add(q.SF, [2, -1]), q.BE, q.BH, far); root(q.HF, q.BK, q.BF, far); root(q.HN, q.FK, q.FF, c);
        const a = q.H, b = hd, v = sub(b, a), l = Math.hypot(v[0], v[1]);
        at(x, a, Math.atan2(v[0], -v[1]), () => {
            solid(x, P(`M-10 4Q-8 ${-l * 0.4} -10 ${-l * 0.7}Q-12 ${-l - 4} -6 ${-l - 11}L-3 ${-l - 6}L1 ${-l - 13}L4 ${-l - 6}L9 ${-l - 9}Q11 ${-l * 0.8} 10 ${-l * 0.6}Q8 ${-l * 0.3} 11 4Q0 7 -10 4Z`), c, 1.5, 3.4, 0.3, 0.26);
            for (const d of [`M-6 2Q-5 ${-l * 0.3} -7 ${-l * 0.6}`, `M-1 4Q1 -8 -2 ${-l * 0.46}`, `M6 2Q4 -7 6 ${-l * 0.44}`]) curve(x, d, 1, 'rgba(30,14,8,0.5)'); oval(x, 1.6, -7, 2.6, 3.4, shade(c, 0.66), 0.9);
            const y = -l + 1, eye = q.face; for (const e of [0, 7]) { if (eye === 'dead' || eye === 'hurt') line(x, [[e - 2, y - 1.6], [e + 2, y + 1]], 1.6, INK); else { glow(x, e, y, 6, 'rgba(255,220,80,0.8)', 'rgba(255,190,40,0)'); solid(x, ovalPath(e, y, 2.1, 2.5), '#ffe878', 1, 0); oval(x, e + 0.5, y + 0.2, 0.8, 1.4, INK, 0); } }
            curve(x, `M-4 ${y - 4.6}L3 ${y - 2.8}M4.6 ${y - 2.8}L10 ${y - 4.8}`, 2, INK); const o = eye === 'shout' ? 5 : eye === 'calm' ? 1.4 : 3; solid(x, P(`M-1.6 ${y + 5}Q4 ${y + 4} 8.6 ${y + 5}Q7 ${y + 6 + o} 3.6 ${y + 6 + o}Q0 ${y + 6 + o} -1.6 ${y + 5}Z`), '#2a1410', 1, 0); solid(x, P(`M3.4 ${y}L6 ${y + 4.4}L2 ${y + 4}Z`), shade(c, 1.15), 0.9, 0.6);
        });
        crownOf(22, 9, 15, 7, hd[0] - 2 - sway, hd[1] - 15, L.c2); if (L.bloom) for (let i = 0; i < 9; i++) { const t = i * 2.4, d = Math.sqrt((i + 0.6) / 9); flower(x, hd[0] - 4 - sway + Math.cos(t) * d * 18, hd[1] - 12 + Math.sin(t) * d * 11, 3.4, L.bloom, '#f6d23c'); }
        branch(add(q.SN, [-3, 0]), q.FE, q.FH, c);
    }
    // a snake from the waist down, with a blade in each of her four hands
    function naga(x, L, q) {
        const h = q.H, f = q.flow * 4, g = Math.sin((q.t || 0) / 8 * TAU) * 1.6, y = v => Math.min(q.lying ? -4 : 99, v), pts = [[h[0], h[1] - 1], [h[0] + 6, y(-13)], [h[0] + 2, -5.6], [h[0] - 13, -5], [h[0] - 25 - f * 0.4, -5.6 + g * 0.3], [h[0] - 36 - f, -8 + g], [h[0] - 43 - f, -15 + g * 2]];
        const calm = q.face === 'calm', sword = (hand, a) => at(x, hand, a + (calm ? 0.75 : 0), () => WEAPONS.scimitar(x), 0.86);
        const more = [[-7, 7, -0.5], [-3, -9, -0.25]].map(([a, b, r]) => { const e = add(q.FE, [a * 0.6, b * 0.7]), d = add(q.FH, [a, b]); return [e, d, q.wa * RAD + r]; });
        if (!q.lying) { const e = calm ? add(q.SF, [-12, -2]) : add(q.BE, [2, -4]), d = calm ? add(q.SF, [-15, -13]) : add(q.BH, [4, -8]); sword(d, calm ? -3 : q.wa * RAD * 0.8 - 0.1); arm(x, L, q.SF, e, d, true, true); }
        arm(x, L, q.SF, q.BE, q.BH, true, true);
        limb(x, pts, [12, 13, 14, 13, 10.4, 7, 2.4], L.c1, 1.2); for (let i = 0; i < 5; i++) { const m = lerp(pts[i], pts[i + 1], 0.5), v = sub(pts[i + 1], pts[i]), l = Math.hypot(v[0], v[1]) || 1, n = [v[1] / l, -v[0] / l], w = [5.4, 6, 6, 5, 3.6][i]; for (const k of [-0.24, 0.24]) { const c = lerp(pts[i], pts[i + 1], 0.5 + k); line(x, [add(c, n, i < 2 ? w * 0.95 : w * -0.1), add(c, n, i < 2 ? w * 0.1 : w * -0.95)], 1.8, L.c2); } leaf(x, m[0], m[1] - 2, 5, 1.8, 2.6, shade(L.c1, 1.3), 0.5); }
        inBody(x, q, len => { TORSO.bodice(x, L, len); solid(x, P('M-8 -3Q1 0 8 -3L7 3Q0 6 -7 3Z'), L.c2, 1, 1.2); });
        limb(x, [add(q.N, [0, 1]), lerp(q.N, q.HD, 0.55)], [5, 4.8], L.skin, 0.8); at(x, q.HD, q.ha * RAD, () => HEADS.elf(x, L, kit.MOOD[q.face], q.flow), kit.HU);
        if (!q.empty) { for (const [e, d, a] of more) { sword(d, a); arm(x, L, q.SN, e, d, false, true); } sword(q.FH, q.wa * RAD); } else if (q.lying) at(x, [6, -1.6], 0, () => WEAPONS.scimitar(x));
        arm(x, L, q.SN, q.FE, q.FH, false, !q.empty);
    }

    // ================================================================================ who is who
    const small = o => man({ build: 'ox', s: 0.92, headS: 1.3, box: [46, 58, 90], ...o });
    const goblin = o => man({ head: 'goblin', headS: 1.35, build: 'lean', skin: '#8cb048', eye: '#ffe04a', cheek: GREEN, hair: '#3a2a1a', torso: 'rags', sleeve: 'bare', legs: 'bare', cuff: '#7a4a26', belt: '#5a3420', s: 0.9, skirt: 0.42, box: [48, 66, 88], ...o });
    const dead = o => man({ head: 'skull', bone: BONE, skin: BONE, neck: BONE, glow: 'rgba(120,240,110,0.8)', torso: 'ribs', sleeve: 'bone', legs: 'bone', ...o });
    const robe = o => man({ torso: 'robe', gown: true, sleeve: 'wide', style: 'staff', weapon: 'staff', rope: GOLD, box: [46, 62, 92], ...o });
    const big = o => man({ build: 'ox', torso: 'bare', sleeve: 'bare', legs: 'bare', ...o });
    const djinn = o => big({ style: 'fists', head: 'efreet', legs: 'fire', skirt: 0, cuff: GOLD, box: [50, 60, 98], ...o });
    const block = o => man({ body: golem, style: 'fists', build: 'ox', s: 1.16, box: [48, 58, 80], ...o });

    Object.assign(LOOKS, {
        dwarf: small({ style: 'hack', two: 10, head: 'dwarf', hair: '#d0642a', trim: '#a5642e', torso: 'tunic', c1: '#a8643a', sleeve: 'coat', sleeveC: '#a8643a', legs: 'boots', hose: '#5a4a3a', weapon: 'axe', skirt: 0.4, reach: 42 }),
        battledwarf: small({ style: 'hack', two: 11, head: 'dwarf', horned: true, hair: '#e8b840', trim: GOLD, torso: 'plate', c1: '#3a7a3e', sleeve: 'plate', pauldron: true, legs: 'plate', weapon: 'bigaxe', skirt: 0.46, skirtC: '#3a7a3e', s: 0.98, reach: 52 }),
        woodelf: man({ style: 'bow', head: 'elf', build: 'lean', skin: '#fbd4b0', hair: '#f0c85a', iris: '#2a7a3a', torso: 'tunic', c1: '#4e9a40', trim: '#f6e6b0', sleeve: 'coat', sleeveC: '#6cb050', legs: 'boots', hose: '#7a6a3a', weapon: 'bow', quiver: true, skirt: 0.44, shoots: 'arrow' }),
        grandelf: man({ style: 'bow', head: 'elf', build: 'lean', skin: '#fbd4b0', hair: '#fbeec0', iris: '#2a7a8a', hood: '#2a7a6a', cape: '#2a7a6a', torso: 'surcoat', c1: '#2f8a72', sleeve: 'coat', sleeveC: '#e8f0dc', legs: 'boots', hose: '#c8b888', weapon: 'bow', quiver: true, skirt: 0.5, s: 1.24, shoots: 'arrow' }),
        dendroidguard: man({ body: dendroid, style: 'fists', c1: '#8a5a36', c2: '#5cae44', s: 1.12, box: [50, 62, 92] }),
        dendroidsoldier: man({ body: dendroid, style: 'fists', c1: '#74462c', c2: '#3e9448', bloom: '#f79ab4', s: 1.2, box: [50, 62, 92] }),

        gremlin: goblin({ style: 'hack', two: 0, skin: '#9cc060', torso: 'tunic', c1: '#b8743a', sleeve: 'bare', legs: 'boots', hose: '#5a6a8a', weapon: 'spanner', goggles: true, s: 0.86, reach: 34 }),
        mastergremlin: goblin({ style: 'fling', skin: '#86b456', torso: 'tunic', c1: '#4a62b0', sleeve: 'bare', legs: 'boots', hose: '#8a5a34', weapon: 'ball', goggles: true, s: 0.92, shoots: 'ball' }),
        stonegargoyle: man({ style: 'claws', head: 'brute', skin: '#a8a4b0', hair: '#5a5664', horn: '#c8c4cc', eye: '#ffc04a', cheek: NONE, torso: 'bare', sleeve: 'bare', legs: 'bare', claws: true, cuff: '#7a7684', belt: '#7a7684', skirt: 0.34, skirtC: '#8a8694', trim: '#c8c4cc', wings: { L: 44, bat: '#8a8696', bone: '#b8b4c0' }, s: 1.02, box: [60, 58, 94] }),
        obsidiangargoyle: man({ style: 'claws', head: 'brute', big: true, skin: '#585468', hair: '#22202c', horn: '#8a86a0', eye: '#ff7a3a', cheek: NONE, torso: 'bare', sleeve: 'bare', legs: 'bare', claws: true, cuff: GOLD, belt: '#2a2634', skirt: 0.34, skirtC: '#38344a', trim: GOLD, wings: { L: 48, bat: '#3a364c', bone: '#7a7694' }, s: 1.08, box: [64, 58, 96] }),
        stonegolem: block({ c1: '#b8ac9c', core: '#ffd860', glow: 'rgba(255,210,80,0.7)' }),
        irongolem: block({ c1: '#8c9ab4', core: '#ff8a3a', glow: 'rgba(255,130,50,0.75)', rivets: true, s: 1.22 }),
        mage: robe({ head: 'wizard', hat: '#6a42b0', hair: '#e6e2ec', c1: '#7448b8', top: crystal('#c89aff', '#e2c4ff', 'rgba(170,110,255,0.8)'), sweep: 'rgba(210,170,255,0.5)', shoots: 'magic', box: [46, 62, 104] }),
        archmage: robe({ head: 'wizard', hat: '#b03070', hair: '#ffffff', c1: '#b83478', stole: '#3a2a6a', cape: '#5a2a7a', top: crystal('#ff9ad8', '#ffd0f0', 'rgba(255,110,210,0.8)'), sweep: 'rgba(255,180,230,0.5)', shoots: 'magic', s: 1.26, box: [48, 62, 104] }),
        genie: djinn({ skin: '#5a92ec', hair: '#1c2a5a', tuft: true, eye: '#fff0a0', cheek: 'rgba(30,40,160,0.4)', aura: 'rgba(120,180,255,0.6)', belt: '#e8b030', whirl: ['#2f5fc4', '#6aa4f4', '#c4e4ff', 'rgba(120,180,255,0.6)'], s: 1.18 }),
        mastergenie: djinn({ skin: '#4a7ae0', hair: '#141c48', turban: '#d8344a', eye: '#fff0a0', cheek: 'rgba(30,40,160,0.4)', aura: 'rgba(130,170,255,0.6)', straps: GOLD, belt: '#d8344a', whirl: ['#3a3fb0', '#7a7cf0', '#d4d0ff', 'rgba(140,140,255,0.6)'], s: 1.26 }),
        naga: man({ body: naga, style: 'sword', build: 'lean', skin: '#f0c094', hair: '#2a1c24', iris: '#2a7a4a', sleeve: 'bare', cuff: GOLD, c1: '#3a9a78', c2: '#f2c64a', weapon: 'scimitar', wide: 32, s: 1.26, box: [62, 64, 88] }),
        nagaqueen: man({ body: naga, style: 'sword', build: 'lean', queen: true, skin: '#f4c89c', hair: '#6a1c2a', iris: '#2a5aaa', sleeve: 'bare', cuff: GOLD, c1: '#3a74c0', c2: '#ffd860', weapon: 'scimitar', wide: 32, s: 1.36, box: [62, 64, 90] }),
        giant: big({ style: 'fists', head: 'giant', hair: '#a5642e', torso: 'tunic', c1: '#6a80c0', trim: '#f0dca0', sleeve: 'bare', legs: 'boots', hose: '#c8b08a', boot: '#7a4424', cuff: '#7a4424', skirt: 0.5, belt: '#7a4424', s: 1.52, box: [46, 58, 80] }),
        titan: big({ style: 'fling', head: 'giant', titan: true, skin: '#c4daf4', hair: '#f4f6ff', iris: '#2a72d8', cheek: 'rgba(110,140,230,0.4)', torso: 'plate', c1: '#fbf4e4', sleeve: 'bare', cuff: GOLD, legs: 'boots', hose: '#c4daf4', boot: GOLD, pauldron: true, skirt: 0.52, skirtC: '#fbf4e4', cape: '#3a62c0', weapon: 'lightning', shoots: 'lightning', s: 1.6, box: [56, 66, 82] }),

        skeleton: dead({ style: 'sword', weapon: 'sword', shield: '#8a6a48', s: 1.12, box: [45, 65, 87] }),
        skeletonwarrior: dead({ style: 'pike', weapon: 'spear', c1: '#6a5a9a', shield: '#5a5880', helm: '#9aa0b8', plume: '#7a4ab0', trim: GOLD, iron: '#8a90a8', skirt: 0.4, skirtC: '#5a4a80', s: 1.18, box: [44, 76, 84] }),
        walkingdead: man({ style: 'claws', head: 'rotten', skin: '#a4be84', hair: '#4a4a3a', iris: '#8a2a2a', cheek: GREEN, torso: 'rags', c1: '#8a6a4a', sleeve: 'bare', cuff: '#8a6a4a', legs: 'boots', hose: '#6a5a50', boot: '#4a3830', skirt: 0.4, s: 1.14 }),
        zombie: man({ style: 'claws', head: 'rotten', build: 'ox', skin: '#8ab49a', hair: '#2a3a3a', iris: '#8a2a2a', cheek: GREEN, torso: 'rags', c1: '#4a4e80', sleeve: 'bare', cuff: '#4a4e80', legs: 'boots', hose: '#4a4258', boot: '#38303a', skirt: 0.4, s: 1.14 }),
        wight: man({ style: 'claws', head: 'shadow', torso: 'robe', c1: '#a8b6d0', rope: '#6a7894', sleeve: 'wide', skin: '#d8e4f0', claws: true, legs: 'fire', glow: 'rgba(120,220,255,0.85)', whirl: ['#7284a8', '#a8b8d4', '#e4eefc', 'rgba(190,220,255,0.5)'], box: [50, 58, 88] }),
        wraith: man({ style: 'chop', two: 12, head: 'shadow', torso: 'robe', c1: '#4a4a6a', rope: '#8a4ab0', sleeve: 'wide', skin: '#c8d0dc', weapon: 'scythe', legs: 'fire', glow: 'rgba(255,80,90,0.85)', whirl: ['#2c2c46', '#565478', '#9a96c0', 'rgba(130,110,200,0.5)'], sweep: 'rgba(190,180,255,0.5)', reach: 54, s: 1.26, box: [56, 66, 92] }),
        vampire: man({ style: 'claws', head: 'vampire', skin: '#ece6f0', cheek: 'rgba(150,110,190,0.3)', hair: '#241c2c', iris: '#d8202a', torso: 'coat', c1: '#3a3448', cape: '#b01c34', sleeve: 'coat', sleeveC: '#3a3448', legs: 'boots', hose: '#38324a', boot: '#241c2c', claws: true, skirt: 0.3, trim: '#b01c34', s: 1.24, box: [52, 58, 82] }),
        vampirelord: man({ style: 'sword', head: 'vampire', lord: true, skin: '#f4eef6', cheek: 'rgba(150,110,190,0.3)', hair: '#e4e0ea', iris: '#d8202a', torso: 'coat', c1: '#5a1a3e', cape: '#d8243c', sleeve: 'coat', sleeveC: '#5a1a3e', legs: 'boots', hose: '#2c2438', boot: '#1c1624', weapon: 'cursed', glow: 'rgba(255,60,80,0.5)', skirt: 0.46, trim: GOLD, sweep: 'rgba(255,140,150,0.5)', s: 1.32, box: [54, 66, 87] }),
        lich: robe({ head: 'skull', bone: BONE, skin: BONE, hood: '#4a3a7a', trim: GOLD, glow: 'rgba(120,240,110,0.85)', c1: '#54428a', hemC: '#8adc70', top: deathshead, sweep: 'rgba(170,255,150,0.5)', shoots: 'death', box: [46, 62, 96] }),
        powerlich: robe({ head: 'skull', bone: '#f6eed8', skin: '#f6eed8', crown: true, glow: 'rgba(130,255,120,0.85)', c1: '#7a2a68', stole: '#2c2040', cape: '#2c2040', hemC: '#a0f080', top: deathshead, sweep: 'rgba(170,255,150,0.5)', shoots: 'death', s: 1.28, box: [46, 62, 96] }),

        goblin: goblin({ style: 'pike', c1: '#a8743a', weapon: 'spear', topknot: '#3a2a1a', box: [48, 76, 88] }),
        hobgoblin: goblin({ style: 'pike', skin: '#b8b04a', c1: '#c0502c', weapon: 'spear', helm: true, shield: '#8a5a34', s: 0.96, box: [48, 76, 88] }),
        orc: big({ style: 'fling', head: 'orc', skin: '#86aa4c', hair: '#2a1c18', iris: '#8a2a1a', cheek: GREEN, straps: '#7a4424', cuff: '#7a4424', legs: 'boots', hose: '#7a5a3a', boot: '#5a3420', skirt: 0.42, skirtC: '#8a5a34', trim: '#d8b880', weapon: 'axe', shoots: 'axe', s: 1.14, box: [54, 58, 86] }),
        orcchieftain: big({ style: 'fling', head: 'orc', helm: true, warpaint: '#d8302a', skin: '#6e9a40', hair: '#2a1c18', iris: '#8a2a1a', cheek: GREEN, torso: 'plate', cuff: STEEL, pauldron: true, spikes: true, legs: 'boots', hose: '#6a4a3a', boot: '#4a2c20', skirt: 0.46, skirtC: '#b8382a', trim: GOLD, weapon: 'axe', shoots: 'axe', s: 1.2, box: [54, 58, 88] }),
        ogre: big({ style: 'chop', two: 0, head: 'brute', hornless: true, topknot: '#5a3420', skin: '#d0a868', hair: '#5a3420', straps: '#7a4424', cuff: '#7a4424', skirt: 0.46, skirtC: '#8a5a34', trim: '#d8b880', weapon: 'club', nails: true, ring: true, s: 1.36, reach: 48, box: [50, 60, 84] }),
        ogremage: big({ style: 'chop', two: 0, head: 'brute', hornless: true, topknot: '#4a2a7a', skin: '#a8b880', hair: '#3a2a5a', cheek: GREEN, torso: 'surcoat', c1: '#5a48a8', cuff: GOLD, skirt: 0.58, trim: GOLD, weapon: 'club', nails: true, sweep: 'rgba(190,160,255,0.55)', s: 1.42, reach: 48, box: [50, 60, 84] }),
        cyclops: big({ style: 'fling', head: 'cyclops', skin: '#e0a470', hair: '#6a3e20', straps: '#7a4424', cuff: '#7a4424', skirt: 0.46, skirtC: '#a08a5a', trim: '#e8d8a0', weapon: 'rock', shoots: 'rock', s: 1.46, box: [46, 58, 80] }),
        cyclopsking: big({ style: 'fling', head: 'cyclops', crown: true, skin: '#d49460', hair: '#4a2a1a', cape: '#a8283a', straps: GOLD, cuff: GOLD, skirt: 0.5, skirtC: '#b8303a', trim: GOLD, weapon: 'rock', shoots: 'rock', s: 1.56, box: [46, 58, 82] }),

        peasant: man({ style: 'thrust', two: 13, head: 'straw', hair: '#8a5a2c', torso: 'tunic', c1: '#fbf4e4', trim: '#d8342c', sleeve: 'coat', sleeveC: '#fbf4e4', legs: 'boots', hose: '#fbf4e4', boot: '#4a2c20', weapon: 'fork', skirt: 0.4, box: [46, 66, 82] }),
        halfling: man({ style: 'fling', head: 'curly', headS: 1.3, hair: '#a5642e', torso: 'tunic', c1: '#5a9a48', trim: '#f6d23c', sleeve: 'coat', sleeveC: '#fbf0d8', legs: 'bare', weapon: 'stone', skirt: 0.36, shoots: 'stone', s: 0.86, box: [44, 54, 86] }),
        rogue: man({ style: 'sword', head: 'masked', hood: '#4a4258', mask: '#8a2a34', trim: '#8a2a34', iris: '#3a7a3a', torso: 'coat', c1: '#4a4258', belt: '#8a4a26', cape: '#7a2430', sleeve: 'coat', sleeveC: '#4a4258', legs: 'boots', hose: '#5a4a4a', boot: '#3a2a24', weapon: 'dagger', skirt: 0.4, reach: 38 }),
        troll: big({ style: 'chop', two: 0, head: 'orc', snout: 5.4, skin: '#8ab49a', hair: '#c8502a', iris: '#8a5a1a', cheek: GREEN, straps: '#6a4a3a', cuff: '#6a4a3a', skirt: 0.46, skirtC: '#7a5a44', trim: '#c8b890', weapon: 'club', s: 1.34, reach: 48, box: [50, 60, 84] }),
        goldgolem: block({ c1: '#f0bc3a', core: '#fff6c0', glow: 'rgba(255,240,150,0.8)', rivets: true, s: 1.24 }),
        diamondgolem: block({ c1: '#a4e2f4', core: '#ffffff', glow: 'rgba(230,255,255,0.9)', gem: true, s: 1.28 }),
        enchanter: robe({ head: 'wizard', hat: '#2a8a9a', hair: '#cfd4d8', c1: '#2f98a8', stole: '#f2c64a', cape: '#1c5a74', top: crystal('#9af4ff', '#dcffff', 'rgba(110,240,255,0.8)'), sweep: 'rgba(170,250,255,0.5)', shoots: 'ice', s: 1.26, box: [48, 62, 104] }),
    });
})();
