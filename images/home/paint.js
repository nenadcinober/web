'use strict';

// The pictures of the home page, painted with the brushes, buildings and people of Dupli Zmaj II.
// Each entry of PICTURES is [width, height, canvas pixels to a unit, painter]; the page only shows
// the finished .webp files, never this script.

const PICTURES = (() => {
  const { INK, TAU, rng, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, letter, panel, canvas } = Brush;
  const M = Motifs, GOLD = '#ffd84a', CREAM = '#fff6dc';
  const at = (x, a, b, s, draw) => { x.save(); x.translate(a, b); x.scale(s, s); draw(); x.restore(); };

  // ---- the village along the Drava; the sky's middle is left free for the title ----

  const G = 222;                               // where the houses stand
  function village(x, W, H) {
    const R = rng(11);
    x.fillStyle = grad(x, 0, 0, 0, 170, '#3f9ce0', '#8fd0f0', '#fbeec4'); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const a = R() * W, b = R() * 130; line(x, [[a, b], [a + 30 + R() * 70, b + R() * 3]], 1.6, `rgba(255,255,255,${0.05 + R() * 0.1})`); }
    const far = M.ridge(128, [[12, 210], [6, 83]]), hill = M.ridge(152, [[13, 260], [5, 97]], 2), low = M.ridge(182, [[7, 190], [3, 71]], 4);
    M.woods(x, far, W, H, '#7fb0c8', '#a8d0c0', 'rgba(50,80,110,0.7)', R);
    M.patchwork(x, hill, W, H, ['#a8cc58', '#f0cc58', '#7cb84a', '#d89a4c', '#c4dc70', '#5ca446'], R, 7);
    for (const a of [250, 760, 1010, 1240, 1690, 1990, 2430, 2890]) M.cottage(x, a, hill(a) + 9, 0.75);
    M.chapel(x, 2560, hill(2560) + 8, 0.7);
    M.patchwork(x, low, W, H, ['#6cb046', '#96c850', '#e8bc4c', '#58a040'], R, 8);
    for (const [a, h] of [[60, 118], [98, 96], [560, 120], [600, 98], [930, 92], [1100, 80], [2010, 108], [2046, 88], [2300, 122], [2700, 100], [2742, 124], [3120, 112]]) M.poplar(x, a, G + 2, h, R);
    x.fillStyle = grad(x, 0, G - 10, 0, G + 34, '#7cc04a', '#4e9a38'); x.fill(P(`M0 ${G - 4}Q${W / 4} ${G - 12} ${W / 2} ${G - 4}T${W} ${G - 6}V${H}H0Z`));
    // houses from left to right
    M.house(x, 150, G, 0.62, R, { shutters: '#2f7a4a' });
    M.fruitTree(x, 345, G + 2, 44, R);
    M.house(x, 640, G + 2, 0.66, R, { stork: true });
    M.haystack(x, 850, G + 3, 0.62);
    M.fruitTree(x, 1005, G + 3, 40, R);
    M.well(x, 1900, G + 4, 0.62);
    M.church(x, 2070, G + 2, 0.57, R);
    M.house(x, 2380, G + 3, 0.62, R, { plinth: '#c4503a' });
    M.fruitTree(x, 2610, G + 3, 46, R);
    M.house(x, 2830, G, 0.6, R, { stork: true });
    M.haystack(x, 3060, G + 4, 0.66);
    river(x, W, R);
    // the near bank
    const bank = M.ridge(272, [[3, 160], [2, 47]]);
    x.fillStyle = grad(x, 0, 266, 0, H, '#6cb83e', '#3c8a30'); x.fill(under(bank, W, H)); crest(x, bank, W);
    for (let i = 0; i < 1500; i++) { const a = R() * W, b = bank(a) + R() * 34; line(x, [[a, b], [a + R() * 3 - 1.5, b - 4 - R() * 4]], 1, R() < 0.5 ? 'rgba(190,232,110,0.6)' : 'rgba(30,86,30,0.45)'); }
    for (let i = 0; i < 190; i++) { const a = R() * W; flower(x, a, bank(a) + 6 + R() * 22, 2.6 + R() * 2, ['#e63a30', '#fff6e0', '#f6c42c', '#4a7ad8', '#f08ab0'][i % 5]); }
    for (const [a, s] of [[36, 0.9], [66, 1.05], [96, 0.85], [1010, 0.8], [1036, 0.92], [2196, 0.95], [2224, 0.8], [2660, 0.95], [2690, 1.08], [3150, 1]]) at(x, a, bank(a) + 12, s, () => M.sunflower(x, 62));
    for (const [a, i, f] of [[780, 0, 1], [822, 1, 1], [860, 2, 1], [2410, 0, -1], [2366, 3, -1]]) at(x, a, bank(a) - 24, 0.8, () => { x.scale(f, 1); M.goose(x, i); });
    at(x, 2520, bank(2520) - 38, 0.86, () => rooster(x));
    person(x, 'dudek', 1262, bank(1262) + 12, 1.86, 'win:2', 1);
    person(x, 'regica', 1938, bank(1938) + 12, 1.86, 'idle:2', -1);
  }
  function under(f, W, H) { const p = new Path2D(); p.moveTo(0, H); for (let q = 0; q <= W; q += 8) p.lineTo(q, f(q)); p.lineTo(W, H); p.closePath(); return p; }
  function crest(x, f, W) { x.beginPath(); for (let q = 0; q <= W; q += 8) x.lineTo(q, f(q)); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
  function river(x, W, R) {
    const top = M.ridge(238, [[2.5, 170], [1.5, 60]], 1);
    x.fillStyle = grad(x, 0, 236, 0, 276, '#7cc8ec', '#2f82cc', '#2468b0'); x.fill(under(top, W, 284)); crest(x, top, W);
    for (let i = 0; i < 230; i++) { const a = R() * W, b = 245 + R() * 28, l = 14 + R() * 34; curve(x, `M${a} ${b}q${l / 4} -3 ${l / 2} 0t${l / 2} 0`, 1.2, `rgba(255,255,255,${0.2 + R() * 0.4})`); }
    at(x, 1480, 212, 0.86, () => M.ferry(x));
    at(x, 470, 214, 0.9, () => M.boat(x));
    at(x, 2760, 214, 0.9, () => M.boat(x));
  }
  function person(x, who, a, b, k, pose, side) {
    oval(x, a, b, 15 * k, 3 * k, 'rgba(16,50,20,0.35)', 0);
    x.save(); x.translate(a, b); x.scale(k * side, k); x.translate(-24, -63); Figures.draw(x, who, Poses.get(pose)); x.restore();
  }
  // stands on y = 60, facing right; the tail is every colour on the palette
  function rooster(x) {
    const tail = ['#3a72d0', '#3fae58', '#3a3654', '#f04a3c', '#ffd048', '#3aa6cc'];
    for (const ink of [true, false]) tail.forEach((c, i) => curve(x, `M22 40Q${2 + i * 2} ${34 - i * 2} ${3 + i * 3.4} ${40 - i * 7}`, ink ? 6.6 : 4, ink ? INK : c));
    for (const a of [27, 33]) { limb(x, [[a, 48], [a, 59]], [2, 2], '#f0b030', 0.9); line(x, [[a - 2, 60], [a + 4, 60]], 1.8, INK); }
    solid(x, P('M17 38Q24 48 32 50Q44 48 44 34Q46 24 42 18L34 18Q34 30 17 38Z'), '#e8602a', 2, 2.6);
    solid(x, P('M34 17Q33 28 27 33Q38 36 46 30Q45 22 43 16Z'), '#ffb83a', 1.5, 1.8);
    solid(x, P('M20 38Q28 32 36 38Q30 47 20 38Z'), '#b83420', 1.4, 1.6);
    solid(x, P('M33 10Q30 2 35 5Q36 -1 39 4Q42 0 43 6Q47 5 45 11Z'), '#f02a22', 1.3, 1);
    solid(x, ovalPath(39.5, 13.5, 7, 6.8), '#ffb83a', 1.7, 1.6);
    solid(x, P('M45.5 11L54 14.4L45 16.6Z'), '#ffd848', 1.3, 0.8);
    solid(x, ovalPath(44, 20, 2.6, 3.8), '#f02a22', 1, 0.8);
    oval(x, 42, 12.4, 1.7, 1.8, '#fff', 0.7); oval(x, 42.5, 12.5, 0.9, 1.1, INK, 0);
  }

  // ---- lettering, signs and boards ----

  const LW = 130, LH = 178, WORD = 'CINOBER', COLORS = ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'];
  function wide() { const [, x] = canvas(1, 1, 1); x.font = '128px ' + FONT; return [...WORD].map(ch => x.measureText(ch).width + 7); }
  function title(x) {
    let a = 14;
    wide().forEach((w, i) => {
      const [c, y] = canvas(LW, LH, 1.5); letter(y, LW, LH, WORD[i], COLORS[i % 4], 40 + i);
      x.save(); x.translate(a + w / 2, 84 + (i % 2 ? 5 : -3)); x.rotate((i % 2 ? 2.4 : -2.4) * Math.PI / 180); x.drawImage(c, -LW / 2, -LH / 2 - 12, LW, LH); x.restore();
      a += w;
    });
  }
  function plank(x, w, h) {
    solid(x, boxPath(2, 2, w - 5, h - 6, 11), grad(x, 0, 0, 0, h, '#c07c40', '#8a4c24'), 2.4, 3);
    const R = rng(w); for (let i = 0; i < 9; i++) curve(x, `M${16 + R() * Math.max(1, w - 90)} ${10 + R() * (h - 24)}q20 ${R() * 4 - 2} ${34 + R() * 26} 0`, 1.1, 'rgba(70,30,12,0.4)');
    x.lineWidth = 1.4; x.strokeStyle = GOLD; x.stroke(boxPath(7, 7, w - 15, h - 16, 7));
  }
  function ribbon(x, w, h) {
    for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w, 0); x.scale(-1, 1); } solid(x, P(`M70 22L4 28L22 ${h / 2 + 8}L6 ${h - 4}L84 ${h - 8}Z`), '#a81c1c', 2, 3); paint(x, P(`M54 ${h - 14}L84 ${h - 14}L84 ${h}Z`), '#5a0e10', 1.6); x.restore(); }
    solid(x, P(`M54 9Q${w / 2} -3 ${w - 54} 9L${w - 54} ${h - 14}Q${w / 2} ${h - 26} 54 ${h - 14}Z`), grad(x, 0, 2, 0, h - 14, '#f04a38', '#cc241e'), 2.4, 3.4);
    for (const q of [16, h - 22]) curve(x, `M58 ${q}Q${w / 2} ${q - 12} ${w - 58} ${q}`, 1.6, GOLD);
    for (const a of [80, w - 80]) flower(x, a, h / 2 - 6, 9, CREAM, '#f6c42c');
  }
  // a carved frame, open in the middle: the page stretches its sides and keeps its corners
  function frame(x, w, h) {
    const hole = 21, ring = boxPath(2, 2, w - 4, h - 4, 7); ring.addPath(boxPath(hole, hole, w - hole * 2, h - hole * 2, 2));
    x.fillStyle = grad(x, 0, 0, w, h, '#d8944e', '#b06c34', '#8a4c24'); x.fill(ring, 'evenodd');
    x.save(); x.clip(ring, 'evenodd');
    const R = rng(5); for (let i = 0; i < 90; i++) { const a = R() * w, b = R() * h, up = a < hole || a > w - hole; line(x, up ? [[a, b], [a, b + 26]] : [[a, b], [a + 26, b]], 1, 'rgba(70,30,12,0.3)'); }
    x.restore();
    for (const [m, r] of [[2, 7], [hole, 2]]) { x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke(boxPath(m, m, w - m * 2, h - m * 2, r)); }
    x.lineWidth = 1.8; x.strokeStyle = 'rgba(255,226,160,0.75)'; x.stroke(boxPath(4.6, 4.6, w - 9.2, h - 9.2, 5));
    x.lineWidth = 2.2; x.strokeStyle = GOLD; x.stroke(boxPath(hole - 4, hole - 4, w - hole * 2 + 8, h - hole * 2 + 8, 3));
    for (const a of [14, w - 14]) for (const b of [14, h - 14]) {
      for (const r of [0.8, 2.4, 3.9, 5.5]) leaf(x, a + Math.cos(r) * 8, b + Math.sin(r) * 8, 9, 4, r, '#5cac3e', 1);
      flower(x, a, b, 7.6, '#e63a30');
    }
  }

  // ---- the wall behind it all, rolled with a pattern as in the old front rooms, and the garlands ----

  function wall(x, w, h) {
    x.fillStyle = '#f8edcf'; x.fillRect(0, 0, w, h);
    const R = rng(3); for (let i = 0; i < 260; i++) { const a = R() * (w - 26), b = 2 + R() * (h - 4); line(x, [[a, b], [a + 10 + R() * 16, b]], 2, R() < 0.5 ? 'rgba(255,255,255,0.3)' : 'rgba(196,150,90,0.07)'); }
    const sprig = (a, b) => at(x, a, b, 1, () => {
      x.globalAlpha = 0.28;
      const green = '#b4cc80', blue = '#a4c0e0', pink = '#f0b49a';
      curve(x, 'M0 34Q-3 12 0 -8M0 24Q-16 20 -20 4M0 24Q16 20 20 4', 2, green);
      for (const [p, q, r] of [[-9, 22, 3.6], [9, 22, -0.5], [-6, 8, 3.8], [6, 8, -0.7]]) leaf(x, p, q, 11, 4, r, green, 0);
      flower(x, 0, -14, 11, pink, '#f6dc9c'); flower(x, -20, 0, 6.4, blue, '#f6dc9c'); flower(x, 20, 0, 6.4, blue, '#f6dc9c');
      for (const p of [-7, 7]) oval(x, p, -31, 1.8, 1.8, blue, 0);
    });
    sprig(w / 4, h / 4); sprig(w * 3 / 4, h * 3 / 4);
  }
  function garland(x, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, '#d8944e', '#a8622e'); x.fillRect(0, 0, w, h);
    x.fillStyle = grad(x, 0, 5, 0, h - 5, '#fff9e8', '#f4e6c4'); x.fillRect(0, 6, w, h - 12);
    for (const b of [1.2, 6, h - 6, h - 1.2]) line(x, [[-5, b], [w + 5, b]], 2, INK);
    line(x, [[-5, 3.6], [w + 5, 3.6]], 1.2, GOLD); line(x, [[-5, h - 3.6], [w + 5, h - 3.6]], 1.2, GOLD);
    const c = h / 2, q = w / 4;
    curve(x, `M${-q} ${c}Q${-q / 2} ${c + 14} 0 ${c}T${q} ${c}T${q * 2} ${c}T${q * 3} ${c}T${w} ${c}T${w + q} ${c}`, 2.4, '#3c8a30');
    for (let i = 0; i < 4; i++) for (const [d, r] of [[0.26, 0.7], [0.4, -0.8], [0.6, 0.8], [0.74, -0.7]]) leaf(x, (i + d) * q, c + (i % 2 ? 4 : -4) * (r > 0 ? 1.4 : -0.2), 12, 4.4, r, r > 0 ? '#6cb84c' : '#4a9a3a', 0.9);
    for (let i = 0; i <= 4; i++) flower(x, i * q, c, i % 2 ? 7.6 : 9.4, i % 2 ? '#3a72cc' : '#e63a30');
    for (let i = 0; i < 4; i++) flower(x, (i + 0.5) * q, c + (i % 2 ? -6 : 6), 4.6, '#f2b62a', '#e63a30');
  }
  // the garden at the foot of the page; its left and right edges meet
  function garden(x, W, H) {
    const R = rng(21), top = q => 92 - Math.sin(q / W * TAU * 2) * 7 - Math.sin(q / W * TAU * 5) * 3;
    M.poplar(x, 180, 100, 84, R); M.poplar(x, 212, 100, 66, R); M.haystack(x, 330, 102, 0.62); M.fruitTree(x, 1050, 100, 40, R); M.house(x, 1160, 104, 0.6, R, {}); M.poplar(x, 1360, 104, 78, R);
    at(x, 560, 62, 0.8, () => M.wattle(x, 230));
    x.fillStyle = grad(x, 0, 84, 0, H, '#7cc84a', '#3c8a30'); x.fill(under(top, W, H)); crest(x, top, W);
    for (let i = 0; i < 1500; i++) { const a = 4 + R() * (W - 8), b = top(a) + 6 + R() * (H - 96); line(x, [[a, b], [a + R() * 3 - 1.5, b - 5 - R() * 5]], 1.1, R() < 0.5 ? 'rgba(200,240,120,0.5)' : 'rgba(30,86,30,0.4)'); }
    for (let i = 0; i < 100; i++) { const a = 10 + R() * (W - 20); flower(x, a, top(a) + 10 + R() * 62, 3.4 + R() * 2.4, ['#e63a30', '#fff6e0', '#f6c42c', '#4a7ad8', '#f08ab0'][i % 5]); }
    for (const [a, s] of [[56, 1.1], [90, 1.28], [126, 1.05], [900, 1.1], [936, 1.24], [1500, 1.2], [1536, 1.04]]) at(x, a, top(a) + 20, s, () => M.sunflower(x, 62));
    for (const [a, i] of [[420, 0], [470, 1], [516, 3]]) at(x, a, top(a) - 28, 1, () => M.goose(x, i));
    at(x, 1420, top(1420) - 46, 1, () => rooster(x));
  }

  // ---- small signs for the live boards, 72 x 72 ----

  const badge = (x, col) => { solid(x, ovalPath(36, 36, 32, 32), '#c07c40', 2.4, 3); solid(x, ovalPath(36, 36, 26.5, 26.5), col, 1.8, 0); x.lineWidth = 1.3; x.strokeStyle = GOLD; x.stroke(ovalPath(36, 36, 29.4, 29.4)); };
  const icons = {
    // three corn cobs, each taller than the last
    index(x) {
      badge(x, '#8fd0f0');
      [[21, 22], [36, 30], [51, 39]].forEach(([a, h], i) => {
        const cob = boxPath(a - 5.4, 55 - h, 10.8, h, 5.4); solid(x, cob, '#ffc838', 1.7, 1.6); x.save(); x.clip(cob);
        for (let r = 0; r < 12; r++) for (let q = -1; q < 2; q++) oval(x, a + q * 3.6, 53 - r * 3.4, 1.5, 1.3, r % 3 ? '#f09c1c' : '#ffe68a', 0); x.restore();
        leaf(x, a - 4, 50, 16, 5, -1.9, '#5cac3e', 1); leaf(x, a + 4, 50, 16, 5, -1.2, '#7cc850', 1);
      });
    },
    // a ducat
    coin(x) {
      badge(x, '#3f8a4a'); solid(x, ovalPath(36, 36, 20, 20), '#f6b42a', 2, 2.4); solid(x, ovalPath(36, 36, 15.4, 15.4), '#ffd84a', 1.2, 1.2);
      for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; oval(x, 36 + Math.cos(a) * 17.8, 36 + Math.sin(a) * 17.8, 0.9, 0.9, '#a8641c', 0); }
      x.font = '23px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineWidth = 4; x.strokeStyle = INK; x.strokeText('B', 36, 44.4); x.fillStyle = CREAM; x.fillText('B', 36, 44.4);
      for (const a of [32.6, 37.6]) for (const b of [23.4, 45.4]) line(x, [[a, b], [a, b + 3.4]], 2.2, INK);
    },
    // a football over the red and white squares
    ball(x) {
      badge(x, '#fffdf4'); x.save(); x.clip(ovalPath(36, 36, 25.6, 25.6));
      for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) if ((i + k) % 2) { x.fillStyle = '#dc2a24'; x.fillRect(9 + i * 9, 9 + k * 9, 9, 9); } x.restore();
      solid(x, ovalPath(36, 37, 17, 17), '#fffdf6', 2, 2.6, 0.2); x.save(); x.clip(ovalPath(36, 37, 16.4, 16.4));
      const penta = (a, b, r, t) => polyPath(Array.from({ length: 5 }, (_, i) => [a + Math.cos(t + i / 5 * TAU) * r, b + Math.sin(t + i / 5 * TAU) * r]));
      paint(x, penta(36, 37, 6.4, -Math.PI / 2), '#2a2430', 0);
      for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i / 5 * TAU; line(x, [[36 + Math.cos(t) * 6, 37 + Math.sin(t) * 6], [36 + Math.cos(t) * 12, 37 + Math.sin(t) * 12]], 1.5, INK); paint(x, penta(36 + Math.cos(t) * 16, 37 + Math.sin(t) * 16, 5.6, t + Math.PI), '#2a2430', 0); } x.restore();
    },
    // a red boxing glove
    glove(x) {
      badge(x, '#26386c'); for (const [a, b] of [[17, 27], [54, 22], [57, 48], [20, 52]]) oval(x, a, b, 1.3, 1.3, '#ffe68a', 0);
      solid(x, P('M25 44L45 44L46 57Q36 61 24 57Z'), CREAM, 2, 2); line(x, [[25, 49], [46, 49]], 2.4, '#3a72cc');
      solid(x, P('M20 31Q18 15 34 14Q54 13 54 29Q54 39 47 46Q35 49 24 45Q20 40 20 31Z'), '#e42c24', 2.2, 3.4);
      solid(x, P('M21 30Q15 29 16 36Q18 43 29 41Q37 39 36 33Q34 28 27 31Z'), '#f04838', 1.9, 1.8); curve(x, 'M29 19Q36 16 43 19', 2.4, 'rgba(255,255,255,0.6)');
    },
  };
  const cloud = seed => (x, w, h) => M.cloud(x, w, h, seed);

  return {
    village: [3200, 300, 1.25, village],
    // the middle of the same picture, for phones
    'village-small': [1200, 300, 1.25, x => { x.translate(-1000, 0); village(x, 3200, 300); }],
    title: [() => Math.ceil(wide().reduce((a, b) => a + b, 28)), 172, 1.5, title],
    rays: [200, 200, 1, x => M.rays(x, 200)],
    sun: [200, 200, 1, x => M.sun(x, 200)],
    cloud1: [190, 74, 1.5, cloud(40)],
    cloud2: [190, 74, 1.5, cloud(42)],
    ribbon: [560, 82, 2, ribbon],
    plank: [300, 74, 2, plank],
    frame: [220, 180, 2, frame],
    board: [420, 300, 2, panel],
    wall: [240, 240, 1.5, wall],
    garland: [192, 38, 2, garland],
    garden: [1600, 180, 1.25, garden],
    ...Object.fromEntries(Object.entries(icons).map(([name, draw]) => [name, [72, 72, 2, draw]])),
  };
})();

// paints one of them on a canvas of its own
function paintPicture(name) {
  const [w, h, px, draw] = PICTURES[name], width = typeof w === 'function' ? w() : w, [c, x] = Brush.canvas(width, h, px);
  draw(x, width, h);
  return c;
}

document.fonts.load('40px "Titan One"').then(() => {
  for (const name of Object.keys(PICTURES)) {
    const figure = document.createElement('figure'), link = document.createElement('a'), picture = paintPicture(name);
    link.textContent = link.download = name + '.webp';
    link.href = picture.toDataURL('image/webp', 0.88);
    figure.append(link, picture);
    document.body.append(figure);
  }
  document.body.dataset.done = 'yes';
});
