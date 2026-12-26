// Turns the painters' work into textures for the game and into pictures for the menus.
const Art = (() => {
    const { INK, TAU, canvas, register, sheet, glow, grad, P, solid, paint, oval, line, curve, limb, leaf, flower, boxPath, ovalPath, heartPath, starPath, shade, rng } = Brush;
    const ORIGIN = [Figures.AX / Figures.FW, Figures.AY / Figures.FH];

    // soft lights are only ever tinted and stretched, so they need no detail
    function soft(scene, key, w, h, draw) { const [c, x] = canvas(w, h, 1); draw(x); register(scene, key, c); }
    function generate(scene) {
        const n = Things.FLAMES, names = Array.from({ length: n }, (_, i) => 'f' + i);
        sheet(scene, 'flame', names, 44, 52, RES, (x, _, i) => { x.translate(22, 44); Things.flame(x, i, n); });
        scene.anims.create({ key: 'flame', frames: names.map(frame => ({ key: 'flame', frame })), frameRate: 12, repeat: -1 });
        soft(scene, 'glow', 64, 64, x => glow(x, 32, 32, 32, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
        soft(scene, 'spark', 8, 8, x => glow(x, 4, 4, 4, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
        soft(scene, 'shadow', 48, 22, x => { x.scale(1, 22 / 48); glow(x, 24, 24, 24, 'rgba(20,10,30,0.6)', 'rgba(20,10,30,0)'); });
        soft(scene, 'ripple', 44, 14, x => { x.lineWidth = 1.6; x.strokeStyle = 'rgba(230,248,255,0.9)'; x.stroke(ovalPath(22, 7, 19, 5)); });
        soft(scene, 'fluff', 14, 14, x => { for (let i = 0; i < 9; i++) line(x, [[7, 7], [7 + Math.cos(i * 0.7) * 6, 7 + Math.sin(i * 0.7) * 6]], 1, 'rgba(255,255,250,0.85)'); });
        soft(scene, 'blank', 8, 8, () => {});
        Things.ensure(scene, 'handbell');
    }

    // the sheet with every picture of somebody, size times as big as a person
    function figure(scene, who, weapon, size = 1) {
        const key = 'fig_' + who + (weapon ? '_' + weapon : '');
        if (!scene.textures.exists(key)) sheet(scene, key, who === 'dudek' ? Poses.HERO_NAMES : Poses.NAMES, Figures.FW, Figures.FH, size * RES, (x, name) => Figures.draw(x, who, name, weapon));
        return key;
    }
    const POZOJ_PX = Math.min(RES, 1.5);
    // paints the next picture of a pozoj that is still missing; false when there is none
    function pozojFrame(scene, who, look = who) {
        const size = FOES[who].size, name = Pozoj.NAMES.find(n => !scene.textures.exists(`poz_${look}_${n}`)); if (!name) return false;
        const [c, x] = canvas(Pozoj.FW * size, Pozoj.FH * size, POZOJ_PX); x.scale(size, size); Pozoj.draw(x, look, name); register(scene, `poz_${look}_${name}`, c);
        return true;
    }
    function pozoj(scene, who) {
        while (pozojFrame(scene, who));
        return scene.add.image(0, 0, `poz_${who}_fly0`).setOrigin(Pozoj.AX / Pozoj.FW, Pozoj.AY / Pozoj.FH).setScale(1 / POZOJ_PX);
    }

    // ---- pictures for the menus ----
    const urls = {};
    const once = (key, w, h, draw) => urls[key] || (urls[key] = (() => { const [c, x] = canvas(w, h, 2); draw(x); return c.toDataURL(); })());
    // head and shoulders of somebody
    const face = who => once('face_' + who, 96, 96, x => { x.scale(2.15, 2.15); x.translate(-37, -25); Figures.draw(x, who, 'idle0', who === 'dudek' ? 'mace' : undefined); });

    const FLASK = (c, extra) => x => { solid(x, P('M19 7H29V17Q40 22 39 33Q38 44 24 44Q10 44 9 33Q8 22 19 17Z'), 'rgba(220,240,250,0.7)', 1.9, 1); paint(x, P('M12 25Q24 29 36 25Q40 41 24 42Q8 41 12 25Z'), c, 0); curve(x, 'M14 29Q13 36 18 40', 2.6, 'rgba(255,255,255,0.65)'); solid(x, boxPath(18, 3, 12, 7, 2), '#c8965a', 1.5, 1.2); extra(x); };
    const ARM = (name, a, b, s) => x => { x.translate(a, b); x.rotate(-0.86); x.scale(s, s); Figures.WEAPONS[name](x, {}, {}); };
    const BOW = c => x => { line(x, [[14, 6], [12, 41]], 1.2, '#fff6e4'); limb(x, [[14, 6], [30, 10], [37, 23], [29, 36], [12, 41]], [2.4, 4.4, 5, 4.4, 2.4], c, 1.5); line(x, [[36, 18], [36.6, 27]], 4, '#c8302a'); };
    const COAT = (c, extra) => x => { solid(x, P('M9 10L19 5Q24 10 29 5L39 10L38 42Q24 46 10 42Z'), c, 1.9, 3); extra(x); };
    const BOOK = (c, extra) => x => { solid(x, boxPath(9, 6, 30, 37, 3), c, 1.9, 3); solid(x, boxPath(9, 6, 6, 37, 2), shade(c, 0.7), 1.4, 1); x.save(); x.translate(27, 25); x.scale(0.5, 0.5); x.translate(-24, -24); extra(x); x.restore(); };
    const fire = x => { glow(x, 24, 26, 23, 'rgba(255,150,40,0.8)', 'rgba(255,90,10,0)'); x.save(); x.translate(24, 38); x.scale(1.2, 1.2); Things.flame(x, 1, Things.FLAMES); x.restore(); };
    const ball = x => { glow(x, 27, 21, 22, 'rgba(255,170,50,0.9)', 'rgba(255,60,10,0)'); solid(x, P('M7 42Q14 20 24 13Q38 8 38 21Q37 34 7 42Z'), '#ff7a24', 1.8, 3, 0.2, 0.5); oval(x, 28, 21, 6, 6, '#ffe88a', 0); };
    const flake = x => { for (const [w, c] of [[6, '#1c4a78'], [3, '#e4f8ff']]) for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, u = Math.cos(t), v = Math.sin(t); line(x, [[24, 24], [24 + u * 19, 24 + v * 19]], w, c); for (const s of [-0.6, 0.6]) line(x, [[24 + u * 11, 24 + v * 11], [24 + u * 11 + Math.cos(t + s) * 7, 24 + v * 11 + Math.sin(t + s) * 7]], w * 0.8, c); } };
    const daisy = x => { for (const [a, b, r] of [[16, 19, 9], [32, 15, 8], [27, 32, 10]]) { curve(x, `M${a} ${b}Q24 40 22 46`, 2, '#3f7e3c'); flower(x, a, b, r, '#fffdf4', '#f6c42c', 9); } };
    const BELL = s => x => { x.translate(24, 24 - s / 2); Things.bell(x, s); };
    const cup = c => x => { solid(x, P('M8 18H35V34Q34 42 26 42H17Q9 42 8 34Z'), '#fdf6e4', 1.9, 2.4); curve(x, 'M35 22Q45 21 43 29Q41 35 34 34', 5.4, INK); curve(x, 'M35 22Q45 21 43 29Q41 35 34 34', 2.6, '#fdf6e4'); oval(x, 21.5, 18, 13.5, 4.4, c, 1.6); solid(x, heartPath(21, 30, 6), '#e63a30', 1, 0.8); for (const a of [16, 26]) curve(x, `M${a} 12q-4 -4 0 -7t0 -5`, 2, 'rgba(255,255,255,0.85)'); };
    const ICONS = {
        batina: ARM('mace', 14, 37, 1.15), sjekira: ARM('axe', 16, 36, 1.15), kosa: ARM('scythe', 18, 34, 0.8), vile: ARM('fork', 20, 31, 0.72), zubaca: ARM('tooth', 18, 34, 0.8), luk: BOW('#c89a5a'), tisov_luk: BOW('#8a3a24'),
        prsluk: COAT('#c02432', x => { paint(x, P('M19 5Q24 10 29 5L25 43H23Z'), '#fdf8ec', 1.3); for (const a of [14, 34]) { flower(x, a, 22, 4, '#f6c42c', '#e63a30'); leaf(x, a, 32, 9, 3, 1.57, '#6cb84c'); } }),
        kozuh: COAT('#c8935a', x => { for (let i = 0; i < 9; i++) solid(x, ovalPath(10 + i * 3.5, 42 + Math.sin(i) * 1, 3.4, 3), '#fff6e4', 1, 1); for (let i = 0; i < 6; i++) solid(x, ovalPath(24, 10 + i * 6, 3.4, 3), '#fff6e4', 1, 1); }),
        lonci: COAT('#a8b0c4', x => { for (const a of [16, 32]) solid(x, ovalPath(a, 20, 6.4, 6.4), '#c8d0e0', 1.5, 2); solid(x, ovalPath(24, 35, 8, 6), '#b85a3a', 1.5, 2); }),
        ljuske: COAT('#2f9a7a', x => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) solid(x, ovalPath(14 + i * 6.4 + (j % 2) * 2, 15 + j * 7, 4, 4.4), j % 2 ? '#4ac09a' : '#2a8468', 1, 1.2); }),
        caj: cup('#a85a24'), medica: FLASK('#f0a828', x => flower(x, 24, 34, 6, '#fff6b0', '#e8842c', 7)), gibanica: x => { solid(x, P('M6 30L30 12L43 26L20 42Z'), '#f0c060', 1.9, 3); paint(x, P('M6 30L20 42V46L6 35Z'), '#fff2cc', 1.6); paint(x, P('M20 42L43 26V31L20 46Z'), '#e8a848', 1.6); for (const [a, b] of [[18, 27], [27, 21], [30, 30], [22, 35]]) oval(x, a, b, 2.6, 1.8, '#b8682a', 0); },
        gemist: x => { solid(x, P('M13 6H35L32 42Q24 46 16 42Z'), 'rgba(230,246,255,0.7)', 1.9, 1); paint(x, P('M14.4 16H33.6L31.4 41Q24 44 16.6 41Z'), '#f4e07a', 0); for (const [a, b, r] of [[20, 34, 2], [27, 28, 2.4], [22, 24, 1.6], [28, 37, 1.6]]) oval(x, a, b, r, r, 'rgba(255,255,255,0.9)', 0); line(x, [[17, 10], [19, 38]], 2, 'rgba(255,255,255,0.8)'); },
        jabuka: x => { solid(x, P('M24 15Q34 8 41 18Q44 34 30 43Q24 40 18 43Q4 34 7 18Q14 8 24 15Z'), '#e0302a', 1.9, 4, 0.28, 0.5); curve(x, 'M24 16Q23 9 27 4', 3, '#6a4426'); leaf(x, 26, 9, 14, 6, 0.1, '#6cb84c', 1.2); },
        strijele: x => { for (const a of [12, 21, 30]) { line(x, [[a + 8, 6], [a, 42]], 3.6, INK); line(x, [[a + 8, 6], [a, 42]], 1.8, '#e8c890'); solid(x, P(`M${a + 9} 2L${a + 4.6} 11L${a + 11.4} 12Z`), '#dce4f0', 1.2, 1); solid(x, P(`M${a - 4} 36L${a + 4} 38L${a + 2} 46L${a - 5} 44Z`), '#e63a30', 1.1, 1); } },
        knjiga_kugla: BOOK('#a8382c', ball), knjiga_slana: BOOK('#2f6ab0', flake), pevec: x => { x.translate(23, 44); x.scale(0.86, 0.86); Things.rooster(x, 0, 0, 1); }, jana: BELL(32), bara: BELL(37), mara: BELL(42),
        zub: x => solid(x, P('M12 6Q30 2 38 12Q38 34 20 45Q26 28 12 6Z'), '#fff2d0', 2, 4, 0.3, 0.6), zerava: fire, kamilica: daisy, kugla: ball, slana: flake,
        grom: x => { BELL(34)(x); x.translate(0, 8); for (const s of [-1, 1]) for (const r of [19, 24]) curve(x, `M${s * r} 0Q${s * (r + 4)} 12 ${s * r} 24`, 2.6, '#fff2a0'); }, vihor: x => { for (const [b, w] of [[13, 30], [22, 36], [31, 28]]) for (const [l, c] of [[6.4, INK], [3.6, '#cfeeff']]) curve(x, `M6 ${b}H${w}q8 -1 6 -7t-9 -1`, l, c); BELL(18)(x); },
        olovo: x => { BELL(40)(x); solid(x, P('M-7 33L0 46L7 33Z'), '#6a5ac8', 1.6, 1.4); },
        hp: x => solid(x, heartPath(24, 25, 19), '#e0302a', 2, 4, 0.28, 0.5), mp: x => solid(x, starPath(24, 26, 20), '#4a8ae0', 2, 3.4, 0.28, 0.5), sp: x => solid(x, P('M28 3L9 27H21L16 45L39 19H26L33 3Z'), '#5ab84a', 2, 3, 0.28, 0.5), gold: x => { for (const [a, b] of [[14, 34], [32, 35], [23, 22]]) { solid(x, ovalPath(a, b, 11, 9), '#f2bc34', 1.8, 2.6, 0.28, 0.5); solid(x, heartPath(a, b, 5), '#d8942a', 0.8, 0.6); } },
    };
    const icon = name => once('icon_' + name, 48, 48, ICONS[name]);

    // A map seen from above: soft patches in the colours of the ground, MINI pixels to the tile.
    const MINI = 8, maps = {};
    function mini(M) {
        if (maps[M.id]) return maps[M.id];
        const [c, x] = canvas(M.w * MINI, M.h * MINI, 1), C = ['#74b856', '#84c45c', '#f0d898', '#eec050', '#cfa468', '#c4b4ac', '#3f94cc', '#2f6e38', '#a8a294', '#b85a36', '#8a5a34', '#b8885a', '#c4965f', '#33222c', '#b4b890'];
        x.fillStyle = M.dark ? C[13] : C[0]; x.fillRect(0, 0, c.width, c.height);
        for (const t of M.dark ? [11, 12] : [1, 2, 14, 3, 4, 5, 6, 10, 7, 8, 9]) for (const [grow, col] of [[1.6, 'rgba(42,26,20,0.55)'], [0, C[t]]]) { if (grow && [0, 1, 5, 10, 12].includes(t)) continue; const p = new Path2D(); M.data.forEach((row, j) => row.forEach((v, i) => { if (v === t) { const a = (i + 0.5) * MINI, b = (j + 0.5) * MINI, r = MINI * 0.75 + grow; p.moveTo(a + r, b); p.arc(a, b, r, 0, TAU); } })); x.fillStyle = col; x.fill(p); }
        if (!M.dark) { const R = rng(3); M.trees.forEach(t => { if (!t.deco) solid(x, ovalPath(t.x / TILE * MINI, t.y / TILE * MINI - 3, 4 + R() * 2, 4 + R() * 2), t.t === 'pine' ? '#3a7a4a' : '#3f8a3e', 0.9, 1); }); }
        for (const o of M.objs) if (['church', 'hall', 'house1', 'house2', 'ducan', 'forge', 'foundry', 'market', 'klet', 'hut', 'ruin_tower', 'burrow'].includes(o.t)) { const a = o.x / TILE * MINI, b = o.y / TILE * MINI, s = o.t === 'hall' ? 1.5 : 1; x.save(); x.translate(a, b); x.scale(s, s); solid(x, boxPath(-11, -13, 22, 13), '#fdf0d4', 1.4, 1.4); solid(x, P('M-15 -12L0 -25L15 -12Z'), o.t === 'ruin_tower' ? '#8a8490' : '#d8482c', 1.4, 1.6); if (o.t === 'church') { solid(x, boxPath(-14, -32, 8, 32), '#fdf0d4', 1.3, 1.2); solid(x, P('M-16 -31L-10 -44L-4 -31Z'), '#3a9a6a', 1.3, 1); } x.restore(); }
        return maps[M.id] = c;
    }

    // the name of the game in carved letters
    const title = () => once('title', 620, 190, x => [...'POZOJ'].forEach((ch, i) => { x.save(); x.translate(66 + i * 122 - (i > 3 ? 20 : 0), 96 + Math.sin(i * 1.7) * 6); x.rotate(Math.sin(i * 2.3) * 0.05); x.scale(1.24, 1.24); x.translate(-64, -84); Brush.letter(x, 128, 160, ch, ['#f2bc34', '#e63a30', '#3a9ac0', '#e63a30', '#5ab04a'][i], i + 3); x.restore(); }));
    // Evening over the Drava: the old pozoj carries the bells away, and Dudek rings after him.
    function menuPicture() {
        const W2 = 1280, H2 = 960, [c, x] = canvas(W2, H2, 1.25), R = rng(77), tree = (k, a, b, s) => { const [, , , , d] = Things.PICTURES[k]; x.save(); x.translate(a, b); x.scale(s, s); d(x); x.restore(); };
        x.fillStyle = grad(x, 0, 0, 0, 520, '#1f3a86', '#7a4a9a', '#e8685a', '#ffc860'); x.fillRect(0, 0, W2, H2);
        glow(x, 960, 440, 330, 'rgba(255,240,170,0.95)', 'rgba(255,190,90,0)'); solid(x, ovalPath(960, 430, 74, 74), '#ffd84a', 3, 5);
        for (let i = 0; i < 7; i++) { const a = R() * W2, b = 60 + R() * 260; for (let k = 0; k < 6; k++) oval(x, a + k * 26 - 60, b + Math.sin(k * 1.3) * 9, 34, 12 + R() * 7, k % 2 ? 'rgba(255,180,170,0.55)' : 'rgba(255,220,190,0.6)', 0); }
        for (const [y, col, amp] of [[470, '#5a4a92', 60], [512, '#3a6a7a', 34]]) { x.beginPath(); x.moveTo(0, H2); for (let a = 0; a <= W2; a += 20) x.lineTo(a, y - Math.abs(Math.sin(a / 190 + y)) * amp - Math.sin(a / 47) * 6); x.lineTo(W2, H2); x.fillStyle = col; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
        solid(x, P('M-20 540Q340 500 700 536T1300 520V990H-20Z'), '#4f9a42', 2.4, 0);
        for (let i = 0; i < 12; i++) solid(x, P(`M${i * 112 - 30} ${566 + (i % 3) * 18}L${i * 112 + 74} ${552 + (i % 3) * 18}L${i * 112 + 96} ${592 + (i % 3) * 18}L${i * 112 - 20} ${608 + (i % 3) * 18}Z`), ['#e8b84a', '#8cc458', '#c8d86a', '#5fa548'][i % 4], 1.8, 2);
        solid(x, P('M-20 660Q300 610 620 668T1300 640V760Q960 720 640 772T-20 756Z'), grad(x, 0, 620, 0, 770, '#f0a878', '#4a90c8'), 2.6, 0); for (let i = 0; i < 46; i++) curve(x, `M${R() * W2} ${672 + R() * 66}q12 -6 24 0t24 0`, 2, 'rgba(255,240,210,0.6)');
        solid(x, P('M-20 770Q360 730 660 786T1300 744V990H-20Z'), '#3f8a3e', 2.6, 4);
        for (let i = 0; i < 260; i++) { const a = R() * W2, b = 800 + R() * 160; line(x, [[a, b], [a + R() * 6 - 3, b - 10]], 1.8, R() < 0.5 ? '#74c050' : '#2c6634'); }
        tree('poplar', 1130, 800, 1.3); tree('poplar', 1190, 810, 1.1); tree('church', 940, 832, 1.15); tree('house2', 1150, 852, 1.05); tree('willow', 70, 830, 1.5); tree('apple', 690, 836, 1.1);
        for (let i = 0; i < 60; i++) { const a = R() * W2, b = 880 + R() * 70; flower(x, a, b, 5 + R() * 4, ['#e8483a', '#fff6e4', '#f6d23c', '#b87ae0', '#5a8ae8'][i % 5], '#f0a020'); }
        x.save(); x.translate(560, 36); x.scale(1.4, 1.4); Pozoj.draw(x, 'old', 'fly1'); x.restore();
        x.save(); x.translate(330, 930); x.scale(3.1, 3.1); x.translate(-Figures.AX, -Figures.AY); Figures.draw(x, 'dudek', 'shout', 'fork'); x.translate(Figures.AX - 24 + 9, Figures.AY - 63.5 + 11); x.rotate(0.4); Things.bell(x, 17, true); x.restore();
        return c.toDataURL('image/jpeg', 0.9);
    }
    return { ORIGIN, generate, figure, pozoj, pozojFrame, face, icon, mini, MINI, title, menuPicture };
})();
