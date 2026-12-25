// Garo, who guards Regica's yard and her pie. 150 x 120, facing right, his paws at y = 112.
const Garo = (() => {
    const { INK, P, ovalPath, paint, solid, oval, line, curve, limb, glow } = Brush;
    const FUR = '#b8743c', DARK = '#6e4022', PALE = '#f0d2a0';

    const tuft = (x, a, b, d, c) => curve(x, `M${a} ${b}q${d} 3 ${d * 0.6} 7`, 1.2, c || 'rgba(80,40,14,0.6)');
    function asleep(x) {
        solid(x, P('M22 104Q10 100 8 90Q12 84 18 90Q20 96 32 96Z'), FUR, 2, 2);
        solid(x, P('M18 104Q14 78 44 72Q78 66 98 80Q112 92 106 110Q60 116 24 111Q18 109 18 104Z'), FUR, 2.2, 4);
        paint(x, P('M40 73Q62 66 76 73Q74 88 56 88Q40 86 40 73Z'), DARK, 0);
        solid(x, P('M36 111Q30 92 48 90Q64 92 62 111Z'), FUR, 1.8, 3); solid(x, ovalPath(62, 109, 14, 5), PALE, 1.8, 1.6);
        for (const [a, b] of [[30, 86], [70, 82], [84, 84], [78, 96], [90, 100]]) tuft(x, a, b, -5);
        solid(x, ovalPath(100, 110, 15, 5), PALE, 1.8, 1.6);
        solid(x, P('M88 94Q88 78 106 78Q118 78 123 90Q138 92 140 100Q140 108 126 109Q96 112 88 94Z'), FUR, 2.2, 3);
        solid(x, P('M116 94Q132 90 140 99Q140 108 126 109Q114 108 116 94Z'), PALE, 1.4, 1.6);
        solid(x, ovalPath(138, 98, 4.4, 3.6), '#2a1c22', 1.2, 1); curve(x, 'M120 105Q128 107 135 104', 1.4, INK);
        curve(x, 'M107 92Q111 96 116 93', 2, INK); curve(x, 'M106 86Q110 83 114 86', 1.6, DARK);
        solid(x, P('M92 82Q82 90 86 104Q92 110 98 102Q104 90 102 80Z'), DARK, 1.9, 2);
    }
    function head(x, mood) {
        const mad = mood === 'growl' || mood === 'bark', jaw = mood === 'bark' ? 13 : 5;
        x.save(); x.translate(92, 34); if (mood === 'bark') x.rotate(-0.16);
        if (mad) { // the lower jaw, hanging open
            solid(x, P(`M4 10Q14 14 ${32} ${10 + jaw}Q${30} ${18 + jaw} ${20} ${17 + jaw}Q6 ${16 + jaw * 0.6} 2 14Z`), PALE, 1.9, 1.8);
            paint(x, P(`M10 11L35 9L30 ${10 + jaw}Q20 ${12 + jaw} 11 14Z`), '#8a1c22', 1.4);
            if (mood === 'bark') solid(x, P('M14 17Q24 14 30 20Q26 25 18 23Z'), '#f07a80', 1, 1);
            for (const a of [22, 28]) paint(x, P(`M${a - 2} ${10 + jaw}L${a} ${4 + jaw}L${a + 2} ${10 + jaw}Z`), '#fffaf0', 0.9);
        }
        solid(x, P('M-20 4Q-22 -20 0 -21Q16 -21 20 -8Q36 -6 40 0Q42 9 30 11Q12 14 2 18Q-16 19 -20 4Z'), FUR, 2.2, 3);
        solid(x, P('M14 -3Q28 -8 39 -1Q42 9 30 11Q18 13 11 10Q9 2 14 -3Z'), PALE, 1.4, 1.8);
        paint(x, P('M-2 -20Q10 -20 14 -12Q8 -4 0 -6Q-6 -12 -2 -20Z'), DARK, 0);
        solid(x, ovalPath(37, -2.6, 5, 4.2), '#2a1c22', 1.4, 1.2); oval(x, 35.6, -4, 1.4, 0.9, 'rgba(255,255,255,0.75)', 0);
        for (const [a, b] of [[20, 3], [24, 5], [20, 7]]) oval(x, a, b, 0.8, 0.8, DARK, 0);
        if (mad) {
            for (const a of [18, 23, 28, 33]) paint(x, P(`M${a - 2.2} 10L${a} 16L${a + 2.2} 9.6Z`), '#fffaf0', 0.9);
            curve(x, 'M14 -1Q18 -5 24 -4M15 -5Q19 -8 24 -7', 1.2, 'rgba(90,50,20,0.7)');
        } else curve(x, 'M36 2Q34 9 26 8.6Q18 9 15 5', 1.6, INK);
        if (mood === 'sitblink') curve(x, 'M2 -7Q7 -3 12 -7', 2, INK);
        else {
            oval(x, 7, -8, 4.2, mad ? 3.6 : 4.6, '#fffdf4', 1.4); oval(x, 8.6, -7.6, 2.4, mad ? 2 : 3, '#5a2c10', 0); oval(x, 8.8, -7.6, 1.4, 1.9, INK, 0); oval(x, 9.6, -9, 0.9, 0.9, '#fff', 0);
        }
        curve(x, mad ? 'M0 -15Q6 -13 13 -9.6' : 'M1 -14Q6 -17 12 -14', 2.6, INK);
        solid(x, mad ? P('M-6 -18Q-22 -26 -30 -14Q-28 -4 -14 -4Q-6 -8 -6 -18Z') : P('M-4 -18Q-18 -22 -22 -8Q-26 10 -16 17Q-8 14 -7 2Q-4 -8 -4 -18Z'), DARK, 2, 2.4);
        x.restore();
    }
    function draw(x, name) {
        if (name === 'sleep') { asleep(x); return; }
        const mad = name === 'growl' || name === 'bark';
        // tail up when he means it
        limb(x, mad ? [[30, 98], [14, 78], [18, 56]] : [[30, 104], [12, 102], [6, 88]], [10, 9, 5], FUR, 2);
        limb(x, [[80, 72], [86, 92], [84, 108]], [13, 10, 9], DARK, 2); solid(x, ovalPath(90, 109, 9, 4.6), PALE, 1.7, 1.4);
        solid(x, P('M26 102Q22 78 46 62Q60 44 80 40Q98 44 96 66Q92 88 80 100Q58 114 34 111Q27 110 26 102Z'), FUR, 2.2, 4.4);
        paint(x, P('M40 68Q56 50 70 50Q70 70 56 78Q42 80 40 68Z'), DARK, 0);
        solid(x, P('M82 54Q98 52 96 68Q93 84 84 92Q76 78 82 54Z'), PALE, 1.4, 2);
        for (const [a, b] of [[34, 88], [44, 92], [62, 84], [70, 74], [40, 80]]) tuft(x, a, b, -5);
        for (const [a, b] of [[88, 64], [86, 74], [91, 72]]) tuft(x, a, b, 3, 'rgba(150,100,50,0.7)');
        solid(x, P('M32 110Q26 88 46 84Q66 86 62 110Z'), FUR, 2, 3.4); solid(x, ovalPath(58, 109, 15, 5), PALE, 1.8, 1.6);
        limb(x, [[74, 74], [78, 94], [76, 107]], [15, 11, 10], FUR, 2); solid(x, ovalPath(82, 109, 10, 5), PALE, 1.8, 1.4);
        for (const a of [54, 62, 79, 85]) line(x, [[a, 107], [a + 1, 111]], 1, 'rgba(80,40,14,0.8)');
        solid(x, P('M72 46Q86 58 101 50L101 58Q86 67 69 54Z'), '#d62a22', 1.8, 1.6); solid(x, ovalPath(90, 63, 4.4, 5), '#f6c42c', 1.5, 1.2);
        head(x, name);
        if (name === 'bark') for (const [a, b, c, d] of [[140, 14, 148, 8], [142, 26, 150, 26], [140, 38, 148, 43]]) line(x, [[a, b], [c, d]], 3, '#fff6dc');
        if (mad) glow(x, 100, 27, 10, 'rgba(255,60,20,0.25)', 'rgba(255,60,20,0)');
    }
    return { FRAMES: ['sit', 'sitblink', 'growl', 'bark', 'sleep'], draw, BOX: { w: 0.8, h: 0.8, dx: 0, head: 0.75 } };
})();
