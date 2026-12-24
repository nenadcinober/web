'use strict';

// What moves in a match: the kits, the pictures of the players, the ball, the nets and the confetti.
// The camera looks across the pitch from the near stand: depth (y) is squashed, height (z) is drawn
// straight up.

// ---- kits ----

const KEEPER_SHIRTS = [0xf2c230, 0x8a4fd0, 0x3fb8a8, 0xf08a24, 0xf28cc0, 0x23232b];
// how the shirts of each team are trimmed, in the order of TEAMS
const PATTERNS = ['sash', 'stripes', 'band', 'plain', 'hoops', 'sleeves', 'band', 'sash'];

const css = color => '#' + color.toString(16).padStart(6, '0');
const channels = color => [color >> 16, color >> 8 & 255, color & 255];
const contrast = (a, b) => Math.hypot(...channels(a).map((v, i) => v - channels(b)[i]));
const unlike = (a, b) => contrast(a, b) > 130;
// the team's colour that shows best on its shirt: the trim, or else the shorts
const accent = ([shirt, shorts, , trim]) => contrast(shirt, trim) > 100 ? trim : shorts;
const light = color => channels(color).reduce((sum, v, i) => sum + v * [0.3, 0.6, 0.1][i], 0) > 140;

// What everybody wears in this match: [{ color, colors, keeper, field }] for both sides. If the
// shirts are too much alike the second side changes, and no keeper may be taken for anybody else.
function dressUp(teams) {
  const kits = teams.map(t => t.kit);
  if (kits[1] && !unlike(kits[0][0], kits[1][0])) kits[1] = unlike(kits[0][0], 0xf4f4f4) ? [0xf4f4f4, 0x23232b, 0xf4f4f4, 0x23232b] : [0x2a5fd0, 0xffffff, 0x2a5fd0, 0xffffff];
  const taken = kits.map(kit => kit[0]);
  return kits.map(([shirt, shorts, socks, trim], i) => {
    const look = (cloth, more) => {
      const kit = { ...Object.fromEntries(Object.entries(cloth).map(([k, v]) => [k, css(v)])), ...more };
      return { ...kit, key: Object.values(kit).join('-') };
    };
    const distinct = c => Math.min(...taken.map(t => contrast(t, c)));
    const bright = KEEPER_SHIRTS.reduce((best, c) => distinct(c) > distinct(best) ? c : best);
    taken.push(bright);
    return {
      color: shirt,
      colors: [shirt, shorts, trim],
      keeper: look({ shirt: bright, shorts: 0x23232b, socks: bright, trim: 0xffffff }, { pattern: 'plain', glove: '#fff6dc' }),
      field: look({ shirt, shorts, socks, trim }, { pattern: PATTERNS[teams[i].id] }),
    };
  });
}

// Puts the kits on the players of a match and throws away the pictures of those not playing.
function dressPlayers(scene, players, teams) {
  const outfits = dressUp(teams);
  for (const p of players) {
    p.look = p.role ? outfits[p.team].field : outfits[p.team].keeper;
    p.man = `${teams[p.team].id}-${p.role}`;
  }
  const kits = new Set(players.map(p => p.look.key)), men = new Set(players.map(p => p.man));
  for (const key of scene.textures.getTextureKeys()) {
    const [kind, whose] = key.split(' ');
    if ((kind === 'body' && !kits.has(whose)) || (kind === 'head' && !men.has(whose))) Brush.discard(scene, key);
  }
  return outfits;
}

const manOf = key => {
  const [team, role] = key.split('-');
  return People.LOOKS[team][role];
};

// ---- the pictures of a player ----

// What the player is doing, reduced to a few dozen still pictures: { name, phase 0..1, lift }.
const RUN_FRAMES = 12, CHEER_FRAMES = 6, KICK_FRAMES = 6, KICK_SHOWN = 18, JUMP_STEPS = 20;
const FACINGS = 16;

