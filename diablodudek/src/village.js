// Gruntovec on the evening everything went wrong: the ground (painted in chunks by Ground.Painter),
// the buildings and what stands between them, and where the lights are.
const Village = (() => {
    const { INK, rng, pick, glow, P, ovalPath, boxPath, paint, solid, oval, line, leaf, flower, limb } = Brush;
    const T = D.TILE;
    const PATHS = [
        [[744, 300], [742, 470], [748, 600], [738, 760], [744, 990]],
        [[408, 350], [430, 440], [560, 500], [740, 520]], [[1086, 350], [1056, 446], [930, 500], [750, 520]],
        [[552, 748], [650, 700], [746, 716], [840, 700], [936, 748]], [[300, 640], [440, 610], [640, 590]], [[850, 600], [1010, 620], [1160, 640]],
    ];
    function pathAt(a, b) { // how far a spot is from the nearest path
        let best = Math.hypot(a - 744, b - 560) - 104;
        for (const p of PATHS) for (let i = 1; i < p.length; i++) {
            const [u, v] = p[i - 1], [s, t] = p[i], l = (s - u) ** 2 + (t - v) ** 2, k = Math.max(0, Math.min(1, ((a - u) * (s - u) + (b - v) * (t - v)) / l));
            best = Math.min(best, Math.hypot(a - u - (s - u) * k, b - v - (t - v) * k) - 30);
        }
        return best;
    }
    function ground(x, each, R4) {
        const greens = ['#4c8c42', '#549a46', '#46843f', '#5ca24a'];
        each(1, (i, j, a, b) => { const R = R4(i, j, 0); for (let k = 0; k < 2; k++) oval(x, a + R() * T, b + R() * T, 26 + R() * 22, 15 + R() * 14, pick(R, greens), 0); });
        const lay = (w, c) => { for (const p of PATHS) line(x, p, w, c); oval(x, 744, 560, 104 + (w - 60) / 2, 84 + (w - 60) / 2, c, 0); };
        lay(74, 'rgba(40,60,30,0.45)'); lay(64, '#a8834e'); lay(54, '#c49a5e'); lay(30, 'rgba(236,204,140,0.32)');
        each(1, (i, j, a, b) => {
            const R = R4(i, j, 1);
            for (let k = 0; k < 4; k++) {
                const q = a + R() * T, w = b + R() * T, d = pathAt(q, w), r = R(), z = R();
                if (d < -8) { // cobbles in the middle of the village, pebbles on the paths
                    if (Math.hypot(q - 744, w - 560) < 100 || r < 0.3) solid(x, ovalPath(q, w, 5 + z * 4, 4 + z * 2.6, z), pick(R, ['#c8b49a', '#b8a490', '#d8c6a8']), 1, 1.4);
                } else if (d > 6) {
                    if (r < 0.7) for (const s of [-1, 0, 1]) line(x, [[q, w], [q + s * 3.6, w - 6 - z * 4]], 1.5, pick(R, ['#6fb452', '#83c45c', '#3f7e3c']));
                    else if (r < 0.94) { line(x, [[q, w + 6], [q, w]], 1.4, '#3f7e3c'); flower(x, q, w, 3.2 + z * 1.6, pick(R, ['#fff6e4', '#f6d23c', '#e8483a', '#b87ae0', '#f59ab0']), '#f0a020'); }
                    else leaf(x, q, w, 8, 3, z * 6, '#d89a3a', 0.8);
                }
            }
        });
        // the hedge round the village
        each(2, (i, j, a, b) => {
            if (i > 0 && j > 0 && i < 29 && j < 23) return;
            const R = R4(i, j, 2);
            for (let k = 0; k < 7; k++) oval(x, a + R() * T, b + R() * T, 17 + R() * 8, 14 + R() * 6, pick(R, ['#24562c', '#2c6634', '#357a3a']), 1.6);
            for (let k = 0; k < 12; k++) leaf(x, a + R() * T, b + R() * T, 9, 3.4, R() * 6, pick(R, ['#4a9a42', '#5cae4a', '#3a8440']), 0.9);
            if (R() < 0.4) flower(x, a + R() * T, b + R() * T, 5, pick(R, ['#f59ab0', '#fff6e4']), '#f0a020');
        });
    }

    // ================================================================================ pictures
    // name -> [width, height, x and y of the spot it stands on, how to paint it round that spot]
    const PICTURES = {
        church: [214, 304, 100, 296, x => Motifs.church(x, -84, 0, 0.76, rng(11))],
        shop: [334, 216, 160, 206, x => {
            Motifs.house(x, -146, 0, 1.18, rng(21), { stork: false, shutter: '#2f6ab0' });
            solid(x, boxPath(-18, -76, 60, 17, 3), '#e8c078', 1.6, 1.6); x.fillStyle = '#8a2418'; x.font = `11px ${FONT}`; x.textAlign = 'center'; x.fillText('DUĆAN', 12, -63);
        }],
        rectory: [334, 254, 160, 244, x => Motifs.house(x, -146, 0, 1.18, rng(22), { stork: true, wall: '#fce6b8', plinth: '#a8784a' })],
        stall: [134, 122, 67, 112, x => {
            for (const a of [-50, 50]) limb(x, [[a, 0], [a, -84]], [5, 4.4], '#8a5a34', 1.4);
            solid(x, boxPath(-56, -36, 112, 36, 3), '#b07a42', 1.8, 2.4); for (let i = -4; i < 5; i++) line(x, [[i * 12, -34], [i * 12, -2]], 1, 'rgba(70,34,12,0.6)');
            solid(x, boxPath(-60, -42, 120, 9, 3), '#d09a5a', 1.6, 1.4);
            const R = rng(4);
            for (const [a, c] of [[-40, '#e63a30'], [-14, '#f6b42a'], [12, '#7a3a9a']]) { solid(x, P(`M${a - 11} -42L${a - 13} -53H${a + 13}L${a + 11} -42Z`), '#c8965a', 1.3, 1.2); for (let i = 0; i < 9; i++) solid(x, ovalPath(a - 9 + R() * 18, -54 - R() * 5, 4, 3.8), c, 0.9, 1, 0.3, 0.5); }
            solid(x, ovalPath(40, -50, 10, 7.6), '#d8903c', 1.4, 1.8); for (const q of [-4, 0, 4]) line(x, [[38 + q, -55], [42 + q, -48]], 1, '#8a4a1c');
            for (let i = 0; i < 6; i++) solid(x, P(`M${-62 + i * 20.7} -84L${-54 + i * 17.8} -106H${-36 + i * 17.8}L${-41.3 + i * 20.7} -84Q${-52 + i * 20.7} -72 ${-62 + i * 20.7} -84Z`), i % 2 ? '#fff6e4' : '#d8302c', 1.5, 1.6);
        }],
        haystack: [130, 134, 65, 126, x => Motifs.haystack(x, 0, 0, 1.06)],
        garden: [250, 130, 125, 120, x => {
            const R = rng(8);
            x.save(); x.translate(-118, -108); Motifs.wattle(x, 236); x.restore();
            solid(x, P('M-116 -58H116L118 -4H-118Z'), '#7a5034', 1.4, 2, 0.3, 0.1);
            for (let i = 0; i < 9; i++) { x.save(); x.translate(-104 + i * 26, -42); Motifs.sunflower(x, 46 + R() * 16); x.restore(); }
            for (let i = 0; i < 8; i++) { const a = -98 + i * 28, b = -14; for (let k = 0; k < 8; k++) leaf(x, a, b, 13, 6, k / 8 * 6.28, k % 2 ? '#7ac06a' : '#5aa85a', 1); solid(x, ovalPath(a, b, 7, 6), '#a8dc8a', 1.1, 1.6); }
        }],
        cart: [150, 92, 75, 84, x => {
            limb(x, [[40, -28], [70, -8]], [4, 3.4], '#8a5a34', 1.2);
            solid(x, P('M-62 -50L-54 -24H44L52 -50Z'), '#a8703a', 1.8, 2.4); for (const b of [-42, -33]) line(x, [[-58, b], [48, b]], 1.1, 'rgba(70,34,12,0.7)');
            const R = rng(6); for (let i = 0; i < 18; i++) { const a = -50 + R() * 92; solid(x, ovalPath(a, -52 - R() * 10, 8, 6.6), pick(R, ['#f08a2c', '#e8743a', '#f0a83a']), 1.2, 1.8, 0.3, 0.4); }
            for (const a of [-34, 26]) { x.lineWidth = 7; x.strokeStyle = INK; x.stroke(ovalPath(a, -17, 15, 15)); x.lineWidth = 4; x.strokeStyle = '#c08448'; x.stroke(ovalPath(a, -17, 15, 15)); for (let i = 0; i < 4; i++) line(x, [[a + Math.cos(i * 0.785) * 14, -17 + Math.sin(i * 0.785) * 14], [a - Math.cos(i * 0.785) * 14, -17 - Math.sin(i * 0.785) * 14]], 2, '#8a5a34'); solid(x, ovalPath(a, -17, 4, 4), '#d62a22', 1, 1); }
        }],
        cross: [70, 118, 35, 110, x => Motifs.cross(x, 0, 0, 0.96)],
        lantern: [44, 96, 14, 90, x => {
            limb(x, [[0, 0], [0, -80]], [4.4, 3.6], '#7a5030', 1.3); limb(x, [[0, -78], [15, -78]], [3, 2.4], '#7a5030', 1.1); line(x, [[15, -77], [15, -70]], 1.4, INK);
            solid(x, P('M8 -66L11 -71H19L22 -66Z'), '#3a3448', 1.2, 1); solid(x, boxPath(9.4, -66, 11.2, 15, 2), '#ffd868', 1.3, 1); glow(x, 15, -58, 9, 'rgba(255,255,230,0.9)', 'rgba(255,200,80,0)'); solid(x, boxPath(8, -52, 14, 4, 1), '#3a3448', 1.1, 0.8);
        }],
        tree_apple: [150, 158, 75, 148, x => Motifs.fruitTree(x, 0, 0, 76, rng(31))],
        tree_poplar: [84, 196, 42, 188, x => { limb(x, [[0, 0], [0, -60]], [9, 6], '#8a5a36', 1.6); const R = rng(32); Motifs.crown(x, [[0, -52, 23, 26], [0, -90, 26, 38], [0, -132, 19, 36], [0, -164, 10, 20]], 300, 4.4, R); }],
        tree_plum: [140, 146, 70, 136, x => {
            const R = rng(33); limb(x, [[0, 0], [3, -34], [-14, -72]], [12, 9, 5], '#7a4e34', 1.7); limb(x, [[3, -34], [22, -70]], [7, 4], '#7a4e34', 1.5);
            const parts = [[-22, -78, 28, 25], [24, -76, 28, 25], [0, -98, 34, 26]]; Motifs.crown(x, parts, 230, 4.4, R, ['#24602c', '#3a8038', '#5aa048', '#88c05a']);
            for (let i = 0; i < 22; i++) { const [a, b, u, v] = parts[i % 3], t = R() * 6.28, d = Math.sqrt(R()) * 0.85; solid(x, ovalPath(a + Math.cos(t) * u * d, b + Math.sin(t) * v * d, 3, 4), '#5a4ab8', 0.9, 1, 0.3, 0.5); }
        }],
    };

    // name, tile it stands on (its bottom edge), and the cells it fills: x, y, width, height
    const STANDING = [
        ['church', 15, 6, 14, 4, 3, 2], ['shop', 8, 7, 6, 5, 5, 2], ['rectory', 22, 7, 20, 5, 5, 2],
        ['stall', 10.4, 9.7, 10, 9, 1, 1], ['haystack', 5.5, 13.8, 5, 13, 1, 1], ['cart', 6.6, 18.4, 6, 17, 2, 1],
        ['garden', 23, 18.8, 21, 17, 4, 2], ['cross', 11.4, 18.8, 11, 18, 1, 1],
    ];
    const LANTERNS = [[12, 11.4], [18, 11.4], [13.2, 19.4], [17.4, 19.4], [4.6, 9.8], [25.4, 10.6]];

    // takes the ground under the buildings away from the grid and says which cells those are
    function block(grid, w) {
        const built = new Set();
        for (const [, , , i, j, n, m] of STANDING) for (let b = j; b < j + m; b++) for (let a = i; a < i + n; a++) { grid[b * w + a] = 0; built.add(b * w + a); }
        return built;
    }

    const LIGHTS = [
        { x: 290, y: 292, color: '#ffc860', r: 120 }, { x: 460, y: 292, color: '#ffc860', r: 120 }, { x: 968, y: 292, color: '#ffc860', r: 120 }, { x: 1136, y: 292, color: '#ffc860', r: 120 },
        { x: 744, y: 250, color: '#a8b8ff', r: 150 }, ...LANTERNS.map(([a, b], i) => ({ x: a * T + 15, y: b * T - 58, color: '#ffb850', r: 190, wave: i * 2.1 })),
    ];
    return { ground, block, PICTURES, STANDING, LANTERNS, LIGHTS };
})();
