'use strict';

// Menu scene, the HUD scene that sits on top of the game, and the painted boards and buttons of both.
// Their cameras zoom by K, so everything here is in units of 1024 x 768.

const SAVE_KEY = 'obrana-gruntovca-save';

function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.v === 1 && SIZES[s.sizeKey] ? s : null; } catch (e) { return null; }
}
function writeSave(s) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* private mode */ } }

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function setT(obj, s) { if (obj.text !== s) obj.setText(s); }

// The painted parts of the interface, each made once for a size and a colour.
const Ui = (() => {
  const { INK, rng, shade, grad, boxPath, solid, line, curve } = Brush;
  const RED = '#b8222a', GOLD = '#ffce38', CREAM = '#fff3d2';

  function tex(scene, key, w, h, draw) { if (!scene.textures.exists(key)) Brush.image(scene, key, w, h, draw); return key; }

  // a row of folk crosses and diamonds, red on white linen
  function stitches(x, a, b, len) {
    for (let i = 0; i * 14 < len - 6; i++) {
      const u = a + 7 + i * 14;
      if (i % 2) for (const [p, q] of [[-3, -3], [3, -3], [0, 0], [-3, 3], [3, 3]]) { x.fillStyle = '#c8262e'; x.fillRect(u + p - 1.4, b + q - 1.4, 2.8, 2.8); }
      else { x.fillStyle = '#2a1a24'; for (const [p, q] of [[0, -4], [-3, -1], [3, -1], [0, 2]]) x.fillRect(u + p - 1.4, b + q - 0.4, 2.8, 2.8); }
    }
  }
  function wood(x, w, h, seed, cols = ['#c8864a', '#a8622e']) {
    x.fillStyle = grad(x, 0, 0, 0, h, ...cols); x.fillRect(0, 0, w, h);
    const R = rng(seed);
    for (let i = 0; i < w * h / 900; i++) { const a = R() * w, b = R() * h, l = 20 + R() * 60; curve(x, `M${a} ${b}q${l / 2} ${R() * 3 - 1.5} ${l} 0`, 0.9, i % 2 ? 'rgba(80,36,12,0.4)' : 'rgba(255,214,150,0.35)'); }
  }

  function button(scene, w, h, fill, state, plain) {
    return tex(scene, `gumb/${w}x${h}${fill}${state}${plain ? 'p' : ''}`, w + 8, h + 9, x => {
      const lit = state === 'hover' ? shade(fill, 1.08) : state === 'off' ? '#d8ccb4' : fill, r = Math.min(10, h / 3);
      x.fillStyle = 'rgba(40,18,10,0.4)'; x.fill(boxPath(5, 6.5, w, h, r));
      solid(x, boxPath(3, 3, w, h, r), grad(x, 0, 3, 0, h + 3, shade(lit, 1.08), lit, shade(lit, 0.86)), state === 'off' ? 1.4 : 1.8, 2, 0.2, 0.5);
      if (h >= 34 && !plain) { x.lineWidth = 1; x.strokeStyle = state === 'off' ? 'rgba(120,90,70,0.3)' : 'rgba(184,34,42,0.6)'; x.setLineDash([4, 3]); x.stroke(boxPath(7.5, 7.5, w - 9, h - 9, r - 3)); x.setLineDash([]); }
    });
  }
  const board = (scene, w, h) => tex(scene, `okvir/${w}x${h}`, w, h, x => Brush.panel(x, w, h));

  function build(scene) {
    tex(scene, 'greda', W, 50, x => {
      wood(x, W, 44, 3);
      line(x, [[0, 1.5], [W, 1.5]], 2, 'rgba(255,224,160,0.7)');
      solid(x, boxPath(6, 5, 566, 32, 9), grad(x, 0, 5, 0, 37, '#fff9e8', '#f0dcae'), 1.6, 1.4);
      line(x, [[0, 42], [W, 42]], 6, INK); line(x, [[0, 41.6], [W, 41.6]], 3, GOLD);
      x.fillStyle = 'rgba(30,14,10,0.3)'; x.fillRect(0, 45, W, 4);
    });
    tex(scene, 'ormar', W - PANEL_X, H - 44, x => {
      const w = W - PANEL_X, h = H - 44;
      wood(x, w, h, 8, ['#c08044', '#b06c36', '#985628']);
      line(x, [[1.5, 0], [1.5, h]], 3, INK); line(x, [[4.4, 0], [4.4, h]], 2.6, GOLD);
      solid(x, boxPath(12, 354, 204, 232, 10), grad(x, 0, 354, 0, 586, '#fff9e8', '#f4e2b8'), 1.8, 1.6);
      x.fillStyle = '#fffdf6'; x.fillRect(20, 359, 188, 13); stitches(x, 20, 365.5, 188);
    });
  }
  return { RED, GOLD, CREAM, tex, button, board, build };
})();

// A text that stays sharp however big the canvas is. o.b: the plain face instead of the title one
function text(scene, x, y, s, size, color = Brush.INK, o = {}) {
  return scene.add.text(x, y, s, {
    fontFamily: o.b ? FONT_B : FONT, fontStyle: o.b ? '800' : 'normal', fontSize: size + 'px', color, align: o.align || 'center', resolution: K * 1.25,
    stroke: o.stroke || '#000', strokeThickness: o.stroke ? o.thick || size * 0.22 : 0, lineSpacing: o.gap || 0, ...(o.wrap ? { wordWrap: { width: o.wrap } } : {}),
  }).setOrigin(o.left ? 0 : 0.5, o.top ? 0 : 0.5);
}

