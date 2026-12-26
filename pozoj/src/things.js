// Everything that stands on the ground: buildings, trees, what can be opened or rung, and small
// things that fly. name -> [width, height, x and y of the spot it stands on, how to paint it there]
const Things = (() => {
    const { INK, TAU, rng, pick: choose, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb } = Brush;
    const GOLD = '#f2bc34', BRONZE = '#e8ac34', WOOD = '#a8703a';

    // a bell hanging from (0, 0), s units tall
    function bell(x, s, lit) {
        x.save(); x.scale(s / 40, s / 40);
        if (lit) glow(x, 0, 24, 40, 'rgba(255,220,110,0.8)', 'rgba(255,200,80,0)');
        limb(x, [[-5, 6], [0, 0], [5, 6]], [4, 4, 4], BRONZE, 1.3);
        oval(x, 0, 41, 4.6, 4.2, '#a86c14', 1.6);
        solid(x, P('M-21 38Q-14 28 -13 16Q-11 5 0 5Q11 5 13 16Q14 28 21 38Q0 44 -21 38Z'), BRONZE, 1.9, 4, 0.32, 0.5);
        curve(x, 'M-13.4 16Q0 21 13.4 16', 2, '#a86c14'); curve(x, 'M-18 33Q0 39 18 33', 2, '#a86c14');
        for (const a of [-8, 0, 8]) solid(x, heartPath(a, 24 + (a ? 0 : 1.4), 3), '#c8302a', 0.9, 0.6);
        x.restore();
    }
    function board(x, text, a, b, w) { solid(x, boxPath(a - w / 2, b - 9, w, 18, 3), '#e8c078', 1.6, 1.6); x.fillStyle = '#8a2418'; x.font = `11px ${FONT}`; x.textAlign = 'center'; x.fillText(text, a, b + 4); }
    function flame(x, i, n) {
        const t = i / n * TAU, lean = Math.sin(t) * 3.4, h = 26 + Math.sin(t * 2) * 3.4;
        glow(x, 0, -10, 22, 'rgba(255,150,40,0.55)', 'rgba(255,90,10,0)');
        for (const [k, c, o] of [[1, '#ff6a1c', 1], [0.68, '#ffa02c', 0], [0.4, '#ffe88a', 0]]) paint(x, P(`M0 3Q${-13 * k} 1 ${-9 * k} ${-h * 0.36 * k}Q${-6 * k + lean * 0.4} ${-h * 0.62 * k} ${lean} ${-h * k}Q${6 * k + lean} ${-h * 0.6 * k} ${10 * k} ${-h * 0.34 * k}Q${12 * k} 1 0 3Z`), c, o ? 1.2 : 0, '#a8280c');
    }
    function chest(x, open) {
        const c = '#3a78b8';
        if (open) { solid(x, P('M-19 -18L-17 -33Q0 -39 17 -33L19 -18Z'), shade(c, 0.7), 1.6, 2); paint(x, ovalPath(0, -17, 17, 5), '#2a1218', 1.4); }
        else solid(x, P('M-20 -16Q-20 -31 0 -32Q20 -31 20 -16Z'), shade(c, 1.1), 1.7, 2.4);
        solid(x, boxPath(-20, -17, 40, 17, 2), c, 1.7, 2.2); for (const a of [-20, 15.4]) solid(x, boxPath(a, -17, 4.6, 17, 1), GOLD, 1, 0.8);
        for (const a of [-9, 9]) { flower(x, a, -8, 4, '#e63a30', '#fff0b0', 6); leaf(x, a, -4, 5, 1.8, a > 0 ? 0.3 : 2.8, '#8ac048', 0.6); }
        solid(x, boxPath(-3.4, -16, 6.8, 8, 1.5), '#ffe07a', 1.1, 0.9);
    }
    function barrel(x) {
        const p = P('M-11 -30H11Q17 -15 11 0H-11Q-17 -15 -11 -30Z'); solid(x, p, '#b8783c', 1.7, 2.4);
        x.save(); x.clip(p); for (const a of [-7, -2, 3, 7]) line(x, [[a, -30], [a, 0]], 0.9, 'rgba(60,24,10,0.6)'); for (const b of [-25, -6]) { curve(x, `M-16 ${b}Q0 ${b + 4} 16 ${b}`, 4.4, INK); curve(x, `M-16 ${b}Q0 ${b + 4} 16 ${b}`, 2.6, '#a8b0c0'); } x.restore();
        solid(x, ovalPath(0, -30, 11, 3.8), '#d89a54', 1.4, 1);
    }
    function shrine(x) {
        solid(x, boxPath(-21, -8, 42, 9, 2), '#b0a4a0', 1.6, 1.8); solid(x, boxPath(-15, -54, 30, 47, 2), '#fdf4e2', 1.7, 2.2);
        const n = P('M-9 -16V-37Q-8 -47 0 -49Q8 -47 9 -37V-16Z'); paint(x, n, '#4a70c8', 1.5); x.save(); x.clip(n); glow(x, 0, -34, 17, 'rgba(255,240,170,0.95)', 'rgba(255,220,120,0)'); x.restore(); solid(x, heartPath(0, -32, 7), '#e63a30', 1.3, 1.4);
        solid(x, P('M-24 -50L0 -73L24 -50L18 -48L0 -64L-18 -48Z'), '#c84a2c', 1.7, 1.8);
        for (const [a, c] of [[-13, '#e63a30'], [0, '#fff6e4'], [13, '#f6c42c']]) flower(x, a, -9, 4.4, c);
    }
    function tent(x) {
        solid(x, P('M-50 0L-6 -56L8 -56L52 0Z'), '#8a9a6a', 1.8, 3); solid(x, P('M-18 0L0 -52L20 0Z'), '#4a3a34', 1.4, 1.6); solid(x, P('M0 -52L20 0L31 0Z'), '#a8b684', 1.3, 1.4);
        limb(x, [[-10, -62], [2, -52]], [3, 3], '#8a5a34', 1); limb(x, [[11, -62], [0, -52]], [3, 3], '#8a5a34', 1); solid(x, boxPath(-40, -18, 11, 10, 1), '#c8843a', 1, 0.8);
    }
    function vines(x, seed) {
        const R = rng(seed);
        for (let i = 0; i < 5; i++) limb(x, [[-84 + i * 42, 0], [-84 + i * 42, -38]], [4, 3.4], '#8a5a34', 1.1);
        for (const b of [-32, -20]) line(x, [[-86, b], [86, b]], 1.1, '#6a5a50');
        for (let i = 0; i < 74; i++) leaf(x, -86 + R() * 170, -10 - R() * 28, 11, 5, R() * 6, choose(R, ['#4a9a3a', '#6cb84c', '#8cc858', '#d8a83a']), 0.9);
        for (let i = 0; i < 8; i++) { const a = -76 + i * 21, b = -20 + R() * 6; for (const [u, v] of [[-3, 0], [3, 0], [0, 3.4], [-1.6, 6.4], [1.8, 6.4], [0, 9.6]]) solid(x, ovalPath(a + u, b + v, 2.8, 2.8), i % 2 ? '#6a3a9a' : '#8a4ab0', 0.8, 0.9, 0.3, 0.5); }
    }
    function oak(x, s, seed) {
        const R = rng(seed); limb(x, [[0, 0], [-1, -s * 0.5], [-s * 0.32, -s * 0.95]], [s * 0.26, s * 0.18, s * 0.08], '#7a5236', 1.8); limb(x, [[0, -s * 0.45], [s * 0.36, -s * 0.9]], [s * 0.14, s * 0.07], '#7a5236', 1.6);
        Motifs.crown(x, [[-s * 0.44, -s * 0.98, s * 0.42, s * 0.34], [s * 0.44, -s, s * 0.42, s * 0.34], [0, -s * 1.3, s * 0.5, s * 0.4], [0, -s * 0.98, s * 0.44, s * 0.32]], Math.round(220 + s), 4.8, R, ['#20502a', '#2f6e30', '#4a8e38', '#74b048', '#a0cc5c']);
    }
    function stoneWall(x, a, b, w, h, R) {
        solid(x, boxPath(a, b, w, h), '#a8a090', 2, 3, 0.26, 0.2); x.save(); x.clip(boxPath(a, b, w, h));
        for (let q = 0; q * 13 < h; q++) for (let p = -1; p * 24 < w; p++) solid(x, boxPath(a + p * 24 + (q % 2) * 12 + 1, b + q * 13 + 1, 22, 11, 3), choose(R, ['#c8c0a8', '#b4ac9c', '#d4ccb4', '#a8a298']), 1.1, 1.8); x.restore();
    }
    const house = (seed, o) => [240, 200, 116, 190, x => Motifs.house(x, -110, 0, 0.94, rng(seed), o)];

    const PICTURES = {
        // ---- buildings ----
        church: [214, 304, 100, 296, x => Motifs.church(x, -84, 0, 0.76, rng(11))],
        house1: house(21, { shutter: '#2f6ab0' }), house2: house(22, { stork: true, wall: '#fce6b8', plinth: '#a8784a' }),
        ducan: [240, 200, 116, 190, x => { Motifs.house(x, -110, 0, 0.94, rng(23), { wall: '#f4dce0', plinth: '#a83a4a', shutter: '#a83a4a' }); board(x, 'DUĆAN', 9, -60, 58); }],
        forge: [170, 138, 85, 130, x => {
            const R = rng(5); for (const a of [-70, 66]) limb(x, [[a, 0], [a, -70]], [7, 6], '#8a5a34', 1.6);
            stoneWall(x, -52, -72, 54, 72, R); const h = P('M-42 0V-26Q-25 -46 -8 -26V0Z'); paint(x, h, '#2a1218', 1.8); x.save(); x.clip(h); glow(x, -25, -6, 30, '#ffb02c', 'rgba(255,60,10,0)'); x.restore();
            solid(x, P('M20 -26H52L60 -30Q56 -20 46 -18V-12L52 0H22L28 -12V-18Q20 -20 20 -26Z'), '#6a7288', 1.7, 2.2, 0.3, 0.5);
            Motifs.tiles(x, P('M-82 -66L-58 -108H58L80 -66Z'), -84, -108, 82, -66, 11, R, Motifs.ROOF); solid(x, boxPath(-38, -128, 22, 26), '#c8a088', 1.8, 2); for (const [a, w] of [[34, 0.4], [48, -0.3]]) { x.lineWidth = 3.6; x.strokeStyle = INK; x.beginPath(); x.arc(a, -52, 6, 0.4 + w, 5.6 + w); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#c4ccda'; x.stroke(); }
        }],
        foundry: [240, 210, 116, 200, x => {
            Motifs.house(x, -110, 0, 0.94, rng(24), { wall: '#f0c8a0', plinth: '#8a5a44', shutter: '#6a4a3a' }); board(x, 'ZVONA LOJZ', 6, -60, 92);
            for (const a of [-98, -52]) limb(x, [[a, 0], [a, -46]], [5, 5], '#8a5a34', 1.4); limb(x, [[-104, -46], [-46, -46]], [6, 6], '#8a5a34', 1.4); x.save(); x.translate(-75, -44); bell(x, 36); x.restore();
        }],
        market: [240, 200, 116, 190, x => { Motifs.house(x, -110, 0, 0.94, rng(25), { wall: '#e0f0d0', plinth: '#3a8a5a', shutter: '#e8842c' }); board(x, 'TRAVE I MED', 8, -60, 94); }],
        hall: [330, 270, 165, 260, x => {
            // the town hall of Koprivnica: arches, a balcony with flowers and a little clock tower
            const R = rng(9); Motifs.wall(x, -140, -122, 280, 122, '#f8d878', R); solid(x, boxPath(-140, -12, 280, 12), '#c89a5a', 1.8, 1.6);
            for (const a of [-110, -62, 62, 110]) { const p = P(`M${a - 15} -12V-40Q${a} -60 ${a + 15} -40V-12Z`); solid(x, P(`M${a - 19} -12V-42Q${a} -67 ${a + 19} -42V-12Z`), '#fff6da', 1.6, 1.2); paint(x, p, grad(x, 0, -60, 0, -12, '#4a3a5a', '#8a6a5a'), 1.6); }
            solid(x, P('M-21 0V-44Q0 -70 21 -44V0Z'), '#fff6da', 1.8, 1.4); solid(x, P('M-15 0V-42Q0 -60 15 -42V0Z'), '#8a4a26', 1.8, 2); line(x, [[0, -52], [0, 0]], 1.4, INK);
            for (const a of [-116, -72, -28, 28, 72, 116]) { solid(x, boxPath(a - 12, -112, 24, 32, 2), '#fff6da', 1.5, 1); paint(x, boxPath(a - 8, -108, 16, 25), '#ffe08a', 1.4); line(x, [[a, -108], [a, -83]], 1.4, '#5a3420'); for (let i = 0; i < 4; i++) flower(x, a - 9 + i * 6, -79, 3.6, i % 2 ? '#f0383a' : '#f86a8a', '#ffe070'); }
            Motifs.tiles(x, P('M-150 -118L-116 -174H116L150 -118Z'), -152, -174, 152, -118, 12, R, Motifs.ROOF);
            Motifs.wall(x, -26, -206, 52, 74, '#fdf0d0', R); solid(x, ovalPath(0, -172, 17, 17), '#eacb90', 1.8, 1.6); paint(x, ovalPath(0, -172, 13, 13), '#fffdf4', 1.5); line(x, [[0, -172], [0, -181]], 2, INK); line(x, [[0, -172], [7, -169]], 2, INK);
            solid(x, P('M-34 -204Q-26 -226 -7 -230L-3 -246H3L7 -230Q26 -226 34 -204Z'), '#4a9a7a', 2, 3); solid(x, starPath(0, -250, 7), GOLD, 1.3, 1);
        }],
        hut: [176, 150, 88, 140, x => { const R = rng(31); Motifs.wall(x, -56, -60, 112, 60, '#c89a64', R); for (let i = 1; i < 5; i++) line(x, [[-56, -i * 12], [56, -i * 12]], 1.4, 'rgba(80,40,16,0.6)'); solid(x, boxPath(-10, -46, 24, 46), '#7a4a2a', 1.7, 1.8); paint(x, boxPath(28, -44, 18, 17), '#ffe08a', 1.6); const p = P('M-76 -52L-48 -118Q0 -128 48 -118L76 -52Q0 -44 -76 -52Z'); solid(x, p, '#d8a84a', 2, 4); x.save(); x.clip(p); for (let i = 0; i < 90; i++) { const a = R() * 150 - 75, b = -122 + R() * 74; line(x, [[a, b], [a * 1.06, b + 13]], 1.2, choose(R, ['#a8741e', '#f4dc90', '#c89234'])); } x.restore(); paint(x, p, null, 2); limb(x, [[-66, 0], [-58, -66]], [2.6, 2.4], WOOD, 1); }],
        klet: [190, 176, 95, 166, x => { const R = rng(41); stoneWall(x, -66, -36, 132, 36, R); Motifs.wall(x, -66, -92, 132, 58, '#fdf6e4', R); solid(x, P('M-20 0V-28Q0 -46 20 -28V0Z'), '#7a4a2a', 1.8, 2); for (const a of [-44, 40]) { paint(x, boxPath(a - 9, -78, 20, 19), '#ffe08a', 1.7); line(x, [[a + 1, -78], [a + 1, -59]], 1.5, '#5a3420'); } Motifs.tiles(x, P('M-84 -86L-52 -142H52L84 -86Z'), -86, -142, 86, -86, 11, R, Motifs.ROOF); for (let i = 0; i < 26; i++) leaf(x, 40 + R() * 30, -94 + R() * 84, 10, 4.4, R() * 6, choose(R, ['#4a9a3a', '#6cb84c', '#d8a83a']), 0.9); x.save(); x.translate(-86, 0); barrel(x); x.restore(); }],
        ruin_tower: [190, 260, 95, 250, x => { const R = rng(51); stoneWall(x, -58, -176, 116, 176, R); for (const [a, h] of [[-58, 34], [-18, 20], [26, 44]]) stoneWall(x, a, -176 - h, 32, h + 4, R); for (const [a, b] of [[-24, -130], [26, -92]]) paint(x, P(`M${a - 8} ${b + 20}V${b}Q${a} ${b - 12} ${a + 8} ${b}V${b + 20}Z`), '#2c2438', 1.8); paint(x, P('M-18 0V-34Q0 -56 18 -34V0Z'), '#2c2438', 2); for (let i = 0; i < 46; i++) leaf(x, -60 + R() * 34 * (1 + R()), -10 - R() * 130, 10, 4, R() * 6, choose(R, ['#3a8440', '#5cae4a', '#2c6634']), 0.9); }],
        ruin_wall: [150, 100, 75, 92, x => { const R = rng(52); stoneWall(x, -62, -42, 124, 42, R); stoneWall(x, -62, -72, 40, 34, R); for (let i = 0; i < 22; i++) leaf(x, 14 + R() * 48, -46 + R() * 40, 10, 4, R() * 6, choose(R, ['#3a8440', '#5cae4a', '#74b048']), 0.9); }],
        burrow: [170, 130, 85, 118, x => { const R = rng(61); solid(x, P('M-76 0Q-74 -66 -26 -88Q6 -104 40 -82Q76 -58 76 0Z'), '#d8aa62', 2, 5, 0.26, 0.3); for (let i = 0; i < 24; i++) oval(x, -62 + R() * 124, -10 - R() * 60, 5, 2.6, R() < 0.5 ? '#f0d08a' : '#b8843e', 0); paint(x, P('M-32 2Q-36 -44 0 -52Q36 -44 32 2Z'), '#1c0e18', 2.4); for (const s of [-1, 1]) limb(x, [[s * 32, 2], [s * 30, -44]], [7, 6], '#8a5a34', 1.6); limb(x, [[-38, -44], [38, -46]], [8, 7], '#8a5a34', 1.6); for (let i = 0; i < 5; i++) solid(x, polyPath([[-20 + i * 10, -40], [-15 + i * 10, -26 - (i % 2) * 5], [-11 + i * 10, -41]]), '#f6aca0', 1, 0.8); }],
        // ---- about the villages ----
        well: [92, 108, 46, 84, x => { const R = rng(5); solid(x, P('M-30 -20Q0 -34 30 -20V0Q0 16 -30 0Z'), '#a49aa8', 1.8, 2.4); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) solid(x, boxPath(-28 + i * 9.6 - r * 2, -10 + r * 9 + (i > 0 && i < 5 ? 3 : 0), 8.6, 7.6, 2), choose(R, ['#b8aeb8', '#988e9e', '#c4b8bc']), 1, 1); paint(x, ovalPath(0, -21, 22, 7), '#2a6a98', 1.6); for (const a of [-23, 23]) limb(x, [[a, -18], [a, -56]], [5, 4.4], '#8a5a34', 1.3); line(x, [[2, -50], [2, -32]], 1.6, '#e8d8a8'); solid(x, P('M-4 -33H8L6 -23H-2Z'), WOOD, 1.2, 1); Motifs.tiles(x, P('M-37 -52L-20 -76H20L37 -52Z'), -38, -76, 38, -52, 9, R, Motifs.ROOF); }],
        haystack: [110, 118, 55, 110, x => Motifs.haystack(x, 0, 0, 0.9)],
        sunflowers: [170, 84, 85, 76, x => { const R = rng(8); for (let i = 0; i < 12; i++) { x.save(); x.translate(-72 + i * 13, -4 - (i % 2) * 6); Motifs.sunflower(x, 42 + R() * 18); x.restore(); } }],
        cross: [64, 108, 32, 100, x => Motifs.cross(x, 0, 0, 0.86)],
        lantern: [40, 84, 12, 78, x => { limb(x, [[0, 0], [0, -68]], [4.2, 3.4], '#7a5030', 1.2); limb(x, [[0, -66], [14, -66]], [3, 2.4], '#7a5030', 1); solid(x, P('M7 -55L10 -60H18L21 -55Z'), '#3a3448', 1.1, 1); solid(x, boxPath(8.4, -55, 11.2, 14, 2), '#ffd868', 1.2, 1); solid(x, boxPath(7, -42, 14, 3.6, 1), '#3a3448', 1, 0.8); }],
        // an empty bell frame by the church: three hooks, nothing on them
        empty_frame: [90, 92, 45, 84, x => { for (const a of [-34, 34]) limb(x, [[a, 0], [a, -70]], [6, 5], '#8a5a34', 1.5); limb(x, [[-40, -70], [40, -70]], [7, 7], '#8a5a34', 1.5); for (const a of [-18, 0, 18]) { line(x, [[a, -68], [a, -52]], 2, '#e8d8a8'); curve(x, `M${a} -52q5 3 0 6t-5 -1`, 2.4, INK); } }],
        full_frame: [90, 92, 45, 84, x => { for (const a of [-34, 34]) limb(x, [[a, 0], [a, -70]], [6, 5], '#8a5a34', 1.5); limb(x, [[-40, -70], [40, -70]], [7, 7], '#8a5a34', 1.5); for (const [a, s] of [[-20, 25], [0, 30], [20, 21]]) { x.save(); x.translate(a, -68); bell(x, s); x.restore(); } }],
        stall: [130, 112, 65, 102, x => { const R = rng(4); for (const a of [-48, 48]) limb(x, [[a, 0], [a, -78]], [5, 4], '#8a5a34', 1.3); solid(x, boxPath(-54, -34, 108, 34, 3), WOOD, 1.7, 2.2); for (const [a, c] of [[-34, '#e63a30'], [0, '#f6b42a'], [34, '#7a3a9a']]) for (let i = 0; i < 11; i++) solid(x, ovalPath(a - 13 + R() * 26, -37 - R() * 8, 4.2, 4), c, 0.9, 1, 0.3, 0.5); for (let i = 0; i < 6; i++) solid(x, P(`M${-60 + i * 20} -76L${-52 + i * 17.2} -98H${-35 + i * 17.2}L${-40 + i * 20} -76Q${-50 + i * 20} -66 ${-60 + i * 20} -76Z`), i % 2 ? '#fff6e4' : '#d8302c', 1.4, 1.5); }],
        stall2: [130, 112, 65, 102, x => { const R = rng(14); for (const a of [-48, 48]) limb(x, [[a, 0], [a, -78]], [5, 4], '#8a5a34', 1.3); solid(x, boxPath(-54, -34, 108, 34, 3), WOOD, 1.7, 2.2); for (let i = 0; i < 6; i++) { const a = -42 + i * 17; solid(x, heartPath(a, -48, 10), '#d8262c', 1.4, 1.6); paint(x, heartPath(a, -48, 6.6), null, 1.2, '#fff6e4'); flower(x, a, -49, 3, '#ffe070', '#fff'); } for (let i = 0; i < 6; i++) solid(x, P(`M${-60 + i * 20} -76L${-52 + i * 17.2} -98H${-35 + i * 17.2}L${-40 + i * 20} -76Q${-50 + i * 20} -66 ${-60 + i * 20} -76Z`), i % 2 ? '#fff6e4' : '#2f6ab0', 1.4, 1.5); }],
        cart: [140, 84, 70, 76, x => { solid(x, P('M-58 -48L-50 -22H42L50 -48Z'), WOOD, 1.7, 2.2); for (const b of [-40, -31]) line(x, [[-54, b], [46, b]], 1, 'rgba(70,34,12,0.7)'); const R = rng(6); for (let i = 0; i < 16; i++) solid(x, ovalPath(-46 + R() * 86, -50 - R() * 8, 7.4, 6), choose(R, ['#f08a2c', '#e8743a', '#f0a83a']), 1.1, 1.6); for (const a of [-32, 24]) { for (const [w, c] of [[6.6, INK], [3.8, '#c08448']]) { x.lineWidth = w; x.strokeStyle = c; x.stroke(ovalPath(a, -15, 14, 14)); } for (let i = 0; i < 4; i++) line(x, [[a + Math.cos(i * 0.785) * 13, -15 + Math.sin(i * 0.785) * 13], [a - Math.cos(i * 0.785) * 13, -15 - Math.sin(i * 0.785) * 13]], 1.9, '#8a5a34'); solid(x, ovalPath(a, -15, 3.6, 3.6), '#d62a22', 1, 0.8); } }],
        boat: [130, 54, 65, 40, x => { solid(x, P('M-58 -24Q0 -10 58 -26Q48 4 26 6H-26Q-50 4 -58 -24Z'), '#8a5a34', 1.9, 3); curve(x, 'M-54 -18Q0 -4 54 -20', 2, '#d8302c'); for (const a of [-20, 14]) solid(x, boxPath(a, -17, 13, 5, 1), '#c8965a', 1.1, 1); limb(x, [[-38, -24], [30, -34]], [3, 3], '#c8965a', 1); }],
        sign: [70, 72, 35, 64, x => { limb(x, [[0, 0], [0, -54]], [5, 4.4], '#8a5a34', 1.3); for (const [b, s, c] of [[-48, 1, '#e8b050'], [-32, -1, '#d89a44']]) { solid(x, P(`M${-s * 18} ${b - 6}H${s * 18}L${s * 28} ${b}L${s * 18} ${b + 6}H${-s * 18}Z`), c, 1.4, 1.4); line(x, [[-11, b], [11, b]], 1.4, 'rgba(70,34,12,0.7)'); } }],
        shrine: [62, 90, 31, 82, shrine], tent: [120, 78, 60, 70, tent], barrel: [40, 46, 20, 40, barrel],
        fire: [66, 34, 33, 22, x => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; solid(x, ovalPath(Math.cos(a) * 23, Math.sin(a) * 10, 6, 4.6), i % 2 ? '#a49aa8' : '#8c8498', 1.2, 1.4); } for (const [a, b] of [[-14, 14], [14, -14]]) limb(x, [[a, 4], [b, -4]], [6, 5], '#7a4a2a', 1.2); }],
        chest: [52, 46, 26, 40, x => chest(x, false)], chest_open: [52, 50, 26, 44, x => chest(x, true)],
        vines: [190, 56, 95, 48, x => vines(x, 71)],
        nest: [150, 74, 75, 54, x => { const R = rng(81); solid(x, ovalPath(0, -14, 64, 24), '#8a6034', 2, 4); for (let i = 0; i < 90; i++) { const a = R() * TAU, u = Math.cos(a) * (44 + R() * 20), v = -14 + Math.sin(a) * (16 + R() * 9); line(x, [[u - 9, v + R() * 6 - 3], [u + 9, v + R() * 6 - 3]], 1.6, choose(R, ['#5a3a1c', '#c89a5a', '#a87440'])); } oval(x, 0, -18, 38, 11, '#4a2e1c', 1.4); for (const [a, b] of [[-14, -20], [12, -18]]) solid(x, ovalPath(a, b, 9, 11), '#2f2a3c', 1.4, 2, 0.3, 0.5); }],
        // ---- trees and what grows ----
        apple: [150, 158, 75, 148, x => Motifs.fruitTree(x, 0, 0, 70, rng(31))],
        oak: [170, 180, 85, 170, x => oak(x, 88, 34)], great_oak: [330, 330, 165, 316, x => { oak(x, 170, 35); solid(x, P('M-12 -30Q0 -52 13 -30Q10 -10 0 -10Q-10 -10 -12 -30Z'), '#33222c', 1.8, 2); }],
        poplar: [84, 196, 42, 188, x => { limb(x, [[0, 0], [0, -60]], [9, 6], '#8a5a36', 1.6); Motifs.crown(x, [[0, -52, 23, 26], [0, -90, 26, 38], [0, -132, 19, 36], [0, -164, 10, 20]], 300, 4.4, rng(32)); }],
        plum: [140, 146, 70, 136, x => { const R = rng(33); limb(x, [[0, 0], [3, -34], [-14, -72]], [12, 9, 5], '#7a4e34', 1.7); limb(x, [[3, -34], [22, -70]], [7, 4], '#7a4e34', 1.5); const Q = [[-22, -78, 28, 25], [24, -76, 28, 25], [0, -98, 34, 26]]; Motifs.crown(x, Q, 230, 4.4, R, ['#24602c', '#3a8038', '#5aa048', '#88c05a']); for (let i = 0; i < 22; i++) { const [a, b, u, v] = Q[i % 3], t = R() * TAU, d = Math.sqrt(R()) * 0.85; solid(x, ovalPath(a + Math.cos(t) * u * d, b + Math.sin(t) * v * d, 3, 4), '#5a4ab8', 0.9, 1, 0.3, 0.5); } }],
        willow: [170, 160, 85, 150, x => willow(x, 1, 36)], willow_vila: [230, 220, 115, 208, x => willow(x, 1.4, 37)],
        pine: [110, 170, 55, 160, x => { const R = rng(38); limb(x, [[0, 0], [2, -60], [-2, -120]], [11, 8, 4], '#a8643a', 1.7); for (const [a, b, r] of [[-22, -84, 24], [22, -98, 24], [-4, -126, 27]]) { oval(x, a, b, r + 2, r * 0.6 + 2, INK, 0); oval(x, a, b, r, r * 0.6, '#24563a', 0); for (let i = 0; i < 60; i++) { const t = R() * TAU, d = Math.sqrt(R()), u = a + Math.cos(t) * r * d, v = b + Math.sin(t) * r * 0.6 * d; line(x, [[u, v], [u + (u - a) * 0.3, v - 7]], 1.5, choose(R, ['#3a7a4a', '#5aa05a', '#2a6240'])); } } }],
        bush: [56, 46, 28, 40, x => { const R = rng(42); Motifs.crown(x, [[-9, -13, 14, 12], [10, -12, 14, 12], [0, -20, 14, 12]], 90, 4, R); for (let i = 0; i < 7; i++) solid(x, ovalPath(-16 + R() * 32, -8 - R() * 20, 2.6, 2.6), '#3a3a9a', 0.8, 0.8); }],
        poppy: [40, 34, 20, 28, x => { for (const [a, h, c] of [[-10, 17, 0], [0, 22, 1], [9, 15, 0]]) { line(x, [[a, 0], [a, -h]], 1.6, '#3f7e3c'); flower(x, a, -h, 5.6, c ? '#ff5a3c' : '#e63a30', '#2a1a14', 4); } }],
        reeds: [44, 60, 22, 54, x => { for (const [a, h, s] of [[-12, 34, -4], [-5, 44, -1], [3, 38, 2], [10, 30, 5]]) { curve(x, `M${a} 0Q${a} ${-h * 0.6} ${a + s} ${-h}`, 2, '#5a9a40'); limb(x, [[a + s, -h + 9], [a + s, -h]], [5, 5], '#7a4a2a', 0.9); leaf(x, a, -4, 26, 3, -1.57 - s * 0.1, '#6cb04a', 0.8); } }],
        tuft: [40, 30, 20, 24, x => { for (let i = -4; i <= 4; i++) curve(x, `M${i} 0Q${i * 1.6} -12 ${i * 3.6} ${-19 + Math.abs(i) * 2}`, 1.7, i % 2 ? '#a8a84a' : '#c8b85a'); }],
        stone: [40, 28, 20, 20, x => { solid(x, P('M-15 2Q-17 -10 -4 -13Q12 -14 15 0Q8 6 -15 2Z'), '#b4aeb0', 1.5, 3, 0.3, 0.4); }],
        shroom: [36, 34, 18, 28, x => { for (const [a, h, r] of [[-5, 15, 9], [8, 8, 6]]) { solid(x, boxPath(a - 2.6, -h, 5.2, h, 2), '#fff6e4', 1, 1); solid(x, P(`M${a - r} ${-h}Q${a - r} ${-h - r} ${a} ${-h - r}Q${a + r} ${-h - r} ${a + r} ${-h}Z`), '#d8302c', 1.2, 1.6); for (const q of [-0.5, 0.1, 0.6]) oval(x, a + q * r, -h - r * 0.45, 1.3, 1.2, '#fff', 0); } }],
        molehill: [70, 40, 35, 32, x => { solid(x, P('M-30 2Q-22 -22 0 -24Q22 -22 30 2Q0 8 -30 2Z'), '#a87a44', 1.7, 3); for (const [a, b] of [[-12, -6], [4, -14], [14, -3], [-3, 0]]) oval(x, a, b, 3, 2.2, '#7a5430', 0.6); }],
        glow_shroom: [50, 50, 25, 40, x => { for (const [a, h, r] of [[-7, 15, 10], [8, 9, 7]]) { glow(x, a, -h, r * 2, 'rgba(110,230,255,0.5)', 'rgba(60,160,255,0)'); solid(x, boxPath(a - 2.4, -h, 4.8, h, 2), '#e0f4ec', 1, 0.8); solid(x, P(`M${a - r} ${-h}Q${a - r} ${-h - r} ${a} ${-h - r}Q${a + r} ${-h - r} ${a + r} ${-h}Z`), '#3ab4e0', 1.2, 1.6, 0.3, 0.5); } }],
        // ---- in the tunnels ----
        torch: [26, 40, 13, 34, x => { limb(x, [[0, 0], [0, -20]], [4, 5], '#7a5030', 1.2); solid(x, P('M-6 -25H6L4 -16H-4Z'), '#8a90a4', 1.3, 1.2); }],
        ladder: [64, 100, 32, 92, x => { glow(x, 0, -70, 34, 'rgba(255,244,190,0.95)', 'rgba(255,230,150,0)'); for (const a of [-14, 14]) limb(x, [[a, 0], [a * 0.8, -86]], [5, 4.4], WOOD, 1.3); for (let i = 0; i < 6; i++) limb(x, [[-14 + i * 0.4, -8 - i * 14], [14 - i * 0.4, -8 - i * 14]], [4, 4], '#c89054', 1.1); }],
        ...Object.fromEntries([22, 40, 31].map((s, i) => ['ring_bell' + i, [70, 96, 35, 86, x => { for (const a of [-24, 24]) limb(x, [[a, 0], [a, -70]], [6, 5], '#8a5a34', 1.5); limb(x, [[-30, -70], [30, -70]], [7, 7], '#8a5a34', 1.5); x.translate(0, -68); bell(x, s); }]])),
        cage: [80, 80, 40, 70, x => { rooster(x, 0, -8, 0.9); for (const [w, c] of [[4, INK], [2.2, '#c89054']]) { for (let i = -3; i <= 3; i++) curve(x, `M${i * 8.6} 0V-34Q${i * 7} -52 0 -56`, w, c); curve(x, 'M-27 -18Q0 -12 27 -18M-27 -34Q0 -28 27 -34', w, c); } solid(x, boxPath(-29, -4, 58, 7, 2), WOOD, 1.4, 1.2); }],
        cage_open: [80, 80, 40, 70, x => { for (const [w, c] of [[4, INK], [2.2, '#c89054']]) for (const i of [-3, -2, 2, 3]) curve(x, `M${i * 8.6} 0V-34Q${i * 7} -52 0 -56`, w, c); solid(x, boxPath(-29, -4, 58, 7, 2), WOOD, 1.4, 1.2); }],
        gate_v: [40, 112, 20, 56, x => { for (let i = 0; i < 8; i++) limb(x, [[-10, -46 + i * 13], [10, -46 + i * 13]], [6, 6], '#8a5a34', 1.3); for (const a of [-9, 9]) limb(x, [[a, -50], [a, 50]], [6, 6], WOOD, 1.4); }],
        gate_h: [112, 40, 56, 20, x => { for (let i = 0; i < 8; i++) limb(x, [[-46 + i * 13, -12], [-46 + i * 13, 12]], [6, 6], '#8a5a34', 1.3); for (const b of [-8, 8]) limb(x, [[-50, b], [50, b]], [6, 6], WOOD, 1.4); }],
        darkdoor_h: [120, 80, 60, 56, dark], darkdoor_v: [120, 80, 60, 56, dark],
        hint: [96, 64, 48, 54, x => { solid(x, boxPath(-40, -44, 80, 42, 4), '#c89054', 1.8, 2.4); for (const [a, s] of [[-24, 32], [3, 17], [25, 24]]) { x.save(); x.translate(a, -40); bell(x, s); x.restore(); } }],
        bell_heap: [200, 130, 100, 116, x => { solid(x, P('M-88 4Q-70 -34 0 -38Q74 -34 90 4Q0 16 -88 4Z'), '#8a6040', 1.9, 4); for (const [a, b, s, r] of [[-52, -46, 44, -0.5], [48, -46, 46, 0.6], [-18, -62, 38, 0.3], [22, -40, 34, -0.7], [2, -92, 62, 0.08]]) { x.save(); x.translate(a, b); x.rotate(r); bell(x, s, s > 60); x.restore(); } }],
        // ---- things that fly ----
        handbell: [40, 40, 20, 6, x => { solid(x, boxPath(-2.6, -5, 5.2, 11, 2), WOOD, 1.2, 1); x.translate(0, 4); bell(x, 20); }],
        arrow: [44, 14, 30, 7, x => { line(x, [[-22, 0], [6, 0]], 4, INK); line(x, [[-22, 0], [6, 0]], 2, '#e8c890'); solid(x, P('M12 0L3 -4.6L5 0L3 4.6Z'), '#dce4f0', 1.1, 0.8); for (const s of [-1, 1]) solid(x, P(`M-15 0L-20 ${s * 4.4}H-27L-23 0Z`), s > 0 ? '#e63a30' : '#fff6e4', 0.9, 0.6); }],
        ember: [40, 32, 22, 16, x => { glow(x, 2, 0, 16, 'rgba(255,170,50,0.95)', 'rgba(255,60,10,0)'); solid(x, P('M-16 0Q-4 -9 5 -7Q12 -5 12 0Q12 5 5 7Q-4 9 -16 0Z'), '#ff8a24', 1.2, 2, 0.2, 0.6); oval(x, 4, 0, 4, 3.4, '#ffe88a', 0); }],
        fireball: [52, 40, 28, 20, x => { glow(x, 4, 0, 20, 'rgba(255,150,40,0.95)', 'rgba(255,40,10,0)'); solid(x, P('M-24 0Q-8 -13 6 -11Q17 -8 17 0Q17 8 6 11Q-8 13 -24 0Z'), '#ff5a1c', 1.5, 3, 0.26, 0.5); oval(x, 7, 0, 6, 5.4, '#ffe06a', 0); }],
        icicle: [44, 18, 22, 9, x => solid(x, P('M-18 0L-5 -6L18 0L-5 6Z'), '#bfeaff', 1.3, 1.6, 0.3, 0.7)],
        hail: [34, 34, 17, 17, x => { solid(x, polyPath([[-12, -4], [-4, -13], [8, -11], [13, 1], [6, 12], [-7, 11]]), '#d4f2fc', 1.6, 3, 0.3, 0.7); line(x, [[-4, -13], [0, -2], [13, 1]], 1.1, 'rgba(60,120,170,0.6)'); line(x, [[0, -2], [-7, 11]], 1.1, 'rgba(60,120,170,0.6)'); }],
        slime: [28, 28, 14, 14, x => { solid(x, ovalPath(0, 0, 9, 8), '#a8d83a', 1.4, 2.4, 0.3, 0.6); oval(x, -3, -3, 2, 1.6, '#f0ffb0', 0); }],
        falling: [80, 90, 40, 45, x => { x.translate(0, -36); bell(x, 72); }],
        rooster: [70, 70, 35, 60, x => rooster(x, 0, 0, 1.1)],
    };
    function willow(x, s, seed) {
        const R = rng(seed); x.save(); x.scale(s, s); limb(x, [[0, 0], [-3, -44], [8, -92]], [15, 12, 6], '#8a6a44', 1.7);
        for (let i = 0; i < 46; i++) { const a = (R() - 0.5) * 2, u = a * 60, v = -118 + a * a * 28 + R() * 10, l = 40 + R() * 46 * (1 - Math.abs(a) * 0.3), c = choose(R, ['#4a8a3c', '#6cac4a', '#8cc45c', '#3a7434']); curve(x, `M${u * 0.4} ${v + 8}Q${u} ${v - 6} ${u * 1.1} ${v + l}`, 2.4, INK); curve(x, `M${u * 0.4} ${v + 8}Q${u} ${v - 6} ${u * 1.1} ${v + l}`, 1.4, c); for (let k = 0.3; k < 1; k += 0.14) leaf(x, u * (0.8 + k * 0.3), v + l * k, 9, 2.6, 1.57 + (R() - 0.5) * 1.6, c, 0.7); } x.restore();
    }
    function rooster(x, a, b, s) {
        x.save(); x.translate(a, b); x.scale(s, s);
        for (const [r, c] of [[-2.5, '#1f6a4a'], [-2.2, '#2f8a5a'], [-1.9, '#1a4a6a']]) leaf(x, -10, -22, 24, 6, r, c, 1.1); for (const u of [-3, 4]) limb(x, [[u, -8], [u, 0], [u + 5, 0]], [2, 2, 2], '#f0a02c', 0.8);
        solid(x, P('M-15 -20Q-14 -8 0 -7Q14 -9 13 -24Q14 -36 8 -38Q1 -38 2 -28Q-6 -20 -15 -20Z'), '#c8502a', 1.5, 2.4); leaf(x, 5, -21, 17, 6, 2.8, '#e8a02c', 1.1); solid(x, ovalPath(7, -38, 6, 5.4), '#f0b030', 1.3, 1.2);
        for (const [u, v] of [[3, -44], [7, -46], [11, -44]]) solid(x, ovalPath(u, v, 2.8, 3.4), '#e8302c', 1, 0.8); solid(x, P('M12 -39L19 -36L12 -34Z'), '#f6c42c', 1, 0.6); solid(x, ovalPath(11, -31, 2, 3.4), '#e8302c', 0.9, 0.6); oval(x, 9, -39, 1.1, 1.2, INK, 0); x.restore();
    }
    function dark(x) { // a clot of darkness that only a cock's crow can break
        const R = rng(77); for (let i = 0; i < 26; i++) glow(x, -46 + R() * 92, -34 + R() * 44, 16 + R() * 12, 'rgba(24,10,40,0.95)', 'rgba(24,10,40,0)');
        for (const [a, b] of [[-30, -20], [-8, -30], [16, -16], [36, -28], [4, -6]]) for (const s of [-1, 1]) { oval(x, a + s * 4, b, 2.6, 3.2, '#ffd84a', 1); oval(x, a + s * 4 + 0.6, b, 0.9, 2, INK, 0); }
    }

    const FLAMES = 8;
    // Paints a picture the first time it is asked for.
    function ensure(scene, key) { if (scene.textures.exists(key)) return; const [w, h, a, b, draw] = PICTURES[key]; Brush.image(scene, key, w, h, x => { x.translate(a, b); draw(x); }); }
    function place(scene, key, x, y) { ensure(scene, key); const [w, h, a, b] = PICTURES[key]; return scene.add.image(x, y, key).setOrigin(a / w, b / h).setScale(TS); }
    function change(scene, img, key) { ensure(scene, key); const [w, h, a, b] = PICTURES[key]; return img.setTexture(key).setOrigin(a / w, b / h); }

    return { PICTURES, FLAMES, flame, bell, rooster, ensure, place, change };
})();
