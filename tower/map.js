'use strict';

// Map generation (a winding cart track from the left edge to Dudek's house on the right, plus an optional
// second track coming down the hill). A saved game keeps only the seed of its map, so the same seed
// must always give the same map. scenery.js paints it.

const tkey = (x, y) => x + ',' + y;

function tilesBetween(a, b) {
  const out = [];
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
  let x = a[0], y = a[1];
  while (x !== b[0] || y !== b[1]) { x += dx; y += dy; out.push([x, y]); }
  return out;
}

function compress(tiles) {
  const out = [tiles[0]];
  for (let i = 1; i < tiles.length - 1; i++) {
    const p = tiles[i - 1], q = tiles[i], r = tiles[i + 1];
    if ((q[0] - p[0]) !== (r[0] - q[0]) || (q[1] - p[1]) !== (r[1] - q[1])) out.push(q);
  }
  out.push(tiles[tiles.length - 1]);
  return out.map(([x, y]) => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 }));
}

function makeRoute(points) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, start: total });
    total += len;
  }
  return { points, segs, total };
}

function routePos(route, d, out) {
  const segs = route.segs;
  let s = segs[segs.length - 1];
  for (let i = 0; i < segs.length; i++) if (d < segs[i].start + segs[i].len) { s = segs[i]; break; }
  const t = Math.min(1, Math.max(0, (d - s.start) / s.len));
  out.x = s.a.x + (s.b.x - s.a.x) * t;
  out.y = s.a.y + (s.b.y - s.a.y) * t;
  out.dx = s.b.x - s.a.x;
  return out;
}

function genTrack(W, H, rnd) {
  let y = 2 + Math.floor(rnd() * (H - 4));
  const corners = [[-1, y]], bands = [];
  let x = 0;
  for (;;) {
    const nx = x + 3 + Math.floor(rnd() * 3);
    if (nx > W - 4) break;
    corners.push([nx, y]); bands.push(nx);
    const minD = Math.max(3, Math.floor(H * 0.45));
    const up = y - 1, down = H - 2 - y;
    let ny;
    if (down >= minD && (up < minD || rnd() < 0.5)) ny = y + minD + Math.floor(rnd() * (down - minD + 1));
    else if (up >= minD) ny = y - minD - Math.floor(rnd() * (up - minD + 1));
    else ny = down > up ? H - 2 : 1;
    corners.push([nx, ny]);
    y = ny; x = nx;
  }
  corners.push([W - 1, y]);
  const tiles = [];
  for (let i = 0; i < corners.length - 1; i++) {
    for (const t of tilesBetween(corners[i], corners[i + 1])) if (t[0] >= 0) tiles.push(t);
  }
  return { tiles, bands, start: corners[0] };
}

