'use strict';

// Team play. Every step each player gets an order { x, y, look } (a stick direction and where
// to face); kicks, slides and dives are started on the player directly. The man under human
// control takes the human's stick instead. Like sim.js, this file knows nothing about Phaser.

// keeper, two backs, three midfielders, one striker: share of the pitch from the own goal line,
// and across it
const FORMATION = [[0.02, 0.5], [0.2, 0.32], [0.2, 0.68], [0.42, 0.17], [0.37, 0.5], [0.42, 0.83], [0.62, 0.5]];

// where the attackers wait for a corner: distance from the goal line, and across from its middle
const CORNER_SPOTS = [null, [620, -180], [620, 180], [240, -120], [330, 20], [240, 130], [120, 10]];

const WALL = [1, 4, 2], WALL_RANGE = 640;     // who stands in the wall, and how near a free kick needs one

const KNEES_AT = 130;                         // steps left of a celebration when the scorer goes down wherever he is
const PRESS_CLEAR = 60;                       // an AI team-mate leaves the pressing to a human this near
const KEEPER_REACTION = 6;                    // steps before a keeper moves for a shot
const PASS_REACTION = 8;                      // steps before anyone moves to cut out a kick
const STAND = { x: 0, y: 0 };

const onPitch = (x, y) => x > 25 && x < PITCH_L - 25 && y > 25 && y < PITCH_W - 25;

// The whole block moves with the ball (u along, w across, 0..1) and pushes up by lift.
function formationSpot(p, u, w, lift) {
  const [fx, fy] = FORMATION[p.role];
  const x = clamp(fx + (u - 0.5) * 0.55 + lift, 0.09, 0.88);
  return { x: ownLine(p.dir) + p.dir * x * PITCH_L, y: clamp(fy + (w - 0.5) * 0.35, 0.06, 0.94) * PITCH_W };
}

function steer(p, to, look) {
  const dx = to.x - p.x, dy = to.y - p.y, d = Math.hypot(dx, dy);
  if (d < 7) return { x: 0, y: 0, look };
  const k = Math.min(1, d / 35) / d;
  return { x: dx * k, y: dy * k, look };
}

// the first point on the ball's path this player can reach in time
function intercept(sim, p) {
  const path = sim.path, onward = sim.through && sim.passTo === p.id;
  for (let i = 0; i < path.length; i++) {
    if (onward && (path[i].x - p.x) * p.dir < 0) continue;        // never back towards a through ball
    const need = Math.max(0, dist(p, path[i]) - 16) / (RUN_SPEED * 0.93);
    if (path[i].z <= REACH_Z && need <= i * PATH_STEP) return { x: path[i].x, y: path[i].y, t: i * PATH_STEP };
  }
  const last = path[path.length - 1];
  return { x: last.x, y: last.y, t: Math.max((path.length - 1) * PATH_STEP, dist(p, last) / RUN_SPEED) };
}

// ---- passes ----

// How open is the line from a to b? The gap left by the opponent nearest to it, who has more
// time to step across the further away he is.
function laneGap(foes, a, b) {
  const d = dist(a, b), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
  let gap = 200;
  for (const f of foes) {
    const along = (f.x - a.x) * ux + (f.y - a.y) * uy;
    if (along < 0 || along > d + 20) continue;
    gap = Math.min(gap, Math.abs((f.x - a.x) * uy - (f.y - a.y) * ux) - along * 0.12);
  }
  return gap;
}

const space = (foes, at) => foes.reduce((m, f) => Math.min(m, dist(f, at)), 250);

function bestPass(p, mates, foes) {
  let best = { score: -Infinity, v: null };
  for (const m of mates) {
    const d = dist(p, m);
    if (m === p || m.role === 0 || m.act || d < 90 || d > 950) continue;
    const open = space(foes, m), gain = (m.x - p.x) * p.dir;
    const gap = laneGap(foes, p, m);
    let score = gain * 0.35 + open * 0.7 - Math.abs(d - 350) * 0.08;
    const rolled = gap > 26;
    if (!rolled) score -= d > 320 && open > 70 ? 60 : 400;      // over the top, if there is room
    if (score > best.score) best = { score, v: rolled ? rollTo(p, m) : loftTo(p, m) };
  }
  return best;
}

