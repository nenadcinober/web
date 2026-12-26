// The ground of the three missions, and the stronghold at the end of each. A mission is far too
// long for one picture, so it is a list of small things, each with its place, and the ground is
// painted from it in strips: whatever reaches over the edge of a strip is painted in both.
const Ground = (() => {
  const { INK, TAU, rng, shade, grad, glow, P, poly, ovalPath, box, blob, paint, solid, oval, line, curve, inside, image } = Brush;
  const STRIP = 512, PX = Math.min(RES, 1.5);

  // the road wanders a little as it goes north
  const ROADS = [
    { half: 215, x: y => 512 + Math.sin(y / 830) * 46 },
    { half: 120, x: y => 512 + Math.sin(y / 520) * 150 + Math.sin(y / 210) * 26 },
    { half: 130, x: y => 512 + Math.sin(y / 640) * 120 + Math.sin(y / 270) * 18 },
  ];
  const roadPath = (road, a, b, grow = 0, wob = 0) => {
    const l = [], r = [];
    for (let y = a - 40; y <= b + 40; y += 16) { const c = road.x(y), w = road.half + grow + wob * Math.sin(y * 0.031) + wob * 0.7 * Math.sin(y * 0.083 + 1); l.push([c - w, y]); r.unshift([c + w, y]); }
    return poly([...l, ...r]);
  };

  // a line along the road, off to one side of its middle
  const lane = (road, a, b, off) => { const pts = []; for (let y = a - 20; y <= b + 20; y += 16) pts.push([road.x(y) + off, y]); return pts; };

  // ---- small things, each painted round 0, 0
  const tuft = (cols, big = 1) => (x, R) => { const n = 4 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const a = (i - n / 2) * 1.8, h = R.in(4, 10) * big; line(x, [[a, 0], [a + (i - n / 2) * 1.3, -h]], 1.3, R.pick(cols)); } };
  const stone = cols => (x, R) => { const r = R.in(2, 5.5); solid(x, blob(R, 0, 0, r, r * 0.75, 7, 0.22), R.pick(cols), 0.9, 1.2); };
  const patch = (cols, a, b, alpha) => (x, R) => { x.globalAlpha = alpha; x.fillStyle = R.pick(cols); x.fill(blob(R, 0, 0, R.in(a, b), R.in(a, b) * 0.6, 11, 0.25)); x.globalAlpha = 1; };
  const leafOf = cols => (x, R) => { const r = R.in(2.4, 4); x.rotate(R() * TAU); paint(x, P(`M${-r} 0Q0 ${-r * 0.8} ${r} 0Q0 ${r * 0.8} ${-r} 0Z`), R.pick(cols), 0.7); };
  const bricks = (x, R) => { const n = 3 + Math.floor(R() * 6); for (let i = 0; i < n; i++) { x.save(); x.translate(R.in(-16, 16), R.in(-9, 9)); x.rotate(R() * 3); solid(x, box(-3.6, -2, R.in(4.6, 7.6), 4, 0.5), R.pick(['#7e4536', '#6b3a2f', '#8f5a45', '#6f665d']), 0.9, 1); x.restore(); } };
  const cracks = (x, R) => { let a = 0, b = 0, t = R() * TAU; for (let i = 0; i < 6; i++) { const c = a + Math.cos(t) * R.in(6, 15), d = b + Math.sin(t) * R.in(6, 15); line(x, [[a, b], [c, d]], 1.5 - i * 0.16, 'rgba(26,20,20,.75)'); if (R() < 0.4) line(x, [[c, d], [c + R.in(-9, 9), d + R.in(-9, 9)]], 0.8, 'rgba(26,20,20,.6)'); a = c; b = d; t += R.in(-0.9, 0.9); } };
  // the star that a mortar shell leaves in asphalt
  const splash = (x, R) => { const n = 11; oval(x, 0, 0, 5, 4.4, '#2a2424', 0.9); for (let i = 0; i < n; i++) { const a = i / n * TAU + R.in(-0.2, 0.2), r = R.in(12, 24); paint(x, poly([[Math.cos(a - 0.12) * 7, Math.sin(a - 0.12) * 6.4], [Math.cos(a) * r, Math.sin(a) * r * 0.9], [Math.cos(a + 0.12) * 7, Math.sin(a + 0.12) * 6.4]]), '#2f2829', 0); } };
  const puddle = (x, R) => { const p = blob(R, 0, 0, R.in(18, 42), R.in(9, 18), 11, 0.24); paint(x, p, '#59626b', 1.3); inside(x, p, () => { x.fillStyle = 'rgba(196,196,188,.32)'; x.fill(ovalPath(-6, -7, 26, 7)); curve(x, 'M-14 4q8 -3 16 0M2 9q6 -2 12 0', 0.9, 'rgba(230,230,220,.5)'); }); };
  const casing = (x, R) => { for (let i = 0; i < 5; i++) { x.save(); x.translate(R.in(-9, 9), R.in(-6, 6)); x.rotate(R() * 3); line(x, [[-2, 0], [2, 0]], 2.3, INK); line(x, [[-1.6, 0], [1.6, 0]], 1.2, '#c0963f'); x.restore(); } };
  const sheetOfPaper = (x, R) => { x.rotate(R() * 3); paint(x, poly([[-5, -6.5], [5, -6], [4.6, 6.5], [-4.8, 6]]), '#cfc8b8', 0.9); for (let i = -3; i < 5; i += 2.4) line(x, [[-3, i], [3, i]], 0.5, 'rgba(60,50,50,.6)'); };
  const manhole = x => { oval(x, 0, 0, 14, 13, '#4c4a4a', 1.4); oval(x, 0, 0, 10.4, 9.6, '#5b5957', 0.9); for (let i = -7; i < 9; i += 4) line(x, [[i, -6], [i, 6]], 1, INK); };
  const slab = (x, R) => { // limestone showing through the thin soil
    const n = 6, pts = [], rx = R.in(16, 46), ry = R.in(10, 26); for (let i = 0; i < n; i++) { const a = i / n * TAU, k = R.in(0.76, 1.12); pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
    const p = poly(pts), c = R.pick(['#a9a392', '#b5af9e', '#9d9787', '#a49c88']); paint(x, p, c, 0);
    inside(x, p, () => { for (let i = 0; i < 4; i++) { const a = R.in(-rx, rx), b = R.in(-ry, ry); line(x, [[a, b], [a + R.in(-14, 14), b + R.in(-9, 9)]], 1, 'rgba(60,50,44,.4)'); } }); paint(x, p, null, 1, 'rgba(60,50,44,.45)');
  };
  const thistle = (x, R) => { for (const k of [-3, 0, 3]) { const h = R.in(9, 15); line(x, [[k * 0.4, 0], [k, -h]], 1.2, '#5a5a34'); oval(x, k, -h, 2.2, 2, '#7a5a72', 0.8); } };
  const poppy = (x, R) => { for (let i = 0; i < 3; i++) { const a = R.in(-8, 8), b = R.in(-5, 5); line(x, [[a, b + 6], [a, b]], 1, '#59602f'); oval(x, a, b, 2.9, 2.5, '#a62a20', 0.8); oval(x, a, b, 0.9, 0.9, INK, 0); } };
  const scorched = (x, R) => { glow(x, 0, 0, R.in(34, 70), 'rgba(26,18,16,.5)'); for (let i = 0; i < 12; i++) line(x, [[R.in(-30, 30), R.in(-20, 20)], [R.in(-30, 30), R.in(-20, 20)]], 0.8, 'rgba(20,14,12,.35)'); };
  const stubble = (x, R) => { // a harvested field
    const w = R.in(110, 190), h = R.in(130, 230), p = blob(R, 0, 0, w, h, 14, 0.06); paint(x, p, '#a08a52', 1.2, 'rgba(50,36,20,.6)');
    inside(x, p, () => { for (let a = -w; a < w; a += 9) { line(x, [[a, -h], [a + 6, h]], 2.6, 'rgba(112,90,50,.55)'); for (let b = -h; b < h; b += 9) line(x, [[a + 4 + R.in(-1, 1), b], [a + 4 + R.in(-2, 2), b - 5]], 1.2, R.pick(['#c2ab6a', '#8b7440', '#b39a5a'])); } });
  };

  const LOOK = [
    {
      base: ['#645b4e', '#5b5347'],
      road(x, r, y0, y1) {
        const walk = roadPath(r, y0, y1, 62); paint(x, walk, '#7b7368', 1.8);
        inside(x, walk, () => {
          for (let y = Math.floor(y0 / 26) * 26 - 26; y < y1 + 26; y += 26) line(x, [[0, y], [W, y]], 1, 'rgba(34,26,24,.45)');
          for (const s of [-1, 1]) for (const g of [20, 42]) line(x, lane(r, y0, y1, s * (r.half + g)), 1, 'rgba(34,26,24,.45)');
        });
        paint(x, roadPath(r, y0, y1, 8), '#9a9184', 1.6);
        for (const s of [-1, 1]) for (let y = Math.floor(y0 / 34) * 34; y < y1 + 34; y += 34) line(x, [[r.x(y) + s * r.half, y], [r.x(y) + s * (r.half + 8), y]], 1.2, INK);
        paint(x, roadPath(r, y0, y1), '#575453', 1.6);
        for (const o of [-118, -74, 66, 110]) { const pts = lane(r, y0, y1, o); line(x, pts, 13, 'rgba(36,32,34,.28)'); for (let y = Math.floor(y0 / 8) * 8; y < y1 + 8; y += 8) line(x, [[r.x(y) + o - 5, y], [r.x(y) + o + 5, y]], 1.5, 'rgba(24,20,22,.3)'); }
        for (let y = Math.floor(y0 / 92) * 92; y < y1 + 92; y += 92) paint(x, poly([[r.x(y) - 4, y], [r.x(y) + 4, y], [r.x(y + 46) + 4, y + 46], [r.x(y + 46) - 4, y + 46]]), 'rgba(196,188,170,.55)', 0);
      },
      things: [
        [7, patch(['#4c4840', '#6f6658', '#574f42'], 20, 80, 0.4)], [2.4, cracks, 'in'], [1.3, splash, 'in'], [0.8, puddle], [5, bricks, 'out'], [2, bricks], [5, stone(['#7b7166', '#6a6058', '#8c8274'])],
        [5, tuft(['#7a7345', '#5f5c37', '#8d8252']), 'out'], [7, leafOf(['#a8742c', '#8c5226', '#b58d3a', '#6f4326'])], [1, casing], [0.7, sheetOfPaper], [0.16, manhole, 'in'], [0.5, scorched],
      ],
    },
    {
      base: ['#8c8468', '#827a60'],
      road(x, r, y0, y1) {
        paint(x, roadPath(r, y0, y1, 10, 6), '#9b917a', 0); paint(x, roadPath(r, y0, y1, 0, 7), '#aaa08a', 1.1, 'rgba(60,48,40,.5)');
        for (const o of [-46, 46]) { const pts = lane(r, y0, y1, o); line(x, pts, 24, 'rgba(110,98,80,.42)'); line(x, pts, 9, 'rgba(82,70,58,.28)'); }
      },
      things: [
        [7, patch(['#7a7350', '#9c947a', '#6f6a49'], 30, 90, 0.45)], [5, slab, 'out'], [0.8, slab, 'in'], [13, stone(['#b9b3a2', '#a19b8b', '#c8c2b2', '#8d8778'])], [10, tuft(['#a39a5c', '#7d7845', '#b9ad6c', '#666639']), 'out'], [2, tuft(['#a39a5c', '#7d7845'])],
        [2, thistle, 'out'], [0.8, casing], [0.5, scorched], [0.5, puddle, 'in'],
      ],
    },
    {
      base: ['#8a8249', '#7f7843'],
      road(x, r, y0, y1) {
        paint(x, roadPath(r, y0, y1, 9, 6), '#8f7a4c', 0); paint(x, roadPath(r, y0, y1, 0, 6), '#a68c5f', 1.1, 'rgba(60,42,26,.55)');
        for (const o of [-52, 50]) { const pts = lane(r, y0, y1, o); line(x, pts, 28, 'rgba(120,94,60,.45)'); line(x, pts, 10, 'rgba(84,62,42,.3)'); }
      },
      things: [
        [0.34, stubble, 'far'], [6, patch(['#6f6c38', '#a0924f', '#7b6b3c'], 24, 80, 0.42)], [18, tuft(['#b5a457', '#7a7a3c', '#948a48', '#5f6733']), 'out'], [3, tuft(['#b5a457', '#7a7a3c'])], [5, stone(['#a29782', '#8f8471', '#b5aa94'])],
        [2.4, thistle, 'out'], [1.1, poppy, 'out'], [3, leafOf(['#9c8446', '#7c6a36'])], [0.8, casing], [0.8, scorched],
      ],
    },
  ];

  // everything that lies on the ground of a mission, sorted from north to south
  function plan(level, length) {
    const R = rng(900 + level), road = ROADS[level], list = [];
    LOOK[level].things.forEach(([rate, draw, where], layer) => {
      for (let i = 0; i < rate * length / 100; i++) {
        const y = R() * length; let a = R() * W;
        const off = Math.abs(a - road.x(y)) - road.half;
        if ((where === 'in' && off > -24) || (where === 'out' && off < 14) || (where === 'far' && off < 150)) { if (where !== 'far') { i -= R() < 0.7 ? 1 : 0; } continue; }
        list.push({ x: a, y, layer, draw, seed: Math.floor(R() * 1e9) });
      }
    });
    return list.sort((a, b) => a.layer - b.layer || a.y - b.y);
  }
  // Paints strip n of a mission; returns the key of its picture. It reaches 2 under the next strip to
  // the south, so that no seam shows while the camera moves.
  function strip(scene, level, length, things, n) {
    const y0 = n * STRIP, h = Math.min(STRIP, length - y0) + 2, y1 = y0 + h, look = LOOK[level], key = 'ground' + n;
    image(scene, key, W, h, x => {
      x.translate(0, -y0);
      x.fillStyle = look.base[0]; x.fillRect(0, y0, W, h);
      const reach = 240;
      const lay = f => things.forEach(t => { if (!f(t) || t.y < y0 - reach || t.y > y1 + reach) return; x.save(); x.translate(t.x, t.y); t.draw(x, rng(t.seed)); x.restore(); });
      lay(t => t.draw === stubble);
      look.road(x, ROADS[level], y0, y1);
      lay(t => t.draw !== stubble);
      x.fillStyle = grad(x, 0, 0, W, 0, 'rgba(20,12,20,.34)', 'rgba(20,12,20,0)', 'rgba(20,12,20,0)', 'rgba(20,12,20,0)', 'rgba(20,12,20,.34)'); x.fillRect(0, y0, W, h);
    }, PX);
    return key;
  }

  // ---------------------------------------------------------------- strongholds
  const RISE = 34;                       // how high the wall stands up above its own ground
  const FORT = [
    { wall: '#8b5644', top: '#6d4639', kind: 'brick' }, { wall: '#a8a290', top: '#bab4a2', kind: 'stone' }, { wall: '#a2937a', top: '#b5a68c', kind: 'castle' },
  ];
  // one half of the wall, w x 70 on the ground
  function wall(x, w, level, side) {
    const F = FORT[level], R = rng(70 + level * 3 + side), foot = RISE + 70, face = RISE + 30;
    x.fillStyle = 'rgba(16,10,16,.36)'; x.fillRect(0, face, w, 84);
    const course = (y0, y1, bw, bh, c) => { for (let y = y0, row = 0; y < y1; y += bh, row++) for (let a = -(row % 2) * bw / 2; a < w; a += bw) paint(x, box(a, y, bw, bh, F.kind === 'brick' ? 0.5 : 2.4), shade(c, R.in(0.86, 1.14)), 0.9, 'rgba(30,18,16,.75)'); };
    const top = poly([[0, RISE - 22], [w, RISE - 22], [w, face], [0, face]]), front = poly([[0, face], [w, face], [w, foot], [0, foot]]);
    paint(x, top, F.top, 2); inside(x, top, () => course(RISE - 22, face, 34, 13, F.top));
    inside(x, front, () => { x.fillStyle = F.wall; x.fillRect(0, face, w, 80); course(face, foot, F.kind === 'brick' ? 15 : 26, F.kind === 'brick' ? 6.6 : 13, F.wall); x.fillStyle = grad(x, 0, face, 0, foot, 'rgba(255,236,200,.1)', 'rgba(24,14,20,.45)'); x.fillRect(0, face, w, 80); });
    if (F.kind === 'brick') for (let i = 0; i < 4; i++) { // plaster left on the wall, and what the shells did to it
      const c = blob(R, R.in(30, w - 30), R.in(face + 10, foot - 8), R.in(24, 54), R.in(9, 17), 11, 0.25); inside(x, front, () => paint(x, c, '#a2937c', 1.1));
    }
    for (let i = 0; i < 26; i++) { const a = R.in(8, w - 8), b = R.in(face + 5, foot - 5), r = R.in(1.2, 3.2); oval(x, a, b, r * 1.8, r * 1.5, shade(F.wall, 0.68), 0); oval(x, a, b, r, r * 0.9, '#1a1210', 0); }
    paint(x, front, null, 2.2); line(x, [[0, face], [w, face]], 2.2, INK);
    // the parapet along the front edge
    if (F.kind === 'castle') for (let a = 5; a < w - 18; a += 32) { solid(x, box(a, face - 19, 20, 20, 1), F.wall, 1.7, 2.6); paint(x, box(a, face - 25, 20, 7, 1), shade(F.top, 1.12), 1.5); }
    else for (let a = 8, k = 0; a < w - 4; a += 15, k++) { x.save(); x.translate(a, face - 4 - (k % 5 === 2 ? 1 : 0)); Things.bag(x, 0, 0, 15, 10, R.pick(Things.BAGS)); x.restore(); }
    // barbed wire along the top
    let d = `M0 ${RISE - 24}`; for (let a = 0; a < w; a += 12) d += 'q6 -15 12 0'; curve(x, d, 1.1, 'rgba(28,20,18,.85)'); curve(x, d.replace('M0', 'M-6'), 0.9, 'rgba(120,110,100,.8)');
    for (let i = 0; i < 16; i++) solid(x, blob(R, R.in(0, w), foot + R.in(-2, 5), R.in(3, 8), R.in(2.4, 5), 7, 0.3), R.pick([F.wall, F.top, '#5f564e']), 1.1, 1.4);
    // the tower that holds the gate
    const tx = side < 0 ? w - 46 : 0;
    solid(x, box(tx, face - 44, 46, foot - face + 46, 2), shade(F.wall, 1.06), 2.2, 4);
    inside(x, box(tx, face - 44, 46, foot - face + 46, 2), () => { for (let y = face - 36, k = 0; y < foot; y += 11, k++) { line(x, [[tx, y], [tx + 46, y]], 0.9, 'rgba(30,18,16,.6)'); for (let a = tx + (k % 2) * 9; a < tx + 46; a += 18) line(x, [[a, y], [a, y + 11]], 0.9, 'rgba(30,18,16,.6)'); } });
    paint(x, box(tx + 15, face - 18, 16, 9, 1), '#120d0c', 1.5); solid(x, box(tx - 2, face - 52, 50, 11, 1.5), shade(F.top, 1.05), 2, 3);
  }
  function gate(x, broken) { // 120 x 60 on the ground, standing up 40; picture 140 x 116
    x.translate(10, 44);
    if (broken) {
      const R = rng(88); glow(x, 60, 30, 66, 'rgba(20,12,10,.7)');
      for (let i = 0; i < 15; i++) { x.save(); x.translate(R.in(4, 116), R.in(12, 58)); x.rotate(R.in(-0.7, 0.7)); solid(x, box(-16, -3.4, R.in(18, 38), 7, 1), R.pick(['#4b3626', '#3a2b20', '#5b4430']), 1.3, 1.8); x.restore(); }
      for (let i = 0; i < 14; i++) solid(x, blob(R, R.in(0, 120), R.in(8, 60), R.in(3, 7), R.in(2, 5), 7, 0.3), '#5f564e', 1.1, 1.4);
      return;
    }
    x.fillStyle = 'rgba(14,8,12,.5)'; x.fillRect(0, 50, 120, 16);
    const p = box(0, -34, 120, 94, 2); paint(x, p, '#4d3826', 2.2);
    inside(x, p, () => { const R = rng(12); for (let a = 0; a < 120; a += 12) { solid(x, box(a, -34, 12, 94), shade('#6b4c32', R.in(0.8, 1.12)), 1.1, 1.8); line(x, [[a + 6, R.in(-30, 0)], [a + 5, R.in(10, 56)]], 0.8, 'rgba(30,16,10,.5)'); } x.fillStyle = grad(x, 0, -34, 0, 60, 'rgba(255,230,190,.08)', 'rgba(20,10,14,.4)'); x.fillRect(0, -34, 120, 94); });
    for (const y of [-24, 8, 42]) { solid(x, box(0, y, 120, 8), '#4a4744', 1.4, 1.8); for (let a = 6; a < 120; a += 12) oval(x, a, y + 4, 1.7, 1.7, '#8a857a', 0.8); }
    line(x, [[60, -34], [60, 60]], 3, INK); solid(x, box(44, 20, 32, 11, 2), '#6d2a22', 1.4, 1.8); paint(x, p, null, 2.4);
  }
  // what lies behind the wall, 1024 x 196, painted right up to it
  function yard(x, level) {
    const R = rng(300 + level);
    x.fillStyle = 'rgba(28,18,20,.36)'; x.fillRect(0, 0, W, 196);
    for (let i = 0; i < 9; i++) { // crates and tents of the garrison
      const a = 40 + i * 112 + R.in(-20, 20), b = 110 + R.in(-26, 34); if (Math.abs(a - 512) < 90) continue;
      x.save(); x.translate(a, b);
      if (i % 3 === 0) { x.fillStyle = 'rgba(16,10,16,.4)'; x.fill(poly([[-34, 14], [46, 14], [52, 30], [-28, 30]])); solid(x, poly([[-38, 22], [0, -26], [38, 22]]), '#5d5c43', 1.8, 4); paint(x, poly([[-10, 22], [0, -14], [10, 22]]), '#1b1513', 1.4); line(x, [[0, -26], [0, -14]], 1, INK); }
      else for (const [c, d] of [[-14, 6], [12, 9], [0, -10]]) { solid(x, box(c - 12, d - 9, 24, 19, 1.5), R.pick(['#6d5236', '#5b5a3c', '#77603f']), 1.5, 2.4); line(x, [[c - 12, d], [c + 12, d]], 1, INK); }
      x.restore();
    }
    // a board over the gate, where the warning is written
    for (const a of [396, 628]) solid(x, box(a - 4, 146, 8, 50, 1), '#4f3a28', 1.5, 1.8);
    solid(x, box(372, 142, 280, 32, 4), '#5d432d', 2, 3); for (const a of [380, 644]) oval(x, a, 158, 1.8, 1.8, INK, 0);
  }

  return { STRIP, PX, RISE, plan, strip, wall, gate, yard };
})();
