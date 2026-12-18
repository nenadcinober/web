'use strict';

// All art is procedural. The camera looks across the pitch from the near stand: depth (y) is
// squashed, height (z) is drawn straight up.

const VIEW_W = 1024, VIEW_H = 768;
const FAR_LINE = 158, DEPTH = 0.55;           // screen y of the far touchline, depth squash
const project = (y, z = 0) => FAR_LINE + y * DEPTH - z;

const PLAYER_SCALE = 1.15;

// ---- kits ----

const SKINS = [0xe8b48a, 0xdca077], HAIRS = [0x4a2c17, 0x1e1713, 0xc9963f, 0x6b4423];
const KEEPER_SHIRTS = [0xf2c230, 0x8a4fd0, 0x3fb8a8, 0xf08a24, 0xf28cc0, 0x23232b];

const channels = color => [color >> 16, color >> 8 & 255, color & 255];
const contrast = (a, b) => Math.hypot(...channels(a).map((v, i) => v - channels(b)[i]));
const unlike = (a, b) => contrast(a, b) > 130;

// What everybody wears in this match: [{ color, keeper, field: [two kinds of men] }] for both
// sides. If the shirts are too much alike the second side changes, and no keeper may be taken
// for anybody else.
function dressUp(teams) {
  const kits = teams.map(t => t.kit);
  if (!unlike(kits[0][0], kits[1][0])) kits[1] = unlike(kits[0][0], 0xf4f4f4) ? [0xf4f4f4, 0x23232b, 0xf4f4f4, 0x23232b] : [0x2a5fd0, 0xffffff, 0x2a5fd0, 0xffffff];
  const taken = kits.map(kit => kit[0]);
  return kits.map(([shirt, shorts, socks, trim], i) => {
    const look = (cloth, n) => {
      const kit = { ...cloth, skin: SKINS[n % 2], hair: HAIRS[(teams[i].id + n) % HAIRS.length] };
      return { ...kit, key: Object.values(kit).join('-') };
    };
    const distinct = c => Math.min(...taken.map(t => contrast(t, c)));
    const bright = KEEPER_SHIRTS.reduce((best, c) => distinct(c) > distinct(best) ? c : best);
    taken.push(bright);
    return {
      color: shirt,
      colors: [shirt, shorts, trim],
      keeper: look({ shirt: bright, shorts: 0x23232b, socks: bright, trim: 0xffffff }, 0),
      field: [0, 1].map(n => look({ shirt, shorts, socks, trim }, n)),
    };
  });
}

// Puts the kits on the players of a match and throws away the pictures of teams not playing.
function dressPlayers(scene, players, teams) {
  const outfits = dressUp(teams);
  for (const p of players) p.look = p.role ? outfits[p.team].field[p.id % 2] : outfits[p.team].keeper;
  const worn = new Set(players.map(p => p.look.key));
  for (const key of scene.textures.getTextureKeys()) {
    if (key.startsWith('player ') && !worn.has(key.split(' ')[1])) scene.textures.remove(key);
  }
  return outfits;
}

// ---- pitch, boards and stand: painted once into one wide texture ----

const PITCH_TEX_X = -EDGE_X - 40;             // world x of the texture's left edge
const TEX_TOP = -120, TEX_H = 960;            // world y of its top, and its height: more than a screen, for the view zoomed out

const BOARDS_Y = project(-EDGE_Y), BOARDS_H = 34;
const CROWD_ROWS = [];                        // screen y of the heads in each row
for (let y = TEX_TOP + 22; y < BOARDS_Y - BOARDS_H + 8; y += 13) CROWD_ROWS.push(y);

