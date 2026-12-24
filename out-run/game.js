'use strict';

// Gruntovec Run: an OutRun-style pseudo-3D race. Dudek drives his horse cart across Podravina,
// with Regica beside him, trying to reach the big fair in Koprivnica before time runs out.
// The road renderer follows the classic segment-projection technique: the road is a list of
// short segments, each projected to the screen and drawn back to front with sprites on top.

const W = 1024, H = 768;
const STEP = 1 / 60;
const SEGMENT_LENGTH = 200;
const RUMBLE_LENGTH = 3;
const ROAD_WIDTH = 2000;
const LANES = 3;
const FIELD_OF_VIEW = 100;
const CAMERA_HEIGHT = 1000;
const DRAW_DISTANCE = 400;
const FOG_DENSITY = 2.5;
const CAMERA_DEPTH = 1 / Math.tan((FIELD_OF_VIEW / 2) * Math.PI / 180);
const PLAYER_Z = CAMERA_HEIGHT * CAMERA_DEPTH;
const MAX_SPEED = SEGMENT_LENGTH / STEP;
const ACCEL = MAX_SPEED / 5;
const BREAKING = -MAX_SPEED;
const DECEL = -MAX_SPEED / 5;
const OFF_ROAD_DECEL = -MAX_SPEED / 2;
const OFF_ROAD_LIMIT = MAX_SPEED / 4;
const CENTRIFUGAL = 0.36;
const SPRITE_SCALE = 0.3 / 80;
const SPRITE_PX = W / 2 * SPRITE_SCALE * ROAD_WIDTH; // screen units per world unit of width, at scale 1
const INK = Brush.INK, INK_HEX = parseInt(INK.slice(1), 16);
const TOP_KMH = 64;
const START_TIME = 34;

const HILLS_Y = 226;
const FIELDS_Y = 252;
// The dial keeps clear of the leaderboard button in the corner of the page.
const DIAL_X = W - 104, DIAL_Y = H - 172, ROUTE_X = 12, ROUTE_Y = H - 274;

const PLACES = ['Gruntovec', 'Hlebine', 'Molve', 'Đurđevac', 'Virje', 'Novigrad', 'Koprivnica'];
// Each stage is a little harder than the one before: less spare time at its checkpoint
// (a flat-out stage takes ~22 s, the last one ~24 s) and denser traffic.
const STAGES = [
  { theme: 'selo', length: 1300, extend: 0, traffic: 0.7, pano: 7, pano2: 5 },
  { theme: 'drava', length: 1300, extend: 25, traffic: 0.85 },
  { theme: 'pijesci', length: 1300, extend: 24, traffic: 1 },
  { theme: 'polja', length: 1300, extend: 23, traffic: 1.1, pano: 8 },
  { theme: 'selo', length: 1300, extend: 22, traffic: 1.2, pano: 8, pano2: 9 },
  { theme: 'polja', length: 1450, extend: 24, traffic: 1.3, pano: 1 },
];
const TRAFFIC = [
  { key: 'traktor', min: 0.18, max: 0.28 },
  { key: 'zaprega', min: 0.15, max: 0.25 },
  { key: 'bicikl', min: 0.1, max: 0.18 },
  { key: 'fico', min: 0.35, max: 0.5 },
  { key: 'fico2', min: 0.35, max: 0.5 },
];
const LINES = {
  crash: [['regica', 'Joj, Dudek! Pazi kam voziš!'], ['regica', 'Dudek, bu nas Bog kaznil!'], ['regica', 'Kola buš razbil, Dudek!'],
    ['regica', 'Polako, jajca se bu potrla!'], ['regica', 'Joj meni, zakaj sam se za tebe vudala!'],
    ['dudek', 'Regica, ne gnjavi!'], ['dudek', 'Kaj se je to tu stvorilo?!'], ['dudek', 'Hijo, konjič, hijo!']],
  offroad: [['regica', 'Dudek, to je njiva, ne cesta!'], ['regica', 'Kuruzu buš pogazil!'], ['dudek', 'Prečac, Regica, prečac!']],
  checkpoint: [['regica', 'Brže, Dudek, sajam čeka!'], ['dudek', 'Dijo! Još malo, Regica!'], ['regica', 'Bravo, Dudek! Samo tak dalje!']],
  hurry: [['regica', 'Dudek, brže! Sajam bu gotov!']],
  start: [['dudek', 'Regica, drži se! Dijo!']],
  finish: [['regica', 'Dudek, ti si moj junak!']],
  timeup: [['regica', 'Joj, Dudek... zakasnili smo.']],
};

const U = {
  increase(start, inc, max) { let r = start + inc; while (r >= max) r -= max; while (r < 0) r += max; return r; },
  limit: (v, a, b) => Math.max(a, Math.min(v, b)),
  interpolate: (a, b, p) => a + (b - a) * p,
  easeIn: (a, b, p) => a + (b - a) * Math.pow(p, 2),
  easeInOut: (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5),
  percentRemaining: (n, total) => (n % total) / total,
  overlap(x1, w1, x2, w2, percent = 1) {
    const half = percent / 2;
    return !((x1 + w1 * half) < (x2 - w2 * half) || (x1 - w1 * half) > (x2 + w2 * half));
  },
  fog: (d, density) => 1 / Math.pow(Math.E, d * d * density),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
};

function project(p, camX, camY, camZ) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = (p.world.y || 0) - camY;
  p.camera.z = (p.world.z || 0) - camZ;
  p.screen.scale = CAMERA_DEPTH / p.camera.z;
  const pixel = v => Math.round(v * RES) / RES;
  p.screen.x = pixel(W / 2 + p.screen.scale * p.camera.x * W / 2);
  p.screen.y = pixel(H / 2 - p.screen.scale * p.camera.y * H / 2);
  p.screen.w = pixel(p.screen.scale * ROAD_WIDTH * W / 2);
}

function mixColor(a, b, t) {
  const f = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
}

function quad(g, x1, y1, x2, y2, x3, y3, x4, y4, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillTriangle(x1, y1, x2, y2, x3, y3);
  g.fillTriangle(x1, y1, x3, y3, x4, y4);
}

