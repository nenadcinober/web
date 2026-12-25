// How creatures move. A pose is a set of points in figure units, facing right, with the ground at
// y = 0 below the middle of the body. For a figure on two legs: H hip, N neck, HD head, ha the tilt
// of the head, FH/BH the near and far hand, FF/BF the near and far foot, wa the angle of the weapon.
// Elbows and knees are worked out from those, so any two poses can be blended.
const Poses = (() => {
    const { mix, lerp, TAU } = Brush;
    const POINTS = ['H', 'N', 'HD', 'FH', 'BH', 'FF', 'BF'], NUMBERS = ['ha', 'wa', 'wing', 'flow'];
    const key = o => ({ HD: [o.N[0] + 2, o.N[1] - 8.5], ha: 0, wa: 0, wing: 0.25, flow: 0, face: 'grit', BH: o.FH, ...o });

    const STAND = { FF: [7, 0], BF: [-7, 0] };
    const BACK = { FF: [8, 0], BF: [-12, 0] };
    const LUNGE = { FF: [18, 0], BF: [-14, 0] };

    // hold: how the weapon is carried; wind and hit: drawn back, and landing; aim and loose: a shot.
    // two: how far along the weapon the far hand holds it. arc: the angles a blade sweeps through.
    const STYLES = {
        pike: {
            hold: { FH: [13, -26], BH: [12, -28], wa: -79 },
            wind: key({ H: [-3, -21.5], N: [-4, -40], FH: [-13, -31], BH: [12, -32], ...BACK, wa: -6, flow: -0.4 }),
            hit: key({ H: [6, -20], N: [11, -37.5], FH: [27, -32], BH: [20, -30], ...LUNGE, wa: 2, face: 'shout', flow: 0.9 }),
        },
        chop: {
            hold: { FH: [10, -22], wa: -72 }, two: 12,
            wind: key({ H: [-3, -21.5], N: [-4, -40.5], FH: [-7, -45], ...BACK, wa: -138, flow: -0.5 }),
            hit: key({ H: [6, -19.5], N: [12, -36.5], FH: [20, -25], ...LUNGE, wa: 22, face: 'shout', flow: 0.9 }), arc: [-120, 20],
        },
        sword: {
            hold: { FH: [11, -25], BH: [12, -29], wa: -58 },
            wind: key({ H: [-3, -21.5], N: [-4, -40.5], FH: [-12, -47], BH: [14, -32], ...BACK, wa: -150, flow: -0.5 }),
            hit: key({ H: [6, -20], N: [11, -37.5], FH: [28, -31], BH: [12, -28], ...LUNGE, wa: 16, face: 'shout', flow: 0.9 }), arc: [-130, 14],
        },
        thrust: {
            hold: { FH: [9, -22], wa: -70 }, two: 13,
            wind: key({ H: [-4, -21], N: [-5, -39.5], FH: [-15, -31], ...BACK, wa: -8, flow: -0.4 }),
            hit: key({ H: [7, -19.5], N: [13, -36.5], FH: [18, -29], ...LUNGE, wa: 4, face: 'shout', flow: 0.9 }),
        },
        bow: {
            hold: { FH: [5, -24], BH: [14, -27], wa: -68 },
            wind: key({ H: [-2, -22], N: [-2, -41], FH: [7, -39], BH: [19, -39], ...BACK, wa: 0 }),
            hit: key({ H: [5, -20.5], N: [9, -38], FH: [-4, -30], BH: [28, -36], ...LUNGE, wa: 20, face: 'shout', flow: 0.8 }),
            aim: key({ H: [-3, -22], N: [-3, -41], FH: [-7, -41], BH: [17, -40.5], ...BACK, wa: -4, drawn: true }),
            loose: key({ H: [-3, -22], N: [-4, -41], FH: [-12, -43], BH: [16.5, -41], ...BACK, wa: -7, flow: 0.4 }),
        },
        crossbow: {
            hold: { FH: [4, -25], wa: 22 }, two: 11,
            wind: key({ H: [-3, -22], N: [-3, -41], FH: [-3, -46], ...BACK, wa: -50 }),
            hit: key({ H: [6, -20], N: [11, -37.5], FH: [18, -28], ...LUNGE, wa: 10, face: 'shout', flow: 0.9 }),
            aim: key({ H: [-2, -22], N: [-1, -40.5], FH: [6, -38.5], ...BACK, wa: -3, loaded: true }),
            loose: key({ H: [-4, -22], N: [-4, -40.5], FH: [2, -40], ...BACK, wa: -12, flow: 0.4 }),
        },
        staff: {
            hold: { FH: [15, -26], BH: [8, -24], wa: -82 },
            wind: key({ H: [-2, -22], N: [-3, -41], FH: [0, -46], BH: [16, -46], ...BACK, wa: -112, flow: -0.4 }),
            hit: key({ H: [5, -20.5], N: [9, -38], FH: [22, -33], BH: [20, -40], ...LUNGE, wa: 8, face: 'shout', flow: 0.8 }), arc: [-100, 6],
            aim: key({ H: [-1, -22.5], N: [-1, -41.5], FH: [3, -48], BH: [14, -50], ...BACK, wa: -96, flow: -0.5, spark: true, face: 'shout' }),
            loose: key({ H: [4, -21], N: [7, -39], FH: [15, -40], BH: [26, -38], ...LUNGE, wa: -62, flow: 0.8, face: 'shout' }),
        },
        claws: {
            hold: { FH: [10, -17], BH: [16, -21], wa: 40 }, stoop: 4,
            wind: key({ H: [-3, -21], N: [-2, -39], FH: [-9, -49], BH: [11, -47], ...BACK, wa: -110, wing: 0.8, flow: -0.4 }),
            hit: key({ H: [7, -19.5], N: [15, -34], FH: [30, -23], BH: [31, -31], ...LUNGE, wa: 30, face: 'shout', wing: 0.5, flow: 0.9 }), arc: [-80, 30],
        },
        fling: {
            hold: { FH: [19, -25], BH: [13, -20], wa: -60 }, stoop: 3,
            wind: key({ H: [-3, -21], N: [-3, -39.5], FH: [-14, -47], BH: [15, -38], ...BACK, wa: -120, flow: -0.5 }),
            hit: key({ H: [7, -19.5], N: [13, -36], FH: [30, -30], BH: [10, -22], ...LUNGE, wa: 10, face: 'shout', flow: 0.9 }),
            aim: key({ H: [-4, -21], N: [-5, -39.5], FH: [-16, -49], BH: [16, -40], ...BACK, wa: -120, flow: -0.5 }),
            loose: key({ H: [6, -20], N: [11, -37], FH: [28, -39], BH: [6, -23], ...LUNGE, wa: 0, face: 'shout', flow: 1, empty: true }),
        },
        whip: {
            hold: { FH: [11, -24], BH: [15, -23], wa: -30 }, stoop: 2,
            wind: key({ H: [-3, -21], N: [-4, -40], FH: [-13, -49], BH: [14, -36], ...BACK, wa: -150, lash: -1, wing: 0.8, flow: -0.5 }),
            hit: key({ H: [6, -20], N: [11, -37], FH: [28, -36], BH: [8, -25], ...LUNGE, wa: 0, lash: 1, face: 'shout', wing: 0.4, flow: 0.9 }),
        },
        fists: {
            hold: { FH: [15, -29], BH: [19, -33], wa: 0 },
            wind: key({ H: [-3, -22], N: [-5, -41], FH: [-15, -44], BH: [15, -39], ...BACK, wa: 0, flow: -0.5 }),
            hit: key({ H: [6, -21], N: [12, -38], FH: [32, -35], BH: [8, -31], ...LUNGE, wa: 0, face: 'shout', flow: 0.9 }),
        },
        // in the saddle: only the upper body counts
        lance: {
            hold: { FH: [9, -26], BH: [13, -30], wa: -70 },
            wind: key({ H: [0, -22], N: [-3, -40.5], FH: [-4, -30], BH: [13, -31], ...STAND, wa: -8 }),
            hit: key({ H: [0, -22], N: [7, -39], FH: [12, -30], BH: [15, -31], ...STAND, wa: 6, face: 'shout', flow: 0.9 }),
        },
        // a short weapon carried low, clear of a big head
        hack: {
            hold: { FH: [15, -19], wa: -38 }, two: 9,
            wind: key({ H: [-3, -21.5], N: [-4, -40.5], FH: [-7, -45], ...BACK, wa: -138, flow: -0.5 }),
            hit: key({ H: [6, -19.5], N: [12, -36.5], FH: [20, -25], ...LUNGE, wa: 22, face: 'shout', flow: 0.9 }), arc: [-120, 20],
        },
        // in the saddle, or on a centaur's shoulders, with a blade
        saddle: {
            hold: { FH: [12, -27], BH: [13, -30], wa: -62 },
            wind: key({ H: [0, -22], N: [-3, -40.5], FH: [-10, -47], BH: [13, -31], ...STAND, wa: -140 }),
            hit: key({ H: [0, -22], N: [7, -39], FH: [24, -27], BH: [14, -30], ...STAND, wa: 30, face: 'shout', flow: 0.9 }), arc: [-125, 28],
        },
    };

    const COMMON = {
        hurt: key({ H: [-3, -21], N: [-8, -38.5], HD: [-9, -47], ha: -18, FH: [4, -36], BH: [8, -30], FF: [9, 0], BF: [-9, 0], wa: -100, wing: 0.7, face: 'hurt', flow: -0.8 }),
        fall: key({ H: [-6, -13], N: [-19, -26], HD: [-25, -32], ha: -48, FH: [-10, -38], BH: [-27, -20], FF: [16, -9], BF: [9, 0], wa: -130, wing: 0.9, face: 'hurt', flow: -1, empty: true }),
        dead: key({ H: [-1, -5], N: [-19, -4.6], HD: [-28, -4.8], ha: -84, FH: [-6, -1.5], BH: [-27, -1.4], FF: [22, -1.6], BF: [19, -2.4], wa: 0, wing: -0.05, face: 'dead', flow: 0, empty: true, lying: true }),
    };

    function blend(a, b, t) {
        const p = { ...(t < 0.5 ? a : b) };
        for (const j of POINTS) p[j] = lerp(a[j], b[j], t);
        for (const n of NUMBERS) p[n] = mix(a[n], b[n], t);
        return p;
    }
    const IDLE_N = 8, WALK_N = 8;
    const stooped = (S, o) => { const k = S.stoop || 0; return { ...o, N: [o.N[0] + k, o.N[1] + k * 0.7], HD: [o.N[0] + 2 + k * 1.9, o.N[1] - 8.5 + k * 1.4] }; };
    function idle(S, i) {
        const a = i / IDLE_N * TAU, b = (1 - Math.cos(a)) / 2, h = S.hold;
        const dip = q => q && [q[0] + 0.3 * b, q[1] + 1.2 * b];
        return key(stooped(S, { H: [0, -22.4 + 0.4 * b], N: [1 + 0.3 * b, -41.4 + 1.1 * b], FH: dip(h.FH), BH: dip(h.BH) || dip(h.FH), ...STAND, wa: h.wa + 1.6 * b, wing: 0.2 + 0.16 * Math.sin(a), face: 'calm', flow: 0.12 * Math.sin(a) }));
    }
    function foot(t, reach, lift) {
        t = ((t % 1) + 1) % 1;
        if (t < 0.5) return [reach - t * 4 * reach, 0];
        const s = (t - 0.5) * 2;
        return [-reach + 2 * reach * (0.5 - Math.cos(s * Math.PI) / 2), -Math.sin(Math.pow(s, 0.75) * Math.PI) * lift];
    }
    function walk(S, i) {
        const a = i / WALK_N, bob = -Math.abs(Math.sin(a * TAU)) * 2 + 0.6, sw = Math.cos(a * TAU), h = S.hold;
        const swing = (q, k) => q && [q[0] + k * 2.6, q[1] + bob];
        return key(stooped(S, { H: [0.5, -21.6 + bob], N: [4, -40 + bob], FH: swing(h.FH, -sw), BH: swing(h.BH, sw) || swing(h.FH, -sw), FF: foot(a, 11, 8), BF: foot(a + 0.5, 11, 8), wa: h.wa - sw * 4, wing: 0.3 + 0.2 * sw, face: 'calm', flow: 0.5 + 0.15 * Math.sin(a * TAU * 2) }));
    }
    const FLY_N = 6;
    function fly(S, i) {
        const a = i / FLY_N * TAU, up = Math.cos(a), h = S.hold;
        return key(stooped(S, { H: [-3, -22 + up * 1.2], N: [5, -39.5 + up * 1.2], FH: [h.FH[0] + 2, h.FH[1]], BH: h.BH ? [h.BH[0] + 2, h.BH[1]] : [h.FH[0] + 2, h.FH[1]], FF: [-9, -4 + up], BF: [-16, -7 + up], wa: h.wa * 0.7, wing: 0.25 + up * 0.75, face: 'grit', flow: 0.9 + up * 0.1 }));
    }

    // Names: idle0-7, walk0-7, fly0-5, wind, sweep, hit, back, aim0, aim, loose, hurt, fall, dead.
    function get(style, name) {
        const S = STYLES[style], n = +name.slice(-1);
        if (name.startsWith('idle')) return idle(S, n);
        if (name.startsWith('walk')) return walk(S, n);
        if (name.startsWith('fly')) return fly(S, n);
        const rest = idle(S, 0);
        switch (name) {
            case 'wind0': return blend(rest, S.wind, 0.55);
            case 'wind': return S.wind;
            case 'sweep': return { ...blend(S.wind, S.hit, 0.55), arc: S.arc && [S.arc[0], mix(S.arc[0], S.arc[1], 0.5)] };
            case 'hit': return { ...S.hit, arc: S.arc && [mix(S.arc[0], S.arc[1], 0.25), S.arc[1]] };
            case 'back': return blend(S.hit, rest, 0.55);
            case 'aim0': return blend(rest, S.aim, 0.55);
            case 'aim': return S.aim;
            case 'loose': return S.loose;
            case 'unloose': return { ...blend(S.loose, rest, 0.55), empty: S.loose.empty };
        }
        return COMMON[name];
    }

    // ---- four legs --------------------------------------------------------------------------
    // rise: how far the body is lifted; pitch: its tilt in degrees, front up being negative; reach:
    // how far the head is thrust forward; neck: degrees the neck is lowered; jaw: 0 to 1; legs: the
    // four feet away from where they stand, near front, near hind, far front, far hind.
    const Q0 = { rise: 0, pitch: 0, reach: 0, neck: 0, jaw: 0, wing: 0.2, flow: 0, face: 'calm', legs: [[0, 0], [0, 0], [0, 0], [0, 0]] };
    const four = o => ({ ...Q0, face: 'grit', ...o });
    const BEAST = {
        wind: four({ rise: 1, pitch: -13, reach: -4, neck: -8, jaw: 0.4, wing: 0.9, flow: -0.5, legs: [[2, -11], [2, 0], [5, -15], [0, 0]] }),
        hit: four({ rise: -2, pitch: 5, reach: 7, neck: 14, jaw: 1, wing: 0.5, flow: 0.8, face: 'shout', legs: [[9, 0], [-4, 0], [13, -3], [-7, 0]] }),
        hurt: four({ rise: -1, pitch: -6, reach: -5, neck: -14, jaw: 0.7, wing: 0.8, flow: -0.6, face: 'hurt', legs: [[4, 0], [3, 0], [2, 0], [5, 0]] }),
        fall: four({ rise: -9, pitch: 7, reach: 1, neck: 22, jaw: 0.6, wing: 0.8, flow: -0.6, face: 'hurt', legs: [[9, 0], [-8, 0], [13, -1], [-12, 0]] }),
        dead: four({ rise: -99, pitch: 0, reach: 0, neck: 52, jaw: 0.4, wing: -0.35, face: 'dead', lying: true, legs: [[14, 0], [13, 0], [17, -2], [16, -2]] }),
    };
    for (const [n, pull] of [['aim0', 0.5], ['aim', 1], ['loose', 0], ['unloose', 0]]) BEAST[n] = four({ pull, rise: n === 'loose' ? 1 : 0 });
    function mingle(a, b, t) {
        const p = { ...(t < 0.5 ? a : b) };
        for (const n of ['rise', 'pitch', 'reach', 'neck', 'jaw', 'wing', 'flow']) p[n] = mix(a[n], b[n], t);
        p.legs = a.legs.map((l, i) => lerp(l, b.legs[i], t));
        return p;
    }
    function beast(name) {
        const n = +name.slice(-1);
        if (name.startsWith('idle')) {
            const a = n / IDLE_N * TAU, b = (1 - Math.cos(a)) / 2;
            return { ...Q0, rise: -0.7 * b, neck: 2.5 * b, wing: 0.18 + 0.14 * Math.sin(a), flow: 0.2 * Math.sin(a) };
        }
        if (name.startsWith('walk')) { // a gallop: the hind legs together, then the front ones
            const a = n / WALK_N, step = d => foot(a + d, 14, 11);
            return { ...Q0, rise: 1.5 + 2 * Math.sin(a * TAU), pitch: 5 * Math.cos(a * TAU + 0.6), reach: 2, neck: 5 + 5 * Math.cos(a * TAU), wing: 0.3, flow: 0.8 + 0.2 * Math.sin(a * TAU), legs: [step(0), step(0.45), step(0.14), step(0.58)] };
        }
        if (name.startsWith('fly')) {
            const up = Math.cos(n / FLY_N * TAU);
            return { ...Q0, rise: 2 + up * 1.4, pitch: -4, reach: 3, neck: 8, wing: 0.25 + 0.75 * up, flow: 0.9, legs: [[8, -11], [-9, -7], [12, -14], [-13, -9]] };
        }
        const rest = beast('idle0');
        switch (name) {
            case 'wind0': return mingle(rest, BEAST.wind, 0.55);
            case 'sweep': return mingle(BEAST.wind, BEAST.hit, 0.6);
            case 'back': return mingle(BEAST.hit, rest, 0.55);
        }
        return BEAST[name];
    }
    return { get, beast, IDLE_N, WALK_N, FLY_N };
})();