function paintPitch(scene) {
  if (scene.textures.exists('pitch')) return;
  const w = PITCH_L - 2 * PITCH_TEX_X;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = TEX_H;
  const c = canvas.getContext('2d');
  c.translate(0, -TEX_TOP);                   // paint in world y
  const X = x => x - PITCH_TEX_X;
  const boardsY = BOARDS_Y, boardH = BOARDS_H;

  // crowd: rows of heads under a dark roof
  c.fillStyle = '#1b2233';
  c.fillRect(0, TEX_TOP, w, boardsY - TEX_TOP);
  const rnd = new Phaser.Math.RandomDataGenerator(['crowd']);
  const shirts = ['#d8262c', '#ffffff', '#2f5fc4', '#e9c33b', '#8891a5', '#c9532f', '#3f8f5a'];
  const skins = ['#e8b48a', '#d79f75', '#f0c6a0'];
  for (const y of CROWD_ROWS) {
    for (let x = rnd.between(0, 8); x < w; x += rnd.between(11, 15)) {
      if (rnd.frac() < 0.1) continue;
      c.fillStyle = rnd.pick(shirts);
      c.fillRect(x - 5, y + 4, 10, 10);
      c.fillStyle = rnd.pick(skins);
      c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(16,20,32,0.28)';
    c.fillRect(0, y + 10, w, 4);
  }
  c.fillStyle = '#0f1420';
  c.fillRect(0, TEX_TOP, w, 12);

  // grass in mown stripes
  const stripe = PITCH_L / 20;
  for (let i = -2; i < 22; i++) {
    c.fillStyle = i % 2 ? '#348c41' : '#3a9a48';
    c.fillRect(X(i * stripe), boardsY, stripe, TEX_TOP + TEX_H - boardsY);
  }
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = rnd.frac() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,40,0,0.10)';
    c.fillRect(rnd.between(0, w), rnd.between(boardsY, TEX_TOP + TEX_H), 3, 1);
  }

  // advertising boards along the far side
  const ads = [['GRUNTOVEC', '#f4f4f4', '#c01f25'], ['CINOBER.COM', '#14213d', '#fca311'],
    ['YAPANNER', '#fdf0d5', '#1f3b73'], ['RIJEČOTEKA', '#1d5b34', '#ffffff']];
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold 22px Arial, sans-serif';
  for (let i = 0, x = 0; x < w; i++, x += 220) {
    const [text, bg, fg] = ads[i % ads.length];
    c.fillStyle = bg;
    c.fillRect(x, boardsY - boardH, 218, boardH);
    c.fillStyle = fg;
    c.fillText(text, x + 109, boardsY - boardH / 2 + 1);
  }
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.fillRect(0, boardsY, w, 6);

  // markings
  c.strokeStyle = c.fillStyle = 'rgba(255,255,255,0.9)';
  c.lineWidth = 4;
  const rect = (x0, y0, x1, y1) => c.strokeRect(X(x0), project(y0), x1 - x0, (y1 - y0) * DEPTH);
  const arc = (x, y, r, a0, a1) => {
    c.beginPath(); c.ellipse(X(x), project(y), r, r * DEPTH, 0, a0, a1); c.stroke();
  };
  const spot = (x, y) => {
    c.beginPath(); c.ellipse(X(x), project(y), 6, 4, 0, 0, Math.PI * 2); c.fill();
  };
  rect(0, 0, PITCH_L, PITCH_W);
  c.beginPath(); c.moveTo(X(PITCH_L / 2), project(0)); c.lineTo(X(PITCH_L / 2), project(PITCH_W)); c.stroke();
  arc(PITCH_L / 2, MID_Y, CIRCLE_R, 0, Math.PI * 2);
  spot(PITCH_L / 2, MID_Y);
  const open = Math.acos((BOX_L - SPOT_X) / CIRCLE_R);   // where the D meets the edge of the box
  for (const [gx, d] of [[0, 1], [PITCH_L, -1]]) {
    const box = (depth, half) => rect(gx, MID_Y - half, gx + d * depth, MID_Y + half);
    box(BOX_L, BOX_HALF);
    box(AREA_L, AREA_HALF);
    spot(gx + d * SPOT_X, MID_Y);
    const mid = d > 0 ? 0 : Math.PI;
    arc(gx + d * SPOT_X, MID_Y, CIRCLE_R, mid - open, mid + open);
    const top = d > 0 ? 0 : Math.PI / 2;
    arc(gx, 0, 26, top, top + Math.PI / 2);
    const bottom = d > 0 ? -Math.PI / 2 : Math.PI;
    arc(gx, PITCH_W, 26, bottom, bottom + Math.PI / 2);
  }
  scene.textures.addImage('pitch', canvas);
}