// One strip of the world: fields, verge, the embroidered kerb, the road and what lies on it.
function drawSegment(g, seg, look, clock) {
  const { x: x1, y: y1, w: w1 } = seg.p1.screen, { x: x2, y: y2, w: w2 } = seg.p2.screen;
  const sand = seg.zone === 'sand', pair = sand ? look.sand : look.grass, odd = seg.band;
  // a band across the road between two distances from its middle, in half road widths
  const band = (a, b, color, alpha) => quad(g, x1 + w1 * a, y1, x1 + w1 * b, y1, x2 + w2 * b, y2, x2 + w2 * a, y2, color, alpha);
  const near = w1 > 26, close = w1 > 90;
  g.fillStyle(pair[odd], 1);
  g.fillRect(0, y2, W, y1 - y2 + 1);

  for (const side of [-1, 1]) {
    const f = side < 0 ? seg.fieldL : seg.fieldR;
    if (!f) continue;
    // far enough to run off the screen at any distance
    const edge = side < 0 ? 0 : W, from = x1 + w1 * f.off * side, from2 = x2 + w2 * f.off * side;
    if (side < 0 ? Math.max(from, from2) <= 0 : Math.min(from, from2) >= W) continue;
    const c = f.water ? mixColor(0x6cbcec, look.sky[1], 0.45) : look.crops[f.crop];
    quad(g, edge, y1, from, y1, from2, y2, edge, y2, f.water || !odd ? c : mixColor(c, INK_HEX, 0.07));
    if (near) {
      const m = f.off * side;
      if (f.water) {
        band(m, m + side * 0.16, 0xf4e4b0);
        if ((seg.index + Math.floor(clock * 3)) % 5 === 0) band(m + side * (0.7 + seg.index % 3), m + side * (1.7 + seg.index % 3), 0xffffff, 0.5);
      } else {
        for (let k = 1; k < 7; k++) band(m + side * k * 0.55, m + side * (k * 0.55 + 0.09), mixColor(c, INK_HEX, 0.28));
        if (seg.index === f.end) band(m, m + side * 8, mixColor(c, INK_HEX, 0.55));
      }
      band(m - side * 0.03, m, INK_HEX, 0.8);
    }
  }

  const road = seg.line ? 0xf8f0dc : odd ? 0x8c8494 : 0x938b9a;
  const r = 1 + 1 / 6;
  if (near) { band(-r - 0.16, -r, mixColor(pair[odd], 0xd8a868, 0.55)); band(r, r + 0.16, mixColor(pair[odd], 0xd8a868, 0.55)); }
  const kerb = odd ? 0xe0302a : 0xfff6e0;
  const asphalt = mixColor(road, look.tint, 0.12);
  band(-1, 1, asphalt);
  for (const s of [-1, 1]) { band(s, s * 1.022, INK_HEX); band(s * 1.022, s * r, kerb); band(s * r, s * (r + 0.022), INK_HEX); }
  if (close && !odd && seg.index % 3 === 1) { // a red stitch on every white stone of the kerb
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, wm = (w1 + w2) / 2;
    for (const s of [-1, 1]) { const c = xm + s * wm * (1 + r) / 2, d = wm * 0.045; quad(g, c - d, ym, c, y2, c + d, ym, c, y1, 0xe0302a); }
  }
  if (seg.line) { // chequers across the road under a gate
    const cells = 16;
    for (let k = seg.index % 2; k < cells; k += 2) band(-1 + k * 2 / cells, -1 + (k + 1) * 2 / cells, INK_HEX);
  } else {
    if (near) for (let lane = -1; lane <= 1; lane++) for (const s of [-1, 1]) { const m = lane * 2 / LANES + s * 0.13; band(m - 0.045, m + 0.045, mixColor(asphalt, 0x6c6478, 0.24)); } // worn by wheels
    if (close) for (const m of seg.marks) band(m.at - m.w, m.at + m.w, mixColor(asphalt, m.color, 0.55));
    if (!odd) for (const m of [-1 / LANES, 1 / LANES]) band(m - 0.021, m + 0.021, 0xfff6e0);
  }
  if (seg.fog < 0.995) { g.fillStyle(look.fog, 1 - seg.fog); g.fillRect(0, y2, W, y1 - y2 + 1); }
}

// ---------------------------------------------------------------- the road from Gruntovec to Koprivnica

class Track {
  constructor() {
    this.segments = [];
    this.stageEnds = [];
    this.cars = [];
    this.zone = 'green';
  }

  lastY() { return this.segments.length ? this.segments[this.segments.length - 1].p2.world.y : 0; }

  findSegment(z) { return this.segments[Math.floor(z / SEGMENT_LENGTH) % this.segments.length]; }

