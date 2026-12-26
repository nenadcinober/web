// Start screen: choose map size, number of rivals, difficulty and the village to lead.

var MenuScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function MenuScene() { Phaser.Scene.call(this, { key: 'Menu' }); },

  create: function () {
    var self = this;
    sharp(this);
    this.opts = { size: 'medium', numAI: MAP_SIZES.medium.ai, difficulty: 'normal', civ: 0 };
    try {
      var saved = JSON.parse(localStorage.getItem('civ_menu') || 'null');
      if (saved && MAP_SIZES[saved.size] && DIFFICULTIES[saved.difficulty] && CIVS[saved.civ]) this.opts = saved;
    } catch (e) { /* first visit */ }
    this.drawBackground();

    board(this, 82, 118, 860, 512);
    var x0 = 114;

    txt(this, x0, 144, 'Karta', 15, UI.gold, { fontStyle: 'bold' });
    this.sizeBtns = {};
    Object.keys(MAP_SIZES).forEach(function (k, i) {
      var s = MAP_SIZES[k];
      self.sizeBtns[k] = button(self, x0 + 110 + i * 158, 138, 150, 32, s.name + '  (' + s.w + '×' + s.h + ')', function () {
        self.opts.size = k;
        self.opts.numAI = Math.min(self.opts.numAI, self.maxAI());
        if (self.opts.numAI < 1) self.opts.numAI = s.ai;
        self.refresh();
      });
    });

    txt(this, x0, 186, 'Suparnici', 15, UI.gold, { fontStyle: 'bold' });
    this.aiBtns = [];
    for (var n = 1; n <= 9; n++) {
      (function (n) {
        self.aiBtns.push(button(self, x0 + 110 + (n - 1) * 50, 180, 42, 32, String(n), function () { self.opts.numAI = n; self.refresh(); }, { size: 15, bold: true }));
      })(n);
    }
    this.aiHint = txt(this, x0 + 570, 188, '', 12, UI.dim);

    txt(this, x0, 228, 'Težina', 15, UI.gold, { fontStyle: 'bold' });
    this.diffBtns = {};
    Object.keys(DIFFICULTIES).forEach(function (k, i) {
      self.diffBtns[k] = button(self, x0 + 110 + i * 158, 222, 150, 32, DIFFICULTIES[k].name, function () { self.opts.difficulty = k; self.refresh(); });
    });
    this.diffHint = txt(this, x0 + 110, 258, '', 12, UI.dim);

    txt(this, x0, 282, 'Tvoje selo', 15, UI.gold, { fontStyle: 'bold' });
    this.civBtns = [];
    CIVS.forEach(function (c, i) {
      var b = button(self, x0 + (i % 5) * 160, 304 + Math.floor(i / 5) * 92, 154, 84, '', function () { self.opts.civ = i; self.refresh(); }, { fill: 0xfbe8bc });
      b.add(self.add.image(40, 42, People.portrait(self, i, c.color)).setScale(1.14));
      var nt = serif(self, 78, 14, c.cities[0], 14, UI.text);
      b.add(nt.setScale(Math.min(1, 70 / nt.width)));
      b.add(txt(self, 78, 36, c.leader.replace(' ', '\n'), 12, UI.dim, { lineSpacing: -2 }));
      self.civBtns.push(b);
    });

    this.startBtn = button(this, 300, 498, 206, 46, 'Nova igra', function () { self.start(); }, { size: 19, title: true, fill: 0xe2432c, hoverFill: 0xf4603c, color: '#fff6dc' });
    this.contBtn = button(this, 518, 498, 206, 46, 'Nastavi igru', function () { self.continueGame(); }, { size: 19, title: true, fill: 0x5aa844, hoverFill: 0x74c058, color: '#fff6dc' });
    this.contBtn.setEnabled(hasSave());

    txt(this, 512, 554, [
      'Pobjeđuje posljednje selo na karti, prvo koje dovrši Svemirski brod ili ono s najviše bodova nakon ' + MAX_TURNS + ' poteza.',
      'Klikni jedinicu, zatim polje na koje treba otići. Povuci za razgledavanje, kotačićem približi ili udalji, H je za pomoć.',
    ].join('\n'), 12, UI.text, { lineSpacing: 4, align: 'center' }).setOrigin(0.5, 0);
    this.loading = serif(this, 512, 604, '', 15).setOrigin(0.5, 0.5);
    this.input.keyboard.on('keydown-ENTER', function () { self.start(); });
    this.refresh();
  },

  maxAI: function () { return { small: 4, medium: 6, large: 8, huge: 9 }[this.opts.size]; },

  // A morning in Podravina, with a village and some of the troops below the board.
  drawBackground: function () {
    var B = Brush, M = Motifs;
    Brush.sprite(this, 'title', 1024, 768, function (x) {
      var R = B.rng(11), i;
      x.fillStyle = B.grad(x, 0, 0, 0, 560, '#4aa4e4', '#8ccaf0', '#fdf0cc'); x.fillRect(0, 0, 1024, 768);
      for (i = 0; i < 90; i++) { var a = R() * 1024, b = R() * 380; B.curve(x, 'M' + a + ' ' + b + 'q60 ' + (R() * 6 - 3) + ' 130 0', 1.4, 'rgba(255,255,255,0.12)'); }
      // the sun, asleep like on the other title pages
      B.glow(x, 930, 72, 130, 'rgba(255,240,160,0.8)', 'rgba(255,240,160,0)');
      for (i = 0; i < 18; i++) { var t = i / 18 * B.TAU; B.leaf(x, 930 + Math.cos(t) * 38, 72 + Math.sin(t) * 38, i % 2 ? 20 : 28, 7, t, i % 2 ? '#f2882c' : '#fbbc34', 1.4); }
      B.solid(x, B.ovalPath(930, 72, 40, 40), '#ffd44a', 2.2, 5, 0.2, 0.4); B.curve(x, 'M910 66q7 7 14 0M936 66q7 7 14 0M916 84q14 12 28 0', 2.4, B.INK); [908, 952].forEach(function (q) { B.glow(x, q, 80, 10, 'rgba(236,80,60,0.6)', 'rgba(236,80,60,0)'); });
      [[96, 58, 1], [250, 24, 0.6], [780, 42, 0.7]].forEach(function (c) { x.save(); x.translate(c[0], c[1]); x.scale(c[2], c[2]); B.solid(x, B.P('M-62 18Q-78 -2 -50 -8Q-44 -30 -18 -22Q0 -42 22 -24Q48 -32 52 -8Q78 -2 60 18Z'), '#fffdf8', 2, 6, 0.14, 0); x.restore(); });
      // Bilogora parcelled out behind the village
      B.solid(x, B.P('M-10 560Q160 470 380 520Q640 450 1034 540V780H-10Z'), '#9ab8dc', 1.6, 4);
      B.solid(x, B.P('M-10 620Q200 560 480 616Q760 548 1034 610V780H-10Z'), '#8cc452', 2, 5);
      x.save(); x.clip(B.P('M-10 620Q200 560 480 616Q760 548 1034 610V780H-10Z'));
      for (i = 0; i < 26; i++) { var u = i * 42 - 20, col = ['#d8c860', '#6fae48', '#b8d868', '#e0b050', '#7cbc50'][i % 5]; B.paint(x, B.P('M' + (u * 0.86 + 70) + ' 540L' + (u - 30) + ' 700H' + (u + 12) + 'L' + (u * 0.86 + 106) + ' 540Z'), col, 1, 'rgba(50,60,20,0.5)'); }
      x.restore();
      B.solid(x, B.P('M-10 664Q260 636 512 660Q780 636 1034 662V780H-10Z'), '#74b848', 2.2, 5);
      for (i = 0; i < 900; i++) { var ga = R() * 1024, gb = 668 + R() * 100; B.curve(x, 'M' + ga + ' ' + gb + 'q1 -4 ' + (R() * 6 - 3) + ' -8', 1.1, i % 3 ? 'rgba(40,110,40,0.5)' : 'rgba(210,240,120,0.7)'); }
      M.church(x, 14, 690, 0.52, R); M.house(x, 150, 694, 0.5, R, { stork: true }); M.house(x, 770, 694, 0.52, R, { wall: '#fbe4b8', plinth: '#c8604a' }); M.haystack(x, 930, 700, 0.52); M.fruitTree(x, 990, 712, 60, R); M.fruitTree(x, 296, 700, 44, R);
      x.save(); x.translate(610, 664); x.scale(0.8, 0.8); M.wattle(x, 180); x.restore();
      [[650, 706, 58], [676, 710, 70], [702, 706, 54]].forEach(function (s) { x.save(); x.translate(s[0], s[1]); M.sunflower(x, s[2]); x.restore(); });
      for (i = 0; i < 130; i++) B.flower(x, R() * 1024, 706 + R() * 58, 3 + R() * 2.4, B.pick(R, ['#fffaf0', '#e8412e', '#f6d23c', '#5a8ae0', '#f2a0c0']));
      // some of those who will march
      [['settler', 0], ['scout', 2], ['knight', 3], ['musketman', 1], ['tank', 6], ['pikeman', 4]].forEach(function (q, n) { x.save(); x.translate(376 + n * 84 - (n > 3 ? -90 : 0), 752); x.scale(1.5, 1.5); B.oval(x, 1, 0, 17, 4, 'rgba(30,50,30,0.35)', 0); People.unit(x, q[0], People.css(CIVS[q[1]].color), People.POSES.idle); x.restore(); });
      // the name of the game on a ribbon, every letter with its flowers
      x.font = '400 78px "Titan One"'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      var name = 'CIVILIZACIJA', cols = ['#e8362a', '#f2a824', '#3aa04a', '#3468cc'], w = x.measureText(name).width + 12 * 3, px = 512 - w / 2;
      for (i = 0; i < name.length; i++) {
        var lw = x.measureText(name[i]).width; x.save(); x.translate(px + lw / 2, 76 + (i % 2 ? 4 : -2)); x.rotate((i % 2 ? 1 : -1) * 0.035);
        x.lineJoin = 'round'; for (var d = 7; d > 0; d--) { x.lineWidth = 9; x.strokeStyle = B.INK; x.strokeText(name[i], -lw / 2, d); }
        x.lineWidth = 9; x.strokeText(name[i], -lw / 2, 0); x.lineWidth = 4; x.strokeStyle = '#fff2cc'; x.strokeText(name[i], -lw / 2, 0);
        x.fillStyle = B.grad(x, 0, -56, 0, 4, B.shade(cols[i % 4], 1.35), cols[i % 4], B.shade(cols[i % 4], 0.8)); x.fillText(name[i], -lw / 2, 0);
        if (name[i] !== 'I') B.flower(x, name[i] === 'L' ? 6 : -lw * 0.24, name[i] === 'L' ? -8 : -10, 6, '#fffaf0'); else B.flower(x, 0, -28, 6, '#fffaf0');
        x.restore(); px += lw + 3;
      }
    });
    this.add.image(0, 0, 'title').setOrigin(0);
    serif(this, 512, 104, 'Uspon Podravine', 21, '#fff6dc', { stroke: '#2a1a14', strokeThickness: 5 }).setOrigin(0.5);
  },

  refresh: function () {
    var o = this.opts, self = this;
    Object.keys(this.sizeBtns).forEach(function (k) { self.sizeBtns[k].setActive(o.size === k); });
    var max = this.maxAI();
    this.aiBtns.forEach(function (b, i) { b.setEnabled(i + 1 <= max); b.setActive(o.numAI === i + 1); });
    this.aiHint.setText('Najviše ' + max + ' na ovoj karti');
    Object.keys(this.diffBtns).forEach(function (k) { self.diffBtns[k].setActive(o.difficulty === k); });
    var d = DIFFICULTIES[o.difficulty];
    this.diffHint.setText(('Suparnici proizvode ×' + d.ai + ' i ratoborni su ×' + d.aggression).replace(/\./g, ',') + '. Mirnih stanovnika u svakom tvom mjestu: ' + d.content + '.');
    this.civBtns.forEach(function (b, i) { b.setActive(o.civ === i); });
    try { localStorage.setItem('civ_menu', JSON.stringify(o)); } catch (e) { /* private mode */ }
  },

  start: function () {
    var self = this;
    this.loading.setText('Slikam Podravinu...');
    this.time.delayedCall(30, function () {
      newGame({ size: self.opts.size, numAI: self.opts.numAI, difficulty: self.opts.difficulty, civ: self.opts.civ });
      self.scene.start('Map');
    });
  },

  continueGame: function () {
    if (loadGame()) this.scene.start('Map');
    else this.loading.setText('Spremljena igra ne može se učitati.');
  },
});
