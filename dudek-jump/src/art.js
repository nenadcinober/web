// Procedural art in the manner of the Hlebine school of Podravina: glowing colours as if painted
// behind glass, an ink outline round every shape, rosy cheeks, every leaf and roof tile on its own.
// This file holds the brushes, the characters, the boards and the items; backdrop.js paints the
// landscape. Everything is drawn into canvases at boot.
const VW = 1024, VH = 768;

// Canvas pixels per game unit. All positions, speeds and hitboxes stay in 1024x768 units; textures
// are painted RES times larger and shown at TS so they come out sharp on the actual screen.
const RES = (() => {
    const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
    const fit = Math.min(long / VW, short / VH) * (window.devicePixelRatio || 1);
    return Math.min(2, Math.max(1.5, Math.ceil(fit * 4) / 4));
})();
const TS = 1 / RES;
const FONT = '"Lilita One", Georgia, sans-serif';

const Art = (() => {
    const INK = '#2a1a14';
    const TAU = Math.PI * 2;

    // ---- brushes ----------------------------------------------------------------------------
    function canvas(w, h) {
        const c = document.createElement('canvas');
        c.width = Math.ceil(w * RES); c.height = Math.ceil(h * RES);
        const x = c.getContext('2d');
        x.scale(RES, RES);
        x.lineCap = 'round'; x.lineJoin = 'round';
        return [c, x];
    }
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
        if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(p); }
    }
    const poly = (x, pts, fill, lw, stroke) => paint(x, polyPath(pts), fill, lw, stroke);
    const oval = (x, cx, cy, rx, ry, fill, lw = 2, stroke = INK, rot = 0) => paint(x, ovalPath(cx, cy, rx, ry, rot), fill, lw, stroke);
    const box = (x, a, b, w, h, fill, lw = 0, stroke = INK, r = 0) => paint(x, boxPath(a, b, w, h, r), fill, lw, stroke);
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
    // a union of circles with one ink outline round the whole: ink discs first, colour on top
    function blobs(x, list, fill, lw = 2.5, ink = INK) {
        x.fillStyle = ink;
        for (const b of list) { x.beginPath(); x.arc(b[0], b[1], b[2] + lw, 0, TAU); x.fill(); }
        x.fillStyle = fill;
        for (const b of list) { x.beginPath(); x.arc(b[0], b[1], b[2], 0, TAU); x.fill(); }
    }
    function clipBlobs(x, list) {
        const p = new Path2D();
        for (const b of list) { p.moveTo(b[0] + b[2], b[1]); p.arc(b[0], b[1], b[2], 0, TAU); }
        x.clip(p);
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
    function tulip(x, cx, cy, s, col) {
        const p = P(`M${cx - s * 0.7} ${cy - s * 0.75}L${cx - s * 0.32} ${cy - s * 0.3}L${cx} ${cy - s * 0.9}L${cx + s * 0.32} ${cy - s * 0.3}L${cx + s * 0.7} ${cy - s * 0.75}`
            + `Q${cx + s * 0.95} ${cy + s * 0.55} ${cx} ${cy + s * 0.6}Q${cx - s * 0.95} ${cy + s * 0.55} ${cx - s * 0.7} ${cy - s * 0.75}Z`);
        solid(x, p, col, s * 0.2, s * 0.2);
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

    // ---- Dudek ------------------------------------------------------------------------------
    // The figure stands in a 64x96 box with its soles at y = 95. The frame has a margin all round
    // for raised hands and flying tassels, the same on opposite sides so its centre is the box's.
    const FIG = { w: 64, h: 96, mx: 26, my: 24, fw: 116, fh: 144 };
    // Everything faces right. f: feet as [x from the middle, lift]; h: hands as [x from the middle,
    // y from the shoulders]; bob lowers the body; flow is how hard the tassels fly up (1) or down
    // (-1); look moves the pupils; tilt turns the head; wide lets the knees go apart.
    const KEYS = {
        launch: { f: [[-5, -3], [4, -1]], h: [[-19, -25], [20, -27]], flow: -1, look: -1.4, tilt: -0.1, open: 0.6 },
        rise:   { f: [[-9, 1], [6, 5]], h: [[-24, -19], [25, -21]], flow: -0.7, look: -1.2, tilt: -0.07, open: 0.8 },
        apex:   { f: [[-13, 7], [8, 10]], h: [[-28, -5], [28, -7]], flow: 0.1, look: 0, tilt: 0, open: 0.3 },
        fall:   { f: [[-9, 2], [8, 5]], h: [[-27, -16], [27, -18]], flow: 0.8, look: 1.3, tilt: 0.06, open: 0.2 },
        plunge: { f: [[-6, -2], [6, 0]], h: [[-22, -25], [23, -26]], flow: 1.2, look: 1.6, tilt: 0.1, open: 1 },
    };
    const AIR = ['launch', 'rise', 'apex', 'fall', 'plunge'], AIR_N = 13, HANG_N = 4;
    const POSES = {
        squat:  { f: [[-9, 0], [9, 0]], wide: true, h: [[-25, 9], [25, 9]], bob: 11, flow: 0.5, look: -1, tilt: 0.03, open: 0 },
        throw:  { f: [[-9, 2], [7, 6]], h: [[-22, 6], [11, -45]], armL: [31, 50], flow: -0.4, look: -1.8, tilt: -0.12, open: 1 },
        menace: { f: [[-8, 0], [8, 0]], h: [[-27, -13], [27, -15]], flow: 0.3, look: 0.6, tilt: 0.04, open: 1, claws: true },
        dead:   { f: [[-13, 2], [13, 2]], h: [[-27, -14], [27, -14]], flow: 0.6, look: 0, tilt: 0, open: 1, dead: true },
    };
    const mixPose = (a, b, t) => ({
        f: a.f.map((p, i) => lerp(p, b.f[i], t)), h: a.h.map((p, i) => lerp(p, b.h[i], t)),
        ...Object.fromEntries(['flow', 'look', 'tilt', 'open'].map(k => [k, mix(a[k], b[k], t)])),
    });
    // the whole arc of a jump in AIR_N small steps, from pushing off to dropping
    for (let i = 0; i < AIR_N; i++) {
        const t = i / (AIR_N - 1) * (AIR.length - 1), k = Math.min(AIR.length - 2, Math.floor(t));
        POSES['air' + i] = mixPose(KEYS[AIR[k]], KEYS[AIR[k + 1]], t - k);
    }
    // hanging from the stork's legs, kicking
    for (let i = 0; i < HANG_N; i++) {
        const s = Math.sin(i / HANG_N * TAU);
        POSES['hang' + i] = { f: [[-6 - s * 4, 1 + s * 2], [5 - s * 4, 1 - s * 2]], h: [[-5, -51], [7, -51]], armL: [60, 60], flow: -0.6 + s * 0.3, look: 1.2, tilt: -0.04, open: 1 };
    }
    // vertical speed from -1 (pushing off) to 1 (falling as fast as a normal jump gets)
    const airFrame = v => 'air' + Math.round((Math.max(-1, Math.min(1, v)) + 1) / 2 * (AIR_N - 1));

    const DUDEK = { skin: '#f6bd90', hair: '#4e3524', mustache: '#5a3a22', hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8',
        vest: '#2c2a3c', trim: '#f0b830', sash: '#d62a22', pants: '#f6f0de', boots: '#2c2024', nose: '#ee9a74', eye: INK };
    const CRNI = { skin: '#c9a08c', hair: '#120c10', mustache: '#120c10', hat: '#15101a', band: '#8a1014', shirt: '#4a4054',
        vest: '#1a161e', trim: '#a01818', sash: '#8a1014', pants: '#3a3340', boots: '#120e12', nose: '#b07a6c', eye: '#e81c10', angry: true };

    function drawPerson(x, def, pose) {
        const lw = 1.9, cx = FIG.w / 2, bob = pose.bob || 0;
        const shY = 41 + bob * 0.9, hipY = 60 + bob, foot = 95;
        const legL = 31;
        const feet = pose.f.map(f => [cx + f[0], foot - f[1]]);
        const hands = pose.h.map(h => [cx + h[0], shY + h[1]]);
        const flow = pose.flow;

        const leg = i => {
            const side = i ? 1 : -1, hip = [cx + side * 5, hipY], end = [feet[i][0], feet[i][1] - 5];
            const kn = joint(hip, end, legL, [pose.wide ? side : 1, -0.2]); // knees go forward, apart only when landing
            // wide linen gaće gathered into the boot
            const cuff = lerp(kn, end, 0.4);
            limb(x, [cuff, end], [8.4, 7.6], def.boots, lw);
            solid(x, P(`M${end[0] - 5} ${end[1] - 2}Q${end[0] + 3} ${end[1] - 5} ${end[0] + 7} ${end[1] - 1}Q${end[0] + 13} ${end[1]} ${end[0] + 12.5} ${end[1] + 5}L${end[0] - 5.5} ${end[1] + 5}Z`), def.boots, lw, 1.6, 0.2, 0.28);
            limb(x, [hip, kn, cuff], [11.5, 10.6, 9.4], i ? def.pants : shade(def.pants, 0.9), lw);
            oval(x, cuff[0] + 1.5, cuff[1] + 1, 1.3, 1.3, def.band, 0);
        };
        const arm = i => {
            const side = i ? 1 : -1, s0 = [cx + side * 9, shY + 3], hd = hands[i];
            const el = joint(s0, hd, (pose.armL && pose.armL[i]) || 31, [side, 0.35]);
            const wrist = lerp(hd, el, 0.2);
            // a full linen sleeve, embroidered at the cuff
            limb(x, [s0, el, wrist], [10, 11.5, 9], def.shirt, lw);
            const v = sub(wrist, el), l = len(v) || 1, u = [v[0] / l, v[1] / l], n = [-u[1], u[0]];
            line(x, [add(wrist, n, 4), add(wrist, n, -4)], 2.4, def.band);
            const palm = add(wrist, u, 5.5);
            if (pose.claws) for (let k = -1; k <= 1; k++) limb(x, [palm, add(add(palm, u, 6), n, k * 4.5)], [3.4, 1.8], def.skin, 1.2);
            else limb(x, [palm, add(add(palm, u, 1.5), n, side * 4.2)], [3.6, 3], def.skin, 1.3);
            solid(x, ovalPath(palm[0], palm[1], 4.6, 4.6), def.skin, lw, 1.3);
        };

        arm(1);
        leg(0); leg(1);

        // tassels of the sash stream behind the hip
        for (const k of [0, 1]) {
            const a = 2.75 + flow * 0.75 - k * 0.28, bx = cx - 10, by = hipY - 3;
            const m = [bx + Math.cos(a) * 7, by + Math.sin(a) * 7 + 2], e = [bx + Math.cos(a - flow * 0.3) * 15, by + Math.sin(a) * 13 - flow * 4 + 3];
            limb(x, [[bx, by], m, e], [4, 4, 3.4], def.sash, 1.3);
            for (let j = -1; j <= 1; j++) line(x, [e, [e[0] - 3.5 + j, e[1] + j * 2 - flow * 1.5]], 1.1, def.trim);
        }

        // linen shirt, embroidered vest, red sash
        const b = hipY + 1;
        solid(x, P(`M${cx - 11} ${shY - 1}Q${cx} ${shY - 6} ${cx + 11} ${shY - 1}Q${cx + 14.5} ${shY + 12} ${cx + 11.5} ${b}L${cx - 11.5} ${b}Q${cx - 14.5} ${shY + 12} ${cx - 11} ${shY - 1}Z`), def.shirt, lw, 3);
        solid(x, P(`M${cx - 11} ${shY - 1}Q${cx - 6} ${shY - 4} ${cx - 3} ${shY - 3}Q${cx + 1} ${shY + 8} ${cx - 0.5} ${b}L${cx - 11.5} ${b}Q${cx - 14.5} ${shY + 12} ${cx - 11} ${shY - 1}Z`), def.vest, lw * 0.8, 2, 0.3, 0.16);
        solid(x, P(`M${cx + 11} ${shY - 1}L${cx + 8} ${shY - 3}Q${cx + 9} ${shY + 8} ${cx + 7} ${b}L${cx + 11.5} ${b}Q${cx + 14.5} ${shY + 12} ${cx + 11} ${shY - 1}Z`), def.vest, lw * 0.8, 1.4, 0.3, 0.16);
        curve(x, `M${cx - 4.3} ${shY - 1}Q${cx - 1} ${shY + 8} ${cx - 2.2} ${hipY - 6}`, 1.1, def.trim);
        flower(x, cx - 8, shY + 7, 3.1, def.band);
        leaf(x, cx - 8, shY + 11, 5, 1.8, 1.2, '#4a9a3a', 0.5);
        for (let i = 0; i < 3; i++) oval(x, cx + 3.6, shY + 3 + i * 5.5, 1.1, 1.1, def.trim, 0.6);
        solid(x, boxPath(cx - 12.6, hipY - 6, 25.2, 7.4, 3), def.sash, lw * 0.85, 1.6);
        line(x, [[cx - 11, hipY - 2.4], [cx + 11, hipY - 2.4]], 0.9, def.trim);

        arm(0);

        // ---- head
        x.save();
        x.translate(cx + 1, 36 + bob); x.rotate(pose.tilt); x.translate(-cx - 1, -36 - bob);
        const hx = cx + 1, hy = 24 + bob, r = 14;
        solid(x, ovalPath(hx - 1, hy - 3, r + 0.4, r - 2.6), def.hair, lw, 2, 0.2, 0.12);
        const face = P(`M${hx - 11.5} ${hy - 7}Q${hx - 13} ${hy + 6} ${hx - 6} ${hy + 13}Q${hx + 2.5} ${hy + 19} ${hx + 10} ${hy + 12.5}Q${hx + 14.5} ${hy + 4} ${hx + 13} ${hy - 7}Z`);
        solid(x, face, def.skin, lw, 2.6, 0.2, 0.35);
        x.save(); x.clip(face);
        const blush = def.angry ? 'rgba(130,30,50,0.5)' : 'rgba(232,62,58,0.72)';
        glow(x, hx - 6.5, hy + 5.5, 6, blush, 'rgba(232,62,58,0)');
        glow(x, hx + 12, hy + 5, 5, blush, 'rgba(232,62,58,0)');
        x.restore();
        // ear and sideburn
        solid(x, ovalPath(hx - 12.4, hy + 1.5, 3.1, 4.2), def.skin, lw * 0.8, 1.2);
        curve(x, `M${hx - 13} ${hy}Q${hx - 10.6} ${hy + 1} ${hx - 12} ${hy + 3.4}`, 0.9, 'rgba(150,60,40,0.8)');
        paint(x, P(`M${hx - 12.5} ${hy - 8}L${hx - 8} ${hy - 8}Q${hx - 8.4} ${hy - 2} ${hx - 10.2} ${hy + 0.5}Q${hx - 12} ${hy - 3} ${hx - 12.5} ${hy - 8}Z`), def.hair, 0);

        const ex = [hx - 1.2, hx + 8.6], ey = hy - 1.6;
        if (pose.dead) {
            for (const e of ex) { line(x, [[e - 2.6, ey - 2.8], [e + 2.6, ey + 2.6]], 2, INK); line(x, [[e + 2.6, ey - 2.8], [e - 2.6, ey + 2.6]], 2, INK); }
        } else {
            ex.forEach((e, i) => {
                const w = i ? 2.9 : 3.4;
                oval(x, e, ey, w, 4.1, def.angry ? '#ffd98a' : '#fffdf6', 1.1);
                oval(x, e + 0.9, ey + pose.look, 1.8, 2.2, def.eye, 0);
                oval(x, e + 1.5, ey + pose.look - 0.9, 0.7, 0.7, '#fff', 0);
            });
        }
        if (def.angry) { line(x, [[hx - 6, hy - 8.5], [hx + 2.4, hy - 4.4]], 2.6, INK); line(x, [[hx + 13, hy - 8], [hx + 6.6, hy - 4.6]], 2.6, INK); }
        else {
            curve(x, `M${hx - 5} ${hy - 6.4}Q${hx - 1} ${hy - 8.8} ${hx + 2} ${hy - 6.6}`, 1.9, def.hair);
            curve(x, `M${hx + 6.4} ${hy - 6.8}Q${hx + 9} ${hy - 8.6} ${hx + 11.6} ${hy - 6.4}`, 1.9, def.hair);
        }
        // mouth under a big curled Podravina moustache
        if (pose.open > 0.15) {
            const o = pose.open;
            paint(x, P(`M${hx - 0.5} ${hy + 8}Q${hx + 4} ${hy + 9} ${hx + 8.5} ${hy + 8}Q${hx + 8} ${hy + 9 + 5 * o} ${hx + 4} ${hy + 9.3 + 5 * o}Q${hx} ${hy + 9 + 5 * o} ${hx - 0.5} ${hy + 8}Z`), '#7a1a1a', 1);
            if (o > 0.5) oval(x, hx + 4, hy + 8 + 4.4 * o, 2.5, 1.5, pose.dead ? '#f07a80' : '#e2565a', 0);
        }
        const tip = pose.dead ? 5 : -flow * 1.2;
        solid(x, P(`M${hx + 4.6} ${hy + 5.4}Q${hx - 1} ${hy + 3.6} ${hx - 5} ${hy + 7.4}Q${hx - 8} ${hy + 9} ${hx - 9.6} ${hy + 4.4 + tip}Q${hx - 10} ${hy + 11.5} ${hx - 3.6} ${hy + 11.4}Q${hx + 2} ${hy + 11} ${hx + 4.6} ${hy + 8.4}`
            + `Q${hx + 7.6} ${hy + 11} ${hx + 11} ${hy + 10.8}Q${hx + 17} ${hy + 10} ${hx + 16} ${hy + 3.6 + tip}Q${hx + 14.4} ${hy + 8} ${hx + 12} ${hy + 6.6}Q${hx + 8.6} ${hy + 3.6} ${hx + 4.6} ${hy + 5.4}Z`), def.mustache, 1.1, 1, 0.2, 0.25);
        solid(x, ovalPath(hx + 5, hy + 3.2, 4.1, 3.7), def.nose, 1.4, 1.2, 0.2, 0.45);

        // hat: black felt, red band, a carnation and a feather tucked in
        const lift = pose.dead ? 9 : Math.max(0, flow) * 1.8, by = hy - 8.5 - lift;
        x.save();
        x.translate(hx, by); x.rotate(pose.dead ? -0.28 : -0.05); x.translate(-hx, -by);
        if (!def.angry) {
            const fa = -2.05 - flow * 0.2, fx = hx - 8, fy = by - 7;
            leaf(x, fx, fy, 19, 4.2, fa, '#f8f2e2', 1.2);
            leaf(x, fx, fy, 13, 3, fa - 0.5, '#58a848', 1.1);
        }
        solid(x, P(`M${hx - 11.5} ${by}Q${hx - 12} ${by - 13} ${hx - 8} ${by - 14.5}Q${hx} ${by - 11.6} ${hx + 8} ${by - 14.5}Q${hx + 12} ${by - 13} ${hx + 11.5} ${by}Z`), def.hat, lw, 2.6, 0.3, 0.2);
        paint(x, P(`M${hx - 11.6} ${by - 6}Q${hx} ${by - 2.6} ${hx + 11.6} ${by - 6}L${hx + 11.5} ${by}L${hx - 11.5} ${by}Z`), def.band, 1);
        solid(x, P(`M${hx - 19.5} ${by - 2}Q${hx - 10} ${by - 2.6} ${hx} ${by - 1}Q${hx + 10} ${by - 2.6} ${hx + 19.5} ${by - 2}Q${hx + 17} ${by + 4.6} ${hx} ${by + 4.6}Q${hx - 17} ${by + 4.6} ${hx - 19.5} ${by - 2}Z`), def.hat, lw, 1.6, 0.3, 0.3);
        if (def.angry) for (const s of [-1, 1]) solid(x, P(`M${hx + s * 6} ${by - 13}Q${hx + s * 13} ${by - 15} ${hx + s * 12} ${by - 23}Q${hx + s * 18} ${by - 13} ${hx + s * 10.5} ${by - 7}Z`), '#8a1014', 1.4, 1.4);
        else flower(x, hx - 8.5, by - 5.5, 4.4, '#ee3a34', '#f6d050', 6);
        x.restore();
        x.restore();
    }

    // ---- boards -----------------------------------------------------------------------------
    // A board stands PLAT_W wide with its surface at PLAT_TOP, inside a wider picture so that
    // grass and blossoms can spill over the edge.
    const PLAT_W = 120, PLAT_TOP = 8, PAD = 12, BW = PLAT_W + PAD * 2, BH = 64;
    const PLANKS = 5;

    function plank(x, v) {
        const R = rng(40 + v), T = PLAT_TOP;
        // roots and a few hanging leaves below
        for (let i = 0; i < 5; i++) {
            const a = 18 + i * 21 + R() * 8, l = 5 + R() * 8;
            curve(x, `M${a} ${T + 20}q${R() * 8 - 4} ${l * 0.5} ${R() * 6 - 3} ${l}`, 1.6, '#4e7a34');
            leaf(x, a, T + 21 + l * 0.6, 7, 2.6, 0.5 + R() * 2, '#5aa044', 0.7);
        }
        const wood = boxPath(6, T, 108, 22, 8);
        solid(x, wood, grad(x, 0, T, 0, T + 22, '#d99a58', '#b8743a', '#8e5228'), 2.4, 2.6, 0.22, 0.3);
        x.save(); x.clip(wood);
        for (let i = 0; i < 5; i++) {
            const y = T + 5 + i * 4;
            curve(x, `M4 ${y}C30 ${y + R() * 5 - 2} 70 ${y - R() * 5 + 2} 118 ${y + R() * 4 - 2}`, 0.9, 'rgba(90,46,18,0.5)');
        }
        for (const kx of [22 + R() * 6, 92 + R() * 6]) { oval(x, kx, T + 15, 3.4, 2.2, null, 0.8, 'rgba(80,40,16,0.7)'); oval(x, kx, T + 15, 1.4, 0.9, 'rgba(80,40,16,0.7)', 0); }
        x.restore();
        // painted the way a cart or a chest would be
        const m = T + 12;
        const vine = () => {
            curve(x, `M24 ${m + 2}C36 ${m - 7} 46 ${m + 8} 60 ${m}C74 ${m - 8} 84 ${m + 7} 96 ${m - 2}`, 1.5, '#2e6a2a');
            for (const [a, b, t] of [[33, m - 1, -1], [45, m + 2, 1.2], [75, m - 2, -1.2], [87, m + 2, 1]]) leaf(x, a, b, 6.5, 2.4, t, '#6cb84c', 0.7);
        };
        if (v === 0) { vine(); flower(x, 38, m, 6, '#e63a30'); flower(x, 60, m, 7, '#fbf4e2', '#e63a30'); flower(x, 82, m, 6, '#3a72cc'); }
        if (v === 1) { vine(); for (const [a, c] of [[36, '#f2b62a'], [60, '#e63a30'], [84, '#f2b62a']]) tulip(x, a, m, 5.6, c); }
        if (v === 2) { vine(); for (const a of [40, 80]) solid(x, heartPath(a, m, 7), '#e0262a', 1.4, 1.4); flower(x, 60, m, 6.4, '#f6d23c', '#8a4a1c', 7); }
        if (v === 3) { vine(); for (const [a, c] of [[34, '#3a72cc'], [51, '#fbf4e2'], [69, '#fbf4e2'], [86, '#3a72cc']]) flower(x, a, m, 5.4, c, '#f6c42c', 6); }
        if (v === 4) { vine(); flower(x, 60, m, 8, '#ee6a9a', '#f6d23c', 7); for (const a of [38, 82]) flower(x, a, m, 5, '#e63a30'); }
        // turf along the top; the standing surface itself stays where the grass begins
        solid(x, P(`M5 ${T + 3}Q4 ${T - 3} 12 ${T - 2}L108 ${T - 2}Q116 ${T - 3} 115 ${T + 3}Q110 ${T + 7} 105 ${T + 3}Q99 ${T + 8} 92 ${T + 3.4}Q84 ${T + 7} 77 ${T + 3}Q70 ${T + 8} 62 ${T + 3.4}Q55 ${T + 7} 48 ${T + 3}Q41 ${T + 8} 33 ${T + 3.4}Q26 ${T + 7} 20 ${T + 3}Q12 ${T + 8} 5 ${T + 3}Z`), '#5cac3e', 1.6, 1.6);
        for (let i = 0; i < 34; i++) {
            const a = 9 + i * 3.1 + R() * 2, l = 4 + R() * 6;
            curve(x, `M${a} ${T}q${R() * 2 - 1} ${-l * 0.6} ${R() * 5 - 2.5} ${-l}`, 1.5, ['#3c8a30', '#6cc04a', '#4a9c38', '#8ad05c'][i % 4]);
        }
        const bloom = ['#fbf4e2', '#f6d23c', '#ee6a9a', '#7aa8f0', '#f06a3a'];
        for (let i = 0; i < 3; i++) {
            const a = 14 + i * 38 + R() * 18, l = 7 + R() * 3;
            line(x, [[a, T], [a + 1, T - l]], 1.3, '#2e7a2a');
            flower(x, a + 1, T - l, 3.2, bloom[(v + i) % 5]);
        }
        if (v === 2) { // a ladybird out for a walk
            solid(x, P(`M94 ${T - 2}a4.6 4.4 0 0 1 9.2 0Z`), '#e0262a', 1.2, 1);
            oval(x, 103.4, T - 3, 1.8, 1.8, INK, 0); oval(x, 97, T - 4, 0.9, 0.9, INK, 0); oval(x, 100, T - 4.4, 0.9, 0.9, INK, 0);
        }
        if (v === 4) { // and a toadstool
            box(x, 19, T - 6, 4, 7, '#fbf4e2', 1.1, INK, 1.4);
            solid(x, P(`M13.5 ${T - 5}Q21 ${T - 16} 28.5 ${T - 5}Z`), '#e0262a', 1.3, 1);
            for (const [a, b] of [[18, 7.5], [21.6, 9.4], [24.6, 7]]) oval(x, a, T - b, 1, 1, '#fff', 0);
        }
    }
    function painted(x) {
        // a travelling dowry chest (škrinja): blue, gilded corners, tulips and white dots
        const T = PLAT_TOP;
        for (const a of [26, 94]) {
            solid(x, ovalPath(a, T + 24, 7.5, 7.5), '#c8842e', 2, 1.6);
            for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4; line(x, [[a - Math.cos(t) * 5.6, T + 24 - Math.sin(t) * 5.6], [a + Math.cos(t) * 5.6, T + 24 + Math.sin(t) * 5.6]], 1.2, '#6a3a18'); }
            oval(x, a, T + 24, 2, 2, '#f6d23c', 1);
        }
        const body = boxPath(6, T, 108, 22, 6);
        solid(x, body, grad(x, 0, T, 0, T + 22, '#5a94e0', '#2f62b8', '#1f4488'), 2.4, 2.4, 0.22, 0.34);
        paint(x, boxPath(12, T + 6, 96, 12.5, 4), 'rgba(16,40,96,0.35)', 1.4, '#f2dc9c');
        for (let i = 0; i < 13; i++) oval(x, 18 + i * 7, T + 12.2, 1.2, 1.2, '#fbf4e2', 0);
        for (const [a, c] of [[34, '#f2b62a'], [60, '#e63a30'], [86, '#f2b62a']]) {
            oval(x, a, T + 12, 9, 6, '#2a58a8', 0);
            leaf(x, a - 2, T + 15, 9, 3, 3.5, '#6cb84c', 0.8); leaf(x, a + 2, T + 15, 9, 3, -0.36, '#6cb84c', 0.8);
            tulip(x, a, T + 12, 5.6, c);
        }
        for (const [a, s] of [[6, 1], [114, -1]]) for (const [b, q] of [[T, 1], [T + 22, -1]]) solid(x, P(`M${a} ${b + q * 9}L${a} ${b + q * 4}Q${a} ${b} ${a + s * 4} ${b}L${a + s * 10} ${b}Z`), '#f0b830', 1.4, 1);
        solid(x, boxPath(4, T - 1, 112, 6, 3), '#7ab0f0', 1.8, 1.2);
    }
    function sheaf(x, part) {
        // a sheaf of straw bound with red ribbon; drawn whole or as one broken half
        const T = PLAT_TOP, R = rng(5);
        x.save();
        if (part) { x.beginPath(); x.rect(part === 'l' ? -PAD : 60, -PAD, 60 + PAD, BH); x.clip(); }
        for (let i = 0; i < 26; i++) { // loose ends at both sides
            const s = i % 2 ? 1 : -1, y = T + 1 + R() * 17;
            line(x, [[60 + s * 46, y], [60 + s * (56 + R() * 7), y + R() * 8 - 4]], 1.6, R() < 0.5 ? '#c89430' : '#f0d070');
        }
        const p = P(`M10 ${T + 1}Q36 ${T - 1} 60 ${T}Q84 ${T - 1} 110 ${T + 1}Q116 ${T + 10} 109 ${T + 20}Q84 ${T + 17} 60 ${T + 18.6}Q36 ${T + 17} 11 ${T + 20}Q4 ${T + 10} 10 ${T + 1}Z`);
        solid(x, p, grad(x, 0, T, 0, T + 20, '#fbe08a', '#e8bc4c', '#bc8428'), 2.2, 2.4);
        x.save(); x.clip(p);
        for (let i = 0; i < 60; i++) {
            const a = R() * 110, y = T + 1 + R() * 18;
            line(x, [[a, y], [a + 12 + R() * 14, y + R() * 3 - 1.5]], 0.9, ['#a87424', '#fdeeb0', '#c8922e'][i % 3]);
        }
        x.restore();
        for (let i = 0; i < 20; i++) {
            const a = 12 + i * 5 + R() * 3;
            line(x, [[a, T + 1], [a + R() * 6 - 3, T - 3 - R() * 3]], 1.3, i % 2 ? '#d8a43c' : '#f6dc84');
        }
        for (const a of [30, 84]) {
            solid(x, P(`M${a} ${T - 1}Q${a + 3} ${T + 9} ${a} ${T + 20}L${a + 7} ${T + 20}Q${a + 10} ${T + 9} ${a + 7} ${T - 1}Z`), '#e02c26', 1.6, 1.4);
            solid(x, P(`M${a + 4} ${T + 9}q-10 -7 -10 0q0 7 10 0q10 -7 10 0q0 7 -10 0Z`), '#f04a3c', 1.3, 1);
        }
        if (part) line(x, [[60, T - 2], [56, T + 5], [64, T + 10], [57, T + 21]], 3, INK);
        x.restore();
    }
    function cloudPlat(x) {
        // a dozing little cloud: soft, rosy, and gone after one bounce
        const T = PLAT_TOP;
        const list = [[24, T + 15, 12], [42, T + 11, 12], [60, T + 12, 13], [79, T + 11, 12], [97, T + 15, 11.5], [60, T + 20, 13], [38, T + 21, 10.5], [83, T + 21, 10.5]];
        blobs(x, list, '#fffdf8', 2.2);
        x.save(); clipBlobs(x, list);
        x.fillStyle = grad(x, 0, T, 0, T + 34, 'rgba(255,255,255,0)', 'rgba(190,196,236,0.35)', 'rgba(150,160,224,0.85)'); x.fillRect(0, 0, PLAT_W, BH);
        for (const [a, b, r] of [[38, T + 6, 7], [62, T + 5, 8], [84, T + 6, 6]]) glow(x, a, b, r, 'rgba(255,255,255,1)');
        x.restore();
        glow(x, 43, T + 19, 6, 'rgba(244,110,130,0.75)', 'rgba(244,110,130,0)'); glow(x, 77, T + 19, 6, 'rgba(244,110,130,0.75)', 'rgba(244,110,130,0)');
        curve(x, `M47 ${T + 14}q3.5 3.4 7 0M66 ${T + 14}q3.5 3.4 7 0`, 1.7, INK);
        curve(x, `M56.5 ${T + 20}q3.5 3 7 0`, 1.6, '#a83a3a');
    }

    // ---- items ------------------------------------------------------------------------------
    function spring(x, down) {
        // 34x40 box; the coil's foot is at the bottom
        const top = down ? 23 : 6, n = 5, h = 33 - top - 5;
        solid(x, P('M3 40L6 33L28 33L31 40Z'), '#7a7484', 1.8, 1.6);
        const back = [], front = [];
        for (let i = 0; i < n; i++) {
            const y0 = 33 - h * i / n, y1 = 33 - h * (i + 1) / n;
            back.push(`M27 ${(y0 + y1) / 2}Q17 ${y1 - h * 0.03} 7 ${y1}`);
            front.push(`M7 ${y0}Q17 ${y0 + 3} 27 ${(y0 + y1) / 2}`);
        }
        for (const [list, c] of [[back, '#a01c1c'], [front, '#f0463a']]) for (const d of list) { curve(x, d, 5.2, INK); curve(x, d, 2.9, c); }
        if (!down) for (const d of front) curve(x, d.replace(/M7 ([\d.]+)/, (m, y) => `M9 ${y - 0.7}`), 0.8, 'rgba(255,230,210,0.7)');
        solid(x, boxPath(1.5, top - 3, 31, 8, 4), '#f6c42c', 1.9, 1.8);
        solid(x, heartPath(17, top + 1, 2.8), '#e02c26', 0.9, 0.5);
    }
    function licitar(x) {
        // 40x40, the gingerbread heart of every country fair
        solid(x, heartPath(20, 21, 18), '#dc1f2c', 2.2, 3, 0.3, 0.35);
        x.strokeStyle = '#fff4dc';
        const p = heartPath(20, 21, 14.6);
        x.setLineDash([0.1, 3.1]); x.lineWidth = 2.2; x.stroke(p); x.setLineDash([]);
        curve(x, 'M10 13q3 -5 6 0q-3 4 -6 0M30 13q-3 -5 -6 0q3 4 6 0', 1.2, '#fff4dc');
        for (const [a, b] of [[8.5, 19], [31.5, 19], [15.5, 30], [24.5, 30]]) leaf(x, a, b, 5, 1.8, a < 20 ? 0.6 : 2.5, '#6cc04a', 0.5);
        flower(x, 20, 21, 6.6, '#fbf4e2', '#f6c42c', 6);
        oval(x, 9.8, 11.4, 3, 1.7, 'rgba(255,255,255,0.65)', 0, INK, -0.7);
    }
    function apple(x) {
        solid(x, P('M10 7.5Q5 4.5 2.4 9Q0.6 16 6 20.4Q8 21.6 10 20.4Q12 21.6 14 20.4Q19.4 16 17.6 9Q15 4.5 10 7.5Z'), '#e23028', 1.7, 2, 0.3, 0.35);
        oval(x, 5.8, 10.6, 1.4, 2.4, 'rgba(255,255,255,0.75)', 0, INK, 0.4);
        curve(x, 'M10 8Q9.6 4.4 11.4 2', 1.8, '#5a3a20');
        leaf(x, 11, 5, 8, 2.8, -0.4, '#5cb444', 0.9);
    }
    function feather(x) {
        leaf(x, 1, 5, 18, 5, 0, '#34344c', 1.1);
        line(x, [[0.6, 5], [16, 5]], 0.8, '#8a8ab0');
    }

    // ---- birds ------------------------------------------------------------------------------
    const FLAPS = 6;
    const flap = i => Math.cos(i / FLAPS * TAU); // 1 = wings up, -1 = wings down
    // a spread wing from the shoulder: long dark finger feathers fanned out behind a light covert.
    // Drawn pointing straight back along -x, then turned to the beat.
    function wing(x, sx, sy, up, L, light, dark, lw) {
        const turn = up > 0 ? mix(0.1, 1.2, up) : mix(0.1, -0.85, -up);
        x.save(); x.translate(sx, sy); x.rotate(turn); x.scale(1, up > 0 ? 1 : mix(1, 0.85, -up));
        for (let i = 0; i < 9; i++) { // from the trailing edge out to the tip
            const t = i / 8;
            leaf(x, -L * mix(0.16, 0.66, t), L * mix(0.17, 0.0, t), L * mix(0.3, 0.42, t), L * 0.07, mix(Math.PI * 0.62, Math.PI * 1.03, t), dark, lw * 0.75);
        }
        const p = P(`M${L * 0.16} ${L * 0.04}Q${-L * 0.1} ${-L * 0.2} ${-L * 0.46} ${-L * 0.15}Q${-L * 0.72} ${-L * 0.12} ${-L * 0.8} ${L * 0.01}`
            + `Q${-L * 0.7} ${L * 0.12} ${-L * 0.6} ${L * 0.1}Q${-L * 0.52} ${L * 0.23} ${-L * 0.42} ${L * 0.17}Q${-L * 0.33} ${L * 0.29} ${-L * 0.22} ${L * 0.21}Q${-L * 0.1} ${L * 0.3} ${0} ${L * 0.2}Q${L * 0.14} ${L * 0.18} ${L * 0.16} ${L * 0.04}Z`);
        solid(x, p, light, lw, L * 0.045, 0.2, 0.3);
        for (const [a, b] of [[-0.6, -0.01], [-0.42, 0.03], [-0.22, 0.07], [-0.32, -0.07], [-0.12, -0.02]]) curve(x, `M${L * a} ${L * b}q${L * 0.02} ${L * 0.09} ${L * 0.12} ${L * 0.06}`, lw * 0.55, shade(light, 0.72));
        x.restore();
    }
    function stork(x, i) {
        const up = flap(i), dy = -up * 2.2;
        x.save();
        // legs hang from a fixed spot so that Dudek's hands stay on them
        limb(x, [[66, 50 + dy], [64, 72], [66, 92]], [3.2, 2.8, 2.6], '#ee4a26', 1.2);
        limb(x, [[74, 50 + dy], [72, 72], [71, 90]], [3.2, 2.8, 2.6], '#ee4a26', 1.2);
        x.translate(0, dy);
        wing(x, 72, 36, up * 0.9 + 0.12, 60, '#e2dccc', '#2a2632', 1.6);
        for (let k = 0; k < 4; k++) leaf(x, 34, 42 + k * 1.5, 27 - k * 3, 3.6, Math.PI - 0.22 + k * 0.16, '#221e28', 1.4);
        // body and the long curved neck
        limb(x, [[82, 40], [95, 32], [101, 22], [108, 17]], [16, 10, 7.5, 7.5], '#fbf8ee', 2);
        solid(x, P('M30 43Q44 28 66 30Q88 28 92 40Q88 56 62 56Q42 56 30 43Z'), '#fbf8ee', 2.2, 4, 0.2, 0.2);
        limb(x, [[82, 40], [93, 33]], [14, 9], '#fbf8ee', 0);
        solid(x, ovalPath(110, 17, 8.6, 7.4), '#fbf8ee', 2, 1.8, 0.18);
        limb(x, [[104, 18], [100, 24]], [6, 6], '#fbf8ee', 0);
        solid(x, P('M116.5 12.6L143 22.4L115.4 21Z'), '#f0502a', 1.7, 1.4);
        line(x, [[117, 17.4], [138, 21.6]], 0.9, '#8a2010');
        glow(x, 107, 21, 4, 'rgba(236,80,80,0.7)', 'rgba(236,80,80,0)');
        oval(x, 112.6, 15, 2.4, 2.7, '#fff', 0.9); oval(x, 113.3, 15.2, 1.4, 1.7, INK, 0); oval(x, 113.8, 14.4, 0.5, 0.5, '#fff', 0);
        wing(x, 66, 41, up, 66, '#fffdf6', '#2a2632', 2);
        x.restore();
    }
    function crow(x, i) {
        const up = flap(i);
        x.save(); x.translate(0, -up * 1.8);
        wing(x, 38, 28, up * 0.9 + 0.1, 33, '#26263a', '#181824', 1.4);
        for (let k = 0; k < 4; k++) leaf(x, 20, 33 + k * 1.4, 19 - k, 3.4, Math.PI - 0.3 + k * 0.22, '#20202e', 1.2);
        limb(x, [[31, 43], [27, 49]], [2, 2], '#e8a830', 0.9); limb(x, [[37, 43], [34, 50]], [2, 2], '#e8a830', 0.9);
        solid(x, P('M14 34Q22 22 38 23Q54 24 52 34Q48 46 32 46Q20 45 14 34Z'), '#30304a', 2, 3, 0.35, 0.22);
        solid(x, ovalPath(52, 25, 10.6, 10), '#30304a', 2, 2.4, 0.35, 0.22);
        limb(x, [[44, 32], [48, 29]], [10, 10], '#30304a', 0);
        for (const [a, r] of [[46, -2.5], [50, -2], [54, -1.7]]) leaf(x, a, 17, 7, 2, r, '#20202e', 0.9);
        // an open, scolding beak
        solid(x, P('M60 20.5Q70 20 75 26.5L60 26.5Z'), '#f2b430', 1.5, 1);
        solid(x, P('M60 28.5L70 31Q66 34 59 32.6Z'), '#d8902a', 1.4, 1);
        oval(x, 54.5, 22.5, 3.9, 4, '#fff6d0', 1.1); oval(x, 55.8, 23, 1.8, 2.1, '#c01a14', 0); oval(x, 56, 23, 0.9, 1.1, INK, 0);
        line(x, [[49, 16.6], [58.6, 20.4]], 2.6, INK);
        for (const [a, b] of [[27, 33], [33, 37], [39, 32]]) curve(x, `M${a} ${b}q3 3 6 0`, 1, '#5a5a80');
        wing(x, 34, 31, up, 36, '#3c3c58', '#1c1c2a', 1.7);
        x.restore();
    }
    function darkCloud(x) {
        const list = [[24, 24, 14], [44, 17, 15], [66, 18, 15], [87, 24, 13], [56, 29, 14], [36, 31, 10], [76, 31, 10]];
        poly(x, [[50, 38], [42, 52], [49, 51], [43, 66], [60, 47], [52, 48], [58, 38]], '#ffd83c', 1.6);
        line(x, [[82, 40], [78, 50], [82, 50], [78, 58]], 2.6, INK); line(x, [[82, 40], [78, 50], [82, 50], [78, 58]], 1.2, '#ffd83c');
        blobs(x, list, '#5a5070', 2.4);
        x.save(); clipBlobs(x, list);
        x.fillStyle = grad(x, 0, 4, 0, 44, 'rgba(160,146,190,0.7)', 'rgba(90,80,112,0)', 'rgba(26,16,44,0.75)'); x.fillRect(0, 0, 120, 60);
        x.restore();
        for (const [a, b] of [[20, 26], [58, 22], [84, 28]]) curve(x, `M${a} ${b}q5 -7 10 -1q5 -3 6 3`, 1.4, 'rgba(26,16,40,0.6)');
    }

    // ---- lettering and panels ------------------------------------------------------------------
    // one title letter: a carved block with a glossy face and a folk vine running through it
    function letter(x, w, h, ch, col, seed) {
        const R = rng(seed);
        x.font = '128px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        const cx = w / 2, by = h - 32;
        for (let i = 9; i >= 0; i--) { // the block, going back down and right
            x.lineWidth = 13; x.strokeStyle = INK; x.strokeText(ch, cx + i * 0.55, by + i);
        }
        x.lineWidth = 5; x.strokeStyle = shade(col, 0.5);
        for (let i = 8; i > 1; i--) x.strokeText(ch, cx + i * 0.55, by + i);
        x.lineWidth = 6; x.strokeStyle = '#fff3d2'; x.strokeText(ch, cx, by);

        const [c, y] = canvas(w, h);
        y.font = x.font; y.textAlign = 'center'; y.textBaseline = 'alphabetic';
        y.fillStyle = '#000'; y.fillText(ch, cx, by);
        y.globalCompositeOperation = 'source-atop';
        y.fillStyle = grad(y, 0, by - 92, 0, by, shade(col, 1.32), col, shade(col, 0.72)); y.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) {
            const a = cx - 40 + (i % 3) * 38 + R() * 12, b = by - 84 + Math.floor(i / 3) * 34 + R() * 12;
            curve(y, `M${a - 14} ${b + 8}q14 -14 28 0`, 1.8, 'rgba(255,248,220,0.5)');
            leaf(y, a + 8, b + 4, 9, 3, 0.7, 'rgba(255,248,220,0.55)', 0);
            flower(y, a, b, 6.2, i % 2 ? '#fff6e0' : shade(col, 1.6), '#f6c42c', 5);
        }
        y.fillStyle = 'rgba(255,255,255,0.2)'; y.fill(P(`M0 0H${w}V${by - 58}Q${cx} ${by - 38} 0 ${by - 52}Z`));
        x.drawImage(c, 0, 0, w, h);
        x.lineWidth = 2; x.strokeStyle = INK; x.strokeText(ch, cx, by);
    }
    // a cream board framed like a Hlebine painting: carved wood, painted sprigs in the corners
    function panel(x, w, h) {
        const m = 8;
        x.fillStyle = 'rgba(30,14,10,0.35)'; x.fill(boxPath(m + 5, m + 7, w - m * 2, h - m * 2, 16));
        solid(x, boxPath(m, m, w - m * 2, h - m * 2, 16), grad(x, 0, 0, 0, h, '#d8944e', '#a8622e'), 3, 3);
        x.lineWidth = 1.4; x.strokeStyle = '#f6d23c'; x.stroke(boxPath(m + 6, m + 6, w - m * 2 - 12, h - m * 2 - 12, 11));
        paint(x, boxPath(m + 12, m + 12, w - m * 2 - 24, h - m * 2 - 24, 8), grad(x, 0, 0, 0, h, '#fff9e8', '#f4e6c4'), 2);
        const s = Math.min(1, h / 200);
        for (const [a, b, fx, fy] of [[30, 30, 1, 1], [w - 30, 30, -1, 1], [30, h - 30, 1, -1], [w - 30, h - 30, -1, -1]]) {
            x.save(); x.translate(a, b); x.scale(fx * s, fy * s);
            curve(x, 'M6 6Q26 2 44 8M6 6Q2 26 8 44', 1.8, '#3c8a30');
            for (const [p, q, r] of [[22, 4, -0.7], [32, 6, 0.8], [4, 22, 2.2], [6, 32, 0.7]]) leaf(x, p, q, 9, 3, r, '#6cb84c', 0.8);
            flower(x, 7, 7, 9, '#e63a30'); flower(x, 45, 9, 4.6, '#3a72cc'); flower(x, 9, 45, 4.6, '#f2b62a', '#e63a30');
            x.restore();
        }
    }
    // Lilita One has no č, so the hook over the c is painted on by hand
    function banner(x, w, h) {
        const c = w / 2;
        for (const s of [-1, 1]) solid(x, P(`M${c + s * 178} 26L${c + s * 226} 22L${c + s * 210} 46L${c + s * 228} 70L${c + s * 178} 68Z`), '#a81e1e', 2.4, 3);
        solid(x, P(`M${c - 196} 12Q${c} 2 ${c + 196} 12L${c + 196} 60Q${c} 50 ${c - 196} 60Z`), grad(x, 0, 6, 0, 60, '#f04a3c', '#cc2420'), 2.8, 3);
        curve(x, `M${c - 188} 18Q${c} 8 ${c + 188} 18M${c - 188} 54Q${c} 44 ${c + 188} 54`, 1.4, '#f6d23c');
        x.font = '38px ' + FONT; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
        const s = 'skoci do neba!', x0 = c - x.measureText(s).width / 2, y = 44;
        const hook = x0 + x.measureText('sko').width + x.measureText('c').width / 2 + 0.5;
        const v = `M${hook - 5.5} ${y - 30}l5.5 5l5.5 -5`;
        x.lineWidth = 7; x.strokeStyle = INK; x.strokeText(s, x0, y); curve(x, v, 10, INK);
        x.fillStyle = '#fff6e0'; x.fillText(s, x0, y); curve(x, v, 4.4, '#fff6e0');
        for (const s2 of [-1, 1]) flower(x, c + s2 * 164, 34, 9, '#fbf4e2', '#f6c42c', 6);
    }

    // ---- registration -------------------------------------------------------------------------
    // Frames sit in a grid, so that no sheet grows wider than a small GPU can take.
    function sheet(scene, key, frames, fw, fh, draw, rim = false) {
        const n = Math.min(6, frames.length);
        const [c, x] = canvas(fw * n, fh * Math.ceil(frames.length / n));
        const at = i => [(i % n) * fw, Math.floor(i / n) * fh];
        frames.forEach((f, i) => {
            const [a, b] = at(i);
            x.save(); x.beginPath(); x.rect(a, b, fw, fh); x.clip(); x.translate(a, b);
            draw(x, f, i);
            x.restore();
        });
        const register = (name, source) => {
            const tex = scene.textures.addImage(name, source); // addCanvas would keep a second copy of the pixels
            frames.forEach((f, i) => { const [a, b] = at(i); tex.add(f, 0, a * RES, b * RES, fw * RES, fh * RES); });
        };
        register(key, c);
        if (rim) { // moonlight round a dark creature: a picture to lay behind it at night
            const [m, y] = canvas(c.width / RES, c.height / RES);
            y.setTransform(1, 0, 0, 1, 0, 0);
            y.shadowColor = '#b4c8ff'; y.shadowBlur = 3 * RES;
            for (let i = 0; i < 2; i++) y.drawImage(c, 0, 0);
            register(key + '_rub', m);
        }
    }
    function image(scene, key, w, h, draw) {
        const [c, x] = canvas(w, h);
        draw(x, w, h);
        scene.textures.addImage(key, c);
    }

    const STORK = { w: 168, h: 164, ox: 12, oy: 34 }, CROW = { w: 100, h: 100, ox: 12, oy: 21 };
    const DARK_H = 70;
    const flaps = [...Array(FLAPS).keys()].map(i => 'fly' + i);

    function build(scene) {
        const person = (key, def, frames, rim) => sheet(scene, key, frames, FIG.fw, FIG.fh, (x, f) => { x.translate(FIG.mx, FIG.my); drawPerson(x, def, POSES[f]); }, rim);
        person('dudek', DUDEK, Object.keys(POSES).filter(k => k !== 'menace'));
        person('crni', CRNI, ['menace'], true);
        sheet(scene, 'roda', flaps, STORK.w, STORK.h, (x, f, i) => { x.translate(STORK.ox, STORK.oy); stork(x, i); });
        sheet(scene, 'vrana', flaps, CROW.w, CROW.h, (x, f, i) => { x.translate(CROW.ox, CROW.oy); crow(x, i); }, true);
        sheet(scene, 'opruga', ['up', 'down'], 36, 44, (x, f) => { x.translate(1, 3); spring(x, f === 'down'); });
        const board = (key, draw) => image(scene, key, BW, BH, x => {
            x.translate(PAD, PAD); draw(x);
            // a soft shadow lifts the board off whatever is painted behind it
            x.setTransform(1, 0, 0, 1, 0, 0);
            x.globalCompositeOperation = 'destination-over';
            x.shadowColor = 'rgba(30,16,40,0.6)'; x.shadowBlur = 6 * RES; x.shadowOffsetY = 5 * RES;
            x.drawImage(x.canvas, 0, 0);
        });
        for (let v = 0; v < PLANKS; v++) board('p_daska' + v, x => plank(x, v));
        board('p_skrinja', painted);
        board('p_snop', x => sheaf(x));
        board('p_snop_l', x => sheaf(x, 'l'));
        board('p_snop_r', x => sheaf(x, 'r'));
        board('p_oblak', cloudPlat);
        image(scene, 'crni_oblak', 112, DARK_H, darkCloud);
        image(scene, 'srce', 40, 42, licitar);
        image(scene, 'jabuka', 20, 23, apple);
        image(scene, 'slama', 16, 6, x => { line(x, [[2, 3], [14, 3]], 3.6, '#8a5a1c'); line(x, [[2, 3], [14, 3]], 2, '#f6d674'); });
        image(scene, 'perce', 20, 10, feather);
        image(scene, 'pahulja', 20, 20, x => { blobs(x, [[7, 11, 4.4], [13, 11, 4.4], [10, 8, 5]], '#fffdf8', 1.4); });
        image(scene, 'iskra', 18, 18, x => solid(x, starPath(9, 9.4, 8), '#ffdc48', 1.2, 1.2));
        [...'DUDEK'].forEach((ch, i) => image(scene, 'slovo' + i, 120, 150, (x, w, h) => letter(x, w, h, ch, ['#e02a26', '#f4ae24', '#36a044', '#2f68c8'][i % 4], 70 + i)));
        image(scene, 'traka', 470, 80, banner);
        image(scene, 'ploca', 580, 350, panel);
        image(scene, 'plocica', 440, 262, panel);
        Backdrop.build(scene);
    }

    return {
        build, INK, PLAT_W, PLAT_TOP, PLANKS, HANG_N, flaps, airFrame,
        // where a picture's anchor sits inside its margins, as sprite origins
        BOARD_OY: PAD / BH,
        DARK_OY: 18 / DARK_H,
        SOLE_OY: (FIG.my + FIG.h) / FIG.fh,
        STORK_GRIP: [(66 + STORK.ox) / STORK.w, (90 + STORK.oy) / STORK.h],
        kit: { rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, blobs, clipBlobs, leaf, flower, limb, sheet, image, mix },
    };
})();
