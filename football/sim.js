'use strict';

// Pure match simulation, stepped at a fixed 60 Hz: inputs in, plain state out. No Phaser in
// here, so an online host and guest can run exactly the same rules.
//
// World units: x runs along the pitch, y across it (0 = far touchline), z is height.
// Team 0 starts out attacking to the right (dir 1) and team 1 to the left (dir -1); they change
// ends at half-time.

const PITCH_L = 2200, PITCH_W = 1000;
const MID_Y = PITCH_W / 2;
const GOAL_HALF = 130, GOAL_H = 95, GOAL_DEPTH = 60, POST_R = 4;
const BOX_L = 330, BOX_HALF = 310, AREA_L = 120, AREA_HALF = 190, SPOT_X = 220, CIRCLE_R = 170;
const BALL_R = 9;
const EDGE_X = 150, EDGE_Y = 60;              // run-off around the pitch before the boards

const TEAM_SIZE = 7;                          // the first of each team is the goalkeeper
const RUN_SPEED = 4.4, RUN_ACCEL = 0.18, TURN_RATE = 0.26;
const DRIBBLE_PACE = 0.94, HOLD_PACE = 0.6;   // slower with the ball at the feet, or in the hands
const SPRINT_PACE = 1.25;                     // the man under control, while his stamina lasts
const SPRINT_STEPS = 200, REST_STEPS = 420;   // steps that empty a full stamina, and that fill an empty one
const BODY = 24;                              // players closer than this push each other apart
const GRAVITY = 0.35, ROLL = 0.985, AIR = 0.996, BOUNCE = 0.58;

const REACH = 42, REACH_Z = 40;               // how far, and how high, a foot gets to the ball
const FAST_BALL = 9, BLOCK_REACH = 24;        // opponents cut out a pass, or any ball this fast, only from close by
const STEAL_REACH = 18;                       // an opponent this near, and nearer than the dribbler, may take it
const STEAL_CHANCE = 0.2;                     // each step, for an average tackler with full skill
const HEAD_REACH = 32, HEAD_Z = 92;
const TOUCH_EVERY = 11, TOUCH_LEAD = 30;      // dribble: steps between touches, distance knocked ahead
const TIGHT_LEAD = 17, TIGHT_NEAR = 110;      // the lead with an opponent this near
const CLOSE_PULL = 0.14, CLOSE_GRIP = 0.4;    // close control when turning, stopping or trapping
const CHARGE_STEPS = 45;                      // holding a button this long gives full power
const SHOT_TAP = 0.6;                         // the power of a shot at goal that is only tapped
const WILD_POWER = 0.9;                       // a shot held beyond this clears the bar now and then
const LOFT_POWER = 0.45;                      // a pass held beyond this goes through the air
const BUTTONS = ['pass', 'shoot', 'through'];
const KICK_BUFFER = 14;                       // a kick released just before the ball arrives still counts
const KICK_FREE = 16;                         // steps after a kick when the kicker leaves the ball alone
const LOST_FREE = 26;                         // the same for a player who has just been robbed

const SLIDE_STEPS = 20, SLIDE_SPEED = 7.4, SLIDE_REACH = 30;
const DIVE_STEPS = 14, DIVE_SPEED = 6.4;
const DOWN_STEPS = 46;                        // a slide, fall or dive lasts this long in all
const HAND_REACH = 27, HAND_Z = 88, DIVE_REACH = 52;
const HOLD_LIMIT = 300;                       // the keeper has to release the ball by then
const DEAD_STEPS = 80, GOAL_STEPS = 270, FOUL_STEPS = 110, BREAK_STEPS = 260;
const TAKE_LIMIT = 600;                       // a set piece not taken by then is taken anyway
const FREE_LIFT = 6, FREE_SPEED = 17;
const THROW_Z = 86, THROW_RANGE = 430;
const HALF_STEPS = 60 * 120;                  // two minutes of play stand for 45
const ADDED_STEPS = 60 * 8;                   // the most the referee waits for an attack to finish
const PASS_LIFE = 110;                        // after this long a pass is just a loose ball
const PATH_STEP = 4, PATH_LEN = 30;           // look-ahead of the ball, sampled every 4 steps

