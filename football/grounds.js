'use strict';

// Where the matches are played: a pitch that is the same for everybody, and behind it the village
// of the home side with its people at the fence. Everything is laid out in world units, x along
// the pitch and y down the screen.

const VIEW_W = 1024, VIEW_H = 768;
const FAR_LINE = 158, DEPTH = 0.55;           // screen y of the far touchline, depth squash
const project = (y, z = 0) => FAR_LINE + y * DEPTH - z;
const ZOOM = 0.9;                             // the pitch is seen from further away than it is drawn

const LAND_X = -EDGE_X - 40, LAND_W = PITCH_L - 2 * LAND_X;     // left edge and width of all there is
const LAND_TOP = -120, LAND_BOTTOM = 840;     // more than a screen, for the view zoomed out
const FENCE_Y = project(-EDGE_Y), FENCE_H = 34;

const Grounds = (() => {
  const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, blobs } = Brush;
  const M = Motifs;
  const SEEN_W = VIEW_W / ZOOM;
  const FAR_W = SEEN_W + (LAND_W - SEEN_W) * 0.5;     // the hills go by at half the speed
  const LAND_H = FENCE_Y - LAND_TOP + 8;

  // ---- the pitch ----

  function markings(x, color, width, shift) {
    x.strokeStyle = x.fillStyle = color;
    x.lineWidth = width;
    const Y = y => project(y) + shift;
    const rect = (x0, y0, x1, y1) => x.strokeRect(Math.min(x0, x1), Y(y0), Math.abs(x1 - x0), (y1 - y0) * DEPTH);
    const arc = (cx, cy, r, a0, a1) => { x.beginPath(); x.ellipse(cx, Y(cy), r, r * DEPTH, 0, a0, a1); x.stroke(); };
    const spot = (cx, cy) => { x.beginPath(); x.ellipse(cx, Y(cy), 6, 4, 0, 0, TAU); x.fill(); };
    rect(0, 0, PITCH_L, PITCH_W);
    x.beginPath(); x.moveTo(PITCH_L / 2, Y(0)); x.lineTo(PITCH_L / 2, Y(PITCH_W)); x.stroke();
    arc(PITCH_L / 2, MID_Y, CIRCLE_R, 0, TAU);
    spot(PITCH_L / 2, MID_Y);
    const open = Math.acos((BOX_L - SPOT_X) / CIRCLE_R);   // where the D meets the edge of the box
    for (const [gx, d] of [[0, 1], [PITCH_L, -1]]) {
      rect(gx, MID_Y - BOX_HALF, gx + d * BOX_L, MID_Y + BOX_HALF);
      rect(gx, MID_Y - AREA_HALF, gx + d * AREA_L, MID_Y + AREA_HALF);
      spot(gx + d * SPOT_X, MID_Y);
      const mid = d > 0 ? 0 : Math.PI;
      arc(gx + d * SPOT_X, MID_Y, CIRCLE_R, mid - open, mid + open);
      const top = d > 0 ? 0 : Math.PI / 2;
      arc(gx, 0, 26, top, top + Math.PI / 2);
      const bottom = d > 0 ? -Math.PI / 2 : Math.PI;
      arc(gx, PITCH_W, 26, bottom, bottom + Math.PI / 2);
    }
  }

  // The grass keeps to a few quiet greens, so that ball, shirts and lines stand out; the flowers
  // grow only where nobody plays.
  function pitch(x) {
    const R = rng(7), top = FENCE_Y, h = LAND_BOTTOM - top, stripe = PITCH_L / 20;
    x.translate(-LAND_X, -top);
    for (let i = -2; i < 22; i++) {
      x.fillStyle = i % 2 ? '#469c3c' : '#52aa44';
      x.fillRect(i * stripe, top, stripe + 1, h);
    }
    for (let i = 0; i < 15000; i++) {           // short strokes of the brush, longer towards the viewer
      const b = top + R() * h, near = (b - top) / h, l = 3 + near * 5;
      line(x, [[LAND_X + R() * LAND_W, b], [LAND_X + R() * LAND_W, b]].map((p, k, both) => k ? [both[0][0] + R() * 3 - 1.5, b - l] : p), 1.3,
        R() < 0.5 ? 'rgba(170,220,90,0.17)' : 'rgba(16,72,30,0.15)');
    }
    for (const gx of [0, PITCH_L]) {            // worn by the keepers' boots
      for (let i = 0; i < 260; i++) {
        const a = R() * TAU, r = Math.sqrt(R());
        oval(x, gx + (gx ? -1 : 1) * 34 + Math.cos(a) * r * 48, project(MID_Y + Math.sin(a) * r * 120), 7, 2.4, 'rgba(196,158,88,0.11)', 0);
      }
    }
    x.fillStyle = grad(x, 0, top, 0, LAND_BOTTOM, 'rgba(255,240,150,0.12)', 'rgba(255,240,150,0)', 'rgba(8,48,40,0.16)');
    x.fillRect(LAND_X, top, LAND_W, h);
    markings(x, 'rgba(20,70,30,0.35)', 5, 1.6);
    markings(x, '#f8f6e6', 4, 0);

    const petals = ['#fff8ea', '#fff8ea', '#f0463c', '#ffd23c', '#7aa4f0', '#f08ab4'];
    const tuft = (a, b, s) => {
      for (let i = -2; i <= 2; i++) leaf(x, a + i * 2 * s, b, (9 - Math.abs(i)) * s, 1.7 * s, -Math.PI / 2 + i * 0.28, i % 2 ? '#3a8a34' : '#74c04a', 0.7);
      if (R() < 0.75) flower(x, a + R() * 6 - 3, b - 8 * s, 3.2 * s, M.pick(R, petals));
    };
    for (let q = LAND_X; q < LAND_X + LAND_W; q += 13 + R() * 26) tuft(q, FENCE_Y + 9 + R() * 4, 0.8);
    const spots = [];
    for (let i = 0; i < 260; i++) spots.push([LAND_X + R() * LAND_W, project(PITCH_W) + 24 + Math.sqrt(R()) * 90]);
    for (const [from, to] of [[LAND_X, -118], [PITCH_L + 118, LAND_X + LAND_W]]) {
      for (let i = 0; i < 90; i++) spots.push([from + R() * (to - from), FENCE_Y + 20 + R() * (h - 40)]);
    }
    spots.sort((p, q) => p[1] - q[1]);
    for (const [a, b] of spots) tuft(a, b, 0.75 + (b - top) / h * 0.6);
  }

  // ---- the fence with its painted boards ----

  const ADS = [['GRUNTOVEC', '#fff6dc', '#c4262a'], ['CINOBER.COM', '#23305c', '#ffc83a'],
    ['YAPANNER', '#f4c23a', '#2a4a94'], ['RIJEČOTEKA', '#2a7a44', '#fff6dc']];
  const AD_W = 215;

  function fence(x, team) {
    const R = rng(21), top = 5, w = LAND_W;
    const ads = [[team.name, css(team.kit[0]), light(team.kit[0]) ? css(contrast(team.kit[0], team.kit[1]) > 130 ? team.kit[1] : 0x2a1a14) : '#fff6dc'], ...ADS.filter(ad => ad[0] !== team.name)];
    for (let a = 0; a <= w + AD_W; a += AD_W) solid(x, boxPath(a - 5, 0, 10, FENCE_H + 5, 3), '#8a5a34', 1.6, 1.8);
    for (let i = 0, a = 0; a < w; i++, a += AD_W) {
      const [word, back, front] = ads[i % ads.length];
      const board = boxPath(a + 4, top, AD_W - 8, FENCE_H - 5, 4);
      solid(x, board, back, 2, 2.4);
      x.save(); x.clip(board);
      for (const b of [0.36, 0.68]) line(x, [[a, top + (FENCE_H - 5) * b], [a + AD_W, top + (FENCE_H - 5) * b]], 1, 'rgba(40,20,16,0.28)');
      for (let k = 0; k < 9; k++) curve(x, `M${a + R() * AD_W} ${top + 3 + R() * 24}q12 ${R() * 3 - 1.5} ${18 + R() * 20} 0`, 0.9, 'rgba(40,20,16,0.14)');
      x.restore();
      x.font = '20px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = front; x.fillText(word, a + AD_W / 2, top + FENCE_H / 2 - 1.5);
      for (const q of [18, AD_W - 18]) flower(x, a + q, top + 14.5, 6.4, front, back);
    }
    x.fillStyle = grad(x, 0, FENCE_H, 0, FENCE_H + 9, 'rgba(12,40,20,0.5)', 'rgba(12,40,20,0)');
    x.fillRect(0, FENCE_H, w, 9);
  }

  // ---- what stands in the villages; every painter gets the brush, where, and how large ----

  const at = (x, a, b, s, draw) => { x.save(); x.translate(a, b); x.scale(s, s); draw(); x.restore(); };

  function townhouse(x, a, b, w, h, color, R) {
    M.wall(x, a, b - h, w, h, color, R);
    for (let r = 0; r * 34 + 40 < h; r++) for (let q = a + 9; q + 14 < a + w; q += 25) {
      solid(x, boxPath(q - 2, b - h + 9 + r * 34, 18, 24, 2), '#fff6da', 1.2, 1);
      paint(x, boxPath(q, b - h + 11 + r * 34, 14, 20, 1), '#7fb0d4', 1.2);
      line(x, [[q + 7, b - h + 11 + r * 34], [q + 7, b - h + 31 + r * 34]], 1.1, '#fff6da');
    }
    solid(x, boxPath(a - 3, b - h - 5, w + 6, 7, 2), '#fff6da', 1.5, 1.2);
    M.tiles(x, polyPath([[a - 5, b - h - 4], [a + 9, b - h - 32], [a + w - 9, b - h - 32], [a + w + 5, b - h - 4]]), a - 5, b - h - 32, a + w + 5, b - h - 4, 8, R, M.ROOF);
  }
  // the town hall of Koprivnica, a clock over the square
  function townHall(x, R) {
    townhouse(x, -90, 0, 180, 78, '#f6d27c', R);
    M.wall(x, -20, -128, 40, 128, '#fbe6a6', R);
    solid(x, ovalPath(0, -104, 13, 13), '#fffdf4', 2, 1);
    for (let i = 0; i < 12; i++) oval(x, Math.cos(i / 12 * TAU) * 10, -104 + Math.sin(i / 12 * TAU) * 10, 0.9, 0.9, INK, 0);
    line(x, [[0, -104], [0, -112]], 1.8, INK); line(x, [[0, -104], [6, -101]], 1.8, '#c4262a');
    solid(x, P('M-25 -128C-24 -146 -6 -146 -4 -164H4C6 -146 24 -146 25 -128Z'), '#52b08c', 2, 3);
    solid(x, boxPath(-9, -34, 18, 34, 8), '#8a4a26', 1.8, 1.6);
  }
  // the old fortress of Đurđevac, and the rooster that saved it from the Turks
  function fortress(x, R) {
    const brick = (p, a, b, w, h) => {
      solid(x, p, '#d88a58', 2.2, 4);
      x.save(); x.clip(p);
      for (let r = 0; r * 7 < h; r++) for (let q = a - (r % 2) * 7; q < a + w; q += 14) if (R() < 0.55) paint(x, boxPath(q, b + r * 7, 13, 6, 1), M.pick(R, ['#c87444', '#e29c6a', '#b86238']), 0.6, 'rgba(90,34,18,0.6)');
      x.restore(); paint(x, p, null, 2.2);
    };
    brick(boxPath(-100, -72, 200, 74, 3), -100, -72, 200, 74);
    for (let q = -82; q < 90; q += 32) { solid(x, boxPath(q - 2, -58, 14, 21, 6), '#fff0cc', 1.3, 1); paint(x, boxPath(q, -56, 10, 17, 5), '#3a4a78', 1.1); }
    M.tiles(x, polyPath([[-108, -70], [-84, -100], [84, -100], [108, -70]]), -108, -100, 108, -70, 9, R, M.ROOF);
    brick(boxPath(-26, -118, 52, 120, 3), -26, -118, 52, 120);
    paint(x, P('M-13 0V-26A13 13 0 0 1 13 -26V0Z'), '#4a2a20', 2);
    solid(x, ovalPath(0, -74, 9, 11), '#3a4a78', 1.8, 1);
    M.tiles(x, polyPath([[-34, -116], [0, -154], [34, -116]]), -34, -154, 34, -116, 8, R, M.ROOF);
  }
  function rooster(x) {
    for (const [r, c] of [[-2.7, '#2a6ac0'], [-2.45, '#2a9a6a'], [-2.2, '#e8a02a'], [-1.95, '#c42a2a'], [-1.7, '#23305c']]) leaf(x, -14, -30, 38, 7, r, c, 1.4);
    limb(x, [[-3, -14], [-4, 0], [3, 0]], [3, 2.4, 2], '#f0b02a', 1.1); limb(x, [[6, -14], [7, 0], [14, 0]], [3, 2.4, 2], '#f0b02a', 1.1);
    solid(x, P('M-20 -34Q-10 -20 6 -22Q16 -34 14 -56Q28 -40 22 -22Q12 -6 -4 -9Q-20 -14 -20 -34Z'), '#c8442a', 1.9, 3);
    for (let i = 0; i < 6; i++) leaf(x, 14, -52 + i * 3, 19, 4, 2.2 - i * 0.24, i % 2 ? '#ffce4a' : '#f0962a', 0.9);
    leaf(x, 4, -27, 23, 8, 2.8, '#2a7a8a', 1.3);
    solid(x, ovalPath(17, -58, 8, 8), '#f0a03a', 1.7, 1.6);
    blobs(x, [[11, -68, 3.6], [17, -70, 4], [23, -67, 3.2]], '#e02a2a', 1.5);
    solid(x, P('M24 -60L35 -56L24 -54Z'), '#ffce3a', 1.3, 1); solid(x, ovalPath(23, -48, 3, 5.4), '#e02a2a', 1.2, 1);
    oval(x, 19, -60, 2.5, 2.5, '#fffdf0', 1); oval(x, 19.8, -60, 1.2, 1.2, INK, 0);
  }
  // a painting hung out in the open air, as they do in Hlebine
  function painting(x, i) {
    limb(x, [[-15, 0], [-8, -50]], [3, 3], '#8a5a34', 1.2); limb(x, [[15, 0], [8, -50]], [3, 3], '#8a5a34', 1.2);
    solid(x, boxPath(-25, -50, 50, 38, 2), '#e0a83a', 1.8, 2);
    const p = boxPath(-20, -45, 40, 28);
    paint(x, p, grad(x, 0, -45, 0, -17, ...[['#f8b04a', '#e8604a'], ['#4a7ad0', '#c4e0f0'], ['#23305c', '#7a5aa0']][i % 3]), 1.4);
    x.save(); x.clip(p);
    oval(x, -8, -37, 5, 5, i % 3 === 2 ? '#fff4c8' : '#ffdc4a', 1);
    oval(x, -4, -14, 26, 9, '#4a9a3a', 1.2);
    if (i % 2) M.cottage(x, 6, -19, 0.55); else M.poplar(x, 9, -16, 24, rng(i));
    x.restore();
  }
  // the gas field of Molve
  function derrick(x) {
    const leg = (a, b) => limb(x, [a, b], [4, 3], '#c8ccd4', 1.4);
    leg([-24, 0], [-6, -140]); leg([24, 0], [6, -140]);
    for (let i = 0; i < 6; i++) {
      const w = t => 24 - 18 * t, a = i / 6, b = (i + 1) / 6;
      line(x, [[-w(a), -140 * a], [w(b), -140 * b]], 3.2, INK); line(x, [[-w(a), -140 * a], [w(b), -140 * b]], 1.6, '#e8562a');
      line(x, [[w(a), -140 * a], [-w(b), -140 * b]], 3.2, INK); line(x, [[w(a), -140 * a], [-w(b), -140 * b]], 1.6, '#f4f0e4');
    }
    solid(x, boxPath(-11, -147, 22, 8, 2), '#e8562a', 1.6, 1.4);
    solid(x, boxPath(-40, -16, 80, 17, 3), '#8a94a4', 1.8, 2);
  }
  function gasTank(x) {
    solid(x, boxPath(-28, -46, 56, 47, 6), '#e4e8ea', 2, 4); solid(x, P('M-28 -42Q0 -66 28 -42Z'), '#c8d0d8', 2, 2.4);
    solid(x, boxPath(-28, -28, 56, 8), '#e8562a', 1.2, 1);
  }
  function pumpjack(x) {
    solid(x, boxPath(-32, -6, 66, 7, 2), '#6a7484', 1.6, 1.4); limb(x, [[-11, -6], [0, -38], [11, -6]], [4, 4, 4], '#2f7a5a', 1.4);
    limb(x, [[-28, -30], [30, -47]], [6, 6], '#e8a02a', 1.6); solid(x, P('M27 -58Q43 -50 39 -34L31 -36Z'), '#e8a02a', 1.7, 1.6);
    line(x, [[37, -36], [37, -4]], 1.8, INK); solid(x, ovalPath(-26, -19, 9, 9), '#c4442a', 1.6, 1.8);
  }
  // a little wine cellar among the vines
  function klet(x, R) {
    M.wall(x, 0, -40, 78, 40, '#fdf4de', R); solid(x, boxPath(0, -11, 78, 11), '#8a8a98', 1.5, 1.2);
    solid(x, P('M28 0V-24A11 11 0 0 1 50 -24V0Z'), '#7a4226', 1.8, 1.6);
    solid(x, polyPath([[-7, -38], [39, -78], [85, -38]]), '#b87c46', 2, 3); solid(x, ovalPath(39, -54, 6, 6), '#7fb4d8', 1.4, 1);
    solid(x, ovalPath(97, -15, 16, 15), '#a8683a', 1.9, 2.4); paint(x, ovalPath(97, -15, 11, 10), '#c88a50', 1.2); oval(x, 97, -8, 2, 2, INK, 0);
  }
  function reeds(x, a, b, w, R) {
    for (let q = a; q < a + w; q += 5 + R() * 5) {
      const h = 28 + R() * 22, l = R() * 8 - 4;
      curve(x, `M${q} ${b}q0 ${-h / 2} ${l} ${-h}`, 2.8, INK); curve(x, `M${q} ${b}q0 ${-h / 2} ${l} ${-h}`, 1.5, '#8aa83a');
      if (R() < 0.45) solid(x, ovalPath(q + l, b - h, 2.2, 6), '#7a4420', 1, 0.8);
      leaf(x, q, b - h * 0.2, 19, 2.2, -1.1 - R(), '#6a9a3a', 0.7);
    }
  }
  function water(x, a, w, top, bottom, R, cols) {
    const p = P(`M${a} ${bottom}Q${a + 6} ${top} ${a + 40} ${top}H${a + w - 40}Q${a + w - 6} ${top} ${a + w} ${bottom}Z`);
    paint(x, p, grad(x, 0, top, 0, bottom, ...cols), 2);
    x.save(); x.clip(p);
    for (let i = 0; i < w / 7; i++) curve(x, `M${a + R() * w} ${top + R() * (bottom - top)}q7 -2.6 14 0t14 0`, 1.3, 'rgba(255,255,255,0.45)');
    x.restore();
  }

  // ---- the eight villages ----
  // The land is painted from x = 0; the two stands cover 470..1070 and 1510..2110, so what a
  // village is known for stands between them, on the ground line G.

  const G = 60, MID = LAND_W / 2;
  const GREEN = ['#8ac44a', '#5aa03c', '#c8cc52', '#6cb04a', '#e2c84e'], FALL = ['#d89a3c', '#8aa03c', '#e8c04a', '#b8642c', '#c8b048'];
  const homes = (x, R, list) => { for (const [a, s, o] of list) M.house(x, a, G, s, R, o); };
  const VILLAGES = [
    { // Gruntovec: the church, the well and a haystack
      sky: ['#3f9ae0', '#8accf0', '#e8f4e0'], fields: GREEN, leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[40, 0.62, { stork: true }], [235, 0.55, { plinth: '#c85a4a', shutter: '#2f6aa8' }], [2160, 0.6, { wall: '#fbe6b8' }], [2360, 0.62, { plinth: '#4a8a5a', shutter: '#a83a2a' }]]);
        M.church(x, MID - 44, G, 0.42, R);
        M.haystack(x, MID - 130, G + 8, 0.55); M.well(x, MID + 125, G + 6, 0.55);
      },
    },
    { // Hlebine: the painters' village
      sky: ['#f0944a', '#f8c86a', '#fdeec0'], fields: ['#e8c84a', '#8aac3c', '#e0943c', '#5a9a44', '#f0dc6a'], leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[60, 0.6, { wall: '#cfe4f4', plinth: '#3a6ab0' }], [250, 0.6, {}], [2170, 0.6, { wall: '#fbd8b8' }], [2350, 0.6, { stork: true }], [MID - 72, 0.68, { wall: '#fff2cc', plinth: '#c84a3a', shutter: '#2a5aa0' }]]);
        for (const [i, a] of [MID - 185, MID - 122, MID + 122, MID + 185].entries()) at(x, a, G + 14, 0.95, () => painting(x, i));
        for (let i = 0; i < 9; i++) at(x, 400 + i * 9 + (i > 4 ? 1690 : 0), G + 12, 0.75, () => M.sunflower(x, 74 + R() * 22));
      },
    },
    { // Koprivnica: a proper town
      sky: ['#4a8ad8', '#a4cef0', '#f4ead0'], fields: GREEN, leaves: M.GREENS,
      land(x, R) {
        const paints = ['#f0b48a', '#f6e2a0', '#a8d0c0', '#f4c0b8', '#c4d4f0', '#f8ecc8'];
        for (const [from, to] of [[8, 460], [2120, 2560]]) for (let a = from, i = from % 3; a < to; i++) {
          const w = 62 + Math.floor(R() * 2) * 25;
          townhouse(x, a, G, w, 78 + Math.floor(R() * 2) * 14, paints[i % 6], R);
          a += w + 7;
        }
        for (const a of [560, 720, 900, 1620, 1790, 1960]) townhouse(x, a, G - 14, 87, 74, paints[a % 6], R);
        at(x, MID, G, 0.92, () => townHall(x, R));
        for (const a of [MID - 150, MID + 150]) M.crown(x, [[a, G - 34, 21, 24]], 90, 4, R);
      },
    },
    { // Đurđevac: the old town and its rooster
      sky: ['#58aee4', '#b4e0f0', '#fdf0c4'], fields: ['#ecd486', '#d8bc62', '#98b04a', '#f4e2a0', '#7aa044'], leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[30, 0.6, { plinth: '#d8a03a' }], [240, 0.6, { wall: '#fbe6b8' }], [2150, 0.6, {}], [2350, 0.6, { plinth: '#d8a03a', stork: true }]]);
        at(x, MID, G, 0.94, () => fortress(x, R));
        at(x, MID - 158, G + 10, 1.05, () => rooster(x));
        at(x, MID + 158, G + 10, 1.05, () => { x.scale(-1, 1); rooster(x); });
      },
    },
    { // Legrad: where the Mura runs into the Drava
      sky: ['#4a9cd4', '#9ad8e8', '#eef6dc'], fields: ['#6cb04a', '#4a944a', '#a8c85a', '#3a8a5a', '#8abc4a'], leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[50, 0.58, {}], [2350, 0.6, { wall: '#d8ecd0', plinth: '#3a8a6a' }]]);
        water(x, 230, 2090, G - 20, G + 60, R, ['#a4dcec', '#4a9cc8', '#2a6aa0']);
        at(x, MID - 110, G - 35, 1.25, () => M.ferry(x));
        at(x, MID + 95, G - 25, 1, () => M.boat(x)); at(x, 330, G - 27, 1, () => M.boat(x)); at(x, 2180, G - 27, 1, () => M.boat(x));
        for (const a of [262, 445, 1105, 1482, 2140, 2316]) M.willow(x, a, G + 12, 108, R);
      },
    },
    { // Virje: vineyards in the autumn
      sky: ['#6a9cd8', '#c8d4e4', '#fce0b0'], fields: FALL, leaves: M.AUTUMN,
      land(x, R) {
        homes(x, R, [[20, 0.6, { wall: '#fbe6b8', shutter: '#7a2a3a' }], [2370, 0.6, { shutter: '#7a2a3a', plinth: '#7a2a3a' }]]);
        for (const [from, to] of [[230, 455], [1090, 1230], [1370, 1500], [2125, 2350]]) for (let a = from; a < to; a += 29) M.vine(x, a, G + 12, 66 + R() * 10, R);
        at(x, MID - 46, G + 4, 1.18, () => klet(x, R));
      },
    },
    { // Molve: gas wells under the evening sky
      sky: ['#5a4a94', '#d8688a', '#fcc07a'], fields: ['#8a9a44', '#6a8a4a', '#c8a44a', '#5a7a4a', '#b08a44'], leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[40, 0.6, {}], [2350, 0.6, { plinth: '#d8742a' }]]);
        at(x, MID, G + 4, 0.95, () => derrick(x));
        for (const a of [MID - 158, MID - 96, 2180]) at(x, a, G + 6, 0.95, () => gasTank(x));
        for (const a of [MID + 128, 330]) at(x, a, G + 6, 1.1, () => pumpjack(x));
      },
      flame: [0, -84],
    },
    { // Drnje: the gravel lake of Šoderica
      sky: ['#7ab4d8', '#c8e0e8', '#fbeedc'], fields: ['#7ab05a', '#5a9a5a', '#b8c46a', '#4a8a6a', '#98b85a'], leaves: M.GREENS,
      land(x, R) {
        homes(x, R, [[20, 0.58, { wall: '#d4e4f0' }], [2370, 0.6, {}]]);
        water(x, 215, 2130, G - 26, G + 60, R, ['#d4eef0', '#6ab4c8', '#2f7a9a']);
        at(x, MID - 52, G + 8, 0.95, () => M.hut(x, 0, 0, R));
        at(x, MID + 95, G - 25, 1, () => M.boat(x)); at(x, 340, G - 27, 1, () => M.boat(x));
        for (const [a, w] of [[232, 80], [400, 60], [1085, 70], [1190, 40], [1440, 65], [2120, 60], [2290, 55]]) reeds(x, a, G + 16, w, R);
      },
    },
  ];

  function sky(x, { sky: cols, fields }, id) {
    const H = LAND_H, R = rng(300 + id);
    x.fillStyle = grad(x, 0, 30, 0, 150, ...cols); x.fillRect(0, 0, FAR_W, H);
    for (let i = 0; i < 90; i++) curve(x, `M${R() * FAR_W} ${R() * 130}q30 ${R() * 6 - 3} ${60 + R() * 70} 0`, 2.4, 'rgba(255,255,255,0.10)');
    glow(x, FAR_W * 0.36, 66, 90, 'rgba(255,246,190,0.75)', 'rgba(255,246,190,0)');
    M.woods(x, M.ridge(92, [[10, 120], [5, 47]], id), FAR_W, H, '#8ab4c8', '#7aa88a', 'rgba(50,80,110,0.7)', R);
    const f = M.ridge(118, [[13, 160], [6, 63]], id * 2);
    M.patchwork(x, f, FAR_W, H, fields, R, 9);
    for (let i = 0; i < 8; i++) { const a = 60 + i * 230 + R() * 90; M.cottage(x, a, f(a) + 8, 0.62); }
    M.chapel(x, 820, f(820) + 6, 0.6);
  }

  function land(x, village, id) {
    const R = rng(500 + id);
    x.translate(0, -LAND_TOP);
    const bank = M.ridge(G - 22, [[4, 90], [3, 41]], id);
    for (let a = 455; a < 2130; a += 38 + R() * 34) if (a < 1090 || a > 1490) M.poplar(x, a, G - 8, 74 + R() * 26, R);
    M.patchwork(x, bank, LAND_W, FENCE_Y + 10, village.fields.slice(0, 2).map(c => shade(c, 0.94)), R, 9);
    for (const a of [16, 212, 420, 1106, 1474, 2140, 2330, 2540]) {
      const s = 13 + R() * 6;
      M.crown(x, [[a - s, G - 8, s, s * 0.8], [a + s, G - 8, s, s * 0.8], [a, G - 8 - s * 0.7, s * 1.2, s]], 100, 3.8, R, village.leaves);
    }
    village.land(x, R);
    for (const [a, w] of STANDS) stand(x, a, w);
    x.fillStyle = grad(x, 0, G + 6, 0, FENCE_Y, 'rgba(20,50,20,0)', 'rgba(20,50,20,0.5)'); x.fillRect(0, G + 6, LAND_W, FENCE_Y - G);
  }

  // ---- the stands and the people ----

  const STANDS = [[470, 600], [1510, 600]], ROW = 18, ROWS = 4;
  const rowFoot = r => FENCE_Y - 6 - r * ROW;
  function stand(x, a, w) {
    solid(x, boxPath(a - 6, rowFoot(ROWS - 1) - 14, w + 12, FENCE_Y - rowFoot(ROWS - 1) + 14, 4), '#6a4028', 2.2, 3);
    for (let r = ROWS - 1; r >= 0; r--) {
      solid(x, boxPath(a - 9 - (ROWS - r) * 2, rowFoot(r) - 9, w + 18 + (ROWS - r) * 4, 8, 2), '#c08448', 1.8, 1.6);
      for (let q = a; q < a + w; q += 96) line(x, [[q, rowFoot(r) - 7], [q, rowFoot(r) - 3]], 1, 'rgba(60,30,12,0.7)');
    }
  }

  const FLAG_FRAMES = 6;
  function flag(x, team, i) {
    limb(x, [[6, 78], [6, 5]], [3, 2.6], '#e8c890', 1.2); solid(x, ovalPath(6, 4, 3.4, 3.4), '#ffce38', 1.2, 1);
    const wave = q => Math.sin(q / 11 - i / FLAG_FRAMES * TAU) * q * 0.075;
    const edge = (from, to) => { const list = []; for (let q = 0; q <= 48; q += 4) list.push([7 + q, from + wave(q)]); for (let q = 48; q >= 0; q -= 4) list.push([7 + q, to + wave(q)]); return polyPath(list); };
    const [a] = team.kit;
    solid(x, edge(9, 39), css(a), 1.8, 2);
    paint(x, edge(20, 28), css(accent(team.kit)), 0.9);
    x.save(); x.clip(edge(9, 39)); x.fillStyle = 'rgba(30,12,30,0.18)';
    for (let q = 0; q < 48; q += 4) if (Math.cos(q / 11 - i / FLAG_FRAMES * TAU) > 0.3) x.fillRect(7 + q, 0, 4.5, 60);
    x.restore();
  }
  function goose(x, i) {
    const s = Math.sin(i / 4 * TAU);
    limb(x, [[15, 23], [15 + s * 4, 31]], [2.4, 2], '#f0882a', 0.9); limb(x, [[19, 23], [19 - s * 4, 31]], [2.4, 2], '#f0882a', 0.9);
    solid(x, P('M3 14Q9 18 14 13Q25 11 26 18Q24 27 14 26Q5 24 3 14Z'), '#fffdf2', 1.5, 2, 0.16);
    limb(x, [[24, 17], [29, 11], [28 + s, 5]], [6, 4.4, 4], '#fffdf2', 1.3); solid(x, ovalPath(29 + s, 4.6, 3.8, 3.4), '#fffdf2', 1.2, 0.8);
    solid(x, P(`M${32 + s} 3L${39 + s} 6L${32 + s} 7.4Z`), '#f0882a', 1, 0.8); oval(x, 30 + s, 4, 0.9, 0.9, INK, 0);
    curve(x, 'M9 18Q15 23 21 18', 1.3, 'rgba(110,110,140,0.7)');
  }

  // ---- keeping the pictures ----

  let painted = null;                          // the village whose pictures are in the textures
  function build(scene, id) {
    const { register, strips, image, discard, canvas } = Brush, textures = scene.textures, team = TEAMS[id];
    if (!textures.exists('pitch0')) {
      strips(scene, 'pitch', LAND_W, LAND_BOTTOM - FENCE_Y, RES, pitch);
      for (let i = 0; i < 3; i++) image(scene, 'cloud' + i, 190, 74, x => M.cloud(x, 190, 74, 40 + i));
      Brush.sheet(scene, 'swallow', ['0', '1', '2', '3'], 34, 26, (x, _, i) => M.swallow(x, i));
      Brush.sheet(scene, 'goose', ['0', '1', '2', '3'], 42, 34, (x, _, i) => goose(x, i));
      image(scene, 'puff', 40, 40, x => glow(x, 20, 20, 19, 'rgba(255,250,240,0.85)', 'rgba(255,250,240,0)'));
      image(scene, 'flame', 40, 40, x => glow(x, 20, 20, 19, 'rgba(255,214,90,1)', 'rgba(240,80,30,0)'));
    }
    if (painted === id) return;
    if (painted !== null) for (const key of textures.getTextureKeys()) if (/^(land|fence|far)\d/.test(key)) discard(scene, key);
    painted = id;
    const [c, x] = canvas(FAR_W, LAND_H);
    sky(x, VILLAGES[id], id);
    register(scene, 'far0', c);
    strips(scene, 'land', LAND_W, LAND_H, RES, y => land(y, VILLAGES[id], id));
    strips(scene, 'fence', LAND_W, FENCE_H + 10, RES, y => fence(y, team));
  }

  // A ground on the screen. teams: the home side and the visitors, whose people fill the stands.
  class Ground {
    constructor(scene, teams) {
      const [home] = teams;
      this.scene = scene;
      build(scene, home.id);
      const lay = (key, y, depth) => { for (let i = 0; i * Brush.STRIP < LAND_W; i++) scene.add.image(LAND_X + i * Brush.STRIP, y, key + i).setOrigin(0).setScale(TS).setDepth(depth); };
      this.far = scene.add.image(0, LAND_TOP, 'far0').setOrigin(0).setScale(TS).setDepth(-1010);
      this.clouds = Array.from({ length: 7 }, (_, i) => ({ at: i * 410, speed: 5 + i % 3 * 3,
        pic: scene.add.image(0, LAND_TOP + 30 + i * 37 % 46, 'cloud' + i % 3).setScale(TS * (0.55 + i % 3 * 0.16)).setAlpha(0.95).setDepth(-1009) }));
      lay('land', LAND_TOP, -1005);
      lay('fence', FENCE_Y - FENCE_H, -900);
      lay('pitch', FENCE_Y, -1000);
      this.birds = Array.from({ length: 4 }, (_, i) => scene.add.image(0, 0, 'swallow').setScale(TS * 0.7).setDepth(-1004));
      this.geese = Array.from({ length: 4 }, (_, i) => ({ home: i < 2 ? LAND_X + 30 + i * 34 : PITCH_L + 66 + i * 34, pic: scene.add.image(0, 0, 'goose').setOrigin(0.5, 1).setScale(TS * 0.85) }));
      const { flame } = VILLAGES[home.id];
      if (flame) scene.add.particles(LAND_X + MID + flame[0], flame[1], 'flame', { speedY: { min: -46, max: -26 }, speedX: { min: -4, max: 14 }, scale: { start: TS * 0.8, end: TS * 0.15 }, lifespan: 800, frequency: 60, blendMode: 'ADD' }).setDepth(-1004);
      else for (const a of [75, 2392]) scene.add.particles(LAND_X + a + 112, -26, 'puff', { speedY: { min: -13, max: -8 }, speedX: { min: 3, max: 9 }, scale: { start: TS * 0.25, end: TS * 0.9 }, alpha: { start: 0.7, end: 0 }, lifespan: 4200, frequency: 700 }).setDepth(-1006);
      this.fly(teams);
      this.seat(teams);
      this.show(PITCH_L / 2, null, 0);
    }

    fly(teams) {
      this.flags = [];
      teams.forEach((team, i) => {
        const key = 'flag' + i, [[a, w], [b]] = STANDS;
        Brush.sheet(this.scene, key, Array.from({ length: FLAG_FRAMES }, (_, k) => String(k)), 64, 80, (x, _, k) => flag(x, team, k));
        for (const q of i ? [b + w / 2, b + w + 8] : [a - 14, a + w / 2, a + w + 8, b - 14]) this.flags.push(this.scene.add.image(LAND_X + q, rowFoot(ROWS - 1) - 8, key).setOrigin(0.08, 1).setScale(TS * 0.85).setDepth(-990));
      });
    }

    // home people everywhere, the visitors' in one half of the right stand
    seat(teams) {
      People.gather(this.scene, teams);
      const R = rng(teams[0].id * 8 + teams[1].id + 1), inStand = q => STANDS.some(([a, w]) => q > a + 6 && q < a + w - 6);
      this.fans = [];
      for (let r = ROWS - 1; r >= 0; r--) for (let q = 12 + (r % 2) * 11; q < LAND_W - 8; q += 20 + R() * 7) {
        const here = inStand(q);
        if (!here && (r > 1 || R() < (r ? 0.62 : 0.2))) continue;
        const away = q > STANDS[1][0] + 260 && q < STANDS[1][0] + 640, side = R() < 0.72 ? (away ? 1 : 0) : 2;
        const look = `${side} ${Math.floor(R() * People.FANS)} `, y = rowFoot(r) + 5 - R() * 4;
        this.fans.push({ look, y, side: side === 2 ? (away ? 1 : 0) : side, beat: R() * TAU, still: R(), pic: this.scene.add.image(LAND_X + q, y, 'fans', look + 'idle').setOrigin(0.5, 1).setScale(TS * (0.94 + R() * 0.12)).setDepth(-950 - r) });
      }
    }

    // middle: the world x in the middle of the screen; joy: the side celebrating, if any
    show(middle, joy, seconds, zoom = ZOOM) {
      const half = VIEW_W / 2 / zoom, left = middle - half;
      const along = (left - LAND_X) / (LAND_W - half * 2);
      this.far.x = left - along * (FAR_W - half * 2);
      for (const c of this.clouds) c.pic.x = this.far.x - 130 + (c.at + seconds * c.speed) % (FAR_W + 260);
      this.birds.forEach((b, i) => {
        const t = seconds * 0.1 + i * 0.06, a = t * TAU + i * 0.5;
        b.setPosition(PITCH_L / 2 + Math.sin(a) * 780, -58 + Math.sin(a * 3.1 + i) * 17).setFlipX(Math.cos(a) < 0).setFrame(String(Math.floor(seconds * 9 + i) % 4));
      });
      const passed = Math.min(0.1, Math.max(0, seconds - (this.seconds || seconds)));
      this.seconds = seconds;
      this.geese.forEach((g, i) => {
        const t = seconds * 0.22 + i * 1.9, walking = Math.sin(t * 1.7) > -0.2, y = -34 + i % 2 * 15;
        if (walking) g.t = (g.t || i) + passed * 0.24;
        g.pic.setPosition(g.home + Math.sin(g.t || i) * 24, project(y)).setDepth(y).setFlipX(Math.cos(g.t || i) < 0).setFrame(walking ? String(Math.floor(seconds * 6) % 4) : '0');
      });
      this.flags.forEach((f, i) => f.setFrame(String(Math.floor(seconds * 9 + i * 1.7) % FLAG_FRAMES)));
      for (const f of this.fans) {
        const { pic } = f;
        pic.visible = Math.abs(pic.x - middle) < half + 24;
        if (!pic.visible) continue;
        let frame = 'idle', lift = 0;
        if (joy === null) {
          const s = seconds * 0.35 + f.beat;
          lift = Math.max(0, Math.sin(s * 5)) * 1.5;
          if (Math.sin(s) > 0.75) frame = 'look';
          else if (f.still > 0.93 && Math.sin(s * 0.8) > 0) frame = Math.sin(s * 14) > 0 ? 'up' : 'wave';
        } else if (joy === f.side) {
          const s = seconds * 9 + f.beat;
          lift = Math.abs(Math.sin(s * 0.5)) * 9;
          frame = Math.sin(s) > 0 ? 'up' : 'wave';
        } else frame = 'sad';
        pic.y = f.y - lift;
        if (f.frame !== frame) pic.setFrame(f.look + frame);
        f.frame = frame;
      }
    }
  }

  return { Ground };
})();
