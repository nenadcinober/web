// HUD overlay: top status bar, bottom command panel, minimap, message log, and modal dialogs
// (dialogs live in dialogs.js and are mixed into this scene).

var BOTTOM_Y = 640;

var HudScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function HudScene() { Phaser.Scene.call(this, { key: 'Hud' }); },

  create: function () {
    var self = this;
    sharp(this);
    this.ready = false;
    this.modal = null;
    this.lists = [];
    this.msgTexts = [];
    this.map = this.scene.get('Map');

    // A carved beam along the top and a painted chest of drawers below.
    Brush.sprite(this, 'hudbar', 1024, VIEW_TOP + 4, function (x) {
      var B = Brush, R = B.rng(5), i; x.fillStyle = 'rgba(30,14,10,0.35)'; x.fillRect(0, VIEW_TOP, 1024, 4);
      x.fillStyle = B.grad(x, 0, 0, 0, VIEW_TOP, '#8a4a26', '#6c3519', '#54260f'); x.fillRect(0, 0, 1024, VIEW_TOP);
      for (i = 0; i < 160; i++) { var a = R() * 1024, b = R() * VIEW_TOP; B.curve(x, 'M' + a + ' ' + b + 'q20 ' + (R() * 2 - 1) + ' 46 0', 0.8, i % 2 ? 'rgba(30,10,4,0.4)' : 'rgba(255,190,120,0.16)'); }
      B.line(x, [[0, VIEW_TOP - 1.4], [1024, VIEW_TOP - 1.4]], 3.4, B.INK); B.line(x, [[0, VIEW_TOP - 1.8], [1024, VIEW_TOP - 1.8]], 1.5, '#f2b83c');
    });
    this.add.image(0, 0, 'hudbar').setOrigin(0);
    this.add.zone(0, 0, 1024, VIEW_TOP).setOrigin(0).setInteractive();
    this.topT = {};
    var segs = [['civ', null], ['gold', function () { self.openMarket(); }], ['sci', function () { self.openTech(); }], ['goods', function () { self.openMarket(); }], ['appr', function () { self.openPolicies(); }], ['turn', null]];
    segs.forEach(function (s) {
      var t = txt(self, 0, 5, '', 13, UI.light, { fontStyle: 'bold' });
      if (s[1]) {
        t.setInteractive({ useHandCursor: true });
        t.on('pointerdown', s[1]);
        t.on('pointerover', function () { t.setColor('#ffd27a'); });
        t.on('pointerout', function () { t.setColor(UI.light); });
      }
      self.topT[s[0]] = t;
    });

    Brush.sprite(this, 'hudbase', 1024, 768 - BOTTOM_Y, function (x, w, h) {
      var B = Brush, R = B.rng(6), i;
      x.fillStyle = B.grad(x, 0, 0, 0, h, '#c8803c', '#a8622a'); x.fillRect(0, 0, w, h);
      for (i = 0; i < 260; i++) { var a = R() * w, b = R() * h; B.curve(x, 'M' + a + ' ' + b + 'q20 ' + (R() * 2 - 1) + ' 46 0', 0.8, i % 2 ? 'rgba(80,34,10,0.35)' : 'rgba(255,214,150,0.25)'); }
      B.line(x, [[0, 1.6], [w, 1.6]], 3.6, B.INK); B.line(x, [[0, 2.2], [w, 2.2]], 1.6, '#f6c65a');
      [[3, 206], [210, 558], [770, 251]].forEach(function (q) { B.paint(x, B.boxPath(q[0], 6, q[1], h - 9, 8), '#f6c65a', 1.6); B.paint(x, B.boxPath(q[0] + 2.6, 8.6, q[1] - 5.2, h - 14.2, 6), B.grad(x, 0, 0, 0, h, '#fff8e4', '#f4e2b8'), 1.4); });
      [[762, 121, 1], [752, 123, 0], [217, 121, 1]].forEach(function (f) { B.leaf(x, f[0], f[1] - 2, 9, 3.4, f[2] ? -2.4 : -0.7, '#6cb84a', 0.8); B.flower(x, f[0], f[1] - 4, f[2] ? 5 : 3.4, f[2] ? '#e8412e' : '#3a78d0'); });
    });
    this.add.image(0, BOTTOM_Y, 'hudbase').setOrigin(0);
    this.add.zone(0, BOTTOM_Y, 1024, 768 - BOTTOM_Y).setOrigin(0).setInteractive();

    this.buildMinimap();

    this.info = this.add.container(0, 0);
    this.actions = this.add.container(0, 0);

    this.endBtn = button(this, 778, 650, 236, 46, 'Kraj poteza', function () { self.endTurnPressed(); }, { size: 20, title: true, color: '#fff6dc', fill: 0xe2432c, hoverFill: 0xf4603c });
    var small = [
      ['Otkrića', 'T', function () { self.openTech(); }], ['Ukazi', 'E', function () { self.openPolicies(); }],
      ['Susjedi', 'D', function () { self.openDiplomacy(); }], ['Mjesta', 'C', function () { self.openCities(); }],
      ['Roba', 'K', function () { self.openMarket(); }], ['Pomoć', 'H', function () { self.openHelp(); }],
      ['Spremi', '', function () { self.flash(saveGame() ? 'Igra je spremljena.' : 'Igra se ne može spremiti.'); }], ['Izbornik', 'Esc', function () { self.openMenu(); }],
    ];
    small.forEach(function (s, i) {
      button(self, 778 + (i % 4) * 60, 702 + Math.floor(i / 4) * 31, 56, 27, s[0], s[2], { size: 11, tip: s[1] ? s[0] + ' (' + s[1] + ')' : null });
    });

    this.hoverText = txt(this, 512, BOTTOM_Y - 4, '', 12, '#f4ecd4', { backgroundColor: 'rgba(42,24,18,0.86)', padding: { x: 7, y: 3 } }).setOrigin(0.5, 1).setVisible(false);
    this.flashText = txt(this, 512, 520, '', 15, '#ffe8a0', { fontStyle: 'bold', backgroundColor: 'rgba(42,24,18,0.92)', padding: { x: 10, y: 6 }, align: 'center', wordWrap: { width: 700 } }).setOrigin(0.5).setAlpha(0).setDepth(50);
    this.tip = txt(this, 0, 0, '', 11, '#ffffff', { backgroundColor: 'rgba(42,24,18,0.95)', padding: { x: 5, y: 3 } }).setDepth(300).setVisible(false);

    this.input.on('wheel', function (p, objs, dx, dy) {
      if (!self.modal) return;
      self.lists.forEach(function (l) { l.onWheel(p, dy); });
    });
    this.input.on('pointermove', function (p) { if (!self.tip.visible) return; p = pointerAt(p); self.tip.setPosition(Math.min(p.x + 12, 1024 - self.tip.width - 4), p.y - 24); });

    // Recent messages from the save (if any) are not replayed; start a fresh log.
    this.ready = true;
    this.map.hudReady();
    this.refresh();
  },

  showTip: function (s) { this.tip.setText(s).setVisible(true); },
  hideTip: function () { this.tip.setVisible(false); },

  flash: function (s) {
    this.tweens.killTweensOf(this.flashText);
    this.flashText.setText(s).setAlpha(1);
    this.tweens.add({ targets: this.flashText, alpha: 0, delay: 2200, duration: 600 });
  },

  // ------------------------------------------------------------ minimap

  buildMinimap: function () {
    var self = this;
    var s = Math.min(190 / G.w, 108 / G.h);
    this.mmScale = s;
    this.mmW = Math.floor(G.w * s); this.mmH = Math.floor(G.h * s);
    this.mmX = 6 + Math.floor((198 - this.mmW) / 2); this.mmY = BOTTOM_Y + 6 + Math.floor((118 - this.mmH) / 2);
    if (this.textures.exists('minimap')) this.textures.remove('minimap');
    this.mmTex = this.textures.createCanvas('minimap', this.mmW * 2, this.mmH * 2);
    this.mmTex.getContext().scale(2, 2);
    this.add.image(this.mmX, this.mmY, 'minimap').setOrigin(0).setScale(0.5);
    var frame = this.add.graphics();
    frame.lineStyle(2, UI.ink, 1);
    frame.strokeRect(this.mmX - 1, this.mmY - 1, this.mmW + 2, this.mmH + 2);
    this.mmView = this.add.graphics();
    var z = this.add.zone(this.mmX, this.mmY, this.mmW, this.mmH).setOrigin(0).setInteractive({ useHandCursor: true });
    function jump(p) {
      p = pointerAt(p);
      var x = (p.x - self.mmX) / s, y = (p.y - self.mmY) / s;
      self.map.cameras.main.centerOn(x * TILE, y * TILE);
    }
    z.on('pointerdown', jump);
    z.on('pointermove', function (p) { if (p.isDown) jump(p); });
  },

  drawMinimap: function () {
    var ctx = this.mmTex.getContext(), s = this.mmScale;
    ctx.fillStyle = '#ecdcb4';
    ctx.fillRect(0, 0, this.mmW, this.mmH);
    for (var y = 0; y < G.h; y++) for (var x = 0; x < G.w; x++) {
      var t = G.tiles[y * G.w + x];
      if (!t.explored) continue;
      var col = t.owner >= 0 ? G.players[t.owner].color : TERRAIN[t.t].color;
      if (t.owner >= 0 && isWater(t)) col = TERRAIN[t.t].color;
      ctx.fillStyle = hex(col);
      ctx.fillRect(x * s, y * s, s + 0.4, s + 0.4);
    }
    for (var id in G.cities) {
      var c = G.cities[id];
      if (!tileAt(c.x, c.y).explored) continue;
      ctx.fillStyle = '#000';
      ctx.fillRect(Math.floor(c.x * s) - 1, Math.floor(c.y * s) - 1, Math.ceil(s) + 2, Math.ceil(s) + 2);
      ctx.fillStyle = hex(G.players[c.owner].color);
      ctx.fillRect(Math.floor(c.x * s), Math.floor(c.y * s), Math.ceil(s), Math.ceil(s));
    }
    for (id in G.units) {
      var u = G.units[id];
      if (u.owner !== G.human && (!tileAt(u.x, u.y).visible || !isMilitary(u))) continue;
      ctx.fillStyle = u.owner === G.human ? '#ffffff' : '#ff3030';
      ctx.fillRect(Math.floor(u.x * s), Math.floor(u.y * s), Math.max(1, Math.ceil(s)), Math.max(1, Math.ceil(s)));
    }
    this.mmTex.refresh();
  },

  updateMinimapView: function () {
    var v = this.map.cameras.main.worldView, s = this.mmScale / TILE;
    var x = clamp(v.x * s, 0, this.mmW), y = clamp(v.y * s, 0, this.mmH);
    var r = clamp(v.right * s, 0, this.mmW), b = clamp(v.bottom * s, 0, this.mmH);
    this.mmView.clear();
    this.mmView.lineStyle(3, UI.ink, 0.8).strokeRect(this.mmX + x, this.mmY + y, r - x, b - y);
    this.mmView.lineStyle(1.4, 0xffffff, 1);
    this.mmView.strokeRect(this.mmX + x, this.mmY + y, r - x, b - y);
  },

  // ------------------------------------------------------------ status

  refresh: function () {
    if (!this.ready) return;
    var p = humanPlayer();
    var T = this.topT;
    T.civ.setText(p.name).setColor('#ffd27a');
    var inc = estimateIncome(p);
    p.income = inc;
    var net = inc.net;
    T.gold.setText('💰 ' + p.gold + ' (' + (net >= 0 ? '+' : '') + net + ')');
    if (p.research) {
      var cost = techCost(p, p.research), sci = inc.sci || 0;
      var turns = sci > 0 ? Math.max(1, Math.ceil((cost - p.sci) / sci)) : '∞';
      T.sci.setText('🔬 ' + TECHS[p.research].name + ' ' + p.sci + '/' + cost + ' (' + turns + ')');
    } else T.sci.setText('🔬 Odaberi otkriće!');
    var gi = p.goodsIncome || {};
    T.goods.setText(Object.keys(GOODS).map(function (g) { return GOODS[g].icon + ' ' + p.goods[g] + (gi[g] ? '+' + gi[g] : ''); }).join('  '));
    T.appr.setText('👑 ' + Math.round(p.approval) + '%');
    T.appr.setStyle({ color: p.approval < 35 ? '#ff9a88' : p.approval >= 70 ? '#b0f080' : UI.light });
    T.turn.setText('Potez ' + G.turn + ' · ' + yearOf(G.turn));
    var x = 10;
    ['civ', 'gold', 'sci', 'goods', 'appr'].forEach(function (k) { T[k].setX(x); x += T[k].width + 22; });
    T.turn.setX(1024 - 10 - T.turn.width);

    this.drawMinimap();
    this.refreshInfo();
    var idle = idleUnits(G.human).length;
    this.endBtn.setLabel(G.over ? 'Kraj igre' : idle ? 'Kraj poteza  (' + plural(idle, 'čeka', 'čekaju', 'čeka') + ')' : 'Kraj poteza ▶');
    this.pruneMessages();
  },

  refreshInfo: function () {
    var self = this;
    this.info.removeAll(true);
    this.actions.removeAll(true);
    var u = this.map.selUnit();
    var X = 218, Y = BOTTOM_Y + 8;
    if (!u) {
      var idle = idleUnits(G.human).length;
      this.info.add(serif(this, X, Y, idle ? 'Nema odabrane jedinice' : 'Sve jedinice imaju zadatak', 17));
      this.info.add(txt(this, X, Y + 28, idle ? 'Pritisni W ili klikni jedinicu i daj joj zadatak.' : 'Pritisni Enter ili Kraj poteza za nastavak.\nKlikni svoje mjesto da njime upravljaš.', 12, UI.dim, { lineSpacing: 4 }));
      var p = humanPlayer();
      var cs = playerCities(p.id);
      var pop = cs.reduce(function (a, c) { return a + c.pop; }, 0);
      this.info.add(txt(this, X, Y + 74, 'Mjesta ' + cs.length + ' · stanovnici ' + pop + ' · otkrića ' + p.numTechs + ' · bodovi ' + score(p), 12, UI.text));
      this.info.add(txt(this, X, Y + 92, 'Pobjeda: osvajanje · Svemirski brod · najviše bodova nakon ' + (G.settings.maxTurns || MAX_TURNS) + '. poteza', 11, UI.dim));
      return;
    }
    var U = UNITS[u.type];
    this.info.add(unitImage(this, X + 24, Y + 22, u.type, G.players[u.owner].color, 0.98));
    this.info.add(serif(this, X + 58, Y, U.name + (u.vet ? ' ★' : ''), 17));
    var stats = (U.civilian ? 'Civil' : 'Napad ' + U.atk + ' · Obrana ' + U.def) + ' · Kretanje ' + fmtMoves(u.moves) + '/' + U.moves + ' · Snaga ' + u.hp + '/10';
    this.info.add(txt(this, X + 58, Y + 24, stats, 12, UI.text));
    var status = '';
    if (u.order === 'build' && u.job) status = 'Gradi: ' + inText(IMPROVEMENTS[u.job.imp].name) + ' (još ' + turnsText(u.job.left) + ')';
    else if (u.auto) status = 'Radi po svom';
    else if (u.path) status = 'Na putu (još ' + plural(u.path.length, 'polje', 'polja', 'polja') + ')';
    else if (u.fort) status = isMilitary(u) ? 'Ukopan (+50% obrane)' : 'Spava';
    var t = tileAt(u.x, u.y);
    var tdesc = TERRAIN[t.t].name + (t.res ? ', ' + RESOURCES[t.res].name : '') + (t.imp ? ', ' + IMPROVEMENTS[t.imp].name : '') + (t.road ? ', cesta' : '');
    if (TERRAIN[t.t].def) tdesc += ' (+' + Math.round(TERRAIN[t.t].def * 100) + '% obrane)';
    this.info.add(txt(this, X + 58, Y + 41, (status ? status + ' · ' : '') + tdesc, 11, UI.dim));
    // Other units on the tile.
    var here = unitsAt(u.x, u.y).filter(function (o) { return o.owner === G.human; });
    if (here.length > 1) {
      here.slice(0, 8).forEach(function (o, i) {
        var b = button(self, 600 + (i % 4) * 40, Y + 2 + Math.floor(i / 4) * 30, 36, 28, '', function () { self.map.selectUnit(o); }, { tip: UNITS[o.type].name + ' ' + o.hp + '/10' });
        b.add(unitImage(self, 18, 12, o.type, G.players[o.owner].color, 0.5));
        if (o === u) b.setActive(true);
        self.info.add(b);
      });
    }
    // Actions
    var acts = [];
    var city = cityAt(u.x, u.y);
    if (U.settler) {
      acts.push(['Osnuj mjesto', 'B', 'found', canFoundCity(u.x, u.y)]);
      if (city && city.owner === G.human) acts.push(['Useli se', 'J', 'join', city.pop < housingCap(city)]);
    }
    if (U.worker) {
      acts.push(['Radi sam', 'A', 'auto', true]);
      Object.keys(IMPROVEMENTS).forEach(function (k) {
        var key = { road: 'R', farm: 'I', mine: 'M', lumber: 'L', quarry: 'Q', pasture: 'P' }[k];
        if (canBuildImp(u, k)) acts.push([IMPROVEMENTS[k].name, key, 'build:' + k, true]);
      });
    }
    acts.push([isMilitary(u) ? 'Ukopaj' : 'Spavaj', 'F', 'fortify', !u.fort]);
    if (u.fort || u.order || u.auto || u.path) acts.push(['Probudi', 'U', 'wake', true]);
    acts.push(['Preskoči', 'Space', 'skip', true]);
    acts.push(['Idi na', 'G', 'goto', true]);
    acts.push(['Raspusti', 'Del', 'disband', true]);
    var bx = X, by = Y + 66, bw = 86;
    acts.slice(0, 12).forEach(function (a, i) {
      var b = button(self, bx + (i % 6) * (bw + 4), by + Math.floor(i / 6) * 28, bw, 25, a[0], function () { self.map.doOrder(a[2]); }, { size: 11, tip: a[0] + (a[1] ? ' (' + a[1] + ')' : '') });
      b.setEnabled(a[3]);
      self.actions.add(b);
    });
  },

  setHover: function (t, sticky) {
    if (!t) { this.hoverText.setVisible(false); return; }
    var tile = tileAt(t[0], t[1]);
    if (!tile.explored) { this.hoverText.setText('Neistraženo').setVisible(true); return; }
    var y = tileYield(tile, null);
    var parts = [TERRAIN[tile.t].name + '  ' + y.f + '🌾 ' + y.p + '⚒ ' + y.g + '💰'];
    if (tile.res) {
      var R = RESOURCES[tile.res];
      parts.push(R.icon + ' ' + R.name + (R.imp ? ' (treba ' + inText(IMPROVEMENTS[R.imp].name) + ')' : ''));
    }
    if (tile.imp) parts.push(IMPROVEMENTS[tile.imp].name);
    if (tile.road) parts.push('Cesta');
    if (tile.owner >= 0) parts.push('Zemlja ' + folk(G.players[tile.owner]).gen);
    var c = cityAt(t[0], t[1]);
    if (c) parts.push(c.name + ' (' + plural(c.pop, 'stanovnik', 'stanovnika', 'stanovnika') + ')');
    if (tile.visible) {
      var us = unitsAt(t[0], t[1]);
      if (us.length) {
        var top = us[0];
        parts.push(unitLabel(top) + (us.length > 1 ? ' +' + (us.length - 1) : '') + ' (' + top.hp + '/10)');
      }
    }
    this.hoverText.setText(parts.join('  ·  ')).setVisible(true);
  },

  // ------------------------------------------------------------ messages

  addMessage: function (m) {
    var self = this;
    var t = txt(this, 8, 0, m.text, 12, m.color, { backgroundColor: 'rgba(42,24,18,0.8)', padding: { x: 7, y: 2 } });
    t.msg = m;
    if (m.x !== undefined) {
      t.setInteractive({ useHandCursor: true });
      t.on('pointerdown', function () { self.map.centerOn(m.x, m.y, true); });
    }
    this.msgTexts.push(t);
    while (this.msgTexts.length > 7) this.msgTexts.shift().destroy();
    this.layoutMessages();
  },

  pruneMessages: function () {
    var keep = [];
    this.msgTexts.forEach(function (t) { if (t.msg.turn >= G.turn - 1) keep.push(t); else t.destroy(); });
    this.msgTexts = keep;
    this.layoutMessages();
  },

  layoutMessages: function () {
    var y = VIEW_TOP + 6;
    this.msgTexts.forEach(function (t) {
      t.setY(y);
      t.setAlpha(t.msg.turn === G.turn ? 1 : 0.6);
      y += t.height + 2;
    });
  },

  // ------------------------------------------------------------ turn flow

  endTurnPressed: function () {
    if (this.modal || G.over) { if (G.over) this.showGameOver(); return; }
    var p = humanPlayer();
    var noBuild = playerCities(p.id).filter(function (c) { return !c.build; });
    if (noBuild.length && this.promptCity !== G.turn) {
      this.promptCity = G.turn;
      this.openCity(noBuild[0]);
      this.flash(noBuild[0].name + ': odaberi što će se graditi.');
      return;
    }
    var avail = Object.keys(TECHS).some(function (k) { return canResearch(p, k); });
    if (!p.research && avail && this.promptTech !== G.turn) {
      this.promptTech = G.turn;
      this.openTech();
      return;
    }
    var self = this;
    this.endBtn.setLabel('Trenutak...').setEnabled(false);
    this.time.delayedCall(20, function () {
      endTurn();
      self.endBtn.setEnabled(true);
      if (!G.over) saveGame();
      self.map.dirty = true;
      self.map.selectNext();
      self.refresh();
      self.processQueue();
    });
  },

  // Show the next pending popup: events, discoveries, game over.
  processQueue: function () {
    if (!this.ready || this.modal) return;
    if (G.over) { this.showGameOver(); return; }
    if (G.events.length) { this.showEvent(G.events[0]); return; }
    if (this.map.pendingTech) {
      var k = this.map.pendingTech;
      this.map.pendingTech = null;
      this.showDiscovery(k);
    }
  },
});
