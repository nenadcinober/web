// The three places seen from afar, 1024 x 768: Vukovar with its water tower, the strait at Maslenica
// with the broken bridge, and the fortress over Knin. They are the title page, the mission cards
// and the ending.
const Places = (() => {
  const { INK, rng, shade, grad, glow, P, poly, box, blob, paint, solid, oval, line, rod, curve, inside } = Brush;

  function sky(x, cols, h) { x.fillStyle = grad(x, 0, 0, 0, h, ...cols); x.fillRect(0, 0, W, H); }
  function cloud(x, a, b, s, c, seed) {
    const R = rng(seed);
    x.save(); x.translate(a, b); x.scale(s, s * 0.62);
    for (const [u, v, r] of [[-62, 8, 26], [-28, -4, 34], [14, -12, 40], [54, 2, 30], [84, 12, 18]]) solid(x, blob(R, u, v, r, r * 0.9, 11, 0.06), c, 0, 8, 0.2, 0.22);
    x.restore();
  }
  function smoke(x, a, b, h, lean, c, seed) { // a column of smoke, thicker as it climbs
    const R = rng(seed);
    for (let i = 0; i < 20; i++) { const t = i / 19, r = 9 + t * 48; x.globalAlpha = 0.84 - t * 0.5; solid(x, blob(R, a + lean * t * t + R.in(-8, 8) * (1 + t), b - h * t, r, r * 0.8, 10, 0.12), shade(c, 0.8 + t * 0.4), 0, 5 + t * 6, 0.26, 0.16); }
    x.globalAlpha = 1;
  }
  function hills(x, y, amp, c, seed, lw = 1.6) {
    const R = rng(seed), k = R.in(90, 170), o = R.in(0, 9), pts = [[-10, H + 10]];
    for (let a = -10; a <= W + 10; a += 8) pts.push([a, y - amp * (0.5 + 0.5 * Math.sin(a / k + o)) - amp * 0.3 * Math.sin(a / k * 2.7 + o)]);
    pts.push([W + 10, H + 10]); const p = poly(pts); solid(x, p, c, lw, 5); return p;
  }

  // a ruined house front, standing on y
  function ruin(x, a, y, w, h, c, seed) {
    const R = rng(seed), pts = [[a, y], [a, y - h * R.in(0.75, 1)]], gable = R() < 0.6;
    for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([a + w * t, y - h * (gable ? 0.72 + 0.5 * (0.5 - Math.abs(t - 0.5)) : 0.86) - R.in(-h * 0.1, h * 0.05)]); }
    pts.push([a + w, y - h * R.in(0.4, 0.85)], [a + w, y]);
    const p = poly(pts); solid(x, p, c, 2.2, 5);
    inside(x, p, () => {
      for (let i = 0; i < 4; i++) { const q = blob(R, R.in(a, a + w), R.in(y - h, y), R.in(12, 30), R.in(9, 20), 10, 0.25); paint(x, q, '#6f3f33', 1.1); inside(x, q, () => { for (let v = y - h * 1.2, r = 0; v < y; v += 6, r++) { line(x, [[a, v], [a + w, v]], 0.8, 'rgba(26,12,10,.6)'); for (let u = a + (r % 2) * 6; u < a + w; u += 12) line(x, [[u, v], [u, v + 6]], 0.8, 'rgba(26,12,10,.6)'); } }); }
      const cols = Math.max(2, Math.round(w / 40)), rows = Math.max(1, Math.round(h / 66));
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
        const u = a + (i + 0.5) * w / cols, v = y - 30 - r * 56; if (v < y - h * 0.84) continue;
        glow(x, u, v - 18, 26, 'rgba(12,8,10,.6)', 'rgba(12,8,10,0)'); paint(x, box(u - 10, v - 14, 20, 28, 1), shade(c, 1.2), 1.4); paint(x, box(u - 7.4, v - 11.4, 14.8, 23, 1), R() < 0.16 ? '#c2602a' : '#15100f', 1.4);
        if (R() < 0.5) line(x, [[u - 9, v - R.in(-6, 6)], [u + 9, v + R.in(-6, 6)]], 3, '#5b4431');
      }
      for (let i = 0; i < w * h / 700; i++) { const r = R.in(1.2, 3.4); oval(x, R.in(a, a + w), R.in(y - h, y), r, r, 'rgba(22,14,12,.8)', 0); }
      x.fillStyle = grad(x, 0, y - h, 0, y, 'rgba(255,190,130,.08)', 'rgba(20,10,20,.5)'); x.fillRect(a, y - h * 1.3, w, h * 1.3);
    });
    paint(x, p, null, 2.2);
    const lean = R.in(-9, 9); // a rafter or two still up
    for (let i = 0; i < 2; i++) { const u = a + (0.25 + i * 0.4 + R.in(0, 0.12)) * w, v = y - h * 0.82, t = v - R.in(14, 30); rod(x, [[u, v], [u + lean, t]], 5, 2.4, '#5b4431'); }
  }
  function rubble(x, y, seed, n = 260, cols = ['#6f3f33', '#5a5048', '#7d6f60', '#4a4038', '#85553f']) {
    const R = rng(seed);
    for (let i = 0; i < n; i++) { const b = y + Math.pow(R(), 0.8) * (H - y), s = 0.6 + (b - y) / (H - y) * 1.5; x.save(); x.translate(R() * W, b); x.rotate(R.in(-0.5, 0.5)); solid(x, R() < 0.5 ? box(-6 * s, -3 * s, 12 * s, 6 * s, 1) : blob(R, 0, 0, R.in(4, 9) * s, R.in(3, 6) * s, 7, 0.3), R.pick(cols), 1.3, 1.8); x.restore(); }
  }

  // the water tower of Vukovar: a brick shaft and a wide head, shot through and still standing
  function waterTower(x, cx, y, s) {
    x.save(); x.translate(cx, y); x.scale(s, s);
    const R = rng(77), brick = '#94503d';
    const course = (y0, y1, half) => { for (let v = y0, r = 0; v < y1; v += 6, r++) { line(x, [[-half, v], [half, v]], 0.8, 'rgba(34,14,12,.55)'); for (let u = -half + (r % 2) * 6; u < half; u += 12) line(x, [[u, v], [u, v + 6]], 0.8, 'rgba(34,14,12,.5)'); } };
    const shaft = P('M-34 0L-29 -240H29L34 0Z'); solid(x, shaft, brick, 2.6, 9);
    inside(x, shaft, () => { course(-240, 0, 36); for (const u of [-13, 13]) { x.fillStyle = 'rgba(60,24,20,.5)'; x.fillRect(u - 3, -240, 6, 240); } for (let v = -200; v < -20; v += 58) paint(x, box(-5, v, 10, 20, 5), '#1a1110', 1.6); });
    const cup = P('M-29 -236L-66 -300H66L29 -236Z'); solid(x, cup, shade(brick, 0.86), 2.6, 7); inside(x, cup, () => course(-300, -236, 68));
    const head = box(-69, -374, 138, 76, 2); solid(x, head, brick, 2.6, 9);
    inside(x, head, () => { course(-374, -298, 70); for (let u = -56; u <= 56; u += 22.4) paint(x, box(u - 5.5, -358, 11, 30, 5), '#1a1110', 1.7); });
    solid(x, box(-74, -304, 148, 9, 2), '#a89a84', 2.2, 2.4); solid(x, box(-75, -382, 150, 11, 2), '#a89a84', 2.4, 3);
    for (const [u, v, a, b] of [[-38, -336, 17, 15], [22, -318, 13, 17], [50, -352, 13, 11], [-8, -372, 19, 11], [-13, -268, 12, 13], [31, -274, 10, 9], [10, -196, 12, 16], [-16, -140, 10, 13], [17, -92, 13, 11], [-9, -48, 9, 11], [-55, -306, 11, 9]]) {
      const p = blob(R, u, v, a, b, 10, 0.26); paint(x, p, '#1d1412', 1.9); inside(x, p, () => { x.fillStyle = '#c9925f'; x.globalAlpha = 0.5; x.fill(blob(R, u + a * 0.3, v + b * 0.2, a * 0.5, b * 0.5, 8, 0.2)); x.globalAlpha = 1; });
    }
    for (let i = 0; i < 90; i++) { const v = -R() * 374, half = v < -300 ? 66 : 28, r = R.in(1, 2.8); oval(x, R.in(-half, half), v, r, r, 'rgba(26,14,12,.85)', 0); }
    rod(x, [[0, -382], [0, -440]], 4.4, 1.8, '#a89a84');
    x.restore();
  }

  function vukovar(x) {
    sky(x, ['#2b2a37', '#4b3d47', '#8f5544', '#c97f4c', '#d79a5e'], 600);
    glow(x, 700, 560, 330, 'rgba(255,176,96,.55)', 'rgba(255,150,80,0)');
    cloud(x, 180, 120, 1.5, '#4c434d', 1); cloud(x, 520, 78, 1.2, '#554650', 2); cloud(x, 900, 170, 1.6, '#6b4e4d', 3); cloud(x, 380, 250, 1.1, '#7d5650', 4);
    smoke(x, 250, 520, 400, 160, '#3a3236', 5); smoke(x, 930, 540, 330, 90, '#40353a', 6); smoke(x, 560, 540, 250, 120, '#4a3a3c', 7);
    hills(x, 540, 12, '#54434a', 2);
    const R = rng(31);
    for (let i = 0; i < 17; i++) ruin(x, i * 64 - 24, 572 + R.in(-4, 8), R.in(50, 84), R.in(44, 92), R.pick(['#57474b', '#614a49', '#4d4247']), 200 + i);
    waterTower(x, 736, 612, 1.12);
    for (const [a, w, h, c] of [[-22, 160, 168, '#7a6a58'], [150, 112, 120, '#77574b'], [276, 128, 92, '#6d6660'], [566, 104, 80, '#74604f'], [842, 104, 124, '#7a5a4a'], [930, 126, 172, '#6f6455']]) ruin(x, a, 642, w, h, c, a + 400);
    const road = poly([[430, 640], [570, 640], [820, H + 4], [170, H + 4]]);
    x.fillStyle = '#4b403c'; x.fillRect(0, 636, W, H); line(x, [[0, 638], [W, 638]], 2, INK); rubble(x, 642, 12, 230); paint(x, road, '#4f4a4b', 2.2);
    inside(x, road, () => { const q = rng(5); for (let i = 0; i < 12; i++) { const v = q.in(650, H); paint(x, blob(q, q.in(300, 700), v, q.in(12, 44), q.in(3, 9), 10, 0.2), '#a8735266', 1.1); } for (const [v, l] of [[652, 8], [674, 13], [706, 20], [746, 26]]) paint(x, poly([[500 - l * 0.12, v], [500 + l * 0.12, v], [500 + l * 0.2, v + l], [500 - l * 0.2, v + l]]), 'rgba(214,200,176,.6)', 0); });
    rubble(x, 668, 13, 34);
  }

  function maslenica(x) {
    sky(x, ['#5b6a7a', '#8796a1', '#b6bdbd', '#d6d2c4'], 420);
    cloud(x, 200, 90, 1.7, '#8c979f', 1); cloud(x, 640, 60, 1.9, '#7f8b95', 2); cloud(x, 930, 140, 1.4, '#99a2a7', 3);
    // Velebit, with snow along the top and the clouds of the bura sitting on it
    const R = rng(8), pts = [[-10, 420]]; for (let a = -10; a <= W + 20; a += 34) pts.push([a, 235 - 44 * Math.sin(a / 250 + 0.6) - R.in(0, 34)]); pts.push([W + 20, 420]);
    const v = poly(pts); solid(x, v, '#707985', 2, 6);
    inside(x, v, () => { pts.slice(1, -1).forEach(([a, b], i) => { paint(x, poly([[a, b - 3], [a + 26, b + 34], [a + 9, b + 28], [a - 4, b + 46], [a - 14, b + 24], [a - 26, b + 30]]), '#d9dcd9', 0); line(x, [[a, b], [a + R.in(-26, 34), b + R.in(70, 150)]], 1.6, 'rgba(40,40,56,.4)'); }); });
    paint(x, v, null, 2); for (let i = 0; i < 7; i++) cloud(x, i * 170 + 10, 176 + (i % 3) * 14, 1.05, '#c3c7c5', 20 + i);
    // the sea in the strait
    x.fillStyle = grad(x, 0, 400, 0, H, '#5c7480', '#3c5562', '#2c414f'); x.fillRect(0, 396, W, H);
    for (let i = 0; i < 130; i++) { const b = 402 + Math.pow(R(), 1.4) * 360, s = (b - 390) / 60, a = R() * W; curve(x, `M${a} ${b}q${5 * s} ${-2.4 * s} ${10 * s} 0`, 0.8 + s * 0.22, R() < 0.5 ? 'rgba(226,232,228,.55)' : 'rgba(20,32,44,.5)'); }
    // the cliffs
    const cliff = (list, seed) => {
      const p = poly(list); solid(x, p, '#a8a08c', 2.4, 9);
      inside(x, p, () => { const q = rng(seed); for (let i = 0; i < 150; i++) { const a = q() * W, b = q.in(330, H), r = q.in(9, 30); paint(x, poly([[a, b], [a + r, b - r * 0.24], [a + r * 1.24, b + r * 0.6], [a + r * 0.2, b + r * 0.7]]), q.pick(['#b6ae9a', '#989079', '#a59c86', '#c2bba8']), 1, 'rgba(50,40,36,.6)'); } for (let i = 0; i < 60; i++) { const a = q() * W, b = q.in(330, H); solid(x, blob(q, a, b, q.in(5, 15), q.in(4, 9), 9, 0.2), q.pick(['#596039', '#6c6f42', '#4c5434']), 1.1, 2); } });
      paint(x, p, null, 2.4);
    };
    cliff([[-10, 330], [60, 322], [150, 338], [236, 346], [262, 392], [250, 450], [290, 520], [276, 610], [340, 690], [352, H + 10], [-10, H + 10]], 3);
    cliff([[W + 10, 318], [900, 326], [812, 340], [770, 350], [752, 400], [776, 470], [742, 560], [764, 640], [700, 720], [690, H + 10], [W + 10, H + 10]], 4);
    // what is left of the bridge: the two ends of its arch, and girders hanging to the water
    const steel = (l, w) => { line(x, l, w + 4, INK); line(x, l, w, '#6a7178'); line(x, l.map(([a, b]) => [a - 0.6, b - w * 0.2]), w * 0.3, '#98a0a4'); };
    for (const m of [1, -1]) {
      const X = a => m > 0 ? a : 1016 - a, far = m > 0 ? 432 : 404;
      for (let a = 262, k = 0; a < far - 10; a += 30, k++) { const y = 470 - Math.sin((a - 250) / 250) * 122; steel([[X(a), 352], [X(a), Math.max(358, y)]], 3); }
      const arch = []; for (let a = 256; a <= far; a += 8) arch.push([X(a), 470 - Math.sin((a - 250) / 250) * 122]); steel(arch, 8);
      steel([[X(170), 344], [X(far - 18), 346]], 10); for (let a = 180; a < far - 20; a += 16) line(x, [[X(a), 340], [X(a), 326]], 2, INK); line(x, [[X(176), 327], [X(far - 30), 327]], 2.2, INK);
      steel([[X(far - 20), 346], [X(far + 6), 384], [X(far + 2), 436]], 5); steel([[X(far - 22), 350], [X(far - 6), 408]], 3);
    }
    steel([[486, 560], [520, 500], [566, 548]], 7); steel([[508, 520], [540, 572]], 4); steel([[452, 580], [474, 536]], 5);
    for (const [a, b] of [[470, 580], [540, 570]]) for (const s of [18, 34, 50]) curve(x, `M${a - s} ${b}q${s} ${s * 0.3} ${s * 2} 0`, 1.6, 'rgba(226,232,228,.6)');
    smoke(x, 880, 330, 220, -120, '#5a5a62', 9);
  }

  const banner = { x: 512, y: 226 };      // the top of the mast on the fortress
  function knin(x) {
    sky(x, ['#4d6284', '#8b93a2', '#d5ab80', '#e8b878'], 520);
    glow(x, 850, 420, 300, 'rgba(255,214,140,.75)', 'rgba(255,190,110,0)'); oval(x, 850, 424, 42, 42, '#f3cf8c', 2, '#a9682f');
    cloud(x, 170, 110, 1.4, '#aa9da1', 1); cloud(x, 830, 130, 1.5, '#bda29a', 2); cloud(x, 440, 70, 1, '#9c98a4', 3);
    hills(x, 470, 80, '#7d7f88', 4); hills(x, 512, 54, '#8a8474', 6); smoke(x, 120, 480, 230, 80, '#5d5355', 9);
    // the rock
    const rock = poly([[-10, 640], [90, 590], [170, 520], [230, 470], [300, 432], [420, 404], [620, 398], [742, 420], [820, 466], [880, 530], [950, 590], [W + 10, 620], [W + 10, H + 10], [-10, H + 10]]);
    solid(x, rock, '#8f8a68', 2.4, 9);
    inside(x, rock, () => { const q = rng(6); for (let i = 0; i < 170; i++) { const a = q() * W, b = q.in(410, 700), r = q.in(8, 26); if (i % 2) paint(x, poly([[a, b], [a + r, b - r * 0.3], [a + r * 1.2, b + r * 0.7], [a + r * 0.2, b + r * 0.8]]), q.pick(['#aaa28c', '#998f78', '#b7af99']), 1.1, 'rgba(50,40,34,.6)'); else solid(x, blob(q, a, b, r * 0.7, r * 0.5, 9, 0.2), q.pick(['#59603a', '#6d7044', '#4b5333', '#7f7c48']), 1.1, 2.4); } });
    paint(x, rock, null, 2.4);
    // long walls climbing the rock, towers, and the keep on top
    const R = rng(4), W1 = '#b7a88b';
    const wall = (list, h, c) => { const p = poly([...list, ...list.slice().reverse().map(([a, b]) => [a, b + h])]); solid(x, p, c, 2.2, 5);
      inside(x, p, () => { for (let i = 0; i < 260; i++) { const a = R.in(list[0][0], list[list.length - 1][0]), b = R.in(280, 600); paint(x, box(a, b, R.in(10, 17), 7, 1.4), shade(c, R.in(0.84, 1.14)), 0.7, 'rgba(50,34,24,.5)'); } }); paint(x, p, null, 2.2);
      for (let i = 0; i < list.length - 1; i++) { const [a, b] = list[i], [e, f] = list[i + 1], n = Math.round((e - a) / 16); for (let k = 0; k < n; k++) { const t = (k + 0.25) / n; solid(x, box(a + (e - a) * t, b + (f - b) * t - 8, 9, 10, 1), c, 1.5, 1.8); } } };
    const tower = (a, b, w, h, c) => { const p = box(a, b, w, h, 1); solid(x, p, c, 2.3, 6); inside(x, p, () => { for (let v = b, r = 0; v < b + h; v += 9, r++) for (let u = a - (r % 2) * 8; u < a + w; u += 16) paint(x, box(u, v, 16, 9, 1.6), shade(c, R.in(0.86, 1.12)), 0.7, 'rgba(50,34,24,.5)'); x.fillStyle = grad(x, a, 0, a + w, 0, 'rgba(40,20,30,.22)', 'rgba(255,220,160,.16)'); x.fillRect(a, b, w, h); });
      paint(x, p, null, 2.3); for (let u = a - 3; u < a + w - 6; u += 15) solid(x, box(u, b - 12, 10, 14, 1), c, 1.7, 2); for (let v = b + 22; v < b + h - 20; v += 40) paint(x, box(a + w / 2 - 4, v, 8, 18, 4), '#1a1210', 1.5); };
    wall([[196, 494], [300, 440], [410, 420]], 52, shade(W1, 0.92)); wall([[610, 412], [740, 430], [846, 500]], 52, shade(W1, 0.92));
    wall([[330, 380], [512, 366], [706, 384]], 66, W1); tower(300, 352, 52, 98, W1); tower(690, 356, 52, 96, W1); tower(180, 470, 40, 84, shade(W1, 0.94)); tower(826, 476, 40, 84, shade(W1, 0.94));
    tower(452, 306, 120, 108, shade(W1, 1.06)); tower(588, 336, 40, 60, W1);
    paint(x, P('M494 440V414Q512 396 530 414V440Z'), '#1a1210', 2);
    rod(x, [[banner.x, 300], [banner.x, banner.y - 120]], 6.4, 2.8, '#cfc3a8');
    // the town below
    for (let i = 0; i < 26; i++) {
      const a = R.in(-20, W), b = R.in(610, 662), w = R.in(34, 58), h = R.in(20, 32); solid(x, box(a, b - h, w, h), R.pick(['#c0b193', '#ada085', '#b8a68c']), 1.7, 3);
      solid(x, poly([[a - 5, b - h], [a + 8, b - h - 18], [a + w - 8, b - h - 18], [a + w + 5, b - h]]), R.pick(['#8f4f38', '#7f4633', '#9a5a40']), 1.7, 3); for (let u = a + 8; u < a + w - 8; u += 13) paint(x, box(u, b - h + 7, 6, 8), '#231815', 1);
    }
    for (let i = 0; i < 40; i++) solid(x, blob(R, R() * W, R.in(664, 690), R.in(14, 26), R.in(9, 16), 9, 0.14), R.pick(['#565d37', '#666a40', '#4a5232']), 1.5, 3);
    x.fillStyle = grad(x, 0, 660, 0, H, 'rgba(24,14,18,0)', 'rgba(24,14,18,.55)'); x.fillRect(0, 650, W, H);
  }

  const bands = [175, 180, 215];         // where the part shown on a mission card begins
  return { list: [vukovar, maslenica, knin], bands, banner };
})();
