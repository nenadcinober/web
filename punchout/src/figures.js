// Everybody who boxes, painted in the Hlebine manner. A boxer is put together out of parts, each
// painted once: legs, trunks, chest, head (one for every face), arms and gloves. layout() says where
// the parts go for a pose, so a boxer moves smoothly without anything being painted in the fight.

// A pose places the body (x, y, scale, rotation), the head offset and both gloves (position + scale,
// where a scale above 1 means the glove is coming at the camera).
const POSE0 = { x: 0, y: 0, s: 1, rot: 0, hx: 0, hy: 0, lx: -72, ly: -35, ls: 1, rx: 72, ry: -35, rs: 1, flash: 0, tint: 0, fade: 0 };
const POSE_KEYS = Object.keys(POSE0);
function pose(o) { return Object.assign({}, POSE0, { face: 'normal' }, o); }
function lerpPose(cur, tgt, t) {
    for (const k of POSE_KEYS) cur[k] = Brush.mix(cur[k], tgt[k] ?? POSE0[k], t);
    cur.face = tgt.face || 'normal';
    cur.flashColor = tgt.flashColor;
    return cur;
}

const Boxers = (() => {
    const { INK, TAU, rng, shade, grad, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, joint, mix } = Brush;
    const LW = 3, WARM = 'rgba(130,46,40,0.55)', SOFT = 'rgba(150,56,48,0.17)';
    const FACES = ['normal', 'blink', 'angry', 'surprised', 'hurt', 'grin', 'dizzy', 'ko', 'crow'];

    // a shape that is the same on both sides: the left half from the top down, mirrored back up
    function sym(from, ...segs) {
        let d = `M${from[0]} ${from[1]}`, cur = from;
        const back = [];
        for (const [a, b, c, e] of segs) { d += `Q${a} ${b} ${c} ${e}`; back.unshift(`Q${-a} ${b} ${-cur[0]} ${cur[1]}`); cur = [c, e]; }
        return P(`${d}L${-cur[0]} ${cur[1]}${back.join('')}Z`);
    }
    function clipped(x, path, fn) { x.save(); x.clip(path); fn(); x.restore(); }
    function checks(x, a, b, w, h, sq, col) {
        x.fillStyle = col;
        for (let j = 0; j * sq < h; j++) for (let i = 0; i * sq < w; i++) if ((i + j) % 2) x.fillRect(a + i * sq, b + j * sq, sq, sq);
    }

    // ================================================================================ heads
    // The middle of the face is at 0, 0; the crown is at -47 and the chin near 47.
    const JAW = {
        oval: sym([0, -47], [-36, -47, -38, -12], [-41, 16, -27, 34], [-13, 48, 0, 48]),
        thin: sym([0, -47], [-34, -47, -36, -12], [-38, 14, -24, 36], [-12, 52, 0, 52]),
        square: sym([0, -47], [-37, -47, -39, -12], [-42, 14, -35, 32], [-22, 50, 0, 50]),
        fat: sym([0, -47], [-36, -47, -38, -14], [-52, 12, -43, 34], [-26, 56, 0, 56]),
    };

    function eyes(x, L, m) {
        const ey = -6, ex = 15.5, brow = L.brow || L.hair, bw = L.browW || 5;
        for (const s of [-1, 1]) {
            const e = s * ex;
            if (m === 'hurt') { curve(x, `M${e + s * 8} ${ey - 8}L${e - s * 7} ${ey}L${e + s * 8} ${ey + 7}`, 4, INK); curve(x, `M${e + s * 10} ${ey - 17}L${e - s * 7} ${ey - 13}`, bw, brow); continue; }
            if (m === 'ko') { line(x, [[e - 7, ey - 7], [e + 7, ey + 7]], 4, INK); line(x, [[e + 7, ey - 7], [e - 7, ey + 7]], 4, INK); curve(x, `M${e - 9} ${ey - 16}Q${e} ${ey - 22} ${e + 9} ${ey - 16}`, bw, brow); continue; }
            if (m === 'grin' || m === 'blink') {
                curve(x, m === 'grin' ? `M${e - 9} ${ey + 3}Q${e} ${ey - 9} ${e + 9} ${ey + 3}` : `M${e - 9} ${ey}Q${e} ${ey + 5} ${e + 9} ${ey}`, 4, INK);
                curve(x, `M${e - 10} ${ey - 15}Q${e} ${ey - 21} ${e + 10} ${ey - 15}`, bw, brow); continue;
            }
            const big = m === 'surprised' || m === 'crow' || m === 'dizzy', rx = big ? 11 : 9.6, ry = big ? 13 : 10;
            if (L.ghost) glow(x, e, ey, 22, 'rgba(255,60,20,0.8)', 'rgba(255,40,10,0)');
            paint(x, ovalPath(e, ey, rx, ry), L.ghost ? '#ffd040' : '#fffdf6', 2.4);
            clipped(x, ovalPath(e, ey, rx, ry), () => {
                if (m === 'dizzy') { x.beginPath(); for (let k = 0; k < 26; k++) x.lineTo(e + Math.cos(k * 0.8 * s) * k * 0.38, ey + Math.sin(k * 0.8 * s) * k * 0.44); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); return; }
                const px = e - s * (big ? 0 : 2), py = ey + (m === 'crow' ? -4 : 2), r = m === 'surprised' ? 3 : 5.4;
                oval(x, px, py, r, r * 1.15, L.eyes || '#5a3418', 0); oval(x, px, py, r * 0.62, r * 0.72, INK, 0); oval(x, px + 2, py - 2.4, 1.7, 1.7, '#fff', 0);
                // the upper lid, low over the eye when he means it
                if (!big) { x.fillStyle = shade(L.skin, 0.84); x.beginPath(); const i = ey - (m === 'angry' ? 1 : 6), o = ey - (m === 'angry' ? 9 : 7); x.moveTo(e - s * 14, i); x.lineTo(e + s * 14, o); x.lineTo(e + s * 14, ey - 20); x.lineTo(e - s * 14, ey - 20); x.fill(); line(x, [[e - s * 14, i], [e + s * 14, o]], 2.4, INK); }
            });
            paint(x, ovalPath(e, ey, rx, ry), null, 2.4);
            if (m === 'angry') curve(x, `M${e - s * 11} ${ey - 9}Q${e + s * 1} ${ey - 17} ${e + s * 13} ${ey - 19}`, bw + 1, brow);
            else curve(x, `M${e - s * 10} ${ey - (big ? 21 : 14)}Q${e} ${ey - (big ? 28 : 20)} ${e + s * 11} ${ey - (big ? 21 : 14)}`, bw, brow);
        }
        if (m === 'angry') curve(x, 'M-3 -14L-4 -20M3 -14L4 -20', 2, WARM);
    }

    function mouth(x, L, m) {
        const y = 27 + (L.mouthY || 0), hole = (p, fn) => { paint(x, p, '#6a1418', 2.6); clipped(x, p, fn); paint(x, p, null, 2.6); };
        const tongue = (a, b, r) => oval(x, a, b, r, r * 0.7, '#e2565a', 1.4, 'rgba(90,16,20,0.7)');
        if (m === 'normal' || m === 'blink') { curve(x, L.smirk ? `M-10 ${y + 2}Q3 ${y + 5} 13 ${y - 4}` : `M-10 ${y + 1}Q0 ${y + 4} 10 ${y}`, 3, INK); return; }
        if (m === 'dizzy') { curve(x, `M-15 ${y + 1}q4 -6 8 0t8 0t8 0t6 0`, 3, INK); return; }
        if (m === 'surprised') { hole(ovalPath(0, y + 3, 6.4, 8), () => {}); return; }
        if (m === 'crow') { hole(ovalPath(0, y + 4, 18, 18), () => { x.fillStyle = '#fffaf0'; x.fillRect(-20, y - 16, 40, 6); tongue(0, y + 17, 11); }); return; }
        if (m === 'hurt' || m === 'ko') {
            hole(P(`M-14 ${y - 4}Q2 ${y - 8} 13 ${y - 3}Q16 ${y + 12} 2 ${y + 15}Q-14 ${y + 14} -14 ${y - 4}Z`), () => { x.fillStyle = '#fffaf0'; x.fillRect(-16, y - 8, 34, 6); x.fillStyle = '#6a1418'; x.fillRect(2, y - 8, 6, 8); tongue(3, y + 12, 9); });
            if (m === 'ko') { solid(x, P(`M3 ${y + 8}Q15 ${y + 6} 18 ${y + 15}Q19 ${y + 24} 11 ${y + 23}Q4 ${y + 20} 3 ${y + 8}Z`), '#e8686a', 2, 1.6); line(x, [[10, y + 12], [13, y + 19]], 1.4, 'rgba(90,16,20,0.6)'); }
            return;
        }
        const p = m === 'grin' ? P(`M-19 ${y - 5}Q0 ${y + 1} 19 ${y - 5}Q15 ${y + 14} 0 ${y + 14}Q-15 ${y + 14} -19 ${y - 5}Z`) : P(`M-16 ${y - 4}Q0 ${y - 8} 16 ${y - 4}Q18 ${y + 4} 15 ${y + 8}Q0 ${y + 5} -15 ${y + 8}Q-18 ${y + 4} -16 ${y - 4}Z`);
        hole(p, () => {
            x.fillStyle = '#fffaf0'; x.fillRect(-20, y - 8, 40, m === 'grin' ? 11 : 18);
            for (let a = -12; a <= 12; a += 6) line(x, [[a, y - 8], [a, y + (m === 'grin' ? 3 : 9)]], 1.2, 'rgba(70,30,20,0.65)');
            if (m === 'angry') line(x, [[-18, y + 1], [18, y + 1]], 1.6, 'rgba(70,30,20,0.8)'); else tongue(0, y + 15, 10);
            if (L.gold) { x.fillStyle = '#f6c42c'; x.fillRect(6, y - 8, 6, m === 'grin' ? 11 : 9); }
        });
    }

    // the skull with ears, rosy cheeks and the light on the brow; hair behind it comes first
    function skull(x, L) {
        for (const s of [-1, 1]) { solid(x, ovalPath(s * 40, 0, 8, 11.5, s * 0.12), L.skin, LW, 2.4); curve(x, `M${s * 43} -5Q${s * 37} -3 ${s * 41} 5`, 1.8, WARM); }
        const f = JAW[L.jaw || 'oval'];
        solid(x, f, L.skin, LW, 5, 0.2, 0.3);
        clipped(x, f, () => {
            const c = L.cheek || 'rgba(236,70,62,0.62)', out = c.replace(/[\d.]+\)$/, '0)');
            for (const s of [-1, 1]) glow(x, s * 25, 15, 15, c, out);
            if (L.stubble) { x.fillStyle = L.stubble; x.fill(P('M-44 12Q-24 18 -16 16Q0 10 16 16Q24 18 44 12L44 60L-44 60Z')); }
        });
        paint(x, f, null, LW);
    }
    const nose = (x, L) => { const k = L.nose || 1; solid(x, ovalPath(0, 9, 9.6 * k, 8.4 * k), L.noseCol || shade(L.skin, 0.95), 2.4, 2.4, 0.22, 0.4); oval(x, -3 * k, 6, 2.6 * k, 1.8 * k, 'rgba(255,255,255,0.6)', 0); };
    // a moustache with its ends curled up, w wide
    function curls(x, col, w = 1) {
        const p = P(`M0 15Q${-12 * w} 9 ${-22 * w} 18Q${-31 * w} 24 ${-36 * w} 13Q${-37 * w} 4 ${-30 * w} 5Q${-43 * w} -2 ${-44 * w} 13Q${-42 * w} 30 ${-24 * w} 30Q${-8 * w} 30 0 23Q${8 * w} 30 ${24 * w} 30Q${42 * w} 30 ${44 * w} 13Q${43 * w} -2 ${30 * w} 5Q${37 * w} 4 ${36 * w} 13Q${31 * w} 24 ${22 * w} 18Q${12 * w} 9 0 15Z`);
        solid(x, p, col, 2.2, 2.2, 0.24, 0.3);
        for (const s of [-1, 1]) curve(x, `M${s * 6 * w} 20Q${s * 18 * w} 20 ${s * 27 * w} 25`, 1.4, 'rgba(255,230,200,0.35)');
    }
    // the hat both Dudeks wear; the good one has a carnation and a feather, the bad one horns
    function hat(x, L) {
        if (!L.ghost) { leaf(x, 25, -58, 50, 9, -1.05, '#f8f2e2', 2.2); leaf(x, 25, -56, 34, 7, -0.55, '#58a848', 2); }
        else for (const s of [-1, 1]) solid(x, P(`M${s * 24} -64Q${s * 46} -72 ${s * 44} -108Q${s * 70} -68 ${s * 36} -46Z`), '#b01c20', LW, 3);
        solid(x, P('M-35 -30Q-37 -80 -25 -86Q0 -76 25 -86Q37 -80 35 -30Z'), L.hat, LW, 5, 0.3, 0.2);
        paint(x, P('M-35.4 -52Q0 -42 35.4 -52L35 -34L-35 -34Z'), L.band, 2.2);
        for (let a = -28; a <= 28; a += 8) oval(x, a, -41 - Math.abs(a) * 0.12, 1.8, 1.8, L.ghost ? '#2a0a10' : '#ffe9a0', 0);
        solid(x, P('M-62 -37Q-34 -42 0 -36Q34 -42 62 -37Q56 -20 0 -20Q-56 -20 -62 -37Z'), L.hat, LW, 3.4, 0.3, 0.26);
        if (!L.ghost) { leaf(x, 26, -48, 13, 4, 0.7, '#58a848', 1.4); flower(x, 26, -53, 12, '#ee3a34', '#f6d050', 6); }
    }

    // What makes each head his own: `back` goes behind the skull, `front` over the face.
    const HEADS = {
        dudek: {
            back: (x, L) => solid(x, sym([0, -50], [-44, -50, -43, -8], [-43, 14, -34, 16], [-20, 0, 0, 0]), L.hair, LW, 4),
            front: (x, L) => { for (const s of [-1, 1]) paint(x, P(`M${s * 39} -30L${s * 29} -30Q${s * 31} -10 ${s * 36} 2Q${s * 40} -8 ${s * 39} -30Z`), L.hair, 1.6); curls(x, L.beard); nose(x, L); hat(x, L); },
        },
        crni: {
            back: (x, L) => HEADS.dudek.back(x, L),
            front: (x, L) => HEADS.dudek.front(x, L),
        },
        jozek: {
            back(x, L) {
                solid(x, P('M-40 14Q-54 4 -48 -12Q-54 -40 -28 -48L28 -48Q54 -40 48 -12Q54 4 40 14Q46 24 34 24L-34 24Q-46 24 -40 14Z'), L.hair, LW, 4);
                // a paintbrush behind the ear
                line(x, [[40, 8], [66, -40]], 7, INK); line(x, [[40, 8], [66, -40]], 3.6, '#d8a050'); line(x, [[63, -34], [68, -44]], 8, INK); line(x, [[63, -34], [68, -44]], 4.6, '#c8ccd4'); solid(x, P('M63 -42Q64 -56 76 -62Q78 -50 73 -38Z'), '#2f72d8', 2.2, 2);
            },
            front(x, L, m) {
                // the jaw of glass
                const j = P('M-30 24Q-18 20 0 38Q18 20 30 24Q26 36 18 42Q8 48.4 0 48.4Q-8 48.4 -18 42Q-26 36 -30 24Z');
                if (m !== 'ko') { paint(x, j, 'rgba(176,236,255,0.62)', 1.8, 'rgba(60,120,170,0.8)'); line(x, [[-19, 31], [-10, 41]], 3, 'rgba(255,255,255,0.95)'); line(x, [[-12, 32], [-7, 38]], 2, 'rgba(255,255,255,0.8)'); }
                else for (const [a, b, r] of [[-18, 34, 0.4], [0, 44, 1.4], [19, 35, 2.2], [-8, 40, 3]]) { x.save(); x.translate(a, b); x.rotate(r); paint(x, P('M-7 4L1 -7L7 5Z'), '#c8f0ff', 1.8, '#3c78aa'); x.restore(); }
                for (const s of [-1, 1]) solid(x, P(`M${s * 6} -42Q${s * 18} -20 ${s * 38} -16Q${s * 44} -34 ${s * 30} -46Z`), L.hair, 2.4, 2.4);
                for (const [a, b] of [[-26, 12], [-20, 15], [-29, 17], [26, 12], [20, 15], [29, 17]]) oval(x, a, b, 1.4, 1.4, 'rgba(160,80,30,0.7)', 0);
                solid(x, ovalPath(0, 9, 7, 6), shade(L.skin, 0.95), 2.2, 2, 0.2, 0.4);
                x.save(); x.rotate(-0.12);
                solid(x, P('M-40 -34Q-62 -40 -56 -58Q-44 -80 -4 -78Q44 -80 52 -56Q56 -40 38 -34Q0 -44 -40 -34Z'), L.hat, LW, 5, 0.28, 0.22);
                paint(x, P('M-41 -33Q0 -44 39 -33L38 -26Q0 -36 -40 -26Z'), shade(L.hat, 0.6), 2.2); solid(x, boxPath(-4, -88, 8, 13, 3.4), L.hat, 2.4, 2);
                oval(x, 20, -62, 6, 4.4, '#f6c42c', 0); oval(x, 27, -57, 3, 2.4, '#f6c42c', 0); x.restore();
            },
        },
        ferenc: {
            back: (x, L) => { for (const s of [-1, 1]) solid(x, ovalPath(s * 38, -10, 10, 18), L.hair, LW, 3); },
            front(x, L, m) {
                curls(x, L.beard, 1.24);
                nose(x, L);
                x.save(); if (m === 'ko') x.translate(0, -6); x.rotate(0.05);
                leaf(x, 26, -56, 60, 11, -0.95, '#e8b030', 2.2); leaf(x, 25, -56, 48, 8, -1.35, '#3a72cc', 2); leaf(x, 24, -54, 34, 7, -0.5, '#d62a22', 2);
                solid(x, P('M-34 -34Q-34 -66 -22 -78Q-8 -84 0 -72Q8 -84 22 -78Q34 -66 34 -34Z'), L.hat, LW, 5, 0.3, 0.24); curve(x, 'M0 -72Q-3 -62 0 -54', 2.4, 'rgba(20,30,16,0.6)');
                paint(x, P('M-34.4 -50Q0 -41 34.4 -50L34 -34L-34 -34Z'), '#c81e28', 2.2); curve(x, 'M-34 -42Q0 -33 34 -42', 2.4, '#fff6e0');
                solid(x, P('M-56 -42Q-32 -34 0 -35Q32 -34 56 -42Q58 -24 0 -21Q-58 -24 -56 -42Z'), L.hat, LW, 3.4, 0.3, 0.28);
                x.restore();
            },
        },
        stef: {
            back(x, L) {
                solid(x, P('M-46 8Q-52 -44 0 -48Q52 -44 46 8Z'), L.hair, LW, 4);
                // the comb, then the cap it grows out of
                solid(x, P('M-32 -40Q-50 -62 -38 -74Q-26 -80 -20 -64Q-24 -94 -6 -98Q10 -98 10 -76Q18 -94 31 -84Q44 -72 30 -40Z'), '#e8261e', LW, 5, 0.26, 0.3);
                curve(x, 'M-34 -66Q-28 -58 -24 -50M-4 -86Q-4 -70 -2 -56M26 -76Q22 -64 16 -54', 2.2, 'rgba(110,10,16,0.55)');
            },
            front(x, L, m) {
                for (const s of [-1, 1]) solid(x, P(`M${s * 5} 50Q${s * 22} 48 ${s * 19} 66Q${s * 14} 82 ${s * 5} 70Q${s * 1} 60 ${s * 5} 50Z`), '#e8261e', 2.4, 3, 0.26, 0.36);
                const cap = P('M-41 -18Q-44 -52 0 -53Q44 -52 41 -18Q0 -38 -41 -18Z'); solid(x, cap, '#fff6e0', LW, 4, 0.2, 0.2);
                clipped(x, cap, () => { for (let a = -36; a <= 36; a += 12) for (let b = -50; b < -16; b += 10) leaf(x, a + (b % 20 ? 6 : 0), b, 9, 4, 1.57, '#f2dca8', 1); }); paint(x, cap, null, LW);
                curve(x, 'M-41 -19Q0 -39 41 -19', 5, INK); curve(x, 'M-41 -19Q0 -39 41 -19', 2.4, '#d8901e');
                if (m !== 'crow') solid(x, P('M0 17Q-14 12 -25 21Q-26 28 -20 29L20 29Q26 28 25 21Q14 12 0 17Z'), L.beard, 2.2, 2.4, 0.2, 0.25);
                else solid(x, P('M0 15Q-14 9 -25 16Q-26 22 -18 22L18 22Q26 22 25 16Q14 9 0 15Z'), L.beard, 2.2, 2.4, 0.2, 0.25);
                nose(x, L);
            },
        },
        duka: {
            back: (x, L) => solid(x, sym([0, -50], [-44, -50, -44, -8], [-44, 8, -36, 10], [-20, 0, 0, 0]), L.hair, LW, 4),
            front(x, L, m) {
                nose(x, L);
                for (const [a, b, r] of [[-27, 6, 6], [24, 22, 5], [10, 38, 6], [-14, -20, 5]]) glow(x, a, b, r * 1.8, 'rgba(40,28,40,0.42)', 'rgba(40,28,40,0)');
                if (m === 'grin' || m === 'angry') curve(x, 'M-17 18Q-21 26 -17 34M17 18Q21 26 17 34', 2, WARM);
                x.save(); if (m === 'dizzy' || m === 'surprised') { x.translate(4, 8); x.rotate(0.16); } if (m === 'ko') { x.translate(12, -12); x.rotate(0.35); }
                const h = P('M-43 -28Q-46 -84 0 -86Q46 -84 43 -28Z'); solid(x, h, L.hat, LW, 6, 0.26, 0.34);
                solid(x, P('M-9 -88Q0 -92 9 -88L10 -30L-10 -30Z'), shade(L.hat, 1.18), 2.4, 2.4);
                for (const s of [-1, 1]) curve(x, `M${s * 23} -78Q${s * 31} -58 ${s * 30} -34`, 2.4, 'rgba(130,70,10,0.5)');
                solid(x, P('M-55 -30Q0 -48 55 -30Q56 -18 44 -20Q0 -32 -44 -20Q-56 -18 -55 -30Z'), L.hat, LW, 3.4, 0.28, 0.3);
                glow(x, 0, -56, 30, 'rgba(255,250,190,0.95)', 'rgba(255,240,140,0)'); solid(x, ovalPath(0, -56, 12, 12), '#5a606c', 2.6, 2.4); oval(x, 0, -56, 8, 8, '#fff8c8', 1.6); oval(x, -2.6, -58.6, 2.4, 2, '#fff', 0);
                x.restore();
            },
        },
        lojz: {
            back: (x, L) => {
                solid(x, sym([0, -52], [-46, -52, -43, -8], [-43, 8, -36, 10], [-20, 0, 0, 0]), L.hair, LW, 4);
                for (const [d, k] of [['M36 -28Q62 -26 76 -2Q66 -4 62 6Q52 -14 36 -18Z', 0.86], ['M36 -26Q60 -36 80 -22Q70 -20 70 -10Q54 -20 38 -18Z', 1]]) solid(x, P(d), shade(L.hat, k), 2.4, 2.4);
            },
            front(x, L) {
                solid(x, P('M-42 -22Q-46 -62 -6 -64Q40 -66 42 -22Q36 -40 14 -42Q-22 -44 -42 -22Z'), L.hair, LW, 4, 0.3, 0.16);
                curve(x, 'M-30 -48Q-8 -60 24 -52M-34 -40Q-10 -52 30 -44', 2, 'rgba(160,180,240,0.55)');
                const b = P('M-42 -22Q0 -46 42 -22L41 -34Q0 -58 -41 -34Z'); solid(x, b, L.hat, 2.6, 2.6);
                solid(x, starPath(0, -44, 8), '#d62a22', 1.8, 1.4);
                solid(x, P('M0 18Q-8 14 -17 20Q-8 24 0 21Q8 24 17 20Q8 14 0 18Z'), L.hair, 1.4, 1); nose(x, L);
                curve(x, 'M-6 41Q0 46 6 41', 4.4, L.hair); oval(x, -40, 13, 3.6, 3.8, null, 3, '#f6c42c');
            },
        },
    };
    function head(x, who, m) {
        const L = LOOKS[who], h = HEADS[who];
        h.back(x, L); skull(x, L); eyes(x, L, m); mouth(x, L, m); h.front(x, L, m);
        // sweat when it hurts
        if (m === 'hurt' || m === 'dizzy') for (const s of [-1, 1]) solid(x, P(`M${s * 52} -18Q${s * 60} -6 ${s * 54} -4Q${s * 47} -5 ${s * 52} -18Z`), '#9fe0ff', 1.8, 1.2);
    }
    // what a long fight leaves on a face: a swollen eye and a plaster
    function bruises(x) {
        glow(x, 17, 6, 14, 'rgba(110,40,120,0.75)', 'rgba(110,40,120,0)'); curve(x, 'M8 7Q17 13 26 6', 2.4, 'rgba(90,24,90,0.8)');
        x.save(); x.translate(-24, 22); x.rotate(-0.5); for (const r of [0, 1.57]) { x.rotate(r); solid(x, boxPath(-10, -3.6, 20, 7.2, 3), '#f6e0b4', 1.8, 1.2); } x.restore();
    }
    // Dudek from behind: the back of his crop, his ears and the hat with its ribbons
    function headBack(x) {
        const L = LOOKS.dudek;
        for (const s of [-1, 1]) { solid(x, ovalPath(s * 42, 6, 9, 12, s * 0.12), L.skin, LW, 2.4); curve(x, `M${s * 45} 0Q${s * 40} 6 ${s * 45} 11`, 1.8, WARM); }
        // the tips of the moustache show past the cheeks
        for (const s of [-1, 1]) { curve(x, `M${s * 34} 27Q${s * 52} 30 ${s * 51} 15`, 8.6, INK); curve(x, `M${s * 34} 27Q${s * 52} 30 ${s * 51} 15`, 4.4, L.beard); }
        const h = sym([0, -47], [-40, -47, -41, -8], [-43, 22, -26, 38], [-14, 46, 0, 46]);
        solid(x, h, L.skin, LW, 5);
        clipped(x, h, () => {
            solid(x, P('M-50 -60H50V10Q36 22 26 24Q12 33 0 30Q-12 33 -26 24Q-36 22 -50 10Z'), L.hair, 2, 4, 0.3, 0.14);
            const R = rng(9); for (let i = 0; i < 46; i++) { const a = -36 + R() * 72, b = -20 + R() * 42; line(x, [[a, b], [a * 0.94, b + 7]], 1.4, i % 3 ? 'rgba(30,14,8,0.45)' : 'rgba(255,220,170,0.28)'); }
        });
        paint(x, h, null, LW);
        for (const [a, b, c] of [[-10, 62, '#d62a22'], [6, 68, '#f6c42c'], [16, 58, '#d62a22']]) solid(x, P(`M${a * 0.5 - 5} -28Q${a - 8} 10 ${a - 4} ${b}L${a + 1} ${b - 6}L${a + 7} ${b}Q${a + 6} 10 ${a * 0.5 + 6} -28Z`), c, 2, 2);
        leaf(x, -25, -58, 50, 9, -2.1, '#f8f2e2', 2.2); leaf(x, -25, -56, 34, 7, -2.6, '#58a848', 2);
        solid(x, P('M-35 -30Q-37 -80 -25 -86Q0 -76 25 -86Q37 -80 35 -30Z'), L.hat, LW, 5, 0.3, 0.2);
        paint(x, P('M-35.4 -52Q0 -42 35.4 -52L35 -30L-35 -30Z'), L.band, 2.2); for (let a = -28; a <= 28; a += 8) oval(x, a, -39 - Math.abs(a) * 0.12, 1.8, 1.8, '#ffe9a0', 0);
        solid(x, P('M-60 -30Q-34 -40 0 -36Q34 -40 60 -30Q54 -14 0 -13Q-54 -14 -60 -30Z'), L.hat, LW, 3.4, 0.3, 0.26);
    }

    // ================================================================================ bodies
    const waist = L => L.width / 2 * (L.waist || 0.86);
    const hem = L => Math.max(waist(L) + 12, 74);

    function chest(x, L) {
        const hw = L.width / 2, ww = waist(L);
        const p = L.belly
            ? P(`M-24 -96L-26 -78Q-34 -68 ${-hw + 18} -62Q${-hw - 2} -52 ${-hw} -22Q${-hw - 14} 40 ${-hw + 8} 78Q${-hw * 0.5} 112 0 112Q${hw * 0.5} 112 ${hw - 8} 78Q${hw + 14} 40 ${hw} -22Q${hw + 2} -52 ${hw - 18} -62Q34 -68 26 -78L24 -96Z`)
            : sym([-20, -98], [-20, -84, -23, -77], [-30, -67, -hw + 14, -62], [-hw - 2, -54, -hw, -26], [-hw + 2, 10, -ww, 44], [-ww - 3, 70, -ww, 98]);
        solid(x, p, L.skin, LW, 7, 0.2, 0.26);
        clipped(x, p, () => {
            x.fillStyle = 'rgba(110,34,50,0.3)'; x.fill(P('M-30 -100L30 -100L25 -76Q0 -50 -25 -76Z'));   // under the chin
            for (const s of [-1, 1]) {
                curve(x, `M${s * 7} -60Q${s * hw * 0.5} -66 ${s * (hw - 18)} -56`, 2.4, WARM);
                const b = L.belly ? 8 : 0, pec = P(`M${s * 3} -46Q${s * hw * 0.5} -56 ${s * (hw - 10)} -36Q${s * (hw - 8)} ${-4 + b} ${s * hw * 0.5} ${2 + b}Q${s * 12} ${2 + b} ${s * 3} ${-10 + b}Z`);
                x.fillStyle = 'rgba(255,236,206,0.2)'; x.fill(pec);
                curve(x, `M${s * (hw - 12)} ${-22 + b}Q${s * (hw - 14)} ${-1 + b} ${s * hw * 0.48} ${1 + b}Q${s * 14} ${1 + b} ${s * 4} ${-10 + b}`, 3, WARM);
                oval(x, s * hw * 0.52, -14 + b, 4.4, 3.8, 'rgba(176,72,64,0.85)', 1.2, WARM);
                x.fillStyle = SOFT; x.fill(P(`M${s * hw} -10Q${s * hw * 0.7} 40 ${s * ww * 0.8} 100L${s * hw * 1.2} 100Z`));
            }
            line(x, [[0, -44], [0, L.belly ? -4 : -6]], 2.4, WARM);
            if (L.belly) { glow(x, -26, 26, 52, 'rgba(255,240,214,0.55)', 'rgba(255,240,214,0)'); curve(x, 'M-9 62Q0 72 9 62', 4, WARM); oval(x, 0, 60, 4, 4.6, 'rgba(110,40,40,0.8)', 0); for (const s of [-1, 1]) curve(x, `M${s * (hw - 20)} 96Q${s * hw} 84 ${s * (hw + 4)} 54`, 2.4, WARM); }
            else {
                curve(x, `M0 -6V64`, 2, WARM);
                for (const [i, y] of [16, 34, 52].entries()) for (const s of [-1, 1]) if (L.abs || i < 1) { curve(x, `M${s * 4} ${y}Q${s * 16} ${y + 5} ${s * 27} ${y - 3}`, L.abs ? 2.8 : 2, WARM); if (L.abs) { x.fillStyle = 'rgba(255,236,206,0.2)'; x.fill(ovalPath(s * 15, y - 9, 11, 7)); } }
                if (L.abs) for (const s of [-1, 1]) for (const y of [-2, 9, 20]) curve(x, `M${s * (hw - 10)} ${y - 6}L${s * (hw - 28)} ${y + 4}`, 2.4, WARM);
                oval(x, 0, 62, 2.6, 3.6, 'rgba(110,40,40,0.75)', 0);
            }
            if (L.chestHair) { const R = rng(7); for (let i = 0; i < 90; i++) { const b = -48 + R() * 60, w = 44 - Math.abs(b + 24) * 0.8, a = (R() - 0.5) * 2 * w; curve(x, `M${a} ${b}q${-3 + R() * 6} 5 ${R() * 3} 8`, 1.6, 'rgba(50,26,16,0.75)'); } }
        });
        paint(x, p, null, LW);
        if (L.shirt === 'smock') smock(x, L, hw, ww);
        if (L.shirt === 'singlet') singlet(x, L, hw, ww);
        if (L.shirt === 'braces') for (const s of [-1, 1]) {
            solid(x, P(`M${s * (hw * 0.62)} -66L${s * (hw * 0.62 + 15)} -64Q${s * (ww * 0.74 + 10)} 20 ${s * (ww * 0.62 + 12)} 98L${s * (ww * 0.62 - 8)} 98Q${s * (ww * 0.7 - 6)} 20 ${s * hw * 0.62} -66Z`), '#e8621e', 2.6, 2.6);
            for (const y of [-24, 26]) line(x, [[s * hw * 0.62 + s, y], [s * hw * 0.62 + s * 14, y + 1]], 5, '#ffe9a0');
        }
    }
    function smock(x, L, hw, ww) {
        const p = P(`M-24 -72Q${-hw * 0.6} -72 ${-hw + 6} -60Q${-hw - 6} -40 ${-hw} 0Q${-ww - 8} 50 ${-ww - 6} 98L${ww + 6} 98Q${ww + 8} 50 ${hw} 0Q${hw + 6} -40 ${hw - 6} -60Q${hw * 0.6} -72 24 -72Q0 -44 -24 -72Z`);
        solid(x, p, L.cloth, LW, 6, 0.2, 0.3);
        clipped(x, p, () => {
            for (const [a, b, c] of [[-40, -20, -46], [38, -16, 44], [-14, 34, -20], [18, 30, 24]]) curve(x, `M${a} ${b}Q${(a + c) / 2 + 5} 40 ${c} 96`, 2.2, 'rgba(50,80,130,0.35)');
            const R = rng(3), cols = ['#e63a30', '#2f72d8', '#f6c42c', '#36a044', '#a044b8'];
            for (let i = 0; i < 17; i++) { const a = -hw + 14 + R() * (hw * 2 - 28), b = -44 + R() * 130, r = 3.4 + R() * 6, c = cols[i % 5]; x.fillStyle = c; x.fill(ovalPath(a, b, r, r * 0.85)); for (let k = 0; k < 3; k++) { const t = R() * TAU; x.fill(ovalPath(a + Math.cos(t) * r * 1.6, b + Math.sin(t) * r * 1.5, r * 0.26, r * 0.26)); } if (i % 4 === 0) { x.fillRect(a - 1.6, b, 3.2, r * 2.6); } oval(x, a - r * 0.3, b - r * 0.3, r * 0.26, r * 0.2, 'rgba(255,255,255,0.6)', 0); }
        });
        paint(x, p, null, LW);
        // a bohemian's bow
        for (const s of [-1, 1]) { solid(x, P(`M0 -58Q${s * 14} -80 ${s * 31} -70Q${s * 34} -56 ${s * 28} -46Q${s * 14} -46 0 -58Z`), '#d62a22', 2.4, 2.6); solid(x, P(`M${s * 2} -56L${s * 14} -26L${s * 3} -30Z`), '#d62a22', 2, 1.6); }
        solid(x, ovalPath(0, -58, 6.4, 6.4), '#e8463a', 2.2, 2);
    }
    function singlet(x, L, hw, ww) {
        const p = P(`M${-hw * 0.62} -70L${-hw * 0.34} -72Q${-hw * 0.34} -30 0 -26Q${hw * 0.34} -30 ${hw * 0.34} -72L${hw * 0.62} -70Q${hw * 0.6} -30 ${hw - 3} -8Q${ww + 4} 44 ${ww + 2} 98L${-ww - 2} 98Q${-ww - 4} 44 ${-hw + 3} -8Q${-hw * 0.6} -30 ${-hw * 0.62} -70Z`);
        solid(x, p, L.cloth, LW, 6, 0.28, 0.2);
        clipped(x, p, () => { for (const s of [-1, 1]) curve(x, `M${s * hw * 0.5} 10Q${s * ww * 0.7} 50 ${s * ww * 0.62} 98`, 2.2, 'rgba(10,6,20,0.45)'); });
        curve(x, `M${-hw * 0.34 - 3} -70Q${-hw * 0.34} -22 0 -20Q${hw * 0.34} -22 ${hw * 0.34 + 3} -70`, 2.6, L.trim);
        crest(x, 0, 14, 1, L);
    }
    // the red and white shield
    function crest(x, a, b, s, L) {
        x.save(); x.translate(a, b); x.scale(s, s);
        const p = P('M-20 -20H20V6Q18 20 0 28Q-18 20 -20 6Z'); x.fillStyle = L.ghost ? '#1a0c14' : '#fffaf0'; x.fill(p);
        clipped(x, p, () => checks(x, -20, -20, 40, 50, 10, L.ghost ? '#8a1018' : '#e02a26')); paint(x, p, null, 2.6); x.restore();
    }

    function trunks(x, L, back) {
        const a = waist(L) + 5, b = hem(L), p = P(`M${-a} 72Q0 82 ${a} 72Q${b + 2} 110 ${b} 150Q${b * 0.5} 160 8 153L0 132L-8 153Q${-b * 0.5} 160 ${-b} 150Q${-b - 2} 110 ${-a} 72Z`);
        solid(x, p, L.trunks, LW, 6, 0.26, 0.24);
        clipped(x, p, () => {
            if (L.checks) checks(x, -b - 4, 74, b * 2 + 12, 90, 14, L.checks);
            else for (const s of [-1, 1]) { x.fillStyle = L.stripe; x.fill(P(`M${s * (a + 4)} 70L${s * (a - 9)} 70Q${s * (b - 14)} 110 ${s * (b - 17)} 160L${s * (b + 6)} 160Z`)); curve(x, `M${s * (a - 10)} 70Q${s * (b - 15)} 110 ${s * (b - 18)} 160`, 2, INK); }
            for (const s of [-1, 1]) for (const [q, e, w] of [[0.3, 0.42, 8], [0.62, 0.66, -4]]) curve(x, `M${s * a * q} 90Q${s * (b * e + w)} 120 ${s * b * e} 152`, 2.2, 'rgba(40,10,40,0.34)');
            x.fillStyle = 'rgba(50,14,48,0.2)'; x.fill(P(`M-14 160L0 112L14 160Z`));
            line(x, [[0, 96], [0, 134]], 2.2, 'rgba(40,10,40,0.5)');
        });
        paint(x, p, null, LW);
        if (!back && EMBLEM[L.id]) { x.save(); x.translate(-b * 0.46, 126); EMBLEM[L.id](x); x.restore(); }
        // the waistband, or a champion's belt
        const h = L.champ ? 30 : 17, y = L.champ ? 62 : 67;
        const band = P(`M${-a - 2} ${y}Q0 ${y + 10} ${a + 2} ${y}L${a + 2} ${y + h}Q0 ${y + h + 10} ${-a - 2} ${y + h}Z`);
        solid(x, band, L.belt, LW, 3.4, 0.22, 0.3);
        if (L.champ) {
            solid(x, ovalPath(0, y + 21, 36, 23), '#ffe06a', LW, 4); solid(x, ovalPath(0, y + 21, 27, 16), '#d62a22', 2.2, 2.6); solid(x, starPath(0, y + 21, 13), '#fff0a0', 1.8, 1.6);
            for (const s of [-1, 1]) solid(x, ovalPath(s * 55, y + 19, 11, 10), '#ffe06a', 2.2, 2.4);
        } else if (L.belly) { /* his belly hangs over it */ } else if (!back) {
            for (const s of [-1, 1]) curve(x, `M0 ${y + 14}Q${s * 14} ${y + 4} ${s * 13} ${y + 15}Q${s * 8} ${y + 20} 0 ${y + 15}Q${s * 6} ${y + 28} ${s * 9} ${y + 36}`, 2.6, INK);
        }
        if (!L.champ && !L.belly) for (let q = -a + 10; q < a - 4; q += 14) if (Math.abs(q) > 18 || back) oval(x, q, y + 13 - Math.abs(q) * 0.045, 2.2, 2.2, L.trim, 0);
    }
    const EMBLEM = {
        jozek(x) { solid(x, P('M-15 2Q-15 -13 2 -13Q17 -12 15 0Q13 7 5 4Q-1 3 1 9Q0 14 -6 12Q-14 10 -15 2Z'), '#d8a050', 2, 2); [['#e63a30', -8, -3], ['#f6c42c', 0, -8], ['#36a044', 8, -5]].forEach(([c, a, b]) => oval(x, a, b, 2.8, 2.6, c, 1)); },
        ferenc(x) { solid(x, P('M-9 -9Q9 -14 11 0Q9 14 -3 18Q3 6 -5 2Q-12 -2 -9 -9Z'), '#ffd04a', 2, 2); curve(x, 'M-4 -10Q-6 -16 -1 -20', 3.4, '#2a7a34'); },
        duka(x) { solid(x, P('M0 -19Q15 -4 12 7Q9 16 0 16Q-10 16 -12 7Q-13 -1 -6 -7Q-5 0 -1 0Q3 -8 0 -19Z'), '#ff8a1e', 2, 2); paint(x, P('M0 0Q6 6 4 11Q0 15 -4 11Q-6 6 0 0Z'), '#ffe04a', 0); },
        lojz(x) { solid(x, P('M-14 9L-17 -9L-7 -1L0 -14L7 -1L17 -9L14 9Z'), '#ffd84a', 2, 2); for (const a of [-7, 0, 7]) oval(x, a, 5, 1.8, 1.8, '#d62a22', 0); },
    };

    // Dudek's back: broad at the shoulders, in the dark singlet with the shield
    function backTorso(x) {
        const L = LOOKS.dudek, p = sym([-20, -212], [-20, -192, -30, -184], [-62, -174, -88, -156], [-102, -140, -97, -112], [-86, -66, -70, -14]);
        solid(x, p, L.skin, LW, 7, 0.22, 0.26);
        clipped(x, p, () => { for (const s of [-1, 1]) { curve(x, `M${s * 24} -150Q${s * 40} -122 ${s * 66} -118Q${s * 84} -124 ${s * 88} -142`, 3, WARM); curve(x, `M${s * 20} -186Q${s * 46} -178 ${s * 66} -164`, 2.6, WARM); x.fillStyle = SOFT; x.fill(P(`M${s * 100} -120Q${s * 72} -70 ${s * 60} -10L${s * 100} -10Z`)); } });
        paint(x, p, null, LW);
        const t = P('M-46 -178L-22 -186Q-24 -138 0 -126Q24 -138 22 -186L46 -178Q48 -134 80 -98Q82 -56 70 -12L-70 -12Q-82 -56 -80 -98Q-48 -134 -46 -178Z');
        solid(x, t, L.cloth, LW, 6, 0.28, 0.22);
        clipped(x, t, () => { line(x, [[0, -122], [0, -100]], 2.4, 'rgba(10,6,20,0.5)'); for (const s of [-1, 1]) { curve(x, `M${s * 44} -96Q${s * 40} -50 ${s * 46} -14`, 2.4, 'rgba(10,6,20,0.45)'); curve(x, `M${s * 26} -30Q${s * 40} -24 ${s * 66} -34`, 2.2, 'rgba(10,6,20,0.4)'); } });
        curve(x, 'M-25 -184Q-27 -134 0 -121Q27 -134 25 -184', 2.8, L.trim);
        for (const s of [-1, 1]) curve(x, `M${s * 43} -178Q${s * 45} -132 ${s * 77} -96`, 2.8, L.trim);
        crest(x, 0, -76, 1.15, L);
    }

    // ================================================================================ arms, legs and gloves
    // Limbs are painted lying along x, 100 long, and stretched to fit. The ink round them is a part of
    // its own that goes under both halves, so there is no line across the elbow or the knee.
    const LIMB = {
        U: [[0, 18.5], [0.16, 20], [0.45, 18.6], [0.75, 14.6], [1, 13]],
        F: [[0, 13], [0.22, 16], [0.5, 14.6], [0.8, 11.4], [1, 11]],
        T: [[0, 29], [0.3, 29], [0.7, 24], [1, 21]],
        S: [[0, 20], [0.3, 23], [0.6, 20], [1, 14]],
    };
    function limbPath(prof, k = 1) {
        const pts = [], n = prof.length;
        const at = t => { let i = 1; while (i < n - 1 && t > prof[i][0]) i++; const [a, b] = [prof[i - 1], prof[i]], f = (t - a[0]) / (b[0] - a[0]); return mix(a[1], b[1], (1 - Math.cos(f * Math.PI)) / 2) * k; };
        for (let i = 0; i <= 20; i++) pts.push([i * 5, -at(i / 20)]);
        const e = at(1), s = at(0);
        for (let i = 1; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; pts.push([100 + Math.cos(a) * e, Math.sin(a) * e]); }
        for (let i = 20; i >= 0; i--) pts.push([i * 5, at(i / 20)]);
        for (let i = 1; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI; pts.push([Math.cos(a) * s, Math.sin(a) * s]); }
        return polyPath(pts);
    }
    function limbInk(x, n, k) { x.lineWidth = LW * 2; x.strokeStyle = INK; const p = limbPath(LIMB[n], k); x.stroke(p); x.fillStyle = INK; x.fill(p); }
    function limbFill(x, L, n, k) {
        const p = limbPath(LIMB[n], k), sleeve = n === 'U' && L.shirt === 'smock', c = sleeve ? L.cloth : L.skin, r = 20 * k * (n === 'T' || n === 'S' ? 1.3 : 1);
        x.fillStyle = grad(x, 0, -r, 0, r, shade(c, 0.8), c, shade(c, 1.16), c, shade(c, 0.76)); x.fill(p);
        clipped(x, p, () => {
            if (sleeve) { for (const [a, b] of [[20, 34], [46, 60], [70, 84]]) curve(x, `M${a} ${-18 * k}Q${b} 0 ${a + 4} ${18 * k}`, 2, 'rgba(50,80,130,0.35)'); for (const [a, b, c2] of [[34, -6, '#e63a30'], [58, 7, '#f6c42c'], [78, -4, '#36a044']]) oval(x, a, b, 4.6, 4, c2, 0); return; }
            if (n === 'U') { curve(x, `M16 ${4 * k}Q46 ${17 * k} 78 ${8 * k}`, 2.4, WARM); curve(x, `M30 ${-14 * k}Q26 ${-4 * k} 34 ${2 * k}`, 2.2, WARM); }
            if (n === 'F') { curve(x, `M12 ${-6 * k}Q40 ${-2 * k} 72 ${-5 * k}`, 2, 'rgba(130,46,40,0.4)'); if (L.hairy) for (let i = 0; i < 16; i++) curve(x, `M${14 + i * 4.6} ${(-8 + (i * 7) % 17) * k}q3 2 6 1`, 1.4, 'rgba(50,26,16,0.6)'); }
            if (n === 'S') { curve(x, 'M2 -10Q12 0 2 11', 2.4, WARM); curve(x, 'M24 -4Q50 2 78 -2', 2, 'rgba(130,46,40,0.35)'); }
        });
    }
    // The glove pointing away from the elbow, thumb towards +y; 0, 0 is the middle of the padding.
    function glove(x, L) {
        const c = L.gloves;
        solid(x, P('M-58 -17Q-40 -23 -20 -22L-20 22Q-40 23 -58 17Q-61 0 -58 -17Z'), L.cuff, LW, 4, 0.22, 0.3);
        for (const a of [-50, -42, -34]) { line(x, [[a, -7], [a + 6, 7]], 2.4, shade(c, 0.6)); line(x, [[a, 7], [a + 6, -7]], 2.4, shade(c, 0.6)); }
        const p = P('M-26 -21Q-10 -34 12 -31Q35 -27 35 -2Q34 24 12 29Q-10 31 -26 21Q-31 0 -26 -21Z');
        solid(x, p, c, LW, 6, 0.26, 0.22);
        curve(x, 'M14 -26Q27 -14 25 8', 2.6, shade(c, 0.62)); curve(x, 'M-22 -14Q-8 -20 6 -20', 2.4, shade(c, 0.62));
        solid(x, P('M-20 12Q-14 4 0 8Q18 12 22 22Q22 34 8 36Q-16 36 -20 12Z'), shade(c, 0.93), LW, 4, 0.26, 0.24);
        x.fillStyle = 'rgba(255,255,255,0.5)'; x.fill(ovalPath(4, -20, 13, 4.4, 0.1)); oval(x, 23, -13, 3, 4, 'rgba(255,255,255,0.55)', 0, INK, -0.5);
        if (L.gloveMark) flower(x, -4, -5, 8.4, L.gloveMark, '#ffe9a0', 5);
    }
    // ... and coming straight at us
    function fist(x, L) {
        const c = L.gloves;
        solid(x, P('M-19 -35Q0 -41 19 -35L27 0H-27Z'), L.cuff, LW, 3); for (const a of [-14, 14]) line(x, [[a, -33], [a * 1.1, -18]], 2, shade(c, 0.6));
        solid(x, ovalPath(0, 0, 32, 30), c, LW, 7, 0.28, 0.2);
        curve(x, 'M-27 -4Q-14 -13 0 -11Q14 -13 27 -4', 2.4, shade(c, 0.58)); for (const a of [-13, 0, 13]) curve(x, `M${a} -11Q${a * 1.1} 0 ${a * 0.95} 11`, 1.9, shade(c, 0.64));
        solid(x, P('M-24 7Q-10 3 6 9Q17 15 11 24Q0 31 -16 25Q-28 18 -24 7Z'), shade(c, 0.94), LW, 4, 0.26, 0.24);
        x.fillStyle = 'rgba(255,255,255,0.55)'; x.fill(ovalPath(-10, -20, 11, 4.4, -0.3)); oval(x, 7, -22, 3.4, 2.2, 'rgba(255,255,255,0.5)', 0);
    }
    function boot(x, L, back) {
        const c = L.shoes;
        solid(x, P('M-17 -34L17 -34Q19 -14 21 0Q28 12 24 24L-24 24Q-28 12 -21 0Q-19 -14 -17 -34Z'), c, LW, 4, 0.28, 0.26);
        solid(x, boxPath(-20, -46, 40, 16, 6), '#fffaf0', 2.6, 3); line(x, [[-18, -40], [18, -40]], 2.4, L.trunks);
        if (back) { curve(x, 'M0 -28V18', 2.4, 'rgba(20,8,10,0.6)'); solid(x, P('M-13 8H13L15 24H-15Z'), shade(c, 0.8), 2.2, 2); } else {
            paint(x, P('M-7 -30H7L9 2H-9Z'), shade(c, 1.35), 2); for (const y of [-24, -16, -8]) { line(x, [[-9, y], [9, y + 5]], 2.2, '#fffaf0'); line(x, [[9, y], [-9, y + 5]], 2.2, '#fffaf0'); }
            curve(x, 'M-20 8Q0 -4 20 8', 2.4, 'rgba(20,8,10,0.6)');
        }
        solid(x, boxPath(-27, 20, 54, 9, 4), '#4a3438', 2.4, 1.6);
    }

    // ================================================================================ the parts of one boxer
    const HEAD_BOX = [-84, -132, 88, 92];
    // name: [x0, y0, x1, y1, how much finer than the screen, painter]
    function partsOf(who, back) {
        const L = LOOKS[who], k = L.arm || 1, hw = L.width / 2 + 20, out = {};
        const limbs = n => { out['i' + n] = [-34, -38, 134, 38, 1, x => limbInk(x, n, k)]; out[n] = [-34, -38, 134, 38, 1, x => limbFill(x, L, n, k)]; };
        'UFTS'.split('').forEach(limbs);
        out.elbowI = [-20, -20, 20, 20, 1, x => { x.fillStyle = INK; x.fill(ovalPath(0, 0, 13 * k + LW, 13 * k + LW)); }];
        out.elbow = [-20, -20, 20, 20, 1, x => { x.fillStyle = L.skin; x.fill(ovalPath(0, 0, 12.4 * k, 12.4 * k)); }];
        out.glove = [-66, -40, 42, 42, 1.4, x => glove(x, L)];
        out.boot = [-34, -52, 34, 34, 1, x => boot(x, L, back)];
        if (back) {
            out.trunks = [-104, 56, 104, 166, 1, x => trunks(x, L, true)];
            out.chest = [-112, -220, 112, 0, 1, x => backTorso(x)];
            out.head = [...HEAD_BOX, 1, x => headBack(x)];
        } else {
            const w = Math.max(hw, hem(L) + 8);
            out.fist = [-38, -40, 38, 36, 1.9, x => fist(x, L)];
            out.trunks = [-w, 56, w, 166, 1, x => trunks(x, L)];
            out.chest = [-w, -104, w, 118, 1, x => chest(x, L)];
            out.bruise = [...HEAD_BOX, 1, x => bruises(x)];
            for (const f of FACES) out['face-' + f] = [...HEAD_BOX, 1, x => head(x, who, f)];
        }
        return out;
    }
    const cache = {};
    const lazy = (o, n, make) => Object.defineProperty(o, n, { enumerable: true, configurable: true, get() { const v = make(); Object.defineProperty(o, n, { value: v }); return v; } });
    // the parts by name, { c: canvas, x0, y0, res }; each is painted when it is first asked for
    function bake(who, back = false) {
        const id = who + (back ? '-back' : '');
        if (cache[id]) return cache[id];
        const set = {}, defs = partsOf(who, back);
        for (const n in defs) lazy(set, n, () => {
            const [x0, y0, x1, y1, fine, fn] = defs[n], res = K * (back ? 0.85 : 1.3) * fine, [c, x] = Brush.canvas(x1 - x0, y1 - y0, res);
            x.translate(-x0, -y0); fn(x); return { c, x0, y0, res };
        });
        return cache[id] = set;
    }

    // ================================================================================ putting them together
    // Everything returned is [part, x, y, rotation, scale x, scale y], from the back to the front.
    function limbAt(out, n, ax, ay, bx, by, wide) {
        out.push([n, ax, ay, Math.atan2(by - ay, bx - ax), Math.hypot(bx - ax, by - ay) / 100, wide]);
    }
    function armAt(out, sx, sy, gx, gy, gs, side, thick, back) {
        // the less he reaches, the more the elbow drops out and down
        const bend = Math.max(6, 70 - Math.hypot(gx - sx, gy - sy) * 0.3), ex = (sx + gx) / 2 + side * bend * 0.62, ey = (sy + gy) / 2 + bend * 0.78;
        const k = (0.75 + gs * 0.25) * thick, f = -side * k, r = Math.atan2(gy - ey, gx - ex);
        const near = !back && gs > 1.32 ? 1.35 : 1;                                   // the forearm of a punch comes closer too
        const wx = gx - Math.cos(r) * 26 * gs, wy = gy - Math.sin(r) * 26 * gs;     // the wrist is inside the cuff
        limbAt(out, 'iU', sx, sy, ex, ey, f); limbAt(out, 'iF', ex, ey, wx, wy, f * near); out.push(['elbowI', ex, ey, 0, k, k]);
        limbAt(out, 'U', sx, sy, ex, ey, f); out.push(['elbow', ex, ey, 0, k, k]); limbAt(out, 'F', ex, ey, wx, wy, f * near);
        if (near > 1) out.push(['fist', gx, gy, 0, -side * gs, gs]);
        else out.push(['glove', gx, gy, r, gs, -side * gs]);
    }
    // Legs run from the hips to feet that stay where they are on the floor while the body moves over
    // them, until he jumps higher than they reach. A body lying down takes its legs along.
    function legsAt(out, p, unit, hip, hipY, foot, footY, len) {
        const stand = 1 - Math.min(1, Math.max(0, (Math.abs(p.rot) - 0.35) / 0.4)), c = Math.cos(-p.rot), s = Math.sin(-p.rot);
        for (const side of [-1, 1]) {
            const wx = side * foot - p.x / unit / p.s, wy = footY - p.y / unit / p.s;
            const hx = side * hip, tx = mix(side * foot, wx * c - wy * s, stand), ty = mix(footY, wx * s + wy * c, stand);
            const far = Math.min(1, len * 1.06 / Math.hypot(tx - hx, ty - hipY)), fx = hx + (tx - hx) * far, fy = hipY + (ty - hipY) * far;
            const [kx, ky] = joint([hx, hipY], [fx, fy], len, [side, -0.15]);
            limbAt(out, 'iT', hx, hipY, kx, ky, side); limbAt(out, 'iS', kx, ky, fx, fy, side); limbAt(out, 'T', hx, hipY, kx, ky, side); limbAt(out, 'S', kx, ky, fx, fy, side);
            out.push(['boot', fx, fy + 6, -p.rot * stand, side, 1]);
        }
    }
    const FRONT_UNIT = 1.25, BACK_UNIT = 0.72;
    // o: { breath, face, bruised }
    function layout(who, p, back, o = {}) {
        const L = LOOKS[who], out = [], br = 1 + (o.breath || 0);
        if (back) {
            // Dudek's waist is at 0, 0 and his trunks are the front ones seen from behind
            legsAt(out, p, BACK_UNIT, 44, 40, 50, 160, 134);
            out.push(['trunks', 0, -96, 0, 1.1, 1.1], ['chest', 0, 0, 0, 1, br]);
            const arms = [() => armAt(out, -84, -148 * br, p.lx, p.ly, p.ls, -1, 1.25, true), () => armAt(out, 84, -148 * br, p.rx, p.ry, p.rs, 1, 1.25, true)];
            if (p.ly < p.ry) arms.reverse();
            arms.forEach(f => f());
            out.push(['head', p.hx, -226 * br + p.hy, p.hx * 0.01, 1, 1]);
            return out;
        }
        const hw = L.width / 2, b = hem(L);
        legsAt(out, p, FRONT_UNIT, b * 0.5, 128, b * 0.62, 268, 142);
        const parts = [['chest', 0, 0, 0, 1 + (o.breath || 0) * 0.6, br], ['trunks', 0, 0, 0, 1, 1]];
        out.push(...(L.belly ? parts.reverse() : parts));
        const hk = L.headR / 46;
        out.push(['face-' + (o.face || p.face), p.hx, -112 * br + p.hy, p.hx * 0.012, hk, hk]);
        if (o.bruised) out.push(['bruise', p.hx, -112 * br + p.hy, p.hx * 0.012, hk, hk]);
        const arms = [() => armAt(out, -hw + 12, -46 * br, p.lx, p.ly, p.ls, -1, 1), () => armAt(out, hw - 12, -46 * br, p.rx, p.ry, p.rs, 1, 1)];
        if (p.ls > p.rs) arms.reverse();
        arms.forEach(f => f());
        return out;
    }
    // a boxer standing still on a canvas; dark: a colour that turns him into a silhouette
    function still(x, who, p, o = {}) {
        const set = bake(who), k = p.s;
        const draw = y => {
            y.save(); y.translate(p.x, p.y); y.rotate(p.rot); y.scale(k, k);
            for (const [n, a, b, r, sx, sy] of layout(who, p, false, o)) { const t = set[n]; y.save(); y.translate(a, b); y.rotate(r); y.scale(sx, sy); y.drawImage(t.c, t.x0, t.y0, t.c.width / t.res, t.c.height / t.res); y.restore(); }
            y.restore();
        };
        if (!o.dark) { draw(x); return; }
        const m = x.getTransform(), [c, y] = Brush.canvas(x.canvas.width, x.canvas.height, 1);
        y.setTransform(m); draw(y); y.resetTransform(); y.globalCompositeOperation = 'source-in'; y.fillStyle = o.dark; y.fillRect(0, 0, c.width, c.height);
        x.save(); x.resetTransform(); x.drawImage(c, 0, 0); x.restore();
    }

    // A boxer in a scene. The flash of a tell is a second copy of every part, one flat colour, laid
    // over the first, because a tint can only darken.
    class Puppet {
        constructor(scene, who, back = false) {
            this.who = who; this.back = back; this.scene = scene;
            this.set = bake(who, back); this.id = `boxer/${who}${back ? '-back' : ''}/`;
            for (const n in this.set) if (!scene.textures.exists(this.id + n)) scene.textures.addImage(this.id + n, this.set[n].c);
            this.box = scene.add.container(0, 0); this.pairs = [];
        }
        pair(i) {
            while (this.pairs.length <= i) { const mk = () => { const o = this.scene.add.image(0, 0, this.id + 'boot'); this.box.add(o); return o; }; this.pairs.push([mk(), mk()]); }
            return this.pairs[i];
        }
        show(x, y, unit, p, o = {}) {
            const list = layout(this.who, p, this.back, o), F = p.flash > 0.01 ? Math.min(1, p.flash) : 0;
            this.box.setPosition(x + p.x, y + p.y).setScale(p.s * unit).setRotation(p.rot);
            const tint = p.tint > 0.01 ? Phaser.Display.Color.GetColor(255, 255 - 120 * p.tint, 255 - 60 * p.tint) : 0xffffff;
            this.pair(list.length - 1);
            this.pairs.forEach(([a, b], i) => {
                const it = list[i];
                a.setVisible(!!it); b.setVisible(!!it && F > 0);
                if (!it) return;
                const [n, px, py, r, sx, sy] = it, t = this.set[n], w = t.c.width / t.res, h = t.c.height / t.res;
                for (const q of F ? [a, b] : [a]) q.setTexture(this.id + n).setOrigin(-t.x0 / w, -t.y0 / h).setPosition(px, py).setRotation(r).setScale(sx / t.res, sy / t.res);
                a.setTint(tint).setAlpha(1 - p.fade);
                if (F) b.setTintFill(p.flashColor ?? 0xffffff).setAlpha(F * (1 - p.fade));
            });
        }
    }

    return { still, head, Puppet, FRONT_UNIT, BACK_UNIT };
})();
