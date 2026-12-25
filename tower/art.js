'use strict';

// The small pictures: what flies, falls and burns, the stones people stand on, birds and hens.

const Art = (() => {
  const { INK, TAU, rng, shade, glow, P, polyPath, ovalPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb } = Brush;

  // The stand under a defender, by level: planks, stone, brick with flowers, and gold or silver.
  function stand(x, lv) {
    const [top, side] = { 0: ['#c89058', '#8a5a34'], 1: ['#c4c4cc', '#8a8a98'], 2: ['#e07a4c', '#a8442c'], '3a': ['#ffd84a', '#c8881c'], '3b': ['#b8dcf4', '#5a86c0'] }[lv];
    oval(x, 26, 17, 23, 8, 'rgba(40,24,50,0.28)', 0);
    solid(x, P('M4 11V16Q6 23 26 23Q46 23 48 16V11Z'), side, 1.4, 1.6); solid(x, ovalPath(26, 11, 22, 8), top, 1.4, 1.4, 0.16, 0.35);
    if (lv === '0') for (const a of [13, 21, 31, 39]) line(x, [[a, 4.8 + Math.abs(a - 26) * 0.08], [a, 17.2 - Math.abs(a - 26) * 0.08]], 0.9, 'rgba(80,40,16,0.65)');
    if (lv === '1') for (const [a, b, r] of [[14, 9, 5], [25, 7, 5], [37, 9, 5], [18, 14, 5], [32, 14, 5]]) paint(x, ovalPath(a, b, r, r * 0.42), '#d8d8de', 0.8, 'rgba(70,70,90,0.7)');
    if (lv >= '2') for (let i = 0; i < 9; i++) { const a = 0.15 + i / 8 * (Math.PI - 0.3), u = 26 + Math.cos(a) * 21, v = 13 + Math.sin(a) * 7.4; if (lv === '2') flower(x, u, v, 2.8, i % 2 ? '#fff6e4' : '#ffd23a', '#e63a30'); else solid(x, starPath(u, v, 3, 5), i % 2 ? '#fff6dc' : '#e63a30', 0.7, 0.4); }
  }

  function hen(x, C) {
    for (const a of [10, 13]) line(x, [[a, 15], [a, 20]], 1.4, '#e8941c');
    for (const [r, c] of [[-2.5, shade(C, 0.7)], [-2.1, '#2f6a4a'], [-1.7, shade(C, 0.8)]]) leaf(x, 6, 12, 7, 2, r, c, 0.8);
    solid(x, P('M3 10Q8 14 13 7Q16 3 19 6Q21 16 12 17.6Q5 17 3 10Z'), C, 1.2, 1.4); curve(x, 'M8 12Q11 15 14 12', 1, shade(C, 0.7));
    for (const a of [15, 17.4]) oval(x, a, 2.6, 1.5, 1.9, '#e63a30', 0.7); oval(x, 19.4, 9, 1.1, 1.7, '#e63a30', 0.5);
    solid(x, P('M19.6 5.4L23.6 6.8L19.6 8Z'), '#f2b430', 0.7, 0.4); oval(x, 17.4, 6, 0.9, 0.9, INK, 0);
  }
  function stork(x, up) {
    // seen from the side, flying to the right
    limb(x, [[22, 25], [4, 29]], [1.6, 1.4], '#ee4a26', 0.8);
    for (let i = 0; i < 3; i++) leaf(x, 24, 22 + i, 11, 2.6, Math.PI - 0.1 - i * 0.16, '#221e28', 0.8);
    const wing = (k, c) => { x.save(); x.translate(35, 20); x.scale(1, up ? k : -k * 0.8); for (let i = 0; i < 6; i++) leaf(x, -6 - i * 2, -11 + i, 14 - i, 2.8, -2.2 - i * 0.12, '#221e28', 0.8); solid(x, P('M7 2Q2 -14 -12 -16Q-14 -6 -12 1Z'), c, 1.2, 1.4); x.restore(); };
    wing(0.86, '#dcd8d0');
    solid(x, P('M20 22Q28 15 44 18Q50 21 44 25Q30 29 20 22Z'), '#fffaf0', 1.3, 1.6); limb(x, [[44, 20], [53, 20]], [4.4, 3.6], '#fffaf0', 1.1);
    solid(x, ovalPath(55, 19.4, 4, 3.4), '#fffaf0', 1.1, 0.8); solid(x, P('M58 18L69 20.4L58 21.6Z'), '#f0502a', 0.9, 0.5); oval(x, 56, 18.6, 0.8, 0.8, INK, 0);
    wing(1, '#fffaf0');
  }
  const bee = (x, up, C, s) => {
    for (const r of [-0.6, 0.4]) oval(x, 7 + r * 3, 4, 2, up ? 3.4 : 2, 'rgba(235,248,255,0.92)', 0.6, INK, r);
    solid(x, ovalPath(7.4, 7.6, 4.6 * s, 3 * s), C, 1, 0.7); for (const q of [-1.2, 1.2]) line(x, [[7 + q, 5.4], [7 + q, 9.8]], 1.3, INK);
  };
  const smallPot = (x, c, hot) => {
    if (hot) glow(x, 13, 12, 13, 'rgba(255,130,30,0.7)', 'rgba(255,80,10,0)');
    curve(x, 'M5 10Q13 0 21 10', 1.8, INK); solid(x, P('M4 9Q3 21 13 21.4Q23 21 22 9Z'), c, 1.4, 2.2); solid(x, ovalPath(13, 9, 9.6, 2.8), shade(c, 1.2), 1.3, 0.8); oval(x, 13, 9, 7, 1.7, hot ? '#ffb02a' : '#e8a040', 0.6);
  };

  // name: [w, h, painter]
  const PICTURES = {
    vile: [44, 14, x => { limb(x, [[2, 7], [28, 7]], [2.4, 2.2], '#b07a42', 1); limb(x, [[28, 2.4], [27, 7], [28, 11.6]], [1.8, 2.2, 1.8], '#d4dae4', 0.9); for (const b of [2.4, 7, 11.6]) limb(x, [[28, b], [41, b]], [1.8, 0.8], '#d4dae4', 0.9); }],
    zlatne: [44, 14, x => { glow(x, 32, 7, 11, 'rgba(255,220,90,0.7)', 'rgba(255,200,40,0)'); limb(x, [[2, 7], [28, 7]], [2.4, 2.2], '#c8302a', 1); limb(x, [[28, 2.4], [27, 7], [28, 11.6]], [1.8, 2.2, 1.8], '#ffd23a', 0.9); for (const b of [2.4, 7, 11.6]) limb(x, [[28, b], [41, b]], [1.8, 0.8], '#ffd23a', 0.9); }],
    lonac: [26, 24, x => smallPot(x, '#4a5a80')], kotel: [26, 24, x => smallPot(x, '#d87a34')], paprikas: [26, 24, x => smallPot(x, '#a8281c', true)],
    pcela0: [15, 13, x => bee(x, true, '#ffd23a', 1)], pcela1: [15, 13, x => bee(x, false, '#ffd23a', 1)], strsljen0: [15, 13, x => bee(x, true, '#ff7a2a', 1.3)], strsljen1: [15, 13, x => bee(x, false, '#ff7a2a', 1.3)],
    oblacic: [30, 28, x => { for (const [a, b, r] of [[10, 16, 7], [20, 16, 7.4], [15, 10, 7.6]]) oval(x, a, b, r + 1, r + 0.6, 'rgba(120,90,80,0.7)', 0); for (const [a, b, r] of [[10, 16, 7], [20, 16, 7.4], [15, 10, 7.6]]) oval(x, a, b, r, r - 0.4, '#fff6e8', 0); oval(x, 13, 8, 4, 3, '#fff', 0); }],
    dim: [26, 24, x => { for (const [a, b, r] of [[9, 14, 6], [17, 13, 6.4], [13, 9, 6.6]]) oval(x, a, b, r, r - 0.6, 'rgba(236,236,244,0.8)', 0); }],
    juha: [84, 60, x => { const R = rng(4); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = 25 + R() * 12; oval(x, 42 + Math.cos(a) * r, 30 + Math.sin(a) * r * 0.66, 5 + R() * 4, 3.6 + R() * 2, '#f2b04a', 1.2); } solid(x, ovalPath(42, 30, 27, 18), '#f8c468', 1.4, 2); for (let i = 0; i < 9; i++) solid(x, ovalPath(26 + R() * 32, 21 + R() * 18, 2.8, 2.2), ['#e8641c', '#7cb84a', '#fff0c8'][i % 3], 0.8, 0.5); }],
    zar: [124, 88, x => { const R = rng(9); glow(x, 62, 44, 60, 'rgba(255,90,20,0.45)', 'rgba(255,60,10,0)'); const pts = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = i % 2 ? 40 : 50 + R() * 6; pts.push([62 + Math.cos(a) * r, 44 + Math.sin(a) * r * 0.68]); } solid(x, polyPath(pts), '#d83a1c', 1.6, 3); oval(x, 62, 44, 36, 23, '#f0641e', 0); oval(x, 58, 41, 22, 13, '#ff9a2a', 0); for (let i = 0; i < 14; i++) { const a = R() * TAU, r = R() * 34; oval(x, 62 + Math.cos(a) * r, 44 + Math.sin(a) * r * 0.62, 2.4, 2, i % 2 ? '#ffe04a' : '#a81c10', 0.7); } }],
    plamen0: [18, 26, x => { solid(x, P('M9 1Q17 12 14 20Q9 27 4 20Q0 12 6 9Q8 7 9 1Z'), '#ff7a1c', 1.3, 1.2); paint(x, P('M9 11Q13 17 10.6 21Q8 23 6.4 20Q5 16 9 11Z'), '#ffe04a', 0); }],
    plamen1: [18, 26, x => { solid(x, P('M11 3Q15 12 15 19Q10 27 4 21Q1 15 5 11Q10 9 11 3Z'), '#ff8a2a', 1.3, 1.2); paint(x, P('M9 12Q13 17 10 21Q7 23 6 20Q5 16 9 12Z'), '#ffe04a', 0); }],
    dinar: [22, 22, x => { solid(x, ovalPath(11, 11, 9, 9), '#ffce38', 1.6, 1.8, 0.28, 0.5); oval(x, 11, 11, 6, 6, null, 1.1, '#b8801c'); x.font = '9px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#a8681c'; x.fillText('D', 11, 11.6); }],
    srce: [26, 25, x => { solid(x, heartPath(13, 12.4, 10.6), '#e02a26', 1.6, 2); x.setLineDash([1.6, 2]); x.lineWidth = 1.2; x.strokeStyle = '#fff6dc'; x.stroke(heartPath(13, 12.2, 7.8)); x.setLineDash([]); solid(x, ovalPath(13, 12, 3, 3), '#cfeaf8', 0.9, 0.6); }],
    zvijezda: [20, 20, x => solid(x, starPath(10, 10.6, 9), '#ffd23a', 1.3, 1.2)],
    kokos0: [25, 21, x => hen(x, '#d8743a')], kokos1: [25, 21, x => hen(x, '#fbf4e4')],
    roda0: [72, 48, x => { x.translate(0, 6); stork(x, true); }], roda1: [72, 48, x => { x.translate(0, 6); stork(x, false); }],
    sjena: [48, 18, x => oval(x, 24, 9, 22, 7.6, 'rgba(40,24,50,0.3)', 0)],
    pahulja: [14, 14, x => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; line(x, [[7 - Math.cos(a) * 5.4, 7 - Math.sin(a) * 5.4], [7 + Math.cos(a) * 5.4, 7 + Math.sin(a) * 5.4]], 1.8, '#fff'); } oval(x, 7, 7, 2, 2, '#fff', 0); }],
    list: [18, 12, x => leaf(x, 2, 6, 14, 5, 0, '#ffffff', 1)],
    leptir0: [18, 16, x => { for (const s of [-1, 1]) { solid(x, ovalPath(9 + s * 4, 5.4, 4, 3.8, s * 0.5), '#ffffff', 0.9, 0.6); solid(x, ovalPath(9 + s * 3, 11, 2.8, 2.8), '#ffffff', 0.8, 0.5); } line(x, [[9, 3], [9, 13]], 1.7, INK); }],
    leptir1: [18, 16, x => { for (const s of [-1, 1]) solid(x, ovalPath(9 + s * 1.7, 6.6, 1.8, 4.6, s * 0.2), '#ffffff', 0.8, 0.5); line(x, [[9, 3], [9, 13]], 1.7, INK); }],
  };
  const key = n => 'sitno/' + n;
  function build(scene) {
    for (const n in PICTURES) { const [w, h, draw] = PICTURES[n]; if (!scene.textures.exists(key(n))) Brush.image(scene, key(n), w, h, draw); }
    if (!scene.textures.exists('temelj')) Brush.sheet(scene, 'temelj', ['0', '1', '2', '3a', '3b'], 52, 26, RES, (x, lv) => stand(x, lv));
  }
  // k: size, 1 is as painted
  const add = (scene, n, x, y, k = 1) => scene.add.image(x, y, key(n)).setScale(k * TS);

  return { build, add, key };
})();
