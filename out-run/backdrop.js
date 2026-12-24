'use strict';

// The light and the land behind the road. The race takes a day: it leaves Gruntovec in the morning
// and reaches the fair in Koprivnica at sunset. Each stage has a look of its own, and the colours
// run from one into the next at the checkpoints.

const Backdrop = (() => {
  const { INK, TAU, GREENS, POPLAR, WILLOW, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, blobs,
    clipBlobs, leaf, flower, limb, crown, letter, panel, fitText, vez, image } = Brush;

  const LOOP = 2048;              // the horizon comes round again after this many units
  const BASE = 128;               // where the land meets the plain in a horizon picture

  // sky from top to bottom, haze, the light on things (tint), the sun, the ground and the crops
  const LOOKS = [
    { name: 'jutro', sky: [0x5fa8e0, 0xb4dcec, 0xffe4b8], fog: 0xf8e8cc, tint: 0xfff0dc, cloud: 0xfff0e2, sun: [806, 206], sunTint: 0xffffff,
      grass: [0x92d256, 0x80c44a], sand: [0xf0d898, 0xe6ca84], crops: [0xf4d860, 0xa8dc6c, 0xe8a45c, 0x62b450, 0xd8e888], hills: ['#a8c4e0', '#8cb8b4', '#6a8cac'] },
    { name: 'drava', sky: [0x2f86da, 0x84c8f0, 0xdcf2f0], fog: 0xd6ece6, tint: 0xffffff, cloud: 0xffffff, sun: [742, 166], sunTint: 0xffffff,
      grass: [0x70c648, 0x5eb63c], sand: [0xf0d898, 0xe6ca84], crops: [0x8cd458, 0x50a848, 0xb8e070, 0x68bc4c, 0xf0dc6c], hills: ['#9cc4e4', '#7cb49c', '#5a8ab0'] },
    { name: 'pijesci', sky: [0x3f9ae6, 0xa4dcf4, 0xfff2c8], fog: 0xfaecc4, tint: 0xfffcec, cloud: 0xfffdf2, sun: [668, 156], sunTint: 0xffffff,
      grass: [0xa8d058, 0x98c44c], sand: [0xffe6a4, 0xf4d488], crops: [0xf4d860, 0xc8d868, 0xe8b45c, 0x8cc054, 0xfae890], hills: ['#b4cce0', '#a8c08c', '#7a96a8'] },
    { name: 'polja', sky: [0x2476d0, 0x74bef0, 0xe4f4dc], fog: 0xe2f0d0, tint: 0xffffff, cloud: 0xffffff, sun: [590, 160], sunTint: 0xffffff,
      grass: [0x7cc844, 0x6aba3a], sand: [0xf0d898, 0xe6ca84], crops: [0xffd23c, 0x58b048, 0xf08a3c, 0xffe470, 0x90d450], hills: ['#98c0e4', '#7cb088', '#5684ac'] },
    { name: 'predvecer', sky: [0x5a96d4, 0xf0dcb0, 0xffc878], fog: 0xfcd8a0, tint: 0xffe0b0, cloud: 0xffe6c8, sun: [420, 196], sunTint: 0xffe2b0,
      grass: [0xa8c446, 0x98b63c], sand: [0xf0d898, 0xe6ca84], crops: [0xf8c43c, 0xc0c84c, 0xe88a3c, 0x8cae3c, 0xffe07c], hills: ['#c0b8cc', '#b4ac7c', '#8c7c90'] },
    { name: 'suton', dusk: 1, sky: [0x43397e, 0xd8648c, 0xffb45c], fog: 0xf6a878, tint: 0xf6b69c, cloud: 0xffa89c, sun: [330, 262], sunTint: 0xffa060,
      grass: [0x7e9a4a, 0x708c44], sand: [0xd8a878, 0xcc9868], crops: [0xe8963c, 0x8a8c40, 0xc85c3c, 0x647c40, 0xf0b050], hills: ['#8c6aa4', '#7c5a78', '#5c4478'] },
  ];

  // Paints something at a, and again on the other side of the seam if it hangs over the edge.
  const wrap = (a, fn, m = 320) => { fn(a); if (a < m) fn(a + LOOP); if (a > LOOP - m) fn(a - LOOP); };
  const wave = (y0, ...parts) => a => { const t = a / LOOP * TAU; return y0 - parts.reduce((s, [n, amp, ph]) => s + Math.sin(n * t + ph) * amp, 0); };
  function under(f, H) { const p = new Path2D(); p.moveTo(0, H); for (let a = 0; a <= LOOP; a += 8) p.lineTo(a, f(a)); p.lineTo(LOOP, H); p.closePath(); return p; }
  function crest(x, f, lw, c) { x.beginPath(); for (let a = -8; a <= LOOP + 8; a += 8) x.lineTo(a, f(a)); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }

  // Bilogora: long blue hills beyond the plain
  function hills(x, look) {
    const H = 200, R = mulberry32(12);
    const rows = [[wave(96, [2, 28, 0], [5, 13, 1], [11, 5, 2]), look.hills[0]], [wave(140, [3, 16, 0.5], [7, 8, 2.2], [13, 4, 0]), look.hills[1]]];
    for (const [f, c] of rows) {
      const p = under(f, H);
      x.fillStyle = grad(x, 0, 50, 0, H, shade(c, 1.06), shade(c, 1.4)); x.fill(p);
      x.save(); x.clip(p);
      for (let i = 0; i < 190; i++) { const a = R() * LOOP, b = f(a) + 5 + R() * 44; oval(x, a, b, 9 + R() * 12, 3 + R() * 3.4, R() < 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(40,60,120,0.12)', 0); }
      x.restore();
      crest(x, f, 2, look.hills[2]);
    }
  }

  // ---- what stands on the horizon ---------------------------------------------------------------
  function strips(x, look, R, y0 = BASE - 4) {
    // far fields, laid like a patchwork towards the haze
    x.fillStyle = hex(look.grass[1]); x.fillRect(0, y0, LOOP, 60);
    for (let r = 0; r < 4; r++) for (let a = 0; a < LOOP;) {
      const w = 50 + R() * 120, y = y0 + r * 8, c = hex(look.crops[Math.floor(R() * 5)]);
      paint(x, polyPath([[a, y], [Math.min(LOOP, a + w), y], [Math.min(LOOP, a + w), y + 9], [a, y + 9]]), c, 0.9, 'rgba(50,40,30,0.45)');
      a += w;
    }
  }
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  function bush(x, a, h, R, cols = GREENS) { crown(x, [[a, BASE - h * 0.52, h * 0.62, h * 0.56]], 26, 3.2, R, cols, 1.5); }
  function poplar(x, a, h, R) {
    line(x, [[a, BASE], [a, BASE - h * 0.3]], 3, INK);
    crown(x, [[a, BASE - h * 0.55, h * 0.11, h * 0.44]], 46, 3, R, POPLAR, 1.5);
  }
  function cottage(x, a, s, wallC, roofC, lit) {
    x.save(); x.translate(a, BASE + 1); x.scale(s, s);
    solid(x, boxPath(-14, -15, 28, 16), wallC, 1.5, 1.6);
    solid(x, polyPath([[-18, -14], [-10, -28], [12, -28], [19, -14]]), roofC, 1.5, 1.6);
    for (const q of [-9, 3]) paint(x, boxPath(q, -10, 5.6, 6), lit ? '#ffe07a' : '#5a78a8', 1);
    x.restore();
  }
  function chapel(x, a, s, onion) {
    x.save(); x.translate(a, BASE + 1); x.scale(s, s);
    solid(x, boxPath(6, -20, 34, 21), '#fdf0d0', 1.5, 1.6); solid(x, polyPath([[4, -19], [10, -33], [36, -33], [43, -19]]), '#d05a3a', 1.5, 1.6);
    for (const q of [14, 26]) paint(x, boxPath(q, -14, 5, 9, 2.4), '#5a78a8', 1);
    solid(x, boxPath(-9, -48, 18, 49), '#fff8e4', 1.6, 2);
    paint(x, boxPath(-3, -42, 6, 9, 3), '#3a3450', 1); oval(x, 0, -27, 4, 4, '#fff', 1.1); paint(x, boxPath(-4, -11, 8, 12, 3), '#8a5230', 1);
    if (onion) solid(x, P('M-11 -48C-14 -60 -3 -61 -1.4 -72L1.4 -72C3 -61 14 -60 11 -48Z'), '#4aa684', 1.6, 2);
    else solid(x, polyPath([[-12, -47], [0, -76], [12, -47]]), '#d05a3a', 1.6, 2);
    line(x, [[0, -72], [0, -86]], 1.7, INK); line(x, [[-4, -81], [4, -81]], 1.7, INK);
    x.restore();
  }
  const ROOFS = ['#d05a3a', '#c24a2c', '#dc6c44'], WALLS = ['#fdf6e4', '#ffe8b8', '#e8f0f4', '#fbe0c8'];
  function hamlet(x, a, n, R, lit) {
    for (let i = 0; i < n; i++) { bush(x, a + 52 + i * 34, 17 + R() * 10, R); cottage(x, a + 66 + i * 34, 0.75 + R() * 0.25, WALLS[i % 4], ROOFS[i % 3], lit); }
  }
  function stook(x, a, s) { solid(x, P(`M${a - 11 * s} ${BASE + 1}Q${a - 9 * s} ${BASE - 18 * s} ${a} ${BASE - 23 * s}Q${a + 9 * s} ${BASE - 18 * s} ${a + 11 * s} ${BASE + 1}Z`), '#f0c04c', 1.5, 2); }

  function horizon(x, i) {
    const look = LOOKS[i], R = mulberry32(100 + i), lit = !!look.dusk, plain = look.name === 'polja';
    const trees = (n, lo, hi, cols) => { for (let k = 0; k < n; k++) { const a = (k + R() * 0.7) * LOOP / n, h = lo + R() * (hi - lo), seed = R() * 1e6; wrap(a, q => bush(x, q, h, mulberry32(seed), cols)); } };
    const rows = n => { for (let k = 0; k < n; k++) { const a = R() * LOOP, m = 2 + Math.floor(R() * 5); for (let j = 0; j < m; j++) { const h = 38 + R() * 26, seed = R() * 1e6; wrap(a + j * 13, q => poplar(x, q, h, mulberry32(seed))); } } };
    const put = (a, fn) => { const seed = R() * 1e6; wrap(a, q => fn(q, mulberry32(seed))); };
    strips(x, look, R);
    if (look.name === 'drava') { // the Drava, with willows leaning over it
      const w = under(wave(BASE - 2, [5, 1.6, 0], [9, 1, 1]), BASE + 22);
      paint(x, w, grad(x, 0, BASE - 4, 0, BASE + 22, '#d8f4fc', '#74c0ec', '#4a94d4'), 1.8);
      for (let k = 0; k < 260; k++) { const a = R() * LOOP, b = BASE + 1 + R() * 18; curve(x, `M${a} ${b}q7 -2.4 14 0`, 1.3, R() < 0.6 ? 'rgba(255,255,255,0.75)' : 'rgba(30,84,150,0.4)'); }
      trees(70, 14, 28);
      for (let k = 0; k < 16; k++) put((k + R() * 0.8) * 128, (q, r) => {
        limb(x, [[q, BASE + 2], [q + 2, BASE - 24]], [7, 5], '#8a5e3a', 1.4);
        crown(x, [[q - 13, BASE - 34, 15, 13], [q + 13, BASE - 35, 15, 13], [q, BASE - 43, 17, 14]], 60, 3.4, r, WILLOW, 1.6);
        for (let j = 0; j < 14; j++) { const c = q - 26 + j * 4, l = 13 + r() * 14; curve(x, `M${c} ${BASE - 31}q1 ${l * 0.6} 0 ${l}`, 1.7, WILLOW[1 + j % 3]); }
      });
      rows(6);
      for (const a of [360, 1240, 1810]) put(a, q => { solid(x, P(`M${q - 22} ${BASE + 6}Q${q} ${BASE + 12} ${q + 24} ${BASE + 5}Q${q + 18} ${BASE + 15} ${q} ${BASE + 15}Q${q - 16} ${BASE + 15} ${q - 22} ${BASE + 6}Z`), '#a8683a', 1.5, 1.6); solid(x, ovalPath(q + 2, BASE - 3, 3.6, 3.6), '#f6bd90', 1.2, 1); solid(x, boxPath(q - 2, BASE, 8, 9, 2), '#e0302a', 1.3, 1); });
      put(860, q => chapel(x, q, 0.9, true)); put(910, (q, r) => hamlet(x, q, 3, r));
    } else if (look.name === 'pijesci') { // the Podravina Sahara
      trees(46, 10, 20, ['#3a6434', '#5a8a3c', '#86ac4c', '#b4cc6c', '#d8e494']);
      for (const [y0, amp, c] of [[BASE - 16, 13, '#f8dc94'], [BASE - 5, 9, '#ffeab0']]) {
        const f = wave(y0, [4, amp, amp], [9, amp * 0.5, 2]), p = under(f, BASE + 14);
        x.fillStyle = grad(x, 0, y0 - 16, 0, BASE + 14, c, shade(c, 0.9)); x.fill(p);
        x.save(); x.clip(p); for (let k = 0; k < 150; k++) { const a = R() * LOOP; curve(x, `M${a} ${f(a) + 5 + R() * 24}q18 -4 40 1`, 1.4, R() < 0.5 ? 'rgba(190,130,50,0.45)' : 'rgba(255,252,226,0.8)'); } x.restore();
        crest(x, f, 1.8, INK);
        for (let k = 0; k < 24; k++) { const a = R() * LOOP, h = 22 + R() * 20; wrap(a, q => { line(x, [[q, f(a) + 2], [q, f(a) - 7]], 3, INK); for (let j = 2; j >= 0; j--) { const y = f(a) - h + j * h * 0.27, w = h * (0.14 + j * 0.085); solid(x, polyPath([[q, y - 4], [q + w, y + h * 0.32], [q - w, y + h * 0.32]]), '#2f7a46', 1.4, 1.6); } }); }
      }
    } else if (look.name === 'suton') { // Koprivnica, with the lamps already lit
      trees(80, 14, 26, ['#2c3a34', '#46543a', '#6c6c40', '#a08048', '#e0a058']);
      for (let k = 0; k < 44; k++) put(k * 47 + R() * 20, (q, r) => cottage(x, q, 0.9 + r() * 0.7, ['#e8c4b0', '#f0d0a8', '#d8b4b4'][k % 3], ['#a8443c', '#8c3a40', '#b85040'][k % 3], true));
      for (const [a, s, o] of [[150, 1.05, false], [520, 1.3, true], [905, 1, true], [1240, 1.35, false], [1560, 1.1, true], [1900, 1.2, true]]) put(a, q => chapel(x, q, s, o));
      for (const a of [720, 1410]) put(a, q => { solid(x, boxPath(q - 26, BASE - 46, 52, 47), '#e8c49c', 1.7, 3); solid(x, polyPath([[q - 31, BASE - 45], [q - 22, BASE - 62], [q + 22, BASE - 62], [q + 31, BASE - 45]]), '#a8443c', 1.7, 2); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) paint(x, boxPath(q - 21 + c * 9, BASE - 40 + r * 13, 5, 7.5), '#ffe07a', 1); });
      rows(5);
      // a big wheel turns over the fairground
      put(1090, q => { for (const s of [-1, 1]) line(x, [[q, BASE - 46], [q + s * 20, BASE + 2]], 3.4, INK); x.lineWidth = 4.4; x.strokeStyle = INK; x.beginPath(); x.arc(q, BASE - 46, 34, 0, TAU); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#ffd43a'; x.stroke(); for (let k = 0; k < 10; k++) { const t = k / 10 * TAU, a = q + Math.cos(t) * 34, b = BASE - 46 + Math.sin(t) * 34; line(x, [[q, BASE - 46], [a, b]], 1.4, INK); solid(x, boxPath(a - 4.6, b - 2, 9.2, 8.5, 2.5), ['#f0382e', '#fffaf0', '#4a80e0', '#ffd43a', '#5cb84c'][k % 5], 1.3, 1); } });
    } else { // villages among orchards and fields
      trees(plain ? 62 : 96, 12, 27);
      rows(plain ? 7 : 11);
      if (plain) for (let k = 0; k < 30; k++) put(R() * LOOP, q => stook(x, q, 0.9 + (k % 3) * 0.2));
      const n = plain ? 3 : 6;
      for (let k = 0; k < n; k++) { const a = (k + 0.2 + R() * 0.4) * LOOP / n; put(a, q => chapel(x, q, 0.95 + (k % 3) * 0.14, (k + i) % 2 === 0)); put(a, (q, r) => hamlet(x, q, 3 + Math.floor(r() * 4), r)); }
    }
    // the haze over the plain, thick where the road runs out of sight
    const c = look.fog, rgba = a => `rgba(${c >> 16},${(c >> 8) & 255},${c & 255},${a})`;
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgba(0.16); x.fillRect(0, 0, LOOP, 170);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = grad(x, 0, BASE - 2, 0, BASE + 32, rgba(0), rgba(0.9), rgba(1)); x.fillRect(0, BASE - 2, LOOP, 172 - BASE);
  }

  // ---- the sky ------------------------------------------------------------------------------------
  function clouds(x) {
    const R = mulberry32(77);
    for (let i = 0; i < 9; i++) {
      const w = 150 + R() * 130, h = w * 0.5, a = (i + 0.15 + R() * 0.4) * LOOP / 9, b = 6 + R() * 110, seed = R() * 1e6;
      wrap(a, q => {
        const r = mulberry32(seed), list = [], base = b + h * 0.66;
        for (let k = 0; k < 6; k++) { const t = k / 5 - 0.5; list.push([q + t * w * 0.68, base - Math.cos(t * Math.PI) * h * (0.16 + r() * 0.14), h * (0.17 + (0.5 - Math.abs(t)) * 0.2 + r() * 0.05)]); }
        for (const t of [-0.22, 0, 0.22]) list.push([q + t * w, base + h * 0.06, h * 0.21]);
        blobs(x, list, '#fffdf8', 1.8, '#8c94bc');
        x.save(); clipBlobs(x, list);
        x.fillStyle = grad(x, 0, b + h * 0.2, 0, b + h * 0.95, 'rgba(255,255,255,0)', 'rgba(206,208,240,0.4)', 'rgba(150,158,220,0.9)'); x.fillRect(q - w, b - 10, w * 2, h + 20);
        for (const c of list.slice(0, 6)) { glow(x, c[0] - c[2] * 0.25, c[1] - c[2] * 0.35, c[2] * 0.85, 'rgba(255,255,255,0.95)'); x.beginPath(); x.arc(c[0], c[1], c[2] * 0.82, 0.3, 1.9); x.lineWidth = 2; x.strokeStyle = 'rgba(130,138,200,0.4)'; x.stroke(); }
        x.restore();
      });
    }
  }
  function strokes(x) {
    const R = mulberry32(61); // long brush marks, so that the sky looks painted and not poured
    for (let i = 0; i < 170; i++) { const a = R() * 1200 - 100, b = R() * 430, l = 90 + R() * 260; curve(x, `M${a} ${b}q${l * 0.5} ${R() * 14 - 7} ${l} ${R() * 8 - 4}`, 3 + R() * 9, R() < 0.6 ? 'rgba(255,250,232,0.06)' : 'rgba(40,60,120,0.04)'); }
  }
  function sunRays(x, W) {
    const c = W / 2, q = (t, d) => `${c + Math.cos(t) * d} ${c + Math.sin(t) * d}`;
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, long = i % 2 === 0, r = long ? 96 : 80, w = long ? 0.13 : 0.1;
      solid(x, long ? P(`M${q(a - w, 54)}Q${q(a - w * 1.4, 76)} ${q(a + 0.05, r)}Q${q(a + w * 0.5, 74)} ${q(a + w, 54)}Z`) : P(`M${q(a - w, 54)}L${q(a, r)}L${q(a + w, 54)}Z`), long ? '#ffb21e' : '#f4701e', 1.6, 1.6);
    }
  }
  function sunFace(x, W) {
    const c = W / 2, g = x.createRadialGradient(c - 16, c - 20, 6, c, c, 60);
    g.addColorStop(0, '#fff6b0'); g.addColorStop(0.5, '#ffdc48'); g.addColorStop(1, '#f6a21c');
    paint(x, ovalPath(c, c, 58, 58), g, 2.6);
    for (const q of [-1, 1]) {
      glow(x, c + q * 27, c + 12, 13, 'rgba(240,84,50,0.75)', 'rgba(240,84,50,0)');
      x.beginPath(); x.arc(c + q * 18, c - 7, 8.5, 0.15, Math.PI - 0.15); x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke();
    }
    curve(x, `M${c - 1} ${c - 4}q8 10 -2 13`, 2.2, 'rgba(120,50,20,0.9)');
    paint(x, P(`M${c - 13} ${c + 18}Q${c} ${c + 24} ${c + 13} ${c + 18}Q${c} ${c + 36} ${c - 13} ${c + 18}Z`), '#d43a2c', 1.6);
  }
  function swallow(x, i) {
    const u = [-7, -2, 4, -2][i];
    solid(x, P(`M16 11Q10 ${8 + u * 0.4} 1 ${11 + u}Q8 ${14 + u * 0.2} 14 13Z`), '#34344e', 1.1, 0.8);
    solid(x, P(`M18 11Q24 ${8 + u * 0.4} 32 ${11 + u}Q25 ${14 + u * 0.2} 19 13Z`), '#34344e', 1.1, 0.8);
    solid(x, P('M8 14.5L2 17L9 16.5Q18 17 25 11.5Q21 8.6 16 11Z'), '#3e3e60', 1.1, 0.9);
  }

  // ---- the board, the dial and the title -----------------------------------------------------------
  function topBar(x) {
    x.fillStyle = 'rgba(30,14,10,0.3)'; x.fillRect(0, 74, 1024, 8);
    solid(x, boxPath(-10, -10, 1044, 72), grad(x, 0, 0, 0, 62, '#d8944e', '#a8622e'), 3, 3);
    for (let i = 0; i < 5; i++) curve(x, `M0 ${8 + i * 12}C260 ${3 + i * 12} 700 ${15 + i * 12} 1024 ${7 + i * 12}`, 1.2, 'rgba(90,40,14,0.35)');
    vez(x, 0, 62, 1024, 13); paint(x, boxPath(-10, 62, 1044, 13), null, 2);
    for (const [a, w] of [[14, 250], [704, 306]]) { paint(x, boxPath(a, 7, w, 47, 10), grad(x, 0, 7, 0, 54, '#fff9e8', '#f4e6c4'), 2.4); }
    // the clock hangs in the middle, wound with flowers
    for (let i = 0; i < 22; i++) { const t = i / 22 * TAU; leaf(x, 512 + Math.cos(t) * 48, 50 + Math.sin(t) * 48, 17, 6, t + 0.9, i % 2 ? '#5cac3e' : '#8ad05c', 1.3); }
    solid(x, ovalPath(512, 50, 48, 48), '#f0b830', 3, 3.4);
    paint(x, ovalPath(512, 50, 39, 39), '#fffaf0', 2.6);
    for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; line(x, [[512 + Math.cos(t) * 33, 50 + Math.sin(t) * 33], [512 + Math.cos(t) * 37, 50 + Math.sin(t) * 37]], i % 3 ? 1.4 : 3, INK); }
    for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; flower(x, 512 + Math.cos(t) * 48, 50 + Math.sin(t) * 48, 7.6, ['#f0382e', '#fffaf0', '#4a80e0', '#ffd43a'][i % 4], i % 4 === 3 ? '#e08a1c' : '#ffd43a'); }
  }
  const DIAL = { r: 66, from: Math.PI * 0.78, to: Math.PI * 2.22 };
  function dial(x, w) {
    // the speed is shown on a horseshoe
    const c = w / 2, arc = (r, a, b) => { x.beginPath(); x.arc(c, c, r, a, b); };
    x.fillStyle = 'rgba(30,14,10,0.3)'; x.beginPath(); x.arc(c + 3, c + 5, 84, 0, TAU); x.fill();
    paint(x, ovalPath(c, c, 82, 82), grad(x, 0, 0, 0, w, '#fff9e8', '#f0ddb4'), 3);
    x.lineCap = 'butt'; arc(DIAL.r, DIAL.from - 0.1, DIAL.to + 0.1); x.lineWidth = 27; x.strokeStyle = INK; x.stroke();
    arc(DIAL.r, DIAL.from - 0.07, DIAL.to + 0.07); x.lineWidth = 21; x.strokeStyle = '#8c869c'; x.stroke();
    arc(DIAL.r + 7, DIAL.from - 0.07, DIAL.to + 0.07); x.lineWidth = 5; x.strokeStyle = '#c4bed0'; x.stroke();
    x.lineCap = 'round';
    flower(x, c, c + 62, 13, '#f0382e'); leaf(x, c + 11, c + 62, 21, 7, 0.1, '#6cbc48', 1.4); leaf(x, c - 11, c + 62, 21, 7, Math.PI - 0.1, '#6cbc48', 1.4);
  }
  function banner(x, w, h, text, size) {
    const c = w / 2, e = c - 52;
    for (const s of [-1, 1]) solid(x, P(`M${c + s * (e - 18)} 26L${c + s * (e + 46)} 22L${c + s * (e + 26)} 46L${c + s * (e + 48)} 70L${c + s * (e - 18)} 68Z`), '#a81e1e', 2.4, 3);
    solid(x, P(`M${c - e} 12Q${c} 2 ${c + e} 12L${c + e} 62Q${c} 52 ${c - e} 62Z`), grad(x, 0, 6, 0, 62, '#f04a3c', '#cc2420'), 2.8, 3);
    curve(x, `M${c - e + 8} 18Q${c} 8 ${c + e - 8} 18M${c - e + 8} 56Q${c} 46 ${c + e - 8} 56`, 1.4, '#f6d23c');
    fitText(x, text, c, 34, e * 2 - 90, size, '#fff6e0', INK, 7);
    for (const s of [-1, 1]) flower(x, c + s * (e - 26), 36, 10, '#fbf4e2', '#f6c42c', 6);
  }

  const LETTERS = [...'GRUNTOVECRUN'];
  function build(scene) {
    LOOKS.forEach((look, i) => { image(scene, 'brda' + i, LOOP, 200, x => hills(x, look)); image(scene, 'obzor' + i, LOOP, 170, x => horizon(x, i)); });
    image(scene, 'oblaci', LOOP, 260, clouds);
    image(scene, 'potezi', 1024, 430, strokes);
    image(scene, 'zrake', 200, 200, sunRays);
    image(scene, 'sunce', 124, 124, sunFace);
    image(scene, 'sjaj', 460, 460, x => glow(x, 230, 230, 230, 'rgba(255,246,196,0.95)', 'rgba(255,240,180,0)'));
    for (let i = 0; i < 4; i++) image(scene, 'lasta' + i, 36, 24, x => { x.translate(1, 2); swallow(x, i); });
    image(scene, 'zvijezde', 1024, 260, x => { const R = mulberry32(17); for (let i = 0; i < 90; i++) { const r = 0.6 + R() * 1.3, b = R() * 250; oval(x, R() * 1024, b, r, r, `rgba(255,248,214,${(0.9 - b / 320).toFixed(2)})`, 0); } });
    image(scene, 'prasina', 48, 48, x => { blobs(x, [[16, 28, 10], [30, 29, 10], [23, 19, 11]], '#ffffff', 1.6, 'rgba(120,90,60,0.55)'); });
    image(scene, 'h_traka', 1024, 112, topBar);
    image(scene, 'h_brzina', 180, 180, dial);
    image(scene, 'h_put', 168, 262, (x, w, h) => panel(x, w, h, false));
    LETTERS.forEach((ch, i) => image(scene, 'slovo' + i, 124, 150, (x, w, h) => letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 70 + i)));
    image(scene, 'h_natpis', 760, 80, (x, w, h) => banner(x, w, h, 'Dudek i Regica jure na sajam v Koprivnicu!', 27));
    image(scene, 'h_upute', 344, 250, panel);
    image(scene, 'h_najbolji', 330, 150, panel);
  }

  return { build, LOOKS, LOOP, LETTERS, DIAL };
})();
