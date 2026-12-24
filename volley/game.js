'use strict';

const STEP_MS = 1000 / 60;

const Sfx = {
  ctx: null,
  tone(freq, dur, type, vol, delay = 0) {
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio */ }
  },
  play(e) {
    if (e === 'hit') this.tone(480 + Math.random() * 120, 0.1, 'sine', 0.3);
    else if (e === 'net') this.tone(170, 0.08, 'square', 0.06);
    else if (e === 'point') { this.tone(660, 0.12, 'triangle', 0.2); this.tone(880, 0.16, 'triangle', 0.2, 0.1); }
    else if (e === 'win') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.2, i * 0.13));
  },
};

function readTouch(scene) {
  const t = { l: 0, r: 0, j: 0 };
  for (const p of scene.input.manager.pointers) {
    if (!p.isDown || !p.wasTouch) continue;
    const x = p.x / RES, y = p.y / RES; // the canvas is RES times larger than the game
    if (y < H - 220) continue;
    if (x < 150) t.l = 1; else if (x < 300) t.r = 1; else if (x > W - 260) t.j = 1;
  }
  return t;
}

// Who plays on each side, and what is said when that side wins a point or the match.
const DUDEK = { name: 'DUDEK', point: 'Poen za Dudeka!', win: 'Dudek je pobijedio!' };
const REGICA = { name: 'REGICA', point: 'Poen za Regicu!', win: 'Regica je pobijedila!' };
const ME = { name: 'TI', point: 'Tvoj poen!', win: 'Pobjeda!' };
const RIVAL = { name: 'PROTIVNIK', point: 'Poen za protivnika!', win: 'Protivnik je pobijedio!' };
const CPU = { name: 'RAČUNALO', point: 'Poen za računalo!', win: 'Računalo je pobijedilo!' };
const SIDES = { demo: [DUDEK, REGICA], cpu: [ME, CPU], local: [DUDEK, REGICA], 'online-host': [ME, RIVAL], 'online-guest': [RIVAL, ME] };

class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create() {
    UI.camera(this);
    this.add.text(W / 2, H / 2, 'Slikam plažu…', { fontFamily: 'Georgia, serif', fontSize: '30px', color: '#fff6dc', resolution: RES }).setOrigin(0.5);
    // The lettering is painted into pictures, so its font has to be here first; it comes in while
    // the rest is painted. Without it (no network) the game goes on in a system one.
    const face = '128px ' + FONT;
    const font = Promise.all(['AZaz09', 'ČĆŽŠĐčćžšđ'].map(s => document.fonts.load(face, s))).catch(() => {});
    this.time.delayedCall(30, () => {
      Place.build(this); Figures.build(this);
      Promise.race([font, new Promise(r => setTimeout(r, 2500))]).then(() => {
        UI.build(this);
        this.scene.start('game', { mode: 'demo' });
        this.scene.launch('menu');
      });
    });
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  init(data) { this.mode = data.mode || 'demo'; this.level = data.level || 'normal'; }

