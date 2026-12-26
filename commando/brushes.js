// The brushes every picture in the game is painted with. It is the Hlebine manner of the other
// games, an ink outline round every shape and every brick and leaf on its own, but in the colours
// of ash, brick and dry grass. Everything is painted on canvases, so there are no image files.

// The game is laid out at 1024 x 768. The canvas is K times larger and every camera zooms by K, so
// divide raw pointer positions by K. Pictures are painted RES canvas pixels to the unit and shown at TS.
const W = 1024, H = 768;
const K = (() => {
  const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
  const fit = Math.min(long / W, short / H) * (window.devicePixelRatio || 1);
  return Math.min(2, Math.max(1, Math.ceil(fit * 4) / 4));
})();
const RES = Math.max(1.5, K);
const TS = 1 / RES;
const FONT = '"Alfa Slab One", "Arial Black", serif';
const FONT_B = 'Nunito, "Trebuchet MS", sans-serif';

const Brush = (() => {
  const INK = '#1c1411';
  const TAU = Math.PI * 2;

  function canvas(w, h, px = RES) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
    const x = c.getContext('2d');
    x.scale(px, px);
    x.lineCap = 'round'; x.lineJoin = 'round';
    return [c, x];
  }

  // Chance for painting: the same seed always gives the same picture.
  function rng(seed) {
    let s = seed >>> 0;
    const R = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    R.in = (a, b) => a + R() * (b - a);
    R.pick = list => list[Math.floor(R() * list.length)];
    return R;
  }

  // k below 1 darkens towards black, above 1 lightens towards white
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
  }
  function grad(x, x0, y0, x1, y1, ...cols) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    return g;
  }
  function glow(x, cx, cy, r, color, edge = 'rgba(0,0,0,0)') {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color); g.addColorStop(1, edge);
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  }

  const P = d => new Path2D(d);
  function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
  function ovalPath(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; }
  function box(a, b, w, h, r = 0) { const p = new Path2D(); p.roundRect(a, b, w, h, r); return p; }
  // an uneven round shape, for stones, puddles, craters and crowns of trees
  function blob(R, cx, cy, rx, ry, n = 9, rough = 0.18) {
    const pts = [], turn = R() * TAU;
    for (let i = 0; i < n; i++) {
      const a = turn + i / n * TAU, k = 1 + (R() - 0.5) * 2 * rough;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    const p = new Path2D(), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(pts[n - 1], pts[0]); p.moveTo(m[0], m[1]);
    pts.forEach((q, i) => { m = mid(q, pts[(i + 1) % n]); p.quadraticCurveTo(q[0], q[1], m[0], m[1]); });
    p.closePath(); return p;
  }
  function shift(p, dx, dy) { const q = new Path2D(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); return q; }

  function paint(x, p, fill, lw = 1.6, stroke = INK) {
    if (fill) { x.fillStyle = fill; x.fill(p); }
    if (lw) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(p); }
  }
  // a rounded, lit shape: colour, light along the upper left edge, shadow along the lower right
  // one, then the ink line. d is how wide the light and the shadow are.
  function solid(x, p, fill, lw = 1.6, d = 3, dark = 0.32, light = 0.24) {
    x.fillStyle = fill; x.fill(p);
    x.save(); x.clip(p);
    const rim = (dx, dy, c) => {
      const r = new Path2D(); r.rect(-3000, -3000, 9000, 9000); r.addPath(shift(p, dx, dy));
      x.fillStyle = c; x.fill(r, 'evenodd');
    };
    rim(-d, -d, `rgba(24,14,30,${dark})`);
    rim(d * 0.6, d * 0.6, `rgba(255,238,204,${light})`);
    x.restore();
    paint(x, p, null, lw);
  }
  const oval = (x, cx, cy, rx, ry, fill, lw = 1.6, stroke = INK, rot = 0) => paint(x, ovalPath(cx, cy, rx, ry, rot), fill, lw, stroke);
  function line(x, pts, w, c) {
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
    x.lineWidth = w; x.strokeStyle = c; x.stroke();
  }
  function curve(x, d, w, c) { x.lineWidth = w; x.strokeStyle = c; x.stroke(P(d)); }
  // paints inside a path only
  function inside(x, p, draw) { x.save(); x.clip(p); draw(); x.restore(); }

  // a bar of w across, ink w0 across underneath
  function rod(x, pts, w0, w, color) { line(x, pts, w0, INK); line(x, pts, w, color); }
  // a jointed tube: ink, shadow colour, then the lit colour pushed towards the upper left
  function limb(x, pts, w, color, lw = 1.2) {
    line(x, pts, w + lw * 2, INK);
    line(x, pts, w, shade(color, 0.7));
    line(x, pts.map(p => [p[0] - w * 0.12, p[1] - w * 0.12]), w * 0.66, color);
  }

  const chequers = (x, a, b, s, n = 3) => {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { x.fillStyle = (r + c) % 2 ? '#ece4d4' : '#b3251e'; x.fillRect(a + c * s, b + r * s, s, s); }
    x.lineWidth = s * 0.3; x.strokeStyle = INK; x.strokeRect(a, b, n * s, n * s);
  };
  function flag(x, a, b, w, h) {
    ['#c22a20', '#efe8da', '#23337f'].forEach((c, i) => { x.fillStyle = c; x.fillRect(a, b + h * i / 3, w, h / 3 + 0.3); });
    const s = h * 0.1, sx = a + w / 2 - 2.5 * s, sy = b + h / 2 - 2.2 * s;
    ['#6a9cc8', '#23408a', '#6a9cc8', '#23408a', '#6a9cc8'].forEach((c, i) => { x.fillStyle = c; x.fillRect(sx + i * s, sy - s, s, s * 0.95); });
    const p = P(`M${sx} ${sy}h${5 * s}v${4 * s}q0 ${1.6 * s} ${-2.5 * s} ${2 * s}q${-2.5 * s} ${-0.4 * s} ${-2.5 * s} ${-2 * s}Z`);
    inside(x, p, () => { for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { x.fillStyle = (r + c) % 2 ? '#efe8da' : '#c22a20'; x.fillRect(sx + c * s, sy + r * s, s, s); } });
    paint(x, p, null, s * 0.25);
  }

  // Things that turn are painted in n directions, from north through east to south. Says which picture
  // shows an angle, and whether it is mirrored for the west.
  function facing(a, n) {
    const yaw = Math.atan2(Math.sin(a), Math.abs(Math.cos(a)));
    return { d: Math.round((yaw + Math.PI / 2) / Math.PI * (n - 1)), flip: Math.cos(a) < -1e-6 };
  }

  // ---- pictures into textures
  function register(scene, key, c) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    return scene.textures.addImage(key, c); // addCanvas would keep a second copy of the pixels
  }
  function image(scene, key, w, h, draw, px = RES) {
    const [c, x] = canvas(w, h, px);
    draw(x, w, h);
    return register(scene, key, c);
  }
  // frames of fw x fh units in a grid, named by names
  function sheet(scene, key, names, fw, fh, draw, px = RES) {
    const pw = Math.ceil(fw * px), ph = Math.ceil(fh * px), n = Math.ceil(Math.sqrt(names.length * ph / pw));
    const [c, x] = canvas(pw * n, ph * Math.ceil(names.length / n), 1), at = i => [(i % n) * pw, Math.floor(i / n) * ph];
    names.forEach((name, i) => {
      const [a, b] = at(i);
      x.save(); x.beginPath(); x.rect(a, b, pw, ph); x.clip();
      x.translate(a, b); x.scale(px, px);
      draw(x, name, i);
      x.restore();
    });
    const tex = register(scene, key, c);
    names.forEach((name, i) => tex.add(name, 0, ...at(i), pw, ph));
    return tex;
  }

  return { INK, TAU, canvas, rng, shade, grad, glow, P, poly, ovalPath, box, blob, paint, solid, oval, line, curve, inside, rod, limb, chequers, flag, facing, image, sheet };
})();
