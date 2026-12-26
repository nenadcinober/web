'use strict';

// Commando: Marko — top-down run-and-gun through three missions of the Croatian War of
// Independence. This file holds the rules and the pages. The sprites it moves cannot be seen: their
// textures are empty frames of the size the rules count with, and view.js shows the painted pictures.

const FORT_Y = 230;            // centre line of the fortress wall at the top of every level
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Phaser.Math.Between(a, b);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// The size of everything that can be hit. The sprites that move get an empty texture of that size.
const SIZE = {
  marko: [40, 40], enemy: [40, 40], civil: [30, 30], bunker: [64, 64], mg: [40, 12], tank: [52, 76], turret: [60, 30], gate: [120, 60], barrel: [26, 26],
  bullet: [12, 4], ebullet: [8, 8], shell: [14, 14], medkit: [24, 24], nadebox: [28, 22], rapid: [24, 24], spread: [24, 24],
};
const empty = key => 'box-' + key;
const FORT_GAP = 130, FORT_THICK = 70;   // the opening for the gate, and how thick the wall is

const LEVELS = [
  {
    name: 'MISIJA 1: VUKOVAR', short: 'VUKOVAR 1991.', when: 'jesen 1991.',
    brief: ['Grad je pod opsadom. Probij se kroz porušene ulice,',
            'spasi civile i uništi neprijateljsko uporište na kraju grada.'],
    obstacles: ['building', 'building', 'sandbag', 'car', 'sandbag'],
    length: 6400, bunker: 0.22, tank: 0.06, spawnEvery: 2600, enemyFire: 1900, turrets: 2, gateHp: 50,
  },
  {
    name: 'MISIJA 2: MASLENICA', short: 'MASLENICA 1993.', when: 'siječanj 1993.',
    brief: ['Kamenjar iznad Masleničkog mosta. Očisti uporišta',
            'i otvori put koji spaja sjever i jug Hrvatske.'],
    obstacles: ['stonewall', 'rock', 'rock', 'bush', 'sandbag'],
    length: 7200, bunker: 0.26, tank: 0.12, spawnEvery: 2200, enemyFire: 1650, turrets: 3, gateHp: 70,
  },
  {
    name: 'MISIJA 3: OLUJA — KNIN', short: 'KNIN 1995.', when: 'kolovoz 1995.',
    brief: ['Počela je Operacija Oluja. Probij liniju obrane',
            'i stigni do kninske tvrđave. Zastava čeka!'],
    obstacles: ['tree', 'tree', 'building', 'sandbag', 'car'],
    length: 8000, bunker: 0.28, tank: 0.18, spawnEvery: 1900, enemyFire: 1450, turrets: 4, gateHp: 90,
  },
];

// ---------------------------------------------------------------- sound

const Sfx = {
  ctx: null, muted: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
    this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  noise(dur, freq, vol) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.2), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  tone(freq, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },
  shot() { this.noise(0.07, 3200, 0.22); },
  eshot() { this.noise(0.06, 1400, 0.1); },
  boom() { this.noise(0.6, 900, 0.7); this.tone(70, 0.4, 'sine', 0.4, -40); },
  hurt() { this.tone(220, 0.15, 'sawtooth', 0.15, -120); },
  pickup() { this.tone(660, 0.08, 'square', 0.1); this.tone(990, 0.1, 'square', 0.1, 0, 0.08); },
  rescue() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.18, 0, i * 0.09)); },
  throw() { this.tone(500, 0.15, 'triangle', 0.1, -300); },
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.2, 'square', 0.1, 0, i * 0.16)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.18, 0, i * 0.25)); },
};

// ---------------------------------------------------------------- scenes

class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create() {
    for (const [k, [w, h]] of Object.entries(SIZE)) this.textures.createCanvas(empty(k), w, h);
    Figures.bake(this); Things.bake(this); View.bake(this); Ui.bakePages(this);
    document.getElementById('loading')?.remove();
    this.scene.start('menu');
  }
}