// ---- goals: a far layer behind the ball and players, a near layer in front ----

function drawGoal(scene, gx, d) {
  const back = gx + d * GOAL_DEPTH, yFar = MID_Y - GOAL_HALF, yNear = MID_Y + GOAL_HALF;
  const topBack = gx + d * GOAL_DEPTH * 0.55;      // the roof is shorter than the base
  const far = scene.add.graphics().setDepth(yFar), near = scene.add.graphics().setDepth(yNear);
  const mesh = (g, a, b, c, e, nu, nv) => {        // net over the quad a-b-c-e
    g.lineStyle(1, 0xffffff, 0.45);
    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i <= nu; i++) g.lineBetween(...mix(a, b, i / nu), ...mix(e, c, i / nu));
    for (let i = 0; i <= nv; i++) g.lineBetween(...mix(a, e, i / nv), ...mix(b, c, i / nv));
  };
  const P = (x, y, z) => [x, project(y, z)];
  mesh(far, P(gx, yFar, 0), P(back, yFar, 0), P(topBack, yFar, GOAL_H), P(gx, yFar, GOAL_H), 5, 8);
  mesh(far, P(back, yFar, 0), P(back, yNear, 0), P(topBack, yNear, GOAL_H), P(topBack, yFar, GOAL_H), 14, 8);
  mesh(near, P(gx, yFar, GOAL_H), P(gx, yNear, GOAL_H), P(topBack, yNear, GOAL_H), P(topBack, yFar, GOAL_H), 14, 3);
  mesh(near, P(gx, yNear, 0), P(back, yNear, 0), P(topBack, yNear, GOAL_H), P(gx, yNear, GOAL_H), 5, 8);
  const bar = (g, p, q) => {
    g.lineStyle(9, 0x2a3340, 1).lineBetween(...p, ...q);
    g.lineStyle(6, 0xffffff, 1).lineBetween(...p, ...q);
  };
  bar(far, P(gx, yFar, 0), P(gx, yFar, GOAL_H));
  bar(near, P(gx, yFar, GOAL_H), P(gx, yNear, GOAL_H));
  bar(near, P(gx, yNear, 0), P(gx, yNear, GOAL_H));
}

// ---- celebration ----

// A copy of every row of the crowd, lying over the original, so that the rows can jump.
function crowdRows(scene) {
  const w = PITCH_L - 2 * PITCH_TEX_X;
  return CROWD_ROWS.map(y => scene.add.image(PITCH_TEX_X, TEX_TOP, 'pitch').setOrigin(0).setDepth(-999).setVisible(false)
    .setCrop(0, y - 5 - TEX_TOP, w, Math.min(13, BOARDS_Y - BOARDS_H - y + 5)));
}

// falls in front of everything but the lettering, for so many milliseconds
function throwConfetti(scene, colors, ms) {
  if (!scene.textures.exists('paper')) {
    const g = scene.make.graphics({}, false);
    g.fillStyle(0xffffff, 1).fillRect(0, 0, 9, 6).generateTexture('paper', 9, 6);
    g.destroy();
  }
  scene.add.particles(0, 0, 'paper', {
    x: { min: -60, max: VIEW_W + 60 }, y: -12, speedY: { min: 130, max: 300 }, speedX: { min: -70, max: 70 },
    rotate: { start: 0, end: 720 }, scaleY: { start: 1, end: 0.4 }, lifespan: 4200, frequency: 22, quantity: 3, tint: [...colors, 0xffe14d], duration: ms,
  }).setScrollFactor(0).setDepth(4500).once('complete', emitter => emitter.destroy());
}

// ---- player: a small 3D skeleton turned to face any direction, then projected ----

const OUTLINE = 0x1a1a22, BOOTS = 0x2b2b33;

const disc = (g, x, y, r, color) => g.fillStyle(color, 1).fillCircle(x, y, r);

