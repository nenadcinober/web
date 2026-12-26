// Light and dark. Every frame the lights near the camera are added up on a small canvas, over the
// colour of the hour, and the canvas is laid over the picture so that it multiplies what is under it.
class Lights {
    constructor(scene, dark) {
        this.scene = scene; this.under = dark; this.fixed = []; this.moving = [];
        if (scene.textures.exists('lightmap')) scene.textures.remove('lightmap');
        this.tex = scene.textures.createCanvas('lightmap', 16, 16);
        this.img = scene.add.image(0, 0, 'lightmap').setOrigin(0).setDepth(90000).setBlendMode('MULTIPLY');
        scene.events.once('shutdown', () => scene.textures.remove('lightmap'));
    }
    add(x, y, r, color, wave) { this.fixed.push({ x, y, r, color, wave }); }
    now(x, y, r, color) { this.moving.push({ x, y, r, color }); }

    static dot(color) {
        const all = Lights.dots || (Lights.dots = {});
        if (!all[color]) {
            const [c, x] = Brush.canvas(64, 64, 1), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), v = parseInt(color.slice(1), 16);
            for (const [t, a] of [[0, 1], [0.35, 0.8], [0.62, 0.4], [0.84, 0.1], [1, 0]]) g.addColorStop(t, `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`);
            x.fillStyle = g; x.fillRect(0, 0, 64, 64); all[color] = c;
        }
        return all[color];
    }
    // the colour of the open country through the day; night is how dark it is, 0 to 1
    static sky(minutes) {
        const h = minutes / 60, keys = [[0, 92, 104, 176, 1], [4.5, 92, 104, 176, 1], [6, 232, 176, 190, 0.35], [7.5, 255, 250, 236, 0], [17, 255, 252, 240, 0], [19, 255, 204, 160, 0.15], [20.5, 160, 124, 186, 0.7], [22, 92, 104, 176, 1], [24, 92, 104, 176, 1]];
        const i = keys.findIndex(k => k[0] > h), a = keys[i - 1], b = keys[i], t = (h - a[0]) / (b[0] - a[0]);
        return a.map((v, k) => v + (b[k] - v) * t).slice(1);
    }

    update(hero, time) {
        const sky = this.under ? [40, 28, 56, 1] : Lights.sky(S.time);
        this.night = sky[3];
        this.img.setVisible(sky[0] + sky[1] + sky[2] < 740);
        const M = 90, P = 6, v = this.scene.cameras.main.worldView, w = Math.ceil((v.width + M * 2) / P), h = Math.ceil((v.height + M * 2) / P);
        if (!this.img.visible || !v.width) { this.moving.length = 0; return; }
        if (this.tex.width !== w || this.tex.height !== h) { this.tex.setSize(w, h); this.img.setTexture('lightmap'); }
        const x0 = v.x - M, y0 = v.y - M, c = this.tex.context;
        this.img.setPosition(x0, y0).setDisplaySize(w * P, h * P);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = `rgb(${sky[0] | 0},${sky[1] | 0},${sky[2] | 0})`; c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'lighter';
        const put = (x, y, r, color, a) => {
            if (x + r < x0 || y + r < y0 || x - r > x0 + w * P || y - r > y0 + h * P) return;
            c.globalAlpha = a; c.drawImage(Lights.dot(color), (x - r - x0) / P, (y - r - y0) / P, r * 2 / P, r * 2 / P);
        };
        put(hero.x, hero.y - 30, this.under ? 330 : 220, '#ffe8c0', this.under ? 0.95 : this.night * 0.5);
        for (const l of this.fixed) {
            const f = l.wave == null ? 1 : 0.86 + 0.08 * Math.sin(time * 9 + l.wave * 3) + 0.06 * Math.sin(time * 17.3 + l.wave * 5);
            put(l.x, l.y, l.r * (0.94 + f * 0.06), l.color, 0.85 * f * this.night);
        }
        for (const l of this.moving) put(l.x, l.y, l.r, l.color, 0.9 * Math.max(0.3, this.night));
        this.moving.length = 0;
        this.tex.refresh();
    }
}