function makeButton(scene, x, y, w, h, label, onClick, o = {}) {
  const ct = scene.add.container(x, y), fill = o.fill || Ui.CREAM;
  const pic = scene.add.image(0, 0, Ui.button(scene, w, h, fill, '', o.plain)).setScale(TS);
  const txt = text(scene, 0, 0, label, o.size || 15, Brush.INK, { b: o.b });
  const zone = scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  ct.add([pic, txt, zone]);
  const b = { ct, txt, zone, enabled: true, active: false, hover: false };
  b.draw = () => {
    pic.setTexture(Ui.button(scene, w, h, b.active ? Ui.GOLD : fill, b.enabled ? (b.hover ? 'hover' : '') : 'off', o.plain));
    txt.setAlpha(b.enabled ? 1 : 0.55);
  };
  b.setEnabled = v => { if (b.enabled !== v) { b.enabled = v; b.draw(); } return b; };
  b.setActive = v => { if (b.active !== v) { b.active = v; b.draw(); } return b; };
  b.setLabel = s => { setT(txt, s); return b; };
  b.setVisible = v => { ct.setVisible(v); zone.input.enabled = v; return b; };
  const hover = v => { b.hover = v; b.draw(); if (o.onHover) o.onHover(v); };
  zone.on('pointerover', () => hover(true));
  zone.on('pointerout', () => hover(false));
  zone.on('pointerdown', (p, lx, ly, ev) => {
    Sound.init();
    if (ev) ev.stopPropagation();
    if (!b.enabled) { Sound.deny(); return; }
    Sound.click();
    scene.tweens.add({ targets: ct, scale: 0.95, duration: 60, yoyo: true });
    onClick();
  });
  return b;
}

// ---------- the title page ----------