class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }
  create() {
    setupCamera(this);
    Ui.place(this, 0);
    Ui.embers(this, 420, 760);
    Ui.vignette(this);
    pic(this, 26, 26, 'title').setOrigin(0);
    Ui.board(this, 312, 204, 520, 56);
    body(this, 309, 201, 'MARKO  ·  Domovinski rat 1991. – 1995.', 22).setOrigin(0.5);
    pic(this, 160, 712, 'marko-big').setOrigin(0.44, 0.9);
    Ui.board(this, 492, 500, 400, 240);
    [['Kretanje', 'WASD / strelice'], ['Pucanje', 'SPACE / J ili lijevi klik'], ['', '(miš nišani)'], ['Bomba', 'G / K ili desni klik'], ['Pauza / zvuk', 'P / M']].forEach(([a, b], i) => {
      body(this, 326, 424 + i * 35, a, 18, '#e9c77c').setOrigin(0, 0.5); body(this, 448, 424 + i * 35, b, 18).setOrigin(0, 0.5);
    });
    [[846, 712, 'candle', 1.1], [892, 734, 'candle2', 1.2], [806, 738, 'candle2', 1]].forEach(l => Ui.lantern(this, ...l));
    Ui.pulse(this, txt(this, 492, 690, 'ENTER ili klik — kreni u akciju', 24, '#e9c77c').setOrigin(0.5));

    const start = () => { Sfx.init(); this.scene.start('game', { level: 0, score: 0, lives: 3, grenades: 5 }); };
    this.input.keyboard.once('keydown-ENTER', start);
    this.input.keyboard.once('keydown-SPACE', start);
    this.input.once('pointerdown', start);
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  init(d) {
    this.levelIdx = d.level || 0;
    this.L = LEVELS[this.levelIdx];
    this.score = d.score || 0;
    // A run starts at zero; later missions carry the score over.
    if (!this.score && window.Leaderboard) Leaderboard.start('commando');
    this.lives = d.lives ?? 3;
    this.grenades = d.grenades ?? 5;
  }

  create() {
    const L = this.L;
    this.LEN = L.length;
    this.physics.world.setBounds(0, 0, W, this.LEN);
    setupCamera(this);
    this.cameras.main.scrollY = this.LEN - H;
    this.view = new View.View(this, this.levelIdx, this.LEN);

    this.walls = this.physics.add.staticGroup();
    this.barrels = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group();
    this.pBullets = this.physics.add.group();
    this.eBullets = this.physics.add.group();
    this.pickups = this.physics.add.group();
    this.civils = this.physics.add.group();

    this.player = this.physics.add.sprite(W / 2, this.LEN - 120, empty('marko'));
    this.player.body.setCircle(13, 7, 7);
    this.player.setCollideWorldBounds(true);
    this.facing = -Math.PI / 2;
    this.player.rotation = this.facing;
    this.view.man(this.player, 'marko');
    this.hp = 100; this.invulnUntil = 0; this.nextShot = 0; this.nextNade = 0;
    this.weapon = 'normal'; this.weaponUntil = 0; this.rescued = 0;
    this.lastMouseMove = -99999; this.nextAmbient = 0;

    this.buildLevel();
    this.setupColliders();
    this.setupInput();
    this.setupHud();
    this.showIntro();
  }

  // ------------------------------------------------ level

  buildLevel() {
    const L = this.L, LEN = this.LEN;

    for (let i = 0; i < LEN / 160; i++) {
      this.view.decor(rnd(0, W), rnd(FORT_Y + 80, LEN));
    }

    // Rows of cover. Objects in a row keep 80px apart and rows keep a corridor between them,
    // so there is always a way through.
    for (let y = LEN - 330; y > FORT_Y + 420; y -= ri(200, 270)) {
      const placed = [];
      const n = ri(1, 3);
      for (let i = 0; i < n; i++) {
        const type = pick(L.obstacles), sz = this.obstacleSize(type);
        for (let tries = 0; tries < 6; tries++) {
          const x = ri(20 + sz.w / 2, W - 20 - sz.w / 2);
          if (placed.some(p => Math.abs(p.x - x) < (p.w + sz.w) / 2 + 80)) continue;
          placed.push({ x, w: sz.w });
          this.addObstacle(type, x, y + ri(-20, 20), sz);
          break;
        }
      }
      if (Math.random() < 0.35) {
        const spot = this.freeSpot(y - 100, 30);
        if (spot) this.view.barrel(this.barrels.create(spot.x, spot.y, empty('barrel')));
      }
    }

    this.buildFortress();

    // Scripted encounters, triggered as the camera reaches them (sorted bottom to top).
    this.spawns = [];
    for (let y = LEN - 1000; y > FORT_Y + 520; y -= ri(260, 420)) {
      const r = Math.random();
      const kind = r < L.bunker ? 'bunker' : r < L.bunker + L.tank ? 'tank' : 'squad';
      this.spawns.push({ y, kind });
    }
    this.spawnIdx = 0;

    for (let y = LEN - 900; y > FORT_Y + 600; y -= ri(900, 1300)) {
      const spot = this.freeSpot(y, 34);
      if (!spot) continue;
      const c = this.civils.create(spot.x, spot.y, empty('civil'));
      c.body.setImmovable(true);
      this.view.civil(c);
      const label = body(this, spot.x, spot.y - 48, 'POMOĆ!', 14, '#f4ead2', { strokeThickness: 4 }).setOrigin(0.5).setDepth(24);
      this.tweens.add({ targets: label, y: spot.y - 54, duration: 500, yoyo: true, repeat: -1 });
      c.setData('label', label);
    }
  }

  obstacleSize(type) {
    switch (type) {
      case 'building': return { w: ri(110, 220), h: ri(70, 110) };
      case 'sandbag': return { w: ri(3, 5) * 32, h: 24 };
      case 'stonewall': return { w: ri(4, 8) * 32, h: 22 };
      case 'car': return { w: 80, h: 40 };
      case 'tree': return { w: 56, h: 56 };
      case 'rock': return { w: 48, h: 48 };
      default: return { w: 40, h: 40 };
    }
  }

  addObstacle(type, x, y, sz) {
    const flip = type === 'car' && Math.random() < 0.5;
    this.walls.add(this.add.rectangle(x, y, sz.w, sz.h).setVisible(false));
    this.view.cover(type, x, y, sz.w, sz.h, flip);
  }

  // A random spot near row y whose square of size `size` is clear of every body.
  freeSpot(y, size) {
    for (let i = 0; i < 10; i++) {
      const x = ri(50, W - 50), yy = y + ri(-60, 60);
      if (this.physics.overlapRect(x - size / 2, yy - size / 2, size, size, true, true).length === 0) return { x, y: yy };
    }
    return null;
  }

  buildFortress() {
    const L = this.L, gw = FORT_GAP, gx = W / 2, w = gx - gw / 2;
    for (const x of [w / 2, W - w / 2]) this.walls.add(this.add.rectangle(x, FORT_Y, w, FORT_THICK).setVisible(false));
    this.view.stronghold(FORT_Y, gw, FORT_THICK);

    const gate = this.enemies.create(gx, FORT_Y, empty('gate'));
    gate.body.setImmovable(true); gate.body.pushable = false;
    gate.setData({ type: 'gate', hp: L.gateHp, solid: true });
    this.view.gate(gate);

    // Turrets sit just in front of the wall so bullets coming from the south reach them first.
    [180, W - 180, 330, W - 330].slice(0, L.turrets).forEach(x => this.spawnBunker(x, FORT_Y + 40, 16));
  }

  // ------------------------------------------------ setup

  setupColliders() {
    const P = this.physics;
    const playing = () => this.state === 'play';
    P.add.collider(this.player, this.walls);
    P.add.collider(this.player, this.barrels);
    P.add.collider(this.player, this.enemies, (p, e) => { if (e.getData('type') === 'tank') this.hurt(15); },
      (p, e) => e.getData('solid'));
    P.add.overlap(this.player, this.enemies, () => this.hurt(10), (p, e) => !e.getData('solid') && playing());
    P.add.collider(this.enemies, this.walls);
    P.add.collider(this.enemies, this.barrels);

    P.add.overlap(this.pBullets, this.enemies, (b, e) => {
      if (!b.active || !e.active) return;
      const dmg = b.getData('dmg');
      this.killBullet(b);
      this.damageEnemy(e, dmg);
    });
    P.add.overlap(this.pBullets, this.walls, b => this.killBullet(b));
    P.add.overlap(this.eBullets, this.walls, b => this.killBullet(b));
    P.add.overlap(this.pBullets, this.barrels, (b, br) => { this.killBullet(b); this.explodeBarrel(br); });
    P.add.overlap(this.eBullets, this.barrels, (b, br) => { this.killBullet(b); this.explodeBarrel(br); });
    P.add.overlap(this.player, this.eBullets, (p, b) => {
      if (!b.active) return;
      const dmg = b.getData('dmg');
      this.killBullet(b);
      this.hurt(dmg);
    }, playing);
    P.add.overlap(this.player, this.pickups, (p, it) => this.collect(it), playing);
    P.add.overlap(this.player, this.civils, (p, c) => this.rescue(c), playing);
  }

  setupInput() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,J,G,K,X,P,M,ENTER');
    this.input.mouse.disableContextMenu();
    this.input.on('pointermove', () => { this.lastMouseMove = this.time.now; });
    this.input.on('pointerdown', p => {
      Sfx.init();
      this.lastMouseMove = this.time.now;
      if (this.state === 'intro') { this.startPlay(); return; }
      if (p.rightButtonDown()) this.throwGrenade();
    });
    [this.keys.ENTER, this.keys.SPACE].forEach(k => k.on('down', () => { if (this.state === 'intro') this.startPlay(); }));
    [this.keys.G, this.keys.K, this.keys.X].forEach(k => k.on('down', () => this.throwGrenade()));
    this.keys.P.on('down', () => this.togglePause());
    this.keys.M.on('down', () => { Sfx.muted = !Sfx.muted; });
  }

  setupHud() { this.hud = new Ui.Hud(this, this.L.short); }

  updateHud() {
    const left = Math.ceil((this.weaponUntil - this.time.now) / 1000);
    this.hud.set({
      lives: this.lives, hp: this.hp, bombs: this.grenades, saved: this.rescued, score: this.score,
      weapon: this.weapon === 'normal' ? '' : `${this.weapon === 'rapid' ? 'BRZA' : 'TROSTRUKA'} PALJBA ${left}s`,
      way: Phaser.Math.Clamp((this.LEN - 120 - this.player.y) / (this.LEN - 120 - FORT_Y), 0, 1),
    });
  }

  showIntro() {
    this.state = 'intro';
    this.physics.pause();
    const L = this.L, i = this.levelIdx;
    const ui = [
      this.add.rectangle(W / 2, H / 2, W, H, 0x0e0810, 0.62),
      Ui.board(this, W / 2 + 2, H / 2 + 12, 860, 590),
      Ui.card(this, i, 110, 118, 804, 300),
      this.add.rectangle(W / 2, 268, 804, 300).setStrokeStyle(3, 0x1c1411),
      txt(this, W / 2, 458, L.name, 38, '#e9c77c').setOrigin(0.5),
      body(this, W / 2, 500, L.when, 21, '#b9ab8e').setOrigin(0.5),
      body(this, W / 2, 556, L.brief.join('\n'), 21, '#e6dac0', { lineSpacing: 6 }).setOrigin(0.5),
      Ui.pulse(this, txt(this, W / 2, 632, 'ENTER ili klik — kreni!', 23, '#e9c77c').setOrigin(0.5)),
    ];
    ui.forEach(o => o.setScrollFactor(0).setDepth(200));
    this.introUi = ui;
  }

  startPlay() {
    this.introUi.forEach(o => o.destroy());
    this.physics.resume();
    this.state = 'play';
    this.nextAmbient = this.time.now + 3000;
  }

  togglePause() {
    if (this.state === 'play') {
      this.state = 'paused';
      this.physics.pause(); this.tweens.pauseAll(); this.time.paused = true;
      this.pauseUi = [
        this.add.rectangle(W / 2, H / 2, W, H, 0x0e0810, 0.5), Ui.board(this, W / 2, H / 2, 420, 190),
        txt(this, W / 2 - 2, H / 2 - 26, 'PAUZA', 44, '#e9c77c').setOrigin(0.5), body(this, W / 2 - 2, H / 2 + 34, 'P za nastavak', 22).setOrigin(0.5),
      ].map(o => o.setScrollFactor(0).setDepth(200));
    } else if (this.state === 'paused') {
      this.state = 'play';
      this.physics.resume(); this.tweens.resumeAll(); this.time.paused = false;
      this.pauseUi.forEach(o => o.destroy());
    }
  }

  // ------------------------------------------------ main loop

  update(time) {
    if (this.state === 'paused') return;
    this.updateHud();
    if (this.state === 'intro') return;
    const cam = this.cameras.main;

    if (this.state === 'play') this.updatePlayer(time);
    else this.player.setVelocity(0, 0);

    // The camera only ever moves north, like the arcade original.
    const target = Phaser.Math.Clamp(this.player.y - H * 0.62, 0, this.LEN - H);
    if (target < cam.scrollY) cam.scrollY += (target - cam.scrollY) * 0.15;
    if (this.player.y > cam.scrollY + H - 22) {
      this.player.y = cam.scrollY + H - 22;
      if (this.player.body.velocity.y > 0) this.player.body.velocity.y = 0;
    }

    while (this.spawnIdx < this.spawns.length && this.spawns[this.spawnIdx].y > cam.scrollY - 70) {
      this.runSpawn(this.spawns[this.spawnIdx++]);
    }
    if (this.state === 'play' && time > this.nextAmbient) {
      this.nextAmbient = time + this.L.spawnEvery * rnd(0.7, 1.3);
      if (this.enemies.countActive() < 14) this.spawnAmbient();
    }

    this.updateEnemies(time);
    this.cleanup(time);
  }

  updatePlayer(time) {
    const k = this.keys, pl = this.player;
    let vx = (k.A.isDown || k.LEFT.isDown ? -1 : 0) + (k.D.isDown || k.RIGHT.isDown ? 1 : 0);
    let vy = (k.W.isDown || k.UP.isDown ? -1 : 0) + (k.S.isDown || k.DOWN.isDown ? 1 : 0);
    const sp = vx && vy ? 210 * Math.SQRT1_2 : 210;
    pl.setVelocity(vx * sp, vy * sp);

    const ptr = this.input.activePointer;
    if (ptr.isDown) this.lastMouseMove = time;
    if (time - this.lastMouseMove < 2000) {
      this.facing = Phaser.Math.Angle.BetweenPoints(pl, this.aimPoint());
    } else if (vx || vy) {
      this.facing = Math.atan2(vy, vx);
    }
    pl.rotation = this.facing;

    const firing = k.SPACE.isDown || k.J.isDown || (ptr.isDown && ptr.leftButtonDown());
    if (firing && time >= this.nextShot) this.shoot(time);
    if (this.weapon !== 'normal' && time > this.weaponUntil) this.weapon = 'normal';
    pl.alpha = time < this.invulnUntil ? (Math.floor(time / 80) % 2 ? 0.35 : 1) : 1;
  }

  // where the pointer is in the mission; the canvas is K times larger than the game
  aimPoint() {
    const cam = this.cameras.main, ptr = this.input.activePointer;
    return { x: ptr.x / K + cam.scrollX, y: ptr.y / K + cam.scrollY };
  }

  shoot(time) {
    const pl = this.player, a = this.facing;
    this.nextShot = time + (this.weapon === 'rapid' ? 85 : 170);
    const mx = pl.x + Math.cos(a) * 22, my = pl.y + Math.sin(a) * 22;
    const spread = this.weapon === 'spread' ? [-0.2, 0, 0.2] : [0];
    spread.forEach(d => this.spawnBullet(this.pBullets, 'bullet', mx, my, a + d + rnd(-0.03, 0.03), 720, time + 650, { dmg: 1 }));
    this.view.flash(pl, a);
    this.view.act(pl, 'fire');
    Sfx.shot();
  }

  spawnBullet(group, key, x, y, ang, speed, die, data) {
    const b = group.create(x, y, empty(key)).setRotation(ang);
    b.body.setVelocity(Math.cos(ang) * speed, Math.sin(ang) * speed);
    b.setData(data); b.setData('die', die);
    this.view.shot(b, key);
    return b;
  }

  killBullet(b) {
    if (!b.active) return;
    if (b.getData('shell')) this.boomFx(b.x, b.y, 30, false);
    b.destroy();
  }

  throwGrenade() {
    const now = this.time.now;
    if (this.state !== 'play' || this.grenades <= 0 || now < this.nextNade) return;
    this.grenades--; this.nextNade = now + 450;
    const pl = this.player, cam = this.cameras.main;
    let dist = 230;
    if (now - this.lastMouseMove < 2000) {
      dist = Phaser.Math.Clamp(Phaser.Math.Distance.BetweenPoints(pl, this.aimPoint()), 80, 320);
    }
    const tx = Phaser.Math.Clamp(pl.x + Math.cos(this.facing) * dist, 10, W - 10);
    const ty = Math.max(cam.scrollY + 10, pl.y + Math.sin(this.facing) * dist);
    const g = pic(this, pl.x, pl.y, 'grenade').setDepth(26);
    this.tweens.add({ targets: g, x: tx, y: ty, angle: 720, duration: 600, onComplete: () => { g.destroy(); this.explosion(tx, ty, 95, 14, 'nade'); } });
    this.tweens.add({ targets: g, scale: 2 * TS, duration: 300, yoyo: true, ease: 'Quad.Out' });
    this.view.act(pl, 'throw');
    Sfx.throw();
  }

  hurt(dmg) {
    if (this.state !== 'play' || this.time.now < this.invulnUntil) return;
    this.hp -= dmg;
    this.invulnUntil = this.time.now + 700;
    this.cameras.main.shake(120, 0.006);
    this.cameras.main.flash(120, 140, 0, 0);
    this.view.act(this.player, 'hurt');
    Sfx.hurt();
    if (this.hp <= 0) this.die();
  }

  die() {
    this.state = 'dead';
    this.lives--;
    const pl = this.player;
    pl.setVelocity(0, 0).setVisible(false);
    this.boomFx(pl.x, pl.y, 40, false);
    const corpse = this.view.fallen(pl, 'marko', false);
    txt(this, W / 2, H / 2, 'MARKO JE POGOĐEN!', 42, '#d8604a').setOrigin(0.5).setScrollFactor(0).setDepth(150)
      .setData('tmp', true).setName('deathText');
    Sfx.lose();
    this.time.delayedCall(1900, () => {
      this.children.getByName('deathText')?.destroy();
      corpse.destroy();
      if (this.lives <= 0) { this.scene.start('over', { score: this.score, level: this.levelIdx }); return; }
      this.hp = 100;
      this.grenades = Math.max(this.grenades, 3);
      this.invulnUntil = this.time.now + 2500;
      this.eBullets.clear(true, true);
      this.enemies.getChildren().slice().forEach(e => {
        if (e.getData('type') === 'soldier' && Phaser.Math.Distance.Between(e.x, e.y, pl.x, pl.y) < 240) e.destroy();
      });
      pl.setVisible(true);
      this.state = 'play';
    });
  }

  // ------------------------------------------------ enemies

  runSpawn(s) {
    const cam = this.cameras.main;
    const y = Math.min(s.y, cam.scrollY - 40);
    if (s.kind === 'tank') { this.spawnTank(ri(120, W - 120), cam.scrollY - 60); return; }
    if (s.kind === 'bunker') {
      const spot = this.freeSpot(y, 70);
      if (spot) { this.spawnBunker(spot.x, spot.y, 14); return; }
    }
    const cx = ri(150, W - 150), n = ri(2, 4);
    for (let i = 0; i < n; i++) this.spawnSoldier(cx + ri(-90, 90), y - ri(0, 80));
  }

  spawnAmbient() {
    const cam = this.cameras.main;
    if (cam.scrollY < FORT_Y + 120 || Math.random() < 0.3) {
      const side = Math.random() < 0.5;
      const y = Math.max(FORT_Y + 90, cam.scrollY + rnd(H * 0.3, H * 0.65));
      this.spawnSoldier(side ? W + 20 : -20, y);
      return;
    }
    for (let i = 0; i < 6; i++) {
      const x = ri(60, W - 60), y = cam.scrollY - 30;
      if (this.physics.overlapRect(x - 16, y - 16, 32, 32, false, true).length === 0) { this.spawnSoldier(x, y); return; }
    }
  }

  spawnSoldier(x, y) {
    const e = this.enemies.create(x, y, empty('enemy'));
    e.body.setCircle(13, 7, 7);
    e.rotation = Math.PI / 2;
    e.setData({ type: 'soldier', hp: 1, solid: false, speed: rnd(55, 85), nextThink: 0, nextFire: this.time.now + rnd(900, 2000) });
    this.view.man(e);
    return e;
  }

  spawnBunker(x, y, hp) {
    const e = this.enemies.create(x, y, empty('bunker'));
    e.body.setSize(54, 54).setImmovable(true);
    e.body.pushable = false;
    const gun = this.add.image(x, y, empty('mg')).setRotation(Math.PI / 2);
    e.setData({ type: 'bunker', hp, solid: true, gun, burst: 0, nextFire: this.time.now + rnd(500, 1500) });
    this.view.nest(e, gun);
    return e;
  }

  spawnTank(x, y) {
    const e = this.enemies.create(x, y, empty('tank'));
    e.body.setSize(48, 72);
    e.body.pushable = false;
    const gun = this.add.image(x, y, empty('turret')).setRotation(Math.PI / 2);
    e.setData({ type: 'tank', hp: 36, maxHp: 36, solid: true, gun, side: Math.random() < 0.5 ? -1 : 1, nextFire: this.time.now + 2000 });
    this.view.tank(e, gun);
    return e;
  }

  updateEnemies(time) {
    const cam = this.cameras.main, pl = this.player, L = this.L;
    const canFire = this.state === 'play';
    this.enemies.getChildren().slice().forEach(e => {
      if (!e.active) return;
      const type = e.getData('type'), gun = e.getData('gun');
      if (e.y > cam.scrollY + H + 160) { gun?.destroy(); e.destroy(); return; }
      const onScreen = e.y > cam.scrollY + 10 && e.y < cam.scrollY + H - 10 && e.x > 0 && e.x < W;
      const ang = Phaser.Math.Angle.Between(e.x, e.y, pl.x, pl.y);
      const dist = Phaser.Math.Distance.Between(e.x, e.y, pl.x, pl.y);

      if (type === 'soldier') {
        if (time > e.getData('nextThink')) {
          e.setData('nextThink', time + rnd(700, 1500));
          let a;
          if (dist > 230) a = ang + rnd(-0.7, 0.7);
          else if (dist < 130) a = ang + Math.PI + rnd(-0.6, 0.6);
          else a = ang + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2;
          const s = Math.random() < 0.2 ? 0 : e.getData('speed');
          e.setVelocity(Math.cos(a) * s, Math.sin(a) * s);
        }
        const v = e.body.velocity;
        const aiming = time > e.getData('nextFire') - 400;
        e.rotation = !aiming && e.body.speed > 5 ? Math.atan2(v.y, v.x) : ang;
        if (canFire && onScreen && time > e.getData('nextFire') && dist < 560) {
          e.setData('nextFire', time + L.enemyFire * rnd(0.7, 1.3));
          this.enemyShot(e.x, e.y, ang + rnd(-0.1, 0.1), 250 + this.levelIdx * 25, 10);
          this.view.act(e, 'fire');
        }
      } else if (type === 'bunker') {
        gun.rotation = ang;
        if (canFire && onScreen && time > e.getData('nextFire')) {
          let burst = e.getData('burst') || 3;
          this.enemyShot(e.x, e.y, ang + rnd(-0.06, 0.06), 290 + this.levelIdx * 25, 10);
          this.view.act(e);
          burst--;
          e.setData('burst', burst);
          e.setData('nextFire', time + (burst > 0 ? 170 : L.enemyFire * rnd(1.1, 1.5)));
        }
      } else if (type === 'tank') {
        const dx = pl.x - e.x;
        let vx = Math.abs(dx) > 40 ? Math.sign(dx) * 30 : 0;
        const vy = e.y < pl.y - 220 ? 40 : 0;
        if (e.body.blocked.down || e.body.touching.down) vx = e.getData('side') * 45;
        e.setVelocity(vx, vy);
        gun.setPosition(e.x, e.y - 4);
        gun.rotation = Phaser.Math.Angle.RotateTo(gun.rotation, ang, 0.025);
        if (canFire && onScreen && time > e.getData('nextFire') &&
            Math.abs(Phaser.Math.Angle.Wrap(gun.rotation - ang)) < 0.25) {
          e.setData('nextFire', time + 2600);
          const bx = e.x + Math.cos(gun.rotation) * 44, by = e.y - 4 + Math.sin(gun.rotation) * 44;
          this.spawnBullet(this.eBullets, 'shell', bx, by, gun.rotation, 230, time + 4000, { dmg: 25, shell: true });
          this.boomFx(bx, by, 14, false);
          this.view.act(e);
          Sfx.noise(0.3, 600, 0.4);
        }
      }
    });
  }

  enemyShot(x, y, ang, speed, dmg) {
    this.spawnBullet(this.eBullets, 'ebullet', x + Math.cos(ang) * 18, y + Math.sin(ang) * 18, ang, speed, this.time.now + 4000, { dmg });
    Sfx.eshot();
  }

  damageEnemy(e, dmg) {
    if (!e.active) return;
    const hp = e.getData('hp') - dmg;
    e.setData('hp', hp);
    if (hp <= 0) { this.killEnemy(e); return; }
    e.setTintFill(0xffffff);
    this.time.delayedCall(50, () => e.active && e.clearTint());
  }

  killEnemy(e) {
    const type = e.getData('type'), x = e.x, y = e.y;
    const look = this.view.lookOf(e);
    e.getData('gun')?.destroy();
    e.destroy();
    let pts = 100;
    if (type === 'soldier') {
      this.view.fallen({ x, y, rotation: e.rotation }, look, true);
      if (Math.random() < 0.12) this.dropPickup(x, y);
      Sfx.noise(0.12, 800, 0.2);
    } else if (type === 'bunker') {
      pts = 500;
      this.explosion(x, y, 70, 0, 'fx');
      this.view.remains(x, y);
      this.dropPickup(x, y);
    } else if (type === 'tank') {
      pts = 1000;
      this.explosion(x, y, 90, 0, 'fx');
      this.view.wreck(x, y);
      this.dropPickup(x, y, 'nade');
    } else if (type === 'gate') {
      pts = 2000;
      this.explosion(x, y, 120, 0, 'fx');
      this.view.brokenGate();
      this.time.delayedCall(250, () => this.boomFx(x - 40, y + 10, 70, true));
      this.time.delayedCall(500, () => this.boomFx(x + 40, y - 10, 70, true));
      this.missionComplete();
    }
    this.score += pts;
    if (type !== 'soldier') this.floatText(x, y - 20, '+' + pts);
  }

  // ------------------------------------------------ explosions

  explosion(x, y, r, dmg, src) {
    this.boomFx(x, y, r, true);
    if (dmg > 0) {
      this.enemies.getChildren().slice().forEach(e => {
        const reach = r + (e.getData('solid') ? 30 : 0);
        if (e.active && Phaser.Math.Distance.Between(x, y, e.x, e.y) < reach) this.damageEnemy(e, dmg);
      });
    }
    this.barrels.getChildren().slice().forEach(b => {
      if (b.active && Phaser.Math.Distance.Between(x, y, b.x, b.y) < r) this.time.delayedCall(120, () => this.explodeBarrel(b));
    });
    if (src === 'barrel' && Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < r * 0.8) this.hurt(30);
    this.view.crater(x, y, r);
  }

  explodeBarrel(b) {
    if (!b.active) return;
    const x = b.x, y = b.y;
    b.destroy();
    this.explosion(x, y, 90, 12, 'barrel');
  }

  boomFx(x, y, r, big) {
    this.view.boom(x, y, r, big);
    if (!big) return;
    this.cameras.main.shake(160, Math.min(0.012, 0.004 * r / 60));
    Sfx.boom();
  }

  // ------------------------------------------------ pickups

  dropPickup(x, y, kind) {
    kind = kind || pick(['nade', 'nade', 'nade', 'med', 'med', 'rapid', 'spread']);
    const key = { nade: 'nadebox', med: 'medkit', rapid: 'rapid', spread: 'spread' }[kind];
    const it = this.pickups.create(x, y, empty(key));
    this.view.pickup(it, key);
    it.setData('kind', kind);
    this.tweens.add({ targets: it, scale: 1.15, duration: 400, yoyo: true, repeat: -1 });
  }

  collect(it) {
    if (!it.active) return;
    const kind = it.getData('kind');
    let label;
    if (kind === 'nade') { this.grenades = Math.min(9, this.grenades + 3); label = '+3 BOMBE'; }
    if (kind === 'med') { this.hp = Math.min(100, this.hp + 40); label = 'ZDRAVLJE +40'; }
    if (kind === 'rapid' || kind === 'spread') {
      this.weapon = kind; this.weaponUntil = this.time.now + 12000;
      label = kind === 'rapid' ? 'BRZA PALJBA!' : 'TROSTRUKA PALJBA!';
    }
    this.floatText(it.x, it.y - 10, label, '#f0c46a');
    it.destroy();
    Sfx.pickup();
  }

  rescue(c) {
    if (!c.active) return;
    c.getData('label').destroy();
    this.rescued++;
    this.score += 500;
    this.floatText(c.x, c.y - 20, 'CIVIL SPAŠEN! +500', '#c3cf8e');
    this.tweens.add({ targets: c, y: c.y + 60, alpha: 0, duration: 900, onComplete: () => c.destroy() });
    c.body.enable = false;
    Sfx.rescue();
  }

  floatText(x, y, s, color = '#e9c77c') {
    const t = txt(this, x, y, s, 18, color).setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }

  cleanup(time) {
    const cam = this.cameras.main, top = cam.scrollY - 60, bot = cam.scrollY + H + 60;
    [this.pBullets, this.eBullets].forEach(g => g.getChildren().slice().forEach(b => {
      if (time > b.getData('die') || b.y < top || b.y > bot || b.x < -40 || b.x > W + 40) b.destroy();
    }));
    this.pickups.getChildren().slice().forEach(it => { if (it.y > bot + 100) it.destroy(); });
  }

  // ------------------------------------------------ end of mission

  missionComplete() {
    if (this.state !== 'play') return;
    this.state = 'done';
    this.eBullets.clear(true, true);
    const bonus = 1000 * (this.levelIdx + 1) + this.rescued * 250;
    this.score += bonus;
    Sfx.win();
    const last = this.levelIdx === LEVELS.length - 1;
    this.time.delayedCall(900, () => {
      [
        Ui.board(this, W / 2 + 2, H / 2 + 2, 660, 270),
        txt(this, W / 2, H / 2 - 74, 'MISIJA IZVRŠENA!', 44, '#e9c77c').setOrigin(0.5),
        body(this, W / 2, H / 2 + 4, `Spašeno civila: ${this.rescued}\nBonus: ${bonus}`, 26, '#efe3c6', { lineSpacing: 6 }).setOrigin(0.5),
        body(this, W / 2, H / 2 + 78, last ? 'Kninska tvrđava je slobodna...' : 'Sljedeća misija uskoro...', 19, '#b9ab8e').setOrigin(0.5),
      ].forEach(o => o.setScrollFactor(0).setDepth(200));
    });
    this.time.delayedCall(4200, () => {
      if (last) this.scene.start('victory', { score: this.score });
      else this.scene.start('game', { level: this.levelIdx + 1, score: this.score, lives: this.lives, grenades: Math.max(this.grenades, 5) });
    });
  }
}

