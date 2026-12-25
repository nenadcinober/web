// The creatures on four legs, on wings and in the saddle that figures.js doesn't have, and the war
// machines. As there, a body stands with its feet at y = 0 and looks to the right.
(() => {
    const { INK, TAU, shade, glow, P, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb, joint, add, sub, mix, lerp } = Brush;
    const { LOOKS, flame, kit } = Figures;
    const { RAD, GOLD, STEEL, at, feathers, batwing, person, mounted, frame4, hindleg, foreleg, dimmed, eye4, eagle, hound, horse, man, knight } = kit;
    const BONE = '#efe4c6', clear = c => c.replace(/[\d.]+\)$/, '0)');
    // toes with claws, for a foot that stands at f
    const claw = (x, f, c, k = 1, nail = '#fff0c8') => { solid(x, P(`M${f[0] - 4 * k} ${f[1]}Q${f[0] - 3.4 * k} ${f[1] - 5.6 * k} ${f[0] + 1.4 * k} ${f[1] - 5.6 * k}Q${f[0] + 8 * k} ${f[1] - 5 * k} ${f[0] + 8.4 * k} ${f[1]}Z`), c, 1.1, 1.2 * k); for (const a of [2.4, 5.4, 8.2]) paint(x, P(`M${f[0] + (a - 1.4) * k} ${f[1] - 2 * k}L${f[0] + (a + 2.4) * k} ${f[1] + 0.4}L${f[0] + (a - 1.4) * k} ${f[1] + 0.2}Z`), nail, 0.7); };
    // a tube through many points, thick at the start and thin at the end
    const tube = (x, pts, w0, w1, c, lw = 1.2) => limb(x, pts, pts.map((_, i) => mix(w0, w1, i / (pts.length - 1))), c, lw);
    const bez = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });

    // ================================================================================ dragons
    function dragon(x, L, p) {
        const F = frame4(p, 25, 10), S = [[13, 0], [-15, 0], [20, -1], [-8, -1]], leg = i => add(S[i], p.legs[i]), bone = L.bones, f = p.flow * 7;
        if (L.ghost) { x.save(); x.globalAlpha = 0.86; glow(x, 0, -24, 62, 'rgba(140,255,200,0.45)', 'rgba(140,255,200,0)'); }
        const w = F.to(5, -9), wing = (a, b, up, k, c, d) => { if (bone) { x.save(); x.globalAlpha *= 0.82; } batwing(x, a, b, up, L.wingL * k, c, d); if (bone) x.restore(); };
        wing(w[0] + 7, w[1] - 1, p.wing + 0.14, 0.94, shade(L.w1, 0.72), shade(L.w2, 0.76));
        // the tail, and what grows along it
        const t0 = F.to(-17, -2), low = p.lying ? -3 : -6, tail = bez(t0, [t0[0] - 14, t0[1] + 9], [t0[0] - 24 - f, low + 1], [t0[0] - 36 - f, low - 13 - Math.abs(f)], 9);
        const spikes = (pts, h0, h1) => pts.slice(0, -1).forEach((q, i) => { if (!i) return; const v = sub(pts[i + 1], pts[i - 1]), l = Math.hypot(v[0], v[1]) || 1, n = [v[1] / l, -v[0] / l], h = mix(h0, h1, i / pts.length), s = n[1] > 0.2 ? -1 : 1; solid(x, P(`M${q[0] - v[0] / l * 2.4} ${q[1] - v[1] / l * 2.4}L${q[0] + n[0] * h * s - v[0] / l * 2 * s} ${q[1] + n[1] * h * s}L${q[0] + v[0] / l * 2.4} ${q[1] + v[1] / l * 2.4}Z`), L.spike, 0.8, 0.6); });
        if (bone) { tube(x, tail, 4, 1.6, L.c1, 1); tail.forEach((q, i) => solid(x, ovalPath(q[0], q[1], mix(4, 1.8, i / 9), mix(3.6, 1.6, i / 9)), L.c1, 0.9, 0.7)); }
        else { spikes(tail, 8, 4); tube(x, tail, 13, 2.6, L.c1); const e = tail[9]; at(x, e, -2.1 - f * 0.04, () => solid(x, P('M-2 -4.4L10 0L-2 4.4L1 0Z'), L.spike, 1, 0.9)); }
        const ws = bone ? [4.6, 3.6, 3, 2.8] : [15, 9, 6, 5.4], wf = bone ? [4.2, 3.4, 2.8] : [11, 8, 5.4], sh = F.to(12, 1), hp = F.to(-12, 1);
        const hind = (i, far) => hindleg(x, add(hp, [far ? 6 : 0, 0]), leg(i), 26, ws, dimmed(L.c1, far), q => claw(x, q, dimmed(L.c1, far), bone ? 0.8 : 1)), front = (i, far) => foreleg(x, add(sh, [far ? 5 : 0, 0]), leg(i), 25, wf, dimmed(L.c1, far), q => claw(x, q, dimmed(L.c1, far), bone ? 0.8 : 1));
        hind(3, true); front(2, true);
        at(x, [0, F.y], F.a, () => {
            if (bone) {
                limb(x, [[-19, -4], [0, -7], [17, -6]], [4.4, 4.6, 4.4], L.c1, 1); for (let i = 0; i < 6; i++) solid(x, P(`M${-16 + i * 6} -7l2 -5l2 5Z`), L.c1, 0.8, 0.5);
                for (let i = 0; i < 6; i++) { const a = 14 - i * 5, d = 13 - Math.abs(i - 1.6) * 1.6; for (const [k, c] of [[3.4, INK], [2, i % 2 ? shade(L.c1, 0.9) : L.c1]]) curve(x, `M${a} -6Q${a + 6} ${d * 0.4} ${a - 2} ${d}`, k, c); } if (L.ghost) glow(x, 4, 2, 13, 'rgba(150,255,190,0.8)', 'rgba(150,255,190,0)'); solid(x, P('M-20 -6Q-13 -10 -8 -3Q-12 6 -18 3Z'), L.c1, 1.1, 1.2);
                return;
            }
            const b = P('M-21 -3Q-19 -12 -9 -11Q3 -8 13 -12Q21 -9 20 0Q15 12 3 10Q-5 8 -11 9Q-21 7 -21 -3Z'); solid(x, b, L.c1, 1.4, 3.4, 0.3, 0.32);
            x.save(); x.clip(b); solid(x, P('M22 -2Q12 6 0 5Q-10 4 -18 9L0 16L22 14Z'), L.c2, 1, 1.4); for (let i = 0; i < 8; i++) curve(x, `M${-12 + i * 4.4} ${6 - i * 0.2}q1.6 3 0.6 8`, 0.8, 'rgba(90,60,10,0.45)');
            for (let i = 0; i < 13; i++) curve(x, `M${-16 + (i % 6) * 5.6 + (i > 5 ? 2.6 : 0)} ${i > 5 ? -1 : -6}q2.4 2.6 4.4 0`, 0.9, shade(L.c1, 0.66)); x.restore(); paint(x, b, null, 1.4);
            for (let i = 0; i < 4; i++) solid(x, P(`M${-14 + i * 5} -9.4l1 -7l4 7.4Z`), L.spike, 0.9, 0.7);
        });
        hind(1, false); front(0, false);
        // the neck and the head
        const nb = F.to(15, -5), na = F.a * 0.6 + (p.lying ? 1.5 : p.neck * 0.016), r = (a, b) => [nb[0] + a * Math.cos(na) - b * Math.sin(na), nb[1] + a * Math.sin(na) + b * Math.cos(na)], h = r(20 + p.reach, -29), neck = bez(add(nb, [-3, 1]), r(13, -3), r(2 + p.reach * 0.4, -23), h, 8);
        if (bone) { tube(x, neck, 4.4, 3.4, L.c1, 1); neck.forEach(q => solid(x, ovalPath(q[0], q[1], 3.6, 3.2), L.c1, 0.9, 0.7)); }
        else { spikes(neck, 7, 5); tube(x, neck, 17, 9.6, L.c1); for (let i = 1; i < 8; i++) { const v = sub(neck[i + 1], neck[i - 1]), l = Math.hypot(v[0], v[1]), n = [-v[1] / l, v[0] / l], k = mix(8, 4.4, i / 8); line(x, [add(neck[i], n, k * 0.94), add(neck[i], n, k * 0.2)], 2.6, L.c2); } }
        wing(w[0], w[1], p.wing, 1, L.w1, L.w2);
        at(x, h, p.lying ? 0.2 : 0.16 + na * 0.35, () => {
            const j = p.jaw, c = L.c1;
            if (j > 0.9) for (const [d, s] of [[14, 6], [24, 9], [37, 12]]) at(x, [d, 5], Math.PI / 2 + 0.12, () => { if (L.breath) { glow(x, 0, -s * 0.5, s * 1.9, L.breath, clear(L.breath)); solid(x, P(`M${-s * 0.6} 0Q${-s} ${-s} 0 ${-s * 1.7}Q${s} ${-s} ${s * 0.6} 0Q0 ${s * 0.4} ${-s * 0.6} 0Z`), L.breath, 0, 0); } else flame(x, 0, 0, s, s); });
            for (const [b, k] of [[-4.6, 0.8], [-3, 1]]) solid(x, P(`M-3 ${b}Q-10 ${b - 3} -17 ${b - 9}Q-13 ${b + 1} -4 ${b + 5}Z`), shade(L.horn, k), 1.1, 1.1);
            solid(x, P(`M-2 4L${19 - j * 3} ${5 + j * 9}Q${18 - j * 3} ${9 + j * 9} ${12 - j * 2} ${8.6 + j * 7}L-2 9Z`), shade(c, 0.86), 1.2, 1.1); if (j > 0.2) paint(x, P(`M1 3L20 3L${16 - j * 2} ${4 + j * 8}L2 7Z`), bone ? '#1c1418' : '#9a1a28', 0.5);
            solid(x, P('M-8 1Q-9 -8 0 -9Q7 -9 10 -4.4Q17 -4.8 22 -1Q24 3 20 5L3 5.6Q-2 9 -5 6.6Q-8 6 -8 1Z'), c, 1.4, 2, 0.28, 0.34);
            for (const a of [7, 11, 15, 18.4]) paint(x, P(`M${a} 4.6l1 3.6l1.5 -3.7Z`), '#fffaf0', 0.6); if (j > 0.3) for (const a of [8, 12, 15]) paint(x, P(`M${a} ${5.4 + j * 6}l0.9 -3.4l1.4 3.8Z`), '#fffaf0', 0.6);
            oval(x, 19.4, -0.6, 1.2, 0.9, INK, 0);
            if (bone) { solid(x, ovalPath(3, -2.6, 3.4, 3), '#1c1418', 0.9, 0); if (p.face !== 'dead') { glow(x, 3.4, -2.6, 8, L.glow, clear(L.glow)); oval(x, 3.8, -2.6, 1.3, 1.3, '#fffbe0', 0); } }
            else { eye4(x, 3.4, -2.8, p, '#ffe04a'); line(x, [[-1.4, -6.4], [7, -4]], 1.8, INK); for (const [a, b] of [[-5, 6], [-1.6, 8]]) solid(x, P(`M${a} ${b}l-4 5l6 -3Z`), L.spike, 0.8, 0.5); }
        });
        if (L.ghost) x.restore();
    }

    // ================================================================================ great birds
    function bird(x, L, p) {
        const F = frame4(p, 23, 9), up = p.name.startsWith('fly'), f = p.flow * 5, a0 = p.lying ? 0 : up ? -0.12 : -0.42, L2 = [p.legs[0], p.legs[1]];
        const w = F.to(4, -9), foot = far => q => { for (const [a, b] of [[8, 0], [6, -2.4], [-5, 0]]) for (const [k, c] of [[3.6, INK], [2, dimmed('#f0a43a', far)]]) line(x, [add(q, [0, -2]), add(q, [a, b])], k, c); };
        const leg = (i, far) => { const h = F.to(far ? 1 : -3, 5), q = p.lying ? [-20 - i * 4, -2] : up ? [-16 - i * 5, F.y + 15] : add([far ? 7 : 0, far ? -1 : 0], L2[i]); foreleg(x, h, q, 20, [8, 4.4, 3.4], dimmed('#f0a43a', far), foot(far)); limb(x, [h, lerp(h, joint(h, q, 20, [1, -0.1]), 1)], [12, 7], dimmed(L.c1, far), 1); };
        feathers(x, w[0] + 7, w[1] - 1, p.wing + 0.14, L.wingL * 0.93, shade(L.w1, 0.8), shade(L.w2, 0.8));
        const t0 = F.to(-15, 1); for (let i = 0; i < 7; i++) leaf(x, t0[0], t0[1], 27 - Math.abs(i - 3) * 1.6, 4.4, Math.PI - 0.42 - a0 * 0.9 + i * 0.13 - f * 0.03, i % 2 ? L.w2 : shade(L.w2, 1.2), 1);
        leg(1, true);
        at(x, [0, F.y], F.a + a0, () => { const b = P('M-19 2Q-18 -9 -4 -12Q12 -14 19 -6Q22 4 12 10Q-2 14 -12 9Q-18 7 -19 2Z'); solid(x, b, L.c1, 1.4, 3.4, 0.28, 0.32); x.save(); x.clip(b); for (let i = 0; i < 24; i++) leaf(x, -8 + (i % 8) * 3.8, 1 + Math.floor(i / 8) * 4, 6.4, 2.2, 1.9, i % 2 ? L.c2 : shade(L.c2, 0.88), 0.6); x.restore(); paint(x, b, null, 1.4); });
        leg(0, false);
        const nb = F.to(14, p.lying ? -2 : -9), na = F.a + (p.lying ? 1.35 : p.neck * RAD); at(x, nb, na, () => {
            const h = [7 + p.reach, -15]; limb(x, [[-2, 2], [3 + p.reach * 0.5, -7], h], [18, 14, 12], L.c1, 1.1); for (let i = 0; i < 9; i++) { const t = i / 8; leaf(x, mix(-4, h[0], t) + (i % 2) * 5, mix(6, h[1] + 5, t), 8, 2.6, 1.7, i % 2 ? L.c2 : shade(L.c2, 0.88), 0.7); }
            at(x, h, -na * 0.6, () => { if (L.crest) for (const [r, l] of [[-2.2, 17], [-2.6, 20], [-3, 17]]) leaf(x, -2, -5, l + f, 3.6, r, L.crest, 1); eagle(x, L, p); });
        });
        feathers(x, w[0], w[1], p.wing, L.wingL, L.w1, L.w2);
        if (L.bolts) { const zap = (a, b, r, k) => at(x, [a, b], r, () => { glow(x, 9 * k, 0, 13 * k, 'rgba(255,240,130,0.7)', 'rgba(255,220,60,0)'); paint(x, P('M0 0L9 -4L8 -0.6L20 -3L9 4L10 1Z'), '#fff6a0', 1); }, k); if (p.jaw > 0.9) { zap(30, F.y - 14, 0.5, 1.5); zap(34, F.y - 24, 0.1, 1.2); } else if ((p.t || 0) % 4 === 1) zap(w[0] - 24, w[1] - 10, -2.4, 0.8); }
    }

    // ================================================================================ boar, behemoth
    function boar(x, L, p) {
        const F = frame4(p, 18, 10), S = [[14, 0], [-15, 0], [19, -1], [-9, -1]], leg = i => add(S[i], p.legs[i].map((v, k) => k ? v * 0.8 : v)), hoof = far => q => solid(x, P(`M${q[0] - 2.6} ${q[1] - 4}L${q[0] + 2.4} ${q[1] - 4}L${q[0] + 4} ${q[1]}L${q[0] - 3} ${q[1]}Z`), dimmed('#3a2a28', far), 0.9, 0.6), f = p.flow * 4;
        const hind = (i, far) => hindleg(x, add(F.to(-13, 2), [far ? 5 : 0, 0]), leg(i), 18, [13, 8, 5, 4], dimmed(L.c1, far), hoof(far)), front = (i, far) => foreleg(x, add(F.to(12, 3), [far ? 5 : 0, 0]), leg(i), 17, [11, 6.6, 4.4], dimmed(L.c1, far), hoof(far)), t0 = F.to(-21, -4);
        curve(x, `M${t0[0]} ${t0[1]}q-8 -1 -6 -6q3 -3 4 1q-2 6 ${-8 - f} 3`, 3.4, INK); curve(x, `M${t0[0]} ${t0[1]}q-8 -1 -6 -6q3 -3 4 1q-2 6 ${-8 - f} 3`, 1.8, L.c1); hind(3, true); front(2, true);
        at(x, [0, F.y], F.a, () => { for (let i = 0; i < 13; i++) leaf(x, -17 + i * 3, -9 - Math.sin(i / 12 * 3) * 3, 10 + Math.sin(i / 12 * 3) * 3, 3, -2.1 - f * 0.05, i % 2 ? L.c2 : shade(L.c2, 1.35), 0.9); solid(x, P('M-22 -1Q-21 -11 -9 -12Q6 -16 17 -10Q22 -4 19 5Q10 12 -4 10Q-22 11 -22 -1Z'), L.c1, 1.4, 3.6, 0.3, 0.28); for (const [a, b] of [[-15, -5], [-10, -1], [-4, -6], [2, -2], [-13, 3], [-3, 4], [7, -7]]) curve(x, `M${a} ${b}q-3 1 -4 3.4`, 1, 'rgba(40,20,10,0.5)'); });
        hind(1, false); front(0, false);
        const nb = F.to(15, -3); at(x, nb, F.a * 0.4 + (p.lying ? 0.35 : p.neck * 0.012), () => { x.translate(p.reach, 0); const j = p.jaw; for (const [a, k] of [[-3, 0.8], [1, 1]]) solid(x, P(`M${a - 2} -8L${a - 4} -19Q${a + 4} -16 ${a + 5} -8Z`), shade(L.c1, k), 1.1, 1.1); solid(x, P(`M4 7L${20 - j * 2} ${8 + j * 5}Q${17 - j} ${12 + j * 5} 6 12Z`), shade(L.c1, 0.82), 1.1, 1);
            solid(x, P('M-9 0Q-8 -11 3 -11Q10 -10 14 -4L24 0Q26 5 23 8L6 9.6Q-8 11 -9 0Z'), L.c1, 1.4, 2.4, 0.28, 0.3); solid(x, ovalPath(23.4, 3.6, 3, 4.8), '#e0948a', 1.2, 1); for (const b of [2, 5.4]) oval(x, 24, b, 0.9, 1.1, INK, 0); eye4(x, 7, -3.6, p, '#ffe04a'); line(x, [[3, -7.6], [11, -5]], 1.7, INK); for (const [a, k] of [[13, 0.84], [17, 1]]) solid(x, P(`M${a} 8.6Q${a + 7} 7 ${a + 6} -3Q${a + 1} 1 ${a - 3} 5Z`), shade('#fff6dc', k), 1.1, 0.9); });
    }
    function behemoth(x, L, p) {
        const F = frame4(p, 30, 14), S = [[20, 0], [-19, 0], [28, -1], [-11, -1]], leg = i => add(S[i], p.legs[i]), f = p.flow * 4;
        const hind = (i, far) => hindleg(x, add(F.to(-15, 4), [far ? 6 : 0, 0]), leg(i), 30, [21, 14, 10, 9], dimmed(L.c1, far), q => claw(x, q, dimmed(L.c2, far), 1.35)), front = (i, far) => { const h = add(F.to(14, 0), [far ? 7 : 0, 0]), q = leg(i); foreleg(x, h, q, 34, [21, 15, 13], dimmed(L.c1, far), e => claw(x, e, dimmed(L.c2, far), 1.5)); const e = joint(h, q, 34, [1, -0.1]); for (let k = 0; k < 4; k++) leaf(x, mix(e[0], q[0], k / 5) - 5, mix(e[1], q[1], k / 5), 9, 3, 2.1, dimmed(L.c2, far), 0.8); };
        const t0 = F.to(-23, -4), d = `M${t0[0]} ${t0[1]}Q${t0[0] - 14 - f} ${t0[1] + 4} ${t0[0] - 13 - f} ${t0[1] + 16}`; curve(x, d, 6, INK); curve(x, d, 3.8, L.c1); for (const r of [1.2, 1.7, 2.2]) leaf(x, t0[0] - 13 - f, t0[1] + 14, 12, 3.6, r, L.c2, 0.9);
        hind(3, true); front(2, true);
        at(x, [0, F.y], F.a, () => { const b = P('M-25 2Q-26 -11 -14 -15Q-2 -18 6 -24Q20 -28 26 -12Q28 4 18 12Q4 13 -8 13Q-23 15 -25 2Z'); if (L.spikes) for (const [a, c] of [[-18, -13], [-10, -16], [-2, -19], [6, -23], [14, -25]]) solid(x, P(`M${a - 4} ${c + 4}L${a - 2} ${c - 10}L${a + 5} ${c + 2}Z`), '#fff0d0', 1.1, 1.1); solid(x, b, L.c1, 1.6, 4.6, 0.3, 0.3); x.save(); x.clip(b); for (let i = 0; i < 26; i++) leaf(x, 6 + (i % 6) * 4, -22 + Math.floor(i / 6) * 5 + (i % 2) * 2, 10, 3, 2.2, i % 2 ? L.c2 : shade(L.c2, 1.2), 0.8); for (const [a, c] of [[-19, -4], [-13, 1], [-16, 7], [-7, -7], [-5, 4]]) curve(x, `M${a} ${c}q-3 1 -4 4`, 1.1, 'rgba(40,20,10,0.5)'); x.restore(); paint(x, b, null, 1.6); });
        hind(1, false); front(0, false);
        at(x, F.to(22, p.lying ? 0 : -11), F.a * 0.4 + (p.lying ? 0.3 : p.neck * 0.012), () => { x.translate(p.reach, 0); const j = p.jaw; for (const [b, k] of [[-4, 0.78], [0, 1]]) solid(x, P(`M-1 ${b - 8}Q-6 ${b - 22} 8 ${b - 27}Q4 ${b - 17} 9 ${b - 8}Z`), shade(L.horn, k), 1.3, 1.5);
            solid(x, P(`M0 8L${19 - j * 2} ${9 + j * 9}Q${18 - j * 2} ${15 + j * 8} ${8 - j} ${15 + j * 6}L-2 13Z`), shade(L.c1, 0.84), 1.3, 1.3); if (j > 0.2) paint(x, P(`M3 7L21 6L${17 - j * 2} ${8 + j * 8}L4 11Z`), '#8a1a24', 0.6); solid(x, P('M-13 2Q-14 -13 1 -14Q11 -14 15 -7Q24 -6 24 2Q24 9 17 9.6L4 10Q-11 14 -13 2Z'), L.c1, 1.5, 2.8, 0.28, 0.32); solid(x, P('M16 -6.4Q24 -6.6 24.4 -1Q21 2 16.6 -1Z'), '#4a2a2a', 1.1, 0.8);
            for (const a of [9, 13, 17, 20.4]) paint(x, P(`M${a} 8.6l1.2 4.6l1.8 -4.8Z`), '#fffaf0', 0.7); if (j > 0.3) for (const a of [9, 14, 17]) paint(x, P(`M${a} ${9.4 + j * 6}l1.2 -5l1.6 5.4Z`), '#fffaf0', 0.7); for (let i = 0; i < 6; i++) leaf(x, -7, 6 - i * 3.4, 12, 3.6, 2.6 + i * 0.1, i % 2 ? L.c2 : shade(L.c2, 1.2), 0.9); eye4(x, 8, -4.6, p, '#ff9a3a'); solid(x, P('M2 -10L14 -7L13 -4.6L3 -6.6Z'), shade(L.c1, 0.8), 1.1, 0.9); });
    }

    // the upper half of a centaur, in the place of a horse's neck
    function upper(x, L, p, nb) {
        const R = L.rider, up = { ...mounted(L, p.name, p) };
        at(x, add(nb, [-3, p.lying ? 3 : 3]), p.lying ? 1.45 : p.name === 'fall' ? 0.5 : 0, () => { x.translate(0, 22); if (p.lying) Object.assign(up, fallen(p)); person(x, p.lying ? { ...R, weapon: null } : R, up, true); });
        if (p.lying) at(x, [-14, -1.6], 0, () => kit.WEAPONS[R.weapon](x, R, up));
    }
    const fallen = p => ({ ...Poses.get('saddle', 'hurt'), face: 'dead', empty: true, t: p.t, H: [0, -22], N: [0, -41], HD: [2, -49], flow: 0 });

    // ================================================================================ war machines
    function wheel(x, a, b, r) { solid(x, ovalPath(a, b, r, r), '#8a5630', 1.4, 1.6); oval(x, a, b, r * 0.7, r * 0.7, '#d8b078', 1); for (let i = 0; i < 6; i++) { const t = i / 6 * TAU + 0.3; line(x, [[a, b], [a + Math.cos(t) * r * 0.74, b + Math.sin(t) * r * 0.74]], 2.2, '#8a5630'); } solid(x, ovalPath(a, b, r * 0.26, r * 0.26), GOLD, 1, 0.8); }
    function ballista(x, L, p) {
        const pull = (p.pull || 0) * 13, broken = p.lying, y = broken ? -13 : -30 - p.rise * 0.3; x.save(); if (broken) x.rotate(0.06);
        wheel(x, 14, -10, 10); limb(x, [[-32, -3], [-4, y + 6]], [5, 5], '#7a4a28', 1.1); limb(x, [[12, -10], [2, y + 4]], [6, 6], '#9a6434', 1.1);
        at(x, [0, y], broken ? 0.3 : -0.14, () => {
            solid(x, boxPath(-34, -3, 66, 7, 2), '#a86c3a', 1.4, 1.8); for (const a of [-24, -8, 10]) solid(x, boxPath(a, -3.6, 4, 8.2, 1), GOLD, 1, 0.7); flower(x, -15, 0.6, 3, '#e8412e');
            line(x, [[20, -25], [16 - pull * 2, -3], [20, 21]], 1.2, '#fff6e0'); for (const s of [-1, 1]) { curve(x, `M27 0Q33 ${s * 14} ${20 - pull * 0.3} ${s * 23}`, 7, INK); curve(x, `M27 0Q33 ${s * 14} ${20 - pull * 0.3} ${s * 23}`, 4.4, '#c8402e'); solid(x, ovalPath(28, s * 5, 4, 4), STEEL, 1.1, 1); }
            if (p.name !== 'loose' && !broken) { line(x, [[14 - pull * 2, -5], [42, -5]], 3.8, INK); line(x, [[14 - pull * 2, -5], [42, -5]], 2.2, '#f0d8a0'); solid(x, P('M40 -9L52 -5L40 -1Z'), '#dbe6f2', 1.1, 1); for (const r of [-0.5, 0.5]) leaf(x, 16 - pull * 2, -5, 10, 3, r, '#e8412e', 0.8); }
        });
        wheel(x, -4, -11, 11); x.restore();
    }
    function tent(x, L, p) {
        if (p.lying) { solid(x, P('M-36 0Q-30 -12 -12 -9Q0 -18 12 -8Q28 -12 36 0Z'), '#fbf4e4', 1.5, 3); line(x, [[-20, -6], [26, -14]], 3, '#9a6434'); solid(x, P('M-4 -11h4v-4h5v4h4v5h-4v4h-5v-4h-4Z'), '#d8302a', 1, 0.8); return; }
        const s = Math.sin(p.t / 8 * TAU) * 1.4, k = 1 + (p.jaw > 0.5 ? 0.04 : 0); x.save(); x.scale(1, k);
        limb(x, [[0, -56], [0, -76]], [2.6, 2.2], '#9a6434', 0.9); solid(x, P(`M1 -76Q10 ${-79 + s} 20 ${-73 + s}Q12 ${-70 + s} 1 -66Z`), '#d8302a', 1.1, 1); solid(x, P('M-36 0Q-20 -26 0 -60Q20 -26 36 0Z'), '#fbf4e4', 1.6, 3.6, 0.24, 0.5); x.save(); x.clip(P('M-36 0Q-20 -26 0 -60Q20 -26 36 0Z')); for (const a of [-29, -17, 19, 31]) { paint(x, P(`M0 -60L${a - 3} 1L${a + 4} 1Z`), '#d8453a', 0.8); } x.restore();
        solid(x, P('M-9 0Q-6 -18 0 -30Q6 -18 9 0Z'), '#5a3a34', 1.2, 0); solid(x, P('M0 -30Q-6 -18 -9 0L-14 0Q-10 -16 0 -30Z'), '#f0e2c4', 1.1, 1); solid(x, ovalPath(0, -39, 8, 8), '#fff', 1.2, 1); solid(x, P('M-2 -45h4v4h4v4h-4v4h-4v-4h-4v-4h4Z'), '#d8302a', 1, 0.8);
        for (const [a, c] of [[-22, '#e8412e'], [-26, '#f6d23c'], [24, '#e8412e'], [28, '#fff6e4']]) flower(x, a, -4, 3.4, c); x.restore();
    }

    // ================================================================================ who is who
    const ork = o => man({ head: 'goblin', headS: 1.25, build: 'lean', skin: '#8cb048', eye: '#ffe04a', cheek: 'rgba(20,60,10,0.35)', hair: '#3a2a1a', torso: 'rags', c1: '#a8743a', sleeve: 'bare', legs: 'bare', hose: '#8cb048', cuff: '#7a4a26', boot: '#6a4424', weapon: 'axe', skirt: 0.4, s4: 0.86, reach: 40, ...o });
    const rover = o => man({ build: 'man', skin: '#e8b080', torso: 'tunic', sleeve: 'bare', cuff: '#7a4a26', weapon: 'spear', s4: 0.9, ...o });
    const deathly = o => knight({ head: 'skull', bone: BONE, skin: BONE, neck: BONE, torso: 'surcoat', weapon: 'cursed', reach: 48, ...o });
    Object.assign(LOOKS, {
        centaur: { beast: horse, man: upper, look: [20, -66, 0.62], seat: 'lance', s: 1.02, box: [54, 76, 98], mc: '#b87a42', mane: '#5a3420', rider: rover({ head: 'curly', hair: '#6a3e20', c1: '#5a9a48', trim: '#f6e6b0', shield: '#5a9a48' }) },
        centaurcaptain: { beast: horse, man: upper, look: [20, -66, 0.62], seat: 'lance', s: 1.1, box: [54, 76, 100], mc: '#8a5230', mane: '#2c1c18', c1: '#2f7a4a', cloth2: '#ffe08a', rider: rover({ head: 'nasal', trim: GOLD, torso: 'plate', c1: '#d8342c', sleeve: 'plate', pauldron: true, shield: '#2f7a4a', heart: true }) },
        pegasus: { beast: horse, s: 1.06, box: [66, 62, 101], mc: '#fbf8f2', mane: '#a8c8f0', wings: { L: 54, light: '#ffffff', dark: '#c8dcf6' } },
        silverpegasus: { beast: horse, s: 1.14, box: [68, 62, 108], mc: '#dfe6f4', mane: '#6a86cc', c1: '#4a6ac0', cloth2: '#f6f0d8', plume: '#4a6ac0', wings: { L: 60, light: '#f2f6ff', dark: '#8fa8e0' } },
        unicorn: { beast: horse, s: 1.12, box: [56, 73, 93], mc: '#fffaf4', mane: '#f2a8d0', horn: '#ffd860', sock: true },
        warunicorn: { beast: horse, s: 1.2, box: [56, 73, 93], mc: '#fffaf4', mane: '#c86ac0', horn: '#ffc83a', c1: '#3a8a4a', cloth2: '#ffe08a', plume: '#c86ac0', sock: true },
        greendragon: { beast: dragon, look: [38, -56, 0.6], s: 1.24, wide: 44, tall: 82, box: [76, 107, 105], c1: '#4eaa48', c2: '#f0e088', spike: '#f0c84a', horn: '#fff0c8', w1: '#2f8a4a', w2: '#7cc850', wingL: 62 },
        golddragon: { beast: dragon, look: [38, -56, 0.6], s: 1.36, wide: 44, tall: 88, box: [78, 107, 109], c1: '#f0b832', c2: '#fff4c0', spike: '#e8602c', horn: '#fff6e0', w1: '#d8862a', w2: '#ffdc6a', wingL: 66 },
        blackknight: { rides: true, seat: 'saddle', s: 1.14, box: [56, 72, 106], mc: '#4a4658', mane: '#22202c', c1: '#3a3450', cloth2: '#a8a4c0', eye: 'rgba(255,70,50,0.85)', rider: deathly({ helm: '#5a5870', plume: '#22202c', glow: 'rgba(255,80,60,0.85)', c1: '#3a3450', iron: '#6a6880', trim: '#a8a4c0', shield: '#3a3450', cape: '#22202c' }) },
        dreadknight: { rides: true, seat: 'saddle', s: 1.22, box: [56, 72, 106], mc: '#343044', mane: '#6a2a8a', c1: '#5a2478', cloth2: '#a0f080', eye: 'rgba(120,255,110,0.85)', plume: '#6a2a8a', chanfron: true, rider: deathly({ helm: '#4a4660', plume: '#a03ac0', glow: 'rgba(120,255,110,0.85)', c1: '#5a2478', iron: '#5a5870', trim: '#a0f080', shield: '#5a2478', cape: '#3a1450', spikes: true }) },
        bonedragon: { beast: dragon, look: [38, -56, 0.6], bones: true, s: 1.26, wide: 44, tall: 82, box: [76, 105, 104], c1: '#f0e6ca', c2: '#c8b890', spike: '#d8caa0', horn: '#d8caa0', w1: '#8a7a68', w2: '#e8dcc0', wingL: 62, glow: 'rgba(255,120,60,0.85)', breath: 'rgba(170,150,190,0.75)' },
        ghostdragon: { beast: dragon, look: [38, -56, 0.6], bones: true, ghost: true, s: 1.36, wide: 44, tall: 88, box: [80, 105, 109], c1: '#c4f0dc', c2: '#6aa890', spike: '#9ad8c0', horn: '#e4fff4', w1: '#5aa08c', w2: '#c4f0dc', wingL: 66, glow: 'rgba(120,255,190,0.9)', breath: 'rgba(130,255,190,0.7)' },
        wolfrider: { rides: true, mount: hound, tame: true, seat: 'saddle', s: 1.12, box: [54, 66, 88], c1: '#a09890', c2: '#6a6264', pad: '#b8602c', pad2: '#f6d23c', rider: ork({ topknot: '#3a2a1a' }) },
        wolfraider: { rides: true, mount: hound, tame: true, seat: 'saddle', s: 1.2, box: [54, 66, 90], c1: '#7a6e6c', c2: '#3c3438', pad: '#a82c2c', pad2: '#ffe08a', rider: ork({ skin: '#b8b04a', hose: '#b8b04a', c1: '#a82c2c', helm: true, shield: '#a82c2c' }) },
        roc: { beast: bird, look: [22, -44, 0.6], s: 1.26, wide: 32, tall: 66, box: [72, 58, 101], c1: '#a86a38', c2: '#f0d8a0', w1: '#c08a4a', w2: '#7a4424', wingL: 60 },
        thunderbird: { beast: bird, look: [22, -44, 0.6], s: 1.34, wide: 32, tall: 70, box: [76, 62, 105], c1: '#4a68b8', c2: '#ffe08a', w1: '#5a7ed0', w2: '#f2b832', crest: '#f2b832', bolts: true, wingL: 64 },
        behemoth: { beast: behemoth, look: [24, -42, 0.5], s: 1.3, wide: 40, tall: 78, box: [58, 68, 80], c1: '#b88a5c', c2: '#7a5030', horn: '#fff0d0' },
        ancientbehemoth: { beast: behemoth, look: [24, -42, 0.5], s: 1.42, wide: 40, tall: 84, box: [58, 68, 86], c1: '#8a7c86', c2: '#4a3c4a', horn: '#fff6e0', spikes: true },
        boar: { beast: boar, look: [22, -20, 0.62], s: 1.12, box: [48, 58, 48], c1: '#8a6244', c2: '#4a3024' },
        nomad: { rides: true, camel: true, seat: 'saddle', s: 1.12, box: [63, 72, 104], mc: '#dcb078', mane: '#8a5a34', c1: '#b8342c', cloth2: '#ffe08a', rider: man({ head: 'turban', turban: '#fff6e4', skin: '#d8986a', hair: '#2a1c18', torso: 'robe', c1: '#fbf0d8', rope: '#b8342c', sleeve: 'wide', hose: '#fbf0d8', weapon: 'scimitar', cape: '#3a72b0', reach: 46 }) },
        ballista: { beast: ballista, look: [4, -28, 0.38], s: 1, wide: 34, tall: 56, box: [48, 62, 66], shoots: 'bolt' },
        tent: { beast: tent, look: [0, -34, 0.42], s: 1, wide: 34, tall: 66, box: [44, 44, 84] },
    });
})();
