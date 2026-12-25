// What stands on the adventure map, from towns to a heap of ore, and the walls, roofs and windows
// that the buildings of the six peoples are put together from. In every picture the foot is at the
// lower edge. The sizes in PICTURES are what the map places the pictures by, so keep them.
const Builds = (() => {
    const { INK, TAU, rng, pick, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb } = Brush;
    const { GOLD } = Figures.kit, { THINGS, tuft } = Field;
    const put = (x, a, b, s, f) => { x.save(); x.translate(a, b); x.scale(s, s); f(); x.restore(); };
    const clear = c => c.replace(/[\d.]+\)$/, '0)');

    // ---- walls and roofs ------------------------------------------------------------------------
    const STYLE = {
        castle: { wall: '#f4e6cc', roof: '#3f70c4', roof2: '#d2523a', trim: GOLD, lit: '#ffd860', skin: 'stone', top: 'cone', glow: 'rgba(255,226,120,0.8)' },
        rampart: { wall: '#cf9c60', roof: '#4e9a40', roof2: '#a8b850', trim: '#f6d23c', lit: '#ffe27a', skin: 'logs', top: 'leafy', glow: 'rgba(190,255,130,0.8)' },
        tower: { wall: '#f2f0fb', roof: '#7f64d0', roof2: '#4a9ad0', trim: GOLD, lit: '#8fe0ff', skin: 'plaster', top: 'onion', glow: 'rgba(150,210,255,0.85)' },
        inferno: { wall: '#94504a', roof: '#c2301e', roof2: '#7a2438', trim: '#f8a030', lit: '#ffb02c', skin: 'rock', top: 'horned', glow: 'rgba(255,130,40,0.85)' },
        necropolis: { wall: '#a49cb0', roof: '#443c5c', roof2: '#5a4a72', trim: '#9af08a', lit: '#a8f078', skin: 'stone', top: 'spire', glow: 'rgba(130,250,110,0.75)' },
        stronghold: { wall: '#bb8550', roof: '#e2b65c', roof2: '#a85c34', trim: '#c8382a', lit: '#ffc048', skin: 'stakes', top: 'hide', glow: 'rgba(255,190,80,0.75)' },
    };
    // a wall w wide and h high whose lower left corner is at a, b
    function wall(x, S, a, b, w, h, col = S.wall) {
        const p = boxPath(a, b - h, w, h, 1), R = rng(w * 31 + h * 7);
        solid(x, p, col, 1.3, Math.min(5, w * 0.1), 0.28, 0.35); x.save(); x.clip(p);
        if (S.skin === 'stone') for (let r = 0; r * 6 < h; r++) { line(x, [[a, b - r * 6], [a + w, b - r * 6]], 0.7, 'rgba(80,60,70,0.35)'); for (let i = 0; i * 10 < w + 10; i++) line(x, [[a + i * 10 - (r % 2) * 5, b - r * 6], [a + i * 10 - (r % 2) * 5, b - r * 6 - 6]], 0.7, 'rgba(80,60,70,0.3)'); }
        else if (S.skin === 'logs') for (let r = 0; r * 5 < h; r++) { line(x, [[a, b - r * 5], [a + w, b - r * 5]], 1, 'rgba(80,40,16,0.65)'); line(x, [[a, b - r * 5 - 3.4], [a + w, b - r * 5 - 3.4]], 0.8, 'rgba(255,232,180,0.4)'); }
        else if (S.skin === 'stakes') for (let i = 1; i * 5 < w; i++) { line(x, [[a + i * 5, b], [a + i * 5, b - h]], 1, 'rgba(70,34,14,0.65)'); line(x, [[a + i * 5 - 3, b], [a + i * 5 - 3, b - h]], 0.8, 'rgba(255,226,170,0.35)'); }
        else if (S.skin === 'rock') for (let i = 0; i < w * h / 80; i++) { const u = a + R() * w, v = b - R() * h; curve(x, `M${u} ${v}l${3 + R() * 4} ${-3 - R() * 3}l${3 + R() * 4} ${1 + R() * 4}`, 0.9, i % 2 ? 'rgba(40,10,20,0.45)' : 'rgba(255,170,130,0.3)'); }
        else for (let i = 0; i < w * h / 90; i++) { const u = a + R() * w, v = b - R() * h; curve(x, `M${u} ${v}q3 -1.4 6 0`, 0.7, 'rgba(120,130,190,0.35)'); }
        x.restore(); paint(x, p, null, 1.3);
    }
    // tiles in rows, one by one
    function tiles(x, p, a, b, w, h, col, s = 5) {
        solid(x, p, col, 1.4, 3, 0.28, 0.3); x.save(); x.clip(p);
        for (let r = 0; r * s < h + s; r++) { let d = `M${a - 14 - (r % 2) * s * 0.5} ${b - r * s}`; for (let i = 0; i * s < w + 30; i++) d += `q${s / 2} ${s * 0.62} ${s} 0`; curve(x, d, 0.8, shade(col, 0.62)); curve(x, d.replace(/ [^ q]+q/, ` ${b - r * s - 1.1}q`), 0.6, 'rgba(255,240,200,0.35)'); }
        x.restore(); paint(x, p, null, 1.4);
    }
    // a roof over a wall from a to a + w with its eaves at b; slim ones stand on towers
    function roof(x, S, a, b, w, h, slim, col = S.roof) {
        const m = a + w / 2, e = Math.min(6, w * 0.12), t = b - h;
        const tip = f => put(x, m, t, 1, f);
        if (S.top === 'cone') {
            tiles(x, slim ? P(`M${a - e} ${b}Q${m - w * 0.12} ${b - h * 0.42} ${m} ${t}Q${m + w * 0.12} ${b - h * 0.42} ${a + w + e} ${b}Q${m} ${b + 4} ${a - e} ${b}Z`) : P(`M${a - e} ${b}L${a + w * 0.16} ${t}L${a + w * 0.84} ${t}L${a + w + e} ${b}Z`), a, b, w, h, col);
            if (slim) tip(() => { line(x, [[0, 1], [0, -6]], 1.6, INK); solid(x, ovalPath(0, -3, 2, 2), S.trim, 0.9, 0.6); });
        } else if (S.top === 'leafy') {
            tiles(x, slim ? P(`M${a - e} ${b}Q${m - w * 0.3} ${b - h * 0.36} ${m + 2} ${t}Q${m + w * 0.2} ${b - h * 0.36} ${a + w + e} ${b}Q${m} ${b + 4} ${a - e} ${b}Z`) : P(`M${a - e - 2} ${b + 1}Q${a + w * 0.1} ${b - h * 0.5} ${a + w * 0.2} ${t}Q${m} ${t - 4} ${a + w * 0.8} ${t}Q${a + w * 0.9} ${b - h * 0.5} ${a + w + e + 2} ${b + 1}Q${m} ${b + 5} ${a - e - 2} ${b + 1}Z`), a, b, w, h, col, 6);
            for (let i = 0; i < w / 9; i++) { leaf(x, a + 4 + i * 9, b + 1, 6, 2.6, 1 + (i % 2), '#7cc850', 0.6); if (i % 2) flower(x, a + 4 + i * 9, b - 1, 2.4, i % 4 === 1 ? '#fff6fa' : '#f2a0c0'); }
            if (slim) tip(() => { for (const r of [-2.2, -1.5, -0.8]) leaf(x, 2, 1, 9, 3, r, '#8fd05c', 0.7); });
        } else if (S.top === 'onion') {
            if (slim) { const k = w * 0.62; tiles(x, P(`M${m - w * 0.4} ${b}Q${m - k * 1.3} ${b - h * 0.36} ${m - w * 0.2} ${b - h * 0.62}Q${m - 1.4} ${b - h * 0.76} ${m} ${t}Q${m + 1.4} ${b - h * 0.76} ${m + w * 0.2} ${b - h * 0.62}Q${m + k * 1.3} ${b - h * 0.36} ${m + w * 0.4} ${b}Z`), a - 4, b, w + 8, h, col); paint(x, boxPath(a - 1.6, b - 1.6, w + 3.2, 3.4, 1), S.trim, 1); }
            else tiles(x, P(`M${a - e} ${b}L${a + w * 0.2} ${t}L${a + w * 0.8} ${t}L${a + w + e} ${b}Z`), a, b, w, h, col);
            if (!slim) solid(x, P(`M${a + w * 0.18} ${t + 2}Q${m} ${t - 6} ${a + w * 0.82} ${t + 2}Q${a + w * 0.72} ${t + 7} ${a + w * 0.6} ${t + 3}Q${m} ${t + 9} ${a + w * 0.38} ${t + 3}Q${a + w * 0.26} ${t + 8} ${a + w * 0.18} ${t + 2}Z`), '#fbfdff', 0.9, 1.2, 0.12, 0);
            else tip(() => { line(x, [[0, 2], [0, -4]], 1.4, INK); paint(x, starPath(0, -6, 4, 5), '#ffe26a', 0.8); });
        } else if (S.top === 'horned') {
            const g = Math.min(12, h * 0.4), p = slim ? P(`M${a - e} ${b}Q${m - w * 0.14} ${b - h * 0.3} ${m} ${t}Q${m + w * 0.14} ${b - h * 0.3} ${a + w + e} ${b}Q${m} ${b + 3} ${a - e} ${b}Z`) : P(`M${a - e} ${b}Q${a + w * 0.14} ${b - h * 0.4} ${a + w * 0.2} ${t}Q${m} ${t + h * 0.3} ${a + w * 0.8} ${t}Q${a + w * 0.86} ${b - h * 0.4} ${a + w + e} ${b}Z`);
            tiles(x, p, a, b, w, h, col, 5);
            for (const s of [-1, 1]) solid(x, P(`M${m + s * (w / 2 - 2)} ${b}Q${m + s * (w / 2 + e + 5)} ${b - 3} ${m + s * (w / 2 + e + 3)} ${b - g - 3}Q${m + s * (w / 2 + 2)} ${b - g * 0.6} ${m + s * (w / 2 - 6)} ${b - 3}Z`), '#f0dcae', 1.1, 1);
            if (slim) tip(() => Figures.flame(x, 0, 3, Math.min(6, w * 0.2), w));
        } else if (S.top === 'spire') {
            tiles(x, slim ? P(`M${a - e} ${b}Q${m - w * 0.1} ${b - h * 0.24} ${m} ${t}Q${m + w * 0.1} ${b - h * 0.24} ${a + w + e} ${b}Z`) : P(`M${a - e} ${b}Q${a + w * 0.12} ${b - h * 0.3} ${a + w * 0.24} ${t}L${a + w * 0.76} ${t}Q${a + w * 0.88} ${b - h * 0.3} ${a + w + e} ${b}Z`), a, b, w, h, col, 5);
            for (const u of slim ? [m] : [a + w * 0.24, a + w * 0.76]) { line(x, [[u, t + 2], [u, t - 7]], 1.4, INK); line(x, [[u - 2.8, t - 4], [u + 2.8, t - 4]], 1.4, INK); }
        } else {
            for (const s of [-1, 1]) for (const [q, c] of [[2.8, INK], [1.5, '#9a6434']]) line(x, [[m - s * 6, t - 7], [m + s * 5, t + 6]], q, c);
            const p = P(`M${a - e} ${b + 1}Q${m - w * (slim ? 0.2 : 0.34)} ${b - h * 0.5} ${m - (slim ? 2 : w * 0.12)} ${t}L${m + (slim ? 2 : w * 0.12)} ${t}Q${m + w * (slim ? 0.2 : 0.34)} ${b - h * 0.5} ${a + w + e} ${b + 1}Q${m} ${b + 5} ${a - e} ${b + 1}Z`), R = rng(w * 13 + 5);
            solid(x, p, col, 1.4, 3.4, 0.3, 0.3); x.save(); x.clip(p);
            for (let i = 0; i < w * h / 12; i++) { const u = a + R() * w, v = t + R() * h; curve(x, `M${u} ${v}q${(u - m) * 0.06} 4 ${(u - m) * 0.2} 8`, 0.8, pick(R, ['rgba(140,80,30,0.7)', 'rgba(255,240,180,0.7)', 'rgba(180,120,40,0.7)'])); }
            x.restore(); paint(x, p, null, 1.4); if (!slim) for (const [q, c] of [[3, INK], [1.7, S.trim]]) curve(x, `M${a - e + 4} ${b - 3}Q${m} ${b + 1} ${a + w + e - 4} ${b - 3}`, q, c);
        }
    }
    function window(x, S, a, b, k = 1, dark) {
        put(x, a, b, k, () => { if (!dark) glow(x, 0, -4, 8, S.glow, clear(S.glow)); const p = P('M-3 0V-6Q0 -10.6 3 -6V0Z'); paint(x, p, dark ? '#3a2c3c' : S.lit, 1.1); line(x, [[0, -8], [0, 0]], 0.7, INK); line(x, [[-3, -4], [3, -4]], 0.7, INK); });
    }
    function door(x, S, a, b, w, h, col = '#8a5230') {
        const p = P(`M${a - w / 2} ${b}V${b - h * 0.6}Q${a - w / 2} ${b - h} ${a} ${b - h}Q${a + w / 2} ${b - h} ${a + w / 2} ${b - h * 0.6}V${b}Z`);
        paint(x, p, col, 3.4, INK); paint(x, p, col, 1.8, shade(S.wall, 1.2)); for (let i = 1; i < w / 4; i++) line(x, [[a - w / 2 + i * 4, b - 1], [a - w / 2 + i * 4, b - h * 0.86]], 0.7, 'rgba(40,16,8,0.6)');
        for (const v of [0.25, 0.6]) line(x, [[a - w / 2 + 0.8, b - h * v], [a + w / 2 - 0.8, b - h * v]], 1.1, '#5a4a52'); oval(x, a + w * 0.24, b - h * 0.42, 0.9, 0.9, GOLD, 0.5);
    }
    function tower(x, S, m, b, w, h, rh, o = {}) {
        wall(x, S, m - w / 2, b, w, h, o.wall);
        if (S.skin === 'stone' || S.skin === 'plaster') solid(x, boxPath(m - w / 2 - 2, b - h - 1, w + 4, 4, 1), shade(S.wall, 1.12), 1.1, 1);
        window(x, S, m, b - h * 0.62, Math.min(1.3, w / 15)); if (h > 46) window(x, S, m, b - h * 0.2, Math.min(1.1, w / 17), true);
        roof(x, S, m - w / 2, b - h, w, rh, true, o.roof);
    }
    function house(x, S, a, b, w, h, rh, o = {}) {
        wall(x, S, a, b, w, h, o.wall);
        const n = o.windows ?? Math.max(2, Math.round(w / 20)); for (let i = 0; i < n; i++) { const u = a + w * (i + 0.5) / n; if (o.door === false || Math.abs(u - a - w / 2) > 9) window(x, S, u, b - h * 0.32, Math.min(1.3, h / 22), (i + w) % 3 === 2); }
        if (o.door !== false) door(x, S, a + w / 2, b, Math.min(14, w * 0.24), Math.min(21, h * 0.62));
        roof(x, S, a, b - h, w, rh, false, o.roof);
    }
    function battlements(x, S, a, b, w, h) {
        wall(x, S, a, b, w, h);
        if (S.skin === 'stakes') for (let i = 0; i * 7 < w; i++) solid(x, P(`M${a + i * 7} ${b - h + 3}V${b - h - 4}L${a + i * 7 + 3.5} ${b - h - 10}L${a + i * 7 + 7} ${b - h - 4}V${b - h + 3}Z`), shade(S.wall, 1.08), 1, 1);
        else for (let i = 0; i * 11 < w - 5; i++) solid(x, S.skin === 'rock' ? P(`M${a + i * 11} ${b - h + 1}L${a + i * 11 + 2} ${b - h - 9}L${a + i * 11 + 8} ${b - h + 1}Z`) : boxPath(a + i * 11, b - h - 6, 7, 7, 1), shade(S.wall, 1.05), 1, 1);
    }
    const banner = (x, a, b, c, h = 20) => { line(x, [[a, b], [a, b - h]], 2.6, INK); line(x, [[a, b], [a, b - h]], 1.2, '#d8a868'); solid(x, P(`M${a + 0.6} ${b - h}Q${a + 6} ${b - h - 3} ${a + 13} ${b - h + 1}L${a + 9} ${b - h + 4}L${a + 13} ${b - h + 8}Q${a + 6} ${b - h + 5} ${a + 0.6} ${b - h + 9}Z`), c, 1, 0.9); };
    const cross = (x, a, b, c = '#c4bcc8', s = 1) => put(x, a, b, s, () => { solid(x, P('M-2 0V-9H-6V-13H-2V-18H2V-13H6V-9H2V0Z'), c, 1, 0.9); });

    // ---- the towns ---------------------------------------------------------------------------------
    function town(x, fac) {
        const S = STYLE[fac], R = rng(fac.length * 77), G0 = { castle: '#6cb044', rampart: '#5aa044', tower: '#f2f6ff', inferno: '#5a3440', necropolis: '#7a6a5c', stronghold: '#b89a5c' }[fac];
        oval(x, 88, 112, 86, 15, 'rgba(24,40,36,0.3)', 0); solid(x, P('M4 120Q2 94 40 88Q88 78 136 88Q174 94 172 120Q88 130 4 120Z'), G0, 1.1, 3);
        if (fac === 'rampart') for (const [a, b, r] of [[30, 90, 17], [146, 90, 17], [58, 74, 14]]) Field.tree(x, a, b, r, R);
        if (fac === 'inferno') { glow(x, 88, 60, 74, 'rgba(255,110,30,0.6)', 'rgba(255,80,20,0)'); solid(x, P('M8 112L24 74L36 80L48 52L64 66L112 66L128 50L140 78L154 72L168 112Z'), '#6a4250', 1.3, 4); }
        house(x, S, 34, 94, 40, 20, 18, { roof: S.roof2, door: false }); house(x, S, 104, 94, 40, 20, 18, { roof: S.roof2, door: false });
        tower(x, S, 58, 92, 17, 42, 26); tower(x, S, 124, 92, 17, 48, 26); tower(x, S, 90, 96, 32, 48, 38);
        battlements(x, S, 20, 120, 136, 26); tower(x, S, 20, 122, 20, 38, 24); tower(x, S, 156, 122, 20, 38, 24);
        wall(x, S, 72, 122, 32, 34); roof(x, S, 72, 88, 32, 12, false, S.roof2); door(x, S, 88, 122, 18, 24);
        if (fac === 'castle') { for (const [a, c] of [[46, '#e8412e'], [130, '#f6d23c']]) solid(x, heartPath(a, 106, 5), c, 1, 0.8); for (const a of [34, 40, 138, 144]) flower(x, a, 121, 3, a % 4 ? '#fffaf0' : '#e8412e'); }
        if (fac === 'rampart') for (const [a, s] of [[36, 0.4], [142, 0.4]]) put(x, a, 124, s, () => THINGS.rose(x, R));
        if (fac === 'tower') { for (const [a, w] of [[34, 16], [60, 12], [116, 12], [144, 16]]) solid(x, P(`M${a - w} 124Q${a - w * 0.6} 114 ${a} 115Q${a + w * 0.7} 113 ${a + w} 124Z`), '#fff', 1, 1.4, 0.12, 0); }
        if (fac === 'inferno') { for (const a of [46, 130]) Figures.flame(x, a, 95, 6, a); for (const d of ['M40 124Q60 118 74 126', 'M104 126Q124 117 146 124']) { curve(x, d, 4.4, '#2a1418'); curve(x, d, 2.6, '#e2481c'); curve(x, d, 1.1, '#ffd25a'); } }
        if (fac === 'necropolis') { for (const [a, b, s] of [[32, 125, 0.8], [46, 126, 0.65], [132, 126, 0.65], [146, 125, 0.8]]) cross(x, a, b, '#c8c0cc', s); limb(x, [[168, 108], [166, 88], [172, 74]], [4, 3, 1.4], '#4a3a44', 0.9); limb(x, [[166, 90], [158, 80]], [2.4, 1], '#4a3a44', 0.8); }
        if (fac === 'stronghold') { put(x, 88, 88, 0.62, () => { solid(x, P('M-10 -2Q-12 -18 0 -19Q12 -18 10 -2L5 6L-5 6Z'), '#f4e8c8', 1.4, 2); for (const s of [-1, 1]) { oval(x, s * 4.4, -7, 3, 3.6, '#2a1a1c', 0); solid(x, P(`M${s * 9} -10Q${s * 24} -10 ${s * 24} -26Q${s * 14} -20 ${s * 6} -18Z`), '#f0dcae', 1.3, 1.4); } }); for (const a of [40, 136]) Figures.flame(x, a, 92, 5, a); }
    }

    // ---- treasure ----------------------------------------------------------------------------------
    const coin = (x, a, b, r = 5.4) => { solid(x, ovalPath(a, b + 1.6, r, r * 0.56), '#c88a1c', 1, 0.6); solid(x, ovalPath(a, b, r, r * 0.56), '#f8c838', 1, 0.8, 0.2, 0.6); x.lineWidth = 0.7; x.strokeStyle = '#a86c10'; x.stroke(ovalPath(a, b, r * 0.6, r * 0.3)); };
    const shard = (x, a, b, h, w, c, lean = 0) => { const p = polyPath([[a - w, b], [a - w + lean * 0.7, b - h * 0.72], [a + lean, b - h], [a + w + lean * 0.7, b - h * 0.7], [a + w, b]]); solid(x, p, c, 1.1, 1.4, 0.3, 0.5); paint(x, polyPath([[a + w * 0.2, b], [a + lean * 0.8, b - h * 0.62], [a + lean, b - h], [a + w + lean * 0.7, b - h * 0.7], [a + w, b]]), 'rgba(80,10,60,0.24)', 0.5); line(x, [[a - w * 0.5, b - 2], [a - w * 0.5 + lean * 0.6, b - h * 0.6]], 0.9, 'rgba(255,255,255,0.8)'); };
    const jewel = (x, a, b, r, c) => { solid(x, polyPath([[a - r, b - r * 0.3], [a - r * 0.5, b - r * 0.9], [a + r * 0.5, b - r * 0.9], [a + r, b - r * 0.3], [a, b + r]]), c, 1, 1, 0.3, 0.5); for (const p of [[[a - r, b - r * 0.3], [a + r, b - r * 0.3]], [[a - r * 0.4, b - r * 0.3], [a, b + r]], [[a + r * 0.4, b - r * 0.3], [a, b + r]]]) line(x, p, 0.6, 'rgba(255,255,255,0.8)'); };
    const HEAP = {
        gold(x) { for (const [a, b] of [[9, 25], [16, 27], [23, 25], [12, 21], [20, 21], [16, 17], [8, 21.6], [16, 13]]) coin(x, a, b); paint(x, starPath(23, 10, 4, 4, 0.3), '#fffbe0', 0.5); },
        wood(x) { for (const [a, b] of [[7, 24], [16, 24], [25, 24], [11.5, 16.4], [20.5, 16.4], [16, 9]]) { solid(x, ovalPath(a, b, 4.9, 4.7), '#8a5630', 1.1, 0.9); solid(x, ovalPath(a, b, 3.5, 3.3), '#eac48a', 0.6, 0.6); oval(x, a, b, 1.6, 1.5, null, 0.6, '#a8703c'); } leaf(x, 26, 12, 7, 2.6, -0.8, '#6cae48', 0.7); },
        ore(x) { for (const [a, b, w, h, c] of [[10, 23, 7.6, 6.4, '#8c8aa0'], [22, 23.4, 7.4, 6, '#a09cae'], [16, 14, 7.4, 6.6, '#b4aebc']]) { const p = P(`M${a - w} ${b + h * 0.7}L${a - w * 0.9} ${b - h * 0.3}L${a - w * 0.2} ${b - h}L${a + w * 0.7} ${b - h * 0.7}L${a + w} ${b + h * 0.7}Z`); solid(x, p, c, 1.1, 1.8, 0.34, 0.5); line(x, [[a - w * 0.2, b - h], [a + w * 0.1, b]], 0.7, 'rgba(40,30,60,0.6)'); oval(x, a + w * 0.4, b, 1.3, 1, '#e8862e', 0.5); oval(x, a - w * 0.4, b + 1.4, 1, 0.8, '#ffd25a', 0.4); } },
        mercury(x) { const p = P('M12.4 3.6H19.6V11Q27 15 27 21.4Q27 29 16 29Q5 29 5 21.4Q5 15 12.4 11Z'); paint(x, p, 'rgba(226,244,255,0.75)', 0); x.save(); x.clip(p); x.fillStyle = grad(x, 4, 0, 28, 0, '#f4f8ff', '#a8b8d4', '#e0e8f6'); x.fillRect(0, 18, 32, 14); oval(x, 16, 18, 11, 2, '#fff', 0.6); for (const [a, b, r] of [[11, 23, 1.6], [18, 25, 1.2], [21, 21.6, 1]]) oval(x, a, b, r, r, '#fff', 0.5); x.restore(); paint(x, p, null, 1.3); solid(x, boxPath(11, 1.4, 10, 3.4, 1.2), '#c08a4c', 1, 0.7); curve(x, 'M8 21Q8 17 12 14.4', 1.4, '#fff'); },
        sulfur(x) { solid(x, P('M3 28Q5 20 10 18Q13 10 17 9Q21 12 23 17Q28 20 29 28Q16 31 3 28Z'), '#f4d838', 1.2, 2.4, 0.26, 0.5); for (const [a, b] of [[10, 22], [17, 15], [22, 23], [15, 24]]) curve(x, `M${a - 3} ${b + 1}l3 -3l3.4 2`, 0.9, 'rgba(150,100,10,0.7)'); for (const [a, b] of [[24, 9], [12, 8]]) curve(x, `M${a} ${b}q-2.6 -2 0 -4q2.4 -1.6 0.4 -4`, 1.1, 'rgba(255,240,140,0.9)'); },
        crystal(x) { shard(x, 9, 28, 16, 3.6, '#e23a5a', -3); shard(x, 23, 28, 17, 3.8, '#f0587a', 3); shard(x, 16, 29, 25, 4.8, '#f4486a'); },
        gems(x) { jewel(x, 9, 22, 6.6, '#34b868'); jewel(x, 23, 22, 6.6, '#3a7ae8'); jewel(x, 16, 12, 7, '#b04ad8'); paint(x, starPath(25, 9, 3.6, 4, 0.3), '#fff', 0.5); },
    };
    const heap = (x, r, a, b, s) => put(x, a - 16 * s, b - 28 * s, s, () => HEAP[r](x));

    // ---- mines ---------------------------------------------------------------------------------------
    const V = { wall: '#f6e6c4', roof: '#cc4e36', trim: GOLD, lit: '#ffd860', skin: 'plaster', top: 'cone', glow: 'rgba(255,220,120,0.7)' }, LOG = { ...V, wall: '#bb8048', skin: 'logs', roof: '#b0452f' }, STONE = { ...V, wall: '#cfc4b8', skin: 'stone' };
    const adit = x => { paint(x, P('M31 70L33 46Q48 36 63 46L65 70Z'), '#241826', 1.2); for (const [a, b] of [[[32, 71], [34, 44]], [[64, 71], [62, 44]]]) limb(x, [a, b], [4.6, 4], '#b07a40', 1); limb(x, [[28, 44], [68, 43]], [5, 5], '#b07a40', 1); for (const a of [42, 54]) line(x, [[a, 71], [a * 0.5 + 24, 58]], 1.4, '#a8a4b4'); line(x, [[40, 67], [57, 67]], 1.6, '#8a5a30'); glow(x, 48, 52, 9, 'rgba(255,190,80,0.6)', 'rgba(255,160,40,0)'); };
    const mount = (x, c) => { solid(x, P('M2 71Q6 44 20 34Q28 14 42 13Q56 8 66 22Q82 28 88 46Q94 58 94 71Z'), c, 1.3, 5, 0.3, 0.3); for (const d of ['M10 58Q24 40 36 24', 'M20 66Q26 52 30 44', 'M66 26Q78 38 84 58', 'M70 44Q76 54 78 66', 'M42 15Q50 24 58 34']) curve(x, d, 1, 'rgba(50,30,40,0.4)'); };
    function mine(x, res) {
        const R = rng(res.length * 91); oval(x, 48, 69, 46, 6, 'rgba(24,40,36,0.3)', 0);
        if (res === 'wood') {
            house(x, LOG, 8, 68, 52, 26, 24); solid(x, ovalPath(74, 50, 15, 15), '#d4deea', 1.3, 2, 0.26, 0.6); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; solid(x, polyPath([[74 + Math.cos(a) * 14.4, 50 + Math.sin(a) * 14.4], [74 + Math.cos(a + 0.2) * 18.4, 50 + Math.sin(a + 0.2) * 18.4], [74 + Math.cos(a + 0.36) * 14.4, 50 + Math.sin(a + 0.36) * 14.4]]), '#b8c6d8', 0.8, 0); }
            oval(x, 74, 50, 3, 3, '#8a5a30', 1); limb(x, [[56, 63], [94, 63]], [5, 5], '#d8a868', 1); for (const a of [62, 88]) limb(x, [[a, 64], [a, 71]], [2.6, 2.6], '#8a5630', 0.8); heap(x, 'wood', 16, 72, 0.6); return;
        }
        if (res === 'mercury') {
            house(x, V, 14, 68, 48, 28, 24, { roof: '#7a5ab8' }); wall(x, STONE, 64, 68, 13, 52); solid(x, boxPath(62, 13, 17, 5, 1), '#d8cec0', 1.1, 1); for (const [a, b, r] of [[72, 8, 5], [79, 3, 4]]) solid(x, ovalPath(a, b, r, r * 0.8), '#d4ecff', 0.9, 1.4, 0.16, 0);
            heap(x, 'mercury', 84, 71, 0.9); heap(x, 'mercury', 10, 71, 0.6); return;
        }
        if (res === 'sulfur') {
            solid(x, P('M2 70Q10 50 24 40Q34 20 48 20Q62 22 70 38Q86 48 94 70Q48 76 2 70Z'), '#f0d040', 1.3, 5, 0.26, 0.45); for (let i = 0; i < 26; i++) { const a = 12 + R() * 72, b = 70 - R() * (38 - Math.abs(a - 48) * 0.7); curve(x, `M${a} ${b}q4 -2.6 9 0`, 0.9, i % 2 ? 'rgba(160,104,10,0.55)' : 'rgba(255,250,190,0.8)'); }
            oval(x, 48, 22, 8, 3, '#8a5a18', 1.1); for (const a of [44, 50]) curve(x, `M${a} 20q-5 -5 0 -9q4 -4 0 -9`, 2, 'rgba(255,246,170,0.9)'); paint(x, P('M38 71V56Q48 46 58 56V71Z'), '#4a2c1c', 1.2); for (const a of [38, 58]) limb(x, [[a, 72], [a, 54]], [3.6, 3.4], '#b07a40', 0.9); limb(x, [[34, 54], [62, 54]], [4, 4], '#b07a40', 0.9); return;
        }
        mount(x, { gold: '#b89a68', ore: '#a49aa8', crystal: '#a88a9c', gems: '#8aa878' }[res]); adit(x);
        for (const [a, b, h] of [[20, 46, 1], [76, 44, 1], [57, 26, 0.8]]) if (res === 'crystal') { shard(x, a, b + 6, 13 * h, 2.6, '#f4486a', -2); shard(x, a + 5, b + 7, 10 * h, 2.2, '#e23a5a', 2); } else if (res === 'gems') jewel(x, a, b, 5 * h, ['#34b868', '#3a7ae8', '#b04ad8'][a % 3]); else if (res === 'gold') { curve(x, `M${a - 6} ${b}q4 -5 7 -1q3 4 7 -2`, 3.4, INK); curve(x, `M${a - 6} ${b}q4 -5 7 -1q3 4 7 -2`, 2, '#ffd23c'); } else THINGS_STONE(x, a, b, 0.24 * h);
        if (res === 'gems') { solid(x, ovalPath(80, 66, 14, 5), '#4aa0d8', 1.1, 1.2); curve(x, 'M72 66q4 -1.4 8 0', 0.8, '#e0f6ff'); }
        heap(x, res, 15, 73, 0.72); if (res !== 'gems') heap(x, res, 82, 73, 0.8);
        tuft(x, 0, 71, 4, '#4f8a3a', R); tuft(x, 66, 72, 3, '#4f8a3a', R);
    }
    const THINGS_STONE = (x, a, b, s) => put(x, a, b + 4, s, () => THINGS.stones(x, rng(3)));

    // ---- places to visit -----------------------------------------------------------------------------
    // drawn with the middle of the foot at 0, 0; the small ones are 40 wide, the others 64
    const ground = (x, w, c = 'rgba(24,40,36,0.32)') => oval(x, 1, 0, w, w * 0.2, c, 0);
    const steps = (x, w) => { solid(x, boxPath(-w / 2 - 2, -3, w + 4, 4, 1), '#d8cec0', 1, 0.8); solid(x, boxPath(-w / 2, -6, w, 4, 1), '#e6dccc', 1, 0.8); };
    const shrine = (c, light, sign) => x => {
        ground(x, 17); steps(x, 26); wall(x, V, -11, -5, 22, 20); paint(x, P('M-6 -6V-16Q0 -24 6 -16V-6Z'), '#3a2a4a', 1.2); glow(x, 0, -13, 13, light, clear(light)); paint(x, starPath(0, -13, 5.4, sign, 0.45), c, 1);
        roof(x, V, -11, -24, 22, 13, true, c); for (const a of [-14, 14]) flower(x, a, -3, 3, a < 0 ? '#e8412e' : '#fff6fa');
    };
    const palm = (x, a, h, d) => { limb(x, [[a, -3], [a + d * 2, -h * 0.5], [a + d * 5, -h]], [4.6, 3.6, 3], '#b88450', 1); for (let i = 0; i < 7; i++) leaf(x, a + d * 5, -h, 15, 4, -Math.PI / 2 + (i - 3) * 0.72, i % 2 ? '#5aa844' : '#3f8a3c', 0.9); for (const s of [-1.6, 1.6]) oval(x, a + d * 5 + s, -h + 2, 1.7, 1.7, '#8a4a22', 0.8); };
    const tent = (x, a, w, h, c1, c2) => { const p = P(`M${a - w} 0Q${a - 4} ${-h * 0.5} ${a} ${-h}Q${a + 4} ${-h * 0.5} ${a + w} 0Z`); solid(x, p, c1, 1.3, 2); x.save(); x.clip(p); for (let i = -2; i < 3; i++) if (i % 2) paint(x, P(`M${a} ${-h}Q${a + i * w * 0.2} ${-h * 0.5} ${a + i * w * 0.4 - w * 0.2} 1L${a + i * w * 0.4 + w * 0.2} 1Q${a + i * w * 0.24 + 2} ${-h * 0.5} ${a} ${-h}Z`), c2, 0); x.restore(); paint(x, p, null, 1.3); paint(x, P(`M${a - w * 0.22} 0L${a} ${-h * 0.5}L${a + w * 0.22} 0Z`), '#3a2430', 1); banner(x, a, -h + 1, c2, 11); };
    const SITE = {
        windmill(x) { ground(x, 19); const p = P('M-12 0L-8.6 -33H8.6L12 0Q0 3 -12 0Z'); solid(x, p, '#fbf0d8', 1.3, 3); for (const [a, b] of [[-6, -9], [5, -14], [-3, -24]]) curve(x, `M${a} ${b}q3 -1.4 6 0`, 0.7, 'rgba(140,90,50,0.6)'); roof(x, V, -9, -32, 18, 15, true); door(x, V, 0, 0, 8, 13); window(x, V, 0, -19, 0.8); put(x, 0, -34, 1, () => { x.rotate(0.35); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); line(x, [[0, 0], [0, -26]], 2.8, INK); line(x, [[0, 0], [0, -26]], 1.4, '#a86c38'); solid(x, boxPath(0.6, -26, 7.4, 19, 0.6), '#fff6e0', 0.9, 0.8, 0.14, 0); for (let j = 0; j < 4; j++) line(x, [[1, -22 + j * 4.4], [7.6, -22 + j * 4.4]], 0.6, '#b07a48'); line(x, [[4.2, -26], [4.2, -7.4]], 0.6, '#b07a48'); } }); solid(x, ovalPath(0, -34, 2.6, 2.6), GOLD, 1, 0.7); },
        waterwheel(x) { solid(x, P('M-6 2Q10 -7 31 -4L31 3Q12 5 -6 2Z'), '#4aa0d8', 1.1, 1.2); for (const a of [6, 20]) curve(x, `M${a} 0q4 -1.4 8 0`, 0.8, '#e0f6ff'); house(x, LOG, -28, 0, 31, 22, 19); const w = [15, -17]; for (const [q, c] of [[5.4, INK], [3.2, '#b07a40']]) { x.lineWidth = q; x.strokeStyle = c; x.stroke(ovalPath(...w, 13.6, 13.6)); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, e = [w[0] + Math.cos(a) * 15.6, w[1] + Math.sin(a) * 15.6]; line(x, [w, e], 2.6, INK); line(x, [w, e], 1.3, '#c89050'); } solid(x, ovalPath(...w, 2.6, 2.6), GOLD, 1, 0.7); curve(x, 'M27 -10Q30 -4 31 0', 2, 'rgba(230,248,255,0.9)'); },
        well(x) { ground(x, 15); glow(x, 0, -13, 19, 'rgba(110,190,255,0.8)', 'rgba(90,170,255,0)'); wall(x, STONE, -12, 0, 24, 11); solid(x, ovalPath(0, -11, 12, 3.6), '#dcd0c4', 1.1, 1); oval(x, 0, -11, 8.6, 2.2, '#5ab4f4', 0.9); for (const a of [-10, 10]) limb(x, [[a, -10], [a, -28]], [2.6, 2.6], '#a86c38', 0.9); limb(x, [[-10, -20], [12, -20]], [2, 2], '#a86c38', 0.8); line(x, [[0, -20], [0, -14]], 1, INK); solid(x, P('M-2.6 -16.6H2.6L2 -12H-2Z'), '#c08a4c', 0.9, 0.6); roof(x, V, -12, -27, 24, 11, false); paint(x, starPath(9, -14, 3, 4, 0.3), '#fff', 0.5); },
        shrine1: shrine('#4a86e8', 'rgba(110,170,255,0.9)', 4), shrine2: shrine('#3faa5a', 'rgba(130,255,150,0.9)', 5), shrine3: shrine('#dc3e34', 'rgba(255,140,110,0.9)', 6),
        witch(x) { ground(x, 14); for (const s of [-1, 1]) { limb(x, [[s * 4, -14], [s * 7, -8], [s * 4, -1]], [3, 2.4, 2], '#f0a83c', 0.9); for (const d of [-3, 0, 3]) line(x, [[s * 4, -1], [s * 4 + d, 0.6]], 1.6, '#d88a24'); } wall(x, LOG, -11, -12, 22, 15); window(x, V, -4, -16, 0.8); door(x, V, 5, -12, 6, 10); roof(x, STYLE.stronghold, -11, -26, 22, 14, false, '#8a6a9a'); curve(x, 'M9 -34q4 -3 1 -6', 2, 'rgba(200,170,240,0.9)'); leaf(x, -13, -12, 7, 3, 1.4, '#7cb850', 0.7); },
        arena(x) { ground(x, 30); solid(x, P('M-29 -4V-20Q0 -34 29 -20V-4Q0 8 -29 -4Z'), '#d8a868', 1.3, 3); for (let i = -4; i <= 4; i++) paint(x, P(`M${i * 6.4 - 2.4} ${-4 + 5.4 - i * i * 0.3}V${-9 - i * i * 0.3}Q${i * 6.4} ${-14 - i * i * 0.3} ${i * 6.4 + 2.4} ${-9 - i * i * 0.3}V${1.4 - i * i * 0.3}Z`), i % 2 ? '#7a3a28' : '#5a2c24', 0.9); solid(x, ovalPath(0, -21, 29, 9), '#c08a4c', 1.2, 2); oval(x, 0, -20, 21, 5.6, '#f4dca0', 1.1); for (const [a, c] of [[-25, '#e8412e'], [-9, '#f6d23c'], [9, '#3f70c4'], [25, '#e8412e']]) banner(x, a, -24 - (Math.abs(a) < 20 ? 4 : 0), c, 13); },
        merc(x) { ground(x, 29); tent(x, -13, 15, 27, '#fbf0d8', '#d2402e'); tent(x, 14, 14, 24, '#f6c83c', '#3f70c4'); for (const [a, r] of [[-2, -1.9], [2, -1.25]]) put(x, a, 1, 0.42, () => { x.rotate(r); Figures.kit.WEAPONS.sword(x, {}, {}); }); Figures.flame(x, 1, 2, 3.4); },
        marletto(x) { ground(x, 16); tower(x, { ...STONE, roof: '#c2402c' }, 0, 0, 20, 36, 18); solid(x, P('M-5 -16H5V-10Q4 -5 0 -3Q-4 -5 -5 -10Z'), '#3f70c4', 1.1, 1); solid(x, heartPath(0, -11, 3), GOLD, 0.8, 0.5); put(x, 17, 1, 0.26, () => THINGS.rose(x, rng(5))); },
        staraxis(x) { ground(x, 17); steps(x, 26); wall(x, STONE, -6, -5, 12, 9); limb(x, [[0, -14], [0, -20]], [4, 3], GOLD, 1); glow(x, 0, -34, 24, 'rgba(255,240,160,0.8)', 'rgba(255,230,120,0)'); for (const r of [0.5, -0.5, Math.PI / 2]) for (const [q, c] of [[3.4, INK], [1.8, GOLD]]) { x.lineWidth = q; x.strokeStyle = c; x.stroke(ovalPath(0, -34, 16, 6, r)); } paint(x, starPath(0, -34, 7, 5), '#fff6b0', 1.1); },
        garden(x) { ground(x, 31); solid(x, ovalPath(0, -7, 29, 10), '#6cb84a', 1.2, 2); oval(x, 0, -8, 9, 3.4, '#5ab4e8', 1); for (let i = 0; i < 17; i++) { const a = i / 17 * TAU, u = Math.cos(a) * 22, v = -7 + Math.sin(a) * 6.6; line(x, [[u, v], [u, v - 5]], 1, '#2f7a30'); flower(x, u, v - 6, 3.6, ['#e8412e', '#fff6fa', '#f2a0c0', '#f6c42c', '#9a6ad8'][i % 5]); } for (const a of [-18, 0, 18]) put(x, a, -9, 0.5, () => THINGS.sunflowers(x)); for (let i = -4; i <= 4; i++) solid(x, P(`M${i * 6.6 - 1.6} ${3 - i * i * 0.28}v-7l1.6 -2.4l1.6 2.4v7Z`), '#f4e4c0', 0.8, 0.5); },
        learnstone(x) { ground(x, 16); solid(x, P('M-13 0Q-15 -26 -9 -38Q0 -50 8 -40Q14 -28 13 0Q0 3 -13 0Z'), '#a8a4b8', 1.3, 4, 0.32, 0.5); glow(x, 0, -28, 14, 'rgba(255,230,130,0.6)', 'rgba(255,220,110,0)'); paint(x, starPath(0, -31, 6, 6), '#ffe26a', 0.9); for (const b of [-20, -14, -8]) curve(x, `M-8 ${b}q2.7 -3 5.4 0t5.4 0t5.4 0`, 1.3, '#5a4a72'); for (const [a, b] of [[-9, -3], [8, -5]]) oval(x, a, b, 3, 1.6, '#7cb850', 0.6); tuft(x, 8, 1, 4, '#4f9a3a', rng(2)); },
        tree(x) { ground(x, 22); glow(x, 0, -36, 34, 'rgba(255,240,130,0.65)', 'rgba(255,230,110,0)'); solid(x, P('M-12 1Q-6 -8 -7 -24L7 -24Q6 -8 13 1Q6 -2 3 1Q0 -2 -3 1Q-7 -2 -12 1Z'), '#a06a3c', 1.3, 2.4); for (const s of [-1, 1]) oval(x, s * 2.6, -14, 1.3, 1.7, INK, 0); curve(x, 'M-3 -8.4Q0 -6.4 3 -8.4', 1.2, INK); const R = rng(9); for (const [a, b, r] of [[-12, -32, 12], [12, -32, 12], [0, -44, 14], [0, -30, 11]]) { solid(x, ovalPath(a, b, r, r * 0.9), '#4f9a3c', 1.2, 2.4); for (let i = 0; i < 20; i++) { const q = R() * TAU, d = Math.sqrt(R()) * r * 0.86; leaf(x, a + Math.cos(q) * d, b + Math.sin(q) * d, 5, 2.2, R() * TAU, pick(R, ['#79c455', '#ffd84a', '#a8dc60', '#f6c02c']), 0.5); } } for (const [a, b] of [[-11, -34], [2, -47], [13, -33], [0, -31]]) solid(x, ovalPath(a, b, 2.4, 2.4), '#ffe26a', 0.9, 0.7); },
        temple(x) { ground(x, 27); put(x, -8, 0, 0.78, () => Field.church(x, 0, 0, 1, '#cc4a34')); for (const a of [-24, 26]) put(x, a, 1, 0.3, () => THINGS.rose(x, rng(4))); },
        fountain(x) { ground(x, 17); solid(x, P('M-16 -8Q-15 1 0 2Q15 1 16 -8Z'), '#cfc4b8', 1.2, 2); solid(x, ovalPath(0, -8, 16, 5), '#e6dccc', 1.1, 1); oval(x, 0, -8, 12.6, 3.4, '#5ab4e8', 0.9); limb(x, [[0, -8], [0, -21]], [4.4, 3], '#cfc4b8', 1); solid(x, P('M-8 -21Q0 -15 8 -21L6 -17Q0 -13 -6 -17Z'), '#e6dccc', 1.1, 0.8); for (const s of [-1, 1]) { curve(x, `M0 -25Q${s * 9} -31 ${s * 11} -10`, 2.4, '#5ab4e8'); curve(x, `M0 -25Q${s * 9} -31 ${s * 11} -10`, 1.1, '#e8faff'); } solid(x, heartPath(0, -27, 5), '#e8412e', 1.1, 1); },
        stables(x) { ground(x, 29); house(x, { ...V, wall: '#c89458', skin: 'stakes' }, -26, 0, 52, 23, 20, { windows: 0, door: false }); for (const a of [-14, 12]) { paint(x, P(`M${a - 8} 0V-12Q${a} -20 ${a + 8} -12V0Z`), '#3f2622', 1.2); put(x, a - 3, -2, 0.44, () => { solid(x, P('M-8 6L-2 -14Q0 -24 8 -22L20 -9Q20 -3 14 -4L7 -8L10 6Z'), a < 0 ? '#a8622e' : '#f4ead8', 1.8, 2.4); for (let i = 0; i < 4; i++) leaf(x, -1 + i * 1.6, -9 - i * 4, 9, 3, 2.7, a < 0 ? '#4a2818' : '#c8a868', 1); oval(x, 7, -15, 1.7, 1.9, INK, 0); solid(x, P('M1 -21L3 -29L7 -21Z'), a < 0 ? '#a8622e' : '#f4ead8', 1.4, 1); }); } put(x, 27, 1, 0.34, () => THINGS.stog(x, rng(6))); },
        scholar(x) { put(x, -2, 0, 0.52, () => Figures.draw(x, 'enchanter', 'idle0')); solid(x, P('M7 -3L18 -6L18 0L7 3Z'), '#c8382e', 1, 0.9); solid(x, P('M8 -7L17 -10L18 -6L7 -3Z'), '#3f70c4', 1, 0.9); },
        monolith(x) { ground(x, 14); solid(x, P('M-11 0L-10 -32Q0 -46 10 -32L11 0Q0 3 -11 0Z'), '#c8c4d8', 1.3, 3, 0.32, 0.5); paint(x, P('M-6 -2V-28Q0 -37 6 -28V-2Z'), '#6a4aa8', 1.1); glow(x, 0, -17, 14, 'rgba(240,210,255,0.95)', 'rgba(210,150,255,0)'); for (const [r, w] of [[8, 1.2], [5, 1.1], [2.4, 1]]) curve(x, `M${-r * 0.5} -17q0 ${-r} ${r * 0.5} ${-r}t${r * 0.4} ${r * 1.2}t${-r * 0.7} ${r * 0.5}`, w, '#fff'); for (const s of [-1, 1]) for (const b of [-8, -18, -28]) oval(x, s * 8.2, b, 1, 1, '#ffe88a', 0.5); },
        prison(x) { ground(x, 27); battlements(x, { ...STONE, wall: '#9a94a8' }, -23, 0, 46, 32); for (const [a, w] of [[-12, 8], [12, 8]]) { paint(x, P(`M${a - w / 2 - 1} -10V-20Q${a} -27 ${a + w / 2 + 1} -20V-10Z`), '#241a2c', 1.2); for (const d of [-3, 0, 3]) line(x, [[a + d, -23], [a + d, -10]], 1.3, '#c4ccd8'); } door(x, STONE, 0, 0, 12, 19, '#5a4434'); put(x, -12, -13, 0.22, () => { oval(x, 0, 0, 13, 14, '#f4bd90', 2); for (const s of [-1, 1]) oval(x, s * 5, -2, 2.4, 3, INK, 0); }); },
        pandora(x) { ground(x, 17); glow(x, 0, -14, 20, 'rgba(230,140,255,0.8)', 'rgba(200,110,255,0)'); chest(x, '#8a3aa8', '#a854c8'); solid(x, heartPath(0, -8, 3.4), '#e8412e', 0.9, 0.6); for (const [a, b] of [[-12, -26], [11, -28], [0, -32]]) paint(x, starPath(a, b, 3, 4, 0.3), '#fff', 0.5); },
        oasis(x) { solid(x, ovalPath(0, -4, 29, 8), '#6cb84a', 1.1, 1.6); solid(x, ovalPath(1, -4, 21, 5), '#4aa8e0', 1.1, 1.4); for (const a of [-10, 2, 9]) curve(x, `M${a} -3q4 -1.4 8 0`, 0.8, '#e0f6ff'); palm(x, -20, 36, 1); palm(x, 19, 42, -1); palm(x, 26, 27, 0.4); for (const a of [-26, -4, 24]) flower(x, a, 1, 2.8, '#f2a0c0'); },
        sanctuary(x) { ground(x, 29); steps(x, 50); wall(x, V, -22, -5, 44, 20); for (const a of [-17, -8.5, 8.5, 17]) solid(x, boxPath(a - 2, -24, 4, 19, 1), '#fffaf0', 1, 0.9); door(x, V, 0, -5, 10, 15); solid(x, boxPath(-25, -28, 50, 5, 1), '#e6dccc', 1.1, 1); const p = P('M-16 -28Q-17 -47 0 -50Q17 -47 16 -28Z'); tiles(x, p, -16, -28, 32, 22, '#4a7ac8', 5); line(x, [[0, -50], [0, -55]], 1.6, INK); solid(x, ovalPath(0, -55, 2.4, 2.4), GOLD, 0.9, 0.6); solid(x, P('M-8 -36Q-4 -39 0 -36Q4 -39 8 -36V-43Q4 -46 0 -43Q-4 -46 -8 -43Z'), '#fff6e0', 1, 0.7); line(x, [[0, -43], [0, -36]], 0.8, INK); },
    };
    const chest = (x, c, lid) => {
        solid(x, boxPath(-12, -14, 24, 14, 1.6), c, 1.2, 1.8); solid(x, P('M-13 -13V-17Q-12 -23 0 -23Q12 -23 13 -17V-13Z'), lid, 1.2, 1.8, 0.24, 0.4);
        for (const a of [-9, 6]) { solid(x, boxPath(a, -21.4, 3, 21.4, 0.6), GOLD, 0.8, 0.6); } solid(x, boxPath(-2.6, -16, 5.2, 6, 1), '#ffe26a', 1, 0.7); oval(x, 0, -13, 1, 1.2, INK, 0);
    };
    const hut = x => { ground(x, 27); house(x, { ...STYLE.stronghold, wall: '#e8d0a0', skin: 'plaster' }, -24, 0, 42, 22, 27, { windows: 0, door: false }); door(x, V, -4, 0, 15, 20, '#3a2430'); glow(x, -4, -8, 9, 'rgba(255,190,80,0.6)', 'rgba(255,170,50,0)'); for (const a of [-27, 21]) put(x, a, 1, 0.3, () => THINGS.rose(x, rng(8))); };
    const camp = x => { ground(x, 14); for (const r of [-0.42, 0.42, Math.PI - 0.1]) put(x, 0, -2, 1, () => { x.rotate(r); limb(x, [[-11, 0], [11, 0]], [4, 3.6], '#9a6434', 1); }); Figures.flame(x, 0, -3, 7.4, 2); };
    const flag = x => { line(x, [[3, 2], [3, 23]], 3, INK); line(x, [[3, 2], [3, 23]], 1.4, '#fff'); solid(x, P('M4 2.6Q9 -0.4 18.6 3.4L14.4 7L18.6 11Q9 8 4 11.6Z'), '#ffffff', 1.1, 0.9, 0.14, 0); };

    // key: [w, h, painter, drawn from the middle of the foot]
    const PICTURES = { dwelling: [64, 64, hut, 1], chest: [32, 32, x => { ground(x, 14); chest(x, '#a8683a', '#c08048'); }, 1], campfire: [32, 32, camp, 1], flag: [20, 24, flag] };
    for (const r of RES) { PICTURES['res_' + r] = [32, 32, HEAP[r]]; PICTURES['mine_' + r] = [96, 72, x => mine(x, r)]; }
    for (const f of FACTION_IDS) PICTURES['town_' + f] = [176, 128, x => town(x, f)];
    for (const k in SITES) PICTURES['site_' + k] = [...(SMALL_SITES.includes(k) ? [40, 44] : [64, 64]), SITE[k], 1];
    function init(scene) { for (const k in PICTURES) { const [w, h, f, middle] = PICTURES[k]; Brush.sprite(scene, k, w, h, x => { if (middle) x.translate(w / 2, h - 3); f(x); }, 2.4); } }
    return { STYLE, HEAP, init, put, clear, wall, tiles, roof, window, door, tower, house, battlements, banner, cross, coin, shard, jewel, chest, steps, V, STONE };
})();
