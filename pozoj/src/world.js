// The two maps: the country between Gruntovec, Koprivnica, the Drava and Kalnik, and the tunnels of
// the moles under the Sands. Both are generated from fixed numbers, so they never change.
const TL = { GRASS: 0, MEADOW: 1, SAND: 2, WHEAT: 3, DIRT: 4, COBBLE: 5, WATER: 6, THICKET: 7, ROCK: 8, WALL: 9, BRIDGE: 10, CLAY: 11, CLAY2: 12, EARTH: 13, STONE: 14 };
const SOLID_TILES = [TL.WATER, TL.THICKET, TL.ROCK, TL.WALL, TL.EARTH];

const World = { maps: {} };
World.build = function () { World.maps.world = World.genCountry(); World.maps.krtine = World.genTunnels(); };
const spot = (tx, ty) => ({ x: tilePx(tx), y: tilePx(ty) });

World.genCountry = function () {
    const w = 128, h = 96, grid = () => Array.from({ length: h }, () => new Array(w).fill(0));
    const d = grid(), road = grid(), keep = grid(), rng = Brush.rng(1907);
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    // r is how much room is cleared round a place, to is where somebody travelling there arrives
    const LOC = {
        gruntovec: { x: 24, y: 43, r: 12, to: [24, 47], name: 'Gruntovec' },
        koprivnica: { x: 71, y: 51, r: 0, to: [71, 56], name: 'Koprivnica' },
        ada: { x: 44, y: 14, r: 0, to: [44, 15], name: 'Vilinska ada' },
        skela: { x: 86, y: 25, r: 5, to: [86, 28], name: 'Skela' },
        repas: { x: 92, y: 7, r: 7, to: [89, 11], name: 'Repaška šuma' },
        pijesci: { x: 110, y: 38, r: 9, to: [109, 38], name: 'Đurđevački pijesci' },
        vinograd: { x: 104, y: 77, r: 10, to: [101, 78], name: 'Bilogorski vinogradi' },
        hrastik: { x: 46, y: 79, r: 8, to: [43, 79], name: 'Stari hrastik' },
        kalnik: { x: 17, y: 79, r: 10, to: [18, 74], name: 'Kalnik' },
    };
    const river = x => 16 + Math.sin(x / 11) * 2.4 + Math.sin(x / 5) * 0.5;
    const isle = x => Math.exp(-(((x - LOC.ada.x) / 6.5) ** 2));
    LOC.ada.y = Math.round(river(LOC.ada.x));
    const sandy = (x, y) => ((x - 111) / 17) ** 2 + ((y - 39) / 14) ** 2 + (fbm(x / 7, y / 7, 31) - 0.5) * 0.9 < 1;

    const base = (x, y) => sandy(x, y) ? TL.SAND : fbm(x / 7, y / 7, 5) > 0.52 ? TL.MEADOW : TL.GRASS;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const edge = Math.min(x, y, w - 1 - x, h - 1 - y), hill = dist(x, y, 17, 80);
        let e = fbm(x / 9, y / 9, 17) + (edge < 5 ? (5 - edge) * 0.11 : 0);
        if (y < 14) e += 0.07;                       // the woods beyond the Drava are thicker
        if (hill < 24) e += (1 - hill / 24) * 0.3;
        if (sandy(x, y)) e -= 0.12;
        d[y][x] = e > 0.66 ? (hill < 25 ? TL.ROCK : TL.THICKET) : base(x, y);
    }
    // the Drava, with sand along its banks and an island in it
    for (let x = 0; x < w; x++) {
        const c = river(x), half = 2.5 + isle(x) * 6;
        for (let y = Math.floor(c - half - 2); y <= Math.ceil(c + half + 2); y++) {
            if (!inside(x, y)) continue;
            const v = Math.abs(y - c);
            if (v <= half) d[y][x] = TL.WATER; else if (v <= half + 1.3) d[y][x] = TL.SAND;
        }
    }
    for (let y = LOC.ada.y - 6; y <= LOC.ada.y + 6; y++) for (let x = LOC.ada.x - 7; x <= LOC.ada.x + 7; x++) {
        const v = Math.hypot((x - LOC.ada.x) / 1.25, y - LOC.ada.y);
        if (v < 4.6) { d[y][x] = v > 3.6 ? TL.SAND : TL.MEADOW; keep[y][x] = 1; }
    }
    // room around every place
    for (const k in LOC) {
        const L = LOC[k];
        for (let y = L.y - L.r - 1; y <= L.y + L.r + 1; y++) for (let x = L.x - L.r - 1; x <= L.x + L.r + 1; x++) {
            if (!L.r || x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || dist(x, y, L.x, L.y) > L.r + hash2(x, y, 3) - 0.5) continue;
            if (d[y][x] !== TL.WATER) d[y][x] = k === 'kalnik' ? TL.STONE : base(x, y);
            keep[y][x] = 1;
        }
    }
    // fields of wheat round the villages
    for (const [x0, y0, x1, y1] of [[38, 44, 48, 49], [38, 54, 47, 60], [8, 57, 18, 62], [28, 58, 34, 63], [92, 58, 99, 63], [63, 69, 72, 74], [76, 68, 84, 72], [60, 28, 70, 33]])
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[y][x] !== TL.WATER) { d[y][x] = TL.WHEAT; keep[y][x] = 1; }

    const carve = (pts, rad = 1.25, wave = 0.35) => {
        for (let i = 0; i < pts.length - 1; i++) {
            const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(dist(ax, ay, bx, by) * 4);
            for (let s = 0; s <= n; s++) {
                const wob = Math.sin(s / 11 + i) * wave, px = ax + (bx - ax) * s / n + wob, py = ay + (by - ay) * s / n + wob;
                for (let y = Math.floor(py - rad - 2); y <= Math.ceil(py + rad + 2); y++) for (let x = Math.floor(px - rad - 2); x <= Math.ceil(px + rad + 2); x++) {
                    if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
                    const v = dist(x, y, px, py);
                    if (v <= rad) d[y][x] = d[y][x] === TL.WATER || d[y][x] === TL.BRIDGE ? TL.BRIDGE : TL.DIRT;
                    if (v <= rad + 1.8) road[y][x] = 1;
                }
            }
        }
    };
    carve([[24, 38], [24, 52]]); carve([[12, 45], [37, 45]]); carve([[12, 51.5], [36, 51.5]]);
    carve([[36, 45], [44, 51], [55, 51]]);                                  // to Koprivnica
    carve([[87, 51], [93, 49], [100, 44], [109, 40], [110, 35]]);           // to the Sands
    carve([[44, 50], [45, 38], [43, 29], [44, 26]]); carve([[44, 26], [44, LOC.ada.y + 2]], 1.25, 0);             // to the vila's island
    carve([[88, 49], [90, 38], [87, 29], [86, 25]]); carve([[86, 25], [86, 11]], 1.25, 0); carve([[86, 11], [91, 8]]);     // over the river to Repaš
    carve([[71, 63], [73, 67], [84, 75], [95, 78], [103, 78]]);             // to the vineyards
    carve([[24, 52], [24, 60], [21, 67], [18, 72], [17, 79]]);              // up Kalnik
    carve([[23, 62], [33, 68], [39, 76], [45, 79]]); carve([[52, 79], [62, 76], [73, 67]]);

    // the bridges run north to south and begin and end square: a row that is partly on the bank is all road
    for (const row of d) {
        for (let x = 1; x < w; x++) if (row[x] === TL.BRIDGE && row[x - 1] === TL.DIRT) row[x] = TL.DIRT;
        for (let x = w - 2; x >= 0; x--) if (row[x] === TL.BRIDGE && row[x + 1] === TL.DIRT) row[x] = TL.DIRT;
    }

    // Koprivnica: a brick wall, two gates and a cobbled square
    const T = { x0: 55, y0: 39, x1: 87, y1: 63 };
    for (let y = T.y0; y <= T.y1; y++) for (let x = T.x0; x <= T.x1; x++) {
        const rim = x === T.x0 || x === T.x1 || y === T.y0 || y === T.y1;
        d[y][x] = rim ? TL.WALL : TL.GRASS; keep[y][x] = road[y][x] = 1;
    }
    const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) d[y][x] = TL.COBBLE; };
    pave(T.x0, 50, T.x1, 52); pave(70, 48, 72, T.y1); pave(64, 48, 78, 54); pave(59, 59, 83, 61);

    const trees = [], open = [TL.GRASS, TL.MEADOW, TL.SAND];
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
        const t = d[y][x];
        if (road[y][x] || keep[y][x] || !open.includes(t) || d[y + 1][x] === TL.WATER) continue;
        const wood = fbm(x / 8, y / 8, 99) + (y < 14 ? 0.1 : 0), r = rng(), px = tilePx(x) + (rng() - 0.5) * 16, py = tilePx(y) + (rng() - 0.5) * 12, near = Math.abs(y - river(x)) < 6;
        const p = t === TL.SAND ? 0.025 : wood > 0.52 ? 0.2 : 0.045;
        if (r < p) trees.push({ t: t === TL.SAND && !near ? 'pine' : near ? Brush.pick(rng, ['willow', 'poplar']) : y < 13 || (x > 34 && x < 58 && y > 68) ? Brush.pick(rng, ['oak', 'oak', 'poplar']) : Brush.pick(rng, ['apple', 'oak', 'poplar', 'plum']), x: px, y: py });
        else if (r < p + 0.05) trees.push({ t: t === TL.SAND && !near ? Brush.pick(rng, ['tuft', 'stone']) : near ? 'reeds' : Brush.pick(rng, ['bush', 'bush', 'stone', 'shroom', 'poppy']), x: px, y: py, deco: true });
    }

    const objs = [], npcs = [], foes = [];
    const O = (t, tx, ty, extra) => objs.push({ t, ...spot(tx, ty), ...extra });
    // Gruntovec
    O('church', 24, 37); O('ducan', 15, 42); O('forge', 33, 42); O('house1', 16, 49); O('house2', 32, 49);
    O('well', 27.5, 47); O('haystack', 10.5, 54.4); O('sunflowers', 20, 54.6); O('cross', 28, 54.6); O('lantern', 21.4, 46.8); O('lantern', 27, 43); O('empty_frame', 28.6, 37.4);
    O('chest', 11, 40, { id: 'gr', loot: { gold: 25, gemist: 1 } }); O('sign', 38, 43.4, { label: 'Koprivnica na istok · Vilinska ada na sjever · Kalnik na jug' });
    // Koprivnica
    O('hall', 71, 46.6); O('foundry', 61, 48.4); O('market', 80, 48.4); O('house2', 62, 57.6); O('house1', 81.4, 57.6);
    O('well', 67, 55.6); O('stall', 75.3, 56.2); O('stall2', 74.6, 62); O('cart', 66, 62.2);
    for (const [a, b] of [[57, 49.2], [57, 53.6], [85, 49.2], [85, 53.6], [68.6, 58], [74, 58]]) O('lantern', a, b);
    O('sign', 89, 52.6, { label: 'Đurđevački pijesci na istok · Skela i Repaš na sjever' }); O('sign', 69, 65, { label: 'Bilogorski vinogradi na jugoistok · Stari hrastik na zapad' });
    // by the water, in the woods
    O('hut', 81.5, 26.4); O('boat', 91, 23.6); O('fire', 84.6, 27.6); O('shrine', 94, 46);
    O('tent', 88, 6); O('tent', 96, 5.4); O('fire', 92, 8.6); O('barrel', 98, 7.4); O('barrel', 86, 8.4); O('chest', 92, 4.4, { id: 'repas', loot: { gold: 120, caj: 2, lonci: 1 } });
    O('willow_vila', 40.4, LOC.ada.y - 1); O('shrine', 47.6, LOC.ada.y - 0.6);
    // the Sands, the vineyards, the oaks and Kalnik
    O('burrow', 110, 33.4, { door: { to: 'krtine', ...spot(8, 12) }, label: 'Krtine' });
    O('molehill', 104, 36); O('molehill', 116, 41); O('molehill', 107, 44); O('molehill', 99, 40);
    O('klet', 104, 72.4); O('nest', 109.4, 80);
    for (const [a, b] of [[96, 72], [96, 75], [112, 72], [112, 75], [98, 83], [104, 84.4], [110, 84]]) O('vines', a, b);
    O('great_oak', 46, 74.6); O('chest', 41, 74, { id: 'hrast', loot: { gold: 60, medica: 1, strijele: 15 } });
    O('ruin_tower', 12, 74.6); O('ruin_wall', 22.4, 74.4); O('ruin_wall', 11.6, 85.6); O('chest', 17, 72, { id: 'kalnik', loot: { gold: 200, caj: 3 } });
    O('chest', 50, 30, { id: 'livada', loot: { gold: 40, medica: 1 } }); O('shrine', 27, 65); O('chest', 121, 30, { id: 'pijesak', loot: { gold: 70, strijele: 15 } });

    const N = (id, tx, ty, wander = 0) => npcs.push({ id, wander: wander * TILE, ...spot(tx, ty) });
    N('imbro', 26.4, 38.8); N('regica', 15, 43.4); N('miska', 32.4, 43.4); N('jaga', 20, 50.6, 1.5); N('joza', 26, 49.6, 3);
    N('jelka', 71, 48.4); N('lojz', 61, 49.8); N('franca', 80, 49.8); N('student', 75.4, 58.4); N('gospon', 67, 51.4, 3); N('kuma', 66, 60, 3);
    N('guard', 57.2, 50); N('guard', 57.2, 52.8); N('guard', 85, 50); N('guard', 72.6, 61.6);
    N('djura', 84, 25); N('vila', 44, LOC.ada.y - 1);

    const F = (k, tx, ty, extra) => foes.push({ k, ...spot(tx, ty), ...extra });
    F('thief', 88, 9); F('thief', 95, 9.4); F('bowman', 97, 8.8); F('bowman', 87, 5); F('martin', 92, 6.4, { uid: 'martin' });
    F('thief', 86, 13); F('thief', 45, 33); F('bowman', 48, 34);
    for (const [x, y] of [[50, 40], [36, 64], [58, 71], [92, 70], [80, 33], [99, 14], [66, 24]]) { F('vuk', x, y); F('vuk', x + 1.6, y + 1); }
    for (const [x, y] of [[33, 32], [48, 57], [90, 60], [12, 65]]) F('lisica', x, y);
    F('krtica', 103, 37); F('krtica', 115, 42); F('krtica', 108, 45, {}); F('krtica', 117, 34);
    F('strasilo', 42, 46, { sleep: true }); F('strasilo', 67, 71, { sleep: true }); F('strasilo', 80, 70, { sleep: true }); F('strasilo', 65, 30, { sleep: true }); F('strasilo', 14, 59, { sleep: true });
    F('mahovnjak', 75, 9); F('mahovnjak', 104, 7); F('mahovnjak', 21, 69); F('mahovnjak', 50, 84);
    F('vepar', 48, 80, { uid: 'vepar' }); F('voluharica', 40, 57); F('voluharica', 41, 58); F('voluharica', 95, 60);

    return { id: 'world', name: 'Podravina', w, h, data: d, trees, objs, npcs, foes, locs: LOC, dark: false };
};

