// The town screen, a painted street of the town with all that has been built in it, and the title page.
const Towns = (() => {
    const { INK, TAU, rng, pick, shade, grad, glow, P, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb } = Brush;
    const { STYLE, V, STONE, HEAP, put, wall, tiles, roof, window, door, tower, house, battlements, banner, cross, steps } = Builds;
    const { GOLD } = Figures.kit, { THINGS } = Field, W = 1024;
    const thing = (x, name, a, b, s, seed = 5) => put(x, a, b, s, () => THINGS[name](x, rng(seed)));
    const fire = (x, a, b, h, i = 0) => { glow(x, a, b - h * 0.6, h * 1.7, 'rgba(255,150,40,0.6)', 'rgba(255,120,30,0)'); Figures.flame(x, a, b, h, i); };

    // ---- the land round the town -------------------------------------------------------------------
    // hills one behind another; each is [how high its foot is, how high it rises, width of a field]
    function hills(x, R, cols, at, to) {
        at.forEach(([base, amp, step], n) => {
            const y = a => base - amp * (0.5 + 0.5 * Math.sin(a * 0.0056 + n * 2.3 + 1)) - amp * 0.3 * Math.sin(a * 0.015 + n * 4), top = new Path2D(), c = cols[n];
            top.moveTo(0, to); for (let a = 0; a <= W; a += 8) top.lineTo(a, y(a)); top.lineTo(W, to); top.closePath();
            x.save(); x.clip(top);
            for (let a = -80, i = 0; a < W + 40; i++) {
                const w = step * (0.6 + R() * 0.9), f = c[i % c.length], p = P(`M${a + 44} ${base - amp * 1.5}Q${a + 26} ${base - amp * 0.4} ${a - 10} ${to}H${a + w - 6}Q${a + w + 24} ${base - amp * 0.4} ${a + w + 44} ${base - amp * 1.5}Z`);
                paint(x, p, f, 0.9, 'rgba(50,50,30,0.55)'); x.save(); x.clip(p);
                for (let k = 4; k < w; k += 5) curve(x, `M${a + k + 44} ${base - amp * 1.5}Q${a + k + 26} ${base - amp * 0.4} ${a + k - 10} ${to}`, 1, shade(f, i % 2 ? 0.86 : 1.16)); x.restore(); a += w;
            }
            x.restore(); x.lineWidth = 1.5; x.strokeStyle = INK; x.stroke(top);
            if (n) for (let i = 0; i < 26; i++) { const a = R() * W; Field.tree(x, a, y(a) + 4 + R() * 8, 5 + n * 2 + R() * 3, R, pick(R, cols.greens), cols.leaves); }
        });
    }
    const cloud = (x, a, b, s, c) => put(x, a, b, s, () => { solid(x, P('M-44 10Q-52 -4 -34 -6Q-30 -22 -12 -16Q2 -28 18 -14Q36 -18 38 -2Q52 2 44 10Q0 14 -44 10Z'), c, 1.2, 3, 0.12, 0); });
    const SKYLINE = 236;
    function panorama(x, fac) {
        const F = FACTIONS[fac], L = Field.LANDS[F.terrain], R = rng(fac.length * 331 + 7), dead = fac === 'necropolis';
        x.fillStyle = dead ? grad(x, 0, 0, 0, SKYLINE, '#2a2a4a', '#5a4a72', '#c08a8a') : grad(x, 0, 0, 0, SKYLINE, ...L.sky); x.fillRect(0, 0, W, SKYLINE + 8);
        for (let i = 0; i < 60; i++) curve(x, `M${R() * W} ${R() * 170}q${40 + R() * 60} ${R() * 6 - 3} ${110 + R() * 90} 0`, 1.2 + R(), `rgba(255,255,255,${0.04 + R() * 0.08})`);
        const sun = dead ? '#f0f4e0' : fac === 'inferno' ? '#ff9a40' : '#fff2b0';
        glow(x, 846, 62, 110, dead ? 'rgba(210,240,200,0.5)' : 'rgba(255,230,140,0.7)', 'rgba(255,230,140,0)'); solid(x, ovalPath(846, 62, 28, 28), sun, 1.4, 3, 0.12, 0.2);
        for (const [a, b, s] of [[150, 46, 1.1], [340, 30, 0.8], [610, 48, 1], [960, 104, 0.8]]) cloud(x, a, b, s, dead ? '#8a7a9c' : fac === 'inferno' ? '#8a5060' : '#ffffff');
        const cols = dead ? [['#5a5a78', '#66607c'], ['#6a6070', '#7c6c6c', '#5e5a68'], ['#7a6a58', '#6a6050', '#8a7660']] : [...L.hills]; [cols.greens, cols.leaves] = L.trees || [['#3a2430', '#4a2a38'], ['#5a3438', '#7a3a38', '#3a2430']];
        if (dead) { cols.greens = ['#4a4a54', '#54485a']; cols.leaves = ['#6a6070', '#8a6a5a', '#54485a']; }
        hills(x, R, cols, [[176, 56, 120], [214, 44, 74], [248, 26, 90]], SKYLINE + 24);
        // the ground, and the street up to the hall
        const g = P(`M0 ${SKYLINE + 6}Q256 ${SKYLINE - 6} 512 ${SKYLINE + 2}T1024 ${SKYLINE + 4}V440H0Z`);
        x.save(); x.clip(g); x.save(); x.scale(1.5, 1.2); x.fillStyle = Land.pattern(x, F.terrain); x.fillRect(0, 0, W, 440); x.restore(); if (dead) { x.fillStyle = 'rgba(70,60,110,0.34)'; x.fillRect(0, 0, W, 440); }
        x.fillStyle = grad(x, 0, SKYLINE, 0, 440, 'rgba(255,250,200,0.2)', 'rgba(255,250,200,0)', 'rgba(20,10,40,0.28)'); x.fillRect(0, SKYLINE, W, 210); x.restore(); paint(x, g, null, 1.4);
        const road = P('M430 442Q500 372 494 300H530Q526 372 604 442Z'), lane = P('M0 344Q250 326 512 338T1024 340V362Q770 354 512 360T0 366Z'), stone = { [T.SNOW]: ['#c4cce0', '#dfe6f4', '#aeb8d4'], [T.LAVA]: ['#7a5a62', '#8c6a70', '#64485a'] }[F.terrain] || ['#d4b48c', '#c4a078', '#e4cba4'];
        for (const p of [lane, road]) { paint(x, p, shade(stone[1], 0.72), 1.6); x.save(); x.clip(p); for (let b = 296, r = 0; b < 446; b += 6.5, r++) for (let a = (r % 2) * 7; a < W; a += 14) if (x.isPointInPath(p, a * Brush.K, b * Brush.K) || x.isPointInStroke(p, a * Brush.K, b * Brush.K)) solid(x, ovalPath(a + R() * 2, b + R(), 6, 2.8), pick(R, stone), 0.7, 0.8, 0.22, 0.25); x.restore(); paint(x, p, null, 1.3); }
        const grows = Land.GROWS[F.terrain];
        for (let i = 0; i < 17; i++) { const a = 26 + i * 61 + R() * 26, s = 0.9 + R() * 0.3; put(x, a, 262 + R() * 12, s, () => grows[i * 3 % grows.length](x, R)); }
        for (const [a, b] of [[170, 318], [262, 322], [644, 316], [752, 326], [866, 320], [330, 420], [168, 424], [700, 424], [860, 424]]) put(x, a, b, 0.8 + R() * 0.3, () => grows[(5 + Math.floor(R() * 3)) % grows.length](x, R));
    }

    // ---- what every town has ------------------------------------------------------------------------
    const COMMON = {
        walls: [W, 210, (x, S, n) => {
            battlements(x, S, -10, 210, W + 20, 74);
            for (const [a, h, k] of [[40, 118, 1], [984, 118, 1], [312, 126, 2], [712, 126, 2], [176, 120, 3], [848, 120, 3]]) if (n >= k) tower(x, S, a, 211, 46, h, 52);
            for (const a of [108, 244, 378, 646, 780, 916]) { if (n >= 2) banner(x, a, 134, a % 4 ? S.roof2 : S.trim, 26); window(x, S, a, 184, 1.1, a % 4 === 0); }
        }],
        hall: [230, 196, (x, S, n) => {
            const w = 118 + n * 20, a = 115 - w / 2, h = 44 + n * 9;
            if (n >= 3) { tower(x, S, a + 6, 192, 28, h + 22, 36); tower(x, S, 230 - a - 6, 192, 28, h + 22, 36); }
            if (n >= 2) tower(x, S, 115, 190, 32, h + 50, 40);
            house(x, S, a + 8, 192, w - 16, h, 34, { windows: n + 3, roof: n === 1 ? S.roof2 : S.roof });
            if (n >= 3) { for (let i = 0; i < 4; i++) { const u = 115 + (i - 1.5) * 15; solid(x, boxPath(u - 2.6, 158, 5.2, 31, 1), '#fffaf0', 1, 1.2); } solid(x, P('M84 159L115 141L146 159Z'), n === 4 ? '#ffd84a' : S.trim, 1.3, 1.8); solid(x, heartPath(115, 152, 4), '#e8412e', 0.9, 0.7); }
            solid(x, boxPath(88, 187, 54, 5, 1), '#e6dccc', 1, 1);
            if (n >= 2) for (const u of [a + 16, 214 - a]) banner(x, u, 192 - h - 18, S.trim, 26); if (n === 4) { for (const u of [a + 6, 224 - a]) paint(x, starPath(u, 192 - h - 72, 7), '#ffe26a', 1); glow(x, 115, 146, 40, 'rgba(255,240,150,0.35)', 'rgba(255,240,150,0)'); }
        }],
        mage: [116, 236, (x, S, n) => {
            solid(x, P('M14 232Q20 220 58 220Q96 220 102 232Z'), '#a8a0b8', 1.2, 2);
            for (let i = 0; i < n; i++) { const w = 58 - i * 6, b = 228 - i * 30; wall(x, { ...S, skin: S.skin === 'stakes' ? 'plaster' : S.skin }, 58 - w / 2, b, w, 31, shade(S.wall, 1.04 - i * 0.02)); solid(x, boxPath(55 - w / 2, b - 33, w + 6, 5, 1.5), i % 2 ? S.trim : '#8a5ac8', 1, 1); window(x, { ...S, lit: '#c8a8ff', glow: 'rgba(190,140,255,0.8)' }, 58, b - 9, 1.15); }
            const w = 62 - n * 6, b = 198 - (n - 1) * 30; tiles(x, P(`M${58 - w / 2 - 5} ${b}Q${58 - 4} ${b - 14} 58 ${b - 40}Q${58 + 4} ${b - 14} ${58 + w / 2 + 5} ${b}Q58 ${b + 4} ${58 - w / 2 - 5} ${b}Z`), 58 - w / 2, b, w, 40, '#7a4ac0'); door(x, S, 58, 229, 13, 19);
            glow(x, 58, b - 44, 20, 'rgba(210,170,255,0.95)', 'rgba(180,120,255,0)'); paint(x, starPath(58, b - 44, 8, 5), '#ffe88a', 1.1);
        }],
        silo: [84, 104, (x, S) => { solid(x, P('M16 100V34Q16 28 40 28Q64 28 64 34V100Q40 105 16 100Z'), '#d8a868', 1.4, 5); for (const b of [46, 64, 82]) { curve(x, `M16 ${b}Q40 ${b + 6} 64 ${b}`, 3.4, INK); curve(x, `M16 ${b}Q40 ${b + 6} 64 ${b}`, 1.8, '#8a8c9c'); } roof(x, S, 14, 34, 52, 28, true, S.roof2); door(x, S, 40, 101, 13, 19); put(x, 46, 76, 0.9, () => HEAP.wood(x)); }],
        market: [150, 96, x => { [['#e8412e', '#fff6e4'], ['#3f70c4', '#fff6e4'], ['#f6c22c', '#e8412e']].forEach(([c, d], i) => { const a = 6 + i * 47; for (const u of [a + 3, a + 40]) limb(x, [[u, 92], [u, 48]], [2.6, 2.6], '#a86c38', 0.9); solid(x, boxPath(a, 72, 43, 19, 1), '#c08a4c', 1.2, 2); line(x, [[a, 81], [a + 43, 81]], 0.8, 'rgba(60,30,10,0.6)'); for (let j = 0; j < 6; j++) solid(x, ovalPath(a + 5 + j * 6.6, 70 - (j % 2) * 2, 3.7, 3.5), [['#e23a2e', '#f0b43a'], ['#6cb84a', '#e8842a'], ['#9a5ac8', '#f6d23c']][i][j % 2], 0.9, 0.9); for (let j = 0; j < 6; j++) { const u = a - 2 + j * 7.9; solid(x, P(`M${a + 6 + j * 5.2} 34H${a + 11.2 + j * 5.2}L${u + 7.9} 50Q${u + 4} 57 ${u} 50Z`), j % 2 ? d : c, 0.9, 0.8); } }); }],
        tavern: [150, 116, (x, S) => { house(x, { ...S, wall: '#f6e0b4', skin: 'plaster' }, 14, 112, 106, 46, 36, { roof: S.roof2, windows: 4 }); for (const d of ['M18 110L38 68', 'M116 110L96 68']) { curve(x, d, 3.6, INK); curve(x, d, 2, '#9a6434'); } limb(x, [[119, 74], [142, 74]], [2.6, 2.6], '#7a4a2a', 0.9); solid(x, boxPath(125, 78, 18, 18, 2), '#c08a4c', 1.1, 1.2); solid(x, P('M129 82H137V92H129Z'), '#ffd23c', 0.9, 0.8); solid(x, P('M128 82Q129 78 133 80Q138 77 138.4 82Z'), '#fff', 0.8, 0.5); thing(x, 'barrel', 24, 114, 0.42); }],
        blacksmith: [150, 116, (x, S) => { wall(x, STONE, 88, 80, 17, 66); for (const [a, b, r] of [[97, 8, 6], [106, 2, 5]]) oval(x, a, b, r, r * 0.8, 'rgba(110,100,116,0.75)', 0.9); house(x, { ...S, wall: '#b0a498', skin: 'stone' }, 12, 112, 100, 44, 32, { windows: 0, door: false, roof: '#6a5a68' }); paint(x, P('M22 111V88Q42 70 62 88V111Z'), '#2a1a22', 1.3); fire(x, 42, 109, 11); window(x, S, 90, 96, 1.1); limb(x, [[124, 112], [124, 104]], [9, 8], '#8a5630', 1); solid(x, P('M106 98L112 94H138V100Q128 101 128 105H118Q117 100 106 98Z'), '#8c94aa', 1.3, 1.4, 0.3, 0.6); }],
    };

    // ---- the houses of the seven kinds of creatures ----------------------------------------------------
    // drawn from the middle of the foot, up to 118 high and 84 to each side; the seventh up to 190.
    // Their people stand in front on the right, so the left is where a building should have its best.
    const arch = (x, a, b, w, h, c = '#2a1a2a') => paint(x, P(`M${a - w / 2} ${b}V${b - h * 0.55}Q${a} ${b - h * 1.4} ${a + w / 2} ${b - h * 0.55}V${b}Z`), c, 1.4);
    const rock = (x, c, w, h) => { const p = P(`M${-w} 0L${-w * 0.84} ${-h * 0.46}L${-w * 0.5} ${-h * 0.62}L${-w * 0.3} ${-h}L${w * 0.12} ${-h * 0.9}L${w * 0.3} ${-h * 0.64}L${w * 0.74} ${-h * 0.5}L${w} 0Q0 5 ${-w} 0Z`); solid(x, p, c, 1.5, 6, 0.32, 0.32); x.save(); x.clip(p); for (let i = 1; i < 8; i++) curve(x, `M${-w} ${-i * h * 0.13 + 4}Q${-w * 0.2} ${-i * h * 0.13 - 7} ${w} ${-i * h * 0.13 + 5}`, 1, i % 2 ? 'rgba(255,240,210,0.36)' : 'rgba(40,20,40,0.42)'); x.restore(); };
    const fence = (x, a, b, w, c = '#c08a4c') => { for (const v of [-6, -13]) limb(x, [[a, b + v], [a + w, b + v]], [2.4, 2.4], c, 0.8); for (let i = 0; i <= w / 10; i++) solid(x, P(`M${a + i * 10 - 2} ${b}V${b - 16}L${a + i * 10} ${b - 19}L${a + i * 10 + 2} ${b - 16}V${b}Z`), c, 0.9, 0.7); };
    const pool = (x, a, b, w, c, light) => { solid(x, ovalPath(a, b, w, w * 0.24), c, 1.3, 1.6); for (const u of [-0.5, 0, 0.4]) curve(x, `M${a + u * w - 5} ${b + u * 3}q5 -2 10 0`, 1.1, light); };
    const pillars = (x, a, b, n, step, h, c = '#fffaf0') => { for (let i = 0; i < n; i++) solid(x, boxPath(a + (i - (n - 1) / 2) * step - 3, b - h, 6, h, 1), c, 1.1, 1.3); };
    const target = (x, a, b, r) => { limb(x, [[a - 5, b], [a, b - r * 2]], [2, 2], '#a86c38', 0.8); limb(x, [[a + 5, b], [a, b - r * 2]], [2, 2], '#a86c38', 0.8); for (const [k, c] of [[1, '#fff6e4'], [0.7, '#e8412e'], [0.4, '#fff6e4'], [0.18, '#e8412e']]) paint(x, ovalPath(a, b - r * 1.4, r * k, r * k), c, 0.9); };
    const HOMES = {
        castle: [
            (x, S) => { house(x, S, -70, 0, 92, 46, 34); tower(x, S, -58, 0, 22, 66, 30); },
            (x, S) => { tower(x, S, -24, 0, 42, 76, 40); wall(x, S, -72, 0, 32, 30); roof(x, S, -72, -30, 32, 16, false, S.roof2); target(x, 12, 1, 11); },
            (x, S) => { tower(x, S, -30, 0, 50, 62, 0.1); for (let i = 0; i < 4; i++) solid(x, boxPath(-55 + i * 14, -72, 8, 10, 1), S.wall, 1.1, 1); solid(x, P('M-54 -66Q-56 -82 -30 -82Q-4 -82 -6 -66Q-30 -58 -54 -66Z'), '#c89a4c', 1.3, 2.4); for (let i = 0; i < 9; i++) line(x, [[-52 + i * 5, -68], [-46 + i * 4, -77]], 1.2, i % 2 ? '#8a5a2a' : '#f0d090'); for (const a of [-40, -28, -18]) solid(x, ovalPath(a, -82, 5, 6.4), '#fffaf0', 1.1, 1.2); },
            (x, S) => { battlements(x, S, -76, 0, 104, 50); arch(x, -24, 0, 24, 28); tower(x, S, -68, 0, 24, 70, 28); for (const r of [-0.5, 0.5]) put(x, -24, -40, 0.36, () => { x.rotate(r - Math.PI / 2); x.translate(-20, 0); Figures.kit.WEAPONS.sword(x); }); banner(x, 14, -54, '#e8412e', 24); },
            (x, S) => { put(x, -36, 0, 1.75, () => Field.church(x, 0, 0, 1, '#cc4a34')); },
            (x, S) => { house(x, { ...S, wall: '#f8e8c4', skin: 'plaster' }, -74, 0, 88, 48, 36, { windows: 0, door: false }); for (const a of [-54, -26, 2]) arch(x, a - 3, 0, 20, 30, '#5a3426'); for (const a of [-57, -29]) thing(x, 'stog', a, 2, 0.24); fence(x, 14, 2, 56); solid(x, P('M-34 -58q-7 -14 4 -14t4 14'), GOLD, 1.2, 1); },
            (x, S) => { steps(x, 130); glow(x, -6, -96, 96, 'rgba(255,244,170,0.75)', 'rgba(255,240,150,0)'); pillars(x, -6, -6, 6, 22, 70); solid(x, boxPath(-72, -86, 132, 11, 2), '#fff6e0', 1.4, 2); const p = P('M-56 -86Q-56 -142 -6 -148Q44 -142 44 -86Z'); tiles(x, p, -58, -86, 104, 62, '#4a7ad8', 8); line(x, [[-6, -148], [-6, -162]], 2.4, INK); paint(x, starPath(-6, -166, 9, 8, 0.5), '#ffe26a', 1.3); glow(x, -6, -36, 40, 'rgba(255,250,200,1)', 'rgba(255,240,150,0)'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) leaf(x, -6 + s * 12, -106, 40 - i * 6, 9, s > 0 ? -0.8 + i * 0.26 : Math.PI + 0.8 - i * 0.26, i % 2 ? '#dfe8f8' : '#ffffff', 1.1); solid(x, ovalPath(-6, -104, 10, 10), '#ffe26a', 1.3, 1.6); },
        ],
        rampart: [
            (x, S) => { house(x, S, -78, 0, 94, 42, 38, { windows: 0, door: false }); arch(x, -52, 0, 24, 32, '#5a3426'); arch(x, -16, 0, 24, 32, '#5a3426'); thing(x, 'stog', -51, 2, 0.28); fence(x, 16, 2, 52); },
            (x, S) => { solid(x, P('M-80 0Q-76 -64 -28 -66Q20 -64 26 0Q-26 6 -80 0Z'), '#6cb84a', 1.4, 5); for (const [a, b] of [[-60, -40], [-40, -56], [-10, -56], [8, -34], [-66, -16]]) flower(x, a, b, 3.6, a % 4 ? '#fffaf0' : '#f6d23c'); door(x, S, -28, 0, 26, 34); window(x, S, -56, -10, 1.2); window(x, S, 2, -10, 1.2); wall(x, STONE, -4, -56, 12, 20); oval(x, 4, -84, 6, 5, '#fff', 0.9); },
            (x, S) => { Field.tree(x, -30, 0, 40, rng(4)); put(x, -30, -40, 0.78, () => house(x, S, -30, 0, 60, 30, 30, { door: false })); for (let i = 0; i < 6; i++) line(x, [[-37, -6 - i * 6], [-25, -6 - i * 6]], 2, '#e0b070'); for (const a of [-39, -23]) line(x, [[a, 0], [a, -40]], 1.8, '#a86c38'); },
            (x) => { thing(x, 'willow', -58, -8, 1.5); pool(x, -16, -8, 50, '#4ab0e8', '#e8faff'); glow(x, -16, -22, 36, 'rgba(190,240,255,0.8)', 'rgba(170,230,255,0)'); for (const s of [-1, 1]) { curve(x, `M-16 -34Q${-16 + s * 17} -44 ${-16 + s * 20} -10`, 3.4, '#4ab0e8'); curve(x, `M-16 -34Q${-16 + s * 17} -44 ${-16 + s * 20} -10`, 1.5, '#fff'); } for (const [a, b] of [[-54, -4], [18, -2], [-28, 4]]) flower(x, a, b, 5, '#f2a0c0'); },
            (x) => { for (const s of [-1, 1]) { limb(x, [[-26 + s * 40, 0], [-26 + s * 38, -50], [-26 + s * 6, -90]], [18, 12, 7], '#8a5a34', 1.4); } const R = rng(6); for (let i = 0; i < 90; i++) { const q = i / 90 * Math.PI, r = 44 + R() * 20; leaf(x, -26 - Math.cos(q) * r, -44 - Math.sin(q) * r * 0.94, 13, 5.4, R() * TAU, pick(R, ['#4f9a3c', '#79c455', '#3f8a38', '#a8dc60']), 0.8); } glow(x, -26, -30, 30, 'rgba(220,255,160,0.7)', 'rgba(200,255,140,0)'); },
            (x, S) => { for (const [a, r] of [[-68, 20], [-40, 24], [-10, 22]]) Field.tree(x, a, -14, r, rng(a + 99), '#e8a8b8', ['#fff6fa', '#f8c4d4', '#ffffff', '#f2a0c0']); fence(x, -78, 2, 90, '#fffaf0'); thing(x, 'rose', -40, 4, 0.7); },
            (x) => { rock(x, '#a8a090', 88, 172); glow(x, -10, -36, 46, 'rgba(255,214,90,0.9)', 'rgba(255,200,60,0)'); arch(x, -12, 0, 62, 62, '#4a3420'); for (const [a, b] of [[-28, -4], [-14, -5], [0, -4], [-20, -10], [-6, -10], [-13, -16]]) Builds.coin(x, a, b, 7); for (const [a, b, r] of [[-62, -76, 14], [48, -78, 15], [10, -150, 12], [-34, -106, 11]]) Field.tree(x, a, b, r, rng(b + 200)); curve(x, 'M34 -108Q40 -70 30 -44Q26 -20 34 0', 8, INK); curve(x, 'M34 -108Q40 -70 30 -44Q26 -20 34 0', 6, '#5ab4e8'); curve(x, 'M33 -106Q38 -70 28 -44Q24 -20 32 0', 2, '#e8faff'); },
        ],
        tower: [
            (x, S) => { house(x, S, -76, 0, 88, 44, 30, { roof: '#4a9ad0' }); solid(x, ovalPath(-60, -46, 16, 16), '#c4a86a', 1.4, 2, 0.3, 0.5); for (let i = 0; i < 10; i++) put(x, -60, -46, 1, () => { x.rotate(i * TAU / 10); solid(x, boxPath(-3, -20, 6, 6, 1), '#c4a86a', 1, 0.8); }); oval(x, -60, -46, 6, 6, '#6a4a2a', 1.2); wall(x, STONE, 0, -44, 10, 40); oval(x, 6, -90, 6, 5, '#fff', 0.9); },
            (x, S) => { battlements(x, S, -72, 0, 88, 66); arch(x, -28, 0, 20, 26); for (const a of [-70, 14]) { solid(x, boxPath(a - 9, -84, 18, 16, 1), S.wall, 1.2, 1.4); put(x, a, -84, 0.5, () => { solid(x, P('M-14 0Q-16 -18 -6 -22L-10 -34L0 -27L10 -34L6 -22Q16 -18 14 0Z'), '#a8a4b8', 2, 3); for (const s of [-1, 1]) { oval(x, s * 4, -17, 2, 2, '#ffd24a', 0.9); leaf(x, s * 8, -12, 24, 9, s > 0 ? -0.7 : Math.PI + 0.7, '#8c88a0', 1.6); } }); } window(x, S, -52, -34, 1.3); window(x, S, -4, -34, 1.3); },
            (x, S) => { house(x, { ...STONE, roof: '#7a5ac0' }, -78, 0, 96, 54, 26, { windows: 0, door: false }); arch(x, -44, 0, 34, 40, '#3a2430'); fire(x, -44, -2, 13); for (const a of [-8, 6]) { wall(x, STONE, a, -54, 9, 34); oval(x, a + 5, -94, 7, 5, '#c4bcd0', 0.9); } for (const [a, b] of [[-14, -8], [0, -8], [-7, -18]]) solid(x, boxPath(a - 6, b - 5, 13, 10, 1.4), '#b8bccc', 1.1, 1.4, 0.3, 0.5); },
            (x, S) => { for (const [a, w, h, r] of [[-58, 24, 54, 30], [-26, 34, 74, 38]]) tower(x, S, a, 0, w, h, r); glow(x, -26, -92, 34, 'rgba(180,220,255,0.6)', 'rgba(150,200,255,0)'); for (const [a, b, r] of [[2, -86, 6], [-60, -96, 5], [12, -60, 4]]) paint(x, starPath(a, b, r), '#ffe26a', 1); },
            (x, S) => { steps(x, 110); pillars(x, -24, -6, 4, 26, 58, '#e8e4fa'); const p = P('M-72 -64Q-66 -100 -24 -104Q18 -100 24 -64Z'); tiles(x, p, -74, -64, 98, 42, '#4a9ad0', 7); solid(x, boxPath(-76, -69, 104, 7, 2), S.trim, 1.2, 1.4); glow(x, -24, -30, 32, 'rgba(180,220,255,0.95)', 'rgba(140,190,255,0)'); solid(x, P('M-38 -20Q-40 -30 -28 -30H-16Q-12 -36 -4 -36Q-8 -28 -12 -24Q-16 -14 -26 -14Q-36 -14 -38 -20Z'), GOLD, 1.4, 1.8); },
            (x, S) => { steps(x, 116); wall(x, { ...S, wall: '#ffe8a8' }, -74, -5, 96, 40); arch(x, -26, -5, 20, 28, '#5a2a5a'); for (const a of [-58, 6]) window(x, S, a, -16, 1.4); roof(x, { ...S, top: 'onion' }, -48, -45, 44, 58, true, GOLD); for (const a of [-66, 14]) roof(x, S, a - 9, -45, 18, 30, true, '#e8a42c'); },
            (x, S) => { for (const [a, b, s] of [[-40, -14, 1.5], [40, -12, 1.5], [0, -4, 1.9]]) cloud(x, a, b, s, '#ffffff'); wall(x, S, -62, -22, 112, 66); for (const a of [-44, 32]) window(x, S, a, -44, 1.8); arch(x, -6, -22, 28, 44, '#4a3a8a'); pillars(x, -6, -22, 2, 44, 62); roof(x, S, -44, -88, 76, 74, true); for (const a of [-58, 46]) tower(x, S, a, -22, 24, 76, 40); for (const [a, b, s] of [[-66, -4, 1.1], [62, -2, 1.1], [-14, 0, 1.2]]) cloud(x, a, b, s, '#f4f8ff'); put(x, 66, -138, 0.9, () => solid(x, P('M4 -17L-10 2L-2 2L-6 17L10 -4L2 -4L9 -17Z'), '#ffe26a', 1.5, 1.6)); },
        ],
        inferno: [
            (x) => { for (const [a, s] of [[-52, 1], [-8, 0.76]]) put(x, a, 0, s, () => { for (const u of [-18, 18]) limb(x, [[u * 1.1, 0], [u * 0.8, -20]], [4, 5], '#4a3440', 1.1); fire(x, 0, 0, 12); solid(x, P('M-26 -44Q-30 -10 0 -10Q30 -10 26 -44Z'), '#5a4a5c', 1.5, 4, 0.34, 0.4); solid(x, ovalPath(0, -44, 28, 8), '#7a6878', 1.4, 2); oval(x, 0, -44, 22, 5, '#ffb02c', 1.1); for (const [u, v, r] of [[-8, -48, 4], [6, -50, 5]]) solid(x, ovalPath(u, v, r, r), '#ffd25a', 0.9, 1); }); },
            (x, S) => { house(x, S, -78, 0, 96, 50, 38, { windows: 0 }); for (const a of [-60, -4]) { oval(x, a, -28, 8, 7, '#2a1018', 1.3); for (const s of [-1, 1]) oval(x, a + s * 3, -29, 1.8, 2.2, '#ffd24a', 0); } },
            (x, S) => { battlements(x, S, -80, 0, 96, 34); for (const a of [-62, -32, -2]) { arch(x, a, 0, 22, 24); for (const s of [-1, 1]) oval(x, a + s * 3.4, -9, 1.7, 1.5, '#ff5a2a', 0); for (const d of [-7, 0, 7]) line(x, [[a + d, -21], [a + d, 0]], 1.5, '#a8a4b4'); } for (const s of [-1, 1]) solid(x, P(`M${-32 + s * 6} -38Q${-32 + s * 30} -38 ${-32 + s * 30} -66Q${-32 + s * 18} -52 ${-32 + s * 4} -50Z`), '#f0dcae', 1.4, 2); },
            (x) => { glow(x, -30, -36, 50, 'rgba(255,110,40,0.8)', 'rgba(255,80,20,0)'); paint(x, P('M-56 0V-60Q-30 -96 -4 -60V0Z'), '#ff8a2c', 0); paint(x, P('M-46 0V-52Q-30 -76 -14 -52V0Z'), '#ffd25a', 0); for (const s of [-1, 1]) solid(x, P(`M${-30 + s * 38} 0Q${-30 + s * 42} -70 ${-30 + s * 8} -104Q${-30 + s * 26} -70 ${-30 + s * 22} 0Z`), '#6a3a48', 1.6, 4); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) solid(x, P(`M${-30 + s * (38 - i * 1.4)} ${-12 - i * 20}l${s * 11} -7l${-s * 10} -5Z`), '#f0dcae', 1, 0.8); },
            (x) => { rock(x, '#7a4450', 78, 74); solid(x, ovalPath(-24, -24, 36, 17), '#3a1420', 1.5, 0); glow(x, -24, -20, 44, 'rgba(255,120,30,0.95)', 'rgba(255,80,20,0)'); oval(x, -24, -19, 27, 10, '#ff8a2c', 1); oval(x, -24, -17, 17, 6, '#ffe070', 0); for (const [a, h] of [[-44, 9], [-8, 10], [-26, 13]]) fire(x, a, -18, h, a); },
            (x, S) => { for (const [a, h] of [[-72, 58], [14, 50]]) { solid(x, P(`M${a - 9} 0L${a - 5} ${-h}L${a + 3} ${-h - 14}L${a + 8} 0Z`), '#6a3a48', 1.4, 2.4); fire(x, a, -h - 10, 8, a); } pool(x, -28, -14, 54, '#ff7a24', '#ffe070'); glow(x, -28, -18, 58, 'rgba(255,150,40,0.55)', 'rgba(255,120,30,0)'); for (const [a, b, h] of [[-52, -14, 12], [-30, -12, 17], [-6, -15, 11]]) fire(x, a, b, h, a); },
            (x, S) => { glow(x, 0, -80, 110, 'rgba(255,100,30,0.6)', 'rgba(255,80,20,0)'); rock(x, '#5a3444', 90, 74); for (const a of [-58, 50]) tower(x, S, a, -14, 30, 78, 46); battlements(x, S, -42, -10, 78, 92); arch(x, -4, -4, 34, 50); glow(x, -4, -24, 24, 'rgba(255,140,40,0.9)', 'rgba(255,100,30,0)'); put(x, -4, -76, 1.1, () => { for (const s of [-1, 1]) { solid(x, P(`M${s * 5} -4L${s * 18} -10L${s * 14} 3Z`), '#ffd24a', 1.1, 0.8); solid(x, P(`M${s * 12} -14Q${s * 32} -18 ${s * 30} -42Q${s * 20} -28 ${s * 6} -24Z`), '#f0dcae', 1.4, 2); } curve(x, 'M-12 12L-6 8L-2 13L2 8L6 13L12 8', 2, '#ffd24a'); }); },
        ],
        necropolis: [
            (x, S) => { steps(x, 100); for (const [a, h] of [[-62, 52], [-40, 64], [-18, 64], [4, 34]]) solid(x, P(`M${a - 5} -6V${-h}L${a} ${-h - 4 - (a % 3)}L${a + 5} ${-h + 2}V-6Z`), '#b8b0c4', 1.3, 2); solid(x, P('M-70 -62L-28 -92L-8 -76L-14 -62Z'), '#8a8098', 1.4, 2.6); glow(x, -30, -20, 26, 'rgba(130,250,110,0.8)', 'rgba(110,240,90,0)'); put(x, -30, -8, 0.5, () => solid(x, P('M-14 0H14L10 -22H-10Z'), '#6a6078', 2, 3)); },
            (x) => { for (const [a, b, s] of [[-62, -14, 1.5], [-34, -20, 1.8], [-6, -14, 1.5]]) cross(x, a, b, '#c8c0cc', s); for (const [a, b] of [[-64, 0], [-30, 2], [2, 0]]) { solid(x, P(`M${a - 15} ${b}Q${a} -15 ${a + 15} ${b}Z`), '#7a5a44', 1.2, 2); } solid(x, P('M-50 -2V-22Q-48 -34 -38 -34Q-28 -34 -26 -22V-2Z'), '#a8a0b0', 1.3, 2.4); limb(x, [[-80, 0], [-78, -40], [-66, -72], [-70, -96]], [7, 5, 3, 1.4], '#4a3a48', 1.2); for (const [p, q] of [[[-76, -46], [-94, -66]], [[-67, -70], [-48, -86]], [[-72, -58], [-54, -64]]]) limb(x, [p, q], [3, 1], '#4a3a48', 1); fence(x, -70, 4, 80, '#6a6078'); },
            (x, S) => { wall(x, S, -66, 0, 74, 46); roof(x, S, -66, -46, 74, 40, true); door(x, S, -29, 0, 24, 34, '#4a4054'); for (const [a, b] of [[-66, -76], [12, -62], [-44, -96]]) put(x, a, b, 1, () => { for (const r of [-0.3, 0.1]) paint(x, P(`M0 0Q-9 ${-14 + r * 9} 2 -22Q12 -16 8 -2Q4 4 0 0Z`), 'rgba(220,255,220,0.4)', 1); for (const s of [0, 5]) oval(x, 1 + s, -13, 1.1, 1.6, INK, 0); }); },
            (x, S) => { house(x, S, -76, 0, 88, 54, 38, { windows: 4 }); tower(x, S, -66, 0, 22, 70, 34); for (const [a, b] of [[-26, -104], [6, -92], [-88, -98]]) solid(x, P(`M${a} ${b}Q${a - 5} ${b - 7} ${a - 13} ${b - 3}Q${a - 9} ${b} ${a - 8} ${b + 4}Q${a - 3} ${b + 1} ${a} ${b + 6}Q${a + 3} ${b + 1} ${a + 8} ${b + 4}Q${a + 9} ${b} ${a + 13} ${b - 3}Q${a + 5} ${b - 7} ${a} ${b}Z`), '#3a2c48', 1, 0.8); },
            (x, S) => { steps(x, 108); wall(x, S, -72, -6, 92, 52); pillars(x, -26, -6, 4, 22, 50, '#c8c0d4'); const p = P('M-80 -58L-26 -92L28 -58Z'); solid(x, p, '#6a5a88', 1.5, 3); put(x, -26, -65, 0.62, () => { oval(x, 0, -3, 12, 11, '#f4ead0', 1.8); for (const s of [-1, 1]) oval(x, s * 4.6, -3, 3.4, 4, '#2a1a24', 0); solid(x, boxPath(-6, 5, 12, 6, 1), '#f4ead0', 1.4, 0); }); glow(x, -26, -20, 24, 'rgba(130,250,110,0.8)', 'rgba(110,240,90,0)'); },
            (x, S) => { battlements(x, { ...S, wall: '#7a7290' }, -80, 0, 98, 58); arch(x, -31, 0, 38, 44, '#1c1226'); for (const d of [-12, -4, 4, 12]) line(x, [[-31 + d, -38 + Math.abs(d) * 0.6], [-31 + d, 0]], 2, '#8a84a0'); for (const a of [-72, 10]) { tower(x, { ...S, wall: '#7a7290' }, a, 0, 20, 66, 34); fire(x, a > 0 ? -2 : -58, -28, 6, a); } },
            (x, S) => { rock(x, '#6a6078', 90, 150); limb(x, [[-84, -4], [-60, -90], [-10, -120], [44, -96], [84, -4]], [9, 11, 12, 11, 8], '#f0e6cc', 1.6); for (let i = 0; i < 5; i++) { const a = -48 + i * 21; limb(x, [[a, -100 - Math.sin((i + 0.6) / 5 * Math.PI) * 14], [a - 5, -134 - Math.sin((i + 0.6) / 5 * Math.PI) * 20]], [6, 2], '#f0e6cc', 1.2); } arch(x, -4, 0, 58, 62, '#1c1226'); glow(x, -4, -26, 40, 'rgba(130,250,110,0.85)', 'rgba(110,240,90,0)'); for (const s of [-1, 1]) { solid(x, P(`M${-4 + s * 34} -2L${-4 + s * 31} -30L${-4 + s * 40} -2Z`), '#f0e6cc', 1.3, 1.6); oval(x, -4 + s * 12, -34, 4, 5, '#d8ffb0', 1); } },
        ],
        stronghold: [
            (x, S) => { for (const [a, w, h] of [[-56, 24, 48], [-16, 28, 58]]) { solid(x, P(`M${a - w} 0Q${a - w * 0.9} ${-h * 0.5} ${a} ${-h * 0.62}Q${a + w * 0.9} ${-h * 0.5} ${a + w} 0Z`), '#c89a5c', 1.4, 3); roof(x, S, a - w * 0.8, -h * 0.4, w * 1.6, h * 0.6, true); arch(x, a, 0, 14, 20); } },
            (x, S) => { fence(x, -80, -26, 94, '#a86c38'); house(x, S, -76, -8, 54, 30, 24, { windows: 0, door: false }); arch(x, -49, -8, 24, 24); for (const s of [-1, 1]) oval(x, -49 + s * 4, -17, 1.8, 1.5, '#ffd24a', 0); fence(x, -80, 2, 94); thing(x, 'bones', -2, -4, 0.7); },
            (x, S) => { for (const a of [-50, -8]) limb(x, [[a - Math.sign(a + 29) * -6, 0], [a, -60]], [6, 5], '#9a6434', 1.2); for (const [p, q] of [[[-50, -8], [-10, -48]], [[-8, -8], [-48, -48]]]) limb(x, [p, q], [3.4, 3.4], '#b07a40', 1); battlements(x, S, -58, -54, 58, 22); roof(x, S, -54, -80, 50, 30, true); target(x, 14, 1, 10); },
            (x, S) => { battlements(x, S, -80, 0, 98, 52); arch(x, -32, 0, 28, 34); put(x, -32, -46, 0.5, () => { solid(x, P('M-14 -4Q-17 -24 0 -25Q17 -24 14 -4L8 8H-8Z'), '#f4ead0', 1.8, 3); for (const s of [-1, 1]) { oval(x, s * 6, -10, 4.4, 5, '#2a1a24', 0); solid(x, P(`M${s * 13} -14Q${s * 34} -14 ${s * 34} -38Q${s * 20} -28 ${s * 9} -23Z`), '#f0dcae', 1.7, 2); } }); fire(x, -68, -54, 8); fire(x, 8, -54, 8, 3); },
            (x) => { rock(x, '#c0a078', 72, 92); solid(x, P('M-58 -82Q-60 -98 -28 -98Q4 -98 2 -82Q-28 -72 -58 -82Z'), '#a8743a', 1.4, 2.6); for (let i = 0; i < 11; i++) line(x, [[-56 + i * 5.4, -84], [-48 + i * 4.4, -95]], 1.4, i % 2 ? '#6a4020' : '#e8c080'); for (const a of [-40, -28, -16]) solid(x, ovalPath(a, -98, 6, 7.6), '#dff0f4', 1.2, 1.4); },
            (x) => { rock(x, '#b09880', 82, 88); arch(x, -28, 0, 46, 48, '#33202c'); solid(x, ovalPath(-28, -24, 9, 8), '#fffdf4', 1.3, 0); oval(x, -27, -24, 4, 4.4, '#2a62a8', 1); oval(x, -26, -24, 1.8, 2, INK, 0); for (const [a, b, r] of [[28, -6, 11], [44, -5, 8], [-74, -5, 9]]) solid(x, ovalPath(a, b, r, r * 0.86), '#a89a94', 1.3, 2.4); },
            (x) => { rock(x, '#a87c58', 90, 160); arch(x, -8, 0, 70, 70, '#2c1a20'); for (const [a, h] of [[-36, 24], [-20, 32], [-4, 34], [12, 30], [24, 20]]) solid(x, P(`M${a - 6} ${-76 + Math.abs(a + 6) * 0.7}L${a} ${-76 + h}L${a + 6} ${-76 + Math.abs(a + 6) * 0.7}Z`), '#f4ead0', 1.2, 1.6); for (const s of [-1, 1]) { oval(x, -8 + s * 14, -26, 4.4, 4, '#ffb02c', 0.9); oval(x, -8 + s * 14, -26, 1.4, 3, INK, 0); } thing(x, 'bones', -62, 2, 0.8); fire(x, 52, -2, 12, 2); for (const [a, b] of [[-54, -92], [38, -86]]) thing(x, 'thorn', a, b, 0.5); },
        ],
    };
    const HOME = [176, 132], LAIR = [200, 204];
    function home(x, fac, S, t, up, w, h) {
        const cid = FACTION_UNITS[fac][t - 1][up ? 1 : 0], [l, r, top] = Figures.LOOKS[cid].box, k = Math.min((t === 7 ? 84 : 62) / top, (t === 7 ? 104 : 70) / (l + r));
        x.translate(w / 2 + 4, h - 7); oval(x, -10, 0, w * 0.42, 6, 'rgba(24,30,36,0.32)', 0);
        if (up) for (const [a, b] of t === 7 ? [[-86, 0], [74, 0]] : [[-82, 0], [58, 0]]) banner(x, a, b, S.trim, t === 7 ? 62 : 48);
        HOMES[fac][t - 1](x, S);
        x.translate(46, 5); oval(x, 0, 0, 24, 4, 'rgba(24,30,36,0.35)', 0); x.scale(k, k); Figures.draw(x, cid, 'idle0');
    }

    // a building by its place in the town: what it is, its level and whether its people are upgraded
    function building(scene, fac, id, lvl, up) {
        const key = `tb_${fac}_${id}_${lvl}_${up ? 1 : 0}`; if (scene.textures.exists(key)) return key;
        const S = STYLE[fac], c = COMMON[id];
        return c ? Brush.sprite(scene, key, c[0], c[1], x => c[2](x, S, lvl), 3) : Brush.sprite(scene, key, ...(id === 'd7' ? LAIR : HOME), (x, w, h) => home(x, fac, S, +id[1], up, w, h), 3);
    }
    const view = (scene, fac) => scene.textures.exists('tp_' + fac) ? 'tp_' + fac : Brush.sprite(scene, 'tp_' + fac, W, 440, x => panorama(x, fac), 2.4, true);

    // ---- the title page ----------------------------------------------------------------------------------
    function title(x) {
        const R = rng(1931), L = Field.LANDS[T.GRASS], S = STYLE.castle, cols = [['#5a5a94', '#6a6498'], ['#7a9a5a', '#b8a04c', '#5a8a4a', '#a87a48'], ['#5a9a40', '#79b04a', '#4a8a3c', '#a8b850']];
        cols.greens = L.trees[0]; cols.leaves = L.trees[1];
        x.fillStyle = grad(x, 0, 0, 0, 470, '#1f2c66', '#4a4a94', '#c8606a', '#ff9a50', '#ffd87a'); x.fillRect(0, 0, W, 768);
        for (let i = 0; i < 90; i++) curve(x, `M${R() * W} ${R() * 400}q${50 + R() * 60} ${R() * 8 - 4} ${130 + R() * 100} 0`, 1.4 + R(), `rgba(255,230,210,${0.04 + R() * 0.08})`);
        for (let i = 0; i < 40; i++) paint(x, starPath(R() * W, R() * 170, 1.6 + R() * 2.4, 4, 0.34), '#fff6c8', 0);
        glow(x, 512, 420, 320, 'rgba(255,236,150,0.75)', 'rgba(255,210,110,0)'); solid(x, ovalPath(512, 408, 66, 66), '#ffe88a', 1.8, 5, 0.1, 0.2);
        for (const [a, b, s] of [[90, 190, 1.4], [330, 164, 1], [930, 176, 1.3], [700, 152, 0.9]]) cloud(x, a, b, s, '#e8a0a0');
        hills(x, R, cols, [[470, 120, 150], [540, 100, 90], [610, 60, 110]], 730);
        // the castle on its hill
        solid(x, P('M-20 740Q0 470 130 452Q250 446 330 520Q420 600 450 740Z'), '#5aa044', 1.8, 8, 0.24, 0.2);
        for (const [a, b, w, h, r] of [[70, 470, 40, 150, 62], [252, 474, 42, 136, 60], [160, 462, 64, 190, 84], [114, 468, 30, 110, 46], [210, 468, 30, 120, 48]]) tower(x, S, a, b, w, h, r, { roof: a % 4 ? S.roof2 : S.roof });
        battlements(x, S, 34, 494, 258, 66); for (const a of [30, 296]) tower(x, S, a, 502, 46, 92, 56); wall(x, S, 132, 498, 58, 84); roof(x, S, 132, 414, 58, 26, false, S.roof2); door(x, S, 161, 498, 34, 50); for (const a of [84, 238]) solid(x, heartPath(a, 462, 11), a > 100 ? '#f6d23c' : '#e8412e', 1.6, 2);
        const way = P('M150 498Q150 560 330 590T470 700L640 768H300Q330 690 250 640T172 498Z'); paint(x, way, '#a87c50', 2); x.save(); x.clip(way); for (let b = 500, r = 0; b < 770; b += 9, r++) for (let a = 140 + (r % 2) * 11; a < 660; a += 22) solid(x, ovalPath(a, b, 9.4, 3.9), pick(R, ['#e4cba4', '#d4b48c', '#c4a078']), 0.9, 1.1, 0.22, 0.25); x.restore(); paint(x, way, null, 1.8);
        // a dragon over the fields, and those who ride out to meet it
        put(x, 838, 400, 1.75, () => { x.scale(-1, 1); Figures.draw(x, 'golddragon', 'fly2'); });
        x.save(); const front = P('M0 700Q260 664 512 706T1024 684V768H0Z'); x.clip(front); x.fillStyle = Land.pattern(x, T.GRASS); x.fillRect(0, 640, W, 128); x.fillStyle = 'rgba(30,20,60,0.22)'; x.fillRect(0, 640, W, 128); x.restore(); paint(x, front, null, 1.8);
        for (const [cid, a, b, k] of [['halberdier', 60, 726, 0.95], ['crusader', 130, 734, 1], ['champion', 246, 744, 1.12], ['marksman', 330, 726, 0.9]]) { oval(x, a, b, 40 * k, 7, 'rgba(20,20,40,0.35)', 0); put(x, a, b, k * 1.05, () => Figures.draw(x, cid, 'idle0')); }
        for (const [n, a, b, k] of [['sunflowers', 720, 742, 1.5], ['rose', 800, 748, 1.3], ['stog', 896, 736, 1.6], ['sunflowers', 990, 748, 1.5]]) thing(x, n, a, b, k, a);
        x.fillStyle = grad(x, 0, 610, 0, 768, 'rgba(30,16,50,0)', 'rgba(30,16,50,0.5)'); x.fillRect(0, 610, W, 158);
    }
    return { building, view, title };
})();
