// Lettering, boards and the HUD. The boards are dark planks with iron corners.
const setupCamera = scene => scene.cameras.main.setOrigin(0).setZoom(K);

// heavy lettering for names and numbers, FONT_B for anything longer
const txt = (scene, x, y, s, size, color = '#efe3c6', extra = {}) =>
  scene.add.text(x, y, s, {
    fontFamily: FONT, fontSize: size + 'px', color, stroke: '#1c1411', strokeThickness: Math.max(3, Math.round(size / 6)), align: 'center', ...extra,
  }).setResolution(RES);
const body = (scene, x, y, s, size, color = '#e6dac0', extra = {}) =>
  txt(scene, x, y, s, size, color, { fontFamily: FONT_B, fontStyle: '800', strokeThickness: 0, ...extra });

const pic = (scene, x, y, key, frame) => scene.add.image(x, y, key, frame).setScale(TS);

const Ui = (() => {
  const { INK, rng, shade, grad, glow, P, box, blob, paint, solid, oval, line, rod, curve, inside, chequers, flag, image, canvas } = Brush;

  function plank(x, w, h, seed = 1) {
    const R = rng(seed), p = box(5, 5, w - 14, h - 14, 5);
    x.fillStyle = 'rgba(10,6,8,.45)'; x.fill(box(10, 11, w - 14, h - 14, 6));
    solid(x, p, '#463426', 2.6, 4);
    inside(x, p, () => {
      const rows = Math.max(1, Math.round((h - 14) / 46)), rh = (h - 14) / rows;
      for (let i = 0; i < rows; i++) {
        x.fillStyle = shade('#463426', R.in(0.84, 1.08)); x.fillRect(5, 5 + i * rh, w, rh);
        for (let k = 0; k < rh / 6; k++) { const y = 5 + i * rh + R() * rh, a = R() * w * 0.7; curve(x, `M${a} ${y}q${w * 0.1} ${R.in(-3, 3)} ${w * R.in(0.15, 0.35)} 0`, 0.9, 'rgba(22,12,8,.38)'); }
        if (i) line(x, [[5, 5 + i * rh], [w, 5 + i * rh]], 1.8, INK);
      }
    });
    x.lineWidth = 1.2; x.strokeStyle = 'rgba(205,178,124,.6)'; x.stroke(box(11, 11, w - 26, h - 26, 3)); paint(x, p, null, 2.6);
    if (h > 90) for (const [a, b, u, v] of [[5, 5, 1, 1], [w - 9, 5, -1, 1], [5, h - 9, 1, -1], [w - 9, h - 9, -1, -1]]) {
      x.save(); x.translate(a, b); x.scale(u, v); solid(x, P('M-3 -3H30V7H7V30H-3Z'), '#5a5751', 1.6, 2); for (const [c, d] of [[2, 2], [22, 2], [2, 22]]) oval(x, c, d, 2, 2, '#8d887d', 0.9); x.restore();
    }
  }
  const board = (scene, x, y, w, h) => {
    const key = `plank${w}x${h}`;
    if (!scene.textures.exists(key)) image(scene, key, w, h, q => plank(q, w, h, w + h));
    return pic(scene, x, y, key);
  };

  // the name of the game, cast in iron and shot through
  function title(x) {
    const s = 'COMMANDO', R = rng(6);
    x.font = '104px ' + FONT; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    const w = x.measureText(s).width, a = 20, b = 112; x.save(); x.scale(Math.min(1, 640 / w), 1);
    for (let i = 10; i >= 0; i--) { x.lineWidth = 11; x.strokeStyle = INK; x.strokeText(s, a + i * 0.5, b + i); }
    for (let i = 9; i > 1; i--) { x.lineWidth = 4; x.strokeStyle = '#5b2a20'; x.strokeText(s, a + i * 0.5, b + i); }
    const [c, y] = canvas(w + 60, 150); y.font = x.font; y.fillText(s, a, b); y.globalCompositeOperation = 'source-atop';
    y.fillStyle = grad(y, 0, 26, 0, b, '#efe2c2', '#cdb78c', '#92764f'); y.fillRect(0, 0, w + 60, 150);
    for (let i = 0; i < 70; i++) { y.fillStyle = R() < 0.5 ? 'rgba(96,58,36,.3)' : 'rgba(255,246,220,.25)'; y.fill(blob(R, R() * w, R.in(20, 118), R.in(3, 22), R.in(1, 5), 8, 0.4)); }
    for (let i = 0; i < 17; i++) { const u = R() * w, v = R.in(34, 110), r = R.in(2, 4.4); oval(y, u, v, r * 1.8, r * 1.7, 'rgba(96,72,48,.8)', 0); oval(y, u, v, r, r, INK, 0); for (let k = 0; k < 3; k++) line(y, [[u, v], [u + R.in(-14, 14), v + R.in(-12, 12)]], 0.9, INK); }
    x.drawImage(c, 0, 0, w + 60, 150); x.lineWidth = 1.8; x.strokeStyle = INK; x.strokeText(s, a, b);
    x.restore();
  }

  function candle(x, h) { // a grave lantern: 40 x 80, standing at 20, 76
    x.translate(20, 76); x.fillStyle = 'rgba(10,6,8,.5)'; x.fill(Brush.ovalPath(2, 0, 17, 4));
    const p = P(`M-11 0L-12 ${-h}Q0 ${-h - 5} 12 ${-h}L11 0Q0 4 -11 0Z`); solid(x, p, '#7e231c', 1.7, 3); inside(x, p, () => { glow(x, 0, -h * 0.6, 18, 'rgba(255,190,90,.95)', 'rgba(255,120,40,0)'); });
    paint(x, P(`M0 ${-h * 0.35}Q-5 ${-h * 0.55} 0 ${-h * 0.95}Q5 ${-h * 0.55} 0 ${-h * 0.35}Z`), '#ffe9ad', 0); paint(x, p, null, 1.7);
    solid(x, P(`M-13 ${-h}L-8 ${-h - 9}H8L13 ${-h}Z`), '#b08d4a', 1.6, 2); line(x, [[0, -h - 16], [0, -h - 9]], 2, INK); line(x, [[-3.4, -h - 13], [3.4, -h - 13]], 2, INK);
  }
  function helmet(x) { // a helmet on a rifle stuck in the ground, 160 x 260
    x.translate(80, 250); x.fillStyle = 'rgba(8,4,8,.5)'; x.fill(Brush.ovalPath(4, 0, 60, 12));
    const R = rng(3); for (let i = 0; i < 22; i++) solid(x, blob(R, R.in(-48, 48), R.in(-6, 6), R.in(5, 12), R.in(4, 8), 8, 0.3), R.pick(['#5a4a3e', '#6b5747', '#4a3d35']), 1.4, 2);
    rod(x, [[0, -4], [0, -96]], 9, 5, '#66635c'); solid(x, P('M-9 -90H9L10 -128Q14 -176 8 -190H-10Q-12 -150 -9 -90Z'), '#7a4a28', 2, 3); solid(x, box(-8, -122, 16, 18, 2), '#4a4844', 1.6, 2); solid(x, P('M8 -118L30 -92L20 -86L4 -106Z'), '#3a3733', 1.8, 2);
    const h = P('M-46 -174Q-50 -240 0 -242Q50 -240 46 -174Q0 -156 -46 -174Z'); solid(x, h, '#475833', 2.6, 8);
    inside(x, h, () => { for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#34452ab0' : '#8f916090'; x.fill(blob(R, R.in(-46, 46), R.in(-240, -168), 12, 7, 8, 0.3)); } }); paint(x, h, null, 2.6); curve(x, 'M-46 -182Q0 -164 46 -182', 2, INK); chequers(x, -9, -218, 6);
    curve(x, 'M-34 -168Q-30 -140 -12 -134M34 -168Q30 -146 12 -138', 3, '#2a1c14');
  }

  function bakePages(scene) {
    image(scene, 'title', 700, 150, title); image(scene, 'candle', 40, 80, x => candle(x, 38)); image(scene, 'candle2', 40, 80, x => candle(x, 26)); image(scene, 'helmet', 160, 260, helmet);
    image(scene, 'flag', 144, 76, x => { flag(x, 2, 2, 140, 70); paint(x, box(2, 2, 140, 70), null, 2); });
    image(scene, 'marko-big', 340, 300, x => Figures.portrait(x, 150, 262, 4.9, 0.55));
    image(scene, 'light', 128, 128, x => glow(x, 64, 64, 64, 'rgba(255,176,80,.8)', 'rgba(255,120,30,0)'), 1);
    image(scene, 'vignette', W, H, x => { const g = x.createRadialGradient(W / 2, H / 2, 330, W / 2, H / 2, 690); g.addColorStop(0, 'rgba(14,8,16,0)'); g.addColorStop(1, 'rgba(14,8,16,.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }, 0.5);
    image(scene, 'bar', W, 56, x => {
      x.fillStyle = 'rgba(10,6,8,.4)'; x.fillRect(0, 44, W, 6);
      for (let a = 0, k = 0; a < W; a += 256, k++) { x.save(); x.translate(a, 0); solid(x, box(-2, -6, 260, 50, 0), shade('#463426', k % 2 ? 0.94 : 1.04), 1.8, 3); const R = rng(k); for (let i = 0; i < 9; i++) curve(x, `M${R() * 160} ${R.in(2, 42)}q30 ${R.in(-3, 3)} ${R.in(40, 90)} 0`, 0.9, 'rgba(22,12,8,.4)'); for (const b of [7, 37]) oval(x, 6, b, 1.9, 1.9, '#8d887d', 0.9); x.restore(); }
      line(x, [[0, 44], [W, 44]], 2.6, INK); line(x, [[0, 41], [W, 41]], 1, 'rgba(205,178,124,.6)');
      solid(x, Brush.ovalPath(31, 27, 25, 25), '#2f2620', 2.4, 3); inside(x, Brush.ovalPath(31, 27, 23, 23), () => { x.fillStyle = '#8a5a44'; x.fillRect(0, 0, 60, 60); Figures.portrait(x, 28, 88, 1.75, 1.2); }); paint(x, Brush.ovalPath(31, 27, 24, 24), null, 2.2, '#b08d4a'); paint(x, Brush.ovalPath(31, 27, 25.6, 25.6), null, 1.4);
      solid(x, box(148, 11, 164, 22, 4), '#1d1512', 1.8, 0);
      const d = Things.draw('grenade'); x.save(); x.translate(640, 7); x.scale(1.6, 1.6); d(x); x.restore();
      x.save(); x.translate(728, 40); x.scale(0.62, 0.62); oval(x, 0, -34, 9, 9.4, '#d3a07a', 2); solid(x, P('M-9 -34Q-10 -47 0 -47Q10 -47 9 -34Q7 -41 0 -41Q-7 -41 -9 -34Z'), '#332b33', 2, 0); solid(x, P('M-15 2Q-15 -23 0 -23Q15 -23 15 2Z'), '#6f7a8c', 2, 3); x.restore();
    });
    image(scene, 'track', 30, 560, x => {
      solid(x, box(9, 34, 12, 516, 6), '#1d1512', 1.6, 0); line(x, [[15, 42], [15, 542]], 2, 'rgba(205,178,124,.35)'); for (let y = 60; y < 540; y += 30) line(x, [[12, y], [18, y]], 1.2, 'rgba(205,178,124,.5)');
      solid(x, P('M3 34V14H7V9H11V14H13V9H17V14H19V9H23V14H27V34Z'), '#a2937a', 1.7, 2); paint(x, P('M12 34V25Q15 20 18 25V34Z'), '#1a1210', 1);
    });
    image(scene, 'pin', 24, 24, x => { solid(x, Brush.ovalPath(12, 12, 9, 9), '#a92a22', 1.7, 2.6); oval(x, 9.6, 9.4, 2.4, 2, 'rgba(255,240,210,.7)', 0); });
  }

  // the picture of a place, painted when first needed; shown whole, or a band of it as a card w x h
  function place(scene, i) {
    const key = 'place' + i;
    if (!scene.textures.exists(key)) image(scene, key, W, H, Places.list[i]);
    return pic(scene, 0, 0, key).setOrigin(0);
  }
  function card(scene, i, x, y, w, h) {
    const s = w / W, top = Places.bands[i];
    return place(scene, i).setScale(TS * s).setCrop(0, top * RES, W * RES, h / s * RES).setPosition(x, y - top * s);
  }

  // The HUD. set() is called every frame with what it has to show.
  class Hud {
    constructor(scene, name) {
      const fix = (o, d = 100) => o.setScrollFactor(0).setDepth(d);
      fix(pic(scene, 0, 0, 'bar').setOrigin(0));
      this.hearts = [0, 1, 2].map(i => fix(pic(scene, 78 + i * 25, 22, 'heart')));
      this.hp = fix(scene.add.graphics()); this.shown = 100;
      fix(txt(scene, 476, 21, name, 19, '#e9c77c').setOrigin(0.5));
      this.bombs = fix(txt(scene, 670, 21, '', 19).setOrigin(0, 0.5)); this.saved = fix(txt(scene, 742, 21, '', 19).setOrigin(0, 0.5));
      this.score = fix(txt(scene, W - 14, 21, '', 23, '#e9c77c').setOrigin(1, 0.5));
      this.weapon = fix(txt(scene, W / 2, 66, '', 19, '#f0c46a').setOrigin(0.5));
      fix(pic(scene, W - 20, 340, 'track')).setAlpha(0.92); this.pin = fix(pic(scene, W - 20, 600, 'pin'));
    }
    set({ lives, hp, bombs, saved, score, weapon, way }) {
      this.hearts.forEach((h, i) => i < lives ? h.setTint(0xffffff).setAlpha(1) : h.setTint(0x2a2222).setAlpha(0.7));
      this.shown += (Math.max(0, hp) - this.shown) * 0.16;
      const g = this.hp.clear(), f = Math.max(0, hp) / 100;
      g.fillStyle(0xd9b98a).fillRect(152, 15, 156 * this.shown / 100, 14); // what was just lost drains away behind
      g.fillStyle(f > 0.5 ? 0x6f8440 : f > 0.25 ? 0xb98a2e : 0xa92a22).fillRect(152, 15, 156 * f, 14); g.fillStyle(0xffffff, 0.2).fillRect(152, 16, 156 * f, 4);
      this.bombs.setText('' + bombs); this.saved.setText('' + saved); this.score.setText(String(score).padStart(7, '0')); this.weapon.setText(weapon);
      this.pin.y = 604 - 500 * way;
    }
  }

  // a flag that waves: a row of narrow slices, each a little behind the one before
  class Flag {
    constructor(scene, x, y, s = 1, depth = 5) {
      this.x = x; this.y = y; this.s = s; this.n = 24; const fw = scene.textures.getFrame('flag').width;
      const tex = scene.textures.get('flag'), sw = fw / this.n;
      this.bits = [...Array(this.n).keys()].map(i => { if (!tex.has('s' + i)) tex.add('s' + i, 0, i * sw, 0, sw + 1, tex.getSourceImage().height); return scene.add.image(0, 0, 'flag', 's' + i).setOrigin(0, 0.5).setScale(TS * s).setDepth(depth); });
      this.step = 144 / this.n * s;
    }
    update(t) { this.bits.forEach((b, i) => { const k = i / this.n, a = t / 260 - k * 6; b.setPosition(this.x + i * this.step, this.y + 36 * this.s + Math.sin(a) * 7 * k * this.s); const l = Math.round(214 + 41 * Math.cos(a)); b.setTint((l << 16) | (l << 8) | l); }); }
  }

  // lights that flicker, and the sparks that rise from a fire
  function lantern(scene, x, y, key, s = 1) {
    const g = scene.add.image(x, y - 24 * s, 'light').setBlendMode('ADD').setScale(1.1 * s).setAlpha(0.7); pic(scene, x, y, key).setOrigin(0.5, 76 / 80).setScale(TS * s);
    scene.tweens.add({ targets: g, alpha: 0.42, scale: 0.9 * s, duration: 260 + (x * 7) % 190, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  const embers = (scene, y0, y1, freq = 130) => scene.add.particles(0, 0, 'ember', { x: { min: 0, max: W }, y: { min: y0, max: y1 }, speedX: { min: 8, max: 40 }, speedY: { min: -60, max: -18 }, lifespan: { min: 2500, max: 6000 }, scale: { start: TS * 0.9, end: 0 }, alpha: { start: 0.95, end: 0 }, frequency: freq, blendMode: 'ADD' });
  const vignette = scene => scene.add.image(0, 0, 'vignette').setOrigin(0).setScale(2); // baked at half size
  const pulse = (scene, o) => { scene.tweens.add({ targets: o, alpha: 0.35, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.InOut' }); return o; };

  return { board, bakePages, place, card, Hud, Flag, lantern, embers, vignette, pulse };
})();
