// The brushes every picture in the game is painted with, in the manner of the Hlebine school of
// Podravina: glowing colours as if painted behind glass, an ink outline round every shape, every
// leaf and roof tile on its own. Everything is painted on canvases, so there are no image files.

const Brush = (() => {
    const INK = '#2a1a14';
    const TAU = Math.PI * 2;
    // The game is laid out at 1024 x 768 but drawn on a canvas K times larger, so that it is sharp on
    // this screen. Every camera zooms by K, so divide raw pointer positions by it (UI.at does).
    const K = (() => {
        const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
        const fit = Math.min(long / 1024, short / 768) * (window.devicePixelRatio || 1);
        return Math.min(2, Math.max(1, Math.ceil(fit * 4) / 4));
    })();

    // ---- brushes ----------------------------------------------------------------------------
    function canvas(w, h, px = K, read = false) {
        const c = document.createElement('canvas');
        c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
        const x = c.getContext('2d', { willReadFrequently: read });
        x.scale(px, px);
        x.lineCap = 'round'; x.lineJoin = 'round';
        return [c, x];
    }
    const pick = (R, list) => list[Math.floor(R() * list.length)];
    function rng(seed) {
        let s = seed >>> 0;
        return () => {
            s = (s + 0x6D2B79F5) >>> 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    // k below 1 darkens towards black, above 1 lightens towards white
    function shade(hex, k) {
        const n = parseInt(hex.slice(1), 16);
        const f = v => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
        return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
    }
    // a gradient from point to point; the colours are spread evenly
    function grad(x, x0, y0, x1, y1, ...cols) {
        const g = x.createLinearGradient(x0, y0, x1, y1);
        cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
        return g;
    }
    function glow(x, cx, cy, r, color, edge = 'rgba(255,255,255,0)') {
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, color); g.addColorStop(1, edge);
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    }
    const P = d => new Path2D(d);
    function polyPath(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
    function ovalPath(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; }
    function boxPath(a, b, w, h, r = 0) { const p = new Path2D(); p.roundRect(a, b, w, h, r); return p; }
    function shift(p, dx, dy) { const q = new Path2D(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); return q; }
    function paint(x, p, fill, lw = 2, stroke = INK) {
        if (fill) { x.fillStyle = fill; x.fill(p); }
        if (lw) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(p); }
    }
    // a rounded, lit shape: colour, a warm light along the upper left edge, a shadow along the
    // lower right one, then the ink line. d is how wide the light and the shadow are.
    function solid(x, p, fill, lw = 2, d = 3, dark = 0.24, light = 0.3) {
        x.fillStyle = fill; x.fill(p);
        x.save(); x.clip(p);
        const rim = (dx, dy, c) => {
            const r = new Path2D(); r.rect(-3000, -3000, 9000, 9000); r.addPath(shift(p, dx, dy));
            x.fillStyle = c; x.fill(r, 'evenodd');
        };
        rim(-d, -d, `rgba(50,18,48,${dark})`);
        rim(d * 0.6, d * 0.6, `rgba(255,246,214,${light})`);
        x.restore();
        paint(x, p, null, lw);
    }
    const oval = (x, cx, cy, rx, ry, fill, lw = 2, stroke = INK, rot = 0) => paint(x, ovalPath(cx, cy, rx, ry, rot), fill, lw, stroke);
    function line(x, pts, w, c) {
        x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
        x.lineWidth = w; x.strokeStyle = c; x.stroke();
    }
    function curve(x, d, w, c) { x.lineWidth = w; x.strokeStyle = c; x.stroke(P(d)); }
    function starPath(cx, cy, r, points = 5, inner = 0.45, turn = 0) {
        const pts = [];
        for (let i = 0; i < points * 2; i++) {
            const a = turn - Math.PI / 2 + i * Math.PI / points, rr = i % 2 ? r * inner : r;
            pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
        }
        return polyPath(pts);
    }
    function heartPath(cx, cy, s) {
        return P(`M${cx} ${cy + s * 0.9}C${cx - s * 1.35} ${cy + s * 0.05} ${cx - s * 0.9} ${cy - s * 1.05} ${cx} ${cy - s * 0.35}`
            + `C${cx + s * 0.9} ${cy - s * 1.05} ${cx + s * 1.35} ${cy + s * 0.05} ${cx} ${cy + s * 0.9}Z`);
    }
    function leaf(x, cx, cy, l, w, rot, col, lw = 0.8) {
        x.save(); x.translate(cx, cy); x.rotate(rot);
        paint(x, P(`M0 0Q${l * 0.45} ${-w} ${l} 0Q${l * 0.45} ${w} 0 0Z`), col, lw);
        if (l > 6) line(x, [[l * 0.12, 0], [l * 0.75, 0]], lw * 0.7, 'rgba(20,50,16,0.55)');
        x.restore();
    }
    function flower(x, cx, cy, r, petal, mid = '#f6c42c', n = 5) {
        for (let i = 0; i < n; i++) {
            const a = i / n * TAU - Math.PI / 2;
            oval(x, cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68, r * 0.5, r * 0.4, petal, r * 0.13, INK, a);
            oval(x, cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78 - r * 0.08, r * 0.2, r * 0.13, 'rgba(255,255,255,0.4)', 0, INK, a);
        }
        oval(x, cx, cy, r * 0.36, r * 0.36, mid, r * 0.13);
    }

    // ---- limbs ------------------------------------------------------------------------------
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
    const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
    const len = v => Math.hypot(v[0], v[1]);
    const mix = (a, b, t) => a + (b - a) * t;
    const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

    function seg(x, p0, p1, w0, w1, color) {
        const d = sub(p1, p0), l = len(d) || 1, n = [-d[1] / l, d[0] / l];
        x.fillStyle = color;
        x.fill(polyPath([add(p0, n, w0 / 2), add(p1, n, w1 / 2), add(p1, n, -w1 / 2), add(p0, n, -w0 / 2)]));
        x.beginPath(); x.arc(p0[0], p0[1], w0 / 2, 0, TAU); x.fill();
        x.beginPath(); x.arc(p1[0], p1[1], w1 / 2, 0, TAU); x.fill();
    }
    // a jointed tube: ink, shadow colour, then the lit colour pushed towards the upper left
    function limb(x, pts, ws, color, lw = 1.8) {
        const run = (extra, k, off, c) => { for (let i = 0; i < pts.length - 1; i++) seg(x, add(pts[i], off), add(pts[i + 1], off), ws[i] * k + extra, ws[i + 1] * k + extra, c); };
        run(lw * 2, 1, [0, 0], INK);
        run(0, 1, [0, 0], shade(color, 0.76));
        const o = -Math.min(...ws) * 0.11;
        run(0, 0.78, [o, o], color);
    }
    // where the elbow or knee goes for a limb of length L from a to b, bending towards pref
    function joint(a, b, L, pref) {
        const d = len(sub(b, a)), m = lerp(a, b, 0.5);
        if (d >= L || d < 0.01) return m;
        const bend = Math.sqrt((L / 2) ** 2 - (d / 2) ** 2);
        const v = sub(b, a), n = [-v[1] / d, v[0] / d];
        return add(m, n, bend * ((n[0] * pref[0] + n[1] * pref[1]) >= 0 ? 1 : -1));
    }

    // ---- pictures into textures ------------------------------------------------------------------
    function register(scene, key, c) {
        if (scene.textures.exists(key)) scene.textures.remove(key);
        return scene.textures.addImage(key, c); // addCanvas would keep a second copy of the pixels
    }
    // one picture of w x h picture pixels; round: how wide the light turns round its edges (Light.relief)
    function image(scene, key, w, h, draw, round = 0) {
        const [c, x] = canvas(w, h, K, !!round);
        draw(x, w, h);
        if (round) Light.relief(c, round);
        return register(scene, key, c);
    }
    // A picture that counts as w x h wherever it is placed or scaled, though it is painted K times finer.
    // (Phaser's canvas renderer can't do that, so there it is painted at w x h.)
    function sprite(scene, key, w, h, draw, round = 0, full = false) {
        const px = scene.sys.renderer.type === Phaser.WEBGL ? K : 1, [c, x] = canvas(w, h, px, !!round);
        draw(x, w, h);
        if (round) Light.relief(c, round, px, full);
        const f = register(scene, key, c).get(), { u0, v0, u1, v1 } = f;
        f.setSize(w, h); Object.assign(f, { u0, v0, u1, v1 });
        return key;
    }
    return { INK, TAU, K, canvas, rng, pick, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath,
        leaf, flower, limb, joint, add, sub, mix, lerp, register, image, sprite };
})();