// local joint (forward, side, up) -> offset on screen from the player's feet, plus its depth
function joint(face, f, s, u) {
  const c = Math.cos(face), n = Math.sin(face), y = f * n + s * c;
  return { x: f * c - s * n, y: y * DEPTH - u, d: y };
}

// What the player is doing, reduced to a few dozen still pictures: { name, phase 0..1, lift }.
const RUN_FRAMES = 8, KICK_FRAMES = 5, KICK_SHOWN = 18, JUMP_STEPS = 20;
const FACINGS = 16;

// mood: joy | gloom while a goal is celebrated, with beat counting its steps
function poseOf(p, mood, beat) {
  const moving = Math.hypot(p.vx, p.vy) > 0.8;
  const stride = moving ? (Math.floor(p.run * 0.075 / (Math.PI * 2) * RUN_FRAMES) % RUN_FRAMES) / RUN_FRAMES : -1;
  if (p.act === 'hold') return { name: 'hold', phase: stride, lift: 0 };
  if (p.act === 'throw') return { name: 'throw', phase: 0, lift: 0 };
  if (p.act && p.actAge < DOWN_STEPS - 8) {
    const air = p.act === 'dive' ? Math.sin(Math.min(1, p.actAge / DIVE_STEPS) * Math.PI) * 20 : 0;
    return { name: p.act, phase: 0, lift: air };
  }
  if (p.headed && p.kickAge < JUMP_STEPS) return { name: 'jump', phase: 0, lift: Math.sin(p.kickAge / JUMP_STEPS * Math.PI) * 16 };
  if (p.kickAge < KICK_SHOWN) return { name: 'kick', phase: Math.floor(p.kickAge / KICK_SHOWN * KICK_FRAMES) / KICK_FRAMES, lift: 0 };
  if (mood === 'joy') return { name: 'cheer', phase: stride, lift: moving ? 0 : Math.abs(Math.sin(beat * 0.13 + p.id * 1.7)) * 20 };
  if (mood === 'gloom' && !moving) return { name: p.id % 2 ? 'despair' : 'gloom', phase: -1, lift: 0 };
  return { name: 'run', phase: stride, lift: 0 };
}

// Every running picture, with the arms down and then up, to be painted a few at a time before it
// is needed; the rarer ones (kicks, slides, dives) are left to playerTexture.
function runningPictures(players) {
  const list = [], seen = new Set();
  for (const name of ['run', 'cheer']) for (const p of players) {
    const id = `${name} ${p.look.key}`;
    if (seen.has(id) || (name === 'cheer' && !p.role)) continue;
    seen.add(id);
    for (let phase = -1; phase < RUN_FRAMES; phase++) {
      for (let f = -FACINGS / 4; f <= FACINGS / 4; f++) {
        list.push([{ ...p, face: f / FACINGS * Math.PI * 1.999 }, { name, phase: phase < 0 ? -1 : phase / RUN_FRAMES }]);
      }
    }
  }
  return list;
}

// Drawing a player takes hundreds of shapes, so each picture is painted once, when it is first
// needed, and the fourteen players are plain sprites. Only facings to the right are painted; a
// player facing left is the mirror image. Returns { key, flip }.
const FRAME_W = 118, FRAME_H = 122, FEET_Y = 98;
function playerTexture(scene, p, pose) {
  const flip = Math.cos(p.face) < 0;
  const facing = Math.round((flip ? wrapAngle(Math.PI - p.face) : p.face) / (Math.PI * 2) * FACINGS);
  const key = `player ${p.look.key} ${pose.name} ${pose.phase} ${facing}`;
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({}, false);
    g.translateCanvas(FRAME_W / 2, FEET_Y).scaleCanvas(PLAYER_SCALE, PLAYER_SCALE);
    drawPlayer(g, pose, facing / FACINGS * Math.PI * 2, p.look);
    const canvas = document.createElement('canvas');
    canvas.width = FRAME_W;
    canvas.height = FRAME_H;
    g.generateTexture(canvas);
    g.destroy();
    scene.textures.addImage(key, canvas);
  }
  return { key, flip };
}