  addSegment(curve, y) {
    const n = this.segments.length;
    this.segments.push({
      index: n,
      p1: { world: { y: this.lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
      curve, sprites: [], cars: [], clip: 0, fog: 1, looped: false,
      zone: this.zone, band: Math.floor(n / RUMBLE_LENGTH) % 2, line: false, decor: [], fieldL: null, fieldR: null,
      marks: n * 7 % 5 ? [] : [{ at: Math.sin(n * 12.9) * 0.9, w: 0.012 + (n % 7) * 0.004, color: n % 3 ? 0x5a5266 : 0xb8b0bc }],
    });
  }

  addRoad(enter, hold, leave, curve, y) {
    const startY = this.lastY(), endY = startY + y * SEGMENT_LENGTH, total = enter + hold + leave;
    for (let n = 0; n < enter; n++) this.addSegment(U.easeIn(0, curve, n / enter), U.easeInOut(startY, endY, n / total));
    for (let n = 0; n < hold; n++) this.addSegment(curve, U.easeInOut(startY, endY, (enter + n) / total));
    for (let n = 0; n < leave; n++) this.addSegment(U.easeInOut(curve, 0, n / leave), U.easeInOut(startY, endY, (enter + hold + n) / total));
  }

  // Podravina is flat, so hills are gentle and always come back down: the backdrop never drifts.
  piece(rng) {
    const S = 25, M = 50, L = 100, hill = 10;
    const dir = rng() < 0.5 ? -1 : 1, r = rng();
    if (r < 0.18) this.addRoad(M, M, M, 0, 0);
    else if (r < 0.40) this.addRoad(M, M, M, dir * 4, 0);
    else if (r < 0.55) { this.addRoad(M, M, M, dir * 2, hill); this.addRoad(M, M, M, -dir * 4, -hill); }
    else if (r < 0.68) { for (let i = 0; i < 2; i++) { this.addRoad(S, S, S, 0, hill); this.addRoad(S, S, S, 0, -hill); } }
    else if (r < 0.76) this.addRoad(L, L, L, dir * 3, 0);
    else if (r < 0.88) { this.addRoad(M, S, M, dir * 5, 0); this.addRoad(M, S, M, -dir * 5, 0); }
    else this.addRoad(S, M, S, dir * 6, 0);
  }

  build(seed) {
    const rng = mulberry32(seed);
    this.addRoad(0, 60, 0, 0, 0);
    STAGES.forEach(st => {
      st.start = this.segments.length;
      this.zone = st.theme === 'pijesci' ? 'sand' : 'green';
      while (this.segments.length - st.start < st.length - 80) {
        // the sands of Đurđevac give way to green fields before the town
        if (st.theme === 'pijesci' && this.segments.length - st.start > st.length - 560) this.zone = 'green';
        this.piece(rng);
      }
      this.zone = 'green';
      this.addRoad(0, 80, 0, 0, 0);
      this.stageEnds.push(this.segments.length - 20);
    });
    this.finishIndex = this.stageEnds[this.stageEnds.length - 1];
    this.addRoad(0, 420, 0, 0, 0);
    this.length = this.segments.length * SEGMENT_LENGTH;
    for (const n of [12, ...this.stageEnds]) {
      for (const k of [n, n + 1]) this.segments[k].line = true;
    }
  }

  decorate(rng) {
    const segs = this.segments;
    const add = (n, key, offset, extra) => {
      n = Math.floor(n);
      if (n >= 0 && n < segs.length) segs[n].sprites.push(Object.assign({ source: SPR[key], offset }, extra || {}));
    };
    const pick = a => a[Math.floor(rng() * a.length)];
    const side = () => (rng() < 0.5 ? -1 : 1);
    const village = (from, to) => {
      for (let n = from; n < to; n += 10 + Math.floor(rng() * 6)) {
        add(n, pick(['kuca', 'kuca', 'kuca2']), -(1.3 + rng() * 0.3));
        if (rng() < 0.85) add(n + 5, pick(['kuca', 'kuca2']), 1.3 + rng() * 0.3);
        if (rng() < 0.3) add(n + 2, 'djeram', -(2.9 + rng()));
        if (rng() < 0.25) add(n + 7, 'guske', 1.15 + rng() * 0.1);
        if (rng() < 0.3) add(n + 3, 'topola', 3 + rng());
      }
    };
    const fields = (from, to, kinds, chance) => {
      for (let n = from; n < to; n += 3) if (rng() < chance) add(n, pick(kinds), side() * (1.25 + rng() * 2.8));
    };
    const avenue = (from, to, off) => { for (let n = from; n < to; n += 6) { add(n, 'topola', -off); add(n + 3, 'topola', off); } };
    const gate = { center: true, ghost: true };

    add(12, 'vrata_0', 0, gate);
    add(20, 'tabla_0', 1.2);
    STAGES.forEach((st, i) => {
      const s = st.start, e = this.stageEnds[i];
      add(e, 'vrata_' + (i + 1), 0, gate);
      add(e - 215, 'tabla_' + (i + 1), 1.2);
      if (st.theme === 'selo') {
        add(s + 10, 'pano_' + st.pano, -1.3);
        add(s + 160, 'crkva', -3.0);
        village(s + 30, s + 300);
        add(s + 320, 'raspelo', 1.2);
        add(s + 450, 'pano_0', 1.3);
        add(s + 820, 'pano_' + st.pano2, -1.3);
        avenue(s + 520, s + 680, 1.25);
        fields(s + 330, e - 220, ['kuruza', 'stog', 'stog', 'suncokret', 'krava', 'hrast', 'topola', 'djeram'], 0.55);
        village(e - 200, e - 30);
      } else if (st.theme === 'polja') {
        add(s + 30, 'pano_0', 1.3);
        add(s + 500, 'raspelo', -1.2);
        add(s + 640, 'pano_4', 1.3);
        add(s + 1000, 'pano_' + st.pano, -1.3);
        avenue(s + 200, s + 400, 1.2);
        avenue(s + 750, s + 900, 1.2);
        fields(s + 20, e - 220, ['kuruza', 'kuruza', 'suncokret', 'suncokret', 'stog'], 0.75);
        village(e - 200, e - 30);
      } else if (st.theme === 'drava') {
        add(s + 300, 'pano_2', -1.3);
        add(s + 700, 'pano_5', 1.3);
        fields(s + 20, e - 220, ['vrba', 'vrba', 'hrast', 'hrast', 'topola', 'krava', 'guske'], 0.7);
        village(e - 200, e - 30);
      } else {
        // the Đurđevac sands, then the town with its old fort and the Picok
        add(s + 40, 'pano_6', 1.3);
        add(s + 300, 'pano_0', -1.3);
        fields(s + 60, e - 560, ['dina', 'dina', 'bor', 'bor', 'bor'], 0.75);
        add(e - 560, 'pano_3', 1.3);
        add(e - 360, 'crkva', -3.0);
        village(e - 500, e - 130);
        add(e - 100, 'utvrda', -1.6);
        add(e - 70, 'picok', 1.25);
      }
    });
  }

  // What only the eye meets: crops in the fields, tufts on the verge, crowds at the gates. It has
  // a dice of its own and nothing the race depends on is touched, so none of it can be run into.
  dress(rng) {
    const segs = this.segments;
    const add = (n, key, offset) => { if (n >= 0 && n < segs.length) segs[n].decor.push({ source: SPR[key], offset, pick: Math.floor(rng() * 60) }); };
    const side = () => (rng() < 0.5 ? -1 : 1);
    for (const seg of segs) for (const sp of seg.sprites) sp.pick = Math.floor(rng() * 60);

    for (const key of ['fieldL', 'fieldR']) {
      let crop = 0;
      for (let n = 0; n < segs.length;) {
        const len = 24 + Math.floor(rng() * 50), off = 2.8 + rng() * 0.5;
        crop = (crop + 1 + Math.floor(rng() * 4)) % 5;
        const field = { crop, off, end: n + len - 1 };
        for (let k = n; k < Math.min(segs.length, n + len); k++) if (segs[k].zone === 'green') segs[k][key] = field;
        n += len;
      }
    }
    STAGES.forEach((st, i) => {
      const s = st.start, e = this.stageEnds[i];
      if (st.theme === 'drava') { // the river keeps the road company
        const river = { water: true, off: 4.6 };
        for (let n = s + 90; n < e - 230; n++) segs[n].fieldL = river;
        for (let n = s + 90; n < e - 230; n += 3) if (rng() < 0.6) add(n, 'trska', -4.1 - rng() * 0.5);
      }
      for (let n = s; n < e; n++) {
        const sand = segs[n].zone === 'sand';
        for (const q of [-1, 1]) if (rng() < (sand ? 0.3 : 0.62)) add(n, sand ? 'suha' : 'trava', q * (1.24 + rng() * rng() * 2.2));
      }
      for (let n = s + 40; n < e - 220; n += 30 + Math.floor(rng() * 50)) {
        if (segs[n].zone === 'sand') continue;
        const what = st.theme === 'drava' ? 'roda' : st.theme === 'pijesci' ? 'bundeve' : ['strasilo', 'roda', 'bundeve'][Math.floor(rng() * 3)];
        add(n, what, side() * (3.4 + rng() * 0.8));
      }
      add(e - 8, 'puk', -2.1); add(e - 5, 'puk', 2.1);
    });
    add(9, 'puk', -1.6); add(16, 'puk', 1.7);
    // the fair itself, beyond the last gate
    const f = this.finishIndex;
    for (let n = 6; n < 150; n += 9) for (const q of [-1, 1]) {
      add(f + n, 'stand', q * (1.5 + rng() * 0.3));
      add(f + n + 4, 'puk', q * (1.35 + rng() * 0.3));
      add(f + n + 2, 'stand', q * (3.2 + rng()));
    }
  }

  clearCars() {
    this.cars = [];
    for (const seg of this.segments) seg.cars = [];
  }

  resetCars(rng) {
    this.clearCars();
    // Spread evenly within each stage, one lane each, so traffic never starts as a wall across all
    // three lanes; later stages get a bigger share of the cars.
    const count = 210;
    const ranges = this.stageEnds.map((end, s) => [s === 0 ? 30 : this.stageEnds[s - 1], s === this.stageEnds.length - 1 ? end - 30 : end]);
    const weights = ranges.map(([a, b], s) => (b - a) * STAGES[s].traffic);
    const sum = weights.reduce((x, y) => x + y, 0);
    ranges.forEach(([a, b], s) => {
      const n = Math.round(count * weights[s] / sum), spacing = (b - a) / n;
      for (let i = 0; i < n; i++) this.addCar(rng, a + Math.floor(i * spacing + rng() * spacing * 0.5));
    });
  }

  addCar(rng, segIdx) {
    const type = TRAFFIC[Math.floor(rng() * TRAFFIC.length)];
    const car = {
      offset: [-0.66, 0, 0.66][Math.floor(rng() * 3)] + (rng() - 0.5) * 0.2,
      z: segIdx * SEGMENT_LENGTH,
      sprite: SPR[type.key],
      speed: MAX_SPEED * (type.min + rng() * (type.max - type.min)),
      percent: 0,
    };
    this.segments[segIdx].cars.push(car);
    this.cars.push(car);
  }
}

// ---------------------------------------------------------------- the game

class RaceScene extends Phaser.Scene {
  constructor() { super('race'); }

  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(RES);
    this.track = new Track();
    this.track.build(1975);
    this.track.decorate(mulberry32(2024));
    this.track.dress(mulberry32(77));

    this.skyG = this.add.graphics().setDepth(0);
    this.stars = this.picture(0, 0, 'zvijezde', 0.5).setOrigin(0);
    this.sunGlow = this.picture(0, 0, 'sjaj', 0.6).setAlpha(0.8);
    this.sunRays = this.picture(0, 0, 'zrake', 0.7).setScale(0.72 * TS);
    this.sun = this.picture(0, 0, 'sunce', 0.8).setScale(0.72 * TS);
    this.picture(0, 0, 'potezi', 0.9).setOrigin(0);
    const pair = (key, depth) => [0, 1].map(() => this.picture(0, 0, key, depth).setOrigin(0));
    this.clouds = pair('oblaci', 1);
    this.birds = [0, 1, 2, 3].map(i => this.picture(200 - i * 44, 0, 'lasta0', 1.5));
    this.lands = STAGES.map((st, i) => ({ hills: pair('brda' + i, 2 + i * 0.01), fields: pair('obzor' + i, 3 + i * 0.01) }));
    this.roadG = this.add.graphics().setDepth(5);
    this.pool = [];
    this.playerImg = this.add.image(W / 2, H, SPR.player0.tex[0][0]).setOrigin(0.5, 1);
    this.dust = Array.from({ length: 26 }, () => ({ life: 0, img: this.add.image(0, 0, 'prasina').setVisible(false) }));
    this.dustDue = 0;
    this.hudG = this.add.graphics().setDepth(900);
    this.view = 0; this.clock = 0; this.wind = 0; this.stage = 0;

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,Z,X,SPACE,ENTER,M,P');
    this.input.keyboard.on('keydown', () => Sound.init());

    this.position = 0; this.playerX = 0; this.playerY = 0; this.speed = 0;
    this.skyOffset = 0; this.hillOffset = 0; this.treeOffset = 0;
    this.acc = 0; this.steer = 0; this.clop = 0; this.lastClop = 0; this.horseFrame = 0;
    this.bubble = { t: 0, who: 'regica' };
    this.crashCd = 0; this.offroadCd = 0; this.msgTimer = 0;
    this.pDest = { x: W / 2, top: H - 250, w: 300, h: 250 };
    this.best = 0;
    try { this.best = Number(localStorage.getItem('gruntovec-run-best')) || 0; } catch (e) { /* storage blocked */ }

    this.createHud();
    this.createTitle();
    this.toTitle();
  }

  // ------------------------------------------------ UI

  text(x, y, s, size, color, ox = 0, oy = 0, extra = {}) {
    return this.add.text(x, y, s, Object.assign({
      fontFamily: FONT, fontSize: size + 'px', color, stroke: INK, strokeThickness: Math.max(3, size / 6), resolution: RES,
    }, extra)).setOrigin(ox, oy).setDepth(960);
  }

  picture(x, y, key, depth) { return this.add.image(x, y, key).setScale(TS).setDepth(depth); }

  createHud() {
    const plain = { strokeThickness: 0 };
    const bar = this.picture(0, 0, 'h_traka', 950).setOrigin(0);
    const dial = this.picture(DIAL_X, DIAL_Y, 'h_brzina', 890);
    const route = this.picture(ROUTE_X, ROUTE_Y, 'h_put', 890).setOrigin(0);
    this.txtScoreLbl = this.text(28, 31, 'BODOVI', 15, '#c8261e', 0, 0.5, plain);
    this.txtScore = this.text(252, 31, '0', 29, INK, 1, 0.5, plain);
    this.txtTime = this.text(512, 51, '0', 38, INK, 0.5, 0.5, plain);
    this.txtStageLbl = this.text(996, 20, 'DIONICA 1/6', 14, '#c8261e', 1, 0.5, plain);
    this.txtStage = this.text(996, 39, '', 20, INK, 1, 0.5, plain);
    this.txtSpeed = this.text(DIAL_X, DIAL_Y - 6, '0', 42, INK, 0.5, 0.5, plain);
    this.txtKmh = this.text(DIAL_X, DIAL_Y + 24, 'km/h', 15, '#c8261e', 0.5, 0.5, plain);
    this.txtMusic = this.text(ROUTE_X + 12, ROUTE_Y - 28, '♪ M', 18, '#fff6e0');
    this.routeLabels = PLACES.map(p => this.text(0, 0, p, 14, INK, 0, 0.5, plain));
    this.hudItems = [bar, dial, route, this.txtScoreLbl, this.txtScore, this.txtTime, this.txtStageLbl,
      this.txtStage, this.txtSpeed, this.txtKmh, this.txtMusic, ...this.routeLabels];

    this.msgBig = this.text(W / 2, 250, '', 70, '#ffd43a', 0.5, 0.5).setDepth(970);
    this.msgSmall = this.text(W / 2, 318, '', 28, '#fff8e4', 0.5, 0.5).setDepth(970);
    this.txtPause = this.text(W / 2, H / 2, 'PAUZA', 80, '#fff8e4', 0.5, 0.5).setDepth(990).setVisible(false);
    this.bubbleText = this.text(0, 0, '', 19, INK, 0, 0, { strokeThickness: 0, align: 'center', wordWrap: { width: 270 } })
      .setDepth(905).setVisible(false);
  }

  createTitle() {
    const c = this.add.container(0, 0).setDepth(980), plain = { strokeThickness: 0 };
    // GRUNTOVEC over RUN, letter by letter, each one jolting as if it rode on the cart
    Backdrop.LETTERS.forEach((ch, i) => {
      const top = i < 9, x = top ? W / 2 + (i - 4) * 80 : W / 2 + (i - 10) * 84, y = top ? 84 : 178;
      const l = this.picture(x, y, 'slovo' + i, 0).setScale((top ? 0.86 : 0.9) * TS).setAngle((i % 2 ? 1 : -1) * 4);
      this.tweens.add({ targets: l, y: y - 9, angle: (i % 2 ? -1 : 1) * 2, duration: 300, yoyo: true, repeat: -1, ease: 'Quad.Out', delay: i * 70, repeatDelay: 500 });
      c.add(l);
    });
    c.add(this.picture(W / 2, 258, 'h_natpis', 0));
    c.add(this.picture(180, 632, 'h_upute', 0));
    [['← →', 'upravljanje'], ['↑ / Z', 'dijo! (brže)'], ['↓ / X', 'koči'], ['M  ·  P', 'muzika · pauza']].forEach(([k, v], i) => {
      const y = 580 + i * 36;
      c.add([this.text(136, y, k, 19, '#c8261e', 1, 0.5, { stroke: '#c8261e', strokeThickness: 0.7 }), this.text(150, y, v, 18, INK, 0, 0.5, plain)]);
    });
    c.add(this.picture(848, 610, 'h_najbolji', 0));
    this.titleBest = this.text(848, 610, '', 20, INK, 0.5, 0.5, { strokeThickness: 0, align: 'center', wordWrap: { width: 240 } });
    const press = this.text(W / 2, 462, 'Pritisni SPACE ili ENTER', 34, '#fff8e4', 0.5, 0.5);
    this.tweens.add({ targets: press, alpha: 0.3, duration: 650, yoyo: true, repeat: -1 });
    c.add([this.titleBest, press]);
    this.titleC = c;
  }

  showMessage(big, small, duration) {
    this.msgBig.setText(big).setVisible(true).setScale(1);
    this.msgSmall.setText(small || '').setVisible(true);
    this.tweens.add({ targets: this.msgBig, scale: { from: 0.4, to: 1 }, duration: 260, ease: 'Back.Out' });
    this.msgTimer = duration;
  }

  say(kind) {
    const [who, text] = U.pick(LINES[kind]);
    this.bubble = { t: 2.4, who, text };
    this.bubbleText.setText(text);
  }

  // ------------------------------------------------ flow

  toTitle() {
    this.state = 'title';
    this.position = 0; this.playerX = 0; this.speed = MAX_SPEED * 0.3; this.stage = 0;
    this.track.clearCars();
    this.titleC.setVisible(true);
    this.titleBest.setText(this.best ? `Najbolji rezultat:\n${this.best}` : 'Stigni do sajma prije nego vreme istekne!');
    this.msgBig.setVisible(false); this.msgSmall.setVisible(false);
    this.bubble.t = 0;
    this.paused = false; this.txtPause.setVisible(false);
  }

  startRace() {
    Sound.init();
    this.track.resetCars(mulberry32((Math.random() * 1e9) | 0));
    this.position = 0; this.playerX = 0; this.speed = 0;
    this.timeLeft = START_TIME; this.score = 0; this.stage = 0;
    if (window.Leaderboard) Leaderboard.start('gruntovec-run');
    this.countdown = 3; this.lastCount = 4; this.lastBeep = 99; this.hurried = {};
    this.state = 'countdown'; this.stateTimer = 0;
    this.titleC.setVisible(false);
    this.say('start');
  }

  finishRace() {
    this.state = 'finish'; this.stateTimer = 0;
    const bonus = Math.ceil(this.timeLeft) * 1000;
    this.score = Math.floor(this.score) + bonus;
    this.showMessage('CILJ! KOPRIVNICA', `Stigli smo na sajam!  Bonus za vreme: ${bonus}`, 4);
    Sound.fanfare();
    this.say('finish');
    this.saveBest();
  }

  saveBest() {
    if (this.score <= this.best) return;
    this.best = Math.floor(this.score);
    try { localStorage.setItem('gruntovec-run-best', String(this.best)); } catch (e) { /* storage blocked */ }
  }

  handleKeys() {
    const k = this.keys, JD = Phaser.Input.Keyboard.JustDown;
    const go = JD(k.SPACE) | JD(k.ENTER);
    if (go && this.state === 'title') this.startRace();
    else if (go && this.state === 'over') this.toTitle();
    if (JD(k.M)) this.txtMusic.setText(Sound.toggleMusic() ? '♪ M' : '♪ M (ugašeno)');
    if (JD(k.P) && this.state !== 'title') { this.paused = !this.paused; this.txtPause.setVisible(this.paused); }
  }

  update(time, delta) {
    const dt = Math.min(0.1, delta / 1000);
    this.handleKeys();
    if (!this.paused) {
      this.acc += dt;
      while (this.acc >= STEP) { this.tick(STEP); this.acc -= STEP; }
    }
    this.renderWorld(this.paused ? 0 : dt);
    this.renderHud(this.paused ? 0 : dt);
  }

  // ------------------------------------------------ simulation

  tick(dt) {
    const T = this.track;
    const playerSegment = T.findSegment(this.position + PLAYER_Z);
    const playerW = SPR.player0.w * SPRITE_SCALE;
    const speedPercent = this.speed / MAX_SPEED;
    const dx = dt * 2 * speedPercent;
    const startPosition = this.position;
    const racing = this.state === 'race';

    this.updateCars(dt, playerSegment, playerW);
    this.position = U.increase(this.position, dt * this.speed, T.length);

    const k = this.keys;
    let left = false, right = false, faster = false, slower = false;
    if (racing) {
      left = k.LEFT.isDown || k.A.isDown;
      right = k.RIGHT.isDown || k.D.isDown;
      faster = k.UP.isDown || k.W.isDown || k.Z.isDown;
      slower = k.DOWN.isDown || k.S.isDown || k.X.isDown;
    } else if (this.state === 'title') {
      faster = this.speed < MAX_SPEED * 0.45;
    } else if (this.state === 'finish') {
      slower = true;
    }

    if (left) this.playerX -= dx;
    else if (right) this.playerX += dx;
    if (racing) this.playerX -= dx * speedPercent * playerSegment.curve * CENTRIFUGAL;
    else this.playerX += (0 - this.playerX) * Math.min(1, dt * 2);
    this.steer += ((left ? -1 : right ? 1 : 0) - this.steer) * 0.2;

    if (faster) this.speed += ACCEL * dt;
    else if (slower) this.speed += BREAKING * dt;
    else this.speed += DECEL * dt;

    if (racing) this.collide(dt, playerSegment, playerW);

    this.playerX = U.limit(this.playerX, -3, 3);
    this.speed = U.limit(this.speed, 0, MAX_SPEED);

    const moved = this.position - startPosition;
    if (moved > 0 && moved < 10000) {
      const turn = playerSegment.curve * moved / SEGMENT_LENGTH;
      this.skyOffset = U.increase(this.skyOffset, 0.001 * turn, 1);
      this.hillOffset = U.increase(this.hillOffset, 0.002 * turn, 1);
      this.treeOffset = U.increase(this.treeOffset, 0.003 * turn, 1);
    }

    if (this.speed > 60) {
      this.clop += dt * (1.5 + 7 * this.speed / MAX_SPEED);
      if (Math.floor(this.clop) !== this.lastClop) {
        this.lastClop = Math.floor(this.clop);
        this.horseFrame = this.lastClop % 2;
        Sound.clop(this.horseFrame);
      }
    }

    this.crashCd -= dt; this.offroadCd -= dt;
    this.playerSegIndex = playerSegment.index;
    this.logic(dt, playerSegment);
  }

  collide(dt, playerSegment, playerW) {
    const T = this.track;
    if (this.playerX < -1 || this.playerX > 1) {
      if (this.speed > OFF_ROAD_LIMIT) this.speed += OFF_ROAD_DECEL * dt;
      if (this.speed > OFF_ROAD_LIMIT * 0.8 && this.offroadCd <= 0 && this.bubble.t <= 0) { this.say('offroad'); this.offroadCd = 8; }
      for (const sp of playerSegment.sprites) {
        if (sp.ghost) continue;
        const spriteW = sp.source.w * SPRITE_SCALE;
        if (U.overlap(this.playerX, playerW, sp.offset + spriteW / 2 * (sp.offset > 0 ? 1 : -1), spriteW)) {
          this.speed = MAX_SPEED / 5;
          this.position = U.increase(playerSegment.p1.world.z, -PLAYER_Z, T.length);
          this.onCrash();
          break;
        }
      }
    }
    for (const car of playerSegment.cars) {
      const carW = car.sprite.w * SPRITE_SCALE;
      if (this.speed > car.speed && U.overlap(this.playerX, playerW, car.offset, carW, 0.8)) {
        this.speed = car.speed * (car.speed / this.speed);
        this.position = U.increase(car.z, -PLAYER_Z, T.length);
        this.onCrash();
        break;
      }
    }
  }

  onCrash() {
    if (this.crashCd > 0) return;
    this.crashCd = 1.2;
    Sound.crash();
    this.cameras.main.shake(180, 0.006);
    if (this.bubble.t <= 0.8) this.say('crash');
  }

  logic(dt, playerSegment) {
    const T = this.track;
    this.stateTimer = (this.stateTimer || 0) + dt;
    if (this.bubble.t > 0) this.bubble.t -= dt;

    if (this.state === 'title') {
      if (playerSegment.index > 1000) this.position = 0;
    } else if (this.state === 'countdown') {
      this.countdown -= dt;
      const c = Math.ceil(this.countdown);
      if (c !== this.lastCount && c > 0) { this.lastCount = c; this.showMessage(String(c), '', 0.9); Sound.beep(false); }
      if (this.countdown <= 0) {
        this.state = 'race';
        this.showMessage('DIJO!', 'Na sajam v Koprivnicu!', 1.4);
        Sound.whip(); Sound.beep(true);
      }
    } else if (this.state === 'race') {
      this.timeLeft -= dt;
      this.score += this.speed * dt / 20;
      if (this.timeLeft <= 5 && this.timeLeft > 0) {
        const s = Math.ceil(this.timeLeft);
        if (s !== this.lastBeep) { this.lastBeep = s; Sound.beep(false); }
      }
      if (this.timeLeft < 10 && !this.hurried[this.stage]) { this.hurried[this.stage] = true; this.say('hurry'); }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.state = 'timeup'; this.stateTimer = 0;
        Sound.timeUp();
        this.say('timeup');
        this.showMessage('VREME JE ISTEKLO!', 'Sajam bu bez Dudeka i Regice...', 3);
      } else if (playerSegment.index >= T.stageEnds[this.stage]) {
        this.stage++;
        if (this.stage === STAGES.length) this.finishRace();
        else {
          this.timeLeft += STAGES[this.stage].extend;
          this.showMessage('PRODULJENO VREME!', `${PLACES[this.stage].toUpperCase()}  +${STAGES[this.stage].extend} s`, 2.5);
          Sound.checkpoint();
          this.say('checkpoint');
        }
      }
    } else if (this.state === 'timeup' || this.state === 'finish') {
      if (this.speed <= 0 && this.stateTimer > 2.5) {
        const done = this.state === 'finish';
        this.saveBest();
        this.state = 'over';
        this.showMessage(done ? 'CILJ! KOPRIVNICA' : 'VREME JE ISTEKLO!',
          `Bodovi: ${Math.floor(this.score)}   •   SPACE za novu vožnju`, Infinity);
        if (window.Leaderboard) Leaderboard.gameOver({ game: 'gruntovec-run', score: Math.floor(this.score) });
      }
    }
  }

