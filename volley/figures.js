// The two players and the ball. A player is a half-circle of radius R: that is what the ball bounces
// off, so the hat and the kerchief are the top of the circle itself, and only soft things (a feather,
// the ends of a kerchief, shoes) reach past it.
const Figures = (() => {
    const { INK, TAU, shade, glow, P, ovalPath, paint, solid, oval, line, curve, leaf, flower, image, sheet } = Brush;

    const FACES = ['mirno', 'zmir', 'skok', 'veselo', 'tuzno']; // calm, blinking, jumping, happy, sad
    const FW = 124, FH = 80, BASE = 62; // a frame, and where the middle of the half-circle is in it
    const BODY = `M${-R} 0A${R} ${R} 0 0 1 ${R} 0Q${R - 2} 12 0 12Q${2 - R} 12 ${-R} 0Z`;
    // skin, and where the eyes are; the pupils are pictures of their own, so that they can follow the ball
    const DUDEK = { skin: '#f6bd90', eyes: [[3, -14.5, 7.6], [26, -14.5, 6.8]], lid: '#eaa87c' };
    const REGICA = { skin: '#fbcaa0', eyes: [[4, -14, 7.6], [27, -14, 6.8]], lid: '#f0b48c' };

    function eyes(x, L, face, lashes) {
        L.eyes.forEach(([a, b, r], i) => {
            const out = i ? 1 : -1;
            if (face === 'zmir') curve(x, `M${a - r} ${b}q${r} 5 ${r * 2} 0`, 2.4, INK);
            else if (face === 'veselo') curve(x, `M${a - r} ${b + 3}q${r} -10 ${r * 2} 0`, 2.8, INK);
            else {
                paint(x, ovalPath(a, b, r, r * 1.12), '#fffdf6', 1.8);
                if (face === 'tuzno') { // a heavy lid, sloping outwards
                    x.save(); x.clip(ovalPath(a, b, r, r * 1.12));
                    const p = P(`M${a - out * 12} ${b - 8}L${a + out * 12} ${b - 1}V${b - 20}H${a - out * 12}Z`); paint(x, p, L.lid, 1.6); x.restore();
                }
            }
            if (lashes && face !== 'veselo') for (const k of [0, 1]) line(x, [[a + out * (r - 1.6 - k * 2.4), b - 4 - k * 2.6], [a + out * (r + 3 - k * 3), b - 8 - k * 2.6]], 1.6, INK);
        });
        if (face === 'tuzno' && lashes) solid(x, P('M36 -6Q31 2 36 4Q41 2 36 -6Z'), '#8ad0f4', 1.2, 0.8);
    }
    function mouth(x, a, b, w, open) {
        paint(x, P(`M${a - w} ${b}Q${a} ${b + 2.4} ${a + w} ${b}Q${a + w * 0.8} ${b + open} ${a} ${b + open}Q${a - w * 0.8} ${b + open} ${a - w} ${b}Z`), '#7a1a1a', 1.6);
        if (open > 5) oval(x, a, b + open - 2, w * 0.5, 1.7, '#e2565a', 0);
    }

    function dudek(x, face) {
        const L = DUDEK, p = P(BODY), up = face === 'skok' || face === 'veselo';
        solid(x, p, L.skin, 2.6, 4.4, 0.2, 0.35);
        x.save(); x.clip(p);
        paint(x, P('M-54 -40L-22 -40Q-21 -22 -27 -12Q-32 -4 -30 14L-54 14Z'), '#4e3524', 1.6); // the hair behind his ear
        for (const q of [-46, -40, -34]) curve(x, `M${q} -26q-3 16 1 34`, 1.1, 'rgba(255,220,170,0.25)');
        for (const q of [-12, 40]) glow(x, q, -2, 13, 'rgba(232,62,58,0.72)', 'rgba(232,62,58,0)');
        x.restore();
        solid(x, ovalPath(-23, -9, 5.6, 7.4), L.skin, 1.9, 1.6); curve(x, 'M-24 -12Q-20 -9 -23 -5', 1.3, 'rgba(150,60,40,0.8)');
        eyes(x, L, face);
        if (up) mouth(x, 15, 3.4, 9, 6.6);
        // the big curled Podravina moustache
        const t = up ? -3.4 : face === 'tuzno' ? 5 : 0;
        solid(x, P(`M15 -2.6Q6 -5.4 0 -0.6Q-6 2 -9 ${-5 + t}Q-11 6.4 0 5.8Q9 5.4 15 1.4Q21 5.4 30 5.4Q41 6 39.6 ${-5.6 + t}Q36 1.6 30 -0.8Q24 -5.4 15 -2.6Z`), '#5a3a22', 1.7, 1.7, 0.2, 0.28);
        solid(x, ovalPath(15.4, -6.2, 6.8, 6), '#ee9a74', 1.9, 1.8, 0.2, 0.45);
        // the hat: the top of the circle, a red band with flowers, and a narrow brim
        x.save(); x.clip(p);
        solid(x, P('M-50 -26Q0 -20 50 -26V-60H-50Z'), '#2f2938', 0, 0);
        x.restore();
        x.save(); x.clip(P(`M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z`));
        glow(x, -14, -46, 24, 'rgba(170,160,210,0.55)', 'rgba(170,160,210,0)');
        curve(x, 'M-9 -47Q0 -40 9 -47', 2.2, 'rgba(12,6,20,0.7)');
        paint(x, P('M-50 -39Q0 -31 50 -39V-28Q0 -21 -50 -28Z'), '#d62a22', 1.6);
        for (const y of [-36.6, -29.4]) curve(x, `M-50 ${y}Q0 ${y + 7.4} 50 ${y}`, 1.1, '#f6c42c');
        for (const [a, b] of [[-8, -29.6], [10, -29.6], [27, -31]]) flower(x, a, b, 3.6, '#fff6e4', '#f6c42c');
        x.restore();
        solid(x, P('M-47 -27Q-24 -31 0 -26.4Q24 -31 47 -27Q42 -19.6 22 -21Q0 -17.6 -22 -21Q-42 -19.6 -47 -27Z'), '#2f2938', 2.2, 2, 0.3, 0.34);
        flower(x, -30, -32, 6.6, '#ee3a34', '#f6d050', 6);
        paint(x, p, null, 2.6);
        // brows show under the brim only when he is moved
        if (face === 'tuzno') for (const [a, s] of [[2, 1], [27, -1]]) line(x, [[a - 6, -21 + s * -2 + 3], [a + 6, -21 + s * 2 - 1]], 2.4, '#4e3524');
    }

    function regica(x, face) {
        const L = REGICA, p = P(BODY), up = face === 'skok' || face === 'veselo';
        solid(x, p, '#d62a22', 2.6, 4.4, 0.26, 0.26);
        x.save(); x.clip(p);
        for (const [a, b, r] of [[-31, -17, 6.4], [-17, -34, 6], [6, -43, 5.6], [-39, 0, 5], [-24, 3, 4.4], [27, -38, 4.6]]) flower(x, a, b, r, '#fff6e4', '#f6c42c');
        for (const [a, b, t] of [[-26, -26, 0.4], [-7, -40, 0.7], [-37, -9, 1.9], [-30, 6, 0.4], [15, -43, 0.5], [-18, -24, 1.2]]) leaf(x, a, b, 8, 2.8, t, '#7cc850', 0.9);
        x.restore();
        const f = P('M-15 11Q-22 -14 -7 -26Q14 -37 36 -27Q49 -13 47 8Q30 14 -15 11Z');
        x.save(); x.clip(p);
        solid(x, f, L.skin, 2.2, 3, 0.18, 0.35);
        x.save(); x.clip(f);
        for (const q of [-8, 40]) glow(x, q, -1, 12, 'rgba(240,80,90,0.72)', 'rgba(240,80,90,0)');
        solid(x, P('M-20 -8Q-14 -20 3 -22Q12 -24 16 -28Q22 -23 34 -22Q44 -19 50 -8V-42H-24Z'), '#6a3a1e', 1.7, 1.8);
        for (const [a, b] of [[-10, -22], [2, -27], [30, -27]]) curve(x, `M${a} ${b}q7 -5 13 -4`, 1.1, 'rgba(255,214,160,0.4)');
        x.restore();
        curve(x, 'M-18.4 11Q-25.6 -15 -9 -29Q14 -40.6 38.4 -30', 1.7, 'rgba(255,250,230,0.9)');
        x.restore(); paint(x, p, null, 2.6);
        eyes(x, L, face, true);
        solid(x, ovalPath(16.4, -6, 4.4, 4), shade(L.skin, 0.93), 1.7, 1.2, 0.2, 0.4);
        if (up) { mouth(x, 16, 1.6, 8, 8); curve(x, 'M8 1.4Q16 4 24 1.4', 2.4, '#d8263a'); }
        else if (face === 'tuzno') curve(x, 'M9 6.4Q16 0.4 23 6.4', 3, '#d8263a');
        else paint(x, P('M7.6 2Q12 -0.4 16 1.6Q20 -0.4 24.4 2Q16 10 7.6 2Z'), '#d8263a', 1.5);
        solid(x, ovalPath(-17, 7, 3, 3), '#f6c42c', 1.3, 1);
    }

    function ball(x) {
        // a leather ball painted for the fair: six panels, a flower on the pole
        const c = BR + 2, r = BR - 1;
        ['#fffaf0', '#f6b82a', '#fffaf0', '#e0322a', '#fffaf0', '#2f6ed0'].forEach((col, i) => {
            const a = i * TAU / 6, b = a + TAU / 6, at = t => `${c + Math.cos(t) * r} ${c + Math.sin(t) * r}`, bow = t => `${c + Math.cos(t + 0.55) * r * 0.55} ${c + Math.sin(t + 0.55) * r * 0.55}`;
            paint(x, P(`M${c} ${c}Q${bow(a)} ${at(a)}A${r} ${r} 0 0 1 ${at(b)}Q${bow(b)} ${c} ${c}Z`), col, 1.5);
        });
        flower(x, c, c, 8, '#e63a30', '#ffe070', 6);
        paint(x, ovalPath(c, c, r, r), null, 2.6);
    }
    // light and shade of the ball, which stay put while it spins
    function sheen(x) {
        const c = BR + 2, p = ovalPath(c, c, BR - 2, BR - 2);
        x.save(); x.clip(p);
        const g = x.createRadialGradient(c - 8, c - 9, 4, c, c, BR);
        g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,20,50,0.42)');
        x.fillStyle = g; x.fillRect(0, 0, c * 2, c * 2); x.restore();
        oval(x, c - 9, c - 11, 6, 3.4, 'rgba(255,255,255,0.75)', 0, INK, -0.6);
    }

    function build(scene) {
        const draw = f => (x, face) => { x.translate(FW / 2, BASE); f(x, face); };
        sheet(scene, 'igrac0', FACES, FW, FH, draw(dudek));
        sheet(scene, 'igrac1', FACES, FW, FH, draw(regica));
        // the faces on the scoreboard, looking at the middle
        [[dudek, DUDEK], [regica, REGICA]].forEach(([f, L], i) => image(scene, 'lice' + i, 74, 52, x => { x.translate(37, 40); x.scale(0.66, 0.66); f(x, 'mirno'); L.eyes.forEach(([a, b]) => oval(x, a + 1, b, 3.8, 4.4, INK, 0)); }));
        image(scene, 'zjenica', 12, 12, x => { oval(x, 6, 6, 4, 4.6, INK, 0); oval(x, 7.4, 4.2, 1.5, 1.5, '#fff', 0); });
        // what hangs off them, painted growing out of its root at the right edge
        image(scene, 'privjesak0', 46, 30, x => { leaf(x, 44, 20, 40, 7.6, Math.PI + 0.24, '#f8f2e2', 1.7); leaf(x, 44, 21, 27, 5.4, Math.PI - 0.12, '#58a848', 1.5); });
        image(scene, 'privjesak1', 46, 30, x => {
            for (const [y, c] of [[24, '#b81e1c'], [12, '#d62a22']]) { solid(x, P(`M44 13Q26 ${y - 9} 3 ${y - 4}L9 ${y}L4 ${y + 5}Q26 ${y + 4} 44 19Z`), c, 1.8, 2); curve(x, `M8 ${y - 3}L13 ${y}L9 ${y + 3}`, 1.2, '#ffe9c0'); }
            solid(x, ovalPath(41, 16, 5, 5.4), '#d62a22', 1.7, 1.4);
        });
        image(scene, 'cipela0', 32, 20, x => solid(x, P('M6 3L17 3Q18 8 24 9Q30 11 29 17L5 17Q3 9 6 3Z'), '#2c2024', 2, 2, 0.2, 0.32));
        image(scene, 'cipela1', 32, 20, x => { solid(x, P('M6 3L16 3Q18 9 24 10Q29 12 28 17L5 17Q3 9 6 3Z'), '#c8241e', 2, 2, 0.24, 0.32); paint(x, P('M6 2H16.4L17 7H5Z'), '#fffaf0', 1.5); });
        image(scene, 'lopta', BR * 2 + 4, BR * 2 + 4, ball);
        image(scene, 'sjaj', BR * 2 + 4, BR * 2 + 4, sheen);
        image(scene, 'sjena', 120, 24, x => { x.translate(60, 12); x.scale(1, 0.2); glow(x, 0, 0, 58, 'rgba(90,40,16,0.62)', 'rgba(90,40,16,0)'); });
        image(scene, 'zrnce', 14, 14, x => paint(x, ovalPath(7, 7, 5, 4.4), '#f6d898', 1.3, '#b07a3c'));
        image(scene, 'latica', 16, 16, x => leaf(x, 2, 8, 12, 5, 0, '#ffffff', 1));
        image(scene, 'iskra', 22, 22, x => paint(x, P('M11 0Q12 10 22 11Q12 12 11 22Q10 12 0 11Q10 10 11 0Z'), '#fff6c0', 0));
    }

    // ---- a player on the screen -----------------------------------------------------------------------
    // pose() is called once a frame with where the match has him; tick() once a step of the match.
    // Everything here follows the match and nothing goes back into it.
    class Player {
        constructor(scene, i) {
            this.i = i; this.L = i ? REGICA : DUDEK; this.dir = i ? -1 : 1;
            const pic = (key, x, y) => scene.add.image(x, y, key).setScale(TS);
            this.shadow = pic('sjena', 0, 0).setDepth(2);
            this.feet = [-17, 15].map(x => pic('cipela' + i, x, 11));
            this.tail = i ? pic('privjesak1', -42, 1).setOrigin(0.93, 0.53) : pic('privjesak0', -29, -34).setOrigin(0.95, 0.68);
            this.body = pic('igrac' + i, 0, 0).setFrame('mirno').setOrigin(0.5, BASE / FH);
            this.pupils = this.L.eyes.map(([x, y]) => pic('zjenica', x, y));
            this.all = scene.add.container(0, 0, [...this.feet, this.tail, this.body, ...this.pupils]).setDepth(4);
            this.walk = 0; this.squash = 0; this.push = 0; this.wind = 0; this.lift = 0; this.blink = 90 + i * 70; this.air = false;
        }
        hit() { this.push -= 0.05; }
        // returns true on the step he comes down on the sand
        tick(p) {
            const air = p.y < GROUND, down = this.air && !air; this.air = air;
            if (down) this.push -= 0.07;
            this.push = (this.push - this.squash * 0.22) * 0.8; this.squash += this.push;
            this.wind += (p.vx * this.dir * 0.05 - this.wind) * 0.18; this.lift += (p.vy * 0.03 - this.lift) * 0.2;
            if (!air) this.walk += Math.abs(p.vx) * 0.055;
            if (--this.blink < -7) this.blink = 100 + Math.random() * 200;
            return down;
        }
        pose(x, y, vy, bx, by, mood) {
            const h = GROUND - y, up = h > 1, sy = 1 + Phaser.Math.Clamp(-vy * 0.012, -0.12, 0.18) + this.squash, sx = 1 - (sy - 1) * 0.6;
            this.shadow.setPosition(x, GROUND + 9).setScale(TS * (1 - h / 700), TS).setAlpha(1 - h / 420);
            this.all.setPosition(x, y).setScale(sx * this.dir, sy);
            const face = mood || (up ? 'skok' : this.blink < 0 ? 'zmir' : 'mirno');
            this.body.setFrame(face);
            this.tail.rotation = this.wind + this.lift * (this.i ? 1 : 0.6);
            this.feet.forEach((f, k) => {
                const s = Math.sin(this.walk + k * Math.PI);
                if (up) { f.y = 17; f.rotation = 0.35 + vy * 0.02 * (k ? 1 : -1); } else { f.y = 11 - Math.max(0, s) * 5; f.rotation = 0; }
            });
            const open = face !== 'zmir' && face !== 'veselo';
            this.L.eyes.forEach(([ex, ey, r], k) => {
                const a = Math.atan2(by - (y + ey * sy), (bx - x) * this.dir - ex * sx);
                this.pupils[k].setVisible(open).setPosition(ex + Math.cos(a) * (r - 4.4), ey + Math.sin(a) * (r - 4));
                if (face === 'tuzno') this.pupils[k].setPosition(ex + 1, ey + 3);
            });
        }
    }

    // ---- the ball on the screen, with a trail when it is hit hard -----------------------------------------
    class Ball {
        constructor(scene) {
            const pic = key => scene.add.image(0, 0, key).setScale(TS);
            this.shadow = pic('sjena').setDepth(2);
            this.trail = [0.3, 0.2, 0.1].map((a, i) => pic('lopta').setDepth(3.5).setScale(TS * (0.9 - i * 0.12)).setAlpha(a));
            this.pic = pic('lopta').setDepth(6); this.sheen = pic('sjaj').setDepth(6);
            this.was = [];
        }
        tick(b) { this.was.unshift([b.x, b.y]); this.was.length = Math.min(this.was.length, 8); }
        pose(x, y, spin, speed, t) { // t: how far it is from the step before to the last one
            const h = Math.max(0, GROUND - BR - y);
            this.shadow.setPosition(x, GROUND + 9).setScale(TS * 0.55 * Math.max(0.4, 1 - h / 800), TS * 0.8).setAlpha(Math.max(0.3, 1 - h / 700));
            this.pic.setPosition(x, y).setRotation(spin); this.sheen.setPosition(x, y);
            this.trail.forEach((o, i) => {
                const n = (i + 1) * 2, a = this.was[n + 1], b = this.was[n], q = a && [Brush.mix(a[0], b[0], t), Brush.mix(a[1], b[1], t)];
                o.setVisible(!!q && speed > 12.5 && Math.hypot(q[0] - x, q[1] - y) < 130);
                if (q) o.setPosition(q[0], q[1]).setRotation(spin);
            });
        }
    }

    return { build, Player, Ball };
})();