// ---- orders ----

function thinkAll(sim, inputs) {
  const orders = new Array(sim.players.length).fill(STAND);
  const party = sim.shootout ? null : sim.party();
  if (party) celebrate(sim, party, orders);
  else for (const team of [0, 1]) thinkTeam(sim, team, inputs[team], orders);
  return orders;
}

// The scorer runs to the nearest corner and slides on his knees, his team-mates after him; the
// others stay where they are and take it badly.
function celebrate(sim, { team, hero }, orders) {
  const gx = ownLine(-sim.dirs[team]), corner = { x: gx - sim.dirs[team] * 70, y: hero.y < MID_Y ? 70 : PITCH_W - 70 };
  for (const p of sim.players) {
    if (p.act) continue;
    orders[p.id] = { ...STAND, look: Math.PI / 2 };            // facing the camera
    if (p.team !== team || !p.role) continue;
    if (p !== hero) orders[p.id] = steer(p, offset(hero, p.role * Math.PI / 3, 62), angleTo(p, hero));
    else if (sim.timer > KNEES_AT && dist(p, corner) > 90) orders[p.id] = steer(p, corner);
    else if (Math.hypot(p.vx, p.vy) > 2) sim.start(p, 'knees', p.face);       // only once: then he stands still
  }
}

function thinkTeam(sim, team, human, orders) {
  const mates = sim.players.filter(p => p.team === team), foes = sim.players.filter(p => p.team !== team);
  const ball = sim.ball, owner = sim.players[sim.owner] || null;
  const active = human ? sim.players[sim.control[team].active] : null;
  const piece = sim.setPiece, ours = piece ? piece.team === team : sim.lastTeam === team;
  const ctx = { sim, team, dir: sim.dirs[team], human, piece, mates, foes, ball, owner, ours, active };

  const chaser = sim.state === 'play' && !piece ? pickChaser(ctx) : null;
  const cover = owner && owner.team !== team && !piece ? pickCover(ctx, chaser) : null;
  const marks = ours ? null : markFoes(ctx, cover);
  // a human holding the third button sends the nearest other man after the ball as well
  const presser = human && sim.control[team].press && owner && !piece
    ? mates.filter(p => p.role && p !== active && p !== chaser && !p.act).sort((a, b) => dist(a, ball) - dist(b, ball))[0] : null;
  for (const p of mates) {
    if (p.act && !holding(p)) continue;
    if (sim.shootout && !sim.isTaking(p) && (p.role || ours)) {            // the rest only watch
      orders[p.id] = { ...STAND, look: angleTo(p, ball) };
      continue;
    }
    let o;
    if (piece && sim.state === 'out' && piece.taker === p.id) o = steer(p, sim.takerSpot(piece), angleTo(p, piece));
    else if (p.role === 0 && p !== owner && (sim.spotKick || (piece && piece.kind === 'penalty')) && !ours) o = facePenalty(ctx, p);
    else if (p === active && sim.state === 'play') o = humanOrder(ctx, p, human);
    else if (p.act === 'hold') o = keeperHolds(ctx, p);
    else if (p === owner) o = onTheBall(ctx, p);
    else if (p.role === 0) o = keepGoal(ctx, p, p === chaser);
    else if (p === chaser || p === presser) o = chase(ctx, p);
    else if (p === cover) o = steer(p, coverSpot(ctx), angleTo(p, ball));
    else o = offTheBall(ctx, p, marks && marks.get(p.id));
    orders[p.id] = o;
  }
}

// With the stick at rest the man a pass is meant for runs to meet it by himself.
function humanOrder(ctx, p, human) {
  const { sim, ball } = ctx;
  if (Math.hypot(human.x, human.y) > 0.2) return { x: human.x, y: human.y };
  if (sim.passTo === p.id) return steer(p, intercept(sim, p), angleTo(p, ball));
  return { x: 0, y: 0, look: sim.owner === p.id ? undefined : angleTo(p, ball) };
}