  updateCars(dt, playerSegment, playerW) {
    const T = this.track;
    for (const car of T.cars) {
      const oldSeg = T.findSegment(car.z);
      car.offset += this.carOffset(car, oldSeg, playerSegment, playerW);
      car.z = U.increase(car.z, dt * car.speed, T.length);
      car.percent = U.percentRemaining(car.z, SEGMENT_LENGTH);
      const newSeg = T.findSegment(car.z);
      if (oldSeg !== newSeg) {
        oldSeg.cars.splice(oldSeg.cars.indexOf(car), 1);
        newSeg.cars.push(car);
      }
    }
  }

  // Slower traffic steers around the player and each other when it is about to run into them.
  carOffset(car, carSegment, playerSegment, playerW) {
    const segs = this.track.segments, lookahead = 20, carW = car.sprite.w * SPRITE_SCALE;
    if (carSegment.index - playerSegment.index > DRAW_DISTANCE) return 0;
    for (let i = 1; i < lookahead; i++) {
      const seg = segs[(carSegment.index + i) % segs.length];
      if (seg === playerSegment && car.speed > this.speed && U.overlap(this.playerX, playerW, car.offset, carW, 1.2)) {
        const dir = this.playerX > 0.5 ? -1 : this.playerX < -0.5 ? 1 : (car.offset > this.playerX ? 1 : -1);
        return dir * 1 / i * (car.speed - this.speed) / MAX_SPEED;
      }
      for (const other of seg.cars) {
        const otherW = other.sprite.w * SPRITE_SCALE;
        if (car.speed > other.speed && U.overlap(car.offset, carW, other.offset, otherW, 1.2)) {
          const dir = other.offset > 0.5 ? -1 : other.offset < -0.5 ? 1 : (car.offset > other.offset ? 1 : -1);
          return dir * 1 / i * (car.speed - other.speed) / MAX_SPEED;
        }
      }
    }
    if (car.offset < -0.9) return 0.1;
    if (car.offset > 0.9) return -0.1;
    return 0;
  }

