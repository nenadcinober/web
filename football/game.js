'use strict';

const STEP_MS = 1000 / 60;
const PAINT_MS = 3;                            // of every frame, for the pictures not needed yet
const STICK_R = 70;
const DRIFT_FADE = 0.85, DRIFT_MAX = 150;     // how fast a correction is worked off, and when it is a jump
const BANNERS = { throw: 'AUT', corner: 'KORNER', goalkick: 'GOL-AUT', freekick: 'PREKRŠAJ', penalty: 'JEDANAESTERAC' };
const RADAR = { x: VIEW_W - 134, y: 14, w: 120, h: 52 };   // clear of a man taking a corner at either end
// the left hand on S and D with the thumb on the space bar for sprint, the right on the arrows; the
// old keys still work. The simulation's through ball is left without a button: players found it no use
const ACTION_KEYS = { pass: ['S', 'X'], shoot: ['D', 'C'] };
const PLAYER_BUTTONS = Object.keys(ACTION_KEYS);
const SPRINT_KEYS = ['SPACE', 'SHIFT'];
const SPRINT_STICK = 1.4;                     // on a touch screen the stick pushed this far out sprints

// Fingers on the screen, in game coordinates. Phaser drops moves that leave the canvas, but on
// a wide phone the thumbs rest on the bars beside it, so track them on the whole page instead.
const fingers = new Map();
function trackFingers(el) {
  const at = e => ({ x: game.scale.transformX(e.pageX) / RES, y: game.scale.transformY(e.pageY) / RES });
  const lift = e => fingers.delete(e.pointerId);
  el.addEventListener('pointerdown', e => {
    const { x, y } = at(e);
    fingers.set(e.pointerId, { x, y, downX: x, downY: y });
  });
  window.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) Object.assign(fingers.get(e.pointerId), at(e));
  });
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
}

class MatchScene extends Phaser.Scene {
  constructor() { super('match'); }

  // mode: cpu | host | guest; teams: the two sides, the one on the left first; contest: 'league' or 'cup' if
  // this match belongs to one; ground: the team at whose place they play
  init({ mode, teams, contest = null, number = 1, ground = teams[0] }) {
    this.hosts = teams.indexOf(ground);
    Object.assign(this, { mode, contest, number, teams: teams.map(id => TEAMS[id]) });
  }

  create() {
    Sound.use(this.sound);
    const send = d => Net.send(d);
    const squads = this.teams.map(t => t.players);
    this.match = this.mode === 'host' ? new HostMatch(this.number, squads, send)
      : this.mode === 'guest' ? new GuestMatch(this.number, squads, send) : new CpuMatch(Save.level, squads, this.contest === 'cup');
    this.sim = this.match.sim;
    this.you = this.match.you;
    this.outfits = dressPlayers(this, this.sim.players, this.teams);
    this.scorers = [];                        // [team, name] for every goal
    this.leaving = false;
    this.agreed = [false, false];             // to a rematch: you, and the other player
    this.gone = false;                        // the other player has left
    this.prev = this.snapshot();
    this.drift = this.sim.players.concat(this.sim.ball).map(() => ({ x: 0, y: 0, z: 0 }));
    this.acc = 0;
    this.rematch = false;                     // all buttons let go since the final whistle

    this.ground = new Grounds.Ground(this, [this.teams[this.hosts], this.teams[1 - this.hosts]]);
    this.goals = [new Goal(this, 0, -1), new Goal(this, PITCH_L, 1)];
    this.figures = this.sim.players.map(p => new Figure(this, p));
    this.ringG = this.add.ellipse(0, 0, 54, 25).setStrokeStyle(3.5, 0xffe14d, 0.95).setDepth(-400);
    this.ball = new Ball(this);
    this.unpainted = runningPictures(this.sim.players);
    this.markerG = this.add.graphics().setDepth(4000);
    this.nameText = hudText(this, 0, 0, '', 18).setScrollFactor(1).setDepth(4001);

    this.cameras.main.setZoom(ZOOM * RES).setBounds(LAND_X, LAND_TOP, LAND_W, LAND_BOTTOM - LAND_TOP);
    this.camX = this.sim.ball.x;
    // the lettering, radar and touch pads keep their size on a camera of their own
    this.hudCamera = this.cameras.add(0, 0, VIEW_W * RES, VIEW_H * RES).setOrigin(0, 0).setZoom(RES);
    this.sorted = new WeakSet();
    this.events.on('prerender', () => this.sortLayers());

    this.createHud();
    this.createControls();
    if (this.mode === 'cpu') {
      this.showBanner(`${this.teams[0].name}\n${this.teams[1].name}`, 52, 2000, this.you);
      return;
    }
    Net.on = { data: d => this.onMessage(d), close: () => this.onLeft() };
    this.showBanner(`TI SI ${this.teams[this.you].name}`, 56, 2500, this.you);
    if (!Net.playing) this.onLeft();
  }

