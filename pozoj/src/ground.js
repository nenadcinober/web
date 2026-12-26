// The ground, painted in square chunks as the camera comes near them, straight from the map. Every
// tile brings its own random numbers, so a chunk always comes out the same and neighbours fit.
const Ground = (() => {
    const { INK, TAU, pick: choose, grad, P, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower, limb } = Brush;
    const CELLS = 8, SIZE = CELLS * TILE, T = TILE;
    const GREENS = ['#5fa548', '#579c44', '#69b04e', '#529440'], WOODS = ['#24562c', '#2c6634', '#357a3a', '#1f4c2a'];

    function chunk(x, M, cx, cy) {
        const ox = cx * CELLS, oy = cy * CELLS, D = M.data;
        const at = (i, j) => D[clamp(j, 0, M.h - 1)][clamp(i, 0, M.w - 1)];
        const R4 = (i, j, k) => Brush.rng((i + 40) * 7919 + (j + 40) * 104729 + k * 1299709);
        // every tile of the chunk and m more around it, row by row
        const each = (m, k, f) => { for (let j = oy - m; j < oy + CELLS + m; j++) for (let i = ox - m; i < ox + CELLS + m; i++) f(at(i, j), i * T, j * T, R4(i, j, k), i, j); };
        // all tiles of some kind as one soft-edged patch, grown by g
        const patch = (is, g, c, k = 1) => {
            const p = new Path2D(); let any = false;
            each(2, k, (t, a, b, R, i, j) => {
                const u = a + 16 + (R() - 0.5) * 7, v = b + 16 + (R() - 0.5) * 7, r = 21 + R() * 3 + g; if (!is(t) || r <= 0) return;
                any = true; p.moveTo(u + r, v); p.arc(u, v, r, 0, TAU);
                // bridge the gaps to the neighbours of the same kind
                const h = 16 + Math.min(0, g), e = is(at(i + 1, j)), s = is(at(i, j + 1));
                if (e) p.rect(a + 16, b + 16 - h, T, h * 2); if (s) p.rect(a + 16 - h, b + 16, h * 2, T); if (e && s && is(at(i + 1, j + 1))) p.rect(a + 16, b + 16, T, T);
            });
            if (any) { x.fillStyle = c; x.fill(p); }
            return any;
        };
        const tuft = (a, b, h, c) => { for (const s of [-1, 0, 1]) line(x, [[a, b], [a + s * 3.2, b - h]], 1.4, c); };
        if (M.dark) { under(x, each, patch, at); return; }

        x.fillStyle = GREENS[0]; x.fillRect(ox * T, oy * T, SIZE, SIZE);
        each(1, 0, (t, a, b, R) => { for (let k = 0; k < 2; k++) oval(x, a + R() * T, b + R() * T, 18 + R() * 16, 10 + R() * 9, choose(R, GREENS), 0); });
        patch(t => t === TL.SAND, 3, 'rgba(120,110,50,0.35)'); patch(t => t === TL.SAND, 0, '#eccf8c');
        each(1, 2, (t, a, b, R) => { if (t === TL.SAND) { oval(x, a + R() * T, b + R() * T, 12 + R() * 14, 6 + R() * 6, R() < 0.5 ? 'rgba(255,238,180,0.5)' : 'rgba(206,164,92,0.3)', 0); if (R() < 0.4) curve(x, `M${a + R() * 16} ${b + R() * T}q8 -5 16 0t14 -1`, 1.3, 'rgba(176,130,62,0.5)'); } });
        patch(t => t === TL.STONE, 0, '#a9ab8a');
        each(1, 3, (t, a, b, R) => { if (t !== TL.STONE) return; oval(x, a + R() * T, b + R() * T, 16, 9, R() < 0.5 ? 'rgba(200,204,170,0.5)' : 'rgba(96,136,74,0.5)', 0); if (R() < 0.35) solid(x, ovalPath(a + R() * T, b + R() * T, 5 + R() * 6, 3.4 + R() * 4, R()), choose(R, ['#cfcbbb', '#b8b4a8', '#dcd8c4']), 1.1, 1.6); });
        patch(t => t === TL.DIRT || t === TL.BRIDGE, 1, 'rgba(70,60,26,0.4)'); patch(t => t === TL.DIRT || t === TL.BRIDGE, -2, '#b58a52'); patch(t => t === TL.DIRT, -8, '#cda468');
        each(1, 4, (t, a, b, R) => {
            if (t !== TL.DIRT) return;
            for (let k = 0; k < 2; k++) if (R() < 0.5) solid(x, ovalPath(a + R() * T, b + R() * T, 2 + R() * 2.6, 1.6 + R() * 1.8), choose(R, ['#d8c6a8', '#b8a490', '#e8d8b8']), 0.9, 0.9);
            if (R() < 0.3) curve(x, `M${a + R() * 10} ${b + R() * T}q10 3 20 0`, 1.4, 'rgba(110,74,34,0.4)');
        });
        // what grows in the grass
        each(1, 5, (t, a, b, R) => {
            if (t !== TL.GRASS && t !== TL.MEADOW) return;
            for (let k = 0; k < (t === TL.MEADOW ? 4 : 2); k++) {
                const u = a + R() * T, v = b + R() * T, r = R();
                if (r < (t === TL.MEADOW ? 0.5 : 0.85)) tuft(u, v, 5 + R() * 4, choose(R, ['#7cc458', '#8ed068', '#3f7e3c']));
                else if (r > (t === TL.MEADOW ? 0.72 : 0.96)) { line(x, [[u, v + 5], [u, v]], 1.2, '#3f7e3c'); flower(x, u, v, 2.8 + R() * 1.5, choose(R, ['#fff6e4', '#f6d23c', '#e8483a', '#b87ae0', '#f59ab0', '#5a8ae8']), '#f0a020'); }
            }
        });
        // cobbles
        if (patch(t => t === TL.COBBLE, 1, '#6e6266')) each(1, 6, (t, a, b, R) => { if (t === TL.COBBLE) for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) solid(x, ovalPath(a + 5.4 + p * 10.7 + (q % 2) * 4 - 2, b + 5.4 + q * 10.7, 5.2 + R() * 0.8, 4.6 + R() * 0.8, R() * 3), choose(R, ['#b8a8a0', '#a8989a', '#c8b8a8', '#b0a0a8']), 1, 1.4, 0.26, 0.3); });
        // wheat, ear by ear, the rows behind first
        if (patch(t => t === TL.WHEAT, -2, '#c8962e')) each(1, 7, (t, a, b, R) => {
            if (t === TL.WHEAT) for (let q = 0; q < 3; q++) for (let p = 0; p < 5; p++) {
                const u = a + p * 6.6 + R() * 5, v = b + 8 + q * 11 + R() * 4, s = (R() - 0.5) * 5;
                line(x, [[u, v + 4], [u + s, v - 9]], 1.3, '#a8741e'); oval(x, u + s, v - 11, 1.9, 4, choose(R, ['#ffe07a', '#f6c848', '#e8b038']), 0.7, 'rgba(110,66,14,0.8)', s * 0.06);
                if (R() < 0.02) flower(x, u, v - 8, 3.4, R() < 0.6 ? '#e63a30' : '#5a8ae8', '#2a1a14');
            }
        });
        // the river
        const wet = t => t === TL.WATER || t === TL.BRIDGE;
        patch(wet, 2, '#c8a662'); patch(wet, -1, INK); patch(wet, -3, '#2f78b4'); patch(wet, -9, '#3f94cc');
        each(1, 8, (t, a, b, R) => { if (!wet(t)) return; for (let k = 0; k < 2; k++) { const u = a + R() * T, v = b + R() * T; curve(x, `M${u - 8} ${v}q4 -4 8 0t8 0`, 1.6, R() < 0.5 ? 'rgba(210,240,255,0.7)' : 'rgba(20,60,120,0.4)'); } });
        // bridges run north to south over the Drava
        each(1, 9, (t, a, b, R) => {
            if (t !== TL.BRIDGE) return;
            for (let q = 0; q < 4; q++) solid(x, boxPath(a - 1, b + q * 8, 34, 7.4, 1.5), choose(R, ['#b8803e', '#c48c48', '#a8733a']), 1.1, 1.3);
            for (const s of [0, 1]) if (at(a / T + (s ? 1 : -1), b / T) === TL.WATER) { limb(x, [[a + s * T, b - 10], [a + s * T, b + T - 10]], [4, 4], '#8a5a34', 1.2); limb(x, [[a + s * T, b + 18], [a + s * T, b + 4]], [5, 4.4], '#8a5a34', 1.2); }
        });
        // thickets, rocks and the town wall stand up from the ground, so row by row
        each(2, 10, (t, a, b, R, i, j) => {
            if (t === TL.THICKET) {
                for (let k = 0; k < 3; k++) oval(x, a + 4 + R() * 24, b + 2 + R() * 24, 17 + R() * 6, 14 + R() * 5, choose(R, WOODS), 1.6);
                for (let k = 0; k < 9; k++) leaf(x, a + R() * T, b - 6 + R() * T, 9, 3.4, R() * 6, choose(R, ['#4a9a42', '#5cae4a', '#3a8440', '#7cc050']), 0.9);
                if (R() < 0.14) for (let k = 0; k < 4; k++) solid(x, ovalPath(a + 6 + R() * 20, b + R() * 20, 2.4, 2.4), '#e63a30', 0.9, 0.7);
            } else if (t === TL.ROCK) {
                const c = choose(R, ['#b4aea0', '#a49e98', '#c2bca8', '#9a9690']), q = 4 + R() * 9;
                solid(x, P(`M${a - 4} ${b + 33}L${a - 2 - R() * 3} ${b + 8}L${a + 8 + R() * 5} ${b - q}L${a + 23 + R() * 6} ${b - q + 5}L${a + 35} ${b + 12}L${a + 36} ${b + 33}Z`), c, 1.7, 4, 0.34, 0.34);
                line(x, [[a + 13, b - q + 6], [a + 10 + R() * 8, b + 12], [a + 15, b + 24]], 1.4, 'rgba(70,56,60,0.5)');
                if (R() < 0.4) for (let k = 0; k < 4; k++) leaf(x, a + 4 + R() * 24, b + R() * 28, 8, 3, -1.5 + R(), '#6aa848', 0.8);
            } else if (t === TL.WALL) {
                const low = at(i, j + 1) !== TL.WALL;
                solid(x, boxPath(a - 0.5, b - 14, T + 1, T + 1), '#c8683e', 1.3, 2, 0.14, 0.2);
                for (let q = 0; q < 3; q++) for (let p = 0; p < 2; p++) if ((i + p + q) % 3) line(x, [[a + 3 + p * 16, b - 8 + q * 9], [a + 14 + p * 15, b - 8 + q * 9]], 1.4, 'rgba(110,40,20,0.4)');
                if (low) { solid(x, boxPath(a - 0.5, b + 12, T + 1, 20), '#a84e30', 1.4, 2); for (let q = 0; q < 2; q++) for (let p = 0; p < 3; p++) paint(x, boxPath(a + p * 11 + (q ? 1 : 5) - 4, b + 14 + q * 8.6, 9.6, 7, 1), choose(R, ['#c8683e', '#b85a36', '#d8784a']), 0.8, 'rgba(70,20,14,0.7)'); }
                if ((i + j) % 2) solid(x, boxPath(a + 3, b - 25, 25, 15, 2), '#d8784a', 1.4, 2);
            }
        });
    }

    // the tunnels: trodden clay, and earth full of roots and stones round it
    function under(x, each, patch, at) {
        const floor = t => t !== TL.EARTH;
        x.fillStyle = '#33222c'; x.fillRect(-4000, -4000, 12000, 12000);
        each(1, 0, (t, a, b, R) => { if (floor(t)) return; for (let k = 0; k < 2; k++) oval(x, a + R() * T, b + R() * T, 12 + R() * 12, 8 + R() * 8, choose(R, ['#3c2832', '#2c1c28', '#463038']), 0); if (R() < 0.3) solid(x, ovalPath(a + R() * T, b + R() * T, 4 + R() * 4, 3 + R() * 3), '#5c4850', 1, 1.2); });
        patch(floor, 5, INK); patch(floor, 2, '#6a4630'); patch(floor, -1, '#a87c52');
        patch(t => t === TL.CLAY2, 0, '#b88c5c', 2);
        each(1, 3, (t, a, b, R) => {
            if (!floor(t)) return;
            oval(x, a + R() * T, b + R() * T, 13, 8, R() < 0.5 ? 'rgba(210,166,108,0.4)' : 'rgba(110,70,50,0.35)', 0);
            if (R() < 0.4) solid(x, ovalPath(a + R() * T, b + R() * T, 2.4 + R() * 3, 2 + R() * 2), choose(R, ['#c8b098', '#9a8478', '#d8c4a0']), 0.9, 1);
            if (R() < 0.1) for (let k = 0; k < 6; k++) { const u = a + R() * T, v = b + R() * T, r = R() * 3; line(x, [[u, v], [u + Math.cos(r) * 10, v + Math.sin(r) * 10]], 1.4, choose(R, ['#e8c464', '#c89a3c'])); }
        });
        // the face of the wall wherever there is a floor in front of it
        each(2, 4, (t, a, b, R, i, j) => {
            if (floor(t) || !floor(at(i, j + 1))) return;
            solid(x, boxPath(a - 1, b - 2, T + 2, T, 3), grad(x, 0, b, 0, b + T, '#8a6244', '#5a3a34'), 0, 0);
            for (let k = 0; k < 3; k++) solid(x, ovalPath(a + 4 + R() * 24, b + 6 + R() * 18, 3 + R() * 3.4, 2.4 + R() * 2.6), choose(R, ['#b8a08a', '#98807a', '#c8b494']), 1, 1.3);
            for (let k = 0; k < 2; k++) { const u = a + 4 + R() * 24, l = 10 + R() * 16, s = R() * 10 - 5, p = `M${u} ${b - 2}q${s} ${l * 0.4} ${-s * 0.4} ${l * 0.7}t${s} ${l * 0.3}`; curve(x, p, 3.6, INK); curve(x, p, 2, '#c08a56'); }
            line(x, [[a - 1, b + T - 2], [a + T + 1, b + T - 2]], 2, 'rgba(40,20,24,0.7)');
        });
    }

    // Keeps the chunks near the camera painted: all that can be seen at once when a map opens, and
    // after that one or two a frame as the hero walks.
    class Painter {
        constructor(scene, M) {
            this.scene = scene; this.M = M; this.have = new Map(); this.rest = 0; this.serial = Painter.count = (Painter.count || 0) + 1;
            scene.events.once('shutdown', () => { for (const c of this.have.values()) this.drop(c); this.have.clear(); });
        }
        drop(c) { c.img.destroy(); const t = this.scene.textures.get(c.key).getSourceImage(); this.scene.textures.remove(c.key); t.width = t.height = 0; }
        update(view, most) {
            const n = [Math.ceil(this.M.w / CELLS), Math.ceil(this.M.h / CELLS)], q = (v, k) => clamp(Math.floor(v / SIZE), 0, n[k] - 1), want = [];
            const inside = m => [q(view.x - m, 0), q(view.y - m, 1), q(view.right + m, 0), q(view.bottom + m, 1)];
            const [a, b, c, d] = inside(most ? 190 : 20);
            for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) if (!this.have.has(j * 1000 + i)) want.push([i, j]);
            const mid = [view.centerX / SIZE - 0.5, view.centerY / SIZE - 0.5];
            want.sort((u, v) => Math.hypot(u[0] - mid[0], u[1] - mid[1]) - Math.hypot(v[0] - mid[0], v[1] - mid[1]));
            // what can't be seen yet is painted with a few frames of rest in between
            const seen = ([i, j]) => i * SIZE < view.right && (i + 1) * SIZE > view.x && j * SIZE < view.bottom && (j + 1) * SIZE > view.y;
            if (most && (!want.length || !seen(want[0]) && ++this.rest < 5)) return;
            this.rest = 0;
            for (const [i, j] of want.slice(0, most || 99)) {
                const [cv, x] = Brush.canvas(SIZE, SIZE), key = `gnd_${this.serial}_${i}_${j}`;
                x.translate(-i * SIZE, -j * SIZE); chunk(x, this.M, i, j); Brush.register(this.scene, key, cv);
                // a hair wider than its place, so that no line shows between two chunks
                this.have.set(j * 1000 + i, { i, j, key, img: this.scene.add.image(i * SIZE, j * SIZE, key).setOrigin(0).setScale(TS * 1.0012).setDepth(-1000) });
            }
            for (const [k, c2] of this.have) if (Math.abs(c2.i - mid[0]) > 4.3 || Math.abs(c2.j - mid[1]) > 3.8) { this.drop(c2); this.have.delete(k); }
        }
    }
    return { Painter };
})();