class OverScene extends Phaser.Scene {
  constructor() { super('over'); }
  create(d) {
    setupCamera(this);
    Ui.place(this, 0).setTint(0x4a4658);
    Ui.embers(this, 500, 760, 320);
    Ui.vignette(this);
    pic(this, 512, 742, 'helmet').setOrigin(0.5, 0.96).setScale(TS * 0.72);
    [[424, 744, 'candle', 1.2], [608, 748, 'candle2', 1.3], [648, 738, 'candle', 1]].forEach(l => Ui.lantern(this, ...l));
    txt(this, W / 2, 130, 'KRAJ IGRE', 88, '#d8604a').setOrigin(0.5);
    Ui.board(this, W / 2 + 2, 366, 660, 300);
    body(this, W / 2, 270, `Misija nije uspjela: ${LEVELS[d.level].short}`, 25).setOrigin(0.5);
    txt(this, W / 2, 326, `Bodovi: ${d.score}`, 36, '#e9c77c').setOrigin(0.5);
    if (window.Leaderboard) Leaderboard.gameOver({ game: 'commando', score: d.score });
    const go = txt(this, W / 2, 402, 'ENTER ili klik — pokušaj ponovno ovu misiju', 21).setOrigin(0.5);
    body(this, W / 2, 450, 'ESC — glavni izbornik', 19, '#b9ab8e').setOrigin(0.5);
    Ui.pulse(this, go);
    const retry = () => this.scene.start('game', { level: d.level, score: 0, lives: 3, grenades: 5 });
    this.input.keyboard.once('keydown-ENTER', retry);
    this.input.once('pointerdown', retry);
    this.input.keyboard.once('keydown-ESC', () => this.scene.start('menu'));
  }
}