function legPose(pose, side, speed, ph) {
  let thigh = Math.sin(ph) * 0.85 * speed;
  let bend = 0.08 + speed * (0.25 + 1.15 * Math.max(0, Math.cos(ph)));
  if (pose.name === 'kick' && side > 0) {        // right foot swings through the ball
    const t = pose.phase;
    thigh = t < 0.3 ? -0.3 + t / 0.3 * 1.6 : 1.3 * (1 - (t - 0.3) / 0.7);
    bend = t < 0.3 ? 0.5 * (1 - t / 0.3) : 0.1;
  } else if (pose.name === 'slide') {            // one leg stretched at the ball, one tucked under
    thigh = side > 0 ? 0.25 : 0.5;
    bend = side > 0 ? 0 : 1.5;
  } else if (pose.name === 'jump') {
    thigh = 0.1;
    bend = side > 0 ? 0.9 : 0.5;
  } else if (pose.name === 'knees') {            // shins flat on the grass behind him
    thigh = side * 0.12 + 0.2;
    bend = 1.75;
  }
  return { thigh, bend };
}

// how far the arms are raised, and how far the whole body is tipped over, forwards positive
const ARMS = { slide: -0.9, fall: 2.4, dive: 2.9, jump: 1.1, hold: 0.5, throw: 3, cheer: 2.8, knees: 2.7, gloom: 0.1 };   // 0 hangs down, pi points past the head
const TILT = { slide: -1.05, fall: 1.45, dive: 1.4 };