function paintMenu(x) {
  const { INK, TAU, rng, grad, glow, P, ovalPath, paint, solid, oval, line, curve, leaf, flower } = Brush, R = rng(12);
  x.fillStyle = grad(x, 0, 0, 0, 420, '#2f86d8', '#7cc4f0', '#ffe8b0'); x.fillRect(0, 0, W, 430);
  // the sun rises behind the village
  glow(x, 512, 330, 330, 'rgba(255,240,150,0.9)', 'rgba(255,220,120,0)');
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.save(); x.translate(512, 330); x.rotate(a); paint(x, P('M150 -9L330 -26V26L150 9Z'), 'rgba(255,236,150,0.32)', 0); x.restore(); }
  for (const [a, b, s] of [[120, 190, 1], [900, 170, 1.1], [330, 215, 0.7], [700, 205, 0.7]]) {
    for (const [k, c] of [[2.6, INK], [0, '#fff']]) for (const [p, q, r] of [[0, 0, 26], [30, 5, 20], [-30, 6, 21], [58, 11, 12], [-56, 12, 13], [10, -13, 20]]) oval(x, a + p * s, b + q * s, r * s + k, r * s * 0.74 + k, c, 0);
    for (const [p, q] of [[0, 0], [28, 6], [-28, 6]]) curve(x, `M${a + p * s - 9} ${b + q * s}q${7 * s} ${7 * s} ${15 * s} 1`, 1.6, '#a8cce8');
  }
  // hills in strips of field
  const hill = (y, h, c, seed) => { const p = P(`M0 ${y}Q180 ${y - h} 380 ${y - h * 0.3}T760 ${y - h * 0.5}T1024 ${y - h * 0.8}V768H0Z`); solid(x, p, c, 2, 3); return p; };
  for (const [y, h, c, cols] of [[352, 50, '#5cae6c', ['#4c9c5e', '#74c07c']], [392, 40, '#8cc84a', ['#f2cc50', '#6cb040', '#c4884c', '#b0dc62', '#e6a83c']]]) {
    const p = hill(y, h, c);
    x.save(); x.clip(p);
    for (let i = 0; i < 20; i++) { const a = i * 56 - 40, k = (a - 512) * 0.34; solid(x, P(`M${a} ${y - h}L${a + 44} ${y - h}L${a + 60 + k} 520L${a - 10 + k} 520Z`), cols[i % cols.length], 1.2, 1.4); for (let q = 1; q < 5; q++) line(x, [[a + q * 9, y - h], [a + q * 13 - 8 + k, 520]], 1, 'rgba(50,60,10,0.35)'); }
    x.restore(); paint(x, p, null, 2);
  }
  // the village
  const ground = P('M0 420Q260 398 512 410T1024 412V768H0Z');
  for (const [a, b, s] of [[60, 418, 34], [262, 410, 26], [764, 408, 28], [980, 416, 38], [420, 408, 20]]) Motifs.fruitTree(x, a, b, s, R);
  Motifs.house(x, 102, 416, 0.62, R, { stork: true }); Motifs.house(x, 800, 414, 0.62, R, { wall: '#ffe9a8', plinth: '#c4503a' }); Motifs.house(x, 292, 410, 0.46, R, { wall: '#d8ecf4', plinth: '#4a8a5a' });
  Motifs.church(x, 560, 412, 0.62, R);
  solid(x, ground, grad(x, 0, 400, 0, 768, '#9cda52', '#5cac38', '#3a8230'), 2.4, 4);
  // the road to the gate
  solid(x, P('M470 408Q520 470 430 540Q330 620 400 780H640Q560 640 600 550Q640 470 520 408Z'), grad(x, 0, 400, 0, 768, '#e8bc78', '#c88c50'), 2, 3);
  for (let i = 0; i < 40; i++) solid(x, ovalPath(440 + R() * 130, 430 + R() * 330, 2 + R() * 4, 1.6 + R() * 2.4), '#e8dcc8', 0.9, 0.8);
  for (const [a, w] of [[-6, 250], [790, 250]]) { x.save(); x.translate(a, 420); Motifs.wattle(x, w); x.restore(); }
  Motifs.haystack(x, 268, 520, 0.62); Motifs.haystack(x, 778, 516, 0.5);
  for (const [a, h] of [[14, 120], [44, 150], [982, 146], [1010, 112]]) { x.save(); x.translate(a, 560); Motifs.sunflower(x, h); x.restore(); }
  for (let i = 0; i < 520; i++) {
    const a = R() * W, b = 470 + R() * 298, k = 0.5 + (b - 470) / 300; if (a > 380 && a < 640) continue;
    for (const q of [-2, -1.57, -1.1]) leaf(x, a, b, 12 * k, 2.2 * k, q, ['#3c8a30', '#7cc850', '#c4ec7c'][i % 3], 0.6);
    if (i % 5 === 0) flower(x, a, b - 9 * k, 6.4 * k, ['#e63a30', '#fff6e4', '#5a8ae8', '#ffd23a'][i % 4], '#f6a42c');
  }
}

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    this.cameras.main.setOrigin(0).setZoom(K);
    Ui.tex(this, 'naslovna', W, H, paintMenu);
    this.add.image(0, 0, 'naslovna').setOrigin(0).setScale(TS);
    this.title();

    // Dudek and Regica stand guard, and now and then show what they do
    this.guards = [['dudek3a', 108, false], ['regica3a', 916, true]].map(([who, x, flip]) => {
      const names = Poses.GUARD, k = 390 / (Figures.FH * Figures.CAST[who].s);
      return { t: Math.random() * 3, spr: this.add.image(x, 752, Figures.large(this, who, names, k), 'idle0').setScale(1 / K).setOrigin(Figures.AX / Figures.FW, Figures.AY / Figures.FH).setFlipX(flip) };
    });

    text(this, W / 2, 158, 'Dudek, Regica i cijeli Gruntovec brane selo od lisica, poreznika i komisije iz grada', 16, '#fffaf0', { b: true, stroke: Brush.INK, thick: 4.5 });
    try { this.diff = localStorage.getItem('obrana-gruntovca-diff') || 'normalno'; } catch (e) { this.diff = 'normalno'; }
    if (!DIFFS[this.diff]) this.diff = 'normalno';

    Object.keys(SIZES).forEach((k, i) => this.sizeCard(k, W / 2 + (i - 1) * 258, 282));

    text(this, W / 2, 416, 'Težina', 20, Ui.GOLD, { stroke: Brush.INK });
    this.diffBtns = {};
    Object.keys(DIFFS).forEach((k, i) => {
      const d = DIFFS[k], b = this.diffBtns[k] = makeButton(this, W / 2 + (i - 1) * 158, 458, 146, 50, '', () => this.setDiff(k));
      b.ct.addAt(text(this, 0, -9, d.name, 17), 1);
      b.ct.addAt(text(this, 0, 8, `${d.lives} srca · bodovi ×${String(d.score).replace('.', ',')}`, 11.5, '#5a3a24', { b: true }), 2);
    });
    this.setDiff(this.diff);

    const save = loadSave();
    if (save) makeButton(this, W / 2, 522, 440, 48,
      `Nastavi: ${SIZES[save.sizeKey].name}, val ${save.wave + 1}/${SIZES[save.sizeKey].waves} (${DIFFS[save.diffKey].name})`,
      () => this.play({ sizeKey: save.sizeKey, diffKey: save.diffKey, seed: save.seed, save }), { size: 16, fill: Ui.GOLD });
    if (window.Leaderboard) makeButton(this, W / 2, 580, 220, 42, 'Ljestvica najboljih', () => Leaderboard.show('tower', 'Obrana Gruntovca'), { size: 15, fill: '#a8dc7c' });

    this.add.image(W / 2, 684, Ui.board(this, 610, 132)).setScale(TS);
    text(this, W / 2, 684,
      'Klikni branitelja desno pa polje uz put\n1–6 biraj  ·  U nadogradi  ·  X prodaj  ·  T ciljanje  ·  P pauza  ·  F brzina\n' +
      'Razmak = sljedeći val  ·  kotačić zum  ·  povuci ili WASD za pomicanje', 13, Brush.INK, { b: true, gap: 5 });
    this.input.keyboard.on('keydown', () => Sound.init());
    // the large pictures of this page are of no use in the game
    this.events.once('shutdown', () => { for (const k of this.textures.getTextureKeys()) if (k === 'naslovna' || k.startsWith('veliki/')) this.textures.remove(k); });
  }

  // painting a big map takes a moment, so say so first
  play(cfg) {
    this.add.rectangle(W / 2, H / 2, W, H, 0x1a0e14, 0.6).setInteractive();
    text(this, W / 2, H / 2, 'Slikam selo…', 44, Ui.GOLD, { stroke: Brush.INK });
    this.time.delayedCall(60, () => this.scene.start('Game', cfg));
  }

  // each letter is a picture of its own, so that they can bob one after another
  title() {
    const word = 'OBRANA GRUNTOVCA', cols = ['#e63a30', '#f6a81c', '#3a8ad8', '#4cac3c', '#c83a8a'], g = document.createElement('canvas').getContext('2d');
    g.font = '128px ' + FONT;
    const wide = [...word].map(c => (c === ' ' ? 46 : g.measureText(c).width + 5)), s = 930 / wide.reduce((a, b) => a + b);
    let at = W / 2 - 465, n = 0;
    [...word].forEach((c, i) => {
      if (c !== ' ') {
        const key = 'slovo/' + c + n % 5, col = cols[n % 5];
        Ui.tex(this, key, 160, 170, x => Brush.letter(x, 160, 170, c, col, 30 + i));
        const m = this.add.image(at + wide[i] * s / 2, 82 + (n % 2 ? 4 : -4), key).setScale(s * TS).setAngle(n % 2 ? 2 : -2);
        this.tweens.add({ targets: m, y: m.y - 7, duration: 1100, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        n++;
      }
      at += wide[i] * s;
    });
  }

  update(time, delta) {
    for (const g of this.guards) {
      g.t += delta / 1000;
      const u = g.t % 5.2, k = u - 4;
      g.spr.setFrame(k < 0 ? 'idle' + Math.floor(g.t / 0.3) % 4 : k < 0.18 ? 'wind0' : k < 0.5 ? 'wind1' : k < 0.58 ? 'strike0' : k < 0.8 ? 'strike1' : 'strike2');
    }
  }

  setDiff(k) {
    this.diff = k;
    try { localStorage.setItem('obrana-gruntovca-diff', k); } catch (e) { /* private mode */ }
    for (const key in this.diffBtns) this.diffBtns[key].setActive(key === k);
  }

  sizeCard(key, x, y) {
    const s = SIZES[key], w = 250, h = 214;
    const pic = this.add.image(0, 0, Ui.tex(this, 'karta-mala/' + key, w, h, c => {
      c.save(); c.scale(0.62, 0.62); Brush.panel(c, w / 0.62, h / 0.62); c.restore();
      // a corner of such a map, with its tracks
      const { P, boxPath, paint, solid, oval, INK } = Brush, clip = boxPath(28, 114, w - 56, 74, 7), way = P(s.spawn2From ? 'M20 134H88V166H150V140H230M178 110V140' : 'M20 134H88V166H150V140H230');
      c.save(); c.clip(clip); c.fillStyle = '#7cc244'; c.fillRect(0, 110, w, 90);
      for (const [lw, col] of [[15, INK], [12, '#7a4a2a'], [10, '#d8a468']]) { c.lineWidth = lw; c.strokeStyle = col; c.stroke(way); }
      const n = { mala: 7, srednja: 12, velika: 18 }[key], R = Brush.rng(n);
      for (let i = 0; i < n; i++) { const a = 42 + R() * 166, b = 124 + R() * 58; if (c.isPointInStroke(way, a * RES, b * RES)) continue; solid(c, Brush.ovalPath(a, b, 6, 5.4), ['#2f7a30', '#56a03c', '#e0761e'][i % 3], 1.1, 1.4); }
      c.restore(); paint(c, clip, null, 1.8);
    })).setScale(TS);
    const ct = this.add.container(x, y, [pic, text(this, 0, -70, s.name, 20, Ui.RED), text(this, 0, -48, `${s.w} × ${s.h} polja`, 13, '#6a4a30', { b: true }), text(this, 0, -16, s.desc, 11.5, Brush.INK, { b: true, gap: 1, wrap: 214 })]);
    const zone = this.add.zone(x, y, w - 16, h - 16).setInteractive({ useHandCursor: true });
    const grow = v => this.tweens.add({ targets: ct, scale: v, duration: 110 });
    zone.on('pointerover', () => grow(1.04));
    zone.on('pointerout', () => grow(1));
    zone.on('pointerdown', () => {
      Sound.init(); Sound.click();
      this.play({ sizeKey: key, diffKey: this.diff, seed: (Math.random() * 1e9) | 0 });
    });
  }
}

// ---------- everything over and beside the map ----------

class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    const gs = this.gs = this.scene.get('Game');
    gs.ui = this;
    this.modalItems = null; this.hoverType = null; this.hoverWay = null;
    this.cameras.main.setOrigin(0).setZoom(K);

    this.snow = this.add.particles(0, 0, Art.key('pahulja'), {
      x: { min: 0, max: VIEW.w }, y: VIEW.y - 10, lifespan: 12000, speedY: { min: 40, max: 75 }, speedX: { min: -14, max: 14 },
      scale: { min: 0.3 * TS, max: 0.85 * TS }, rotate: { min: 0, max: 90 }, alpha: 0.95, frequency: 90, emitting: false,
    });
    this.leaves = this.add.particles(0, 0, Art.key('list'), {
      x: { min: 0, max: VIEW.w }, y: VIEW.y - 10, lifespan: 14000, speedY: { min: 40, max: 65 }, speedX: { min: -30, max: 30 },
      scale: { min: 0.6 * TS, max: TS }, rotate: { start: 0, end: 700 }, tint: [0xe8742a, 0xf8b62a, 0xd84a1e, 0xa84a1a], frequency: 420, emitting: false,
    });

    const mid = VIEW.w / 2, shout = { stroke: Brush.INK };
    this.bossG = this.add.graphics();
    this.bossT = text(this, mid, 64, '', 13, '#fff', shout);
    this.pauseT = text(this, mid, VIEW.y + VIEW.h / 2, 'PAUZA', 68, Ui.GOLD, shout).setVisible(false);
    this.bannerT = text(this, mid, 160, '', 42, Ui.GOLD, shout).setAlpha(0);
    this.toastT = text(this, mid, VIEW.y + VIEW.h - 44, '', 18, '#fffaf0', shout).setAlpha(0);

    this.add.image(PANEL_X, 44, 'ormar').setOrigin(0).setScale(TS);
    this.add.image(0, 0, 'greda').setOrigin(0).setScale(TS);

    const stat = (x, pic, k) => { if (pic) Art.add(this, pic, x, 21, k); return text(this, x + (pic ? 14 : 0), 21, '', 17, Brush.INK, { left: true }); };
    this.livesT = stat(26, 'srce', 0.92);
    this.goldT = stat(90, 'dinar', 0.98);
    this.scoreT = stat(174, 'zvijezda', 1.08);
    this.waveT = stat(272);
    this.seasonT = stat(386).setColor('#8a4a1e');
    this.timeT = text(this, 536, 21, '', 14, '#6a4a30', { b: true });

    const small = { size: 13.5 };
    this.pauseB = makeButton(this, 617, 20, 72, 28, 'Pauza', () => gs.togglePause(), small);
    this.speedB = makeButton(this, 684, 20, 46, 28, '1×', () => gs.cycleSpeed(), small);
    this.musicB = makeButton(this, 751, 20, 72, 28, 'Glazba', () => { this.musicB.setActive(Sound.toggleMusic()); }, small);
    this.musicB.setActive(Sound.musicOn);
    this.menuB = makeButton(this, 855, 20, 92, 28, 'Izbornik', () => this.confirmExit(), small);
    this.helpB = makeButton(this, 961, 20, 84, 28, 'Pomoć', () => this.showHelp(), small);

    this.nextB = makeButton(this, 914, 82, 200, 54, '', () => gs.callWave(), { size: 14.5, fill: Ui.GOLD });
    this.shop = {};
    TOWER_ORDER.forEach((type, i) => {
      const def = TOWERS[type];
      const b = makeButton(this, 862 + (i % 2) * 104, 158 + Math.floor(i / 2) * 88, 98, 82, '', () => gs.selectBuild(type), {
        plain: true,
        onHover: on => { this.hoverType = on ? type : null; this.infoDirty = true; },
      });
      const icon = Figures.add(this, type + '0', 5, 12); icon.setScale(TS * 0.9);
      const price = text(this, 8, 30, String(def.cost), 13);
      b.ct.add([icon, text(this, 0, 17, def.name, 11.5, Brush.INK, { b: true, stroke: '#fff3d2', thick: 3 }), Art.add(this, 'dinar', -14, 30, 0.62), price, text(this, -40, -31, def.key, 12, Ui.RED)]);
      b.ct.bringToTop(b.zone);
      b.icon = icon; b.price = price;
      this.shop[type] = b;
    });

    const left = { left: true, top: true, align: 'left', b: true, wrap: 190 };
    this.infoTitle = text(this, 822, 420, '', 14.5, Ui.RED, { left: true, top: true, align: 'left' });
    this.infoBody = text(this, 822, 441, '', 12.5, Brush.INK, { ...left, gap: 1 });
    this.noteT = text(this, 822, 566, '', 12.5, '#8a4a1e', { ...left });
    this.modeB = makeButton(this, 868, 541, 100, 26, '', () => gs.selected && gs.cycleMode(gs.selected), { size: 12, b: true });
    this.sellB = makeButton(this, 970, 541, 92, 26, '', () => gs.selected && gs.sell(gs.selected), { size: 12, b: true, fill: '#ffb8a0' });
    this.upB = makeButton(this, 914, 577, 194, 34, '', () => gs.selected && gs.upgrade(gs.selected), { size: 14, fill: '#a8dc7c' });
    this.wayB = {};
    ['a', 'b'].forEach((way, i) => {
      const b = this.wayB[way] = makeButton(this, 914, 577 + i * 37, 194, 35, '', () => { this.hoverWay = null; if (gs.selected) gs.upgrade(gs.selected, way); }, {
        plain: true, fill: ['#ffd98a', '#a8d8f4'][i], onHover: on => { this.hoverWay = on ? way : null; this.infoDirty = true; },
      });
      b.name = text(this, 0, -7, '', 12.5); b.info = text(this, 0, 8, '', 10.3, '#5a3a24', { b: true });
      b.ct.addAt(b.name, 1).addAt(b.info, 2);
    });
    this.previewT = text(this, 822, 626, '', 11.5, '#6a4a30', { ...left }).setOrigin(0, 1);

    // the little map
    const mm = this.mm = { x: 814, y: 640, w: 200, h: 120 };
    const ms = mm.s = Math.min(mm.w / gs.pw, mm.h / gs.ph);
    mm.ox = mm.x + (mm.w - gs.pw * ms) / 2; mm.oy = mm.y + (mm.h - gs.ph * ms) / 2;
    const frame = this.add.graphics();
    [[5, 0x2a1a14], [3, 0xffce38], [1, 0x2a1a14]].forEach(([d, c]) => { frame.fillStyle(c); frame.fillRoundedRect(mm.ox - d, mm.oy - d, gs.pw * ms + 2 * d, gs.ph * ms + 2 * d, d); });
    this.mmPic = this.add.image(mm.ox, mm.oy, '__DEFAULT').setOrigin(0);
    this.refreshMap();
    this.mmG = this.add.graphics();
    const mmZone = this.add.zone(mm.x, mm.y, mm.w, mm.h).setOrigin(0).setInteractive({ useHandCursor: true });
    const jump = p => gs.cameras.main.centerOn((p.x / K - mm.ox) / ms, (p.y / K - mm.oy) / ms);
    mmZone.on('pointerdown', jump);
    mmZone.on('pointermove', p => { if (p.isDown) jump(p); });

    this.infoDirty = true;
    this.infoClock = 0;
    this.mmClock = 0;
    (gs.pending || []).forEach(f => f());
    gs.pending = [];
  }

  refreshMap() {
    const T = this.textures, key = 'mapica/' + this.gs.season, old = this.mmPic.texture.key;
    if (T.exists(key)) T.remove(key);
    T.addCanvas(key, this.gs.small);
    this.mmPic.setTexture(key).setDisplaySize(this.gs.pw * this.mm.s, this.gs.ph * this.mm.s);
    if (old !== key && old.startsWith('mapica')) T.remove(old);
  }

  banner(s, color) {
    this.bannerT.setText(s).setColor(color || Ui.GOLD);
    this.tweens.killTweensOf(this.bannerT);
    this.bannerT.setAlpha(0).setScale(0.5);
    this.tweens.add({ targets: this.bannerT, alpha: 1, scale: 1, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: this.bannerT, alpha: 0, delay: 2200, duration: 600 });
  }

  toast(s, ms = 2600) {
    this.toastT.setText(s);
    this.tweens.killTweensOf(this.toastT);
    this.toastT.setAlpha(1);
    this.tweens.add({ targets: this.toastT, alpha: 0, delay: ms, duration: 500 });
  }

  update(time, delta) {
    const gs = this.gs;
    if (!gs.sys.isActive() && !gs.sys.isPaused()) return;
    setT(this.livesT, String(Math.max(0, gs.lives)));
    setT(this.goldT, String(gs.gold));
    setT(this.scoreT, gs.points.toLocaleString('hr-HR'));
    setT(this.waveT, `Val ${gs.waveNum}/${gs.size.waves}`);
    setT(this.seasonT, SEASONS[gs.season]);
    setT(this.timeT, fmtTime(gs.stats.time));
    this.pauseB.setActive(gs.paused);
    this.pauseT.setVisible(gs.paused && !gs.over && !gs.modal);
    this.speedB.setLabel(gs.speed + '×').setActive(gs.speed > 1);
    this.snow.emitting = gs.season === 3 && !gs.paused;
    this.leaves.emitting = gs.season === 2 && !gs.paused;

    // next-wave button
    if (gs.over) this.nextB.setLabel('Kraj igre').setEnabled(false);
    else if (gs.spawning || gs.waveNum >= gs.size.waves) {
      const left = gs.enemies.length + gs.queues.reduce((a, q) => a + q.filter(i => i.type).length, 0);
      const what = gs.waveNum >= gs.size.waves ? 'Zadnji val' : `Val ${gs.waveNum} dolazi`;
      this.nextB.setLabel(`${what}\njoš ${left} napadača`).setEnabled(false);
    } else if (gs.countdown === null) this.nextB.setLabel('Kreni! (razmak)').setEnabled(true);
    else this.nextB.setLabel(`Val ${gs.waveNum + 1} za ${Math.ceil(gs.countdown)} s\nodmah = +${gs.earlyBonus()} din`).setEnabled(true);

    for (const type of TOWER_ORDER) {
      const b = this.shop[type], can = gs.gold >= TOWERS[type].cost;
      if (b.enabled !== can) { b.icon.setAlpha(can ? 1 : 0.5); b.price.setColor(can ? Brush.INK : Ui.RED); }
      b.setEnabled(can).setActive(gs.buildType === type);
    }

    this.infoClock -= delta;
    if (this.infoDirty || this.infoClock <= 0) { this.refreshInfo(); this.infoDirty = false; this.infoClock = 150; }
    this.mmClock -= delta;
    if (this.mmClock <= 0) { this.drawMinimap(); this.mmClock = 100; }
    this.drawBossBar();
  }

  refreshInfo() {
    const gs = this.gs, t = gs.selected, fork = !!t && t.level === TOP_LEVEL - 1, top = !!t && t.level === TOP_LEVEL;
    if (!fork) this.hoverWay = null;
    this.sellB.setVisible(!!t);
    this.modeB.setVisible(!!t && !t.def.aura && !t.def.pulse);
    this.upB.setVisible(!!t && !fork && !top);
    for (const way in this.wayB) this.wayB[way].setVisible(fork);
    setT(this.noteT, top ? t.st.info : '');
    if (t) {
      const def = t.def, L = t.level;
      setT(this.infoTitle, top ? t.st.name : `${def.name} · razina ${L + 1}`);
      const next = top || (fork && !this.hoverWay) ? null : towerStats(t.type, L + 1, this.hoverWay);
      setT(this.infoBody, [...statLines(t.st, next), `Ulovio: ${t.kills}${t.bless > 1 ? '  ·  blagoslovljen' : ''}`].join('\n'));
      this.modeB.setLabel(`${MODES[t.mode]} (T)`);
      this.sellB.setLabel(`+${gs.refund(t)} din (X)`);
      const can = gs.gold >= def.up[L];
      if (fork) for (const [way, key] of [['a', 'Q'], ['b', 'E']]) { const b = this.wayB[way]; setT(b.name, `${key} · ${def.ways[way].name} · ${def.up[L]}`); setT(b.info, def.ways[way].info); b.setEnabled(can); }
      else if (!top) this.upB.setLabel(`Nadogradi: ${def.up[L]} din (U)`).setEnabled(can);
    } else {
      const type = this.hoverType || gs.buildType;
      if (type) {
        const def = TOWERS[type];
        setT(this.infoTitle, def.name);
        setT(this.infoBody, [`${def.what[0].toUpperCase() + def.what.slice(1)} · tipka ${def.key}`, `Cijena: ${def.cost} din`, ...statLines(towerStats(type, 0)), '', def.info].join('\n'));
      } else {
        setT(this.infoTitle, 'Kak se brani selo');
        setT(this.infoBody, [
          'Odaberi branitelja gore, pa klikni na travu uz put.',
          'Klikni postavljenog da ga nadogradiš ili prodaš.',
          'Desni klik ili Esc odustaje.',
          'Povuci mišem ili WASD za pomicanje, kotačić za zum.',
        ].join('\n'));
      }
    }
    const next = t ? null : gs.previewNext();
    setT(this.previewT, next ? 'Sljedeći val: ' + next : '');
  }

  drawMinimap() {
    const gs = this.gs, mm = this.mm, g = this.mmG, s = mm.s;
    g.clear();
    const dot = (o, r, c) => { const x = mm.ox + o.x * s, y = mm.oy + o.y * s, R = r + 0.8; g.fillStyle(0x2a1a14, 1); g.fillRect(x - R, y - R, 2 * R, 2 * R); g.fillStyle(c, 1); g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    for (const t of gs.towers) dot(t, 1.7, 0x4a9aff);
    for (const e of gs.enemies) dot(e, e.def.boss ? 3.4 : 1.8, 0xff3a2a);
    const v = gs.cameras.main.worldView;
    const x0 = Math.max(mm.ox, mm.ox + v.x * s), y0 = Math.max(mm.oy, mm.oy + v.y * s);
    const x1 = Math.min(mm.ox + gs.pw * s, mm.ox + (v.x + v.width) * s), y1 = Math.min(mm.oy + gs.ph * s, mm.oy + (v.y + v.height) * s);
    for (const [w, c] of [[3.4, 0x2a1a14], [1.6, 0xffffff]]) { g.lineStyle(w, c, 1); g.strokeRect(x0, y0, x1 - x0, y1 - y0); }
  }

  drawBossBar() {
    const gs = this.gs, g = this.bossG;
    g.clear();
    const boss = gs.enemies.find(e => e.def.boss && !e.dead);
    if (!boss) { setT(this.bossT, ''); return; }
    const w = 380, x = VIEW.w / 2 - w / 2, y = 54, k = Math.max(0, w * boss.hp / boss.maxHp);
    g.fillStyle(0x2a1a14, 1); g.fillRoundedRect(x - 5, y - 5, w + 10, 28, 10);
    g.fillStyle(0xffce38, 1); g.fillRoundedRect(x - 3, y - 3, w + 6, 24, 8);
    g.fillStyle(0x4a1a1a, 1); g.fillRect(x, y, w, 18);
    g.fillStyle(0xe0302a, 1); g.fillRect(x, y, k, 18);
    g.fillStyle(0xffffff, 0.3); g.fillRect(x, y + 1, k, 6);
    setT(this.bossT, `${boss.def.name}  ${Math.ceil(boss.hp)}`);
  }

  // ---------- boards over the game ----------

  // opens a board with a title; the game waits. Returns what puts things on it and what closes it.
  open(w, h, title, color) {
    const gs = this.gs, was = gs.paused, y = H / 2 - h / 2;
    gs.modal = true;
    if (!gs.over) gs.paused = true;
    const items = this.modalItems = [this.add.rectangle(W / 2, H / 2, W, H, 0x1a0e14, 0.6).setInteractive(), this.add.image(W / 2, H / 2, Ui.board(this, w, h)).setScale(TS)];
    items.push(text(this, W / 2, y + 56, title, 30, color || Ui.RED));
    return {
      top: y, close: () => { this.closeOverlay(); gs.paused = was; },
      text: (dy, s, size, o) => items.push(text(this, W / 2, y + dy, s, size, Brush.INK, { b: true, ...o })),
      button: (dx, dy, bw, label, f, fill) => items.push(makeButton(this, W / 2 + dx, y + dy, bw, 44, label, f, { size: 16, fill }).ct),
    };
  }

  closeOverlay() {
    (this.modalItems || []).forEach(o => o.destroy());
    this.modalItems = null;
    this.gs.modal = false;
  }

  confirmExit() {
    if (this.gs.modal || this.gs.over) return;
    const o = this.open(480, 250, 'Natrag u izbornik?');
    o.text(112, 'Igra je spremljena na početku ovog vala\npa možeš nastaviti kasnije.', 15);
    o.button(-92, 188, 160, 'Izađi', () => { this.scene.stop('Game'); this.scene.start('Menu'); });
    o.button(92, 188, 160, 'Igraj dalje', o.close, Ui.GOLD);
  }

  showHelp() {
    if (this.gs.modal || this.gs.over) return;
    const o = this.open(740, 640, 'Kak se brani Gruntovec');
    o.text(320, [
      'Napadači idu putem do Dudekove hiže. Svaki koji uđe odnese jedno licitarsko srce (veliki šefovi 5, direktor 10).',
      '',
      'Dudek baca vile, brz je i jeftin. Regičin lonac pogađa sve oko sebe, ali ne i ptice.',
      'Mamica kune pa svi hodaju sporije. Lovec Pepek puca daleko i jako i probija pola oklopa.',
      'Ubodi iz pčelinjaka peku 3 s, i kroz oklop. Zvono kapelice udari sve u krugu i omami ih.',
      '',
      'Poreznik, vepar, bager i komisija imaju oklop: vile, lonci i puška im manje škode, a pčele, Mamica i zvono jednako. Vrane i jastreb lete prečacem preko polja.',
      '',
      'Svaki branitelj ima 4 razine. Na zadnjoj biraš jedan od dva puta (Q ili E) i natrag se ne može. Prodaja vraća 70 %, a u istoj pauzi prije vala 100 %.',
      '',
      'Bodove nose ulovljeni napadači, odbijeni valovi, rani početak vala i srca koja ostanu na kraju. Igra se sprema između valova; za ljestvicu je moraš završiti u 4 sata od početka.',
      '',
      '1–6 branitelji  ·  Shift + klik više istih  ·  U nadogradi  ·  X prodaj  ·  T ciljanje  ·  Esc odustani',
      'Razmak val  ·  P pauza  ·  F brzina  ·  M glazba  ·  kotačić ili + − zum  ·  WASD, strelice ili povuci',
    ].join('\n'), 13.5, { gap: 3, wrap: 640 });
    o.button(0, 578, 190, 'Razumijem', o.close, Ui.GOLD);
  }

  showEnd(win) {
    const gs = this.gs, s = gs.stats, L = window.Leaderboard, counts = L && L.fresh(gs.run);
    this.closeOverlay();
    const o = this.open(600, 460, win ? 'Gruntovec je obranjen!' : 'Gruntovec je pal…', win ? '#2e7a2a' : Ui.RED);
    o.text(104, win
      ? 'Dudek i Regica slave uz tamburice. Drug direktor je otišel nazad u grad!'
      : 'Komisija je zauzela Dudekovu hižu. Ali bu još prilike!', 14.5, { wrap: 515 });
    o.text(156, `${gs.points.toLocaleString('hr-HR')} bodova`, 30, { b: false });
    o.text(262, [
      `Karta: ${gs.size.name}  ·  ${gs.diff.name}`,
      `Valova odbijeno: ${win ? gs.size.waves : Math.max(0, gs.waveNum - 1)} / ${gs.size.waves}`,
      `Ulovljeno napadača: ${s.kills}   ·   Pobjeglo: ${s.leaked}`,
      `Postavljeno branitelja: ${s.built}`,
      `Vrijeme igre: ${fmtTime(s.time)}   ·   Preostala srca: ${Math.max(0, gs.lives)}`,
      ...(counts || !L ? [] : ['Od početka je prošlo previše vremena za ljestvicu.']),
    ].join('\n'), 15, { gap: 5 });
    o.button(-168, 396, 158, 'Igraj opet', () => {
      this.scene.start('Game', { sizeKey: gs.cfg.sizeKey, diffKey: gs.cfg.diffKey, seed: (Math.random() * 1e9) | 0 });
    }, Ui.GOLD);
    if (L) o.button(0, 396, 158, 'Ljestvica', () => L.show('tower', 'Obrana Gruntovca'), '#a8dc7c');
    o.button(L ? 168 : 0, 396, 158, 'Izbornik', () => { this.scene.stop('Game'); this.scene.start('Menu'); });
    if (counts) L.gameOver({ game: 'tower', score: gs.points });
  }
}

// What a tower can do, one line each; with `next`, what it would be able to do after the upgrade.
function statLines(st, next) {
  const f = (k, unit = '', mul = 1, dec = 0) => {
    const v = n => (n * mul).toFixed(dec).replace('.', ',');
    return v(st[k]) + (next && next[k] !== st[k] ? ` → ${v(next[k])}` : '') + unit;
  };
  const out = [];
  if (st.aura) out.push(`Usporava: ${f('slow', ' %', 100)}`, `Šteta: ${f('dps', '/s')}`);
  else if (st.pulse) out.push(`Šteta: ${f('dmg')}`, `Zvoni svakih: ${f('period', ' s', 1, 1)}`, `Omami: ${f('stun', ' s', 1, 2)}`);
  else if (st.proj === 'pcela') out.push(`Otrov: ${f('dps', '/s')} kroz 3 s`, `Pčela odjednom: ${f('targets')}`);
  else out.push(`Šteta: ${f('dmg')}`, `Hitaca: ${f('rate', '/s', 1, 2)}`);
  if (st.splash) out.push(`Prskanje: ${f('splash')}`);
  out.push(`Domet: ${f('range')}${st.air ? '' : '  ·  ne gađa ptice'}`);
  return out;
}
