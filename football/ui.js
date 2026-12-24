'use strict';

// Lettering, crests, boards and signs: everything laid over the picture. It stays put when the
// camera moves.

const GOLD = '#ffd84a', PALE = '#bcd8ff', CREAM = '#fff6dc', BROWN = '#5a2a18', RED = '#c4262a';

const isTouch = scene => scene.sys.game.device.input.touch;

function hudText(scene, x, y, str, size, color = CREAM) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: size, color, stroke: Brush.INK, strokeThickness: Math.max(3, size * 0.22), align: 'center', resolution: RES,
  }).setOrigin(0.5).setScrollFactor(0).setDepth(5002);
}

// dark lettering without an outline, for the cream boards
const inkText = (scene, x, y, str, size, color = BROWN) => hudText(scene, x, y, str, size, color).setStroke(CREAM, 0);

// Pressed and let go on the same button: a finger that went down on the screen before this one
// must not choose anything here.
function pressable(item, action) {
  let down = false;
  return item.setInteractive({ useHandCursor: true })
    .on('pointerdown', () => { down = true; })
    .on('pointerout', () => { down = false; })
    .on('pointerup', () => {
      if (down) action();
      down = false;
    });
}

const UI = (() => {
  const { INK, TAU, rng, grad, P, ovalPath, boxPath, polyPath, paint, solid, oval, line, curve, leaf, flower, image } = Brush;

  // ---- crests ----

  const EMBLEMS = [
    x => { // Gruntovec: a church with an onion dome
      solid(x, boxPath(-3, 2, 20, 16), CREAM, 1.4, 1.4); solid(x, polyPath([[-3, 3], [2, -6], [15, -6], [20, 3]]), '#d85a34', 1.4, 1);
      solid(x, boxPath(-14, -7, 12, 25), CREAM, 1.4, 1.4); solid(x, P('M-16 -6Q-15 -14 -8 -21Q-1 -14 0 -6Z'), '#4aa884', 1.4, 1.4);
      line(x, [[-8, -20], [-8, -27]], 1.8, INK); line(x, [[-10.5, -24.5], [-5.5, -24.5]], 1.8, INK);
    },
    x => { // Hlebine: palette and brush
      solid(x, P('M-17 2Q-17 -16 2 -16Q19 -15 18 0Q17 8 8 6Q2 5 4 11Q4 16 -3 16Q-16 14 -17 2Z'), '#d89a5a', 1.6, 2);
      for (const [a, b, c] of [[-10, -4, '#d62a22'], [-3, -10, '#f6c42c'], [6, -9, '#3a9a44'], [12, -3, '#2f68c8'], [-9, 5, CREAM]]) oval(x, a, b, 3, 2.7, c, 1);
      Brush.limb(x, [[-14, 18], [12, -18]], [3, 2], '#8a4a26', 1.1); leaf(x, 11, -17, 11, 3, -0.95, '#f0b830', 1);
    },
    x => { // Koprivnica: a town wall with three towers
      solid(x, boxPath(-17, -1, 34, 17), '#e8b06a', 1.6, 1.8);
      for (const [a, h] of [[-17, 14], [-5, 21], [8, 14]]) { solid(x, boxPath(a, -h, 10, h + 8), '#e8b06a', 1.5, 1.4); solid(x, polyPath([[a - 2, -h], [a + 5, -h - 9], [a + 12, -h]]), '#d62a22', 1.4, 1); oval(x, a + 5, -h + 7, 1.6, 2.4, INK, 0); }
      paint(x, P('M-5 16V9A5 5 0 0 1 5 9V16Z'), '#5a2a18', 1.3);
    },
    x => { // Đurđevac: the rooster's head
      Brush.blobs(x, [[-7, -15, 4.4], [0, -18, 5], [7, -15, 4]], '#e02a2a', 1.4);
      solid(x, P('M-10 17Q-14 -13 0 -14Q12 -14 11 -2Q16 10 13 17Z'), '#f4ead0', 1.7, 2.4); solid(x, P('M10 -6L21 -1L10 2Z'), '#f6a82c', 1.4, 1);
      solid(x, ovalPath(10, 7, 3.4, 6), '#e02a2a', 1.3, 1); oval(x, 4, -5, 2.6, 2.8, '#fff', 1); oval(x, 4.8, -5, 1.3, 1.5, INK, 0);
      for (const a of [-7, -1, 5]) leaf(x, a, 17, 13, 3.2, -1.4, '#c4642a', 0.9);
    },
    x => { // Legrad: a boat where two rivers meet
      line(x, [[0, 4], [0, -21]], 3.4, INK); line(x, [[0, 4], [0, -21]], 1.6, '#c8884a');
      solid(x, P('M2 -20Q18 -8 14 2H2Z'), CREAM, 1.5, 1.8); solid(x, P('M-2 -15Q-13 -6 -11 2H-2Z'), '#d62a22', 1.5, 1.4);
      solid(x, P('M-17 4H18Q14 13 7 13H-8Q-15 12 -17 4Z'), '#a8683a', 1.6, 1.8);
      for (const b of [15, 20]) { curve(x, `M-14 ${b}q5 -4 9.5 0t9.5 0t9.5 0`, 3.6, INK); curve(x, `M-14 ${b}q5 -4 9.5 0t9.5 0t9.5 0`, 1.8, '#8ad4f0'); }
    },
    x => { // Virje: grapes
      for (const [a, b] of [[-8, -4], [0, -5], [8, -4], [-4, 3], [4, 3], [-8, 3.5], [8, 3.5], [0, 10], [-5, 9], [5, 9], [0, 17]]) solid(x, ovalPath(a, b, 4.8, 4.8), '#7a4ab0', 1.3, 1.5, 0.3, 0.5);
      line(x, [[0, -8], [2, -20]], 2.6, INK); leaf(x, 1, -11, 18, 7, -2.7, '#5aa03c', 1.2); leaf(x, 1, -12, 17, 7, -0.4, '#8ac44a', 1.2);
    },
    x => { // Molve: the flame of the gas wells
      solid(x, P('M0 17Q-16 14 -13 0Q-12 -7 -6 -11Q-6 -4 -2 -4Q-6 -15 4 -24Q3 -13 10 -7Q15 0 12 8Q9 16 0 17Z'), '#e8502a', 1.7, 2.2);
      solid(x, P('M0 14Q-9 12 -6 3Q-3 5 -2 1Q0 -5 4 -8Q3 -1 7 4Q9 13 0 14Z'), '#ffd23c', 1.1, 1.2);
    },
    x => { // Drnje: a catfish from the lake
      solid(x, P('M-12 0L-22 -9L-20 9Z'), '#4a7a9a', 1.5, 1.4); solid(x, P('M-15 0Q-4 -14 10 -8Q21 -2 17 5Q6 13 -6 7Z'), '#6aa4c0', 1.7, 2.4);
      solid(x, P('M-3 -9L5 -17L7 -9Z'), '#4a7a9a', 1.3, 1); oval(x, 11, -2.5, 2.4, 2.6, '#fffdf0', 1); oval(x, 11.6, -2.5, 1.2, 1.3, INK, 0);
      curve(x, 'M16 3Q24 2 23 10', 1.5, INK); curve(x, 'M13 6Q18 9 15 16', 1.5, INK); curve(x, 'M-14 17q5 -4 10 0t10 0t10 0', 1.8, '#dff4fa');
    },
  ];
  const CREST_W = 64, CREST_H = 74;
  function crestOn(x, team) { // round (0, 0), 64 x 74
    const [shirt, shorts, , trim] = team.kit, shield = P('M-27 -31Q0 -38 27 -31V2Q26 24 0 34Q-26 24 -27 2Z');
    solid(x, shield, '#f0b830', 2.2, 2.4);
    const field = P('M-22.5 -26.500Q0 -32.5 22.5 -26.500V1.500Q21.5 20 0 28.500Q-21.5 20 -22.5 1.500Z');
    x.save(); x.clip(field);
    x.fillStyle = css(shirt); x.fillRect(-30, -40, 60, 80);
    x.fillStyle = css(contrast(shirt, shorts) > 100 ? shorts : trim); x.globalAlpha = 0.85; x.fillRect(0, -40, 30, 80); x.globalAlpha = 1;
    x.fillStyle = grad(x, -20, -30, 20, 30, 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)', 'rgba(30,10,40,0.3)'); x.fillRect(-30, -40, 60, 80);
    x.restore();
    paint(x, field, null, 1.5);
    x.save(); x.translate(0, 0.5); x.scale(0.92, 0.92); EMBLEMS[team.id](x); x.restore();
  }

  // ---- boards ----

  function plank(x, w, h) {
    solid(x, boxPath(2, 2, w - 5, h - 6, 11), grad(x, 0, 0, 0, h, '#c07c40', '#8a4c24'), 2.4, 3);
    const R = rng(w); for (let i = 0; i < 7; i++) curve(x, `M${10 + R() * Math.max(1, w - 80)} ${9 + R() * (h - 22)}q20 ${R() * 4 - 2} ${34 + R() * 26} 0`, 1.1, 'rgba(70,30,12,0.4)');
    x.lineWidth = 1.2; x.strokeStyle = GOLD; x.stroke(boxPath(6.5, 6.5, w - 14, h - 15, 7));
  }
  function ribbon(x, w, h) {
    for (const s of [1, -1]) { x.save(); if (s < 0) { x.translate(w, 0); x.scale(-1, 1); } solid(x, P(`M70 22L4 28L22 ${h / 2 + 8}L6 ${h - 4}L84 ${h - 8}Z`), '#a81c1c', 2, 3); paint(x, P(`M54 ${h - 14}L84 ${h - 14}L84 ${h}Z`), '#5a0e10', 1.6); x.restore(); }
    solid(x, P(`M54 9Q${w / 2} -3 ${w - 54} 9L${w - 54} ${h - 14}Q${w / 2} ${h - 26} 54 ${h - 14}Z`), grad(x, 0, 2, 0, h - 14, '#f04a38', '#cc241e'), 2.4, 3.4);
    for (const q of [16, h - 22]) curve(x, `M58 ${q}Q${w / 2} ${q - 12} ${w - 58} ${q}`, 1.6, GOLD);
    for (const a of [84, w - 84]) flower(x, a, h / 2 - 6, 9, CREAM, '#f6c42c');
  }
  // the chosen line of a menu
  function bar(x, w, h) {
    solid(x, boxPath(3, 2, w - 6, h - 5, h / 2 - 3), grad(x, 0, 0, 0, h, '#f0503c', '#c4241e'), 2, 2.6);
    for (const a of [h / 2 + 1, w - h / 2 - 1]) flower(x, a, h / 2 - 0.5, h * 0.25, CREAM, '#f6c42c');
  }
  function radarBoard(x, w, h) {
    solid(x, boxPath(1.5, 1.5, w - 3, h - 3, 6), grad(x, 0, 0, 0, h, '#c07c40', '#8a4c24'), 2, 2.4);
    const m = 6; paint(x, boxPath(m, m, w - m * 2, h - m * 2, 2), '#4a9e40', 1.5);
    x.strokeStyle = 'rgba(255,250,230,0.8)'; x.lineWidth = 1.1;
    x.strokeRect(m + 1.5, m + 1.5, w - m * 2 - 3, h - m * 2 - 3); line(x, [[w / 2, m + 1], [w / 2, h - m - 1]], 1.1, 'rgba(255,250,230,0.8)');
    x.beginPath(); x.ellipse(w / 2, h / 2, 9, 7, 0, 0, TAU); x.stroke();
    for (const s of [0, 1]) x.strokeRect(s ? w - m - 19 : m + 1.5, h / 2 - 12, 17.5, 24);
  }
  function pad(x, size, color) {
    const c = size / 2;
    solid(x, ovalPath(c, c, c - 3, c - 3), '#c07c40', 2.4, 3); solid(x, ovalPath(c, c, c - 10, c - 10), color, 2, 5);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(x, c + Math.cos(a) * (c - 6.5), c + Math.sin(a) * (c - 6.5), 1.5, 1.5, GOLD, 0.6); }
  }

  // ---- pieces put on the screen ----

  const pic = (scene, key, x, y, depth = 4990) => scene.add.image(x, y, key).setScale(TS).setScrollFactor(0).setDepth(depth);
  const made = (kind, draw) => (scene, x, y, w, h, depth) => {
    const key = `${kind} ${w}x${h}`;
    if (!scene.textures.exists(key)) image(scene, key, w, h, draw);
    return pic(scene, key, x, y, depth);
  };
  const board = made('board', Brush.panel), sign = made('sign', plank), band = made('ribbon', ribbon), choice = made('bar', bar), radar = made('radar', radarBoard);
  function button(scene, name, x, y, size, color) {
    if (!scene.textures.exists(name)) image(scene, name, size, size, g => pad(g, size, color));
    return pic(scene, name, x, y, 4900);
  }
  function crest(scene, id, x, y, k = 1, depth = 5001) {
    const key = 'crest' + id;
    if (!scene.textures.exists(key)) image(scene, key, CREST_W, CREST_H, g => { g.translate(CREST_W / 2, CREST_H / 2 + 1); crestOn(g, TEAMS[id]); });
    return pic(scene, key, x, y, depth).setScale(TS * k);
  }

  // big carved letters, each one bobbing on its own; returns them
  const LW = 130, LH = 178, COLORS = ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'];
  let ruler = null;
  function title(scene, word, y, k, gap = 6) {
    if (!ruler) [, ruler] = Brush.canvas(1, 1);
    ruler.font = '128px ' + FONT;
    const wide = [...word].map(ch => ruler.measureText(ch).width + gap);
    let at = (VIEW_W - (wide.reduce((a, b) => a + b, 0) - gap) * k) / 2;
    return [...word].map((ch, i) => {
      const key = `letter ${ch}${i % 4}`;
      if (!scene.textures.exists(key)) image(scene, key, LW, LH, (x, w, h) => Brush.letter(x, w, h, ch, COLORS[i % 4], 40 + i));
      const o = pic(scene, key, at + (wide[i] - gap) * k / 2, y, 5003).setScale(TS * k).setAngle(i % 2 ? 2.4 : -2.4);
      at += wide[i] * k;
      scene.tweens.add({ targets: o, y: y - 7, angle: -o.angle, duration: 900 + i * 40, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return o;
    });
  }

  // a player painted large; the same key is painted again for another man
  function player(scene, key, team, role, { x, y, k, face = Math.PI / 2 - 0.4, pose = { name: 'run', phase: -1 }, mood = 'calm', opponent = null, depth = 4995 }) {
    const outfit = dressUp(opponent ? [opponent, team] : [team]).pop(), kit = role ? outfit.field : outfit.keeper;
    const w = 150 * k, h = 165 * k, feet = 130 * k;
    image(scene, key, w, h, g => { g.translate(w / 2, feet); People.portrait(g, People.LOOKS[team.id][role], kit, pose, face, mood, k); });
    return pic(scene, key, x, y, depth).setOrigin(0.5, feet / h);
  }

  return { pic, board, sign, band, choice, radar, button, crest, title, player };
})();
