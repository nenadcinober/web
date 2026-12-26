// The pozoj of Podravina: the old people say it hatches from an egg a black cock has laid, so it has
// a cock's comb and wattles, feathers on its wings and the long body of a snake. It is painted from
// the side, looking right, one picture at a time; the soles are at (AX, AY).
const Pozoj = (() => {
    const { INK, rng, shade, grad, glow, P, polyPath, ovalPath, paint, solid, oval, line, curve, limb, leaf, mix } = Brush;
    const FW = 500, FH = 384, AX = 246, AY = 346;

    const LOOKS = {
        young: { skin: '#4aa88a', belly: '#f2e2a0', comb: '#e8503a', wing: ['#2f6ab0', '#5aa0e0', '#cfeaf6'], horn: '#f4e8c8', eye: '#ffd84a', breath: ['#eafcff', '#9adcf4'], scale: 'rgba(12,70,70,0.5)' },
        old: { skin: '#9a2c34', belly: '#f0b050', comb: '#ffb02c', wing: ['#3a1c3c', '#7a2440', '#e8742c'], horn: '#3a2430', eye: '#fff06a', breath: ['#fff2a8', '#ff7a1c'], scale: 'rgba(60,6,24,0.5)', bells: true },
        // the old one when he is fully awake: embers show between his scales and his feathers burn
        rage: { skin: '#c42a1a', belly: '#ffd84a', comb: '#ffe45a', wing: ['#5c1024', '#e8481a', '#ffca3a'], horn: '#3a1a1c', eye: '#ffffff', scale: 'rgba(255,214,80,0.95)', bells: true, burns: true },
    };
    const NAMES = ['fly0', 'fly1', 'fly2', 'fly3', 'fly4', 'fly5', 'step0', 'step1', 'step2', 'step3', 'breath', 'bite', 'down'];

    // a smooth curve through the points of the spine, with the width of the body at each of them
    function spine(pts) {
        const out = [];
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
            for (let t = 0; t < 1; t += 0.125) out.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
        }
        out.push(pts[pts.length - 1]);
        return out;
    }

    // one wing: an arm of two bones and a fan of long feathers. up is 1 with it raised, -1 beaten down
    function wing(x, L, sx, sy, up, k, fold) {
        const u = (up + 1) / 2, a1 = fold ? -2.5 : mix(-3.3, -1.9, u), a2 = fold ? 2.7 : mix(-3.5, -2.05, u);
        const e = [sx + Math.cos(a1) * 62 * k, sy + Math.sin(a1) * 62 * k], w = [e[0] + Math.cos(a2) * 66 * k, e[1] + Math.sin(a2) * 66 * k];
        const fan = (o, r, l, c, wd) => leaf(x, o[0], o[1], l * k, wd * k, r, c, 1.8);
        const dir = fold ? 2.9 : mix(-4.7, -3.7, u);
        for (let i = 9; i >= 0; i--) { const t = i / 9, o = [mix(w[0], sx, t), mix(w[1], sy, t)]; fan(o, mix(a2 - (fold ? 0 : 0.1), dir, Math.min(1, t * 1.25)), mix(120, 74, t), L.wing[0], 15); }
        for (let i = 7; i >= 0; i--) { const t = i / 7, o = [mix(w[0], sx, t), mix(w[1], sy, t)]; fan(o, mix(a2 + 0.1, dir - 0.1, Math.min(1, t * 1.25)), mix(78, 50, t), L.wing[1], 12); }
        for (let i = 6; i >= 0; i--) { const t = i / 6, o = [mix(w[0], sx, t), mix(w[1], sy, t)]; fan(o, mix(a2 + 0.2, dir - 0.2, Math.min(1, t * 1.25)), mix(40, 28, t), L.wing[2], 9); }
        limb(x, [[sx, sy], e, w], [20 * k, 14 * k, 7 * k], L.skin, 2);
        for (const q of [0.4, 0.7]) oval(x, mix(e[0], w[0], q), mix(e[1], w[1], q), 2.4, 2.4, L.comb, 1);
    }

    function leg(x, L, hx, hy, kx, ky, fx, fy, k) {
        const c = shade(L.skin, k), y = shade('#f0b43c', k);
        limb(x, [[hx, hy], [kx, ky], [fx - 4, fy - 22]], [38, 26, 13], c, 2);
        limb(x, [[fx - 4, fy - 24], [fx, fy - 6]], [11, 9], y, 1.8);
        for (const [a, b] of [[-15, 1], [17, 2], [24, -4], [9, 3]]) { limb(x, [[fx, fy - 5], [fx + a * 0.7, fy - 4 + b]], [7, 5], y, 1.4); solid(x, P(`M${fx + a * 0.7} ${fy - 7 + b}L${fx + a * 1.25} ${fy - 1 + b}L${fx + a * 0.6} ${fy - 1 + b}Z`), L.horn, 1.1, 0.8); }
    }

    function head(x, L, hx, hy, tilt, jaw, dead) {
        x.save(); x.translate(hx, hy); x.rotate(tilt);
        // the comb, behind and over the brow
        for (const [a, b, r, h] of [[-26, -8, -2.5, 26], [-17, -17, -2.1, 33], [-5, -21, -1.75, 37], [8, -20, -1.4, 31]]) solid(x, P(`M${a - 9} ${b + 7}Q${a + Math.cos(r) * h - 11} ${b + Math.sin(r) * h + 7} ${a + Math.cos(r) * h} ${b + Math.sin(r) * h}Q${a + Math.cos(r) * h + 13} ${b + Math.sin(r) * h + 13} ${a + 10} ${b + 7}Z`), L.comb, 1.9, 3, 0.26, 0.4);
        // the lower jaw swings open
        x.save(); x.translate(4, 9); x.rotate(jaw * 0.62);
        if (jaw > 0.2) { paint(x, P('M-2 -7L50 -5L46 4L0 6Z'), '#7a1420', 1); curve(x, 'M8 0Q26 -5 44 1', 5, '#f0607a'); }
        solid(x, P('M-14 -3Q-8 13 14 13Q40 13 53 3L50 -2Q24 3 -4 -3Z'), shade(L.skin, 0.88), 1.9, 2.6);
        for (const a of [22, 34, 45]) solid(x, P(`M${a - 3.4} 0L${a} -9L${a + 3.4} 0Z`), '#fffaf0', 1, 0.6);
        // wattles
        for (const [a, h] of [[6, 27], [17, 21]]) solid(x, P(`M${a - 6} 11Q${a - 10} ${11 + h} ${a} ${12 + h}Q${a + 9} ${11 + h} ${a + 6} 11Z`), L.comb, 1.7, 2.4, 0.26, 0.4);
        x.restore();
        solid(x, P('M-31 2Q-31 -21 -6 -25Q12 -25 22 -13Q46 -13 61 -3Q66 7 57 11Q30 12 6 15Q-26 20 -31 2Z'), L.skin, 2, 4, 0.26, 0.32);
        for (const a of [26, 38, 49]) solid(x, P(`M${a - 3.8} 9L${a} 21L${a + 3.8} 8Z`), '#fffaf0', 1.1, 0.7);
        oval(x, 54, -2, 3, 2, INK, 0); curve(x, 'M44 -6Q52 -11 60 -5', 2, 'rgba(40,10,20,0.6)');
        for (const [a, b] of [[-20, -2], [-14, 6], [-22, 8]]) curve(x, `M${a - 4} ${b}q4 5 8 0`, 1.4, L.scale);
        for (const s of [0, 1]) solid(x, P(`M${-24 + s * 8} -14Q${-42 + s * 8} -22 ${-52 + s * 9} ${-12 - s * 8}Q${-40 + s * 8} -6 ${-22 + s * 8} -4Z`), L.horn, 1.7, 2);
        if (dead) { line(x, [[2, -14], [12, -4]], 3.4, INK); line(x, [[12, -14], [2, -4]], 3.4, INK); }
        else { glow(x, 8, -8, 16, L.eye, 'rgba(255,220,60,0)'); paint(x, P('M-3 -11Q8 -18 18 -5Q6 -1 -3 -11Z'), L.eye, 1.8); oval(x, 9, -9, 2, 4.4, INK, 0); line(x, [[-6, -17], [20, -8]], 4, INK); }
        x.restore();
    }

    function bell(x, a, b, s, r) {
        x.save(); x.translate(a, b); x.rotate(r); x.scale(s, s);
        solid(x, P('M-12 14Q-8 8 -8 -2Q-6 -11 0 -11Q6 -11 8 -2Q8 8 12 14Z'), '#e8ac34', 1.7, 2.6, 0.3, 0.5); curve(x, 'M-9 6Q0 9 9 6', 1.4, '#a86c14'); oval(x, 0, 15.6, 3, 2.6, '#a86c14', 1.2);
        x.restore();
    }

    function draw(x, who, name) {
        const L = LOOKS[who], i = +name.slice(-1) || 0, fly = name.startsWith('fly'), step = name.startsWith('step'), dead = name === 'down', breath = name === 'breath', bite = name === 'bite';
        x.save(); x.translate(AX, AY);
        const w = fly ? Math.cos(i / 6 * Math.PI * 2) : 0, sway = step ? Math.sin(i / 4 * Math.PI * 2) : 0;
        const lift = fly ? -w * 9 : dead ? 52 : 0, by = -96 + lift + Math.abs(sway) * 3;
        const S = spine(dead ? [[-196, -6, 3], [-150, -10, 11], [-96, -14, 22], [-44, -28, 44], [14, -34, 58], [66, -26, 44], [112, -16, 30], [150, -16, 25]]
            : fly ? [[-196, by - 26 + w * 20, 3], [-158, by + 4 + w * 8, 10], [-104, by + 14, 22], [-46, by + 4, 44], [12, by, 56], [58, by - 14, 42], [98, by - 34, 29], [134, by - 48, 24]]
                : [[-194, -46 + sway * 12, 3], [-164, -16 + sway * 5, 10], [-112, -22, 22], [-50, by + 10, 46], [8, by, 60], [50, by - 26, 44], [bite ? 84 : 66, by - (bite ? 52 : 70), 30], [bite || breath ? 122 : 92, by - (bite ? 44 : breath ? 82 : 104), 25]]);
        const at = t => S[Math.round(t * (S.length - 1))];
        const far = shade(L.skin, 0.7);
        // the wing and the leg on the other side
        const sh = at(0.62);
        if (!dead) wing(x, { ...L, wing: L.wing.map(c => shade(c, 0.72)), skin: far, comb: shade(L.comb, 0.8) }, sh[0] + 16, sh[1] - 18, fly ? w : 0.6, fly ? 0.94 : 0.8, step);
        if (dead) limb(x, [[-20, -30], [-52, -6], [-84, -4]], [30, 18, 9], far, 2);
        else if (fly) leg(x, L, -4, by + 14, -36, by + 38, -64, by + 58, 0.7);
        else leg(x, L, 12, by + 16, 34 + sway * 8, -42, 26 + sway * 20, -Math.max(0, sway) * 8, 0.7);
        // the whole snake: ink, shadow, colour, belly, scales
        limb(x, S.map(q => [q[0], q[1]]), S.map(q => q[2]), L.skin, 2.2);
        for (let k = 14; k < S.length - 1; k += 1) { const [a, b, c] = S[k], n = S[k + 1], l = Math.hypot(n[0] - a, n[1] - b) || 1, ux = (n[0] - a) / l, uy = (n[1] - b) / l; if (k % 2 === 0) { solid(x, ovalPath(a - uy * c * 0.27, b + ux * c * 0.27, 7, c * 0.2, Math.atan2(uy, ux)), L.belly, 1.1, 1.6, 0.2, 0.3); } }
        const R = rng(8);
        for (let k = 10; k < S.length - 2; k++) { const [a, b, c] = S[k]; for (let j = 0; j < 2; j++) { const q = R() * 0.44 - 0.4; curve(x, `M${a - 4} ${b + q * c}q4 6 9 0`, 1.4, L.scale); } }
        // a crest of feathers down the back and a tuft at the tip of the tail
        for (let k = 6; k < S.length - 3; k += 3) { const [a, b, c] = S[k], n = S[k + 1], r = Math.atan2(n[1] - b, n[0] - a); if (L.burns) glow(x, a + Math.sin(r) * c * 0.5, b - Math.cos(r) * c * 0.5, 15 + c * 0.3, 'rgba(255,170,40,0.7)', 'rgba(255,90,10,0)'); leaf(x, a + Math.sin(r) * c * 0.46, b - Math.cos(r) * c * 0.46, 12 + c * 0.3, 5 + c * 0.05, r - 2.3, k % 2 ? L.comb : L.wing[1], 1.5); }
        for (const [r, l, c] of [[3.6, 44, 0], [3.0, 50, 1], [2.5, 40, 2]]) leaf(x, S[0][0] + 6, S[0][1], l, 11, r + (fly ? w * 0.2 : 0), L.wing[c], 1.7);
        if (L.bells && !dead) for (const [t, s] of [[0.12, 0.9], [0.22, 1.15], [0.32, 1.4]]) { const q = at(t); line(x, [[q[0], q[1]], [q[0], q[1] + q[2] * 0.5 + 8]], 2.4, INK); bell(x, q[0], q[1] + q[2] * 0.5 + 16, s, (fly ? w : sway) * 0.35); }
        if (dead) { leg(x, L, 14, -34, 6, -62, 30, -78, 1); wing(x, L, 0, -44, -0.7, 0.9, false); }
        else if (fly) leg(x, L, -14, by + 16, -50, by + 42, -84, by + 60, 1);
        else leg(x, L, -20, by + 18, -34 - sway * 6, -44, -22 - sway * 20, -Math.max(0, -sway) * 8, 1);
        const h = S[S.length - 1];
        head(x, L, h[0] + 14, h[1] - 6, dead ? 0.1 : bite ? 0.42 : breath ? 0.16 : fly ? 0.12 : 0.14 + sway * 0.04, breath ? 1 : bite ? 0.8 : dead ? 0.3 : fly && i % 6 > 3 ? 0.3 : 0.08, dead);
        if (!dead) wing(x, L, sh[0], sh[1] - 12, fly ? w : breath || bite ? 0.95 : 0.5, 1, step);
        x.restore();
    }
    return { NAMES, LOOKS, FW, FH, AX, AY, draw };
})();