  create() {
    UI.camera(this);
    this.place = new Place.View(this);
    this.sim = new Sim();
    this.acc = 0;
    this.tick = 0;
    this.pending = [];
    this.remote = { l: 0, r: 0, j: 0 };
    this.lastSent = '';
    this.lastRecv = performance.now();
    this.off = [0, 0, 0, 0, 0, 0];
    this.from = this.positions();           // where things were one step ago
    this.spin = 0;
    this.ended = false;
    this.ai = this.mode === 'demo' ? [new Ai('normal'), new Ai('normal')] : [null, new Ai(this.level)];

    this.players = [0, 1].map(i => new Figures.Player(this, i));
    this.ball = new Figures.Ball(this);
    const spray = (key, o) => this.add.particles(0, 0, key, { emitting: false, ...o }).setDepth(5);
    this.sand = spray('zrnce', { speed: { min: 60, max: 210 }, angle: { min: 200, max: 340 }, gravityY: 620, lifespan: 480, scale: { start: TS, end: TS * 0.4 } });
    this.sparks = spray('iskra', { speed: { min: 60, max: 160 }, lifespan: 260, scale: { start: TS, end: 0 }, rotate: { min: 0, max: 90 } });
    this.petals = spray('latica', {
      x: { min: 0, max: W }, y: { min: -60, max: -10 }, speedX: { min: -40, max: 40 }, speedY: { min: 90, max: 200 }, lifespan: 5200,
      rotate: { start: 0, end: 540 }, scale: TS, tint: [0xe63a30, 0xf6c42c, 0xfff6e4, 0x3a72cc, 0xf07ab0],
    }).setDepth(8);
    UI.pic(this, 'lak', W / 2, H / 2, 7).setScale(1);

    this.sides = SIDES[this.mode];
    const hud = this.mode !== 'demo';
    if (hud) this.hud = new UI.Hud(this, this.sides.map((s, i) => this.mode === 'cpu' && i ? s.name + ' · ' + AI_LEVELS[this.level].label : s.name));
    const help = this.mode === 'local' ? 'Dudek: A / D, skok W      Regica: ← / →, skok ↑      Esc: izbornik'
      : 'Kretanje: A / D ili ← / →      Skok: W, ↑ ili razmak      Esc: ' + (this.mode === 'cpu' ? 'izbornik' : 'izlaz');
    const touch = this.sys.game.device.input.touch;
    if (hud) UI.say(this, W / 2, H - 20, help, 16).setDepth(10);

    this.keys = this.input.keyboard.addKeys('A,D,W,LEFT,RIGHT,UP,SPACE,ENTER,ESC');
    if (hud) this.keys.ESC.on('down', () => this.toMenu());

    if (hud && touch) {
      this.input.addPointer(2);
      [[75, 'tipkaL'], [225, 'tipkaR'], [W - 130, 'tipkaJ']].forEach(([x, key]) => UI.pic(this, key, x, H - 110, 9).setAlpha(0.55));
    }

    if (this.mode.startsWith('online')) {
      Net.h = {
        data: d => this.onNet(d),
        close: () => this.opponentLeft(),
      };
      if (this.mode === 'online-guest') this.hud.say('Spojeni ste!');
    }
    this.events.once('shutdown', () => { if (Net.h.data) Net.h = {}; });
  }

  toMenu() {
    Net.leave();
    this.scene.restart({ mode: 'demo' });
    this.scene.launch('menu');
  }

  opponentLeft() {
    if (this.ended) return;
    this.ended = true;
    Net.leave();
    this.hud.say('Protivnik je otišao');
    this.time.delayedCall(2500, () => this.toMenu());
  }

  onNet(d) {
    this.lastRecv = performance.now();
    if (d.t === 'i' && this.mode === 'online-host') this.applyGuest(d);
    else if (d.t === 's' && this.mode === 'online-guest') this.applySnapshot(d);
  }

  // steps of network delay that a message has to be run forward by
  lag() { return Math.min(12, Math.round(Net.rtt / 2 / STEP_MS)); }

  positions() {
    const s = this.sim;
    return [s.ball.x, s.ball.y, s.p[0].x, s.p[0].y, s.p[1].x, s.p[1].y];
  }

  // keep drawing where things were and let the error fade out, instead of snapping
  smooth(before) {
    this.positions().forEach((v, k) => {
      const diff = before[k] - v;
      this.off[k] = Math.abs(diff) < 120 ? this.off[k] + diff : 0;
      this.from[k] -= diff;                 // the step before moves along, or the shift would show twice
    });
  }

  // The guest's blob belongs to the guest, so its own controls never lag: take the position it
  // reports and run it forward over the network delay with its keys. Between reports the host
  // keeps moving it with the last keys it got.
  applyGuest(d) {
    this.remote = d;
    const s = this.sim, p = s.p[1];
    if (d.rd !== s.round) return;           // sent before the last point reset the blobs
    const before = this.positions(), cd = p.cd;
    [p.x, p.y, p.vx, p.vy] = d.pos;
    for (let n = this.lag(); n > 0; n--) s.movePlayer(p, d, 1);
    p.cd = cd;
    this.smooth(before);
  }

  applySnapshot(d) {
    const s = this.sim, me = s.p[1];
    const before = this.positions(), mine = [me.x, me.y, me.vx, me.vy];
    const sameRally = d.rd === s.round;
    s.load(d);
    if (sameRally) [me.x, me.y, me.vx, me.vy] = mine;
    s.catchUp(this.lag());
    this.smooth(before);
    // hits and the net are heard as they happen locally; the score comes from the host
    (d.ev || []).forEach(e => { if (e === 'point' || e === 'win') Sfx.play(e); });
  }

  keysP1() { const k = this.keys; return { l: k.A.isDown, r: k.D.isDown, j: k.W.isDown || k.SPACE.isDown }; }
  keysP2() { const k = this.keys; return { l: k.LEFT.isDown, r: k.RIGHT.isDown, j: k.UP.isDown || k.ENTER.isDown }; }
  keysAny() {
    const a = this.keysP1(), b = this.keysP2(), t = readTouch(this);
    return { l: a.l || b.l || t.l ? 1 : 0, r: a.r || b.r || t.r ? 1 : 0, j: a.j || b.j || t.j ? 1 : 0 };
  }

