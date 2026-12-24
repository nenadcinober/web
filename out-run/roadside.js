'use strict';

// Everything that stands beside the road. Each picture stands on the bottom edge of its canvas.
// Sprites marked mirror are painted for the left side of the road (the side that faces the road is
// on the right) and are flipped when they stand on the other side.

const Roadside = (() => {
  const { INK, TAU, GREENS, POPLAR, WILLOW, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, inkLine, inkCurve, starPath,
    heartPath, leaf, flower, tulip, limb, lerp, crown, fitText, shadow, vez, sprite } = Brush;

  // ---- walls, roofs and the church --------------------------------------------------------------
  // rows of rounded tiles inside a roof shape, each one a slightly different red
  function tiles(x, shape, a0, b0, a1, b1, size, R, cols) {
    solid(x, shape, cols[0], 2.4, 0);
    x.save(); x.clip(shape);
    for (let b = b1, r = 0; b > b0 - size; b -= size * 0.72, r++) for (let a = a0 + (r % 2) * size * 0.5; a < a1 + size; a += size) {
      paint(x, P(`M${a} ${b - size}L${a + size} ${b - size}L${a + size} ${b - size * 0.35}Q${a + size / 2} ${b + size * 0.35} ${a} ${b - size * 0.35}Z`), cols[Math.floor(R() * cols.length)], 0.8, 'rgba(70,16,10,0.75)');
    }
    x.fillStyle = grad(x, 0, b0, 0, b1, 'rgba(255,226,160,0.3)', 'rgba(255,226,160,0)', 'rgba(60,10,40,0.28)'); x.fillRect(a0 - 40, b0 - 10, a1 - a0 + 80, b1 - b0 + 20);
    x.restore();
    paint(x, shape, null, 2.4);
  }
  const ROOF = ['#c84a2c', '#d85a34', '#b83e26', '#e06c40', '#c24428'];
  function wall(x, a, b, w, h, c, R) {
    const p = boxPath(a, b, w, h);
    solid(x, p, grad(x, a, b, a, b + h, shade(c, 0.86), c, c), 2.2, 2, 0.12, 0.4);
    x.save(); x.clip(p);
    for (let i = 0; i < w * h / 420; i++) curve(x, `M${a + R() * w} ${b + R() * h}q${4 + R() * 5} ${R() * 2 - 1} ${8 + R() * 8} 0`, 1, 'rgba(150,110,60,0.16)');
    x.restore();
  }
  function win(x, a, b, w = 24, h = 23) {
    for (const s of [0, 1]) { // green shutters
      const p = a + (s ? w : -9);
      solid(x, boxPath(p, b - 1, 9, h + 2), '#2f8a5a', 1.4, 1.2);
      for (let i = 1; i < 5; i++) line(x, [[p + 2, b + i * h / 5], [p + 7, b + i * h / 5]], 0.9, 'rgba(10,50,30,0.7)');
    }
    paint(x, boxPath(a, b, w, h), grad(x, a, b, a + w, b + h, '#ffe9a0', '#f6b84a'), 1.8);
    paint(x, P(`M${a} ${b}H${a + w}Q${a + w - 2} ${b + 9} ${a + w / 2 + 2} ${b + 5}Q${a + w / 2} ${b + 3} ${a + w / 2 - 2} ${b + 5}Q${a + 2} ${b + 9} ${a} ${b}Z`), 'rgba(255,253,244,0.92)', 0.8, 'rgba(120,90,60,0.6)');
    line(x, [[a + w / 2, b], [a + w / 2, b + h]], 1.8, '#5a3420'); line(x, [[a, b + h / 2], [a + w, b + h / 2]], 1.8, '#5a3420');
    paint(x, boxPath(a, b, w, h), null, 1.8);
    solid(x, boxPath(a - 3, b + h, w + 6, 5), '#a8683a', 1.3, 1);
    for (let i = 0; i < 5; i++) { // geraniums
      leaf(x, a + 1 + i * w / 4.4, b + h, 5, 2.2, -1 - i * 0.3, '#4a9a38', 0.6);
      flower(x, a + 1 + i * w / 4.4, b + h - 3, 3.4, i % 2 ? '#f0383a' : '#f86a8a', '#ffe070');
    }
  }
  function nestStork(x) {
    // on its nest at (0, 0)
    limb(x, [[-1, -2], [-1, -14]], [1.6, 1.6], '#ee4a26', 0.8);
    limb(x, [[3, -13], [7, -8], [2, -4]], [1.6, 1.6, 1.6], '#ee4a26', 0.8);
    for (let i = 0; i < 3; i++) leaf(x, -7, -20 + i, 12, 2.6, Math.PI - 0.5 - i * 0.2, '#221e28', 0.9);
    solid(x, P('M-12 -20Q-4 -29 8 -25Q13 -20 8 -15Q-2 -11 -12 -20Z'), '#fbf8ee', 1.5, 1.8, 0.2);
    limb(x, [[8, -21], [12, -29], [10, -36]], [6, 4, 4], '#fbf8ee', 1.2);
    solid(x, ovalPath(11, -38, 4.4, 4), '#fbf8ee', 1.3, 1);
    solid(x, P('M14.4 -40L28 -35L14 -35.6Z'), '#f0502a', 1.1, 0.8);
    oval(x, 12.2, -38.8, 0.9, 1, INK, 0);
  }
  function archPath(a, b, w, h) { return P(`M${a} ${b}V${b - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${a + w} ${b - h + w / 2}V${b}Z`); }
  function church(x, bx, G, R) {
    x.save(); x.translate(bx, G);
    // nave
    wall(x, 50, -112, 172, 112, '#fae6a8', R);
    solid(x, boxPath(50, -12, 172, 12), '#d8b478', 1.8, 1.4);
    for (let i = 0; i < 3; i++) {
      const a = 96 + i * 42;
      solid(x, archPath(a - 4, -26, 28, 62), '#fff6da', 1.8, 1.2);
      const p = archPath(a, -30, 20, 54);
      paint(x, p, '#3a6ad0', 1.8);
      x.save(); x.clip(p);
      const glass = ['#e63a30', '#f6c42c', '#48a848', '#5aa0f0', '#b04ab0'];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) paint(x, boxPath(a + c * 10, -86 + r * 10, 10, 10), glass[(r * 2 + c * 3 + i) % 5], 1, 'rgba(30,20,40,0.9)');
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fill(polyPath([[a, -30], [a, -90], [a + 9, -90]]));
      x.restore();
      paint(x, p, null, 1.8);
    }
    for (const a of [84, 214]) solid(x, boxPath(a, -108, 7, 96), '#fff6da', 1.3, 1);
    tiles(x, polyPath([[44, -106], [74, -172], [222, -172], [234, -106]]), 40, -172, 238, -106, 11, R, ROOF);
    solid(x, boxPath(72, -176, 152, 6, 3), '#e07a4a', 1.6, 1);
    // baroque tower
    wall(x, 0, -252, 64, 252, '#fdf0d0', R);
    for (const a of [0, 57]) for (let i = 0; i < 14; i++) solid(x, boxPath(a, -250 + i * 18, 7, i % 2 ? 12 : 14), '#eacb90', 0.9, 0.8);
    for (const [b, h] of [[-256, 10], [-164, 7], [-12, 12]]) solid(x, boxPath(-4, b, 72, h, 2), '#eacb90', 1.9, 1.6);
    // door with a stone frame, a niche with a saint's light above it
    solid(x, archPath(14, 0, 36, 60), '#eacb90', 1.8, 1.6);
    const door = archPath(20, 0, 24, 50);
    solid(x, door, '#8a4a26', 2, 1.8);
    line(x, [[32, -50], [32, 0]], 1.4, INK);
    for (const a of [26, 38]) for (const b of [-34, -18]) paint(x, boxPath(a - 3.4, b, 6.8, 11, 1.5), '#a8623a', 1);
    solid(x, archPath(24, -84, 16, 32), '#4a7ac8', 1.6, 1.4);
    solid(x, starPath(32, -98, 5), '#ffd848', 0.9, 0.6);
    // clock
    solid(x, ovalPath(32, -200, 18, 18), '#eacb90', 1.8, 1.6);
    paint(x, ovalPath(32, -200, 14.4, 14.4), '#fffdf4', 1.6);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(x, 32 + Math.cos(a) * 11.6, -200 + Math.sin(a) * 11.6, i % 3 ? 0.7 : 1.3, i % 3 ? 0.7 : 1.3, INK, 0); }
    line(x, [[32, -200], [32, -209]], 2, INK); line(x, [[32, -200], [38.6, -197]], 2.2, INK); oval(x, 32, -200, 1.6, 1.6, '#e63a30', 0.7);
    // belfry with the bell in it
    const bel = archPath(20, -221, 24, 28);
    paint(x, bel, '#2c2844', 1.8);
    solid(x, P('M26 -226Q28 -230 28 -236Q32 -243 36 -236Q36 -230 38 -226Z'), '#f0b830', 1.2, 1.2);
    oval(x, 32, -225, 1.7, 1.7, '#a87a1c', 0.8);
    // onion dome in old copper
    const dome = P('M-6 -256C-18 -290 20 -296 27 -324L37 -324C44 -296 82 -290 70 -256Z');
    solid(x, dome, grad(x, -8, 0, 72, 0, '#7ad0a4', '#3f9a78', '#1f6456'), 2.4, 4, 0.25, 0.3);
    x.save(); x.clip(dome);
    for (const k of [-26, -13, 0, 13, 26]) curve(x, `M${32 + k * 1.2} -256C${32 + k * 1.7} -286 ${32 + k * 0.35} -298 ${32 + k * 0.12} -324`, 1.1, 'rgba(12,60,50,0.65)');
    curve(x, 'M6 -266C2 -284 22 -294 27 -312', 3, 'rgba(236,255,240,0.5)');
    x.restore();
    solid(x, ovalPath(32, -326, 9, 5), '#52b08c', 1.8, 1.4);
    solid(x, P('M28 -330Q32 -344 36 -330Z'), '#52b08c', 1.6, 1);
    limb(x, [[32, -336], [32, -346]], [2, 2], '#f6c42c', 1.2);
    solid(x, ovalPath(32, -346, 6, 6), '#ffce38', 1.7, 1.8);
    for (const [w, c] of [[5.4, INK], [2.8, '#ffce38']]) { line(x, [[32, -353], [32, -374]], w, c); line(x, [[25, -366], [39, -366]], w, c); }
    x.restore();
  }
  function well(x, bx, G) {
    // đeram: the long-armed sweep well
    x.save(); x.translate(bx, G);
    limb(x, [[44, 2], [40, -112]], [7, 5], '#9a6638', 1.8);
    limb(x, [[92, -58], [-16, -154]], [6, 3], '#b87c46', 1.8);
    solid(x, ovalPath(88, -60, 10, 8), '#a098a0', 1.8, 2);
    line(x, [[-14, -152], [-6, -56]], 1.4, INK);
    const p = boxPath(-24, -35, 48, 36, 3);
    solid(x, p, '#b8b0b4', 2, 2.6);
    x.save(); x.clip(p);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) paint(x, boxPath(-30 + c * 13 + (r % 2) * 6, -35 + r * 9.4, 13, 9.4, 3), ['#c4bcbe', '#aaa2aa', '#d2cac6'][(r * 2 + c) % 3], 1, 'rgba(50,36,46,0.8)');
    x.restore(); paint(x, p, null, 2);
    solid(x, boxPath(-27, -39, 54, 6, 2), '#b87c46', 1.7, 1.2);
    solid(x, P('M-14 -57L2 -57L0 -43L-12 -43Z'), '#a8683a', 1.7, 1.6); line(x, [[-13, -52], [1, -52]], 1.6, '#6a7078');
    x.restore();
  }
  function rooster(x) {
    // stands on y = 60, facing right; the tail is every colour on the palette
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
  function goose(x, i) {
    // four steps of a waddle; soles at y = 44, facing right
    const t = i / 4 * TAU, s = Math.sin(t), nod = Math.cos(t) * 1.4;
    for (const k of [-1, 1]) {
      const fx = 20 + k * s * 5, fy = 43 - Math.max(0, k * Math.cos(t)) * 3;
      limb(x, [[20, 34], [fx, fy]], [2.2, 2.2], '#f08a1c', 0.9);
      solid(x, P(`M${fx - 2} ${fy + 1}L${fx + 6} ${fy + 1}L${fx + 1} ${fy - 2.4}Z`), '#f08a1c', 1, 0.6);
    }
    limb(x, [[29, 27], [34, 19], [33 + nod * 0.6, 9]], [9, 6, 5.4], '#fdfaf0', 1.6);
    solid(x, P('M3 22Q8 26 13 21Q24 16 33 23Q37 31 29 36Q12 40 3 22Z'), '#fdfaf0', 1.8, 2.6, 0.18);
    limb(x, [[29, 27], [33, 20]], [8, 5.4], '#fdfaf0', 0);
    solid(x, P('M11 25Q20 20 28 26Q22 34 11 25Z'), '#ece6d6', 1.3, 1.4);
    solid(x, ovalPath(35 + nod, 7.5, 5.4, 5), '#fdfaf0', 1.6, 1.3, 0.18);
    solid(x, P(`M${39.4 + nod} 5.4L${47 + nod} 8.6L${39.4 + nod} 10.6Z`), '#f59a24', 1.2, 0.8);
    oval(x, 36.6 + nod, 6.6, 1, 1.2, INK, 0);
  }

  // ---- trees and crops ------------------------------------------------------------------------
  function poplar(x, f) {
    const R = mulberry32(31 + f), G = 672;
    shadow(x, 80, G, 56, 7);
    limb(x, [[80, G], [79, 540]], [17, 12], '#8a5a36', 3);
    crown(x, [[80, 520, 40, 90], [80, 400, 50, 150], [79, 250, 44, 150], [80, 120, 28, 100]], 900, 9, R, POPLAR, 4);
  }
  function oak(x) {
    const R = mulberry32(5), G = 442;
    shadow(x, 225, G, 175, 8);
    limb(x, [[225, G], [222, 330], [226, 240]], [46, 34, 26], '#8a5a36', 4);
    limb(x, [[224, 330], [140, 230]], [22, 12], '#8a5a36', 3.4); limb(x, [[224, 330], [314, 226]], [22, 12], '#8a5a36', 3.4);
    crown(x, [[110, 206, 98, 80], [340, 200, 98, 82], [225, 236, 120, 66], [160, 116, 106, 84], [292, 112, 104, 84], [226, 76, 90, 68]], 1300, 12, R, GREENS, 4);
  }
  function appleTree(x) {
    const R = mulberry32(8), G = 442;
    shadow(x, 225, G, 160, 8);
    limb(x, [[225, G], [218, 330], [228, 250]], [36, 28, 20], '#8a5a36', 4);
    limb(x, [[222, 340], [150, 260]], [18, 10], '#8a5a36', 3.2); limb(x, [[222, 340], [306, 256]], [18, 10], '#8a5a36', 3.2);
    const parts = [[128, 236, 92, 78], [322, 232, 92, 78], [225, 262, 110, 60], [225, 156, 124, 92]];
    crown(x, parts, 950, 11, R, ['#2a6430', '#3f8a36', '#64b044', '#92d258', '#c4ea80'], 4);
    for (let i = 0; i < 44; i++) {
      const [a, b, rx, ry] = parts[i % 4], t = R() * TAU, d = Math.sqrt(R()) * 0.84;
      solid(x, ovalPath(a + Math.cos(t) * d * rx, b + Math.sin(t) * d * ry, 9, 9), '#ea3428', 1.8, 2.4);
    }
  }
  function willow(x) {
    const R = mulberry32(12), G = 364;
    shadow(x, 200, G, 158, 7);
    limb(x, [[200, G], [208, 280], [196, 170]], [44, 34, 24], '#8a5e3a', 4);
    const cols = WILLOW;
    crown(x, [[96, 130, 78, 62], [304, 126, 78, 62], [200, 150, 104, 60], [200, 78, 122, 66]], 700, 10, R, cols, 4);
    for (let i = 0; i < 64; i++) {
      const a = 20 + i * 5.7, e = Math.sqrt(Math.max(0, 1 - ((a - 200) / 184) ** 2)), l = 60 + R() * 80 + e * 30;
      const d = `M${a} ${110 + e * 60}q${R() * 10 - 5} ${l * 0.6} ${R() * 8 - 4} ${l}`;
      curve(x, d, 6, 'rgba(30,62,24,0.8)'); curve(x, d, 3.6, cols[1 + i % 3]);
    }
  }
  function pine(x, f) {
    const R = mulberry32(60 + f), G = 424;
    shadow(x, 100, G, 66, 6);
    limb(x, [[100, G], [100, 250]], [18, 12], '#a05a34', 3.4);
    for (let k = 5; k >= 0; k--) {
      const y = 22 + k * 56, w = 30 + k * 12.5;
      const p = P(`M100 ${y - 18}Q${100 - w * 0.5} ${y + 34} ${100 - w} ${y + 62}Q${100 - w * 0.55} ${y + 58} ${100 - w * 0.45} ${y + 72}Q${100 - w * 0.2} ${y + 60} 100 ${y + 76}Q${100 + w * 0.2} ${y + 60} ${100 + w * 0.45} ${y + 72}Q${100 + w * 0.55} ${y + 58} ${100 + w} ${y + 62}Q${100 + w * 0.5} ${y + 34} 100 ${y - 18}Z`);
      solid(x, p, grad(x, 100 - w, 0, 100 + w, 0, '#5aa858', '#2f7a46', '#1c5438'), 3.4, 5);
      x.save(); x.clip(p);
      for (let i = 0; i < 26; i++) {
        const a = 100 + (R() * 2 - 1) * w, b = y + R() * 66;
        curve(x, `M${a} ${b}q${(a - 100) * 0.12} 7 ${(a - 100) * 0.2} 12`, 2, R() < 0.5 ? 'rgba(190,236,140,0.6)' : 'rgba(10,50,40,0.55)');
      }
      x.restore();
    }
    for (const [a, b] of [[74, 250], [128, 300], [92, 330]]) solid(x, ovalPath(a, b, 6, 10), '#a8683a', 1.8, 2);
  }
  function corn(x) {
    const R = mulberry32(14), G = 236;
    shadow(x, 225, G - 2, 222, 7);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 15; i++) {
      const a = 38 + i * 26 + row * 13 + R() * 8, h = 168 + R() * 34 - row * 26, top = G - h, lean = R() * 10 - 5;
      inkLine(x, [[a, G], [a + lean, top]], 8, 5, '#6cae3c');
      for (let k = 0; k < 6; k++) {
        const b = G - 24 - k * h / 7, d = k % 2 ? 1 : -1;
        leaf(x, a + lean * (G - b) / h, b, 40 + R() * 14, 7, d > 0 ? -0.45 - R() * 0.4 : Math.PI + 0.45 + R() * 0.4, ['#4c9a38', '#6cba48', '#8ed058'][(k + i) % 3], 1.6);
      }
      if ((i + row) % 2) {
        const b = G - h * 0.5;
        solid(x, ovalPath(a + 9, b, 7, 16, 0.24), '#ffcc3a', 1.8, 2.4);
        for (let k = -2; k <= 2; k++) line(x, [[a + 4, b + k * 5], [a + 14, b + k * 5 + 1]], 1, 'rgba(170,100,10,0.6)');
        leaf(x, a + 5, b + 18, 24, 7, -1.0, '#a8dc68', 1.4); leaf(x, a + 8, b + 19, 24, 7, -1.9, '#8ed058', 1.4);
      }
      for (let k = 0; k < 5; k++) line(x, [[a + lean, top + 2], [a + lean + (k - 2) * 6, top - 17]], 2.6, k % 2 ? '#e8b44a' : '#c8842e');
    }
  }
  function sunflowers(x) {
    const R = mulberry32(15), G = 246;
    shadow(x, 180, G - 2, 172, 7);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
      const a = 36 + i * 45 + row * 22, h = (row ? 122 : 188) + R() * 24, c = G - h;
      const stem = `M${a} ${G}Q${a - 8} ${G - h * 0.5} ${a} ${c}`;
      inkCurve(x, stem, 9, 5.6, '#4a9a38');
      leaf(x, a - 3, G - h * 0.36, 34, 13, -2.7, '#5cac3e', 1.8); leaf(x, a - 3, G - h * 0.55, 34, 13, -0.45, '#7cc850', 1.8);
      for (let k = 0; k < 2; k++) for (let p = 0; p < 14; p++) leaf(x, a, c, k ? 27 : 32, 7, (p + k * 0.5) / 14 * TAU, k ? '#ffd83a' : '#ee9c1c', 1.5);
      solid(x, ovalPath(a, c, 13, 13), '#7a4420', 2, 3);
      for (let p = 0; p < 18; p++) { const t = p * 2.4, d = Math.sqrt(p) * 2.6; oval(x, a + Math.cos(t) * d, c + Math.sin(t) * d, 1.3, 1.3, p % 2 ? '#3a1c0c' : '#d8923c', 0); }
    }
  }
  function haystack(x) {
    const G = 292;
    shadow(x, 135, G, 126, 8);
    limb(x, [[135, 70], [135, 8]], [9, 7], '#8a5a34', 2.6);
    const p = P('M18 292Q0 150 92 56Q135 28 178 56Q270 150 252 292Q135 302 18 292Z'), R = mulberry32(3);
    solid(x, p, grad(x, 30, 60, 240, 290, '#ffe99a', '#f0c04c', '#b47c22'), 4, 8);
    x.save(); x.clip(p);
    for (let i = 0; i < 420; i++) {
      const a = R() * 270, b = 30 + R() * 262;
      line(x, [[a, b], [a + (a - 135) * 0.07 + R() * 6 - 3, b + 16 + R() * 14]], 2, ['#a8741e', '#fff0b4', '#d49c34'][i % 3]);
    }
    for (const y of [130, 206]) { inkCurve(x, `M0 ${y}Q135 ${y + 34} 270 ${y}`, 7, 4, '#c8923a'); }
    x.restore(); paint(x, p, null, 4);
    limb(x, [[222, 296], [196, 116]], [6, 5], '#b87c46', 2.2);
    for (const d of [-13, 0, 13]) curve(x, `M196 118Q${196 + d * 1.2} 104 ${191 + d} 78`, 4, '#5a5660');
  }

  // ---- buildings ------------------------------------------------------------------------------
  // (u, v) in a four-cornered wall seen at an angle; corners go round from the top left
  const quadMap = (a, b, c, d) => (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v);
  // paints fn in a flat w x h space laid onto part of such a wall
  function onQuad(x, m, u0, v0, u1, v1, w, h, fn) {
    const o = m(u0, v0), r = m(u1, v0), d = m(u0, v1);
    x.save(); x.transform((r[0] - o[0]) / w, (r[1] - o[1]) / w, (d[0] - o[0]) / h, (d[1] - o[1]) / h, o[0], o[1]);
    fn(); x.restore();
  }
  function tiledQuad(x, m, nu, nv, R, cols) {
    const shape = polyPath([m(0, 0), m(1, 0), m(1, 1), m(0, 1)]);
    solid(x, shape, cols[0], 4, 0);
    x.save(); x.clip(shape);
    for (let r = nv - 1; r >= 0; r--) for (let i = -1; i <= nu; i++) {
      const u = (i + (r % 2) * 0.5) / nu, v = r / nv, s = 1 / nu, t = 1 / nv;
      const a = m(u, v - t * 0.3), b = m(u + s, v - t * 0.3), c = m(u + s, v + t * 0.7), d = m(u, v + t * 0.7), e = m(u + s / 2, v + t * 1.35);
      paint(x, P(`M${a}L${b}L${c}Q${e} ${d}Z`), cols[Math.floor(R() * cols.length)], 1.4, 'rgba(60,16,10,0.75)');
    }
    x.fillStyle = grad(x, 0, m(0, 0)[1], 0, m(0, 1)[1], 'rgba(255,226,160,0.3)', 'rgba(255,226,160,0)', 'rgba(60,10,40,0.26)'); x.fill(shape);
    x.restore(); paint(x, shape, null, 4);
  }
  const SHINGLE = ['#9a8468', '#a8937a', '#8a7458', '#b8a284', '#7c684e'];

  // A long Podravina house, gable end to the traveller, its yard side running back along the road.
  function house(x, o) {
    const R = mulberry32(o.seed), B = 486, E = 306, L = 28, W = 300, mid = 164, top = 128;
    const back = p => lerp(p, [1000, B - 200], 0.21); // towards the point where the road vanishes
    shadow(x, 240, B - 6, 232, 12);
    const side = quadMap([W, E], back([W, E]), back([W, B]), [W, B]);
    const slope = quadMap([mid, top], back([mid, top]), back([W + 24, E + 16]), [W + 24, E + 16]);
    // the chimney stands on the ridge, a stork's nest on top of it
    const ch = back([mid, top]);
    solid(x, boxPath(ch[0] - 62, ch[1] - 48, 30, 80), '#e0c8a4', 3, 4);
    for (let i = 0; i < 5; i++) line(x, [[ch[0] - 60, ch[1] - 38 + i * 12], [ch[0] - 34, ch[1] - 38 + i * 12]], 1.4, 'rgba(110,70,40,0.6)');
    if (o.stork) {
      const nx = ch[0] - 47, ny = ch[1] - 50;
      solid(x, ovalPath(nx, ny, 36, 11), '#9a7040', 3, 3);
      for (let i = 0; i < 26; i++) { const a = nx - 34 + R() * 66; line(x, [[a, ny - 2 + R() * 8], [a + R() * 20 - 10, ny - 9 - R() * 5]], 2, R() < 0.5 ? '#5a3a1c' : '#c89a5a'); }
      x.save(); x.translate(nx + 2, ny - 6); x.scale(1.7, 1.7); nestStork(x); x.restore();
    }
    const walls = (m, front) => {
      const shape = polyPath([m(0, 0), m(1, 0), m(1, 1), m(0, 1)]);
      if (o.logs) {
        solid(x, shape, '#6e4628', 4, 0);
        for (let i = 0; i < 9; i++) {
          const a = m(0, i / 9), b = m(1, i / 9), c = m(1, (i + 0.8) / 9), d = m(0, (i + 0.8) / 9);
          paint(x, polyPath([a, b, c, d]), shade(['#b87c46', '#a86e3c', '#c28a52'][i % 3], front ? 1 : 0.84), 1.8);
          curve(x, `M${m(0.05, (i + 0.3) / 9)}Q${m(0.5, (i + 0.5) / 9)} ${m(0.95, (i + 0.25) / 9)}`, 1.3, 'rgba(70,34,12,0.5)');
          line(x, [m(0, (i + 0.9) / 9), m(1, (i + 0.9) / 9)], 3, '#efe2c4');
        }
        paint(x, shape, null, 4);
      } else {
        solid(x, shape, front ? grad(x, 0, E, 0, B, shade(o.tone, 0.84), o.tone, o.tone) : shade(o.tone, 0.86), 4, 3, 0.12, 0.4);
        for (let i = 0; i < 30; i++) { const p = m(0.06 + R() * 0.8, R() * 0.8); curve(x, `M${p}q9 ${R() * 3 - 1.5} 16 0`, 1.8, 'rgba(150,110,60,0.18)'); }
        solid(x, polyPath([m(0, 0.86), m(1, 0.86), m(1, 1), m(0, 1)]), front ? o.plinth : shade(o.plinth, 0.86), 3, 2.4);
      }
    };
    walls(side, false);
    onQuad(x, side, 0.12, 0.24, 0.4, 0.66, 24, 23, () => win(x, 0, 0));
    onQuad(x, side, 0.56, 0.2, 0.84, 0.99, 40, 70, () => {
      solid(x, P('M4 70V14Q20 2 36 14V70Z'), '#8a5230', 2.4, 3);
      for (const a of [14, 26]) line(x, [[a, 10], [a, 69]], 1.2, 'rgba(50,24,10,0.7)');
      solid(x, heartPath(20, 28, 7), '#e63a30', 1.4, 1); oval(x, 31, 44, 2, 2, '#f6d23c', 1);
    });
    walls(quadMap([L, E], [W, E], [W, B], [L, B]), true);
    for (const a of [66, 194]) { x.save(); x.translate(a, E + 52); x.scale(2.5, 2.7); win(x, 0, 0); x.restore(); }

    // carved wooden gable with the sun on it
    const gable = polyPath([[L - 10, E + 4], [mid, top + 14], [W + 10, E + 4]]);
    solid(x, gable, grad(x, 0, top, 0, E, '#cc9050', '#965c2e'), 4, 5);
    x.save(); x.clip(gable);
    for (let i = 0; i < 17; i++) line(x, [[mid, top + 40], [L - 30 + i * 21, E + 6]], 2.2, 'rgba(70,34,12,0.65)');
    x.restore();
    solid(x, ovalPath(mid, E - 62, 21, 21), '#f6d23c', 3, 3.4);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line(x, [[mid + Math.cos(a) * 26, E - 62 + Math.sin(a) * 26], [mid + Math.cos(a) * 35, E - 62 + Math.sin(a) * 35]], 3.4, '#f6d23c'); }
    if (o.logs) solid(x, heartPath(mid, E - 62, 14), '#e63a30', 2.2, 2); else flower(x, mid, E - 62, 14, '#e63a30', '#fff0b0', 6);
    for (const [q, c] of [[-86, '#e63a30'], [86, '#e63a30'], [-54, '#3a72cc'], [54, '#3a72cc']]) flower(x, mid + q, E - 20, 9, c, '#f6c42c');

    tiledQuad(x, slope, 9, 9, R, o.roof);
    // the painted boards along the front edge of the roof
    const barge = `M${L - 24} ${E + 18}L${mid} ${top - 2}L${W + 24} ${E + 18}`;
    inkCurve(x, barge, 17, 10.5, '#eeb866');
    for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10; for (const q of [-1, 1]) oval(x, mid + q * 156 * t, top + (E + 18 - top) * t, 3.4, 3.4, i % 2 ? '#3a72cc' : '#e63a30', 1.2); }
    // corn and paprika drying under the eaves
    for (let i = 0; i < 5; i++) { solid(x, ovalPath(L + 14 + i * 9, E + 28, 4.4, 11), i % 2 ? '#f6b42a' : '#ffd048', 1.6, 1.4); leaf(x, L + 14 + i * 9, E + 18, 9, 3, -1.9, '#e8dca0', 0.8); }
    for (let i = 0; i < 6; i++) leaf(x, mid, E + 14 + i * 9, 13, 5, i % 2 ? 0.9 : 2.2, '#dc2a20', 1.2);
    for (let i = 0; i < 26; i++) { const a = L + R() * 272, l = 9 + R() * 13; curve(x, `M${a} ${B + 2}q0 ${-l * 0.6} ${R() * 8 - 4} ${-l}`, 3, ['#3c8a30', '#6cc04a', '#8ad05c'][i % 3]); }
    for (let i = 0; i < 6; i++) flower(x, L + 12 + i * 50 + R() * 20, B - 14, 7, ['#f0382e', '#fffaf0', '#ffd43a', '#f07ab0'][i % 4]);
  }
  const HOUSES = [
    { seed: 1, tone: '#fdf6e4', plinth: '#5a86c0', roof: ROOF, stork: true },
    { seed: 2, tone: '#ffe2a0', plinth: '#a8623a', roof: ROOF },
    { seed: 3, tone: '#cfe4f4', plinth: '#4a7ab8', roof: ['#a84428', '#b8502e', '#983a22', '#c45e38'] },
  ];
  const LOGHOUSES = [
    { seed: 4, logs: true, roof: SHINGLE },
    { seed: 5, logs: true, roof: ['#d8b45c', '#c8a048', '#e8c878', '#b88e3a'], stork: true },
  ];

  // The old fort in Đurđevac, home of the Picok legend.
  function fort(x) {
    const R = mulberry32(9), G = 392;
    shadow(x, 240, G - 2, 232, 8);
    wall(x, 22, 218, 320, 172, '#fbeecb', R);
    for (let i = 0; i < 26; i++) paint(x, boxPath(28 + R() * 290, 226 + R() * 150, 22, 11, 3), ['#e8cc98', '#f2dcb0', '#dcbc88'][i % 3], 1.4, 'rgba(110,70,40,0.6)');
    solid(x, boxPath(18, 366, 328, 24, 3), '#c8a878', 3.4, 4);
    tiles(x, polyPath([[4, 226], [42, 146], [326, 146], [356, 226]]), 0, 146, 360, 226, 20, R, ROOF);
    for (const a of [48, 102, 236, 290]) {
      solid(x, archPath(a - 5, 306, 36, 54), '#fff6da', 2.4, 2); paint(x, archPath(a, 302, 26, 44), '#3a4a80', 2.4);
      line(x, [[a + 13, 262], [a + 13, 300]], 2, '#ffd870');
    }
    solid(x, archPath(146, G - 4, 72, 104), '#e0c08c', 3.2, 4);
    const gate = archPath(155, G - 4, 54, 90);
    solid(x, gate, '#8a4a26', 3, 4);
    for (const a of [168, 182, 196]) line(x, [[a, 300], [a, G - 5]], 1.8, 'rgba(40,18,8,0.8)');
    for (const b of [326, 360]) line(x, [[157, b], [207, b]], 4, '#4a4450');
    wall(x, 338, 128, 124, 262, '#fdf3d8', R);
    for (const a of [338, 448]) for (let i = 0; i < 12; i++) solid(x, boxPath(a, 132 + i * 21, 14, i % 2 ? 14 : 17), '#e4c490', 1.5, 1.4);
    for (let i = 0; i < 6; i++) solid(x, boxPath(332 + i * 24, 112, 16, 26, 2), '#eacb90', 2.4, 2);
    tiles(x, polyPath([[330, 116], [400, 18], [470, 116]]), 320, 18, 480, 116, 18, R, ROOF);
    for (const y of [160, 236, 312]) { solid(x, archPath(382, y + 42, 36, 48), '#fff6da', 2.4, 2); paint(x, archPath(387, y + 38, 26, 38), y === 236 ? '#ffd25a' : '#3a4a80', 2.2); }
    line(x, [[400, 22], [400, -4]], 5, INK);
    solid(x, P('M402 -2Q424 -8 446 4Q428 12 402 14Z'), '#e02a26', 2.2, 2);
  }

  function wellSweep(x) {
    x.save(); x.translate(74, 446); x.scale(2.5, 2.7); shadow(x, 8, -1, 70, 3); well(x, 0, 0); x.restore();
  }
  function waysideCross(x) {
    const G = 432, R = mulberry32(4);
    shadow(x, 80, G, 56, 6);
    limb(x, [[80, G], [80, 62]], [17, 15], '#a8683a', 3.4);
    limb(x, [[26, 142], [134, 142]], [14, 14], '#a8683a', 3.4);
    for (const s of [-1, 1]) oval(x, 80 + s * 57, 142, 5, 7, '#f0b830', 2.2);
    solid(x, P('M34 92L80 40L126 92L112 96L80 62L48 96Z'), '#d8603a', 3.4, 4);
    solid(x, P('M72 146Q80 138 88 146L86 196Q80 204 74 196Z'), '#f8dcb4', 2.2, 2);
    limb(x, [[48, 138], [80, 148], [112, 138]], [5, 7, 5], '#f8dcb4', 1.8);
    solid(x, ovalPath(80, 136, 8, 9), '#f8dcb4', 2, 2); curve(x, 'M71 132Q80 122 89 132', 4, '#7a4a24');
    solid(x, P('M70 172H90L88 186H72Z'), '#fffdf4', 1.8, 1.6);
    solid(x, boxPath(52, 398, 56, 34, 5), '#c4bcbe', 3, 4);
    for (let i = 0; i < 22; i++) leaf(x, 34 + R() * 92, G - 2 - R() * 34, 15, 6, -Math.PI * R(), ['#4a9a38', '#6cbc48', '#2f7a2c'][i % 3], 1.3);
    for (let i = 0; i < 11; i++) flower(x, 34 + i * 9.2, G - 12 - (i % 3) * 13, 8.4, ['#f0382e', '#fffaf0', '#ffd43a', '#4a80e0', '#f07ab0'][i % 5]);
  }

  // ---- animals ----------------------------------------------------------------------------------
  function cow(x, f) {
    // a Simmental at pasture, facing the road's far end; her tail and jaw move
    const G = 170, sw = [-10, 0, 10, 0][f], chew = f % 2 * 2;
    shadow(x, 130, G - 2, 112, 7);
    for (const [a, k] of [[84, 0.82], [184, 0.82], [64, 1], [168, 1]]) { limb(x, [[a, 104], [a - 1, 136], [a, 160]], [20, 13, 11], shade('#fbf4e6', k), 2.4); solid(x, boxPath(a - 7, 156, 14, 11, 2), '#4a3428', 2, 1.6); }
    inkCurve(x, `M208 66Q${228 + sw * 0.4} 90 ${222 + sw} 128`, 9, 5, '#f4e8d4');
    solid(x, ovalPath(222 + sw, 136, 7, 12), '#8a4a26', 2, 2);
    solid(x, P('M152 124Q168 146 186 122Z'), '#f8a8b0', 2.2, 2);
    const body = P('M44 62Q70 42 130 48Q196 40 210 66Q222 100 204 120Q130 138 62 120Q40 100 44 62Z');
    solid(x, body, '#fbf4e6', 3, 7);
    x.save(); x.clip(body);
    for (const d of ['M96 40Q140 30 156 60Q150 92 118 88Q92 76 96 40Z', 'M178 50Q216 46 222 84Q200 104 184 90Q170 70 178 50Z', 'M60 92Q88 84 98 112Q84 134 62 126Z']) solid(x, P(d), '#c0683a', 2, 4);
    x.restore(); paint(x, body, null, 3);
    limb(x, [[70, 74], [50, 58]], [40, 32], '#fbf4e6', 0);
    solid(x, P('M62 40Q82 34 84 46Q74 56 60 52Z'), '#c0683a', 2.2, 2);
    for (const d of ['M36 38Q24 26 30 12Q38 24 46 32Z', 'M56 34Q62 20 74 16Q70 32 64 40Z']) solid(x, P(d), '#f0dca8', 2.2, 2);
    solid(x, P(`M30 40Q48 28 66 40Q72 62 56 82Q40 ${98 + chew} 22 ${88 + chew}Q12 78 22 62Z`), '#c0683a', 3, 5);
    solid(x, P('M42 36Q52 34 54 42Q46 66 34 80Q26 74 32 58Z'), '#fbf4e6', 0, 0);
    solid(x, ovalPath(24, 84 + chew, 15, 12, -0.3), '#f8b8b0', 2.4, 3);
    oval(x, 17, 82 + chew, 2.4, 3, '#7a3a3a', 0); oval(x, 28, 85 + chew, 2.4, 3, '#7a3a3a', 0);
    oval(x, 34, 56, 5, 6, '#fff', 1.6); oval(x, 33, 57, 3, 4, INK, 0);
    inkCurve(x, 'M62 84Q72 94 80 80', 6, 3, '#c8322a');
    solid(x, P('M62 94Q70 86 78 94L80 108H60Z'), '#f0b830', 2.2, 2.4);
  }
  function geese(x, f) {
    // they waddle on the spot, each a step ahead of the next
    for (const [a, b, s, k] of [[186, 28, 2.3, 0], [90, 36, 2.4, 1], [2, 34, 2.4, 2]]) {
      x.save(); x.translate(a, b); x.scale(s, s); shadow(x, 21, 44, 19, 2.6); goose(x, (f + k) % 4); x.restore();
    }
  }
  function picok(x) {
    const G = 316;
    shadow(x, 120, G, 84, 7);
    solid(x, boxPath(56, 238, 128, 78, 3), '#c4bcc4', 3.4, 5); solid(x, boxPath(44, 224, 152, 18, 4), '#dcd4d8', 3.4, 4); solid(x, boxPath(48, 302, 144, 14, 3), '#a8a0aa', 3, 3);
    solid(x, boxPath(72, 254, 96, 38, 4), '#f0b830', 2.6, 3); fitText(x, 'PICOK', 120, 274, 84, 24, '#7a1a14');
    x.save(); x.translate(4, 2); x.scale(3.75, 3.75); x.translate(1, 0); rooster(x); x.restore();
  }
  function dune(x) {
    const G = 162, R = mulberry32(10);
    const p = P(`M4 ${G}Q60 66 160 40Q230 22 292 58Q392 104 446 ${G}Z`);
    solid(x, p, grad(x, 0, 30, 0, G, '#ffeeb0', '#f4d488', '#dcb060'), 3.4, 7, 0.16, 0.4);
    x.save(); x.clip(p);
    solid(x, P(`M236 34Q262 78 226 104Q200 130 250 ${G}H460V60Z`), 'rgba(196,140,72,0.42)', 0, 0);
    for (let i = 0; i < 11; i++) curve(x, `M${10 + i * 4} ${66 + i * 11}q50 -12 100 0t100 0t100 0t120 4`, 2.2, i % 2 ? 'rgba(180,120,50,0.4)' : 'rgba(255,250,214,0.7)');
    x.restore(); paint(x, p, null, 3.4);
    for (const [a, b] of [[118, 58], [150, 46], [300, 64], [350, 88], [70, 98], [250, 118]]) for (let k = -4; k <= 4; k++) curve(x, `M${a} ${b + 4}q${k * 1.4} -14 ${k * 4.4} ${-22 - R() * 12 + Math.abs(k) * 2}`, 2.8, ['#6a8a34', '#a8b850', '#4a7030'][(k + 4) % 3]);
    for (const [a, b] of [[190, 90], [330, 128]]) { flower(x, a, b, 8, '#8a5ac0', '#ffd43a', 6); leaf(x, a, b + 6, 15, 5, 0.5, '#7a9a3a', 1.2); }
  }

  // ---- signs --------------------------------------------------------------------------------------
  function placeSign(x, name) {
    const G = 238;
    shadow(x, 140, G - 2, 104, 4);
    for (const a of [70, 210]) limb(x, [[a, G - 2], [a, 110]], [10, 10], '#a8683a', 2.6);
    solid(x, boxPath(8, 18, 264, 114, 12), grad(x, 0, 18, 0, 132, '#d8944e', '#a8622e'), 4, 5);
    paint(x, boxPath(18, 28, 244, 94, 7), '#fffaf0', 3);
    x.lineWidth = 2.2; x.strokeStyle = '#d0261e'; x.stroke(boxPath(24, 34, 232, 82, 5));
    fitText(x, name.toUpperCase(), 140, 78, 208, 46, INK);
    for (const s of [-1, 1]) { leaf(x, 140 + s * 118, 24, 18, 6, s > 0 ? 2.6 : 0.5, '#5cac3e', 1.4); flower(x, 140 + s * 122, 22, 13, '#f0382e'); flower(x, 140 + s * 104, 17, 8, '#fffaf0'); }
  }
  function townGate(x, name, sub, goal) {
    // two flower-wound posts and a painted beam over the road
    const G = 392, R = mulberry32(name.length);
    for (const c of [40, 640]) {
      shadow(x, c, G - 4, 40, 7);
      solid(x, boxPath(c - 19, 66, 38, G - 70, 5), grad(x, c - 19, 0, c + 19, 0, '#d8944e', '#b06a34', '#8a4c24'), 3.4, 5);
      for (let i = 0; i < 6; i++) curve(x, `M${c - 10 + i * 4} ${90 + i * 40}q4 24 -2 50`, 1.6, 'rgba(80,40,16,0.5)');
      const wind = y => c + Math.sin(y / 15) * 19;
      for (const [w, col] of [[8, INK], [4.6, '#3c8a30']]) { x.beginPath(); for (let y = 74; y < G - 8; y += 4) x.lineTo(wind(y), y); x.lineWidth = w; x.strokeStyle = col; x.stroke(); }
      for (let y = 78, i = 0; y < G - 8; y += 9, i++) leaf(x, wind(y), y, 17, 6, i * 1.9, ['#4a9a38', '#6cbc48', '#8ad05c'][i % 3], 1.3);
      for (let y = 88, i = 0; y < G - 8; y += 27, i++) flower(x, wind(y), y, 11, ['#f0382e', '#fffaf0', '#ffd43a', '#4a80e0'][i % 4], i % 4 === 2 ? '#e08a1c' : '#ffd43a');
    }
    // the beam: carved crest, name board, embroidered border
    solid(x, P('M14 92Q30 60 120 60Q230 60 262 30Q300 6 340 6Q380 6 418 30Q450 60 560 60Q650 60 666 92Z'), goal ? '#f0b830' : '#3a72cc', 4, 6);
    solid(x, heartPath(340, 40, 22), '#e63a30', 3, 3); paint(x, boxPath(326, 36, 28, 7, 3), '#fffaf0', 0);
    for (const s of [-1, 1]) { tulip(x, 340 + s * 52, 46, 15, '#f4e2b0'); flower(x, 340 + s * 104, 74, 13, '#fffaf0'); flower(x, 340 + s * 190, 78, 12, '#ffd43a', '#e63a30'); leaf(x, 340 + s * 120, 76, 26, 8, s > 0 ? 0 : Math.PI, '#8ad05c', 1.4); leaf(x, 340 + s * 206, 80, 26, 8, s > 0 ? 0 : Math.PI, '#8ad05c', 1.4); }
    solid(x, boxPath(6, 88, 668, 106, 8), grad(x, 0, 88, 0, 194, '#ee4636', '#c4221e'), 4, 5);
    x.lineWidth = 2.4; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(14, 96, 652, 90, 5));
    vez(x, 20, 168, 640, 14); paint(x, boxPath(20, 168, 640, 14), null, 2);
    fitText(x, name.toUpperCase(), 340, 134, 430, 56, '#fff8e4', INK, 9);
    for (const s of [-1, 1]) { fitText(x, sub, 340 + s * 268, 134, 100, 22, '#ffe08a', INK, 5); }
    if (goal) for (let i = 0; i < 44; i++) for (let r = 0; r < 2; r++) paint(x, boxPath(10 + i * 15, 192 + r * 12, 15, 12), (i + r) % 2 ? '#fffaf0' : INK, 0);
    // a garland hanging under it
    const top = goal ? 218 : 196;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = 62 + t * 556, b = top + Math.sin(t * Math.PI) * 34;
      leaf(x, a, b, 15, 5, i * 2.1, i % 2 ? '#4a9a38' : '#8ad05c', 1.2);
      if (i % 2 === 0) flower(x, a, b + 2, 9, ['#f0382e', '#fffaf0', '#ffd43a', '#4a80e0', '#f07ab0'][(i / 2) % 5], '#ffd43a');
    }
    for (let i = 0; i < 30; i++) for (const c of [40, 640]) curve(x, `M${c - 34 + R() * 68} ${G}q0 -9 ${R() * 8 - 4} ${-10 - R() * 14}`, 2.6, ['#3c8a30', '#6cc04a', '#8ad05c'][i % 3]);
  }
  function billboard(x, b) {
    const G = 312;
    shadow(x, 240, G, 186, 5);
    for (const a of [92, 388]) limb(x, [[a, G], [a, 190]], [22, 20], '#a8683a', 3.4);
    solid(x, boxPath(6, 8, 468, 206, 14), grad(x, 0, 8, 0, 214, '#d8944e', '#a8622e'), 4, 6);
    paint(x, boxPath(20, 22, 440, 178, 8), b.bg, 3);
    vez(x, 24, 26, 432, 17); vez(x, 24, 179, 432, 17);
    fitText(x, b.t1, 240, 90, 376, 46, b.fg, b.stroke, 8);
    fitText(x, b.t2, 240, 145, 330, 25, b.fg, b.stroke, 5);
    for (const s of [-1, 1]) {
      const c = 240 + s * 194;
      inkCurve(x, `M${c} 170Q${c + s * 4} 150 ${c} 132`, 5, 2.6, '#5cac3e');
      leaf(x, c, 166, 22, 7, -0.7, '#6cbc48', 1.3); leaf(x, c, 166, 22, 7, -2.4, '#4a9a38', 1.3); tulip(x, c, 126, 15, '#f0382e');
    }
  }

  // ---- small things in the grass; nothing here can be hit ---------------------------------------
  function tuft(x, v) {
    const R = mulberry32(80 + v), G = 62, dry = v === 3;
    for (let i = 0; i < 26; i++) {
      const a = 14 + R() * 92, l = 16 + R() * 30;
      curve(x, `M${a} ${G}q${R() * 4 - 2} ${-l * 0.6} ${R() * 22 - 11} ${-l}`, 4, (dry ? ['#a88a3a', '#d8bc5c', '#7a8a3a', '#f0dc8c'] : ['#2f7a2c', '#5cb040', '#3f9434', '#8ad458'])[i % 4]);
    }
    if (dry) return;
    const bloom = [['#fffaf0', '#ffd43a'], ['#f0382e', '#3a1c14'], ['#4a80e0', '#ffd43a']][v];
    for (let i = 0; i < 6; i++) {
      const a = 18 + i * 17 + R() * 6, b = 14 + R() * 26;
      line(x, [[a, G], [a, b]], 3, '#2f7a2c'); flower(x, a, b, 10, bloom[0], bloom[1], v === 0 ? 7 : 5);
    }
  }
  function reeds(x) {
    const R = mulberry32(90), G = 128;
    for (let i = 0; i < 30; i++) {
      const a = 14 + R() * 132, l = 50 + R() * 50, b = a + R() * 24 - 12;
      curve(x, `M${a} ${G}Q${a} ${G - l * 0.6} ${b} ${G - l}`, 5, ['#3f8a3a', '#6cb04a', '#a0cc60'][i % 3]);
      if (i % 4 === 0) solid(x, ovalPath(b, G - l - 6, 5, 15), '#8a4e28', 2, 2);
    }
  }
  function pumpkins(x) {
    const G = 74;
    shadow(x, 80, G - 2, 74, 5);
    for (const [a, r, c] of [[42, 26, '#f08a28'], [112, 32, '#f6a030'], [76, 21, '#e87420']]) {
      for (const k of [-0.62, 0.62, -0.3, 0.3, 0]) solid(x, ovalPath(a + k * r, G - r * 0.8, r * 0.52, r * 0.78), c, 2.2, 4);
      limb(x, [[a, G - r * 1.5], [a + 5, G - r * 1.8]], [6, 5], '#5a9a3a', 1.8);
    }
    leaf(x, 60, G - 4, 30, 12, -0.5, '#5cac3e', 1.6); leaf(x, 84, G - 6, 30, 12, -2.4, '#4a9a38', 1.6);
  }
  function scarecrow(x) {
    const G = 252, R = mulberry32(70);
    shadow(x, 100, G - 2, 36, 5);
    limb(x, [[100, G], [100, 90]], [10, 9], '#a8683a', 2.6);
    limb(x, [[14, 112], [186, 106]], [9, 9], '#a8683a', 2.6);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) line(x, [[100 + s * 80, 109], [100 + s * (92 + R() * 10), 98 + R() * 24]], 2.6, i % 2 ? '#f0d070' : '#c89430');
    solid(x, P('M30 96L170 92L168 124L132 124L138 190L62 190L68 126L32 128Z'), '#3a72cc', 3, 5);
    solid(x, boxPath(108, 150, 22, 22, 2), '#f0c23a', 2, 2); solid(x, boxPath(72, 132, 18, 18, 2), '#e0382e', 2, 2);
    for (let i = 0; i < 16; i++) line(x, [[66 + i * 4.6, 188], [62 + i * 5, 202 + R() * 10]], 2.6, i % 2 ? '#f0d070' : '#c89430');
    solid(x, ovalPath(100, 66, 26, 27), '#f4dca4', 3, 4);
    for (const a of [90, 110]) { line(x, [[a - 4, 58], [a + 4, 66]], 2.6, INK); line(x, [[a + 4, 58], [a - 4, 66]], 2.6, INK); }
    solid(x, P('M98 66L118 74L98 76Z'), '#f08a28', 2, 1.4); curve(x, 'M88 80Q100 90 112 80', 2.6, INK);
    solid(x, P('M60 46Q100 34 140 46Q136 54 100 54Q64 54 60 46Z'), '#7a4a28', 2.6, 2.4); solid(x, P('M76 44Q78 12 92 10L112 14Q122 22 124 44Z'), '#8a5630', 2.8, 4);
    paint(x, P('M76 36Q100 44 123 36L124 45Q100 50 76 45Z'), '#e0382e', 1.8);
  }
  function meadowStork(x) {
    const G = 156;
    shadow(x, 60, G - 2, 34, 4);
    x.save(); x.translate(44, G - 2); x.scale(2.5, 2.9);
    for (const a of [-1, 3]) limb(x, [[a, 0], [a, -16]], [1.8, 1.8], '#ee4a26', 0.9);
    x.translate(0, -4); nestStork(x); x.restore();
  }

  // Villagers cheering at the gates: hats, headscarves and handkerchiefs in the air.
  function crowd(x, f) {
    const G = 208;
    shadow(x, 170, G - 2, 164, 7);
    const folk = [
      { x: 44, s: 1, coat: '#2c2a3c', hat: '#2a2430', man: true }, { x: 106, s: 0.94, coat: '#fbf6e8', scarf: '#e0302a' }, { x: 166, s: 0.72, coat: '#4a80e0', hat: '#e8c04a', man: true },
      { x: 226, s: 0.97, coat: '#fbf6e8', scarf: '#f0b830' }, { x: 292, s: 1.04, coat: '#a8482e', hat: '#4a7a3a', man: true },
    ];
    folk.forEach((p, i) => {
      const t = (f + i * 1.5) / 4 * TAU, hop = Math.max(0, Math.sin(t)) * 9, wave = Math.cos(t) * 9;
      x.save(); x.translate(p.x, G - 4 - hop); x.scale(p.s, p.s);
      for (const s of [-1, 1]) limb(x, [[s * 9, -46], [s * 10, -6]], [16, 12], p.man ? '#f6f0de' : '#c8322a', 2.4);
      if (!p.man) { solid(x, P('M-20 -84L20 -84L34 -16Q0 -6 -34 -16Z'), i === 1 ? '#c8322a' : '#2f62b8', 2.6, 5); solid(x, P('M-13 -78L13 -78L19 -22Q0 -16 -19 -22Z'), '#fbf6e8', 2, 3); for (let k = -1; k <= 1; k++) flower(x, k * 10, -30, 5, '#e0302a'); }
      solid(x, P('M-22 -112Q0 -124 22 -112L20 -62L-20 -62Z'), p.coat, 2.8, 5);
      if (p.man) { solid(x, P('M-7 -116L7 -116L4 -64L-4 -64Z'), '#fbf6e8', 1.8, 1.6); solid(x, boxPath(-21, -72, 42, 10, 3), '#d62a22', 2.2, 2); } else { flower(x, -10, -96, 6, '#e0302a'); flower(x, 10, -96, 6, '#e0302a'); }
      const arm = p.man ? '#fbf6e8' : '#fffdf6';
      for (const s of [-1, 1]) {
        const h = [s * 30 + wave * (s > 0 ? 1 : 0.6), -158 + (s > 0 ? 0 : 8)];
        limb(x, [[s * 19, -106], [s * 33, -128], h], [15, 14, 10], arm, 2.4);
        solid(x, ovalPath(h[0], h[1] - 5, 7, 7), '#f6bd90', 2.2, 2);
      }
      if (!p.man) solid(x, P(`M${30 + wave} -166Q${44 + wave * 1.6} -184 ${60 + wave * 1.6} -172Q${50 + wave} -160 ${30 + wave} -160Z`), i === 1 ? '#fffdf6' : '#f8a0b8', 2, 2);
      solid(x, ovalPath(0, -134, 19, 20), '#f6bd90', 2.8, 4);
      for (const s of [-1, 1]) { glow(x, s * 11, -128, 7, 'rgba(232,62,58,0.75)', 'rgba(232,62,58,0)'); oval(x, s * 7, -138, 2.4, 3.2, INK, 0); }
      paint(x, P('M-7 -125Q0 -122 7 -125Q5 -115 0 -115Q-5 -115 -7 -125Z'), '#8a1a1a', 1.6);
      if (p.man) {
        if (i !== 2) solid(x, P('M0 -129Q-10 -134 -18 -127Q-10 -120 0 -126Q10 -120 18 -127Q10 -134 0 -129Z'), '#5a3a22', 1.6, 1.4);
        solid(x, P('M-15 -146Q-15 -170 0 -168Q15 -170 15 -146Z'), p.hat, 2.6, 4); solid(x, P('M-28 -147Q0 -156 28 -147Q0 -138 -28 -147Z'), p.hat, 2.6, 2.4);
      } else {
        const k = P('M-22 -128Q-24 -158 0 -158Q24 -158 22 -128Q18 -148 0 -148Q-18 -148 -22 -128Z');
        solid(x, k, p.scarf, 2.6, 3); for (const a of [-13, 0, 13]) flower(x, a, -152 + Math.abs(a) * 0.3, 4.4, '#fffaf0');
        solid(x, P('M-8 -116L8 -116L0 -106Z'), p.scarf, 2, 1.6);
      }
      x.restore();
    });
  }
  // a stall at the fair, under a striped awning
  function stall(x, v) {
    const G = 276, a = ['#e0302a', '#2f62b8', '#3a9a48'][v];
    shadow(x, 160, G - 2, 154, 7);
    for (const c of [24, 296]) limb(x, [[c, G - 2], [c, 70]], [11, 10], '#a8683a', 2.8);
    solid(x, boxPath(18, 170, 284, 102, 6), '#c8844a', 3.4, 5);
    vez(x, 24, 176, 272, 18); paint(x, boxPath(24, 176, 272, 18), null, 2.2);
    for (let i = 0; i < 6; i++) { solid(x, boxPath(28 + i * 45, 204, 40, 62, 3), i % 2 ? '#d8944e' : '#b8743a', 2, 3); if (v !== 1) solid(x, heartPath(48 + i * 45, 234, 12), i % 2 ? '#e63a30' : '#f6d23c', 2, 2); else tulip(x, 48 + i * 45, 236, 12, '#e63a30'); }
    for (let i = 0; i < 9; i++) {
      const c = 40 + i * 30;
      if (v === 0) { solid(x, heartPath(c, 122 + (i % 2) * 14, 13), '#e02420', 2.2, 2.4); flower(x, c, 122 + (i % 2) * 14, 5, '#fffaf0'); }
      else if (v === 1) { solid(x, P(`M${c - 10} 168Q${c - 15} 146 ${c - 6} 140L${c + 6} 140Q${c + 15} 146 ${c + 10} 168Z`), i % 2 ? '#d8743a' : '#4a80c8', 2.2, 3); }
      else for (const [q, r] of [[-7, 0], [7, 0], [0, -11]]) solid(x, ovalPath(c + q, 160 + r, 8, 8), ['#ea3428', '#f6a030', '#8ac040'][i % 3], 2, 2.4);
    }
    for (let i = 0; i < 9; i++) {
      const l = 6 + i * 34.2;
      solid(x, P(`M${40 + i * 26.6} 22L${40 + (i + 1) * 26.6} 22L${l + 34.2} 86Q${l + 17} 108 ${l} 86Z`), i % 2 ? '#fffaf0' : a, 2.6, 3);
    }
    solid(x, boxPath(34, 14, 252, 12, 5), '#f0b830', 2.6, 2.4);
  }

  const GATE_SUB = ['START', ...Array(5).fill('+VREME'), 'SAJAM'];
  const BILLBOARDS = [
    { t1: 'KLET KOD DUDEKA', t2: 'vino • rakija • kobase', bg: '#fdf0cc', fg: '#a81e1e' },
    { t1: 'VELIKI SAJAM', t2: 'Koprivnica • v nedelju', bg: '#d8302a', fg: '#fff8e4', stroke: INK },
    { t1: 'NAIVA HLEBINE', t2: 'galerija slik na staklu', bg: '#2f62b8', fg: '#ffe08a', stroke: INK },
    { t1: 'PICOKIJADA', t2: 'Đurđevac', bg: '#f6c42c', fg: '#8a1414' },
    { t1: 'FRIŠKI SIR I VRHNJE', t2: 'pri Regici', bg: '#fffdf6', fg: '#2f7a2c' },
    { t1: 'KOVAČ ŠTEF', t2: 'potkove • kotači • lanci', bg: '#4a4458', fg: '#ffd43a', stroke: INK },
    { t1: 'PODRAVSKA SAHARA', t2: 'Đurđevački peski', bg: '#f4d488', fg: '#7a3a14' },
    { t1: 'GRUNTOVEC', t2: 'selo veselo', bg: '#3a9a48', fg: '#fff8e4', stroke: INK },
    { t1: 'VIRJANSKI SAJAM', t2: 'konji • krave • svinje', bg: '#fdf0cc', fg: '#2f4f9c' },
    { t1: 'NOVIGRAD', t2: 'Podravski • dobrodošli', bg: '#2f7a3c', fg: '#ffe08a', stroke: INK },
  ];

  // The third argument is each thing's width in the world, which the collisions go by.
  function build(scene) {
    const S = (key, lw, tw, th, draw, o) => sprite(scene, key, lw, tw, th, draw, o);
    S('topola', 80, 160, 680, poplar, { px: 1.5, frames: 2, variants: true });
    S('hrast', 300, 450, 450, (x, f) => (f ? appleTree(x) : oak(x)), { frames: 2, variants: true });
    S('vrba', 270, 400, 372, willow);
    S('bor', 120, 200, 430, pine, { frames: 2, variants: true });
    S('kuruza', 300, 450, 242, corn);
    S('suncokret', 240, 360, 252, sunflowers);
    S('kuca', 320, 480, 500, (x, f) => house(x, HOUSES[f]), { px: 2.2, frames: 3, variants: true, mirror: true });
    S('kuca2', 330, 480, 500, (x, f) => house(x, LOGHOUSES[f]), { px: 2.2, frames: 2, variants: true, mirror: true });
    S('crkva', 380, 360, 610, x => { shadow(x, 180, 600, 176, 9); x.scale(1.44, 1.59); church(x, 14, 378, mulberry32(21)); });
    S('djeram', 200, 345, 450, wellSweep);
    S('stog', 170, 270, 302, haystack);
    S('krava', 140, 255, 176, cow, { frames: 4, fps: 3, mirror: true });
    S('guske', 140, 300, 148, geese, { frames: 4, fps: 6 });
    S('raspelo', 70, 160, 440, waysideCross);
    S('utvrda', 460, 480, 410, x => { x.translate(0, 14); fort(x); });
    S('picok', 120, 240, 324, picok);
    S('dina', 360, 450, 168, dune);
    PLACES.forEach((p, i) => {
      S('tabla_' + i, 120, 280, 240, x => placeSign(x, p));
      S('vrata_' + i, 700, 680, 396, x => townGate(x, p, GATE_SUB[i], i === PLACES.length - 1), { px: 1.7 });
    });
    BILLBOARDS.forEach((b, i) => S('pano_' + i, 300, 480, 316, x => billboard(x, b), { px: 1.8 }));

    const NEAR = 0.425; // too small to be seen from further off
    S('trava', 60, 120, 66, tuft, { frames: 3, variants: true, sight: NEAR });
    S('suha', 60, 120, 66, x => tuft(x, 3), { sight: NEAR });
    S('trska', 80, 160, 132, reeds, { sight: NEAR });
    S('bundeve', 80, 160, 78, pumpkins, { sight: NEAR });
    S('strasilo', 100, 200, 256, scarecrow, { sight: NEAR });
    S('roda', 66, 116, 160, meadowStork, { mirror: true, sight: NEAR });
    S('puk', 170, 340, 212, crowd, { frames: 4, fps: 7 });
    S('stand', 240, 320, 280, stall, { frames: 3, variants: true });
  }

  return { build };
})();