  // The scene only changes at the end of the frame; until then nothing else may ask for a change.
  leaveTo(scene, data) {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.start(scene, data);
  }

  toMenu() { this.leaveTo('menu'); }

  restart(number = this.number) { this.leaveTo('match', { mode: this.mode, teams: this.teams.map(t => t.id), number }); }

  // ---- the other player ----

  onMessage(d) {
    if (d.t === 'again' && d.m === this.number) {
      this.agreed[1] = true;
      this.tryRematch();
    } else if (this.mode === 'guest' && d.t === 'state' && d.m > this.number) this.restart(d.m);     // the host has started the next one
    else this.match.receive(d);
  }

  onLeft() {
    this.gone = true;
    this.rematch = false;
    this.showPanel('PROTIVNIK JE OTIŠAO', PALE, this.endLabel());
  }

  tryRematch() {
    if (this.agreed[0] && this.agreed[1]) {
      if (this.mode === 'host') this.restart(this.number + 1);
    } else if (this.panelNote && this.agreed[0]) this.panelNote.setText('Čekam protivnika…');
    else if (this.panelNote && this.agreed[1]) this.panelNote.setText(`Protivnik želi revanš. ${this.endLabel()}`);
  }

  endLabel() {
    const to = this.gone ? 'izbornik' : this.contest ? 'nastavi' : 'nova utakmica';
    return this.touch ? `Dodir: ${to}` : `S ili D: ${to}`;
  }

  createHud() {
    UI.sign(this, VIEW_W / 2, 36, 590, 60);
    this.scoreText = hudText(this, VIEW_W / 2, 26, '', 29, GOLD);
    this.teams.forEach((team, i) => {
      const side = i ? 1 : -1;
      UI.crest(this, team.id, VIEW_W / 2 + side * 262, 36, 0.62);
      hudText(this, VIEW_W / 2 + side * 157, 34, team.name, 22);
    });
    this.clockText = hudText(this, VIEW_W / 2, 50, '', 12);
    signButton(this, 88, 36, 'IZBORNIK', 17, () => this.toMenu(), CREAM, 150);
    this.banner = hudText(this, VIEW_W / 2, 300, '', 84, GOLD).setVisible(false);
    this.hint = hudText(this, VIEW_W / 2, VIEW_H - 27, isTouch(this)
      ? 'Palac do ruba: sprint · s loptom DODAJ / UDARI (drži za jače) · bez lopte: promijeni / klizi'
      : 'Strelice: trči · Razmak: sprint · S: dodaj (drži za visoku), bez lopte mijenja igrača · D: udari, bez lopte klizi\nEsc: izbornik', 16);
    this.hintFading = false;
    this.notice = hudText(this, VIEW_W / 2, 420, 'ČEKAM PROTIVNIKA…', 34).setVisible(false);
    this.pingText = hudText(this, 16, 82, '', 15).setOrigin(0, 0.5);
    this.panel = this.panelNote = null;
    UI.radar(this, RADAR.x + RADAR.w / 2, RADAR.y + RADAR.h / 2, RADAR.w + 16, RADAR.h + 16);
    this.radarG = this.add.graphics().setScrollFactor(0).setDepth(4991);
    this.showScore();
  }

  showScore() {
    this.scoreText.setText(this.sim.score.join(' : '));
  }