// g's origin is at the player's feet
function drawPlayer(g, pose, face, kit) {
  const speed = pose.phase >= 0 && ['run', 'hold', 'cheer'].includes(pose.name) ? 1 : 0;
  const tilt = TILT[pose.name] || 0, ct = Math.cos(tilt), st = Math.sin(tilt);
  // a body lying down is drawn centred on the spot and a little off the grass
  const J = (f, s, u) => tilt
    ? joint(face, f * ct + (u - 34) * st, s, (u - 34) * ct - f * st + 34 * ct + 8)
    : joint(face, f, s, u);
  const stride = pose.phase * Math.PI * 2 * speed;
  const bob = Math.abs(Math.cos(stride)) * 3 * speed, lean = pose.name === 'cheer' ? 2 * speed : pose.name === 'gloom' ? 6 : 7 * speed;
  const hipZ = (pose.name === 'knees' ? 19 : 33) + bob, neckZ = hipZ + 25;

  // a body part is a few thick strokes sharing one outline, so limbs stay readable against the shirt
  const arms = [], legs = [];
  const shorts = [[J(0, -4, hipZ), J(0, 4, hipZ), 13, kit.shorts]];
  for (const side of [1, -1]) {
    const ph = stride + (side > 0 ? 0 : Math.PI);
    const { thigh, bend } = legPose(pose, side, speed, ph);
    const hip = J(0, side * 4.5, hipZ - 1);
    const kf = Math.sin(thigh) * 16, kz = hipZ - Math.cos(thigh) * 16;
    const knee = J(kf, side * 5, kz);
    const shin = thigh - bend;
    const at = t => J(kf + Math.sin(shin) * t, side * 5, Math.max(3, kz - Math.cos(shin) * t));
    const toeF = kf + Math.sin(shin) * 16, toeZ = Math.max(3, kz - Math.cos(shin) * 16);
    legs.push({ d: knee.d, strokes: [
      [hip, knee, 8, kit.skin],
      [knee, at(6), 7, kit.skin],
      [at(5), at(14), 7.5, kit.socks],
      [at(5), at(6), 7.5, kit.trim],
      [J(toeF - 1, side * 5, toeZ), J(toeF + 6, side * 5.5, Math.max(2.5, toeZ - 1)), 6, BOOTS],
    ] });
    shorts.push([hip, J(kf * 0.55, side * 5, hipZ - (hipZ - kz) * 0.55), 11.5, kit.shorts]);

    // arms swing against the legs, reach for the ball, or carry it
    const reach = ARMS[pose.name];
    const swing = reach === undefined ? -Math.sin(ph) * 0.9 * speed : reach;
    const arm = (t, out) => J(lean + Math.sin(swing) * t, side * out, neckZ - 4 - Math.cos(swing) * t);
    const wide = pose.name === 'cheer' || pose.name === 'knees' ? 1 : 0;      // arms in a V, clear of the head
    const elbowF = lean + Math.sin(swing) * 12, elbowZ = neckZ - 4 - Math.cos(swing) * 12;
    const hand = pose.name === 'hold' ? J(lean + 15, side * 5, neckZ - 20)
      : reach === undefined ? J(elbowF + 3 + 6 * speed, side * 12, elbowZ - 10 + 9 * speed)
      : J(elbowF + Math.sin(swing) * 11, side * (10 + 13 * wide), elbowZ - Math.cos(swing) * 11);
    if (pose.name === 'despair') {               // head in his hands
      const elbow = J(3, side * 17, neckZ + 1);
      arms.push({ d: elbow.d, strokes: [
        [J(0, side * 10, neckZ - 4), elbow, 5, kit.skin],
        [elbow, J(5, side * 9, neckZ + 12), 5, kit.skin],
        [J(0, side * 9, neckZ - 4), J(1.5, side * 13, neckZ - 2), 7.5, kit.shirt],
      ] });
      continue;
    }
    arms.push({ d: arm(12, 13).d, strokes: [
      [arm(6, 11.5), arm(12, 13 + 4 * wide), 5, kit.skin],
      [arm(12, 13 + 4 * wide), hand, 5, kit.skin],
      [arm(0, 9), arm(7, 11.5), 7.5, kit.shirt],
      [arm(7.5, 11.7), arm(8, 11.8), 7, kit.trim],
    ] });
  }
  const shirt = [
    [J(0, -4, hipZ + 4), J(0, 4, hipZ + 4), 12, kit.shirt],
    [J(lean, -7, neckZ - 6), J(0, -4, hipZ + 4), 12, kit.shirt],
    [J(lean, 7, neckZ - 6), J(0, 4, hipZ + 4), 12, kit.shirt],
    [J(lean, -7, neckZ - 6), J(lean, 7, neckZ - 6), 12, kit.shirt],
    [J(lean, 0, neckZ - 8), J(0, 0, hipZ + 5), 13, kit.shirt],
    [J(lean, -2.5, neckZ - 0.5), J(lean, 2.5, neckZ - 0.5), 5, kit.trim],
    [J(lean, 0, neckZ), J(lean + 1, 0, neckZ + 5), 6, kit.skin],
  ];

  const byDepth = (m, n) => m.d - n.d;
  const chestD = J(lean, 0, 0).d;
  arms.sort(byDepth);
  for (const a of arms) if (a.d < chestD) drawPart(g, a.strokes);
  for (const l of legs.sort(byDepth)) drawPart(g, l.strokes);
  drawPart(g, shorts);
  drawPart(g, shirt);
  for (const a of arms) if (a.d >= chestD) drawPart(g, a.strokes);
  drawHead(g, J(lean + 1.5, 0, neckZ + (pose.name === 'gloom' ? 7 : 11)), face, kit);
}

// light falls from the upper left: every stroke is its shadow colour with a narrower lit core
function drawPart(g, strokes) {
  const stroke = (a, b, w, color, shift) => {
    g.lineStyle(w, color, 1).lineBetween(a.x - shift, a.y - shift, b.x - shift, b.y - shift);
    disc(g, a.x - shift, a.y - shift, w / 2, color);
    disc(g, b.x - shift, b.y - shift, w / 2, color);
  };
  for (const [a, b, w] of strokes) stroke(a, b, w + 3, OUTLINE, 0);
  for (const [a, b, w, color] of strokes) stroke(a, b, w, shade(color), 0);
  for (const [a, b, w, color] of strokes) stroke(a, b, w * 0.74, color, w * 0.12);
}

function shade(color) {
  return ((color >> 16) * 0.78 << 16) | ((color >> 8 & 255) * 0.78 << 8) | (color & 255) * 0.78;
}

