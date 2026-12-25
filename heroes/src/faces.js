// The heroes: their portraits, and how they ride over the map. Also the pictures of creatures on the
// map and in the lists of the town. Bodies and faces come from figures.js.
const Faces = (() => {
    const { INK, rng, pick, shade, grad, glow, P, ovalPath, paint, solid, oval, line, curve, starPath, leaf, flower } = Brush;
    const { kit, LOOKS } = Figures, { GOLD, STEEL, MOOD, at } = kit;

    // ---- hair and hats, round a face at 0, 0 -------------------------------------------------------
    const HATS = {
        none() {},
        helm(x, c, trim, plume) { if (plume) kit.plume(x, -1, -20, 26, plume, 0); solid(x, P('M-14.6 -5Q-14 -24 1 -25Q14.6 -24 15 -5Q0 -10 -14.6 -5Z'), c, 1.9, 3, 0.3, 0.6); paint(x, P('M-15 -8.6Q0 -13.6 15 -8.6L15 -4.6Q0 -9.6 -15 -4.6Z'), trim, 1.1); solid(x, ovalPath(0.6, -20, 3, 2.8), trim, 1.1, 0.9); },
        crown(x, c) { solid(x, P('M-13 -9L-15 -21L-7.6 -15.4L-2.6 -25L2.6 -16L9 -24L10.4 -15L15.6 -20L14 -8Q0 -14 -13 -9Z'), c, 1.6, 1.8); for (const [a, k] of [[-7, '#e23a34'], [0.8, '#3a72cc'], [8.4, '#e23a34']]) solid(x, ovalPath(a, -13, 2, 2.1), k, 0.9, 0.6); },
        band(x, c, trim) { curve(x, 'M-12.6 -7Q0 -13 13.4 -6.6', 4.6, INK); curve(x, 'M-12.6 -7Q0 -13 13.4 -6.6', 2.8, c); solid(x, ovalPath(3, -10, 2.6, 2.8), trim, 1, 0.7); },
        wreath(x, c, trim) { for (let i = 0; i < 9; i++) { const t = i / 8, a = -13 + t * 27, b = -7 - Math.sin(t * Math.PI) * 5.4; leaf(x, a, b, 8, 3.2, -1.9 + t * 1.1, i % 2 ? '#5aa844' : '#7cc850', 0.9); } for (const [a, b] of [[-8, -11], [1, -13.6], [9, -10.6]]) flower(x, a, b, 3.8, trim); },
        wizard(x, c, trim) { solid(x, P('M-15 -9Q-8 -28 -10 -44Q-18 -50 -24 -45Q-14 -60 1 -50Q11 -28 16 -9Z'), c, 1.9, 3.2); solid(x, P('M-25 -5Q-10 -15 2 -14Q16 -14 26 -5Q12 -7 0 -6.4Q-13 -7 -25 -5Z'), shade(c, 1.1), 1.8, 1.6); curve(x, 'M-15 -13Q0 -18.6 16 -12.6', 4, INK); curve(x, 'M-15 -13Q0 -18.6 16 -12.6', 2.4, trim); for (const [a, b, r] of [[-3, -26, 4], [5, -22, 2.4], [-5, -39, 2.8]]) paint(x, starPath(a, b, r), '#ffe88a', 0.8); },
        horns(x, c) { for (const s of [-1, 1]) solid(x, P(`M${s * 5 + 1} -12Q${s * 15} -14 ${s * 17} -30Q${s * 24} -14 ${s * 11.5} -4Z`), c, 1.7, 1.8); },
        horned(x, c, trim) { for (const s of [-1, 1]) solid(x, P(`M${s * 10} -10Q${s * 24} -10 ${s * 23} -28Q${s * 16} -20 ${s * 8} -19Z`), '#f0dcae', 1.6, 1.8); HATS.helm(x, c, trim); },
        pelt(x, c) { solid(x, P('M-19 8Q-20 -12 -12 -20L-15 -29L-6 -24Q2 -27 9 -23L16 -28L15 -17Q20 -8 17 2Q14 -8 6 -10Q-4 -12 -10 -6Q-12 2 -12 12Z'), c, 1.8, 3); for (const a of [-4, 7]) oval(x, a, -18, 1.6, 2, INK, 0); solid(x, ovalPath(2, -12.6, 3, 2), '#3a2430', 1, 0.6); },
        goggles(x, c) { solid(x, P('M-14 -7Q-15 -22 0 -23Q14 -22 14 -7Q0 -12 -14 -7Z'), c, 1.8, 2.6); curve(x, 'M-14 -9Q0 -14 14 -9', 4, INK); curve(x, 'M-14 -9Q0 -14 14 -9', 2.4, '#7a4424'); for (const a of [-4, 7]) { solid(x, ovalPath(a, -13, 5.2, 4.8), GOLD, 1.3, 1); oval(x, a, -13, 3.2, 3, '#8fd8f0', 0.8); } },
    };
    const HAIR = {
        short: [(x, c) => solid(x, ovalPath(-1, -5, 14.4, 12.4), c, 1.8, 2), (x, c) => solid(x, P('M-12 -2Q-16 -14 -5 -18Q9 -21 13.6 -6Q6 -11 0 -9Q-7 -9 -12 -2Z'), c, 1.5, 1.8)],
        long: [(x, c) => solid(x, P('M-4 -18Q-19 -14 -17 6Q-20 20 -14 30L14 30Q19 16 15 2Q16 -14 -4 -18Z'), c, 1.8, 2.6), (x, c) => solid(x, P('M-10.6 5Q-15 -10 -4 -16.6Q9 -20 14 -5Q7 -7 3 -11Q-2 -5.6 -7.6 -4.6Q-9.6 0 -10.6 5Z'), c, 1.5, 1.8)],
        braids: [(x, c) => solid(x, ovalPath(-1, -5, 14.4, 12.6), c, 1.8, 2), (x, c, bow) => { solid(x, P('M-11 0Q-15 -12 -2 -17Q12 -18 13.8 -4Q9 -8 1.6 -12Q-5 -7 -11 0Z'), c, 1.5, 1.8); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) solid(x, ovalPath(s * (14 + i * 0.4) + 0.6, 5 + i * 5.4, 4.2 - i * 0.3, 3.8), i % 2 ? shade(c, 1.12) : c, 1.2, 1.2); flower(x, s * 15.6 + 0.6, 31, 4, bow); } }],
        bald: [() => {}, () => {}],
        shaved: [(x, c, skin) => { solid(x, ovalPath(0.6, -6, 13.4, 12.6), skin, 1.8, 2); }, (x, c, bow, skin) => { solid(x, P('M-11.6 -4Q-13 -18.4 1 -18.6Q14 -18.4 13.8 -4Q1 -13 -11.6 -4Z'), skin, 0); curve(x, 'M-12.8 -5Q-13 -18.4 1 -18.6Q14 -18.4 14 -5', 1.8, INK); for (let i = 0; i < 5; i++) leaf(x, -1, -16, 22 - i * 2, 5, -1.35 - i * 0.36, i % 2 ? shade(c, 1.3) : c, 1.2); }],
        flames: [(x, c) => { for (let i = 0; i < 8; i++) leaf(x, 0, -6, 30, 8, -0.4 - i * 0.42, i % 2 ? shade(c, 1.35) : c, 1.4); }, (x, c) => solid(x, P('M-10 -3Q-12 -16 0 -17Q12 -17 13 -5Q8 -11 3.6 -7Q-3 -12 -10 -3Z'), c, 1.4, 1.4)],
        spun: [(x, c) => { solid(x, ovalPath(-1, -6, 14.8, 13), c, 1.8, 2); solid(x, ovalPath(-7, -21, 7, 6.4), c, 1.6, 2); }, (x, c) => solid(x, P('M-11 1Q-14 -12 -2 -16.6Q11 -18 13.8 -4Q6 -12 -2 -10Q-8 -7 -11 1Z'), c, 1.5, 1.8)],
    };
    const hooded = (x, c, trim) => { solid(x, P('M-18 20Q-22 -10 -11 -21Q-4 -28 5 -24Q18 -15 16 2L19 20Z'), c, 2, 3); paint(x, P('M-10 20Q-13 -8 -3 -14.6Q8 -18 14 -4L15 20Z'), shade(c, 0.45), 1.2); return () => { for (const [w, k] of [[3, INK], [1.6, trim]]) curve(x, 'M-11 19Q-13.6 -9 -3 -15.4Q8 -18.6 14.6 -4.6L15.4 18', w, k); }; };
    const beard = (x, c, l) => { solid(x, P(`M-12 1Q-14 ${l * 0.66} -1 ${l}Q3 ${l + 3} 7 ${l - 1}Q16 ${l * 0.6} 14 2Q10 9 4.6 7.4Q-2 9.4 -12 1Z`), c, 1.6, 2.2, 0.2, 0.3); for (const [a, k] of [[-6, 0.6], [0.6, 0.8], [7, 0.66]]) curve(x, `M${a} 12Q${a - 1.4} ${l * 0.6} ${a * 0.6 + 1.6} ${l * k}`, 1, shade(c, 0.66)); };

    // ---- who they are ---------------------------------------------------------------------------------
    const SKINS = ['#fbd4b0', '#f4bd90', '#e8aa78', '#c8845a'], HAIRS = ['#6a3e20', '#2a1c18', '#e8b84a', '#b8562a', '#a89c94', '#8a5a2c'];
    // m and f: hats of the men and the women; cloth: what they wear; wear: plate, robe, fur or coat
    const CLASS = {
        knight: { m: ['helm', 'crown', 'helm'], f: ['helm', 'crown', 'band'], hat: STEEL, wear: 'plate', cloth: ['#3a68c0', '#c8342c', '#fbf4e4'] },
        cleric: { m: ['none', 'hood', 'band'], f: ['hood', 'band', 'wreath'], hat: '#fbf4e4', wear: 'robe', cloth: ['#fbf4e4', '#9a6838', '#3a68c0'], tonsure: true },
        ranger: { m: ['wreath', 'hood', 'band'], f: ['band', 'hood', 'wreath'], hat: '#3a7a3e', wear: 'coat', cloth: ['#4e9a40', '#2a7a6a', '#8a6a34'], ears: 12 },
        druid: { m: ['wreath', 'hood', 'wreath'], f: ['wreath', 'wreath', 'hood'], hat: '#5a8a3c', wear: 'robe', cloth: ['#7a9a3c', '#3f8a5a', '#a8743a'], ears: 8 },
        alchemist: { m: ['goggles', 'goggles', 'none'], f: ['goggles', 'band', 'goggles'], hat: '#a86c38', wear: 'coat', cloth: ['#6a5ab8', '#4a8ab0', '#b0703a'] },
        wizard: { m: ['wizard'], f: ['wizard', 'crown', 'wizard'], hat: '#6a42b0', wear: 'robe', cloth: ['#7448b8', '#3a62b8', '#b03070'], old: true },
        demoniac: { m: ['horns', 'horned', 'horns'], f: ['horns'], hat: '#f0dcae', wear: 'plate', cloth: ['#8a2430', '#5a2438', '#c2502a'], skins: ['#e0533a', '#cc2f3c', '#c8683e'], evil: '#ffe04a' },
        heretic: { m: ['hood', 'horns', 'hood'], f: ['hood', 'horns', 'band'], hat: '#8a1c2c', wear: 'robe', cloth: ['#a82a2c', '#5a1c34', '#d8642a'], skins: ['#f0b498', '#e0533a', '#d8a088'] },
        deathknight: { m: ['helm', 'crown', 'helm'], f: ['helm', 'crown', 'hood'], hat: '#5a5870', wear: 'plate', cloth: ['#4a3a6a', '#2c2a40', '#5a2478'], skins: ['#dcdce4', '#c8d0cc'], evil: '#b8ff90', pale: true },
        necromancer: { m: ['hood', 'none', 'hood'], f: ['hood', 'crown', 'none'], hat: '#4a3a7a', wear: 'robe', cloth: ['#54428a', '#2f5a4a', '#6a2a5a'], skins: ['#d4dcd4', '#e4e0ea', '#c4d0b8'], pale: true },
        barbarian: { m: ['horned', 'pelt', 'none'], f: ['band', 'horned', 'pelt'], hat: '#a8804e', wear: 'fur', cloth: ['#8a5a34', '#a8442c', '#6a5a3a'], wild: true },
        battlemage: { m: ['pelt', 'band', 'none'], f: ['band', 'none', 'pelt'], hat: '#c8382a', wear: 'fur', cloth: ['#c8502a', '#5a7a3a', '#7a4a8a'], skins: ['#9cbc58', '#86aa4c', '#c8845a'], tusks: true, wild: true },
    };
    // the heroes of a class come in turns, a man and then a woman, but for these
    const WOMEN = { druid: [1, 2, 4], heretic: [0, 3, 5] };

    // idx: the hero's number, six to a class in the order of HERO_NAMES; w x h: 58 x 64
    function portrait(x, idx, cls, w, h) {
        const i = idx % 6, C = CLASS[cls], her = (WOMEN[cls] || [1, 3, 5]).includes(i), n = Math.floor(i / 2), R = rng(idx * 7919 + 17), F = Builds.STYLE[CLASSES[cls].faction], land = Field.LANDS[FACTIONS[CLASSES[cls].faction].terrain];
        const skin = pick(R, C.skins || SKINS), hair = C.old && !her ? pick(R, ['#fff', '#d8d4dc', '#b8b0b8']) : C.pale ? pick(R, ['#22202c', '#e4e0ea', '#5a5664']) : C.evil ? pick(R, ['#2a1420', '#7a1c14', '#2a1c18']) : HAIRS[(idx * 5 + n) % HAIRS.length];
        const cloth = C.cloth[n], L = { skin, hair, iris: pick(R, ['#3a2a2a', '#2a62a8', '#2a7a3a', '#7a4a1a']), eye: C.evil, cheek: C.pale ? 'rgba(130,110,180,0.35)' : C.tusks ? 'rgba(20,60,10,0.35)' : undefined, face: her ? 'soft' : C.wild ? 'jaw' : pick(R, ['round', 'chin', 'round']) };
        // behind them the sky and the fields of their land
        x.fillStyle = grad(x, 0, 0, 0, h, ...land.sky); x.fillRect(0, 0, w, h); glow(x, 46, 13, 20, 'rgba(255,240,190,0.8)', 'rgba(255,230,160,0)');
        for (const [d, k] of [['M0 36Q20 24 58 33V64H0Z', 1], ['M0 44Q34 32 58 42V64H0Z', 2]]) { const p = P(d), c = land.hills[k]; x.save(); x.clip(p); for (let j = 0; j < 8; j++) paint(x, P(`M${j * 9 - 6} 20L${j * 9 + 4} 20L${j * 9 + 1} 66L${j * 9 - 12} 66Z`), c[j % c.length], 0.6, 'rgba(50,50,30,0.5)'); x.restore(); paint(x, p, null, 1); }
        // shoulders
        const k = 1.12; x.save(); x.translate(28, 32); x.scale(k, k);
        const bust = P(her ? 'M-20 31Q-20 19 -9 16L9 16Q20 19 21 31Z' : 'M-26 31Q-26 18 -11 15L11 15Q26 18 27 31Z'), hat = (her ? C.f : C.m)[n % (her ? C.f : C.m).length];
        const [back, front] = HAIR[her ? pick(R, C.evil ? ['flames', 'long'] : C.wild ? ['braids', 'long'] : ['long', 'braids', 'spun']) : C.tonsure && hat === 'none' ? 'bald' : hat === 'none' && C.wild ? 'shaved' : 'short'];
        if (hat !== 'hood') back(x, hair, skin);
        solid(x, bust, C.wear === 'plate' ? STEEL : cloth, 1.7, 3); x.save(); x.clip(bust);
        if (C.wear === 'plate') { paint(x, P('M-9 14L0 31L11 14Z'), cloth, 1.2); for (const s of [-1, 1]) { solid(x, ovalPath(s * 19, 25, 9, 8), C.pale ? '#7a7890' : STEEL, 1.4, 2, 0.3, 0.6); curve(x, `M${s * 12} 21Q${s * 19} 16 ${s * 26} 21`, 1.4, GOLD); } }
        else if (C.wear === 'fur') { for (let j = 0; j < 15; j++) leaf(x, -24 + j * 3.5, 19 + Math.abs(j - 7) * 0.8, 9, 4, 1.57 + (j - 7) * 0.05, j % 2 ? '#c89a64' : '#a87848', 0.8); }
        else { paint(x, P('M-8 14L1 28L10 14L6 13L1 21L-4 13Z'), F.trim, 1.1); for (const s of [-1, 1]) flower(x, s * 14, 25, 4, s > 0 ? '#e8412e' : '#fff6fa'); }
        x.restore(); paint(x, bust, null, 1.7);
        solid(x, P('M-6 8H7V16Q1 21 -6 16Z'), shade(skin, 0.88), 1.4, 1.6);
        // the head
        const rim = hat === 'hood' ? hooded(x, C.hat, F.trim) : null;
        if (rim) { x.translate(1.4, 1.2); x.scale(0.9, 0.92); }
        kit.face(x, L); if (C.ears) solid(x, P(`M-8 -3L${-10 - C.ears} -11Q${-9 - C.ears * 0.6} 4 -8 6Z`), skin, 1.6, 1.6); else if (!rim && !her) kit.ear(x, L);
        kit.eyes(x, L, MOOD.calm); if (her) for (const e of [-1, 8.4]) curve(x, `M${e - 3.4} -4Q${e} -7.4 ${e + 3.6} -4.4`, 1.6, INK);
        kit.mouth(x, MOOD.calm, her ? 8.8 : 9.4, 0.85); if (her) curve(x, 'M1 9.8Q4 12.2 7 9.4', 2.2, C.pale ? '#8a4a7a' : '#d83a44'); kit.nose(x, L, her ? 2.6 : 3.8, her ? 2.4 : 3.4);
        if (C.tusks) for (const a of her ? [8] : [-1, 8.6]) solid(x, P(`M${a} 12Q${a - 1} 6 ${a + 1} 3.4Q${a + 3} 7 ${a + 3} 11.6Z`), '#fff4d4', 1, 0.8);
        if (!her && (C.old || R() < 0.62)) { if (C.old || C.wild || R() < 0.4) beard(x, hair, C.old ? 32 : 22); kit.whiskers(x, shade(hair, 1.16)); if (C.old || C.wild) kit.nose(x, L); }
        if (C.wild && R() < 0.7) for (const b of [1, 4.4]) line(x, [[-9, b], [-4, b + 1.4]], 1.7, '#c8302a');
        front(x, hair, F.trim, skin); if (C.tonsure && hat === 'none') solid(x, P('M-13 -9Q-17 0 -12 8Q-8 8 -8.6 1Q-9 -4 -7 -7Q3 -11 9 -7L13 -3Q16 -8 12.6 -12Q0 -16.6 -13 -9Z'), hair, 1.4, 1.5);
        if (rim) rim(); else HATS[hat](x, C.hat, hat === 'wreath' ? pick(R, ['#fff6fa', '#e8412e', '#f2a0c0']) : F.trim, cls === 'knight' || cls === 'deathknight' ? cloth : null);
        x.restore();
        for (const [q, c] of [[4.4, INK], [2.6, GOLD]]) { x.lineWidth = q; x.lineJoin = 'miter'; x.strokeStyle = c; x.strokeRect(1.4, 1.4, w - 2.8, h - 2.8); }
    }

    // ---- on the map -------------------------------------------------------------------------------------
    const HEROW = 82, HEROH = 92;
    // a hero in the colour of the player, with the flag behind the saddle
    function mounted(scene, color, pose = 'idle0') {
        const key = `hero_${color}_${pose}`; if (scene.textures.exists(key)) return key;
        const c = PLAYER_COLORS[color].css, base = LOOKS.champion, L = { ...base, mc: '#a8622e', mane: '#4a2818', c1: c, plume: c, rider: { ...base.rider, c1: c, plume: c, shield: c, cape: c, weapon: null } }, p = { ...Poses.beast(pose), t: 3 };
        return Brush.sprite(scene, key, HEROW, HEROH, x => {
            x.translate(38, HEROH - 6); x.scale(0.67, 0.67); oval(x, 0, 0, 34, 7, 'rgba(24,40,36,0.4)', 0);
            for (const [w, k] of [[4.6, INK], [2.6, '#e8c890']]) line(x, [[-12, -40], [-16, -122]], w, k);
            solid(x, P('M-16 -121Q-30 -128 -40 -119Q-46 -114 -54 -118L-48 -108L-54 -97Q-44 -94 -36 -99Q-28 -104 -15 -98Z'), c, 1.8, 2.6); solid(x, Brush.heartPath(-31, -110, 5), '#fff6e0', 1.1, 0.8);
            kit.ride(x, L, pose, p);
        }, 2.4);
    }
    // a creature on a card 150 wide and 140 high, with its feet 6 above the lower edge
    const CARD = [150, 140];
    function creature(scene, cid) {
        const key = 'cr_' + cid; if (scene.textures.exists(key)) return key;
        const L = LOOKS[cid], [l, r, t] = L.box, four = L.beast || L.rides, mid = (r - l) * (four ? 0.35 : 0.1), k = Math.min(1.9, 132 / (t * (four ? 0.94 : 0.9)), four ? 156 / (l + r) : 2) * Math.min(1, 0.72 + L.s * 0.24);
        return Brush.sprite(scene, key, ...CARD, (x, w, h) => { x.translate(w / 2 - mid * k, h - 6); x.scale(k, k); oval(x, 0, 0, (L.wide || (four ? 34 : 19)) * 0.95, 5, 'rgba(20,30,34,0.35)', 0); Figures.draw(x, cid, 'idle0'); }, 5);
    }
    return { portrait, mounted, creature };
})();