// one man goes to the ball
function pickChaser({ sim, team, mates, ball, owner, active }) {
  if (owner && (owner.team === team || owner.act === 'hold')) return null;
  if (!owner && sim.passTo >= 0 && sim.lastTeam === team && !sim.players[sim.passTo].act) return sim.players[sim.passTo];
  if (!owner && sim.lastTeam !== team && sim.kickTimer < PASS_REACTION * sim.skills[team].delay) return null;
  if (active && active.role && owner && dist(active, ball) < PRESS_CLEAR) return null;
  let best = null, bestT = Infinity;
  for (const p of mates) {
    if (p.act || p.cool > 8) continue;
    if (p.role === 0 && (owner || !sim.inOwnBox(p, sim.path[sim.path.length - 1]))) continue;
    const t = intercept(sim, p).t;
    if (p === active && t > 20) continue;      // the human may have other plans, so send someone as well
    if (t < bestT) { best = p; bestT = t; }
  }
  return best;
}

function chase({ sim, team, dir, ball, owner, foes }, p) {
  if (!owner) {
    if (ball.z > REACH_Z && ball.z < HEAD_Z && dist(p, ball) < HEAD_REACH && !p.queued) header(sim, p, foes);
    return steer(p, intercept(sim, p), angleTo(p, ball));
  }
  // too far up the pitch to bother him: stand off and wait
  if (Math.abs(ball.x - ownLine(dir)) > sim.skills[team].press * PITCH_L) {
    return steer(p, coverSpot({ dir, ball }), angleTo(p, ball));
  }
  // get goal side of the dribbler, then step in on the ball
  const d = dist(p, ball), lead = clamp(d / RUN_SPEED * 0.6, 0, 40), gx = ownLine(dir);
  const at = { x: ball.x + owner.vx * lead, y: ball.y + owner.vy * lead };
  const a = Math.atan2(MID_Y - at.y, gx - at.x), behind = d > 70 ? 30 : 0;
  const facing = Math.abs(wrapAngle(angleTo(p, ball) - p.face)) < 0.5;
  if (d > 34 && d < 72 && facing && random() < (sim.inOwnBox(p, ball) ? 0.003 : 0.005)) sim.start(p, 'slide', angleTo(p, at));
  return steer(p, offset(at, a, behind), angleTo(p, ball));
}

// head it at goal from close in, otherwise on towards the other end
function header(sim, p, foes) {
  const goal = { x: ownLine(-p.dir), y: MID_Y + (random() - 0.5) * GOAL_HALF * 1.5 };
  const near = dist(p, goal) < 340;
  if (!near && sim.passTo === p.id && space(foes, p) > 55) return;      // in no hurry: let it drop to his feet
  const a = near ? angleTo(p, goal) : angleTo(p, { x: goal.x, y: p.y }) + (random() - 0.5);
  p.queued = { kind: near ? 'shoot' : 'pass', ttl: 3, v: launch(a, 1, 0) };
}

// behind the man who presses, one more stands in the dribbler's way to goal
function coverSpot({ dir, ball }) {
  const goal = { x: ownLine(dir), y: MID_Y }, d = dist(ball, goal), back = Math.min(120, d * 0.45);
  return { x: ball.x + (goal.x - ball.x) / d * back, y: ball.y + (goal.y - ball.y) / d * back };
}

function pickCover(ctx, chaser) {
  const at = coverSpot(ctx);
  return ctx.mates.filter(p => p.role && p !== chaser && p !== ctx.active && !p.act)
    .sort((a, b) => dist(a, at) - dist(b, at))[0];
}

// Markers stand goal side of the nearest free opponents, most dangerous first.
function markFoes(ctx, cover) {
  const { dir, mates, foes, owner, active, piece } = ctx;
  const marks = new Map(), gx = ownLine(dir);
  const free = mates.filter(p => p.role > 0 && p !== active && p !== cover && !p.act && !(piece && setPieceSpot(ctx, p)));
  const threats = foes.filter(f => f.role > 0 && f !== owner).sort((a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx));
  for (const f of threats) {
    let best = null, bestD = 330;
    for (const p of free) {
      const d = dist(p, f);
      if (!marks.has(p.id) && d < bestD) { best = p; bestD = d; }
    }
    if (best) marks.set(best.id, f);
  }
  return marks;
}

