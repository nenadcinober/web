// How the fighters move. A pose is a skeleton: joint coordinates in world units, facing right, with
// the soles near y = 62. The rules only know the key poses by name (fighter.frame); Motion works out
// what to show between and around them: in-between pictures when one key gives way to the next, a
// walk cycle, breathing, swaying and cheering. Nothing here changes how a fight plays out.
const Poses = (() => {
    // H hip, N neck, HD head (defaults to N + HEAD), BE/BH back elbow/hand, FE/FH front elbow/hand,
    // BK/BF back knee/foot, FK/FF front knee/foot. wa = held-weapon angle in degrees.
    const HEAD = [1.5, -8];
    const LEGS = { BK: [20, 51], BF: [17, 62], FK: [29, 51], FF: [31, 62] };
    const POSES = {
        idle:    { H: [24, 40], N: [25, 21], BE: [21, 31], BH: [27, 32], FE: [31, 30], FH: [35, 25], ...LEGS, wa: -70 },
        ready:   { H: [23, 40], N: [23, 21], BE: [20, 31], BH: [26, 31], FE: [21, 28], FH: [17, 23], ...LEGS, wa: -140 },
        punch1:  { H: [24, 40], N: [26, 21], FE: [34, 23], FH: [44, 23], BE: [21, 30], BH: [26, 31],
                   BK: [19, 51], BF: [16, 62], FK: [30, 51], FF: [33, 62], wa: 0 },
        punch2:  { H: [24, 40], N: [27, 21], BE: [33, 24], BH: [43, 22], FE: [30, 30], FH: [32, 26],
                   BK: [19, 51], BF: [15, 62], FK: [30, 51], FF: [33, 62], wa: -20 },
        punch3:  { H: [25, 40], N: [27, 20], FE: [36, 24], FH: [39, 11], BE: [22, 30], BH: [24, 34],
                   BK: [20, 51], BF: [17, 62], FK: [30, 50], FF: [32, 62], wa: -80 },
        kick1:   { H: [22, 40], N: [19, 22], FE: [24, 28], FH: [28, 25], BE: [16, 29], BH: [19, 33],
                   BK: [21, 51], BF: [20, 62], FK: [33, 38], FF: [44, 37], wa: -50 },
        kick2:   { H: [22, 40], N: [18, 23], FE: [24, 28], FH: [27, 32], BE: [13, 26], BH: [8, 28],
                   BK: [21, 51], BF: [19, 62], FK: [32, 34], FF: [43, 24], wa: -40 },
        jump:    { H: [24, 38], N: [25, 20], FE: [30, 22], FH: [33, 16], BE: [21, 24], BH: [22, 17],
                   BK: [19, 45], BF: [15, 52], FK: [31, 42], FF: [28, 50], wa: -90 },
        jumpkick:{ H: [22, 38], N: [18, 22], FE: [24, 27], FH: [28, 24], BE: [14, 26], BH: [10, 30],
                   BK: [18, 47], BF: [12, 43], FK: [32, 43], FF: [43, 47], wa: -40 },
        spin:    { H: [24, 38], N: [25, 20], FE: [31, 24], FH: [37, 26], BE: [19, 25], BH: [12, 27],
                   BK: [18, 45], BF: [13, 52], FK: [34, 38], FF: [45, 37], wa: 10 },
        hurt:    { H: [25, 40], N: [21, 22], HD: [18, 15], FE: [28, 28], FH: [32, 32], BE: [18, 30], BH: [15, 34],
                   ...LEGS, wa: -100 },
        dazed:   { H: [24, 42], N: [32, 30], HD: [37, 31], FE: [33, 37], FH: [33, 43], BE: [29, 37], BH: [28, 44],
                   BK: [21, 52], BF: [18, 62], FK: [27, 52], FF: [29, 62], wa: 80 },
        fall:    { H: [28, 44], N: [16, 36], HD: [10, 33], FE: [14, 29], FH: [10, 24], BE: [19, 43], BH: [13, 47],
                   BK: [35, 45], BF: [42, 42], FK: [36, 40], FF: [43, 34], wa: -120 },
        down:    { H: [28, 57], N: [14, 56], HD: [8, 55], FE: [17, 59], FH: [22, 60], BE: [13, 60], BH: [9, 61],
                   BK: [35, 57], BF: [43, 60], FK: [36, 54], FF: [44, 58], wa: 180 },
        crouch:  { H: [24, 50], N: [27, 33], HD: [29, 26], FE: [31, 42], FH: [33, 48], BE: [23, 40], BH: [25, 47],
                   BK: [18, 55], BF: [16, 62], FK: [31, 53], FF: [32, 62], wa: 20 },
        grab:    { H: [24, 40], N: [26, 22], FE: [33, 28], FH: [38, 30], BE: [31, 30], BH: [37, 32], ...LEGS, wa: 0 },
        knee:    { H: [24, 40], N: [26, 22], FE: [32, 30], FH: [37, 34], BE: [30, 31], BH: [36, 35],
                   BK: [22, 51], BF: [20, 62], FK: [33, 37], FF: [31, 48], wa: 0 },
        throw:   { H: [24, 40], N: [19, 23], HD: [17, 16], FE: [21, 14], FH: [16, 9], BE: [20, 15], BH: [15, 11],
                   BK: [22, 51], BF: [19, 62], FK: [30, 51], FF: [34, 62], wa: -150 },
        swing:   { H: [25, 40], N: [28, 21], FE: [34, 25], FH: [39, 30], BE: [30, 28], BH: [37, 31],
                   BK: [19, 51], BF: [15, 62], FK: [31, 51], FF: [34, 62], wa: 25 },
        elbow:   { H: [24, 40], N: [23, 21], HD: [22, 14], FE: [27, 29], FH: [30, 26], BE: [13, 26], BH: [19, 25],
                   BK: [18, 51], BF: [14, 62], FK: [28, 51], FF: [30, 62], wa: -70 },
        win:     { H: [24, 40], N: [25, 21], FE: [35, 17], FH: [38, 7], BE: [16, 17], BH: [12, 7],
                   BK: [20, 51], BF: [17, 62], FK: [28, 51], FF: [30, 62], wa: -90 },
    };

    // What the face, the hands and the loose cloth do in each key pose. flow is how hard sashes,
    // skirts and capes stream backwards.
    const ACT = {
        idle: { face: 'calm', flow: 0 }, ready: { face: 'grit', flow: 0.1 }, crouch: { face: 'grit', flow: -0.2 },
        punch1: { face: 'shout', flow: 0.5 }, punch2: { face: 'shout', flow: 0.6 }, punch3: { face: 'shout', flow: 0.2 },
        kick1: { face: 'shout', flow: 0.5 }, kick2: { face: 'shout', flow: 0.7 }, elbow: { face: 'grit', flow: -0.6 },
        jump: { face: 'grit', flow: 0.4 }, jumpkick: { face: 'shout', flow: 1 }, spin: { face: 'shout', flow: 1.1 },
        hurt: { face: 'hurt', flow: -0.7, open: true }, dazed: { face: 'dazed', flow: 0, open: true },
        fall: { face: 'hurt', flow: -1, open: true }, down: { face: 'ko', flow: 1.25, open: true },
        grab: { face: 'grit', flow: 0, open: true }, knee: { face: 'shout', flow: 0.2, open: true }, throw: { face: 'grit', flow: -0.3 },
        swing: { face: 'shout', flow: 0.8 }, win: { face: 'win', flow: 0 },
    };
    // the joint that does the hitting, which leaves a streak in the air
    const STRIKE = { punch1: 'FH', punch2: 'BH', punch3: 'FH', kick1: 'FF', kick2: 'FF', elbow: 'BE', jumpkick: 'FF', spin: 'FF', swing: 'FH', knee: 'FK' };
    const JOINTS = ['H', 'N', 'HD', 'BE', 'BH', 'FE', 'FH', 'BK', 'BF', 'FK', 'FF'];
    for (const k in POSES) {
        const p = POSES[k];
        if (!p.HD) p.HD = [p.N[0] + HEAD[0], p.N[1] + HEAD[1]];
        Object.assign(p, ACT[k]);
    }

    const { mix, lerp, joint } = Brush, TAU = Math.PI * 2;
    function between(a, b, t) {
        const p = { ...b, wa: mix(a.wa, b.wa, t), flow: mix(a.flow, b.flow, t) };
        for (const j of JOINTS) p[j] = lerp(a[j], b[j], t);
        return p;
    }
    // moves joints of a pose: { N: [dx, dy], ... }
    function nudge(p, by) {
        const q = { ...p };
        for (const j in by) q[j] = [p[j][0] + by[j][0], p[j][1] + by[j][1]];
        return q;
    }

    // ---- cycles: name -> [number of pictures, picture i] ---------------------------------------
    const LEG = 23.5;
    function walk(i, n) {
        const a = i / n, bob = Math.cos(a * TAU * 2) * 0.8;
        const H = [24, 40 + bob], N = [25.5, 21 + bob];
        const foot = t => {
            t = ((t % 1) + 1) % 1;
            if (t < 0.5) return [24.5 + 8.5 - t * 34, 62];                // on the ground, sliding back
            const s = (t - 0.5) * 2;
            return [16 + 17 * (0.5 - Math.cos(s * Math.PI) / 2), 62 - Math.sin(Math.pow(s, 0.7) * Math.PI) * 6.5];
        };
        const FF = foot(a), BF = foot(a + 0.5), sw = Math.cos(a * TAU);  // the near arm goes against the near leg
        const hand = k => [26.5 - k * 7.5, 36 - Math.abs(k) * 2 - Math.max(0, -k) * 3];
        const arm = k => [24 - k * 5, 31 + bob];
        return { H, N, HD: [N[0] + HEAD[0] + 0.3, N[1] + HEAD[1]], FE: arm(sw), FH: hand(sw), BE: arm(-sw), BH: hand(-sw),
            FF, BF, FK: joint(H, FF, LEG, [1, -0.1]), BK: joint(H, BF, LEG, [1, -0.1]), wa: -60 - sw * 12, face: 'calm', flow: 0.35 + Math.sin(a * TAU * 2) * 0.12 };
    }
    // name: how many pictures, how to pose each, and its pace: ms there and back again through them,
    // or ms a picture for the dazed, who go round and round
    const CYCLES = {
        walk: [10, i => walk(i, 10)],
        idle: [5, i => {
            const b = i / 4;
            return { ...nudge(POSES.idle, { N: [0.2 * b, 0.9 * b], HD: [0.3 * b, 1.2 * b], FE: [0, 0.9 * b], FH: [0.4 * b, 1.2 * b], BE: [0, 0.8 * b], BH: [0.5 * b, 0.6 * b] }), flow: b * 0.1 };
        }, 850],
        dazed: [8, i => {
            const s = Math.sin(i / 8 * TAU);
            return { ...nudge(POSES.dazed, { N: [s * 1.4, 0], HD: [s * 2.4, Math.cos(i / 8 * TAU) * 0.8], FE: [s, 0], FH: [s * 2, 0], BE: [s, 0], BH: [s * 2, 0] }), stars: i / 8 };
        }, 110],
        win: [4, i => {
            const b = i / 3;
            return nudge(POSES.win, { H: [0, -b * 0.6], N: [0, -b], HD: [0, -b * 1.4], FE: [b, -b * 2], FH: [b * 2, -b * 3], BE: [-b, -b * 2], BH: [-b * 2, -b * 3] });
        }, 260],
    };

    // Pictures have names: 'punch1' a key, 'walk:3' a step of a cycle, 'ready~punch1~1' on the way
    // from one key to the next. The last in-between is the key itself with the streak still hanging.
    const STEPS = [0.4, 0.75, 1];
    const at = {};
    function get(name) {
        if (at[name]) return at[name];
        let p;
        if (name.includes('~')) {
            const [a, b, i] = name.split('~'), t = STEPS[i];
            p = between(POSES[a], POSES[b], t);
            const j = STRIKE[b];
            if (j) p.streak = [0, 0.25, 0.5, 0.75, 1].map(k => lerp(POSES[a][j], p[j], k));
        } else if (name.includes(':')) {
            const [c, i] = name.split(':');
            p = CYCLES[c][1](+i);
        } else p = POSES[name];
        return (at[name] = p);
    }
    // the picture of a cycle after so many ms
    function cycle(name, clock) {
        const [n, , ms] = CYCLES[name];
        return name + ':' + (name === 'dazed' ? Math.floor(clock / ms) % n : Math.round((0.5 - Math.cos(clock / ms * Math.PI) / 2) * (n - 1)));
    }
    // the picture of a walk after so many units; a full cycle is 34 of them, so the feet grip the ground
    function stride(way) { const n = CYCLES.walk[0]; return 'walk:' + Math.floor((way / 34 % 1 + 1) % 1 * n) % n; }
    return { KEYS: POSES, JOINTS, CYCLES, get, cycle, stride };
})();

// Picks the picture for a fighter from its state. One per fighter.
class Motion {
    constructor() { this.key = 'idle'; this.from = null; this.t = 0; this.clock = 0; }

    pick(f, dt) {
        this.t += dt; this.clock += dt;
        // on the very step a walk ends in a grab the rules still hold a walking frame
        const key = f.state === 'walk' ? 'walk' : Poses.KEYS[f.frame] ? f.frame : 'idle';
        if (key !== this.key) {
            // blows land at once; everything else is drawn on the way there
            this.from = ['hurt', 'dazed', 'walk'].includes(key) || !Poses.KEYS[this.key] ? null : this.key;
            this.key = key; this.t = 0;
        }
        if (key === 'walk') return Poses.stride(f.walkT / 1000 * f.speed / f.scale);
        if (this.from) {
            const i = this.t < 18 ? 0 : this.t < 38 ? 1 : this.t < 85 && Poses.get(`${this.from}~${key}~2`).streak ? 2 : 3;
            if (i < 3) return `${this.from}~${key}~${i}`;
        }
        return Poses.CYCLES[key] ? Poses.cycle(key, this.clock) : key;
    }
}
