'use strict';

// Turns the painters' work into textures. Small things are painted once when the game starts; people
// and monsters are painted when a floor first needs them, and thrown away when it no longer does.

const Art = D.Art = (() => {
  const { canvas, register, sheet, image, glow, grad } = Brush;
  const PICTURES = { ...Props.PICTURES, ...Village.PICTURES };
  const iconURL = {};
  // world units per figure unit, and how much bigger the three bosses are painted
  const FIGURE = 1.12, BOSS = 1.75;
  const FLAMES = 8;

  // soft lights: they are only ever tinted and stretched, so they need no detail
  function soft(scene, key, w, h, draw) { const [c, x] = canvas(w, h, 1); draw(x); register(scene, key, c); }

  function generateAll(scene) {
    for (const key of Object.keys(Props.PICTURES)) ensure(scene, key);
    for (const [name, draw] of Object.entries(Props.ICONS)) {
      const [c, x] = canvas(48, 48, 2);
      draw(x);
      iconURL[name] = c.toDataURL();
      register(scene, 'icon_' + name, c);
    }
    sheet(scene, 'flame', Array.from({ length: FLAMES }, (_, i) => 'f' + i), 44, 60, RES, (x, n, i) => { x.translate(22, 52); Props.flame(x, i, FLAMES); });
    scene.anims.create({ key: 'flame', frames: Array.from({ length: FLAMES }, (_, i) => ({ key: 'flame', frame: 'f' + i })), frameRate: 12, repeat: -1 });
    soft(scene, 'glow', 64, 64, x => glow(x, 32, 32, 32, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
    soft(scene, 'spark', 8, 8, x => glow(x, 4, 4, 4, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
    soft(scene, 'shadow', 48, 22, x => { x.scale(1, 22 / 48); glow(x, 24, 24, 24, 'rgba(6,0,14,0.62)', 'rgba(6,0,14,0)'); });
    soft(scene, 'ring', 128, 128, x => { for (const [w, a] of [[14, 0.2], [7, 0.45], [2.6, 1]]) { x.lineWidth = w; x.strokeStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke(); } });
  }

  function ensure(scene, key) {
    if (scene.textures.exists(key)) return;
    const [w, h, ax, ay, draw] = PICTURES[key];
    image(scene, key, w, h, x => { x.translate(ax, ay); draw(x); });
  }
  // a picture standing on x, y
  function place(scene, key, x, y) {
    ensure(scene, key);
    const [w, h, ax, ay] = PICTURES[key];
    return scene.add.image(x, y, key).setOrigin(ax / w, ay / h).setScale(TS);
  }
  // turns a placed picture into another one standing on the same spot
  function change(img, key) { const [w, h, ax, ay] = PICTURES[key]; img.setTexture(key).setOrigin(ax / w, ay / h); }

  // The sheet with every picture of somebody; shown at scale TS it has its size in the world.
  function figure(scene, who, weapon) {
    const boss = !!D.BOSSES[who], key = 'fig_' + who + (weapon ? '_' + weapon : ''), k = FIGURE * (boss ? BOSS : 1);
    if (!scene.textures.exists(key)) sheet(scene, key, D.CLASSES[who] ? Poses.HERO_NAMES : Poses.NAMES, Figures.FW, Figures.FH, k * RES, (x, name) => Figures.draw(x, who, name, weapon));
    return key;
  }
  const ORIGIN = [Figures.AX / Figures.FW, Figures.AY / Figures.FH];
  function stand(scene, fig, x, y, frame = 'idle0') { return scene.add.sprite(x, y, fig, frame).setOrigin(...ORIGIN).setScale(TS); }

  // throws away the sheets that nobody on this floor needs
  function tidy(scene, keep) {
    for (const key of scene.textures.getTextureKeys()) if (key.startsWith('fig_') && !keep.has(key)) { const c = scene.textures.get(key).getSourceImage(); scene.textures.remove(key); c.width = c.height = 0; }
  }

  // a hero for the main menu
  function portrait(cls) {
    const [c, x] = canvas(170, 150, 2);
    x.translate(80, 142); x.scale(1.95, 1.95); x.translate(-Figures.AX, -Figures.AY);
    Figures.draw(x, cls, 'idle0', D.CLASSES[cls].weapons[0].icon);
    return c.toDataURL();
  }

  // the name of the game in carved letters, the second word on fire
  function title() {
    const [c, x] = canvas(760, 250, 1.5);
    const word = (text, y, size, col, w) => {
      let a = (760 - w * text.length) / 2;
      [...text].forEach((ch, i) => { x.save(); x.translate(a + i * w + w / 2, y + Math.sin(i * 1.7) * 4); x.rotate(Math.sin(i * 2.3) * 0.05); x.scale(size / 100, size / 100); x.translate(-64, -84); Brush.letter(x, 128, 160, ch, col, i + 3); x.restore(); });
    };
    word('DUDEKOV', 72, 94, '#f2bc34', 78);
    for (let i = 0; i < 9; i++) { x.save(); x.translate(136 + i * 61, 232); const s = 2.1 + Math.sin(i * 2.1) * 0.5; x.scale(s, s); Props.flame(x, i % FLAMES, FLAMES); x.restore(); }
    word('PAKEL', 184, 100, '#e63a30', 92);
    return c.toDataURL();
  }

  // Behind the menu: the village asleep on top, and what the witches have opened underneath it.
  function menuPicture() {
    const { P, solid, oval, line, paint, starPath, shade } = Brush, W = 1280, H = 800, [c, x] = canvas(W, H, 1.25), R = Brush.rng(77);
    x.fillStyle = grad(x, 0, 0, 0, 330, '#141a4a', '#2c3a86', '#7a4a8a', '#d8705a'); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) solid(x, starPath(R() * W, R() * 210, 1.6 + R() * 2.6), '#ffe9a0', 0.4, 0);
    glow(x, 1010, 92, 150, 'rgba(255,236,170,0.55)', 'rgba(255,236,170,0)'); solid(x, Brush.ovalPath(1010, 92, 42, 42), '#ffe9a8', 2, 3); for (const [a, b, r] of [[998, 82, 7], [1022, 102, 5], [1014, 76, 4]]) oval(x, a, b, r, r * 0.8, 'rgba(210,160,80,0.5)', 0);
    x.save(); x.translate(905, 96); x.rotate(-0.12); x.scale(0.62, 0.62); x.translate(-58, -60); Figures.draw(x, 'shaman', 'leap'); x.restore();
    for (const [y, col] of [[292, '#3a3a72'], [322, '#2c5a4a']]) { x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 40) x.lineTo(a, y + Math.sin(a / 130 + y) * 15 + Math.sin(a / 57) * 6); x.lineTo(W, H); x.fillStyle = col; x.fill(); }
    Motifs.church(x, 236, 376, 0.72, Brush.rng(5)); Motifs.house(x, -36, 380, 0.96, Brush.rng(6), { stork: true }); Motifs.house(x, 890, 380, 0.94, Brush.rng(7), { shutter: '#2f6ab0' });
    for (const [a, s] of [[470, 60], [846, 62], [1190, 72], [224, 46]]) Motifs.fruitTree(x, a, 386, s, R);
    // the hill cut open
    solid(x, P(`M-20 378Q300 356 640 380T1300 374V820H-20Z`), grad(x, 0, 370, 0, H, '#4f9a42', '#6a4a3a', '#4a2a3a', '#2a1228'), 3, 3, 0.2, 0.1);
    for (let i = 0; i < 150; i++) { const a = R() * W; line(x, [[a, 384], [a + R() * 8 - 4, 372 - R() * 8]], 2, R() < 0.5 ? '#6fb452' : '#3f7e3c'); }
    const hole = P('M96 430Q340 398 640 418T1190 428Q1262 560 1206 720Q1180 800 1130 820H140Q60 720 60 600Q56 480 96 430Z');
    solid(x, hole, '#1c0a1e', 3, 5, 0.4, 0.2); x.save(); x.clip(hole);
    glow(x, 640, 860, 720, 'rgba(255,110,30,0.95)', 'rgba(160,20,40,0)');
    for (let i = 0; i < 26; i++) { x.save(); x.translate(60 + i * 47, 816); const s = 2.2 + R() * 2.2; x.scale(s, s); Props.flame(x, i % FLAMES, FLAMES); x.restore(); }
    for (let i = 0; i < 40; i++) { const a = 60 + R() * 1160, r = 14 + R() * 26, t = a < 640 ? 1 : -1; solid(x, P(`M${a - r * 0.4} ${410 + R() * 12}L${a + t * 3} ${440 + r * 1.6}L${a + r * 0.4} 412Z`), shade('#5a3450', 0.8 + R() * 0.5), 1.6, 2); }
    for (const [who, a, b, s, flip] of [['imp', 150, 640, 1.7, 1], ['skeleton', 118, 770, 1.7, 1], ['goatman', 1150, 660, 1.8, -1], ['zombie', 1180, 782, 1.7, -1]]) { x.save(); x.translate(a, b); x.scale(s * flip, s); x.translate(-Figures.AX, -Figures.AY); Figures.draw(x, who, 'wind1'); x.restore(); }
    x.restore(); paint(x, hole, null, 3.4);
    x.fillStyle = 'rgba(20,8,30,0.28)'; x.fillRect(0, 0, W, H);
    return c.toDataURL('image/jpeg', 0.88);
  }

  return { title, menuPicture, generateAll, place, change, figure, stand, tidy, portrait, iconURL };
})();