World.genTunnels = function () {
    const w = 76, h = 56, d = Array.from({ length: h }, () => new Array(w).fill(TL.EARTH));
    const rooms = [
        { x: 8, y: 9, a: 6, b: 5 },     // 0 the way in
        { x: 24, y: 14, a: 6, b: 5 },   // 1 voles
        { x: 42, y: 9, a: 8, b: 5 },    // 2 somebody's forgotten wine cellar
        { x: 63, y: 13, a: 8, b: 7 },   // 3 the pond with the toad
        { x: 62, y: 33, a: 8, b: 6 },   // 4 three bells
        { x: 41, y: 29, a: 8, b: 6 },   // 5 the scarecrow store
        { x: 20, y: 32, a: 6, b: 5 },   // 6 the dark door
        { x: 17, y: 47, a: 11, b: 6 },  // 7 the hall of the king
    ];
    const within = (r, x, y) => ((x - r.x) / (r.a + 0.4)) ** 2 + ((y - r.y) / (r.b + 0.4)) ** 2 + (fbm(x / 3, y / 3, 8) - 0.5) * 0.35 < 1;
    for (const r of rooms) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (within(r, x, y)) d[y][x] = fbm(x / 4, y / 4, 6) > 0.55 ? TL.CLAY2 : TL.CLAY;
    const objs = [];
    // three tiles wide, one bend; a door goes into the middle of its longest stretch between the rooms
    const tunnel = (a, b, gate, upFirst) => {
        const path = []; let x = a.x, y = a.y;
        const goX = () => { while (x !== b.x) { path.push([x, y, 1]); x += Math.sign(b.x - x); } }, goY = () => { while (y !== b.y) { path.push([x, y, 0]); y += Math.sign(b.y - y); } };
        if (upFirst) { goY(); goX(); } else { goX(); goY(); }
        const bare = path.filter(([u, v]) => [-1, 0, 1].every(i => [-1, 0, 1].every(j => d[v + j][u + i] === TL.EARTH)));
        for (const [u, v, across] of path) for (let o = -1; o <= 1; o++) { const p = across ? u : u + o, q = across ? v + o : v; if (d[q][p] === TL.EARTH) d[q][p] = TL.CLAY; }
        if (gate) {
            const side = [0, 1].map(s => bare.filter(p => p[2] === s)).sort((m, n) => n.length - m.length)[0], [u, v, across] = side[Math.floor(side.length / 2)];
            objs.push({ t: gate, ...spot(u, v), vertical: !!across, center: true });
        }
    };
    tunnel(rooms[0], rooms[1]); tunnel(rooms[1], rooms[2]); tunnel(rooms[2], rooms[3]); tunnel(rooms[3], rooms[4]);
    tunnel(rooms[4], rooms[5], 'gate'); tunnel(rooms[5], rooms[6]); tunnel(rooms[6], rooms[7], 'darkdoor', true);

    const foes = [], npcs = [], O = (t, tx, ty, extra) => objs.push({ t, ...spot(tx, ty), ...extra });
    const out = { to: 'world', ...spot(110, 35.4) };
    O('ladder', 5.4, 8, { door: out, label: 'Van, na pijesak' });
    for (const r of rooms) { O('torch', r.x - r.a * 0.55, r.y - r.b * 0.62); O('torch', r.x + r.a * 0.55, r.y - r.b * 0.62); }
    O('barrel', 37, 8); O('barrel', 38.4, 7.2); O('barrel', 47, 7.4); O('barrel', 48.2, 8.6); O('chest', 44, 6.6, { id: 'podrum', loot: { gold: 80, caj: 1, medica: 1 } });
    O('cage', 66, 9.4); O('glow_shroom', 58, 12); O('glow_shroom', 68, 16); O('glow_shroom', 60, 17.6);
    O('hint', 62, 29.6); [57.6, 62, 66.4].forEach((x, i) => O('ring_bell', x, 33, { idx: i }));
    O('barrel', 35.4, 27); O('barrel', 46.6, 32); O('chest', 41, 25.4, { id: 'spremiste', loot: { gold: 45, kozuh: 1 } });
    O('glow_shroom', 16.6, 30); O('glow_shroom', 23.6, 34);
    O('bell_heap', 9.4, 46); O('chest', 25.4, 46, { id: 'kralj', loot: { gold: 150, caj: 2 } }); O('glow_shroom', 21, 51); O('ladder', 25.6, 49.4, { door: out, label: 'Tajni izlaz na pijesak' });

    const F = (k, tx, ty, extra) => foes.push({ k, ...spot(tx, ty), ...extra });
    F('voluharica', 23, 13); F('voluharica', 26, 15); F('voluharica', 27, 13); F('krtica', 25, 17);
    F('strasilo', 40, 11, { sleep: true }); F('strasilo', 45, 11, { sleep: true }); F('krtica', 43, 9);
    F('gubavica', 63, 13.6, { uid: 'gubavica' }); F('krtica', 64, 36);
    F('strasilo', 37, 30, { sleep: true }); F('strasilo', 42, 32, { sleep: true }); F('strasilo', 45, 28, { sleep: true }); F('strasilo', 39, 26.6, { sleep: true });
    F('krtica', 18, 32); F('krtica', 22, 34); F('krtolin', 15, 48, { uid: 'krtolin', sleep: true, dormant: true });
    return { id: 'krtine', name: 'Krtine', w, h, data: d, trees: [], objs, npcs, foes, locs: {}, dark: true };
};
