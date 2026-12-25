// The light in the pictures: it falls from above, a little from the left. Painted shapes are rounded
// off by it (relief), everything standing throws a shadow back and to the right (Cast), the ground
// rises and falls (roll), and the edges of the picture lie darker than its middle (veil).
const Light = (() => {
    const { K, canvas, rng, glow, grad } = Brush;
    const DX = 0.4, DY = 0.92; // how much of the light comes from the left and from above

    // ---- round shapes -----------------------------------------------------------------------------
    // the mean over 2r + 1 points in a row, twice, which is close to a soft blur; full: beyond the edges
    // the picture goes on, instead of there being nothing
    function blur(a, w, h, r, full) {
        const row = new Float32Array(Math.max(w, h));
        const pass = (from, step, n) => {
            let sum = 0;
            for (let i = 0; i < n; i++) row[i] = a[from + i * step];
            for (let i = 0; i < r && i < n; i++) sum += row[i];
            for (let i = 0; i < n; i++) { if (i + r < n) sum += row[i + r]; if (i > r) sum -= row[i - r - 1]; a[from + i * step] = sum / (full ? Math.min(n - 1, i + r) - Math.max(0, i - r) + 1 : 2 * r + 1); }
        };
        for (let k = 0; k < 2; k++) { for (let y = 0; y < h; y++) pass(y * w, 1, w); for (let x = 0; x < w; x++) pass(x, w, h); }
    }
    // Rounds off every shape in the picture: each patch of colour between two ink lines swells a little
    // and the whole figure swells more, and the light falls on that. r is how wide the edges turn, in
    // units of the picture; px how many of its points make a unit; full: the picture has no outline of its own.
    function relief(c, r = 3, px = K, full = false) {
        const x = c.getContext('2d'), w = c.width, h = c.height, img = x.getImageData(0, 0, w, h), d = img.data, n = w * h;
        const cell = new Float32Array(n), body = new Float32Array(n), ink = new Float32Array(n);
        for (let i = 0, j = 0; i < n; i++, j += 4) {
            const a = d[j + 3] / 255; if (!a) continue;
            const lum = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11;
            body[i] = a; cell[i] = ink[i] = a * Math.min(1, Math.max(0, (lum - 38) / 40));
        }
        const r1 = Math.max(1, Math.round(r * px * 0.5)), r2 = Math.max(2, Math.round(r * px * 1.7));
        blur(cell, w, h, r1, full); if (full) body.fill(1); else blur(body, w, h, r2);
        for (let y = 0; y < h; y++) for (let u = 0, i = y * w; u < w; u++, i++) {
            const j = i * 4; if (!d[j + 3]) continue;
            const slope = m => ((u + 1 < w ? m[i + 1] : full ? m[i] : 0) - (u ? m[i - 1] : full ? m[i] : 0)) * DX + ((y + 1 < h ? m[i + w] : full ? m[i] : 0) - (y ? m[i - w] : full ? m[i] : 0)) * DY;
            const l = Math.max(-1, Math.min(1, slope(cell) * r1 * 0.7 + slope(body) * r2 * 0.9)) * (0.2 + 0.8 * ink[i]);
            if (l > 0) { d[j] += (255 - d[j]) * l * 0.5; d[j + 1] += (250 - d[j + 1]) * l * 0.44; d[j + 2] += (214 - d[j + 2]) * l * 0.3; }
            else { d[j] *= 1 + l * 0.56; d[j + 1] *= 1 + l * 0.64; d[j + 2] *= 1 + l * 0.42; }
        }
        x.putImageData(img, 0, 0);
        return c;
    }

    // ---- shadows ------------------------------------------------------------------------------------
    // a point y above the feet falls at LEAN * y to the right and FLAT * y up
    const LEAN = 0.62, FLAT = 0.36, TINT = 0x140c2c;
    // Phaser knows no slanted pictures, but a turn, a stretch and another turn come to the same
    const SLANT = (() => {
        const e = (1 + FLAT) / 2, f = (1 - FLAT) / 2, g = -LEAN / 2, h = LEAN / 2, q = Math.hypot(e, h), r = Math.hypot(f, g), a = Math.atan2(g, f), b = Math.atan2(h, e);
        return { outer: (b + a) / 2, inner: (b - a) / 2, sx: q + r, sy: q - r };
    })();
    // The shadow of an image. Call follow() after the image has changed; foot is how far its feet are
    // above its lower edge, lift how high it is off the ground.
    class Cast {
        constructor(scene, im, depth, dark = 0.34) {
            this.im = im;
            this.box = scene.add.container(im.x, im.y).setRotation(SLANT.outer).setScale(SLANT.sx, SLANT.sy).setDepth(depth);
            this.pic = scene.add.image(0, 0, im.texture.key).setRotation(SLANT.inner).setTintFill(TINT).setAlpha(dark)
                .setVisible(scene.sys.renderer.type === Phaser.WEBGL); // the canvas renderer can't tint
            this.box.add(this.pic);
        }
        follow(foot = 0, lift = 0) {
            const { im, box, pic } = this;
            if (pic.texture !== im.texture) pic.setTexture(im.texture.key);
            pic.setOrigin(im.originX, im.originY - foot / im.height).setScale(im.scaleX, im.scaleY).setFlipX(im.flipX);
            box.setPosition(im.x + lift * LEAN, im.y - foot * im.scaleY - lift * FLAT).setVisible(im.visible);
            return this;
        }
        destroy() { this.box.destroy(); }
    }
    // The shadows of many things at once, straight onto a picture w x h: [canvas, x, y, width, height,
    // foot, mirrored] with the feet at x, y. Where they overlap it gets no darker.
    let sheet = null;
    function shadows(x, w, h, list, dark = 0.34) {
        if (!list.length) return;
        if (!sheet || sheet[0].width !== Math.ceil(w * K) || sheet[0].height !== Math.ceil(h * K)) sheet = canvas(w, h);
        const [c, y] = sheet;
        y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, w, h);
        for (const [pic, a, b, pw, ph, foot, flip] of list) { y.save(); y.translate(a, b); y.transform(1, 0, -LEAN, FLAT, 0, 0); if (flip) y.scale(-1, 1); y.drawImage(pic, -pw / 2, foot - ph, pw, ph); y.restore(); }
        y.globalCompositeOperation = 'source-in'; y.fillStyle = '#140c2c'; y.fillRect(0, 0, w, h);
        x.save(); x.globalAlpha = dark; x.drawImage(c, 0, 0, w, h); x.restore();
    }

    // ---- the ground ----------------------------------------------------------------------------------
    const dot = (a, b, s) => { let n = Math.imul(a * 374761393 + b * 668265263 + s * 974711, 1274126177); n ^= n >>> 13; n = Math.imul(n, 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    function height(a, b, s) {
        const u = Math.floor(a), v = Math.floor(b), f = t => t * t * (3 - 2 * t), p = f(a - u), q = f(b - v);
        return (dot(u, v, s) * (1 - p) + dot(u + 1, v, s) * p) * (1 - q) + (dot(u, v + 1, s) * (1 - p) + dot(u + 1, v + 1, s) * p) * q;
    }
    // Light and shade of a rolling ground over w x h units from (x0, y0) of the land. squash makes the
    // swells flatter, as they look on a field seen from low down; hold(a, b) weakens it there.
    function roll(x, x0, y0, w, h, { squash = 1, much = 1, hold = () => 1 } = {}) {
        const S = 8, nw = Math.ceil(w / S) + 3, nh = Math.ceil(h / S) + 3, [c, y] = canvas(nw, nh, 1), img = y.createImageData(nw, nh), d = img.data;
        const at = (a, b) => height(a / 150, b * squash / 150, 1) * 150 + height(a / 62, b * squash / 62, 2) * 46;
        for (let v = 0, j = 0; v < nh; v++) for (let u = 0; u < nw; u++, j += 4) {
            const a = x0 + (u - 1) * S, b = y0 + (v - 1) * S, l = ((at(a - 6, b) - at(a + 6, b)) * -DX + (at(a, b - 6) - at(a, b + 6)) * -DY / squash) / 12 * 0.32 * much * hold(a, b);
            const lit = l > 0; d[j] = lit ? 255 : 30; d[j + 1] = lit ? 244 : 14; d[j + 2] = lit ? 176 : 70; d[j + 3] = Math.min(90, Math.abs(l) * (lit ? 170 : 130));
        }
        y.putImageData(img, 0, 0);
        x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.beginPath(); x.rect(0, 0, w, h); x.clip();
        x.drawImage(c, -1.5 * S, -1.5 * S, nw * S, nh * S); x.restore();
    }

    // ---- over the whole picture -------------------------------------------------------------------------
    // sunlight from the upper left and darker edges, as one picture stretched over w x h
    function veil(scene, key, w, h, sun = 'rgba(255,226,140,0.24)', dark = 'rgba(24,8,44,0.5)') {
        if (!scene.textures.exists(key)) {
            const s = 4, [c, x] = canvas(w / s, h / s, 1), a = w / s, b = h / s;
            x.save(); x.translate(a * 0.5, b * 0.48); x.scale(a * 0.78, b * 0.78);
            const g = x.createRadialGradient(0, 0, 0.55, 0, 0, 1); g.addColorStop(0, dark.replace(/[\d.]+\)$/, '0)')); g.addColorStop(1, dark); x.fillStyle = g; x.fillRect(-2, -2, 4, 4); x.restore();
            glow(x, a * 0.1, 0, a * 0.75, sun, sun.replace(/[\d.]+\)$/, '0)'));
            Brush.register(scene, key, c);
        }
        return key;
    }
    // the shadows of clouds, a square that joins on every side
    function clouds(scene) {
        if (scene.textures.exists('clouds')) return 'clouds';
        const S = 256, [c, x] = canvas(S, S, 1), R = rng(77);
        for (let i = 0; i < 7; i++) { const a = R() * S, b = R() * S, n = 5; for (let j = 0; j < n; j++) { const u = a + (R() - 0.5) * 70, v = b + (R() - 0.5) * 34, r = 16 + R() * 24; for (const p of [-S, 0, S]) for (const q of [-S, 0, S]) glow(x, u + p, v + q, r, 'rgba(26,20,70,0.17)', 'rgba(26,20,70,0)'); } }
        Brush.register(scene, 'clouds', c);
        return 'clouds';
    }
    return { relief, Cast, shadows, roll, veil, clouds };
})();
