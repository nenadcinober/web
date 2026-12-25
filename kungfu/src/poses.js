// How everybody stands, strikes and falls. POSES are part of the rules: blows land where these joints
// are and a body is hit where they put it, so they stay as they are whatever the picture looks like.
// Joints are relative to the feet, facing right, for a fighter about 62 units tall.
const IDLE = {
    hip: [0, -30], neck: [2, -50], head: [3, -56], fe: [9, -43], fh: [13, -49], be: [-3, -42], bh: [4, -45],
    fk: [7, -16], ff: [10, 0], bk: [-5, -15], bf: [-9, 0],
};
const pose = over => Object.assign({}, IDLE, over);
const POSES = {
    idle: IDLE,
    idle2: pose({ hip: [0, -29], neck: [2, -49], head: [3, -55], fe: [9, -42], fh: [13, -48], be: [-3, -41], bh: [4, -44], fk: [7, -15], bk: [-5, -14] }),
    walk1: pose({ fk: [9, -15], ff: [14, 0], bk: [-3, -15], bf: [-5, 0] }),
    walk2: pose({ fk: [4, -16], ff: [4, 0], bk: [-7, -14], bf: [-13, 0] }),
    crouch: { hip: [-1, -15], neck: [4, -30], head: [6, -36], fe: [11, -25], fh: [15, -30], be: [0, -23], bh: [7, -27], fk: [11, -11], ff: [9, 0], bk: [-7, -7], bf: [-11, 0] },
    jump: { hip: [0, -34], neck: [1, -54], head: [2, -60], fe: [8, -47], fh: [12, -53], be: [-4, -46], bh: [3, -50], fk: [9, -28], ff: [4, -19], bk: [-4, -26], bf: [-10, -19] },
    punchWind: pose({ neck: [0, -50], head: [1, -56], fe: [5, -43], fh: [8, -47], be: [-3, -42], bh: [3, -46] }),
    punch: { hip: [-1, -30], neck: [3, -50], head: [4, -56], fe: [14, -49], fh: [24, -51], be: [-5, -43], bh: [-2, -37], fk: [7, -16], ff: [11, 0], bk: [-6, -15], bf: [-12, 0] },
    kickWind: { hip: [-1, -31], neck: [-3, -50], head: [-4, -56], fe: [4, -44], fh: [9, -48], be: [-7, -42], bh: [-6, -37], fk: [9, -32], ff: [6, -19], bk: [-3, -16], bf: [-4, 0] },
    kick: { hip: [-3, -31], neck: [-8, -49], head: [-10, -55], fe: [-2, -44], fh: [4, -47], be: [-12, -42], bh: [-16, -36], fk: [10, -31], ff: [27, -33], bk: [-3, -16], bf: [-4, 0] },
    highWind: { hip: [-2, -31], neck: [-5, -50], head: [-6, -56], fe: [3, -45], fh: [8, -49], be: [-9, -42], bh: [-9, -36], fk: [8, -40], ff: [7, -27], bk: [-3, -16], bf: [-4, 0] },
    highkick: { hip: [-3, -32], neck: [-11, -48], head: [-14, -53], fe: [-4, -44], fh: [2, -48], be: [-15, -41], bh: [-19, -34], fk: [8, -42], ff: [23, -54], bk: [-3, -16], bf: [-4, 0] },
    lowpunch: { hip: [-1, -15], neck: [5, -30], head: [7, -36], fe: [14, -21], fh: [23, -15], be: [0, -23], bh: [6, -26], fk: [11, -11], ff: [9, 0], bk: [-7, -7], bf: [-11, 0] },
    sweepWind: { hip: [-2, -13], neck: [-4, -29], head: [-5, -35], fe: [4, -22], fh: [6, -14], be: [-6, -21], bh: [-9, -6], fk: [9, -10], ff: [13, -2], bk: [-7, -7], bf: [-11, 0] },
    sweep: { hip: [-4, -12], neck: [-9, -28], head: [-11, -34], fe: [-4, -20], fh: [-1, -10], be: [-12, -20], bh: [-14, -4], fk: [12, -7], ff: [28, -3], bk: [-8, -6], bf: [-12, 0] },
    flykick: { hip: [0, -34], neck: [-7, -52], head: [-9, -58], fe: [-1, -47], fh: [5, -50], be: [-12, -46], bh: [-16, -40], fk: [11, -33], ff: [25, -31], bk: [-3, -26], bf: [-9, -19] },
    flypunch: { hip: [0, -34], neck: [3, -54], head: [4, -60], fe: [14, -53], fh: [24, -55], be: [-4, -47], bh: [0, -42], fk: [9, -28], ff: [4, -19], bk: [-4, -26], bf: [-10, -19] },
    hit: { hip: [-3, -30], neck: [-8, -48], head: [-11, -53], fe: [-2, -42], fh: [3, -46], be: [-13, -41], bh: [-10, -35], fk: [5, -16], ff: [7, 0], bk: [-6, -15], bf: [-10, 0] },
    down: { hip: [2, -3], neck: [-17, -4], head: [-23, -5], fe: [-10, -8], fh: [-4, -3], be: [-14, -2], bh: [-8, -1], fk: [11, -7], ff: [20, -2], bk: [12, -3], bf: [21, -1] },
    salute: { hip: [0, -30], neck: [1, -50], head: [1, -56], fe: [7, -42], fh: [6, -47], be: [-2, -42], bh: [5, -47], fk: [3, -15], ff: [4, 0], bk: [-3, -15], bf: [-4, 0] },
    swing: { hip: [-1, -30], neck: [-3, -50], head: [-4, -56], fe: [0, -58], fh: [-4, -64], be: [-6, -52], bh: [-5, -62], fk: [7, -16], ff: [11, 0], bk: [-6, -15], bf: [-12, 0] },
    thrust: { hip: [-1, -30], neck: [4, -50], head: [5, -56], fe: [13, -47], fh: [20, -49], be: [4, -44], bh: [13, -46], fk: [8, -16], ff: [13, 0], bk: [-6, -15], bf: [-13, 0] },
    lowswing: { hip: [-2, -24], neck: [6, -41], head: [9, -46], fe: [12, -30], fh: [18, -22], be: [6, -32], bh: [14, -25], fk: [10, -12], ff: [13, 0], bk: [-7, -11], bf: [-12, 0] },
    smash: { hip: [-1, -29], neck: [5, -48], head: [7, -54], fe: [13, -43], fh: [19, -36], be: [6, -42], bh: [15, -38], fk: [8, -16], ff: [13, 0], bk: [-6, -15], bf: [-13, 0] },
    throwback: { hip: [0, -30], neck: [-2, -50], head: [-3, -56], fe: [-8, -48], fh: [-14, -54], be: [4, -43], bh: [10, -46], fk: [7, -16], ff: [11, 0], bk: [-6, -15], bf: [-12, 0] },
    belly: { hip: [-8, -36], neck: [10, -38], head: [16, -40], fe: [16, -34], fh: [23, -38], be: [12, -42], bh: [20, -45], fk: [-18, -34], ff: [-26, -31], bk: [-16, -38], bf: [-24, -42] },
};
// how far a weapon reaches past the fist; part of the rules as well
const WEAPON_LEN = { motka: 28, cijep: 18, lanac: 40, kosa: 20, bat: 18, valjak: 9 };

