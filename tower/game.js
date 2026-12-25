'use strict';

// The game world: map, towers, enemies, projectiles and the wave clock. The HUD lives in UIScene (ui.js).

const SAYINGS = {
  dudek: ['Bež\' odi!', 'Kaj je sad ovo?!', 'Ne bu išlo!', 'Regica, dojdi!', 'To je moja zemlja!'],
  regica: ['Evo ti lonec!', 'Dudek, pomozi!', 'Van iz moje kuhnje!', 'Sram te bilo!'],
  mamica: ['Bog vas vidi!', 'Kaj delate, nesrečniki?!', 'Bum vam ja!', 'Joj meni!'],
  lovec: ['Bum ti ja pokazal!', 'Pif-paf!', 'Ni lova bez Pepeka!'],
  pcele: ['Bzzz!', 'Bzz-bzz-bzz!'],
  zvono: ['Bim-bam!', 'Ding-dong!'],
};
const BOSS_LINES = {
  komisija: 'Imate li vi papire za to?',
  jastreb: 'Kriiiii!',
  bager: 'Brrrm! Tu bu nova cesta!',
  direktor: 'Ja sam ovdje glavni!',
};
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// How long the pictures of a blow last, in seconds of the game, and how high up a health bar goes.
const BLOW = { hurl: [0.05, 0.2, 0.3], bell: 0.84 };
const HEAD = { lisica: 26, guska: 30, purger: 48, vrana: 30, poreznik: 54, vepar: 36 };
// units of the road to one round of an attacker's walk (or a quarter turn of the wheels)
const STRIDE = { lisica: 38, guska: 20, purger: 46, poreznik: 30, vepar: 36 };
const FLAP = { vrana: 0.055, jastreb: 0.09 };

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    // the lettering is painted into pictures, so its font has to be there first
    const fonts = Promise.all([document.fonts.load('20px "Titan One"', 'Čćšđž'), document.fonts.load('800 16px Nunito', 'Čćšđž')]).catch(() => {});
    Promise.race([fonts, new Promise(ok => setTimeout(ok, 3000))]).then(() => {
      Art.build(this);
      Ui.build(this);
      this.scene.start('Menu');
    });
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) { this.cfg = data; }

  create() {
    const d = this.cfg, sv = d.save;
    this.savedAt = null; // the wave of this game's latest save
    this.size = SIZES[d.sizeKey];
    this.diff = DIFFS[d.diffKey];
    this.map = generateMap(d.sizeKey, d.seed);
    this.pw = this.map.W * TILE; this.ph = this.map.H * TILE;
    this.gold = sv ? sv.gold : Math.round(this.size.gold * this.diff.gold);
    this.lives = sv ? sv.lives : this.diff.lives;
    this.waveNum = sv ? sv.wave : 0;
    this.stats = sv ? sv.stats : { kills: 0, built: 0, leaked: 0, time: 0 };
    this.season = seasonFor(this.size, Math.min(this.size.waves, this.waveNum + 1));
    this.points = sv ? sv.points || 0 : 0;
    this.startRun(sv);
    this.layMap();

    this.enemies = []; this.towers = []; this.projectiles = []; this.tracers = []; this.bolts = []; this.fires = [];
    this.towerAt = new Map();
    this.queues = [[], []]; this.qTimers = [0, 0];
    this.spawning = false;
    this.waveLeft = {};
    this.countdown = this.waveNum > 0 ? this.size.breakSec : null;
    this.speed = 1; this.paused = false; this.over = false; this.modal = false;
    this.buildType = null; this.selected = null;
    this.lastSay = -10; this.bubbles = 0;
    this.pending = [];
    // birds cut the corners of the track diagonally, so they still pass over the defenders
    this.flyRoutes = this.map.routes.map(r => makeRoute(r.points.filter((p, i) => i === 0 || i === r.points.length - 1 || i % 2 === 0)));
    this.home = this.map.routes[0].points[this.map.routes[0].points.length - 1];

    this.gridG = this.add.graphics().setDepth(19000);
    this.rangeG = this.add.graphics().setDepth(20000);
    this.fxG = this.add.graphics().setDepth(30000);
    this.barsG = this.add.graphics().setDepth(31000);
    this.ghost = Figures.add(this, 'dudek0', 0, 0).setAlpha(0.8).setVisible(false).setDepth(25000);
    this.ghostTile = null;

    this.setupCamera();
    this.setupInput();
    this.spawnHens();
    this.storkT = 12;

    if (sv) for (const t of sv.towers) this.buildTower(t.type, t.tx, t.ty, t);

    this.scene.launch('UI');
    this.events.once('shutdown', () => {
      this.scene.stop('UI'); this.ui = null; this.coming = null;
      Scenery.drop(this);
    });
    if (sv) this.later(ui => ui.toast(`Nastavljamo: val ${this.waveNum + 1} od ${this.size.waves}`));
    else this.later(ui => ui.toast('Postavi branitelje uz put pa klikni "Kreni!"', 5000));
  }

  // A run is scored against the clock of its token, so a game that was saved keeps its token with it.
  // One without a token, or with one the Worker would no longer take, is played for fun.
  startRun(sv) {
    const L = window.Leaderboard;
    this.run = null;
    if (!L) return;
    if (!sv) {
      const run = this.run = { token: null, born: Date.now() };
      // the first save may be older than the answer; before that, someone else's save is still there
      L.start('tower').then(t => { run.token = t; if (t && this.run === run && this.sys.isActive() && this.savedAt !== null && this.calm()) this.save(); });
      return;
    }
    const ok = L.fresh(sv.run);
    this.run = ok ? sv.run : null;
    L.resume('tower', ok ? sv.run.token : null);
  }

  addScore(n) { this.points += Math.round(n * this.diff.score); }

  // ---------- the painted map ----------

  layMap() {
    const { key, small } = new Scenery.Season(this, this.map, this.season).finish();
    this.small = small;
    this.ground = this.add.image(0, 0, key).setOrigin(0).setDisplaySize(this.pw, this.ph).setDepth(-2);
    this.things = Scenery.standing(this.map).map(([name, x, y]) => this.add.image(x, y, Scenery.sheetKey(this.season), name)
      .setScale(TS).setOrigin(0.5, Scenery.BY / Scenery.BH).setDepth(y));
    this.coming = null;
  }

  // the new season fades in over the old one
  turnSeason(s) {
    const old = this.ground, was = old.texture.key;
    const { key, small } = (this.coming || new Scenery.Season(this, this.map, s)).finish();
    this.season = s; this.small = small;
    this.ground = this.add.image(0, 0, key).setOrigin(0).setDisplaySize(this.pw, this.ph).setDepth(-1).setAlpha(0);
    this.tweens.add({ targets: this.ground, alpha: 1, duration: 1600, onComplete: () => { this.ground.setDepth(-2); old.destroy(); this.textures.remove(was); } });
    for (const t of this.things) this.time.delayedCall(200 + Math.random() * 1200, () => { t.setTexture(Scenery.sheetKey(s), t.frame.name).setOrigin(0.5, Scenery.BY / Scenery.BH); });
    this.coming = null;
    this.later(ui => ui.refreshMap());
  }

  // Between waves: paints whoever comes next for the first time, one a frame, and starts on the next
  // season two waves before it is due.
  prepare() {
    const w = this.waveNum + 1;
    if (this.season < 3 && seasonFor(this.size, Math.min(this.size.waves, w + 2)) !== this.season) this.coming = new Scenery.Season(this, this.map, this.season + 1);
    if (this.prepared === w) return;
    const next = makeWave(this.size, w, this.waveRnd(w)).groups.find(q => !Figures.has(this, q.type));
    if (next) Figures.ready(this, next.type); else this.prepared = w;
  }

  later(f) { if (this.ui) f(this.ui); else this.pending.push(() => f(this.ui)); }

  // ---------- camera & input ----------

  setupCamera() {
    const cam = this.cameras.main;
    cam.setViewport(VIEW.x * K, VIEW.y * K, VIEW.w * K, VIEW.h * K);
    cam.setBackgroundColor('#3a2a1c');
    cam.setBounds(0, 0, this.pw, this.ph);
    this.minZoom = Math.min(1, VIEW.w / this.pw, VIEW.h / this.ph) * K;
    cam.setZoom(Math.max(this.minZoom, 0.85 * K));
    const start = this.map.routes[0].points[0];
    // open on the entrance, where the first defenders will go
    cam.centerOn(start.x + cam.width / cam.zoom / 2 - 20, start.y);
  }

  // sx, sy: the point of the canvas that stays where it is
  zoomBy(f, sx = (VIEW.x + VIEW.w / 2) * K, sy = (VIEW.y + VIEW.h / 2) * K) {
    const cam = this.cameras.main;
    const z1 = cam.zoom, z2 = Phaser.Math.Clamp(z1 * f, this.minZoom, 1.6 * K);
    const ox = sx - VIEW.x * K - cam.width / 2, oy = sy - VIEW.y * K - cam.height / 2;
    const wx = cam.scrollX + cam.width / 2 + ox / z1, wy = cam.scrollY + cam.height / 2 + oy / z1;
    cam.setZoom(z2);
    cam.scrollX = wx - cam.width / 2 - ox / z2;
    cam.scrollY = wy - cam.height / 2 - oy / z2;
  }

  inView(p) { const x = p.x / K, y = p.y / K; return x >= VIEW.x && x < VIEW.x + VIEW.w && y >= VIEW.y && y < VIEW.y + VIEW.h; }

  setupInput() {
    const cam = this.cameras.main;
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', p => {
      Sound.init();
      if (!this.inView(p) || this.over || this.modal) return;
      if (p.button === 2 && (this.buildType || this.selected)) { this.cancelBuild(); this.select(null); return; }
      this.press = { x: p.x, y: p.y, sx: cam.scrollX, sy: cam.scrollY, drag: p.button !== 0, btn: p.button };
    });
    this.input.on('pointermove', p => {
      const pr = this.press;
      if (pr && p.isDown) {
        const dx = p.x - pr.x, dy = p.y - pr.y;
        if (!pr.drag && Math.abs(dx) + Math.abs(dy) > 10 * K) pr.drag = true;
        if (pr.drag) { cam.scrollX = pr.sx - dx / cam.zoom; cam.scrollY = pr.sy - dy / cam.zoom; }
      }
      this.updateGhost(p);
    });
    this.input.on('pointerup', p => {
      const pr = this.press;
      this.press = null;
      if (!pr || pr.drag || pr.btn !== 0 || !this.inView(p) || this.over || this.modal) return;
      const w = p.positionToCamera(cam);
      const tx = Math.floor(w.x / TILE), ty = Math.floor(w.y / TILE);
      if (this.buildType) {
        const type = this.buildType;
        if (this.tryBuild(type, tx, ty) && !(p.event && p.event.shiftKey)) this.cancelBuild();
        this.updateGhost(p);
        return;
      }
      this.select(this.towerAt.get(tkey(tx, ty)) || null);
    });
    this.input.on('wheel', (p, objs, dx, dy) => {
      if (!this.inView(p) || this.modal) return;
      this.zoomBy(dy > 0 ? 0.88 : 1 / 0.88, p.x, p.y);
    });

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown', e => {
      Sound.init();
      if (this.over || this.modal) return;
      const k = e.key.toLowerCase();
      const idx = '123456'.indexOf(k);
      if (idx >= 0) { this.selectBuild(TOWER_ORDER[idx]); return; }
      if (k === ' ') { this.callWave(); e.preventDefault(); }
      else if (k === 'escape') { this.cancelBuild(); this.select(null); }
      else if (k === 'u' && this.selected) {
        if (this.selected.level === TOP_LEVEL - 1) this.later(ui => ui.toast('Odaberi put: tipka Q ili E', 1800));
        else this.upgrade(this.selected);
      } else if ((k === 'q' || k === 'e') && this.selected && this.selected.level === TOP_LEVEL - 1) this.upgrade(this.selected, k === 'q' ? 'a' : 'b');
      else if ((k === 'x' || k === 'delete' || k === 'backspace') && this.selected) this.sell(this.selected);
      else if (k === 't' && this.selected) this.cycleMode(this.selected);
      else if (k === 'p') this.togglePause();
      else if (k === 'f') this.cycleSpeed();
      else if (k === 'm' && this.ui) this.ui.musicB.setActive(Sound.toggleMusic());
      else if (k === '+' || k === '=') this.zoomBy(1 / 0.85);
      else if (k === '-') this.zoomBy(0.85);
    });
  }

  // ---------- building ----------

  selectBuild(type) {
    if (this.over) return;
    if (this.buildType === type) { this.cancelBuild(); return; }
    this.select(null);
    this.buildType = type;
    this.ghost.setTexture(Figures.ready(this, type + '0'), 'idle0').setScale(TS);
    this.drawGrid();
    if (this.lastPointer) this.updateGhost(this.lastPointer);
    if (this.ui) this.ui.infoDirty = true;
  }

  cancelBuild() {
    this.buildType = null;
    this.ghost.setVisible(false);
    this.ghostTile = null;
    this.gridG.clear();
    this.drawRanges();
    if (this.ui) this.ui.infoDirty = true;
  }

  canBuild(tx, ty) {
    return tx >= 0 && ty >= 0 && tx < this.map.W && ty < this.map.H && !this.map.blocked.has(tkey(tx, ty)) && !this.towerAt.has(tkey(tx, ty));
  }

  drawGrid() {
    const g = this.gridG;
    g.clear();
    g.lineStyle(1.5, 0xfff6dc, 0.45);
    for (let y = 0; y < this.map.H; y++) for (let x = 0; x < this.map.W; x++) {
      if (this.canBuild(x, y)) g.strokeRect(x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6);
    }
  }

  updateGhost(p) {
    this.lastPointer = p;
    if (!this.buildType || !this.inView(p) || this.modal) { if (this.ghost.visible) { this.ghost.setVisible(false); this.ghostTile = null; this.drawRanges(); } return; }
    const w = p.positionToCamera(this.cameras.main);
    const tx = Math.floor(w.x / TILE), ty = Math.floor(w.y / TILE);
    const ok = this.canBuild(tx, ty) && this.gold >= TOWERS[this.buildType].cost;
    this.ghost.setVisible(true).setPosition(tx * TILE + 20, ty * TILE + 32);
    if (ok) this.ghost.clearTint(); else this.ghost.setTint(0xff7070);
    this.ghostTile = { tx, ty, ok };
    this.drawRanges();
  }

  drawRanges() {
    const g = this.rangeG;
    g.clear();
    const t = this.selected;
    if (t) {
      const r = t.st.range;
      g.fillStyle(0xfff8e0, 0.15); g.fillCircle(t.x, t.y - 6, r);
      g.lineStyle(2, 0xfff8e0, 0.8); g.strokeCircle(t.x, t.y - 6, r);
      g.lineStyle(3, 0xffd23a, 1); g.strokeEllipse(t.x, t.y + 1, 50, 23);
    }
    if (this.buildType && this.ghostTile) {
      const { tx, ty, ok } = this.ghostTile;
      const r = towerStats(this.buildType, 0).range;
      const col = ok ? 0xfff8e0 : 0xff5050;
      g.fillStyle(col, 0.15); g.fillCircle(tx * TILE + 20, ty * TILE + 24, r);
      g.lineStyle(2, col, 0.8); g.strokeCircle(tx * TILE + 20, ty * TILE + 24, r);
      g.lineStyle(2, col, 0.9); g.strokeRect(tx * TILE + 1, ty * TILE + 1, TILE - 2, TILE - 2);
    }
  }

  tryBuild(type, tx, ty) {
    const def = TOWERS[type];
    if (!this.canBuild(tx, ty)) { Sound.deny(); return false; }
    if (this.gold < def.cost) { Sound.deny(); this.later(ui => ui.toast('Nema dosta dinara!', 1200)); return false; }
    this.gold -= def.cost;
    this.buildTower(type, tx, ty, null);
    this.stats.built++;
    Sound.build();
    if (this.calm()) this.save();
    return true;
  }

  buildTower(type, tx, ty, saved) {
    const def = TOWERS[type];
    const x = tx * TILE + 20, y = ty * TILE + 32;
    const t = {
      type, def, tx, ty, x, y, level: saved ? saved.level : 0, cd: 0.3, mode: saved ? saved.mode : (def.mode || 'prvi'),
      spent: saved ? saved.spent : def.cost, kills: saved ? saved.kills : 0, fresh: !saved, auraT: 0,
      blow: 9, clock: Math.random() * 4, wound: -9, bless: 1,
    };
    // games saved before there were two ways had the first one's numbers on the last level
    t.way = t.level >= TOP_LEVEL ? (saved.way === 'b' ? 'b' : 'a') : null;
    t.base = this.add.image(x, y - 1, 'temelj', '0').setScale(TS).setOrigin(0.5, 0.45).setDepth(y - 1);
    t.spr = Figures.add(this, type + '0', x, y).setDepth(y);
    this.towers.push(t);
    this.towerAt.set(tkey(tx, ty), t);
    this.dressTower(t);
    if (!saved) {
      t.spr.setScale(TS, TS * 0.2);
      this.tweens.add({ targets: t.spr, scaleY: TS, duration: 260, ease: 'Back.Out' });
      this.puff(x, y, 3);
    }
    if (this.buildType) this.drawGrid();
    return t;
  }

  // the numbers and the looks of a tower's level
  dressTower(t) {
    t.st = towerStats(t.type, t.level, t.way);
    const lv = t.level + (t.way || '');
    t.spr.setTexture(Figures.ready(this, t.type + lv), 'idle0');
    t.base.setFrame(lv);
    this.spreadBlessing();
  }

  // who stands within reach of a blessing works faster; two of them are no better than one
  spreadBlessing() {
    const from = this.towers.filter(t => t.st && t.st.bless);
    for (const t of this.towers) t.bless = Math.max(1, ...from.filter(b => b !== t && Math.hypot(b.x - t.x, b.y - t.y) <= b.st.range).map(b => b.st.bless));
  }

  select(t) {
    this.selected = t;
    this.drawRanges();
    if (this.ui) this.ui.infoDirty = true;
  }

  refund(t) { return t.fresh ? t.spent : Math.floor(t.spent * 0.7); }

  // way: a or b, needed for the step to the top level
  upgrade(t, way) {
    if (t.level >= TOP_LEVEL || (t.level === TOP_LEVEL - 1 && !t.def.ways[way])) return;
    const cost = t.def.up[t.level];
    if (this.gold < cost) { Sound.deny(); return; }
    this.gold -= cost;
    t.spent += cost;
    t.level++;
    if (t.level === TOP_LEVEL) t.way = way;
    this.dressTower(t);
    this.tweens.killTweensOf(t.spr);
    t.spr.setScale(TS);
    this.tweens.add({ targets: t.spr, scaleX: TS * 1.18, scaleY: TS * 1.18, duration: 120, yoyo: true });
    this.puff(t.x, t.y - 10, 4);
    this.sparks(t.x, t.y - 26, t.level === TOP_LEVEL ? 9 : 5);
    Sound.coin();
    this.drawRanges();
    if (this.ui) this.ui.infoDirty = true;
    if (this.calm()) this.save();
  }

  sell(t) {
    const r = this.refund(t);
    this.gold += r;
    this.floatText(t.x, t.y - 30, '+' + r, '#f2c21c');
    this.puff(t.x, t.y, 4);
    this.tweens.killTweensOf(t.spr); t.spr.destroy(); t.base.destroy();
    this.towers.splice(this.towers.indexOf(t), 1);
    this.towerAt.delete(tkey(t.tx, t.ty));
    this.spreadBlessing();
    this.select(null);
    Sound.coin();
    if (this.buildType) this.drawGrid();
    if (this.calm()) this.save();
  }

  cycleMode(t) {
    if (t.def.aura || t.def.pulse) return;
    t.mode = MODE_ORDER[(MODE_ORDER.indexOf(t.mode) + 1) % MODE_ORDER.length];
    if (this.ui) this.ui.infoDirty = true;
  }

  togglePause() { if (!this.over) this.paused = !this.paused; }

  cycleSpeed() { this.speed = this.speed === 3 ? 1 : this.speed + 1; this.tweens.timeScale = this.speed; }

  // ---------- waves ----------

  earlyBonus() { return this.countdown ? Math.round(this.countdown * (1 + this.waveNum * 0.08)) : 0; }

  // No enemies on the map and none waiting to come: the only moment the game is saved.
  calm() { return !this.spawning && !this.enemies.length; }

  callWave() {
    if (this.spawning || this.over || this.waveNum >= this.size.waves) return;
    const bonus = this.earlyBonus();
    if (bonus > 0) { this.addScore(Math.floor(this.countdown) * POINTS.early); this.gold += bonus; Sound.coin(); this.later(ui => ui.toast(`Rani početak: +${bonus} dinara`, 1500)); }
    this.startWave();
  }

  waveRnd(w) { return mulberry32(this.cfg.seed * 31 + w * 7919); }

  previewNext() {
    const n = this.waveNum + 1;
    if (n > this.size.waves) return '';
    const wave = makeWave(this.size, n, this.waveRnd(n));
    const counts = {};
    for (const g of wave.groups) counts[g.type] = (counts[g.type] || 0) + g.count;
    return Object.keys(counts).map(k => `${counts[k]}× ${ENEMIES[k].name}`).join(', ');
  }

  // Waves overlap: the clock for the next one starts as soon as this one has finished coming out,
  // so a game's length depends on the wave count rather than on how long the stragglers take.
  startWave() {
    this.waveNum++;
    const wave = makeWave(this.size, this.waveNum, this.waveRnd(this.waveNum));
    this.queues = [[], []];
    let total = 0;
    for (const g of wave.groups) {
      const gate = Math.min(g.gate, this.map.routes.length - 1);
      const q = this.queues[gate];
      for (let i = 0; i < g.count; i++) q.push({ type: g.type, wait: g.gap });
      q.push({ type: null, wait: 1.8 });
      total += g.count;
    }
    this.waveLeft[this.waveNum] = total;
    this.qTimers = [0.4, 1.4];
    this.spawning = true;
    this.countdown = null;
    for (const t of this.towers) t.fresh = false;
    if (this.ui) this.ui.infoDirty = true;
    const s = seasonFor(this.size, this.waveNum);
    if (s !== this.season) {
      this.turnSeason(s);
      this.later(ui => ui.banner(`${s === 1 ? 'Došlo' : 'Došla'} je ${SEASONS[s].toLowerCase()}!\n${wave.title || 'Val ' + this.waveNum}`, '#9ad8ff'));
    } else this.later(ui => ui.banner(wave.title || `Val ${this.waveNum}`, wave.boss ? '#ff8ae0' : '#ffd84a'));
    if (this.size.spawn2From && this.waveNum === this.size.spawn2From && this.map.routes[1]) {
      const g = this.map.gates[1];
      this.cameras.main.flash(250, 255, 240, 200);
      this.floatText(g.tx * TILE + 20, g.ty * TILE + 20, '!!!', '#c8262e', 32);
    }
    Sound.waveStart();
  }

  spawnDone() {
    this.spawning = false;
    if (this.waveNum >= this.size.waves) return;
    this.countdown = this.size.breakSec;
    if (this.size.spawn2From && this.waveNum + 1 === this.size.spawn2From && this.map.routes[1]) {
      this.later(ui => ui.toast('Pazi! Od sljedećeg vala napadaju i s drugog puta (KOPRIVNICA).\nPostavi branitelje i uz njega!', 6000));
      const g = this.map.gates[1];
      this.cameras.main.pan(g.tx * TILE + 20, g.ty * TILE + 20, 800, 'Sine.easeInOut');
      this.ring(g.tx * TILE + 20, g.ty * TILE + 20, 80, 0xc8262e);
    }
  }

  enemyGone(e) {
    if (--this.waveLeft[e.wave] > 0) return;
    const w = e.wave;
    const bonus = Math.round((30 + 5 * w) * this.diff.gold);
    this.gold += bonus;
    this.addScore(POINTS.wave(w));
    if (w >= this.size.waves) { if (!this.over && this.lives > 0) this.finish(true); return; }
    if (!(this.size.spawn2From && this.waveNum + 1 === this.size.spawn2From)) this.later(ui => ui.toast(`Val ${w} odbijen! +${bonus} dinara`, 2200));
    Sound.coin();
  }

  save() {
    if (this.over) return;
    this.savedAt = this.waveNum;
    writeSave({
      v: 1, sizeKey: this.cfg.sizeKey, diffKey: this.cfg.diffKey, seed: this.cfg.seed,
      wave: this.waveNum, gold: this.gold, lives: this.lives, stats: { ...this.stats }, points: this.points, run: this.run,
      towers: this.towers.map(t => ({ type: t.type, tx: t.tx, ty: t.ty, level: t.level, way: t.way, mode: t.mode, spent: t.spent, kills: t.kills })),
    });
  }

  finish(win) {
    this.over = true;
    this.cancelBuild();
    this.select(null);
    clearSave();
    if (win) {
      this.addScore(this.lives * POINTS.life);
      Sound.fanfare();
      for (let i = 0; i < 12; i++) this.time.delayedCall(i * 160, () => this.puff(this.home.x + (Math.random() - 0.5) * 120, this.home.y - Math.random() * 80, 5));
    } else Sound.lose();
    this.later(ui => ui.showEnd(win));
  }

  // ---------- enemies ----------

  spawn(type, gate) {
    const def = ENEMIES[type];
    const route = def.fly ? this.flyRoutes[gate] : this.map.routes[gate];
    const mul = hpMul(this.size, this.diff, this.waveNum);
    const hp = def.hp * (def.boss ? Math.pow(mul, 0.8) : mul);
    const e = {
      type, def, hp, maxHp: hp, route, dist: 0, x: 0, y: 0, dx: 1,
      speed: def.speed * (0.94 + Math.random() * 0.12), curSpeed: def.speed,
      stun: 0, poisonT: 0, poisonDps: 0, slowAura: 0, slowShown: 0, anim: Math.random(), hitT: 0,
      bounty: def.bounty ? Math.max(1, Math.round(def.bounty * bountyMul(this.size, this.diff, this.waveNum))) : 0,
      fly: !!def.fly, dead: false, wob: Math.random() * 6, wave: this.waveNum,
    };
    routePos(route, 0, e);
    e.spr = Figures.add(this, type, e.x, e.y);
    e.shadow = Art.add(this, 'sjena', e.x, e.y, def.r / (e.fly ? 20 : 17)).setDepth(2);
    this.enemies.push(e);
    if (def.boss) {
      Sound.boss();
      this.time.delayedCall(800, () => { if (!e.dead) this.say(e.x, e.y - 74, BOSS_LINES[type], true); });
    }
  }

  damage(e, amt, type, pierce, tower) {
    if (e.dead) return;
    if (type === 'phys' && e.def.armor) amt *= 1 - e.def.armor * (pierce ? 0.5 : 1);
    e.hp -= amt;
    if (amt > 4) e.hitT = 0.07;
    if (e.hp <= 0) this.kill(e, tower);
  }

  kill(e, tower) {
    e.dead = true;
    this.gold += e.bounty;
    this.stats.kills++;
    this.addScore(POINTS.kill(e.type));
    if (tower) tower.kills++;
    this.enemyGone(e); // may end the game, so everything is counted by now
    if (e.bounty) this.floatText(e.x, e.y - 26, '+' + e.bounty, '#ffd84a', e.def.boss ? 26 : 14);
    this.puff(e.x, e.y - 8, e.def.boss ? 10 : 3);
    Sound.pop();
    if (e.def.boss) { Sound.boom(); this.cameras.main.shake(250, 0.006); }
    // thrown off its feet, then flat on the ground for a moment
    const spr = e.spr.clearTint(), wheels = !Figures.CAST[e.type].names.includes('fall');
    e.shadow.destroy();
    spr.setFrame(wheels ? 'down' : 'fall');
    if (!wheels) this.time.delayedCall(150 / this.speed, () => { if (spr.active) spr.setFrame('down'); });
    if (e.fly) this.tweens.add({ targets: spr, y: e.y - 6, duration: 260, ease: 'Quad.In' });
    else this.tweens.add({ targets: spr, y: spr.y - (wheels ? 4 : 9), duration: 90, yoyo: true });
    spr.setDepth(e.y - 2);
    this.tweens.add({ targets: spr, alpha: 0, delay: wheels ? 900 : 420, duration: 350, onComplete: () => spr.destroy() });
  }

  leak(e) {
    e.dead = true;
    this.enemyGone(e);
    const loss = e.type === 'direktor' ? 10 : e.def.boss ? 5 : 1;
    this.lives -= loss;
    this.stats.leaked++;
    Sound.leak();
    this.cameras.main.shake(180, 0.004);
    this.floatText(this.home.x, this.home.y - 40, '-' + loss, '#ff6a5a', 22);
    if (this.time.now - this.lastSay > 3) this.say(this.home.x - 30, this.home.y - 50, pick(['Joj, Regica!', 'Ne v hižu!', 'Kaj je to bilo?!']));
    const spr = e.spr;
    this.tweens.add({ targets: spr, alpha: 0, scale: TS * 0.4, duration: 300, onComplete: () => spr.destroy() });
    e.shadow.destroy();
    if (this.lives <= 0 && !this.over) this.finish(false);
  }

  // ---------- towers ----------

  inRange(t, e, r2) {
    if (e.dead || (e.fly && !t.st.air)) return false;
    const dx = e.x - t.x, dy = e.y - (t.y - 6);
    return dx * dx + dy * dy <= r2;
  }

  score(t, e) {
    switch (t.mode) {
      case 'zadnji': return e.route.total - e.dist;
      case 'jaki': return e.hp;
      case 'blizu': return -Math.hypot(e.x - t.x, e.y - t.y);
      default: return e.dist - e.route.total;
    }
  }

  targets(t, n) {
    const r = t.st.range, r2 = r * r;
    const list = [];
    for (const e of this.enemies) if (this.inRange(t, e, r2)) list.push(e);
    if (list.length > 1) list.sort((a, b) => this.score(t, b) - this.score(t, a));
    return list.slice(0, n);
  }

  updateTower(t, dt) {
    const st = t.st;
    t.blow += dt;
    if (st.aura) {
      const r = st.range, r2 = r * r;
      let any = false;
      for (const e of this.enemies) {
        if (!this.inRange(t, e, r2)) continue;
        any = true;
        e.slowAura = Math.max(e.slowAura, st.slow * (e.def.boss ? 0.5 : 1));
        this.damage(e, st.dps * dt, 'magic', false, t);
      }
      t.auraT -= dt;
      if (any && t.auraT <= 0) {
        t.auraT = 1.3; t.blow = 0;
        this.ring(t.x, t.y - 6, r, st.bless ? 0xffd84a : 0xb06aff);
        this.chatter(t);
      }
      return;
    }
    t.cd -= dt * t.bless;
    if (t.cd > 0) return;
    if (st.pulse) {
      const r2 = st.range * st.range;
      const near = this.enemies.filter(e => this.inRange(t, e, r2));
      if (!near.length) { t.cd = 0; return; }
      const shock = (e, dmg) => { this.damage(e, dmg, 'magic', false, t); e.stun = Math.max(e.stun, st.stun * (e.def.boss ? 0.4 : 1)); };
      if (st.bolt) {
        // lightning into the strongest one, then on to whoever is nearest to it
        const first = near.reduce((a, b) => (b.hp > a.hp ? b : a)), far = e => Math.hypot(e.x - first.x, e.y - first.y);
        const chain = [first, ...near.filter(e => e !== first).sort((a, b) => far(a) - far(b)).slice(0, st.bolt - 1)];
        let from = { x: t.x, y: t.y - 66 };
        chain.forEach((e, i) => {
          const to = { x: e.x, y: e.y - (e.fly ? 22 : 12) };
          this.bolts.push({ from, to, t: 0.22 }); from = to;
          shock(e, st.dmg * (i ? 0.5 : 1));
        });
      } else {
        for (const e of near) shock(e, st.dmg);
        this.ring(t.x, t.y - 20, st.range, 0xffd23a);
      }
      t.cd = st.period; t.blow = 0;
      Sound.shot(st.bolt ? 'grom' : t.type);
      this.chatter(t);
      return;
    }
    const tg = this.targets(t, st.targets || 1);
    if (!tg.length) { t.cd = 0; return; }
    t.cd = 1 / st.rate; t.blow = 0; t.wound = this.stats.time;
    const left = tg[0].x < t.x - 4;
    if (st.proj !== 'pcela') t.spr.setFlipX(left);
    const sx = t.x + (tg[0].x < t.x ? -14 : 14), sy = t.y - 30;
    for (const e of tg) {
      if (st.proj === 'vile') {
        this.projectiles.push({ kind: 'vile', x: sx, y: sy, target: e, speed: 470, dmg: st.dmg, tower: t,
          spr: Art.add(this, st.pic, sx, sy, 0.86).setDepth(20500) });
      } else if (st.proj === 'pcela') {
        this.projectiles.push({ kind: 'pcela', x: t.x, y: t.y - 30, target: e, speed: 230, dps: st.dps, tower: t, wob: Math.random() * 6, age: 0,
          pic: st.pic, spr: Art.add(this, st.pic + '0', t.x, t.y - 30).setDepth(20500) });
      } else if (st.proj === 'lonac') {
        const T = 0.6;
        const lead = {};
        if (e.fly) { lead.x = e.x; lead.y = e.y; } else routePos(e.route, Math.min(e.route.total, e.dist + e.curSpeed * T), lead);
        this.projectiles.push({ kind: 'lonac', sx, sy, ex: lead.x, ey: lead.y, t: 0, T, dmg: st.dmg, splash: st.splash, burn: st.burn, burnFor: st.burnFor, tower: t,
          spr: Art.add(this, st.pic, sx, sy, t.way ? 1 : 0.8).setDepth(20500) });
      } else if (st.proj === 'metak') {
        const mx = t.x + (left ? -34 : 34), my = t.y - 32;
        this.damage(e, st.dmg, 'phys', true, t);
        this.tracers.push({ x1: mx, y1: my, x2: e.x, y2: e.y - 8, t: 0.09 });
        if (st.spread) for (const o of this.enemies) {
          if (o === e || o.dead || Math.hypot(o.x - e.x, o.y - e.y) > st.spread) continue;
          this.damage(o, st.dmg * 0.7, 'phys', true, t);
          this.tracers.push({ x1: mx, y1: my, x2: o.x, y2: o.y - 8, t: 0.09 });
        }
        this.puff(mx, my, 1);
      }
    }
    Sound.shot(t.type);
    this.chatter(t);
  }

  chatter(t) {
    const now = this.stats.time;
    if (now - this.lastSay < 9 || Math.random() > 0.12) return;
    this.lastSay = now;
    this.say(t.x, t.y - 66, pick(SAYINGS[t.type]));
  }

  updateProjectile(p, dt) {
    if (p.kind === 'lonac') {
      p.t += dt;
      const k = Math.min(1, p.t / p.T);
      p.spr.setPosition(p.sx + (p.ex - p.sx) * k, p.sy + (p.ey - p.sy) * k - Math.sin(k * Math.PI) * 55);
      p.spr.rotation += dt * 9;
      if (k >= 1) {
        const r2 = p.splash * p.splash;
        for (const e of this.enemies) {
          if (e.dead || e.fly) continue;
          const dx = e.x - p.ex, dy = e.y - p.ey, d2 = dx * dx + dy * dy;
          if (d2 <= r2) this.damage(e, p.dmg * (d2 < r2 * 0.25 ? 1 : 0.65), 'phys', false, p.tower);
        }
        if (p.burn) this.fires.push({ x: p.ex, y: p.ey, r2, dps: p.burn, t: p.burnFor, tower: p.tower, ...this.blaze(p.ex, p.ey, p.splash) });
        else {
          const s = Art.add(this, 'juha', p.ex, p.ey, p.splash / 48).setDepth(1).setAlpha(0.95);
          this.tweens.add({ targets: s, alpha: 0, scale: s.scale * 1.12, delay: 160, duration: 420, onComplete: () => s.destroy() });
        }
        Sound.boom();
        p.done = true;
      }
      return;
    }
    const e = p.target;
    if (e && !e.dead) { p.lx = e.x; p.ly = e.y - (e.fly ? 0 : e.def.r * 0.7); }
    else if (p.lx === undefined) { p.done = true; return; }
    const dx = p.lx - p.x, dy = p.ly - p.y, d = Math.hypot(dx, dy);
    const step = p.speed * dt;
    if (d <= step + 5) {
      if (e && !e.dead) {
        if (p.kind === 'vile') this.damage(e, p.dmg, 'phys', false, p.tower);
        else {
          e.poisonDps = Math.max(e.poisonT > 0 ? e.poisonDps : 0, p.dps);
          e.poisonT = 3;
          this.damage(e, p.dps * 0.25, 'magic', false, p.tower);
        }
      }
      p.done = true;
      return;
    }
    p.x += dx / d * step; p.y += dy / d * step;
    if (p.kind === 'pcela') {
      p.age += dt;
      const w = Math.sin(p.age * 18 + p.wob) * 6;
      p.spr.setPosition(p.x - dy / d * w, p.y + dx / d * w).setTexture(Art.key(p.pic + Math.floor(p.age * 24) % 2)).setFlipX(dx < 0);
    } else {
      p.spr.setPosition(p.x, p.y);
      p.spr.rotation = Math.atan2(dy, dx);
    }
  }

  // ---------- effects ----------

  puff(x, y, n) {
    for (let i = 0; i < n; i++) {
      const s = Art.add(this, 'oblacic', x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 10, 0.4 + Math.random() * 0.3).setDepth(21000);
      this.tweens.add({ targets: s, alpha: 0, scale: s.scale * 1.8, y: s.y - 14, duration: 420 + Math.random() * 200, onComplete: () => s.destroy() });
    }
  }

  // stars bursting out of a promotion
  sparks(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, s = Art.add(this, 'zvijezda', x, y, 0.6).setDepth(21500);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 28, angle: 180, alpha: { from: 1, to: 0 }, duration: 650, ease: 'Cubic.Out', onComplete: () => s.destroy() });
    }
  }

  // a spilled stew on fire; it lasts as long as the rule in this.fires does
  blaze(x, y, r) {
    const spr = Art.add(this, 'zar', x, y, r / 58).setDepth(1), flames = [];
    for (let i = 0; i < 6; i++) { const a = i * 2.4, d = r * (0.2 + (i % 3) * 0.24); flames.push(Art.add(this, 'plamen' + i % 2, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.62, 0.8 + (i % 3) * 0.14).setOrigin(0.5, 1).setDepth(y + Math.sin(a) * d * 0.62)); }
    return { spr, flames };
  }

  ring(x, y, r, color) {
    const g = this.add.graphics().setDepth(21000).setPosition(x, y);
    g.lineStyle(6, 0x2a1a14, 0.55); g.strokeCircle(0, 0, r); g.lineStyle(3.5, color, 1); g.strokeCircle(0, 0, r);
    g.setScale(0.25);
    this.tweens.add({ targets: g, scale: 1, alpha: 0, duration: 520, onComplete: () => g.destroy() });
  }

  floatText(x, y, s, color, size = 14) {
    const t = text(this, x, y, s, size, color, { stroke: Brush.INK, thick: size * 0.28 }).setDepth(35000);
    this.tweens.add({ targets: t, y: y - 26, alpha: 0, duration: 900, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  say(x, y, line, big) {
    if (this.bubbles >= 3) return;
    this.bubbles++;
    const txt = text(this, 0, 0, line, big ? 16 : 14, Brush.INK, { b: true });
    const w = txt.width + 18, h = txt.height + 8;
    const g = this.add.graphics();
    g.fillStyle(0x2a1a14, 1); g.fillRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 11); g.fillTriangle(-8, h / 2, 10, h / 2, -8, h / 2 + 13);
    g.fillStyle(big ? 0xffe0d0 : 0xfffaf0, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 9); g.fillTriangle(-5, h / 2 - 1, 6, h / 2 - 1, -5.6, h / 2 + 8.6);
    const ct = this.add.container(x, y, [g, txt]).setDepth(40000);
    ct.setScale(Math.min(1.6, K / this.cameras.main.zoom));
    ct.setAlpha(0);
    this.tweens.add({ targets: ct, alpha: 1, y: y - 8, duration: 200 });
    this.tweens.add({ targets: ct, alpha: 0, delay: 1900, duration: 400, onComplete: () => { ct.destroy(); this.bubbles--; } });
  }

  spawnHens() {
    this.hens = [];
    const homes = this.map.decor.filter(d => d.kind === 'house' || d.kind === 'stog');
    for (let i = 0; i < Math.min(10, homes.length); i++) {
      const d = homes[i % homes.length];
      const hx = d.tx * TILE + 20, hy = d.ty * TILE + 44;
      const h = { hx, hy, x: hx, y: hy, gx: hx, gy: hy, wait: Math.random() * 3,
        spr: Art.add(this, 'kokos' + i % 2, hx, hy, 0.72).setOrigin(0.5, 0.95).setDepth(hy) };
      this.hens.push(h);
    }
    // butterflies over the meadow, and smoke from the chimneys
    this.flies = [];
    for (let i = 0; i < this.map.W * this.map.H / 70; i++) {
      const x = Math.random() * this.pw, y = Math.random() * this.ph;
      this.flies.push({ x, y, a: Math.random() * 6, spr: Art.add(this, 'leptir0', x, y, 0.6).setTint([0xffe04a, 0xffffff, 0xffa0c0, 0x9ac8ff][i % 4]).setDepth(18000) });
    }
    this.chimneys = this.things.filter(t => /^(house|home)/.test(t.frame.name)).map(t => (t.frame.name === 'home' ? [t.x + 17, t.y - 54] : [t.x + 13, t.y - 42]));
    this.smokeT = 0;
  }

  updateCosmetics(dt) {
    const T = this.stats.time;
    for (const f of this.flies) {
      f.spr.setVisible(this.season < 2);
      f.a += (Math.random() - 0.5) * 6 * dt;
      f.x = Phaser.Math.Wrap(f.x + Math.cos(f.a) * 22 * dt, 0, this.pw); f.y = Phaser.Math.Wrap(f.y + Math.sin(f.a) * 22 * dt, 0, this.ph);
      f.spr.setPosition(f.x, f.y + Math.sin(T * 5 + f.a) * 4).setTexture(Art.key('leptir' + Math.floor(T * 9 + f.a) % 2));
    }
    this.smokeT -= dt;
    if (this.smokeT <= 0 && this.chimneys.length && this.tweens.getTweens().length < 220) {
      this.smokeT = (this.season === 3 ? 1.4 : 5) / this.chimneys.length;
      const [x, y] = pick(this.chimneys), s = Art.add(this, 'dim', x, y, 0.3).setDepth(18500);
      this.tweens.add({ targets: s, x: x + 14, y: y - 34, scale: TS * 0.95, alpha: { from: 0.9, to: 0 }, duration: 2600, onComplete: () => s.destroy() });
    }
    for (const h of this.hens) {
      if (h.wait > 0) { h.wait -= dt; continue; }
      const dx = h.gx - h.x, dy = h.gy - h.y, d = Math.hypot(dx, dy);
      if (d < 1) {
        h.wait = 1 + Math.random() * 3;
        h.gx = h.hx + (Math.random() - 0.5) * 50; h.gy = h.hy + (Math.random() - 0.3) * 20;
        continue;
      }
      const s = Math.min(d, 16 * dt);
      h.x += dx / d * s; h.y += dy / d * s;
      h.spr.setPosition(h.x, h.y - Math.abs(Math.sin(this.stats.time * 12)) * 1.5).setDepth(h.y).setFlipX(dx < 0);
    }
    if (this.season < 2) {
      this.storkT -= dt;
      if (this.storkT <= 0) {
        this.storkT = 35 + Math.random() * 40;
        const y = 60 + Math.random() * (this.ph - 120);
        const s = Art.add(this, 'roda0', -60, y, 0.95).setDepth(45000);
        const sh = Art.add(this, 'sjena', -60, y + 60, 0.8).setDepth(3).setAlpha(0.6);
        const dur = (this.pw + 120) / 70 * 1000;
        this.tweens.add({ targets: [s, sh], x: this.pw + 60, duration: dur, onComplete: () => { s.destroy(); sh.destroy(); } });
        this.tweens.addCounter({ from: 0, to: 1, duration: dur, onUpdate: () => { if (s.active) s.setTexture(Art.key('roda' + Math.floor(this.stats.time * 3) % 2)); } });
      }
    }
  }

  // ---------- main loop ----------

  update(time, delta) {
    const realDt = Math.min(delta, 50) / 1000;
    if (!this.modal) {
      const cam = this.cameras.main, k = this.keys, sp = 650 * K * realDt / cam.zoom;
      if (k.A.isDown || k.LEFT.isDown) cam.scrollX -= sp;
      if (k.D.isDown || k.RIGHT.isDown) cam.scrollX += sp;
      if (k.W.isDown || k.UP.isDown) cam.scrollY -= sp;
      if (k.S.isDown || k.DOWN.isDown) cam.scrollY += sp;
    }
    if (!this.paused && !this.over) {
      const steps = this.speed;
      for (let i = 0; i < steps && !this.over; i++) this.step(realDt);
      this.updateCosmetics(realDt * this.speed);
    }
    if (this.coming) this.coming.work(3);
    else if (this.countdown > 0) this.prepare();
    this.render(this.paused || this.over ? 0 : realDt * this.speed);
  }

  step(dt) {
    this.stats.time += dt;
    if (!this.spawning && this.countdown !== null) {
      this.countdown -= dt;
      if (this.countdown <= 0) this.startWave();
    }
    if (this.spawning) {
      for (let g = 0; g < 2; g++) {
        const q = this.queues[g];
        if (!q.length) continue;
        this.qTimers[g] -= dt;
        while (q.length && this.qTimers[g] <= 0) {
          const it = q.shift();
          if (it.type) this.spawn(it.type, g);
          this.qTimers[g] += it.wait;
        }
      }
    }
    for (const t of this.towers) this.updateTower(t, dt);
    for (const p of this.projectiles) this.updateProjectile(p, dt);
    for (const f of this.fires) f.t -= dt;
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.stun > 0) e.stun -= dt;
      if (this.fires.length && !e.fly) {
        // standing in two fires burns no worse than in the hotter one
        let hot = null;
        for (const f of this.fires) { const dx = e.x - f.x, dy = e.y - f.y; if (dx * dx + dy * dy <= f.r2 && (!hot || f.dps > hot.dps)) hot = f; }
        if (hot) { this.damage(e, hot.dps * dt, 'magic', false, hot.tower); if (e.dead) continue; }
      }
      if (e.poisonT > 0) {
        this.damage(e, e.poisonDps * Math.min(dt, e.poisonT), 'magic', false, null);
        e.poisonT -= dt;
        if (e.dead) continue;
      }
      const f = e.stun > 0 ? 0 : 1 - e.slowAura;
      e.slowShown = e.slowAura; e.slowAura = 0;
      e.curSpeed = e.speed * f;
      e.dist += e.curSpeed * dt;
      e.anim += dt * (0.3 + f);
      if (e.dist >= e.route.total) { this.leak(e); continue; }
      routePos(e.route, e.dist, e);
    }
    if (this.projectiles.some(p => p.done)) {
      this.projectiles = this.projectiles.filter(p => { if (p.done) p.spr.destroy(); return !p.done; });
    }
    if (this.enemies.some(e => e.dead)) this.enemies = this.enemies.filter(e => !e.dead);
    if (this.fires.some(f => f.t <= 0)) this.fires = this.fires.filter(f => { if (f.t <= 0) [f.spr, ...f.flames].forEach(o => o.destroy()); return f.t > 0; });
    for (const tr of this.tracers) tr.t -= dt;
    for (const b of this.bolts) b.t -= dt;
    if (this.spawning && !this.queues[0].length && !this.queues[1].length) this.spawnDone();
    if (this.calm() && !this.over && this.waveNum && this.savedAt !== this.waveNum) this.save();
  }

  // Which picture everybody shows. It only looks at the rules, and changes nothing in them.
  render(dt) {
    for (const t of this.towers) {
      t.clock += dt;
      let name = 'idle' + Math.floor(t.clock / (t.type === 'pcele' ? 0.13 : 0.3)) % 4;
      if (t.type === 'zvono') { if (t.blow < BLOW.bell) name = 'strike' + Math.floor(t.blow / 0.14) % 3; } else {
        const i = BLOW.hurl.findIndex(b => t.blow < b);
        if (i >= 0) name = 'strike' + i;
        else if (!t.st.aura && t.cd > 0 && t.cd < 0.2 && this.stats.time - t.wound < 3.5) name = t.cd > 0.12 ? 'wind0' : 'wind1';
      }
      t.spr.setFrame(name);
    }
    for (const f of this.fires) f.flames.forEach((o, i) => o.setTexture(Art.key('plamen' + Math.floor(f.t * 9 + i) % 2)).setAlpha(Math.min(1, f.t * 3)));
    const bars = this.barsG;
    bars.clear();
    for (const e of this.enemies) {
      if (e.hitT > 0) e.hitT -= dt;
      const still = e.stun > 0;
      let n;
      if (e.fly) n = Math.floor(e.anim / FLAP[e.type]) % 8;
      else n = e.def.boss ? Math.floor(e.dist / 5) % 4 : Math.floor(e.dist / STRIDE[e.type] * 8) % 8;
      e.spr.setFrame(still && !e.def.boss && !e.fly ? 'hurt' : 'walk' + n);
      const lift = e.fly ? 26 + Math.sin(e.anim * 3 + e.wob) * 3 : 0;
      e.spr.setPosition(e.x, e.y + (e.fly ? -lift : 6));
      e.spr.setDepth(e.fly ? 15000 + e.y : e.y + 6);
      if (e.dx < -0.01) e.spr.setFlipX(true); else if (e.dx > 0.01) e.spr.setFlipX(false);
      e.shadow.setPosition(e.x, e.y + 6);
      if (e.hitT > 0) e.spr.setTint(0xff9a8a);
      else if (still) e.spr.setTint(0xffee90);
      else if (e.poisonT > 0) e.spr.setTint(0xd0f0a0);
      else if (e.slowShown > 0) e.spr.setTint(0xccc0ff);
      else e.spr.clearTint();
      if (e.hp < e.maxHp && !e.def.boss) {
        const w = 26, x = e.x - w / 2, y = e.y + 6 - lift - HEAD[e.type] + (e.fly ? 8 : 0), k = Math.max(0, e.hp / e.maxHp);
        bars.fillStyle(0x2a1a14, 1); bars.fillRect(x - 1.5, y - 1.5, w + 3, 7);
        bars.fillStyle(k > 0.5 ? 0x6ad042 : k > 0.25 ? 0xffce38 : 0xf0402a, 1); bars.fillRect(x, y, w * k, 4);
        bars.fillStyle(0xffffff, 0.4); bars.fillRect(x, y, w * k, 1.3);
      }
    }
    const fx = this.fxG;
    fx.clear();
    if (this.tracers.length) {
      this.tracers = this.tracers.filter(t => t.t > 0);
      for (const t of this.tracers) {
        fx.lineStyle(4, 0xff9a2a, Math.min(0.7, t.t * 9)); fx.lineBetween(t.x1, t.y1, t.x2, t.y2);
        fx.lineStyle(1.8, 0xfff8d0, Math.min(1, t.t * 14)); fx.lineBetween(t.x1, t.y1, t.x2, t.y2);
      }
    }
    if (this.bolts.length) {
      this.bolts = this.bolts.filter(b => b.t > 0);
      for (const { from, to, t } of this.bolts) {
        const pts = [from]; for (let i = 1; i < 6; i++) pts.push({ x: from.x + (to.x - from.x) * i / 6 + (Math.random() - 0.5) * 16, y: from.y + (to.y - from.y) * i / 6 + (Math.random() - 0.5) * 16 }); pts.push(to);
        for (const [w, c, a] of [[9, 0x4a9aff, 0.45], [4.5, 0x9adfff, 0.9], [2, 0xffffff, 1]]) { fx.lineStyle(w, c, a * Math.min(1, t * 8)); fx.strokePoints(pts.map(p => new Phaser.Math.Vector2(p.x, p.y))); }
      }
    }
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W * K,
  height: H * K,
  backgroundColor: '#2b1a0e',
  render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, GameScene, UIScene],
});
