// The people and animals. Every figure faces right and is painted in picture pixels inside a box
// whose bottom edge it stands on; a frame has a margin round that box for hats, wings and tassels.
const Figures = (() => {
    const { INK, TAU, shade, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, joint, add, sub, mix, lerp } = Brush;

    // ---- the poses of a person ------------------------------------------------------------------
    // f: feet as [x from the middle, lift]; h: hands as [x from the middle, y from the shoulders],
    // the near one first; bob lowers the body; flow is how hard the tassels fly up (1) or down (-1);
    // look moves the pupils; tilt turns the head, lean the whole body; open is the mouth.
    const REST = { bob: 0, flow: 0, look: 0, tilt: 0, lean: 0, open: 0 };
    const pose = o => ({ ...REST, ...o });
    const mixPose = (a, b, t) => ({
        f: a.f.map((p, i) => lerp(p, b.f[i], t)), h: a.h.map((p, i) => lerp(p, b.h[i], t)),
        ...Object.fromEntries(Object.keys(REST).map(k => [k, mix(a[k], b[k], t)])),
    });
    const IDLE_N = 8, WALK_N = 12, AIR_N = 13, CLIMB_N = 4, WAVE_N = 6;
    const POSES = {};
    for (let i = 0; i < IDLE_N; i++) {
        const s = Math.sin(i / IDLE_N * TAU);
        POSES['idle' + i] = pose({ f: [[-8, 0], [7, 0]], h: [[-14, 24 + s * 0.8], [15, 24 + s * 0.8]], bob: 0.6 + s * 0.8, tilt: s * 0.015, blink: i === 5 });
    }
    // a step: the foot is planted for part of the cycle and slides back under the body, then swings
    // forward through the air
    const step = (t, reach, lift, plant) => {
        t = ((t % 1) + 1) % 1;
        if (t < plant) return [mix(reach, -reach, t / plant), 0];
        const u = (t - plant) / (1 - plant);
        return [mix(-reach, reach, u * u * (3 - 2 * u)), Math.sin(u * Math.PI) * lift];
    };
    for (let i = 0; i < WALK_N; i++) {
        const t = i / WALK_N, s = Math.cos(t * TAU), dip = Math.cos(t * TAU * 2);
        POSES['walk' + i] = pose({
            f: [step(t + 0.5, 12, 8, 0.56), step(t, 12, 8, 0.56)],
            h: [[-11 + s * 12, 23 - Math.abs(s) * 4], [13 - s * 12, 23 - Math.abs(s) * 4]],
            bob: dip * 1.5 + 1, flow: 0.12 + dip * 0.12, tilt: dip * 0.02, lean: 0.03,
        });
        POSES['run' + i] = pose({
            f: [step(t + 0.5, 18, 16, 0.42), step(t, 18, 16, 0.42)],
            h: [[-11 + s * 20, 12 - s * 5], [13 - s * 19, 12 + s * 5]],
            bob: dip * 2.6 + 1, flow: 0.75 + dip * 0.2, tilt: -0.04 + dip * 0.02, lean: 0.16, open: 0.3,
        });
    }
    // the whole arc of a jump in small steps, from pushing off to dropping
    const AIR = [
        { f: [[-11, -1], [5, 9]], h: [[-20, -8], [18, -27]], flow: -1, look: -1.4, tilt: -0.1, open: 0.6 },
        { f: [[-12, 5], [9, 15]], h: [[-25, -4], [20, -29]], flow: -0.6, look: -1.1, tilt: -0.06, open: 0.5 },
        { f: [[-12, 9], [9, 13]], h: [[-27, -5], [26, -12]], flow: 0.1, open: 0.2 },
        { f: [[-10, 4], [9, 7]], h: [[-27, -15], [27, -17]], flow: 0.8, look: 1.3, tilt: 0.06, open: 0.2 },
        { f: [[-8, 0], [8, 2]], h: [[-23, -23], [24, -24]], flow: 1.1, look: 1.6, tilt: 0.09, open: 0.8 },
    ].map(pose);
    for (let i = 0; i < AIR_N; i++) {
        const t = i / (AIR_N - 1) * (AIR.length - 1), k = Math.min(AIR.length - 2, Math.floor(t));
        POSES['air' + i] = mixPose(AIR[k], AIR[k + 1], t - k);
    }
    for (let i = 0; i < CLIMB_N; i++) {
        const s = Math.sin(i / CLIMB_N * TAU);
        POSES['climb' + i] = pose({ f: [[1, 12 + s * 4], [9, 6 - s * 4]], h: [[15, -19 + s * 7], [18, -11 - s * 7]], flow: 0.7, look: 1.2 });
    }
    for (let i = 0; i < WAVE_N; i++) {
        const s = Math.sin(i / WAVE_N * TAU);
        POSES['wave' + i] = pose({ f: [[-8, 0], [7, 0]], h: [[-14, 24], [21 + s * 6, -28 + Math.abs(s) * 2]], tilt: 0.04 + s * 0.04, open: 0.9, look: -0.4 });
        POSES['cheer' + i] = pose({ f: [[-9, Math.max(0, s) * 7], [9, Math.max(0, s) * 7]], h: [[-20 - s * 4, -27], [20 + s * 4, -27]], bob: Math.max(0, s) * -7, flow: -s * 0.7, open: 1 });
    }
    Object.assign(POSES, {
        crouch: pose({ f: [[-10, 0], [10, 0]], wide: true, h: [[-22, 13], [22, 13]], bob: 7, flow: 0.4 }),
        skid: pose({ f: [[-4, 0], [17, 0]], h: [[-25, 2], [22, -9]], bob: 4, flow: -0.6, lean: -0.2, look: 0.6, open: 0.7 }),
        throw: pose({ f: [[-10, 0], [12, 0]], h: [[-18, 14], [29, -1]], bob: 2, flow: 0.4, lean: 0.12, open: 1 }),
        dead: pose({ f: [[-13, 3], [13, 3]], h: [[-27, -16], [27, -16]], flow: 0.6, open: 1, dead: true }),
        // Crni only: arms spread like a bear, and the roar when he throws fire
        loom0: pose({ f: [[-10, 0], [8, 3]], h: [[-26, 2], [27, 0]], flow: 0.2, tilt: 0.03, lean: 0.05, open: 0.4 }),
        loom1: pose({ f: [[-6, 0], [5, 0]], h: [[-27, -2], [28, -4]], bob: 1.6, flow: 0.3, tilt: 0, lean: 0.05, open: 0.6 }),
        loom2: pose({ f: [[-8, 3], [10, 0]], h: [[-26, 0], [27, 2]], flow: 0.2, tilt: -0.03, lean: 0.05, open: 0.4 }),
        loom3: pose({ f: [[-5, 0], [6, 0]], h: [[-27, -4], [28, -2]], bob: 1.6, flow: 0.1, tilt: 0, lean: 0.05, open: 0.6 }),
        roar: pose({ f: [[-11, 0], [11, 0]], h: [[-24, 8], [32, -7]], bob: 2, flow: 0.6, lean: 0.14, open: 1.4 }),
        leap: pose({ f: [[-12, 9], [9, 14]], h: [[-28, -16], [28, -18]], flow: 0.9, open: 1 }),
    });
    // vertical speed from -1 (pushing off) to 1 (falling fast)
    const airFrame = v => 'air' + Math.round((Math.max(-1, Math.min(1, v)) + 1) / 2 * (AIR_N - 1));

    // ---- the looks --------------------------------------------------------------------------------
    const DUDEK = { skin: '#f6bd90', hair: '#4e3524', mustache: '#5a3a22', hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8',
        vest: '#2c2a3c', trim: '#f0b830', sash: '#d62a22', pants: '#f6f0de', boots: '#2c2024', nose: '#ee9a74', eye: INK };
    const FIRE = { ...DUDEK, hat: '#a81c18', band: '#ffc83a', shirt: '#fff2cc', vest: '#d8341e', trim: '#ffe070', sash: '#f6a81c', pants: '#fff6de', plume: '#ff8a1c' };
    const CRNI = { skin: '#c9a08c', hair: '#120c10', mustache: '#120c10', hat: '#15101a', band: '#8a1014', shirt: '#4a4054',
        vest: '#1a161e', trim: '#a01818', sash: '#8a1014', pants: '#3a3340', boots: '#120e12', nose: '#b07a6c', eye: '#e81c10', angry: true };

    // Where the joints of a figure are, measured on the drawing board. The small Dudek has a head as
    // big as the large one, on a short body: everything is drawn at `k`.
    const BUILDS = {
        big:   { w: 64, h: 96, k: 1, foot: 95, hip: 60, sh: 41, leg: 31, arm: 29, step: 1, mx: 30, my: 24 },
        small: { w: 64, h: 48, k: 0.62, foot: 76.5, hip: 60, sh: 44.5, leg: 17.5, arm: 22, step: 0.72, mx: 14, my: 14 },
        boss:  { w: 96, h: 136, k: 1.41, foot: 95.5, hip: 60, sh: 41, leg: 31, arm: 29, step: 1, mx: 40, my: 34 },
    };

    // ---- faces, in head units round (0, 0) ----------------------------------------------------------
    const FACE = 'M-11.5 -7Q-13 6 -6 13Q2.5 19 10 12.5Q14.5 4 13 -7Z';
    function skull(x, L, soft) {
        solid(x, ovalPath(-1, -3, 14.4, 11.4), L.hair, 1.9, 2, 0.2, 0.12);
        const p = P(FACE);
        solid(x, p, L.skin, 1.9, 2.6, 0.2, 0.35);
        x.save(); x.clip(p);
        const blush = L.angry ? 'rgba(130,30,50,0.5)' : soft ? 'rgba(240,80,90,0.7)' : 'rgba(232,62,58,0.72)';
        glow(x, -6.5, 5.5, 6, blush, 'rgba(232,62,58,0)'); glow(x, 12, 5, 5, blush, 'rgba(232,62,58,0)');
        x.restore();
    }
    function eyes(x, L, p) {
        const at = [-1.2, 8.6], y = -1.6;
        if (p.dead) { for (const e of at) { line(x, [[e - 2.6, y - 2.8], [e + 2.6, y + 2.6]], 2, INK); line(x, [[e + 2.6, y - 2.8], [e - 2.6, y + 2.6]], 2, INK); } return; }
        if (p.blink) { for (const e of at) curve(x, `M${e - 3} ${y}q3 2.4 6 0`, 1.7, INK); return; }
        at.forEach((e, i) => {
            oval(x, e, y, i ? 2.9 : 3.4, 4.1, L.angry ? '#ffd98a' : '#fffdf6', 1.1);
            oval(x, e + 0.9, y + p.look, 1.8, 2.2, L.eye, 0); oval(x, e + 1.5, y + p.look - 0.9, 0.7, 0.7, '#fff', 0);
        });
    }
    function mouth(x, o, dead, wide = 1) {
        if (o <= 0.15) return;
        paint(x, P(`M${4 - 4.5 * wide} 8Q4 9 ${4 + 4.5 * wide} 8Q${4 + 4 * wide} ${9 + 5 * o} 4 ${9.3 + 5 * o}Q${4 - 4 * wide} ${9 + 5 * o} ${4 - 4.5 * wide} 8Z`), '#7a1a1a', 1);
        if (o > 0.5) oval(x, 4, 8 + 4.4 * o, 2.5, 1.5, dead ? '#f07a80' : '#e2565a', 0);
    }
    function dudekHead(x, L, p) {
        skull(x, L);
        solid(x, ovalPath(-12.4, 1.5, 3.1, 4.2), L.skin, 1.5, 1.2);
        curve(x, 'M-13 0Q-10.6 1 -12 3.4', 0.9, 'rgba(150,60,40,0.8)');
        paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
        eyes(x, L, p);
        if (L.angry) { line(x, [[-6, -8.5], [2.4, -4.4]], 2.6, INK); line(x, [[13, -8], [6.6, -4.6]], 2.6, INK); }
        else { curve(x, 'M-5 -6.4Q-1 -8.8 2 -6.6', 1.9, L.hair); curve(x, 'M6.4 -6.8Q9 -8.6 11.6 -6.4', 1.9, L.hair); }
        mouth(x, p.open, p.dead);
        // the big curled Podravina moustache
        const tip = p.dead ? 5 : -p.flow * 1.2;
        solid(x, P(`M4.6 5.4Q-1 3.6 -5 7.4Q-8 9 -9.6 ${4.4 + tip}Q-10 11.5 -3.6 11.4Q2 11 4.6 8.4Q7.6 11 11 10.8Q17 10 16 ${3.6 + tip}Q14.4 8 12 6.6Q8.6 3.6 4.6 5.4Z`), L.mustache, 1.1, 1, 0.2, 0.25);
        solid(x, ovalPath(5, 3.2, 4.1, 3.7), L.nose, 1.4, 1.2, 0.2, 0.45);
        // hat: felt, a band, a carnation and a feather tucked in; Crni's has horns
        const by = -8.5 - (p.dead ? 9 : Math.max(0, p.flow) * 1.8);
        x.save(); x.translate(0, by); x.rotate(p.dead ? -0.28 : -0.05);
        if (!L.angry) {
            const a = -2.05 - p.flow * 0.2;
            leaf(x, -8, -7, 19, 4.2, a, L.plume || '#f8f2e2', 1.2); leaf(x, -8, -7, 13, 3, a - 0.5, L.plume ? '#ffd84a' : '#58a848', 1.1);
        }
        solid(x, P('M-11.5 0Q-12 -13 -8 -14.5Q0 -11.6 8 -14.5Q12 -13 11.5 0Z'), L.hat, 1.9, 2.6, 0.3, 0.2);
        paint(x, P('M-11.6 -6Q0 -2.6 11.6 -6L11.5 0L-11.5 0Z'), L.band, 1);
        solid(x, P('M-19.5 -2Q-10 -2.6 0 -1Q10 -2.6 19.5 -2Q17 4.6 0 4.6Q-17 4.6 -19.5 -2Z'), L.hat, 1.9, 1.6, 0.3, 0.3);
        if (L.angry) for (const s of [-1, 1]) solid(x, P(`M${s * 6} -13Q${s * 13} -15 ${s * 12} -23Q${s * 18} -13 ${s * 10.5} -7Z`), '#8a1014', 1.4, 1.4);
        else flower(x, -8.5, -5.5, 4.4, L.plume ? '#ffe070' : '#ee3a34', L.plume ? '#e8341c' : '#f6d050', 6);
        x.restore();
    }

    // ---- a man in Podravina linen -------------------------------------------------------------------
    // Drawn in a box of the build B, its top left corner at (0, 0).
    function person(x, L, name, B) {
        const p = POSES[name], lw = 1.9;
        x.save(); x.translate(B.w / 2, 0); x.scale(B.k, B.k);
        // the middle of the body is x = 0; the lean pivots on the soles
        const bob = p.bob * B.step, shY = B.sh + bob * 0.9, hipY = B.hip + bob, tall = hipY - shY;
        const sway = y => (B.foot - y) * p.lean * 0.55;
        const hipX = sway(hipY), cx = sway((shY + hipY) / 2), arm0 = B.arm / 31;
        const feet = p.f.map(f => [f[0] * B.step, B.foot - f[1] * B.step]);
        const hands = p.h.map(h => [cx + h[0] * mix(1, arm0, 0.6), shY + h[1] * arm0]);
        const flow = p.flow, u1 = B.k < 1 ? 1.12 : 1; // the small one wears his clothes a size too big

        const leg = i => {
            const side = i ? 1 : -1, hip = [hipX + side * 4.4, hipY], end = [feet[i][0], feet[i][1] - 5];
            const kn = joint(hip, end, B.leg, [p.wide ? side : 1, -0.2]);
            const cuff = lerp(kn, end, 0.4); // wide linen gaće gathered into the boot
            limb(x, [cuff, end], [8.4, 7.6], L.boots, lw);
            x.save(); x.translate(end[0], end[1]);
            // the toe points down while the foot swings, and turns up on the heel as it lands
            x.rotate(p.f[i][1] > 1 ? Math.min(0.55, p.f[i][1] * 0.035) : 0);
            solid(x, P('M-5 -2Q3 -5 7 -1Q13 0 12.5 5L-5.5 5Z'), L.boots, lw, 1.6, 0.2, 0.28);
            x.restore();
            limb(x, [hip, kn, cuff], [11.5, 10.6, 9.4], i ? L.pants : shade(L.pants, 0.9), lw);
            oval(x, cuff[0] + 1.5, cuff[1] + 1, 1.3, 1.3, L.band, 0);
        };
        const arm = i => {
            const side = i ? 1 : -1, s0 = [cx + side * 9, shY + 3], hd = hands[i];
            const el = joint(s0, hd, B.arm, [i ? 0.4 : -1, 0.7]);
            const wrist = lerp(hd, el, 0.2), v = sub(wrist, el), l = Math.hypot(...v) || 1, u = [v[0] / l, v[1] / l], n = [-u[1], u[0]];
            limb(x, [s0, el, wrist], [10 * u1, 11.5 * u1, 9 * u1], L.shirt, lw); // a full linen sleeve, embroidered at the cuff
            line(x, [add(wrist, n, 4), add(wrist, n, -4)], 2.4, L.band);
            const palm = add(wrist, u, 5.5);
            if (L.angry) for (let k = -1; k <= 1; k++) limb(x, [palm, add(add(palm, u, 6), n, k * 4.5)], [3.4, 1.8], L.skin, 1.2);
            else limb(x, [palm, add(add(palm, u, 1.5), n, side * 4.2)], [3.6, 3], L.skin, 1.3);
            solid(x, ovalPath(palm[0], palm[1], 4.6 * u1, 4.6 * u1), L.skin, lw, 1.3);
        };

        arm(1);
        leg(0); leg(1);
        for (const k of [0, 1]) { // tassels of the sash stream behind the hip
            const a = 2.75 + flow * 0.75 - k * 0.28, b = [hipX - 10, hipY - 3];
            const m = [b[0] + Math.cos(a) * 7, b[1] + Math.sin(a) * 7 + 2], e = [b[0] + Math.cos(a - flow * 0.3) * 15, b[1] + Math.sin(a) * 13 - flow * 4 + 3];
            limb(x, [b, m, e], [4, 4, 3.4], L.sash, 1.3);
            for (let j = -1; j <= 1; j++) line(x, [e, [e[0] - 3.5 + j, e[1] + j * 2 - flow * 1.5]], 1.1, L.trim);
        }
        // linen shirt, embroidered vest, red sash
        const b = hipY + 1, c = cx, m = shY + tall * 0.63, h = hipX;
        solid(x, P(`M${c - 11} ${shY - 1}Q${c} ${shY - 6} ${c + 11} ${shY - 1}Q${c + 14.5} ${m} ${h + 11.5} ${b}L${h - 11.5} ${b}Q${c - 14.5} ${m} ${c - 11} ${shY - 1}Z`), L.shirt, lw, 3);
        solid(x, P(`M${c - 11} ${shY - 1}Q${c - 6} ${shY - 4} ${c - 3} ${shY - 3}Q${c + 1} ${shY + tall * 0.42} ${h - 0.5} ${b}L${h - 11.5} ${b}Q${c - 14.5} ${m} ${c - 11} ${shY - 1}Z`), L.vest, 1.5, 2, 0.3, 0.16);
        solid(x, P(`M${c + 11} ${shY - 1}L${c + 8} ${shY - 3}Q${c + 9} ${shY + tall * 0.42} ${h + 7} ${b}L${h + 11.5} ${b}Q${c + 14.5} ${m} ${c + 11} ${shY - 1}Z`), L.vest, 1.5, 1.4, 0.3, 0.16);
        curve(x, `M${c - 4.3} ${shY - 1}Q${c - 1} ${shY + tall * 0.42} ${h - 2.2} ${hipY - 6}`, 1.1, L.trim);
        flower(x, c - 8, shY + tall * 0.36, 3.1, L.band);
        if (tall > 17) leaf(x, c - 8, shY + 11, 5, 1.8, 1.2, '#4a9a3a', 0.5);
        for (let i = 0; i < 3; i++) oval(x, mix(c, h, i / 3) + 3.6, shY + 2 + i * tall * 0.27, 1.1, 1.1, L.trim, 0.6);
        solid(x, boxPath(h - 12.6, hipY - 6, 25.2, 7.4, 3), L.sash, 1.6, 1.6);
        line(x, [[h - 11, hipY - 2.4], [h + 11, hipY - 2.4]], 0.9, L.trim);
        arm(0);
        x.translate(sway(shY - 5) + 1, shY - 5); x.rotate(p.tilt + p.lean * 0.4); x.translate(0, -12);
        dudekHead(x, L, p);
        x.restore();
    }

    // ---- Regica ---------------------------------------------------------------------------------------
    // Podravina costume: a flowered red kerchief, an embroidered blouse, a pleated skirt and a blue
    // apron. The same box as the big Dudek's.
    const REGICA = { skin: '#fbcaa0', hair: '#6a3a1e', scarf: '#d62a22', eye: '#2f5ab0' };
    function kerchief(x, col, flow) {
        solid(x, P(`M-10 9Q${-17 - flow * 6} ${12 - flow * 3} ${-21 - flow * 8} ${21 - flow * 9}L${-13 - flow * 5} ${20 - flow * 6}L${-11 - flow * 3} ${27 - flow * 8}Q-6 18 -7 11Z`), col, 1.7, 1.8, 0.28, 0.2);
        const p = P('M-9.4 14Q-18.5 6 -16 -7Q-13 -20 1 -19.5Q13 -19 14.6 -7.4Q6 -12.4 -1.4 -9.4Q-8.6 -6 -8.4 2Q-8.4 9 -5 13.6Q-7 16 -9.4 14Z');
        solid(x, p, col, 1.9, 2.6, 0.26, 0.24);
        x.save(); x.clip(p);
        for (const [a, b, r] of [[-11, -9, 3.4], [-3, -15, 3.4], [7, -14.5, 3], [-13, 2, 3], [-9.6, 8, 2]]) flower(x, a, b, r, '#fff6e4', '#f6c42c');
        for (const [a, b, t] of [[-7, -13, 0.4], [2, -17, 1], [-15, -4, 2], [-12, 6, 1.4], [11, -11, 0.6]]) leaf(x, a, b, 4.4, 1.6, t, '#7cc850', 0.6);
        x.restore();
        paint(x, p, null, 1.9);
        curve(x, 'M13.4 -8.6Q5.4 -13.6 -2 -10.6Q-9.6 -7 -9.4 2Q-9.4 9 -6 13', 1.1, 'rgba(255,250,230,0.85)');
        solid(x, ovalPath(-9, 11.4, 3, 2.6), col, 1.4, 1);
    }
    function regica(x, name) {
        const p = POSES[name], bob = p.bob, shY = 43 + bob * 0.8, w = 59 + bob, foot = 95, fly = Math.max(0, -bob) * 0.5;
        x.save(); x.translate(32, 0);
        for (const [i, s] of [[0, -1], [1, 1]]) { // stockings and little black shoes
            const a = p.f[i][0] * 0.7, y = foot - p.f[i][1] * 0.8;
            limb(x, [[a, y - 15], [a, y - 4]], [6, 5], '#fffaf0', 1.5);
            solid(x, P(`M${a - 4} ${y - 5}Q${a + 3} ${y - 7} ${a + 9} ${y - 1}L${a + 9} ${y}L${a - 4.5} ${y}Z`), '#2c2024', 1.6, 1.2, 0.2, 0.3);
        }
        const near = i => {
            const side = i ? 1 : -1, s0 = [side * 7.5, shY + 3], hd = [p.h[i][0] * 0.92, shY + p.h[i][1] * 0.9], el = joint(s0, hd, 27, [i ? 0.6 : -1, 0.6]);
            limb(x, [el, lerp(hd, el, 0.05)], [5.6, 4.6], REGICA.skin, 1.6);
            limb(x, [s0, lerp(s0, el, 0.86)], [10, 12], '#fffaf0', 1.8); // a puffed sleeve tied above the elbow
            const c = lerp(s0, el, 0.98); solid(x, ovalPath(c[0], c[1], 5.4, 3.2, Math.atan2(el[1] - s0[1], el[0] - s0[0]) + Math.PI / 2), '#d62a22', 1.2, 0.8);
            solid(x, ovalPath(hd[0], hd[1], 4, 4), REGICA.skin, 1.6, 1.1);
        };
        near(1);
        // skirt
        const hem = 87 + bob * 0.3 - fly, sk = P(`M-9 ${w}Q-24 ${w + 13} -25 ${hem}Q-12 ${hem + 5} 0 ${hem + 1}Q12 ${hem + 5} 25 ${hem}Q24 ${w + 13} 9 ${w}Z`);
        solid(x, sk, '#fffaf0', 1.9, 3.4, 0.2, 0.3);
        x.save(); x.clip(sk);
        for (let i = -4; i <= 4; i++) curve(x, `M${i * 2} ${w}Q${i * 5} ${w + 13} ${i * 6} ${hem + 5}`, 1, 'rgba(120,90,110,0.35)');
        curve(x, `M-26 ${hem - 6}Q-12 ${hem - 1} 0 ${hem - 5}Q12 ${hem - 1} 26 ${hem - 6}`, 4, '#d62a22'); curve(x, `M-26 ${hem - 11}Q-12 ${hem - 6} 0 ${hem - 10}Q12 ${hem - 6} 26 ${hem - 11}`, 1.6, '#2f62b8');
        x.restore(); paint(x, sk, null, 1.9);
        // apron
        const ap = P(`M-3 ${w}Q-7 ${w + 12} -7 ${hem - 4}Q5 ${hem} 17 ${hem - 4}Q16 ${w + 12} 9 ${w}Z`);
        solid(x, ap, '#3468c0', 1.7, 2.6, 0.24, 0.3);
        x.save(); x.clip(ap);
        for (const [y, c] of [[hem - 9, '#f6c42c'], [hem - 13, '#fff6e4']]) curve(x, `M-9 ${y}Q5 ${y + 4} 19 ${y}`, 1.5, c);
        for (const [a, b, c] of [[4, w + 13, '#e63a30'], [-1.5, w + 8, '#f6c42c'], [10, w + 8, '#f6c42c']]) flower(x, a, b, 3.4, c, '#fff6e4');
        x.restore();
        // blouse, little vest and coral beads
        const t = P(`M-9 ${shY - 1}Q0 ${shY - 5} 9 ${shY - 1}Q12 ${shY + 8} 9 ${w + 1}L-9 ${w + 1}Q-12 ${shY + 8} -9 ${shY - 1}Z`);
        solid(x, t, '#fffaf0', 1.8, 2.4);
        for (const s of [-1, 1]) solid(x, P(`M${s * 9.4} ${shY - 1}L${s * 5} ${shY - 2}Q${s * 7} ${shY + 7} ${s * 1.4} ${w + 1}L${s * 9} ${w + 1}Q${s * 12.4} ${shY + 8} ${s * 9.4} ${shY - 1}Z`), '#b8242c', 1.4, 1.4, 0.26, 0.2);
        for (const s of [-1, 1]) flower(x, s * 7.4, shY + 7, 2.4, '#f6c42c', '#fff6e4');
        solid(x, boxPath(-10, w - 3.4, 20, 5, 2), '#f0b830', 1.4, 1);
        for (let i = -3; i <= 3; i++) oval(x, i * 1.9, shY + 1.6 - Math.abs(i) * 0.6, 1.4, 1.4, '#ee3a34', 0.6);
        near(0);
        x.translate(1, shY - 5); x.rotate(p.tilt); x.translate(0, -12); x.scale(0.94, 0.94);
        skull(x, REGICA, true);
        solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q8 -5.4 4.6 -9.6Q0 -4.4 -6.8 -4.6Q-8.6 -2.6 -9.6 1Z'), REGICA.hair, 1.3, 1.4);
        eyes(x, REGICA, p);
        if (!p.blink) for (const [a, s] of [[-4.6, -1], [11.4, 1]]) line(x, [[a, -4], [a + s * 2, -5.4]], 1.2, INK);
        if (p.open > 0.15) mouth(x, p.open * 0.8, false, 0.8);
        else paint(x, P('M0.6 9.4Q2.6 7.8 4.4 8.9Q6.2 7.8 8 9.2Q4.6 13.2 0.6 9.4Z'), '#d8263a', 1);
        solid(x, ovalPath(5.6, 4, 2.5, 2.3), shade(REGICA.skin, 0.93), 1.2, 0.8, 0.2, 0.4);
        kerchief(x, REGICA.scarf, 0.1 + Math.max(0, p.flow) * 0.6 + fly * 0.2);
        solid(x, ovalPath(-8.6, 8.4, 1.8, 1.8), '#f6c42c', 0.9, 0.6);
        x.restore();
    }

    // ---- the animals --------------------------------------------------------------------------------------
    const GOOSE_N = 6, SNAIL_N = 6, HEDGE_N = 6, FLAP_N = 6;
    const BIRD = '#fdfaf0', ORANGE = '#f28a1c';
    // 56 x 48, soles at the bottom
    function goose(x, i) {
        const t = i / GOOSE_N * TAU, s = Math.sin(t), nod = Math.cos(t * 2) * 1.2;
        for (const k of [-1, 1]) {
            const fx = 22 + k * s * 7, fy = 46 - Math.max(0, k * Math.cos(t)) * 4;
            limb(x, [[22 + k * 2, 36], [fx, fy]], [2.8, 2.6], ORANGE, 1);
            solid(x, P(`M${fx - 3} ${fy + 1.4}L${fx + 8} ${fy + 1.4}L${fx + 1} ${fy - 3}Z`), ORANGE, 1.1, 0.7);
        }
        x.translate(0, Math.abs(s) * 1.2);
        limb(x, [[32, 28], [38, 19], [38 + nod * 0.6, 10]], [11, 7.4, 6.8], BIRD, 1.8);
        solid(x, P('M0 21Q7 26 13 21Q26 15 37 23Q42 33 33 38Q12 43 0 21Z'), BIRD, 2, 3.2, 0.2);
        limb(x, [[32, 28], [37, 20]], [9.4, 6.4], BIRD, 0);
        solid(x, P('M9 25Q21 18 31 26Q24 37 9 25Z'), '#e6decc', 1.5, 1.8);
        for (const q of [0, 1, 2]) curve(x, `M${12 + q * 2} ${27.4 + q * 2.4}q6 2.6 ${11 - q * 2} 0.4`, 1, 'rgba(120,100,90,0.6)');
        x.translate(nod, 0);
        solid(x, ovalPath(40, 9, 6.8, 6.4), BIRD, 1.9, 1.7, 0.2);
        // hissing: an open bill and a frown
        solid(x, P('M45 4.4L55.4 6.4L45.4 9.6Z'), ORANGE, 1.4, 1); solid(x, P('M45.4 10.2L53 13L44 13.6Z'), shade(ORANGE, 0.86), 1.2, 0.7);
        oval(x, 42, 7.4, 2.2, 2.4, '#fff', 0.8); oval(x, 42.8, 7.8, 1.2, 1.5, INK, 0);
        line(x, [[38.6, 3], [44.6, 5.8]], 2.2, INK);
        glow(x, 39, 12, 3.4, 'rgba(236,80,80,0.75)', 'rgba(236,80,80,0)');
    }
    function gooseFlat(x) {
        for (const a of [12, 30]) solid(x, P(`M${a} 46L${a + 10} 46L${a + 3} 42Z`), ORANGE, 1.1, 0.7);
        solid(x, P('M2 38Q10 41 16 37Q30 33 39 39Q42 45 34 46.4L10 46.4Q2 45 2 38Z'), BIRD, 2, 2.4, 0.2);
        solid(x, P('M12 40Q22 36 30 41Q24 46 12 40Z'), '#e6decc', 1.3, 1);
        solid(x, ovalPath(44, 40.6, 7, 5), BIRD, 1.8, 1.4, 0.2); solid(x, P('M49.6 39L56 42L49 43.4Z'), ORANGE, 1.2, 0.8);
        for (const a of [41.6, 46]) { line(x, [[a - 1.6, 38.4], [a + 1.6, 41.4]], 1.4, INK); line(x, [[a + 1.6, 38.4], [a - 1.6, 41.4]], 1.4, INK); }
        for (const [a, b, r] of [[8, 30, -0.6], [26, 26, 0.5], [38, 31, -1.1]]) leaf(x, a, b, 10, 2.6, r, '#fffdf6', 0.9);
    }
    // a shell painted like an Easter egg, r across from the middle, turned by a
    function shell(x, cx, cy, r, a = 0) {
        x.save(); x.translate(cx, cy); x.rotate(a); x.scale(r / 15, r / 15);
        solid(x, ovalPath(0, 0, 15, 14.6), '#e02c26', 2, 3.4, 0.3, 0.34);
        for (const [w, c] of [[4.6, INK], [2.8, '#ffd048']]) curve(x, 'M13 4Q10 12 0 12Q-11.6 11 -11.4 0Q-10.6 -9.6 0 -9.6Q8.6 -9 8.4 0Q7.6 6.6 0 6.4Q-5.6 5.6 -5 0Q-4 -4 0 -3.6Q3 -3 2.6 0', w, c);
        for (let i = 0; i < 9; i++) { const t = 0.5 + i / 9 * TAU; oval(x, Math.cos(t) * 13, Math.sin(t) * 12.7, 1, 1, '#fff6e4', 0); }
        for (const t of [2.4, 3.9, 5.3]) leaf(x, Math.cos(t) * 5.6, Math.sin(t) * 5.6, 4.4, 1.7, t, '#8ad458', 0.5);
        oval(x, -6, -8.6, 3, 1.5, 'rgba(255,255,255,0.55)', 0, INK, -0.6);
        x.restore();
    }
    // 48 x 48
    function snail(x, i) {
        const s = Math.sin(i / SNAIL_N * TAU), g = s * 1.8;
        const body = P(`M${1 + g} 47Q${6 + g} 40 14 40L32 40Q35 34 34 28Q35 20 42 21Q49 23 47 33Q46 44 ${40 + g} 47Z`);
        for (const [a, b, c] of [[38, 24, -3], [44, 24, 3]]) {
            limb(x, [[a, b], [a + c + s, b - 11 + Math.abs(s)]], [3.4, 2.6], '#a8bc5c', 1.2);
            oval(x, a + c + s, b - 13 + Math.abs(s), 3.6, 3.8, '#fffdf6', 1.2); oval(x, a + c + s + 1.2, b - 12.6 + Math.abs(s), 1.6, 1.9, INK, 0);
        }
        solid(x, body, '#b8cc68', 1.9, 2.8, 0.24, 0.34);
        for (let k = 0; k < 6; k++) curve(x, `M${7 + k * 6 + g} 46q1 -2.4 3 -2.4`, 1, 'rgba(70,90,30,0.6)');
        curve(x, 'M40 35q3 2 6 -0.6', 1.4, INK); line(x, [[37, 24.6], [42, 26.4]], 1.6, INK);
        glow(x, 40, 32, 3.4, 'rgba(236,90,80,0.7)', 'rgba(236,90,80,0)');
        shell(x, 19, 27 + Math.abs(s) * 0.8, 15, s * 0.05);
    }
    function snailShell(x, a, peek) {
        if (peek) for (const q of [17, 31]) { oval(x, q, 45, 3.4, 2.6, '#b8cc68', 1.4); }
        shell(x, 24, 32, 15, a);
        if (peek) { paint(x, P('M14 40Q24 34 34 40Q31 46.6 24 46.6Q17 46.6 14 40Z'), '#3a2024', 1.4); for (const q of [20.6, 27.4]) { oval(x, q, 41.6, 2.2, 2.6, '#fffdf6', 0.8); oval(x, q, 42, 1, 1.4, INK, 0); } }
    }
    // 48 x 48, spines well above the back: a clear warning not to jump on it
    function hedgehog(x, i) {
        const t = i / HEDGE_N * TAU, s = Math.sin(t), up = Math.abs(s);
        for (const [q, k] of [[13, 1], [21, -1], [29, 1], [36, -1]]) solid(x, ovalPath(q + k * s * 2.6, 45 - Math.max(0, k * Math.cos(t)) * 2, 3.4, 2.6), '#6a4028', 1.2, 0.8);
        x.translate(0, -up);
        for (const [n, r0, r1, c, o] of [[15, 14, 25, '#4a2c1c', 0], [14, 11, 20.6, '#8a5a34', 0.1], [11, 6, 15, '#c08a50', 0]]) for (let k = 0; k < n; k++) {
            const a = Math.PI * 0.98 + (k + o * 5) / (n - 1) * Math.PI * 0.94, j = (k % 2) * 1.6;
            const c0 = Math.cos(a), s0 = Math.sin(a), w = 3.1, tip = [20 + c0 * (r1 - j) * 1.02, 38 + s0 * (r1 - j) * 1.24];
            solid(x, polyPath([[20 + c0 * r0 - s0 * w, 38 + s0 * r0 + c0 * w], tip, [20 + c0 * r0 + s0 * w, 38 + s0 * r0 - c0 * w]]), c, 1.1, 0.8, 0.2, 0.3);
        }
        solid(x, P('M4 40Q6 33 20 33Q32 32 37 35Q46 36 48 41Q46 45 36 45L10 45Q4 44 4 40Z'), '#e8c094', 1.8, 2.2, 0.2, 0.3);
        solid(x, ovalPath(47, 39.6, 2.6, 2.4), INK, 0, 0.6); oval(x, 46.4, 38.8, 0.8, 0.6, '#fff', 0);
        solid(x, ovalPath(31.6, 33.4, 3.2, 3), '#c8906a', 1.2, 0.8);
        oval(x, 38.6, 37, 1.9, 2.2, '#fff', 0.7); oval(x, 39.2, 37.3, 1.1, 1.4, INK, 0); line(x, [[35, 33.6], [41, 35.8]], 1.9, INK);
        glow(x, 36, 41.4, 3, 'rgba(236,80,70,0.75)', 'rgba(236,80,70,0)'); curve(x, 'M42 42.6q2 0.6 3.4 -0.6', 1.1, INK);
    }

    // a spread wing from the shoulder: long dark finger feathers fanned out behind a light covert
    const flap = i => Math.cos(i / FLAP_N * TAU); // 1 = wings up, -1 = wings down
    function wing(x, sx, sy, up, L, light, dark, lw) {
        const turn = up > 0 ? mix(0.1, 1.2, up) : mix(0.1, -0.85, -up);
        x.save(); x.translate(sx, sy); x.rotate(turn); x.scale(1, up > 0 ? 1 : mix(1, 0.85, -up));
        for (let i = 0; i < 9; i++) { // from the trailing edge out to the tip
            const t = i / 8;
            leaf(x, -L * mix(0.16, 0.66, t), L * mix(0.17, 0.0, t), L * mix(0.3, 0.42, t), L * 0.07, mix(Math.PI * 0.62, Math.PI * 1.03, t), dark, lw * 0.75);
        }
        solid(x, P(`M${L * 0.16} ${L * 0.04}Q${-L * 0.1} ${-L * 0.2} ${-L * 0.46} ${-L * 0.15}Q${-L * 0.72} ${-L * 0.12} ${-L * 0.8} ${L * 0.01}`
            + `Q${-L * 0.7} ${L * 0.12} ${-L * 0.6} ${L * 0.1}Q${-L * 0.52} ${L * 0.23} ${-L * 0.42} ${L * 0.17}Q${-L * 0.33} ${L * 0.29} ${-L * 0.22} ${L * 0.21}Q${-L * 0.1} ${L * 0.3} ${0} ${L * 0.2}Q${L * 0.14} ${L * 0.18} ${L * 0.16} ${L * 0.04}Z`), light, lw, L * 0.045, 0.2, 0.3);
        for (const [a, b] of [[-0.6, -0.01], [-0.42, 0.03], [-0.22, 0.07], [-0.32, -0.07], [-0.12, -0.02]]) curve(x, `M${L * a} ${L * b}q${L * 0.02} ${L * 0.09} ${L * 0.12} ${L * 0.06}`, lw * 0.55, shade(light, 0.72));
        x.restore();
    }
    // 76 x 58 round the body, the wings reach well outside it
    function crow(x, i, dead) {
        const up = dead ? -0.4 : flap(i);
        x.save(); x.translate(0, -up * 1.8);
        wing(x, 38, 28, up * 0.9 + 0.1, 33, '#2c2c46', '#1c1c2c', 1.6);
        for (let k = 0; k < 4; k++) leaf(x, 20, 33 + k * 1.4, 19 - k, 3.4, Math.PI - 0.3 + k * 0.22, '#24243a', 1.3);
        limb(x, [[31, 43], [27, 49]], [2, 2], '#e8a830', 0.9); limb(x, [[37, 43], [34, 50]], [2, 2], '#e8a830', 0.9);
        solid(x, P('M14 34Q22 22 38 23Q54 24 52 34Q48 46 32 46Q20 45 14 34Z'), '#3a3a5a', 2.2, 3, 0.35, 0.26);
        solid(x, ovalPath(52, 25, 10.6, 10), '#3a3a5a', 2.2, 2.4, 0.35, 0.26);
        limb(x, [[44, 32], [48, 29]], [10, 10], '#3a3a5a', 0);
        for (const [a, r] of [[46, -2.5], [50, -2], [54, -1.7]]) leaf(x, a, 17, 7, 2, r, '#24243a', 0.9);
        solid(x, P('M60 20.5Q70 20 75 26.5L60 26.5Z'), '#f2b430', 1.6, 1); solid(x, P('M60 28.5L70 31Q66 34 59 32.6Z'), '#d8902a', 1.5, 1);
        if (dead) { line(x, [[52, 20], [57, 25]], 1.8, '#fff6d0'); line(x, [[57, 20], [52, 25]], 1.8, '#fff6d0'); }
        else { oval(x, 54.5, 22.5, 4.2, 4.3, '#fff6d0', 1.1); oval(x, 55.8, 23, 2, 2.3, '#c01a14', 0); oval(x, 56, 23, 0.9, 1.1, INK, 0); line(x, [[49, 16.2], [59, 20.2]], 2.8, INK); }
        for (const [a, b] of [[27, 33], [33, 37], [39, 32]]) curve(x, `M${a} ${b}q3 3 6 0`, 1, '#6a6a94');
        wing(x, 34, 31, up, 36, '#484868', '#20202f', 1.9);
        x.restore();
    }

    const FROG_N = 4, BOAR_N = 6, SNAKE_N = 8;
    // 48 x 48; i the breath of a sitting frog, or null in the middle of a leap
    function frog(x, i) {
        const leap = i === null, puff = leap ? 0 : Math.sin(i / FROG_N * TAU) * 1.6, SKIN = '#6cb83c';
        const leg = pts => limb(x, pts, [7, 5.4, 4], '#58a032', 1.6), toes = (a, b) => { for (const d of [-0.5, 0, 0.5]) leaf(x, a, b, 7, 2.4, d + (leap ? 2.2 : 0), '#8ad458', 0.9); };
        if (leap) { leg([[15, 32], [5, 40], [9, 49]]); toes(9, 49); leg([[34, 32], [42, 36], [47, 42]]); }
        else { leg([[14, 38], [3, 37], [11, 45]]); toes(10, 45); }
        solid(x, leap ? P('M7 36Q10 20 28 18Q42 18 42 28Q38 38 22 40Q9 42 7 36Z') : P('M5 42Q6 28 22 23Q40 19 43 31Q44 44 34 46L12 46Q5 46 5 42Z'), SKIN, 2, 3, 0.26, 0.4);
        solid(x, P(`M27 ${leap ? 33 : 38}Q${36 + puff} ${leap ? 28 : 31} 43 ${leap ? 28 : 33}Q${44 + puff} ${leap ? 36 : 44} 34 ${leap ? 37 : 45}Q27 ${leap ? 38 : 45} 27 ${leap ? 33 : 38}Z`), '#e8f0a0', 1.3, 1.6);
        if (!leap) { limb(x, [[32, 38], [34, 46]], [5, 4], '#58a032', 1.4); toes(33, 46); leg([[17, 38], [8, 34], [16, 45]]); toes(15, 45.6); }
        for (const [a, b, r] of [[15, 31, 2.6], [22, 27, 2], [20, 35, 1.7], [28, 24.6, 1.6]]) oval(x, a, b, r, r * 0.8, '#3c8a2c', 0);
        for (const a of [30, 38]) { solid(x, ovalPath(a, 19, 5.4, 5.4), SKIN, 1.7, 1.2); oval(x, a + 0.8, 18.8, 3.7, 3.9, '#ffe45a', 1); oval(x, a + 1.8, 19, 1.4, 2.7, INK, 0); }
        line(x, [[26, 13.6], [34, 16.4]], 2, INK); line(x, [[43, 14], [36, 16.4]], 2, INK);
        curve(x, 'M27 30Q36 33 44 28', 1.7, INK); glow(x, 28, 30, 3.4, 'rgba(236,90,70,0.6)', 'rgba(236,90,70,0)');
    }
    // 72 x 48; how: walk, paw (the near leg scrapes the ground), charge or dazed
    function boar(x, i, how) {
        const t = i / BOAR_N * TAU, s = Math.sin(t), HIDE = '#7a5038', low = how === 'paw' ? 3 : 0, runs = { walk: 1, charge: 1.5 }[how] || 0;
        const step = (a, d, up, dark) => { limb(x, [[a, 32], [a + d * 0.5, 39], [a + d, 45 - up]], [8, 6, 4.6], dark ? '#4a2e22' : '#64402c', 1.5); solid(x, P(`M${a + d - 3.4} ${43 - up}h7.4l1.4 4.4h-9.6Z`), '#2c1c1c', 1.1, 0.7); };
        const leg = (a, k, dark) => step(a, runs * k * s * 7, runs * Math.max(0, k * Math.cos(t)) * 4, dark);
        leg(16, -1, true); leg(46, 1, true);
        if (runs) x.translate(0, Math.abs(s) * 1.2);
        curve(x, `M7 22Q0 ${18 + s * 2} 3 ${12 + s * 3}q-4 1 -3 4`, 4, INK); curve(x, `M7 22Q0 ${18 + s * 2} 3 ${12 + s * 3}q-4 1 -3 4`, 2, HIDE);
        // the bristles along the back
        for (let k = 0; k < 15; k++) { const q = 9 + k * 2.9, h = 15 - Math.sin((k + 1) / 15 * Math.PI) * 8.4; solid(x, polyPath([[q - 2.6, h + 5], [q - 3.4 - (how === 'charge' ? 3 : 0), h - 5 - (k % 2) * 2], [q + 2.6, h + 4]]), '#3c241c', 1, 0.6); }
        solid(x, P('M5 24Q6 12 24 9Q42 5 52 14Q56 24 52 34Q40 41 20 38Q5 36 5 24Z'), HIDE, 2.1, 4, 0.3, 0.3);
        for (const [a, b] of [[14, 20], [20, 28], [28, 18], [34, 27], [24, 34], [12, 29], [40, 33]]) curve(x, `M${a} ${b}q-4 0 -6 3`, 1.2, 'rgba(40,18,14,0.6)');
        leg(21, 1); if (how === 'paw') step(41, 8 + s * 9, 1 + Math.max(0, s) * 3); else leg(41, -1);
        x.save(); x.translate(0, low);
        solid(x, P('M42 15Q50 9 58 15Q66 20 70 27Q72 33 67 35Q58 37 50 35Q41 28 42 15Z'), shade(HIDE, 1.08), 2, 3, 0.28, 0.34);
        solid(x, P('M44 15Q40 5 47 3Q53 8 51 15Z'), '#5a3828', 1.6, 1.4); solid(x, ovalPath(68.6, 30.6, 3.6, 5, -0.2), '#e09a8a', 1.6, 1.2); for (const q of [-1.6, 1.6]) oval(x, 69 + q * 0.3, 30.4 + q, 0.8, 0.8, INK, 0);
        solid(x, P('M58 34Q57 27 63 23Q61 30 63 34Z'), '#fff6e0', 1.3, 0.8);
        if (how === 'dazed') { curve(x, 'M52.6 21a3 3 0 1 1 3 3a4.6 4.6 0 1 1 3.6 -5', 1.5, '#fff6d0'); for (let k = 0; k < 3; k++) { const a = t + k / 3 * TAU; flower(x, 54 + Math.cos(a) * 14, 2 + Math.sin(a) * 4, 3.4, '#ffdc48', '#e8801c'); } }
        else { oval(x, 56, 20.4, 3, 3.2, '#fff6d0', 1); oval(x, 57, 20.8, 1.4, 1.7, '#b01a14', 0); line(x, [[50.6, 14.4], [59.6, 18.6]], 2.6, INK); }
        if (how === 'charge') for (const [a, b] of [[73, 24], [75, 30]]) curve(x, `M${a} ${b}q5 -3 8 1`, 2, 'rgba(255,255,255,0.8)');
        x.restore();
    }
    // 48 x 70, standing on its tail; the tongue is out for half of the time
    function snake(x, i) {
        const t = i / SNAKE_N * TAU, at = k => [24 + Math.sin(k * 4.4 + t) * 5.4 * (1 - k * 0.55), 78 - k * 60], pts = [...Array(13).keys()].map(k => at(k / 12)), GREEN = '#4a9c4a';
        limb(x, pts, pts.map((p, k) => 15 - k * 0.32), GREEN, 2.2);
        for (let k = 0; k < 12; k++) { const p = at(k / 12 + 0.03); solid(x, polyPath([[p[0] - 5.4, p[1]], [p[0], p[1] - 3.2], [p[0] + 5.4, p[1]], [p[0], p[1] + 3.2]]), k % 2 ? '#f6d23c' : '#e63a30', 0.9, 0.6); }
        const h = at(1); x.translate(h[0] - 24, h[1] - 18);
        if (i % 4 < 2) { line(x, [[38, 17], [46, 16]], 1.8, '#e02c26'); line(x, [[46, 16], [50, 13]], 1.4, '#e02c26'); line(x, [[46, 16], [50, 18.6]], 1.4, '#e02c26'); }
        solid(x, P('M12 14Q12 3 24 3Q36 4 41 13Q42 20 34 22Q22 26 15 21Q12 18 12 14Z'), GREEN, 2.1, 2.6, 0.26, 0.4);
        for (const a of [15, 20]) solid(x, ovalPath(a, 19, 3.6, 3, 0.4), '#ffd43a', 1.2, 0.8); // the mark of a grass snake
        oval(x, 29, 10.6, 3.6, 3.9, '#fff6d0', 1.1); oval(x, 30.4, 10.8, 1.2, 2.8, INK, 0); line(x, [[23.6, 5.4], [33, 8.4]], 2.3, INK);
        curve(x, 'M28 18.6Q36 19.6 41 14.6', 1.5, INK); solid(x, P('M35 18l1.6 4.6l2 -5.6Z'), '#fff', 0.9, 0.4);
    }

    return { FROG_N, BOAR_N, SNAKE_N, frog, boar, snake, POSES, DUDEK, FIRE, CRNI, BUILDS, IDLE_N, WALK_N, AIR_N, CLIMB_N, WAVE_N, GOOSE_N, SNAIL_N, HEDGE_N, FLAP_N, airFrame,
        person, regica, dudekHead, goose, gooseFlat, snail, snailShell, hedgehog, crow };
})();