// The head is a ball with hair, ears, eyes and nose placed on its surface, seen slightly from
// above. The hair is a cap tilted towards the back, so there is a hairline over the forehead
// and the nape is covered from behind.
const HEAD_R = 9.5, HEAD_TILT = 0.22;
const HAIR_BACK = 0.42, HAIR_SPAN = 1.45;      // tilt of the cap and its half-angle, in radians

function drawHead(g, at, face, kit) {
  const cf = Math.cos(face), sf = Math.sin(face), ct = Math.cos(HEAD_TILT), st = Math.sin(HEAD_TILT);
  // unit direction (forward, side, up) -> screen offset, and how far it points at the camera
  const dir = (f, s, u) => {
    const y = f * sf + s * cf;
    return { x: f * cf - s * sf, y: y * st - u * ct, near: y * ct + u * st };
  };
  const dot = (d, r, size, color) => disc(g, at.x + d.x * r, at.y + d.y * r, size, color);
  const nose = dir(0.98, 0, -0.18), ears = [dir(-0.1, 0.99, -0.1), dir(-0.1, -0.99, -0.1)];

  disc(g, at.x, at.y, HEAD_R + 1.6, OUTLINE);
  dot(nose, HEAD_R, 3.4, OUTLINE);
  for (const e of ears) dot(e, HEAD_R, 3.8, OUTLINE);
  if (nose.near < 0.3) dot(nose, HEAD_R, 2, kit.skin);
  for (const e of ears) if (e.near < 0.3) dot(e, HEAD_R, 2.4, shade(kit.skin));
  disc(g, at.x, at.y, HEAD_R, shade(kit.skin));
  disc(g, at.x - 0.8, at.y - 0.8, HEAD_R - 1.2, kit.skin);

  // visible hair: the near part of the hairline, closed by the stretch of the head's edge under hair
  const cb = Math.cos(HAIR_BACK), sb = Math.sin(HAIR_BACK), ca = Math.cos(HAIR_SPAN), sa = Math.sin(HAIR_SPAN);
  const crown = dir(-sb, 0, cb), hair = [];
  for (let i = 0; i < 32; i++) {
    const c = Math.cos(i * Math.PI / 16), n = Math.sin(i * Math.PI / 16);
    const line = dir(-sb * ca + cb * c * sa, n * sa, cb * ca + sb * c * sa);
    if (line.near >= 0) hair.push(line);
    if (crown.x * c + crown.y * n >= ca) hair.push({ x: c, y: n });
  }
  const mx = hair.reduce((sum, q) => sum + q.x, 0) / hair.length, my = hair.reduce((sum, q) => sum + q.y, 0) / hair.length;
  hair.sort((q, r) => Math.atan2(q.y - my, q.x - mx) - Math.atan2(r.y - my, r.x - mx));
  g.fillStyle(kit.hair, 1).fillPoints(hair.map(q => ({ x: at.x + q.x * (HEAD_R + 0.6), y: at.y + q.y * (HEAD_R + 0.6) })), true);

  for (const e of ears) if (e.near >= 0.3) dot(e, HEAD_R * 0.96, 2.4, shade(kit.skin));
  for (const s of [-0.36, 0.36]) {
    const eye = dir(0.93, s, 0.02);
    if (eye.near > 0.12) dot(eye, HEAD_R * 0.95, 1.5, OUTLINE);
  }
  if (nose.near >= 0.3) dot(nose, HEAD_R, 1.5, shade(kit.skin));
}

// rx, ry: rolled distance, turned into the drift of the dark patches
function drawBall(g, rx, ry) {
  g.clear();
  disc(g, 0, -BALL_R, BALL_R + 1.5, OUTLINE);
  disc(g, 0, -BALL_R, BALL_R, 0xffffff);
  for (const [ox, oy] of [[0, 0], [1.6, 1.6], [3.2, 0], [4.7, 1.6]]) {
    const u = rx / BALL_R + ox, v = ry / BALL_R + oy;
    const z = Math.cos(u) * Math.cos(v);          // only patches on the visible half
    if (z > 0.15) disc(g, Math.sin(u) * 6.5, -BALL_R + Math.sin(v) * Math.cos(u) * 6.5, 1.2 + 1.8 * z, 0x22222a);
  }
}