function offTheBall(ctx, p, mark) {
  const { sim, ball, ours, foes, team, dir, owner, piece } = ctx;
  const { tight } = sim.skills[team];
  const at = piece || ball, look = angleTo(p, ball);
  const u = Math.abs(at.x - ownLine(dir)) / PITCH_L, w = at.y / PITCH_W;
  if (p.think-- <= 0 || !p.spot) {            // look for a better place only now and then
    p.think = 12 + p.role;
    p.spot = formationSpot(p, u, w, ours ? 0.1 : -0.05);
    if (ours && owner) p.spot = findSpace(p.spot, foes, owner);
  }
  if (sim.state !== 'play' && !piece) {
    const o = steer(p, p.spot, look);         // nothing to play for: stroll back
    return { x: o.x * 0.5, y: o.y * 0.5, look };
  }
  const fixed = piece && setPieceSpot(ctx, p);
  if (fixed) return steer(p, fixed, look);
  let to = p.spot;
  if (mark) {
    const { x, y } = offset(mark, angleTo(mark, { x: ownLine(dir), y: MID_Y }), 48);
    to = { x: x * tight + to.x * (1 - tight), y: y * tight + to.y * (1 - tight) };
  }
  if (piece && !ours) to = keepAway(to, piece, sim.clearance());
  return steer(p, to, look);
}

// Places that do not depend on the run of play; null leaves the player to his usual position.
function setPieceSpot({ sim, piece, ours, dir, mates }, p) {
  const out = ours ? -dir : dir, goal = { x: ownLine(out), y: MID_Y };
  if (piece.kind === 'penalty') {             // both sides line up outside the box
    const row = p.role - 1 + (ours ? 0.5 : 0);
    return { x: goal.x + out * (BOX_L + 45), y: MID_Y + (row - 2.75) * 95 };
  }
  if (piece.kind === 'corner' && ours) {
    const [back, across] = CORNER_SPOTS[p.role];
    return { x: goal.x + out * back, y: MID_Y + across };
  }
  if (piece.kind === 'throw' && ours) {       // the nearest two come to meet it
    const near = mates.filter(m => m.role && m.id !== piece.taker).sort((a, b) => dist(a, piece) - dist(b, piece)).indexOf(p);
    const infield = piece.y < MID_Y ? 1 : -1;
    if (near < 2) return { x: clamp(piece.x + dir * (near ? -130 : 130), 60, PITCH_L - 60), y: piece.y + infield * 170 };
  }
  if (piece.kind === 'freekick' && !ours && dist(piece, goal) < WALL_RANGE) {
    const place = WALL.indexOf(p.role), a = angleTo(piece, goal);
    if (place >= 0) return offset(offset(piece, a, sim.clearance() + 4), a + Math.PI / 2, (place - 1) * BODY * 1.35);
  }
  return null;
}

function keepAway(to, from, r) {
  const d = dist(to, from);
  if (d >= r) return to;
  const a = d > 1 ? angleTo(from, to) : angleTo(from, { x: PITCH_L / 2, y: MID_Y });
  return offset(from, a, r);
}

// near the given spot, the place with most room and a clear line to the man on the ball
function findSpace(spot, foes, owner) {
  let best = spot, bestScore = -Infinity;
  for (let i = 0; i < 9; i++) {
    const r = i ? 95 : 0, a = i * Math.PI / 4;
    const at = offset(spot, a, r);
    if (!onPitch(at.x, at.y)) continue;
    const score = space(foes, at) + Math.min(60, laneGap(foes, owner, at)) - (i ? 12 : 0);
    if (score > bestScore) { best = at; bestScore = score; }
  }
  return best;
}

// ---- on the ball ----