// how good a side is: running pace, time taken over decisions, size of shooting errors, how far
// up the pitch (as a share of it, from the own goal) it goes to win the ball, how tightly it marks,
// how readily it wins the ball off a dribbler, how close it keeps the ball when pressed, how far its
// keeper reaches and how quickly he reacts, how near a lone attacker brings him off his line, and how far he
// reaches for a ball at someone's feet, as a share of his usual reach
const FULL_SKILL = { pace: 1, delay: 1, error: 1, press: 1, tight: 0.65, tackle: 3, close: 1, keeper: 1, rush: 270, smother: 1 };
const CPU_LEVELS = [
  { pace: 0.75, delay: 3.2, error: 2.3, press: 0.4, tight: 0.05, tackle: 0.25, close: 0, keeper: 0.8, rush: 130, smother: 0.5 },
  { pace: 0.78, delay: 2.8, error: 2.1, press: 0.47, tight: 0.12, tackle: 0.3, close: 0, keeper: 0.82, rush: 140, smother: 0.5 },
  { pace: 0.86, delay: 1.9, error: 1.75, press: 0.6, tight: 0.27, tackle: 0.5, close: 0.1, keeper: 0.72, rush: 160, smother: 0.6 },
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const offset = (o, a, r) => ({ x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r });
// Chance comes from a seed that travels with the match, so a guest who plays on from a snapshot
// gets the same shots and the same decisions as the host.
let seed = Math.floor(Math.random() * 2 ** 32);
function random() {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
}

const strikerOf = team => team * TEAM_SIZE + TEAM_SIZE - 1;
const ownLine = dir => dir > 0 ? 0 : PITCH_L;    // goal line defended by a side attacking in dir
const holding = p => p.act === 'hold' || p.act === 'throw';   // ball in hand

// ---- kicks: the velocity to give the ball, and the player it is meant for ----

const launch = (a, speed, vz, to) => ({ vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, vz, to });
const shotVelocity = (a, power) => launch(a, 14 + 7 * power, 1.5 + 7.5 * power);

// along the ground, weighted to arrive at walking pace, a little ahead of a running man
function rollTo(p, m) {
  let to = m, speed = 0;
  for (let i = 0; i < 2; i++) {
    const d = dist(p, to);
    speed = clamp(4.2 + d * (1 - ROLL), 7, 17);
    const t = -Math.log(Math.max(0.1, 1 - d * (1 - ROLL) / speed)) / (1 - ROLL);
    to = { x: m.x + m.vx * t * 0.7, y: m.y + m.vy * t * 0.7 };
  }
  return launch(angleTo(p, to), speed, 0, m.id);
}

// through the air, dropping just in front of him
function loftTo(p, m) {
  const vz = clamp(4.2 + dist(p, m) / 170, 5.5, 9.5), t = 2 * vz / GRAVITY;
  const to = { x: m.x + m.vx * t * 0.6, y: m.y + m.vy * t * 0.6 };
  return launch(angleTo(p, to), clamp(dist(p, to) / t * 1.02, 4, 18), vz, m.id);
}

// a free kick at goal has to clear the wall and still dip under the bar
function overWall(v) {
  const speed = Math.hypot(v.vx, v.vy);
  return { ...v, vz: clamp(v.vz, FREE_LIFT, FREE_LIFT + 1.5), vx: v.vx / speed * FREE_SPEED, vy: v.vy / speed * FREE_SPEED };
}

// from over the head to a man's feet
function throwTo(p, m) {
  const t = 29;                               // steps a ball thrown at this angle stays up
  const to = { x: m.x + m.vx * t * 0.5, y: m.y + m.vy * t * 0.5 };
  return launch(angleTo(p, to), clamp(dist(p, to) / t, 4, 14), 2.5, m.id);
}

// what a snapshot holds: these fields as they are, and for each player a row of numbers
const MATCH_FIELDS = ['score', 'dirs', 'half', 'clock', 'state', 'timer', 'setPiece', 'spotKick', 'nextKickoff',
  'owner', 'lastTeam', 'toucher', 'passTo', 'through', 'kickTimer', 'control', 'ball', 'shootout'];
const PLAYER_FIELDS = ['x', 'y', 'vx', 'vy', 'face', 'run', 'actAge', 'touchIn', 'kickAge', 'headed', 'cool', 'think'];
const ACTS = [null, 'slide', 'fall', 'dive', 'hold', 'throw', 'knees'];
const round3 = v => Math.round(v * 1000) / 1000;

// how far a man's mark is from the average, -1 to 1
const edge = (p, mark) => (p.stats[mark] - 5) / 4;

const PENALTIES = 5;                          // each, before it goes on until one side is ahead

class Sim {
  // per team a skill and a list of players (see teams.js); a knockout match goes to penalties
  constructor({ skills = [FULL_SKILL, FULL_SKILL], squads = [[], []], knockout = false } = {}) {
    this.skills = skills;
    this.squads = squads;
    this.knockout = knockout;
    this.shootout = null;                     // { goals, taken } per team, once it has come to penalties
    this.score = [0, 0];
    this.dirs = [1, -1];                      // the way each team attacks
    this.half = 1;
    this.clock = 0;                           // steps played in this half
    this.events = [];                         // sounds and effects; the scene drains it
    this.players = [];
    for (let i = 0; i < TEAM_SIZE * 2; i++) this.players.push(this.newPlayer(i));
    // what each human side is doing: the player under control and the button being charged
    this.control = [0, 1].map(team => ({ active: strikerOf(team), btn: null, power: 0, spent: true, press: false, sprint: false, stamina: 1 }));
    this.ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    this.through = false;                     // the last pass was into space: its man runs on to meet it
    this.toucher = 0;                         // the last man to play the ball, who gets the goal
    this.spotKick = null;                     // a penalty on its way: { guessed }
    this.kickoff(0);
  }

  // The whole match as plain data, and back. The result shares objects with the match, so it has
  // to be sent or turned into text at once.
  save() {
    const s = { seed };
    for (const f of MATCH_FIELDS) s[f] = this[f];
    s.players = this.players.map(p => [
      ...PLAYER_FIELDS.map(f => round3(Number(p[f]))), ACTS.indexOf(p.act), p.spot && [round3(p.spot.x), round3(p.spot.y)], p.queued,
    ]);
    return s;
  }

  load(s) {
    seed = s.seed;
    for (const f of MATCH_FIELDS) this[f] = s[f];
    s.players.forEach((row, i) => {
      const p = this.players[i], [act, spot, queued] = row.slice(PLAYER_FIELDS.length);
      PLAYER_FIELDS.forEach((f, k) => { p[f] = row[k]; });
      Object.assign(p, { act: ACTS[act], spot: spot && { x: spot[0], y: spot[1] }, queued, dir: this.dirs[p.team] });
    });
  }

  newPlayer(i) {
    return {
      id: i, team: i < TEAM_SIZE ? 0 : 1, role: i % TEAM_SIZE, stats: this.squads[i < TEAM_SIZE ? 0 : 1][i % TEAM_SIZE] || AVERAGE, dir: this.dirs[i < TEAM_SIZE ? 0 : 1],
      x: 0, y: 0, vx: 0, vy: 0, face: 0,
      run: 0,                                 // distance covered, drives the running animation
      queued: null,                           // kick waiting for the ball
      act: null, actAge: 0,                   // one of ACTS
      touchIn: 0, kickAge: 999, headed: false,
      cool: 0,                                // steps during which this player leaves the ball alone
      think: 0, spot: null,                   // AI: steps to the next decision, current position to take
    };
  }

  kickoff(team) {
    for (const p of this.players) {
      p.dir = this.dirs[p.team];
      const home = formationSpot(p, 0.5, 0.5, 0);
      const own = Math.min(Math.abs(home.x - ownLine(p.dir)) * 0.72, PITCH_L / 2 - CIRCLE_R - 10);
      Object.assign(p, {
        x: ownLine(p.dir) + p.dir * own, y: home.y, vx: 0, vy: 0, face: p.dir > 0 ? 0 : Math.PI,
        queued: null, act: null, cool: 0, spot: null,
      });
    }
    this.control[1 - team].active = strikerOf(1 - team);
    this.giveBall({ kind: 'kickoff', team, x: PITCH_L / 2, y: MID_Y, taker: strikerOf(team) });
  }

  // ---- set pieces ----
  //
  // this.setPiece = { kind, team, x, y, taker, left } from the whistle until the ball is
  // played. First the players take their places (state 'out'); then the state is 'play',
  // the taker stands over the ball and can only turn and kick, and the others keep away.

  award(kind, team, x, y, wait = DEAD_STEPS) {
    this.stop('out', wait);
    const taker = kind === 'goalkick' ? team * TEAM_SIZE : this.nearestOutfield(team, { x, y }).id;
    this.setPiece = { kind, team, x, y, taker };
    this.events.push({ type: 'out', kind, team });
  }

  giveBall(piece) {
    const taker = this.players[piece.taker];
    Object.assign(this.ball, { x: piece.x, y: piece.y, z: 0, vx: 0, vy: 0, vz: 0 });
    Object.assign(taker, this.takerSpot(piece), { vx: 0, vy: 0, act: null, cool: 0, queued: null, think: 40 });
    taker.face = angleTo(taker, piece);
    if (piece.kind === 'throw') this.start(taker, 'throw', taker.face);
    this.setPiece = { ...piece, left: TAKE_LIMIT };
    this.state = 'play';                      // play | out | goal | miss | half | full
    this.timer = 0;
    this.kickTimer = 999;                     // steps since the ball was last kicked
    this.loosen(piece.team);
    this.owner = this.toucher = piece.taker;
    this.control[piece.team].active = piece.taker;
    if (piece.kind === 'penalty') this.control[1 - piece.team].active = (1 - piece.team) * TEAM_SIZE;
  }

  // where the taker stands: behind the ball, facing the way he is likely to play it
  takerSpot({ kind, team, x, y }) {
    const dir = this.dirs[team], centre = { x: PITCH_L / 2, y: MID_Y };
    const ahead = kind === 'kickoff' || kind === 'goalkick' ? { x: x + dir, y }
      : kind === 'throw' ? { x, y: MID_Y }
      : kind === 'corner' ? centre : { x: ownLine(-dir), y: MID_Y };
    return offset({ x, y }, angleTo({ x, y }, ahead), kind === 'throw' ? -6 : -26);
  }

  // how far the other side has to stay from the ball
  clearance() {
    return this.setPiece.kind === 'throw' ? 70 : CIRCLE_R;
  }

  isTaking(p) {
    return this.setPiece !== null && this.owner === p.id;
  }

  // everyone but the taker and the keepers stays out of the box for a penalty
  boxIsClear() {
    const line = ownLine(-this.dirs[this.setPiece.team]);
    return this.players.every(p => !p.role || p.id === this.setPiece.taker || Math.abs(p.x - line) > BOX_L);
  }

  foul(by, on) {
    const { x, y } = on;
    if (this.inOwnBox(by, on)) this.award('penalty', on.team, ownLine(by.dir) + by.dir * SPOT_X, MID_Y, FOUL_STEPS);
    else this.award('freekick', on.team, clamp(x, 30, PITCH_L - 30), clamp(y, 30, PITCH_W - 30), FOUL_STEPS);
  }

  // inputs[team]: { x, y: -1..1 stick, pass, shoot, through, sprint: held buttons }, or null for a CPU side
  step(inputs) {
    if (++this.kickTimer > PASS_LIFE) this.passTo = -1;
    if (this.kickTimer > 60) this.spotKick = null;   // off the post: the keeper is free to move again
    this.path = this.predictBall();
    const orders = thinkAll(this, inputs);
    for (const team of [0, 1]) if (inputs[team]) this.readButtons(team, inputs[team]);
    for (const p of this.players) this.movePlayer(p, orders[p.id]);
    this.separate();
    if (this.state === 'play') this.playBall(orders);
    else if (this.heldBy()) this.carry(this.heldBy());     // a penalty he has caught
    if (!this.heldBy()) {
      // two half steps, so a hard shot cannot tunnel through a post
      this.moveBall(0.5);
      this.moveBall(0.5);
    }
    if (this.state !== 'play') this.waitForRestart();
    this.keepTime();
  }

  waitForRestart() {
    this.timer--;
    if (this.state === 'out') {
      const piece = this.setPiece, taker = this.players[piece.taker];
      const ready = !taker.act && dist(taker, this.takerSpot(piece)) < 16 && (piece.kind !== 'penalty' || this.boxIsClear());
      if (this.timer <= 0 && (ready || this.timer < -300)) this.giveBall(piece);
    } else if (this.timer > 0 || this.state === 'full') {
      return;
    } else if (this.shootout) {
      this.nextPenalty();
    } else if (this.state === 'goal') {
      if (this.clock >= HALF_STEPS) this.whistle();
      else this.kickoff(this.nextKickoff);
    } else {
      this.half = 2;
      this.clock = 0;
      this.dirs = [-1, 1];
      this.kickoff(1);
    }
  }

  // The half ends when time is up, but not in the middle of an attack or before a penalty.
  keepTime() {
    if (this.state === 'half' || this.state === 'full' || this.state === 'goal' || this.shootout) return;
    this.clock++;
    if (this.clock < HALF_STEPS || this.spotKick) return;
    if (this.setPiece && this.setPiece.kind === 'penalty') return;
    const at = this.setPiece || this.ball, team = this.setPiece ? this.setPiece.team : this.lastTeam;
    const attack = (at.x - PITCH_L / 2) * this.dirs[team] > PITCH_L / 2 - 500;
    if (!attack || this.clock > HALF_STEPS + ADDED_STEPS) this.whistle();
  }

  whistle() {
    const draw = this.half === 2 && this.knockout && this.score[0] === this.score[1];
    const state = this.half === 1 || draw ? 'half' : 'full';
    for (const p of this.players) if (holding(p)) p.act = null;
    this.stop(state, BREAK_STEPS);
    const last = this.events[this.events.length - 1];
    if (last && last.type === 'out') this.events.pop();          // one whistle, not two
    this.events.push({ type: draw ? 'shootout' : state });
    if (draw) this.shootout = { goals: [0, 0], taken: [0, 0] };
  }

  // ---- penalty shootout ----

  // Both sides shoot at the same goal, so whoever is next attacks to the right. Nobody walks
  // there: the players are put in their places.
  nextPenalty() {
    const { goals, taken } = this.shootout;
    const left = t => Math.max(PENALTIES, ...taken) - taken[t];
    if (goals[0] > goals[1] + left(1) || goals[1] > goals[0] + left(0)) {
      for (const p of this.players) if (holding(p)) p.act = null;
      this.stop('full', BREAK_STEPS);
      this.events.push({ type: 'full' });
      return;
    }
    const team = taken[0] > taken[1] ? 1 : 0, keeper = (1 - team) * TEAM_SIZE;
    this.dirs = team ? [-1, 1] : [1, -1];
    this.stop('out', DEAD_STEPS);
    const piece = { kind: 'penalty', team, x: PITCH_L - SPOT_X, y: MID_Y, taker: team * TEAM_SIZE + TEAM_SIZE - 1 - taken[team] % (TEAM_SIZE - 1) };
    this.setPiece = piece;
    for (const p of this.players) {
      p.dir = this.dirs[p.team];
      const spot = p.id === piece.taker ? this.takerSpot(piece)
        : p.id === keeper ? { x: PITCH_L - 14, y: MID_Y }
        : p.role ? setPieceSpot({ piece, ours: p.team === team, dir: p.dir }, p) : { x: PITCH_L - BOX_L, y: MID_Y - BOX_HALF - 60 };
      Object.assign(p, spot, { vx: 0, vy: 0, act: null, queued: null, cool: 0, spot: null, face: p.id === keeper ? Math.PI : 0 });
    }
    Object.assign(this.ball, { x: piece.x, y: piece.y, z: 0, vx: 0, vy: 0, vz: 0 });
    this.events.push({ type: 'out', kind: 'penalty', team });
  }

  // scored, saved, wide or left lying
  endPenalty(scored) {
    const team = this.dirs.indexOf(1);
    this.shootout.taken[team]++;
    if (scored) this.shootout.goals[team]++;
    this.stop(scored ? 'goal' : 'miss', FOUL_STEPS);
    this.events.push({ type: 'penalty', team, scored });
  }

  // While a goal is celebrated: the side that scored and the man of the moment. After an own
  // goal that is the striker.
  party() {
    if (this.state !== 'goal') return null;
    const team = this.dirs.indexOf(this.ball.x > PITCH_L / 2 ? 1 : -1), by = this.players[this.toucher];
    return { team, hero: by.team === team ? by : this.players[strikerOf(team)] };
  }

  heldBy() {
    const p = this.players[this.owner];
    return p && holding(p) ? p : null;
  }

  // ---- players ----

  movePlayer(p, o) {
    p.kickAge++;
    if (p.touchIn > 0) p.touchIn--;
    if (p.cool > 0) p.cool--;
    if (p.queued && --p.queued.ttl <= 0) p.queued = null;
    if (p.act && !holding(p)) this.lunge(p);
    else {
      const pace = this.isTaking(p) ? 0 : RUN_SPEED * this.skills[p.team].pace * (1 + 0.07 * edge(p, 'pace')) * (p.act === 'hold' ? HOLD_PACE : this.owner === p.id ? DRIBBLE_PACE : 1)
        * (this.control[p.team].sprint && this.control[p.team].active === p.id ? SPRINT_PACE : 1);
      const len = Math.hypot(o.x, o.y), k = len > 1 ? 1 / len : 1;
      p.vx += (o.x * k * pace - p.vx) * RUN_ACCEL;
      p.vy += (o.y * k * pace - p.vy) * RUN_ACCEL;
      const look = len > 0.2 ? Math.atan2(o.y, o.x) : o.look;
      if (look !== undefined) p.face = wrapAngle(p.face + clamp(wrapAngle(look - p.face), -TURN_RATE, TURN_RATE));
    }
    const ox = p.x, oy = p.y;
    this.shift(p, p.vx, p.vy);
    if (p.act === 'hold') {                   // stays in the box with the ball in hand
      p.x = p.dir > 0 ? Math.min(p.x, BOX_L - 20) : Math.max(p.x, PITCH_L - BOX_L + 20);
      p.x = clamp(p.x, 12, PITCH_L - 12);
      p.y = clamp(p.y, MID_Y - BOX_HALF + 20, MID_Y + BOX_HALF - 20);
    }
    if (holding(p)) p.actAge++;
    if (this.setPiece && this.state === 'play' && this.setPiece.team !== p.team) this.backOff(p);
    p.run += Math.hypot(p.x - ox, p.y - oy);
  }

  // the other side is walked back from a set piece
  backOff(p) {
    const d = dist(p, this.setPiece), short = this.clearance() - d;
    if (short <= 0 || d === 0) return;
    const step = Math.min(short, RUN_SPEED) / d;
    this.shift(p, (p.x - this.setPiece.x) * step, (p.y - this.setPiece.y) * step);
  }

  shift(p, dx, dy) {
    const ox = p.x, oy = p.y;
    p.x = clamp(p.x + dx, -EDGE_X + 20, PITCH_L + EDGE_X - 20);
    p.y = clamp(p.y + dy, -EDGE_Y + 20, PITCH_W + EDGE_Y - 20);
    if (this.inGoal(p.x, p.y, 10)) {
      // slide along whichever side of the goal was hit
      if (this.inGoal(ox, p.y, 10)) p.y = oy;
      else p.x = ox;
    }
  }

  start(p, act, face) {
    Object.assign(p, { act, actAge: 0, face, queued: null });
  }

  // slides and dives carry the player along; afterwards, and after a fall, he has to get up
  lunge(p) {
    const going = p.act === 'slide' ? SLIDE_STEPS : p.act === 'dive' ? DIVE_STEPS : 0;
    if (p.actAge < going) {
      const v = p.act === 'dive' ? DIVE_SPEED : SLIDE_SPEED * (1 - p.actAge / SLIDE_STEPS * 0.5);
      p.vx = Math.cos(p.face) * v;
      p.vy = Math.sin(p.face) * v;
    } else {
      const drag = p.act === 'knees' ? 0.95 : 0.8;
      p.vx *= drag;
      p.vy *= drag;
    }
    if (++p.actAge >= DOWN_STEPS) p.act = null;
  }

  separate() {
    const ps = this.players;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const dx = ps[j].x - ps[i].x, dy = ps[j].y - ps[i].y, d = Math.hypot(dx, dy);
        if (d >= BODY || d === 0) continue;
        const push = (BODY - d) / d / 4;       // half the overlap per step, shared between the two
        this.shift(ps[i], -dx * push, -dy * push);
        this.shift(ps[j], dx * push, dy * push);
      }
    }
  }

  // is this point inside the footprint of either goal, grown by pad?
  inGoal(x, y, pad) {
    const behind = x < 0 ? -x : x - PITCH_L;
    return behind > 0 && behind < GOAL_DEPTH + pad && Math.abs(y - MID_Y) < GOAL_HALF + pad;
  }

  inOwnBox(p, at) {
    return Math.abs(at.x - ownLine(p.dir)) < BOX_L && Math.abs(at.y - MID_Y) < BOX_HALF;
  }

  // ---- human control ----

  // With the ball, or with it on the way, the buttons charge a kick. Without it, pass changes
  // player and shoot slides in.
  readButtons(team, inp) {
    const c = this.control[team], owner = this.players[this.owner];
    // the keeper is only yours with the ball, or to face a penalty
    if (c.active % TEAM_SIZE === 0 && this.owner !== c.active && !this.spotKick && !(this.setPiece && this.setPiece.kind === 'penalty')) {
      c.active = this.nearestOutfield(team, this.ball).id;
    }
    const p = this.players[c.active];
    const lost = owner ? owner.team !== team : dist(p, this.ball) > 220 && this.passTo !== c.active;
    const held = BUTTONS.find(b => inp[b]);
    if (!held) c.spent = false;
    c.press = this.state === 'play' && lost && Boolean(inp.through);    // calls a team-mate to the ball
    // sprinting empties the stamina; it fills up again only once the button is let go
    c.sprint = this.state === 'play' && Boolean(inp.sprint) && c.stamina > 0 && Math.hypot(inp.x, inp.y) > 0.2;
    c.stamina = clamp(c.stamina + (c.sprint ? -1 / SPRINT_STEPS : inp.sprint ? 0 : 1 / REST_STEPS), 0, 1);
    if (this.state !== 'play' || (c.btn && lost)) {
      c.spent = Boolean(held);                // a button held since before the restart does not take it
      c.btn = null;
      c.power = 0;
    } else if (c.btn) {
      if (inp[c.btn]) c.power = Math.min(1, c.power + 1 / CHARGE_STEPS);
      else {
        p.queued = { kind: c.btn, power: c.power, ttl: KICK_BUFFER };
        c.btn = null;
        c.power = 0;
      }
    } else if (!c.spent && held) {
      if (!lost) c.btn = inp.shoot ? 'shoot' : held;
      else {
        c.spent = true;                       // pressing on into winning the ball back kicks nothing
        if (inp.pass && p.role) this.changePlayer(team);
        else if (inp.shoot && p.role && !p.act && !this.setPiece) this.start(p, 'slide', p.face);
      }
    }
    // never leave the human with someone far from the play
    if (this.state === 'play' && lost && p.role && dist(p, this.ball) > 480) {
      const near = this.nearestOutfield(team, this.ball);
      if (dist(near, this.ball) < dist(p, this.ball) - 150) c.active = near.id;
    }
  }

  changePlayer(team) {
    const c = this.control[team];
    const others = this.players.filter(p => p.team === team && p.role > 0 && p.id !== c.active && !p.act);
    const best = others.sort((a, b) => intercept(this, a).t - intercept(this, b).t)[0];
    if (best) c.active = best.id;
  }

  // ---- the ball and the players ----

  // the ball goes where the hands go
  carry(p) {
    const high = p.act === 'throw';
    Object.assign(this.ball, offset(p, p.face, high ? 4 : 15), { z: high ? THROW_Z : 34, vx: p.vx, vy: p.vy, vz: 0 });
  }

  playBall(orders) {
    const b = this.ball, piece = this.setPiece, holder = this.heldBy();
    if (piece || holder) {                    // nobody can challenge: the man in charge just plays it
      const p = this.players[this.owner];
      const late = piece ? --piece.left <= 0 : p.actAge > HOLD_LIMIT;
      if (late && !p.queued) p.queued = { kind: 'shoot', power: 0.6, ttl: 5 };
      if (p.queued) this.kick(p, orders[p.id]);
      else if (holder) this.carry(p);
      return;
    }
    for (const p of this.players) {
      if (p.act === 'slide' && p.actAge < SLIDE_STEPS) this.slideIn(p);
      else if (p.role === 0 && this.saveBall(p)) {
        if (this.shootout) {
          this.endPenalty(false);
          if (holding(p)) this.owner = p.id;
        }
        return;
      }
      if (this.state !== 'play') return;      // that was a foul
    }
    if (this.shootout) {                      // nobody follows it up
      if (this.kickTimer > 110) this.endPenalty(false);
      return;
    }
    this.settleOwner();
    const owner = this.players[this.owner];
    if (owner) {
      if (owner.queued) this.kick(owner, orders[owner.id]);
      else this.dribble(owner);
    } else if (b.z > REACH_Z && b.z < HEAD_Z) {
      const p = this.players.find(q => q.queued && !q.act && !q.cool && dist(q, b) < HEAD_REACH);
      if (p) this.kick(p, orders[p.id], true);
    }
  }

  reachOf(p) {
    const b = this.ball;
    if (p.cool || p.act || b.z > REACH_Z) return 0;
    const cutOut = p.team !== this.lastTeam && this.owner < 0 && (this.passTo >= 0 || Math.hypot(b.vx, b.vy) > FAST_BALL);
    return cutOut ? BLOCK_REACH : REACH;
  }

  // The dribbler keeps the ball while it is within reach, unless an opponent gets to it closer.
  settleOwner() {
    const b = this.ball, owner = this.players[this.owner];
    const near = this.players.filter(p => dist(p, b) < this.reachOf(p)).sort((p, q) => dist(p, b) - dist(q, b));
    let next = near[0];
    if (owner && near.includes(owner)) {
      const thief = near.find(p => p.team !== owner.team);
      // a tackle takes a moment, so a quick dribbler can still get away
      const duel = thief ? edge(thief, 'duel') - edge(owner, 'duel') : 0, reach = STEAL_REACH * (1 + 0.2 * duel);
      const wins = thief && dist(thief, b) < reach && dist(thief, b) + 6 < dist(owner, b)
        && random() < STEAL_CHANCE * this.skills[thief.team].tackle * (1 + 0.4 * duel);
      next = wins ? thief : owner;
      if (next === thief) {
        owner.cool = LOST_FREE;
        this.events.push({ type: 'tackle' });
      }
    }
    this.setOwner(next ? next.id : -1);
  }

  setOwner(id) {
    if (id === this.owner) return;
    this.owner = id;
    if (id < 0) return;
    this.spotKick = null;
    const p = this.players[id];
    const won = p.team !== this.lastTeam;
    this.lastTeam = p.team;
    this.toucher = id;
    this.passTo = -1;
    p.think = 8 * this.skills[p.team].delay;
    this.control[p.team].active = id;
    if (won) {                                // the side that lost it gets its nearest man
      const c = this.control[1 - p.team];
      c.active = this.nearestOutfield(1 - p.team, p).id;
    }
  }

  // nobody has the ball; team was the last to touch it
  loosen(team) {
    this.spotKick = null;
    this.owner = -1;
    this.passTo = -1;
    this.lastTeam = team;
  }

  nearestOutfield(team, at) {
    const far = p => dist(p, at) + (p.act ? 400 : 0);      // rather not someone on the ground
    return this.players.filter(p => p.team === team && p.role > 0).sort((p, q) => far(p) - far(q))[0];
  }

  slideIn(p) {
    const b = this.ball, owner = this.players[this.owner];
    const foot = offset(p, p.face, 16);
    if (b.z < 30 && !p.cool && dist(foot, b) < SLIDE_REACH * (1 + 0.15 * edge(p, 'duel'))) {
      const a = p.face + (random() - 0.5) * 0.8;
      Object.assign(b, { vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, vz: 1.5 });
      p.cool = 12;
      this.loosen(p.team);
      this.toucher = p.id;
      if (owner && owner.team !== p.team) owner.cool = LOST_FREE;
      this.events.push({ type: 'tackle' });
    }
    if (owner && owner.team !== p.team && this.owner === owner.id && dist(foot, owner) < 20) {
      this.start(owner, 'fall', owner.face);
      this.foul(p, owner);                    // the man and not the ball
    }
  }

  // hands: only the keeper, only in his own box, and not on a team-mate's dribble
  saveBall(p) {
    const b = this.ball, owner = this.players[this.owner];
    if (p.cool || p.act === 'fall' || p.act === 'slide' || !this.inOwnBox(p, b)) return false;
    if (owner && owner.team === p.team) return false;
    const { keeper, smother } = this.skills[p.team], reach = keeper * (owner ? smother : 1);
    let d = dist(p, b), top = HAND_Z;
    if (p.act === 'dive') {                   // the whole stretched body, from the feet to the hands
      const along = clamp((b.x - p.x) * Math.cos(p.face) + (b.y - p.y) * Math.sin(p.face), 0, DIVE_REACH * reach);
      d = Math.hypot(b.x - p.x - Math.cos(p.face) * along, b.y - p.y - Math.sin(p.face) * along);
      top = HAND_Z - 14;
    }
    const hands = edge(p, 'keep');
    if (d > HAND_REACH * reach * (1 + 0.12 * hands) || b.z > top) return false;
    const speed = Math.hypot(b.vx, b.vy);
    if (owner) owner.cool = LOST_FREE;
    this.events.push({ type: 'save' });
    if (random() < 1.5 - speed / 15 + 0.15 * hands) {
      this.setOwner(p.id);
      this.start(p, 'hold', p.dir > 0 ? 0 : Math.PI);
      return true;
    }
    // too hot to hold: push it wide, round the post if it was going near one
    const side = b.y < MID_Y ? -1 : 1, round = Math.abs(b.y - MID_Y) > GOAL_HALF * 0.5;
    Object.assign(b, { vx: p.dir * (round ? -2.5 : speed * 0.25), vy: side * (round ? 10 : 4 + speed * 0.25), vz: 3 });
    p.cool = 14;
    this.loosen(p.team);
    return true;
  }

  kick(p, o, header = false) {
    const b = this.ball, q = p.queued, thrown = p.act === 'throw', penalty = this.setPiece && this.setPiece.kind === 'penalty';
    const v = q.v || (thrown ? this.aimThrow(p, o) : q.kind === 'pass' ? this.aimPass(p, o, q.power)
      : q.kind === 'through' ? this.aimThrough(p, o, q.power) : this.aimShot(p, o, q.power));
    if (!header && !thrown) this.applySkill(p, q.kind, v);
    const a = Math.atan2(v.vy, v.vx);
    if (header) {
      Object.assign(b, { vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, vz: q.kind === 'shoot' ? -0.8 : 1.5 });
    } else {
      Object.assign(b, { vx: v.vx, vy: v.vy, vz: v.vz });
      if (thrown) b.z = THROW_Z;
      else if (holding(p)) b.z = v.vz ? 20 : 8;
    }
    if (holding(p)) p.act = null;
    Object.assign(p, { face: a, kickAge: thrown ? 999 : 0, headed: header, queued: null, cool: p.role ? KICK_FREE : KICK_FREE * 2 });
    this.loosen(p.team);
    this.toucher = p.id;
    this.kickTimer = 0;
    this.setPiece = null;
    if (penalty) this.spotKick = { guessed: false };
    this.passTo = v.to === undefined ? -1 : v.to;
    this.through = q.kind === 'through';
    if (this.passTo >= 0) this.control[p.team].active = this.passTo;
    else if (!p.role) this.control[p.team].active = this.nearestOutfield(p.team, { x: p.x + v.vx * 40, y: p.y + v.vy * 40 }).id;
    this.events.push({ type: thrown ? 'touch' : 'kick', power: clamp(Math.hypot(v.vx, v.vy) / 20, 0.2, 1) });
  }

  // a good shooter hits it harder, a poor passer sends it a little astray
  applySkill(p, kind, v) {
    if (kind === 'shoot') {
      const k = 1 + 0.05 * edge(p, 'shot');
      v.vx *= k;
      v.vy *= k;
    } else if (v.to !== undefined) {
      const off = (random() + random() - 1) * 0.05 * (1 - edge(p, 'pass')), { vx, vy } = v;
      v.vx = vx * Math.cos(off) - vy * Math.sin(off);
      v.vy = vx * Math.sin(off) + vy * Math.cos(off);
    }
  }

  aimThrow(p, o) {
    const a = Math.hypot(o.x, o.y) > 0.2 ? Math.atan2(o.y, o.x) : p.face;
    const off = m => Math.abs(wrapAngle(angleTo(p, m) - a));
    const m = this.players.filter(q => q.team === p.team && q !== p && !q.act && dist(p, q) < THROW_RANGE && off(q) < 1.2)
      .sort((q, r) => off(q) - off(r))[0];
    return m ? throwTo(p, m) : launch(a, 10, 2.5);
  }

  // the stick picks a direction; the pass goes to the team-mate who best fits it
  // Into the space ahead of a team-mate running at goal, further the longer it was held, for
  // him to run onto. It still arrives rolling, so he meets it at a run.
  aimThrough(p, o, power) {
    const a = Math.hypot(o.x, o.y) > 0.2 ? Math.atan2(o.y, o.x) : p.face, goal = { x: ownLine(-p.dir), y: MID_Y };
    const foes = this.players.filter(q => q.team !== p.team);
    let best = null, bestScore = Infinity;
    for (const m of this.players) {
      if (m.team !== p.team || m === p || m.act || !m.role) continue;
      const d = dist(p, m), off = Math.abs(wrapAngle(angleTo(p, m) - a)), room = (goal.x - m.x) * p.dir;
      if (off > 0.8 || d < 60 || d > 900 || room < SPOT_X + 60) continue;
      const lead = Math.min(120 + 260 * power, room - SPOT_X);                       // short of the keeper
      const spot = offset(m, angleTo(m, { x: goal.x, y: MID_Y + (m.y - MID_Y) * 0.6 }), lead);   // bending in
      const score = off * 400 + d * 0.3 - (m.x - p.x) * p.dir * 0.4 + (laneGap(foes, p, spot) > 30 ? 0 : 250);
      if (score < bestScore) { best = { ...spot, vx: 0, vy: 0, id: m.id }; bestScore = score; }
    }
    return best ? rollTo(p, best) : launch(a, 9 + 6 * power, 0);
  }

  aimPass(p, o, power) {
    const a = Math.hypot(o.x, o.y) > 0.2 ? Math.atan2(o.y, o.x) : p.face;
    const loft = power > LOFT_POWER;
    const foes = this.players.filter(q => q.team !== p.team);
    let best = null, bestScore = Infinity;
    for (const m of this.players) {
      if (m.team !== p.team || m === p || m.act) continue;
      const d = dist(p, m), off = Math.abs(wrapAngle(angleTo(p, m) - a));
      if (off > 0.6 || d < 60 || d > 1100) continue;
      const score = off * 500 + (loft ? Math.abs(d - 350 - 700 * (power - LOFT_POWER)) : d) * 0.4 + (loft || laneGap(foes, p, m) > 22 ? 0 : 120) + (m.role ? 0 : 60);
      if (score < bestScore) { best = m; bestScore = score; }
    }
    if (best) return loft ? loftTo(p, best) : rollTo(p, best);
    return loft ? launch(a, 13, 7) : launch(a, 7.5 + 8.5 * power, 0);
  }

  // Aiming roughly at the goal is enough: up and down then choose the corner, and straight ahead
  // means the side the keeper has left open. Height comes from power, and too much may clear the bar.
  aimShot(p, o, power) {
    let a = Math.hypot(o.x, o.y) > 0.2 ? Math.atan2(o.y, o.x) : p.face;
    const gx = ownLine(-p.dir), corner = GOAL_HALF * 0.78;
    const toGoal = angleTo(p, { x: gx, y: MID_Y });
    const atGoal = Math.abs(wrapAngle(a - toGoal)) < 1 || Math.cos(a) * p.dir > 0.3;
    if (atGoal && Math.abs(gx - p.x) < 1000) {
      power = Math.max(power, SHOT_TAP);
      // no side chosen with the stick: the side the keeper has left open
      const keeper = this.players.find(q => q.team !== p.team && q.role === 0);
      const side = Math.abs(o.y) > 0.3 ? Math.sign(o.y) : keeper.y > MID_Y ? -1 : 1;
      a = angleTo(p, { x: gx, y: MID_Y + side * corner }) + (random() - 0.5) * (0.04 + 0.08 * power) * (1 - 0.5 * edge(p, 'shot'));
    }
    const v = shotVelocity(a, power);
    if (atGoal) {                             // no higher than this when it gets there
      const t = Math.abs(gx - p.x) / Math.max(1, Math.abs(v.vx)), top = GOAL_H * (power < WILD_POWER ? 0.65 : 0.5 + 0.6 * random());
      v.vz = Math.min(v.vz, top / t + GRAVITY * t / 2);
    }
    return this.setPiece && this.setPiece.kind === 'freekick' ? overWall(v) : v;
  }

  // Running straight, the ball is not glued to the player: each touch knocks it to a spot ahead
  // of where the player will be at the next one, and in between it simply rolls. Turning,
  // stopping or trapping a pass, the foot stays on the ball and steers it round in front.
  dribble(p) {
    const b = this.ball, fx = Math.cos(p.face), fy = Math.sin(p.face);
    const dx = b.x - p.x, dy = b.y - p.y;
    const ahead = dx * fx + dy * fy, aside = Math.abs(dx * fy - dy * fx);
    const running = Math.hypot(p.vx, p.vy) > RUN_SPEED * 0.6;
    const incoming = Math.hypot(b.vx - p.vx, b.vy - p.vy) > 5;
    // close control with someone at him
    const pressed = this.players.some(q => q.team !== p.team && dist(q, p) < TIGHT_NEAR);
    const lead = pressed ? TOUCH_LEAD - (TOUCH_LEAD - TIGHT_LEAD) * this.skills[p.team].close : TOUCH_LEAD;
    const toX = fx * lead - dx, toY = fy * lead - dy;
    b.vz = Math.min(b.vz, 0);

    if (!running || incoming || ahead < 4 || aside > 12) {
      b.vx += (p.vx + toX * CLOSE_PULL - b.vx) * CLOSE_GRIP;
      b.vy += (p.vy + toY * CLOSE_PULL - b.vy) * CLOSE_GRIP;
      if (p.touchIn === 0 && (running || incoming)) this.touch(p);
    } else if (p.touchIn === 0 && ahead < lead * 0.75) {
      const rolled = (1 - Math.pow(ROLL, TOUCH_EVERY)) / (1 - ROLL);   // distance per unit of speed
      b.vx = (p.vx * TOUCH_EVERY + toX) / rolled;
      b.vy = (p.vy * TOUCH_EVERY + toY) / rolled;
      this.touch(p);
    }
  }

  touch(p) {
    p.touchIn = TOUCH_EVERY;
    this.events.push({ type: 'touch' });
  }

  // one slice of free flight or roll; returns the speed of a bounce, or 0
  fly(b, dt) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    const drag = Math.pow(b.z > 0 ? AIR : ROLL, dt);
    b.vx *= drag;
    b.vy *= drag;
    if (b.z > 0 || b.vz > 0) b.vz -= GRAVITY * dt;
    if (b.z > 0) return 0;
    b.z = 0;
    const hit = -b.vz;
    if (hit <= 1.2) {
      if (b.vz < 0) b.vz = 0;
      return 0;
    }
    b.vz *= -BOUNCE;
    b.vx *= 0.86;
    b.vy *= 0.86;
    return hit;
  }

  // where the loose ball will be, every PATH_STEP steps; with a dribbler it is simply at his feet
  predictBall() {
    const b = { ...this.ball }, path = [{ x: b.x, y: b.y, z: b.z }];
    if (this.owner >= 0) return path;
    for (let i = 1; i < PATH_LEN; i++) {
      for (let k = 0; k < PATH_STEP; k++) this.fly(b, 1);
      path.push({ x: b.x, y: b.y, z: b.z });
    }
    return path;
  }

  moveBall(dt) {
    const b = this.ball, ox = b.x, oy = b.y, oz = b.z;
    const hit = this.fly(b, dt);
    if (hit) this.events.push({ type: 'bounce', power: Math.min(1, hit / 8) });
    if (b.z === 0 && Math.hypot(b.vx, b.vy) < 0.08) b.vx = b.vy = 0;

    if (this.state === 'goal') this.holdInNet();
    else {
      this.hitFrame(0);
      this.hitFrame(PITCH_L);
      if (this.state === 'play') this.checkLines();
      else if (b.z < GOAL_H && this.inGoal(b.x, b.y, BALL_R)) {
        if (oz >= GOAL_H) {                   // landed on the roof: bounce and roll off the back
          b.z = GOAL_H;
          b.vz *= -0.3;
          b.vx = (b.x < 0 ? -1 : 1) * Math.max(1.5, Math.abs(b.vx) * 0.8);
        } else {                              // side or back netting, from the outside
          b.x = ox; b.y = oy;
          b.vx *= -0.2; b.vy *= -0.2;
        }
      }
    }
    this.hitBoards();
  }

  hitFrame(gx) {
    const b = this.ball, r = BALL_R + POST_R;
    if (Math.abs(b.x - gx) > r) return;
    if (b.z < GOAL_H) {
      for (const py of [MID_Y - GOAL_HALF, MID_Y + GOAL_HALF]) {
        const dx = b.x - gx, dy = b.y - py, d = Math.hypot(dx, dy);
        if (d > 0 && d < r) this.bounceOff(dx / d, dy / d, r - d, 'y');
      }
    }
    if (Math.abs(b.y - MID_Y) < GOAL_HALF) {
      const dx = b.x - gx, dz = b.z + BALL_R - GOAL_H, d = Math.hypot(dx, dz);
      if (d > 0 && d < r) this.bounceOff(dx / d, dz / d, r - d, 'z');
    }
  }

  // reflect the ball in the x/<axis> plane off a surface with normal (nx, n2)
  bounceOff(nx, n2, depth, axis) {
    const b = this.ball, vel = 'v' + axis;
    b.x += nx * depth;
    b[axis] += n2 * depth;
    const into = b.vx * nx + b[vel] * n2;
    if (into >= 0) return;
    b.vx -= 1.7 * into * nx;
    b[vel] -= 1.7 * into * n2;
    if (into < -2) this.events.push({ type: 'post' });
  }

  // the whole ball has to be over the line
  checkLines() {
    const b = this.ball;
    const left = b.x < -BALL_R, right = b.x > PITCH_L + BALL_R;
    if (left || right) {
      const line = left ? 0 : PITCH_L, infield = left ? 1 : -1, side = b.y < MID_Y ? -1 : 1;
      const defending = this.dirs.indexOf(infield), scored = Math.abs(b.y - MID_Y) < GOAL_HALF && b.z + BALL_R < GOAL_H;
      if (this.shootout) this.endPenalty(scored);
      else if (scored) {
        this.score[1 - defending]++;
        this.nextKickoff = defending;
        this.stop('goal', GOAL_STEPS);
        this.events.push({ type: 'goal', team: 1 - defending, by: this.toucher });
      } else if (this.lastTeam === defending) {
        this.award('corner', 1 - defending, line + infield * 12, side < 0 ? 12 : PITCH_W - 12);
      } else {
        this.award('goalkick', defending, line + infield * (AREA_L - 10), MID_Y + side * AREA_HALF * 0.6);
      }
    } else if (b.y < -BALL_R || b.y > PITCH_W + BALL_R) {
      if (this.shootout) {
        this.endPenalty(false);
        return;
      }
      this.award('throw', 1 - this.lastTeam, clamp(b.x, 20, PITCH_L - 20), b.y < 0 ? 12 : PITCH_W - 12);
    }
  }

  stop(state, steps) {
    this.state = state;
    this.timer = steps;
    this.setPiece = null;
    this.loosen(this.lastTeam);
  }

  holdInNet() {
    const b = this.ball, left = b.x < PITCH_L / 2;
    const depth = left ? -b.x : b.x - PITCH_L;
    const maxDepth = GOAL_DEPTH - BALL_R, maxSide = GOAL_HALF - BALL_R, maxZ = GOAL_H - BALL_R * 2;
    if (depth > maxDepth) {
      b.x = left ? -maxDepth : PITCH_L + maxDepth;
      b.vx *= -0.12; b.vy *= 0.5;
    } else if (depth < BALL_R) {
      b.x = left ? -BALL_R : PITCH_L + BALL_R;
      b.vx = 0;
    }
    if (Math.abs(b.y - MID_Y) > maxSide) {
      b.y = clamp(b.y, MID_Y - maxSide, MID_Y + maxSide);
      b.vy *= -0.12;
    }
    if (b.z > maxZ) { b.z = maxZ; b.vz = Math.min(b.vz, 0); }
  }

  hitBoards() {
    const b = this.ball;
    const x = clamp(b.x, -EDGE_X, PITCH_L + EDGE_X), y = clamp(b.y, -EDGE_Y, PITCH_W + EDGE_Y);
    if (x !== b.x) { b.x = x; b.vx *= -0.4; }
    if (y !== b.y) { b.y = y; b.vy *= -0.4; }
  }
}
