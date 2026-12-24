// The painted backdrop: a village at the bottom, the Drava and patchwork hills behind it, and a sky
// that turns from a pale Podravina morning through a golden afternoon and a pink sunset into a
// starry night with a sleepy moon as Dudek climbs. Nothing here touches the game's rules.
const GROUND_SCREEN = VH - 70;
const START_SCROLL = -GROUND_SCREEN;
const txt = (size, color = '#ffffff', stroke = '#2a1a14', thick = 6) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: thick, align: 'center', resolution: RES });

// The canvas has RES pixels per game unit; the camera makes up the difference.
function setupCamera(scene) { return scene.cameras.main.setOrigin(0, 0).setZoom(RES); }

// metres climbed → [top colour, horizon colour]
const SKY = [
    [0, 0x5aaee4, 0xfdf0c8],
    [300, 0x4a9ce0, 0xd4f0ec],
    [600, 0x6aa6dc, 0xffe2a4],
    [850, 0xe88a4c, 0xffe08c],
    [1150, 0x8a4498, 0xff8c64],
    [1450, 0x2c2a72, 0x94508a],
    [1750, 0x12184e, 0x343a88],
    [3000, 0x060820, 0x22184e],
];

function mixColor(a, b, t) {
    const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
function skyAt(m) {
    let i = 0;
    while (i < SKY.length - 2 && m > SKY[i + 1][0]) i++;
    const [m0, t0, h0] = SKY[i], [m1, t1, h1] = SKY[i + 1];
    const t = Phaser.Math.Clamp((m - m0) / (m1 - m0), 0, 1);
    return [mixColor(t0, t1, t), mixColor(h0, h1, t)];
}
const ramp = (m, a, b) => Phaser.Math.Clamp((m - a) / (b - a), 0, 1);
const wrap = (v, n) => ((v % n) + n) % n;

class Scenery {
    constructor(scene) {
        this.scene = scene;
        this.time = 0;
        const fixed = (key, x, y, depth) => scene.add.image(x, y, key).setScale(TS).setScrollFactor(0).setDepth(depth);

        this.sky = scene.add.graphics().setScrollFactor(0).setDepth(0);
        this.stars = [0, 1].map(() => fixed('zvijezde', 0, 0, 1).setOrigin(0));
        const R = Art.kit.rng(5);
        this.twinkles = [...Array(12)].map(() => {
            const s = fixed('zvijezda', R() * VW, R() * VH, 1);
            s.phase = R() * 6; s.rate = 1 + R() * 2; s.size = (0.4 + R() * 0.7) * TS;
            return s;
        });
        this.comet = fixed('repatica', -200, 0, 1).setVisible(false);
        this.nextComet = 4;
        this.shine = fixed('sjaj', 850, 140, 2);
        this.rays = fixed('zrake', 850, 140, 2);
        this.sun = fixed('sunce', 850, 140, 2);
        this.moon = fixed('mjesec', 180, 150, 2);
        this.brush = fixed('potezi', 0, 0, 2).setOrigin(0);

        // clouds in two depths; each wraps round its own stretch of sky
        this.clouds = [];
        const cloud = (i, x, y, scale, f, v, span) => {
            const c = fixed('oblak' + i % Backdrop.CLOUDS, 0, 0, 3).setScale(scale * TS);
            this.clouds.push(Object.assign(c, { bx: x, by: y, f, v, span, far: f < 0.3 }));
        };
        [[90, 330], [560, 250], [880, 420], [330, 120], [700, 60], [180, 700], [960, 800]].forEach(([x, y], i) => cloud(i + 2, x, y, 0.5, 0.2, 4, 1000));
        [[250, 390], [830, 280], [470, 640], [60, 960], [900, 900], [600, 1230], [200, 1290]].forEach(([x, y], i) => cloud(i, x, y, 0.85 + (i % 3) * 0.17, 0.35, 8, 1500));

        // a few swallows out after midges
        this.birds = [];
        [[200, 150], [700, 520]].forEach(([x, y], g) => { for (let j = 0; j < 3; j++) {
            const b = scene.add.sprite(0, 0, 'lasta', '0').setScale(TS * 0.8).setScrollFactor(0).setDepth(3).play({ key: 'lasta', startFrame: j });
            this.birds.push(Object.assign(b, { bx: x + j * 34, by: y + (j % 2) * 20 + g * 4, phase: j * 1.3 + g }));
        } });

        const layer = (key, f, bottom, depth) => scene.add.image(0, bottom + START_SCROLL * f, key).setScale(TS).setOrigin(0, 1).setScrollFactor(1, f).setDepth(depth);
        this.land = [layer('gore', 0.15, 660, 4), layer('brda', 0.3, 780, 4), layer('drava', 0.55, 800, 4)];
        this.buildVillage(layer('selo', 1, 90 - START_SCROLL, 5));
        this.haze = layer('izmaglica', 0.3, 970, 6).setScale(VW / 16 * TS, TS);
        this.land.push(this.haze);
        scene.add.image(0, 0, 'papir').setScale(TS).setOrigin(0).setScrollFactor(0).setDepth(50);
        this.update(START_SCROLL, 0);
    }

    // the street, and everything in it that moves
    buildVillage(street) {
        const s = this.scene;
        const put = (key, x, y) => s.add.image(x, y, key).setScale(TS).setOrigin(0.5, 1).setDepth(5);
        this.flowers = [264, 288, 316, 344, 370, 398].map((x, i) => Object.assign(put('suncokret' + i % Backdrop.SUNFLOWERS, x, 2), { phase: i * 0.8 }));
        this.fence = put('plot', 334, 4);
        this.rooster = put('pijetao', 352, -38);
        this.geese = [[566, 24, 0], [604, 34, 1], [540, 46, 2]].map(([x, y, i]) => {
            const g = s.add.sprite(x, y, 'guska', '0').setScale(TS * (0.9 + i * 0.08)).setOrigin(0.5, 1).setDepth(5).play({ key: 'guska', startFrame: i });
            return Object.assign(g, { bx: x, phase: i * 0.5 });
        });
        this.smoke = [[202, -152], [908, -116]].flatMap(([x, y], h) => [...Array(6)].map((_, i) =>
            Object.assign(s.add.image(x, y, 'dim').setDepth(5), { bx: x, by: y, phase: i / 6 + h * 0.08 })));
        this.butterflies = [[150, -20], [700, -30], [880, 16]].map(([x, y], i) =>
            Object.assign(s.add.sprite(x, y, 'leptir', '0').setScale(TS).setDepth(5).play({ key: 'leptir', startFrame: i }), { bx: x, by: y, phase: i * 2 }));
        this.street = [street, ...this.flowers, this.fence, this.rooster, ...this.geese, ...this.smoke, ...this.butterflies];
    }

    moveVillage(near) {
        const t = this.time;
        if (this.streetShown !== near) { this.streetShown = near; for (const o of this.street) o.setVisible(near); }
        if (!near) return;
        for (const f of this.flowers) f.angle = Math.sin(t * 1.3 + f.phase) * 3.5;
        this.rooster.scaleY = TS * (1 + Math.max(0, Math.sin(t * 0.9)) ** 8 * 0.07);
        for (const g of this.geese) {
            const a = t * 0.16 + g.phase * 0.25;
            g.x = g.bx + 70 + Math.sin(a) * 110;
            g.setFlipX(Math.cos(a) < 0);
        }
        for (const p of this.smoke) {
            const k = wrap(t * 0.16 + p.phase, 1);
            p.setPosition(p.bx + Math.sin(k * 5 + p.phase * 6) * 7 * k + k * 16, p.by - k * 74).setScale(TS * (0.35 + k * 1.1)).setAlpha((1 - k) * Math.min(1, k * 6) * 0.8);
        }
        for (const b of this.butterflies) b.setPosition(b.bx + Math.sin(t * 0.7 + b.phase) * 60, b.by + Math.sin(t * 1.9 + b.phase) * 14);
    }

    update(scrollY, dt) {
        const m = Math.max(0, START_SCROLL - scrollY) / 10;
        this.time += dt;
        const t = this.time;
        const [top, hor] = skyAt(m);
        this.sky.clear().fillGradientStyle(top, top, hor, hor, 1).fillRect(0, 0, VW, VH);

        const dusk = ramp(m, 850, 1200), night = this.night = ramp(m, 1100, 1700), dim = 1 - ramp(m, 1250, 1650);
        const tint = mixColor(mixColor(0xffffff, 0xffc8b0, dusk), 0x7c78c0, night);
        for (const c of this.clouds) {
            c.x = wrap(c.bx + t * c.v, VW + 320) - 160;
            c.y = wrap(c.by - scrollY * c.f + START_SCROLL * c.f, c.span) - 100;
            c.setTint(tint).setAlpha((c.far ? 0.75 : 1) * (0.3 + dim * 0.7));
        }
        for (const b of this.birds) {
            b.x = wrap(b.bx + t * 34, VW + 200) - 100;
            b.y = wrap(b.by - (scrollY - START_SCROLL) * 0.3 + Math.sin(t * 1.4 + b.phase) * 7, 1100) - 60;
            b.setAlpha(1 - ramp(m, 900, 1200));
        }

        const stars = ramp(m, 1250, 1700);
        this.stars.forEach((s, i) => { s.y = wrap(-scrollY * 0.06, 900) - i * 900; s.setAlpha(stars); });
        for (const s of this.twinkles) s.setAlpha(stars * (0.5 + 0.5 * Math.sin(t * s.rate + s.phase))).setScale(s.size * (0.8 + 0.3 * Math.sin(t * s.rate + s.phase)));
        this.moveComet(dt, stars);

        const day = 1 - ramp(m, 1050, 1350), sunY = 140 + ramp(m, 500, 1300) * 300;
        this.sun.setAlpha(day).y = sunY;
        this.rays.setAlpha(day).setScale(TS * (1 + Math.sin(t * 1.6) * 0.025)).y = sunY;
        this.rays.rotation = t * 0.09;
        this.shine.setAlpha(day * (0.8 + Math.sin(t * 1.6) * 0.1)).y = sunY;
        this.moon.setAlpha(ramp(m, 1350, 1650));
        this.moon.y = 340 - ramp(m, 1350, 1900) * 200;
        this.moon.angle = Math.sin(t * 0.5) * 3;
        this.brush.setAlpha(1 - night * 0.6);
        this.moveVillage(m < 110);
        for (const l of this.land) l.setVisible(m < 400);
    }

    moveComet(dt, stars) {
        const c = this.comet;
        if (stars < 1) { c.setVisible(false); return; }
        if (c.visible) {
            c.x += 620 * dt; c.y += 170 * dt;
            if (c.x > VW + 140) c.setVisible(false);
        } else if ((this.nextComet -= dt) <= 0) {
            this.nextComet = 11;
            c.setPosition(-120, 60 + wrap(this.time * 37, 260)).setVisible(true);
        }
    }
}