class VictoryScene extends Phaser.Scene {
  constructor() { super('victory'); }
  create(d) {
    setupCamera(this);
    Ui.place(this, 2);
    const top = Places.banner.y - 118;
    this.flag = new Ui.Flag(this, Places.banner.x + 3, top + 96, 0.9);
    this.tweens.add({ targets: this.flag, y: top, duration: 4000, ease: 'Sine.Out' });
    pic(this, 590, 470, 'marko-big').setOrigin(0.44, 0.9).setScale(TS * 0.36);
    Ui.board(this, W / 2 + 2, 666, 900, 210);
    txt(this, W / 2, 604, 'POBJEDA!', 50, '#e9c77c').setOrigin(0.5);
    body(this, W / 2, 646, 'Kolovoz 1995. — Marko je podigao hrvatsku zastavu na kninskoj tvrđavi.', 21).setOrigin(0.5);
    body(this, W / 2, 675, 'Hvala svim hrvatskim braniteljima.', 21, '#cdbf9f').setOrigin(0.5);
    txt(this, W / 2, 707, `Bodovi: ${d.score}`, 23, '#e9c77c').setOrigin(0.5);
    if (window.Leaderboard) Leaderboard.gameOver({ game: 'commando', score: d.score });
    body(this, W / 2, 738, 'ENTER — glavni izbornik', 16, '#b9ab8e').setOrigin(0.5);
    Sfx.win();
    this.time.delayedCall(1500, () => {
      this.input.keyboard.once('keydown-ENTER', () => this.scene.start('menu'));
      this.input.once('pointerdown', () => this.scene.start('menu'));
    });
  }
  update(time) { this.flag.update(time); }
}

// The lettering is baked into pictures, so the fonts have to be there first.
const fonts = document.fonts
  ? Promise.race([Promise.all(['20px "Alfa Slab One"', '800 20px Nunito'].flatMap(f => ['AZaz09', 'ČĆŽŠĐčćžšđ'].map(t => document.fonts.load(f, t)))), new Promise(r => setTimeout(r, 3000))]).catch(() => {})
  : Promise.resolve();
fonts.then(() => {
  window.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W * K,
    height: H * K,
    backgroundColor: '#140d10',
    audio: { noAudio: true },
    physics: { default: 'arcade', arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, MenuScene, GameScene, OverScene, VictoryScene],
  });
});