// mood: joy | gloom while a goal is celebrated, with beat counting its steps
function poseOf(p, mood, beat) {
  const moving = Math.hypot(p.vx, p.vy) > 0.8;
  const stride = n => moving ? (Math.floor(p.run * 0.075 / (Math.PI * 2) * n) % n) / n : -1;
  if (p.act === 'hold') return { name: 'hold', phase: stride(CHEER_FRAMES), lift: 0 };
  if (p.act === 'throw') return { name: 'throw', phase: 0, lift: 0 };
  if (p.act && p.actAge < DOWN_STEPS - 8) {
    const air = p.act === 'dive' ? Math.sin(Math.min(1, p.actAge / DIVE_STEPS) * Math.PI) * 20 : 0;
    return { name: p.act, phase: 0, lift: air };
  }
  if (p.headed && p.kickAge < JUMP_STEPS) return { name: 'jump', phase: 0, lift: Math.sin(p.kickAge / JUMP_STEPS * Math.PI) * 16 };
  if (p.kickAge < KICK_SHOWN) return { name: 'kick', phase: Math.floor(p.kickAge / KICK_SHOWN * KICK_FRAMES) / KICK_FRAMES, lift: 0 };
  if (mood === 'joy') return { name: 'cheer', phase: stride(CHEER_FRAMES), lift: moving ? 0 : Math.abs(Math.sin(beat * 0.13 + p.id * 1.7)) * 20 };
  if (mood === 'gloom' && !moving) return { name: p.id % 2 ? 'despair' : 'gloom', phase: -1, lift: 0 };
  return { name: 'run', phase: stride(RUN_FRAMES), lift: 0 };
}

const MOODS = { cheer: 'joy', knees: 'joy', gloom: 'sad', despair: 'sad', fall: 'sad' };

// Every running picture and every head, to be painted a few at a time before it is needed; the
// rarer ones (kicks, slides, dives) are left to playerPictures.
function runningPictures(players) {
  const list = [], seen = new Set();
  for (const name of ['run', 'cheer']) for (const p of players) {
    const frames = name === 'run' ? RUN_FRAMES : CHEER_FRAMES;
    for (let phase = -1; phase < frames; phase++) {
      const id = phase < 0 ? `${name} ${p.man}` : `${name} ${phase} ${p.look.key}`;     // standing still brings the heads
      if (seen.has(id) || (name === 'cheer' && !p.role)) continue;
      seen.add(id);
      for (let f = -FACINGS / 4; f <= FACINGS / 4; f++) {
        list.push([{ ...p, face: f / FACINGS * Math.PI * 1.999 }, { name, phase: phase < 0 ? -1 : phase / frames }]);
      }
    }
  }
  return list;
}

// Each picture is painted once, when it is first needed, and the players are plain sprites. Only
// facings to the right are painted; a player facing left is the mirror image. Returns the texture
// keys of body and head, whether they are mirrored, and where the head belongs.
const UPRIGHT = { w: 90, h: 106, feet: 78 }, SPREAD = { w: 150, h: 136, feet: 108 };
const frameOf = pose => ['run', 'hold', 'gloom'].includes(pose.name) ? UPRIGHT : SPREAD;
const HEAD_W = 58, HEAD_H = 56, CHIN_Y = 34;        // the middle of the head in its picture
const headPlaces = new Map();

function playerPictures(scene, p, pose) {
  const flip = Math.cos(p.face) < 0;
  const facing = Math.round((flip ? wrapAngle(Math.PI - p.face) : p.face) / (Math.PI * 2) * FACINGS);
  const face = facing / FACINGS * Math.PI * 2, mood = MOODS[pose.name] || 'calm', place = `${pose.name} ${pose.phase} ${facing}`;
  const body = `body ${p.look.key} ${place}`, head = `head ${p.man} ${mood} ${facing}`, sharp = RES * ZOOM;
  if (!headPlaces.has(place)) headPlaces.set(place, People.headOf(pose, face));
  const frame = frameOf(pose);
  const once = (key, w, h, foot, draw) => {
    if (scene.textures.exists(key)) return;
    const [c, x] = Brush.canvas(w, h, sharp);
    x.translate(w / 2, foot);
    draw(x);
    scene.textures.addImage(key, c);
  };
  once(body, frame.w, frame.h, frame.feet, x => { x.scale(PLAYER_SCALE, PLAYER_SCALE); People.body(x, pose, face, p.look); });
  once(head, HEAD_W, HEAD_H, CHIN_Y, x => People.head(x, face, manOf(p.man), mood));
  return { body, head, flip, frame, at: headPlaces.get(place) };
}