  step() {
    const s = this.sim;
    this.from = this.positions();
    this.spin = s.ball.spin;
    let inp, humanJump = false;
    switch (this.mode) {
      case 'demo': inp = [this.ai[0].input(s, 0), this.ai[1].input(s, 1)]; break;
      case 'cpu': inp = [this.keysAny(), this.ai[1].input(s, 1)]; humanJump = inp[0].j; break;
      case 'local': {
        const t = readTouch(this);
        const a = this.keysP1();
        inp = [{ l: a.l || t.l, r: a.r || t.r, j: a.j || t.j }, this.keysP2()];
        humanJump = inp[0].j || inp[1].j;
        break;
      }
      case 'online-host': inp = [this.keysAny(), this.remote]; humanJump = inp[0].j || this.remote.j; break;
      case 'online-guest': {
        const o = s.p[0];
        inp = [{ l: o.vx < 0, r: o.vx > 0, j: 0 }, this.keysAny()];
        break;
      }
    }

    const auth = this.mode !== 'online-guest';
    s.step(inp, auth);
    if (auth) {
      if (this.mode !== 'demo') s.events.forEach(e => Sfx.play(e));
      this.pending.push(...s.events);
    } else {
      s.events.forEach(e => { if (e === 'hit' || e === 'net') Sfx.play(e); });
      // report where our blob is after this step, along with the keys that keep it moving
      const me = inp[1], p = s.p[1], key = me.l + '' + me.r + me.j;
      if (key !== this.lastSent || this.tick % 2 === 0) {
        const q = v => Math.round(v * 100) / 100;
        Net.send({ t: 'i', l: me.l, r: me.r, j: me.j, pos: [p.x, p.y, p.vx, p.vy].map(q), rd: s.round });
        this.lastSent = key;
      }
    }
    this.animate(s);
    s.events = [];

    if (auth && s.state === 'over' && s.timer < -60 && (humanJump || this.mode === 'demo')) {
      this.sim = new Sim();
    }
    if (this.mode === 'online-host' && this.tick % 2 === 0) {
      Net.send({ ...this.sim.snapshot(), ev: this.pending });
      this.pending = [];
    }
    this.tick++;
  }

  update(time, delta) {
    this.acc += Math.min(delta, 100);
    while (this.acc >= STEP_MS) { this.step(); this.acc -= STEP_MS; }
    if (this.mode.startsWith('online') && !this.ended && performance.now() - this.lastRecv > 10000) this.opponentLeft();
    this.place.update(Math.min(delta, 100));
    this.draw();
  }

  // what the pictures make of one step: sand thrown up, sparks off a hit, joy after a point
  animate(s) {
    const b = s.ball;
    s.p.forEach((p, i) => { if (this.players[i].tick(p)) this.sand.emitParticleAt(p.x, GROUND + 8, 9); });
    this.ball.tick(b);
    if (s.events.includes('hit')) {
      const p = s.p[s.side], k = R / (R + BR); // where the two circles touch
      this.players[s.side].hit();
      this.sparks.emitParticleAt(p.x + (b.x - p.x) * k, p.y + (b.y - p.y) * k, 5);
    }
    // the guest learns of a point from the host's state, not from an event, so watch the state
    if (s.state !== this.lastState) {
      if (s.state === 'point' || s.state === 'over') {
        if (b.y > GROUND - BR - 40) this.sand.emitParticleAt(b.x, GROUND + 4, 14);
        this.place.cheer();
        if (s.state === 'over' && this.mode !== 'demo') this.petals.explode(90);
      }
      this.lastState = s.state;
    }
  }

  // The match moves in steps of its own, which never fall quite in time with the screen. Drawing
  // the last step as it is would make things stop and jump, so draw them on the way to it.
  draw() {
    const s = this.sim, o = this.off, t = this.acc / STEP_MS;
    for (let k = 0; k < 6; k++) o[k] *= 0.8;
    const [bx, by, ...at] = this.positions().map((v, k) => Phaser.Math.Linear(this.from[k], v, t) + o[k]);
    const done = s.state === 'over' ? s.winner : s.state === 'point' ? s.server : -1;
    this.players.forEach((v, i) => {
      v.pose(at[i * 2], at[i * 2 + 1], s.p[i].vy, bx, by, done < 0 ? null : done === i ? 'veselo' : 'tuzno');
    });
    this.ball.pose(bx, by, Phaser.Math.Linear(this.spin, s.ball.spin, t), Math.hypot(s.ball.vx, s.ball.vy), t);

    if (this.mode === 'demo') return;
    this.hud.show(s.score, s.side, s.state === 'play' ? s.touches : 0);

    if (this.ended) return;
    if (s.state === 'over') {
      this.hud.say(this.sides[s.winner].win, s.score[0] + ' : ' + s.score[1]
        + (s.timer < -60 ? '\n\nSkoči za novu igru · Esc za izbornik' : ''), true);
    } else if (s.state === 'point') this.hud.say(this.sides[s.server].point);
    else if (s.state === 'ready' && s.score[0] + s.score[1] === 0) this.hud.say('Igra se do ' + WIN_SCORE + '!');
    else if (this.mode !== 'online-guest' || this.tick >= 90) this.hud.say('');
  }
}

