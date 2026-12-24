// The four places the missions are set in, and the scenery that moves in them. Each place is a sky
// that stands still, hills and a middle distance that slide by more slowly than the street, the
// street itself, and whatever lives there. All of it is only to look at: the rules never ask, and
// chance comes from a generator of its own, so the scenery can't change how a fight goes.
const Places = (() => {
    const { INK, TAU, rng, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, mix } = Brush;
    const M = Motifs;
    const VW = 1024, VH = 768;
    // picture pixels from the top: where the houses stand, and the two edges of the road
    const G = 490, ROAD = FLOOR_TOP * PX, EDGE = FLOOR_BOT * PX;

    // ---- skies and roads ----------------------------------------------------------------------------
    function sky(x, cols, seed, light = 0.05) {
        x.fillStyle = grad(x, 0, 0, 0, 470, ...cols); x.fillRect(0, 0, VW, VH);
        // long brush marks, so that it looks painted and not poured
        const R = rng(seed);
        for (let i = 0; i < 150; i++) {
            const a = R() * VW * 1.2 - 100, b = R() * 460, l = 90 + R() * 260;
            curve(x, `M${a} ${b}q${l * 0.5} ${R() * 14 - 7} ${l} ${R() * 8 - 4}`, 3 + R() * 9, R() < 0.6 ? `rgba(255,250,232,${light})` : 'rgba(40,50,120,0.035)');
        }
    }
    const DAY = ['#fffaf0', '#f0382e', '#ffd43a', '#4a80e0', '#f07ab0'], FALL = ['#f8a02a', '#e8562c', '#ffd84a', '#fff0d0'];
    // a fringe of grass with flowers in it, its roots along y
    function fringe(x, W, y, h, greens, bloom, R, gap = 3.4) {
        for (let q = -4; q < W + 4; q += gap) { const l = h * (0.5 + R() * 0.6); curve(x, `M${q} ${y + R() * 3}q${R() * 2 - 1} ${-l * 0.6} ${R() * 7 - 3.5} ${-l}`, 1.8, M.pick(R, greens)); }
        if (bloom) for (let q = 6; q < W; q += 16 + R() * 34) { const l = h * (0.5 + R() * 0.7); line(x, [[q, y], [q, y - l]], 1.3, greens[0]); flower(x, q, y - l, 3.4 + R() * 1.6, M.pick(R, bloom), '#ffd43a'); }
    }
    const GREEN = ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'], OCHRE = ['#7a7a2c', '#b0a03c', '#8f8a34', '#dcc45c'];
    function dirtRoad(x, W, R, o) {
        x.fillStyle = grad(x, 0, ROAD, 0, VH, ...o.cols); x.fillRect(0, ROAD, W, VH - ROAD);
        // wheel ruts, stones, and light catching the crown of the road
        for (const [y, w, c] of [[566, 15, o.rut], [650, 18, o.rut], [608, 30, o.crown], [702, 24, o.crown]]) M.crest(x, q => y + Math.sin(q / 90 + y) * 4 + Math.sin(q / 37) * 1.6, W, w, c);
        for (let i = 0; i < W / 5; i++) { const q = R() * W, y = ROAD + 22 + R() * 210, k = 0.7 + (y - ROAD) / 260; curve(x, `M${q} ${y}q${8 * k} ${R() * 3 - 1.5} ${(12 + R() * 18) * k} 0`, 1.4, R() < 0.5 ? o.rut : 'rgba(255,248,220,0.32)'); }
        for (let i = 0; i < W / 26; i++) { const q = R() * W, y = ROAD + 24 + R() * 206, k = 1.6 + R() * 2.6; solid(x, ovalPath(q, y, k * 1.4, k), M.pick(R, o.stones), 0.9, 0.9); }
        x.fillStyle = grad(x, 0, ROAD, 0, ROAD + 44, 'rgba(60,30,50,0.28)', 'rgba(60,30,50,0)'); x.fillRect(0, ROAD, W, 44);
    }
    function verge(x, W, R, greens, bloom, low, high) {
        // the far side of the road, a strip hanging over its edge
        const top = ROAD - 10, p = new Path2D(); p.moveTo(-5, top);
        for (let q = -5; q <= W + 12; q += 12) p.lineTo(q, ROAD + 12 + Math.sin(q / 23) * 3 + Math.sin(q / 9) * 1.5);
        p.lineTo(W + 12, top); x.fillStyle = grad(x, 0, top, 0, ROAD + 14, high, low); x.fill(p);
        fringe(x, W, ROAD + 12, 15, greens, bloom, R);
        // and the near one
        const near = EDGE + 6;
        paint(x, M.under(q => near + Math.sin(q / 31) * 3, W, VH + 5), grad(x, 0, near, 0, VH, high, low), 2);
        fringe(x, W, near + 5, 13, greens, bloom, R); fringe(x, W, near + 20, 12, greens, bloom, R, 5);
    }
    function yard(x, W, y, top, low, R, greens) {
        const f = q => y + Math.sin(q / 70) * 4 + Math.sin(q / 23) * 1.5, p = M.under(f, W, ROAD + 2);
        x.fillStyle = grad(x, 0, y, 0, ROAD, top, low); x.fill(p); M.crest(x, f, W, 1.8);
        for (let i = 0; i < W / 9; i++) { const q = R() * W, b = f(q) + 5 + R() * (ROAD - y - 8); curve(x, `M${q} ${b}q1 -4 ${R() * 4 - 2} -8`, 1.5, M.pick(R, greens)); }
    }
    // pushes what is behind the road back into the air, so that the fighters stand out from it
    function haze(x, W, col) { x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, W, ROAD + 2); x.restore(); }
    function fences(x, list, snow) { for (const [a, w] of list) { x.save(); x.translate(a, ROAD + 6 - 48 * 1.25); x.scale(1.25, 1.25); M.wattle(x, w / 1.25, snow); x.restore(); } }

    // ================================================================================ the places
    const HILLS = ['#8cc496', '#cfdc8c', '#a6d08c', '#e8d888', '#78b492', '#b8d87c'], FIELDS = ['#7cbc60', '#f0d070', '#a4d46c', '#e0a468', '#8cc868', '#f0e08c', '#74b46c'];
    const LINE = [1985, 2225];              // the washing line in the village
    const village = {
        light: 0xffffff,
        sky(x) { sky(x, ['#4a9ee0', '#86c4ec', '#d0ebf2', '#fdf0c8'], 61); },
        far: { f: 0.1, y: 270, h: 220, paint(x, W, H, R) {
            M.woods(x, M.ridge(62, [[20, 210], [8, 77]]), W, H, '#a8c8e4', '#c8dcea', '#7a96b8', R);
            const f = M.ridge(116, [[22, 260], [7, 90]], 2); M.patchwork(x, f, W, H, HILLS, R, 11, '#5a7a5a');
            for (let q = 10; q < W; q += 34 + R() * 26) M.lollipop(x, q, f(q), 6 + R() * 4, R, ['#2c6a4c', '#468a58', '#6cae68', '#98cc7c'], 1.3);
            for (const [q, s] of [[330, 0.8], [370, 0.65], [880, 0.8]]) M.cottage(x, q, f(q) + 3, s); M.chapel(x, 620, f(620) + 3, 0.7);
        } },
        mid: { f: 0.34, y: 330, h: 170, paint(x, W, H, R) {
            const f = M.ridge(60, [[20, 300], [6, 110]], 0.8); M.patchwork(x, f, W, H, FIELDS, R, 14);
            for (let q = 30; q < W; q += 90 + R() * 80) M.lollipop(x, q, f(q), 11 + R() * 6, R, M.GREENS, 1.7);
            for (const q of [240, 760, 1300, 1830]) { M.cottage(x, q, f(q) + 5, 1.25); M.haystack(x, q + 54, f(q + 54) + 6, 0.3); }
        } },
        near(x, W, R) {
            for (const [q, h] of [[410, 260], [925, 230], [1490, 250], [2320, 270], [2640, 230], [3330, 250], [3500, 220]]) M.poplar(x, q, G - 20, h, R);
            yard(x, W, 456, '#8ed05c', '#5aa844', R, GREEN);
            M.house(x, 24, G, 1.38, R, { stork: true });
            M.fruitTree(x, 470, G - 6, 128, R); M.well(x, 640, G - 2, 1.2); M.haystack(x, 838, G - 2, 1.25);
            M.house(x, 962, G, 1.6, R, { wall: '#ffe49a', shutter: '#b0482c', plinth: '#a8683a', sign: 'GOSTIONA', signCol: '#8a3a22' });
            M.bench(x, 1362, G + 6); M.cross(x, 1520, G + 2, 1.25);
            M.house(x, 1600, G, 1.34, R, { wall: '#dcefe6', shutter: '#3a72b8', plinth: '#6a8a7a', roof: ['#b8553a', '#c86844', '#a84a30', '#d4764c'] });
            for (const q of LINE) limb(x, [[q, G + 2], [q, G - 104]], [7, 5], '#a8683a', 1.7);
            curve(x, `M${LINE[0]} ${G - 100}Q${(LINE[0] + LINE[1]) / 2} ${G - 84} ${LINE[1]} ${G - 100}`, 1.8, INK);
            M.fruitTree(x, 2292, G - 4, 112, R); M.church(x, 2390, G, 0.94, R);
            M.corn(x, 2636, G + 2, 250, R);
            M.house(x, 2930, G, 1.42, R, { stork: true, wall: '#fbe2d4', shutter: '#7a5a9a', plinth: '#8a6aa0' });
            M.haystack(x, 3352, G - 2, 1.1); M.fruitTree(x, 3466, G - 4, 118, R);
            M.house(x, 3556, G, 1.62, R, { wall: '#ffd9cc', shutter: '#b02a24', plinth: '#b02a24', sign: 'MESNICA', signCol: '#b02a24' });
            fences(x, [[376, 210], [766, 180], [2226, 150], [2624, 290], [3300, 240]]);
            haze(x, W, 'rgba(226,240,246,0.24)');
            M.stall(x, 3946, ROAD + 3, 130, '#d62a26', 'kobase', R);
            dirtRoad(x, W, R, { cols: ['#d6ac74', '#e6c48c', '#d8b078'], rut: 'rgba(130,84,44,0.26)', crown: 'rgba(255,240,196,0.26)', stones: ['#c8b8a4', '#e4d4b8', '#b09c8c'] });
            for (const [q, y, w] of [[900, 640, 70], [2180, 590, 56], [3180, 676, 80]]) { solid(x, ovalPath(q, y, w, w * 0.2), '#9ccbe4', 1.4, 2.4, 0.2, 0.5); curve(x, `M${q - w * 0.6} ${y}q${w * 0.3} -6 ${w * 0.6} 0`, 1.8, 'rgba(255,255,255,0.8)'); }
            verge(x, W, R, GREEN, DAY, '#4a9a3a', '#7cc850');
        },
        front(x, R) { fringe(x, VW, 62, 40, GREEN, DAY, R, 5); },
        live(s) {
            s.sun(842, 118, 0.92); s.clouds(6, 0xffffff); s.swallows(5);
            s.smoke([24 + 186 * 1.38, G - 160 * 1.38 + 14], [1600 + 186 * 1.34, G - 150 * 1.34], [962 + 186 * 1.6, G - 150 * 1.6]);
            for (let i = 0; i < 4; i++) s.image('rub' + i, 58, 66, x => { x.translate(2, 1); M.laundry(x, i); });
            for (let i = 0; i < 4; i++) { const o = s.put('rub' + i, LINE[0] + 36 + i * 56, G - 96 + Math.sin((i + 0.7) / 4 * Math.PI) * 8, { oy: 0.04 }); s.each(t => { o.angle = Math.sin(t * 1.5 + i * 0.7) * 5 + Math.sin(t * 3.1 + i) * 2; }); }
            for (let i = 0; i < 3; i++) s.image('suncokret' + i, 48, 104, x => { x.translate(24, 102); M.sunflower(x, 60 + i * 11); });
            [[392, 0], [420, 1], [548, 2], [578, 0], [2240, 1], [2268, 2], [3310, 2], [3340, 0], [3420, 1], [3446, 2]].forEach(([q, k], i) => { const o = s.put('suncokret' + k, q, ROAD - 6, { s: 1.2 }); s.each(t => { o.angle = Math.sin(t * 1.2 + i * 0.9) * 3.4; }); });
            s.fence([[384, 200], [2230, 90], [3304, 150]]);
            s.hens(9, 200, 3500); s.geese([1700, 2500]); s.butterflies(8, 300, 3700);
        },
    };

    const drava = {
        light: 0xfff0e2,
        sky(x) {
            sky(x, ['#4a4a9c', '#9a5c9c', '#ec8474', '#ffbe6c', '#ffe6a0'], 71, 0.06);
            const R = rng(4); for (let i = 0; i < 26; i++) curve(x, `M${R() * 1000 - 60} ${170 + R() * 160}q80 ${R() * 16 - 8} ${160 + R() * 160} 0`, 3 + R() * 7, R() < 0.5 ? 'rgba(255,226,150,0.3)' : 'rgba(210,90,130,0.2)');
        },
        far: { f: 0.1, y: 285, h: 130, paint(x, W, H, R) {
            M.woods(x, M.ridge(46, [[18, 190], [7, 71]]), W, H, '#a47aa8', '#d8a0a0', '#7a5488', R);
            const f = M.ridge(86, [[12, 240], [5, 80]], 2); M.patchwork(x, f, W, H, ['#c89a5c', '#dcb464', '#a88c5c', '#e8c878', '#b87c50'], R, 10, '#7a5440');
            M.chapel(x, 700, f(700) + 3, 0.7); for (const q of [742, 776, 330]) M.cottage(x, q, f(q) + 3, 0.7);
        } },
        mid: { f: 0.3, y: 330, h: 170, paint(x, W, H, R) {
            // the far bank with its willows, then the river with the sunset lying in it
            const f = M.ridge(48, [[5, 170], [2, 60]]);
            x.fillStyle = grad(x, 0, 40, 0, 74, '#c8b04c', '#8a8a3c'); x.fill(M.under(f, W, 90)); M.crest(x, f, W, 1.8);
            for (let q = 20; q < W; q += 26 + R() * 58) M.lollipop(x, q, f(q) + 6, 9 + R() * 7, R, R() < 0.3 ? ['#8a3a1c', '#b8502a', '#dc7434', '#f4a04c'] : M.AUTUMN, 1.6);
            const w = M.ridge(66, [[3, 120]]), water = M.under(w, W, H);
            x.fillStyle = grad(x, 0, 60, 0, H, '#ffd08a', '#e8968c', '#8a86c0', '#5a7cc0'); x.fill(water); M.crest(x, w, W, 1.8);
            x.save(); x.clip(water);
            for (let i = 0; i < W / 6; i++) { const q = R() * W, y = 72 + R() * 90; curve(x, `M${q} ${y}q9 -4 18 0q9 4 18 0`, 1.6, R() < 0.55 ? 'rgba(255,240,190,0.55)' : 'rgba(70,60,140,0.32)'); }
            x.restore();
        } },
        near(x, W, R) {
            yard(x, W, 460, '#d8bc58', '#a8943c', R, OCHRE);
            const w = (q, s) => M.willow(x, q, G + 2, s, R);
            w(110, 235); M.corn(x, 250, G + 4, 330, R, true); M.haystack(x, 690, G, 1.45); M.haystack(x, 824, G + 2, 1.1);
            M.barrow(x, 1100, G + 8); w(1450, 225); M.tractor(x, 1600, G + 8); M.pumpkins(x, 1748, G + 8, 6, R);
            M.hut(x, 1960, G + 4, R); w(2230, 240); M.corn(x, 2360, G + 4, 300, R, true); M.cross(x, 2740, G + 4, 1.2); M.haystack(x, 2860, G + 2, 1.35);
            w(3080, 215); M.barrow(x, 3400, G + 8); M.pumpkins(x, 3640, G + 8, 5, R); w(3870, 235); M.hut(x, 3990, G + 4, R); M.corn(x, 4180, G + 4, 260, R, true); M.haystack(x, 4540, G + 2, 1.3);
            M.smithy(x, W - 420, G + 2, R);
            fences(x, [[2660, 60], [2780, 40]]);
            haze(x, W, 'rgba(255,214,160,0.22)');
            dirtRoad(x, W, R, { cols: ['#c49a68', '#d8b07c', '#c49a6c'], rut: 'rgba(110,66,44,0.27)', crown: 'rgba(255,226,170,0.26)', stones: ['#c0a898', '#dcc4a8', '#a08c84'] });
            for (let i = 0; i < W / 17; i++) leaf(x, R() * W, ROAD + 26 + R() * 206, 7 + R() * 5, 2.4, R() * TAU, M.pick(R, M.AUTUMN), 0.8);
            verge(x, W, R, OCHRE, FALL, '#9a8a38', '#ccb450');
        },
        front(x, R) { fringe(x, VW, 62, 44, OCHRE, FALL, R, 5); },
        live(s) {
            s.sun(640, 322, 1.35, true); s.clouds(5, 0xffc8b8); s.wedge();
            s.image('skela', 162, 60, M.ferry); s.image('camac', 98, 50, M.boat);
            const wide = VW + (s.W - VW) * 0.3;
            const ferry = s.put('skela', 0, 0, { f: 0.3, depth: -930, s: 0.8, oy: 0.95 }); s.each(t => ferry.at(900 + Math.sin(t * 0.05) * 420, 434 + Math.sin(t * 1.4) * 1.5));
            [[420, 452, 0], [1700, 448, 2]].forEach(([q, y, k]) => { const b = s.put('camac', q, y, { f: 0.3, depth: -930, s: 0.9, oy: 0.9 }); s.each(t => { b.at(q + Math.sin(t * 0.11 + k) * 60, y + Math.sin(t * 1.3 + k) * 2); b.angle = Math.sin(t * 1.1 + k) * 2.4; }); });
            s.glints(34, wide, 405, 480, 0.3); s.leaves(26);
            s.smoke([1960 + 30, G - 100], [s.W - 420 + 231, G - 228]); s.geese([950, 2600, 3300]); s.hens(3, 1900, 2400);
            const fire = s.put('zar', s.W - 270, G - 34, { depth: -840, oy: 0.5, s: 3.4 }); s.each(t => fire.setAlpha(0.45 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.08));
        },
    };

    // where the park with the roundabout interrupts the row of houses
    const PARKS = [830, 2370], PARK_W = 340;
    const town = {
        light: 0xffffff,
        sky(x) { sky(x, ['#3f94dc', '#7cc0ec', '#ccebf4', '#fff0cc'], 83); },
        far: { f: 0.1, y: 290, h: 150, paint(x, W, H, R) {
            M.woods(x, M.ridge(52, [[18, 220], [7, 80]]), W, H, '#a8c8e4', '#cfe0ea', '#7a96b8', R);
            const f = M.ridge(92, [[14, 230], [5, 75]], 1); M.patchwork(x, f, W, H, HILLS, R, 11, '#5a7a5a');
        } },
        mid: { f: 0.32, y: 90, h: 410, paint(x, W, H, R) {
            for (const q of [560, 1880]) M.church(x, q, 390, 0.92, R);
            M.roofs(x, W, 372, R);
            for (let q = 20; q < W; q += 60 + R() * 70) M.lollipop(x, q, 402, 22 + R() * 10, R, M.GREENS, 1.8);
            x.fillStyle = grad(x, 0, 380, 0, H, '#8ccc60', '#5aa848'); x.fillRect(0, 384, W, H);
        } },
        near(x, W, R) {
            const col = ['#ffe08a', '#f8c4b4', '#cfe4f0', '#fbeccc', '#dceebc', '#fbcf94'];
            const shops = [['PEKARA', '#8a4a20', '#c88a4a'], ['BRIJAČNICA', '#2a5a9c', '#5a94d0'], ['TRAFIKA', '#2f7a44', '#5aa060'], ['KAVANA', '#8a2a44', '#b85a6a'], ['OPANCI', '#6a4428', '#b0804a'], ['ŽELJEZARIJA', '#3a4260', '#7a86a8']];
            const lamps = [], stalls = [], end = W - 640; let q = 0, i = 0;
            while (q < end - 60) {
                const park = PARKS.find(p => q >= p - 60 && q < p + PARK_W);
                if (park !== undefined && !lamps.includes(park)) {
                    x.fillStyle = grad(x, 0, 440, 0, ROAD, '#8ed05c', '#5aa844'); x.fillRect(q, 452, park + PARK_W - q, 50);
                    M.fruitTree(x, park + 34, G - 6, 96, R); M.fruitTree(x, park + PARK_W - 34, G - 6, 100, R);
                    lamps.push(park); q = park + PARK_W; continue;
                }
                const next = PARKS.find(p => p > q) || end, left = next - q;
                const w = left < 420 ? left < 300 ? left : left / 2 : 216 + Math.floor(R() * 4) * 18;
                M.townhouse(x, q, G + 4, w, 212 + R() * 36, col[i % col.length], shops[(i * 5 + 1) % shops.length], i % 2 > 0, R);
                if (i % 2 === 0) stalls.push(q);
                lamps.push(q); q += w; i++;
            }
            lamps.push(end);
            M.store(x, end + 30, G + 4, R);
            haze(x, W, 'rgba(232,242,248,0.24)');
            // the pavement
            solid(x, boxPath(-6, G - 1, W + 12, 14), '#e4dccc', 1.8, 2); for (let a = 0; a < W; a += 34) line(x, [[a, G], [a - 4, G + 12]], 1.1, 'rgba(90,70,70,0.45)');
            const goods = ['srca', 'kobase', 'tikve'], awn = ['#d62a26', '#2f62b8', '#3a9a48'];
            // a stall stands in front of every other house, so the shop signs between them can be read
            stalls.forEach((a, k) => M.stall(x, a + 18, ROAD + 4, 118, awn[k % 3], goods[k % 3], R));
            for (const a of lamps) M.lamp(x, a, ROAD + 2);
            // strings of little flags from lamp to lamp
            for (let k = 0; k < lamps.length - 1; k++) {
                const a = lamps[k] + 4, b = lamps[k + 1] - 4, at = t => [mix(a, b, t), ROAD - 172 + Math.sin(t * Math.PI) * 30], n = Math.round((b - a) / 19);
                line(x, [...Array(21).keys()].map(t => at(t / 20)), 1.4, INK);
                for (let j = 0; j < n; j++) { const u = at((j + 0.15) / n), v = at((j + 0.85) / n); solid(x, polyPath([u, v, [(u[0] + v[0]) / 2, u[1] + 17]]), ['#e63a30', '#fff8e8', '#3a72cc', '#f6c42c', '#48a848'][j % 5], 1.1, 1); }
            }
            // asphalt with a dashed line down the middle, cobbles along the bottom, confetti everywhere
            x.fillStyle = grad(x, 0, ROAD, 0, EDGE, '#8c8a9c', '#a4a2b0', '#9896a8'); x.fillRect(0, ROAD + 3, W, VH);
            for (let i2 = 0; i2 < W / 5; i2++) { const a = R() * W, y = ROAD + 16 + R() * 220; curve(x, `M${a} ${y}q10 ${R() * 3 - 1.5} ${16 + R() * 20} 0`, 1.5, R() < 0.5 ? 'rgba(50,46,80,0.17)' : 'rgba(255,252,240,0.2)'); }
            line(x, [[0, ROAD + 5], [W, ROAD + 5]], 3, 'rgba(50,40,70,0.55)');
            for (let a = 14; a < W; a += 80) paint(x, P(`M${a} 616L${a + 42} 616L${a + 44} 624L${a + 1} 624Z`), '#fff6e0', 0);
            for (let a = 340; a < W; a += 760) { solid(x, ovalPath(a, 676, 25, 9), '#7c7a8c', 1.7, 1.8); for (const d of [-11, 0, 11]) line(x, [[a + d - 4, 673], [a + d + 4, 679]], 1.8, INK); }
            x.fillStyle = '#c8bca8'; x.fillRect(0, EDGE + 3, W, 40);
            for (let y = EDGE + 10, r = 0; y < VH + 6; y += 12, r++) for (let a = (r % 2) * 11 - 11; a < W; a += 22) solid(x, ovalPath(a + 11, y, 10.4, 5.8), M.pick(R, ['#d8ccb8', '#c4b4a0', '#e4dccc', '#b8a898']), 1.2, 1.4);
            for (let k = 0; k < W / 11; k++) { x.save(); x.translate(R() * W, ROAD + 14 + R() * 222); x.rotate(R() * TAU); x.fillStyle = M.pick(R, ['#e63a30', '#f6c42c', '#3a72cc', '#fff8e8', '#48a848']); x.fillRect(-2.6, -1.4, 5.2, 2.8); x.restore(); }
        },
        live(s) {
            s.sun(180, 150, 0.85); s.clouds(6, 0xffffff); s.swallows(4);
            s.image('balon', 100, 136, M.balloon); const b = s.put('balon', 0, 0, { f: 0.06, depth: -940, oy: 0.5, s: 0.85 }); s.each(t => b.at(((t * 7 + 620) % 1500) - 160, 190 + Math.sin(t * 0.5) * 14));
            for (const p of PARKS) s.roundabout(p + PARK_W / 2);
            s.pigeons(8, 300, 4300); s.confetti(22);
        },
    };

    const winter = {
        light: 0xd2dcff,
        sky(x) { sky(x, ['#0e1244', '#222a6c', '#454a94', '#8a78b0'], 91, 0.03); M.stars(x, VW, 440); },
        far: { f: 0.1, y: 290, h: 150, paint(x, W, H, R) {
            M.woods(x, M.ridge(50, [[20, 200], [8, 75]]), W, H, '#5a68a8', '#8a98cc', '#363e7c', R);
            const f = M.ridge(92, [[14, 230], [5, 80]], 1.4); x.fillStyle = grad(x, 0, 70, 0, H, '#c0cdf0', '#98a8dc'); x.fill(M.under(f, W, H)); M.crest(x, f, W, 1.6, '#4a5494');
            for (let q = 14; q < W; q += 30 + R() * 34) { const b = f(q) + 4, h = 18 + R() * 14; for (let k = 0; k < 3; k++) solid(x, polyPath([[q - h * (0.42 - k * 0.1), b - k * h * 0.28], [q, b - h * 0.55 - k * h * 0.28], [q + h * (0.42 - k * 0.1), b - k * h * 0.28]]), '#40608c', 1, 1); }
            M.chapel(x, 560, f(560) + 4, 0.75, true); for (const q of [600, 640, 260]) { M.cottage(x, q, f(q) + 4, 0.75, true); glow(x, q, f(q) - 4, 16, 'rgba(255,210,90,0.5)', 'rgba(255,210,90,0)'); }
        } },
        mid: { f: 0.34, y: 330, h: 170, paint(x, W, H, R) {
            const f = M.ridge(62, [[16, 290], [6, 105]], 0.5); x.fillStyle = grad(x, 0, 40, 0, H, '#d4def8', '#a8b8e8'); x.fill(M.under(f, W, H));
            for (let i = 0; i < W / 14; i++) { const q = R() * W, y = f(q) + 12 + R() * 80; curve(x, `M${q} ${y}q20 -5 44 0`, 2, R() < 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(80,96,180,0.25)'); }
            M.crest(x, f, W, 1.9, '#3c467e');
            for (const q of [210, 700, 1240, 1760, 2160]) { M.cottage(x, q, f(q) + 6, 1.5, true); glow(x, q, f(q) - 6, 34, 'rgba(255,206,90,0.5)', 'rgba(255,206,90,0)'); }
            for (let q = 60; q < W; q += 150 + R() * 90) M.bareTree(x, q, f(q) + 6, 78 + R() * 24, R);
        } },
        near(x, W, R) {
            yard(x, W, 458, '#e4ecfc', '#bccaee', R, ['#ffffff', '#a8b8e4']);
            const lit = [], home = (q, s, o) => { M.house(x, q, G, s, R, { snow: true, ...o }); for (const a of [26, 67, 166, 208]) lit.push([q + a * s, G - 40 * s, 40 * s]); };
            home(30, 1.4); M.bareTree(x, 480, G, 230, R); M.snowman(x, 610, G + 4); M.well(x, 760, G, 1.2, true); M.haystack(x, 960, G, 1.25, true); M.sled(x, 1030, G + 6);
            home(1160, 1.36, { wall: '#dcefe6', shutter: '#3a72b8', plinth: '#6a8a7a' }); M.cross(x, 1540, G + 4, 1.25, true); M.bareTree(x, 1640, G, 210, R);
            M.church(x, 1730, G, 0.96, R, { snow: true }); for (let i = 0; i < 3; i++) lit.push([1730 + (106 + i * 42) * 0.96, G - 56, 44]);
            M.haystack(x, 2030, G, 1.1, true); home(2110, 1.42, { wall: '#ffe49a', shutter: '#b0482c', plinth: '#a8683a' }); M.bareTree(x, 2540, G, 240, R); M.sled(x, 2590, G + 6); M.snowman(x, 2760, G + 4);
            home(2850, 1.36, { wall: '#fbe2d4', shutter: '#7a5a9a', plinth: '#8a6aa0' }); M.well(x, 3260, G, 1.2, true); M.haystack(x, 3440, G, 1.2, true); M.bareTree(x, 3560, G, 220, R);
            home(3660, 1.4); M.cross(x, 4070, G + 4, 1.2, true); M.snowman(x, 4200, G + 4); M.bareTree(x, 4330, G, 235, R); M.haystack(x, 4470, G, 1.1, true);
            home(W - 520, 1.66, { wall: '#f0e0c8', shutter: '#8a3a22', plinth: '#8a5a34', sign: 'KLET', signCol: '#5a2a18' });
            fences(x, [[370, 330], [830, 320], [1960, 140], [2450, 390], [3180, 470], [4120, 440]], true);
            haze(x, W, 'rgba(52,62,140,0.36)');
            // the lamps are lit, and light falls out of every window
            x.save(); x.globalCompositeOperation = 'lighter'; for (const [a, b, r] of lit) glow(x, a, b, r, 'rgba(255,176,60,0.42)', 'rgba(255,150,40,0)'); x.restore();
            const l = W - 108; limb(x, [[l, ROAD + 2], [l, ROAD - 130]], [6, 5], '#6a4a38', 1.7); limb(x, [[l, ROAD - 128], [l + 30, ROAD - 128]], [4, 4], '#6a4a38', 1.6);
            solid(x, boxPath(l + 21, ROAD - 118, 18, 24, 4), '#ffd45a', 1.8, 1.6); line(x, [[l + 30, ROAD - 126], [l + 30, ROAD - 118]], 2, INK);
            // a trodden road: sledge tracks, footprints, drifts at both sides
            x.fillStyle = grad(x, 0, ROAD, 0, VH, '#a9b8e2', '#c6d2f2', '#dbe4fa'); x.fillRect(0, ROAD, W, VH - ROAD);
            for (const y of [604, 628]) for (const [d, w, c] of [[0, 4, 'rgba(84,100,176,0.5)'], [3, 2, 'rgba(255,255,255,0.75)']]) M.crest(x, q => y + d + Math.sin(q / 130) * 7, W, w, c);
            for (let q = 0, i = 0; q < W; q += 21, i++) oval(x, q, 556 + Math.sin(i / 5) * 12 + (i % 2) * 10, 5, 2.6, 'rgba(84,100,176,0.42)', 0);
            for (let i = 0; i < W / 8; i++) { const q = R() * W, y = ROAD + 24 + R() * 210; curve(x, `M${q} ${y}q14 -4 ${24 + R() * 24} 0`, 2, R() < 0.6 ? 'rgba(255,255,255,0.55)' : 'rgba(96,112,190,0.2)'); }
            for (const [y, h] of [[ROAD + 10, 20], [VH + 4, 34]]) { let d = `M-10 ${y + 6}L-10 ${y - h * 0.6}`; for (let q = -10; q < W + 20; q += 46) d += `Q${q + 23} ${y - h - R() * 7} ${q + 46} ${y - h * 0.6}`; solid(x, P(d + `L${W + 40} ${y + 6}Z`), '#f4f8ff', 1.8, 4, 0.16); }
        },
        front(x, R) { for (let q = 20; q < VW; q += 90 + R() * 60) { for (let i = -2; i <= 2; i++) curve(x, `M${q + i * 3} 64q${i * 2} -16 ${i * 6} ${-30 - R() * 10}`, 2.4, '#8a7a90'); solid(x, ovalPath(q, 62, 34, 13), '#f8fbff', 1.8, 3, 0.16); } },
        live(s) {
            s.moon(790, 142); s.twinkle(14); s.snow(110);
            s.smoke([30 + 186 * 1.4, G - 150 * 1.4], [1160 + 186 * 1.36, G - 150 * 1.36], [2110 + 186 * 1.42, G - 150 * 1.42], [2850 + 186 * 1.36, G - 150 * 1.36], [3660 + 186 * 1.4, G - 150 * 1.4], [s.W - 520 + 186 * 1.66, G - 150 * 1.66]);
            s.image('vrana', 36, 28, M.crow); [[470, 300], [548, 322], [1652, 318], [2560, 290], [4338, 300], [900, 438], [3300, 440]].forEach(([q, y], i) => { const c = s.put('vrana', q, y, { s: 0.95 }); c.setFlipX(i % 2 > 0); s.each(t => { const k = (t * 0.35 + i * 0.37) % 1; c.at(q, y - (k < 0.08 ? Math.sin(k / 0.08 * Math.PI) * 9 : 0)); }); });
            const l = s.put('zar', s.W - 78, ROAD - 106, { oy: 0.5, s: 2.6, depth: -840 }); s.each(t => l.setAlpha(0.75 + Math.sin(t * 5) * 0.08 + Math.sin(t * 13) * 0.05));
        },
    };

    const ALL = { village, drava, town, winter };
    return { ALL, G, ROAD, VW, VH };
})();

// Builds a place in a scene and keeps it moving.
class Scenery {
    constructor(scene, name, width) {
        const { VW, VH } = Places, place = Places.ALL[name], { rng } = Brush;
        this.scene = scene; this.place = place; this.W = width * PX;
        this.t = 0; this.moves = []; this.R = rng(77);
        // A street is by far the biggest thing in memory, so there is only ever one; coming back to
        // the same one (from the title to the first mission, say) finds it still painted.
        if (Scenery.painted !== name + width) for (const k of scene.textures.getTextureKeys()) if (k.startsWith('bg/')) scene.textures.remove(k);
        Scenery.painted = name + width;
        this.pictures();
        this.image('nebo', VW, 520, x => place.sky(x));
        this.put('nebo', 0, 0, { f: 0, depth: -1000, ox: 0, oy: 0 });
        this.layer('far', place.far.f, place.far.y, place.far.h, -950, (x, w, h) => place.far.paint(x, w, h, rng(12)));
        this.layer('mid', place.mid.f, place.mid.y, place.mid.h, -940, (x, w, h) => place.mid.paint(x, w, h, rng(23)));
        // nothing in any street reaches higher than TOP, and up there the strip would only cost memory
        const TOP = 120; this.layer('near', 1, TOP, VH - TOP, -900, (x, w) => { x.translate(0, -TOP); place.near(x, w, rng(1970)); });
        if (place.front) {
            this.image('front', VW, 64, x => place.front(x, rng(31)));
            const f = 1.2; for (let a = 0; a < VW + (this.W - VW) * f; a += VW) this.put('front', a, VH + 26, { f, depth: 4000, ox: 0, oy: 1 });
        }
        place.live(this);
        this.update(0);
    }

    // A strip as long as the street needs at this speed, cut up so that no texture gets too big.
    layer(name, f, y, h, depth, draw) {
        const { canvas, register } = Brush, tex = this.scene.textures, W = Math.ceil(Places.VW + (this.W - Places.VW) * f), CH = 2048, n = Math.ceil(W * K / CH);
        if (!tex.exists(`bg/${name}0`)) {
            const [c, x] = canvas(W, h); draw(x, W, h);
            for (let i = 0; i < n; i++) {
                const p = document.createElement('canvas'); p.width = Math.min(CH, c.width - i * CH); p.height = c.height;
                p.getContext('2d').drawImage(c, -i * CH, 0);
                register(this.scene, `bg/${name}${i}`, p);
            }
            c.width = c.height = 0; // hand the memory back now, not when the collector gets round to it
        }
        for (let i = 0; i < n; i++) this.put(name + i, i * CH / K, y, { f, depth, ox: 0, oy: 0 });
    }

    image(key, w, h, draw) { if (!this.scene.textures.exists('bg/' + key)) Brush.image(this.scene, 'bg/' + key, w, h, draw); }
    sheet(key, n, w, h, draw) { if (!this.scene.textures.exists('bg/' + key)) Brush.sheet(this.scene, 'bg/' + key, n, w, h, draw); }

    // A picture at a spot given in picture pixels; f is how fast it slides with the camera.
    put(key, x, y, { f = 1, depth = -850, ox = 0.5, oy = 1, s = 1, frame } = {}) {
        const o = this.scene.add.image(x / PX, y / PX, 'bg/' + key, frame).setOrigin(ox, oy).setScale(s / RES).setScrollFactor(f, 0).setDepth(depth);
        o.at = (a, b) => o.setPosition(a / PX, b / PX);
        o.size = k => o.setScale(k / RES);
        return o;
    }
    each(fn) { this.moves.push(fn); }
    update(dt) { this.t += dt / 1000; for (const m of this.moves) m(this.t); }
    // the camera's left edge in picture pixels
    get left() { return this.scene.cameras.main.scrollX * PX; }

    pictures() {
        const { glow, ovalPath, leaf, starPath, paint } = Brush;
        this.image('dim', 32, 32, x => glow(x, 16, 16, 15, 'rgba(255,255,255,0.85)'));
        this.image('zar', 64, 64, x => glow(x, 32, 32, 31, 'rgba(255,190,80,0.8)', 'rgba(255,140,40,0)'));
        for (let i = 0; i < 4; i++) this.image('oblak' + i, 200 + i * 20, 108 + (i % 3) * 14, (x, w, h) => Motifs.cloud(x, w, h, 7 + i * 5));
        this.sheet('guska', 4, 52, 48, (x, i) => { x.translate(1, 2); Motifs.goose(x, i); });
        this.sheet('leptir', 4, 24, 20, (x, i) => { x.translate(1, 0); Motifs.butterfly(x, i); });
        this.sheet('lasta', 4, 36, 24, (x, i) => { x.translate(1, 1); Motifs.swallow(x, i); });
        ['#fffaf0', '#d8843c', '#5a5468', '#a8b0c8'].forEach((c, k) => this.sheet('kokos' + k, 3, 46, 38, (x, i) => { x.translate(2, 2); Motifs.hen(x, i, c); }));
        this.image('pahulja', 12, 12, x => { glow(x, 6, 6, 5.6, '#ffffff'); glow(x, 6, 6, 3.4, '#ffffff'); });
        this.sheet('list', 4, 18, 10, (x, i) => leaf(x, 1.5, 5, 15, 4.2, 0, Motifs.AUTUMN[i], 1));
        this.sheet('papiric', 4, 8, 6, (x, i) => { x.fillStyle = ['#e63a30', '#f6c42c', '#3a72cc', '#48a848'][i]; x.fillRect(1, 1, 6, 4); });
        this.image('iskra', 40, 10, x => { glow(x, 20, 5, 5, 'rgba(255,250,220,0.9)'); paint(x, ovalPath(20, 5, 18, 1.5), 'rgba(255,250,214,0.95)', 0); });
        this.image('zvijezda', 32, 32, x => { glow(x, 16, 16, 15, 'rgba(255,240,180,0.8)', 'rgba(255,240,180,0)'); paint(x, starPath(16, 16, 14, 4, 0.16), '#fffdf0', 0); });
    }

    // ---- what moves -------------------------------------------------------------------------------------
    sun(x, y, s, low) {
        const { glow } = Brush, depth = -995;
        this.image('sjaj', 440, 440, c => glow(c, 220, 220, 220, 'rgba(255,236,150,0.75)', 'rgba(255,220,120,0)'));
        this.image('zrake', 200, 200, Motifs.rays); this.image('sunce', 124, 124, Motifs.sun);
        const at = { f: 0, depth, oy: 0.5 }, shine = this.put('sjaj', x, y, { ...at, s }), rays = this.put('zrake', x, y, { ...at, s }), disc = this.put('sunce', x, y, { ...at, s });
        if (low) for (const o of [rays, disc]) o.setTint(0xffc0a0);
        this.each(t => { rays.rotation = t * 0.09; rays.size(s * (1 + Math.sin(t * 1.6) * 0.025)); shine.setAlpha(0.8 + Math.sin(t * 1.6) * 0.1); });
    }
    moon(x, y) { this.image('mjesec', 220, 220, Motifs.moon); const m = this.put('mjesec', x, y, { f: 0, depth: -995, oy: 0.5 }); this.each(t => { m.angle = Math.sin(t * 0.4) * 2; }); }
    twinkle(n) { for (let i = 0; i < n; i++) { const s = this.put('zvijezda', this.R() * 1024, this.R() * 300, { f: 0, depth: -996, oy: 0.5 }), k = 0.4 + this.R() * 0.6, r = 1 + this.R() * 2, p = this.R() * 6; this.each(t => { const v = 0.5 + 0.5 * Math.sin(t * r + p); s.setAlpha(v).size(k * (0.7 + v * 0.4)); }); } }
    clouds(n, tint) {
        for (let i = 0; i < n; i++) {
            const far = i % 2, s = far ? 0.55 : 0.95, c = this.put('oblak' + i % 4, 0, 0, { f: 0.04, depth: far ? -990 : -985, oy: 0.5, s }).setTint(tint).setAlpha(far ? 0.8 : 1), a = i * 1500 / n + this.R() * 90, y = 60 + this.R() * 190, v = far ? 5 : 10;
            this.each(t => c.at((a + t * v) % 1500 - 170, y));
        }
    }
    swallows(n) { for (let i = 0; i < n; i++) { const b = this.put('lasta', 0, 0, { f: 0, depth: -980, frame: 0, oy: 0.5, s: 0.85 }), a = i * 40, y = 120 + (i % 3) * 22; this.each(t => { b.setFrame(Math.floor(t * 9 + i) % 4); b.at((a + t * 44) % 1500 - 100, y + Math.sin(t * 1.4 + i * 1.3) * 12); }); } }
    // wild geese heading south
    wedge() { for (let i = 0; i < 9; i++) { const r = Math.ceil(i / 2), b = this.put('lasta', 0, 0, { f: 0, depth: -980, frame: 0, oy: 0.5, s: 0.7 }).setTint(0x8a6a8a); this.each(t => { b.setFrame(Math.floor(t * 6 + i) % 4); b.at((t * 26 + 500 - r * 26) % 1400 - 60, 150 + (i % 2 ? r : -r) * 11 + Math.sin(t + i) * 3); }); } }
    smoke(...pots) {
        for (const [x, y] of pots) for (let i = 0; i < 6; i++) {
            const p = this.put('dim', x, y, { depth: -905, oy: 0.5 });
            this.each(t => { const k = (t * 0.15 + i / 6) % 1; p.at(x + Math.sin(k * 5 + i) * 8 * k + k * 26, y - k * 100).setAlpha((1 - k) * Math.min(1, k * 6) * 0.75); p.size(0.45 + k * 1.5); });
        }
    }
    fence(list) { for (const [a, w] of list) { const key = 'plot' + a; this.image(key, w + 8, 74, x => { x.translate(2, 8); x.scale(1.25, 1.25); Motifs.wattle(x, w / 1.25 - 6); }); this.put(key, a, Places.ROAD + 14, { ox: 0, depth: -845 }); } }
    hens(n, a, b) {
        for (let i = 0; i < n; i++) {
            const h = this.put('kokos' + (i * 2) % 3, 0, 0, { frame: 0, depth: -800, s: 0.95 }), x = a + (i + this.R() * 0.7) * (b - a) / n, y = Places.ROAD + 22 + this.R() * 18, p = this.R() * 9;
            this.each(t => { const u = t * 0.5 + p, step = Math.floor(u), k = u - step, peck = k > 0.5; h.at(x + Math.sin(step * 2.3) * 16, y).setFrame(peck ? 1 + Math.floor(t * 7) % 2 : 0); h.setFlipX(Math.sin(step * 1.7) < 0); });
        }
    }
    pigeons(n, a, b) { for (let i = 0; i < n; i++) { const h = this.put('kokos3', 0, 0, { frame: 0, depth: -800, s: 0.62 }), x = a + (i + this.R() * 0.6) * (b - a) / n, p = this.R() * 9; this.each(t => { h.at(x + Math.sin(t * 0.25 + p) * 46, Places.ROAD + 20 + (i % 3) * 7).setFrame(Math.floor(t * 5 + p) % 6 < 3 ? Math.floor(t * 5 + p) % 3 : 0); h.setFlipX(Math.cos(t * 0.25 + p) < 0); }); } }
    geese(list) {
        for (const x of list) for (let i = 0; i < 3; i++) {
            const g = this.put('guska', 0, 0, { frame: 0, depth: -800, s: 0.95 + i * 0.1 });
            this.each(t => { const a = t * 0.13 + i * 0.22 + x; g.at(x + Math.sin(a) * 130 - i * 8, Places.ROAD + 24 + i * 7).setFrame(Math.floor(t * 6 + i) % 4); g.setFlipX(Math.cos(a) < 0); });
        }
    }
    butterflies(n, a, b) { for (let i = 0; i < n; i++) { const f = this.put('leptir', 0, 0, { frame: 0, depth: -790, oy: 0.5 }), x = a + (i + 0.5) * (b - a) / n; this.each(t => f.setFrame(Math.floor(t * 12 + i) % 4).at(x + Math.sin(t * 0.7 + i * 2) * 70, Places.G - 40 + Math.sin(t * 1.9 + i * 2) * 24)); } }
    // sparks of light on the water
    glints(n, W, y0, y1, f) { for (let i = 0; i < n; i++) { const g = this.put('iskra', this.R() * W, y0 + this.R() * (y1 - y0), { f, depth: -935, oy: 0.5 }), p = this.R() * 9, r = 0.8 + this.R(); this.each(t => g.setAlpha(Math.max(0, Math.sin(t * r + p)))); } }
    // Things that drift down past the camera, some behind the fighters and some in front of them.
    // They belong to the air, not to the screen: when the camera moves they are left behind.
    fall(n, make, fly) {
        for (let i = 0; i < n; i++) {
            const near = i % 4 === 0, k = near ? 1.25 : 0.55 + this.R() * 0.4, o = make(i, near).setDepth(near ? 4100 : -780), a = this.R() * 1100, b = this.R() * 800, p = this.R() * 9;
            this.each(t => { const q = fly(t, p, k), wrap = (v, m) => ((v % m) + m) % m; o.at(wrap(a + q[0] - this.left * k, 1100) - 38, wrap(b + q[1], 800) - 20); });
        }
    }
    snow(n) { this.fall(n, (i, near) => this.put('pahulja', 0, 0, { f: 0, oy: 0.5, s: near ? 1.15 : 0.4 + this.R() * 0.4 }).setAlpha(near ? 0.85 : 0.9), (t, p, k) => [Math.sin(t * 0.8 + p) * 24 - t * 14 * k, t * 62 * k]); }
    leaves(n) { this.fall(n, i => { const o = this.put('list', 0, 0, { f: 0, oy: 0.5, frame: i % 4 }); this.each(t => { o.rotation = Math.sin(t * 1.7 + i) * 1.5 + i; o.scaleY = o.scaleX * (0.3 + Math.abs(Math.sin(t * 2.3 + i)) * 0.7); }); return o; }, (t, p, k) => [Math.sin(t * 1.1 + p) * 50 - t * 30 * k, t * 46 * k]); }
    confetti(n) { this.fall(n, i => { const o = this.put('papiric', 0, 0, { f: 0, oy: 0.5, frame: i % 4 }); this.each(t => { o.rotation = t * (1 + i % 3) + i; o.scaleY = o.scaleX * Math.sin(t * 5 + i); }); return o; }, (t, p, k) => [Math.sin(t * 1.3 + p) * 30 - t * 10 * k, t * 40 * k]); }

    // the chain roundabout every fair brings: seats swing out behind the pole and round in front of it
    roundabout(cx) {
        const { solid, P, limb, line, boxPath, ovalPath, starPath, flower, INK } = Brush, base = Places.G + 2, top = base - 236;
        this.image('stup', 90, 250, x => {
            limb(x, [[45, 240], [45, 20]], [15, 11], '#f6c42c', 2); for (let i = 0; i < 9; i++) line(x, [[39, 40 + i * 22], [51, 30 + i * 22]], 4, '#e63a30');
            solid(x, boxPath(6, 226, 78, 20, 4), '#5a94e0', 2, 2); for (const a of [22, 45, 68]) flower(x, a, 236, 5.4, '#fff6e4');
        });
        this.image('vrtuljak', 260, 116, x => {
            const n = 10, at = i => [12 + i * 23.6, 74 + Math.sin(i / n * Math.PI) * 15];
            for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); solid(x, P(`M130 22L${a.join(' ')}L${b.join(' ')}Z`), i % 2 ? '#fff8e8' : '#e63a30', 1.8, 2); }
            for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); solid(x, P(`M${a.join(' ')}L${b.join(' ')}L${b[0]} ${b[1] + 10}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 25} ${a[0]} ${a[1] + 10}Z`), i % 2 ? '#3a72cc' : '#f6c42c', 1.7, 1.6); }
            solid(x, starPath(130, 14, 12), '#ffd848', 1.7, 1.6);
        });
        this.image('sjedalo', 34, 104, x => {
            line(x, [[8, 0], [6, 82]], 1.5, INK); line(x, [[26, 0], [28, 82]], 1.5, INK);
            limb(x, [[14, 84], [20, 98]], [5, 4], '#3a5a94', 1.2); solid(x, P('M9 84Q9 62 17 62Q25 62 25 84Z'), '#fff', 1.6, 1.8);
            solid(x, ovalPath(17, 55, 7, 7.4), '#f6bd90', 1.5, 1.4); solid(x, P('M9 54Q9 45 17 45Q25 45 25 54Q17 49 9 54Z'), '#6a3a1e', 1.3, 1);
            solid(x, boxPath(4, 82, 26, 7, 2), '#f6c42c', 1.6, 1.2);
        });
        this.put('stup', cx, base + 6);
        const n = 9, seats = [...Array(n)].map((_, i) => this.put('sjedalo', 0, 0, { oy: 0 }).setTint([0xffb0a8, 0xb8d0ff, 0xfff0a0][i % 3]));
        const hood = this.put('vrtuljak', cx, top + 100, { depth: -847 });
        this.each(t => {
            hood.setFlipX(Math.floor(t * 3) % 2 > 0);
            seats.forEach((s, i) => {
                const a = t * 0.9 + i / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
                s.at(cx + c * 104, top + 84 + d * 9).setDepth(d < 0 ? -851 : -848); s.angle = -c * 22; s.size(0.92 + d * 0.12);
            });
        });
    }
}
