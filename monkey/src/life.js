// What moves in a room by itself: the sun, clouds and birds, smoke, water, flames, geese and washing.
// None of it can be clicked and none of it matters to the story. Life.start(scene, room) returns the
// pictures it added and tick(seconds), to be called every frame.
const Life = (() => {
    const { INK, glow, P, solid, oval, curve, leaf } = Brush;
    const M = Motifs, one = ['0'], four = ['0', '1', '2', '3'];
    const PICS = {
        zrake: [one, 200, 200, x => M.rays(x, 200)], sunce: [one, 200, 200, x => M.sun(x, 200)],
        sjaj: [one, 200, 200, x => { glow(x, 100, 100, 100, 'rgba(255,214,120,0.36)', 'rgba(255,190,80,0)'); glow(x, 100, 100, 64, 'rgba(255,214,120,0.5)', 'rgba(255,200,100,0)'); }],
        oblak: [['0', '1', '2'], 190, 96, (x, n) => M.cloud(x, 190, 96, 5 + n * 9)],
        lasta: [four, 34, 24, (x, n) => M.swallow(x, +n)], guska: [four, 50, 48, (x, n) => M.goose(x, +n)], leptir: [four, 24, 20, (x, n) => M.butterfly(x, +n)],
        kokos: [['0', '1', '2'], 46, 38, (x, n) => M.hen(x, +n, '#f2e6d0')], kokos2: [['0', '1', '2'], 46, 38, (x, n) => M.hen(x, +n, '#c8743c')],
        vrana: [one, 36, 30, x => M.crow(x)], ves: [['0', '1'], 58, 66, (x, n) => { x.translate(2, 1); M.laundry(x, +n); }],
        cvijet: [one, 50, 110, x => { x.translate(24, 108); M.sunflower(x, 84); }],
        dim: [one, 40, 40, x => { glow(x, 20, 20, 19, 'rgba(255,255,255,0.85)', 'rgba(255,255,255,0)'); curve(x, 'M10 22Q12 10 22 11Q32 14 29 24', 1.6, 'rgba(130,130,170,0.5)'); }],
        bljesak: [one, 40, 14, x => { curve(x, 'M4 8Q12 2 20 7T36 7', 2.6, '#ffffff'); }],
        plamen: [one, 20, 34, x => { solid(x, P('M10 2Q19 16 17 23Q15 32 10 32Q5 32 3 23Q2 16 10 2Z'), '#ff9a28', 1.4, 0); x.fillStyle = '#fff2a0'; x.fill(P('M10 13Q14 21 13 25Q12 30 10 30Q8 30 7 25Q6 21 10 13Z')); }],
        riba: [one, 46, 24, x => { solid(x, P('M4 12Q18 0 34 11L43 4L41 12L43 20L34 13Q18 24 4 12Z'), '#8ab4d0', 1.7, 2); oval(x, 11, 10.6, 1.5, 1.5, INK, 0); curve(x, 'M17 7Q20 12 17 17M23 9q4 0 6 2', 1.2, 'rgba(20,40,80,0.6)'); }],
        krug: [one, 90, 26, x => { for (const r of [42, 26]) oval(x, 45, 13, r, r * 0.27, null, 2.2, 'rgba(255,255,255,0.85)'); }],
        list: [one, 20, 12, x => leaf(x, 3, 6, 15, 4.6, 0, '#e0c040', 1)],
        prah: [one, 8, 8, x => glow(x, 4, 4, 4, 'rgba(255,248,200,0.95)', 'rgba(255,248,200,0)')],
    };
    const wrap = (v, n) => ((v % n) + n) % n;
    const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

    function start(scene, room) {
        const objs = [], ticks = [];
        const pic = (key, x, y, depth, s = 1) => {
            const [names, w, h, draw] = PICS[key], tex = 'life/' + key;
            Brush.sheet(scene, tex, names, w, h, draw);
            const o = scene.add.image(x, y, tex, '0').setScale(s * PX).setDepth(depth);
            objs.push(o); return o;
        };
        const on = f => ticks.push(f);

        const it = {
            sun(x, y, s) { pic('sjaj', x, y, -1096, s * 2.2); const r = pic('zrake', x, y, -1095, s), d = pic('sunce', x, y, -1094, s); on(t => { r.setAngle(t * 5); d.setAngle(Math.sin(t * 0.6) * 4); }); },
            clouds(list, tint = 0xffffff) { list.forEach(([x, y, s, v], i) => { const o = pic('oblak', x, y, -1090 + i, s).setFrame(String(i % 3)).setTint(tint); on(t => { o.x = wrap(x + v * t + 120, VW + 240) - 120; }); }); },
            swallows(n, y) { for (let i = 0; i < n; i++) { const o = pic('lasta', 0, 0, -1080, 0.8 - i * 0.1), v = 46 + i * 13; on(t => { const u = wrap(v * t + i * 430, 2300) - 150; o.setPosition(u, y + i * 17 + Math.sin(t * 1.2 + i * 2) * 16).setFrame(String(Math.floor(t * 9 + i) % 4)).setVisible(u < VW + 40); }); } },
            smoke(x, y) { for (let i = 0; i < 6; i++) { const o = pic('dim', x, y, -995); on(t => { const q = wrap(t * 0.2 + i / 6, 1); o.setPosition(x + q * q * 40 + Math.sin(t + i * 2) * 4 * q, y - q * 84).setScale((0.3 + q * 1.05) * PX).setAlpha((1 - q) * 0.85); }); } },
            glints(y0, y1, n, tint = 0xffffff) { for (let i = 0; i < n; i++) { const o = pic('bljesak', 0, 0, -980).setTint(tint), T = 2.2 + hash(i) * 2.4; on(t => { const u = t / T + hash(i + 40), k = Math.floor(u), q = u - k, h = hash(k * 13 + i * 7), y = y0 + (y1 - y0) * h; o.setPosition(20 + (VW - 40) * hash(k * 5 + i * 31) + q * 16, y).setScale((0.45 + h * 0.75) * PX).setAlpha(Math.sin(q * Math.PI) * 0.9); }); } },
            flowers(list) { list.forEach(([x, y, s], i) => { const o = pic('cvijet', x, y, -900 + i, s).setOrigin(0.48, 0.98); on(t => o.setAngle(Math.sin(t * 1.1 + i * 0.9) * 3.4)); }); },
            washing(list) { list.forEach(([x, y, s, k], i) => { const o = pic('ves', x, y, -950, s).setFrame(String(k)).setOrigin(0.5, 0.03); on(t => o.setAngle(Math.sin(t * 1.7 + i * 0.8) * 5)); }); },
            // to and fro along the edge of the yard, stopping at both ends
            geese(list, y, x0, x1) { list.forEach((d, i) => { const o = pic('guska', x0, y, y, 0.9 - i * 0.1).setOrigin(0.4, 0.92), l = x1 - x0; on(t => { const u = wrap(t * 13 + d, l * 2 + 260), a = u < l ? u : u < l + 130 ? l : u < l * 2 + 130 ? l * 2 + 130 - u : 0, go = u < l || (u >= l + 130 && u < l * 2 + 130); o.setX(x0 + a).setFlipX(u >= l + 130 && u < l * 2 + 260).setFrame(go ? String(Math.floor(t * 5 + i) % 4) : '0'); }); }); },
            hens(list) { list.forEach(([x, y, key, left], i) => { const o = pic(key, x, y, y, 0.95).setOrigin(0.5, 0.9).setFlipX(!!left); on(t => { const u = wrap(t * 1.5 + i * 2.3, 6); o.setFrame(u < 2.4 ? String([0, 1, 2, 1, 2, 1][Math.floor(u * 2.5)]) : '0'); }); }); },
            butterflies(list) { list.forEach(([x, y], i) => { const o = pic('leptir', x, y, 600, 0.8); on(t => o.setPosition(x + Math.sin(t * 0.7 + i * 2) * 46 + Math.sin(t * 1.9 + i) * 12, y + Math.cos(t * 0.9 + i) * 18 + Math.sin(t * 2.7) * 6).setFrame(String(Math.floor(t * 10 + i) % 4))); }); },
            crow(x, y) { const o = pic('vrana', x, y, -900, 1).setOrigin(0.45, 0.88); on(t => { const u = wrap(t, 7); o.setFlipX(u > 4).setY(y - (u > 5 && u < 5.3 ? Math.sin((u - 5) / 0.3 * Math.PI) * 9 : 0)); }); },
            flames(list, s = 1) { list.forEach(([x, y], i) => { const g = pic('sjaj', x, y - 8, 2, 0.26 * s).setBlendMode('ADD'), f = pic('plamen', x, y + 2, 3, 0.62 * s).setOrigin(0.5, 1); on(t => { const w = Math.sin(t * 9 + i * 1.7) * 0.5 + Math.sin(t * 13.7 + i * 2.9) * 0.5; f.setScale((0.62 - w * 0.03) * s * PX, (0.64 + w * 0.09) * s * PX).setAngle(w * 4); g.setAlpha(0.6 + w * 0.12); }); }); },
            lamp(x, y, s) { const g = pic('sjaj', x, y, 700, s).setBlendMode('ADD'); on(t => g.setAlpha(0.42 + Math.sin(t * 2.1) * 0.03 + Math.sin(t * 7.3) * 0.02)); },
            // dust in a slanting beam of light
            dust(n, x0, y0, w, h) { for (let i = 0; i < n; i++) { const o = pic('prah', 0, 0, 690, 0.5 + hash(i) * 0.6); on(t => { const q = wrap(t * 0.05 + hash(i + 9), 1); o.setPosition(x0 + hash(i) * w - q * 50 + Math.sin(t * 0.8 + i) * 9, y0 + q * h).setAlpha(Math.sin(q * Math.PI) * 0.9); }); } },
            swimmers(y, list) { list.forEach(([x, s], i) => { const f = PICS.guska, o = pic('guska', x, y, -970, s).setCrop(0, 0, f[1] * K, 35 * K), w = pic('krug', x, y + 11 * s, -971, 0.55 * s).setAlpha(0.6); on(t => { const a = x + Math.sin(t * 0.09 + i * 0.25) * 90, left = Math.cos(t * 0.09 + i * 0.25) < 0; o.setPosition(a, y + Math.sin(t * 1.6 + i) * 1.2).setFlipX(left); w.setX(a + (left ? 5 : -5) * s); }); }); },
            fish(x, y, every) { const o = pic('riba', x, y, -969, 0.8), r = pic('krug', x, y, -968); on(t => { const k = Math.floor(t / every), u = t - k * every, a = x + (hash(k) - 0.5) * 220, q = u / 1.1; o.setVisible(u > 0.02 && q < 1).setPosition(a + q * 46, y - Math.sin(q * Math.PI) * 44).setAngle(-140 - q * 110).setFlipY(true); const p = u < 1.1 ? u / 1.4 : (u - 1.1) / 1.4; r.setVisible(p < 1).setPosition(u < 1.1 ? a : a + 46, y + 4).setScale((0.3 + p * 0.8) * PX).setAlpha(1 - p); }); },
            leaves(n, x0, x1, y0, y1) { for (let i = 0; i < n; i++) { const o = pic('list', 0, 0, 620, 0.8); on(t => { const q = wrap(t * 0.07 + i / n, 1); o.setPosition(x0 + hash(i + 3) * (x1 - x0) + q * 60 + Math.sin(t * 1.4 + i * 2) * 22, y0 + q * (y1 - y0)).setAngle(Math.sin(t * 1.8 + i) * 70).setAlpha(Math.min(1, (1 - q) * 5)); }); } },
        };

        const SKY = [[130, 78, 1, 5], [520, 54, 0.75, 3.4], [860, 96, 0.9, 4.4]];
        const ROOMS = {
            birtija() { it.lamp(512, 116, 2.4); it.dust(16, 700, 190, 260, 260); },
            selo() {
                it.sun(330, 82, 0.62); it.clouds(SKY); it.swallows(3, 120); it.smoke(949, 88); it.flowers([[262, 398, 0.98], [298, 400, 0.88], [716, 398, 0.8]]);
                it.geese([0, 46, 84], 408, 440, 600); it.butterflies([[480, 372]]); it.leaves(4, 540, 740, 200, 420);
            },
            kapelica() { it.flames([[424, 247], [600, 247]], 1.1); it.flames([0, 1, 2, 3, 4].map(i => [216 + i * 18, 327 - (i * 7) % 11])); it.dust(14, 90, 210, 220, 240); },
            dvoriste() { it.sun(560, 70, 0.56); it.clouds([[60, 60, 0.8, 4], [640, 44, 0.7, 5], [980, 74, 0.85, 3.4]]); it.swallows(2, 130); it.smoke(403, 36); it.washing([[558, 261, 0.62, 0], [593, 262, 0.62, 1]]); it.hens([[250, 446, 'kokos'], [306, 438, 'kokos2', 1], [900, 452, 'kokos']]); it.flowers([[994, 424, 0.72]]); it.butterflies([[60, 390]]); },
            polje() { it.sun(850, 86, 0.62); it.clouds([[90, 70, 0.95, 5], [420, 56, 0.7, 3.4], [700, 104, 0.7, 4.4]]); it.swallows(3, 100); it.crow(398, 190); it.butterflies([[170, 420], [560, 400], [240, 460]]); },
            obala() { it.sun(852, 84, 0.62); it.clouds([[110, 64, 1, 5], [470, 50, 0.7, 3.6], [720, 104, 0.7, 4.4]]); it.swallows(3, 140); it.glints(244, 392, 15); it.swimmers(296, [[430, 0.6], [472, 0.5], [504, 0.46]]); it.fish(420, 372, 9); it.butterflies([[560, 418]]); },
            ada() { it.sun(200, 142, 0.78); it.clouds([[430, 84, 0.85, 3], [820, 60, 1, 4]], 0xffb8a0); it.swallows(4, 100); it.glints(214, 350, 15, 0xfff0b0); it.fish(560, 336, 11); it.leaves(4, 330, 450, 250, 440); },
        };
        ROOMS[room]();
        const tick = t => { for (const f of ticks) f(t); };
        tick(0);
        return { objs, tick };
    }
    return { start };
})();