// The painted side of it: the same skeletons in the figures' space (the middle of a fighter at x = 24,
// the soles at y = 62), and pictures between and around them. Nothing here changes a fight.
const Poses = (() => {
    const { mix, lerp, joint } = Brush, TAU = Math.PI * 2, X = 24, Y = 62;
    const JOINTS = ['H', 'N', 'HD', 'BE', 'BH', 'FE', 'FH', 'BK', 'BF', 'FK', 'FF'];
    const FROM = { H: 'hip', N: 'neck', HD: 'head', BE: 'be', BH: 'bh', FE: 'fe', FH: 'fh', BK: 'bk', BF: 'bf', FK: 'fk', FF: 'ff' };
    // what the face, the hands and the loose cloth do; flow is how hard sashes and skirts stream back;
    // then whether the hands are open, and whether they have let go of the tool
    const ACT = {
        idle: ['calm', 0], crouch: ['grit', -0.2], jump: ['grit', 0.4], punchWind: ['grit', -0.1], punch: ['shout', 0.5], kickWind: ['grit', 0], kick: ['shout', 0.6],
        highWind: ['grit', 0], highkick: ['shout', 0.7], lowpunch: ['shout', 0.4], sweepWind: ['grit', -0.2], sweep: ['shout', 0.7], flykick: ['shout', 1], flypunch: ['shout', 0.8],
        hit: ['hurt', -0.7, true], down: ['ko', 1.2, true, true], swing: ['grit', -0.4], thrust: ['shout', 0.7], lowswing: ['shout', 0.7], smash: ['shout', 0.8],
        throwback: ['grit', -0.4], belly: ['shout', 1.1],
    };
    // two that only the pictures know: falling through the air, and cheering after a win
    const EXTRA = {
        fall: { hip: [2, -18], neck: [-12, -28], head: [-18, -31], fe: [-12, -36], fh: [-17, -42], be: [-7, -20], bh: [-14, -15], fk: [11, -23], ff: [18, -28], bk: [10, -15], bf: [19, -17] },
        win: { hip: [0, -30], neck: [1, -50], head: [1, -56], fe: [11, -54], fh: [14, -65], be: [-9, -54], bh: [-13, -65], fk: [5, -15], ff: [7, 0], bk: [-4, -15], bf: [-6, 0] },
    };
    Object.assign(ACT, { fall: ['hurt', -1, true], win: ['win', 0, false, true] });
    const KEYS = {};
    for (const name in ACT) {
        const S = EXTRA[name] || POSES[name], p = KEYS[name] = { face: ACT[name][0], flow: ACT[name][1], open: ACT[name][2], bare: ACT[name][3] };
        for (const j of JOINTS) p[j] = [S[FROM[j]][0] + X, S[FROM[j]][1] + Y];
        p.HD = lerp(p.N, p.HD, 1.28);           // painted heads are big, so they sit a little higher
    }

    function between(a, b, t) {
        const p = { ...b, flow: mix(a.flow, b.flow, t) };
        for (const j of JOINTS) p[j] = lerp(a[j], b[j], t);
        return p;
    }
    function nudge(p, by) {
        const q = { ...p };
        for (const j in by) q[j] = [p[j][0] + by[j][0], p[j][1] + by[j][1]];
        return q;
    }

    // ---- cycles: name -> [number of pictures, picture i, ms there and back] --------------------------
    const STRIDE = 42;                          // units in a full step cycle, so the feet grip the ground
    function walk(i, n) {
        const a = i / n, bob = Math.cos(a * TAU * 2) * 0.8, up = { N: [0, bob], HD: [0, bob], H: [0, bob], FE: [0, bob], BE: [0, bob] }, sw = Math.cos(a * TAU);
        const foot = t => {
            t = ((t % 1) + 1) % 1;
            if (t < 0.5) return [X + 11 - t * STRIDE, Y];                 // on the ground, sliding back
            const s = (t - 0.5) * 2;
            return [X - 10 + 21 * (0.5 - Math.cos(s * Math.PI) / 2), Y - Math.sin(Math.pow(s, 0.7) * Math.PI) * 7];
        };
        const p = nudge(KEYS.idle, { ...up, FH: [sw * 1.4, bob - sw], BH: [-sw * 1.6, bob + sw] });
        p.FF = foot(a); p.BF = foot(a + 0.5);
        p.FK = joint(p.H, p.FF, 31.5, [1, -0.1]); p.BK = joint(p.H, p.BF, 31.5, [1, -0.1]);
        p.flow = 0.3 + Math.sin(a * TAU * 2) * 0.12;
        return p;
    }
    const CYCLES = {
        walk: [10, i => walk(i, 10)],
        idle: [5, i => {
            const b = i / 4;
            return { ...nudge(KEYS.idle, { H: [0, b * 0.5], N: [0.2 * b, 1.1 * b], HD: [0.3 * b, 1.4 * b], FE: [0, b], FH: [0.5 * b, 1.5 * b], BE: [0, b], BH: [0.5 * b, 0.8 * b], FK: [0.3 * b, 0.4 * b], BK: [0.2 * b, 0.4 * b] }), flow: b * 0.12 };
        }, 420],
        win: [4, i => {
            const b = i / 3;
            return nudge(KEYS.win, { H: [0, -b * 0.6], N: [0, -b], HD: [0, -b * 1.4], FE: [b, -b * 2], FH: [b * 2, -b * 3], BE: [-b, -b * 2], BH: [-b * 2, -b * 3] });
        }, 240],
    };

    // Pictures have names: 'punch' a key, 'walk:3' a step of a cycle, 'kickWind~kick~1' on the way from
    // one key to the next. A '!' at the end says that the weapon is swung out.
    const STEPS = [0.4, 0.75], at = {};
    function get(name) {
        if (at[name]) return at[name];
        const bare = name.replace('!', '');
        let p;
        if (bare.includes('~')) { const [a, b, i] = bare.split('~'); p = between(KEYS[a], KEYS[b], STEPS[i]); }
        else if (bare.includes(':')) { const [c, i] = bare.split(':'); p = CYCLES[c][1](+i); }
        else p = KEYS[bare];
        return (at[name] = { ...p, active: name.endsWith('!') });
    }
    const cycle = (name, clock) => { const [n, , ms] = CYCLES[name]; return name + ':' + Math.round((0.5 - Math.cos(clock / ms * Math.PI) / 2) * (n - 1)); };
    const stride = way => { const n = CYCLES.walk[0]; return 'walk:' + Math.floor((way / STRIDE % 1 + 1) % 1 * n) % n; };
    return { KEYS, JOINTS, CYCLES, X, Y, get, cycle, stride };
})();

