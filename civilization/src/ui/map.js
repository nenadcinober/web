// The world map: the painted land, borders, villages, units, fog, and mouse/keyboard control.

var VIEW_TOP = 28, VIEW_H = 612;
var ZOOM_MIN = 0.5, ZOOM_MAX = 2.6, ZOOM_START = 1.5;
var PART = 8; // the land is painted in squares of this many tiles

var MapScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function MapScene() { Phaser.Scene.call(this, { key: 'Map' }); },

  create: function () {
    var self = this;
    this.sel = null;
    this.gotoMode = false;
    this.dirty = true;
    this.hoverKey = -1;
    this.drag = null;
    this.cycle = { key: -1, i: 0 };
    this.parts = {};       // painted squares of land by their number
    this.tokens = {};      // units on show by id
    this.towns = {};       // villages on show by id
    this.last = {};        // where every unit stood when the map was last drawn

    var cam = this.cameras.main, K = Brush.K;
    cam.setViewport(0, VIEW_TOP * K, 1024 * K, VIEW_H * K);
    cam.setBounds(-TILE * 6, -TILE * 6, G.w * TILE + TILE * 12, G.h * TILE + TILE * 12);
    cam.setBackgroundColor('#e8d7ae');
    cam.setZoom(ZOOM_START * K);

    this.selG = this.add.graphics().setDepth(4.5);
    // Shadows of clouds drift over the land.
    this.shades = [0, 1, 2, 3].map(function (i) { return self.add.image(Land.hash(i, 1) * G.w * TILE, Land.hash(i, 2) * G.h * TILE, 'cloudshade').setDepth(6000).setAlpha(0.5).setScale(1.3 + i * 0.2); });
    this.storks = [0, 1, 2].map(function (i) { return self.add.image(0, -999, 'stork').setDepth(6001).setScale(0.8 - i * 0.1); });
    this.makeFog();
    this.pathG = this.add.graphics().setDepth(8001);
    this.pathText = txt(this, 0, 0, '', 12, '#ffffff', { stroke: '#2a1a14', strokeThickness: 4, fontStyle: 'bold' }).setDepth(9000).setOrigin(0.5);

    Hooks.changed = function () { self.dirty = true; };
    Hooks.message = function (m) { if (self.hud && self.hud.ready) self.hud.addMessage(m); };
    Hooks.event = function () { };
    Hooks.techLearned = function (p, k) { self.pendingTech = k; };
    Hooks.gameOver = function () { self.dirty = true; };
    Hooks.combat = function (c) { self.clash(c); };

    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', this.onDown, this);
    this.input.on('pointermove', this.onMove, this);
    this.input.on('pointerup', this.onUp, this);
    this.input.on('wheel', this.onWheel, this);
    this.input.keyboard.on('keydown', this.onKey, this);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.events.once('shutdown', this.clearLand, this);

    this.scene.launch('Hud');
    this.hud = this.scene.get('Hud');
  },

  // Called by the HUD once it has been built.
  hudReady: function () {
    this.redraw();
    var hp = humanPlayer();
    var first = playerUnits(hp.id)[0] || playerCities(hp.id)[0];
    if (first) this.centerOn(first.x, first.y, true);
    this.cameras.main.preRender();
    this.paintLand(1e9);
    this.selectNext();
    if (G.over) this.hud.showGameOver();
    else this.hud.processQueue();
  },

  update: function (time, delta) {
    var cam = this.cameras.main, sp = 9 * Brush.K / cam.zoom;
    var modal = this.hud && this.hud.modal;
    if (!modal) {
      if (this.cursors.left.isDown) cam.scrollX -= sp;
      if (this.cursors.right.isDown) cam.scrollX += sp;
      if (this.cursors.up.isDown) cam.scrollY -= sp;
      if (this.cursors.down.isDown) cam.scrollY += sp;
    }
    if (this.dirty) {
      this.dirty = false;
      this.redraw();
      if (this.hud && this.hud.ready) this.hud.refresh();
    }
    this.paintLand(7);
    var u = this.selUnit();
    this.selG.clear();
    if (u) {
      var tk = this.tokens[u.id], sx = tk ? tk.box.x : u.x * TILE + 16, sy = tk ? tk.box.y : u.y * TILE + 26, a = Math.sin(time / 180);
      this.selG.lineStyle(4.4, 0x2a1a14, 0.8).strokeEllipse(sx, sy - 1, 31 + a * 2, 16 + a);
      this.selG.lineStyle(2.4, 0xfff2a0, 1).strokeEllipse(sx, sy - 1, 31 + a * 2, 16 + a);
    }
    this.live(time, delta);
    if (this.hud && this.hud.ready) this.hud.updateMinimapView();
  },

  selUnit: function () {
    var u = this.sel ? G.units[this.sel] : null;
    if (!u || u.owner !== G.human) { this.sel = null; return null; }
    return u;
  },

  // ------------------------------------------------------------ the land

  // Paints the squares of land in view, and those round them, for at most `ms` milliseconds.
  paintLand: function (ms) {
    var v = this.cameras.main.worldView, s = PART * TILE, t0 = performance.now(), todo = [], self = this;
    var cw = Math.ceil(G.w / PART), ch = Math.ceil(G.h / PART), cx = v.centerX / s - 0.5, cy = v.centerY / s - 0.5;
    var x0 = Math.floor(v.x / s), x1 = Math.floor(v.right / s), y0 = Math.floor(v.y / s), y1 = Math.floor(v.bottom / s);
    for (var y = Math.max(0, y0 - 1); y <= Math.min(ch - 1, y1 + 1); y++) for (var x = Math.max(0, x0 - 1); x <= Math.min(cw - 1, x1 + 1); x++) {
      var q = this.parts[y * cw + x];
      if (!q || q.stale) todo.push({ x: x, y: y, d: Math.hypot(x - cx, y - cy), seen: x >= x0 && x <= x1 && y >= y0 && y <= y1 });
    }
    if (!todo.length) return;
    todo.sort(function (a, b) { return (b.seen - a.seen) || a.d - b.d; });
    for (var i = 0; i < todo.length; i++) {
      if (performance.now() - t0 > ms || (ms > 1000 && !todo[i].seen)) break;
      this.paintPart(todo[i].x, todo[i].y, cw);
    }
    var keys = Object.keys(this.parts);
    if (keys.length > 100) {
      keys.sort(function (a, b) { var A = self.parts[a], B = self.parts[b]; return Math.hypot(B.x - cx, B.y - cy) - Math.hypot(A.x - cx, A.y - cy); });
      keys.slice(0, keys.length - 90).forEach(function (k) { self.dropPart(k); });
    }
  },

  paintPart: function (x, y, cw) {
    var k = y * cw + x, w = Math.min(PART, G.w - x * PART), h = Math.min(PART, G.h - y * PART), made = Land.made(x * PART, y * PART, w, h), old = this.parts[k];
    if (old && old.made === made) { old.stale = false; return; }
    if (old) this.dropPart(k);
    // one unit more than its size, so that no gap shows between two squares
    var key = 'land_' + k, px = Math.min(2.6, Math.max(1.6, Brush.K * 1.5));
    Brush.sprite(this, key, w * TILE + 1, h * TILE + 1, function (c) { Land.part(c, x * PART, y * PART, w, h); Land.borders(c, x * PART, y * PART, w, h); }, px);
    this.parts[k] = { x: x, y: y, w: w, h: h, made: made, stale: false, image: this.add.image(x * PART * TILE, y * PART * TILE, key).setOrigin(0).setDepth(0) };
  },

  dropPart: function (k) { this.parts[k].image.destroy(); this.textures.remove('land_' + k); delete this.parts[k]; },
  clearLand: function () { Object.keys(this.parts).forEach(this.dropPart, this); },

  // ------------------------------------------------------------ drawing

  redraw: function () {
    // fields, mines, roads and borders are painted into the land; see which squares have changed
    for (var k in this.parts) { var q = this.parts[k]; q.stale = Land.made(q.x * PART, q.y * PART, q.w, q.h) !== q.made; }
    this.drawCities();
    this.drawUnits();
    this.drawFog();
    this.updatePath();
  },

  drawCities: function () {
    var self = this, keep = {};
    Object.keys(G.cities).forEach(function (id) {
      var c = G.cities[id], t = tileAt(c.x, c.y);
      if (!t.explored) return;
      keep[id] = true;
      var P = G.players[c.owner], mine = c.owner === G.human, key = Towns.key(self, c);
      var cost = mine ? buildCost(c, c.build) : 0, frac = !mine ? 0 : !c.build ? 1 : cost ? clamp(c.prod / cost, 0, 1) : 0;
      var wonders = Object.keys(c.buildings).filter(function (b) { return WONDERS[b] && c.buildings[b]; });
      var sad = mine && c.yields && c.yields.disorder, look = [key, c.name, c.pop, c.owner, c.buildings.palace ? 1 : 0, mine ? frac.toFixed(2) + !c.build : '', sad ? 1 : 0, wonders.join()].join('|');
      var T = self.towns[id];
      if (T && T.look === look) return;
      if (T) T.box.destroy();
      var x = c.x * TILE + 16, y = c.y * TILE + 14, box = self.add.container(x, y).setDepth(4), tier = Towns.size(c);
      // its wonders stand round it
      wonders.slice(0, 5).forEach(function (w, i) { box.add(sign(self, [-27, 27, -35, 35, 0][i], [-13, -13, 2, 2, -25][i], w, 19)); });
      box.add(self.add.image(0, 0, key).setOrigin(0.5, Towns.FOOT / Towns.H));
      var nt = txt(self, 5, 23 + tier, (c.buildings.palace ? '★ ' : '') + c.name, 9.5, '#fff8e4', { fontStyle: 'bold' }).setOrigin(0.5);
      var w = Math.ceil(nt.width + 25), l = -w / 2, tp = 16.4 + tier, plate = 'plate_' + id;
      if (self.textures.exists(plate)) self.textures.remove(plate);
      Brush.sprite(self, plate, w + 4, 19, function (x) {
        var B = Brush; x.translate(2, 1);
        B.paint(x, B.boxPath(0, 0, w, 13.4, 5), B.INK, 0);
        if (mine) { B.paint(x, B.boxPath(9, 11, w - 16, 5.4, 2), B.INK, 0); x.fillStyle = '#e8d4a8'; x.fillRect(10.4, 13, w - 18.8, 2); x.fillStyle = c.build ? '#f0a020' : '#ff4040'; x.fillRect(10.4, 13, (w - 18.8) * frac, 2); }
        B.paint(x, B.boxPath(1.2, 1.2, w - 2.4, 11, 4), '#4a3024', 0);
        B.oval(x, 8, 6.7, 8.2, 8.2, B.INK, 0); B.oval(x, 8, 6.7, 7, 7, hex(P.color), 0);
      }, Brush.K * 2);
      var g = self.add.image(l - 2, tp - 1, plate).setOrigin(0);
      var lum = ((P.color >> 16) * 0.3 + ((P.color >> 8) & 255) * 0.59 + (P.color & 255) * 0.11);
      box.add([g, nt, txt(self, l + 8, tp + 6.6, String(c.pop), 10, lum > 135 ? '#2a1a14' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5)]);
      if (sad) box.add(sign(self, 24, -24, 'angry', 14));
      var puffs = [0, 1, 2].map(function () { var q = self.add.image(0, 0, 'puff'); box.add(q); return q; });
      self.towns[id] = { box: box, look: look, puffs: puffs, seed: c.id * 1.7, x: c.x, y: c.y };
    });
    for (var k in this.towns) if (!keep[k]) { this.towns[k].box.destroy(); delete this.towns[k]; }
  },

  // Shows the best unit of every tile in sight. One that has moved since the last time walks there.
  drawUnits: function () {
    var self = this, groups = {}, now = {}, sel = this.selUnit(), id, u;
    for (id in G.units) {
      u = G.units[id];
      if (!tileAt(u.x, u.y).visible && u.owner !== G.human) continue;
      now[id] = [u.x, u.y];
      var k = tidx(u.x, u.y);
      (groups[k] = groups[k] || []).push(u);
    }
    var shown = {};
    Object.keys(groups).forEach(function (k) {
      var list = groups[k];
      var top = list.indexOf(sel) >= 0 ? sel : bestDefender(list[0].x, list[0].y, null) || list[0];
      shown[top.id] = true;
      self.showUnit(top, list.length);
    });
    for (id in this.tokens) {
      if (shown[id]) continue;
      var tk = this.tokens[id];
      delete this.tokens[id];
      this.tweens.killTweensOf(tk.box);
      // the fallen drop where they stood; the others have only stepped behind somebody
      if (!G.units[id] && tk.fought) this.tweens.add({ targets: tk.box, alpha: 0, angle: tk.pic.flipX ? 80 : -80, delay: 260, duration: 420, onComplete: function (tw, o) { o[0].destroy(); } });
      else tk.box.destroy();
    }
    this.last = now;
  },

  showUnit: function (u, count) {
    var self = this, inCity = !!cityAt(u.x, u.y), P = G.players[u.owner], mine = u.owner === G.human;
    var x = u.x * TILE + (inCity ? 1 : 16), y = u.y * TILE + (inCity ? 25 : 27);
    var fort = u.fort && isMilitary(u), look = [u.type, u.owner, u.hp, u.vet ? 1 : 0, fort ? 1 : 0, u.order === 'build' ? 1 : 0, count, inCity ? 1 : 0].join('|');
    var tk = this.tokens[u.id], from = this.last[u.id];
    if (!tk) {
      var a = from && dist(from[0], from[1], u.x, u.y) <= 6 ? from : null;
      tk = this.tokens[u.id] = { box: this.add.container(a ? a[0] * TILE + 16 : x, a ? a[1] * TILE + 27 : y), flip: Land.hash(u.id, 3) < 0.5, seed: u.id * 0.7 };
    }
    if (tk.look !== look) {
      tk.look = look; tk.type = u.type; tk.color = P.color; tk.pose = 'idle';
      tk.box.removeAll(true);
      tk.box.add(this.add.image(1, 0, Brush.sprite(this, 'disc_' + P.color, 32, 14, function (x) {
        var B = Brush; B.oval(x, 17, 7.4, 13.5, 5, 'rgba(30,20,32,0.3)', 0); B.oval(x, 15, 6, 12.5, 5.7, B.INK, 0); B.oval(x, 15, 6, 11.2, 4.6, hex(P.color), 0);
        x.lineWidth = 0.8; x.strokeStyle = 'rgba(255,255,255,0.75)'; x.stroke(B.ovalPath(15, 6, 9.3, 3.3));
      }, Brush.K * 2)));
      tk.pic = this.add.image(0, -1, People.key(this, u.type, P.color)).setOrigin(0.5, (People.H - 6) / People.H).setScale(0.74);
      tk.box.add(tk.pic);
      if (fort) { // sandbags in front of the feet
        var f = this.add.image(0, 1, Brush.sprite(this, 'bags', 32, 14, function (x) {
          [[-9, 1], [0, 3], [9, 1], [-4.6, -1.4], [4.6, -1.4]].forEach(function (b) { Brush.solid(x, Brush.boxPath(b[0] + 11, b[1] + 3.8, 10, 4.8, 2.3), '#dcc08a', 1, 1); });
        }, Brush.K * 2));
        tk.box.add(f);
      }
      if (u.hp < 10) {
        var hb = this.add.graphics();
        hb.fillStyle(0x2a1a14, 1).fillRect(-11, 4.6, 22, 4.4);
        hb.fillStyle(u.hp > 6 ? 0x5cc83c : u.hp > 3 ? 0xf0c030 : 0xe8402c, 1).fillRect(-9.8, 5.7, 19.6 * u.hp / 10, 2.2);
        tk.box.add(hb);
      }
      if (count > 1) { var cb = this.add.image(12, -6, Brush.sprite(this, 'badge', 12, 12, function (x) { Brush.oval(x, 6, 6, 5, 5, '#fff4d8', 1.1); }, Brush.K * 2)); tk.box.add([cb, txt(this, 12, -6, String(count), 8, '#2a1a14', { fontStyle: 'bold' }).setOrigin(0.5)]); }
      if (u.vet) tk.box.add(txt(this, -13, -9, '★', 10, '#ffd83a', { stroke: '#2a1a14', strokeThickness: 3 }).setOrigin(0.5));
      if (u.order === 'build') tk.box.add(sign(this, -13, 2, 'hammer', 13));
      tk.box.setScale(inCity ? 0.84 : 1);
    }
    tk.box.setAlpha(mine && u.moves <= 0 ? 0.78 : 1);
    if (tk.to && tk.to[0] === x && tk.to[1] === y) return;
    var here = tk.to ? [tk.box.x, tk.box.y] : null;
    tk.to = [x, y];
    if (!here && !(from && (from[0] !== u.x || from[1] !== u.y))) { tk.box.setPosition(x, y); return; }
    var dx = x - tk.box.x, dy = y - tk.box.y, d = Math.hypot(dx, dy);
    this.tweens.killTweensOf(tk.box);
    if (d > TILE * 9) { tk.box.setPosition(x, y); tk.walking = false; return; }
    if (Math.abs(dx) > 2) tk.flip = dx < 0;
    tk.walking = true;
    this.tweens.add({ targets: tk.box, x: x, y: y, duration: 130 + d * 5, onComplete: function () { tk.walking = false; } });
  },

  // What moves on its own: people breathing and walking, smoke, clouds and storks.
  live: function (time, delta) {
    var id, v = this.cameras.main.worldView, K = Brush.K;
    for (id in this.tokens) {
      var tk = this.tokens[id], q = tk.box;
      if (tk.y !== q.y) { tk.y = q.y; q.setDepth(5 + q.y / 10000); } // setting it sorts the whole map again
      if (q.x < v.x - 40 || q.x > v.right + 40 || q.y < v.y - 40 || q.y > v.bottom + 60) continue;
      var pose = tk.strike > time ? 'hit' : tk.walking ? 'walk' + Math.floor(time / 85) % 4 : 'idle';
      if (pose !== tk.pose) { tk.pose = pose; tk.pic.setTexture(People.key(this, tk.type, tk.color, pose)); }
      tk.pic.setFlipX(tk.flip);
      var reach = tk.strike > time ? Math.sin((tk.strike - time) / 380 * Math.PI) * 11 : 0;
      tk.pic.setPosition(reach * (tk.dx || 0), -1 + reach * (tk.dy || 0)).setScale(0.74, 0.74 * (pose === 'idle' ? 1 + Math.sin(time / 420 + tk.seed) * 0.014 : 1));
    }
    for (id in this.towns) {
      var T = this.towns[id], seen = tileAt(T.x, T.y).visible;
      T.puffs.forEach(function (p, i) { var f = (time / 4200 + T.seed + i / 3) % 1; p.setVisible(seen).setPosition(9 + f * 13 + Math.sin(f * 7 + i) * 1.6, -13 - f * 19).setScale(0.12 + f * 0.3).setAlpha((1 - f) * Math.min(1, f * 6) * 0.8); });
    }
    this.shades.forEach(function (s, i) { s.x += delta * (0.004 + i * 0.0012); if (s.x > G.w * TILE + 300) { s.x = -300; s.y = Land.hash(i, Math.floor(time)) * G.h * TILE; } });
    // now and then a few storks cross the view
    var trip = time % 38000 / 11000, n = Math.floor(time / 38000);
    this.storks.forEach(function (s, i) { s.setVisible(trip < 1).setPosition(v.x - 40 + trip * (v.width + 120) - i * 26, v.y + v.height * (0.2 + 0.5 * Land.hash(n, 5)) - trip * 60 + i * 15 + Math.sin(time / 300 + i) * 3).setScale((0.8 - i * 0.1) * 1.5 * K / this.cameras.main.zoom, (0.8 - i * 0.1) * 1.5 * K / this.cameras.main.zoom * (0.86 + 0.14 * Math.sin(time / 130 + i * 2))); }, this);
  },

  // What has not been seen is bare canvas; what is out of sight lies under a veil.
  makeFog: function () {
    var pad = 7;
    this.fogPad = pad;
    this.fogC = Brush.canvas(G.w + pad * 2, G.h + pad * 2, 1)[0];
    if (this.textures.exists('fog')) this.textures.remove('fog');
    this.fogT = this.textures.createCanvas('fog', (G.w + pad * 2) * 8, (G.h + pad * 2) * 8);
    this.add.image(-pad * TILE, -pad * TILE, 'fog').setOrigin(0).setScale(TILE / 8).setDepth(8000);
  },

  drawFog: function () {
    var x = this.fogC.getContext('2d'), w = G.w + this.fogPad * 2, h = G.h + this.fogPad * 2, img = x.createImageData(w, h), d = img.data, pad = this.fogPad;
    for (var y = 0; y < h; y++) for (var i = 0; i < w; i++) {
      var t = tileAt(i - pad, y - pad), j = (y * w + i) * 4, blank = !t || !t.explored;
      d[j] = blank ? 236 : 70; d[j + 1] = blank ? 220 : 66; d[j + 2] = blank ? 180 : 110;
      d[j + 3] = blank ? 255 : t.visible ? 0 : 92;
    }
    x.putImageData(img, 0, 0);
    var c = this.fogT.getContext(), n;
    c.clearRect(0, 0, w * 8, h * 8);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(this.fogC, 0, 0, w * 8, h * 8);
    // the soft edge must not give away what lies on a tile nobody has seen, so the bare canvas goes on thicker
    for (j = 3; j < d.length; j += 4) if (d[j] < 255) d[j] = 0;
    x.putImageData(img, 0, 0);
    for (n = 0; n < 3; n++) c.drawImage(this.fogC, 0, 0, w * 8, h * 8);
    // threads of the canvas, only where it is bare
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(150,110,50,0.05)';
    for (y = 0; y < h * 8; y += 4) c.fillRect(0, y, w * 8, 1);
    for (i = 0; i < w * 8; i += 4) c.fillRect(i, 0, 1, h * 8);
    c.globalCompositeOperation = 'source-over';
    this.fogT.refresh();
  },

  // Called in the middle of a fight, while both sides are still on the map.
  clash: function (c) {
    var t = tileAt(c.x, c.y), self = this, d = Math.hypot(c.x - c.fx, c.y - c.fy) || 1;
    if (!t || (!t.visible && !(tileAt(c.fx, c.fy) || {}).visible)) return;
    [[c.fx, c.fy, 1], [c.x, c.y, -1]].forEach(function (q) {
      unitsAt(q[0], q[1]).forEach(function (u) {
        var tk = self.tokens[u.id];
        if (!tk) return;
        tk.fought = true; tk.strike = self.time.now + 380; tk.dx = (c.x - c.fx) / d * q[2]; tk.dy = (c.y - c.fy) / d * q[2];
        if (Math.abs(tk.dx) > 0.2) tk.flip = tk.dx < 0;
      });
    });
    var img = this.add.image(c.x * TILE + 16, c.y * TILE + 14, 'burst').setDepth(7000).setScale(0.2).setAngle(Land.hash(c.x, c.y, G.turn) * 90);
    this.tweens.add({ targets: img, scale: 0.85, angle: '+=40', alpha: { from: 1, to: 0 }, ease: 'Cubic.easeOut', delay: 120, duration: 520, onComplete: function () { img.destroy(); } });
  },

  // ------------------------------------------------------------ camera

  centerOn: function (x, y, instant) {
    var cam = this.cameras.main;
    var wx = x * TILE + 16, wy = y * TILE + 16;
    if (instant) { cam.centerOn(wx, wy); return; }
    var v = cam.worldView;
    var m = 64 * Brush.K / cam.zoom;
    if (wx < v.x + m || wx > v.right - m || wy < v.y + m || wy > v.bottom - m) cam.pan(wx, wy, 250, 'Sine.easeInOut');
  },

  pointerTile: function (p) {
    var wp = this.cameras.main.getWorldPoint(p.x, p.y);
    var x = Math.floor(wp.x / TILE), y = Math.floor(wp.y / TILE);
    return inb(x, y) ? [x, y] : null;
  },

  inView: function (p) { p = pointerAt(p); return p.y >= VIEW_TOP && p.y < VIEW_TOP + VIEW_H; },

  // ------------------------------------------------------------ input

  onDown: function (p) {
    if (!this.hud.ready || this.hud.modal || !this.inView(p) || G.over) return;
    if (p.rightButtonDown()) {
      var t = this.pointerTile(p);
      if (t && this.selUnit()) this.moveSelected(t[0], t[1]);
      return;
    }
    this.drag = { x: p.x, y: p.y, sx: this.cameras.main.scrollX, sy: this.cameras.main.scrollY, moved: false };
  },

  onMove: function (p) {
    if (!this.hud.ready) return;
    var cam = this.cameras.main;
    if (this.drag && p.isDown && !this.hud.modal) {
      var dx = p.x - this.drag.x, dy = p.y - this.drag.y;
      if (this.drag.moved || Math.abs(dx) + Math.abs(dy) > 7 * Brush.K) {
        this.drag.moved = true;
        cam.scrollX = this.drag.sx - dx / cam.zoom;
        cam.scrollY = this.drag.sy - dy / cam.zoom;
      }
      return;
    }
    if (!p.isDown) this.drag = null;
    if (!this.inView(p) || this.hud.modal) return;
    var t = this.pointerTile(p);
    var k = t ? tidx(t[0], t[1]) : -1;
    if (k !== this.hoverKey) {
      this.hoverKey = k;
      this.hud.setHover(t);
      this.updatePath();
    }
  },

  onUp: function (p) {
    var d = this.drag;
    this.drag = null;
    if (!d || d.moved || this.hud.modal || !this.inView(p) || G.over) return;
    if (p.button !== 0) return;
    var t = this.pointerTile(p);
    if (t) this.clickTile(t[0], t[1]);
  },

  onWheel: function (p, objs, dx, dy) {
    if (!this.hud.ready || this.hud.modal || !this.inView(p)) return;
    var cam = this.cameras.main;
    var before = cam.getWorldPoint(p.x, p.y);
    cam.setZoom(clamp(cam.zoom * (dy > 0 ? 0.87 : 1.15), ZOOM_MIN * Brush.K, ZOOM_MAX * Brush.K));
    cam.preRender(); // getWorldPoint goes by the last picture drawn
    var after = cam.getWorldPoint(p.x, p.y);
    cam.scrollX += before.x - after.x;
    cam.scrollY += before.y - after.y;
  },

  clickTile: function (x, y) {
    var u = this.selUnit();
    if (this.gotoMode && u) { this.gotoMode = false; this.moveSelected(x, y); return; }
    this.gotoMode = false;
    var own = unitsAt(x, y).filter(function (o) { return o.owner === G.human; });
    var city = cityAt(x, y);
    if (city && city.owner === G.human) {
      if (u && (u.x !== x || u.y !== y) && u.moves > 0 && !own.length) { this.moveSelected(x, y); return; }
      this.hud.openCity(city);
      return;
    }
    if (own.length) {
      var k = tidx(x, y);
      if (this.cycle.key === k && u && u.x === x && u.y === y) this.cycle.i = (this.cycle.i + 1) % own.length;
      else { this.cycle.key = k; this.cycle.i = 0; }
      this.selectUnit(own[this.cycle.i]);
      return;
    }
    if (u) { this.moveSelected(x, y); return; }
    this.hud.setHover([x, y], true);
  },

  selectUnit: function (u, center) {
    this.sel = u ? u.id : null;
    this.gotoMode = false;
    if (u && center) this.centerOn(u.x, u.y);
    this.dirty = true;
    this.updatePath();
  },

  selectNext: function (skipCurrent) {
    var cur = this.selUnit();
    var cam = this.cameras.main;
    var cx = cur ? cur.x : (cam.worldView.centerX / TILE), cy = cur ? cur.y : (cam.worldView.centerY / TILE);
    var list = idleUnits(G.human).filter(function (u) { return !skipCurrent || u !== cur; });
    if (!list.length) { this.selectUnit(null); return; }
    list.sort(function (a, b) { return dist(a.x, a.y, cx, cy) - dist(b.x, b.y, cx, cy); });
    this.selectUnit(list[0], true);
  },

  afterAction: function (u) {
    var self = this;
    this.dirty = true;
    this.hud.processQueue();
    if (!u || !G.units[u.id] || u.moves <= 0 || u.order || u.path || u.auto || u.fort) {
      var id = u ? u.id : null;
      this.time.delayedCall(220, function () {
        if (self.sel === id || !self.selUnit()) self.selectNext(true);
      });
    }
  },

  explainBlocked: function (u, x, y) {
    var t = tileAt(x, y);
    if (!t) return;
    if (isWater(t)) { this.hud.flash('Kopnene jedinice ne mogu u vodu.'); return; }
    var others = unitsAt(x, y).filter(function (o) { return o.owner !== u.owner; });
    var c = cityAt(x, y);
    var owner = others.length ? others[0].owner : c && c.owner !== u.owner ? c.owner : -1;
    if (owner >= 0 && !atWar(u.owner, owner)) { this.hud.flash('U miru si s ' + G.players[owner].name + 'ma. Najprije im objavi rat (Susjedi, D).'); return; }
    if (owner >= 0 && !isMilitary(u)) { this.hud.flash('Civili ne mogu napadati.'); return; }
    if (c && UNITS[u.type].siege) { this.hud.flash('Opsadne jedinice mogu gađati mjesta, ali ne i osvojiti ih.'); return; }
    this.hud.flash('Onamo se ne može.');
  },

  moveSelected: function (x, y) {
    var u = this.selUnit();
    if (!u || (u.x === x && u.y === y)) return;
    u.order = null; u.job = null; u.fort = false; u.auto = false;
    if (dist(u.x, u.y, x, y) === 1 && u.moves > 0) {
      var kind = stepKind(u, x, y);
      if (!kind) { this.explainBlocked(u, x, y); return; }
      u.path = null;
      stepUnit(u, x, y);
      this.afterAction(u);
      return;
    }
    var path = findPath(u, x, y, 8000);
    if (!path) {
      if (dist(u.x, u.y, x, y) === 1) this.explainBlocked(u, x, y);
      else this.hud.flash('Do tamo nema puta.');
      return;
    }
    u.path = path;
    if (u.moves > 0) followPath(u);
    this.afterAction(u);
  },

  updatePath: function () {
    var g = this.pathG;
    g.clear();
    this.pathText.setText('');
    var u = this.selUnit();
    if (!u || this.hoverKey < 0 || (this.hud && this.hud.modal)) return;
    var hx = this.hoverKey % G.w, hy = Math.floor(this.hoverKey / G.w);
    if (hx === u.x && hy === u.y) return;
    var path = u.path && u.path.length && u.path[u.path.length - 1][0] === hx && u.path[u.path.length - 1][1] === hy ? u.path : findPath(u, hx, hy, 3000);
    if (!path || !path.length) return;
    var mv = UNITS[u.type].moves * 3, left = u.moves, px = u.x, py = u.y, turn = left > 0 ? 0 : 1;
    if (left <= 0) left = mv;
    for (var i = 0; i < path.length; i++) {
      if (left <= 0) { turn++; left = mv; }
      left -= moveCost(u, px, py, path[i][0], path[i][1]);
      px = path[i][0]; py = path[i][1];
      var r = i === path.length - 1 ? 5 : 3;
      g.fillStyle(0x2a1a14, 1).fillEllipse(px * TILE + 16, py * TILE + 16, r * 2 + 2.4, r * 2 + 2.4, 16);
      g.fillStyle(turn === 0 ? 0xffffff : 0xffd040, 1).fillEllipse(px * TILE + 16, py * TILE + 16, r * 2, r * 2, 16);
    }
    var last = path[path.length - 1];
    var kind = stepKind(u, last[0], last[1]);
    var label = turnsText(turn + 1);
    if (kind === 'attack') {
      var odds = combatOdds(u, last[0], last[1]);
      label = '⚔ ' + Math.round(odds * 100) + '%';
      g.lineStyle(5, 0x2a1a14, 1).strokeEllipse(last[0] * TILE + 16, last[1] * TILE + 16, 30, 30);
      g.lineStyle(3, 0xff3020, 1);
      g.strokeEllipse(last[0] * TILE + 16, last[1] * TILE + 16, 30, 30);
    }
    this.pathText.setText(label).setPosition(last[0] * TILE + 16, last[1] * TILE - 4);
  },

  // ------------------------------------------------------------ orders

  doOrder: function (order) {
    var u = this.selUnit();
    if (!u || G.over) return;
    var p = G.players[G.human];
    if (order === 'found') {
      if (!UNITS[u.type].settler) return;
      var c = foundCity(u);
      if (!c) { this.hud.flash('Ovdje se ne može osnovati mjesto: drugo je preblizu ili zemljište nije prikladno.'); return; }
      this.afterAction(null);
      this.hud.openCity(c);
      return;
    }
    if (order === 'fortify') {
      u.order = 'fortify'; u.path = null; u.auto = false;
      if (isMilitary(u)) u.fort = true;
      else u.fort = true;
    } else if (order === 'skip') {
      u.skip = G.turn;
    } else if (order === 'wait') {
      this.selectNext(true);
      return;
    } else if (order === 'goto') {
      this.gotoMode = true;
      this.hud.flash('Klikni kamo ide ' + inText(UNITS[u.type].name) + '.');
      return;
    } else if (order === 'auto') {
      if (!UNITS[u.type].worker) return;
      u.auto = true; u.path = null;
      aiWorker(u, p);
    } else if (order === 'wake') {
      u.order = null; u.fort = false; u.auto = false; u.path = null; u.job = null;
      this.dirty = true;
      this.hud.refresh();
      return;
    } else if (order === 'disband') {
      var self = this;
      this.hud.confirm('Raspustiti ' + UNITS[u.type].acc + '?', function () { killUnit(u); self.afterAction(null); });
      return;
    } else if (order.indexOf('build:') === 0) {
      var imp = order.slice(6);
      if (!startJob(u, imp)) { this.hud.flash('Ovdje se to ne može graditi (' + inText(IMPROVEMENTS[imp].name) + ').'); return; }
    } else if (order === 'join') {
      var jc = cityAt(u.x, u.y);
      if (!jc || jc.owner !== G.human || !UNITS[u.type].settler) return;
      if (jc.pop >= housingCap(jc)) { this.hud.flash(jc.name + ': nema kuća za još ljudi.'); return; }
      jc.pop++;
      killUnit(u);
      this.afterAction(null);
      return;
    }
    this.afterAction(u);
  },

  onKey: function (e) {
    if (!this.hud || !this.hud.ready) return;
    if (this.hud.modal) { if (e.key === 'Escape') this.hud.closeModal(); return; }
    if (G.over) return;
    var k = e.key.toLowerCase();
    var u = this.selUnit();
    var NUM = { Numpad1: [-1, 1], Numpad2: [0, 1], Numpad3: [1, 1], Numpad4: [-1, 0], Numpad6: [1, 0], Numpad7: [-1, -1], Numpad8: [0, -1], Numpad9: [1, -1] };
    if (NUM[e.code] && u) { this.moveSelected(u.x + NUM[e.code][0], u.y + NUM[e.code][1]); return; }
    switch (k) {
      case 'enter': this.hud.endTurnPressed(); return;
      case 'escape': this.gotoMode = false; this.hud.openMenu(); return;
      case 't': this.hud.openTech(); return;
      case 'e': this.hud.openPolicies(); return;
      case 'd': this.hud.openDiplomacy(); return;
      case 'c': this.hud.openCities(); return;
      case 'h': case 'f1': case '?': this.hud.openHelp(); return;
      case 'k': this.hud.openMarket(); return;
    }
    if (!u) { if (k === 'w' || k === ' ') this.selectNext(); return; }
    var map = { b: 'found', f: 'fortify', ' ': 'skip', w: 'wait', g: 'goto', a: 'auto', r: 'build:road', i: 'build:farm', m: 'build:mine', l: 'build:lumber', q: 'build:quarry', p: 'build:pasture', delete: 'disband', j: 'join', u: 'wake' };
    if (map[k]) { e.preventDefault && e.preventDefault(); this.doOrder(map[k]); }
    if (k === 'x') this.centerOn(u.x, u.y);
  },
});
