// Everything on the battlefield that is not a person: tanks, machine-gun nests, the gate, cover,
// what lies on the ground, shots, explosions and smoke. Sizes on the ground come from the rules in
// game.js; a picture may only stand up above its own patch of ground, never beside it.
const Things = (() => {
  const { INK, TAU, rng, shade, grad, glow, P, poly, ovalPath, box, blob, paint, solid, oval, line, curve, inside, rod, limb, image, sheet } = Brush;
  const TURRETS = 17;                    // from north through east to south, the west mirrored
  const TANK = { w: 72, h: 104, ox: 36, oy: 58 };
  const TURRET = { w: 124, h: 124, ox: 62, oy: 68 };
  const shadow = (x, p) => { x.fillStyle = 'rgba(16,10,16,.34)'; x.fill(p); };

  // ---------------------------------------------------------------- tank; it only ever faces south
  function hull(x, f, wreck) {
    const c = wreck ? '#332d29' : '#5a5c40', t = wreck ? '#1d1a18' : '#35322c';
    x.translate(TANK.ox, TANK.oy);
    shadow(x, box(-26, -34, 58, 78, 8));
    for (const s of [-1, 1]) { // tracks: seen from above, then their front ends
      const a = s < 0 ? -26 : 13, p = box(a, -42, 13, 82, 5);
      solid(x, p, t, 1.6, 2);
      inside(x, p, () => { for (let y = -48 + f * 2; y < 44; y += 8) { x.fillStyle = shade(t, wreck ? 1.1 : 1.28); x.fillRect(a + 1, y, 11, 4.4); line(x, [[a, y + 6], [a + 13, y + 6]], 1.2, INK); } });
      solid(x, box(a - 0.6, 27, 14.2, 13, 4), shade(t, 0.8), 1.4, 2);
    }
    const deck = P('M-17 -42H17L20 -36V22L16 30H-16L-20 22V-36Z');
    solid(x, deck, c, 1.8, 3);
    inside(x, deck, () => {
      if (!wreck) { const r = rng(3); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#41432f' : '#6f6c4c'; x.fill(blob(r, r.in(-18, 18), r.in(-40, 26), r.in(5, 9), r.in(3, 6), 7, 0.3)); } }
      for (let y = -38; y < -24; y += 3.4) line(x, [[-13, y], [13, y]], 1.3, INK);
      line(x, [[-19, -21], [19, -21]], 1, 'rgba(20,12,8,.6)');
    });
    paint(x, deck, null, 1.8);
    const front = P('M-20 22L-16 30H16L20 22L18 38H-18Z'); solid(x, front, shade(c, 0.78), 1.6, 2.4);
    for (const s of [-1, 1]) { solid(x, box(s * 13 - 3.4, 30.5, 6.8, 6, 2), wreck ? '#241f1c' : '#3a392c', 1.2, 1.2); if (!wreck) oval(x, s * 13, 33.5, 1.9, 1.9, '#d8c98c', 0.9); }
    rod(x, [[-8, 32], [0, 35.4], [8, 32]], 2.2, 1, '#77705e');
    solid(x, box(-21.6, -10, 5, 16, 1.5), shade(c, 0.86), 1.2, 1.4); solid(x, box(16.6, -18, 5, 20, 1.5), shade(c, 0.86), 1.2, 1.4);
    if (wreck) {
      glow(x, 0, -4, 22, 'rgba(0,0,0,.75)');
      const hole = blob(rng(9), 0, -4, 12, 11, 10, 0.2); paint(x, hole, '#0e0b0a', 1.6);
      for (const [a, b] of [[-4, 0], [5, -6], [2, 3]]) glow(x, a, b, 5, 'rgba(232,96,28,.8)', 'rgba(232,96,28,0)');
    }
  }
  function turret(x, d, fire) {
    const a = -Math.PI / 2 + d * Math.PI / (TURRETS - 1), cs = Math.cos(a), sn = Math.sin(a), c = '#606246';
    x.translate(TURRET.ox, TURRET.oy);
    const back = fire ? 6 : 0;
    const barrel = () => {
      const m = r => [cs * r, sn * r - 9];
      rod(x, [m(10), m(44 - back)], 7.4, 4.6, shade(c, 0.72));
      line(x, [m(10), m(43 - back)].map(p => [p[0] - 0.8, p[1] - 0.9]), 1.8, shade(c, 1.25));
      rod(x, [m(28 - back), m(34 - back)], 9.6, 6.8, shade(c, 0.85));
      line(x, [m(43 - back), m(45 - back)], 7.6, INK);
    };
    if (sn < 0.1) barrel();
    const skirt = ovalPath(0, 0, 18, 16.4); solid(x, skirt, shade(c, 0.7), 1.8, 3);
    const top = ovalPath(-cs * 1.4, -7 - sn * 1.4, 15.4, 13.4); solid(x, top, c, 1.6, 3);
    inside(x, top, () => { const r = rng(6); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#45472f' : '#767250'; x.fill(blob(r, r.in(-14, 14), r.in(-20, 6), 5, 3.4, 7, 0.3)); } });
    paint(x, top, null, 1.6);
    const at = (f, s, z) => [f * cs - s * sn, f * sn + s * cs - 9 - z];
    const h1 = at(-3, -6, 1), h2 = at(-2, 6, 1);
    solid(x, ovalPath(...h1, 5, 4.4), shade(c, 0.88), 1.3, 1.4); solid(x, ovalPath(...h2, 4.4, 3.9), shade(c, 0.88), 1.3, 1.4);
    rod(x, [at(-1, -3.4, 2), at(8, -5, 3)], 3, 1.2, '#66645c');
    const an = at(-11, 4, 0); line(x, [an, [an[0] - 3, an[1] - 26]], 1.2, INK);
    if (sn >= 0.1) barrel();
  }

  // ---------------------------------------------------------------- sandbags, on their own and round a machine gun
  function bag(x, a, b, w, h, c, rot = 0) {
    x.save(); x.translate(a, b); x.rotate(rot);
    const p = P(`M${-w / 2 + 2} ${-h / 2}Q0 ${-h / 2 - 1.4} ${w / 2 - 2} ${-h / 2}Q${w / 2 + 1.4} 0 ${w / 2 - 2} ${h / 2}Q0 ${h / 2 + 1} ${-w / 2 + 2} ${h / 2}Q${-w / 2 - 1.4} 0 ${-w / 2 + 2} ${-h / 2}Z`);
    solid(x, p, c, 1.3, 1.8);
    line(x, [[w / 2 - 3.4, -h / 2 + 2], [w / 2 - 3.4, h / 2 - 2]], 0.8, 'rgba(30,18,10,.5)');
    for (let k = -w / 2 + 4; k < w / 2 - 5; k += 3) line(x, [[k, -1.4], [k + 1.2, 1.4]], 0.6, 'rgba(50,32,18,.28)');
    x.restore();
  }
  const BAGS = ['#9b8761', '#8c7a58', '#a5916b', '#857553'];
  function sandbags(x, w, h, seed) { // stands on w x h, 14 higher at the top
    const R = rng(seed);
    shadow(x, box(4, 16, w + 1, h, 5));
    for (const [row, y, o] of [[0, h + 9, 0], [1, h + 1, 8], [2, h - 7, 0], [3, h - 14, 8]]) {
      for (let a = 8 - o; a < w; a += 16) {
        const l = Math.max(1, a - 8), r = Math.min(w - 1, a + 8.6);
        if (r - l > 5) bag(x, (l + r) / 2, y + R.in(-0.6, 0.6), r - l, 9.4, R.pick(BAGS), R.in(-0.05, 0.05));
      }
    }
    if (R() < 0.5) { const a = R.in(12, w - 14); x.save(); x.translate(a, h - 18); solid(x, box(-7, -4, 14, 8, 1.4), '#4b5135', 1.2, 1.4); line(x, [[-7, -1], [7, -1]], 0.9, INK); x.restore(); }
  }
  // the nest is 64 x 64 on the ground, painted in two parts so that the gunner stands inside it
  function nest(x, front) {
    x.translate(40, 44);
    if (!front) { shadow(x, ovalPath(5, 8, 35, 31)); oval(x, 0, 0, 27, 25, '#3b3027', 1.6); glow(x, 0, 0, 26, 'rgba(0,0,0,.5)'); x.fillStyle = '#5b4a38'; x.fill(ovalPath(1, 7, 19, 12)); }
    const R = rng(front ? 21 : 22);
    for (const [lift, rx, off] of [[0, 28, 0], [-7, 27, 0.16]]) {
      const ring = [];
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + off; if (Math.sin(a) > 0.12 === front) ring.push(a); }
      ring.sort((a, b) => Math.sin(a) - Math.sin(b)).forEach(a => bag(x, Math.cos(a) * rx, Math.sin(a) * rx * 0.88 + lift + 3, 14, 9, R.pick(BAGS), Math.cos(a) * Math.sin(a) * -0.9));
    }
  }

  // ---------------------------------------------------------------- houses; w x h on the ground
  const RISE = 24;                       // how far a house stands up above its patch of ground
  function house(x, w, h, seed, stone) {
    const R = rng(seed), wallH = Math.min(50, h * 0.62), foot = h + RISE, eave = foot - wallH;
    const wall = stone ? R.pick(['#b7a98a', '#a99c84', '#beb296']) : R.pick(['#a8946e', '#8f8a80', '#a07a62', '#a99b86']);
    x.translate(6, 6);
    shadow(x, poly([[6, RISE + 6], [w + 8, RISE + 6], [w + 8, foot + 7], [6, foot + 7]]));
    // the inside, seen where the roof has gone
    const plan = poly([[0, 10], [w, 10], [w, eave + 4], [0, eave + 4]]); paint(x, plan, '#2a211c', 1.8);
    inside(x, plan, () => {
      for (let i = 0; i < 24; i++) solid(x, blob(R, R.in(4, w - 4), R.in(18, eave + 2), R.in(3, 8), R.in(2, 5), 6, 0.3), R.pick(['#6b4336', '#5a5049', '#463a33', '#7a5a45']), 0.9, 1);
      for (let i = 0; i < 4; i++) { const a = R.in(8, w - 20), b = R.in(14, eave); rod(x, [[a, b], [a + R.in(14, 34), b + R.in(-10, 8)]], 4.4, 2.2, '#43352a'); }
    });
    // rafters, and the tiles still lying on them
    const ridge = eave * 0.36;
    for (let a = 5; a < w; a += 13) { if (R() < 0.18) continue; rod(x, [[a, 9], [a, eave + 2]], 4, 2, '#5b4431'); }
    rod(x, [[0, ridge], [w, ridge]], 5, 2.8, '#6a4f38');
    const hole = R.in(0.25, 0.75) * w, wide = (stone ? R.in(0.14, 0.24) : R.in(0.2, 0.36)) * w, tile = stone ? ['#8f4f38', '#a05b40', '#7f4633', '#96604a'] : ['#6e3a30', '#5d322c', '#7c4538', '#4b2d2a'];
    for (let y = 6, row = 0; y < eave + 5; y += 6, row++) for (let a = (row % 2) * -4; a < w + 4; a += 8) {
      const gap = Math.abs(a - hole) - wide * (0.8 + 0.4 * Math.sin(row * 1.7 + seed));
      if (gap < 0 || (gap < 12 && R() < 0.45) || R() < 0.035) continue;
      const l = Math.max(-2, a), r = Math.min(w + 2, a + 8); if (r - l < 2) continue;
      paint(x, P(`M${l} ${y - 3}H${r}V${y + 3}Q${(l + r) / 2} ${y + 7} ${l} ${y + 3}Z`), shade(R.pick(tile), y < ridge ? 1.14 : 0.94), 0.9);
    }
    // the front wall, broken along the top under the hole in the roof
    const pts = [[0, foot], [0, eave]];
    for (let a = 6; a < w; a += 6) pts.push([a, eave + (Math.abs(a - hole) < wide * 0.7 ? R.in(4, wallH * 0.4) : R.in(-0.6, 0.8))]);
    pts.push([w, eave], [w, foot]);
    const p = poly(pts); solid(x, p, wall, 2, 3.4);
    inside(x, p, () => {
      x.fillStyle = grad(x, 0, eave, 0, foot, 'rgba(255,240,210,.12)', 'rgba(30,18,20,.34)'); x.fillRect(0, eave, w, wallH);
      if (stone) for (let y = eave + 5, row = 0; y < foot; y += 8, row++) for (let a = (row % 2) * -7; a < w; a += R.in(12, 18)) paint(x, box(a, y - 4, R.in(9, 14), 7, 2), shade(wall, R.in(0.84, 1.16)), 0.7, 'rgba(40,26,20,.55)');
      else for (let i = 0; i < w / 26; i++) { // plaster fallen from the bricks
        const c = blob(R, R.in(0, w), R.in(eave, foot), R.in(8, 18), R.in(5, 11), 9, 0.3); paint(x, c, '#7a4334', 1);
        inside(x, c, () => { for (let y = eave, row = 0; y < foot; y += 4.4, row++) { line(x, [[0, y], [w, y]], 0.7, 'rgba(30,14,10,.7)'); for (let a = (row % 2) * 4; a < w; a += 8) line(x, [[a, y], [a, y + 4.4]], 0.7, 'rgba(30,14,10,.7)'); } });
      }
      x.fillStyle = 'rgba(40,28,24,.5)'; x.fillRect(0, foot - 6, w, 6);
    });
    // windows and a door
    const n = Math.max(2, Math.round(w / 44)), door = Math.floor(R() * n);
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * w / n, y = foot - wallH * 0.7;
      if (i === door) {
        const d = box(cx - 7.5, foot - 29, 15, 29, 1); paint(x, d, '#17110f', 1.6);
        if (R() < 0.6) { x.save(); x.translate(cx - 7.5, foot - 29); x.transform(0.7, 0.12, 0, 1, 0, 0); paint(x, box(0, 0, 14, 28), '#5b4432', 1.3); line(x, [[7, 1], [7, 27]], 0.8, INK); x.restore(); }
      } else {
        if (Math.abs(cx - hole) < wide * 0.7 && wallH > 40) { glow(x, cx, y - 4, 17, 'rgba(12,8,8,.75)', 'rgba(12,8,8,0)'); }
        paint(x, box(cx - 8, y - 1, 16, 17), shade(wall, 1.3), 1.2); paint(x, box(cx - 6, y + 1, 12, 13), '#14100f', 1.2);
        for (let k = 0; k < 3; k++) { const a = cx + R.in(-5, 3), b = y + (k % 2 ? 14 : 1); paint(x, poly([[a, b], [a + 4, b], [a + 1.6, b + (k % 2 ? -5 : 5)]]), '#8798a0', 0.6); }
        if (R() < 0.5) line(x, [[cx - 7, y + R.in(3, 6)], [cx + 7, y + R.in(8, 11)]], 2.6, '#6b5238');
      }
    }
    for (let i = 0; i < w / (stone ? 14 : 7); i++) { const a = R.in(4, w - 4), b = R.in(eave + 4, foot - 4), r = R.in(1, 2.4); oval(x, a, b, r * 1.7, r * 1.6, shade(wall, 0.72), 0); oval(x, a, b, r, r, '#1a1210', 0); }
    paint(x, p, null, 2);
    for (let i = 0; i < w / 14; i++) solid(x, blob(R, R.in(0, w), foot + R.in(-3, 3), R.in(2.4, 6), R.in(2, 3.6), 6, 0.3), R.pick([wall, '#6e3d31', '#544b45']), 1, 1.2);
  }

  // ---------------------------------------------------------------- dry-stone wall, boulders, bushes, trees, cars, barrels
  const LIME = ['#b9b4a4', '#a8a393', '#c6c1b1', '#989485', '#b0a996'];
  function stoneWall(x, w, h, seed) { // stands on w x h, 14 higher at the top
    const R = rng(seed);
    shadow(x, box(4, 14, w + 2, h + 2, 5));
    for (const [y, s] of [[h - 14, 6.4], [h - 7, 5.4], [h, 5.6], [h + 7, 5.8]]) for (let a = 5; a < w - 2; a += R.in(8, 12)) solid(x, blob(R, Math.min(w - 6, Math.max(6, a)), y + 3 + R.in(-1, 1), R.in(5.4, 7), s * R.in(0.8, 1), 7, 0.2), R.pick(LIME), 1.2, 2);
    for (let i = 0; i < w / 26; i++) { const a = R.in(4, w - 4); for (let k = -2; k < 3; k++) line(x, [[a, h + 13], [a + k * 2, h + R.in(4, 8)]], 1.1, R.pick(['#8b8450', '#6f6c3f'])); }
  }
  function rock(x, seed) { // 48 x 48 on the ground, in a 64 x 68 picture
    const R = rng(seed); x.translate(32, 40);
    shadow(x, ovalPath(5, 11, 28, 17));
    const c = R.pick(LIME), pts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, k = R.in(0.86, 1.08); pts.push([Math.cos(a) * 25 * k, Math.sin(a) * 23 * k - 2]); }
    const p = poly(pts); solid(x, p, c, 1.9, 5);
    inside(x, p, () => {
      const top = pts.map(([a, b]) => [a * R.in(0.5, 0.72) - 3, b * R.in(0.42, 0.6) - 7]); // the flat top, and the sides falling away from it
      pts.forEach((q, i) => { const j = (i + 1) % 9; if (i % 3 !== 1) paint(x, poly([q, pts[j], top[j], top[i]]), shade(c, 0.94 - 0.36 * Math.max(0, Math.sin(Math.atan2(q[1], q[0]) - 0.4))), 0.8, 'rgba(40,30,26,.4)'); });
      paint(x, poly(top), shade(c, 1.22), 1.1, 'rgba(40,30,26,.75)');
      for (let i = 0; i < 5; i++) { const a = R.in(-18, 18), b = R.in(-16, 14); line(x, [[a, b], [a + R.in(-5, 5), b + R.in(5, 12)]], 1.1, 'rgba(40,30,26,.55)'); } // the grooves that rain cuts in karst
      x.fillStyle = 'rgba(122,118,70,.6)'; x.fill(blob(R, R.in(-14, 14), R.in(-4, 14), 6, 3.4, 7, 0.3));
    });
    paint(x, p, null, 1.9);
    for (let k = -4; k < 5; k++) line(x, [[k * 5, 22], [k * 5 + R.in(-3, 3), 22 - R.in(5, 10)]], 1.2, R.pick(['#8b8450', '#a3985d', '#6f6c3f']));
  }
  function bush(x, seed) { // 40 x 40 on the ground, in a 56 x 60 picture: juniper
    const R = rng(seed); x.translate(28, 36);
    shadow(x, ovalPath(4, 9, 24, 15));
    solid(x, blob(R, 0, -2, 21, 20, 11, 0.12), '#46502f', 1.8, 4);
    for (let i = 0; i < 60; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 18, cx = Math.cos(a) * r, cy = Math.sin(a) * r * 0.95 - 2, l = R.in(4, 7), t = a + R.in(-0.6, 0.6); line(x, [[cx, cy], [cx + Math.cos(t) * l, cy + Math.sin(t) * l - 1.5]], 1.3, R.pick(['#66703f', '#343d25', '#7c8049', '#566236'])); }
    for (let i = 0; i < 7; i++) oval(x, R.in(-14, 14), R.in(-16, 12), 1.3, 1.3, '#39425e', 0.6);
  }
  function tree(x, seed) { // 56 x 56 on the ground, in an 84 x 100 picture: a dusty oak
    const R = rng(seed); x.translate(42, 66);
    shadow(x, ovalPath(7, 15, 32, 17));
    solid(x, P('M-6 26Q-3 10 -5 -8L5 -8Q3 10 8 26Q0 29 -6 26Z'), '#574232', 1.7, 2.4);
    line(x, [[-1, 4], [-1, 23]], 0.9, INK); line(x, [[2, 0], [3, 20]], 0.9, INK);
    const cr = [[0, -8, 29, 19], [-14, -22, 18, 16], [14, -20, 19, 17], [0, -36, 20, 17], [0, -20, 21, 17]];
    cr.forEach(([a, b, rx, ry], i) => solid(x, blob(R, a, b, rx, ry, 11, 0.1), ['#4e5630', '#5c6336', '#576034', '#69703d', '#646b3a'][i], 1.8, 4));
    for (let i = 0; i < 120; i++) {
      const [a, b, rx, ry] = R.pick(cr), t = R() * TAU, r = Math.sqrt(R()) * 0.86, cx = a + Math.cos(t) * rx * r, cy = b + Math.sin(t) * ry * r;
      oval(x, cx, cy, 2.6, 1.5, R.pick(['#7d8147', '#8f8d50', '#495129', '#6b723c', '#9a8a4a']), 0.6, 'rgba(30,26,14,.7)', R() * 3);
    }
  }
  function car(x, seed) { // a burnt-out car, 80 x 40 on the ground, in a 96 x 66 picture
    const R = rng(seed), c = R.pick(['#6d4a36', '#5b5550', '#6b5a48']); x.translate(8, 14);
    shadow(x, box(2, 14, 84, 36, 9));
    for (const a of [16, 62]) { oval(x, a, 40, 7.4, 6, '#1a1614', 1.6); oval(x, a, 40, 3.4, 2.8, '#57504a', 1); }
    const body = P('M1 20Q1 12 10 10L70 8Q79 10 80 20V35Q79 40 72 40H8Q1 39 1 34Z'); solid(x, body, c, 1.9, 3.4);
    inside(x, body, () => { for (let i = 0; i < 9; i++) { x.fillStyle = R.pick(['#8a4e2c90', '#2c2320b0', '#9a5f38a0', '#1c1614c0']); x.fill(blob(R, R.in(2, 78), R.in(10, 38), R.in(4, 11), R.in(3, 7), 8, 0.3)); } line(x, [[0, 27], [80, 27]], 1, INK); line(x, [[39, 27], [39, 40]], 1, INK); });
    const cab = P('M19 24L25 3Q27 0 31 0H54Q58 0 60 4L65 24Z'); solid(x, cab, shade(c, 0.84), 1.8, 3);
    paint(x, P('M24 21L29 7H40V21Z'), '#120e0d', 1.3); paint(x, P('M44 21V7H54L59 21Z'), '#120e0d', 1.3);
    paint(x, poly([[45, 20], [49, 20], [46, 13]]), '#7f8f95', 0.7);
    oval(x, 77, 31, 2, 3, '#120e0d', 1.1); solid(x, P('M2 31H-2Q-3 34 -1 36H3Z'), '#4b4541', 1, 1);
    for (let i = 0; i < 6; i++) oval(x, R.in(6, 74), R.in(14, 37), 1.3, 1.3, '#120e0d', 0);
  }
  function barrel(x) { // 26 x 26 on the ground, in a 36 x 48 picture
    x.translate(18, 32); shadow(x, ovalPath(4, 8, 15, 9));
    const p = P('M-12 -16V6Q-12 13 0 13Q12 13 12 6V-16Z'); solid(x, p, '#8f3126', 1.7, 3.4);
    inside(x, p, () => { x.fillStyle = '#d0a43c'; x.fillRect(-13, -6, 26, 7); for (let a = -14; a < 14; a += 6) paint(x, poly([[a, 1], [a + 3, 1], [a + 6, -6], [a + 3, -6]]), INK, 0); });
    curve(x, 'M-12 4Q0 10 12 4', 1.3, INK); paint(x, p, null, 1.7);
    oval(x, 0, -16, 12, 6, '#a8442f', 1.6); oval(x, 0, -16, 8.6, 4, '#77281f', 0.9); oval(x, 4, -15, 2.2, 1.4, INK, 0);
  }

  // ---------------------------------------------------------------- the ground after an explosion
  function crater(x, seed) { // 100 across, for a blast of 50
    const R = rng(seed); x.translate(60, 60);
    glow(x, 0, 0, 56, 'rgba(22,14,12,.75)');
    for (let i = 0; i < 16; i++) { const a = R() * TAU, r = R.in(26, 50); line(x, [[Math.cos(a) * 18, Math.sin(a) * 16], [Math.cos(a) * r, Math.sin(a) * r * 0.92]], R.in(1.4, 4.4), 'rgba(24,16,14,.5)'); }
    solid(x, blob(R, 0, 0, 25, 21, 11, 0.16), '#6a5847', 1.6, 3); paint(x, blob(R, 0, 1.4, 18.5, 14.6, 10, 0.12), '#3a2e27', 1.3); paint(x, blob(R, 0, 3.6, 11, 8, 9, 0.12), '#211a17', 0);
    for (let i = 0; i < 11; i++) { const a = R() * TAU, r = R.in(24, 42); solid(x, blob(R, Math.cos(a) * r, Math.sin(a) * r * 0.9, R.in(1.8, 4.2), R.in(1.4, 3), 6, 0.3), R.pick(['#6f6257', '#594c43', '#7c4f3f']), 1, 1); }
  }
  function debris(x, seed) { // 60 across
    const R = rng(seed); x.translate(34, 34);
    for (let i = 0; i < 17; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 27; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r * 0.85); x.rotate(R() * 3); solid(x, R() < 0.5 ? box(-4, -2.4, R.in(5, 9), 4.8, 0.6) : blob(R, 0, 0, R.in(2, 5), R.in(2, 3.6), 6, 0.3), R.pick(['#7b4335', '#6a6058', '#8b7f72', '#54483f', '#8f5442']), 1, 1.2); x.restore(); }
    for (let i = 0; i < 2; i++) { const a = R.in(-20, 4), b = R.in(-16, 16), c = [[a, b], [a + R.in(14, 24), b + R.in(-9, 9)]]; line(x, c, 4.6, INK); line(x, c, 2.4, '#6a4f38'); }
  }

  // ---------------------------------------------------------------- shots, bombs, things to pick up
  const shot = {
    bullet: [22, 8, x => { x.fillStyle = 'rgba(255,190,80,.35)'; x.fill(ovalPath(9, 4, 9, 3.4)); line(x, [[8, 4], [18, 4]], 5, '#6a3210'); line(x, [[7, 4], [18, 4]], 3, '#ffd873'); line(x, [[13, 4], [18, 4]], 1.8, '#fffbe6'); }],
    ebullet: [18, 18, x => { glow(x, 9, 9, 9, 'rgba(255,96,30,.6)', 'rgba(255,96,30,0)'); oval(x, 9, 9, 4.6, 4.6, '#e8571f', 1.3); oval(x, 8.4, 8.4, 2.2, 2.2, '#ffe9ae', 0); }],
    shell: [34, 20, x => { x.fillStyle = 'rgba(255,140,40,.4)'; x.fill(ovalPath(12, 10, 12, 6)); solid(x, P('M9 5H20Q28 6 30 10Q28 14 20 15H9Q6 10 9 5Z'), '#5b5346', 1.5, 2); line(x, [[13, 5], [13, 15]], 2.2, '#c08a35'); }],
    grenade: [16, 18, x => { solid(x, ovalPath(8, 10, 5.6, 6.6), '#4a5a2e', 1.4, 2); for (const y of [7.6, 11, 14]) line(x, [[3.6, y], [12.4, y]], 0.8, INK); line(x, [[8, 4], [8, 16]], 0.8, INK); solid(x, box(5.6, 1, 5, 4, 1), '#8c8674', 1.1, 1); }],
    flash: [44, 36, x => { glow(x, 14, 18, 18, 'rgba(255,196,84,.55)', 'rgba(255,196,84,0)'); paint(x, poly([[2, 18], [10, 13], [13, 4], [18, 12], [40, 18], [18, 24], [13, 32], [10, 23]]), '#f59a2c', 1.3, '#7a3310'); paint(x, poly([[7, 18], [14, 14], [29, 18], [14, 22]]), '#fff3c0', 0); }],
    medkit: [32, 34, x => { shadow(x, ovalPath(17, 29, 14, 4)); solid(x, box(3, 7, 26, 22, 3), '#ded4be', 1.6, 2.6); paint(x, box(11, 2.6, 10, 5, 2), null, 2); paint(x, P('M13.4 11h5.2v4.4h4.4v5.2h-4.4v4.4h-5.2v-4.4h-4.4v-5.2h4.4Z'), '#b3251e', 1.1); }],
    nadebox: [40, 36, x => { shadow(x, ovalPath(21, 32, 18, 4)); solid(x, box(2, 12, 36, 20, 2), '#59603a', 1.6, 2.6); line(x, [[2, 21], [38, 21]], 1, INK); for (const a of [10, 20, 30]) { solid(x, ovalPath(a, 9, 4.6, 5.6), '#465529', 1.3, 1.6); line(x, [[a - 4, 9], [a + 4, 9]], 0.7, INK); solid(x, box(a - 2, 1, 4, 3.4, 1), '#8c8674', 1, 1); } x.fillStyle = '#d6c48a'; x.fillRect(12, 24.6, 16, 2.6); }],
    rapid: [36, 34, x => { shadow(x, ovalPath(19, 30, 16, 4)); solid(x, box(3, 9, 30, 21, 2), '#4c5b6b', 1.6, 2.6); for (let a = 8; a < 31; a += 5) { paint(x, P(`M${a - 1.7} 20V6Q${a} 0 ${a + 1.7} 6V20Z`), '#c79a3e', 1); } solid(x, box(3, 17, 30, 13, 2), '#4c5b6b', 1.5, 2); for (const a of [11, 19]) paint(x, poly([[a, 20], [a + 7, 23.5], [a, 27]]), '#eed58c', 0.9); }],
    spread: [36, 34, x => { shadow(x, ovalPath(19, 30, 16, 4)); for (const [a, r] of [[10, -0.35], [18, 0], [26, 0.35]]) { x.save(); x.translate(a, 14); x.rotate(r); paint(x, P('M-3 7V-7Q0 -13 3 -7V7Z'), '#c79a3e', 1.1); paint(x, P('M-3 -6Q0 -13 3 -6Z'), '#8f4a2c', 0.9); x.restore(); } solid(x, box(3, 17, 30, 13, 2), '#8a4f2a', 1.6, 2.4); line(x, [[18, 28], [18, 19]], 1.8, '#f0dcaa'); line(x, [[18, 28], [10, 20]], 1.8, '#f0dcaa'); line(x, [[18, 28], [26, 20]], 1.8, '#f0dcaa'); }],
    heart: [28, 26, x => solid(x, P('M14 23C-2 13 3 2 9.6 3Q13 3.4 14 7Q15 3.4 18.4 3C25 2 30 13 14 23Z'), '#a92a22', 1.7, 2.8)],
    ember: [8, 8, x => { glow(x, 4, 4, 4, 'rgba(255,170,70,1)', 'rgba(255,90,20,0)'); }],
    clod: [12, 12, x => solid(x, blob(rng(2), 6, 6, 4.4, 3.6, 6, 0.3), '#7a6654', 1.2, 1.4)],
  };

  // ---------------------------------------------------------------- explosions: 9 frames in a square of 140, for a blast of 50
  const BOOM = 9;
  function boom(x, i) {
    const t = i / (BOOM - 1); x.translate(70, 70);
    const R = rng(40), star = (r, n, inner, seed) => { const q = rng(seed), pts = []; for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU + 0.2, m = (k % 2 ? inner : 1) * r * q.in(0.82, 1.14); pts.push([Math.cos(a) * m, Math.sin(a) * m]); } return poly(pts); };
    if (t < 0.62) {
      const g = Math.min(1, 0.42 + t * 1.5), a = 1 - Math.max(0, t - 0.4) * 2;
      x.globalAlpha = a; glow(x, 0, 0, 66 * g, 'rgba(255,140,40,.5)', 'rgba(255,90,20,0)');
      paint(x, star(58 * g, 11, 0.62, 3), '#b63a1a', 2.2); paint(x, star(45 * g, 10, 0.62, 4), '#e4702a', 1.4, '#7a2a10');
      paint(x, star(31 * g, 9, 0.64, 5), '#f6b545', 1, '#a84a18'); if (t < 0.45) paint(x, star(18 * g, 8, 0.7, 6), '#fff2c4', 0);
      x.globalAlpha = 1;
    }
    if (t > 0.2) {
      const k = (t - 0.2) / 0.8;
      for (let j = 0; j < 9; j++) {
        const a = j / 9 * TAU + R.in(-0.2, 0.2), r = 18 + k * 32 * R.in(0.8, 1.1), s = (10 + 13 * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.62)) * R.in(0.8, 1.15) * (1 - k * 0.35);
        x.globalAlpha = Math.min(1, (1 - k) * 1.5); solid(x, blob(R, Math.cos(a) * r, Math.sin(a) * r * 0.9 - k * 9, s, s * 0.9, 9, 0.12), R.pick(['#4d4541', '#5c534d', '#3f3835', '#6a5f56']), 1.6, 4);
      }
      x.globalAlpha = 1;
    }
  }
  function puff(x, seed) { const R = rng(seed); x.translate(32, 32); for (const [a, b, r] of [[-9, 5, 14], [10, 6, 13], [0, -7, 16]]) solid(x, blob(R, a, b, r, r * 0.9, 10, 0.1), '#8f8780', 0, 6, 0.28, 0.2); paint(x, blob(rng(seed + 9), 0, 0, 25, 22, 11, 0.12), null, 1.2, 'rgba(28,20,17,.4)'); }

  // ---------------------------------------------------------------- the wall of the stronghold, and its gate
  function bake(scene) {
    sheet(scene, 'tank', ['0', '1', '2', '3', 'wreck'], TANK.w, TANK.h, (x, n) => hull(x, +n || 0, n === 'wreck'));
    sheet(scene, 'turret', [...Array(TURRETS).keys()].flatMap(d => [`${d}/0`, `${d}/1`]), TURRET.w, TURRET.h, (x, n) => { const [d, f] = n.split('/').map(Number); turret(x, d, f); });
    sheet(scene, 'nest', ['back', 'front'], 82, 84, (x, n) => nest(x, n === 'front'));
    for (const [n, w, h, f] of [['rock', 64, 68, rock], ['bush', 56, 60, bush], ['tree', 84, 100, tree], ['car', 96, 66, car], ['crater', 120, 120, crater], ['debris', 68, 68, debris], ['puff', 64, 64, puff]])
      sheet(scene, n, ['0', '1', '2'], w, h, (x, i) => f(x, 31 + i * 17));
    image(scene, 'barrel', 36, 48, barrel);
    for (const [n, [w, h, f]] of Object.entries(shot)) image(scene, n, w, h, f);
    sheet(scene, 'boom', [...Array(BOOM).keys()].map(String), 140, 140, (x, n, i) => boom(x, i));
  }
  const draw = name => x => shot[name][2](x);
  return { TANK, TURRET, RISE, BOOM, BAGS, bag, bake, facing: a => Brush.facing(a, TURRETS), house, sandbags, stoneWall, draw };
})();