// Picks the picture for a fighter from what the rules say about it. One per fighter.
class Motion {
    constructor() { this.key = 'idle'; this.from = null; this.t = 0; this.clock = 0; this.way = 0; }

    pick(f, ms) {
        this.t += ms; this.clock += ms;
        this.way += f.vx * f.face * ms / 1000 / f.size;
        const key = f.state === 'down' ? f.air ? 'fall' : 'down' : f.state === 'win' ? 'win' : f.state === 'walk' ? 'walk' : Poses.KEYS[f.poseKey] ? f.poseKey : 'idle';
        if (key !== this.key) {
            this.from = ['hit', 'walk'].includes(key) || !Poses.KEYS[this.key] ? null : this.key;   // a blow taken shows at once
            this.key = key; this.t = 0;
        }
        const out = f.move && f.phase !== 'wind' && f.move.strike === 'weapon' && f.move.pose === key ? '!' : '';
        if (key === 'walk') return Poses.stride(this.way);
        if (this.from) {
            const i = this.t < 16 ? 0 : this.t < 36 ? 1 : 2;
            if (i < 2) return `${this.from}~${key}~${i}${out}`;
        }
        return Poses.CYCLES[key] ? Poses.cycle(key, this.clock) : key + out;
    }
    // the pictures a fighter needs once a fight is on, so that they can be painted before it starts
    static wanted(moves, player) {
        const list = [], add = (...n) => { for (const q of n) if (!list.includes(q)) list.push(q); }, way = (a, b, o = '') => add(`${a}~${b}~0${o}`, `${a}~${b}~1${o}`);
        for (let i = 0; i < Poses.CYCLES.walk[0]; i++) add('walk:' + i);
        for (let i = 0; i < Poses.CYCLES.idle[0]; i++) add('idle:' + i);
        add('hit', 'crouch', 'jump'); way('idle', 'crouch'); way('crouch', 'idle');
        for (const n of moves) {
            const m = MOVES[n], o = m.strike === 'weapon' ? '!' : '', a = m.windPose || m.pose, rest = m.crouch && player ? 'crouch' : m.air && player ? 'jump' : 'idle';
            if (a !== m.pose) { add(a); way(rest, a); way(a, m.pose, o); } else way(rest, a, o);
            add(m.pose + o); way(m.pose, m.air || m.crouch ? 'crouch' : 'idle');
        }
        way('hit', 'idle'); way('hit', 'fall'); add('fall', 'down'); way('fall', 'down'); way('jump', 'idle');
        return list;
    }
}
