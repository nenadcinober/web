'use strict';

// The map in its four seasons: the ground, painted once a season onto one canvas, and what stands on
// it, painted into one sheet a season and put up as images, so that people can walk behind a tree.
// All sizes are in units of the map; the drawing has random numbers of its own, never Math.random().

const Scenery = (() => {
  const { INK, TAU, rng, pick, shade, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb } = Brush;
  const WINTER = 3;

  const LOOK = [
    { grass: ['#8fd04e', '#7cc244'], deep: '#5fa838', light: '#b4e46c', blade: ['#4c9430', '#5fa838', '#c4ec7c'], dirt: ['#d8a468', '#c48c50'], rut: '#a87040', rim: '#7a4a2a',
      crown: ['#2f7030', '#4c9a38', '#74bc48', '#a4dc64', '#d0f090'], flowers: ['#fff6e4', '#f8d83a', '#f08ab0', '#8a9af0'], every: 0.85 },
    { grass: ['#9cc840', '#88b838'], deep: '#6a9a2c', light: '#c4dc5c', blade: ['#547f24', '#6a9a2c', '#d8e878'], dirt: ['#e4b470', '#d09a54'], rut: '#b47c44', rim: '#80502c',
      crown: ['#235428', '#357a30', '#56a03c', '#86c850', '#bce474'], flowers: ['#e63a30', '#fff6e4', '#f6c42c', '#5a7ae0'], every: 0.6 },
    { grass: ['#c4bc50', '#acaa40'], deep: '#84882e', light: '#e4d474', blade: ['#76782a', '#968c34', '#ece08c'], dirt: ['#b8804c', '#a06c3c'], rut: '#7e5230', rim: '#5c3820',
      crown: ['#8a3018', '#c04a1c', '#e0761e', '#f4a42c', '#fcd05a'], flowers: ['#b888d8', '#f0f0e0'], every: 0.12 },
    { grass: ['#f2f7fd', '#e2ecf8'], deep: '#c8d8ec', light: '#ffffff', blade: ['#a8bcd8', '#bccce4', '#ffffff'], dirt: ['#c8b0a0', '#b09888'], rut: '#8c766c', rim: '#6c5c60',
      crown: null, flowers: [], every: 0 },
  ];

  // ================================================================================ what stands on the map
  // Every one stands on (0, 0).
  const shadow = (x, r) => oval(x, 2, 0, r, r * 0.28, 'rgba(40,24,50,0.26)', 0);
  function bare(x, h, w, R) {
    // a winter tree: a few forks, snow lying on them
    limb(x, [[0, 0], [0, -h * 0.5]], [5, 3.6], '#7a5a48', 1.2);
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1, y = -h * (0.36 + i * 0.075), l = w * (1 - i * 0.09), e = [s * l, y - h * 0.2 - R() * 4], m = [s * l * 0.5, y - h * 0.1];
      limb(x, [[0, y], m, e], [2.6, 2, 1], '#7a5a48', 0.9);
      line(x, [m, [e[0], e[1] - 0.6]], 2, '#fff');
      if (i % 3 === 0) limb(x, [m, [m[0] + s * 1, m[1] - 8]], [1.6, 0.8], '#7a5a48', 0.8);
    }
    limb(x, [[0, -h * 0.5], [1, -h * 0.94]], [3, 1], '#7a5a48', 0.9);
    solid(x, P('M-8 1Q-6 -4 0 -4Q7 -4 9 1Z'), '#fff', 0.9, 1);
  }
  function tree(x, s, v) {
    const R = rng(20 + v), C = LOOK[s].crown;
    shadow(x, 16);
    if (!C) { bare(x, 44, 15, R); return; }
    limb(x, [[0, 0], [0, -20]], [6.4, 5], '#8a5a36', 1.3); limb(x, [[0, -14], [8, -24]], [3.4, 2.4], '#8a5a36', 1.1);
    const parts = [[[-8, -27, 9.5, 8.5], [8, -28, 10, 9], [0, -37, 11, 9.5], [0, -26, 10, 7]], [[-7, -26, 9, 8], [7, -25, 9, 7.6], [-1, -36, 9.6, 10], [2, -44, 6.4, 6]], [[-10, -25, 8.5, 7.4], [10, -26, 9, 8], [-4, -34, 10, 8], [6, -36, 9, 7.6]]][v];
    Motifs.crown(x, parts, 120, 2.9, R, C, 1.5);
    if (s === 2) for (let i = 0; i < 5; i++) leaf(x, -12 + i * 6, -1 - R() * 2, 4, 1.4, R() * 3, C[2 + i % 3], 0.6);
  }
  function fruit(x, s, v) {
    const R = rng(40 + v), C = LOOK[s].crown;
    shadow(x, 14);
    if (!C) { bare(x, 36, 14, R); return; }
    limb(x, [[0, 0], [-1, -16]], [5.4, 4.4], '#8a5a36', 1.3); limb(x, [[-1, -12], [-8, -22]], [3, 2], '#8a5a36', 1); limb(x, [[-1, -12], [8, -22]], [3, 2], '#8a5a36', 1);
    const parts = [[-8, -23, 8.6, 7.6], [8, -23, 8.8, 7.8], [0, -31, 10.5, 8.6], [0, -23, 9, 7]];
    Motifs.crown(x, parts, 100, 2.8, R, C, 1.5);
    const n = s === 0 ? 16 : 11;
    for (let i = 0; i < n; i++) {
      const [a, b, rx, ry] = parts[i % 4], t = R() * TAU, d = Math.sqrt(R()) * 0.84, q = [a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry];
      if (s === 0) flower(x, q[0], q[1], 2.9, v ? '#fff6f2' : '#ffb4cc', '#f6c42c');
      else if (s === 1 || i < 5) solid(x, ovalPath(q[0], q[1], 2.4, 2.5), v ? '#f2b62a' : '#ea3428', 0.9, 0.8);
    }
  }
  function poplar(x, s, v) {
    const R = rng(60 + v), C = LOOK[s].crown;
    shadow(x, 9);
    if (!C) { bare(x, 56, 7, R); return; }
    limb(x, [[0, 0], [0, -12]], [4.4, 3.8], '#8a5a36', 1.2);
    const h = v ? 1.12 : 1;
    Motifs.crown(x, [[0, -17 * h, 7.6, 8], [0, -28 * h, 8.2, 10], [0, -39 * h, 6.6, 9.4], [0, -48 * h, 4.2, 7.6]], 110, 2.6, R, C, 1.5);
  }
  function stog(x, s) {
    shadow(x, 16);
    limb(x, [[0, -28], [0, -38]], [2.6, 2], '#8a5a34', 1.1);
    const p = P('M-15 0Q-18 -19 -6 -30Q0 -33.6 6 -30Q18 -19 15 0Z'), R = rng(3);
    solid(x, p, grad(x, -14, -30, 14, 0, '#ffe38a', '#ecbc48', '#c08a28'), 1.5, 2.6);
    x.save(); x.clip(p); for (let i = 0; i < 60; i++) { const a = R() * 32 - 16, b = -R() * 33; line(x, [[a, b], [a * 1.12, b + 5]], 0.8, ['#a8741e', '#fff0b4', '#d49c34'][i % 3]); } x.restore();
    if (s === WINTER) solid(x, P('M-12 -19Q-9 -28 -5 -31Q0 -36 6 -31Q10 -27 12 -19Q8 -22 5 -18Q1 -23 -3 -18Q-7 -22 -12 -19Z'), '#fff', 1.2, 1.6, 0.16);
  }
  function sunflower(x, s) {
    shadow(x, 13);
    for (const [a, h, k] of [[-9, 25, 0], [9, 23, 1], [0, 33, 2]]) {
      const dry = s >= 2, stem = dry ? '#a88a4c' : '#4a9a38', y = s === 0 ? -h * 0.62 : -h;
      curve(x, `M${a} 0Q${a - 2} ${y / 2} ${a} ${y}`, 3.6, INK); curve(x, `M${a} 0Q${a - 2} ${y / 2} ${a} ${y}`, 1.9, stem);
      if (s !== WINTER) for (const q of [-2.7, -0.4]) leaf(x, a - 1, y * 0.45, 8, 2.8, q, dry ? '#b89a54' : '#6cbc48', 0.8);
      if (s === 0) { solid(x, ovalPath(a, y, 3.4, 3.8), '#b8e868', 1, 1); continue; }
      if (s === 1) for (let i = 0; i < 11; i++) paint(x, ovalPath(a + Math.cos(i / 11 * TAU) * 5.6, y + Math.sin(i / 11 * TAU) * 5.6, 3, 1.9, i / 11 * TAU), (i + k) % 2 ? '#ffe04a' : '#ffc02a', 0.5);
      if (s === 2) for (let i = 0; i < 8; i++) leaf(x, a, y + 1, 5.6, 1.6, i / 8 * TAU, '#c88a28', 0.6);
      solid(x, ovalPath(a, y, 3.8, 3.8), '#7a4420', 1, 1);
      if (s === WINTER) solid(x, P(`M${a - 4.4} ${y - 1}Q${a} ${y - 7} ${a + 4.4} ${y - 1}Q${a} ${y - 3} ${a - 4.4} ${y - 1}Z`), '#fff', 0.8, 0.6);
    }
  }
  function well(x, s) {
    shadow(x, 15);
    limb(x, [[12, 0], [12, -26]], [3.4, 2.8], '#8a5a34', 1.2); limb(x, [[-12, -39], [12, -26], [21, -20]], [2, 2.8, 3.4], '#a8703c', 1.1); solid(x, boxPath(18, -21, 6, 5, 1), '#8a8a98', 1, 0.8);
    line(x, [[-12, -38], [-6, -15]], 1.2, INK);
    solid(x, P('M-12 -12L-10 0H8L10 -12Z'), '#b0b0bc', 1.4, 2, 0.28, 0.4);
    for (const [a, b] of [[-8, -8], [0, -9], [5, -4], [-4, -3]]) solid(x, boxPath(a - 2.6, b - 1.6, 5.2, 3, 1), '#c8c8d2', 0.7, 0.6);
    solid(x, ovalPath(-1, -12, 11, 3.2), '#8a8a9c', 1.3, 0.8); oval(x, -1, -12, 8, 1.9, s === WINTER ? '#cfe6f6' : '#3a72cc', 0.8);
    solid(x, P('M-9.4 -20H-2.8L-3.6 -13H-8.6Z'), '#c88a4c', 1, 1); line(x, [[-9, -18], [-3, -18]], 0.9, '#5a3a24');
    if (s === WINTER) { line(x, [[-11, -40], [12, -27.6]], 2, '#fff'); solid(x, P('M-12 -12.6Q-10 -16 -6 -14.6L-9 -11Z'), '#fff', 0.7, 0.4); }
  }
  function house(x, s, v, big) {
    // the gable to the street, the long side behind it; corn and paprika under the eaves
    const wall = ['#fdf6e4', '#ffe9a8', '#d8ecf4', '#f8d8c4'][v], plinth = ['#5a86c0', '#c4503a', '#4a8a5a', '#8a6038'][v], shut = ['#2f8a5a', '#3a6ab8', '#c8402c', '#2f7a4a'][v], R = rng(80 + v);
    x.save(); if (big) x.scale(1.3, 1.3);
    oval(x, 2, 0, 27, 5, 'rgba(40,24,50,0.26)', 0);
    solid(x, boxPath(11, -39, 5, 10, 0.8), '#d8b89a', 1.1, 1);
    solid(x, boxPath(-2, -18, 24, 18, 0.6), shade(wall, 0.94), 1.4, 1.6, 0.18); solid(x, boxPath(-22, -18, 20, 18, 0.6), wall, 1.4, 1.6, 0.16);
    solid(x, boxPath(-22, -4, 20, 4, 0), plinth, 1, 0.8); solid(x, boxPath(-2, -4, 24, 4, 0), plinth, 1, 0.8);
    const window = a => {
      for (const q of [-3.6, 6]) solid(x, boxPath(a + q, -14.6, 3, 8.4, 0.4), shut, 0.8, 0.5);
      paint(x, boxPath(a - 0.6, -14.6, 6.6, 8.4), s === WINTER ? '#ffd860' : '#a8dcf4', 1); line(x, [[a + 2.7, -14.6], [a + 2.7, -6.2]], 1, INK); line(x, [[a - 0.6, -10.6], [a + 6, -10.6]], 0.8, INK);
      if (s < 2) for (let i = 0; i < 3; i++) oval(x, a + 0.2 + i * 2.6, -5.6, 1.5, 1.4, i % 2 ? '#ffd23a' : '#e63a30', 0.6);
      else if (s === WINTER) line(x, [[a - 0.8, -5.8], [a + 6.2, -5.8]], 1.6, '#fff');
    };
    window(-14.6); window(12);
    solid(x, P('M1 0V-11Q4 -14 7 -11V0Z'), '#8a5230', 1, 0.8); oval(x, 5.6, -5.4, 0.7, 0.7, '#f6d23c', 0);
    const roof = polyPath([[-11, -37], [16, -37], [26, -16], [1, -16]]);
    Motifs.tiles(x, roof, -12, -37, 28, -16, 5.4, R, v === 3 ? ['#b8863c', '#c89848', '#a87830', '#d8a858'] : undefined);
    const gable = polyPath([[-25, -16], [-11.4, -38], [2, -16]]);
    solid(x, gable, grad(x, 0, -38, 0, -16, '#cc9050', '#a0662f'), 1.4, 2);
    x.save(); x.clip(gable); for (let i = 0; i < 7; i++) line(x, [[-11.4, -30], [-27 + i * 5, -15]], 0.8, 'rgba(70,34,12,0.6)'); x.restore();
    for (const [w, c] of [[4, INK], [2, '#f0c074']]) line(x, [[-25.6, -15.4], [-11.4, -38.6], [2.6, -15.4]], w, c);
    solid(x, ovalPath(-11.4, -24, 3.6, 3.6), '#f6d23c', 0.9, 0.8); flower(x, -11.4, -24, 2.6, '#e63a30', '#fff0b0');
    for (let i = 0; i < 4; i++) solid(x, ovalPath(9 + i * 2.6, -14.4, 1.2, 2.6), i % 2 ? '#f6b42a' : '#e03a20', 0.6, 0.4);
    if (s === WINTER) {
      solid(x, P('M-11 -39.6H16.6L25.6 -18Q22 -15 19 -18.6Q15 -14.6 11 -18.4Q7 -15 2.6 -18Z'), '#fff', 1.2, 1.8, 0.14);
      for (const [w, c] of [[4.6, INK], [2.8, '#fff']]) line(x, [[-25, -17.6], [-11.4, -40], [2, -17.6]], w, c);
      solid(x, P('M10 -39Q13.4 -43 17 -39Z'), '#fff', 0.9, 0.6);
    }
    if (big) { // Dudek's own house has his name over the door and a gingerbread heart
      solid(x, boxPath(-6, -31, 28, 8.4, 1.6), '#fff3d2', 1.1, 0.8); x.font = '5.4px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b8222a'; x.fillText('DUDEK', 8, -26.6);
    }
    x.restore();
  }
  function church(x, s) {
    const R = rng(90), arch = (a, b, w, h, c) => paint(x, Motifs.archPath(a - w / 2, b, w, h), c, 1);
    oval(x, 2, 0, 25, 5, 'rgba(40,24,50,0.26)', 0);
    solid(x, boxPath(-4, -24, 26, 24, 0.6), '#fae6a8', 1.4, 1.8, 0.2);
    for (const a of [7, 16]) arch(a, -7, 5, 11, s === WINTER ? '#ffd860' : '#3a72cc');
    const roof = polyPath([[0, -40], [18, -40], [25, -22], [-4, -22]]); Motifs.tiles(x, roof, -5, -40, 27, -22, 5.4, R);
    if (s === WINTER) solid(x, P('M0 -42H18L25 -24Q20 -21 16 -25Q11 -20 7 -24Q2 -21 -4 -24Z'), '#fff', 1.2, 1.8, 0.14);
    solid(x, boxPath(-20, -54, 17, 54, 0.6), '#fff3d8', 1.4, 2, 0.2); for (const b of [-36, -4]) solid(x, boxPath(-21.4, b, 19.8, 3.4, 0.6), '#eacb90', 1, 0.6);
    arch(-11.5, -4, 8, 14, '#8a4a26'); arch(-11.5, -38.6, 8, 12, '#3a3050'); solid(x, P('M-14.6 -40Q-13.6 -47 -11.5 -47Q-9.4 -47 -8.4 -40Z'), '#f6c42c', 0.8, 0.6);
    oval(x, -11.5, -27, 4.4, 4.4, '#fffdf4', 1.1); line(x, [[-11.5, -30], [-11.5, -27], [-9.4, -26]], 0.9, INK);
    solid(x, P('M-22 -54C-26 -64 -15 -65 -12.6 -73H-10.4C-8 -65 3 -64 -1 -54Z'), s === WINTER ? '#fff' : grad(x, -23, 0, 0, 0, '#7ad0a4', '#3f9a78', '#1f6456'), 1.4, 2);
    for (const [w, c] of [[3.6, INK], [1.8, '#ffce38']]) { line(x, [[-11.5, -73], [-11.5, -83]], w, c); line(x, [[-15, -79], [-8, -79]], w, c); }
  }
  function cross(x, s) {
    shadow(x, 9); Motifs.cross(x, 0, 0, 0.4);
    if (s === WINTER) for (const k of [-1, 1]) line(x, [[k * 9.6, -34], [0, -43]], 2.2, '#fff');
  }
  function sign(x, s, text) {
    const w = text.length * 5.1 + 13; shadow(x, 8);
    limb(x, [[0, 0], [0, -31]], [3.4, 3], '#8a5a34', 1.2);
    solid(x, P(`M${-w / 2} -34H${w / 2 - 5}L${w / 2 + 2} -27.6L${w / 2 - 5} -21H${-w / 2}Z`), '#ffe9b0', 1.3, 1.2);
    x.font = '7.4px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b8222a'; x.fillText(text, -2, -27.2);
    if (s === WINTER) line(x, [[-w / 2 + 1, -34.6], [w / 2 - 5, -34.6]], 2.4, '#fff');
  }

  // name of the picture -> painter. The sheet's frames are BW x BH with the foot at (BW / 2, BY).
  const BW = 92, BH = 100, BY = 90;
  const THINGS = {
    tree0: (x, s) => tree(x, s, 0), tree1: (x, s) => tree(x, s, 1), tree2: (x, s) => tree(x, s, 2), fruit0: (x, s) => fruit(x, s, 0), fruit1: (x, s) => fruit(x, s, 1),
    poplar0: (x, s) => poplar(x, s, 0), poplar1: (x, s) => poplar(x, s, 1), stog0: stog, sunflower0: sunflower, well0: well, cross0: cross, church0: church,
    house0: (x, s) => house(x, s, 0), house1: (x, s) => house(x, s, 1), house2: (x, s) => house(x, s, 2), house3: (x, s) => house(x, s, 3), home: (x, s) => house(x, s, 0, true),
    ZAGREB: (x, s) => sign(x, s, 'ZAGREB'), KOPRIVNICA: (x, s) => sign(x, s, 'KOPRIVNICA'),
  };
  const VARIANTS = { tree: 3, fruit: 2, poplar: 2, house: 4 };
  const NAMES = Object.keys(THINGS), sheetKey = s => 'okolina/' + s;
  function thing(x, name, s) { x.save(); x.translate(BW / 2, BY); THINGS[name](x, s); x.restore(); }
  function ready(scene, s) { if (!scene.textures.exists(sheetKey(s))) Brush.sheet(scene, sheetKey(s), NAMES, BW, BH, RES, (x, name) => thing(x, name, s)); }

  // everything that stands on a map: [picture, x, y of its foot]
  function standing(map) {
    const list = map.decor.filter(d => d.kind !== 'pond').map(d => [d.kind + Math.floor(d.v * (VARIANTS[d.kind] || 1)), d.tx * TILE + TILE / 2, d.ty * TILE + TILE - 5]);
    for (const s of map.signs) list.push([s.text, Math.min(map.W * TILE - 36, Math.max(26 + s.text.length * 1.4, s.tx * TILE + TILE / 2)), s.ty * TILE + TILE - 5]);
    list.push(['home', map.goal[0] * TILE + 8, map.goal[1] * TILE + 30]);
    return list;
  }

  // ================================================================================ the ground
  // Strips of land between the tracks. They are only painted, one may build on them; the map itself
  // brings a few and the rest are laid out here, clear of everything that stands about.
  function fieldsOf(map) {
    const taken = new Set(map.pathSet), list = [], R = rng(map.seed + 5);
    const free = f => { for (let a = f.x; a < f.x + f.w; a++) for (let b = f.y; b < f.y + f.h; b++) if (a < 0 || b < 0 || a >= map.W || b >= map.H || taken.has(tkey(a, b))) return false; return true; };
    const add = f => { if (!free(f)) return; for (let a = f.x; a < f.x + f.w; a++) for (let b = f.y; b < f.y + f.h; b++) taken.add(tkey(a, b)); list.push(f); };
    for (const d of map.decor) for (let a = 0; a < d.w; a++) for (let b = 0; b < d.h; b++) taken.add(tkey(d.tx + a, d.ty + b));
    for (const d of map.signs) taken.add(tkey(d.tx, d.ty));
    for (let b = -1; b <= 1; b++) taken.add(tkey(map.goal[0], map.goal[1] + b));
    map.fields.forEach(add);
    for (let i = 0; i < map.W * map.H / 9; i++) add({ x: Math.floor(R() * map.W), y: Math.floor(R() * map.H), w: 2 + Math.floor(R() * 3), h: 1 + Math.floor(R() * 3), v: R() });
    return list;
  }
  function crop(x, f, s) {
    const a = f.x * TILE + 5, b = f.y * TILE + 5, w = f.w * TILE - 10, h = f.h * TILE - 10, R = rng(Math.floor(f.v * 1e6)), kind = Math.floor(f.v * 3), p = boxPath(a, b, w, h, 7);
    const soil = [['#7cb844', '#b07a48', '#a8703f'], ['#f0cc58', '#9a7a3a', '#a87a40'], ['#d8b468', '#a07040', '#946038'], ['#f6faff', '#eef4fc', '#f6faff']][s][kind];
    if (s === WINTER) paint(x, p, soil, 1.2, '#b4c6e0'); else solid(x, p, soil, 1.6, 2.4, 0.18, 0.22);
    x.save(); x.clip(p);
    const dark = s === WINTER ? 'rgba(130,150,190,0.35)' : 'rgba(80,40,16,0.3)';
    for (let q = 8; q < h; q += 9) {
      curve(x, `M${a} ${b + q}q${w / 4} ${R() * 3 - 1.5} ${w / 2} 0t${w / 2} 0`, 2.4, dark);
      for (let c = 5; c < w; c += s === 1 && kind === 0 ? 4 : 10) {
        const u = a + c + R() * 2, v = b + q + R() * 1.6;
        if (s === 0) { const l = kind ? 5 : 8; leaf(x, u, v, l, 1.9, -2.2, '#8ad850', 0.5); leaf(x, u, v, l, 1.9, -0.9, '#b8ec70', 0.5); }
        else if (s === 1 && kind === 0) { line(x, [[u, v], [u + 1, v - 7]], 1.1, '#c8901c'); oval(x, u + 1.2, v - 7.6, 1.2, 2.6, '#ffe07a', 0.5, 'rgba(120,70,10,0.8)'); }
        else if (s === 1 && kind === 1) { line(x, [[u, v], [u, v - 9]], 1.6, '#3c8a30'); for (const r of [-2.5, -0.6, -1.9]) leaf(x, u, v - 4, 7, 1.6, r, '#5cac3e', 0.5); if (c % 20 < 10) oval(x, u + 1.6, v - 6, 1.3, 2.6, '#ffd048', 0.6); }
        else if (s === 1) { solid(x, ovalPath(u, v - 2, 4, 3.4), '#7cc06a', 0.8, 0.8); curve(x, `M${u - 2} ${v - 2}q2 -3 4 0`, 0.7, '#e0f4c0'); }
        else if (s === 2 && kind === 0) line(x, [[u, v], [u + 0.8, v - 4]], 1.2, '#a87c30');
        else if (s === 2 && R() < 0.42) { solid(x, ovalPath(u, v - 2, 4.4, 3.5), '#f0821e', 0.9, 1); line(x, [[u, v - 5.4], [u, v + 1]], 0.6, 'rgba(120,40,0,0.5)'); line(x, [[u, v - 5], [u + 1.4, v - 7.4]], 1.4, '#4c8a34'); }
      }
    }
    x.restore();
  }
  function pond(x, d, s) {
    const a = d.tx * TILE + TILE, b = d.ty * TILE + TILE, ice = s === WINTER, p = P(`M${a - 35} ${b + 2}Q${a - 36} ${b - 22} ${a - 8} ${b - 25}Q${a + 32} ${b - 29} ${a + 35} ${b - 2}Q${a + 36} ${b + 22} ${a + 4} ${b + 25}Q${a - 32} ${b + 27} ${a - 35} ${b + 2}Z`);
    x.lineWidth = 7; x.strokeStyle = LOOK[s].dirt[1]; x.stroke(p);
    solid(x, p, ice ? '#cfe8f8' : grad(x, 0, b - 26, 0, b + 26, '#2f7ac8', '#5ab8e8'), 1.8, 3, 0.2, 0.3);
    if (ice) for (const [u, v] of [[-14, -6], [6, 8], [14, -10]]) curve(x, `M${a + u - 9} ${b + v}l8 3l5 -5`, 1.1, '#fff');
    else {
      for (const [u, v, l] of [[-22, -8, 12], [-4, -15, 16], [2, 12, 15], [-20, 9, 9]]) curve(x, `M${a + u} ${b + v}q${l / 4} -3 ${l / 2} 0t${l / 2} 0`, 1.4, 'rgba(255,255,255,0.65)');
      for (const [u, v] of [[-22, 14], [-12, 18]]) { oval(x, a + u, b + v, 5, 3, '#4c9a38', 0.9); if (s < 2) flower(x, a + u + 1, b + v - 1.6, 3, '#ffd0e0'); }
      for (const [u, v, q] of [[4, -3, 1], [-9, 3, -1]]) { solid(x, P(`M${a + u - 7 * q} ${b + v - 2}Q${a + u} ${b + v + 6} ${a + u + 7 * q} ${b + v - 2}Q${a + u} ${b + v - 5} ${a + u - 7 * q} ${b + v - 2}Z`), '#fff', 1, 0.8); limb(x, [[a + u + 5 * q, b + v - 2], [a + u + 6 * q, b + v - 7]], [2.6, 2.6], '#2f8a5a', 0.8); solid(x, P(`M${a + u + 7 * q} ${b + v - 8}l${4 * q} 1.4l${-4 * q} 1Z`), '#f28a1c', 0.6, 0.3); }
    }
    for (let i = 0; i < 7; i++) { const u = a + 22 + (i * 5) % 14, v = b + 9 + (i % 3) * 3, h = 14 + (i % 4) * 2.6; line(x, [[u, v], [u + 1, v - h]], 1.8, s >= 2 ? '#b89a5c' : '#3c8a30'); if (i % 2) oval(x, u + 1, v - h, 1.7, 3.8, '#7a4422', 0.8); }
  }

  // Paints the ground of a map onto x, one unit of the map to one unit of x. It takes a while on the
  // big map, so it yields between strokes for whoever wants to spread it over many frames.
  function* ground(x, map, s) {
    const L = LOOK[s], w = map.W * TILE, h = map.H * TILE, n = map.W * map.H, R = rng(map.seed + 77 + s), fields = fieldsOf(map);
    x.fillStyle = grad(x, 0, 0, w * 0.3, h, L.grass[0], L.grass[1], L.grass[0]); x.fillRect(0, 0, w, h);
    for (let i = 0; i < n * 0.55; i++) {
      const a = R() * w, b = R() * h, r = 22 + R() * 46;
      x.globalAlpha = 0.1 + R() * 0.16; oval(x, a, b, r, r * 0.45, i % 2 ? L.light : L.deep, 0);
      if (i % 40 === 0) yield;
    }
    x.globalAlpha = 1;
    for (const f of fields) { crop(x, f, s); yield; }
    // the tracks: grass worn away, a rim, the dirt and what the wheels have left in it
    const tracks = map.routes.map(r => r.points);
    const run = (lw, c) => { for (const pts of tracks) { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y))); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); } };
    run(41, s === WINTER ? 'rgba(150,170,205,0.55)' : 'rgba(60,70,20,0.32)'); run(36, INK); run(33.4, L.rim); run(30.5, L.dirt[1]); run(25, L.dirt[0]); run(16, L.rut); run(10.5, L.dirt[0]);
    yield;
    const tiles = map.track.concat(map.side || []);
    for (const [tx, ty] of tiles) {
      const a = tx * TILE + TILE / 2, b = ty * TILE + TILE / 2, off = k => (R() - 0.5) * k;
      for (let k = 0; k < 5; k++) { const q = 1.4 + R() * 1.8; solid(x, ovalPath(a + off(25), b + off(25), q * 1.3, q), pick(R, ['#e8dcc8', '#b8a898', '#d8c4a4']), 0.7, 0.6); }
      for (let k = 0; k < 4; k++) curve(x, `M${a + off(26)} ${b + off(26)}q3 ${off(2)} 6 0`, 0.9, 'rgba(110,60,24,0.35)');
      if (R() < 0.12) { const u = a + off(10), v = b + off(10); oval(x, u, v, 7, 3.4, s === WINTER ? '#dceefa' : '#8ab8d8', 1, L.rut); curve(x, `M${u - 3} ${v - 0.6}q3 -1.6 5 0`, 0.9, '#fff'); }
      if (s === WINTER) for (let k = 0; k < 2; k++) oval(x, a + off(28), b + off(28), 4 + R() * 4, 2 + R() * 2, 'rgba(255,255,255,0.8)', 0);
      // tufts leaning over the edge
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const out = [tx + dx, ty + dy]; if (map.pathSet.has(tkey(...out))) continue;
        for (let k = 0; k < 5; k++) { const t = (k + R()) * 8 - 20, u = a + dx * 17.5 + (dx ? 0 : t), v = b + dy * 17.5 + (dy ? 0 : t) + 2; for (const q of [-2.1, -1.55, -1]) leaf(x, u, v, 4.4 + R() * 3, 1.3, q, pick(R, [L.deep, L.light, L.grass[0]]), 0.5); }
      }
      yield;
    }
    // blades and flowers
    const onTrack = (a, b) => map.pathSet.has(tkey(Math.floor(a / TILE), Math.floor(b / TILE)));
    const inField = (a, b) => fields.some(f => a > f.x * TILE && a < (f.x + f.w) * TILE && b > f.y * TILE && b < (f.y + f.h) * TILE);
    for (let i = 0; i < n * 7; i++) {
      const a = R() * w, b = R() * h, l = 3 + R() * 3, c = L.blade[i % 3];
      if (i % 60 === 0) yield;
      if (onTrack(a, b) || inField(a, b)) continue;
      curve(x, `M${a - 1.6} ${b}q0 ${-l * 0.6} -1.4 ${-l}M${a} ${b}v${-l * 1.2}M${a + 1.6} ${b}q0 ${-l * 0.6} 1.6 ${-l}`, 1, c);
    }
    for (let i = 0; i < n * L.every; i++) {
      // in little clumps
      const a = R() * w, b = R() * h, c = pick(R, L.flowers);
      if (i % 20 === 0) yield;
      if (onTrack(a, b) || inField(a, b)) continue;
      for (let k = 0, m = 1 + Math.floor(R() * 3); k < m; k++) { const u = a + k * 6 - 4 + R() * 3, v = b + R() * 7; line(x, [[u, v], [u, v + 4]], 1, L.blade[0]); flower(x, u, v, 2.7, c, c === '#f8d83a' || c === '#f6c42c' ? '#c8601c' : '#f6c42c'); }
    }
    if (s === 2) for (let i = 0; i < n * 0.5; i++) leaf(x, R() * w, R() * h, 4.6, 1.6, R() * TAU, pick(R, L.crown.slice(1)), 0.6);
    if (s === WINTER) for (let i = 0; i < n * 0.6; i++) { const a = R() * w, b = R() * h; if (onTrack(a, b)) continue; const r = 7 + R() * 10; paint(x, P(`M${a - r} ${b}Q${a - r * 0.3} ${b - r * 0.5} ${a} ${b - r * 0.3}Q${a + r * 0.6} ${b - r * 0.5} ${a + r} ${b}Z`), '#fff', 0); curve(x, `M${a - r} ${b}Q${a} ${b + 1.6} ${a + r} ${b}`, 1.1, 'rgba(140,165,205,0.6)'); }
    yield;
    for (const d of map.decor) if (d.kind === 'pond') { pond(x, d, s); yield; }
  }

  // ---- the painted map as textures: 'karta/<season>', and 'mapica', the little one in the corner ----------------
  // Canvas pixels to the unit; 4096 is as wide as every device can show.
  const fine = map => Math.min(2.4, K * 1.6, 4096 / (Math.max(map.W, map.H) * TILE));
  // the season after this one, painted a little at a time while the game goes on
  class Season {
    constructor(scene, map, s) {
      this.scene = scene; this.map = map; this.s = s; this.done = false;
      const px = fine(map), c = this.canvas = document.createElement('canvas');
      c.width = Math.floor(map.W * TILE * px); c.height = Math.floor(map.H * TILE * px);
      const x = c.getContext('2d', { willReadFrequently: true }); x.scale(px, px); x.lineCap = x.lineJoin = 'round';
      this.job = ground(x, map, s);
    }
    // paints for ms milliseconds at most
    work(ms) {
      const end = performance.now() + ms;
      while (!this.done && performance.now() < end) this.done = this.job.next().done;
      if (this.done) ready(this.scene, this.s);
    }
    // hands the finished picture over: the texture's key
    finish() {
      this.work(Infinity);
      const T = this.scene.textures, key = 'karta/' + this.s, c = this.canvas;
      Brush.register(this.scene, key, c);
      const small = document.createElement('canvas'), k = 512 / c.width; small.width = 512; small.height = Math.round(c.height * k);
      const x = small.getContext('2d'), q = small.width / (this.map.W * TILE); x.drawImage(c, 0, 0, small.width, small.height);
      const src = T.get(sheetKey(this.s));
      for (const [name, a, b] of standing(this.map)) { const f = src.get(name); x.drawImage(src.getSourceImage(), f.cutX, f.cutY, f.cutWidth, f.cutHeight, (a - BW / 2) * q, (b - BY) * q, BW * q, BH * q); }
      return { key, small };
    }
  }

  function drop(scene) { for (let s = 0; s < 4; s++) if (scene.textures.exists('karta/' + s)) scene.textures.remove('karta/' + s); }

  return { drop, standing, Season, sheetKey, BH, BY };
})();