  // ------------------------------------------------ rendering

  // sprite is an entry of SPR; pic says which of its pictures to show. Only the look depends on
  // it: the collisions go by the entry's width.
  drawSprite(idx, sprite, pic, scale, destX, destY, offX, clipY, flip, tint, alpha) {
    const destW = sprite.w * scale * SPRITE_PX, destH = sprite.h * scale * SPRITE_PX;
    destX += destW * offX; destY -= destH;
    const clipH = clipY ? Math.max(0, destY + destH - clipY) : 0;
    if (clipH >= destH || destW < 0.5 || destX > W || destX + destW < 0 || destY > H) return false;
    if (idx >= this.pool.length) this.pool.push(this.add.image(-999, -999, 'prasina').setOrigin(0).setDepth(10 + idx * 0.01));
    const levels = sprite.tex[pic];
    const key = levels[U.limit(Math.floor(Math.log2(sprite.width / (destW * RES))), 0, levels.length - 1)];
    const img = this.pool[idx];
    if (img.texture.key !== key) img.setTexture(key);
    img.setFlipX(flip);
    if (clipH > 0) img.setCrop(0, 0, img.width, img.height * (1 - clipH / destH));
    else if (img.isCropped) img.setCrop();
    img.setPosition(destX, destY).setDisplaySize(destW, destH).setTint(tint).setAlpha(alpha).setVisible(true);
    return true;
  }