function onTheBall({ sim, team, dir, mates, foes, piece }, p) {
  const skill = sim.skills[team], goal = { x: ownLine(-dir), y: MID_Y }, range = dist(p, goal), pressure = space(foes, p);
  if (--p.think <= 0 && !p.queued) {
    p.think = (9 + random() * 9) * skill.delay;
    const pass = bestPass(p, mates, foes);
    if (piece) {
      const v = deliver(piece, p, mates, foes, range, skill) || pass.v;
      const atGoal = v && v.to === undefined && (piece.kind === 'penalty' || piece.kind === 'freekick');
      if (v) p.queued = { kind: atGoal ? 'shoot' : 'pass', ttl: 8, v };
    } else if (wantsShot(p, range, foes)) {
      p.queued = { kind: 'shoot', ttl: 8, v: shotAt(p, goal.x, range, foes, skill.error) };
    } else {
      // carry on while there is room ahead, let go of it sooner under pressure
      const ahead = { x: p.x + dir * 110, y: p.y };
      const carry = 70 + space(foes, ahead) * 0.45 + (pressure > 90 ? 40 : -30) + random() * 40;
      if (pass.score > carry) p.queued = { kind: 'pass', ttl: 8, v: pass.v };
    }
  }
  if (piece) return STAND;

  // dribble: of the directions towards goal, the one with the most room
  const toGoal = angleTo(p, goal);
  let best = toGoal, bestScore = -Infinity;
  for (let i = -5; i <= 5; i++) {
    const a = toGoal + i * 0.32, at = offset(p, a, 80);
    const turn = Math.abs(wrapAngle(a - p.face));
    const score = Math.cos(i * 0.32) * 70 + Math.min(130, space(foes, at)) * 0.8 - turn * 12 - (onPitch(at.x, at.y) ? 0 : 200);
    if (score > bestScore) { best = a; bestScore = score; }
  }
  return { x: Math.cos(best), y: Math.sin(best) };
}

function wantsShot(p, range, foes) {
  if (range > 620) return false;
  // a narrow view of the goal from out wide, or a body in the way, makes it less tempting
  const gx = ownLine(-p.dir);
  const view = Math.abs(wrapAngle(Math.atan2(MID_Y + GOAL_HALF - p.y, gx - p.x) - Math.atan2(MID_Y - GOAL_HALF - p.y, gx - p.x)));
  const blocked = laneGap(foes.filter(f => f.role > 0), p, { x: gx, y: MID_Y }) < 14;
  const keen = range < 280 ? 0.95 : range < 440 ? 0.7 : 0.25;
  return view > 0.24 && random() < keen * (blocked ? 0.45 : 1);
}

// the corner further from the keeper, with an error that grows with distance and pressure
function shotAt(p, gx, range, foes, error) {
  const keeper = foes.find(f => f.role === 0);
  const side = keeper.y > MID_Y + (random() - 0.5) * 60 ? -1 : 1;
  const a = angleTo(p, { x: gx, y: MID_Y + side * GOAL_HALF * 0.72 });
  const off = (random() + random() - 1) * (0.1 + (space(foes, p) < 50 ? 0.06 : 0)) * error * (1 - 0.4 * edge(p, 'shot'));
  const power = clamp(0.15 + range / 900 + random() * 0.25, 0, 0.8);
  return shotVelocity(a + off, power);
}

// how a set piece is played, if not as an ordinary pass
function deliver(piece, p, mates, foes, range, skill) {
  const gx = ownLine(-p.dir);
  if (piece.kind === 'corner') return cross(p, mates);
  if (piece.kind === 'penalty') return shotAt(p, gx, range, foes, skill.error * 0.7);
  if (piece.kind === 'freekick' && range < 560 && Math.abs(p.y - MID_Y) < 330) {   // up and over the wall
    return overWall(shotAt(p, gx, range, foes, skill.error));
  }
  if (piece.kind === 'throw') {
    const m = mates.filter(q => q !== p && q.role && !q.act && dist(p, q) < THROW_RANGE)
      .sort((a, b) => space(foes, b) + (b.x - a.x) * p.dir * 0.2 - space(foes, a))[0];
    return m ? throwTo(p, m) : launch(p.face, 10, 2.5);
  }
  return null;
}

