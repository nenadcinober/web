'use strict';

// Light and dark. Every frame the lights near the camera are added up on a small canvas, over the
// colour of the dark itself, and the canvas is laid over the picture so that it multiplies what is
// under it: what no light reaches goes dark.

D.Lights = class {
  constructor(scene, theme) {
    const A = { town: ['#707ab4', null, 0], crypt: ['#0c0814', '#fff0da', 484], caves: ['#060e14', '#f2f4dc', 484], hell: ['#14060a', '#ffe6d0', 484] }[theme];
    [this.dark, this.lamp, this.lampR] = A;
    this.scene = scene; this.fixed = []; this.moving = [];
    this.key = 'lightmap';
    if (scene.textures.exists(this.key)) scene.textures.remove(this.key);
    this.tex = scene.textures.createCanvas(this.key, 16, 16);
    this.img = scene.add.image(0, 0, this.key).setOrigin(0).setDepth(90000).setBlendMode('MULTIPLY');
    scene.events.once('shutdown', () => scene.textures.remove(this.key));
  }

  // a light that stays where it is; wave makes it flicker
  add(l) { this.fixed.push(l); return l; }
  remove(l) { const i = this.fixed.indexOf(l); if (i >= 0) this.fixed.splice(i, 1); }
  // a light for this step of the game only: step() starts the next one, so a paused game stays lit
  step() { this.moving.length = 0; }
  now(x, y, r, color) { this.moving.push({ x, y, r, color }); }

  static dot(color) {
    const all = D.Lights.dots || (D.Lights.dots = {});
    if (!all[color]) {
      const [c, x] = Brush.canvas(64, 64, 1), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), v = parseInt(color.slice(1), 16), at = a => `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`;
      for (const [t, a] of [[0, 1], [0.35, 0.8], [0.62, 0.4], [0.84, 0.1], [1, 0]]) g.addColorStop(t, at(a));
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      all[color] = c;
    }
    return all[color];
  }

  update(hero, time) {
    // the camera still has to move this frame, so the map reaches a little beyond what it shows
    const M = 90, S = 6, v = this.scene.cameras.main.worldView, w = Math.ceil((v.width + M * 2) / S), h = Math.ceil((v.height + M * 2) / S);
    if (w < 2 || h < 2 || !v.width) return;
    if (this.tex.width !== w || this.tex.height !== h) { this.tex.setSize(w, h); this.img.setTexture(this.key); }
    const x0 = v.x - M, y0 = v.y - M, c = this.tex.context;
    this.img.setPosition(x0, y0).setDisplaySize(w * S, h * S);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = this.dark; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const put = (x, y, r, color, a) => {
      if (x + r < x0 || y + r < y0 || x - r > x0 + w * S || y - r > y0 + h * S) return;
      c.globalAlpha = a; c.drawImage(D.Lights.dot(color), (x - r - x0) / S, (y - r - y0) / S, r * 2 / S, r * 2 / S);
    };
    if (this.lamp) put(hero.x, hero.y - 30, this.lampR, this.lamp, 1);
    for (const l of this.fixed) {
      const f = l.wave == null ? 1 : 0.86 + 0.08 * Math.sin(time * 9 + l.wave * 3) + 0.06 * Math.sin(time * 17.3 + l.wave * 5);
      put(l.x, l.y, l.r * (0.94 + f * 0.06), l.color, 0.85 * f);
    }
    for (const l of this.moving) put(l.x, l.y, l.r, l.color, 0.9);
    this.tex.refresh();
  }
};
