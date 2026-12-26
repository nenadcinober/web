// What a mission looks like. The rules in game.js move sprites that cannot be seen, whose textures
// are only empty frames of the right size; the view lays the painted pictures over them after each
// step and never tells the rules anything.
const View = (() => {
  const LIFT = 16;                       // how far below the middle of a man's sprite his feet are
  const at = y => 10 + y / 1000;         // what stands further south is in front
  const AIR = 25, OVER = 30;             // shots and explosions; what drifts over everything

  // what a man does when the rules say so: which pictures, and how long each stays, in ms
  const ACTS = { fire: [['fire', 75]], throw: [['throw0', 90], ['throw1', 190]], hurt: [['hurt', 160]] };

  const tinted = (from, ...to) => to.forEach(o => { from.tintFill ? o.setTintFill(0xffffff) : o.clearTint(); });
  const origin = (o, m) => o.setOrigin(m.ox / m.w, m.oy / m.h);

  // ---------------------------------------------------------------- a man on foot
  class Walker {
    constructor(view, sprite, look) {
      const s = view.scene; this.view = view; this.sprite = sprite; this.look = look; this.way = 0; this.acts = []; this.until = 0;
      this.shadow = pic(s, 0, 0, 'shade').setDepth(2); this.legs = origin(pic(s, 0, 0, look + '-legs', '0/-1'), Figures.LEG); this.top = origin(pic(s, 0, 0, look + '-top', '0/aim'), Figures.TOP);
      this.parts = [this.shadow, this.legs, this.top];
    }
    act(what) {
      if (what === 'fire' && this.acts[0]?.[0].startsWith('throw')) return; // a throw is seen through to the end
      this.acts = ACTS[what].slice(); this.until = this.view.now + this.acts[0][1];
    }
    update(dt) {
      const p = this.sprite, y = p.y + LIFT, v = p.body.velocity, speed = Math.hypot(v.x, v.y);
      while (this.acts.length && this.view.now > this.until) { this.acts.shift(); this.until += this.acts[0]?.[1] ?? 0; }
      const aim = Figures.facing(p.rotation);
      let go = p.rotation, step = -1, bob = 0;
      if (speed > 8) { // walking backwards rather than with the body twisted right round
        go = Math.atan2(v.y, v.x); const back = Math.cos(go - p.rotation) < -0.3; if (back) go += Math.PI;
        this.way += speed * dt / 1000 / 46 * (back ? -1 : 1); step = Math.floor((this.way % 1 + 1) % 1 * Figures.WALK); bob = Math.abs(Math.sin(this.way * Math.PI * 2)) * 1.6;
      }
      const walk = Figures.facing(go);
      this.shadow.setPosition(p.x + 3, y + 1); this.legs.setPosition(p.x, y).setFrame(`${walk.d}/${step}`).setFlipX(walk.flip).setDepth(at(y));
      this.top.setPosition(p.x, y - bob).setFrame(`${aim.d}/${this.acts[0]?.[0] ?? 'aim'}`).setFlipX(aim.flip).setDepth(at(y) + 0.0001);
      this.parts.forEach(o => o.setVisible(p.visible).setAlpha(p.alpha)); tinted(p, this.legs, this.top);
    }
  }
  class Nest {
    constructor(view, sprite, gun) {
      const s = view.scene, { x, y } = sprite, d = at(y + 28); this.view = view; this.sprite = sprite; this.gun = gun; this.until = 0;
      const half = f => pic(s, x, y + 4, 'nest', f).setOrigin(40 / 82, 44 / 84);
      this.back = half('back').setDepth(d - 0.0002); this.man = origin(pic(s, x, y + 14, 'gunner', '8/aim'), Figures.TOP).setDepth(d - 0.0001); this.front = half('front').setDepth(d); this.parts = [this.back, this.man, this.front];
    }
    act() { this.until = this.view.now + 70; }
    update() { const f = Figures.facing(this.gun.rotation); this.man.setFrame(`${f.d}/${this.view.now < this.until ? 'fire' : 'aim'}`).setFlipX(f.flip); tinted(this.sprite, ...this.parts); }
  }
  class Tank {
    constructor(view, sprite, gun) {
      const s = view.scene; this.view = view; this.sprite = sprite; this.gun = gun; this.way = 0; this.until = 0; this.next = 0;
      this.hull = origin(pic(s, 0, 0, 'tank', '0'), Things.TANK); this.turret = origin(pic(s, 0, 0, 'turret', '0/0'), Things.TURRET); this.parts = [this.hull, this.turret];
    }
    act() { this.until = this.view.now + 130; }
    update(dt) {
      const p = this.sprite, v = p.body.velocity, f = Things.facing(this.gun.rotation), d = at(p.y + 36); this.way += Math.hypot(v.x, v.y) * dt / 1000;
      this.hull.setPosition(p.x, p.y).setFrame('' + (Math.floor(this.way / 2) % 4)).setDepth(d); this.turret.setPosition(p.x, p.y + 1).setFrame(`${f.d}/${this.view.now < this.until ? 1 : 0}`).setFlipX(f.flip).setDepth(d + 0.0001); tinted(p, ...this.parts);
      if (this.view.now > this.next) { const hurt = p.getData('hp') < p.getData('maxHp') * 0.45; this.next = this.view.now + (hurt ? 130 : 420); this.view.puff(p.x + (hurt ? 0 : 12), p.y - 36, hurt ? 0.7 : 0.34, hurt ? 0x4a4340 : 0x8d857c); }
    }
  }
  // one picture that goes where its sprite goes
  class Follow {
    constructor(view, sprite, key, { frame, dy = 0, ox = 0.5, oy = 0.5, depth, foot = 0, turn, wave } = {}) {
      Object.assign(this, { view, sprite, dy, depth, foot, turn, wave }); this.img = pic(view.scene, 0, 0, key, frame).setOrigin(ox, oy); this.parts = [this.img];
    }
    act() {}
    update() {
      const p = this.sprite; this.img.setPosition(p.x, p.y + this.dy).setScale(TS * p.scaleX).setAlpha(p.alpha).setDepth(this.depth ?? at(p.y + this.foot));
      if (this.turn) this.img.setRotation(p.rotation); if (this.wave !== undefined) this.img.setFrame(`${this.wave}/${Math.floor(this.view.now / 170 + p.x) % 4}`); tinted(p, this.img);
    }
  }

  class View {
    constructor(scene, level, length) {
      this.scene = scene; this.level = level; this.length = length; this.now = 0; this.all = new Map(); this.fx = []; this.fires = []; this.n = 0; this.made = []; this.nextJob = 0;
      this.R = Brush.rng(4000 + level); this.things = Ground.plan(level, length); this.strips = Math.ceil(length / Ground.STRIP); this.jobs = []; this.laid = [];
      for (let n = this.strips - 1; n >= 0; n--) this.later((n + 1) * Ground.STRIP, () => this.layStrip(n));
      this.drift = [0, 1, 2].map(i => scene.add.image(i * 460, 180 + i * 210, 'haze').setScrollFactor(0).setScale(4 + i).setDepth(OVER).setAlpha([0.2, 0.13, 0.1][level]));
      Ui.vignette(scene).setScrollFactor(0).setDepth(OVER + 2);
      this.falling = []; this.weather();
      scene.events.on('postupdate', this.update, this);
      scene.events.once('shutdown', () => { scene.events.off('postupdate', this.update, this); this.made.forEach(k => scene.textures.exists(k) && scene.textures.remove(k)); });
    }
    make(key, w, h, draw) { Brush.image(this.scene, key, w, h, draw); this.made.push(key); return key; }
    // Painting that can wait until the camera comes near. What the first screen shows is painted at
    // once; the rest from south to north, a piece every few frames.
    later(foot, paint) { if (foot > this.length - H - 60) paint(); else this.jobs.push({ foot, paint }); }
    paintAhead(top) {
      this.jobs.sort((a, b) => b.foot - a.foot); // nearly always sorted already
      const near = this.jobs[0]?.foot > top - 200; if (near || this.now > this.nextJob) { this.jobs.shift()?.paint(); this.nextJob = this.now + 50; }
      while (this.laid[0]?.y > top + H + 40) { const s = this.laid.shift(); s.img.destroy(); this.scene.textures.remove(s.key); } // the camera never comes back south
    }
    layStrip(n) {
      const key = Ground.strip(this.scene, this.level, this.length, this.things, n), y = n * Ground.STRIP; this.made.push(key);
      this.laid.push({ y, key, img: this.scene.add.image(0, y, key).setOrigin(0).setScale(1 / Ground.PX).setDepth(0) });
    }
    weather() {
      const s = this.scene, add = (key, o) => this.falling.push(s.add.particles(0, 0, key, o).setScrollFactor(0).setDepth(OVER + 1)), x = { min: -120, max: W }, y = { min: 0, max: H };
      if (this.level === 0) { add('drop', { x, y: -20, speedX: 90, speedY: 760, lifespan: 1100, frequency: 26, alpha: 0.5, scale: TS }); add('flake', { x, y: -10, speedX: { min: -14, max: 26 }, speedY: { min: 24, max: 60 }, lifespan: 13000, frequency: 330, alpha: 0.75, scale: { min: TS * 0.5, max: TS }, rotate: { start: 0, end: 300 }, advance: 9000 }); }
      if (this.level === 1) { add('gust', { x: -120, y, speedX: { min: 620, max: 900 }, speedY: { min: 50, max: 110 }, lifespan: 2000, frequency: 170, alpha: { start: 0.55, end: 0 }, scale: TS }); add('dry-leaf', { x: -20, y, speedX: { min: 210, max: 380 }, speedY: { min: 10, max: 80 }, lifespan: 5500, frequency: 520, scale: { min: TS * 0.7, max: TS }, rotate: { start: 0, end: 900 }, advance: 4000 }); }
      if (this.level === 2) add('ember', { x: { min: 0, max: W }, y, speedX: { min: 6, max: 26 }, speedY: { min: -16, max: 6 }, lifespan: 5000, frequency: 200, alpha: { start: 0, end: 0.5, ease: 'Sine.InOut' }, scale: TS * 0.55, tint: 0xffe2a0, advance: 4000 });
    }

    // ------------------------------------------------ what stands on the ground
    stand(key, frame, x, y, ox, oy, foot) { return pic(this.scene, x, y, key, frame).setOrigin(ox, oy).setDepth(at(foot)); }
    decor(x, y) { const R = this.R; pic(this.scene, x, y, R() < 0.45 ? 'crater' : 'debris', '' + Math.floor(R() * 3)).setDepth(1).setAlpha(0.9).setScale(TS * R.in(0.5, 1.05)).setFlipX(R() < 0.5); }
    cover(type, x, y, w, h, flip) {
      const s = this.scene, seed = 1 + Math.floor(this.R() * 99999), kind = '' + seed % 3, foot = y + h / 2, key = 'cover' + this.n++;
      if (type === 'building') {
        this.later(foot, () => { this.make(key, w + 20, h + Things.RISE + 20, q => Things.house(q, w, h, seed, this.level > 0)); this.stand(key, undefined, x - w / 2 - 6, y - h / 2 - Things.RISE - 6, 0, 0, foot); });
        if (seed % 5 < (this.level ? 1 : 2)) this.fire(x + (seed % 50) - 25, y - h * 0.24, 1, foot);
      } else if (type === 'sandbag' || type === 'stonewall') {
        const draw = type === 'sandbag' ? Things.sandbags : Things.stoneWall; this.later(foot, () => { this.make(key, w + 12, h + 38, q => { q.translate(2, 20); draw(q, w, h, seed); }); this.stand(key, undefined, x - w / 2 - 2, y - h / 2 - 20, 0, 0, foot); });
      } else if (type === 'car') { this.stand('car', kind, x, y, 48 / 96, 38 / 66, foot).setFlipX(flip); if (seed % 4 === 0) this.fire(x + 18, y - 4, 0.8, foot); }
      else if (type === 'tree') this.stand('tree', kind, x, y, 42 / 84, 59 / 100, foot).setFlipX(seed % 2);
      else if (type === 'rock') this.stand('rock', kind, x, y, 32 / 64, 40 / 68, foot).setFlipX(seed % 2);
      else this.stand('bush', kind, x, y, 28 / 56, 36 / 60, foot).setFlipX(seed % 2);
    }
    fire(x, y, s, foot) { this.fires.push({ y, s, x, next: 0, img: pic(this.scene, x, y, 'fire', '0').setOrigin(0.5, 0.94).setScale(TS * s).setDepth(at(foot) + 0.0001), light: this.scene.add.image(x, y - 10, 'light').setBlendMode('ADD').setScale(1.3 * s).setDepth(at(foot) + 0.0002) }); }
    stronghold(y, gap, thick) { this.gateY = y; this.later(y + 200, () => this.layStronghold(y, gap, thick)); }
    layStronghold(y, gap, thick) {
      const s = this.scene, w = (W - gap) / 2, l = this.level;
      this.make('yard', W, 196, q => Ground.yard(q, l)); pic(s, 0, 0, 'yard').setOrigin(0).setDepth(1);
      for (const side of [-1, 1]) { const key = this.make('wall' + side, w, Ground.RISE + 90, q => Ground.wall(q, w, l, side)); this.stand(key, undefined, side < 0 ? 0 : W - w, y - thick / 2 - Ground.RISE, 0, 0, y + thick / 2); }
      txt(s, W / 2, y - 73, 'NEPRIJATELJSKO UPORIŠTE', 15, '#e9c77c').setOrigin(0.5).setDepth(2);
    }

    // ------------------------------------------------ what moves
    put(sprite, v) { this.all.set(sprite, v); v.update(0); return v; }
    follow(sprite, key, o) { return this.put(sprite, new Follow(this, sprite, key, o)); }
    man(sprite, look) { return this.put(sprite, new Walker(this, sprite, look || (this.R() < 0.6 ? 'enemy' : 'enemy2'))); }
    nest(sprite, gun) { return this.put(sprite, new Nest(this, sprite, gun)); }
    tank(sprite, gun) { return this.put(sprite, new Tank(this, sprite, gun)); }
    gate(sprite) { return this.follow(sprite, 'gate', { frame: '0', ox: 70 / 140, oy: 74 / 116, foot: 30 }); }
    barrel(sprite) { return this.follow(sprite, 'barrel', { ox: 0.5, oy: 32 / 48, foot: 13 }); }
    civil(sprite) { return this.follow(sprite, 'civils', { frame: '0/0', wave: Math.floor(this.R() * 3), ox: 0.5, oy: 60 / 72, dy: 16, foot: 16 }); }
    pickup(sprite, key) { return this.follow(sprite, key, { foot: 12 }); }
    shot(sprite, key) { return this.follow(sprite, key, { turn: true, depth: AIR }); }
    act(sprite, what) { this.all.get(sprite)?.act(what); }

    // ------------------------------------------------ what passes
    flash(p, a) { // at the muzzle of a man's rifle, which he carries on his right
      const aside = 1.4 + Math.max(0, -Math.sin(a)) * 6;
      const f = pic(this.scene, p.x + Math.cos(a) * 25 - Math.sin(a) * aside, p.y + LIFT - 20 + Math.sin(a) * 25 + Math.cos(a) * aside, 'flash').setOrigin(0.1, 0.5).setRotation(a).setDepth(AIR).setScale(TS * 0.62);
      this.fx.push({ img: f, t: 0, life: 45 });
    }
    puff(x, y, s, tint) { this.fx.push({ img: pic(this.scene, x, y, 'puff', '' + Math.floor(this.R() * 3)).setTint(tint).setDepth(AIR - 1), t: 0, life: 900 + this.R() * 500, rise: 26, s, puff: true, dx: this.R.in(2, 16), x, y }); }
    boom(x, y, r, big) {
      const s = this.scene; this.fx.push({ img: pic(s, x, y, 'boom', '0').setScale(TS * r / 50).setDepth(AIR + 1), t: 0, life: big ? 640 : 380, frames: Things.BOOM });
      if (r < 30) return;
      const p = (key, n, o) => { const e = s.add.particles(x, y, key, { emitting: false, ...o }).setDepth(AIR + 1); e.explode(n); s.time.delayedCall(1000, () => e.destroy()); };
      p('ember', Math.round(6 + r / 5), { speed: { min: 60, max: r * 3 }, lifespan: { min: 250, max: 700 }, scale: { start: TS * 1.4, end: 0 }, blendMode: 'ADD' });
      if (!big) return;
      p('clod', Math.round(4 + r / 9), { speed: { min: 60, max: r * 2.6 }, angle: { min: 190, max: 350 }, gravityY: 420, lifespan: { min: 400, max: 850 }, scale: { min: TS * 0.5, max: TS * 1.3 }, rotate: { start: 0, end: 400 }, tint: [0xffffff, 0x9a8a80] });
      const l = s.add.image(x, y, 'light').setBlendMode('ADD').setScale(r / 22).setDepth(AIR); s.tweens.add({ targets: l, alpha: 0, duration: 420, onComplete: () => l.destroy() });
      for (let i = 0; i < 4; i++) this.puff(x + this.R.in(-r, r) * 0.4, y + this.R.in(-r, r) * 0.4, r / 60, 0x5c534d);
    }
    crater(x, y, r) { pic(this.scene, x, y, 'crater', '' + Math.floor(this.R() * 3)).setDepth(1).setScale(TS * r / 78).setFlipX(this.R() < 0.5); }
    // A man who is hit goes down away from where he was facing. Marko stays there; the others fade.
    fallen(sprite, look, fade) {
      const s = this.scene, left = Math.cos(sprite.rotation) > 0, y = sprite.y + LIFT - 4;
      const f = pic(s, sprite.x, y - 12, look + '-fallen', this.R() < 0.5 ? '0' : '1').setFlipX(!left).setDepth(at(y)).setScale(TS * 0.7, TS * 1.1);
      s.tweens.add({ targets: f, x: sprite.x + (left ? -12 : 12), y, scaleX: TS, scaleY: TS, duration: 190, ease: 'Quad.In', onComplete: () => f.setDepth(1.5) });
      if (fade) s.tweens.add({ targets: f, alpha: 0, delay: 2500, duration: 1500, onComplete: () => f.destroy() });
      return f;
    }
    lookOf(sprite) { return this.all.get(sprite)?.look; }
    wreck(x, y) { origin(pic(this.scene, x, y, 'tank', 'wreck'), Things.TANK).setDepth(1.6); this.fire(x, y + 4, 1.1, y); }
    remains(x, y) { pic(this.scene, x, y, 'crater', '1').setDepth(1); for (const [a, b] of [[-14, -8], [12, 10], [-6, 14]]) pic(this.scene, x + a, y + b, 'debris', '' + (b & 1)).setDepth(1).setAlpha(0.95); }
    brokenGate() { pic(this.scene, W / 2, this.gateY, 'gate', '1').setOrigin(0.5, 74 / 116).setDepth(1.6); }

    update(time, dt) {
      const paused = this.scene.state === 'paused'; this.falling.forEach(e => { e.active = !paused; });
      if (paused) return;
      this.now += dt; const top = this.scene.cameras.main.scrollY; this.paintAhead(top);
      for (const [sprite, v] of this.all) {
        if (sprite.active) v.update(dt); else { v.parts.forEach(o => o.destroy()); this.all.delete(sprite); }
      }
      this.fx = this.fx.filter(f => {
        const k = (f.t += dt) / f.life; if (k >= 1) { f.img.destroy(); return false; }
        if (f.frames) f.img.setFrame('' + Math.floor(k * f.frames));
        if (f.puff) f.img.setPosition(f.x + f.dx * k, f.y - f.rise * k * (1 + f.s)).setScale(TS * f.s * (0.5 + k * 1.1)).setAlpha(0.75 * (1 - k)); return true;
      });
      for (const f of this.fires) {
        const on = f.y > top - 60 && f.y < top + H + 90; f.img.setVisible(on); f.light.setVisible(on); if (!on) continue;
        f.img.setFrame('' + Math.floor(this.now / 95 + f.x) % 6); f.light.setAlpha(0.42 + 0.13 * Math.sin(this.now / 70 + f.x)); if (this.now > f.next) { f.next = this.now + 260; this.puff(f.x, f.y - 26 * f.s, 0.55 * f.s, 0x4a4340); }
      }
      this.drift.forEach((d, i) => { d.x += dt * (0.012 + i * 0.006) * (this.level === 1 ? 5 : 1); if (d.x > W + 400) d.x = -420; });
    }
  }

  // what only the view needs
  function bake(scene) {
    const { image, sheet, glow, P, paint, solid, line, box, blob, rng, ovalPath } = Brush;
    image(scene, 'shade', 40, 20, x => { x.fillStyle = 'rgba(14,8,14,.36)'; x.fill(ovalPath(20, 10, 17, 7.5)); });
    image(scene, 'haze', 200, 90, x => { const r = rng(9); for (let i = 0; i < 16; i++) glow(x, r.in(45, 155), r.in(34, 56), r.in(20, 40), 'rgba(196,186,180,.34)', 'rgba(196,186,180,0)'); }, 0.5);
    image(scene, 'drop', 8, 26, x => line(x, [[1, 1], [4, 24]], 1.1, 'rgba(206,214,220,.6)'));
    image(scene, 'flake', 10, 8, x => paint(x, blob(rng(4), 5, 4, 3.6, 2.4, 6, 0.3), '#b5ada6', 0.7, 'rgba(40,30,30,.6)'));
    image(scene, 'gust', 110, 10, x => line(x, [[2, 3], [40, 5], [108, 7]], 1.2, 'rgba(236,234,222,.55)'));
    image(scene, 'dry-leaf', 14, 12, x => paint(x, P('M1 6Q7 -1 13 6Q7 13 1 6ZM1 6H13'), '#96642f', 1));
    sheet(scene, 'gate', ['0', '1'], 140, 116, (x, n) => Ground.gate(x, n === '1'));
    sheet(scene, 'fire', ['0', '1', '2', '3', '4', '5'], 48, 56, (x, n) => {
      const t = +n / 6 * Math.PI * 2; x.translate(24, 52);
      const flame = (w, h, c, o, lw) => { const s = Math.sin(t + o) * w * 0.3, q = Math.cos(t * 2 + o) * h * 0.08; paint(x, P(`M${-w} 0Q${-w * 1.3} ${-h * 0.4} ${-w * 0.5 + s * 0.4} ${-h * 0.72 + q}Q${-w * 0.3} ${-h * 0.45} ${s * 0.3} ${-h * 0.5}Q${-w * 0.1 + s} ${-h * 0.8} ${s} ${-h - q}Q${w * 0.9} ${-h * 0.72} ${w * 0.62} ${-h * 0.4}Q${w * 0.8 - s * 0.3} ${-h * 0.6 + q} ${w} ${-h * 0.58}Q${w * 1.35} ${-h * 0.2} ${w} 0Q0 ${w * 0.4} ${-w} 0Z`), c, lw); };
      flame(15, 44, '#b63a1a', 0, 1.6); flame(10.5, 30, '#e87a2c', 1, 0); flame(6, 18, '#f9cd68', 2, 0);
    });
  }

  return { View, bake };
})();