  // The light changes at the checkpoints: view glides from one stage's look to the next.
  updateLook(dt) {
    const target = Math.min(this.stage, STAGES.length - 1);
    if (this.view > target || this.state === 'title') this.view = target;
    else this.view = Math.min(target, this.view + dt / 3);
    const i = Math.floor(this.view), t = this.view - i;
    const a = Backdrop.LOOKS[i], b = Backdrop.LOOKS[Math.min(i + 1, STAGES.length - 1)];
    const mix = (p, q) => mixColor(p, q, t), all = k => a[k].map((c, n) => mix(c, b[k][n]));
    const num = (p, q) => U.interpolate(p, q, t);
    this.look = {
      sky: all('sky'), grass: all('grass'), sand: all('sand'), crops: all('crops'),
      fog: mix(a.fog, b.fog), tint: mix(a.tint, b.tint), cloud: mix(a.cloud, b.cloud), sunTint: mix(a.sunTint, b.sunTint),
      sun: a.sun.map((v, n) => num(v, b.sun[n])), near: i, far: Math.min(i + 1, STAGES.length - 1), blend: t,
      dusk: num(a.dusk || 0, b.dusk || 0),
    };
  }

  renderSky(dt) {
    const L = this.look, g = this.skyG;
    g.clear();
    // without WebGL there are no gradients, and the plain colour set before each one is what shows
    [[0, 240], [240, 150]].forEach(([y, h], i) => {
      const top = L.sky[i], low = L.sky[i + 1];
      g.fillStyle(mixColor(top, low, 0.5), 1).fillGradientStyle(top, top, low, low, 1).fillRect(0, y, W, h);
    });
    g.fillStyle(L.fog, 1); g.fillRect(0, 390, W, H);
    this.sunRays.rotation += dt * 0.05;
    for (const o of [this.sunGlow, this.sunRays, this.sun]) o.setPosition(L.sun[0], L.sun[1]).setTint(L.sunTint);
    this.stars.setAlpha(L.dusk);
    this.wind = (this.wind + dt * 5) % Backdrop.LOOP;

    const strip = (pair, offset, y, tint, alpha) => {
      const x = -Math.round((((offset % 1) + 1) % 1) * Backdrop.LOOP * RES) / RES;
      pair.forEach((img, n) => img.setPosition(x + n * Backdrop.LOOP, y).setTint(tint).setAlpha(alpha).setVisible(alpha > 0));
    };
    strip(this.clouds, this.skyOffset + this.wind / Backdrop.LOOP, 74, L.cloud, 1);
    const py = U.limit(this.playerY, -10000, 10000);
    this.lands.forEach((land, i) => {
      // the coming look fades in over the old one, which stays solid behind it
      const alpha = i === L.near ? 1 : i === L.far ? L.blend : 0;
      strip(land.hills, this.hillOffset, HILLS_Y + py * 0.0025, 0xffffff, alpha);
      strip(land.fields, this.treeOffset, FIELDS_Y + py * 0.004, 0xffffff, alpha);
    });
    this.birds.forEach((b, i) => {
      b.x += dt * 34;
      if (b.x > W + 60) b.x = -60 - i * 26;
      b.setY(150 + i * 17 + Math.sin(this.clock * 1.3 + i) * 12).setTexture('lasta' + Math.floor(this.clock * 9 + i * 2) % 4).setAlpha(1 - L.dusk);
    });
  }

