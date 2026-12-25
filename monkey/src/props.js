// The things one can take, push and use: their pictures in a room (pr_...) and in the pocket (it_...).
// Sizes and origins are what the props in data.js expect.
const Props = (() => {
    const { INK, TAU, rng, grad, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, heartPath, leaf, flower, limb, inked, text } = Brush;

    const steam = (x, a, b, h) => curve(x, `M${a} ${b}q-5 ${-h * 0.25} 0 ${-h * 0.5}t0 ${-h * 0.5}`, 2, 'rgba(255,255,255,0.85)');
    function sausage(x) {
        // laid out in 72 x 56
        inked(x, 'M6 42L13 36M66 24L60 27', 1.8, '#f0dcb0', 3.4);
        solid(x, P('M12 38Q6 28 16 23Q34 14 54 20Q64 24 60 32Q56 39 46 34Q34 30 24 38Q16 44 12 38Z'), '#7a2226', 2.2, 3.4);
        curve(x, 'M17 30Q32 20 50 24', 2.6, 'rgba(255,190,170,0.6)');
        for (const [a, b] of [[22, 33], [34, 27], [44, 29], [53, 27]]) oval(x, a, b, 1.5, 1.2, '#f0b8a0', 0);
    }
    // a pumpkin pie in its tin, its rim r wide
    function pie(x, cx, cy, r) {
        solid(x, P(`M${cx - r} ${cy}L${cx - r * 0.8} ${cy + r * 0.42}Q${cx} ${cy + r * 0.52} ${cx + r * 0.8} ${cy + r * 0.42}L${cx + r} ${cy}Z`), '#b8c0cc', 2, 2);
        solid(x, ovalPath(cx, cy, r, r * 0.3), '#e8a850', 2, 2); const f = ovalPath(cx, cy - 0.5, r * 0.84, r * 0.22); paint(x, f, '#f08a24', 1.4);
        x.save(); x.clip(f); for (let i = -4; i < 5; i++) { line(x, [[cx + i * r * 0.24 - 6, cy - r * 0.3], [cx + i * r * 0.24 + 6, cy + r * 0.3]], 3, '#ffd488'); line(x, [[cx + i * r * 0.24 + 6, cy - r * 0.3], [cx + i * r * 0.24 - 6, cy + r * 0.3]], 1.4, 'rgba(150,70,10,0.5)'); } x.restore();
        for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; oval(x, cx + Math.cos(t) * r * 0.93, cy + Math.sin(t) * r * 0.27, r * 0.09, r * 0.06, '#f6c878', 0.9); }
    }
    function pot(x) {
        solid(x, P('M18 20Q6 28 9 40Q12 51 24 53H48Q60 51 63 40Q66 28 54 20Z'), '#c06a34', 2.2, 4);
        curve(x, 'M10 34Q36 41 62 34', 2.4, '#fff0c8'); for (let i = 0; i < 5; i++) flower(x, 18 + i * 9, 44 + (i % 4 ? 1 : -1), 3.4, i % 2 ? '#f6c42c' : '#fff6e4');
        solid(x, ovalPath(36, 20, 21, 6), '#7a3a1c', 2, 1.4);
        for (const [a, b] of [[22, 18], [31, 20], [41, 20], [50, 18], [27, 13], [36, 14], [45, 13], [36, 8]]) { solid(x, ovalPath(a, b, 6, 4.4), '#ffd23c', 1.4, 1.6); oval(x, a - 1.4, b - 1.2, 1.6, 0.8, 'rgba(255,255,255,0.8)', 0); }
    }
    function hen(x) {
        solid(x, P('M9 32Q14 22 26 24Q38 24 44 14Q50 6 58 12Q62 16 58 22L56 30Q54 48 34 48Q14 48 9 32Z'), '#ffe034', 2.2, 4);
        solid(x, P('M50 9Q48 2 53 5Q55 0 58 5Q63 3 61 11Z'), '#e8322a', 1.5, 1); solid(x, P('M60 15L70 19L59 21Z'), '#f08a24', 1.5, 1); oval(x, 55, 15, 3, 3.4, '#fff', 1.2); oval(x, 56, 15.4, 1.5, 1.8, INK, 0);
        solid(x, P('M18 32Q28 26 38 32Q34 42 22 40Z'), '#f6c020', 1.6, 2); for (const a of [28, 38]) { solid(x, P(`M${a} 46L${a - 3} 54H${a + 6}Z`), '#f08a24', 1.4, 1); }
        curve(x, 'M14 34Q18 28 26 27', 2.4, 'rgba(255,255,255,0.7)');
    }
    function map(x) {
        solid(x, P('M8 10L24 6L42 11L62 6L65 46L46 51L28 46L10 51Z'), '#f4e2ae', 2.2, 2.4);
        for (const d of ['M24 6L28 46', 'M42 11L46 51']) curve(x, d, 1.2, 'rgba(140,90,40,0.55)');
        curve(x, 'M12 22Q24 14 34 22T62 18', 3, '#5aaad8'); x.setLineDash([4, 4]); curve(x, 'M17 42Q26 32 36 38T50 32', 2, '#8a4a24'); x.setLineDash([]);
        line(x, [[48, 26], [57, 35]], 3.6, '#d62a22'); line(x, [[57, 26], [48, 35]], 3.6, '#d62a22'); Motifs.crown(x, [[20, 31, 4.4, 5]], 8, 2.6, rng(2), undefined, 1.2);
    }
    function deed(x) {
        solid(x, boxPath(11, 8, 50, 42, 3), '#8a2a24', 2.2, 3); paint(x, boxPath(57, 11, 5, 37, 1), '#fff4d8', 1.4);
        paint(x, boxPath(15, 12, 39, 34, 2), null, 1.5, '#ffd84a'); text(x, 'GRUNT', 34.5, 23, 9.4, '#ffd84a', null); solid(x, heartPath(34.5, 36, 6), '#ffd84a', 1.2, 1);
    }

    const ICONS = {
        dinari(x) {
            for (const [a, b] of [[27, 33], [46, 24]]) { solid(x, ovalPath(a, b, 17, 17), '#f6c83c', 2.2, 3.4); oval(x, a, b, 12, 12, null, 1.4, '#a8741a'); text(x, '1', a, b + 1, 16, '#8a5a14', null); curve(x, `M${a - 10} ${b - 8}q4 -5 9 -5`, 2, 'rgba(255,255,255,0.8)'); }
        },
        krvavica: sausage,
        mak(x) {
            for (const [a, b] of [[18, 22], [36, 15], [54, 23]]) { inked(x, `M${a} ${b + 6}Q${(a + 36) / 2} 40 36 53`, 2.2, '#4a9a38', 4); }
            leaf(x, 30, 42, 15, 4, -2.6, '#5cac3e', 1); leaf(x, 41, 42, 15, 4, -0.5, '#5cac3e', 1); for (const [a, b] of [[18, 21], [54, 22], [36, 14]]) Motifs.poppy(x, a, b, 11);
        },
        krvavica_mak(x) { sausage(x); const R = rng(4); for (let i = 0; i < 22; i++) oval(x, 16 + R() * 40, 24 + R() * 9, 1.2, 1.2, '#1c1c34', 0); Motifs.poppy(x, 55, 15, 9); },
        pita(x) { pie(x, 36, 32, 30); for (const a of [26, 36, 46]) steam(x, a, 20, 14); },
        lopata(x) {
            limb(x, [[10, 48], [46, 18]], [6, 6], '#b87840', 2); limb(x, [[5, 43], [14, 53]], [5, 5], '#b87840', 1.8);
            solid(x, P('M40 14L52 28L64 24Q70 12 66 4Q56 2 46 6Z'), '#b4bccc', 2.2, 3); curve(x, 'M50 20L62 8', 1.8, 'rgba(255,255,255,0.8)');
        },
        karta: map, lonac: pot,
        rupec(x) {
            solid(x, P('M6 12Q36 4 66 12Q56 36 36 52Q16 36 6 12Z'), '#24408a', 2.2, 3); curve(x, 'M12 16Q36 9 60 16Q52 34 36 46Q20 34 12 16Z', 1.4, '#8ab4f0');
            flower(x, 36, 24, 8, '#fff6e4'); for (const [a, b] of [[21, 19], [51, 19], [36, 39]]) flower(x, a, b, 4.6, '#fff6e4'); for (const [a, b, r] of [[27, 27, 2.4], [45, 27, 0.6]]) leaf(x, a, b, 9, 3, r, '#6cb84c', 0.8);
        },
        rakija(x) {
            const b = P('M30 12H42V18Q54 24 54 36V48Q54 53 48 53H24Q18 53 18 48V36Q18 24 30 18Z'); solid(x, b, '#dff0f4', 2.2, 3); x.save(); x.clip(b); x.fillStyle = 'rgba(250,206,90,0.85)'; x.fillRect(16, 28, 40, 28); x.restore(); paint(x, b, null, 2.2);
            solid(x, boxPath(30, 3, 12, 11, 2), '#c89a5a', 1.8, 1.4); solid(x, boxPath(22, 32, 28, 15, 2), '#fff8e4', 1.6, 1.2); solid(x, ovalPath(36, 39.5, 4.6, 5.4), '#6a3aa0', 1.2, 1.2); leaf(x, 37, 35, 8, 2.8, -0.5, '#5cac3e', 0.8); curve(x, 'M22 34V46', 2, 'rgba(255,255,255,0.9)');
        },
        kokos: hen, gruntovnica: deed,
    };

    function jug(x, a, b, s) {
        x.save(); x.translate(a, b); x.scale(s, s); inked(x, 'M9 -18Q19 -16 9 -5', 2.6, '#c8602c', 5);
        solid(x, P('M-6 -24H7L6 -18Q13 -10 8 0H-8Q-13 -10 -6 -18Z'), '#d87038', 1.8, 2.4); curve(x, 'M-10 -8Q0 -5 10 -8', 1.8, '#fff0c8'); flower(x, 0, -11.6, 3, '#fff0c8', '#f6c42c'); x.restore();
    }
    function glass(x, a, b, col = '#f0c040') { solid(x, P(`M${a - 5} ${b - 17}H${a + 5}L${a + 4} ${b}H${a - 4}Z`), 'rgba(226,242,250,0.9)', 1.6, 1.4); paint(x, P(`M${a - 4.6} ${b - 11}H${a + 4.6}L${a + 4} ${b - 0.6}H${a - 4}Z`), col, 0.8); }

    const ROOM = {
        // the bar and the table stand in front of the people behind them
        sank: [360, 150, x => {
            solid(x, boxPath(8, 32, 344, 116, 3), '#9a5c32', 2.6, 4);
            for (let i = 0; i < 4; i++) {
                const a = 20 + i * 82; solid(x, boxPath(a, 46, 74, 90, 4), '#c0804a', 2, 3); paint(x, boxPath(a + 5, 51, 64, 80, 3), null, 1.4, '#ffd84a');
                for (const [r, u, v] of [[0.7, 12, 10], [2.4, -12, 10], [-0.7, 12, -10], [-2.4, -12, -10]]) leaf(x, a + 37 + u, 91 + v, 17, 5, r, '#5cac3e', 1.1); solid(x, heartPath(a + 37, 64, 6), '#e63a30', 1.3, 1); solid(x, heartPath(a + 37, 120, 6), '#e63a30', 1.3, 1); flower(x, a + 37, 91, 14, i % 2 ? '#2f68c8' : '#e63a30', '#ffe070', 6);
            }
            solid(x, boxPath(0, 18, 360, 16, 5), '#d89a58', 2.6, 2.6); curve(x, 'M10 24H350', 1.2, 'rgba(255,240,200,0.7)');
            jug(x, 300, 20, 0.8); glass(x, 60, 19); glass(x, 76, 20, '#c8324a'); solid(x, boxPath(262, 13, 20, 7, 2), '#fff6e4', 1.4, 1);
        }],
        stol: [300, 110, x => {
            for (const a of [16, 268]) solid(x, P(`M${a} 44H${a + 18}L${a + 14} 108H${a + 4}Z`), '#8a5230', 2.2, 2.4);
            solid(x, polyPath([[18, 9], [282, 9], [297, 35], [3, 35]]), grad(x, 0, 9, 0, 35, '#e0a462', '#c4844a'), 2.4, 2.4); solid(x, boxPath(3, 35, 294, 11, 2), '#9a5c32', 2.2, 2);
            const c = P('M100 9H200L208 36V62Q199 70 190 62Q181 70 172 62Q163 70 154 62Q145 70 136 62Q127 70 118 62Q109 70 92 62V36Z'); solid(x, c, '#fffaf0', 2, 2.4); x.save(); x.clip(c);
            for (let i = 0; i < 9; i++) curve(x, `M${104 + i * 12} 9L${97 + i * 13.4} 36V72`, 4, 'rgba(224,42,42,0.75)'); for (const b of [14, 23, 32, 44, 56]) line(x, [[88, b], [212, b]], 4, 'rgba(224,42,42,0.55)'); x.restore(); paint(x, c, null, 2);
            jug(x, 66, 26, 0.84); glass(x, 150, 24); glass(x, 208, 25);
        }],
        tanjur: [80, 34, x => { solid(x, ovalPath(40, 20, 35, 11), '#fffaf0', 2, 2.4); oval(x, 40, 19, 24, 6.6, '#f0e8da', 1.2, 'rgba(120,90,70,0.6)'); for (let i = 0; i < 10; i++) { const t = i / 10 * TAU; oval(x, 40 + Math.cos(t) * 29.6, 19.6 + Math.sin(t) * 8.6, 1.8, 1.2, i % 2 ? '#2f68c8' : '#e63a30', 0); } }],
        krvavica: [60, 24, x => { x.translate(0, -8); x.scale(0.82, 0.76); sausage(x); }],
        kokos: [70, 60, x => { curve(x, 'M36 0V22', 2.2, INK); x.translate(0, 6); x.scale(0.96, 0.96); hen(x); }],
        pita: [76, 30, x => pie(x, 38, 13, 34)],
        para: [40, 40, x => { for (const a of [11, 21, 31]) steam(x, a, 38, 34); }],
        vrata_zatv: [146, 152, x => {
            for (let i = 0; i < 6; i++) solid(x, boxPath(2 + i * 23.7, 2, 23.7, 148), ['#b06a38', '#c07a42', '#a86232'][i % 3], 1.6, 2);
            const z = polyPath([[8, 118], [8, 132], [138, 34], [138, 20]]); solid(x, z, '#8a4e2a', 2, 2.2); for (const b of [12, 126]) solid(x, boxPath(4, b, 138, 14, 2), '#8a4e2a', 2, 2.2);
            for (const b of [19, 133]) for (const a of [14, 132]) oval(x, a, b, 2.4, 2.4, '#e0c090', 1); paint(x, boxPath(2, 2, 142, 148, 2), null, 2.6); solid(x, heartPath(73, 56, 9), '#3a1c14', 1.8, 0); x.lineWidth = 4; x.strokeStyle = INK; x.beginPath(); x.arc(122, 82, 7, 0, TAU); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#b4bccc'; x.stroke();
        }],
        vrata_otv: [146, 152, x => {
            paint(x, boxPath(2, 2, 142, 148, 2), grad(x, 0, 0, 0, 152, '#2a1410', '#5a3420'), 2.6); for (const a of [34, 66, 98]) line(x, [[a, 6], [a, 120]], 1.4, 'rgba(255,220,160,0.12)');
            solid(x, P('M4 148Q8 108 40 104Q66 92 92 110Q106 118 108 148Z'), '#ecbc48', 2, 3.4); const R = rng(8); for (let i = 0; i < 46; i++) { const a = 10 + R() * 90, b = 116 + R() * 28; line(x, [[a, b], [a + R() * 12 - 6, b + 7]], 1.3, i % 2 ? '#a8741e' : '#fff0b4'); }
            limb(x, [[18, 140], [32, 40]], [4, 4], '#b87840', 1.6); for (const d of [-7, 0, 7]) curve(x, `M${32 + d * 0.4} 44Q${31 + d} 36 ${35 + d} 18`, 2.6, '#b4bccc'); solid(x, ovalPath(82, 34, 16, 16), '#8a5230', 1.8, 0); oval(x, 82, 34, 9, 9, '#2a1410', 1.6);
            solid(x, polyPath([[112, 12], [144, 2], [144, 150], [112, 140]]), '#c07a42', 2.4, 3); line(x, [[122, 10], [122, 143]], 1.3, 'rgba(60,24,10,0.6)'); line(x, [[133, 6], [133, 146]], 1.3, 'rgba(60,24,10,0.6)'); for (const b of [26, 116]) solid(x, polyPath([[113, b], [143, b - 5], [143, b + 7], [113, b + 11]]), '#8a4e2a', 1.6, 1.4);
        }],
        lopata: [40, 120, x => { limb(x, [[20, 6], [20, 86]], [6, 6], '#b87840', 2); limb(x, [[12, 5], [28, 5]], [6, 6], '#b87840', 2); solid(x, P('M7 82H33V102Q30 114 20 118Q10 114 7 102Z'), '#b4bccc', 2.2, 3); curve(x, 'M13 88V102', 2, 'rgba(255,255,255,0.8)'); }],
        // Saint Florian puts out a burning house
        slika: [140, 170, x => {
            solid(x, boxPath(3, 3, 134, 164, 4), grad(x, 0, 0, 140, 170, '#ffe07a', '#c88a24', '#f0c040'), 2.8, 3.4); for (const [a, b] of [[11, 11], [129, 11], [11, 159], [129, 159]]) flower(x, a, b, 6, '#e63a30'); const f = boxPath(17, 17, 106, 136, 2);
            paint(x, f, grad(x, 0, 17, 0, 120, '#4a8ad8', '#ffd08a'), 2.2); x.save(); x.clip(f); x.fillStyle = grad(x, 0, 112, 0, 153, '#7cc048', '#3f8a34'); x.fillRect(16, 114, 110, 42); Motifs.crest(x, () => 114, 130, 1.4);
            for (const [d, c] of [['M20 88Q14 60 26 40Q28 54 36 48Q34 32 46 22Q46 42 56 44Q64 50 60 68Q70 62 70 78Q72 90 62 94Z', '#e8401e'], ['M28 88Q24 68 34 58Q38 66 44 46Q54 62 52 72Q62 72 58 90Z', '#ffc23c']]) solid(x, P(d), c, 1.6, 1.6);
            solid(x, boxPath(24, 92, 40, 34), '#fff4dc', 1.7, 1.8); solid(x, P('M19 94L44 72L69 94Z'), '#c8482c', 1.7, 1.8); solid(x, boxPath(38, 104, 12, 22, 1), '#7a4a2a', 1.3, 1);
            oval(x, 97, 47, 17, 17, '#ffd84a', 1.6); solid(x, P('M84 70Q97 60 112 70L118 142H78Z'), '#d62a2c', 1.8, 2.6); solid(x, P('M88 70Q97 64 106 70L104 100H90Z'), '#b4bccc', 1.5, 1.8); solid(x, P('M88 100H106L110 118H84Z'), '#f6c42c', 1.4, 1.4);
            for (const a of [91, 103]) limb(x, [[a, 118], [a, 142]], [6, 5], '#8a5230', 1.3); solid(x, ovalPath(97, 49, 9, 10), '#fbcaa0', 1.6, 1.6); for (const s of [-1, 1]) curve(x, `M${97 + s * 5.4} 48q${-s * 1.8} 2 ${-s * 3.6} 0`, 1.2, INK); curve(x, 'M94 54Q97 56 100 54', 1.2, '#c8302a'); solid(x, P('M86 46Q86 34 97 34Q108 34 108 46Q97 42 86 46Z'), '#b4bccc', 1.5, 1.4); solid(x, P('M97 34Q92 22 102 24Q110 28 104 36Z'), '#e63a30', 1.3, 1);
            limb(x, [[88, 74], [78, 80], [70, 72]], [6, 5, 4], '#fbcaa0', 1.3); solid(x, P('M58 64L74 60L73 74L63 76Z'), '#a8683a', 1.5, 1.4); for (const [a, c] of [[0, '#3a8ae0'], [5, '#8ad0f8'], [10, '#3a8ae0']]) curve(x, `M${60 + a * 0.4} 68Q${50 + a} 70 ${46 + a} 92`, 3, c); limb(x, [[108, 74], [114, 88], [112, 100]], [6, 5, 4], '#fbcaa0', 1.3); line(x, [[115, 60], [111, 146]], 2.4, '#8a5230'); solid(x, P('M116 58L102 48L104 64Z'), '#fffaf0', 1.2, 0.8); x.restore(); paint(x, f, null, 2.2);
        }],
        karta: [50, 36, x => { x.translate(-2, -1); x.scale(0.72, 0.68); map(x); }],
        rupa: [120, 40, x => { solid(x, P('M4 26Q8 8 34 6Q60 -2 90 6Q114 8 116 24Q96 38 60 38Q22 38 4 26Z'), '#a86a34', 2.2, 3); oval(x, 60, 21, 42, 11, '#3a1e12', 2); oval(x, 60, 24, 34, 7, '#24120c', 0); for (const [a, b, r] of [[14, 24, 4], [104, 20, 5], [90, 9, 3.4], [26, 10, 3.4]]) solid(x, ovalPath(a, b, r, r * 0.7), '#c8884a', 1.3, 1); }],
        gruntovnica: [70, 30, x => { solid(x, P('M8 6L60 3L67 21L5 26Z'), '#8a2a24', 2.2, 2); paint(x, P('M5 26L67 21V25L5 30Z'), '#fff4d8', 1.4); curve(x, 'M13 9L57 6.4L62 18.6L11 22.6Z', 1.4, '#ffd84a'); solid(x, heartPath(36, 14, 4), '#ffd84a', 1, 0.7); }],
        skela: [300, 90, x => {
            oval(x, 150, 82, 142, 7, 'rgba(255,255,255,0.45)', 0); solid(x, P('M24 60L36 86H264L276 60Z'), '#8a5230', 2.4, 3); solid(x, polyPath([[8, 30], [292, 30], [276, 66], [24, 66]]), '#c8884a', 2.4, 3);
            for (let i = 1; i < 11; i++) line(x, [[8 + i * 25.8, 31], [24 + i * 22.9, 65]], 1.6, 'rgba(70,30,10,0.65)'); for (const a of [40, 254]) { limb(x, [[a, 34], [a, 6]], [7, 6], '#9a6638', 1.8); } inked(x, 'M40 10Q147 22 254 10', 2.6, '#e8c078', 4.6);
            solid(x, ovalPath(150, 75, 12, 7), '#e63a30', 1.7, 1.4); oval(x, 150, 75, 5, 2.8, '#fff6e4', 1.2);
        }],
        // the Kombinat's yellow digger
        bager: [300, 230, x => {
            const Y = '#ffc828'; limb(x, [[196, 138], [256, 44]], [22, 17], Y, 2.6); solid(x, polyPath([[210, 92], [222, 100], [248, 60], [238, 52]]), '#b4bccc', 1.8, 1.8); limb(x, [[256, 44], [282, 120]], [16, 12], Y, 2.6); solid(x, ovalPath(256, 44, 9, 9), '#8a92a4', 2.2, 2);
            solid(x, P('M264 114H298V140Q290 158 268 150Q258 140 264 114Z'), '#8a92a4', 2.6, 3); for (const a of [268, 277, 286]) solid(x, P(`M${a} 148L${a + 2} 161L${a + 9} 149Z`), '#dce2ec', 1.5, 1);
            solid(x, boxPath(40, 58, 10, 66, 2), '#5a5464', 2, 2); solid(x, P('M62 122V62Q62 52 72 52H146Q156 52 158 62L168 122Z'), Y, 2.6, 4); const g = P('M74 112V72Q74 64 82 64H140Q147 64 148 71L155 112Z'); paint(x, g, grad(x, 74, 64, 150, 112, '#dff4fc', '#7ab8dc'), 2.2); x.save(); x.clip(g); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fill(polyPath([[84, 60], [102, 60], [84, 116], [66, 116]])); x.restore(); line(x, [[114, 64], [116, 112]], 3, INK);
            solid(x, P('M34 186V134Q34 120 48 120H204Q216 120 218 134L222 186Z'), Y, 2.6, 4.4); solid(x, boxPath(70, 140, 124, 28, 4), '#fff6dc', 2, 1.8); text(x, 'KOMBINAT', 132, 155, 17.5, '#c8242a', null); for (let i = 0; i < 4; i++) line(x, [[42, 138 + i * 8], [60, 138 + i * 8]], 2.4, INK); solid(x, starPath(207, 154, 8), '#e63a30', 1.5, 1.2);
            solid(x, boxPath(10, 184, 240, 44, 22), '#4a4454', 2.8, 4); paint(x, boxPath(20, 193, 220, 26, 13), '#2e2a36', 1.6); for (let i = 0; i < 7; i++) { solid(x, ovalPath(38 + i * 31, 206, 11, 11), '#a8a4b0', 1.9, 2.4); oval(x, 38 + i * 31, 206, 3.4, 3.4, '#4a4454', 1.2); } for (let i = 0; i < 15; i++) { line(x, [[26 + i * 15, 185], [26 + i * 15, 191]], 2.4, '#1c1822'); line(x, [[26 + i * 15, 221], [26 + i * 15, 227]], 2.4, '#1c1822'); }
        }],
        mjehur: [40, 40, x => { oval(x, 20, 20, 14, 14, 'rgba(220,244,255,0.45)', 2.2, '#ffffff'); curve(x, 'M12 17Q14 11 20 11', 2.4, '#ffffff'); }],
    };

    function build(scene) {
        for (const id in ICONS) Brush.sheet(scene, 'it_' + id, ['0'], 72, 56, x => ICONS[id](x));
        for (const id in ROOM) { const [w, h, draw] = ROOM[id]; Brush.sheet(scene, 'pr_' + id, ['0'], w, h, x => draw(x)); }
    }
    return { build };
})();