  createControls() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      left: K.LEFT, right: K.RIGHT, up: K.UP, down: K.DOWN,
    });
    this.actionKeys = {};
    this.sprintKeys = SPRINT_KEYS.map(name => this.input.keyboard.addKey(name));
    this.input.keyboard.on('keydown-ESC', () => this.toMenu());
    // a tap shorter than a frame is never seen as held, so remember it until a step has used it
    this.tapped = { pass: false, shoot: false };
    for (const action in ACTION_KEYS) {
      this.actionKeys[action] = ACTION_KEYS[action].map(name =>
        this.input.keyboard.addKey(name).on('down', () => { this.tapped[action] = true; }));
    }

    this.touch = null;
    if (!isTouch(this)) return;
    const g = this.add.graphics().setScrollFactor(0).setDepth(4900);
    const pads = {
      pass: { x: 800, y: 660, r: 58, color: '#2f6fd0', label: 'DODAJ' },
      shoot: { x: 935, y: 590, r: 64, color: '#d62a22', label: 'UDARI' },
    };
    for (const [name, pad] of Object.entries(pads)) {
      pad.pic = UI.button(this, `pad ${name}`, pad.x, pad.y, pad.r * 2, pad.color);
      hudText(this, pad.x, pad.y, pad.label, 20).setDepth(4901);
    }
    this.touch = { g, pads };
  }

  readInput() {
    const k = this.keys;
    const inp = {
      x: (k.right.isDown ? 1 : 0) - (k.left.isDown ? 1 : 0),
      y: (k.down.isDown ? 1 : 0) - (k.up.isDown ? 1 : 0),
    };
    for (const b of PLAYER_BUTTONS) inp[b] = this.tapped[b] || this.actionKeys[b].some(key => key.isDown);
    inp.sprint = this.sprintKeys.some(key => key.isDown);
    if (this.touch) this.readTouch(inp);
    return inp;
  }

  readTouch(inp) {
    const { g, pads } = this.touch;
    let stick = null;
    for (const p of fingers.values()) {
      if (p.downX < VIEW_W / 2) {                 // the stick is centred where the thumb lands
        stick = p;
        const dx = p.x - p.downX, dy = p.y - p.downY, d = Math.hypot(dx, dy);
        if (d > 10) { inp.x = dx / Math.max(d, STICK_R); inp.y = dy / Math.max(d, STICK_R); }
        if (d > STICK_R * SPRINT_STICK) inp.sprint = true;
      } else {
        inp[PLAYER_BUTTONS.reduce((m, b) => dist(p, pads[b]) < dist(p, pads[m]) ? b : m)] = true;
      }
    }
    g.clear();
    for (const name of PLAYER_BUTTONS) {
      pads[name].pic.setAlpha(inp[name] ? 1 : 0.62).setScale(TS * (inp[name] ? 0.94 : 1));
    }
    if (stick) {
      g.fillStyle(0xffffff, 0.15).fillCircle(stick.downX, stick.downY, STICK_R);
      g.fillStyle(0xffffff, 0.4).fillCircle(stick.downX + inp.x * STICK_R, stick.downY + inp.y * STICK_R, 30);
    }
  }

  snapshot() {
    const { players, ball } = this.sim;
    return { players: players.map(p => ({ x: p.x, y: p.y, z: 0 })), ball: { x: ball.x, y: ball.y, z: ball.z } };
  }

  update(time, delta) {
    if (this.leaving) return;
    if (this.mode !== 'guest') {
      this.tick(delta);
      return;
    }
    try {
      this.tick(delta);
    } catch (e) {                             // the host sent something that makes no sense
      console.error(e);
      if (this.gone) this.toMenu();           // and it cannot even be drawn
      else Net.lost();
    }
  }

  tick(delta) {
    const inp = this.readInput();
    if (this.mode === 'guest') this.takeSnapshot();
    this.acc = Math.min(this.acc + delta, 100);   // after a stall, do not try to catch up
    while (this.acc >= STEP_MS) {
      this.acc -= STEP_MS;
      if (this.gone) continue;
      if (this.match.waiting) this.match.idle();
      else this.advance(inp);
      for (const b of PLAYER_BUTTONS) this.tapped[b] = false;
    }
    for (const e of this.match.events) this.onEvent(e);
    this.match.events.length = 0;
    for (const until = performance.now() + PAINT_MS; this.unpainted.length && performance.now() < until;) playerPictures(this, ...this.unpainted.shift());
    this.showClock();
    this.notice.setVisible(!this.gone && this.match.waiting);
    if (this.mode !== 'cpu' && Net.rtt) this.pingText.setText(`${Math.round(Net.rtt)} ms`);
    this.draw(this.acc / STEP_MS, delta);
    if (this.gone || this.sim.state === 'full') this.waitForRematch(inp);
  }

  advance(inp) {
    this.prev = this.snapshot();
    this.match.step(inp);
    if (dist(this.prev.ball, this.sim.ball) > 40) this.prev = this.snapshot();     // put down somewhere else, not moved
    for (const d of this.drift) {
      d.x *= DRIFT_FADE;
      d.y *= DRIFT_FADE;
      d.z *= DRIFT_FADE;
    }
    this.ball.roll(this.sim.ball.vx, this.sim.ball.vy);
    this.moveCamera();
  }

  // The host's word may move things on the guest's screen. Keep them where they were drawn and
  // let the difference (drift) fade over the next steps.
  takeSnapshot() {
    const before = this.snapshot();
    if (!this.match.sync()) return;
    const after = this.snapshot(), list = s => s.players.concat(s.ball);
    const was = list(before), is = list(after), prev = list(this.prev);
    this.drift.forEach((d, i) => {
      const dx = was[i].x - is[i].x, dy = was[i].y - is[i].y, dz = was[i].z - is[i].z;
      if (Math.hypot(dx, dy) > DRIFT_MAX) {
        Object.assign(d, { x: 0, y: 0, z: 0 });
        Object.assign(prev[i], is[i]);
        return;
      }
      d.x += dx; d.y += dy; d.z += dz;
      prev[i].x -= dx; prev[i].y -= dy; prev[i].z -= dz;
    });
  }

  onEvent(e) {
    Sound.play(e);
    if (e.type === 'kick' && !this.hintFading) this.showHint(this.hint.text);
    if (e.type === 'goal') {
      this.showScore();
      throwConfetti(this, this.outfits[e.team].colors, 2200);
      this.showBanner(this.creditGoal(e), 46, 2200, e.team, 350);
      this.shout('GOOOL!', 2200);
    } else if (e.type === 'penalty') {
      this.showScore();
      this.showBanner(e.scored ? 'GOL!' : 'PROMAŠAJ!', 80, 1500, e.scored ? e.team : 1 - e.team);
    } else if (e.type === 'shootout') {
      this.showBanner('JEDANAESTERCI', 70, 3500, this.you);
    } else if (e.type === 'out') {
      this.showBanner(BANNERS[e.kind], 60, 1100, e.team);
      if (e.kind === 'penalty') this.showHint(e.team === this.you ? `Smjer gore / dolje bira kut, ${this.touch ? 'UDARI' : 'D'} puca` : 'Drži gore ili dolje: tamo će se baciti vratar');
    } else if (e.type === 'half') this.showBanner('POLUVRIJEME', 80, 3500, this.you);
    else if (e.type === 'full') this.showResult();
  }

  // the scorer's name; an own goal counts for nobody
  creditGoal({ team, by }) {
    const man = this.sim.players[by];
    if (!man) return '';
    const { name } = this.teams[man.team].players[man.role];
    if (man.team !== team) return `${name} (autogol)`;
    this.scorers.push([this.teams[team].id, name]);
    return name;
  }

  // carved letters that jump in and are gone after so many milliseconds
  shout(word, ms) {
    const letters = UI.title(this, word, 226, 0.95);
    letters.forEach((o, i) => {
      const { scale } = o;
      this.tweens.add({ targets: o.setScale(0), scale, duration: 320, delay: i * 55, ease: 'Back.out' });
    });
    this.time.delayedCall(ms, () => {
      this.tweens.killTweensOf(letters);
      letters.forEach(o => o.destroy());
    });
  }

  showBanner(label, size, ms, team, y = 300) {
    this.banner.setY(y).setText(label).setColor(team === this.you ? GOLD : PALE).setFontSize(size).setVisible(true).setScale(0.3);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 300, ease: 'Back.out' });
    if (this.bannerTimer) this.bannerTimer.remove();
    this.bannerTimer = this.time.delayedCall(ms, () => this.banner.setVisible(false));
  }

  showHint(str) {
    this.hintFading = true;
    this.tweens.killTweensOf(this.hint);
    this.hint.setText(str).setAlpha(1);
    this.tweens.add({ targets: this.hint, alpha: 0, delay: 6000, duration: 800 });
  }

  showResult() {
    const { score, shootout } = this.sim, deciding = shootout ? shootout.goals : score;
    const us = deciding[this.you], them = deciding[1 - this.you];
    if (this.contest) {                       // saved at once, so that leaving now changes nothing
      finishRound(Save[this.contest], score.slice(), shootout && shootout.goals.slice(), this.scorers);
      Save.write();
    }
    if (us > them) throwConfetti(this, this.outfits[this.you].colors, 5000);
    this.showPanel(us > them ? 'POBJEDA!' : us < them ? 'PORAZ' : 'NERIJEŠENO', us < them ? PALE : GOLD, this.endLabel());
    this.tryRematch();
  }

  showPanel(title, color, note) {
    if (this.panel) this.panel.destroy();
    this.banner.setVisible(false);
    const { score, shootout } = this.sim;
    this.panelNote = inkText(this, 0, 104, note, 20);
    this.panel = this.add.container(VIEW_W / 2, VIEW_H / 2, [
      UI.board(this, 0, 0, 660, 310),
      hudText(this, 0, -88, title, title.length > 12 ? 40 : 62, color),
      ...this.teams.flatMap((team, i) => [UI.crest(this, team.id, i ? 205 : -205, -4, 1), inkText(this, i ? 205 : -205, 52, team.name, 21)]),
      inkText(this, 0, 6, score.join(' : '), 62, RED),
      inkText(this, 0, 58, shootout ? `jedanaesterci ${shootout.goals.join(' : ')}` : '', 19),
      this.panelNote,
    ]).setScrollFactor(0).setDepth(5001);
  }

  // After the final whistle any button asks for a new match, once those still held have been let
  // go. Online both have to ask. With the other player gone it leads back to the menu.
  waitForRematch(inp) {
    const pressed = BUTTONS.some(b => inp[b]) || fingers.size > 0;
    if (!pressed) this.rematch = this.rematch || this.gone || this.sim.timer < BREAK_STEPS - 60;
    else if (this.rematch) {
      this.rematch = false;
      if (this.gone) this.toMenu();
      else if (this.contest) this.leaveTo('season', { kind: this.contest });
      else if (this.mode === 'cpu') this.restart();
      else {
        this.agreed[0] = true;
        Net.send({ t: 'again', m: this.number });
        this.tryRematch();
      }
    }
  }

  // minutes as in a real match: each half counts 45
  showClock() {
    const { half, clock, shootout } = this.sim, min = Math.min(45, Math.floor(clock / HALF_STEPS * 45));
    const str = shootout ? `JEDANAESTERCI  ${shootout.goals.join(' : ')}` : `${half}. POLUVRIJEME  ${(half - 1) * 45 + min}'${clock > HALF_STEPS ? '+' : ''}`;
    if (this.clockText.text !== str) this.clockText.setText(str);
  }

  // Whatever stays put on the screen goes to the HUD camera, the rest to the pitch camera. Done just
  // before drawing, so that objects made at any time, and given their scroll factor after, are caught.
  sortLayers() {
    for (const o of this.children.list) {
      if (this.sorted.has(o)) continue;
      this.sorted.add(o);
      (o.scrollFactorX === 0 ? this.cameras.main : this.hudCamera).ignore(o);
    }
  }

  // follow the ball, looking ahead of it and towards the goal under attack
  moveCamera() {
    const { ball, owner, lastTeam } = this.sim;
    const party = this.sim.party();
    const ahead = owner >= 0 ? this.sim.dirs[lastTeam] * 110 : clamp(ball.vx * 16, -170, 170);
    this.camX += ((party ? party.hero.x : ball.x + ahead) - this.camX) * 0.06;
    const half = VIEW_W / 2 / ZOOM;
    this.camX = clamp(this.camX, LAND_X + half, LAND_X + LAND_W - half);
  }

  draw(t, delta) {
    const { players, ball, control } = this.sim, old = this.prev, drift = this.drift;
    const mix = (from, to) => from + (to - from) * t;
    // the near touchline stays where it was before the zoom; the stand fills the room above
    this.cameras.main.centerOn(this.camX, VIEW_H - VIEW_H / 2 / ZOOM);

    const party = this.sim.party(), beat = this.sim.timer - t;
    this.seconds = (this.seconds || 0) + delta / 1000;
    this.ground.show(this.camX, party && (party.team === this.hosts ? 0 : 1), this.seconds);
    this.ringG.setVisible(!party);
    this.nameText.setVisible(!party);
    this.markerG.clear();
    players.forEach((p, i) => {
      const x = mix(old.players[i].x, p.x) + drift[i].x, y = mix(old.players[i].y, p.y) + drift[i].y, pose = poseOf(p, party && (p.team === party.team ? 'joy' : 'gloom'), beat);
      this.figures[i].show(p, pose, x, y);
      if (i === control[this.you].active && !party) this.drawMarker(x, y);
    });

    const off = drift[players.length];
    const bx = mix(old.ball.x, ball.x) + off.x, by = mix(old.ball.y, ball.y) + off.y, bz = Math.max(0, mix(old.ball.z, ball.z) + off.z);
    this.ball.show(bx, by, bz);
    for (const goal of this.goals) goal.feel({ x: bx, y: by, z: bz });
    this.drawRadar();
  }

  // an arrow over the man you control, and the power of the kick being charged
  drawMarker(x, y) {
    const g = this.markerG, top = project(y) - 92 * PLAYER_SCALE - 8, { btn, power } = this.sim.control[this.you];
    this.ringG.setPosition(x, project(y) + 1);
    g.fillStyle(0x2a1a14, 1).fillTriangle(x - 11, top - 13, x + 11, top - 13, x, top + 3);
    g.fillStyle(0xffe14d, 1).fillTriangle(x - 7, top - 11, x + 7, top - 11, x, top - 1);
    const { stamina } = this.sim.control[this.you];
    if (stamina < 1) {                        // a thin bar under his name, red when nearly empty
      const feet = project(y);
      g.fillStyle(0x2a1a14, 0.85).fillRect(x - 21, feet + 30, 42, 6);
      g.fillStyle(stamina < 0.25 ? 0xff4136 : 0x7ee081, 1).fillRect(x - 20, feet + 31, 40 * stamina, 4);
    }
    const man = this.sim.players[this.sim.control[this.you].active], { name } = this.teams[man.team].players[man.role];
    if (this.nameText.text !== name) this.nameText.setText(name);
    this.nameText.setPosition(x, project(y) + 20);
    if (!btn) return;
    const w = 56, high = btn === 'pass' ? power > LOFT_POWER : power > 0.8;
    const color = btn === 'pass' ? (high ? 0xb58cff : 0x4da3ff) : high ? 0xff4136 : 0xffd23f;
    g.fillStyle(0x2a1a14, 0.85).fillRect(x - w / 2 - 2, top - 30, w + 4, 11);
    g.fillStyle(color, 1).fillRect(x - w / 2, top - 28, w * power, 7);
  }

  drawRadar() {
    const g = this.radarG.clear(), { players, ball, control } = this.sim;
    const dot = (at, r, color) => {
      const x = RADAR.x + clamp(at.x / PITCH_L, 0, 1) * RADAR.w, y = RADAR.y + clamp(at.y / PITCH_W, 0, 1) * RADAR.h;
      g.fillStyle(0x2a1a14, 1).fillCircle(x, y, r + 1).fillStyle(color, 1).fillCircle(x, y, r);
    };
    for (const p of players) dot(p, 2.7, this.outfits[p.team].color);
    dot(players[control[this.you].active], 3.6, 0xffe14d);
    dot(ball, 2, 0xffffff);
  }
}

Save.read();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW_W * RES,
  height: VIEW_H * RES,
  backgroundColor: '#12301c',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, TeamScene, SeasonScene, LobbyScene, MatchScene],
});
trackFingers(document.getElementById('game'));
