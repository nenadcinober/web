'use strict';

// Everything that drives on the road, all of it seen from behind: Dudek's cart and the traffic.

const Vehicles = (() => {
  const { INK, TAU, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, inkLine, inkCurve, heartPath, leaf,
    flower, tulip, limb, mix, fitText, shadow, vez, sprite } = Brush;

  const STRIDE = 8;               // steps in one stride of the horse
  const LEANS = [-1, 0, 1];       // the horse turns into the bend

  // A cart wheel is almost edge-on from here: an iron-shod tread, a sliver of the spoked face on
  // the side towards the middle of the cart, and the hub cap outside. turn runs from 0 to 1.
  function wheel(x, cx, cy, r, side, turn) {
    const fx = cx - side * 11;
    solid(x, ovalPath(fx, cy, 12, r), '#a8683a', 2.8, 2);
    for (let i = 0; i < 6; i++) {
      const a = (i + turn) * Math.PI / 6;
      for (const q of [0, Math.PI]) line(x, [[fx, cy], [fx - side * Math.sin(a + q) * 9, cy - Math.cos(a + q) * r * 0.84]], 3.4, i % 2 ? '#e8b464' : '#d2964a');
    }
    oval(x, fx, cy, 4, 9, '#d0261e', 2);
    const tread = boxPath(cx - 9, cy - r, 18, r * 2, 9);
    solid(x, tread, grad(x, cx - 9, 0, cx + 9, 0, '#a89cac', '#7a7084', '#4e465a'), 3, 2.4);
    x.save(); x.clip(tread);
    for (let i = 0; i <= 9; i++) { // the nails climb as the wheel rolls away from us
      const y = cy + Math.cos((i + turn) / 9 * Math.PI) * r;
      oval(x, cx, y, 2.6, 2.2, '#efe6ee', 1.4);
      line(x, [[cx - 9, y + 6], [cx + 9, y + 6]], 1, 'rgba(30,20,40,0.45)');
    }
    x.restore();
    solid(x, boxPath(cx + side * 9 - 5, cy - 9, 11, 18, 4), '#f0b830', 2.4, 2.4);
  }

  function horse(x, f, s) {
    const t = f / STRIDE * TAU, b = 3.5 - 3.5 * Math.cos(t * 2), swing = Math.sin(t);
    const hx = 160 + s * 9, nx = 160 + s * 22, qx = 160 + s * 33, nod = Math.sin(t * 2 + 0.8) * 3;
    const coat = '#b8682e', dark = '#4a2716';
    for (const q of [-1, 1]) limb(x, [[160 + q * 62, 190], [nx + q * 42, 84 + b]], [8, 6], '#c8884a', 2.4); // shafts

    // ears, head and the neck with its mane
    const hy = 36 + b * 0.6 + nod;
    for (const q of [-1, 1]) solid(x, P(`M${qx + q * 4} ${hy - 12}Q${qx + q * 7} ${hy - 32} ${qx + q * 13} ${hy - 33}Q${qx + q * 17} ${hy - 18} ${qx + q * 12} ${hy - 7}Z`), coat, 2.4, 2);
    solid(x, ovalPath(qx, hy, 15, 18), coat, 2.6, 4);
    for (const q of [-1, 1]) solid(x, boxPath(qx + q * 16 - 5, hy - 6, 10, 15, 3), '#2c2440', 2, 2); // blinkers
    limb(x, [[qx, hy + 6], [nx, 62 + b], [hx, 92 + b]], [25, 40, 56], coat, 2.6);
    const lash = swing * 5;
    for (let i = 0; i < 9; i++) {
      const u = i / 8, mx = mix(qx, hx, u), my = mix(hy - 14, 78 + b, u);
      leaf(x, mx, my, 27, 7, Math.PI / 2 + (i % 2 ? 0.75 : -0.75) + lash * 0.03, i % 3 ? dark : '#6e3c20', 1.6);
    }
    inkCurve(x, `M${qx - 15} ${hy - 8}Q${qx} ${hy - 17} ${qx + 15} ${hy - 8}`, 5, 2.8, '#e0302a');
    flower(x, qx - 13, hy - 14, 6.5, '#e0302a'); flower(x, qx + 13, hy - 14, 6.5, '#fffaf0');

    // collar with brass bells
    const cy = 78 + b, collar = `M${nx - 42} ${cy + 20}Q${nx - 44} ${cy - 30} ${nx} ${cy - 32}Q${nx + 44} ${cy - 30} ${nx + 42} ${cy + 20}`;
    inkCurve(x, collar, 17, 11.5, '#d62a22'); curve(x, collar, 3, '#2a2430');
    for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 + i / 6); solid(x, ovalPath(nx + Math.cos(a) * 42, cy + 4 + Math.sin(a) * 35, 4.6, 4.6), '#ffce38', 1.6, 1.6); }

    // legs: the pair swings in turn, hooves kicking up behind
    for (const q of [-1, 1]) {
      const lift = Math.max(0, q * swing) * 24, px = hx + q * 25;
      limb(x, [[px, 122 + b], [px + q * 3, 152 + b * 0.5], [px - q * 2, 184 - lift]], [32, 18, 13], shade(coat, 0.86), 2.6);
      limb(x, [[px - q * 1, 174 - lift], [px - q * 2, 184 - lift]], [15, 15], '#fbf4e6', 2);
      solid(x, boxPath(px - q * 2 - 9, 185 - lift, 18, 11, 3), '#3a2a2c', 2.4, 2);
    }
    // the rump
    const r = P(`M${hx - 48} ${112 + b}Q${hx - 52} ${68 + b} ${hx} ${66 + b}Q${hx + 52} ${68 + b} ${hx + 48} ${112 + b}Q${hx + 42} ${146 + b} ${hx + 8} ${146 + b}L${hx} ${134 + b}L${hx - 8} ${146 + b}Q${hx - 42} ${146 + b} ${hx - 48} ${112 + b}Z`);
    solid(x, r, grad(x, 0, 66 + b, 0, 146 + b, '#d8884a', coat, '#8a461c'), 3, 7);
    x.save(); x.clip(r);
    for (const q of [-1, 1]) glow(x, hx + q * 23 - 4, 88 + b, 21, 'rgba(255,226,170,0.55)', 'rgba(255,226,170,0)');
    x.restore();
    inkCurve(x, `M${hx - 47} ${104 + b}Q${hx} ${136 + b} ${hx + 47} ${104 + b}`, 7, 4, '#7a3a2a');
    // the tail, tied up with a ribbon
    const w = swing * 13, tail = P(`M${hx - 8} ${70 + b}Q${hx - 18 + w * 0.3} ${110 + b} ${hx - 15 + w} ${150 + b}Q${hx + w * 1.5} ${182 + b * 0.5} ${hx + 5 + w * 1.7} ${188}Q${hx + 20 + w} ${152 + b} ${hx + 16 + w * 0.4} ${112 + b}Q${hx + 14} ${84 + b} ${hx + 8} ${70 + b}Z`);
    solid(x, tail, dark, 2.8, 4, 0.3, 0.2);
    for (const q of [-7, 0, 7]) curve(x, `M${hx + q * 0.5} ${84 + b}Q${hx + q + w * 0.3} ${120 + b} ${hx + q * 0.7 + w * 1.3} ${164 + b}`, 2, '#8a5230');
    for (const q of [-1, 1]) solid(x, P(`M${hx} ${84 + b}L${hx + q * 17} ${76 + b}L${hx + q * 15} ${93 + b}Z`), '#e0302a', 2, 1.6);
    solid(x, ovalPath(hx, 84 + b, 5, 5), '#ffce38', 1.8, 1.2);
    // reins
    for (const [a, q] of [[112, -1], [126, 1]]) curve(x, `M${a} 168Q${mix(a, nx, 0.5)} ${118 + b} ${qx + q * 14} ${hy + 8}`, 2.6, INK);
  }

  function dudek(x, f, s) {
    const t = f / STRIDE * TAU, b = -Math.max(0, Math.cos(t * 2 + 0.6)) * 3, a = 78 + s * 2, sh = 142 + b;
    // the whip hand
    const hand = [40, 128 + b], crack = Math.sin(t) * 9;
    inkLine(x, [hand, [18, 34]], 6, 3.4, '#d2964a');
    curve(x, `M18 34Q${34 + crack} ${2 - crack * 0.4} ${84 + crack} ${28 + crack}`, 2.4, INK);
    limb(x, [[a - 22, sh + 5], [38, 158 + b], [40, 138 + b]], [23, 22, 14], '#fbf6e8', 2.6);
    line(x, [[32, 139 + b], [48, 139 + b]], 4, '#d62a22'); solid(x, ovalPath(40, 128 + b, 9, 9), '#f6bd90', 2.4, 2);
    limb(x, [[a + 22, sh + 5], [a + 38, 164 + b], [a + 38, 176 + b]], [23, 21, 15], '#fbf6e8', 2.6);
    solid(x, ovalPath(a + 38, 170 + b, 9, 8), '#f6bd90', 2.4, 2);
    // vest
    const v = P(`M${a - 27} ${sh - 2}Q${a} ${sh - 15} ${a + 27} ${sh - 2}Q${a + 33} ${sh + 30} ${a + 27} 196L${a - 27} 196Q${a - 33} ${sh + 30} ${a - 27} ${sh - 2}Z`);
    solid(x, v, '#2c2a3c', 3, 5, 0.3, 0.2);
    curve(x, `M${a - 23} ${sh + 1}Q${a} ${sh - 10} ${a + 23} ${sh + 1}`, 2.4, '#f0b830');
    curve(x, `M${a} ${sh + 46}Q${a - 3} ${sh + 26} ${a} ${sh + 8}M${a} ${sh + 34}Q${a - 14} ${sh + 30} ${a - 17} ${sh + 16}M${a} ${sh + 34}Q${a + 14} ${sh + 30} ${a + 17} ${sh + 16}`, 2.2, '#5cac3e');
    flower(x, a, sh + 13, 9, '#e0302a'); flower(x, a - 17, sh + 17, 6, '#fffaf0'); flower(x, a + 17, sh + 17, 6, '#fffaf0');
    leaf(x, a, sh + 34, 13, 4.6, -0.4, '#6cbc48', 1.1); leaf(x, a, sh + 34, 13, 4.6, -2.7, '#6cbc48', 1.1);
    // head; the curled moustache shows on both sides even from behind
    const hy = 111 + b, tip = Math.sin(t * 2) * 2;
    for (const q of [-1, 1]) { inkCurve(x, `M${a + q * 14} ${hy + 9}Q${a + q * 30} ${hy + 14} ${a + q * 29} ${hy + 1 + tip}`, 7, 4, '#6e4628'); }
    limb(x, [[a, hy + 10], [a, sh - 2]], [17, 19], '#f6bd90', 2.4);
    solid(x, boxPath(a - 13, sh - 11, 26, 8, 4), '#fbf6e8', 2, 1.6);
    for (const q of [-1, 1]) solid(x, ovalPath(a + q * 20, hy + 2, 5, 8), '#f6bd90', 2.2, 2);
    const head = ovalPath(a, hy, 20, 21);
    solid(x, head, '#f6bd90', 2.6, 4);
    x.save(); x.clip(head); solid(x, P(`M${a - 24} ${hy - 24}H${a + 24}V${hy + 12}Q${a + 12} ${hy + 21} ${a} ${hy + 17}Q${a - 12} ${hy + 21} ${a - 24} ${hy + 12}Z`), '#5e4230', 1.8, 2); x.restore();
    for (let i = -3; i <= 3; i++) curve(x, `M${a + i * 4} ${hy - 6}Q${a + i * 5.4} ${hy + 6} ${a + i * 4.4} ${hy + 14 - Math.abs(i)}`, 1.5, i % 2 ? '#8a6444' : '#3a2618');
    paint(x, head, null, 2.6);
    // hat with a carnation and a feather
    const by = hy - 8;
    leaf(x, a + 14, by - 12, 40, 9, -1.15 + crack * 0.008, '#f8f2e2', 2.2); leaf(x, a + 14, by - 12, 28, 6.5, -0.65, '#58a848', 2);
    solid(x, P(`M${a - 21} ${by}Q${a - 22} ${by - 30} ${a - 13} ${by - 32}Q${a} ${by - 27} ${a + 13} ${by - 32}Q${a + 22} ${by - 30} ${a + 21} ${by}Z`), '#322a3a', 2.8, 5, 0.3, 0.24);
    paint(x, P(`M${a - 21.6} ${by - 12}Q${a} ${by - 5} ${a + 21.6} ${by - 12}L${a + 21} ${by}H${a - 21}Z`), '#d62a22', 2);
    solid(x, P(`M${a - 38} ${by - 3}Q${a} ${by - 8} ${a + 38} ${by - 3}Q${a + 33} ${by + 10} ${a} ${by + 11}Q${a - 33} ${by + 10} ${a - 38} ${by - 3}Z`), '#322a3a', 2.8, 3, 0.3, 0.32);
    flower(x, a + 15, by - 10, 9, '#ee3a34', '#f6d050', 6);
  }

  function regica(x, f, s) {
    const t = f / STRIDE * TAU, b = -Math.max(0, Math.cos(t * 2 - 0.4)) * 3, a = 243 + s * 2, sh = 146 + b, fly = Math.sin(t) * 5;
    for (const q of [-1, 1]) { // puffed, embroidered sleeves
      limb(x, [[a + q * 21, sh + 5], [a + q * 35, 166 + b], [a + q * 28, 184 + b]], [25, 27, 16], '#fffdf6', 2.6);
      for (let k = -1; k <= 1; k++) flower(x, a + q * 34 + k * 7, 167 + b + Math.abs(k) * 2, 4.4, '#e0302a');
      line(x, [[a + q * 28 - 8, 180 + b], [a + q * 28 + 8, 180 + b]], 3.4, '#d62a22');
    }
    const v = P(`M${a - 25} ${sh - 2}Q${a} ${sh - 13} ${a + 25} ${sh - 2}Q${a + 30} ${sh + 28} ${a + 25} 196L${a - 25} 196Q${a - 30} ${sh + 28} ${a - 25} ${sh - 2}Z`);
    solid(x, v, '#fffdf6', 3, 5, 0.18);
    solid(x, P(`M${a - 25} ${sh + 24}Q${a} ${sh + 30} ${a + 25} ${sh + 24}L${a + 25} 197H${a - 25}Z`), '#2f62b8', 2.4, 3);
    vez(x, a - 24, sh + 27, 48, 9);
    // headscarf, tied so that its corner flies behind
    const hy = 114 + b;
    const corner = P(`M${a - 23} ${hy + 6}Q${a} ${hy + 14} ${a + 23} ${hy + 6}Q${a + 15 + fly} ${hy + 36} ${a + fly * 1.7} ${hy + 60}Q${a - 15 + fly} ${hy + 36} ${a - 23} ${hy + 6}Z`);
    solid(x, corner, '#d62a22', 2.8, 4);
    for (let i = -3; i <= 3; i++) line(x, [[a + fly * 1.7 + i * 1.6, hy + 56 - Math.abs(i) * 2], [a + fly * 2.1 + i * 4, hy + 68]], 2, '#f0b830');
    solid(x, P(`M${a - 23} ${hy + 8}Q${a - 27} ${hy - 28} ${a} ${hy - 29}Q${a + 27} ${hy - 28} ${a + 23} ${hy + 8}Q${a} ${hy + 22} ${a - 23} ${hy + 8}Z`), '#ea3a30', 2.8, 5);
    curve(x, `M${a - 20} ${hy + 5}Q${a} ${hy + 16} ${a + 20} ${hy + 5}`, 2.2, '#f0b830');
    for (const [p, q, r] of [[-11, -16, 6], [9, -18, 6], [0, -4, 7.4], [-15, 0, 5], [15, 0, 5], [fly * 0.6, 26, 6.4], [-9 + fly * 0.4, 16, 4.4], [9 + fly * 0.4, 16, 4.4], [fly, 41, 4.4]]) flower(x, a + p, hy + q, r, '#fffaf0');
    for (const q of [-1, 1]) solid(x, P(`M${a} ${hy + 9}Q${a + q * 14} ${hy + 1} ${a + q * 16} ${hy + 10}Q${a + q * 12} ${hy + 17} ${a} ${hy + 9}Z`), '#c4221e', 1.8, 1.6);
  }

  function cart(x, i) {
    const f = i % STRIDE, s = LEANS[Math.floor(i / STRIDE)], turn = (f % 4) / 4;
    const b = Math.sin(f / STRIDE * TAU * 2) * 1.2;
    shadow(x, 160, 290, 156, 9);
    horse(x, f, s);
    x.save(); x.translate(0, b);
    dudek(x, f, s); regica(x, f, s);
    // a goose rides between them, on her way to the fair
    solid(x, P('M139 196Q136 164 160 160Q184 164 181 196Z'), '#fdfaf0', 2.6, 5, 0.18);
    const g = Math.sin(f / STRIDE * TAU) * 3;
    limb(x, [[160, 166], [162 + g * 0.4, 150], [160 + g, 137]], [16, 10, 10], '#fdfaf0', 2.2);
    solid(x, ovalPath(160 + g, 134, 9, 9), '#fdfaf0', 2.2, 2.4, 0.18);
    solid(x, P(`M${167 + g} 130L${182 + g} 135L${167 + g} 139Z`), '#f59a24', 2, 1.4); oval(x, 163 + g, 132, 1.7, 2, INK, 0);
    curve(x, `M${152 + g * 0.5} 149Q${161 + g * 0.5} 153 ${169 + g * 0.5} 149`, 4.4, '#e0302a');
    x.restore();

    wheel(x, 20, 232, 59, -1, turn); wheel(x, 300, 232, 59, 1, turn);
    // the box: carved oak boards round a painted back, as on a dowry chest
    x.save(); x.translate(0, b);
    const box = P('M36 194H284L276 276H44Z');
    solid(x, box, grad(x, 0, 194, 0, 276, '#cc8444', '#a8622e', '#7e4420'), 3.4, 5);
    x.save(); x.clip(box);
    for (let k = 0; k < 5; k++) curve(x, `M30 ${206 + k * 16}C90 ${203 + k * 16} 200 ${211 + k * 16} 290 ${205 + k * 16}`, 1.6, 'rgba(80,36,12,0.5)');
    x.restore();
    const back = P('M58 205H262L256 266H64Z');
    solid(x, back, grad(x, 0, 205, 0, 266, '#4a86dc', '#2f62b8', '#234c94'), 3, 3.4);
    x.lineWidth = 2; x.strokeStyle = '#f6d23c'; x.stroke(P('M64 210H256L251 261H69Z'));
    curve(x, 'M80 248C100 222 122 254 144 238M240 248C220 222 198 254 176 238', 2.8, '#8ad05c');
    for (const q of [-1, 1]) {
      for (const [p, y, r] of [[40, 246, 0.6], [56, 232, -0.7], [70, 244, 0.7]]) leaf(x, 160 + q * p, y, 15, 5.5, q > 0 ? r : Math.PI - r, '#8ad05c', 1.4);
      tulip(x, 160 + q * 48, 236, 14, '#f0382e'); flower(x, 160 + q * 78, 236, 10.5, '#fffaf0', '#f6c42c', 6);
    }
    solid(x, heartPath(160, 233, 21), '#e63a30', 3, 3.6); flower(x, 160, 232, 8.5, '#fffaf0');
    solid(x, boxPath(28, 188, 264, 13, 5), '#e0a05a', 3, 3);
    for (const q of [48, 104, 216, 272]) oval(x, q, 194.5, 2.8, 2.8, '#4a4450', 1.4);
    for (const q of [54, 266]) solid(x, ovalPath(q, 272, 6, 5), '#e0302a', 2.2, 2);
    x.restore();
  }

  // ---- traffic ----------------------------------------------------------------------------------
  function tractor(x, f) {
    const G = 258, b = f % 2 ? 2 : 0;
    shadow(x, 135, G - 4, 130, 8);
    // smoke rings from the tall exhaust
    for (let i = 0; i < 3; i++) { const u = (i + f / 4) / 3; oval(x, 194 + u * 24, 34 - u * 26, 5 + u * 9, 4 + u * 8, `rgba(90,80,100,${(0.55 * (1 - u)).toFixed(2)})`, 0); }
    x.save(); x.translate(0, b);
    solid(x, boxPath(186, 38, 12, 100, 3), '#5a5464', 2.6, 3);
    solid(x, boxPath(92, 84, 90, 60, 10), '#e8382c', 3, 5);
    // the driver
    for (const q of [-1, 1]) limb(x, [[135 + q * 26, 92], [135 + q * 42, 118], [135 + q * 26, 134]], [20, 18, 13], '#4a80d0', 2.6);
    solid(x, P('M106 84Q135 70 164 84L168 142H102Z'), '#4a80d0', 3, 5);
    limb(x, [[135, 68], [135, 80]], [15, 16], '#f0b088', 2.4);
    solid(x, ovalPath(135, 56, 18, 18), '#f0b088', 2.6, 3); solid(x, P('M117 52Q118 74 135 74Q152 74 153 52Z'), '#6e4628', 2, 2);
    solid(x, P('M112 48Q112 22 135 22Q158 22 158 48Q135 56 112 48Z'), '#3a9a5a', 2.8, 4);
    solid(x, boxPath(96, 128, 78, 24, 7), '#3a3444', 2.8, 3);
    solid(x, boxPath(74, 142, 122, 84, 10), grad(x, 0, 142, 0, 226, '#f8584a', '#d8281e', '#a01814'), 3.4, 5);
    solid(x, boxPath(96, 160, 78, 56, 7), '#fff6de', 2.6, 3);
    solid(x, heartPath(135, 186, 16), '#e63a30', 2.4, 2.6); for (const q of [-1, 1]) flower(x, 135 + q * 27, 186, 8, '#3a72cc');
    for (const q of [84, 186]) solid(x, ovalPath(q, 154, 8, 8), '#ffb02a', 2.4, 2.4);
    solid(x, boxPath(124, 220, 22, 26, 4), '#5a5464', 2.6, 2);
    x.restore();
    for (const a of [6, 202]) {
      const p = boxPath(a, 108, 62, 146, 17);
      solid(x, p, grad(x, a, 0, a + 62, 0, '#5a5266', '#3a3444', '#26202e'), 3.4, 4);
      x.save(); x.clip(p);
      for (let i = -1; i < 9; i++) { const y = 262 - (i + f / 4) * 18; for (const [w, c] of [[9, INK], [5.4, '#7a7088']]) { line(x, [[a + 4, y + 9], [a + 31, y - 3]], w, c); line(x, [[a + 58, y + 9], [a + 31, y - 3]], w, c); } }
      x.restore(); paint(x, p, null, 3.4);
      solid(x, P(`M${a - 4} 118Q${a - 2} 92 ${a + 31} 92Q${a + 64} 92 ${a + 66} 118Z`), '#e8382c', 3, 4);
    }
  }
  function bicycle(x, f) {
    const G = 246, t = f / 4 * TAU;
    shadow(x, 60, G - 2, 32, 5);
    const tyre = boxPath(53, 156, 14, 88, 7);
    solid(x, tyre, '#3a3444', 2.6, 2);
    for (let i = 0; i < 7; i++) line(x, [[55, 240 - (i + f / 4) * 13], [65, 240 - (i + f / 4) * 13]], 2, '#7a7088');
    for (const q of [-1, 1]) {
      const lift = Math.sin(t) * q * 15;
      limb(x, [[60 + q * 12, 152], [60 + q * 20, 180 - lift * 0.7], [60 + q * 16, 208 - lift]], [23, 17, 12], '#4a4060', 2.6);
      solid(x, boxPath(60 + q * 16 - 9, 206 - lift, 18, 10, 4), '#2c2024', 2.2, 2);
    }
    inkLine(x, [[8, 114], [30, 118]], 8, 4.6, '#b8b0c0'); inkLine(x, [[112, 114], [90, 118]], 8, 4.6, '#b8b0c0');
    const sway = Math.sin(t) * 2;
    x.save(); x.translate(sway, 0);
    for (const q of [-1, 1]) { limb(x, [[60 + q * 22, 82], [60 + q * 40, 100], [60 + q * 44, 112]], [18, 16, 12], '#58a0dc', 2.6); solid(x, ovalPath(60 + q * 45, 115, 6.4, 6.4), '#f6bd90', 2.2, 2); }
    solid(x, P('M34 76Q60 62 86 76L84 156H36Z'), '#58a0dc', 3, 5);
    limb(x, [[42, 82], [54, 150]], [5, 5], '#7a4a2a', 1.6); limb(x, [[78, 82], [66, 150]], [5, 5], '#7a4a2a', 1.6);
    limb(x, [[60, 58], [60, 70]], [14, 15], '#f6bd90', 2.4);
    solid(x, ovalPath(60, 48, 16, 17), '#8a5a30', 2.6, 3);
    solid(x, P('M42 38Q42 12 60 13Q78 12 78 38Z'), '#ffd860', 2.8, 4); paint(x, P('M42 30Q60 36 78 30V38H42Z'), '#e0302a', 1.8);
    solid(x, P('M20 40Q60 28 100 40Q90 50 60 50Q30 50 20 40Z'), '#ffd860', 2.8, 3);
    x.restore();
    // a goose in the basket, going to the fair too
    limb(x, [[50, 152], [40, 134], [34, 124]], [13, 9, 9], '#fdfaf0', 2.2); solid(x, ovalPath(33, 121, 8, 7), '#fdfaf0', 2.2, 2); solid(x, P('M27 118L12 124L27 127Z'), '#f59a24', 1.9, 1.4); oval(x, 31, 119, 1.6, 1.9, INK, 0);
    const bask = P('M22 148H98L92 194H28Z');
    solid(x, bask, '#c8965a', 3, 4);
    x.save(); x.clip(bask);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) solid(x, boxPath(20 + c * 12 + (r % 2) * 6, 149 + r * 9.4, 12, 9.4, 3), (r + c) % 2 ? '#d8a868' : '#b8844a', 1.5, 1.4);
    x.restore(); paint(x, bask, null, 3); solid(x, boxPath(18, 144, 84, 9, 4), '#e0b070', 2.4, 2);
  }
  function hayCart(x, f) {
    const G = 304, R = mulberry32(11), b = [0, 1.5, 0, -1.5][f];
    shadow(x, 137, G - 6, 130, 9);
    x.save(); x.translate(b, 0);
    // a farmhand on top of the load
    solid(x, P('M152 62Q176 36 202 62L206 90H148Z'), '#fbf6e8', 2.8, 4);
    solid(x, ovalPath(177, 36, 14, 15), '#6e4628', 2.6, 3); solid(x, P('M163 26Q163 6 177 7Q191 6 191 26Z'), '#ffd860', 2.6, 3); solid(x, P('M146 28Q177 18 208 28Q200 37 177 37Q154 37 146 28Z'), '#ffd860', 2.6, 2.6);
    const p = P('M14 232Q-6 130 44 80Q92 42 137 50Q190 42 232 82Q280 130 261 232Z');
    solid(x, p, grad(x, 20, 60, 250, 230, '#ffe99a', '#f0c04c', '#b8842a'), 3.6, 8);
    x.save(); x.clip(p);
    for (let i = 0; i < 420; i++) { const a = R() * 275, c = 44 + R() * 190; line(x, [[a, c], [a + R() * 22 - 11, c + 8 + R() * 12]], 2, ['#b8862c', '#fff0b4', '#d8a43c'][i % 3]); }
    x.restore(); paint(x, p, null, 3.6);
    for (let i = 0; i < 30; i++) { const a = i / 29 * Math.PI, c = 137 - Math.cos(a) * 126, d = 170 - Math.sin(a) * 118; line(x, [[c, d], [c - Math.cos(a) * 14 + R() * 8 - 4, d - Math.sin(a) * 14 + 5]], 2.2, i % 2 ? '#e8b848' : '#c8922e'); }
    inkCurve(x, 'M22 150Q137 186 252 150', 6, 3.4, '#a8683a');
    x.restore();
    wheel(x, 16, 252, 46, -1, f / 4); wheel(x, 259, 252, 46, 1, f / 4);
    solid(x, P('M30 212H245L238 278H37Z'), grad(x, 0, 212, 0, 278, '#5ab06a', '#3a9048', '#266a34'), 3.4, 5);
    for (const y of [234, 256]) line(x, [[36, y], [239, y]], 2, 'rgba(10,50,20,0.55)');
    for (const q of [-1, 1]) { flower(x, 137 + q * 66, 245, 15, '#fffaf0'); leaf(x, 137 + q * 48, 247, 17, 6, q > 0 ? Math.PI : 0, '#a8dc68', 1.4); }
    solid(x, polyPath([[137, 220], [110, 268], [164, 268]]), '#f0382e', 3, 3); paint(x, polyPath([[137, 236], [123, 260], [151, 260]]), '#ffd43a', 2);
    solid(x, boxPath(24, 206, 227, 11, 4), '#e0a05a', 2.8, 2.6);
  }
  function fico(x, f, col) {
    // the little Zastava 750 everyone's uncle had
    const G = 156, b = f % 2 ? 1.6 : 0;
    shadow(x, 99, G - 5, 92, 6);
    for (let i = 0; i < 3; i++) { const u = (i + f / 4) / 3; oval(x, 44 - u * 20, 143 - u * 9, 3 + u * 8, 3 + u * 6, `rgba(110,104,124,${(0.5 * (1 - u)).toFixed(2)})`, 0); }
    for (const a of [20, 146]) { solid(x, boxPath(a, 118, 33, 34, 7), '#3a3444', 2.8, 3); for (let i = 0; i < 3; i++) line(x, [[a + 4, 148 - (i + f / 4) * 9], [a + 29, 148 - (i + f / 4) * 9]], 1.8, '#6e6480'); }
    x.save(); x.translate(0, b);
    // luggage on the roof
    solid(x, boxPath(62, 2, 40, 17, 3), '#a8683a', 2.4, 3); solid(x, boxPath(104, 5, 30, 14, 6), '#e8c04a', 2.4, 3); line(x, [[82, 2], [82, 19]], 2.4, INK);
    const p = P('M12 128V88Q13 62 42 56Q56 17 99 17Q142 17 156 56Q185 62 186 88V128Z');
    solid(x, p, grad(x, 0, 17, 0, 128, shade(col, 1.35), col, shade(col, 0.72)), 3.4, 6);
    const w = P('M54 57Q66 28 99 28Q132 28 144 57Q99 64 54 57Z');
    paint(x, w, grad(x, 0, 28, 0, 60, '#bce4f4', '#5a88b0'), 2.8);
    x.save(); x.clip(w); for (const a of [80, 118]) { solid(x, ovalPath(a, 57, 12, 14), a === 80 ? '#4e3524' : '#d62a22', 2.2, 2); } x.fillStyle = 'rgba(255,255,255,0.4)'; x.fill(P('M66 64L88 24H98L78 64Z')); x.restore();
    paint(x, w, null, 2.8);
    curve(x, 'M34 72Q99 60 164 72V112Q99 118 34 112Z', 2, 'rgba(40,16,30,0.55)');
    for (let i = 0; i < 4; i++) curve(x, `M72 ${78 + i * 6}Q99 ${75 + i * 6} 126 ${78 + i * 6}`, 2.8, INK);
    for (const q of [26, 172]) { solid(x, ovalPath(q, 88, 9, 11), '#f0382e', 2.6, 3); solid(x, ovalPath(q, 106, 6.6, 6), '#ffb02a', 2.2, 2); }
    paint(x, boxPath(73, 101, 52, 16, 3), '#fffdf6', 2.2); fitText(x, 'KC·750', 99, 109.6, 44, 12, INK);
    solid(x, boxPath(6, 117, 186, 11, 5), '#e8e4ee', 2.8, 2.6);
    for (const q of [62, 136]) solid(x, boxPath(q - 4, 113, 8, 18, 3), '#e8e4ee', 2.2, 2);
    x.restore();
  }

  // The third argument is each thing's width in the world, which the collisions go by.
  function build(scene) {
    sprite(scene, 'player0', 80, 320, 300, cart, { px: 2.1, frames: STRIDE * LEANS.length, mips: false });
    const S = (key, lw, tw, th, draw) => sprite(scene, key, lw, tw, th, draw, { frames: 4, fps: 12 });
    S('traktor', 92, 270, 262, tractor);
    S('bicikl', 34, 120, 250, bicycle);
    S('zaprega', 104, 275, 308, hayCart);
    S('fico', 70, 198, 158, (x, f) => fico(x, f, '#e0382c'));
    S('fico2', 70, 198, 158, (x, f) => fico(x, f, '#7ac0ea'));
  }

  // Which picture of the cart to show: two hoof beats (clop) make a stride, and steer turns the horse's head.
  const cartFrame = (clop, steer) => (steer < -0.35 ? 0 : steer > 0.35 ? 2 : 1) * STRIDE + Math.floor((clop % 2) / 2 * STRIDE);

  return { build, cartFrame };
})();
