// Everything a hero can pick up, open, step on or be hit by, and the pictures on the buttons.
const Props = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb } = Brush;
    const GOLD = '#f2bc34', IRON = '#8a90a4';

    // ================================================================================ things in the world
    function chest(x, open) {
        const c = '#b0522c';
        if (open) {
            solid(x, P('M-25 -24L-22 -44Q0 -52 22 -44L25 -24Z'), shade(c, 0.7), 1.7, 2); paint(x, P('M-21 -26L-19 -40Q0 -47 19 -40L21 -26Z'), '#3a1a20', 1.2);
            paint(x, ovalPath(0, -23, 23, 7), '#2a1218', 1.6); for (const [a, b] of [[-10, -22], [-3, -20], [6, -22], [13, -21]]) solid(x, ovalPath(a, b, 4, 2.6), GOLD, 0.9, 0.8);
        } else {
            solid(x, P('M-26 -22Q-26 -42 0 -43Q26 -42 26 -22Z'), shade(c, 1.08), 1.8, 2.8); curve(x, 'M-18 -36Q0 -42 18 -36', 1.6, 'rgba(255,235,190,0.6)');
        }
        solid(x, boxPath(-26, -23, 52, 23, 3), c, 1.8, 2.6);
        solid(x, boxPath(-26, -23, 52, 5, 2), GOLD, 1.2, 1); for (const a of [-26, 20]) solid(x, boxPath(a, -23, 6, 23, 2), GOLD, 1.2, 1);
        for (const s of [-1, 1]) { solid(x, heartPath(s * 12, -9, 4.6), '#e63a30', 1, 1); leaf(x, s * 12, -4, 5, 1.8, s > 0 ? -0.4 : -2.7, '#8ac048', 0.6); }
        solid(x, boxPath(-4.4, -19, 8.8, 11, 2), '#ffe07a', 1.2, 1); oval(x, 0, -14.6, 1.5, 1.7, INK, 0); line(x, [[0, -14], [0, -10.6]], 1.3, INK);
    }
    function keg(x, c) {
        solid(x, P('M-13 -36H13Q20 -18 13 0H-13Q-20 -18 -13 -36Z'), c, 1.8, 2.8);
        x.save(); x.clip(P('M-13 -36H13Q20 -18 13 0H-13Q-20 -18 -13 -36Z')); for (const a of [-8, -2.6, 2.8, 8.4]) curve(x, `M${a} -36Q${a * 1.4} -18 ${a} 0`, 1, 'rgba(60,24,10,0.65)');
        for (const b of [-30, -7]) { curve(x, `M-19 ${b}Q0 ${b + 5} 19 ${b}`, 5, INK); curve(x, `M-19 ${b}Q0 ${b + 5} 19 ${b}`, 3, '#a8b0c0'); } x.restore();
        solid(x, ovalPath(0, -36, 13, 4.6), shade(c, 1.2), 1.5, 1.2);
    }
    function shrine(x, used) {
        // a wayside chapel with a picture of Our Lady and candles
        solid(x, boxPath(-24, -9, 48, 10, 2), '#b0a4a0', 1.7, 2); solid(x, boxPath(-18, -62, 36, 54, 2), '#fdf4e2', 1.8, 2.4);
        const n = P('M-11 -18V-42Q-10 -54 0 -56Q10 -54 11 -42V-18Z'); paint(x, n, '#4a70c8', 1.6);
        x.save(); x.clip(n); if (!used) glow(x, 0, -40, 19, 'rgba(255,240,170,0.95)', 'rgba(255,220,120,0)');
        solid(x, P('M-9 -16Q-9 -38 0 -40Q9 -38 9 -16Z'), used ? '#7a80a0' : '#3a66d0', 1.1, 1.2); solid(x, P('M-4 -16Q-4 -34 0 -35Q4 -34 4 -16Z'), used ? '#c8a8a8' : '#f4d0d8', 0.8, 0.8); solid(x, ovalPath(0, -40, 4, 4.6), '#f8d0ac', 1, 0.8); x.restore(); paint(x, n, null, 1.6);
        solid(x, P('M-28 -58L0 -84L28 -58L21 -56L0 -74L-21 -56Z'), '#c84a2c', 1.8, 2); line(x, [[0, -83], [0, -96]], 4, INK); line(x, [[-5, -91], [5, -91]], 4, INK); line(x, [[0, -83], [0, -96]], 2, GOLD); line(x, [[-5, -91], [5, -91]], 2, GOLD);
        for (const [a, h] of [[-19, 9], [19, 7], [-14, 5]]) { solid(x, boxPath(a - 2, -9 - h, 4, h, 1), '#fff2cc', 0.9, 0.7); if (!used) paint(x, P(`M${a} ${-18 - h}q3.4 6 0 8q-3.4 -2 0 -8Z`), '#ffd84a', 0.8, '#e8641c'); }
        for (const [a, c] of [[-8, '#e63a30'], [0, '#fff6e4'], [8, '#f6c42c']]) flower(x, a, -11, 4, used ? '#a89a90' : c);
    }
    function steps(x, down) {
        const s = P('M-42 22Q-46 -20 -30 -30H30Q46 -20 42 22Q0 32 -42 22Z');
        solid(x, s, '#8c7c7a', 2, 3, 0.36, 0.3);
        for (let i = 0; i < 10; i++) { const a = -40 + i * 8.6; line(x, [[a, i % 2 ? 24 : 20], [a, 29]], 1, 'rgba(40,20,30,0.5)'); }
        const h = boxPath(-29, -22, 58, 42, 4); paint(x, h, down ? '#0e0612' : '#fff0b0', 1.8);
        x.save(); x.clip(h);
        for (let i = 0; i < 6; i++) {
            const w = 27 - (down ? i : 5 - i) * 1.6, c = down ? shade('#b8a29a', 1 - i * 0.17) : shade('#d8c4a8', 0.62 + i * 0.09);
            solid(x, boxPath(-w, 13 - i * 7, w * 2, 7.4, 1), c, 1.2, 1.4);
        }
        if (!down) glow(x, 0, -24, 34, 'rgba(255,240,180,0.9)', 'rgba(255,230,150,0)');
        else { x.fillStyle = grad(x, 0, 14, 0, -22, 'rgba(10,2,16,0)', 'rgba(10,2,16,0.9)'); x.fillRect(-30, -23, 60, 44); }
        x.restore(); paint(x, h, null, 1.8);
    }
    function bus(x) {
        // the evening bus to Gruntovec
        for (const a of [-34, 32]) { solid(x, ovalPath(a, -8, 10, 10), '#2a2430', 1.8, 2); solid(x, ovalPath(a, -8, 4.4, 4.4), '#c8ccd8', 1, 0.8); }
        solid(x, P('M-56 -12V-58Q-55 -68 -44 -69H44Q56 -68 58 -54L60 -30V-12H44Q42 -22 32 -22Q22 -22 21 -12H-23Q-24 -22 -34 -22Q-44 -22 -46 -12Z'), '#3a78d0', 2, 3.4, 0.3, 0.4);
        solid(x, boxPath(-56, -34, 115, 6), '#fff4dc', 1.1, 0.8);
        for (let i = 0; i < 4; i++) { solid(x, boxPath(-50 + i * 19, -60, 15, 19, 3), grad(x, 0, -60, 0, -41, '#fff2a8', '#f8b848'), 1.4, 1); if (i % 2) { oval(x, -42 + i * 19, -48, 4, 4.4, '#5a3a3a', 0); paint(x, boxPath(-47 + i * 19, -45, 10, 4), '#5a3a3a', 0); } }
        solid(x, boxPath(27, -61, 14, 47, 3), '#ffe28a', 1.5, 1.4); line(x, [[34, -60], [34, -15]], 1.3, INK);
        solid(x, P('M45 -60H50Q54 -58 55 -42H45Z'), '#cfeaf6', 1.4, 1.2); solid(x, ovalPath(57, -24, 3.4, 4), '#fff2a8', 1.1, 0.8);
        solid(x, boxPath(-36, -78, 66, 12, 3), '#fff4dc', 1.5, 1.4); x.fillStyle = '#c0281c'; x.font = `8.6px ${FONT}`; x.textAlign = 'center'; x.fillText('GRUNTOVEC', -3, -69);
    }
    const spokes = (x, r0, r1, n, w, c) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; line(x, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1]], w, c); } };

    // name -> [width, height, x and y of the spot it stands on, how to paint it round that spot]
    const PICTURES = {
        chest: [64, 56, 32, 50, x => chest(x, false)], chest_open: [64, 62, 32, 56, x => chest(x, true)],
        shrine: [72, 108, 36, 102, x => shrine(x, false)], shrine_used: [72, 108, 36, 102, x => shrine(x, true)],
        stairs_down: [100, 76, 50, 38, x => steps(x, true)], stairs_up: [100, 76, 50, 38, x => steps(x, false)],
        portal: [130, 92, 65, 86, bus],
        stash: [84, 74, 42, 60, x => { x.save(); x.scale(1.25, 1.2); chest(x, false); x.restore(); }],
        waypoint: [100, 92, 50, 58, x => {
            solid(x, ovalPath(0, 2, 44, 27), '#8c8498', 2, 3, 0.34, 0.3); solid(x, ovalPath(0, 0, 36, 21), '#a89eb0', 1.4, 2);
            x.save(); x.scale(1, 0.58); x.lineWidth = 3; x.strokeStyle = '#7ad8ff'; x.stroke(ovalPath(0, 0, 25, 25)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; solid(x, heartPath(Math.cos(a) * 25, Math.sin(a) * 25, 4), '#d6f4ff', 0.9, 0.6); } x.restore();
            glow(x, 0, 0, 30, 'rgba(120,220,255,0.4)', 'rgba(120,220,255,0)');
            limb(x, [[0, -2], [0, -50]], [5, 4.4], '#8a5a34', 1.4);
            for (const [b, s, c] of [[-46, 1, '#e8b050'], [-34, -1, '#d89a44']]) { solid(x, P(`M${-s * 16} ${b - 5}H${s * 16}L${s * 24} ${b}L${s * 16} ${b + 5}H${-s * 16}Z`), c, 1.4, 1.4); line(x, [[-9, b], [9, b]], 1.1, 'rgba(70,34,12,0.7)'); }
        }],
        fountain: [92, 108, 46, 84, x => {
            // a well with its little roof, bucket and crank
            for (const a of [-25, 25]) limb(x, [[a, -14], [a, -58]], [5, 4.6], '#8a5a34', 1.4);
            solid(x, ovalPath(0, -6, 33, 16), '#8c8498', 1.9, 2.4); const R = rng(5);
            solid(x, P('M-33 -20Q0 -36 33 -20V0Q0 18 -33 0Z'), '#a49aa8', 1.9, 2.6); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) solid(x, boxPath(-30 + i * 10.4 - r * 3, -10 + r * 9 + (i > 0 && i < 5 ? 3 : 0), 9, 8, 2), ['#b8aeb8', '#988e9e', '#c4b8bc'][Math.floor(R() * 3)], 1, 1.1);
            solid(x, ovalPath(0, -21, 32, 12), '#c0b4bc', 1.6, 1.4); paint(x, ovalPath(0, -21, 24, 8), grad(x, 0, -28, 0, -14, '#143048', '#3a9ac8'), 1.4); curve(x, 'M-10 -18q8 3 18 0', 1.3, 'rgba(220,250,255,0.8)');
            for (const a of [-25, 25]) limb(x, [[a, -20], [a, -58]], [5, 4.6], '#8a5a34', 1.4);
            limb(x, [[-29, -46], [31, -46], [31, -38], [37, -38]], [3.6, 3.6, 2.6, 2.6], '#a8703a', 1.1); line(x, [[2, -45], [2, -33]], 1.6, '#e8d8a8'); solid(x, P('M-4 -34H8L6 -24H-2Z'), '#b07a42', 1.3, 1.2);
            Motifs.tiles(x, P('M-40 -54L-22 -80H22L40 -54Z'), -40, -80, 40, -54, 9, R, Motifs.ROOF);
        }],
        barrel: [44, 50, 22, 44, x => keg(x, '#b8783c')],
        keg: [44, 50, 22, 44, x => { keg(x, '#c03a2a'); solid(x, ovalPath(0, -19, 8, 8), '#fff4dc', 1.3, 1); paint(x, P('M0 -26Q6.4 -18 0 -13.4Q-6.4 -18 0 -26Z'), '#ff8a1c', 1, '#a8280c'); }],
        basket: [48, 44, 24, 38, x => {
            const R = rng(3); for (let i = 0; i < 5; i++) { x.save(); x.translate(-11 + i * 5.6, -22 - (i % 2) * 3); x.rotate(-1.2 + R() * 0.8); solid(x, P('M-8 0Q0 -5 7 0L12 -4V4L7 0Q0 5 -8 0Z'), ['#9ac0d0', '#b8d0d8', '#7aa8c0'][i % 3], 1.1, 1.2); oval(x, -4.6, -0.6, 0.9, 0.9, INK, 0); x.restore(); }
            solid(x, P('M-19 -21H19L14 0H-14Z'), '#c8965a', 1.7, 2.4); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) curve(x, `M${-16 + i * 4.8} ${-17 + r * 6}q2.4 ${i % 2 ? 3 : -3} 4.8 0`, 1.3, 'rgba(90,48,18,0.75)');
            limb(x, [[-20, -21], [20, -21]], [4.4, 4.4], '#e0b478', 1.3);
        }],
        urn: [44, 56, 22, 50, x => {
            solid(x, P('M-7 -36H7L9 -30Q19 -20 14 -8L8 0H-8L-14 -8Q-19 -20 -9 -30Z'), '#a85a4a', 1.8, 2.8); solid(x, boxPath(-9, -41, 18, 6, 2), '#c87a5a', 1.5, 1.4);
            curve(x, 'M-15 -20Q0 -14 15 -20', 2.2, '#f0b84a'); for (const a of [-8, 0, 8]) solid(x, heartPath(a, -9.6 + Math.abs(a) * -0.2, 3), '#f0b84a', 0.8, 0.6);
        }],
        web: [34, 34, 17, 17, x => { for (const [w, c] of [[3, 'rgba(70,50,100,0.7)'], [1.5, '#fff']]) { spokes(x, 0, 14, 7, w, c); x.lineWidth = w; x.strokeStyle = c; for (const r of [5, 9.6]) { x.beginPath(); for (let i = 0; i <= 7; i++) x.lineTo(Math.cos(i / 7 * TAU) * r, Math.sin(i / 7 * TAU) * r); x.stroke(); } } }],
        splinter: [18, 8, 9, 4, x => solid(x, P('M-7 -2L5 -2.6L7 1.4L-6 2.4Z'), '#c8965a', 1, 0.8)],
        seal: [110, 110, 55, 55, x => {
            glow(x, 0, 0, 52, 'rgba(255,50,40,0.5)', 'rgba(255,20,20,0)'); x.strokeStyle = '#ff5a48'; x.lineWidth = 3.4; x.stroke(ovalPath(0, 0, 44, 44)); x.lineWidth = 1.6; x.stroke(ovalPath(0, 0, 35, 35));
            line(x, [0, 1, 2, 3, 4, 5].map(i => [Math.sin(i * 0.8 * Math.PI) * 35, -Math.cos(i * 0.8 * Math.PI) * 35]), 2.6, '#ff8a6a'); spokes(x, 38, 41, 20, 2, '#ffb09a');
        }],
        campfire: [76, 44, 38, 32, x => {
            const R = rng(9); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; solid(x, ovalPath(Math.cos(a) * 27, Math.sin(a) * 12, 7, 5.4), ['#a49aa8', '#8c8498', '#b8aeb4'][Math.floor(R() * 3)], 1.3, 1.6); }
            glow(x, 0, 0, 26, 'rgba(255,130,30,0.9)', 'rgba(255,80,10,0)'); for (const [a, b] of [[-17, 17], [17, -17], [-19, 5]]) limb(x, [[a, 5], [b, -5]], [7, 6], '#7a4a2a', 1.4);
        }],
        torch: [30, 46, 15, 20, x => { limb(x, [[0, 20], [0, -4]], [4, 5.4], '#7a5030', 1.3); solid(x, P('M-7 -7H7L4.6 3H-4.6Z'), IRON, 1.4, 1.4); solid(x, boxPath(-6, 9, 12, 4.6, 1), IRON, 1.2, 1); glow(x, 0, -8, 13, 'rgba(255,170,50,0.8)', 'rgba(255,110,20,0)'); }],
        arrow: [44, 14, 30, 7, x => { line(x, [[-22, 0], [6, 0]], 4, INK); line(x, [[-22, 0], [6, 0]], 2, '#e8c890'); solid(x, P('M12 0L3 -4.6L5 0L3 4.6Z'), '#dce4f0', 1.1, 0.8); for (const s of [-1, 1]) solid(x, P(`M-15 0L-20 ${s * 4.4}H-27L-23 0Z`), s > 0 ? '#e63a30' : '#fff6e4', 0.9, 0.6); }],
        shard: [36, 16, 18, 8, x => solid(x, P('M-16 0L-4 -5L15 0L-4 5Z'), '#bfeaff', 1.2, 1.4, 0.3, 0.7)],
        rock: [62, 62, 31, 31, x => { glow(x, 0, 0, 30, 'rgba(255,120,20,0.95)', 'rgba(255,60,10,0)'); solid(x, starPath(0, 0, 21), '#ffce38', 2, 3, 0.3, 0.6); oval(x, -5, -3, 1.8, 2.6, INK, 0); oval(x, 5, -3, 1.8, 2.6, INK, 0); curve(x, 'M-5 5Q0 9 5 5', 1.8, INK); }],
        blood: [76, 44, 38, 22, x => { const R = rng(12); for (let i = 0; i < 9; i++) oval(x, (R() - 0.5) * 36, (R() - 0.5) * 14, 5 + R() * 10, 3 + R() * 5, 'rgba(96,14,34,0.75)', 0); for (let i = 0; i < 8; i++) oval(x, (R() - 0.5) * 70, (R() - 0.5) * 36, 1.6 + R() * 2, 1 + R() * 1.4, 'rgba(120,18,38,0.8)', 0); }],
    };

    // a flame licking up from (0, 0), one of n pictures of it
    function flame(x, i, n) {
        const t = i / n * TAU, s = Math.sin, a = s(t) * 3, b = s(t * 2 + 1) * 2.4, h = 30 + s(t * 2) * 4;
        for (const [k, c] of [[1, '#ff6a1c'], [0.68, '#ffa42c'], [0.38, '#fff0a0']]) paint(x, P(`M${-9 * k} 0Q${-13 * k + b * k} ${-h * 0.42 * k} ${-3 * k + a * k} ${-h * 0.66 * k}Q${a * k} ${-h * 0.84 * k} ${a * 1.7 * k} ${-h * k}Q${9 * k + a * k} ${-h * 0.66 * k} ${11 * k + b * k} ${-h * 0.36 * k}Q${13 * k} ${-4 * k} ${8 * k} 0Q0 ${5 * k} ${-9 * k} 0Z`), c, k === 1 ? 1.3 : 0, '#a8280c');
        const q = (i / n + 0.3) % 1; oval(x, a * 2 + s(t + 2) * 6, -h - q * 12, 1.6 * (1 - q) + 0.4, 1.9 * (1 - q) + 0.4, '#ffd84a', 0);
    }

    // ================================================================================ icons, 48 x 48
    const back = (x, a, b) => { x.fillStyle = grad(x, 0, 0, 0, 48, a, b); x.fillRect(0, 0, 48, 48); glow(x, 24, 20, 26, 'rgba(255,255,230,0.28)', 'rgba(255,255,230,0)'); };
    // a weapon from the hand of its hero, from a, b towards angle r
    const arm = (x, name, a, b, r, s, L = {}) => { x.save(); x.translate(a, b); x.rotate(r); x.scale(s, s); Figures.WEAPONS[name](x, L, {}); x.restore(); };
    const shaft = (x, a, b, c, d, col = '#e8eef8') => { const r = Math.atan2(d - b, c - a), l = Math.hypot(c - a, d - b); x.save(); x.translate(a, b); x.rotate(r); line(x, [[0, 0], [l, 0]], 4, INK); line(x, [[0, 0], [l, 0]], 2, '#e8c890'); solid(x, P(`M${l + 8} 0L${l - 2} -5.4V5.4Z`), col, 1.2, 1); for (const s of [-1, 1]) solid(x, P(`M4 0L0 ${s * 4.4}H-6L-2 0Z`), s > 0 ? '#e63a30' : '#fff6e4', 0.9, 0.6); x.restore(); };
    const fire = (x, a, b, s) => { glow(x, a, b, 17 * s, 'rgba(255,150,40,0.9)', 'rgba(255,90,10,0)'); for (const [k, c] of [[1, '#ff6a1c'], [0.7, '#ffa42c'], [0.4, '#fff0a0']]) oval(x, a, b, 10 * s * k, 10 * s * k, c, k === 1 ? 1.4 : 0, '#a8280c'); };
    const flake = (x, a, b, r) => { for (const [w, c] of [[4.6, '#1c4a78'], [2.4, '#e4f8ff']]) for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, u = Math.cos(t), v = Math.sin(t); line(x, [[a, b], [a + u * r, b + v * r]], w, c); for (const s of [-0.7, 0.7]) line(x, [[a + u * r * 0.55, b + v * r * 0.55], [a + u * r * 0.55 + Math.cos(t + s) * r * 0.34, b + v * r * 0.55 + Math.sin(t + s) * r * 0.34]], w * 0.8, c); } };
    const bottle = (x, c, extra) => {
        solid(x, P('M19 7H29V17Q40 22 39 33Q38 44 24 44Q10 44 9 33Q8 22 19 17Z'), 'rgba(220,240,250,0.55)', 1.9, 1); x.save(); x.clip(P('M12 25Q24 29 36 25Q40 41 24 42Q8 41 12 25Z')); x.fillStyle = grad(x, 0, 24, 0, 43, shade(c, 1.35), c, shade(c, 0.7)); x.fillRect(6, 20, 36, 26); x.restore();
        curve(x, 'M12 25Q24 29 36 25', 1.2, 'rgba(255,255,255,0.7)'); curve(x, 'M14 29Q13 36 18 40', 2.6, 'rgba(255,255,255,0.65)'); solid(x, boxPath(18, 3, 12, 7, 2), '#c8965a', 1.5, 1.2); extra();
    };
    const ICONS = {
        axe: x => arm(x, 'axe', 16, 36, -0.86, 1.15), mace: x => arm(x, 'mace', 14, 37, -0.86, 1.15), fork: x => arm(x, 'fork', 20, 31, -0.86, 0.72),
        staff: x => arm(x, 'staff', 22, 29, -0.86, 0.72), wand: x => arm(x, 'wand', 13, 37, -0.86, 1.3),
        bow: x => { line(x, [[14, 6], [12, 40]], 1, '#fff'); limb(x, [[14, 6], [30, 10], [37, 23], [29, 36], [12, 41]], [2, 4, 4.6, 4, 2], '#b06a34', 1.4); line(x, [[36, 18], [36.6, 27]], 4, '#c8302a'); shaft(x, 9, 24, 38, 23); },
        shield: x => { solid(x, ovalPath(24, 26, 20, 18), '#b4bcd0', 1.9, 3.4, 0.3, 0.5); x.lineWidth = 1.2; x.strokeStyle = 'rgba(40,40,70,0.6)'; x.stroke(ovalPath(24, 26, 14.6, 13)); solid(x, ovalPath(24, 25, 5.4, 5), '#c8302a', 1.4, 1.4); solid(x, ovalPath(24, 21, 4, 3), '#e8544a', 1.2, 1); },
        orb: x => { solid(x, P('M13 14H35Q42 24 38 40Q24 47 10 40Q6 24 13 14Z'), grad(x, 0, 12, 0, 44, '#4a78c8', '#1c2c6a'), 1.8, 1.4, 0.2, 0.5); for (const [a, b] of [[17, 26], [28, 22], [32, 33], [21, 36], [25, 29]]) { glow(x, a, b, 7, 'rgba(255,250,120,0.95)', 'rgba(220,255,60,0)'); oval(x, a, b, 1.6, 1.6, '#fffff0', 0); } solid(x, boxPath(12, 7, 24, 8, 3), '#e8c078', 1.6, 1.4); curve(x, 'M13 19Q10 28 13 36', 2.6, 'rgba(255,255,255,0.6)'); },
        quiver: x => { for (const [a, c] of [[14, '#e63a30'], [21, '#fff6e4'], [28, '#e63a30']]) { line(x, [[a + 6, 22], [a, 8]], 2.6, INK); line(x, [[a + 6, 22], [a, 8]], 1.4, '#e8c890'); solid(x, P(`M${a - 4} 3L${a + 2} 2L${a + 5} 10L${a - 1} 12Z`), c, 1.1, 0.8); } solid(x, P('M12 19L33 13L39 38Q32 47 22 43Z'), '#8a5228', 1.8, 2.8); line(x, [[14, 23], [33.6, 17]], 3.4, GOLD); line(x, [[21, 39], [37.6, 34]], 3, GOLD); flower(x, 26.6, 28, 5, '#e63a30'); },
        helm: x => { solid(x, P('M11 30Q9 10 18 9Q24 13 31 8Q39 9 37 30Z'), '#33304a', 1.9, 3); paint(x, P('M11 23Q24 28 37 23L37.4 30H11Z'), '#d62a22', 1.2); solid(x, P('M3 31Q12 26 24 29Q36 26 45 31Q42 40 24 38Q6 40 3 31Z'), '#33304a', 1.9, 2.2); curve(x, 'M33 24Q42 14 40 3', 3, INK); curve(x, 'M33 24Q42 14 40 3', 1.6, '#fff6e4'); leaf(x, 35, 17, 12, 4, -1.1, '#7ab048', 1); flower(x, 32, 25, 5, '#e63a30'); },
        armor: x => { solid(x, P('M9 10L19 5Q24 10 29 5L39 10L38 42Q24 46 10 42Z'), '#c02432', 1.9, 3); paint(x, P('M19 5Q24 10 29 5L25 43H23Z'), '#fdf8ec', 1.3); for (const s of [-1, 1]) { curve(x, `M${24 + s * 5} 14L${24 + s * 3} 42`, 2.2, GOLD); flower(x, 24 + s * 9.6, 21, 4.4, '#fff6e4', GOLD); leaf(x, 24 + s * 9.6, 28, 6, 2.2, 1.6 - s * 0.7, '#7ab048', 0.8); solid(x, heartPath(24 + s * 9.4, 36, 3.6), GOLD, 0.9, 0.7); } },
        gloves: x => { for (const [a, k] of [[27, 0.84], [9, 1]]) { const c = shade('#d8703a', k); solid(x, P(`M${a} 40V21Q${a} 8 ${a + 7} 8Q${a + 14} 8 ${a + 14} 21L${a + 19} 17Q${a + 22} 19 ${a + 19} 24L${a + 13} 31V40Z`), c, 1.8, 2.4); solid(x, boxPath(a - 2, 35, 17, 9, 3), '#fff0d8', 1.5, 1.4); for (let i = 0; i < 4; i++) line(x, [[a + 1 + i * 4, 37], [a + 1 + i * 4, 42]], 1, '#d62a22'); flower(x, a + 7, 20, 3.8, '#fff6e4'); } },
        boots: x => { for (const [a, k] of [[17, 0.78], [6, 1]]) { solid(x, P(`M${a} 7H${a + 14}V28Q${a + 26} 30 ${a + 26} 40H${a}Z`), shade('#6a3a24', k), 1.9, 2.8, 0.3, 0.4); solid(x, boxPath(a - 1.6, 5, 17, 7, 2), '#d62a22', 1.4, 1.2); solid(x, boxPath(a - 0.6, 38, 27, 4.6, 1), '#33262a', 1.4, 0.8); } },
        ring: x => { x.lineWidth = 9; x.strokeStyle = INK; x.stroke(ovalPath(24, 29, 13, 13)); x.lineWidth = 5.4; x.strokeStyle = GOLD; x.stroke(ovalPath(24, 29, 13, 13)); curve(x, 'M13 24Q14 18 20 17', 1.6, '#fff4c0'); solid(x, P('M16 9L20 4H28L32 9L24 19Z'), '#e63a50', 1.7, 1.8, 0.26, 0.7); line(x, [[16, 9], [32, 9]], 1, 'rgba(255,255,255,0.7)'); },
        amulet: x => { curve(x, 'M8 5Q10 26 24 26Q38 26 40 5', 3.6, INK); curve(x, 'M8 5Q10 26 24 26Q38 26 40 5', 2, GOLD); solid(x, heartPath(24, 33, 12), '#e02a30', 1.9, 2.6); x.lineWidth = 1.2; x.strokeStyle = '#fff6e4'; x.setLineDash([2, 2.6]); x.stroke(heartPath(24, 33, 9)); x.setLineDash([]); flower(x, 24, 32, 4.6, '#fff6e4'); },
        potion_red: x => bottle(x, '#c01c38', () => { for (const [a, b] of [[21, 31], [27, 31], [24, 36]]) solid(x, ovalPath(a, b, 3, 3), '#f06a8a', 0.9, 0.9); }),
        potion_blue: x => bottle(x, '#2a62d8', () => flower(x, 24, 34, 6, '#fff', '#ffd83a', 9)),
        potion_purple: x => bottle(x, '#9a34c8', () => { for (const r of [-2.2, -1.57, -0.9]) leaf(x, 24, 39, 12, 3.6, r, '#a8e06a', 0.9); }),
        scroll: x => { x.save(); x.translate(24, 24); x.rotate(-0.24); solid(x, boxPath(-20, -12, 40, 24, 3), '#fbeec0', 1.8, 2); solid(x, boxPath(-20, -12, 10, 24, 3), '#3a78d0', 1.5, 1.4); x.fillStyle = '#c0281c'; x.font = `9px ${FONT}`; x.textAlign = 'center'; x.fillText('BUS', 5, -2); for (const b of [3, 7]) line(x, [[-5, b], [15 - b, b]], 1.6, '#a8884a'); x.restore(); },
        gold: x => { for (const [a, b] of [[14, 35], [31, 36], [22, 30], [35, 27], [13, 25], [25, 20]]) { solid(x, ovalPath(a, b, 9, 7.4), GOLD, 1.7, 2, 0.28, 0.5); x.lineWidth = 1; x.strokeStyle = 'rgba(140,80,10,0.8)'; x.stroke(ovalPath(a, b, 6, 4.6)); } },
        bash: x => { back(x, '#d8743a', '#6a2418'); spokes2(x, 32, 15); arm(x, 'mace', 11, 39, -0.86, 1.05); },
        leap: x => { back(x, '#e8b848', '#8a5a1c'); curve(x, 'M8 40Q14 6 34 26', 5, INK); curve(x, 'M8 40Q14 6 34 26', 3, '#fff6d0'); solid(x, P('M40 36L25 30L38 20Z'), '#fff6d0', 1.5, 1.2); curve(x, 'M26 42q8 -5 18 0', 2.4, '#6a3a14'); },
        whirl: x => { back(x, '#8a9ac8', '#343a6a'); for (let k = 0; k < 3; k++) { x.save(); x.translate(24, 24); x.rotate(k * TAU / 3); solid(x, P('M2 -2Q14 -18 20 -4Q14 -10 4 3Z'), '#f4f8ff', 1.4, 1.2); x.restore(); } solid(x, ovalPath(24, 24, 5, 5), '#d62a22', 1.4, 1.2); },
        warcry: x => { back(x, '#e85a3a', '#7a1a24'); solid(x, P('M6 20L18 17L28 8V40L18 31L6 28Z'), '#ffe08a', 1.8, 2); for (const r of [7, 13]) curve(x, `M${30 + r * 0.4} ${24 - r}Q${36 + r * 0.8} 24 ${30 + r * 0.4} ${24 + r}`, 3, '#fff6d0'); },
        multishot: x => { back(x, '#7ab04a', '#2c5a2c'); for (const [c, d] of [[20, 9], [31, 16], [36, 30]]) shaft(x, 9, 39, c, d); },
        explode: x => { back(x, '#e88a3a', '#7a2a14'); shaft(x, 7, 41, 24, 24); fire(x, 32, 16, 1.15); },
        freeze: x => { back(x, '#6ab8e8', '#1c4a8a'); shaft(x, 7, 41, 23, 25); flake(x, 31, 17, 12); },
        strafe: x => { back(x, '#c8b04a', '#5a4a1c'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; shaft(x, 24 + Math.cos(a) * 5, 24 + Math.sin(a) * 5, 24 + Math.cos(a) * 14, 24 + Math.sin(a) * 14); } },
        firebolt: x => { back(x, '#a8382c', '#3a1024'); for (const [w, c] of [[13, 'rgba(255,110,30,0.5)'], [6, 'rgba(255,200,80,0.7)']]) line(x, [[7, 41], [27, 21]], w, c); fire(x, 30, 18, 1.2); },
        nova: x => { back(x, '#5a9ae0', '#1c2c7a'); x.lineWidth = 3; x.strokeStyle = '#d6f2ff'; x.stroke(ovalPath(24, 24, 19, 19)); flake(x, 24, 24, 14); },
        chain: x => { back(x, '#6a5ac8', '#221c5a'); const b = P('M28 3L10 26H21L15 45L38 19H26L35 3Z'); glow(x, 24, 24, 24, 'rgba(180,220,255,0.7)', 'rgba(120,160,255,0)'); solid(x, b, '#fff2a0', 1.8, 2); },
        meteor: x => { back(x, '#5a3a8a', '#1c1238'); for (const [w, c] of [[15, 'rgba(255,120,30,0.5)'], [8, 'rgba(255,200,80,0.7)']]) line(x, [[42, 5], [21, 28]], w, c); solid(x, starPath(20, 29, 14), '#ffce38', 1.9, 2.2, 0.3, 0.6); },
    };
    function spokes2(x, a, b) { x.save(); x.translate(a, b); spokes(x, 6, 14, 9, 3, '#ffe890'); x.restore(); }
    return { PICTURES, ICONS, flame };
})();