// a corner is hung up in front of goal for whoever is nearest to it
function cross(p, mates) {
  const spot = { x: ownLine(-p.dir) - p.dir * 150, y: MID_Y + (random() - 0.5) * 120 };
  const m = mates.filter(q => q !== p && q.role).sort((a, b) => dist(a, spot) - dist(b, spot))[0];
  return { ...loftTo(p, { ...spot, vx: 0, vy: 0 }), to: m.id };
}

// ---- goalkeepers ----

function keeperHolds({ mates, foes, dir }, p) {
  if (p.actAge > 55 && !p.queued) {
    const pass = bestPass(p, mates, foes);
    const v = pass.score > 60 ? pass.v : loftTo(p, mates[TEAM_SIZE - 1]);
    p.queued = { kind: 'pass', ttl: 8, v };
  }
  return { x: dir * 0.6, y: 0 };
}

// On his line for a penalty. There is no time to react, so he picks a side as it is struck; a
// human picks by holding up or down.
function facePenalty({ sim, dir, human, ball }, p) {
  const look = angleTo(p, ball), kick = sim.spotKick;
  if (kick && !kick.guessed && sim.kickTimer >= 2) {
    kick.guessed = true;
    const side = human ? (Math.abs(human.y) > 0.3 ? Math.sign(human.y) : 0) : Math.floor(random() * 3) - 1;
    if (side) sim.start(p, 'dive', side * Math.PI / 2);
  }
  return kick ? { x: 0, y: 0, look } : steer(p, { x: ownLine(dir) + dir * 14, y: MID_Y }, look);
}

function keepGoal({ sim, team, dir, ball, owner }, p, chasing) {
  const gx = ownLine(dir), look = angleTo(p, ball);
  const shot = sim.lastTeam !== team && !owner && sim.kickTimer > KEEPER_REACTION * sim.skills[team].delay / sim.skills[team].keeper * (1 - 0.3 * edge(p, 'keep')) ? shotLine(sim, gx, p) : null;
  if (shot) {
    const dy = shot.y - p.y, gap = Math.abs(dy) - HAND_REACH * 0.6;
    if (gap <= 0) return { x: 0, y: 0, look };
    // run if there is time, otherwise throw yourself at it as late as possible
    if (gap > shot.t * RUN_SPEED * 0.75 && shot.t <= DIVE_STEPS + 3) sim.start(p, 'dive', Math.sign(dy) * Math.PI / 2);
    return { x: 0, y: Math.sign(dy), look };
  }
  if (chasing) return steer(p, intercept(sim, p), look);
  const range = dist(ball, { x: gx, y: MID_Y });
  // an attacker alone in the box: go and meet him
  if (owner && owner.team !== team && sim.inOwnBox(p, ball) && range < sim.skills[team].rush) {
    const cover = sim.players.some(q => q.team === team && q.role && dist(q, ball) < 60);
    if (!cover || range < 150) return steer(p, ball, look);
  }
  // otherwise on the line from the ball to the middle of the goal, further out as it goes away
  const a = Math.atan2(ball.y - MID_Y, ball.x - gx), out = clamp(range * 0.13, 26, 120);
  return steer(p, { x: gx + dir * Math.max(18, Math.abs(Math.cos(a)) * out), y: clamp(MID_Y + Math.sin(a) * out * 1.15, MID_Y - 105, MID_Y + 105) }, look);
}

// when and where will the loose ball pass the keeper, if it is on its way into the goal?
function shotLine(sim, gx, p) {
  let at = null;
  for (let i = 1; i < sim.path.length; i++) {
    const a = sim.path[i - 1], b = sim.path[i];
    if (!at && (a.x - p.x) * (b.x - p.x) <= 0 && a.x !== b.x) {
      const k = (p.x - a.x) / (b.x - a.x);
      at = { y: a.y + (b.y - a.y) * k, t: (i - 1 + k) * PATH_STEP };
    }
    if ((a.x - gx) * (b.x - gx) <= 0 && a.x !== b.x) {
      const k = (gx - a.x) / (b.x - a.x), y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k;
      return Math.abs(y - MID_Y) < GOAL_HALF + 25 && z < GOAL_H + 15 ? at : null;
    }
  }
  return null;
}