  renderWorld(dt = 0) {
    const T = this.track, segs = T.segments, n = segs.length;
    const baseSegment = T.findSegment(this.position);
    const basePercent = U.percentRemaining(this.position, SEGMENT_LENGTH);
    const playerSegment = T.findSegment(this.position + PLAYER_Z);
    const playerPercent = U.percentRemaining(this.position + PLAYER_Z, SEGMENT_LENGTH);
    const playerY = U.interpolate(playerSegment.p1.world.y, playerSegment.p2.world.y, playerPercent);
    this.playerY = playerY;
    this.clock += dt;
    this.updateLook(dt);
    this.renderSky(dt);
    const look = this.look;

    const g = this.roadG;
    g.clear();
    // Project near to far to find what is visible, then paint far to near so each nearer
    // strip covers the one behind it and no grass shows through between road strips.
    const visible = [];
    let maxy = H, x = 0, dx = -(baseSegment.curve * basePercent);
    for (let i = 0; i < DRAW_DISTANCE; i++) {
      const seg = segs[(baseSegment.index + i) % n];
      seg.looped = seg.index < baseSegment.index;
      seg.fog = U.fog(i / DRAW_DISTANCE, FOG_DENSITY);
      seg.clip = maxy;
      const camX = this.playerX * ROAD_WIDTH, camZ = this.position - (seg.looped ? T.length : 0);
      project(seg.p1, camX - x, playerY + CAMERA_HEIGHT, camZ);
      project(seg.p2, camX - x - dx, playerY + CAMERA_HEIGHT, camZ);
      x += dx; dx += seg.curve;
      if (seg.p1.camera.z <= CAMERA_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
      visible.push(seg);
      maxy = seg.p2.screen.y;
    }
    for (let i = visible.length - 1; i >= 0; i--) drawSegment(g, visible[i], look, this.clock);

    let used = 0;
    for (let i = DRAW_DISTANCE - 1; i > 0; i--) {
      const seg = segs[(baseSegment.index + i) % n];
      // things at the edge of sight come out of the haze instead of popping up
      const alpha = U.limit((DRAW_DISTANCE - i) / 90, 0, 1);
      for (const car of seg.cars) {
        const scale = U.interpolate(seg.p1.screen.scale, seg.p2.screen.scale, car.percent);
        const sx = U.interpolate(seg.p1.screen.x, seg.p2.screen.x, car.percent) + scale * car.offset * ROAD_WIDTH * W / 2;
        const sy = U.interpolate(seg.p1.screen.y, seg.p2.screen.y, car.percent);
        const pic = Math.floor(car.z / 150) % car.sprite.frames;
        if (this.drawSprite(used, car.sprite, pic, scale, sx, sy, -0.5, seg.clip, false, look.tint, alpha)) used++;
      }
      const roadside = sp => {
        const s = sp.source, far = DRAW_DISTANCE * s.sight;
        if (i >= far) return;
        const scale = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + scale * sp.offset * ROAD_WIDTH * W / 2;
        const offX = sp.center ? -0.5 : (sp.offset < 0 ? -1 : 0);
        const pic = (s.variants ? sp.pick : Math.floor(this.clock * s.fps + sp.pick)) % s.frames;
        if (this.drawSprite(used, s, pic, scale, sx, seg.p1.screen.y, offX, seg.clip, s.mirror && sp.offset > 0, look.tint, U.limit((far - i) / (far * 0.225), 0, 1))) used++;
      };
      seg.sprites.forEach(roadside);
      seg.decor.forEach(roadside);
      if (seg === playerSegment) this.renderPlayer(dt, seg, playerPercent, 10 + used * 0.01 - 0.005);
    }
    for (let i = used; i < this.pool.length; i++) {
      if (!this.pool[i].visible) break;
      this.pool[i].setVisible(false);
    }
  }

  renderPlayer(dt, seg, playerPercent, depth) {
    const sprite = SPR.player0, scale = CAMERA_DEPTH / PLAYER_Z;
    const destY = H / 2 - scale * U.interpolate(seg.p1.camera.y, seg.p2.camera.y, playerPercent) * H / 2;
    const dw = sprite.w * scale * SPRITE_PX, dh = sprite.h * scale * SPRITE_PX;
    const rough = this.playerX < -1 || this.playerX > 1, pace = this.speed / MAX_SPEED;
    const bounce = (rough ? 4 : 1.2) * Math.random() * pace * (Math.random() < 0.5 ? -1 : 1);
    this.playerImg.setTexture(sprite.tex[Vehicles.cartFrame(this.speed > 60 ? this.clop : 0, this.steer)][0])
      .setDisplaySize(dw, dh).setPosition(W / 2, destY + bounce).setTint(mixColor(this.look.tint, 0xffffff, 0.4))
      .setRotation(this.steer * 0.045 * Math.min(1, this.speed / (MAX_SPEED * 0.2))).setDepth(depth);
    this.pDest = { x: W / 2, top: destY - dh, w: dw, h: dh };

    // dust from the wheels, thick on grass and sand
    this.dustDue -= dt * pace * (rough ? 46 : 11);
    for (const p of this.dust) {
      if (p.life <= 0) {
        if (this.dustDue > 0 || pace < 0.1) { p.img.setVisible(false); continue; }
        this.dustDue += 1;
        p.life = 1;
        p.x = W / 2 + (Math.random() < 0.5 ? -1 : 1) * dw * (0.4 + Math.random() * 0.08); p.y = destY - 8;
        p.vx = (p.x < W / 2 ? -1 : 1) * (20 + Math.random() * 60) - this.steer * 90; p.size = (rough ? 1.1 : 0.6) * (0.7 + Math.random() * 0.6);
        p.img.setTint(rough && seg.zone === 'green' ? mixColor(this.look.grass[1], 0xffffff, 0.35) : mixColor(0xe8d4a8, this.look.fog, 0.4));
      }
      p.life -= dt * 2.2; p.x += p.vx * dt; p.y += dt * (40 + 130 * pace);
      p.img.setVisible(p.life > 0).setPosition(p.x, p.y - (1 - p.life) * 34).setScale(p.size * (0.5 + (1 - p.life) * 1.3) * TS)
        .setAlpha(Math.max(0, p.life) * 0.7).setDepth(depth + 0.001);
    }
  }

  renderHud(dt) {
    const g = this.hudG;
    g.clear();
    const ui = this.state !== 'title';
    this.hudItems.forEach(o => o.setVisible(ui));
    if (this.msgTimer > 0) {
      this.msgTimer -= dt;
      if (this.msgTimer <= 0) { this.msgBig.setVisible(false); this.msgSmall.setVisible(false); }
    }

    if (ui) {
      this.txtScore.setText(String(Math.floor(this.score)));
      const t = Math.max(0, Math.ceil(this.timeLeft)), hurry = t <= 10 && this.state === 'race';
      const color = hurry ? '#e0261e' : INK;
      if (this.txtTime.style.color !== color) this.txtTime.setColor(color); // it paints the text again even when nothing changes
      this.txtTime.setText(String(t)).setScale(hurry ? 1 + 0.16 * Math.abs(Math.sin(this.timeLeft * Math.PI)) : 1);
      const s = Math.min(this.stage, STAGES.length - 1);
      this.txtStageLbl.setText(`DIONICA ${s + 1}/${STAGES.length}`);
      this.txtStage.setText(`${PLACES[s]} → ${PLACES[s + 1]}`);
      this.txtSpeed.setText(String(Math.round(this.speed / MAX_SPEED * TOP_KMH)));

      // the horseshoe fills up with the speed
      const { r, from, to } = Backdrop.DIAL, bars = 18, lit = Math.round(this.speed / MAX_SPEED * bars);
      for (let i = 0; i < bars; i++) {
        const a = from + (i + 0.5) / bars * (to - from), c = Math.cos(a), q = Math.sin(a), w = 4.4;
        const at = (d, o) => [DIAL_X + c * d - q * o, DIAL_Y + q * d + c * o];
        const [p1, p2, p3, p4] = [at(r - 8, -w), at(r + 8, -w), at(r + 8, w), at(r - 8, w)];
        quad(g, ...p1, ...p2, ...p3, ...p4, i >= lit ? 0x4a4458 : i < 8 ? 0x5cc84a : i < 14 ? 0xffc83a : 0xf0382e);
      }

      // the way to Koprivnica, bottom to top
      const T = this.track, y = f => ROUTE_Y + 226 - f * 186, x = ROUTE_X + 34;
      const at = U.limit((this.playerSegIndex || 0) / T.finishIndex, 0, 1);
      g.lineStyle(8, INK_HEX, 1); g.lineBetween(x, y(0), x, y(1));
      g.lineStyle(4, 0xe8c890, 1); g.lineBetween(x, y(0), x, y(1));
      g.lineStyle(4, 0xe0302a, 1); g.lineBetween(x, y(0), x, y(at));
      PLACES.forEach((p, i) => {
        const f = i === 0 ? 0 : T.stageEnds[i - 1] / T.finishIndex;
        g.fillStyle(INK_HEX, 1); g.fillCircle(x, y(f), 7.5);
        g.fillStyle(i <= this.stage ? 0xe0302a : 0xfffaf0, 1); g.fillCircle(x, y(f), 5);
        this.routeLabels[i].setPosition(x + 18, y(f));
      });
      g.fillStyle(INK_HEX, 1); g.fillTriangle(x - 24, y(at) - 11, x - 24, y(at) + 11, x - 5, y(at));
      g.fillStyle(0xffd23f, 1); g.fillTriangle(x - 21, y(at) - 6.5, x - 21, y(at) + 6.5, x - 10, y(at));
    }

    const b = this.bubble;
    this.bubbleText.setVisible(b.t > 0);
    if (b.t > 0) {
      const p = this.pDest;
      const hx = p.x + (b.who === 'regica' ? 0.26 : -0.26) * p.w, hy = p.top + p.h * 0.28;
      const bw = this.bubbleText.width + 30, bh = this.bubbleText.height + 20;
      const bx = U.limit(hx - bw / 2 + (b.who === 'regica' ? 70 : -70), 10, W - bw - 10), by = hy - bh - 40;
      const border = b.who === 'regica' ? 0xc62a32 : 0x2f62b8;
      const tx = U.limit(hx, bx + 24, bx + bw - 24);
      g.fillStyle(INK_HEX, 1); g.fillRoundedRect(bx - 5, by - 5, bw + 10, bh + 10, 19); g.fillTriangle(tx - 17, by + bh, tx + 17, by + bh, hx, hy + 4);
      g.fillStyle(border, 1); g.fillRoundedRect(bx - 2.5, by - 2.5, bw + 5, bh + 5, 17);
      g.fillStyle(0xfffaf0, 1); g.fillRoundedRect(bx, by, bw, bh, 15); g.fillTriangle(tx - 12, by + bh - 1, tx + 12, by + bh - 1, hx, hy - 6);
      this.bubbleText.setPosition(bx + 15, by + 10);
    }
  }
}

// Waits for the lettering to load, then paints every picture.
class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  create() {
    this.cameras.main.setOrigin(0, 0).setZoom(RES);
    this.add.text(W / 2, H / 2, 'Prežem konja…', { fontFamily: 'Georgia, serif', fontSize: '30px', color: '#f4e8c8', resolution: RES }).setOrigin(0.5);
    const go = () => this.time.delayedCall(30, () => {
      Vehicles.build(this); Roadside.build(this); Backdrop.build(this);
      this.scene.start('race');
    });
    const font = document.fonts ? document.fonts.load('40px "Titan One"', 'AZaz09ČĆŽŠĐčćžšđ') : Promise.resolve();
    Promise.race([font, new Promise(r => setTimeout(r, 2500))]).then(go, go);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: W * RES,
  height: H * RES,
  parent: 'game',
  backgroundColor: '#1a120b',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, RaceScene],
});