// a player on the pitch: shadow, body and head
class Figure {
  constructor(scene, p) {
    this.scene = scene;
    this.build = manOf(p.man);
    this.shadow = scene.add.ellipse(0, 0, 46, 17, 0x0c2a1a, 0.34).setDepth(-500);
    this.body = scene.add.image(0, 0, '__DEFAULT');
    this.head = scene.add.image(0, 0, '__DEFAULT').setOrigin(0.5, CHIN_Y / HEAD_H);
  }

  show(p, pose, x, y) {
    const { body, head, flip, frame, at } = playerPictures(this.scene, p, pose), { tall, wide } = this.build;
    const k = TS / ZOOM, side = flip ? -1 : 1, foot = project(y, pose.lift);
    this.body.setTexture(body).setOrigin(0.5, frame.feet / frame.h).setFlipX(flip).setScale(k * wide, k * tall).setPosition(x, foot).setDepth(y);
    this.head.setTexture(head).setFlipX(flip).setScale(k * (wide + tall) / 2).setPosition(x + at.x * side * wide, foot + at.y * tall)
      .setRotation(at.turn * side).setDepth(y + 0.01);
    const air = 1 - pose.lift / 60;
    this.shadow.setPosition(x, project(y) + 1).setScale((frame === SPREAD ? 1.2 : 1) * air * wide, air);
  }
}

// ---- the ball ----

// Twelve dark patches at the corners of an icosahedron, turned as the ball rolls.
class Ball {
  constructor(scene) {
    this.shadow = scene.add.ellipse(0, 0, 20, 9, 0x0c2a1a, 0.4).setDepth(-500);
    this.g = scene.add.graphics();
    const t = (1 + Math.sqrt(5)) / 2, l = Math.hypot(1, t);
    this.patches = [];
    for (const a of [-1, 1]) for (const b of [-t, t]) this.patches.push([0, a / l, b / l], [a / l, b / l, 0], [b / l, 0, a / l]);
  }

  // rolled by (dx, dy) over the grass
  roll(dx, dy) {
    const d = Math.hypot(dx, dy);
    if (d < 0.01) return;
    const c = Math.cos(d / BALL_R), s = Math.sin(d / BALL_R), ux = dx / d, uy = dy / d;
    this.patches = this.patches.map(([x, y, z]) => {
      const along = x * ux + y * uy, turned = along * c + z * s;
      return [x + ux * (turned - along), y + uy * (turned - along), z * c - along * s];
    });
  }

  show(x, y, z) {
    const g = this.g.clear(), r = BALL_R, disc = (a, b, q, color, alpha = 1) => g.fillStyle(color, alpha).fillCircle(a, b - r, q);
    disc(0, 0, r + 1.7, 0x2a1a14);
    disc(0, 0, r, 0xc9c4d4);
    disc(-0.7, -0.8, r - 1.2, 0xffffff);
    for (const [px, py, pz] of this.patches) {
      const near = pz * 0.85 + py * 0.5, b = py * 0.85 - pz * 0.5;       // seen from above the pitch
      if (near > 0.12) disc(px * r * 0.86, b * r * 0.86, 1 + 1.9 * near, 0x2a2430);
    }
    disc(-3, -3.6, 1.7, 0xffffff, 0.9);
    g.setPosition(x, project(y, z)).setDepth(y);
    const lift = Math.min(1, z / 160);
    this.shadow.setPosition(x, project(y)).setScale(1 + lift * 0.6).setAlpha(1 - lift * 0.6);
  }
}

// ---- goals: a far layer behind the ball and players, a near layer in front ----

class Goal {
  constructor(scene, gx, d) {
    Object.assign(this, { gx, d, push: 0, at: { y: MID_Y, z: 30 } });
    this.far = scene.add.graphics().setDepth(MID_Y - GOAL_HALF);
    this.near = scene.add.graphics().setDepth(MID_Y + GOAL_HALF);
    this.paint();
  }

  // the net gives way where the ball hits it
  feel(ball) {
    const deep = (ball.x - this.gx) * this.d, inside = deep > 0 && Math.abs(ball.y - MID_Y) < GOAL_HALF && ball.z < GOAL_H;
    const wanted = inside ? clamp((deep - 12) / 30, 0, 1) : 0;
    if (inside) this.at = { y: ball.y, z: ball.z };
    if (Math.abs(wanted - this.push) < 0.01) return;
    this.push += (wanted - this.push) * 0.3;
    this.paint();
  }

