// Turns the painted figures and things into textures. Fighters are painted one picture at a time,
// the first time a pose is needed, so only the poses that are really seen take up memory.
const Sprites = (() => {
    const { INK, TAU, grad, glow, P, ovalPath, boxPath, polyPath, paint, solid, oval, line, curve, starPath, leaf, flower, blobs, clipBlobs, rng } = Brush;

    // A picture w x h world units big, painted in units.
    const addTex = (scene, key, w, h, fn) => Brush.image(scene, key, w * PX, h * PX, x => { x.scale(PX, PX); fn(x); });

    // ---- fighters --------------------------------------------------------------------------------
    const MARGIN = 15;                      // room round the joints for hats, fists, skirts and capes
    const GROUND = 62;                      // y of the soles in a pose; the middle of a figure is at x = 24
    const baked = {};                       // key -> { ox, oy } of every picture painted so far
    function still(scene, who, name, zoom = 1) {
        const key = who + '/' + name + (zoom > 1 ? '@' + zoom : '');
        if (baked[key] && scene.textures.exists(key)) return baked[key];
        const p = Poses.get(name), s = (CHARS[who].scale || 1) * zoom, m = MARGIN + (CHARS[who].heavy ? 5 : 0);
        const xs = Poses.JOINTS.map(j => p[j][0]), ys = Poses.JOINTS.map(j => p[j][1]);
        const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m - 2, x1 = Math.max(...xs) + m, y1 = Math.max(...ys, GROUND) + 5;
        addTex(scene, key, (x1 - x0) * s, (y1 - y0) * s, x => {
            x.scale(s, s); x.translate(-x0, -y0);
            Figures.draw(x, who, p);
        });
        return (baked[key] = { key, ox: (24 - x0) / (x1 - x0), oy: (GROUND - y0) / (y1 - y0) });
    }
    // Shows a picture on a sprite; its origin is the spot on the ground between the feet.
    function show(sprite, name) {
        const b = still(sprite.scene, sprite.who, name, sprite.zoom);
        if (sprite.shown !== b.key) { sprite.shown = b.key; sprite.setTexture(b.key).setOrigin(b.ox, b.oy); }
        return sprite;
    }
    // zoom paints somebody larger, for the screens where they stand close to the viewer
    function person(scene, x, y, who, name = 'idle:0', zoom = 1) {
        const s = scene.add.sprite(x, y, 'blob').setScale(1 / RES);
        s.who = who; s.zoom = zoom;
        return show(s, name);
    }
    // where the front hand is, from the middle of the feet, and the angle of a weapon held in it
    function hand(who, name) {
        const p = Poses.get(name), s = CHARS[who].scale || 1;
        return { x: (p.FH[0] - 24) * s, y: (GROUND - p.FH[1]) * s, a: p.wa };
    }
    // Lets go of everybody who isn't on the list, and of the in-betweens and enlargements of those who
    // are (they would pile up over a long session), and paints the common poses.
    function cast(scene, list) {
        for (const key in baked) if (!list.includes(key.split('/')[0]) || /[~@]/.test(key)) { scene.textures.remove(key); delete baked[key]; }
        for (const who of list) for (const c of ['walk', 'idle']) for (let i = 0; i < Poses.CYCLES[c][0]; i++) still(scene, who, c + ':' + i);
    }

    // ---- things ------------------------------------------------------------------------------------
    function buildProps(scene) {
        const tex = (key, w, h, fn) => addTex(scene, key, w, h, fn);
        tex('blob', 30, 9, x => { x.scale(1, 0.3); glow(x, 15, 15, 15, 'rgba(36,14,40,0.75)', 'rgba(36,14,40,0)'); glow(x, 15, 15, 10, 'rgba(36,14,40,0.5)', 'rgba(36,14,40,0)'); });
        // a stake pulled out of a fence
        tex('bat', 26, 8, x => {
            solid(x, P('M1.4 2.8L10 2.4Q17 1 23.4 1.2L24.8 4L23.2 6.6Q17 6.6 10 5.4L1.4 5.2Q0.8 4 1.4 2.8Z'), grad(x, 0, 1, 0, 7, '#e8b070', '#b87c40', '#8a5428'), 0.8, 0.8);
            curve(x, 'M8 3.6Q15 2.6 22 3M9 4.8Q16 5 21 5', 0.4, 'rgba(90,46,18,0.6)');
            oval(x, 17, 3.9, 1.1, 0.7, null, 0.4, 'rgba(90,46,18,0.8)');
            solid(x, boxPath(1.6, 2.6, 5.4, 2.8, 0.8), '#d62a22', 0.5, 0.4); for (const a of [3, 4.6]) line(x, [[a, 2.8], [a + 0.7, 5.2]], 0.4, '#ffe9a0');
        });
        tex('knife', 16, 7, x => {
            solid(x, P('M5.8 1.6L12.6 1.6Q14.8 2.4 15.2 4.2Q11 5.4 5.8 5Z'), grad(x, 0, 1.5, 0, 5, '#ffffff', '#cfdbe8', '#8494ac'), 0.7, 0.5);
            line(x, [[7, 2.6], [12.4, 2.6]], 0.45, 'rgba(255,255,255,0.9)');
            solid(x, boxPath(0.8, 2, 4.8, 2.8, 1), '#8a4a26', 0.7, 0.5); for (const a of [2, 4]) oval(x, a, 3.4, 0.4, 0.4, '#ffe9a0', 0);
        });
        tex('whip', 62, 8, x => {
            let d = 'M5 4'; for (let i = 5; i <= 60; i += 1) d += `L${i} ${4 + Math.sin(i / 6) * 1.8 * (i / 60)}`;
            curve(x, d, 1.9, INK); curve(x, d, 1, '#c8642c');
            for (let i = 8; i < 58; i += 3) oval(x, i, 4 + Math.sin(i / 6) * 1.8 * (i / 60), 0.4, 0.4, '#ffd890', 0);
            solid(x, boxPath(0.6, 2.6, 5.6, 2.8, 1.2), '#5a2a7a', 0.7, 0.5);
        });
        tex('drum', 24, 26, x => {
            // a wine barrel, painted on the head like everything else in the house
            const b = P('M3 3.4Q12 1 21 3.4Q24 13 21 23Q12 25.4 3 23Q0 13 3 3.4Z');
            solid(x, b, grad(x, 0, 0, 24, 0, '#d89850', '#b87436', '#8a5024'), 0.9, 1.6);
            x.save(); x.clip(b);
            for (const a of [5, 8.4, 12, 15.6, 19]) curve(x, `M${a} 1Q${a + (a - 12) * 0.28} 13 ${a} 25`, 0.5, 'rgba(70,34,12,0.65)');
            for (const q of [5.4, 9, 17.6, 21.2]) { curve(x, `M0 ${q}Q12 ${q + 1.6} 24 ${q}`, 2.1, INK); curve(x, `M0 ${q}Q12 ${q + 1.6} 24 ${q}`, 1.2, '#8a92a4'); }
            x.restore(); paint(x, b, null, 0.9);
            for (const [a, r] of [[8.6, 2.6], [15.4, -2.6 + Math.PI]]) leaf(x, 12 + (a - 12) * 0.3, 14.4, 4.6, 1.4, r, '#6cb84c', 0.4);
            for (const [a, q] of [[-1.5, 0], [1.5, 0], [0, 0], [-0.8, 1.5], [0.8, 1.5], [0, 3]]) solid(x, ovalPath(12 + a, 12.4 + q, 0.95, 0.95), '#8a3a9a', 0.4, 0.3);
        });
        tex('crate', 28, 22, x => {
            const R = rng(9), b = boxPath(1.6, 3, 24.8, 18, 3);
            for (let i = 0; i < 40; i++) { const a = 3 + R() * 22, up = R() < 0.6; line(x, [[a, up ? 4 : 20], [a + R() * 3 - 1.5, up ? 0.8 + R() * 2 : 21.6]], 0.5, i % 2 ? '#c89430' : '#f6dc84'); }
            solid(x, b, grad(x, 0, 3, 0, 21, '#ffe38a', '#ecbc48', '#b98228'), 0.9, 1.6);
            x.save(); x.clip(b);
            for (let i = 0; i < 90; i++) { const a = R() * 26, q = 3 + R() * 18; line(x, [[a, q], [a + 1.5 + R() * 3, q + R() * 1.2 - 0.6]], 0.4, ['#a8741e', '#fff0b4', '#d49c34'][i % 3]); }
            x.restore(); paint(x, b, null, 0.9);
            for (const a of [8.4, 19]) { line(x, [[a, 3], [a, 21]], 1.9, INK); line(x, [[a, 3.2], [a, 20.8]], 1.1, '#d62a22'); }
        });
        // food: a ring of Podravina sausage on a painted plate, and an apple
        tex('kobasica', 20, 11, x => {
            solid(x, ovalPath(10, 7.4, 9.2, 3), '#fdf8ec', 0.7, 0.6); oval(x, 10, 7, 6.8, 1.9, null, 0.5, '#2f62b8');
            for (const [w, c] of [[4.2, INK], [2.8, '#b8402a']]) { x.beginPath(); x.ellipse(10, 5.2, 6, 2.9, 0, 0, TAU); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
            x.beginPath(); x.ellipse(10, 4.6, 6.1, 2.9, 0, Math.PI * 1.08, Math.PI * 1.7); x.lineWidth = 0.7; x.strokeStyle = 'rgba(255,220,180,0.9)'; x.stroke();
            for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; oval(x, 10 + Math.cos(a) * 6, 5.3 + Math.sin(a) * 2.9, 0.32, 0.32, '#ffd8a0', 0); }
            line(x, [[15.6, 4], [17.6, 1.8]], 0.7, '#fff0c8'); leaf(x, 5, 7.6, 3.4, 1.1, 0.4, '#6cb84c', 0.4);
        });
        tex('jabuka', 11, 11, x => {
            solid(x, P('M5.4 3.6Q1 1.4 0.9 5.8Q1.2 10 4.2 10.1Q5.4 9.5 6.6 10.1Q9.8 10 10 5.8Q9.8 1.4 5.4 3.6Z'), '#e8322a', 0.7, 0.9, 0.24, 0.35);
            line(x, [[5.4, 3.8], [5.9, 1.2]], 0.8, '#6a3a18'); leaf(x, 5.8, 2.2, 3.8, 1.2, -0.35, '#6cb84c', 0.45); oval(x, 3, 5, 0.8, 1.1, 'rgba(255,255,255,0.7)', 0);
        });
        // a rakija bottle lying down, so that it can spin in flight
        tex('bottle', 16, 7, x => {
            solid(x, P('M1.6 1L8 1Q9.8 1.2 10.8 2.4L13.4 2.4L13.4 4.6L10.8 4.6Q9.8 5.8 8 6L1.6 6Q0.8 3.5 1.6 1Z'), '#58b070', 0.7, 0.8, 0.26, 0.4);
            solid(x, boxPath(2.8, 1.8, 4, 3.4, 0.5), '#fff6dc', 0.45, 0.3); oval(x, 4.8, 3.5, 1, 1, '#8a3a9a', 0.3);
            solid(x, boxPath(13.2, 2.5, 1.9, 2, 0.4), '#c89050', 0.5, 0.3);
        });
        // a blow: a painted star, bursting in three steps
        const S = 34;
        Brush.sheet(scene, 'spark', 3, S * PX, S * PX, (x, f) => {
            x.scale(PX, PX);
            const c = S / 2, m = S / 2, r = [8, 13, 15][f];
            glow(x, c, m, S / 2 - 0.5, ['rgba(255,246,190,0.9)', 'rgba(255,206,80,0.7)', 'rgba(255,140,50,0.35)'][f], 'rgba(255,140,40,0)');
            if (f < 2) { paint(x, starPath(c, m, r, 9, 0.5, f * 0.2), f ? '#ff8a24' : '#ffc83a', 0.9); paint(x, starPath(c, m, r * 0.64, 9, 0.5, f * 0.2), f ? '#ffe04a' : '#fffdf0', 0); }
            if (f) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, q = r * (f === 2 ? 0.72 : 0.98); line(x, [[c + Math.cos(a) * q, m + Math.sin(a) * q], [c + Math.cos(a) * (q + 2.6), m + Math.sin(a) * (q + 2.6)]], 1.1, f === 2 ? '#ffd060' : '#fff6c0'); }
        });
        tex('dust', 18, 12, x => {
            blobs(x, [[5, 8, 3.4], [9.4, 6, 4.2], [13.4, 8, 3.2]], '#f2e4c8', 0.5, 'rgba(120,90,70,0.6)');
            x.save(); clipBlobs(x, [[5, 8, 3.4], [9.4, 6, 4.2], [13.4, 8, 3.2]]); x.fillStyle = grad(x, 0, 3, 0, 12, 'rgba(255,255,255,0.6)', 'rgba(170,130,110,0.6)'); x.fillRect(0, 0, 18, 12); x.restore();
        });
        // bits that fly when something breaks
        tex('iver', 8, 4, x => solid(x, P('M0.6 2L5 0.8L7.4 2.2L3 3.4Z'), '#d89850', 0.5, 0.4));
        tex('staklo', 5, 5, x => solid(x, P('M0.8 3.8L2.6 0.8L4.4 3Z'), '#8ae0a0', 0.45, 0.4));
        tex('car', 74, 42, car);
    }

    // a Fićo on the way to the fair, with half the village inside
    function car(x) {
        const y = 37, body = P(`M3 ${y - 6}Q1.6 ${y - 17} 12 ${y - 18.6}Q18 ${y - 34} 36 ${y - 34}Q54 ${y - 34} 59 ${y - 19}Q71 ${y - 18} 71.4 ${y - 6}Q71 ${y - 3.6} 66 ${y - 3.6}L8 ${y - 3.6}Q3.4 ${y - 3.6} 3 ${y - 6}Z`);
        solid(x, body, '#e8503a', 1, 2, 0.26, 0.34);
        for (const [d, who] of [[`M17.4 ${y - 19}Q21 ${y - 30.6} 34 ${y - 31}L34 ${y - 19}Z`, 0], [`M37 ${y - 19}L37 ${y - 31}Q51 ${y - 30.6} 55 ${y - 19}Z`, 1]]) {
            const w = P(d); paint(x, w, grad(x, 0, y - 31, 0, y - 19, '#dff4fc', '#8ac8ea'), 0.9);
            x.save(); x.clip(w);
            const c = who ? 45 : 27;
            solid(x, ovalPath(c, y - 23, 3.6, 4), '#f6bd90', 0.6, 0.7); solid(x, ovalPath(c - (who ? 0 : 3.8), y - 22, 1.2, 1), '#ee9a74', 0.4, 0.3);
            if (who) solid(x, P(`M${c - 4.4} ${y - 23}Q${c - 4} ${y - 29} ${c + 0.4} ${y - 28.6}Q${c + 5} ${y - 28} ${c + 4.6} ${y - 19}L${c + 1.6} ${y - 24}Z`), '#2f62b8', 0.5, 0.5);
            else { solid(x, P(`M${c - 5.6} ${y - 25.6}L${c + 5} ${y - 25.6}L${c + 3} ${y - 29}L${c - 3} ${y - 29}Z`), '#2a2430', 0.5, 0.5); curve(x, `M${c - 5} ${y - 20.6}q2 -1.4 4 0`, 1, '#5a3a22'); }
            oval(x, c - 1.4, y - 23.6, 0.5, 0.6, INK, 0);
            x.fillStyle = 'rgba(255,255,255,0.35)'; x.fill(polyPath([[c - 9, y - 19], [c - 3, y - 32], [c, y - 32], [c - 6, y - 19]]));
            x.restore(); paint(x, w, null, 0.9);
        }
        curve(x, `M35.6 ${y - 19}L35.6 ${y - 5}M12 ${y - 18.6}Q35 ${y - 16} 60 ${y - 19}`, 0.6, 'rgba(80,16,10,0.7)');
        flower(x, 46, y - 11, 3.4, '#fff6e4'); flower(x, 26, y - 11, 2.6, '#f6c42c', '#e63a30');
        solid(x, boxPath(0.6, y - 7.4, 72.6, 3.2, 1.4), '#e8ecf4', 0.7, 0.6);
        solid(x, ovalPath(6.4, y - 13, 3, 3.2), '#fff4b0', 0.8, 0.7);
        for (const a of [16, 57]) { solid(x, ovalPath(a, y - 3.4, 6.6, 6.6), '#2c2830', 1, 1); solid(x, ovalPath(a, y - 3.4, 3.4, 3.4), '#e8ecf4', 0.7, 0.6); oval(x, a, y - 3.4, 1.1, 1.1, '#e8503a', 0.4); }
        // a trunk on the roof
        solid(x, boxPath(27, y - 40, 19, 6.4, 1), '#5a94e0', 0.8, 0.8); for (const a of [31, 41]) line(x, [[a, y - 40], [a, y - 33.8]], 0.9, '#f0b830');
    }

    return { show, person, hand, cast, buildProps, addTex };
})();
