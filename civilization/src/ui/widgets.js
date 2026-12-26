// Small Phaser UI toolkit: text, buttons, painted boards, scroll lists, bars. Everything is laid out at
// 1024 x 768 and shown Brush.K times larger by the cameras, so divide raw pointer positions by it.

var UI = {
  font: 'Nunito, "Segoe UI", Verdana, sans-serif',
  serif: '"Titan One", Nunito, sans-serif',
  border: 0x9a5a28,
  borderDim: 0xc8a878,
  text: '#3a2218',
  dim: '#80644c',
  gold: '#b4361e',
  good: '#2c7a2a',
  bad: '#c8281c',
  blue: '#2a5a9a',
  light: '#fff4d8',
  ink: 0x2a1a14,
};

var hex = People.css;

// lays a scene out at 1024 x 768 on the larger canvas
function sharp(scene) { scene.cameras.main.setZoom(Brush.K).setOrigin(0); }
function pointerAt(p) { return { x: p.x / Brush.K, y: p.y / Brush.K }; }

function txt(scene, x, y, s, size, color, extra) {
  var style = { fontFamily: UI.font, fontSize: (size || 13) + 'px', color: color || UI.text, fontStyle: '700' };
  if (extra) for (var k in extra) style[k] = extra[k];
  if (style.fontStyle === 'bold') style.fontStyle = '800';
  if (style.fontStyle === 'normal') style.fontStyle = '700';
  var t = scene.add.text(x, y, '', style);
  t.setResolution(Brush.K);
  Icons.text(t);
  t.setText(s);
  return t;
}

function serif(scene, x, y, s, size, color, extra) {
  var style = { fontFamily: UI.serif, fontStyle: '400' };
  if (extra) for (var k in extra) style[k] = extra[k];
  return txt(scene, x, y, s, size || 20, color || UI.gold, style);
}

// A board of lime wood with a gilded frame and flowers in its corners.
function board(scene, x, y, w, h, plain) {
  var key = 'board_' + w + '_' + h + (plain ? 'p' : '');
  Brush.sprite(scene, key, w + 12, h + 12, function (c) {
    var B = Brush, R = B.rng(w * 31 + h), i;
    c.fillStyle = 'rgba(30,14,10,0.35)'; c.fill(B.boxPath(5, 6, w, h, 14));
    B.solid(c, B.boxPath(1, 1, w - 2, h - 2, 13), '#c8803c', 2.4, 3, 0.3, 0.45);
    c.save(); c.clip(B.boxPath(2, 2, w - 4, h - 4, 12));
    for (i = 0; i < (w + h) / 5; i++) { var a = R() * w, b = R() * h; B.curve(c, 'M' + a + ' ' + b + 'q14 ' + (R() * 3 - 1.5) + ' 30 0', 0.8, 'rgba(90,40,14,0.3)'); }
    c.restore();
    B.paint(c, B.boxPath(8, 8, w - 16, h - 16, 8), '#f6c65a', 1.6);
    B.paint(c, B.boxPath(10.6, 10.6, w - 21.2, h - 21.2, 7), B.grad(c, 0, 0, 0, h, '#fffaea', '#fbf0d2', '#f4e2b8'), 1.6);
    if (plain) return;
    var set = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    set.forEach(function (q, n) {
      c.save(); c.translate(q[0] > 0 ? 17 : w - 17, q[1] > 0 ? 17 : h - 17); c.scale(q[0] * 0.86, q[1] * 0.86);
      B.curve(c, 'M4 4Q18 2 32 7M4 4Q2 18 7 32', 2.6, B.INK); B.curve(c, 'M4 4Q18 2 32 7M4 4Q2 18 7 32', 1.3, '#4a9a38');
      [[14, 3, -0.6], [22, 4, 0.7], [30, 6, -0.2], [3, 14, 2.1], [4, 22, 0.9], [6, 30, 1.8]].forEach(function (l) { B.leaf(c, l[0], l[1], 7, 2.8, l[2], '#6cb84a', 0.8); });
      B.flower(c, 6, 6, 7.4, n % 3 ? '#3a78d0' : '#e8412e', '#ffd84a'); B.flower(c, 34, 8, 3.6, '#e8412e'); B.flower(c, 8, 34, 3.6, '#f6b82e', '#e8412e');
      c.restore();
    });
  });
  return scene.add.image(x, y, key).setOrigin(0);
}

// Pictures, because Phaser works out the round corners of a Graphics anew in every frame.
function buttonFace(scene, w, h, fill, enabled, active) {
  return Brush.sprite(scene, ['btn', w, h, fill, enabled, active].join('_'), w, h, function (x) {
    var B = Brush, r = Math.min(8, h * 0.28), f = B.boxPath(1.4, 1.4, w - 2.8, h - 2.8, r - 1);
    x.globalAlpha = enabled ? 1 : 0.4; B.paint(x, B.boxPath(0, 0, w, h, r), B.INK, 0); x.globalAlpha = 1;
    B.paint(x, f, hex(fill), 0);
    if (enabled) { x.save(); x.clip(f); x.fillStyle = 'rgba(255,255,255,0.34)'; x.fillRect(0, 0, w, h * 0.46); x.fillStyle = 'rgba(106,44,16,0.16)'; x.fillRect(0, h * 0.84 - 1.4, w, h); x.restore(); }
    if (active) { x.lineWidth = 1.6; x.strokeStyle = '#c8321e'; x.stroke(B.boxPath(2.6, 2.6, w - 5.2, h - 5.2, r - 2)); }
  });
}

