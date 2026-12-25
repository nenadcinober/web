// Puts the painted creatures on the battlefield. Every pose is painted into a texture of its own, at
// the size it is shown at, when it is first needed or in the spare time of a frame before that.
const Troops = (() => {
    const { K } = Brush;
    // how far a picture reaches left, right, above and below the feet; the fallen lie on their back
    const reach = (L, name) => { const [l, r, t] = L.box; return name === 'fall' || name === 'dead' ? [l + 20, r + 2, t, 34] : [l, r, t, 14]; };
    const flies = cid => !!cdef(cid).fly;

    function frame(scene, cid, name) {
        const key = `tr_${cid}_${name}`;
        if (!scene.textures.exists(key)) {
            const L = Figures.LOOKS[cid], [l, r, t, b] = reach(L, name), c = document.createElement('canvas');
            c.width = Math.ceil((l + r) * L.s * K); c.height = Math.ceil((t + b) * L.s * K);
            const x = c.getContext('2d', { willReadFrequently: true }); x.lineCap = x.lineJoin = 'round';
            x.scale(L.s * K, L.s * K); x.translate(l, t);
            Figures.draw(x, cid, name);
            Light.relief(c, 3.4);
            Brush.register(scene, key, c);
        }
        return key;
    }
    // the head and shoulders, for the queue of turns
    function icon(scene, cid, w, h) {
        const key = `tr_${cid}_icon`;
        if (!scene.textures.exists(key)) {
            const L = Figures.LOOKS[cid], big = !!(L.beast || L.rides);
            const [a, b, k] = L.look ? L.look : L.rides ? [4, -66, 0.62] : L.beast ? [L.heads ? 24 : 20, L.box[2] > 80 ? -40 : -27, 0.62] : [3, -44, (big ? 0.7 : 0.86) / (L.headS ? 1.2 : 1)];
            Brush.image(scene, key, w, h, x => { x.translate(w / 2, h * 0.42); x.scale(k, k); x.translate(-a, -b); Figures.draw(x, cid, 'idle0'); }, 2.4);
        }
        return key;
    }
    function names(cid) {
        const L = Figures.LOOKS[cid], many = (n, k) => Array.from({ length: k }, (_, i) => n + i);
        return [...many('idle', Poses.IDLE_N), 'wind0', 'wind', 'sweep', 'hit', 'back', 'hurt', ...(L.shoots ? ['aim0', 'aim', 'loose', 'unloose'] : []),
            ...(cdef(cid).machine ? [] : flies(cid) ? many('fly', Poses.FLY_N) : many('walk', Poses.WALK_N)), 'fall', 'dead'];
    }
    // paints what is still missing for these creatures, a few milliseconds at a time
    function* painting(scene, cids) {
        const lists = cids.map(names);
        for (let i = 0; i < Math.max(...lists.map(l => l.length)); i++) for (let j = 0; j < cids.length; j++) if (lists[j][i]) { frame(scene, cids[j], lists[j][i]); yield; }
    }
    function drop(scene) { for (const k of scene.textures.getTextureKeys()) if (k.startsWith('tr_')) scene.textures.remove(k); }

    // One stack on the field. im stands with its feet at (im.x, im.y); lift raises it off the ground.
    class Actor {
        constructor(scene, cid, x, y, side) {
            const L = this.L = Figures.LOOKS[cid];
            this.scene = scene; this.cid = cid; this.home = side === 1; this.lift = 0; this.act = 0; this.mode = 'idle';
            this.beat = 105 + (side * 7 + y) % 5 * 8; this.from = (x * 7 + y * 13) % 900; // so that they don't all breathe together
            this.wide = (L.wide || (L.beast || L.rides ? 34 : L.build === 'ox' ? 21 : 18)) * L.s;
            this.tall = Math.min(96, (L.tall || (L.rides ? 84 : L.beast ? L.box[2] * 0.62 : 62)) * L.s);
            this.shade = scene.add.image(x, y, 'shade').setDepth(8);
            this.im = scene.add.image(x, y, frame(scene, cid, 'idle0')).setScale(1 / K).setFlipX(this.home);
            this.show('idle0'); this.cast = new Light.Cast(scene, this.im, 9);
        }
        show(name) {
            const { L, im } = this, [l, r, t, b] = reach(L, name);
            im.setTexture(frame(this.scene, this.cid, name)).setOrigin(l / (l + r), (t + this.lift / L.s) / (t + b));
        }
        update(now) {
            if (this.mode === 'idle') this.show('idle' + Math.floor((now + this.from) / this.beat) % Poses.IDLE_N);
            else if (this.mode === 'walk') this.show('walk' + Math.floor(now / 48) % Poses.WALK_N);
            else if (this.mode === 'fly') this.show('fly' + Math.floor(now / 62) % Poses.FLY_N);
            const k = 1 - Math.min(0.4, this.lift / 90);
            this.cast.follow(0, this.lift);
            this.shade.setPosition(this.im.x, this.im.y).setDisplaySize(this.wide * 2.5 * k, this.wide * 0.8 * k).setAlpha(this.mode === 'dead' ? 0.5 : k);
        }
        face(dx) { if (dx) this.im.setFlipX(dx < 0); }
        // Shows poses one after another; a later play() takes over from an earlier one. Resolves true
        // if it got to the end.
        async play(list, then = 'idle') {
            const act = ++this.act; this.mode = 'busy';
            for (const [name, ms] of list) {
                this.show(name);
                await this.scene.delay(ms * this.scene.pace());
                if (act !== this.act) return false;
            }
            if (then) this.rest(then);
            return true;
        }
        rest(mode = 'idle') { this.act++; this.mode = mode; if (mode === 'idle') this.im.setFlipX(this.home); if (mode === 'dead') this.show('dead'); }
        go(mode) { this.act++; this.mode = mode; }
    }

    // ---- things that fly through the air -------------------------------------------------------
    // w, h and draw make the picture; arch is how high it flies for its way, spin how it turns (without
    // it, it points where it goes), burst the light it ends in, and sfx its sound.
    const gleam = (c, light, burst) => ({ w: 56, h: 56, draw: x => Figures.orb(x, 28, 28, 7, c, light), spin: 6, burst });
    const thrown = (weapon, size, a, b, spin, arch) => ({ w: size, h: size, draw: x => { x.translate(size / 2, size / 2); x.scale(1.1, 1.1); x.translate(a, b); Figures.kit.WEAPONS[weapon](x, {}, {}); }, spin, arch });
    const SHOTS = {
        arrow: { w: 44, h: 12, arch: 0.09, draw: x => { x.translate(22, 6); Brush.line(x, [[-18, 0], [15, 0]], 2.6, Brush.INK); Brush.line(x, [[-18, 0], [15, 0]], 1.4, '#f0d8a0'); Brush.solid(x, Brush.P('M13 -3L21 0L13 3Z'), '#dbe6f2', 1, 0.8); for (const r of [-0.5, 0.5]) Brush.leaf(x, -17, 0, 9, 2.4, r, '#e8412e', 0.7); } },
        bolt: { w: 34, h: 12, arch: 0.09, draw: x => { x.translate(17, 6); Brush.line(x, [[-13, 0], [10, 0]], 3.4, Brush.INK); Brush.line(x, [[-13, 0], [10, 0]], 1.9, '#c0763a'); Brush.solid(x, Brush.P('M8 -3.4L16 0L8 3.4Z'), '#dbe6f2', 1, 0.8); for (const r of [-0.45, 0.45]) Brush.leaf(x, -13, 0, 8, 2.2, r, '#fff6e4', 0.7); } },
        light: gleam('#ffe878', 'rgba(255,226,110,0.8)', 0xffe878),
        magic: gleam('#e2c4ff', 'rgba(190,120,255,0.8)', 0xc890ff),
        ice: gleam('#dcffff', 'rgba(110,230,255,0.8)', 0x90f0ff),
        death: gleam('#c8ffa0', 'rgba(110,240,90,0.8)', 0x90ff60),
        ball: gleam('#bdf0ff', 'rgba(90,190,255,0.8)', 0x80d0ff),
        fire: { w: 64, h: 64, arch: 0.14, burst: 0xff8020, sfx: 'fire', draw: x => { x.translate(32, 32); x.rotate(-Math.PI / 2); Figures.flame(x, 0, 8, 11, 1); } },
        lightning: { w: 84, h: 56, burst: 0xb0e0ff, draw: x => { x.translate(28, 28); Figures.kit.WEAPONS.lightning(x, {}, {}); } },
        axe: thrown('axe', 56, -10, 0, 14, 0.16),
        rock: thrown('rock', 32, -3, 5, 5, 0.26),
        stone: thrown('stone', 14, -2, 2, 9, 0.16),
    };
    function shot(scene, kind) { const key = 'tr_shot_' + kind; if (!scene.textures.exists(key)) Brush.image(scene, key, SHOTS[kind].w, SHOTS[kind].h, SHOTS[kind].draw); return key; }

    // pictures every battle needs
    function ready(scene) {
        if (scene.textures.exists('shade')) return;
        Brush.image(scene, 'shade', 64, 64, x => Brush.glow(x, 32, 32, 32, 'rgba(24,34,40,0.55)', 'rgba(24,34,40,0)'));
        Brush.image(scene, 'blow', 60, 60, x => { Brush.paint(x, Brush.starPath(30, 30, 26, 9, 0.44), '#e8641c', 1.6); Brush.paint(x, Brush.starPath(30, 30, 18, 9, 0.46, 0.3), '#ffe26a', 0); Brush.oval(x, 30, 30, 6, 6, '#fffbe8', 0); });
    }
    return { frame, icon, painting, drop, Actor, SHOTS, shot, ready };
})();