  paint() {
    const { gx, d, far, near } = this, yFar = MID_Y - GOAL_HALF, yNear = MID_Y + GOAL_HALF;
    const back = gx + d * GOAL_DEPTH, topBack = gx + d * GOAL_DEPTH * 0.55;      // the roof is shorter than the base
    far.clear(); near.clear();
    const give = (x, y, z) => {
      const off = Math.exp(-(((y - this.at.y) / 46) ** 2) - ((z - this.at.z) / 34) ** 2);
      return [x + d * this.push * 20 * off, project(y, z)];
    };
    const mesh = (g, a, b, c, e, nu, nv) => {        // net over the quad a-b-c-e, corners as [x, y, z]
      const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
      const node = (u, v) => give(...mix(mix(a, b, u), mix(e, c, u), v));
      for (const [w, color, alpha] of [[2.4, 0x2a3a34, 0.16], [1.2, 0xfffaf0, 0.72]]) {
        g.lineStyle(w, color, alpha);
        for (let i = 0; i <= nu; i++) for (let k = 0; k < nv; k++) g.lineBetween(...node(i / nu, k / nv), ...node(i / nu, (k + 1) / nv));
        for (let k = 0; k <= nv; k++) for (let i = 0; i < nu; i++) g.lineBetween(...node(i / nu, k / nv), ...node((i + 1) / nu, k / nv));
      }
    };
    mesh(far, [gx, yFar, 0], [back, yFar, 0], [topBack, yFar, GOAL_H], [gx, yFar, GOAL_H], 5, 8);
    mesh(far, [back, yFar, 0], [back, yNear, 0], [topBack, yNear, GOAL_H], [topBack, yFar, GOAL_H], 16, 8);
    mesh(near, [gx, yFar, GOAL_H], [gx, yNear, GOAL_H], [topBack, yNear, GOAL_H], [topBack, yFar, GOAL_H], 16, 3);
    mesh(near, [gx, yNear, 0], [back, yNear, 0], [topBack, yNear, GOAL_H], [gx, yNear, GOAL_H], 5, 8);
    const bar = (g, p, q) => {
      const [a, b] = [p, q].map(([x, y, z]) => [x, project(y, z)]);
      for (const [w, color, o] of [[10.5, 0x2a1a14, 0], [7, 0xc8bcb4, 0], [4.6, 0xfffdf4, -0.9]]) {
        g.lineStyle(w, color, 1).lineBetween(a[0] + o, a[1] + o, b[0] + o, b[1] + o);
        for (const [cx, cy] of [a, b]) g.fillStyle(color, 1).fillCircle(cx + o, cy + o, w / 2);
      }
    };
    bar(far, [gx, yFar, 0], [gx, yFar, GOAL_H]);
    bar(near, [gx, yFar, GOAL_H], [gx, yNear, GOAL_H]);
    bar(near, [gx, yNear, 0], [gx, yNear, GOAL_H]);
  }
}

// ---- celebration ----

// flowers and paper, falling in front of everything but the lettering for so many milliseconds
function throwConfetti(scene, colors, ms) {
  if (!scene.textures.exists('paper')) {
    Brush.image(scene, 'paper', 12, 9, x => Brush.paint(x, Brush.boxPath(1, 1, 10, 7, 1), '#ffffff', 0.8));
    Brush.image(scene, 'petal', 20, 20, x => Brush.flower(x, 10, 10, 8, '#ffffff', '#ffd23c'));
  }
  const fall = (key, frequency, quantity) => scene.add.particles(0, 0, key, {
    x: { min: -60, max: VIEW_W + 60 }, y: -12, speedY: { min: 130, max: 300 }, speedX: { min: -70, max: 70 },
    rotate: { start: 0, end: 720 }, scaleX: TS, scaleY: { start: TS, end: TS * 0.4 }, lifespan: 4200, frequency, quantity, tint: [...colors, 0xffe14d], duration: ms,
  }).setScrollFactor(0).setDepth(4500).once('complete', emitter => emitter.destroy());
  fall('paper', 24, 2);
  fall('petal', 60, 1);
}
