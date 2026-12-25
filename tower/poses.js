// How people and two-legged monsters move. A pose is a skeleton: joint coordinates in figure units,
// facing right, with the soles near y = 62 and the body round x = 24.
const Poses = (() => {
    // H hip, N neck, HD head (defaults to N + HEAD), BE/BH far elbow/hand, FE/FH near elbow/hand,
    // BK/BF far knee/foot, FK/FF near knee/foot; wa is the angle of the held weapon in degrees.
    const { mix, lerp, joint } = Brush, TAU = Math.PI * 2;
    const HEAD = [1.5, -8], LEG = 23.5;
    const JOINTS = ['H', 'N', 'HD', 'BE', 'BH', 'FE', 'FH', 'BK', 'BF', 'FK', 'FF'];
    const LEGS = { BK: [20, 51], BF: [17, 62], FK: [29, 51], FF: [31, 62] };
    const LUNGE = { BK: [18, 52], BF: [11, 62], FK: [35, 50], FF: [37, 62] };
    const key = o => { if (!o.HD) o.HD = [o.N[0] + HEAD[0], o.N[1] + HEAD[1]]; return { flow: 0, face: 'grit', ...o }; };

    const COMMON = {
        hurt: key({ H: [25, 40], N: [21, 22], HD: [18, 15], FE: [28, 28], FH: [32, 33], BE: [18, 30], BH: [15, 34], ...LEGS, wa: -110, face: 'hurt', flow: -0.7 }),
        fall: key({ H: [26, 47], N: [14, 36], HD: [8, 32], FE: [13, 28], FH: [10, 21], BE: [18, 43], BH: [13, 48], BK: [33, 52], BF: [36, 62], FK: [36, 46], FF: [43, 40], wa: -150, face: 'hurt', flow: -1, open: true }),
        down: key({ H: [28, 57], N: [13, 57], HD: [6, 56], FE: [17, 60], FH: [24, 61], BE: [12, 60], BH: [6, 61], BK: [36, 57], BF: [45, 60], FK: [37, 55], FF: [46, 58], wa: 178, face: 'ko', flow: 0.6, open: true }),
    };

    // How each kind of weapon is held, drawn back and brought down.
    const HOLD = { BE: [22, 31], BH: [35, 33], FE: [20, 32], FH: [32, 39], wa: -58 };
    const STYLES = {
        cast: {
            idle: HOLD,
            wind: key({ H: [23, 40], N: [22, 21], FE: [27, 13], FH: [31, 5], BE: [27, 28], BH: [34, 24], ...LEGS, wa: -96, flow: -0.4 }),
            strike: key({ H: [26, 41], N: [29, 22], FE: [36, 24], FH: [44, 25], BE: [34, 29], BH: [41, 32], ...LUNGE, wa: -28, face: 'shout', flow: 0.8 }),
        },
        // a fork or a pot goes over the head and is gone from the hand when the arm comes down
        hurl: {
            idle: HOLD,
            wind: key({ H: [21, 40], N: [20, 21], FE: [13, 12], FH: [17, 2], BE: [28, 25], BH: [37, 22], ...LUNGE, FK: [28, 51], FF: [30, 62], wa: -12, flow: -0.4 }),
            strike: key({ H: [28, 42], N: [32, 24], FE: [40, 22], FH: [49, 24], BE: [25, 33], BH: [19, 38], ...LUNGE, wa: 10, face: 'shout', flow: 0.9, empty: true }),
        },
        aim: {
            idle: { BE: [23, 31], BH: [34, 28], FE: [19, 32], FH: [24, 38], wa: -52 },
            wind: key({ H: [23, 40], N: [23, 21], HD: [26, 14], FE: [21, 31], FH: [29, 24], BE: [31, 29], BH: [43, 22], ...LUNGE, FK: [31, 51], FF: [33, 62], wa: -3 }),
            strike: key({ H: [21, 40], N: [20, 21], HD: [22, 13], FE: [17, 30], FH: [25, 23], BE: [28, 28], BH: [39, 20], ...LUNGE, FK: [30, 51], FF: [32, 62], wa: -10, flow: 0.6, fire: true }),
        },
        // what the attackers carry hangs from an arm
        carry: { idle: { BE: [21, 31], BH: [26, 37], FE: [22, 32], FH: [26, 41], wa: 90 } },
    };

    function between(a, b, t) {
        const p = { ...b, wa: mix(a.wa, b.wa, t), flow: mix(a.flow, b.flow, t) };
        for (const j of JOINTS) p[j] = lerp(a[j], b[j], t);
        return p;
    }
    function idle(S, i) {
        const b = [0, 0.6, 1, 0.5][i], d = (p, x, y) => [p[0] + x * b, p[1] + y * b], h = S.idle;
        return key({ H: [24, 40], N: [25 + 0.2 * b, 21 + 0.9 * b], BE: d(h.BE, 0, 0.8), BH: d(h.BH, 0.3, 1), FE: d(h.FE, 0, 0.9), FH: d(h.FH, 0.3, 1.1), ...LEGS, wa: h.wa + b, face: 'calm', flow: b * 0.1 });
    }
    const WALK_N = 8;
    function walk(S, i, free) {
        const a = i / WALK_N, bob = Math.cos(a * TAU * 2) * 0.9, H = [24, 40 + bob], N = [26, 21 + bob], h = S.idle, sw = Math.cos(a * TAU);
        const foot = t => {
            t = ((t % 1) + 1) % 1;
            if (t < 0.5) return [24.5 + 9.5 - t * 38, 62];
            const s = (t - 0.5) * 2;
            return [15 + 19 * (0.5 - Math.cos(s * Math.PI) / 2), 62 - Math.sin(Math.pow(s, 0.7) * Math.PI) * 7.5];
        };
        const FF = foot(a), BF = foot(a + 0.5);
        const hold = (e, k) => [e[0] + k * 2.4, e[1] + bob];
        const arms = free ? { FE: [24 - sw * 5, 31 + bob], FH: [27 - sw * 8, 38 - Math.abs(sw) * 2], BE: [24 + sw * 5, 31 + bob], BH: [27 + sw * 8, 38 - Math.abs(sw) * 2] }
            : { FE: hold(h.FE, -sw), FH: hold(h.FH, -sw), BE: hold(h.BE, sw * 0.6), BH: hold(h.BH, sw * 0.6) };
        return key({ H, N, ...arms, FF, BF, FK: joint(H, FF, LEG, [1, -0.1]), BK: joint(H, BF, LEG, [1, -0.1]), wa: h.wa - sw * 5, face: 'calm', flow: 0.35 + Math.sin(a * TAU * 2) * 0.12 });
    }

    // the pictures a defender has, and those of an attacker on two legs
    const GUARD = [...[0, 1, 2, 3].map(i => 'idle' + i), 'wind0', 'wind1', 'strike0', 'strike1', 'strike2'];
    const WALKER = [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'walk' + i), 'hurt', 'fall', 'down'];

    function get(style, name) {
        const S = STYLES[style], n = +name.slice(-1);
        if (COMMON[name]) return COMMON[name];
        if (name.startsWith('idle')) return idle(S, n);
        if (name.startsWith('walk')) return walk(S, n, style === 'carry');
        const rest = idle(S, 0);
        if (name === 'wind0') return between(rest, { ...S.wind }, 0.55);
        if (name === 'wind1') return S.wind;
        if (name === 'strike2') return { ...between(S.strike, { ...rest, face: 'grit' }, 0.5), empty: S.strike.empty };
        const p = name === 'strike0' ? { ...between(S.wind, S.strike, 0.55), empty: S.strike.empty } : { ...S.strike };
        return p;
    }
    // stoops a figure: the neck comes forward and down, and the head with it
    function stoop(p, h) {
        if (!h) return p;
        return { ...p, N: [p.N[0] + h * 2.6, p.N[1] + h * 2.4], HD: [p.HD[0] + h * 5, p.HD[1] + h * 4.2] };
    }
    return { GUARD, WALKER, get, stoop, WALK_N };
})();

