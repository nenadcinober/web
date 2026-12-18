'use strict';

// Who moves the match on. The scene calls step(input) sixty times a second and draws .sim;
// underneath it is a match against the CPU, the hosted one, or the guest's copy of it. Nothing
// here knows about Phaser or the network: messages go out through send and come in by receive.

const SNAP_EVERY = 2;                         // steps between two snapshots
const RESENT = 6;                             // inputs repeated in every message, in case one is late
const MAX_AHEAD = 45;                         // steps the guest may run ahead of the last confirmed one
const AWAY_MS = 1000;                         // the host waits when nothing has come for this long

const NO_INPUT = { x: 0, y: 0, pass: false, shoot: false, through: false, sprint: false };

class CpuMatch {
  constructor(level, squads, knockout) {
    this.you = 0;
    this.sim = new Sim({ skills: [FULL_SKILL, CPU_LEVELS[level]], squads, knockout });
    this.events = this.sim.events;
    this.waiting = false;
  }

  step(input) { this.sim.step([input, null]); }

  idle() {}
}

// Runs the real match. Each step uses up one input of the guest's; when none has arrived he is
// taken to be still holding the last one.
class HostMatch {
  constructor(number, squads, send) {
    this.you = 0;
    this.number = number;                     // rematches count up, so that late messages can be told apart
    this.send = send;
    this.sim = new Sim({ squads });
    this.events = [];
    this.queue = [];
    this.newest = 0;                          // number of the last input received
    this.used = 0;                            // and of the last one played
    this.theirs = NO_INPUT;
    this.unsent = [];
    this.mine = packInput(this.theirs);
    this.steps = 0;
    this.heard = performance.now();
  }

  get waiting() { return performance.now() - this.heard > AWAY_MS; }

  receive(d) {
    if (d.t !== 'input' || d.m !== this.number || !Number.isInteger(d.n) || !Array.isArray(d.list) || !d.list.every(Array.isArray)) return;
    this.heard = performance.now();
    d.list.forEach((packed, i) => {
      const n = d.n - d.list.length + 1 + i;
      if (n <= this.newest || this.queue.length > MAX_AHEAD * 2) return;
      this.newest = n;
      this.queue.push({ n, ...unpackInput(packed) });
    });
  }

  step(input) {
    this.takeInput();
    // a queue that stays long is only delay: now and then play two at once
    if (this.queue.length > 5 || (this.queue.length > 2 && this.steps % 60 === 0)) this.takeInput(true);
    this.sim.step([input, this.theirs]);
    this.events.push(...this.sim.events);
    this.unsent.push(...this.sim.events);
    this.sim.events.length = 0;
    this.mine = packInput(input);
    this.idle();
  }

  takeInput(merge) {
    const next = this.queue.shift();
    if (!next) return;
    this.used = next.n;
    if (merge) {                              // do not lose a short press
      for (const b of BUTTONS) next[b] = next[b] || this.theirs[b];
    }
    this.theirs = next;
  }

  // all there is to do while waiting for the guest: let him know that the host is there
  idle() {
    if (++this.steps % SNAP_EVERY === 0) this.sendState();
  }

  sendState() {
    this.send({ t: 'state', m: this.number, at: this.steps, used: this.used, host: this.mine, sim: this.sim.save(), ev: this.unsent });
    this.unsent = [];
  }
}

// The guest does not wait for the host to confirm what he does: each snapshot is loaded and
// his inputs the host had not yet seen are played again on top of it. His own men so react at
// once, and whatever was guessed wrong is put right by the next snapshot.
class GuestMatch {
  constructor(number, squads, send) {
    this.you = 1;
    this.number = number;
    this.send = send;
    this.sim = new Sim({ squads });
    this.events = [];                         // what really happened, as told by the host
    this.inputs = [];                         // those the host has not confirmed
    this.n = 0;
    this.latest = null;                       // snapshot not yet loaded
    this.newest = -1;                         // step of the last one received
    this.host = NO_INPUT;
  }

  get waiting() { return this.inputs.length >= MAX_AHEAD; }

  receive(d) {
    if (d.t !== 'state' || d.m !== this.number || !isState(d)) return;
    // events count even from a snapshot that comes too late
    for (const e of d.ev) if (e) this.events.push({ ...e, power: clamp(Number(e.power) || 0, 0, 1) });
    if (d.at <= this.newest) return;
    this.newest = d.at;
    this.latest = d;
  }

  // true if there was something new
  sync() {
    const d = this.latest;
    if (!d) return false;
    this.latest = null;
    this.host = unpackInput(d.host);
    this.inputs = this.inputs.filter(i => i.n > d.used);
    this.sim.load(d.sim);
    for (const i of this.inputs) this.sim.step([this.host, i]);
    this.sim.events.length = 0;
    return true;
  }

  step(input) {
    const sent = { n: ++this.n, ...unpackInput(packInput(input)) };       // exactly what the host will get
    this.inputs.push(sent);
    this.sendInputs();
    this.sim.step([this.host, sent]);
    this.sim.events.length = 0;
  }

  // nothing new, but the host has to hear that the guest is there
  idle() { this.sendInputs(); }

  sendInputs() {
    this.send({ t: 'input', m: this.number, n: this.n, list: this.inputs.slice(-RESENT).map(packInput) });
  }
}

// The other side may send anything. This keeps numbers sane; what is still wrong after it makes
// the scene break off the match.
const isNumber = v => typeof v === 'number' && Math.abs(v) < 1e6;
function isState({ at, host, sim, ev }) {
  return isNumber(at) && Array.isArray(host) && Array.isArray(ev) && Boolean(sim && sim.ball && sim.control)
    && ['x', 'y', 'z', 'vx', 'vy', 'vz'].every(f => isNumber(sim.ball[f]))
    && Array.isArray(sim.players) && sim.players.length === TEAM_SIZE * 2
    && sim.players.every(row => Array.isArray(row) && PLAYER_FIELDS.every((f, k) => isNumber(row[k])));
}

const packInput = i => [Math.round(i.x * 100), Math.round(i.y * 100), (i.pass ? 1 : 0) + (i.shoot ? 2 : 0) + (i.through ? 4 : 0) + (i.sprint ? 8 : 0)];
const axis = v => clamp(Number(v) / 100 || 0, -1, 1);
const unpackInput = ([x, y, buttons]) => ({ x: axis(x), y: axis(y), pass: (buttons & 1) > 0, shoot: (buttons & 2) > 0, through: (buttons & 4) > 0, sprint: (buttons & 8) > 0 });
