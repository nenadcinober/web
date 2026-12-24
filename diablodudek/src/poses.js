// How people and two-legged monsters move. A pose is a skeleton: joint coordinates in figure units,
// facing right, with the soles near y = 62 and the body round x = 24. Every figure has the same set
// of pictures (NAMES); which of them is on show is up to Motion, at the end of this file.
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
        leap: key({ H: [24, 34], N: [27, 16], FE: [23, 8], FH: [30, 0], BE: [31, 8], BH: [35, 3], BK: [17, 41], BF: [10, 48], FK: [33, 38], FF: [29, 49], wa: -150, face: 'shout', flow: 1 }),
        shout: key({ H: [24, 41], N: [24, 22], HD: [24, 13], FE: [35, 21], FH: [40, 11], BE: [14, 21], BH: [9, 12], BK: [17, 51], BF: [12, 62], FK: [32, 51], FF: [37, 62], wa: -80, face: 'shout', flow: 0.8 }),
    };

    // How each kind of weapon is held, drawn back and brought down. tip is how far from the hand its
    // end is, for the streak that a blow leaves in the air.
    const HOLD = { BE: [22, 31], BH: [35, 33], FE: [20, 32], FH: [32, 39], wa: -58 };
    const STYLES = {
        thrust: {
            tip: 34, idle: HOLD,
            wind: key({ H: [21, 41], N: [20, 22], FE: [10, 29], FH: [18, 33], BE: [25, 30], BH: [34, 29], ...LUNGE, FK: [28, 51], FF: [30, 62], wa: -8, flow: -0.3 }),
            strike: key({ H: [28, 42], N: [32, 24], FE: [36, 29], FH: [46, 30], BE: [26, 34], BH: [22, 40], ...LUNGE, wa: -2, face: 'shout', flow: 0.9 }),
        },
        swing: {
            tip: 28, idle: HOLD,
            wind: key({ H: [22, 40], N: [20, 21], FE: [17, 12], FH: [12, 4], BE: [26, 27], BH: [34, 25], ...LEGS, wa: -140, flow: -0.4 }),
            strike: key({ H: [27, 42], N: [31, 24], FE: [37, 31], FH: [43, 38], BE: [23, 32], BH: [17, 36], ...LUNGE, wa: 28, face: 'shout', flow: 0.9 }),
        },
        cast: {
            tip: 0, idle: HOLD,
            wind: key({ H: [23, 40], N: [22, 21], FE: [27, 13], FH: [31, 5], BE: [27, 28], BH: [34, 24], ...LEGS, wa: -96, flow: -0.4 }),
            strike: key({ H: [26, 41], N: [29, 22], FE: [36, 24], FH: [44, 25], BE: [34, 29], BH: [41, 32], ...LUNGE, wa: -28, face: 'shout', flow: 0.8, blaze: 1 }),
        },
        bow: {
            tip: 0, idle: { BE: [20, 31], BH: [27, 37], FE: [27, 32], FH: [35, 35], wa: -8 },
            wind: key({ H: [23, 40], N: [23, 21], FE: [33, 22], FH: [43, 22], BE: [11, 21], BH: [21, 21], ...LUNGE, FK: [31, 51], FF: [33, 62], wa: 0, draw: 1 }),
            strike: key({ H: [24, 40], N: [23, 21], FE: [34, 22], FH: [44, 21], BE: [9, 23], BH: [12, 17], ...LUNGE, FK: [31, 51], FF: [33, 62], wa: 0, flow: 0.4 }),
        },
        claws: {
            tip: 0, idle: { BE: [25, 33], BH: [33, 37], FE: [20, 33], FH: [29, 40], wa: 0 },
            wind: key({ H: [22, 41], N: [21, 23], FE: [18, 14], FH: [17, 4], BE: [24, 16], BH: [27, 6], ...LEGS, wa: 0, face: 'shout', flow: -0.4, open: true }),
            strike: key({ H: [28, 42], N: [33, 26], FE: [39, 32], FH: [44, 41], BE: [37, 30], BH: [43, 34], ...LUNGE, wa: 0, face: 'shout', flow: 0.9, open: true }),
        },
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

    // the pictures every figure has, and the two that only heroes need
    const NAMES = [...[0, 1, 2, 3].map(i => 'idle' + i), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'walk' + i),
        'wind0', 'wind1', 'strike0', 'strike1', 'strike2', 'hurt', 'fall', 'down'];
    const HERO_NAMES = [...NAMES, 'leap', 'shout'];

    const tipOf = (p, l) => { const a = p.wa * Math.PI / 180; return [p.FH[0] + Math.cos(a) * l, p.FH[1] + Math.sin(a) * l]; };
    function get(style, name) {
        const S = STYLES[style], n = +name.slice(-1);
        if (COMMON[name]) return COMMON[name];
        if (name.startsWith('idle')) return idle(S, n);
        if (name.startsWith('walk')) return walk(S, n, style === 'claws');
        const rest = idle(S, 0);
        if (name === 'wind0') return between(rest, { ...S.wind }, 0.55);
        if (name === 'wind1') return S.wind;
        if (name === 'strike2') return between(S.strike, { ...rest, face: 'grit' }, 0.5);
        const p = name === 'strike0' ? between(S.wind, S.strike, 0.55) : { ...S.strike };
        if (S.tip) {
            const end = name === 'strike0' ? 0.55 : 1;
            p.streak = Array.from({ length: 13 }, (_, i) => i / 12).map(k => tipOf(between(S.wind, S.strike, k * end), S.tip));
        }
        return p;
    }
    // stoops a figure: the neck comes forward and down, and the head with it
    function stoop(p, h) {
        if (!h) return p;
        return { ...p, N: [p.N[0] + h * 2.6, p.N[1] + h * 2.4], HD: [p.HD[0] + h * 5, p.HD[1] + h * 4.2] };
    }
    return { NAMES, HERO_NAMES, get, stoop, WALK_N };
})();

// Picks the picture for a hero or a monster from what it is doing. It only looks; nothing in here
// changes how a fight goes.
class Motion {
    constructor(clock = 0) { this.clock = clock; this.way = 0; this.hitT = 0; this.struck = 9; this.x = null; this.y = 0; }

    // the blow has landed (or the arrow has flown): show the follow-through
    strike() { this.struck = 0; }
    flinch() { this.hitT = 0.12; }

    // wind: how far through drawing back for a blow, 0 to 1, or -1; stride: units in a walk cycle
    pick(dt, x, y, moving, wind, stride = 46) {
        this.clock += dt; this.struck += dt; this.hitT -= dt;
        if (this.x !== null && moving) this.way += Math.min(12, Math.hypot(x - this.x, y - this.y));
        this.x = x; this.y = y;
        if (wind >= 0) return wind < 0.4 ? 'wind0' : 'wind1';
        if (this.struck < 0.045) return 'strike0';
        if (this.struck < 0.16) return 'strike1';
        if (this.struck < 0.23) return 'strike2';
        if (this.hitT > 0 && !moving) return 'hurt';
        if (moving) return 'walk' + Math.floor((this.way / stride % 1) * Poses.WALK_N) % Poses.WALK_N;
        return 'idle' + Math.floor(this.clock / 0.26) % 4;
    }
}
