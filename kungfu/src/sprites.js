// Turns the painted figures and things into textures. A figure is painted one picture at a time, the first
// time it is needed; what a fight is sure to need is painted while the card before it is up.
const Sprites = (() => {
    const { TAU, grad, glow, paint, line, starPath, blobs, clipBlobs } = Brush;
    // room round each joint for what is painted there: hats, sashes and shoulders, skirts, a shield, fists, shoes
    const ROOM = { HD: 21, N: 15, H: 17, BK: 10, FK: 10, BF: 9, FF: 9, BE: 8, FE: 8, BH: 13, FH: 9 };
    const { X, Y } = Poses;                 // where the middle and the soles of a figure are in a pose
    const baked = {};                       // key -> where its origin is, for every picture painted so far

    // Picture sizes are in arena units.
    const tex = (scene, key, w, h, fn) => { Brush.image(scene, key, w * PX, h * PX, x => { x.scale(PX, PX); fn(x); }); };

    function still(scene, who, name, size) {
        const key = `${who}/${name}@${size}`;
        if (baked[key]) return baked[key];
        const p = Poses.get(name), spots = Poses.JOINTS.map(j => [...p[j], ROOM[j]]), r = Figures.reach(who), l = Math.hypot(p.FH[0] - p.FE[0], p.FH[1] - p.FE[1]) || 1;
        // a tool reaches out along the forearm and a little behind the fist; at rest a chain hangs down from it
        if (r) for (const k of [r, -20]) spots.push([p.FH[0] + (p.FH[0] - p.FE[0]) / l * k, p.FH[1] + (p.FH[1] - p.FE[1]) / l * k, 8]);
        if (r) spots.push([p.FH[0], p.FH[1] + 20, 9]);
        const x0 = Math.min(...spots.map(q => q[0] - q[2])), y0 = Math.min(...spots.map(q => q[1] - q[2]));
        const w = Math.max(...spots.map(q => q[0] + q[2])) - x0, h = Math.max(Y + 4, ...spots.map(q => q[1] + q[2])) - y0;
        tex(scene, key, w * size, h * size, x => { x.scale(size, size); x.translate(-x0, -y0); Figures.draw(x, who, p); });
        return (baked[key] = { key, ox: (X - x0) / w, oy: (Y - y0) / h });
    }
    // Shows a picture on a sprite; its origin is the spot on the ground between the feet.
    function show(sprite, name) {
        const b = still(sprite.scene, sprite.who, name, sprite.size);
        if (sprite.shown !== b.key) { sprite.shown = b.key; sprite.setTexture(b.key).setOrigin(b.ox, b.oy); }
        return sprite;
    }
    // somebody standing at x, y on the screen, facing right (1) or left (-1)
    function person(scene, x, y, who, name = 'idle:0', size = 1, face = 1) {
        const s = scene.add.sprite(x, y, 'mrlja').setScale(1 / K).setFlipX(face < 0);
        s.who = who; s.size = size;
        return show(s, name);
    }
    // the same with a shadow; whoever is in a cycle, breathing or rejoicing, goes on `scene.crowd` to be kept moving
    function standing(scene, x, y, who, { act = 'idle', size = 1, face = 1, depth = 0 } = {}) {
        scene.add.image(x, y + 2, 'mrlja').setScale(size * 1.05 / K).setDepth(depth);
        const s = person(scene, x, y, who, Poses.CYCLES[act] ? act + ':0' : act, size, face).setDepth(depth);
        if (Poses.CYCLES[act]) scene.crowd.push(t => show(s, Poses.cycle(act, t + x * 7)));
        return s;
    }
    // Lets go of everybody who isn't on the list, or they would pile up over a long session.
    function cast(scene, list) { for (const key in baked) if (!list.includes(key.split('/')[0])) { scene.textures.remove(key); delete baked[key]; } }

    // Paints the pictures of a coming fight, one a frame: most of the work is done after the drawing calls
    // return, so a time limit would let far too many through.
    class Painter {
        constructor(scene, D) {
            this.scene = scene;
            this.jobs = [...Motion.wanted(PLAYER_MOVES, true).map(n => ['dudek', n, 1]), ...(D.minions ? Motion.wanted(['minijump'], false).map(n => [D.id, n, MINI]) : Motion.wanted(D.ai.moves.map(m => m[0]), false).map(n => [D.id, n, D.look.size || 1]))];
        }
        work() { if (this.jobs.length) still(this.scene, ...this.jobs.shift()); }
    }

    // ---- things ------------------------------------------------------------------------------------
    function build(scene) {
        const t = (key, w, h, fn) => tex(scene, key, w, h, fn);
        t('mrlja', 34, 9, x => { x.scale(1, 0.265); glow(x, 17, 17, 17, 'rgba(36,14,40,0.8)', 'rgba(36,14,40,0)'); glow(x, 17, 17, 11, 'rgba(36,14,40,0.5)', 'rgba(36,14,40,0)'); });
        t('baceno-srce', 14, 14, x => Things.srce(x, 7, 7, 5.4));
        t('baceno-peruska', 26, 26, x => { x.translate(13, 13); Things.peruska(x, 11); });
        // a blow: a painted star, bursting in three steps
        const S = 34, c = S / 2;
        Brush.sheet(scene, 'udarac', 3, S * PX, S * PX, (x, f) => {
            x.scale(PX, PX); const r = [8, 13, 15][f];
            glow(x, c, c, c - 0.5, ['rgba(255,246,190,0.9)', 'rgba(255,206,80,0.7)', 'rgba(255,140,50,0.35)'][f], 'rgba(255,140,40,0)');
            if (f < 2) { paint(x, starPath(c, c, r, 9, 0.5, f * 0.2), f ? '#ff8a24' : '#ffc83a', 0.9); paint(x, starPath(c, c, r * 0.64, 9, 0.5, f * 0.2), f ? '#ffe04a' : '#fffdf0', 0); }
            if (f) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, q = r * (f === 2 ? 0.72 : 0.98); line(x, [[c + Math.cos(a) * q, c + Math.sin(a) * q], [c + Math.cos(a) * (q + 2.6), c + Math.sin(a) * (q + 2.6)]], 1.1, f === 2 ? '#ffd060' : '#fff6c0'); }
        });
        // a blow that got no further than wood
        t('obrana', 24, 24, x => { glow(x, 12, 12, 11.6, 'rgba(230,240,255,0.8)', 'rgba(200,220,255,0)'); paint(x, starPath(12, 12, 10, 6, 0.36), '#c4d4ec', 0.8); paint(x, starPath(12, 12, 6, 6, 0.36), '#ffffff', 0); });
        t('prasina', 18, 12, x => {
            const b = [[5, 8, 3.4], [9.4, 6, 4.2], [13.4, 8, 3.2]]; blobs(x, b, '#ffffff', 0.5, 'rgba(120,90,70,0.6)');
            x.save(); clipBlobs(x, b); x.fillStyle = grad(x, 0, 3, 0, 12, 'rgba(255,255,255,0.6)', 'rgba(170,130,110,0.6)'); x.fillRect(0, 0, 18, 12); x.restore();
        });
    }

    return { person, standing, show, cast, build, Painter };
})();