function roomFromUrl() {
  const r = new URLSearchParams(location.search).get('room');
  return r && /^[a-z0-9]{3,16}$/i.test(r) ? r.toLowerCase() : null;
}

let autoJoined = false;

class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }

  create(data) {
    UI.camera(this);
    this.add.rectangle(W / 2, H / 2, W, H, 0x2a1210, 0.22);
    UI.title(this, 124, 0.8);
    UI.pic(this, 'vrpca', W / 2, 226);
    UI.say(this, W / 2, 216, 'odbojka na Dravi', 28);

    const pick = data && data.pick;
    const opts = pick ? [
      ...Object.entries(AI_LEVELS).map(([k, lv], i) =>
        [(i + 1) + '   ' + lv.label, () => this.scene.start('game', { mode: 'cpu', level: k })]),
      ['Esc   Natrag', () => this.scene.restart({})],
    ] : [
      ['1   Protiv računala', () => this.scene.restart({ pick: true })],
      ['2   Online — bilo tko', () => this.scene.start('lobby', { room: null })],
      ['3   Online — s prijateljem', () => this.privateRoom()],
      ['4   Dvoje za tipkovnicom', () => this.scene.start('game', { mode: 'local' })],
    ];
    opts.forEach(([label, cb], i) => {
      UI.button(this, 324 + i * 82, label, cb);
      this.input.keyboard.once('keydown-' + (pick && i === 3 ? 'ESC' : ['ONE', 'TWO', 'THREE', 'FOUR'][i]), cb);
    });
    UI.say(this, W / 2, H - 28, pick ? 'Koliko dobro igra računalo?' : 'Tri dodira po strani · igra se do ' + WIN_SCORE + ', na dva razlike · servira tko osvoji poen', 18);
    if (pick) return;

    const room = roomFromUrl();
    if (room && !autoJoined) {
      autoJoined = true;
      this.time.delayedCall(0, () => this.scene.start('lobby', { room }));
    }
  }

  privateRoom() {
    const code = Math.random().toString(36).slice(2, 8);
    history.replaceState(null, '', location.pathname + '?room=' + code);
    this.scene.start('lobby', { room: code });
  }
}

class LobbyScene extends Phaser.Scene {
  constructor() { super('lobby'); }

  init(data) { this.room = data.room; }

  create() {
    UI.camera(this);
    this.add.rectangle(W / 2, H / 2, W, H, 0x2a1210, 0.35);
    UI.board(this, W / 2, H / 2, 800, 460);
    UI.ink(this, W / 2, 222, this.room ? 'SOBA ZA DVOJE' : 'IGRA ONLINE', 40, UI.RED);
    this.status = UI.ink(this, W / 2, 330, '', 24).setWordWrapWidth(660);

    if (this.room) {
      const link = location.origin + location.pathname + '?room=' + this.room;
      const l = UI.ink(this, W / 2, 430, link, 21, '#2458b0').setInteractive({ useHandCursor: true });
      const hint = UI.ink(this, W / 2, 468, 'Klikni na poveznicu da je kopiraš i pošalji je prijatelju', 17);
      l.on('pointerup', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(link).then(() => hint.setText('Kopirano!'), () => {});
      });
    }
    const back = UI.ink(this, W / 2, 548, 'Esc — natrag', 20).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.cancel());
    this.input.keyboard.once('keydown-ESC', () => this.cancel());

    Net.h = {
      status: s => this.status.setText(s),
      fail: s => this.status.setText(s + '\n\nI dalje možeš igrati protiv računala.'),
      ready: role => this.scene.start('game', { mode: 'online-' + role }),
    };
    Net.start(this.room);
  }

  cancel() {
    Net.leave();
    Net.h = {};
    if (this.room) history.replaceState(null, '', location.pathname);
    this.scene.start('menu');
  }
}

window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W * RES,
  height: H * RES,
  backgroundColor: '#1a1210',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, GameScene, MenuScene, LobbyScene],
});