// A clickable button. Returns a container with setEnabled(bool), setLabel(str), setActive(bool).
// opts.icon: a texture shown before the label
function button(scene, x, y, w, h, label, cb, opts) {
  opts = opts || {};
  var c = scene.add.container(x, y);
  var g = scene.add.image(0, 0, buttonFace(scene, w, h, opts.fill || 0xf0d49a, true, false)).setOrigin(0);
  var t = txt(scene, w / 2, h / 2, label, opts.size || 13, opts.color || UI.text, { fontFamily: opts.title ? UI.serif : UI.font, fontStyle: opts.title ? '400' : opts.bold ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5);
  function fit() { t.setScale(Math.min(1, (w - 10) / Math.max(1, t.width))); }
  fit();
  var zone = scene.add.zone(0, 0, w, h).setOrigin(0, 0).setInteractive({ useHandCursor: true });
  c.add([g, t, zone]);
  c.enabled = true;
  c.activeState = false;
  c.hover = false;
  function draw() {
    var fill = opts.fill || 0xf0d49a;
    if (c.activeState) fill = opts.activeFill || 0xffc83c;
    else if (c.hover && c.enabled) fill = opts.hoverFill || 0xffe4ae;
    g.setTexture(buttonFace(scene, w, h, fill, c.enabled, c.activeState));
    t.setAlpha(c.enabled ? 1 : 0.45);
  }
  zone.on('pointerover', function () { c.hover = true; draw(); if (opts.tip && scene.showTip) scene.showTip(opts.tip); });
  zone.on('pointerout', function () { c.hover = false; draw(); if (opts.tip && scene.hideTip) scene.hideTip(); });
  zone.on('pointerdown', function (p) {
    if (p.rightButtonDown()) return;
    if (!c.enabled) return;
    if (c.clipCheck && !c.clipCheck(p)) return;
    cb(c);
  });
  c.setEnabled = function (v) { c.enabled = v; draw(); return c; };
  c.setLabel = function (s) { t.setText(s); fit(); return c; };
  c.setActive = function (v) { c.activeState = v; draw(); return c; };
  c.label = t;
  c.zone = zone;
  draw();
  return c;
}

// a painted sign (icons.js) shown s units wide
function sign(scene, x, y, name, s) { return scene.add.image(x, y, Towns.sign(scene, name)).setScale(s / 36); }
// what a city can build: a unit in the player's colour or the sign of a building
function buildImage(scene, x, y, key, color, s) { return UNITS[key] ? unitImage(scene, x, y - s * 0.06, key, color, s / 52) : sign(scene, x, y, key, s); }
function unitImage(scene, x, y, type, color, k) { return scene.add.image(x, y, People.key(scene, type, color)).setScale(k); }

// Horizontal bar (approval, progress).
function bar(scene, x, y, w, h, frac, color) {
  var g = scene.add.graphics(), f = (w - 3) * clamp(frac, 0, 1);
  g.fillStyle(UI.ink, 1).fillRect(x, y, w, h);
  g.fillStyle(0xe8d4a8, 1).fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
  if (f > 3) {
    g.fillStyle(color, 1).fillRect(x + 1.5, y + 1.5, f, h - 3);
    g.fillStyle(0xffffff, 0.35).fillRect(x + 4, y + 2.6, Math.max(0, f - 5), (h - 3) * 0.3);
  }
  return g;
}

// Vertically scrolling list clipped to a rectangle. Add rows to list.content at y offsets
// and set list.setHeight(total). Rows added via list.row() get clip-checked buttons.
function scrollList(scene, parent, x, y, w, h) {
  var content = scene.add.container(x, y);
  parent.add(content);
  var maskG = scene.make.graphics();
  maskG.fillStyle(0xffffff);
  maskG.fillRect(x + (parent.x || 0), y + (parent.y || 0), w, h);
  content.setMask(maskG.createGeometryMask());
  var list = { content: content, x: x, y: y, w: w, h: h, total: 0, scroll: 0, maskG: maskG };
  var absX = x + (parent.x || 0), absY = y + (parent.y || 0);
  var thumb = scene.add.graphics();
  parent.add(thumb);
  list.inside = function (p) { p = pointerAt(p); return p.x >= absX && p.x <= absX + w && p.y >= absY && p.y <= absY + h; };
  list.setHeight = function (t) { list.total = t; list.scrollTo(list.scroll); };
  list.scrollTo = function (s) {
    list.scroll = clamp(s, 0, Math.max(0, list.total - h));
    content.y = y - list.scroll;
    thumb.clear();
    if (list.total > h) {
      thumb.fillStyle(0xd8bc88, 1).fillRect(x + w + 3, y, 5, h);
      thumb.fillStyle(0xb4361e, 1).fillRect(x + w + 3, y + h * list.scroll / list.total, 5, h * h / list.total);
    }
  };
  list.onWheel = function (p, dy) { if (list.inside(p)) { list.scrollTo(list.scroll + dy * 0.5); return true; } return false; };
  list.clip = function (b) { b.clipCheck = list.inside; return b; };
  list.destroy = function () { maskG.destroy(); };
  return list;
}

function fmtMoves(m) {
  var whole = Math.floor(m / 3), r = m % 3;
  var frac = r === 1 ? '⅓' : r === 2 ? '⅔' : '';
  return (whole || !frac ? whole : '') + frac;
}

// Croatian counts in three ways: 1 potez, 2 poteza, 5 poteza (and 21 like 1, 11 like 5).
function plural(n, one, few, many) {
  var a = n % 10, b = n % 100;
  return n + ' ' + (a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many);
}
function turnsText(n) { return plural(n, 'potez', 'poteza', 'poteza'); }
