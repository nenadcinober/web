// Everybody in the game, painted from a pose. Bodies are drawn in figure units, heads in a finer
// space of their own (HU to the unit) with the middle of the face at 0, 0. All look to the right.
// They are seen from far away, so heads are big and the ink is thick.
const Figures = (() => {
    const { INK, TAU, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, limb, add, sub, mix, lerp } = Brush;
    const LW = 1.25;         // ink round a body, in units
    const HU = 1 / 0.45;     // head units to the world unit
    const unit = (a, b) => { const v = sub(b, a), l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const across = u => [-u[1], u[0]];

    // ================================================================================ faces
    const FACE = {
        round:  'M-11.5 -7Q-13 6 -6 13Q2.5 19 10 12.5Q14.5 4 13 -7Z',
        oval:   'M-10.5 -7Q-11.5 6 -5 12.5Q2.6 18.6 8.8 12Q13 5 12 -7Z',
        long:   'M-10.5 -8Q-11.5 7 -5.5 16.5Q1 22.5 8 17.5Q13 9 12 -8Z',
        square: 'M-11.5 -8L-11.5 6Q-10.5 14.5 -4 17.5Q4 20.5 10.5 17Q14.5 10 13 -8Z',
        fat:    'M-13 -8Q-17.5 6 -12 15Q0 24.5 13 15.5Q17 6 14 -8Z',
    };
    const MOOD = {
        calm: { open: 0, brow: 0 }, grit: { open: 0.3, brow: 1, teeth: true }, shout: { open: 1, brow: 1 }, hurt: { open: 0.8, eyes: 'shut' },
        ko: { open: 0.6, eyes: 'cross' },
    };

    function eyes(x, L, m) {
        const ex = [-1.2, 8.6], ey = -1.6, ink = INK;
        ex.forEach((e, i) => {
            const w = i ? 2.9 : 3.4;
            if (m.eyes === 'cross') { line(x, [[e - 2.6, ey - 2.6], [e + 2.6, ey + 2.6]], 2, ink); line(x, [[e + 2.6, ey - 2.6], [e - 2.6, ey + 2.6]], 2, ink); return; }
            if (m.eyes === 'shut') { line(x, i ? [[e + 3, ey - 3], [e - 1.6, ey], [e + 3, ey + 2.6]] : [[e - 3, ey - 3], [e + 1.6, ey], [e - 3, ey + 2.6]], 2, ink); return; }
            oval(x, e, ey, w, 4.1, '#fffdf6', 1.2);
            oval(x, e + 0.9, ey + 0.3, 1.9, 2.3, L.eyes || INK, 0);
            oval(x, e + 0.9, ey + 0.3, 1.1, 1.4, INK, 0);
            oval(x, e + 1.5, ey - 0.6, 0.7, 0.7, '#fff', 0);
            if (L.lashes) curve(x, i ? `M${e + 1} ${ey - 4}Q${e + 3} ${ey - 4} ${e + 4.4} ${ey - 6}` : `M${e - 1} ${ey - 4}Q${e - 3} ${ey - 4} ${e - 4.6} ${ey - 6}`, 1.4, INK);
        });
        // brows: level, or drawn together for a fight
        const b = Math.max(m.brow || 0, L.mean || 0), w = L.browW || 2, c = L.brow || L.hair, y = ey - 5.2;
        if (m.eyes === 'cross') { curve(x, `M-5 ${y - 1}Q-1 ${y - 4} 2 ${y - 1.6}M6.4 ${y - 1.8}Q9 ${y - 4} 11.6 ${y - 1.2}`, w, c); return; }
        curve(x, `M-5.4 ${y - b * 1.6 + 0.4}Q-1 ${y - 2.4 + b * 1.6} 2.6 ${y - 0.4 + b * 2.4}M6 ${y - 0.4 + b * 2.4}Q9 ${y - 2.2 + b * 1.4} 12 ${y - b * 1.6}`, w, c);
    }
    function mouth(x, m, y = 8, w = 1) {
        if (m.open < 0.15) { curve(x, `M0 ${y + 1.4}Q4 ${y + 2.6} 7.6 ${y + 0.6}`, 1.3, INK); return; }
        const o = m.open, p = P(`M${4 - 5 * w} ${y}Q4 ${y + 1.4} ${4 + 5 * w} ${y}Q${4 + 4.6 * w} ${y + 6.6 * o} 4 ${y + 1 + 6 * o}Q${4 - 4.6 * w} ${y + 6.6 * o} ${4 - 5 * w} ${y}Z`);
        paint(x, p, '#7a1a1a', 1.2);
        x.save(); x.clip(p);
        if (m.teeth) { x.fillStyle = '#fffaf0'; x.fillRect(-4, y, 16, 3.4); for (const a of [1.6, 4, 6.4]) line(x, [[a, y], [a, y + 3.4]], 0.6, 'rgba(60,30,20,0.7)'); }
        else { x.fillStyle = '#fffaf0'; x.fillRect(-4, y, 16, 1.9); oval(x, 4, y + 6 * o + 1, 3.2, 2.2, '#e2565a', 0); }
        x.restore(); paint(x, p, null, 1.2);
    }
    function base(x, L) {
        // the back of the head, the face, rosy cheeks, the ear
        solid(x, ovalPath(-1, -4, 14.4, 12.6), L.hair, 1.9, 2, 0.24, 0.12);
        const f = P(FACE[L.face]);
        solid(x, f, L.skin, 1.9, 2.6, 0.22, 0.35);
        x.save(); x.clip(f);
        const c = L.cheek || 'rgba(232,62,58,0.7)', out = c.replace(/[\d.]+\)$/, '0)');
        glow(x, -6.5, 5.5, 6, c, out); glow(x, 12, 5, 5, c, out);
        x.restore();
    }
    function ear(x, L) {
        solid(x, ovalPath(-12.2, 1.5, 3.1, 4.2), L.skin, 1.5, 1.2);
        curve(x, 'M-12.8 0Q-10.4 1 -11.8 3.4', 0.9, 'rgba(120,50,40,0.8)');
    }
    const nose = (x, L, rx = 4.1, ry = 3.7, cx = 5, cy = 3.2) => solid(x, ovalPath(cx, cy, rx, ry), L.nose || shade(L.skin, 0.93), 1.4, 1.2, 0.2, 0.45);

    // Dudek's hat, with a carnation and a feather
    function hat(x, L, m, flow) {
        const lift = m.eyes === 'cross' ? 7 : 0;
        x.save(); x.translate(0, -8.5 - lift); x.rotate(m.eyes === 'cross' ? -0.25 : -0.05);
        leaf(x, -8, -7, 21, 4.4, -2.05 - flow * 0.25, '#f8f2e2', 1.2); leaf(x, -8, -7, 14, 3.2, -2.55 - flow * 0.25, '#58a848', 1.1);
        solid(x, P('M-11.5 0Q-12 -13 -8 -14.5Q0 -11.6 8 -14.5Q12 -13 11.5 0Z'), L.hat, 1.9, 2.6, 0.3, 0.2);
        paint(x, P('M-11.6 -6Q0 -2.6 11.6 -6L11.5 0L-11.5 0Z'), L.band, 1);
        solid(x, P('M-19.5 -2Q-10 -2.6 0 -1Q10 -2.6 19.5 -2Q17 4.6 0 4.6Q-17 4.6 -19.5 -2Z'), L.hat, 1.9, 1.6, 0.3, 0.3);
        flower(x, -8.5, -5.5, 4.6, '#ee3a34', '#f6d050', 6);
        x.restore();
    }
    const curled = 'M4.6 5.4Q-1 3.6 -5 7.4Q-8 9 -9.6 4.4Q-10 11.5 -3.6 11.4Q2 11 4.6 8.4Q7.6 11 11 10.8Q17 10 16 3.6Q14.4 8 12 6.6Q8.6 3.6 4.6 5.4Z';

    // a kerchief tied at the nape, covering all but the face
    function kerchief(x, col, flow, sprig) {
        const ends = P(`M-10 9Q${-17 - flow * 6} ${12 - flow * 3} ${-21 - flow * 8} ${21 - flow * 9}L${-13 - flow * 5} ${20 - flow * 6}L${-11 - flow * 3} ${27 - flow * 8}Q-6 18 -7 11Z`);
        solid(x, ends, col, 1.7, 1.8, 0.28, 0.2);
        const p = P('M-9.4 14Q-18.5 6 -16 -7Q-13 -20 1 -19.5Q13 -19 14.6 -7.4Q6 -12.4 -1.4 -9.4Q-8.6 -6 -8.4 2Q-8.4 9 -5 13.6Q-7 16 -9.4 14Z');
        solid(x, p, col, 1.9, 2.6, 0.26, 0.24);
        x.save(); x.clip(p); sprig(); x.restore();
        paint(x, p, null, 1.9);
        curve(x, 'M13.4 -8.6Q5.4 -13.6 -2 -10.6Q-9.6 -7 -9.4 2Q-9.4 9 -6 13', 1.1, 'rgba(255,250,230,0.85)');
        solid(x, ovalPath(-9, 11.4, 3, 2.6), col, 1.4, 1);
    }
    const HEADS = {
        dudek(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
            eyes(x, L, m); mouth(x, m, 8.6);
            solid(x, P(curled), L.beard, 1.2, 1, 0.2, 0.25); nose(x, L);
            hat(x, L, m, flow);
        },
        regica(x, L, m, flow) {
            base(x, L);
            // a fringe parted in the middle under the kerchief
            solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q8 -5.4 4.6 -9.6Q0 -4.4 -6.8 -4.6Q-8.6 -2.6 -9.6 1Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            if (m.open < 0.15) { paint(x, P('M0.6 9.4Q2.6 7.8 4.4 8.9Q6.2 7.8 8 9.2Q4.6 13.2 0.6 9.4Z'), '#d8263a', 1); } else mouth(x, m, 8.4, 0.82);
            nose(x, L, 2.5, 2.3, 5.6, 4);
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b, r] of [[-11, -9, 3.4], [-3, -15, 3.4], [7, -14.5, 3], [-13, 2, 3], [-9.6, 8, 2]]) flower(x, a, b, r, '#fff6e4', '#f6c42c');
                for (const [a, b, t] of [[-7, -13, 0.4], [2, -17, 1], [-15, -4, 2], [-12, 6, 1.4], [11, -11, 0.6]]) leaf(x, a, b, 4.4, 1.6, t, '#7cc850', 0.6);
            });
            solid(x, ovalPath(-8.6, 8.4, 1.8, 1.8), '#f6c42c', 0.9, 0.6);
        },
        // an old village woman with round glasses and a kind face: Mamica
        baka(x, L, m, flow) {
            base(x, L);
            solid(x, P('M-9.6 1Q-10.4 -11 1 -13.6Q13 -12 13.4 -4Q8 -5.4 4.6 -9.6Q0 -4.4 -6.8 -4.6Q-8.6 -2.6 -9.6 1Z'), L.hair, 1.3, 1.4);
            eyes(x, L, m);
            for (const [a, b, r] of [[-1, -1.4, 5.4], [9, -1.4, 4.8]]) { paint(x, ovalPath(a, b, r, 5.4), 'rgba(190,225,255,0.18)', 1.3, '#e8b838'); line(x, [[a - 2.4, b - 3], [a - 0.6, b - 3.8]], 1.1, 'rgba(255,255,255,0.8)'); }
            curve(x, 'M-6.6 7Q-5 9 -5.6 11.4M12 7Q11 9 11.4 10.6', 1, 'rgba(130,60,50,0.7)');
            nose(x, L, 3.4, 3, 5.4, 4); mouth(x, m, 9, 0.8);
            kerchief(x, L.scarf, flow, () => {
                for (const [a, b] of [[-11, -9], [-3, -15], [7, -15], [-14, 1], [-9.8, 8], [3, -18], [-7, -17], [-13, -4], [0, -12]]) oval(x, a, b, 1.5, 1.5, L.dots, 0);
            });
        },
        // Lovec Pepek: a green hat with a jay's feather and a proper moustache
        lovec(x, L, m, flow) {
            base(x, L); ear(x, L);
            paint(x, P('M-12.5 -8L-8 -8Q-8.4 -2 -10.2 0.5Q-12 -3 -12.5 -8Z'), L.hair, 0);
            eyes(x, L, m); mouth(x, m, 9);
            solid(x, P('M4.6 5Q0 3.4 -6 6.6Q-9 12 -5 15Q0 14 4.6 9.4Q9 14 14 14.6Q18 11 14.6 6.4Q9 3.4 4.6 5Z'), L.beard, 1.2, 1, 0.2, 0.25); nose(x, L);
            x.save(); x.translate(0, -8.5); x.rotate(-0.06);
            leaf(x, -9, -6, 22, 4.6, -2.2 - flow * 0.25, '#3a72cc', 1.2); leaf(x, -9, -6, 16, 3.6, -2.6 - flow * 0.25, '#fff6e4', 1.1);
            solid(x, P('M-12 0Q-12 -9 -7 -15Q-1 -11 5 -15.6Q11 -10 11.5 0Z'), L.hat, 1.9, 2.6, 0.3, 0.2);
            paint(x, P('M-12 -5.4Q0 -2 11.8 -5.4L11.5 0L-12 0Z'), L.band, 1);
            solid(x, P('M-19 -1Q-10 -3.4 0 -1.6Q11 -3 21 1Q16 5.4 0 4Q-15 5 -19 -1Z'), L.hat, 1.9, 1.6, 0.3, 0.3);
            x.restore();
        },
        // the gentlemen from the city: a bowler, round glasses and no time for anybody
        gospon(x, L, m) {
            base(x, L); ear(x, L);
            eyes(x, L, m);
            for (const [a, r] of [[-1, 5.2], [9, 4.6]]) paint(x, ovalPath(a, -1.4, r, 5.2), 'rgba(190,225,255,0.3)', 1.5, '#e8b838');
            mouth(x, m, 10, 0.8);
            if (L.beard) solid(x, P('M4.6 5.6Q1 4.4 -4 8.6Q0 10.4 4.6 8.4Q9 10.4 13 8.2Q9 4.4 4.6 5.6Z'), L.beard, 1.1, 0.8);
            nose(x, L, 3.6, 3.6);
            const up = m.eyes === 'cross' ? 7 : 0;
            solid(x, P(`M-12.6 ${-8 - up}Q-13 ${-24 - up} 0.4 ${-24 - up}Q13.6 ${-24 - up} 13 ${-8 - up}Z`), L.hat, 1.9, 2.8, 0.3, 0.26);
            paint(x, P(`M-12.8 ${-12.6 - up}Q0 ${-9 - up} 13.2 ${-12.6 - up}L13 ${-7.4 - up}L-12.6 ${-7.4 - up}Z`), L.band, 1);
            solid(x, P(`M-19 ${-10 - up}Q-10 ${-5.6 - up} 0 ${-7 - up}Q11 ${-5.6 - up} 19.6 ${-10 - up}Q18 ${-3.4 - up} 0 ${-3.6 - up}Q-17 ${-3.4 - up} -19 ${-10 - up}Z`), L.hat, 1.9, 1.4, 0.3, 0.3);
        },
        // a weekend cyclist from Zagreb
        purger(x, L, m) {
            base(x, L); ear(x, L);
            eyes(x, L, m); mouth(x, m, 9);
            nose(x, L, 3.8, 3.4);
            solid(x, P('M-13.6 -5Q-15 -20 1 -20.6Q14.6 -20 14.4 -7Q0 -11 -13.6 -5Z'), L.hat, 1.9, 2.8, 0.28, 0.3);
            for (const [a, b] of [[-7, -16], [1, -17.6], [9, -15.6]]) curve(x, `M${a} ${b}q${1.4} 4 0.6 7.6`, 2.6, L.band);
            line(x, [[-9, -6], [-8, 9], [0, 14.6]], 1.4, INK);
        },
    };

    // ================================================================================ bodies
    // Outlines along the spine, neck to hips: [t, distance to the front, distance to the back]
    const BUILD = {
        man:   [[0, 3.6, 4], [0.14, 6.2, 6.2], [0.34, 6.8, 6.2], [0.6, 5.8, 5.2], [0.86, 5.4, 5.4], [1, 5, 5.4]],
        woman: [[0, 3, 3.4], [0.15, 5, 5], [0.36, 6.8, 5], [0.62, 4.4, 4], [0.86, 4.6, 5], [1, 5, 5.6]],
        lean:  [[0, 3.2, 3.6], [0.14, 5.4, 5.6], [0.36, 5.4, 5.6], [0.66, 4.7, 4.5], [1, 4.6, 5]],
    };

    // The body of one figure in one pose. Costumes ask it for points on the torso.
    function body(L, p) {
        const u = unit(p.N, p.H), fw = [u[1], -u[0]];         // down the spine, and out through the chest
        const top = add(p.N, u, -0.4), bot = add(p.H, u, 1.8), prof = BUILD[L.build];
        const reach = (t, k) => {
            t = Math.max(0, Math.min(1, t));
            for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) {
                const f = (t - prof[i - 1][0]) / (prof[i][0] - prof[i - 1][0]);
                return mix(prof[i - 1][k], prof[i][k], (1 - Math.cos(f * Math.PI)) / 2);
            }
        };
        // t down the spine; f from -1 at the back edge to 1 at the front one
        const at = (t, f) => add(lerp(top, bot, t), fw, f >= 0 ? reach(t, 1) * f : reach(t, 2) * f);
        const strip = (t0, t1, f0, f1) => {
            const pts = [];
            for (let i = 0; i <= 14; i++) pts.push(at(mix(t0, t1, i / 14), typeof f1 === 'function' ? f1(i / 14) : f1));
            for (let i = 14; i >= 0; i--) pts.push(at(mix(t0, t1, i / 14), f0));
            return polyPath(pts);
        };
        const q = (...pts) => pts.map(v => `${v[0]} ${v[1]}`).join(' ');
        let d = `M${q(at(0, 1))}`;
        for (let i = 1; i <= 18; i++) d += `L${q(at(i / 18, 1))}`;
        d += `Q${q(add(bot, u, 2.4), at(1, -1))}`;
        for (let i = 17; i >= 0; i--) d += `L${q(at(i / 18, -1))}`;
        const outline = P(d + `Q${q(add(top, u, -2), at(0, 1))}Z`);
        return { u, fw, at, strip, outline, hipF: add(add(p.H, fw, 1.6), u, 0.6), hipB: add(p.H, fw, -1.8), shF: at(0.15, 0.12), shB: at(0.13, -0.05) };
    }

    const seam = (x, c, u, w, lw, col) => { const n = across(u); line(x, [add(c, n, -w), add(c, n, w)], lw, col); };

    function hand(x, L, el, ha, far, open) {
        const u = unit(el, ha), n = across(u), col = far ? shade(L.skin, 0.84) : L.skin;
        const c = add(ha, u, 0.7);
        if (open) {
            for (const a of [-1, 0, 1]) limb(x, [add(c, n, a * 1.3), add(add(c, u, 3.7), n, a * 2)], [1.7, 1.4], col, 0.6);
            limb(x, [c, add(add(c, u, 1.4), n, -3.4)], [1.8, 1.5], col, 0.6);
            solid(x, ovalPath(c[0], c[1], 2.5, 2.5), col, 0.7, 0.7);
            return;
        }
        x.save(); x.translate(c[0], c[1]); x.rotate(Math.atan2(u[1], u[0]));
        solid(x, boxPath(-2.4, -2.7, 5.4, 5.4, 2.2), col, 0.75, 0.9);
        for (const b of [-1.2, 0.1, 1.4]) line(x, [[1.1, b], [2.7, b]], 0.4, 'rgba(90,30,20,0.75)');
        solid(x, P('M-1.8 -1.4Q0 -3.6 1.8 -1.7Q2 0.2 0 0.2Q-1.4 0.4 -1.8 -1.4Z'), col, 0.55, 0.5);
        x.restore();
    }
    function arm(x, L, sh, el, ha, far, open) {
        const a = L.arm || 1, u = unit(el, ha), w = add(ha, u, -1.6), up = unit(sh, el);
        const skin = far ? shade(L.skin, 0.82) : L.skin, top = L.shirt || L.skin, cloth = far ? shade(top, 0.8) : top;
        const w5 = v => v.map(q => q * a);
        hand(x, L, el, ha, far, open);
        if (L.sleeve === 'linen') {
            // a full linen sleeve gathered at the wrist and embroidered twice over
            limb(x, [sh, lerp(sh, el, 0.5), el, lerp(el, w, 0.55), w], w5([6.6, 7.4, 7.4, 7.6, 5]), cloth, LW);
            const b = lerp(sh, el, 0.62);
            seam(x, b, up, 3.2 * a, 1.5, L.stitch); seam(x, b, up, 3 * a, 0.45, '#ffe9a0');
            seam(x, add(w, u, -0.4), u, 2.3 * a, 1.2, L.stitch);
            curve(x, `M${lerp(el, w, 0.2).join(' ')}L${lerp(el, w, 0.75).join(' ')}`, 0.45, 'rgba(90,70,110,0.45)');
        } else if (L.sleeve === 'long') {
            limb(x, [sh, lerp(sh, el, 0.5), el, w], w5([6.8, 6.4, 5.8, 5]), cloth, LW);
            seam(x, add(w, u, -0.7), u, 2.3 * a, 0.6, 'rgba(30,16,20,0.7)');
            curve(x, `M${add(el, across(u), 1.4).join(' ')}L${add(lerp(el, sh, 0.25), across(up), -1).join(' ')}`, 0.5, 'rgba(30,16,20,0.45)');
        } else {
            // bare arms: shoulder, biceps, elbow, forearm, wrist
            limb(x, [sh, lerp(sh, el, 0.45), el, lerp(el, w, 0.35), w], w5([7, 6.5, 4.8, 5.7, 3.8]), skin, LW);
            const m = add(lerp(sh, el, 0.5), across(up), 1.1 * a);
            x.lineWidth = 0.5; x.strokeStyle = 'rgba(110,50,40,0.5)'; x.beginPath(); x.arc(m[0], m[1], 1.9 * a, 0.3, 2.4); x.stroke();
            if (L.sleeve === 'rolled') {
                limb(x, [sh, lerp(sh, el, 0.5), lerp(sh, el, 0.92)], w5([7.2, 7, 6.6]), cloth, LW);
                seam(x, lerp(sh, el, 0.86), up, 3.1 * a, 1.5, shade(cloth, 1.35));
            }
        }
    }

    function foot(x, L, kn, ft, far) {
        // square to the shin in the air, flat when it carries weight
        const s = sub(ft, kn); let r = Math.atan2(s[1], s[0]) - Math.PI / 2;
        if (ft[1] > 61 && Math.abs(r) < 0.9) r = 0; else if (ft[1] > 55 && Math.abs(r) < 0.9) r *= 0.6;
        const c = far ? shade(L.shoes, 0.8) : L.shoes;
        x.save(); x.translate(ft[0], ft[1]); x.rotate(r);
        solid(x, P('M-3 -2.6Q0.6 -4 2.9 -1.6Q6.8 -1.4 6.8 1.7L-3.1 1.7Z'), c, LW, 0.9, 0.24, 0.35);
        line(x, [[-3, 1.9], [6.7, 1.9]], 0.9, INK);
        x.restore();
    }
    function leg(x, L, hp, kn, ft, far) {
        const g = L.leg || 1, cloth = far ? shade(L.pants, 0.8) : L.pants, boot = far ? shade(L.shoes, 0.8) : L.shoes, w = v => v.map(q => q * g);
        const mid = lerp(hp, kn, 0.5), shin = unit(kn, ft), ankle = add(ft, shin, -0.6);
        foot(x, L, kn, ft, far);
        if (L.legs === 'boots') {
            // wide linen gaće gathered into tall boots
            const cuff = lerp(kn, ft, 0.36);
            limb(x, [cuff, lerp(kn, ft, 0.7), ankle], w([6.6, 5.6, 4.8]), boot, LW);
            limb(x, [hp, mid, kn, cuff], w([9.4, 9.2, 8.2, 6.8]), cloth, LW);
            seam(x, add(cuff, shin, 0.7), shin, 3.2 * g, 1.1, L.bootTop);
        } else {
            limb(x, [hp, mid, kn, lerp(kn, ft, 0.4), lerp(kn, ft, 0.88)], w([9.4, 8.8, 7, 6.8, 6]), cloth, LW);
            seam(x, lerp(kn, ft, 0.84), shin, 2.9 * g, 0.6, 'rgba(20,10,16,0.5)');
        }
        const n = across(shin);
        for (const q of [-0.8, 0.9]) { const a = add(kn, shin, q); line(x, [add(a, n, -2.6), add(add(a, n, -0.4), shin, 0.5)], 0.5, 'rgba(40,24,40,0.45)'); }
    }

    // a wide folk skirt that follows the knees, with a pleated hem and a flowered apron
    function skirt(x, L, p, B) {
        const { u, fw } = B, wB = add(add(p.H, u, -2.6), fw, -5.2), wF = add(add(p.H, u, -2.6), fw, 4.8);
        const out = (k, t) => add(p.H, sub(k, p.H), t), kB = out(p.BK, 1.72), kF = out(p.FK, 1.72);
        const o = Math.hypot(kB[0] - kF[0], kB[1] - kF[1]) > 0.5 ? unit(kF, kB) : [-fw[0], -fw[1]];
        // when the legs cross, the hem still runs from the back of the skirt to the front of it
        const s = o[0] * -fw[0] + o[1] * -fw[1] >= 0 ? 1 : -1, sway = p.flow;
        const hB = add(add(s > 0 ? kB : kF, o, 5.6 * s), fw, -sway * 3.4), hF = add(s > 0 ? kF : kB, o, -5.6 * s);
        const mid = lerp(hB, hF, 0.5), low = add(mid, sub(mid, p.H), 0.14);
        const hem = t => { const a = lerp(hB, low, t), b = lerp(low, hF, t); return lerp(a, b, t); };
        const d = (a, b) => `${a[0]} ${a[1]} ${b[0]} ${b[1]}`;
        const c1 = add(lerp(wB, hB, 0.35), fw, -1.6), c2 = add(lerp(wF, hF, 0.35), fw, 1.6);
        const shape = P(`M${wB.join(' ')}Q${d(c1, hB)}Q${d(low, hF)}Q${d(c2, wF)}Z`);
        solid(x, shape, L.skirt, LW, 1.8, 0.24, 0.3);
        x.save(); x.clip(shape);
        const w = t => lerp(wB, wF, t);
        for (let t = 0.08; t < 1; t += 0.12) line(x, [lerp(w(t), hem(t), 0.2), hem(t)], 0.5, 'rgba(70,50,100,0.4)');
        const ring = (k, lw, c) => { x.beginPath(); for (let t = -0.02; t <= 1.03; t += 0.05) { const q = lerp(w(t), hem(t), k); x.lineTo(q[0], q[1]); } x.lineWidth = lw; x.strokeStyle = c; x.stroke(); };
        ring(0.95, 1.9, L.hem); ring(0.85, 0.7, L.hem); ring(0.95, 0.5, '#ffe9a0');
        // the apron covers the front half
        const ts = [0, 0.25, 0.5, 0.75, 1].map(k => mix(0.5, 1.02, k)), ap = polyPath([...ts.map(w), ...ts.reverse().map(t => lerp(w(t), hem(t), 0.86))]);
        solid(x, ap, L.apron, LW, 1.2, 0.26, 0.24);
        x.save(); x.clip(ap);
        ring(0.8, 1.1, L.trim); ring(0.72, 0.5, L.trim);
        for (const [t, k, r, c] of [[0.62, 0.55, 1.7, 0], [0.8, 0.5, 2.1, 1], [0.95, 0.58, 1.6, 0], [0.72, 0.28, 1.2, 1], [0.9, 0.26, 1.2, 0]]) {
            const q = lerp(w(t), hem(t), k);
            leaf(x, q[0], q[1] + r, 2.6, 0.9, 0.5, '#6cb84c', 0.35); leaf(x, q[0], q[1] + r, 2.6, 0.9, 2.6, '#6cb84c', 0.35);
            flower(x, q[0], q[1], r, L.posies[c], '#f6d23c');
        }
        x.restore(); x.restore();
        paint(x, shape, null, LW);
    }

    function belt(x, L, B) {
        x.save(); x.clip(B.outline);
        solid(x, B.strip(0.84, 0.99, -1.1, 1.1), L.belt, 0.7, 0.8, 0.26, 0.3);
        x.restore();
        const c = B.at(0.915, 0.62), a = Math.atan2(B.u[1], B.u[0]) - Math.PI / 2;
        x.save(); x.translate(c[0], c[1]); x.rotate(a);
        solid(x, boxPath(-1.7, -1.5, 3.4, 3, 0.6), '#f2bc34', 0.6, 0.5); x.strokeStyle = '#8a5a14'; x.lineWidth = 0.4; x.strokeRect(-0.7, -0.6, 1.4, 1.2);
        x.restore();
    }
    function sash(x, L, B, flow) {
        // tassels first, streaming from the back hip
        const o = B.at(0.93, -0.92);
        for (const k of [0, 1]) {
            const a = 2.0 + flow * 0.95 - k * 0.34, m = add(o, [Math.cos(a) * 4, Math.sin(a) * 4]), e = add(m, [Math.cos(a + flow * 0.3) * 5, Math.sin(a + flow * 0.3) * 5]);
            limb(x, [o, m, e], [2.2, 2.2, 1.9], L.belt, 0.6);
            for (let j = -1; j <= 1; j++) line(x, [e, add(e, [Math.cos(a + j * 0.3) * 2.2, Math.sin(a + j * 0.3) * 2.2])], 0.6, L.trim);
        }
        x.save(); x.clip(B.outline);
        solid(x, B.strip(0.79, 1.01, -1.1, 1.1), L.belt, 0.7, 0.8, 0.24, 0.3);
        for (const t of [0.86, 0.94]) line(x, [B.at(t, -1), B.at(t, 0), B.at(t, 1)], 0.45, L.trim);
        x.restore();
    }

    // What everyone wears over the torso.
    const TORSO = {
        folk(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.4);
            x.save(); x.clip(B.outline);
            // an open embroidered vest: the shirt shows down the front
            const edge = t => 0.3 + Math.sin(t * Math.PI) * 0.12;
            solid(x, B.strip(-0.05, 1.05, -1.3, edge), L.vest, LW, 1.2, 0.3, 0.2);
            solid(x, B.strip(-0.05, 1.05, 0.84, 1.3), L.vest, 0.6, 0.6, 0.3, 0.2);
            const hemline = []; for (let t = 0; t <= 1; t += 0.1) hemline.push(B.at(t, edge(t) - 0.13)); line(x, hemline, 0.55, L.trim);
            const f = B.at(0.42, -0.36);
            leaf(x, f[0], f[1] + 1.4, 3.6, 1.2, 0.5, '#4a9a3a', 0.4); leaf(x, f[0], f[1] + 1.4, 3.6, 1.2, 2.6, '#4a9a3a', 0.4);
            flower(x, f[0], f[1], 2.1, L.belt);
            for (let i = 0; i < 4; i++) oval(x, ...B.at(0.2 + i * 0.17, 0.56), 0.62, 0.62, L.trim, 0.35);
            x.restore(); paint(x, B.outline, null, LW);
            // a bow at the collar
            const c = B.at(0.1, 0.62); for (const s of [-1, 1]) solid(x, ovalPath(c[0] + s * 1.5, c[1] + 0.3, 1.6, 1, s * 0.4), L.belt, 0.5, 0.4);
            sash(x, L, B, p.flow);
        },
        blouse(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.4);
            x.save(); x.clip(B.outline);
            if (L.shawl) {
                solid(x, B.strip(-0.05, 0.62, -1.3, t => 1.3 - t * 1.5), L.shawl, LW, 1.2);
                for (let i = 0; i < 9; i++) { const q = B.at(0.04 + i * 0.065, 1.2 - i * 0.165); line(x, [q, add(q, [0.4, 2.6])], 0.6, L.trim); }
            } else {
                solid(x, B.strip(0.22, 1.05, -1.3, 0.12), L.vest, 0.7, 1, 0.26, 0.2); solid(x, B.strip(0.22, 1.05, 0.88, 1.3), L.vest, 0.6, 0.6, 0.26, 0.2);
                for (let i = 0; i < 4; i++) line(x, [B.at(0.4 + i * 0.13, 0.16), B.at(0.47 + i * 0.13, 0.86)], 0.5, L.trim);
                flower(x, ...B.at(0.5, -0.42), 1.8, '#fff6e4', '#f6c42c');
            }
            x.restore(); paint(x, B.outline, null, LW);
            if (!L.shawl) for (const [t, r] of [[0.1, 0.75], [0.17, 0.95]]) for (let i = 0; i < 7; i++) oval(x, ...B.at(t + Math.sin(i / 6 * Math.PI) * 0.05, -0.1 + i * 0.17), r, r, '#e8303a', 0.4);
            sash(x, L, B, p.flow);
        },
        // a city suit with a tie
        suit(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.8, 0.3, 0.22);
            x.save(); x.clip(B.outline);
            solid(x, polyPath([B.at(-0.05, 0.05), B.at(-0.05, 1.3), B.at(0.2, 1.3), B.at(0.62, 0.66)]), '#fffaf0', 0.8, 0.6);
            solid(x, polyPath([B.at(0.02, 0.5), B.at(0.02, 0.8), B.at(0.5, 0.78), B.at(0.6, 0.66), B.at(0.5, 0.52)]), L.tie, 0.7, 0.5);
            for (const t of [0.72, 0.88]) solid(x, ovalPath(...B.at(t, 0.62), 0.9, 0.9), L.trim, 0.4, 0.3);
            x.restore(); paint(x, B.outline, null, LW);
        },
        // a hunter's jacket with a belt of cartridges across it
        lovac(x, L, p, B) {
            solid(x, B.outline, L.shirt, LW, 1.8, 0.3, 0.22);
            x.save(); x.clip(B.outline);
            solid(x, polyPath([B.at(-0.05, 0.2), B.at(-0.05, 1.3), B.at(0.24, 1.2), B.at(0.4, 0.62)]), L.vest, 0.7, 0.6);
            const s = [B.at(-0.02, -0.7), B.at(0.45, 0.1), B.at(0.95, 0.95)]; line(x, s, 4, INK); line(x, s, 2.6, L.strap);
            for (let i = 0; i < 6; i++) { const q = lerp(s[0], s[2], 0.14 + i * 0.15); solid(x, ovalPath(q[0], q[1], 0.8, 1.6, 0.7), '#f2bc34', 0.4, 0.3); }
            x.restore(); paint(x, B.outline, null, LW);
            belt(x, L, B);
        },
    };
    function cape(x, L, p, B) {
        const f = p.flow, a = B.at(0.04, 0.3), b = B.at(0.05, -0.9), k = Math.max(p.BK[1], p.H[1]) + 7;
        const e0 = [b[0] - 9 - f * 13, k - Math.max(0, f) * 12], e1 = [p.H[0] + 1 - f * 5, k + 1 - Math.max(0, f) * 7];
        const m = [(e0[0] + e1[0]) / 2, Math.max(e0[1], e1[1])];
        const s = P(`M${a.join(' ')}L${b.join(' ')}Q${b[0] - 7 - f * 3} ${b[1] + 13} ${e0.join(' ')}Q${lerp(e0, m, 0.5)[0]} ${m[1] - 3} ${m.join(' ')}Q${lerp(m, e1, 0.5)[0]} ${m[1] - 3} ${e1.join(' ')}Z`);
        solid(x, s, L.cape, LW, 1.8, 0.3, 0.2);
        for (const t of [0.3, 0.6]) curve(x, `M${lerp(b, a, t).join(' ')}Q${lerp(b, e0, 0.6)[0] + 5 * t} ${lerp(b, e0, 0.6)[1]} ${lerp(e0, e1, t).join(' ')}`, 0.6, 'rgba(40,6,20,0.5)');
    }

    // ================================================================================ weapons
    // Each lies along +x with the hand at 0, 0.
    const WOOD = '#b07a42';
    const WEAPONS = {
        fork(x, L) {
            const m = L.metal || '#d4dae4';
            limb(x, [[-19, 0], [22, 0]], [1.9, 1.7], WOOD, 0.6);
            limb(x, [[21, -5], [20, 0], [21, 5]], [1.5, 1.9, 1.5], m, 0.6);
            for (const b of [-5, 0, 5]) limb(x, [[21, b], [29, b * 1.06], [35, b * 0.94]], [1.5, 1.3, 0.6], m, 0.6);
        },
        broom(x, L) {
            limb(x, [[-17, 0], [18, 0]], [1.8, 1.7], '#a8783e', 0.6);
            solid(x, P('M16 -2.2Q26 -8 37 -6.6L34.6 -3L38 -1L35 1.6L38 4L34 7Q25 8 16 2.2Z'), '#e0b050', 0.8, 1.3);
            for (const b of [-4, -1.6, 0.8, 3.4]) line(x, [[19, b * 0.4], [33, b]], 0.55, 'rgba(110,60,16,0.75)');
            line(x, [[20, -3.4], [20, 3.4]], 1.3, '#c8302a');
            if (L.magic) glow(x, 36, 0, 9, L.magic, 'rgba(0,0,0,0)');
        },
        // a cooking pot, held level whichever way the arm goes
        pot(x, L, p) {
            x.rotate(-p.wa * Math.PI / 180); const c = L.pot || '#4a4a58', k = L.potS || 1; x.translate(3, -1); x.scale(k, k);
            curve(x, 'M-9 -5Q0 -17 9 -5', 2.6, INK); curve(x, 'M-9 -5Q0 -17 9 -5', 1.2, '#c8ccd8');
            solid(x, P('M-10 -5Q-12 9 0 9.6Q12 9 10 -5Z'), c, LW, 2.2, 0.32, 0.36);
            solid(x, ovalPath(0, -5, 10.8, 3), shade(c, 1.2), LW, 0.8); oval(x, 0, -5, 8, 1.8, L.stew || '#e8a040', 0.5);
            if (L.stew) { glow(x, 0, -8, 11, 'rgba(255,120,30,0.6)', 'rgba(255,80,10,0)'); for (const [a, b] of [[-4, -11], [1, -15], [5, -10]]) oval(x, a, b, 2.4, 2, 'rgba(255,240,220,0.75)', 0); }
            else flower(x, 0, 2.4, 3, '#fff6e4', '#e63a30');
        },
        rifle(x, L, p) {
            const n = L.barrels || 1, l = L.long || 0;
            for (let i = n - 1; i >= 0; i--) limb(x, [[2, -1.4 - i * 2], [27 + l, -1.6 - i * 2]], [2, 1.7], '#5a6274', 0.8);
            solid(x, P('M-17 1Q-18 7 -13 7L-4 2.6L12 1.4L12 -1.8L-4 -2.2Z'), L.stock || '#9a5a2c', LW, 1);
            curve(x, 'M-1 2.4q2 4 5 0', 1.2, INK);
            if (l) { limb(x, [[2, -5.4], [12, -5.4]], [2.6, 2.6], '#2c3040', 0.8); oval(x, 13, -5.4, 1, 1.7, '#8ae0ff', 0.6); }
            if (p.fire) { const a = 30 + l; glow(x, a, -2, 16, 'rgba(255,210,90,0.9)', 'rgba(255,120,20,0)'); solid(x, starPath(a + 3, -2, 8, 7, 0.4), '#ffe04a', 0.8, 0.8); }
        },
        torba(x, L) {
            solid(x, boxPath(2, -9, 13, 18, 2), L.bag || '#8a4a24', LW, 1.6);
            line(x, [[6, -9], [6, 9]], 1, 'rgba(40,16,10,0.7)'); solid(x, boxPath(4.4, -2, 4, 4, 0.8), '#f2bc34', 0.6, 0.4);
            curve(x, 'M2 -3.4Q-2.6 0 2 3.4', 2.2, INK);
        },
    };
    // a pot lid makes a fine shield
    function lid(x, p) {
        const c = add(p.BH, [1.6, 0]);
        solid(x, ovalPath(c[0], c[1], 6.6, 9.6, 0.1), '#b4bcd0', 0.9, 1.8, 0.3, 0.5);
        x.lineWidth = 0.6; x.strokeStyle = 'rgba(40,40,70,0.6)'; x.stroke(ovalPath(c[0], c[1], 4.8, 7.4, 0.1));
        solid(x, ovalPath(c[0] + 1, c[1], 2, 2.2), '#c8302a', 0.6, 0.6);
    }
    function held(x, L, p) {
        if (!L.weapon || p.empty) return;
        x.save(); x.translate(p.FH[0], p.FH[1]); x.rotate(p.wa * Math.PI / 180);
        WEAPONS[L.weapon](x, L, p);
        x.restore();
    }

    // ================================================================================ the cast
    // Defenders change with their level: the last character of the name is the level, and at the top
    // one it is followed by the way they went (a or b).
    const DUDEK = { style: 'hurl', weapon: 'fork', head: 'dudek', face: 'round', build: 'man', torso: 'folk', sleeve: 'linen', legs: 'boots', arm: 1.1, skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', nose: '#ee9a74',
        hat: '#2a2430', band: '#d62a22', shirt: '#fbf6e8', stitch: '#d62a22', vest: '#33304a', trim: '#f0b830', belt: '#d62a22', pants: '#f6f0de', shoes: '#33262a', bootTop: '#d62a22' };
    const REGICA = { style: 'hurl', weapon: 'pot', head: 'regica', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'linen', legs: 'boots', leg: 0.86, skin: '#fbcaa0', hair: '#6a3a1e', eyes: '#2f6ac0', lashes: true, browW: 1.8,
        scarf: '#dc2430', shirt: '#fdf8ec', stitch: '#d62a30', vest: '#c02432', trim: '#f0b830', belt: '#f0b830', skirt: '#fbf4e4', hem: '#d62a30', apron: '#2f62b8', posies: ['#fff6e4', '#f0483c'], pants: '#fbf4e4', shoes: '#a82420', bootTop: '#f0b830' };
    const MAMICA = { style: 'cast', weapon: 'broom', head: 'baka', face: 'oval', build: 'woman', torso: 'blouse', sleeve: 'long', legs: 'plain', leg: 0.84, skin: '#f4c09a', hair: '#e8e2ea', brow: '#8a7a88', browW: 2.2, mean: 0.9, posies: ['#fff6e4', '#f0483c'], pants: '#3a3040', shoes: '#2c2230', stoop: 0.5,
        scarf: '#8a4a2c', dots: '#ffe0a0', shirt: '#a87a5a', shawl: '#7a4a34', trim: '#f0b830', belt: '#d8402c', skirt: '#8a6a52', hem: '#e8a030', apron: '#f4ecd8' };
    const LOVEC = { style: 'aim', weapon: 'rifle', head: 'lovec', face: 'square', build: 'man', torso: 'lovac', sleeve: 'long', legs: 'boots', arm: 1.05, skin: '#f2b48a', hair: '#5a4a3a', beard: '#7a5a3a', browW: 2.6,
        hat: '#5a8a3a', band: '#8a5a2c', shirt: '#6a9a48', vest: '#fbf6e8', strap: '#9a5a2c', trim: '#f0b830', belt: '#7a4a28', pants: '#c8a468', shoes: '#4a3028', bootTop: '#8a5a34' };
    const GOSPON = { style: 'carry', weapon: 'torba', head: 'gospon', face: 'long', build: 'lean', torso: 'suit', sleeve: 'long', legs: 'plain', mean: 0.8, browW: 2.2, skin: '#f0c8a8', hair: '#3a3440', hat: '#3c4258', band: '#c8302a', shirt: '#66708c', tie: '#c8302a', trim: '#f2bc34', pants: '#4a5068', shoes: '#241e28' };
    const LOOKS = {
        dudek0: { ...DUDEK, hat: '#e8bc58', band: '#8a5a2c', vest: '#a8743c', trim: '#e8d8a8', belt: '#8a5a34', stitch: '#b88a5a', bootTop: '#8a6a4a', shoes: '#6a4a34', metal: '#a8a0a0' },
        dudek1: DUDEK,
        dudek2: { ...DUDEK, shield: true, cape: '#c8242a', vest: '#2a4a9a' },
        dudek3a: { ...DUDEK, shield: true, cape: '#a8182a', vest: '#d8941c', trim: '#fff0b0', hat: '#7a1a24', band: '#ffd23a', metal: '#ffd23a', stitch: '#e8a01c' },
        dudek3b: { ...DUDEK, quiver: true, vest: '#2f8a4a', belt: '#2f8a4a', hat: '#1f5a38', band: '#f0b830', stitch: '#2f8a4a', bootTop: '#2f8a4a' },
        regica0: { ...REGICA, scarf: '#5a9ad8', vest: '#4a7ab8', stitch: '#4a7ab8', hem: '#4a7ab8', apron: '#f4ecd8', shoes: '#6a4a34', pot: '#5a5a68' },
        regica1: REGICA,
        regica2: { ...REGICA, scarf: '#e8a01c', vest: '#b02432', apron: '#2f8a4a', pot: '#3a6ac8', potS: 1.15 },
        regica3a: { ...REGICA, scarf: '#8a2a8a', vest: '#6a2a7a', stitch: '#8a2a8a', hem: '#8a2a8a', apron: '#f0b830', posies: ['#e63a30', '#8a2a8a'], pot: '#d87a34', potS: 1.5 },
        regica3b: { ...REGICA, scarf: '#ff7a1c', vest: '#a81c1c', hem: '#ff7a1c', apron: '#a81c1c', posies: ['#ffd23a', '#ff7a1c'], pot: '#a8281c', potS: 1.25, stew: '#ffb02a' },
        mamica0: MAMICA,
        mamica1: { ...MAMICA, scarf: '#6a3a9a', dots: '#f0d0ff', shirt: '#7a5ab0', shawl: '#4a3478', skirt: '#5a4a88', hem: '#e8a030' },
        mamica2: { ...MAMICA, scarf: '#3a2a5a', dots: '#e07af0', shirt: '#8a3aa8', shawl: '#2c2244', skirt: '#3c2c5c', hem: '#c04ad8', apron: '#6a2a7a', posies: ['#f0b830', '#e07af0'], magic: 'rgba(200,90,255,0.7)' },
        mamica3a: { ...MAMICA, scarf: '#1c1428', dots: '#8aff4a', shirt: '#3a2a4a', shawl: '#181022', skirt: '#221834', hem: '#7ae04a', apron: '#2c5a34', posies: ['#a8e84a', '#e04ad0'], trim: '#8aff4a', magic: 'rgba(130,255,70,0.95)', cape: '#2a1a44', mean: 1.2 },
        mamica3b: { ...MAMICA, scarf: '#fff8ec', dots: '#4a8ad8', shirt: '#6aa8e8', shawl: '#3a72cc', skirt: '#fbf4e4', hem: '#f0b830', apron: '#6aa8e8', posies: ['#fff6e4', '#f0b830'], magic: 'rgba(255,224,110,0.95)', halo: true, mean: 0 },
        lovec0: LOVEC,
        lovec1: { ...LOVEC, hat: '#3a7048', band: '#d62a22', shirt: '#3f7a50', stock: '#b06a30', long: 3 },
        lovec2: { ...LOVEC, hat: '#7a4a2c', band: '#f0b830', shirt: '#9a5a34', vest: '#fbe8b8', strap: '#3a2a24', pants: '#5a6a48', long: 5, cape: '#3f7a50' },
        lovec3a: { ...LOVEC, hat: '#24404c', band: '#ffd23a', shirt: '#2f5a6c', strap: '#f0b830', pants: '#3a4a54', long: 12, stock: '#d8941c', cape: '#1c3440' },
        lovec3b: { ...LOVEC, hat: '#a8281c', band: '#fff0b0', shirt: '#c04a2a', strap: '#3a2a24', pants: '#4a3a34', barrels: 2, stock: '#5a2a1c' },
        poreznik: GOSPON,
        purger: { ...GOSPON, head: 'purger', face: 'oval', torso: 'folk', sleeve: 'rolled', weapon: null, mean: 0.2, hat: '#3a8ad8', band: '#fff6e4', shirt: '#4a9ae0', vest: '#2f62b8', trim: '#fff6e4', belt: '#e63a30', pants: '#2a2c3c', shoes: '#f4f0e4', cheek: 'rgba(240,60,50,0.9)' },
        cinovnik: { ...GOSPON, hat: '#5a4a6a', beard: '#4a3a34', face: 'fat' },
        radnik: { ...GOSPON, head: 'purger', face: 'square', hat: '#f0a020', band: '#fff6e4', mean: 1 },
        direktor: { ...GOSPON, face: 'fat', hat: '#1c1a24', band: '#ffd23a', beard: '#2a2028', mean: 1.2, skin: '#f0b494', cheek: 'rgba(230,50,50,0.9)' },
    };

    function drawHead(x, L, p) {
        const v = sub(p.HD, p.N), s = 1.32 / HU;
        x.save(); x.translate(p.HD[0], p.HD[1] - 3); x.rotate((Math.atan2(v[0], -v[1]) * 0.85 - 0.16) * (L.stoop && p.face !== 'ko' ? 0.35 : 1)); x.scale(s, s);
        HEADS[L.head](x, L, MOOD[p.face], p.flow);
        x.restore();
    }

    // a bundle of forks on the back
    function bundle(x, B) {
        const a = B.at(-0.1, -1.2), b = B.at(0.8, -1.4);
        for (const k of [-5, 0, 5]) { x.save(); x.translate(a[0] + k * 0.6, a[1]); x.rotate(-1.75 + k * 0.05); x.scale(0.62, 0.7); x.translate(-12, 0); WEAPONS.fork(x, {}); x.restore(); }
        limb(x, [a, b], [6.4, 5], '#8a5228', LW);
    }
    // anybody on two legs in pose p
    function person(x, L, p) {
        p = Poses.stoop(p, L.stoop);
        const B = body(L, p), open = p.open && !L.weapon, lying = p.face === 'ko';
        if (L.cape) cape(x, L, p, B);
        if (L.quiver) bundle(x, B);
        arm(x, L, B.shB, p.BE, p.BH, true, open);
        if (L.shield && !lying) lid(x, p);
        leg(x, L, B.hipB, p.BK, p.BF, true);
        leg(x, L, B.hipF, p.FK, p.FF, false);
        if (L.skirt) skirt(x, L, p, B);
        limb(x, [add(p.N, B.u, 1), lerp(p.N, p.HD, 0.5)], [6, 6], shade(L.skin, 0.86), LW);
        TORSO[L.torso](x, L, p, B);
        if (L.style === 'aim') { drawHead(x, L, p); held(x, L, p); } else { held(x, L, p); drawHead(x, L, p); }
        arm(x, L, B.shF, p.FE, p.FH, false, open);
        if (L.halo) { const c = p.HD; for (const [w, k] of [[3.4, INK], [1.8, '#ffe04a']]) { x.lineWidth = w; x.strokeStyle = k; x.stroke(ovalPath(c[0] - 1, c[1] - 20, 11, 3.4, -0.1)); } }
    }

    // ================================================================================ beasts
    // Painted in the same box: standing on y = 63, the middle at x = 24.
    const phase = name => (+name.slice(-1) || 0);
    function lisica(x, name) {
        const i = phase(name), walk = name.startsWith('walk'), t = i / 8 * TAU, dead = name === 'down' || name === 'fall';
        const F = '#ee7424', W = '#fff4e0', D = '#3a2028';
        x.save();
        if (dead) { x.translate(24, 63); x.rotate(name === 'down' ? Math.PI : -0.9); x.translate(-24, name === 'down' ? -30 : -60); }
        const bob = walk ? Math.sin(t * 2) * 1.6 : 0;
        const by = 43 + bob, sw = walk ? 7 : 0, foot = k => [Math.cos(t + k) * sw, Math.max(0, Math.sin(t + k)) * (walk ? 6 : 0)];
        const leg = (hx, k, c) => { const [a, l] = foot(k); const e = [hx + a, 62 - l]; limb(x, [[hx, by + 3], [hx + a * 0.3 - 1.4, by + 11], e], [5, 3.4, 2.6], c, LW); limb(x, [lerp([hx, by + 10], e, 0.7), e, [e[0] + 2.6, e[1] + 0.4]], [2.8, 2.8, 2.4], D, 0.6); };
        leg(11, 0.6, shade(F, 0.74)); leg(35, 3.6, shade(F, 0.74));
        // the brush: as long as the rest of him
        const f = walk ? Math.sin(t) * 3 : 0;
        const T = P(`M9 ${by - 2}Q-4 ${by - 14 - f} -17 ${by - 10 - f}Q-25 ${by - 4 - f} -17 ${by + 2}Q-6 ${by + 9} 9 ${by + 4}Z`); solid(x, T, F, LW, 1.8);
        solid(x, P(`M-13 ${by - 11 - f}Q-24 ${by - 9 - f} -20.4 ${by - 2}Q-17 ${by + 1} -14 ${by + 2}L-15.4 ${by - 2}L-11.6 ${by - 4}Z`), W, 0.7, 1);
        solid(x, P(`M6 ${by - 3}Q16 ${by - 10} 30 ${by - 8}Q42 ${by - 9} 42 ${by + 1}Q40 ${by + 9} 30 ${by + 6}Q16 ${by + 10} 8 ${by + 5}Q4 ${by + 1} 6 ${by - 3}Z`), F, LW, 2.2);
        paint(x, P(`M42 ${by - 1}Q40 ${by + 9} 30 ${by + 5.6}Q34 ${by} 42 ${by - 1}Z`), W, 0.5);
        leg(15, 3.7, F); leg(38, 0.5, F);
        x.translate(45, by - 9); x.scale(1.22, 1.22);
        for (const [a, c] of [[-6, shade(F, 0.8)], [0, F]]) { solid(x, P(`M${a - 4} -6L${a - 3} -17Q${a + 4} -13 ${a + 5} -5Z`), c, 0.8, 1); paint(x, P(`M${a - 2} -7L${a - 1.6} -13Q${a + 2} -10 ${a + 2.6} -6Z`), D, 0.3); }
        solid(x, P('M-11 -2Q-9 -9.6 0 -9.4Q8 -8 11 -2.4L20 1Q20 4.4 15 4.6L6 6Q0 10 -7 7Q-11 5 -11 -2Z'), F, LW, 1.8);
        paint(x, P('M19 2.6Q16 4.4 6 5.8Q0 9.6 -6.6 6.8Q-1 3 6 2.4Z'), W, 0.5);
        oval(x, 19.6, 1.2, 1.7, 1.4, D, 0.4);
        if (dead) { line(x, [[1, -5], [5, -1]], 1, INK); line(x, [[5, -5], [1, -1]], 1, INK); }
        else { oval(x, 4, -2.4, 2.4, 2.7, '#fffdf4', 0.8); oval(x, 4.7, -2.2, 1.3, 1.6, INK, 0); line(x, [[0.6, -6.6], [6.4, -4.8]], 1.4, INK); }
        x.restore();
    }
    const BIRD = '#fdfaf0', ORANGE = '#f28a1c';
    // 56 x 48, soles at the bottom
    function goose(x, i) {
        const t = i / 8 * TAU, s = Math.sin(t), nod = Math.cos(t * 2) * 1.2;
        for (const k of [-1, 1]) {
            const fx = 22 + k * s * 7, fy = 46 - Math.max(0, k * Math.cos(t)) * 4;
            limb(x, [[22 + k * 2, 36], [fx, fy]], [2.8, 2.6], ORANGE, 1);
            solid(x, P(`M${fx - 3} ${fy + 1.4}L${fx + 8} ${fy + 1.4}L${fx + 1} ${fy - 3}Z`), ORANGE, 1.1, 0.7);
        }
        x.translate(0, Math.abs(s) * 1.2);
        limb(x, [[32, 28], [38, 19], [38 + nod * 0.6, 10]], [11, 7.4, 6.8], BIRD, 1.8);
        solid(x, P('M0 21Q7 26 13 21Q26 15 37 23Q42 33 33 38Q12 43 0 21Z'), BIRD, 2, 3.2, 0.2);
        limb(x, [[32, 28], [37, 20]], [9.4, 6.4], BIRD, 0);
        solid(x, P('M9 25Q21 18 31 26Q24 37 9 25Z'), '#e6decc', 1.5, 1.8);
        for (const q of [0, 1, 2]) curve(x, `M${12 + q * 2} ${27.4 + q * 2.4}q6 2.6 ${11 - q * 2} 0.4`, 1, 'rgba(120,100,90,0.6)');
        x.translate(nod, 0);
        solid(x, ovalPath(40, 9, 6.8, 6.4), BIRD, 1.9, 1.7, 0.2);
        // hissing: an open bill and a frown
        solid(x, P('M45 4.4L55.4 6.4L45.4 9.6Z'), ORANGE, 1.4, 1); solid(x, P('M45.4 10.2L53 13L44 13.6Z'), shade(ORANGE, 0.86), 1.2, 0.7);
        oval(x, 42, 7.4, 2.2, 2.4, '#fff', 0.8); oval(x, 42.8, 7.8, 1.2, 1.5, INK, 0);
        line(x, [[38.6, 3], [44.6, 5.8]], 2.2, INK);
        glow(x, 39, 12, 3.4, 'rgba(236,80,80,0.75)', 'rgba(236,80,80,0)');
    }
    // a spread wing from the shoulder: long dark finger feathers fanned out behind a light covert
    const flap = i => Math.cos(i / 8 * TAU); // 1 = wings up, -1 = wings down
    function wing(x, sx, sy, up, L, light, dark, lw) {
        const turn = up > 0 ? mix(0.1, 1.2, up) : mix(0.1, -0.85, -up);
        x.save(); x.translate(sx, sy); x.rotate(turn); x.scale(1, up > 0 ? 1 : mix(1, 0.85, -up));
        for (let i = 0; i < 9; i++) { // from the trailing edge out to the tip
            const t = i / 8;
            leaf(x, -L * mix(0.16, 0.66, t), L * mix(0.17, 0.0, t), L * mix(0.3, 0.42, t), L * 0.07, mix(Math.PI * 0.62, Math.PI * 1.03, t), dark, lw * 0.75);
        }
        solid(x, P(`M${L * 0.16} ${L * 0.04}Q${-L * 0.1} ${-L * 0.2} ${-L * 0.46} ${-L * 0.15}Q${-L * 0.72} ${-L * 0.12} ${-L * 0.8} ${L * 0.01}`
            + `Q${-L * 0.7} ${L * 0.12} ${-L * 0.6} ${L * 0.1}Q${-L * 0.52} ${L * 0.23} ${-L * 0.42} ${L * 0.17}Q${-L * 0.33} ${L * 0.29} ${-L * 0.22} ${L * 0.21}Q${-L * 0.1} ${L * 0.3} ${0} ${L * 0.2}Q${L * 0.14} ${L * 0.18} ${L * 0.16} ${L * 0.04}Z`), light, lw, L * 0.045, 0.2, 0.3);
        for (const [a, b] of [[-0.6, -0.01], [-0.42, 0.03], [-0.22, 0.07], [-0.32, -0.07], [-0.12, -0.02]]) curve(x, `M${L * a} ${L * b}q${L * 0.02} ${L * 0.09} ${L * 0.12} ${L * 0.06}`, lw * 0.55, shade(light, 0.72));
        x.restore();
    }
    // 76 x 58 round the body, the wings reach well outside it
    function crow(x, i, dead) {
        const up = dead ? -0.4 : flap(i);
        x.save(); x.translate(0, -up * 1.8);
        wing(x, 38, 28, up * 0.9 + 0.1, 33, '#2c2c46', '#1c1c2c', 1.6);
        for (let k = 0; k < 4; k++) leaf(x, 20, 33 + k * 1.4, 19 - k, 3.4, Math.PI - 0.3 + k * 0.22, '#24243a', 1.3);
        limb(x, [[31, 43], [27, 49]], [2, 2], '#e8a830', 0.9); limb(x, [[37, 43], [34, 50]], [2, 2], '#e8a830', 0.9);
        solid(x, P('M14 34Q22 22 38 23Q54 24 52 34Q48 46 32 46Q20 45 14 34Z'), '#3a3a5a', 2.2, 3, 0.35, 0.26);
        solid(x, ovalPath(52, 25, 10.6, 10), '#3a3a5a', 2.2, 2.4, 0.35, 0.26);
        limb(x, [[44, 32], [48, 29]], [10, 10], '#3a3a5a', 0);
        for (const [a, r] of [[46, -2.5], [50, -2], [54, -1.7]]) leaf(x, a, 17, 7, 2, r, '#24243a', 0.9);
        solid(x, P('M60 20.5Q70 20 75 26.5L60 26.5Z'), '#f2b430', 1.6, 1); solid(x, P('M60 28.5L70 31Q66 34 59 32.6Z'), '#d8902a', 1.5, 1);
        if (dead) { line(x, [[52, 20], [57, 25]], 1.8, '#fff6d0'); line(x, [[57, 20], [52, 25]], 1.8, '#fff6d0'); }
        else { oval(x, 54.5, 22.5, 4.2, 4.3, '#fff6d0', 1.1); oval(x, 55.8, 23, 2, 2.3, '#c01a14', 0); oval(x, 56, 23, 0.9, 1.1, INK, 0); line(x, [[49, 16.2], [59, 20.2]], 2.8, INK); }
        for (const [a, b] of [[27, 33], [33, 37], [39, 32]]) curve(x, `M${a} ${b}q3 3 6 0`, 1, '#6a6a94');
        wing(x, 34, 31, up, 36, '#484868', '#20202f', 1.9);
        x.restore();
    }

    // 72 x 48; how: walk or dazed
    function boar(x, i, how) {
        const t = i / 8 * TAU, s = Math.sin(t), HIDE = '#7a5038', runs = how === 'walk' ? 1 : 0;
        const step = (a, d, up, dark) => { limb(x, [[a, 32], [a + d * 0.5, 39], [a + d, 45 - up]], [8, 6, 4.6], dark ? '#4a2e22' : '#64402c', 1.5); solid(x, P(`M${a + d - 3.4} ${43 - up}h7.4l1.4 4.4h-9.6Z`), '#2c1c1c', 1.1, 0.7); };
        const leg = (a, k, dark) => step(a, runs * k * s * 7, runs * Math.max(0, k * Math.cos(t)) * 4, dark);
        leg(16, -1, true); leg(46, 1, true);
        if (runs) x.translate(0, Math.abs(s) * 1.2);
        curve(x, `M7 22Q0 ${18 + s * 2} 3 ${12 + s * 3}q-4 1 -3 4`, 4, INK); curve(x, `M7 22Q0 ${18 + s * 2} 3 ${12 + s * 3}q-4 1 -3 4`, 2, HIDE);
        // the bristles along the back
        for (let k = 0; k < 15; k++) { const q = 9 + k * 2.9, h = 15 - Math.sin((k + 1) / 15 * Math.PI) * 8.4; solid(x, polyPath([[q - 2.6, h + 5], [q - 3.4, h - 5 - (k % 2) * 2], [q + 2.6, h + 4]]), '#3c241c', 1, 0.6); }
        solid(x, P('M5 24Q6 12 24 9Q42 5 52 14Q56 24 52 34Q40 41 20 38Q5 36 5 24Z'), HIDE, 2.1, 4, 0.3, 0.3);
        for (const [a, b] of [[14, 20], [20, 28], [28, 18], [34, 27], [24, 34], [12, 29], [40, 33]]) curve(x, `M${a} ${b}q-4 0 -6 3`, 1.2, 'rgba(40,18,14,0.6)');
        leg(21, 1); leg(41, -1);
        x.save();
        solid(x, P('M42 15Q50 9 58 15Q66 20 70 27Q72 33 67 35Q58 37 50 35Q41 28 42 15Z'), shade(HIDE, 1.08), 2, 3, 0.28, 0.34);
        solid(x, P('M44 15Q40 5 47 3Q53 8 51 15Z'), '#5a3828', 1.6, 1.4); solid(x, ovalPath(68.6, 30.6, 3.6, 5, -0.2), '#e09a8a', 1.6, 1.2); for (const q of [-1.6, 1.6]) oval(x, 69 + q * 0.3, 30.4 + q, 0.8, 0.8, INK, 0);
        solid(x, P('M58 34Q57 27 63 23Q61 30 63 34Z'), '#fff6e0', 1.3, 0.8);
        if (how === 'dazed') { curve(x, 'M52.6 21a3 3 0 1 1 3 3a4.6 4.6 0 1 1 3.6 -5', 1.5, '#fff6d0'); for (let k = 0; k < 3; k++) { const a = t + k / 3 * TAU; flower(x, 54 + Math.cos(a) * 14, 2 + Math.sin(a) * 4, 3.4, '#ffdc48', '#e8801c'); } }
        else { oval(x, 56, 20.4, 3, 3.2, '#fff6d0', 1); oval(x, 57, 20.8, 1.4, 1.7, '#b01a14', 0); line(x, [[50.6, 14.4], [59.6, 18.6]], 2.6, INK); }
        x.restore();
    }
    // Jastreb: a hawk the size of a door, its talons out
    function hawk(x, i, dead) {
        const up = dead ? -0.4 : flap(i), C = '#b8743a', D = '#6a3c20';
        x.save(); x.translate(0, -up * 2.4);
        wing(x, 40, 27, up * 0.9 + 0.1, 46, shade(C, 0.74), shade(D, 0.8), 1.8);
        for (let k = 0; k < 5; k++) leaf(x, 18, 32 + k * 1.6, 25 - k, 4.4, Math.PI - 0.34 + k * 0.2, k % 2 ? '#e8cc98' : D, 1.4);
        for (const a of [32, 40]) { limb(x, [[a, 42], [a + 2, 51]], [4, 3], '#f2b430', 1.1); for (const d of [-0.2, 0.6, 1.4]) leaf(x, a + 2, 51, 7, 1.6, d, '#3a2a28', 0.8); }
        solid(x, P('M12 34Q22 19 40 20Q58 22 55 34Q50 48 32 47Q19 46 12 34Z'), C, 2.4, 3.4, 0.32, 0.3);
        x.save(); x.clip(P('M12 34Q22 19 40 20Q58 22 55 34Q50 48 32 47Q19 46 12 34Z')); paint(x, P('M28 50Q34 34 58 30L60 52Z'), '#f6e2b4', 0); for (const [a, b] of [[36, 40], [42, 37], [48, 35], [40, 44], [46, 41], [51, 39]]) curve(x, `M${a} ${b}q2.4 3 4.8 0`, 1.5, D); x.restore();
        solid(x, ovalPath(54, 22, 11.6, 10.6), '#fbf0d8', 2.3, 2.4, 0.26, 0.3);
        solid(x, P('M43 20Q43 9 54 10Q64 10 65 18Q55 13 48 24Z'), C, 1.6, 1.6);
        solid(x, P('M62 17Q75 17 75 31Q70 25 61 27Z'), '#f2b430', 1.7, 1.2);
        if (dead) { line(x, [[53, 17], [59, 23]], 2, INK); line(x, [[59, 17], [53, 23]], 2, INK); }
        else { oval(x, 57, 20.6, 4, 4, '#ffe04a', 1.2); oval(x, 58.2, 21, 2, 2.4, INK, 0); line(x, [[50, 14], [62.4, 18.6]], 3.2, INK); }
        wing(x, 35, 30, up, 50, C, D, 2.1);
        x.restore();
    }

    // ================================================================================ on wheels
    function wheel(x, cx, cy, r, a, hub = '#d8dce8') {
        solid(x, ovalPath(cx, cy, r, r), '#33303c', 1.5, 1.8, 0.3, 0.3); solid(x, ovalPath(cx, cy, r * 0.52, r * 0.52), hub, 1, 1);
        for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; oval(x, cx + Math.cos(q) * r * 0.28, cy + Math.sin(q) * r * 0.28, r * 0.09, r * 0.09, INK, 0); }
    }
    function driver(x, who, a, b, s, mood) {
        const L = LOOKS[who]; x.save(); x.translate(a, b); x.scale(s / HU, s / HU); HEADS[L.head](x, L, MOOD[mood], 0); x.restore();
    }
    function bicycle(x, name) {
        const i = phase(name), t = i / 8 * TAU, dead = name === 'down';
        const R = 12, G = 63 - R, a = -2, b = 46;
        for (const c of [a, b]) {
            for (const [w, k] of [[4, INK], [1.4, '#8a90a0']]) { x.lineWidth = w; x.strokeStyle = k; x.stroke(ovalPath(c, G, R - 1.6, R - 1.6)); }
            for (let k = 0; k < 6; k++) { const q = t + k * TAU / 6; line(x, [[c, G], [c + Math.cos(q) * (R - 3), G + Math.sin(q) * (R - 3)]], 0.7, '#8a90a0'); }
        }
        const frame = [[a, G], [18, G + 1], [36, 35], [14, 36], [a, G]];
        for (const [w, k] of [[4.6, INK], [2.4, '#e63a30']]) { line(x, frame, w, k); line(x, [[14, 36], [18, G + 1]], w, k); line(x, [[b, G], [36, 35], [35, 28]], w, k); }
        for (const [w, k] of [[4, INK], [2, '#c8ccd8']]) line(x, [[33, 27], [40, 27], [42, 31]], w, k);
        limb(x, [[9, 32], [18, 32]], [4, 3], '#5a3a2a', 1);
        const pedal = q => [18 + Math.cos(q) * 6, G + 1 + Math.sin(q) * 6], FF = pedal(t), BF = pedal(t + Math.PI), H = [13, 28];
        const kn = f => Brush.joint(H, f, 27, [1, -0.6]);
        person(x, LOOKS.purger, { H, N: [25, 10], HD: [29, 2], FE: [30, 22], FH: [39, 25], BE: [32, 20], BH: [40, 25], FF, BF, FK: kn(FF), BK: kn(BF), wa: 0, flow: 0.7, face: dead ? 'ko' : 'calm' });
        solid(x, P('M38 29H54L52 40H40Z'), '#d8a45a', 1.3, 1.2); for (const q of [42, 46, 50]) line(x, [[q, 30], [q, 39]], 0.7, 'rgba(90,46,16,0.7)'); // the basket is still empty
    }
    // the delegation in its little "fićo"
    function fico(x, name) {
        const i = phase(name), b = Math.sin(i / 4 * TAU) * 0.8, dead = name === 'down', C = '#5ab4e0';
        x.save(); x.translate(0, b);
        oval(x, -22, 52, 3, 2.4, 'rgba(120,120,130,0.4)', 0);
        const shape = P('M-22 50Q-24 36 -12 32Q-6 12 12 10H28Q42 11 48 30Q66 33 68 42V52Q68 55 64 55H-18Q-22 55 -22 50Z');
        solid(x, shape, C, 2, 3.4, 0.28, 0.4);
        const w = P('M-5 31Q0 15 12 14.6H28Q38 15 43 31Z');
        paint(x, w, '#fff4d0', 1.6);
        x.save(); x.beginPath(); x.rect(-10, -30, 80, 61); x.clip(); driver(x, 'cinovnik', 5, 23, 0.8, dead ? 'ko' : 'calm'); driver(x, 'poreznik', 28, 23, 0.86, dead ? 'ko' : 'grit'); x.restore();
        line(x, [[17, 14.6], [17, 31]], 3, INK); line(x, [[17, 14.6], [17, 31]], 1.2, C);
        solid(x, P('M-6 31H45L48 34H-9Z'), shade(C, 1.2), 1.1, 0.6);
        curve(x, 'M18 34V53M40 34Q43 44 40 53', 1.1, 'rgba(20,40,70,0.7)'); solid(x, boxPath(30, 37, 6, 2.2, 1), '#e8ecf4', 0.7, 0.4);
        // a folder of red tape tied on the roof
        solid(x, boxPath(6, 3, 24, 7, 1.4), '#fff6e0', 1.3, 1); for (const q of [5, 7.6]) line(x, [[7, q], [29, q]], 0.7, 'rgba(90,70,60,0.7)'); line(x, [[13, 3], [13, 10]], 2, '#e63a30'); line(x, [[23, 3], [23, 10]], 2, '#e63a30');
        solid(x, ovalPath(65, 41, 3.6, 4.4), '#fff2a0', 1.3, 0.8); solid(x, boxPath(60, 50, 11, 4.4, 2), '#d8dce8', 1.2, 0.8); solid(x, boxPath(-26, 50, 11, 4.4, 2), '#d8dce8', 1.2, 0.8); solid(x, boxPath(-23, 40, 4, 5, 1), '#e63a30', 1, 0.5);
        x.restore();
        for (const c of [-6, 52]) wheel(x, c, 54, 9, i / 4 * TAU / 3);
        if (dead) smoke(x, 60, 24);
    }
    function smoke(x, a, b) { for (const [u, v, r] of [[0, 0, 5], [5, -8, 7], [-3, -17, 9], [6, -27, 8]]) { oval(x, a + u, b + v, r, r * 0.86, 'rgba(90,86,100,0.75)', 0); oval(x, a + u - r * 0.25, b + v - r * 0.25, r * 0.5, r * 0.4, 'rgba(200,196,210,0.7)', 0); } }
    function digger(x, name) {
        const i = phase(name), t = i / 4 * TAU, b = Math.sin(t) * 0.7, dead = name === 'down', Y = '#ffc62a';
        // tracks
        const tr = boxPath(-20, 46, 60, 17, 8.4); solid(x, tr, '#4a4654', 2, 2.4, 0.32, 0.3);
        for (let k = 0; k < 11; k++) { const q = -16 + ((k + i / 4) % 11) * 5.2; line(x, [[q, 46.6], [q, 49.6]], 1.8, INK); line(x, [[36 - (q + 16), 59.6], [36 - (q + 16), 62.4]], 1.8, INK); }
        for (const c of [-11, 3, 17, 31]) { solid(x, ovalPath(c, 54.5, 5, 5), '#9aa0b0', 1.2, 1); oval(x, c, 54.5, 1.4, 1.4, INK, 0); }
        x.save(); x.translate(0, b);
        solid(x, P('M-26 46V30Q-26 26 -22 26H34V46Z'), Y, 2, 3, 0.26, 0.4);
        for (let k = 0; k < 5; k++) solid(x, polyPath([[-24 + k * 7, 45], [-20 + k * 7, 38], [-16 + k * 7, 38], [-20 + k * 7, 45]]), '#33303c', 0.6, 0);
        solid(x, boxPath(-20, 14, 5, 13, 1.4), '#6a6674', 1.3, 1); if (!dead) for (const [q, r] of [[0, 3], [1, 4.4], [2, 5.6]]) oval(x, -19 - q * 4 - i % 2, 9 - q * 7, r, r * 0.8, 'rgba(80,76,90,0.5)', 0);
        // the cab
        solid(x, P('M-6 28V-4Q-6 -8 -2 -8H20Q25 -8 26 -3L30 28Z'), Y, 2, 2.6, 0.24, 0.4);
        const w = P('M-1 20V-3H20L24 20Z'); paint(x, w, '#bfeaf8', 1.5); x.save(); x.clip(w); driver(x, 'radnik', 10, 12, 0.84, dead ? 'ko' : 'shout'); x.fillStyle = 'rgba(255,255,255,0.3)'; x.fill(P('M0 20L10 -4H15L5 20Z')); x.restore(); paint(x, w, null, 1.5);
        solid(x, boxPath(5, -13, 7, 5, 2), i % 2 ? '#ff5a2a' : '#ffb02a', 1.2, 0.8);
        // the arm and its bucket
        const s = Math.sin(t) * 3, el = [52, -14 + s], hd = [66, 18 + s * 1.4];
        limb(x, [[30, 34], el], [10, 7.6], Y, 1.8); limb(x, [el, hd], [7.6, 5.6], shade(Y, 0.94), 1.7); line(x, [[34, 20], [46, 2 + s]], 4.4, INK); line(x, [[34, 20], [46, 2 + s]], 2.2, '#d8dce8');
        for (const q of [el, hd]) solid(x, ovalPath(q[0], q[1], 3, 3), '#6a6674', 1.1, 0.8);
        x.translate(hd[0], hd[1]); solid(x, P('M-9 -2L8 -2Q12 12 2 18Q-10 19 -12 8Z'), '#8a8694', 1.8, 2, 0.3, 0.4); for (const q of [-10, -5, 0]) solid(x, P(`M${q - 1} 15L${q - 1} 23L${q + 4} 17Z`), '#e8ecf4', 1, 0.6);
        x.restore();
        if (dead) smoke(x, 8, 24);
    }
    // the director's long black limousine, flag and all
    function limo(x, name) {
        const i = phase(name), b = Math.sin(i / 4 * TAU) * 0.7, dead = name === 'down', C = '#2c2a3a'; x.translate(4, 0);
        x.save(); x.translate(0, b);
        solid(x, P('M-32 50Q-34 36 -24 33L-8 31Q-2 13 10 12H34Q44 13 50 30L70 33Q78 36 78 46V51Q78 55 74 55H-28Q-32 55 -32 50Z'), C, 2, 3.6, 0.3, 0.42);
        const w = P('M-3 31Q1 17 11 16H33Q41 17 45 31Z'); paint(x, w, '#ffe8b0', 1.6);
        x.save(); x.beginPath(); x.rect(-10, -30, 80, 61); x.clip(); driver(x, 'direktor', 12, 21, 1.02, dead ? 'ko' : 'grit'); driver(x, 'cinovnik', 34, 24, 0.7, dead ? 'ko' : 'calm'); x.restore();
        line(x, [[24, 16], [24, 31]], 3, INK);
        for (const [w1, k] of [[3.4, INK], [1.8, '#ffd23a']]) line(x, [[-29, 42], [75, 42]], w1, k);
        curve(x, 'M22 33V54M46 33V54', 1, 'rgba(180,180,220,0.5)');
        for (let k = 0; k < 4; k++) line(x, [[74 - k * 2.6, 35.6], [75 - k * 2.6, 40]], 1.2, '#e8ecf4');
        solid(x, ovalPath(74, 46, 3.4, 3.8), '#fff2a0', 1.3, 0.8); for (const q of [66, -36]) solid(x, boxPath(q, 50, 15, 5, 2.4), '#e8ecf4', 1.3, 0.9); solid(x, boxPath(-32, 44, 4, 4.4, 1), '#e63a30', 1, 0.5);
        const f = Math.sin(i / 4 * TAU) * 2; limb(x, [[62, 33], [62, 12]], [1.6, 1.4], '#e8ecf4', 0.9); solid(x, P(`M61 11Q53 ${8 + f} 45 ${12 - f}L46 ${22 - f}Q54 ${19 + f} 61 22Z`), '#e63a30', 1.3, 1); solid(x, starPath(53, 15.6, 3), '#ffd23a', 0.5, 0.3);
        x.restore();
        for (const c of [-14, 60]) wheel(x, c, 54, 9.4, i / 4 * TAU / 3, '#ffd23a');
        if (dead) smoke(x, 66, 26);
    }

    // ================================================================================ defenders made of wood and brick
    function skep(x, cx, by, s, C = '#f0bc4a', hole = '#3a2018') {
        x.save(); x.translate(cx, by); x.scale(s, s);
        const p = P('M-14 0Q-17 -16 -8 -25Q0 -31 8 -25Q17 -16 14 0Z'); solid(x, p, C, LW / s, 3, 0.26, 0.4);
        x.save(); x.clip(p); for (let i = 0; i < 6; i++) { const y = -3.4 - i * 4.6; curve(x, `M-17 ${y}Q0 ${y + 4.6} 17 ${y}`, 1.2, 'rgba(120,64,14,0.75)'); } x.restore();
        oval(x, 0, -5.6, 4, 3.4, hole, 1);
        x.restore();
    }
    function bee(x, a, b, s, up, C = '#ffd23a') {
        for (const r of [-0.5, 0.5]) oval(x, a - 0.6 * s + r * s, b - 2.4 * s, 1.5 * s, (up ? 2.5 : 1.3) * s, 'rgba(235,248,255,0.92)', 0.5, INK, r);
        solid(x, ovalPath(a, b, 3 * s, 2.1 * s), C, 0.8, 0.5); for (const q of [-0.9, 0.7]) line(x, [[a + q * s, b - 1.7 * s], [a + q * s, b + 1.7 * s]], 0.9 * s, INK);
    }
    function pcele(x, lv, name) {
        const i = phase(name), hot = name.startsWith('strike'), hornets = lv === '3b', col = hornets ? '#ff8a2a' : '#ffd23a';
        const plank = (y, a, b) => { for (const q of [a + 4, b - 4]) limb(x, [[q, y], [q, 62]], [4, 4], '#8a5a34', LW); solid(x, boxPath(a, y - 2, b - a, 5, 1.4), '#b07a42', LW, 1.2); };
        if (hornets) {
            // a hollow willow with a hornets' nest hanging in it
            limb(x, [[22, 55], [20, 38], [12, 22], [4, 8]], [17, 15, 10, 5], '#7a5236', 1.5); limb(x, [[20, 36], [36, 18], [48, 14]], [11, 7, 4], '#7a5236', 1.5);
            for (const [a, b] of [[4, 6], [12, 2], [48, 12], [40, 8]]) for (let k = 0; k < 5; k++) leaf(x, a, b, 11, 3.4, k * 1.25 + a, k % 2 ? '#6cb84c' : '#3c8a30', 0.9);
            const p = P('M31 18Q46 18 48 34Q48 50 38 54Q27 50 26 36Q26 20 31 18Z'); solid(x, p, '#c8a88a', LW, 3); x.save(); x.clip(p); for (let k = 0; k < 7; k++) curve(x, `M24 ${22 + k * 5}Q37 ${28 + k * 5} 50 ${22 + k * 5}`, 1.7, k % 2 ? '#8a6a5a' : '#e8d0b0'); x.restore(); oval(x, 38, 45, 3.8, 3.4, '#2a1414', 1);
        } else if (lv === '3a') {
            // the bee house: a roofed stand full of painted hives
            for (const q of [-7, 55]) limb(x, [[q, 62], [q, 10]], [4.4, 4.4], '#8a5a34', LW);
            plank(56, -10, 58); plank(34, -10, 58);
            ['#e63a30', '#3a72cc', '#f6c42c', '#48a848', '#e63a30', '#3a72cc'].forEach((c, k) => { const a = -5 + (k % 3) * 20, b = k < 3 ? 16 : 38; solid(x, boxPath(a, b, 18, 16, 1.4), c, LW, 2); oval(x, a + 9, b + 11, 4, 2.2, '#2a1414', 0.7); flower(x, a + 9, b + 5, 3, '#fff6e4', '#f6c42c'); });
            solid(x, P('M-16 14L-6 -6H54L64 14Z'), '#c84a2c', LW * 1.2, 2.6); for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) curve(x, `M${-12 + k * 8 + (r % 2) * 4} ${0 + r * 5}q4 5 8 0`, 0.9, 'rgba(80,16,10,0.8)');
        } else {
            plank(50, 0, 48);
            if (lv === '0') skep(x, 24, 48, 1.15);
            else { skep(x, 11, 48, 0.86); skep(x, 37, 48, 0.86, '#e8a83a'); }
            if (lv === '2') { plank(24, 6, 42); skep(x, 24, 22, 0.86, '#ffd05a'); }
        }
        const n = { 0: 3, 1: 4, 2: 5 }[lv] || 6;
        for (let k = 0; k < n; k++) { const a = k * 2.4 + i * 0.7, r = hot ? 34 : 25; bee(x, 24 + Math.cos(a) * r, 20 + Math.sin(a * 1.7 + k) * 17, hornets ? 1.5 : 1.15, (i + k) % 2, col); }
    }
    function bell(x, cx, cy, s, a, C = '#f6c42c') {
        x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s);
        oval(x, 0, 12.6, 2.4, 2.4, '#8a5a1c', 1); solid(x, P('M-9 11Q-6 8 -6 1Q-5 -6 0 -6Q5 -6 6 1Q6 8 9 11Z'), C, 1.3 / s, 1.8, 0.28, 0.5); line(x, [[-7, 8.4], [7, 8.4]], 0.8, 'rgba(110,60,10,0.7)');
        x.restore();
    }
    function roofed(x, pts, c) { solid(x, polyPath(pts), c, LW * 1.1, 2.4); }
    function zvono(x, lv, name) {
        const i = phase(name), sw = name.startsWith('strike') ? [0.7, -0.7, 0.35][i] : 0, WALL = '#fdf4de';
        const cross = (a, b, s = 1) => { for (const [w, c] of [[4.6 * s, INK], [2.2 * s, '#ffce38']]) { line(x, [[a, b], [a, b - 13 * s]], w, c); line(x, [[a - 4.6 * s, b - 8.6 * s], [a + 4.6 * s, b - 8.6 * s]], w, c); } };
        const arch = (a, b, w, h, c) => paint(x, Motifs.archPath(a - w / 2, b, w, h), c, LW);
        const tiles = (a, b, w, n) => { for (let k = 0; k < n; k++) curve(x, `M${a + k * w / n} ${b}q${w / n / 2} 4 ${w / n} 0`, 0.9, 'rgba(80,16,10,0.8)'); };
        if (lv === '0') { // a bell on two posts by the road
            for (const q of [8, 40]) limb(x, [[q, 63], [q, 14]], [5.4, 5], '#9a6438', LW);
            roofed(x, [[-2, 18], [24, -2], [50, 18]], '#c84a2c'); tiles(6, 12, 36, 5); limb(x, [[8, 22], [40, 22]], [4, 4], '#9a6438', LW);
            bell(x, 24, 32, 1.1, sw); cross(24, -2);
        } else if (lv === '1') {
            solid(x, boxPath(4, 22, 40, 41, 1), WALL, LW, 2.4); solid(x, boxPath(2, 57, 44, 6, 1), '#c8a878', LW, 1);
            arch(24, 57, 14, 22, '#8a4a26'); roofed(x, [[-3, 24], [24, 4], [51, 24]], '#c84a2c'); tiles(6, 18, 36, 5);
            solid(x, boxPath(15, -9, 18, 16, 1), WALL, LW, 1.4); roofed(x, [[11, -8], [24, -20], [37, -8]], '#d85a34'); arch(24, 6, 12, 13, '#3a3050'); bell(x, 24, -3, 0.6, sw); cross(24, -19, 0.8);
        } else {
            const gold = lv === '3a', storm = lv === '3b', dome = gold ? ['#fff0a0', '#ffc62a', '#c8801c'] : storm ? ['#9ab0e8', '#4a62b0', '#2c3a78'] : ['#7ad0a4', '#3f9a78', '#1f6456'], wall = storm ? '#c8ccdc' : WALL;
            solid(x, boxPath(-2, 30, 52, 33, 1), wall, LW, 2.4); solid(x, boxPath(-4, 57, 56, 6, 1), storm ? '#8a90a8' : '#c8a878', LW, 1);
            if (storm) for (const [a, b] of [[2, 36], [38, 34], [6, 48], [40, 46]]) solid(x, boxPath(a, b, 8, 5, 1), '#a0a6bc', 0.8, 0.8);
            else for (const q of [5, 43]) { arch(q, 50, 7, 12, '#3a72cc'); }
            roofed(x, [[-7, 32], [4, 18], [44, 18], [55, 32]], storm ? '#4a5278' : '#c84a2c'); tiles(-2, 27, 52, 8);
            solid(x, boxPath(11, -14, 26, 70, 1), wall, LW, 2.4); arch(24, 57, 12, 20, '#8a4a26');
            solid(x, boxPath(9, 14, 30, 4, 1), storm ? '#8a90a8' : '#eacb90', LW, 0.8); oval(x, 24, 26, 5, 5, '#fffdf4', 1.2); line(x, [[24, 22.6], [24, 26], [26.6, 27.4]], 1.1, INK);
            arch(24, 12, 17, 22, '#3a3050'); bell(x, 24, -1, 0.86, sw, storm ? '#a8e4ff' : undefined);
            solid(x, P('M7 -14C1 -30 17 -31 22 -42H26C31 -31 47 -30 41 -14Z'), grad(x, 5, 0, 43, 0, ...dome), LW * 1.1, 2.6);
            if (storm) { limb(x, [[24, -42], [24, -58]], [2, 1.4], '#d8dce8', 1); solid(x, ovalPath(24, -47, 3.4, 3.4), '#ffe04a', 1.1, 0.8); glow(x, 24, -50, sw ? 20 : 12, 'rgba(130,220,255,0.85)', 'rgba(90,160,255,0)'); for (const s of [-1, 1]) line(x, [[24, -52], [24 + s * 6, -47 + i % 2], [24 + s * 4, -44], [24 + s * 11, -40 - i % 2]], 1.6, '#f4fdff'); }
            else { cross(24, -41); if (gold) { glow(x, 24, -20, 34, 'rgba(255,230,120,0.4)', 'rgba(255,210,60,0)'); for (const s of [-1, 1]) solid(x, starPath(24 + s * 21, 12, 5), '#ffd23a', 1, 0.8); } }
        }
    }

    // ================================================================================ who is who
    // s: units of the map to a figure unit; names: the pictures there are; fly: painted in the air
    const box = (a, b, f) => (x, name) => { x.translate(a, b); f(x, phase(name), name); };
    // a beast that has been hit rolls over: the same picture on its back
    const roll = f => (x, name) => {
        if (name === 'fall' || name === 'down') { x.translate(24, 63); x.rotate(name === 'down' ? Math.PI : -0.7); x.translate(-24, name === 'down' ? -30 : -60); }
        f(x, name);
    };
    const RUN = Poses.WALKER, DRIVE = ['walk0', 'walk1', 'walk2', 'walk3', 'down'], GUARD = Poses.GUARD;
    const walker = who => (x, name) => person(x, LOOKS[who], Poses.get(LOOKS[who].style, name));
    const CAST = {
        lisica: { s: 0.6, names: RUN, draw: lisica },
        guska: { s: 0.62, names: RUN, draw: roll(box(-4, 15.5, (x, i) => goose(x, i))) },
        purger: { s: 0.62, names: RUN, draw: roll(bicycle) },
        vrana: { s: 0.62, names: RUN, fly: true, draw: box(-14, -3, (x, i, n) => crow(x, i, n === 'fall' || n === 'down')) },
        poreznik: { s: 0.68, names: RUN, draw: walker('poreznik') },
        vepar: { s: 0.76, names: RUN, draw: roll(box(-12, 15.5, (x, i, n) => boar(x, i, n === 'hurt' ? 'dazed' : 'walk'))) },
        komisija: { s: 0.84, names: DRIVE, draw: fico },
        jastreb: { s: 0.92, names: RUN, fly: true, draw: box(-14, -3, (x, i, n) => hawk(x, i, n === 'fall' || n === 'down')) },
        bager: { s: 0.92, names: DRIVE, draw: digger },
        direktor: { s: 0.92, names: DRIVE, draw: limo },
    };
    for (const who of ['dudek', 'regica', 'mamica', 'lovec']) for (const lv of ['0', '1', '2', '3a', '3b']) CAST[who + lv] = { s: 0.74, names: GUARD, draw: walker(who + lv) };
    for (const lv of ['0', '1', '2', '3a', '3b']) {
        CAST['pcele' + lv] = { s: lv === '3a' ? 0.56 : 0.68, names: GUARD, draw: (x, name) => pcele(x, lv, name) };
        CAST['zvono' + lv] = { s: lv < '2' ? 0.68 : 0.58, names: GUARD, draw: (x, name) => zvono(x, lv, name) };
    }

    // The frame every picture is painted in, in figure units: the soles are at (AX, AY) of it.
    const FW = 124, FH = 126, AX = 58, AY = 120;
    function draw(x, who, name) {
        x.save(); x.translate(AX - 24, AY - 63.5);
        CAST[who].draw(x, name);
        x.restore();
    }

    // ---- textures: a figure's sheet is painted when somebody first needs it ------------------------------
    const key = who => 'lik/' + who;
    function ready(scene, who) {
        if (!has(scene, who)) Brush.sheet(scene, key(who), CAST[who].names, FW, FH, RES * CAST[who].s, (x, name) => draw(x, who, name));
        return key(who);
    }
    const has = (scene, who) => scene.textures.exists(key(who));
    // a bigger sheet of the same pictures, k times the size, for the title page
    function large(scene, who, names, k) {
        const name = 'veliki/' + who;
        if (!scene.textures.exists(name)) Brush.sheet(scene, name, names, FW, FH, K * CAST[who].s * k, (x, n) => draw(x, who, n));
        return name;
    }
    // an image whose (x, y) is on the ground between the feet, or the middle of a bird
    function add2(scene, who, x, y) {
        return scene.add.image(x, y, ready(scene, who), CAST[who].names[0]).setScale(TS).setOrigin(AX / FW, (CAST[who].fly ? AY - 33 : AY) / FH);
    }

    return { CAST, FW, FH, AX, AY, has, ready, large, add: add2 };
})();
