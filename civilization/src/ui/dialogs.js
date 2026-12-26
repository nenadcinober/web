// Modal dialogs, mixed into HudScene.

var Dialogs = {

  openModal: function (x, y, w, h, title) {
    this.closeModal(true);
    var self = this;
    var c = this.add.container(0, 0).setDepth(100);
    var blocker = this.add.rectangle(512, 384, 1024, 768, 0x2a1420, 0.5).setInteractive();
    c.add(blocker);
    if (title) { y -= 14; h += 14; } // room for the title over what the page puts below it
    c.add(board(this, x, y, w, h));
    if (title) c.add(serif(this, x + w / 2, y + 15, title, 25).setOrigin(0.5, 0));
    c.closeBtn = button(this, x + w - 52, y + 15, 26, 26, '✕', function () { self.closeModal(); }, { size: 14, bold: true, fill: 0xe2432c, hoverFill: 0xf4603c, color: '#fff6dc' });
    c.add(c.closeBtn);
    this.modal = c;
    this.lists = [];
    this.map.updatePath();
    return c;
  },

  closeModal: function (silent) {
    if (this.confirmBox) { this.confirmBox.destroy(); this.confirmBox = null; }
    if (!this.modal) return;
    this.lists.forEach(function (l) { l.destroy(); });
    this.lists = [];
    this.modal.destroy();
    this.modal = null;
    this.hideTip();
    this.map.dirty = true;
    if (!silent) {
      var self = this;
      this.time.delayedCall(30, function () { self.processQueue(); });
    }
  },

  confirm: function (msg, onYes) {
    var self = this;
    if (this.confirmBox) this.confirmBox.destroy();
    var c = this.add.container(0, 0).setDepth(200);
    c.add(this.add.rectangle(512, 384, 1024, 768, 0x000000, 0.4).setInteractive());
    c.add(board(this, 312, 300, 400, 150, true));
    c.add(txt(this, 512, 340, msg, 15, UI.text, { align: 'center', wordWrap: { width: 360 } }).setOrigin(0.5));
    c.add(button(this, 352, 395, 140, 34, 'Da', function () { c.destroy(); self.confirmBox = null; onYes(); }, { bold: true }));
    c.add(button(this, 532, 395, 140, 34, 'Ne', function () { c.destroy(); self.confirmBox = null; }));
    this.confirmBox = c;
  },

  // ------------------------------------------------------------ city screen

  openCity: function (c, keepScroll) {
    var self = this;
    var prevScroll = keepScroll && this.lists[0] ? this.lists[0].scroll : 0;
    var m = this.openModal(30, 44, 964, 680, null);
    var p = G.players[c.owner];
    var y = refreshCity(c);
    this.map.dirty = true;

    m.add(serif(this, 512, 58, (c.buildings.palace ? '★ ' : '') + c.name, 28).setOrigin(0.5, 0));
    m.add(txt(this, 512, 92, plural(c.pop, 'stanovnik', 'stanovnika', 'stanovnika') + ' · osnovano ' + yearOf(c.founded) + (c.origOwner !== c.owner ? ' · osnovali su ga ' + G.players[c.origOwner].name : ''), 12, UI.dim).setOrigin(0.5, 0));
    var cs = playerCities(p.id);
    var idx = cs.indexOf(c);
    if (cs.length > 1) {
      m.add(button(this, 84, 62, 34, 28, '◀', function () { self.openCity(cs[(idx - 1 + cs.length) % cs.length]); }, { size: 14 }));
      m.add(button(this, 124, 62, 34, 28, '▶', function () { self.openCity(cs[(idx + 1) % cs.length]); }, { size: 14 }));
    }

    // Left: tile map
    var cell = 30, gx = 54, gy = 118;
    if (this.textures.exists('citymap')) this.textures.remove('citymap');
    Brush.sprite(this, 'citymap', 7 * cell, 7 * cell, function (x) { x.scale(cell / TILE, cell / TILE); Land.part(x, c.x - 3, c.y - 3, 7, 7); });
    m.add(this.add.image(gx, gy, 'citymap').setOrigin(0));
    var mg = this.add.graphics();
    m.add(mg);
    m.add(this.add.image(gx + 3.5 * cell, gy + 3.5 * cell - 2, Towns.key(this, c)).setOrigin(0.5, Towns.FOOT / Towns.H).setScale(0.62));
    for (var ox = -3; ox <= 3; ox++) for (var oy = -3; oy <= 3; oy++) (function (o) {
      var x = c.x + o[0], yy = c.y + o[1], t = tileAt(x, yy), sx = gx + (o[0] + 3) * cell, sy = gy + (o[1] + 3) * cell, home = !o[0] && !o[1];
      if (!t || !t.explored || o[0] * o[0] + o[1] * o[1] > 10) { mg.fillStyle(0xf6e6c0, 1).fillRect(sx - 0.5, sy - 0.5, cell + 1, cell + 1); return; }
      var mine = t.city === c.id, works = mine && (home || t.worked === c.id);
      if (!mine) mg.fillStyle(0x3a2a40, 0.55).fillRect(sx, sy, cell, cell);
      else if (!works) mg.fillStyle(0x3a2a40, 0.26).fillRect(sx, sy, cell, cell);
      if (!works) return;
      var ty = home ? centerYield(c) : tileYield(t, c);
      mg.lineStyle(3, UI.ink, 0.8).strokeRect(sx + 1.5, sy + 1.5, cell - 3, cell - 3).lineStyle(1.6, home ? 0xffd23c : 0xffffff, 1).strokeRect(sx + 1.5, sy + 1.5, cell - 3, cell - 3);
      m.add(txt(self, sx + cell / 2, sy + cell - 8, ty.f + '·' + ty.p + '·' + ty.g, 9.5, '#ffffff', { stroke: '#2a1a14', strokeThickness: 3.5, fontStyle: 'bold' }).setOrigin(0.5));
    })([ox, oy]);
    m.add(txt(this, gx, gy + 7 * cell + 4, 'Obrađena polja daju 🌾 ⚒ 💰. Zabavljači: ' + c.specialists, 11, UI.dim));

    // Focus
    m.add(txt(this, gx, 352, 'Na čemu ljudi rade', 13, UI.gold, { fontStyle: 'bold' }));
    Object.keys(FOCUS).forEach(function (f, i) {
      m.add(button(self, gx + i * 54, 372, 51, 24, FOCUS[f].name, function () { c.focus = f; self.openCity(c, true); }, { size: 11 }).setActive(c.focus === f));
    });

    // Stats
    var need = growThreshold(c);
    var growth;
    if (y.surplus > 0) growth = c.pop >= y.housing ? 'puno, treba ' + inText(BUILDINGS[c.buildings.aqueduct ? 'sewer' : 'aqueduct'].name) : 'raste za ' + turnsText(Math.max(1, Math.ceil((need - c.food) / y.surplus)));
    else if (y.surplus < 0) growth = 'GLAD';
    else growth = 'ne raste';
    var lines = [
      ['🌾 Hrana ' + y.food + ' − pojedeno ' + y.foodNeed + ' = ' + (y.surplus >= 0 ? '+' : '') + y.surplus, y.surplus < 0 ? UI.bad : UI.text],
      ['    zaliha ' + c.food + '/' + need + ', ' + growth, UI.dim],
      ['🏠 Kuće ' + c.pop + ' / ' + y.housing, c.pop >= y.housing ? UI.bad : UI.text],
      ['⚒ Proizvodnja ' + y.prod + (y.disorder ? ' (neredi!)' : ''), y.disorder ? UI.bad : UI.text],
      ['💰 Trgovina ' + y.commerce + ' → zlato ' + y.gold + ', znanost ' + y.sci, UI.text],
      ['😊 Sretni ' + y.happy + '   😠 Ljuti ' + y.unhappy + '   → ' + (y.disorder ? 'NEREDI' : y.mood >= 2 ? 'Slavlje' : 'Mir'), y.disorder ? UI.bad : y.mood >= 0 ? UI.good : UI.text],
      ['    mirni ' + y.content + ', raskoš +' + y.lux + (y.empire ? ', veličina zemlje −' + y.empire : '') + (c.specialists ? ', zabava +' + c.specialists : ''), UI.dim],
      ['🛡 Posada: ' + plural(y.garrison, 'jedinica', 'jedinice', 'jedinica') + (c.buildings.walls ? ', zidine' : ''), UI.text],
    ];
    lines.forEach(function (l, i) { m.add(txt(self, gx, 408 + i * 19, l[0], 12, l[1])); });
    var units = unitsAt(c.x, c.y).filter(function (u) { return u.owner === c.owner; });
    m.add(txt(this, gx, 568, 'Jedinice u mjestu (klikni za odabir)', 12, UI.gold, { fontStyle: 'bold' }));
    units.slice(0, 16).forEach(function (u, i) {
      var b = button(self, gx + (i % 8) * 34, 588 + Math.floor(i / 8) * 34, 31, 31, '', function () {
        u.fort = false; u.order = null; u.skip = null;
        self.closeModal();
        self.map.selectUnit(u, true);
      }, { tip: UNITS[u.type].name + ' (' + u.hp + '/10)' + (u.fort ? ', ukopan' : '') });
      b.add(unitImage(self, 15.5, 13, u.type, p.color, 0.52));
      m.add(b);
    });

    // Middle: production
    var px = 336;
    m.add(txt(this, px, 118, 'Gradi se', 13, UI.gold, { fontStyle: 'bold' }));
    var item = c.build, cost = buildCost(c, item);
    var d = buildDef(item);
    var nameLine = item ? buildName(item) : 'Ništa, odaberi dolje!';
    if (item) m.add(buildImage(this, px + 266, 142, item.key || item.type, p.color, 42));
    m.add(txt(this, px, 138, nameLine, 16, item ? UI.text : UI.bad, { fontStyle: 'bold' }));
    if (item && item.type !== 'wealth') {
      m.add(bar(this, px, 162, 300, 12, c.prod / cost, 0xf0a020));
      var left = Math.max(0, cost - c.prod);
      var tl = y.prod > 0 ? turnsText(Math.max(1, Math.ceil(left / y.prod))) : 'nikad';
      var gtxt = d.goods ? '  treba ' + goodsText(d.goods) + (hasGoods(p, d.goods) ? ' ✓' : ' ✗') : '';
      m.add(txt(this, px, 178, c.prod + ' / ' + cost + ' ⚒ · ' + tl + gtxt, 12, d.goods && !hasGoods(p, d.goods) ? UI.bad : UI.dim));
      var bc = buyCost(c);
      if (bc > 0) {
        m.add(button(this, px, 198, 140, 26, 'Kupi za ' + bc + ' 💰', function () {
          if (buyItem(c)) { self.flash('Plaćeno. Gotovo u idućem potezu: ' + buildName(item) + '.'); self.openCity(c, true); }
        }, { size: 12 }).setEnabled(p.gold >= bc));
      }
      if (d.goods && !hasGoods(p, d.goods)) {
        var miss = 0;
        for (var gk in d.goods) miss += Math.max(0, d.goods[gk] - p.goods[gk]) * GOODS[gk].price;
        m.add(button(this, px + 148, 198, 152, 26, 'Nabavi robu ' + miss + ' 💰', function () {
          for (var gk in d.goods) { var n = d.goods[gk] - p.goods[gk]; if (n > 0) tradeGoods(p, gk, n); }
          self.openCity(c, true);
        }, { size: 12 }).setEnabled(p.gold >= miss));
      }
    } else if (item) {
      m.add(txt(this, px, 162, 'Pretvara proizvodnju u zlato (' + Math.floor(y.prod / 2) + ' po potezu).', 12, UI.dim));
    }

    m.add(txt(this, px, 234, 'Promijeni gradnju', 13, UI.gold, { fontStyle: 'bold' }));
    var list = scrollList(this, m, px, 254, 304, 448);
    this.lists.push(list);
    var opts = buildOptions(c);
    var ry = 0, lastType = null;
    opts.forEach(function (it) {
      if (it.type !== lastType) {
        var hdr = { unit: 'Jedinice', building: 'Zgrade', wonder: 'Čuda svijeta', project: 'Projekti', wealth: 'Ostalo' }[it.type];
        list.content.add(txt(self, 2, ry + 3, hdr, 11, UI.dim, { fontStyle: 'bold' }));
        ry += 20; lastType = it.type;
      }
      var dd = buildDef(it), co = buildCost(c, it);
      var turns = it.type === 'wealth' ? '' : y.prod > 0 ? Math.max(1, Math.ceil(Math.max(0, co - c.prod) / y.prod)) + ' pot.' : '∞';
      var okGoods = !dd || hasGoods(p, dd.goods);
      var tip = it.type === 'unit' ? (dd.civilian ? dd.name : 'Napad ' + dd.atk + ', obrana ' + dd.def + ', kretanje ' + dd.moves + (dd.mounted ? ', na konju' : '') + (dd.siege ? ', opsadna' : '') + (dd.antiMounted ? ', +100% protiv konjanika' : ''))
        : it.type === 'wealth' ? 'Pretvori proizvodnju u zlato' : dd.desc;
      var b = list.clip(button(self, 0, ry, 300, 28, '', function () { setBuild(c, it); self.openCity(c, true); }, { size: 12, tip: tip }));
      b.add(buildImage(self, 17, 13, it.key || it.type, p.color, 24));
      b.add(txt(self, 34, 6, buildName(it), 12, okGoods ? UI.text : '#a05a3c'));
      b.add(txt(self, 294, 7, (co ? co + '⚒ ' : '') + (dd && dd.goods ? goodsText(dd.goods) + ' ' : '') + turns, 11, okGoods ? UI.dim : UI.bad).setOrigin(1, 0));
      if (item && it.type === item.type && it.key === item.key) b.setActive(true);
      list.content.add(b);
      ry += 30;
    });
    list.setHeight(ry);
    list.scrollTo(prevScroll);

    // Right: buildings
    var bx = 660;
    m.add(txt(this, bx, 118, 'Zgrade', 13, UI.gold, { fontStyle: 'bold' }));
    var bl = Object.keys(c.buildings).filter(function (b) { return c.buildings[b]; });
    if (!bl.length) m.add(txt(this, bx, 140, 'Još ih nema.', 12, UI.dim));
    bl.forEach(function (b, i) {
      var bd = bdef(b), wonder = !!WONDERS[b];
      var cx = bx + 26 + (i % 6) * 50, cy = 162 + Math.floor(i / 6) * 50; // its square is gold for a wonder
      var tile = self.add.image(cx - 23, cy - 22, buttonFace(self, 46, 46, wonder ? 0xffd65a : 0xdcecc0, true, false)).setOrigin(0);
      var pic = sign(self, cx, cy, b, 38).setInteractive();
      pic.on('pointerover', function () { self.showTip(bd.name + ': ' + bd.desc + (bd.upkeep ? ' Održavanje ' + bd.upkeep + '💰' : '')); });
      pic.on('pointerout', function () { self.hideTip(); });
      m.add([tile, pic]);
    });
    var upk = 0;
    bl.forEach(function (b) { if (BUILDINGS[b]) upk += BUILDINGS[b].upkeep || 0; });
    m.add(txt(this, bx, 142 + Math.max(1, Math.ceil(bl.length / 6)) * 50 + 4, 'Održavanje zgrada: ' + Math.floor(upk * 0.6) + ' 💰 po potezu', 11, UI.dim));

    var ex = 660, ey = 520;
    m.add(txt(this, ex, ey, 'Zalihe robe', 13, UI.gold, { fontStyle: 'bold' }));
    Object.keys(GOODS).forEach(function (gk, i) {
      m.add(txt(self, ex + (i % 2) * 150, ey + 22 + Math.floor(i / 2) * 20, GOODS[gk].icon + ' ' + GOODS[gk].name + ' ' + p.goods[gk] + ' (+' + ((p.goodsIncome || {})[gk] || 0) + ')', 12, UI.text));
    });
    m.add(txt(this, ex, ey + 70, 'Raskoš: ' + (p.luxNames.length ? p.luxNames.map(function (k) { return RESOURCES[k].icon; }).join(' ') : 'nema') + '   Vrste hrane: ' + p.foodTypes, 12, UI.text));
    m.add(txt(this, ex, ey + 92, 'Riznica: ' + p.gold + ' 💰', 12, UI.gold));
    m.add(button(this, ex, ey + 124, 140, 32, 'Zatvori', function () { self.closeModal(); }, { bold: true }));
  },

  // ------------------------------------------------------------ technology

  openTech: function () {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(12, 36, 1000, 700, 'Otkrića');
    var tiers = {};
    Object.keys(TECHS).forEach(function (k) { (tiers[TECHS[k].tier] = tiers[TECHS[k].tier] || []).push(k); });
    var maxTier = Math.max.apply(null, Object.keys(tiers).map(Number));
    var colW = 960 / maxTier, bw = colW - 6, bh = 56, x0 = 34, y0 = 84;
    var pos = {};
    Object.keys(tiers).forEach(function (t) {
      tiers[t].forEach(function (k, i) { pos[k] = { x: x0 + (t - 1) * colW, y: y0 + i * (bh + 9) }; });
    });
    var lines = this.add.graphics();
    m.add(lines);
    Object.keys(TECHS).forEach(function (k) {
      TECHS[k].req.forEach(function (r) {
        lines.lineStyle(2, p.techs[r] ? 0x4a9a38 : 0xc8a878, 0.9);
        var a = pos[r], b = pos[k];
        lines.beginPath();
        lines.moveTo(a.x + bw, a.y + bh / 2);
        lines.lineTo(a.x + bw + 3, a.y + bh / 2);
        lines.lineTo(b.x - 3, b.y + bh / 2);
        lines.lineTo(b.x, b.y + bh / 2);
        lines.strokePath();
      });
    });
    var info = txt(this, 44, 596, '', 13, UI.text, { wordWrap: { width: 940 }, lineSpacing: 4 });
    m.add(info);
    var goalPath = {};
    if (p.techGoal) (function walk(k) { if (p.techs[k] || goalPath[k]) return; goalPath[k] = true; TECHS[k].req.forEach(walk); })(p.techGoal);
    function describe(k) {
      var T = TECHS[k], cost = techCost(p, k), sci = (p.income || {}).sci || 0;
      var st = p.techs[k] ? 'Poznato' : canResearch(p, k) ? 'Dostupno, ' + cost + ' 🔬' + (sci ? ' (oko ' + turnsText(Math.ceil(cost / sci)) + ')' : '') : 'Treba: ' + T.req.map(function (r) { return TECHS[r].name; }).join(', ');
      var un = techUnlocks(k);
      info.setText(T.name + '  —  ' + st + '\nDonosi: ' + (un.length ? un.join(', ') : 'put do kasnijih otkrića') + (canResearch(p, k) || p.techs[k] ? '' : '\nKlikni da ti bude cilj: otkrića do njega nizat će se sama.'));
    }
    Object.keys(TECHS).forEach(function (k) {
      var P = pos[k];
      var known = p.techs[k], avail = canResearch(p, k), cur = p.research === k;
      var fill = known ? 0xa8d888 : cur ? 0xffc83c : avail ? 0x9cd0f4 : goalPath[k] ? 0xd8b8ec : 0xe6d6b4;
      var b = button(self, P.x, P.y, bw, bh, '', function () {
        if (known) return;
        if (avail) { p.research = k; p.techGoal = null; }
        else { p.techGoal = k; p.research = nextTowardGoal(p); }
        self.map.dirty = true;
        self.openTech();
      }, { fill: fill, hoverFill: known ? fill : 0xffe4ae });
      var pic = Icons.ofTech(k);
      b.add(buildImage(self, bw / 2, 17, pic, p.color, 29).setAlpha(known || cur || avail ? 1 : 0.6));
      var tn = txt(self, bw / 2, 43, TECHS[k].name, 10, UI.text, { align: 'center', lineSpacing: -4, wordWrap: { width: bw } }).setOrigin(0.5);
      if (tn.width > bw - 5) tn.setScale((bw - 5) / tn.width);
      b.add(tn);
      b.zone.on('pointerover', function () { describe(k); });
      m.add(b);
    });
    var sci = (p.income || {}).sci || 0;
    if (p.research) {
      describe(p.research);
      var c2 = techCost(p, p.research);
      m.add(txt(this, 44, 566, 'Istražuje se: ' + TECHS[p.research].name + ', ' + p.sci + ' / ' + c2 + ' (' + sci + ' po potezu)', 13, UI.gold, { fontStyle: 'bold' }));
      m.add(bar(this, 560, 569, 300, 13, p.sci / c2, 0x4aa0e0));
    } else {
      m.add(txt(this, 44, 566, 'Odaberi jedno od plavih otkrića (znanost ' + sci + ' po potezu, zaliha ' + p.sci + ').', 13, UI.bad, { fontStyle: 'bold' }));
    }
    m.add(txt(this, 850, 700, 'Poznato ' + p.numTechs + ' / ' + Object.keys(TECHS).length, 12, UI.dim));
  },

  showDiscovery: function (k) {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(262, 200, 500, 320, 'Novo otkriće!');
    var pic = Icons.ofTech(k);
    m.add(buildImage(this, 512, 280, pic, p.color, 74));
    m.add(txt(this, 512, 322, 'Tvoji su učenjaci otkrili\n' + TECHS[k].name, 18, UI.text, { align: 'center', fontStyle: 'bold' }).setOrigin(0.5, 0));
    var un = techUnlocks(k);
    m.add(txt(this, 512, 376, un.length ? 'Donosi: ' + un.join(', ') : 'Korak smo bliže novim čudima.', 13, UI.dim, { align: 'center', wordWrap: { width: 440 } }).setOrigin(0.5, 0));
    if (!p.research) m.add(button(this, 392, 456, 240, 34, 'Odaberi iduće otkriće', function () { self.openTech(); }, { bold: true }));
    else m.add(button(this, 392, 456, 240, 34, 'Dalje (' + TECHS[p.research].name + ')', function () { self.closeModal(); }, { bold: true }));
  },

  // ------------------------------------------------------------ edicts & factions

  openPolicies: function () {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(40, 44, 944, 680, 'Ukazi i staleži');
    m.add(txt(this, 64, 90, 'Porez', 15, UI.gold, { fontStyle: 'bold' }));
    Object.keys(TAX_RATES).forEach(function (k, i) {
      var r = TAX_RATES[k];
      m.add(button(self, 64 + i * 130, 112, 122, 30, r.name + ' (' + Math.round(r.gold * 100) + '% zlata)', function () { p.tax = k; self.refreshAll(); self.openPolicies(); }, { size: 12 }).setActive(p.tax === k));
    });
    m.add(txt(this, 64, 148, 'Ostatak trgovine ide u znanost. Niski porezi vesele trgovce i seljake.', 11, UI.dim));
    m.add(txt(this, 64, 176, 'Ukazi', 15, UI.gold, { fontStyle: 'bold' }));
    var ey = 200;
    Object.keys(EDICTS).forEach(function (k) {
      var E = EDICTS[k], unlocked = hasTech(p, E.tech), on = !!p.edicts[k];
      var b = button(self, 64, ey, 56, 40, on ? 'DA' : 'NE', function () { p.edicts[k] = !on; self.refreshAll(); self.openPolicies(); }, { bold: true, fill: on ? 0x84cc60 : 0xf0d49a });
      b.setEnabled(unlocked);
      m.add(b);
      var cost = (E.cost || 0) ? E.cost + '💰 po potezu' : E.costPerCity ? E.costPerCity + '💰 po mjestu i potezu' : 'besplatno';
      var fx = Object.keys(E.fx).map(function (f) { return (E.fx[f] > 0 ? '+' : '') + E.fx[f] + ' ' + FACTIONS[f].name; }).join(', ');
      m.add(txt(self, 128, ey + 1, E.name + (unlocked ? '' : '  (treba ' + TECHS[E.tech].name + ')') + '  ·  ' + cost, 13, unlocked ? UI.text : UI.dim, { fontStyle: 'bold' }));
      m.add(txt(self, 128, ey + 20, E.desc + '  ' + fx, 11, UI.dim, { wordWrap: { width: 380 } }));
      ey += 48;
    });

    var fx0 = 540;
    var targets = factionTargets(p);
    m.add(txt(this, fx0, 90, 'Staleži', 15, UI.gold, { fontStyle: 'bold' }));
    var fy = 116;
    Object.keys(FACTIONS).forEach(function (f) {
      var v = p.factions[f], tg = targets[f];
      m.add(txt(self, fx0, fy, FACTIONS[f].icon + ' ' + FACTIONS[f].name, 14, UI.text, { fontStyle: 'bold' }));
      m.add(bar(self, fx0 + 130, fy + 3, 200, 14, v / 100, v < 35 ? 0xd04030 : v >= 65 ? 0x50b040 : 0xd0a030));
      m.add(txt(self, fx0 + 340, fy + 1, Math.round(v) + '% → ' + Math.round(tg.v) + '%', 12, UI.text));
      m.add(txt(self, fx0 + 10, fy + 22, tg.why.slice(0, 6).join(', ') || 'ravnodušni', 11, UI.dim, { wordWrap: { width: 400 } }));
      fy += 78;
    });
    var a = p.approval;
    var eff = a >= 85 ? '+2 sreće u svakom mjestu' : a >= 70 ? '+1 sreće u svakom mjestu' : a < 20 ? '−2 sreće u svakom mjestu, pobuna je blizu!' : a < 25 ? '−1 sreće u svakom mjestu, prijeti pobuna!' : a < 35 ? '−1 sreće u svakom mjestu' : 'nema ga';
    m.add(txt(this, fx0, fy + 4, 'Zadovoljstvo vlašću: ' + Math.round(a) + '%', 17, a < 35 ? UI.bad : a >= 70 ? UI.good : UI.gold, { fontStyle: 'bold' }));
    m.add(txt(this, fx0, fy + 30, 'Učinak: ' + eff, 13, UI.text));
    m.add(txt(this, fx0, fy + 54, 'Zadovoljstvo se svaki potez za četvrtinu približi cilju. Ispod 25% kraj tvojih se mjesta mogu pojaviti naoružani pobunjenici.', 11, UI.dim, { wordWrap: { width: 400 } }));
    m.add(txt(this, fx0, fy + 92, 'Trošak ukaza: ' + edictCost(p) + ' 💰 po potezu', 12, UI.text));
  },

  refreshAll: function () {
    playerCities(G.human).forEach(refreshCity);
    this.map.dirty = true;
  },

  // ------------------------------------------------------------ diplomacy

  openDiplomacy: function () {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(70, 70, 884, 620, 'Susjedi');
    var mine = militaryStrength(p.id);
    m.add(txt(this, 100, 112, 'Selo', 12, UI.dim));
    m.add(txt(this, 420, 112, 'Odnos', 12, UI.dim));
    m.add(txt(this, 510, 112, 'Vojska', 12, UI.dim));
    m.add(txt(this, 600, 112, 'Mjesta · Bodovi', 12, UI.dim));
    var y = 136;
    G.players.forEach(function (o) {
      if (o.id === p.id || o.barbarian) return;
      var met = G.diplo[p.id][o.id].met;
      var g = self.add.graphics();
      g.lineStyle(1, 0xd8bc88, 1).lineBetween(100, y + 45, 924, y + 45);
      m.add(g);
      if (met) m.add(self.add.image(112, y + 18, People.portrait(self, o.civ, o.color)).setScale(0.7).setAlpha(o.alive ? 1 : 0.4));
      else m.add(txt(self, 112, y + 18, '?', 24, UI.dim, { fontFamily: UI.serif }).setOrigin(0.5));
      if (!met) {
        m.add(txt(self, 142, y + 8, 'Nepoznato selo', 14, UI.dim));
        y += 52;
        return;
      }
      m.add(txt(self, 142, y, o.name + (o.alive ? '' : ' (uništeni)'), 15, UI.text, { fontStyle: 'bold' }));
      m.add(txt(self, 142, y + 19, o.leader + ' · ' + (o.aggression > 1.15 ? 'ratobornost velika' : o.aggression < 0.85 ? 'ratobornost mala' : 'ratobornost umjerena'), 11, UI.dim));
      if (o.alive) {
        var war = G.diplo[p.id][o.id].war;
        m.add(txt(self, 420, y + 8, war ? 'RAT' : 'Mir', 14, war ? UI.bad : UI.good, { fontStyle: 'bold' }));
        var theirs = militaryStrength(o.id), r = theirs / Math.max(1, mine);
        m.add(txt(self, 510, y + 8, r > 1.3 ? 'Jača' : r < 0.77 ? 'Slabija' : 'Slična', 13, r > 1.3 ? UI.bad : r < 0.77 ? UI.good : UI.text));
        m.add(txt(self, 600, y + 8, playerCities(o.id).length + ' · ' + score(o), 13, UI.text));
        if (war) {
          var waited = G.turn - (p['peaceAsk' + o.id] || -99);
          m.add(button(self, 720, y + 4, 200, 30, 'Ponudi mir', function () {
            p['peaceAsk' + o.id] = G.turn;
            if (aiAcceptsPeace(o.id, p.id)) { makePeace(p.id, o.id); self.flash(o.leader + ' prihvaća mir.'); }
            else self.flash(o.leader + ': "' + pickRandom(['Nikad! Naša se vojska tek zagrijava.', 'Mir će biti kad uzmemo što je naše.', 'Još ne. Pitaj kasnije.']) + '"');
            self.openDiplomacy();
          }, { size: 12 }).setEnabled(waited >= 5));
        } else {
          m.add(button(self, 720, y + 4, 200, 30, 'Objavi rat', function () {
            self.confirm('Objaviti rat? Protivnik: ' + o.name + '.', function () { declareWar(p.id, o.id); self.openDiplomacy(); });
          }, { size: 12 }));
        }
      }
      y += 52;
    });
    m.add(txt(this, 100, 640, 'Tvoji bodovi: ' + score(p) + '   ·   Snaga tvoje vojske: ' + Math.round(mine) + '   ·   Igra završava nakon ' + (G.settings.maxTurns || MAX_TURNS) + '. poteza (' + yearOf((G.settings.maxTurns || MAX_TURNS)) + ')', 12, UI.dim));
  },

  // ------------------------------------------------------------ city list

  openCities: function () {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(60, 60, 904, 640, 'Mjesta');
    var cols = [['Mjesto', 84], ['Ljudi', 270], ['Hrana', 320], ['Rad', 375], ['Zlato', 425], ['Znan.', 475], ['Volja', 520], ['Gradi se', 580]];
    cols.forEach(function (c) { m.add(txt(self, c[1], 104, c[0], 12, UI.dim)); });
    var list = scrollList(this, m, 80, 126, 864, 540);
    this.lists.push(list);
    var cs = playerCities(p.id), y = 0;
    if (!cs.length) list.content.add(txt(this, 4, 4, 'Nemaš nijedno mjesto.', 13, UI.dim));
    cs.forEach(function (c) {
      var yy = c.yields || refreshCity(c);
      var b = list.clip(button(self, 0, y, 860, 26, '', function () { self.openCity(c); }, { size: 12 }));
      var turns = '';
      if (c.build && c.build.type !== 'wealth' && yy.prod > 0) turns = ' (' + Math.max(1, Math.ceil((buildCost(c, c.build) - c.prod) / yy.prod)) + ')';
      var vals = [(c.buildings.palace ? '★ ' : '') + c.name, c.pop + '/' + yy.housing, (yy.surplus >= 0 ? '+' : '') + yy.surplus, yy.prod, yy.gold, yy.sci, yy.disorder ? '😠' : yy.mood >= 2 ? '😄' : '🙂', buildName(c.build) + turns];
      vals.forEach(function (v, i) { b.add(txt(self, cols[i][1] - 80, 5, String(v), 12, i === 7 && !c.build ? UI.bad : UI.text)); });
      list.content.add(b);
      y += 29;
    });
    list.setHeight(y);
  },

  // ------------------------------------------------------------ market

  openMarket: function () {
    var self = this;
    var p = humanPlayer();
    var m = this.openModal(212, 160, 600, 420, 'Trgovina robom');
    m.add(txt(this, 512, 200, 'Nabavi robu za zgrade i jedinice ili prodaj višak. Riznica: ' + p.gold + ' 💰', 12, UI.dim, { align: 'center', wordWrap: { width: 540 } }).setOrigin(0.5, 0));
    var y = 248;
    Object.keys(GOODS).forEach(function (g) {
      var G0 = GOODS[g];
      m.add(txt(self, 240, y + 6, G0.icon + ' ' + G0.name, 15, UI.text, { fontStyle: 'bold' }));
      m.add(txt(self, 360, y + 7, p.goods[g] + '  (+' + ((p.goodsIncome || {})[g] || 0) + ' po potezu)', 13, UI.text));
      m.add(button(self, 500, y, 130, 30, 'Kupi 10 (' + G0.price * 10 + '💰)', function () { tradeGoods(p, g, 10); self.openMarket(); }, { size: 12 }).setEnabled(p.gold >= G0.price * 10));
      m.add(button(self, 640, y, 140, 30, 'Prodaj 10 (+' + Math.floor(G0.price / 2) * 10 + '💰)', function () { tradeGoods(p, g, -10); self.openMarket(); }, { size: 12 }).setEnabled(p.goods[g] >= 10));
      y += 48;
    });
    m.add(txt(this, 240, y + 10, 'Drvo daju sječe (i svako mjesto), a kamen kamenolomi. Željezo daju rudnici na brijegu i na\nnalazištima željeza, kovačnice i tvornice, a konje pašnjaci na poljima s konjima.', 11, UI.dim, { lineSpacing: 4 }));
  },

  // ------------------------------------------------------------ help & menu

  openHelp: function () {
    var m = this.openModal(70, 40, 884, 690, 'Kako se igra');
    var s = [
      'POBJEDA  Budi posljednje selo na karti (osvoji ili razori sva suparnička mjesta), dovrši Svemirski brod (treba',
      'Let u svemir) ili imaj najviše bodova nakon ' + (G.settings.maxTurns || MAX_TURNS) + '. poteza. Tko ostane bez mjesta i naseljenika, ispada.',
      '',
      'JEDINICE  Klikni jedinicu da je odabereš, pa polje na koje ide (lijevom ili desnom tipkom). Duži put prelazi sama',
      'kroz više poteza. Ulazak na polje s neprijateljem je napad, a crveni krug pokazuje izglede. Jedinice se liječe dok',
      'miruju, najbrže u mjestu. Ukopavanje (F) daje +50% obrane, brijeg +50%, šuma +25%, stijene +100%, zidine +100%.',
      'Kopljanik i helebardnik imaju +100% protiv konjanika. Opsadne jedinice ne mare za zidine, ali ne osvajaju mjesta.',
      '',
      'NASELJENICI I RADNICI  Naseljenik osniva mjesto (B) barem 3 polja od drugih mjesta. Radnik uređuje njive (I),',
      'rudnike (M), sječe (L), kamenolome (Q), pašnjake (P) i ceste (R), a može raditi i sam (A).',
      'Nalazište (raskoš, hrana, željezo, konji...) vrijedi tek kad je uređeno i unutar tvojih granica.',
      '',
      'MJESTA  Klikni mjesto da njime upravljaš. Svaki stanovnik obrađuje jedno polje, a polje samog mjesta je besplatno.',
      'Od viška hrane mjesto raste, dok ima kuća (8, Vodovod +8, Kanalizacija +10). Svaki stanovnik iznad broja mirnih je',
      'ljut. Sreću donose kapelice, tržnice, sajmišta, crkve, raskoš, raznolika hrana, čuda i ukazi. Ako je ljutih više',
      'nego sretnih, dio ljudi ostavlja polja i postaje zabavljačima.',
      '',
      'ROBA  Zgrade i bolje jedinice traže i drvo, kamen, željezo ili konje iz zaliha. Gradi sječe, kamenolome, rudnike i',
      'pašnjake ili trguj (K). Trgovina se dijeli na zlato i znanost prema porezu.',
      '',
      'UKAZI I STALEŽI (E)  Vojska, svećenstvo, trgovci i seljaci sude o tvojoj vlasti. Na njihovo zadovoljstvo djeluju',
      'ukazi, porezi, zgrade, ratovi i događaji. Veliko zadovoljstvo donosi sreću, a vrlo malo pobunu.',
      'Ponekad ćeš morati odlučiti što dalje. Suparnici mogu objaviti rat, tražiti danak ili ponuditi mir (D).',
      '',
      'TIPKE  Strelice pomiču · kotačić približava · W iduća jedinica · Razmak preskoči · G idi na · U probudi · X na sredinu',
      'Enter kraj poteza · T otkrića · E ukazi · D susjedi · C mjesta · K roba · H pomoć · Esc izbornik · Num 1-9 korak',
    ];
    var t = txt(this, 104, 88, s.join('\n'), 12, UI.text, { lineSpacing: 3 });
    if (t.width > 816) t.setScale(816 / t.width);
    m.add(t);
  },

  openMenu: function () {
    var self = this;
    var m = this.openModal(362, 210, 300, 350, 'Izbornik');
    var items = [
      ['Nastavi', function () { self.closeModal(); }],
      ['Spremi igru', function () { self.closeModal(); self.flash(saveGame() ? 'Igra je spremljena.' : 'Igra se ne može spremiti.'); }],
      ['Učitaj igru', function () {
        self.confirm('Učitati zadnju spremljenu igru? Ono što nije spremljeno propada.', function () { if (loadGame()) self.restartScenes(); });
      }],
      ['Kako se igra', function () { self.openHelp(); }],
      ['Na početni zaslon', function () {
        self.confirm('Izaći na početni zaslon? (Igra se sama sprema svaki potez.)', function () { self.toMenu(); });
      }],
    ];
    items.forEach(function (it, i) { m.add(button(self, 412, 262 + i * 52, 200, 40, it[0], it[1], { size: 14, bold: true })); });
  },

  restartScenes: function () {
    var sm = this.scene;
    sm.stop('Map');
    sm.start('Map');
  },

  toMenu: function () {
    Hooks = {};
    this.scene.stop('Map');
    this.scene.start('Menu');
  },

  // ------------------------------------------------------------ events & game over

  showEvent: function (evt) {
    var self = this;
    var E = EVENTS[evt.key];
    var opts = eventOptions(evt);
    var from = evt.params.civ !== undefined ? evt.params.civ : evt.params.from; // whoever writes is shown
    var h = (from !== undefined ? 270 : 210) + opts.length * 44;
    var m = this.openModal(232, 384 - h / 2, 560, h, E.title(evt.params));
    var ty = 384 - h / 2 + 58;
    if (from !== undefined) {
      var who = G.players[from];
      m.add(this.add.image(512, ty + 38, People.portrait(this, who.civ, who.color)).setScale(1.3));
      ty += 86;
    }
    m.add(txt(this, 512, ty, E.text(evt.params), 14, UI.text, { align: 'center', wordWrap: { width: 500 }, lineSpacing: 4 }).setOrigin(0.5, 0));
    var by = 384 + h / 2 - 24 - opts.length * 44;
    opts.forEach(function (o, i) {
      m.add(button(self, 312, by + i * 44, 400, 36, o.label, function () {
        resolveEvent(evt, i);
        self.refreshAll();
        self.closeModal();
      }, { size: 13, bold: true }).setEnabled(o.enabled));
    });
    // The close button would leave the event unresolved; hide it.
    m.closeBtn.setVisible(false);
  },

  showGameOver: function () {
    var self = this;
    if (this.modal && this.modal.isGameOver) return;
    var o = G.over, p = humanPlayer();
    var won = o.winner === G.human && o.type !== 'defeat';
    var m = this.openModal(162, 110, 700, 540, won ? 'Pobjeda!' : 'Kraj igre');
    m.isGameOver = true;
    var w = o.winner >= 0 ? G.players[o.winner] : null;
    var how = {
      conquest: (w ? w.name + ' su osvojili cijelu Podravinu.' : ''),
      science: (w ? w.name + ' su poslali Svemirski brod na Alfu Centauri!' : ''),
      score: (w ? 'Vrijeme je isteklo. ' + w.name + ' se pamte kao najveći u Podravini.' : ''),
      defeat: 'Tvoj narod nestao je s karte.' + (w ? ' Podravinu sada vode ' + w.name + '.' : ''),
    }[o.type];
    m.add(txt(this, 512, 170, how, 17, won ? UI.good : UI.text, { align: 'center', wordWrap: { width: 620 }, fontStyle: 'bold' }).setOrigin(0.5, 0));
    m.add(txt(this, 512, 230, (won ? 'Svaka čast, ' + p.leader + '!' : 'Više sreće drugi put, ' + p.leader + '.') + '  ·  Potez ' + o.turn + ' (' + yearOf(o.turn) + ')', 13, UI.dim).setOrigin(0.5, 0));
    var rows = G.players.filter(function (x) { return !x.barbarian; }).sort(function (a, b) { return score(b) - score(a); });
    var y = 270;
    m.add(txt(this, 230, y, 'Selo', 12, UI.dim));
    m.add(txt(this, 520, y, 'Mjesta', 12, UI.dim));
    m.add(txt(this, 600, y, 'Otkrića', 12, UI.dim));
    m.add(txt(this, 680, y, 'Bodovi', 12, UI.dim));
    rows.forEach(function (r, i) {
      var yy = y + 24 + i * 24;
      m.add(self.add.image(212, yy + 9, People.portrait(self, r.civ, r.color)).setScale(0.38));
      m.add(txt(self, 230, yy, r.name + (r.alive ? '' : ' (uništeni)') + (r.id === G.human ? '  ← ti' : ''), 13, r.id === o.winner ? UI.gold : UI.text, { fontStyle: r.id === G.human ? 'bold' : 'normal' }));
      m.add(txt(self, 520, yy, String(playerCities(r.id).length), 13, UI.text));
      m.add(txt(self, 600, yy, String(r.numTechs), 13, UI.text));
      m.add(txt(self, 680, yy, String(score(r)), 13, UI.text));
    });
    m.add(button(this, 312, 590, 190, 40, 'Nova igra', function () { try { localStorage.removeItem('civ_save'); } catch (e) { /* ignore */ } self.toMenu(); }, { bold: true, size: 15 }));
    m.add(button(this, 522, 590, 190, 40, 'Pogledaj kartu', function () { self.closeModal(true); }, { size: 15 }));
  },
};

Object.keys(Dialogs).forEach(function (k) { HudScene.prototype[k] = Dialogs[k]; });