function generateMap(sizeKey, seed) {
  const size = SIZES[sizeKey];
  const W = size.w, H = size.h;
  const rnd = mulberry32(seed);
  let track, side = null;
  for (let attempt = 0; attempt < 300; attempt++) {
    track = genTrack(W, H, rnd);
    if (!size.spawn2From) break;
    const set = new Map(track.tiles.map((t, i) => [tkey(t[0], t[1]), i]));
    const cands = [];
    for (let cx = 3; cx <= W - 6; cx++) {
      if (track.bands.some(b => Math.abs(b - cx) < 2)) continue;
      for (const dir of [1, -1]) {
        let yy = dir === 1 ? 0 : H - 1, len = 0;
        while (yy >= 0 && yy < H && !set.has(tkey(cx, yy))) { yy += dir; len++; }
        const merge = set.get(tkey(cx, yy));
        // merging around the middle keeps both tracks worth defending
        if (yy >= 0 && yy < H && len >= 4 && merge > track.tiles.length * 0.3 && merge < track.tiles.length * 0.65) cands.push({ cx, dir, len, merge });
      }
    }
    if (cands.length) { side = cands[Math.floor(rnd() * cands.length)]; break; }
  }

  const pathSet = new Set(track.tiles.map(t => tkey(t[0], t[1])));
  const goal = track.tiles[track.tiles.length - 1];
  const routes = [makeRoute(compress([track.start, ...track.tiles]))];
  const gates = [{ tx: track.start[0] + 1, ty: track.start[1], dir: 'w' }];
  let side2 = null;
  if (side) {
    const tiles2 = [];
    for (let i = 0; i < side.len; i++) tiles2.push([side.cx, side.dir === 1 ? i : H - 1 - i]);
    const start2 = [side.cx, side.dir === 1 ? -1 : H];
    tiles2.forEach(t => pathSet.add(tkey(t[0], t[1])));
    routes.push(makeRoute(compress([start2, ...tiles2, ...track.tiles.slice(side.merge)])));
    gates.push({ tx: side.cx, ty: side.dir === 1 ? 0 : H - 1, dir: side.dir === 1 ? 'n' : 's' });
    side2 = tiles2;
  }

  const blocked = new Set(pathSet);
  const occupy = (x, y) => blocked.add(tkey(x, y));
  for (let dy = -1; dy <= 1; dy++) occupy(goal[0], goal[1] + dy);
  occupy(goal[0] - 1, goal[1] - 1);
  const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !blocked.has(tkey(x, y));
  const nearPath = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .some(([a, b]) => pathSet.has(tkey(x + a, y + b)));

  // gate signposts sit beside where each track enters
  const signs = [];
  gates.forEach((g, i) => {
    const cand = g.dir === 'w' ? [[0, g.ty - 1], [0, g.ty + 1]] : [[g.tx + 1, g.ty], [g.tx - 1, g.ty]];
    const spot = cand.find(([x, y]) => free(x, y));
    if (spot) { occupy(spot[0], spot[1]); signs.push({ tx: spot[0], ty: spot[1], text: i === 0 ? 'ZAGREB' : 'KOPRIVNICA' }); }
  });

  const decor = [];
  const drnd = mulberry32(seed ^ 0x5bd1e995);
  const place = (kind, x, y, w = 1, h = 1) => {
    for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) occupy(x + a, y + b);
    decor.push({ kind, tx: x, ty: y, w, h, v: drnd() });
  };

  // the village: houses and the church close to Dudek's house
  let houses = 0, church = false;
  for (let tries = 0; tries < 400 && houses < 3 + Math.floor(W / 10); tries++) {
    const x = goal[0] - 1 - Math.floor(drnd() * Math.min(7, W / 3));
    const y = goal[1] - 4 + Math.floor(drnd() * 9);
    if (!free(x, y) || nearPath(x, y) && drnd() < 0.8) continue;
    if (!church && free(x, y - 1)) { place('church', x, y); occupy(x, y - 1); church = true; continue; }
    place('house', x, y); houses++;
  }
  for (let tries = 0; tries < 200 && houses < 4 + Math.floor(W * H / 120); tries++) {
    const x = Math.floor(drnd() * W), y = Math.floor(drnd() * H);
    if (free(x, y) && !nearPath(x, y)) { place('house', x, y); houses++; }
  }
  if (W >= 30) {
    for (let tries = 0; tries < 200; tries++) {
      const x = 1 + Math.floor(drnd() * (W - 3)), y = 1 + Math.floor(drnd() * (H - 3));
      if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => free(x + a, y + b) && !nearPath(x + a, y + b))) {
        place('pond', x, y, 2, 2); break;
      }
    }
  }
  const fields = [];
  for (let tries = 0; tries < W * H / 60; tries++) {
    const fw = 2 + Math.floor(drnd() * 4), fh = 2 + Math.floor(drnd() * 3);
    const x = Math.floor(drnd() * (W - fw)), y = Math.floor(drnd() * (H - fh));
    let ok = true;
    for (let a = -1; a <= fw && ok; a++) for (let b = -1; b <= fh && ok; b++) if (pathSet.has(tkey(x + a, y + b))) ok = false;
    if (ok) fields.push({ x, y, w: fw, h: fh, v: drnd() });
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!free(x, y)) continue;
    const near = nearPath(x, y);
    const r = drnd();
    if (r < (near ? 0.025 : 0.085)) place(drnd() < 0.3 ? 'poplar' : drnd() < 0.5 ? 'fruit' : 'tree', x, y);
    else if (r < (near ? 0.03 : 0.1)) place('stog', x, y);
    else if (r < (near ? 0.035 : 0.115)) place('sunflower', x, y);
    else if (r < (near ? 0.038 : 0.122)) place(drnd() < 0.5 ? 'well' : 'cross', x, y);
  }
  decor.sort((a, b) => a.ty - b.ty);

  return { size, sizeKey, seed, W, H, track: track.tiles, side: side2, pathSet, blocked, routes, gates, goal, decor, fields, signs };
}
