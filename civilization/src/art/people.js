// The people of Podravina: faces, the seventeen kinds of units in the colour of their village, and the
// portraits of the ten leaders. Everybody looks to the right and stands on y = 0; a grown man is 40 high.
const People = (() => {
    const { INK, TAU, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, joint } = Brush;
    const { put, two, wheel } = Icons;
    const GOLD = '#f2b832', STEEL = '#b9c6d8', WOOD = '#a8683a', SKIN = '#f6c096', LINEN = '#fbf4e4', RED = '#e23a2e';
    const css = c => '#' + ('000000' + c.toString(16)).slice(-6);

    // ================================================================ faces: the middle at 0, 0, 13 across
    const HATS = {
        dudek(x, H) { put(x, 0, -8, 1, () => { leaf(x, -7, -7, 20, 4.4, -2.05, '#f8f2e2', 1.1); leaf(x, -7, -7, 13, 3.2, -2.55, '#58a848', 1); solid(x, P('M-11.5 0Q-12 -13 -7 -14.5Q0 -11.6 7 -14.5Q12 -13 11.5 0Z'), H.hat, 1.7, 2.4, 0.3, 0.25); paint(x, P('M-11.6 -5.6Q0 -2.6 11.6 -5.6V0H-11.6Z'), H.band || RED, 0.9); solid(x, P('M-19 -2Q0 0 19 -2Q16 4.6 0 4.6Q-16 4.6 -19 -2Z'), H.hat, 1.7, 1.5, 0.3, 0.3); flower(x, -8, -5, 4.4, H.bloom || RED); }, -0.05); },
        straw(x, H) { solid(x, P('M-10 -8Q-9 -20 0 -20Q10 -20 11 -8Z'), '#f2cc5c', 1.6, 2.2); paint(x, P('M-10.4 -11.6Q0 -8.6 11 -11.6V-7.4H-10.4Z'), H.band || RED, 0.9); solid(x, P('M-21 -7Q0 -12 21 -7Q14 -1.6 0 -3Q-14 -1.6 -21 -7Z'), '#f8dc7c', 1.6, 1.5); for (const a of [-13, -6, 6, 13]) line(x, [[a, -7.4], [a * 1.16, -4.6]], 0.6, '#a87a24'); },
        beret(x, H) { solid(x, P('M-14 -6Q-19 -14 -8 -18.6Q8 -22 16 -13Q18 -8 12 -7Q0 -11 -14 -6Z'), H.hat, 1.7, 2.6); two(x, 'M-2 -19Q-1 -22 1 -23', 1.4, H.hat); },
        fisher(x, H) { solid(x, P('M-11 -7Q-11 -19 1 -19.6Q12 -19 12 -7Z'), H.hat, 1.7, 2.4); solid(x, P('M-18 -3Q-12 -10 0 -9.4Q13 -10 19 -3Q8 -6.4 0 -6Q-8 -6.4 -18 -3Z'), shade(H.hat, 0.9), 1.6, 1.4); put(x, 7, -13, 0.34, Icons.D.fish, -0.3); },
        rooster(x, H) { for (const [t, c] of [[-2, '#3a8a5a'], [-2.35, RED], [-2.7, '#f2b832']]) leaf(x, -5, -14, 21, 4.6, t, c, 1.1); solid(x, P('M-13 -6Q-14 -18 0 -19Q13 -18 13.6 -6Q0 -10 -13 -6Z'), H.hat, 1.7, 2.4); paint(x, P('M-13.4 -9Q0 -13 13.6 -9V-5.6Q0 -9.6 -13.4 -5.6Z'), '#f6d890', 1); },
        hard(x, H) { solid(x, P('M-13 -7Q-13 -21 1 -21.4Q14 -21 14 -7Z'), '#f8c42c', 1.7, 2.8, 0.25, 0.5); solid(x, P('M-15 -8Q0 -11 20 -7.4Q20 -4 14 -4.6Q0 -7.4 -15 -5Z'), '#f8c42c', 1.5, 1.2); solid(x, ovalPath(4, -14, 3.6, 3.6), '#fffbe0', 1.3, 1); two(x, 'M-3 -21Q-4 -14 -3.6 -8', 1, '#e8a01c'); },
        crown(x) { solid(x, P('M-12 -7L-15 -21L-7.6 -14.6L-3 -24L2 -14.8L8.6 -23L10.6 -14L16 -18.6L13.6 -7Q0 -11.6 -12 -7Z'), GOLD, 1.6, 2, 0.26, 0.5); for (const [a, c] of [[-7, RED], [1, '#3a72cc'], [8.6, RED]]) solid(x, ovalPath(a, -11.6, 2, 2.1), c, 0.9, 0.6); },
        scarf(x, H) {
            solid(x, P('M-9 10Q-17 13 -20 23L-12 21L-9 27Q-5 18 -6 12Z'), H.hat, 1.5, 1.6); const p = P('M-9 14Q-18.5 6 -16 -7Q-13 -20 1 -19.5Q13 -19 14.6 -7Q6 -12 -1.4 -9Q-8.6 -6 -8.4 2Q-8.4 9 -5 13.6Q-7 16 -9 14Z');
            solid(x, p, H.hat, 1.7, 2.4); x.save(); x.clip(p); for (const [a, b, r] of [[-11, -9, 3.2], [-3, -15, 3.2], [7, -14.4, 2.8], [-13, 2, 2.8], [-9.4, 9, 2.2]]) flower(x, a, b, r, H.band || '#fff6e4'); x.restore(); paint(x, p, null, 1.7);
        },
        skipper(x, H) { solid(x, P('M-14 -8Q-17 -19 0 -20.4Q16 -19 14 -8Q0 -12 -14 -8Z'), H.hat, 1.7, 2.4); paint(x, P('M-13.6 -10Q0 -14.6 14 -10V-5.6Q0 -9.6 -13.6 -5.6Z'), '#22304e', 1); solid(x, P('M3 -7Q12 -8.6 19 -4Q12 -1.6 4 -4Z'), '#1c2236', 1.3, 0.9); solid(x, ovalPath(4, -11, 2.4, 2.4), GOLD, 0.9, 0.6); },
        kettle(x) { solid(x, P('M-12.6 -8Q-12 -22 1 -23Q13 -22 13.4 -8Z'), STEEL, 1.7, 2.8, 0.3, 0.6); solid(x, P('M-21 -4.6Q0 -13 22 -5.4Q8 -5.6 0 -6Q-10 -6 -21 -4.6Z'), shade(STEEL, 0.94), 1.6, 1.3, 0.3, 0.6); },
        helm(x, H) { leaf(x, -2, -20, 26, 5.4, -2.5, H.team, 1.2); leaf(x, -2, -20, 21, 5, -2.9, shade(H.team, 1.25), 1.1); solid(x, P('M-15 8Q-17 -4 -14 -9Q-11 -23 1 -23.6Q14 -22 14.6 -7L12 -5Q0 -9 -6 -4Q-8 3 -9 9Z'), STEEL, 1.7, 2.8, 0.3, 0.6); paint(x, P('M-14 -9Q0 -14 14.6 -9V-5.8Q0 -10.6 -14.4 -5.6Z'), GOLD, 1); },
        great(x, H) { leaf(x, 0, -20, 28, 6, -2.3, H.team, 1.2); leaf(x, 0, -20, 23, 5.6, -2.7, shade(H.team, 1.25), 1.1); solid(x, P('M-14.6 -17Q0 -23 14 -17L15.6 6L11 16Q1 20 -10 16L-14 6Z'), STEEL, 1.8, 3, 0.32, 0.65); paint(x, P('M-14.6 -5H15.2V1H-14.4Z'), GOLD, 1); paint(x, P('M-8 -3.4H14V-0.4H-8Z'), '#1a1220', 0.7); for (const a of [-1, 9]) oval(x, a, -1.9, 1.6, 1, '#fff', 0); for (const [a, b] of [[-6, 6], [-2, 6], [-6, 10], [-2, 10], [8, 6], [8, 10]]) oval(x, a, b, 1, 1, '#33304a', 0); },
        shako(x, H) { two(x, 'M2 -26V-33', 3.4, H.plume || RED); solid(x, P('M-12.6 -7L-14 -26Q0 -29 14 -26L13 -7Q0 -11 -12.6 -7Z'), H.hat, 1.7, 2.6, 0.3, 0.3); paint(x, P('M-12.8 -11Q0 -15 13.2 -11V-7Q0 -11 -12.6 -7Z'), H.team, 0.9); solid(x, ovalPath(3, -19, 4, 4), GOLD, 1.1, 0.9); solid(x, P('M2 -8Q12 -9 18 -4.4Q10 -3 3 -5Z'), '#1c1820', 1.2, 0.7); },
        cap(x, H) { solid(x, P('M-13.6 -6Q-16 -18 0 -19Q14 -18.6 14 -7Q0 -11 -13.6 -6Z'), H.hat, 1.7, 2.4); two(x, 'M-13 -8Q0 -13 13.6 -8.6', 1.6, H.team); solid(x, P('M4 -8Q14 -9 20 -4Q12 -2 5 -4.6Z'), shade(H.hat, 0.8), 1.3, 0.9); },
        band(x, H) { solid(x, P('M-13.4 -2Q-15 -17 0 -18Q14 -18 13.6 -7Q6 -12 0 -9Q-9 -9 -13.4 -2Z'), H.hair, 1.5, 1.8); two(x, 'M-13 -7Q0 -13 13.6 -8', 2.6, H.team); two(x, 'M-13 -7L-20 -3M-13 -7L-19 -9', 2, H.team); },
        mask(x, H) { solid(x, P('M-13.4 -4Q-15 -20 1 -20.4Q15 -20 14.6 -4Q0 -8 -13.4 -4Z'), '#33303c', 1.7, 2.4); paint(x, P('M-12.6 4Q4 1.6 14 4Q13 16 2 17.6Q-10 16 -12.6 4Z'), '#8a2a2a', 1.3); for (const [a, b] of [[-6, 7], [2, 10], [8, 7]]) oval(x, a, b, 1, 1, '#fff', 0); },
    };
    const STACHE = {
        curled: 'M4.6 5.4Q-1 3.6 -5 7.4Q-8 9 -9.6 4.4Q-10 11.5 -3.6 11.4Q2 11 4.6 8.4Q7.6 11 11 10.8Q17 10 16 3.6Q14.4 8 12 6.6Q8.6 3.6 4.6 5.4Z',
        droop: 'M4.6 5Q0 3.4 -6 6.6Q-9 12 -6 17Q-2 14 4.6 9.4Q9 14 13 16.6Q16 11 14 6.4Q9 3.4 4.6 5Z',
        brush: 'M4.6 5.4Q0 3.6 -4 7Q-5 10.6 -2 10.8Q2 11 4.6 9.4Q8 11 11 10.4Q13.6 10 12.6 6.8Q9 3.6 4.6 5.4Z',
    };
    // H: hat, hair, stache, beard, she; mad: brows drawn together, mouth open
    function face(x, H, mad) {
        const skin = H.skin || SKIN, hair = H.hair || '#5a3420';
        if (H.she) solid(x, P('M-10 -10Q-16 4 -10 14L8 15Q15 4 12 -8Z'), hair, 1.5, 2);
        else solid(x, ovalPath(-2, -4, 12.6, 11), hair, 1.5, 1.8);
        solid(x, P(H.fat ? 'M-12 -7Q-15 9 -6 15Q3 20 11 14Q16 6 13.4 -7Q0 -13 -12 -7Z' : 'M-11.4 -7Q-13 6 -6 13Q2.5 18.4 10 12.5Q14.5 4 13 -7Q0 -13 -11.4 -7Z'), skin, 1.7, 2.4, 0.2, 0.4);
        glow(x, -5.4, 6, 5.6, 'rgba(232,62,58,0.6)', 'rgba(232,62,58,0)'); glow(x, 11.4, 5.4, 4.6, 'rgba(232,62,58,0.6)', 'rgba(232,62,58,0)');
        if (!H.she || H.hatKind !== 'scarf') { solid(x, ovalPath(-11.6, 1.6, 2.9, 4), skin, 1.3, 1); }
        [-1, 8.4].forEach((e, i) => { oval(x, e, -1.6, i ? 2.8 : 3.2, 3.8, H.evil ? '#ffe26a' : '#fffdf6', 1.1); oval(x, e + 0.9, -1.2, H.evil ? 1.2 : 1.8, 2.2, H.evil ? '#c81c1c' : H.iris || '#3a2a2a', 0); oval(x, e + 1.5, -2.2, 0.7, 0.7, '#fff', 0); if (H.she) for (const q of [-1, 1]) line(x, [[e + q * 2.6, -4.4], [e + q * 4, -6]], 1, INK); });
        const b = mad || H.evil ? 2 : 0; curve(x, `M-5 ${-6.6 - b * 0.6}Q-1 ${-8.6 + b * 0.6} 2.6 ${-6.8 + b}M6 ${-6.8 + b}Q9 ${-8.6 + b * 0.6} 12 ${-6.6 - b * 0.6}`, H.she ? 1.3 : 2.1, H.stacheColor || hair);
        if (H.beard) solid(x, P('M-11 3Q-13 15 -4 20Q4 24 11 19Q16 12 13 3Q9 8 4.6 7Q-4 9 -11 3Z'), H.stacheColor || hair, 1.4, 2);
        if (mad) { const p = P('M0 9Q4 10.4 8.6 9Q9 16 4 16Q-0.4 15.6 0 9Z'); paint(x, p, '#7a1a1a', 1.1); } else if (H.she) paint(x, P('M-0.6 8.8Q2.4 8.6 4.4 9.4Q6.4 8.6 9.4 8.2Q5 15 -0.6 8.8Z'), '#d8263a', 0.9); else curve(x, 'M0 11.4Q4 13.6 8 10.8', 1.4, INK);
        if (H.stache) solid(x, P(STACHE[H.stache]), H.stacheColor || hair, 1.1, 1, 0.2, 0.25);
        solid(x, H.she ? ovalPath(5.6, 3.8, 2.4, 2.2) : ovalPath(5, 3.2, 4, 3.6), shade(skin, 0.94), 1.2, 1.1, 0.2, 0.45);
        if (H.earring) solid(x, ovalPath(-9.4, 8.6, 1.8, 2), GOLD, 0.8, 0.5);
        if (H.hatKind) HATS[H.hatKind](x, H);
    }

    // ================================================================ weapons: held at 0, 0, pointing right
    const pole = (x, a, b, w = 1.8) => limb(x, [[a, 0], [b, 0]], [w, w], WOOD, 0.8);
    const WEAPONS = {
        axe(x) { pole(x, -4, 14, 2); solid(x, P('M10 -1.4L9 -7Q13.6 -9.6 17.4 -6.4L15 -1.4Z'), STEEL, 1, 1, 0.3, 0.5); },
        hoe(x) { pole(x, -10, 15); solid(x, P('M13.6 -1.4H16.4L17.4 7L12.6 6.4Z'), STEEL, 0.9, 0.8); },
        fork(x) { pole(x, -14, 15); for (const b of [-3.4, 0, 3.4]) two(x, `M15 0Q17 ${b * 1.4} 24 ${b}`, 1.1, STEEL); },
        pike(x, c) { pole(x, -16, 25); solid(x, P('M25 -2.6L34 0L25 2.6Z'), STEEL, 0.9, 0.7, 0.3, 0.5); solid(x, P('M22 0.4Q19 4 21 8L14 7Q16 4 13 0.4Z'), c, 0.9, 0.7); },
        sword(x) { solid(x, P('M2 -1.7H17L20.4 0L17 1.7H2Z'), '#dfe8f2', 0.9, 0.8, 0.3, 0.4); solid(x, boxPath(0.6, -4, 2, 8, 0.8), GOLD, 0.8, 0.4); limb(x, [[-3, 0], [0.6, 0]], [1.8, 1.8], WOOD, 0.6); },
        sabre(x) { solid(x, P('M2 -1.4Q12 -2 20 -7Q14 2.4 2 1.6Z'), '#dfe8f2', 0.9, 0.8, 0.3, 0.4); two(x, 'M0.6 -2.6Q-3 3 2 3.4', 1.1, GOLD); },
        lance(x, c) { pole(x, -12, 27, 2.6); for (let i = 0; i < 6; i++) curve(x, `M${-9 + i * 6} -1.4l3 2.8`, 1.3, i % 2 ? '#fff6e4' : c); solid(x, P('M27 -2.6L36 0L27 2.6Z'), STEEL, 0.9, 0.7); solid(x, P('M24 0L22 8L10 5L12 0Z'), c, 0.9, 0.8); },
        musket(x) { limb(x, [[-10, 2.4], [-3, 0.4]], [4, 2.6], WOOD, 0.8); limb(x, [[-3, 0], [16, 0]], [2.2, 2], WOOD, 0.7); line(x, [[0, -1], [21, -1]], 2.6, INK); line(x, [[0, -1], [21, -1]], 1.3, '#a8b2c4'); solid(x, P('M-2 -3.6L1.6 -1.6L-1 0Z'), STEEL, 0.6, 0.4); },
        rifle(x) { WEAPONS.musket(x); solid(x, P('M20 -2H31L20 0Z'), '#dfe8f2', 0.8, 0.4); line(x, [[5, -3.4], [10, -3.4]], 1.8, INK); },
        spyglass(x) { for (const [a, w, c] of [[0, 4.6, WOOD], [6, 3.8, GOLD], [11, 5, WOOD]]) solid(x, boxPath(a, -w / 2, 5.6, w, 0.8), c, 0.9, 0.7); },
        club(x) { solid(x, P('M-4 -1.2L10 -2.6Q17 -4 17 0Q17 4 10 2.6L-4 1.2Z'), WOOD, 1, 1); for (const [a, b] of [[10, -1.6], [13.6, 1], [14, -1.8]]) oval(x, a, b, 0.7, 0.7, STEEL, 0.4); },
    };
    // ================================================================ bodies
    // How a weapon is carried and how it strikes: [hand x, y, angle in degrees], and how far the far hand is along it
    const HOLD = {
        carry: { rest: [7, -18, -76], hit: [13, -20, 12] }, two: { rest: [6, -19, -66], hit: [11, -20, 4], far: 8 }, pole: { rest: [8, -20, -80], hit: [10, -20, -2], far: 8 },
        aim: { rest: [5, -17, -58], hit: [6, -24, -2], far: 9 }, look: { rest: [8, -28, -8], hit: [8, -30, -14] },
        chop: { rest: [10, -16, -52], hit: [13, -21, 30], far: 7 },
    };
    // o: team, coat, pants, head, weapon, hold, shield, armour, apron, pack; p: step 0-3 or -1, hit
    function person(x, o, p) {
        const st = p.step, wa = st >= 0 ? Math.sin(st / 4 * TAU) : 0, up = st >= 0 ? -Math.abs(Math.cos(st / 4 * TAU)) * 1.4 : 0, lean = p.hit ? 3 : st >= 0 ? 1 : 0;
        const hip = [lean * 0.4, -12 + up], neck = [lean, -27 + up], coat = o.coat || o.team, pants = o.pants || '#5a4a5a', boots = o.boots || '#3a2620';
        const foot = (k, far) => { const f = p.hit ? [far ? -8 : 9, 0] : st >= 0 ? [k * 8, k > 0 ? 0 : -1.6] : [far ? -3.4 : 4, 0]; const h = [hip[0] + (far ? -2 : 2), hip[1]], kn = joint(h, f, 14, [1, 0]); limb(x, [h, kn, [f[0] - 0.4, f[1] - 3]], [6, 5.4, 4.4], far ? shade(pants, 0.8) : pants, 0.9); solid(x, P(`M${f[0] - 3} ${f[1] - 3.6}H${f[0] + 1.4}Q${f[0] + 5.6} ${f[1] - 2.6} ${f[0] + 5.4} ${f[1] + 0.4}H${f[0] - 3}Z`), boots, 0.9, 0.8); };
        const H = HOLD[o.hold || 'carry'], g = p.hit ? H.hit : H.rest, hand = [g[0] + lean, g[1] + up + (st >= 0 ? wa * 0.8 : 0)], ang = g[2] * Math.PI / 180, shF = [neck[0] - 1, neck[1] + 4], shB = [neck[0] + 2, neck[1] + 4];
        const arm = (from, to, far) => { limb(x, [from, joint(from, to, 14, [-0.4, 1]), to], [5.2, 4.8, 4], far ? shade(o.sleeve || coat, 0.82) : o.sleeve || coat, 0.9); solid(x, ovalPath(to[0], to[1], 2.3, 2.2), far ? shade(SKIN, 0.86) : SKIN, 0.8, 0.6); };
        const armed = () => { if (o.weapon) put(x, hand[0], hand[1], o.big || 1, y => WEAPONS[o.weapon](y, o.team), ang); };
        if (o.pack) solid(x, P(`M${neck[0] - 5} ${neck[1] + 3}Q${neck[0] - 14} ${neck[1] + 2} ${neck[0] - 13} ${neck[1] + 12}Q${neck[0] - 8} ${neck[1] + 15} ${neck[0] - 4} ${neck[1] + 12}Z`), o.pack, 1, 1.2);
        if (o.quiver) { put(x, neck[0] - 6, neck[1] + 6, 1, () => { solid(x, boxPath(-2.4, -7, 5, 14, 2), WOOD, 0.9, 0.9); for (const a of [-1.4, 0.4, 2]) leaf(x, a, -7, 5, 1.4, -1.6, '#fff6e4', 0.6); }, -0.35); }
        if (o.cape) solid(x, P(`M${neck[0] - 2} ${neck[1] + 1}Q${neck[0] - 13 - (st >= 0 ? 4 : 0)} ${neck[1] + 12} ${hip[0] - 12 - (st >= 0 ? 5 : 0)} ${hip[1] + 7}L${hip[0]} ${hip[1] + 5}Z`), o.team, 1, 1.4);
        const farHand = H.far ? [hand[0] + Math.cos(ang) * H.far, hand[1] + Math.sin(ang) * H.far] : o.shield ? [neck[0] + 9, neck[1] + 9] : [neck[0] + 7, neck[1] + 13 - wa * 1.4];
        if (o.weapon === 'bow') { farHand[0] = neck[0] + 15; farHand[1] = neck[1] + 6; }
        arm(shB, farHand, true);
        foot(-wa, true); foot(wa, false);
        // the coat, flaring over the hips
        const body = P(`M${neck[0] - 5.6} ${neck[1] + 1}Q${neck[0] - 8} ${neck[1] + 8} ${hip[0] - 6.4} ${hip[1] + (o.long || 1)}Q${hip[0]} ${hip[1] + (o.long || 1) + 2.4} ${hip[0] + 6.8} ${hip[1] + (o.long || 1)}Q${neck[0] + 9} ${neck[1] + 8} ${neck[0] + 5.6} ${neck[1] + 1}Q${neck[0]} ${neck[1] - 1.6} ${neck[0] - 5.6} ${neck[1] + 1}Z`);
        solid(x, body, coat, 1.1, 1.9); x.save(); x.clip(body);
        if (o.vest) { solid(x, P(`M${neck[0] - 9} ${neck[1] - 2}H${neck[0] + 1}L${neck[0] + 2.4} ${hip[1] + 4}H${neck[0] - 12}Z`), o.team, 0.9, 1.2); solid(x, P(`M${neck[0] + 6} ${neck[1] - 2}H${neck[0] + 12}V${hip[1] + 4}H${neck[0] + 6.6}Z`), o.team, 0.8, 0.6); flower(x, neck[0] - 3, neck[1] + 7, 2.6, '#fff6e4', GOLD); }
        if (o.armour) { solid(x, P(`M${neck[0] - 9} ${neck[1]}H${neck[0] + 10}V${hip[1] - 3}Q${hip[0]} ${hip[1]} ${hip[0] - 9} ${hip[1] - 3}Z`), STEEL, 0.9, 1.8, 0.3, 0.6); two(x, `M${neck[0] + 2} ${neck[1]}V${hip[1] - 2}`, 0.6, '#fff'); }
        if (o.straps) for (const s of [-1, 1]) line(x, [[neck[0] - s * 6 + 1, neck[1]], [hip[0] + s * 7 + 1, hip[1]]], 1.7, '#fff6e4');
        if (o.frogs) for (let i = 0; i < 4; i++) line(x, [[neck[0] - 3, neck[1] + 4 + i * 3], [neck[0] + 7, neck[1] + 4 + i * 3]], 1.1, GOLD);
        if (o.apron) solid(x, P(`M${hip[0] - 3} ${hip[1] - 4}H${hip[0] + 9}V${hip[1] + 8}H${hip[0] - 4}Z`), o.apron, 0.8, 0.8);
        paint(x, P(`M${hip[0] - 9} ${hip[1] - 4}Q${hip[0]} ${hip[1] - 1} ${hip[0] + 9} ${hip[1] - 4}V${hip[1] - 1}Q${hip[0]} ${hip[1] + 2} ${hip[0] - 9} ${hip[1] - 1}Z`), o.belt || '#5a3020', 0.7);
        x.restore(); paint(x, body, null, 1.1);
        put(x, neck[0] + 1.4, neck[1] - 5.6, 0.62, y => face(y, { team: o.team, ...o.head }, p.hit));
        if (o.shield) put(x, farHand[0] + 1, farHand[1], 0.62, () => { const s = P('M-9 -12Q0 -15 9 -12V1Q8 11 0 15Q-8 11 -9 1Z'); solid(x, s, o.team, 1.5, 2.4); paint(x, P('M-9 -4H9V0H-9ZM-2 -13H2V14H-2Z'), '#fff6e4', 0); paint(x, s, null, 1.5); solid(x, ovalPath(0, -2, 3, 3), GOLD, 1, 0.8); });
        if (o.weapon === 'bow') {
            const b = farHand, pull = p.hit ? 0 : 7; two(x, `M${b[0] - 5} ${b[1] - 15}Q${b[0] + 6} ${b[1]} ${b[0] - 5} ${b[1] + 15}`, 1.7, WOOD); line(x, [[b[0] - 5, b[1] - 15], [b[0] - 5 - pull, b[1]], [b[0] - 5, b[1] + 15]], 0.6, '#fff');
            if (!p.hit) { line(x, [[b[0] - 5 - pull, b[1]], [b[0] + 8, b[1]]], 1.5, INK); line(x, [[b[0] - 5 - pull, b[1]], [b[0] + 7, b[1]]], 0.7, '#e8c88a'); solid(x, P(`M${b[0] + 6} ${b[1] - 1.8}L${b[0] + 11} ${b[1]}L${b[0] + 6} ${b[1] + 1.8}Z`), STEEL, 0.6, 0.4); }
            arm(shF, [b[0] - 5 - pull, b[1]], false); return;
        }
        armed(); arm(shF, hand, false);
        if (p.hit && o.fires) put(x, hand[0], hand[1], 1, () => { glow(x, o.fires + 5, -1, 12, 'rgba(255,220,100,0.9)', 'rgba(255,160,40,0)'); paint(x, Brush.starPath(o.fires + 4, -1, 6, 7, 0.45), '#ffe26a', 0.8); }, ang);
    }
    // a horse standing on y = 0, its saddle at 0, -21
    function horse(x, c, team, p, plate) {
        const st = p.step, a = st >= 0 ? st / 4 * TAU : 0, mane = shade(c, 0.5);
        const leg = (h, k, far) => { const s = st >= 0 ? Math.sin(a + k) * 6 : p.hit ? (h > 0 ? 6 : -3) : 0, l = st >= 0 ? Math.max(0, Math.cos(a + k)) * 3.4 : p.hit && h > 0 ? 6 : 0; limb(x, [[h, -11], [h + s * 0.5 + (l ? 2 : 0), -6 - l * 0.5], [h + s, -2 - l]], [4.6, 3.4, 2.8], far ? shade(c, 0.76) : c, 0.9); solid(x, boxPath(h + s - 1.9, -2.4 - l, 4.4, 2.6, 0.8), '#2e2024', 0.8, 0.4); };
        two(x, `M-13 -17Q-20 ${-16 - (st >= 0 ? 3 : 0)} -19 -6`, 3, mane);
        leg(-8, 1.2, true); leg(9, 2.6, true);
        solid(x, P('M-13 -18Q-8 -21 0 -19.6Q8 -21 12 -18Q15 -12 10 -9Q0 -6.6 -10 -8.6Q-15 -11 -13 -18Z'), c, 1.1, 2);
        solid(x, P('M6 -15Q9 -26 15 -32L18.6 -35L19 -31Q26 -27 27.6 -22Q27 -19 23.6 -20Q20 -23 18 -23Q16 -14 12 -11Z'), plate ? STEEL : c, 1.1, 1.7); solid(x, P('M8 -21Q8 -31 17 -34Q13 -29 13.6 -26Q9 -23 8 -21Z'), mane, 0.8, 0.7); oval(x, 20, -28, 0.9, 1.1, INK, 0); two(x, 'M22 -21.6Q16 -20 4 -22', 0.7, team);
        solid(x, plate ? P('M-14 -19Q0 -22 12 -19L13 -5L8 -8L4 -4L0 -8L-4 -4L-8 -8L-13 -5Z') : P('M-6 -20.4Q0 -22 6 -20.4L6 -10Q0 -8 -6 -10Z'), team, 1, 1.5); two(x, plate ? 'M-13 -15Q0 -17 12 -15' : 'M-6 -12.4Q0 -10.6 6 -12.4', 0.8, '#fff6e4');
        leg(-10, 0, false); leg(7, 1.6, false);
    }
    function rider(x, o, p, h = {}) {
        const up = p.step >= 0 ? -Math.abs(Math.sin(p.step / 4 * TAU)) * 1.6 : 0;
        x.save(); x.translate(-3, up); horse(x, h.c || '#a8623a', o.team, p, h.plate); x.translate(-1, -20); // only the upper half of the rider
        const g = p.hit ? HOLD.carry.hit : o.weapon === 'lance' ? [7, -8, -38] : [8, -9, -60], hand = [g[0], p.hit ? -10 : g[1]], ang = (p.hit && o.weapon === 'lance' ? 4 : g[2]) * Math.PI / 180;
        limb(x, [[2, -1], [6, 6], [4, 12]], [6, 5, 4], o.pants || '#5a4a5a', 0.9); solid(x, P('M1.6 10H6Q10 11 10 14H1.6Z'), '#2e2024', 0.9, 0.6);
        if (o.cape) solid(x, P(`M-3 -15Q-15 -8 ${p.step >= 0 ? -19 : -14} 4L-3 2Z`), o.team, 1, 1.4);
        const body = P('M-5.6 -15Q-7.6 -6 -5 1Q1 3 6.4 1Q8 -7 5.6 -15Q0 -17 -5.6 -15Z'); solid(x, body, o.coat || o.team, 1.1, 1.8); x.save(); x.clip(body);
        if (o.armour) solid(x, P('M-9 -16H9V-3Q0 0 -9 -3Z'), STEEL, 0.9, 1.7, 0.3, 0.6); if (o.frogs) for (let i = 0; i < 4; i++) line(x, [[-2, -12 + i * 3], [7, -12 + i * 3]], 1.1, GOLD); if (o.vest) solid(x, P('M-9 -17H1V4H-9Z'), o.team, 0.9, 1); x.restore(); paint(x, body, null, 1.1);
        put(x, 1.4, -21, 0.6, y => face(y, { team: o.team, ...o.head }, p.hit));
        put(x, hand[0], hand[1], 1, y => WEAPONS[o.weapon](y, o.team), ang);
        limb(x, [[-1, -12], joint([-1, -12], hand, 13, [-0.3, 1]), hand], [5, 4.6, 3.8], o.sleeve || o.coat || o.team, 0.9); solid(x, ovalPath(hand[0], hand[1], 2.2, 2.1), SKIN, 0.8, 0.6);
        x.restore();
    }
    const crew = (x, a, team, p, hat = 'cap') => put(x, a, 0, 0.78, y => person(y, { team, coat: LINEN, vest: true, pants: '#4a4256', head: { hatKind: hat, hat: '#4a5a3a', stache: 'brush' } }, { step: p.step, hit: false }));
    const boom = (x, a, b, r) => { glow(x, a, b, r * 1.9, 'rgba(255,220,100,0.9)', 'rgba(255,150,40,0)'); paint(x, Brush.starPath(a, b, r, 9, 0.5), '#ffe26a', 1); paint(x, Brush.starPath(a, b, r * 0.55, 7, 0.5), '#ff8a2c', 0); };

    const KIND = {
        settler(x, t, p) {
            const j = p.step >= 0 ? Math.sin(p.step / 4 * TAU) * 0.5 : 0; x.save(); x.translate(-5, j);
            limb(x, [[8, -8], [21, -11]], [2, 2], WOOD, 0.9); solid(x, P('M-17 -15H9L7 -6H-15Z'), WOOD, 1.1, 1.6); line(x, [[-16, -10.6], [8, -10.6]], 0.7, 'rgba(50,24,10,0.7)');
            const p1 = P('M-17 -15Q-19 -33 -4 -33Q11 -33 9 -15Z'); solid(x, p1, LINEN, 1.2, 2.6); for (const a of [-11, -4, 3]) curve(x, `M${a} -15Q${a - 1} -26 ${a * 0.8 - 1} -32`, 0.7, 'rgba(120,90,60,0.6)'); x.save(); x.clip(p1); paint(x, P('M-20 -21Q-4 -24 12 -21V-17Q-4 -20 -20 -17Z'), t, 0.8); x.restore(); flower(x, -4, -26, 4, RED);
            wheel(x, -11, -5, 5); wheel(x, 4, -5, 5); x.restore();
            put(x, 16, 0, 0.8, y => person(y, { team: t, coat: LINEN, vest: true, pants: '#3a4a6a', head: { hatKind: 'dudek', hat: '#2e2a34', stache: 'curled' }, pack: '#c8843c' }, { step: p.step, hit: false }));
        },
        worker: (x, t, p) => person(x, { team: t, coat: LINEN, vest: true, pants: '#4a6a9a', weapon: 'hoe', hold: 'chop', apron: '#d8e4f0', head: { hatKind: 'straw', band: t, stache: 'brush', hair: '#8a5a2c' } }, p),
        scout: (x, t, p) => person(x, { team: t, coat: t, pants: '#6a5a3a', weapon: 'spyglass', hold: 'look', pack: '#c8843c', long: 3, head: { hatKind: 'rooster', hat: '#4a7a3c', hair: '#c8742c' } }, p),
        warrior: (x, t, p) => person(x, { team: t, coat: LINEN, vest: true, pants: '#7a5a3c', weapon: 'axe', hold: 'chop', big: 1.15, head: { hatKind: 'band', hair: '#5a3420', stache: 'droop' } }, p),
        archer: (x, t, p) => person(x, { team: t, coat: '#5a8a44', pants: '#6a4a30', weapon: 'bow', quiver: true, belt: t, head: { hatKind: 'rooster', hat: t, hair: '#8a5a2c' } }, p),
        spearman: (x, t, p) => person(x, { team: t, coat: LINEN, vest: true, pants: '#fbf4e4', weapon: 'fork', hold: 'pole', head: { hatKind: 'dudek', hat: '#2e2a34', band: t, stache: 'curled' } }, p),
        horseman: (x, t, p) => rider(x, { team: t, coat: LINEN, vest: true, weapon: 'axe', head: { hatKind: 'band', hair: '#2e2020', stache: 'droop' } }, p, { c: '#c08048' }),
        swordsman: (x, t, p) => person(x, { team: t, coat: t, armour: true, pants: '#4a4256', weapon: 'sword', big: 1.15, shield: true, head: { hatKind: 'helm', stache: 'brush' } }, p),
        catapult(x, t, p) {
            crew(x, -15, t, p, 'band'); x.save(); x.translate(4, 0); limb(x, [[-14, -8], [15, -8]], [3.6, 3.6], WOOD, 1); limb(x, [[2, -8], [-3, -25]], [3, 2.6], WOOD, 0.9); limb(x, [[-9, -8], [-3, -25]], [3, 2.6], WOOD, 0.9); limb(x, [[-8, -26], [2, -26]], [3, 3], shade(WOOD, 0.8), 0.9);
            put(x, 0, -9, 1, () => { limb(x, [[0, 0], [0, -26]], [3, 2.4], '#c8904c', 0.9); solid(x, P('M-6 -27Q0 -22 6 -27Q5 -32 0 -32Q-5 -32 -6 -27Z'), t, 1, 1); if (!p.hit) solid(x, ovalPath(0, -32, 4.4, 4.2), '#f0903a', 1, 1.1); }, p.hit ? 0.7 : -0.85);
            wheel(x, -10, -5, 5); wheel(x, 11, -5, 5); x.restore();
        },
        pikeman: (x, t, p) => person(x, { team: t, coat: t, armour: true, pants: '#fff0c8', weapon: 'pike', hold: 'pole', head: { hatKind: 'kettle', stache: 'droop' } }, p),
        knight: (x, t, p) => rider(x, { team: t, coat: t, armour: true, sleeve: STEEL, cape: true, pants: STEEL, weapon: 'lance', head: { hatKind: 'great' } }, p, { c: '#e8e0dc', plate: true }),
        musketman: (x, t, p) => person(x, { team: t, coat: t, straps: true, pants: '#fff6e4', weapon: 'musket', hold: 'aim', fires: 21, long: 3, head: { hatKind: 'shako', hat: '#33303c', stache: 'curled', plume: '#fff6e4' } }, p),
        cannon(x, t, p) {
            crew(x, -16, t, p, 'shako'); x.save(); x.translate(p.hit ? 2 : 5, 0); limb(x, [[2, -9], [-14, -1]], [4, 3], t, 1);
            put(x, 2, -13, 1, () => { solid(x, P('M-10 -4.6Q-14 0 -10 4.6L16 3.4V-3.4Z'), '#d8983a', 1.2, 2, 0.32, 0.5); for (const a of [-5, 4, 14.6]) solid(x, boxPath(a, -5, 2.6, 10, 1), '#f2bc4a', 0.9, 0.8); if (p.hit) boom(x, 23, 0, 7); }, -0.14);
            wheel(x, 1, -7, 7, '#c8843c'); x.restore();
        },
        cavalry: (x, t, p) => rider(x, { team: t, coat: t, frogs: true, cape: true, pants: '#3a4a7a', weapon: 'sabre', head: { hatKind: 'shako', hat: '#3a2a2c', stache: 'curled', plume: RED } }, p, { c: '#6a3c28' }),
        rifleman: (x, t, p) => person(x, { team: t, coat: '#7a8a5a', pants: '#5a6448', weapon: 'rifle', hold: 'aim', fires: 31, long: 4, belt: t, pack: '#8a6a44', head: { hatKind: 'cap', hat: '#7a8a5a', stache: 'brush' } }, p),
        artillery(x, t, p) {
            crew(x, -17, t, p); x.save(); x.translate(p.hit ? 1 : 4, 0); limb(x, [[0, -8], [-15, -1]], [3.6, 3], '#5a6448', 1);
            put(x, 3, -15, 1, () => { solid(x, boxPath(-9, -3.6, 14, 7.2, 2), '#6a7458', 1.1, 1.6); solid(x, boxPath(4, -2, 19, 4, 1), '#8a94a0', 1, 1, 0.3, 0.5); solid(x, boxPath(21, -3, 4, 6, 1), '#5a6470', 0.9, 0.8); if (p.hit) boom(x, 31, 0, 8); }, -0.32);
            solid(x, P('M3 -24Q9 -22 9 -12L7 -5H3Z'), t, 1.1, 1.4); flower(x, 6, -14, 3, '#fff6e4'); wheel(x, 0, -6, 6, '#5a6448'); x.restore();
        },
        // a tractor from the farm, in armour, with a pot of geraniums on the turret
        tank(x, t, p) {
            const j = p.step >= 0 ? (p.step % 2) * 0.6 : 0; x.save(); x.translate(p.hit ? -2 : 0, 0);
            solid(x, boxPath(-19, -11, 38, 11, 5.5), '#4a4650', 1.3, 1.8); for (const a of [-13, -6.4, 0, 6.4, 13]) { solid(x, ovalPath(a, -5.4, 3.6, 3.6), '#8c98a8', 0.9, 1); oval(x, a, -5.4, 1, 1, INK, 0); } for (let i = 0; i < 12; i++) line(x, [[-17 + i * 3 + j, -11], [-17 + i * 3 + j, -9.4]], 1, '#9a96a4');
            solid(x, P('M-18 -11L-15 -19H13L19 -11Z'), t, 1.2, 1.8); two(x, 'M-15.6 -14H15.6', 0.7, '#fff6e4');
            solid(x, boxPath(4, -26.4, 20, 4, 1), '#7a8694', 1, 1, 0.3, 0.5); solid(x, P('M-10 -19Q-10 -30 -1 -30Q8 -30 8 -19Z'), t, 1.2, 2); flower(x, -1.4, -23.4, 3.6, '#fff6e4');
            limb(x, [[-14, -19], [-14, -31]], [2, 1.8], '#5a5664', 0.8); for (const [a, b, r] of [[-15.6, -34, 2], [-18, -38, 2.8]]) solid(x, ovalPath(a, b, r, r * 0.8), '#e8e2ea', 0.6, 0.5);
            solid(x, P('M-4 -30L-3.4 -34H2L1.4 -30Z'), '#c8643a', 0.8, 0.6); for (const [a, b] of [[-4, -36], [-1, -37.6], [2, -36]]) flower(x, a, b, 2.3, RED);
            if (p.hit) boom(x, 30, -24.4, 8); x.restore();
        },
        bandit: (x, t, p) => person(x, { team: t, coat: '#5a5460', pants: '#3a3440', weapon: 'club', hold: 'chop', big: 1.1, belt: '#8a2a2a', head: { hatKind: 'mask', hair: '#2a2228' } }, p),
    };
    // step: 0-3 walking, -1 standing; hit: striking. The outlaws have no village: their warriors are bandits.
    const unit = (x, type, team, p) => KIND[type === 'warrior' && team === css(BARBARIAN_COLOR) ? 'bandit' : type](x, team, p);

    // ================================================================ the ten leaders, in the order of CIVS
    const LEADERS = [
        { hatKind: 'dudek', hat: '#2e2a34', stache: 'curled', hair: '#4a2a1a', sky: '#8cd0f0' },
        { hatKind: 'beret', hat: '#e2b23a', stache: 'brush', hair: '#c8742c', iris: '#3a72b8', sky: '#f8d890', prop: 'brush' },
        { hatKind: 'fisher', hat: '#5a8a5a', stache: 'droop', hair: '#b0a8a8', fat: true, sky: '#9ad8e8', prop: 'rod' },
        { hatKind: 'rooster', hat: '#7a3a2c', stache: 'curled', hair: '#8a4a20', fat: true, sky: '#f8c08a' },
        { hatKind: 'hard', stache: 'brush', hair: '#33262a', sky: '#f4b4a0', prop: 'flame' },
        { hatKind: 'crown', beard: true, hair: '#d8a040', sky: '#e8b8e0' },
        { hatKind: 'dudek', hat: '#1c1822', band: '#8a5ae8', bloom: '#8a5ae8', stache: 'curled', hair: '#16121a', skin: '#d8c4c4', evil: true, sky: '#6a5a98' },
        { hatKind: 'scarf', hat: '#c8502c', she: true, hair: '#8a4a24', sky: '#d8e8a0', prop: 'goose' },
        { hatKind: 'scarf', hat: '#e04a6a', band: '#ffe28a', she: true, hair: '#3a2420', earring: true, sky: '#fcd0dc', prop: 'heart' },
        { hatKind: 'skipper', hat: '#fbf6ea', beard: true, hair: '#d8d4d4', skin: '#e8a47c', sky: '#a8dcec', prop: 'oar' },
    ];
    // a painted miniature, s units square; without a leader it is the chief of the bandits
    function portrait(x, civ, team, s) {
        const L = LEADERS[civ] || { hatKind: 'mask', hair: '#2a2228', sky: '#8a8090' }, k = s / 60;
        x.save(); x.scale(k, k); const f = boxPath(2.4, 2.4, 55.2, 55.2, 7); x.save(); x.clip(f);
        x.fillStyle = grad(x, 0, 0, 0, 60, shade(L.sky, 1.1), shade(L.sky, 1.5)); x.fillRect(0, 0, 60, 60);
        solid(x, P('M-4 46Q12 32 30 42Q46 32 64 44V64H-4Z'), L.evil ? '#4a5a48' : '#7cc04c', 1, 2); for (let i = 0; i < 5; i++) flower(x, [5, 11, 50, 55, 47][i], [50, 55, 50, 56, 56][i], 2.6, ['#fff6e4', RED, '#f6d23c', '#fff6e4', RED][i]);
        if (L.prop === 'brush') put(x, 50, 34, 1, () => { limb(x, [[0, 16], [0, -8]], [2.4, 2], WOOD, 0.9); solid(x, P('M-2.4 -8Q-3 -14 0 -18Q3 -14 2.4 -8Z'), '#3a72cc', 0.9, 0.7); }, 0.2); if (L.prop === 'rod') two(x, 'M48 58Q50 30 40 6M40 6Q56 10 54 28', 1.1, WOOD); if (L.prop === 'flame') put(x, 50, 26, 1, () => { limb(x, [[0, 30], [0, 6]], [3.4, 3], '#8c98a8', 0.9); solid(x, P('M-5 6Q-7 -4 0 -14Q7 -4 5 6Z'), '#ff8a2c', 1.1, 1); solid(x, P('M-2.4 6Q-3 0 0 -6Q3 0 2.4 6Z'), '#ffe26a', 0, 0); });
        if (L.prop === 'goose') put(x, 50, 46, 1, () => { solid(x, P('M-9 4Q-9 -5 0 -4Q8 -4 9 4Q2 10 -9 4Z'), '#fffaf0', 1.1, 1.4); limb(x, [[-5, -2], [-7, -9], [-5, -15]], [4.4, 3.4, 3.4], '#fffaf0', 0.9); solid(x, P('M-6 -16.6L-12 -14L-6 -13Z'), '#f0882c', 0.8, 0.5); oval(x, -5.4, -15.6, 0.7, 0.8, INK, 0); });
        if (L.prop === 'heart') put(x, 50, 28, 1, () => { const h = Brush.heartPath(0, 0, 8); solid(x, h, RED, 1.2, 1.6); for (const [a, b] of [[-4, -2], [4, -2], [0, 4]]) oval(x, a, b, 1, 1, '#fff', 0); }); if (L.prop === 'oar') put(x, 50, 34, 1, () => { limb(x, [[0, 28], [0, -8]], [2.8, 2.4], WOOD, 0.9); solid(x, P('M-4 -8Q-5 -24 0 -26Q5 -24 4 -8Z'), '#d8a060', 1, 1.1); }, 0.12);
        // shoulders in the colour of the village
        solid(x, P('M8 62Q9 46 22 43L29 47L36 43Q49 46 50 62Z'), LINEN, 1.5, 2); solid(x, P('M8 62Q9 46 21 43.6L27 62Z'), team, 1.4, 2); solid(x, P('M50 62Q49 46 37 43.6L32 62Z'), team, 1.4, 2); for (const a of [15.6, 43]) flower(x, a, 54, 3.4, '#fff6e4', RED); for (const b of [50, 55]) oval(x, 29.4, b, 1.1, 1.1, GOLD, 0.6);
        put(x, 27, 31, 1.08, y => face(y, { team, ...L })); x.restore();
        for (const [w, c] of [[4.6, INK], [2.8, team], [0.8, 'rgba(255,255,255,0.7)']]) { x.lineWidth = w; x.strokeStyle = c; x.stroke(f); } x.restore();
    }

    // ---- textures ----------------------------------------------------------------------------------
    const W = 64, H = 54, FINE = 2.6; // a figure stands in the middle, 6 above the lower edge
    const POSES = { idle: { step: -1 }, walk0: { step: 0 }, walk1: { step: 1 }, walk2: { step: 2 }, walk3: { step: 3 }, hit: { step: -1, hit: true } };
    function key(scene, type, color, pose = 'idle') { const k = `u_${type}_${color.toString(16)}_${pose}`; Brush.sprite(scene, k, W, H, x => { x.translate(W / 2, H - 6); unit(x, type, css(color), POSES[pose]); }, FINE); return k; }
    function face60(scene, civ, color) { const k = `face_${civ}_${color.toString(16)}`; return Brush.sprite(scene, k, 60, 60, x => portrait(x, civ, css(color), 60), Math.max(Brush.K, 2)); }
    return { key, portrait: face60, unit, POSES, H, css };
})();
