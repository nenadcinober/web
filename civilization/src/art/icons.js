// The little pictures: goods and what the land gives, signs that stand in the texts, buildings and
// wonders. Each is painted round 0, 0 and fits within 16; buildings stand on y = 14.
const Icons = (() => {
    const { INK, canvas, glow, P, ovalPath, boxPath, paint, solid, oval, line, curve, starPath, leaf, flower, limb } = Brush;
    const GOLD = '#f6c22e', RED = '#e23a2e', STEEL = '#b9c6d8', WOOD = '#b0703a', WALL = '#fdf4de', ROOF = '#d2502e', COPPER = '#4fae88';
    const put = (x, a, b, k, f, turn = 0) => { x.save(); x.translate(a, b); x.rotate(turn); x.scale(k, k); f(x); x.restore(); };
    const two = (x, d, w, c) => { curve(x, d, w + 2, INK); curve(x, d, w, c); };

    // ---- pieces of buildings -------------------------------------------------------------------------
    // walls from a to a + w, standing on b; the roof rises over them, with rows of tiles
    function hut(x, a, b, w, h, o = {}) {
        const r = o.rise || h * 0.8, e = 2, roof = o.roof || ROOF;
        solid(x, boxPath(a, b - h, w, h), o.wall || WALL, 1.2, 1.4, 0.2, 0.2);
        const p = o.gable ? P(`M${a - e} ${b - h + 1}L${a + w / 2} ${b - h - r}L${a + w + e} ${b - h + 1}Z`) : P(`M${a - e} ${b - h + 1}L${a + 2} ${b - h - r}H${a + w - 2}L${a + w + e} ${b - h + 1}Z`);
        solid(x, p, roof, 1.2, 1.6, 0.25, 0.3); x.save(); x.clip(p);
        for (let j = 1; j < r / 3; j++) for (let i = -1; i < w / 3 + 2; i++) curve(x, `M${a - 2 + i * 3 + (j % 2) * 1.5} ${b - h - r + j * 3}q1.5 1.6 3 0`, 0.5, 'rgba(60,16,10,0.55)');
        x.restore(); paint(x, p, null, 1.2);
        if (o.door !== false) { const d = a + w * (o.door || 0.5); solid(x, P(`M${d - 2} ${b}V${b - h * 0.55}Q${d} ${b - h * 0.75} ${d + 2} ${b - h * 0.55}V${b}Z`), '#8a4a26', 0.8, 0.6); }
        for (const q of o.win || []) { paint(x, boxPath(a + w * q - 1.5, b - h * 0.72, 3, 3.2), '#ffd95a', 0.8); line(x, [[a + w * q, b - h * 0.72], [a + w * q, b - h * 0.72 + 3.2]], 0.5, INK); }
    }
    const onion = (x, a, b, k = 1, c = COPPER) => put(x, a, b, k, () => { solid(x, P('M-4.4 0C-7 -5 -1 -6.4 -0.8 -11H0.8C1 -6.4 7 -5 4.4 0Z'), c, 1.1, 1.4); two(x, 'M0 -11V-16M-1.8 -14.2H1.8', 0.9, GOLD); });
    const spire = (x, a, b, w, h, k = 1, wall = '#fbeec8') => { solid(x, boxPath(a - w / 2, b - h, w, h), wall, 1.2, 1.2); paint(x, P(`M${a - 1.3} ${b - h + 6.4}V${b - h + 3.4}Q${a} ${b - h + 1.4} ${a + 1.3} ${b - h + 3.4}V${b - h + 6.4}Z`), '#3a3050', 0.7); onion(x, a, b - h + 0.4, k * w / 8); };
    const chimney = (x, a, b, h, c = '#c8745a') => { solid(x, P(`M${a - 1.8} ${b}L${a - 1.3} ${b - h}H${a + 1.3}L${a + 1.8} ${b}Z`), c, 1, 0.8); for (const [u, v, r] of [[1.6, -2.4, 1.8], [4.2, -4.8, 2.4]]) solid(x, ovalPath(a + u, b - h + v, r, r * 0.8), '#eee6ea', 0.6, 0.6); };
    const stoneTower = (x, a, b, w, h, c = '#d8ccb8') => { solid(x, boxPath(a - w / 2, b - h, w, h), c, 1.2, 1.4); for (let i = 0; i < 3; i++) solid(x, boxPath(a - w / 2 - 1 + i * (w + 2) / 3 + 0.3, b - h - 3, (w + 2) / 3 - 0.8, 3.4), c, 0.9, 0.6); for (let j = 0; j < h / 4 - 1; j++) line(x, [[a - w * 0.3 + (j % 2) * w * 0.3, b - h + 3 + j * 4], [a - w * 0.3 + (j % 2) * w * 0.3 + w * 0.25, b - h + 3 + j * 4]], 0.6, 'rgba(90,70,60,0.6)'); };
    const wheel = (x, a, b, r, c = WOOD) => { for (const [w, k] of [[3.4, INK], [1.6, c]]) { x.lineWidth = w; x.strokeStyle = k; x.stroke(ovalPath(a, b, r, r)); for (let i = 0; i < 3; i++) { const t = i * Math.PI / 3; line(x, [[a - Math.cos(t) * r, b - Math.sin(t) * r], [a + Math.cos(t) * r, b + Math.sin(t) * r]], w * 0.7, k); } } };
    const coin = (x, a = 0, b = 0, r = 10) => { solid(x, ovalPath(a, b, r, r), GOLD, r * 0.15, r * 0.2, 0.28, 0.6); x.lineWidth = r * 0.09; x.strokeStyle = '#a8741a'; x.stroke(ovalPath(a, b, r * 0.7, r * 0.7)); flower(x, a, b, r * 0.5, '#fff2b0', RED); };
    const face = (x, mood) => { solid(x, ovalPath(0, 0, 13, 13), mood ? '#ffd44a' : '#f2744a', 1.8, 2.6, 0.22, 0.4); for (const s of [-1, 1]) { oval(x, s * 4.6, -2.4, 1.9, 2.6, INK, 0); if (!mood) line(x, [[s * 8, -8.4], [s * 2.4, -5.6]], 2, INK); } mood ? paint(x, P('M-7 3Q0 13 7 3Q0 5 -7 3Z'), '#8a1c1c', 1.3) : curve(x, 'M-5.6 8Q0 3 5.6 8', 2, INK); };
    const book = (x, c) => { solid(x, P('M-14 -7Q-7 -11 0 -7Q7 -11 14 -7V9Q7 5 0 9Q-7 5 -14 9Z'), c, 1.4, 1.6); for (const s of [-1, 1]) { solid(x, P(`M${s * 12} -8Q${s * 6} -12 0 -8V7Q${s * 6} 3 ${s * 12} 6.6Z`), '#fff8e6', 1, 1, 0.12, 0); for (const b of [-5, -1.6, 1.8]) curve(x, `M${s * 10} ${b}Q${s * 6} ${b - 2.2} ${s * 2.4} ${b}`, 0.8, '#a87848'); } };

    const D = {
        // ---- the land and its goods ----
        wheat(x) { for (const [a, t] of [[-5, -0.32], [5, 0.32], [0, 0]]) put(x, a * 0.4, 14, 1, () => { two(x, 'M0 0V-18', 1.3, '#d8a02c'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) leaf(x, 0, -13 - i * 3, 5.4, 1.9, -Math.PI / 2 + s * 0.6, '#f8cc44', 0.8); leaf(x, 0, -26, 6, 1.9, -Math.PI / 2, '#ffe07a', 0.8); }, t); two(x, 'M-4 6Q0 8.4 4 6', 2, RED); },
        cattle(x) {
            for (const a of [-9, -4.6, 5, 9]) limb(x, [[a, 3], [a, 12]], [3, 2.6], '#fbf4e6', 1);
            solid(x, P('M-12 -5Q-1 -9 10 -5Q14 0 11 6Q0 9 -11 6Q-14 0 -12 -5Z'), '#fbf4e6', 1.5, 2); for (const [a, b, r] of [[-6, -2, 3.4], [2, 1.6, 3], [7, -3, 2.4]]) oval(x, a, b, r, r * 0.8, '#a8502c', 0);
            two(x, 'M-12 -4Q-16 0 -14.4 6', 1.2, '#fbf4e6'); solid(x, P('M8 -9Q8 -14 13 -13.4Q17 -12 16 -5Q15 -1.6 12 -2Q8.6 -3 8 -9Z'), '#a8502c', 1.4, 1.4); solid(x, ovalPath(14, -4, 2.8, 2.2), '#f4b8a8', 1, 0.6); two(x, 'M9 -13Q7 -17 10 -17M14 -13.4Q17 -17 14.6 -17.4', 1.1, '#f4e6c0'); oval(x, 13, -9, 1, 1.2, INK, 0);
        },
        fish(x) { solid(x, P('M7 0L15 -7Q13 0 15 7Z'), '#e8742c', 1.4, 1.4); solid(x, P('M-15 0Q-8 -11 3 -7Q9 -4 10 0Q9 4 3 7Q-8 11 -15 0Z'), '#8ab8dc', 1.5, 2.4, 0.26, 0.5); for (let i = 0; i < 3; i++) curve(x, `M${-4 + i * 4} -4q3 4 0 8`, 1, 'rgba(30,60,100,0.6)'); oval(x, -9, -2, 1.9, 1.9, '#fff', 0.9); oval(x, -9.2, -2, 0.9, 0.9, INK, 0); solid(x, P('M-3 -8Q1 -13 5 -6.4Z'), '#e8742c', 1.1, 0.8); },
        horses(x) { solid(x, P('M-9 14Q-11 -2 -2 -11L0 -16L4 -11.6Q12 -8 14 0Q14.6 5 10.6 5Q7 1.6 2.6 2Q3 9 7 14Z'), '#a8623a', 1.6, 2.4); solid(x, P('M-1 -14Q-10 -10 -12 0Q-13 8 -10 13Q-7 4 -6 -1Q-4 -8 1 -11Z'), '#4a2618', 1.2, 1.2); oval(x, 5, -5.6, 1.4, 1.7, INK, 0); oval(x, 12, 1, 0.8, 1, INK, 0); two(x, 'M1 -1Q8 -2 10 -5.6', 1.2, RED); },
        iron(x) { for (const [a, b] of [[-7, 9], [7, 9], [0, 0]]) { solid(x, P(`M${a - 8} ${b + 4}L${a - 5.6} ${b - 4}H${a + 5.6}L${a + 8} ${b + 4}Z`), '#8c98b0', 1.4, 1.8, 0.3, 0.6); line(x, [[a - 4.4, b - 2], [a + 3, b - 2]], 1.2, 'rgba(255,255,255,0.75)'); } },
        stone(x) { for (const [a, b, r, c] of [[-6, 6, 7, '#b8b0a8'], [7, 7, 6.6, '#a49ca4'], [0, -4, 7.4, '#ccc4b8']]) { solid(x, P(`M${a - r} ${b + r * 0.6}L${a - r * 0.8} ${b - r * 0.4}L${a - r * 0.1} ${b - r * 0.8}L${a + r * 0.8} ${b - r * 0.3}L${a + r} ${b + r * 0.6}Z`), c, 1.4, 2, 0.28, 0.45); line(x, [[a - r * 0.1, b - r * 0.7], [a + r * 0.1, b], [a - r * 0.2, b + r * 0.5]], 0.8, 'rgba(70,50,60,0.55)'); } },
        wood(x) { for (const [a, b] of [[-7.4, 7], [7.4, 7], [0, -5]]) { solid(x, ovalPath(a, b, 7.2, 6.6), '#a8683a', 1.5, 1.6); oval(x, a, b, 4.8, 4.4, '#f0cc90', 0.7); x.lineWidth = 0.8; x.strokeStyle = '#b87a40'; x.stroke(ovalPath(a, b, 2.4, 2.1)); } },
        gold(x) { for (const [a, b, r] of [[-6, 6, 6.4], [6.4, 6, 6], [0, -3, 7]]) solid(x, P(`M${a - r} ${b + 3}Q${a - r} ${b - r} ${a - 1} ${b - r * 0.9}Q${a + r} ${b - r} ${a + r} ${b + 2}Q${a} ${b + 7} ${a - r} ${b + 3}Z`), GOLD, 1.4, 2, 0.3, 0.6); for (const [a, b] of [[-2, -7], [8, 2], [-9, 3]]) paint(x, starPath(a, b, 3, 4, 0.3), '#fffbe0', 0); },
        gems(x) { for (const [a, b, k, c] of [[-6, 5, 0.8, RED], [7, 6, 0.75, '#3aa85a'], [0, -4, 1.1, '#4a9cf0']]) put(x, a, b, k, () => { solid(x, P('M-8 -2L-4.6 -8H4.6L8 -2L0 9Z'), c, 1.5, 1.4, 0.25, 0.5); line(x, [[-8, -2], [8, -2]], 0.8, INK); line(x, [[-4.6, -8], [-2.4, -2], [0, 9], [2.4, -2], [4.6, -8]], 0.7, 'rgba(255,255,255,0.7)'); }); },
        wine(x) { for (const [a, b] of [[-8, -4], [-2.6, -5], [3, -5], [8, -3.6], [-5.4, 0.6], [0.2, 0.6], [5.6, 1], [-2.6, 5.6], [3, 5.8], [0.2, 10.8]]) solid(x, ovalPath(a, b, 3.5, 3.5), '#8a3aa8', 1, 1.2, 0.3, 0.5); two(x, 'M0 -8Q1 -13 4 -15', 1.5, '#8a5a34'); solid(x, P('M-1 -9Q-4 -17 -11 -14Q-14 -9 -8 -7Q-4 -6 -1 -9Z'), '#5cae44', 1.2, 1.2); },
        spices(x) { for (const [a, b, t] of [[-4, -4, 0.5], [5, -5, -0.3]]) put(x, a, b, 1, () => { solid(x, P('M-4 -3Q0 -6 4 -3Q6 7 -2 16Q-5 6 -4 -3Z'), '#dc2a20', 1.4, 1.8, 0.25, 0.5); solid(x, P('M-4.6 -2Q0 -7 4.6 -2Q0 -4 -4.6 -2Z'), '#4a9a38', 1, 0.6); two(x, 'M0 -5Q0 -8 2 -10', 1.4, '#4a9a38'); }, t); },
        furs(x) { solid(x, P('M-12 -13L-4 -8H4L12 -13Q13 -2 8 5L0 13L-8 5Q-13 -2 -12 -13Z'), '#ee7a2c', 1.6, 2.4); solid(x, P('M-9.6 2Q-3 1 0 9Q3 1 9.6 2L0 13Z'), '#fffaf0', 0.9, 0.8); for (const s of [-1, 1]) oval(x, s * 5, -1.6, 1.5, 2, INK, 0); oval(x, 0, 11, 2.4, 1.9, INK, 0); },
        // ---- signs in the texts ----
        coin: x => coin(x, 0, 0, 13), flask(x) { solid(x, P('M-4 -14H4V-5L11 9Q12 14 7 14H-7Q-12 14 -11 9L-4 -5Z'), '#e6f4fc', 1.6, 1.6, 0.14, 0.2); paint(x, P('M-6.4 2H6.4L10 9.4Q10.6 12.6 7 12.8H-7Q-10.6 12.6 -10 9.4Z'), '#4ab0e8', 0.8); for (const [a, b, r] of [[-2, 7, 1.6], [3, 9, 1.3], [1, 4.6, 1]]) oval(x, a, b, r, r, '#e6fbff', 0); solid(x, boxPath(-5.4, -15.6, 10.8, 3.4, 1.4), WOOD, 1.1, 0.8); },
        crown(x) { solid(x, P('M-13 10L-15 -7L-7.4 0L-4 -12L0 -2L4 -12L7.4 0L15 -7L13 10Q0 6 -13 10Z'), GOLD, 1.6, 2.2, 0.26, 0.5); for (const [a, c] of [[-7.4, RED], [0, '#3a72cc'], [7.4, RED]]) solid(x, ovalPath(a, 4, 2.2, 2.3), c, 0.9, 0.6); },
        hammer(x) { put(x, 0, 0, 1, () => { limb(x, [[0, 14], [0, -6]], [3.6, 3.2], WOOD, 1.2); solid(x, P('M-9 -13H6L11 -8L6 -4H-9Z'), STEEL, 1.5, 2, 0.3, 0.6); }, 0.5); },
        house(x) { hut(x, -10, 13, 20, 13, { gable: true, rise: 12, win: [0.2, 0.8] }); }, happy: x => face(x, true), angry: x => face(x, false),
        shield(x) { const p = P('M-11 -12Q0 -16 11 -12V0Q10 10 0 15Q-10 10 -11 0Z'); solid(x, p, RED, 1.7, 2.4); x.save(); x.clip(p); paint(x, P('M-2 -16H2V16H-2ZM-13 -4H13V0H-13Z'), '#fff6e4', 0.8); x.restore(); paint(x, p, null, 1.7); },
        swords(x) { for (const s of [-1, 1]) put(x, 0, 0, 1, () => { solid(x, P('M-1.9 6V-13L0 -16.6L1.9 -13V6Z'), '#dce6f0', 1.2, 0.9, 0.3, 0.4); solid(x, boxPath(-5, 5.6, 10, 2.8, 1.2), GOLD, 1.1, 0.7); limb(x, [[0, 8.6], [0, 14]], [2.4, 2.4], WOOD, 0.9); }, s * 0.7); },
        scroll(x) { solid(x, P('M-9 -11H9V11H-9Z'), '#fff0c8', 1.5, 1.6, 0.14, 0.2); for (const b of [-13, 11]) solid(x, boxPath(-12, b, 24, 4.4, 2.2), '#e8c88a', 1.3, 1); for (const b of [-5, -1, 3]) line(x, [[-6, b], [6, b]], 1.1, '#a87848'); solid(x, ovalPath(4, 8, 3, 3), RED, 0.9, 0.7); },
        idea(x) { glow(x, 0, -3, 16, 'rgba(255,230,110,0.8)', 'rgba(255,230,110,0)'); solid(x, P('M-4 6Q-4 2 -7.6 -1Q-11 -12 0 -13.4Q11 -12 7.6 -1Q4 2 4 6Z'), '#ffe26a', 1.5, 1.8, 0.2, 0.5); solid(x, boxPath(-4, 6, 8, 6, 2), STEEL, 1.2, 1); },
        // ---- buildings ----
        palace(x) { hut(x, -13, 14, 26, 11, { rise: 7, win: [0.12, 0.3, 0.7, 0.88] }); hut(x, -5, 14, 10, 15, { gable: true, rise: 7 }); two(x, 'M0 -8V-15', 1, WOOD); solid(x, P('M0.6 -15L8 -13L0.6 -10.4Z'), RED, 0.9, 0.6); },
        granary(x) { hut(x, -8, 10, 16, 13, { gable: true, rise: 9, wall: '#c8904c', roof: '#ecc050' }); for (const a of [-7, 0, 7]) limb(x, [[a, 10], [a, 14]], [2.2, 2.6], '#d8ccb8', 0.9); for (const a of [-5, 5]) put(x, a, 4, 0.28, D.wheat); },
        barracks(x) { hut(x, -13, 14, 26, 10, { rise: 7, roof: '#5a72a0', win: [0.2, 0.8] }); put(x, 0, -5, 0.5, D.swords); },
        sawmill(x) { hut(x, -14, 14, 17, 11, { rise: 8, wall: '#c08a50', win: [0.8], door: 0.36 }); solid(x, starPath(7, 6, 8, 14, 0.8), '#dce6f0', 1.1, 1, 0.3, 0.4); oval(x, 7, 6, 2, 2, INK, 0); limb(x, [[2, 12.6], [15, 12.6]], [3.4, 3.4], '#d8a060', 0.9); },
        walls(x) { solid(x, boxPath(-13, 0, 26, 14), '#d8ccb8', 1.3, 1.6); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) paint(x, boxPath(-12 + i * 6.4 + (j % 2) * 2, 2 + j * 4, 5.4, 3.2, 0.8), null, 0.5, 'rgba(90,70,60,0.6)'); for (const a of [-11, 11]) stoneTower(x, a, 14, 8, 20); paint(x, P('M-4 14V7Q0 2 4 7V14Z'), '#5a3020', 1.1); },
        temple(x) { hut(x, -7, 14, 17, 11, { rise: 8, win: [0.3, 0.75], door: false }); spire(x, -8, 14, 8, 17); },
        library(x) { hut(x, -13, 14, 26, 14, { rise: 8, roof: '#3f7ac0', win: [0.16, 0.84] }); put(x, 0, 1, 0.62, y => book(y, RED)); },
        marketplace(x) { for (const a of [-12, 12]) limb(x, [[a, 14], [a, -4]], [2, 2], WOOD, 0.9); solid(x, boxPath(-13, 5, 26, 9), '#c8904c', 1.2, 1.4); for (let i = 0; i < 6; i++) solid(x, P(`M${-15 + i * 5} -10H${-10 + i * 5}V-3Q${-12.5 + i * 5} 1 ${-15 + i * 5} -3Z`), i % 2 ? '#fff6e4' : RED, 1, 0.8); for (const [a, c] of [[-9, '#ea3428'], [-4.6, '#f8c42c'], [0, '#5cae44'], [4.6, '#ee7a2c'], [9, '#8a3aa8']]) solid(x, ovalPath(a, 3.4, 2.6, 2.6), c, 0.9, 0.7); },
        harbor(x) { paint(x, P('M-15 8Q-8 5 0 8T15 8V14H-15Z'), '#58aed6', 1.2); solid(x, P('M-13 3Q0 7 13 3Q11 11 7 11H-7Q-11 11 -13 3Z'), WOOD, 1.4, 1.8); two(x, 'M0 4V-15', 1.4, '#8a5a34'); solid(x, P('M1.6 -14Q12 -8 11 1H1.6Z'), '#fff6e4', 1.2, 1.4); solid(x, P('M-1.6 -11Q-9 -5 -9 1H-1.6Z'), RED, 1.2, 1.2); },
        colosseum(x) { solid(x, P('M-14 14V0L0 -13L14 0V14Z'), '#fff6e4', 1.4, 1.6); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) solid(x, P(`M0 -13L${s * (2 + i * 4.8)} 0V${14 - i * 0.2}H${s * (4.4 + i * 4.8)}V0Z`), i % 2 ? '#f8c42c' : RED, 0.8, 0.6); paint(x, P('M-4 14Q-3 4 0 1Q3 4 4 14Z'), '#5a2a3a', 1); solid(x, P('M0 -13L7 -16L0 -18Z'), '#3a72cc', 0.9, 0.5); },
        aqueduct(x) { for (const a of [-12, -1.6, 8.8]) solid(x, boxPath(a, -4, 4.4, 18), '#d8ccb8', 1.1, 1); solid(x, P('M-15 -9H15V-3H13Q10 -3 9 3Q4 -4 2.8 3Q-1 -3 -1.8 3Q-6 -4 -7.6 3Q-10 -3 -13 -3H-15Z'), '#e2d8c6', 1.1, 1.2); paint(x, boxPath(-15, -11, 30, 3), '#58aed6', 1); },
        forge(x) { hut(x, -13, 14, 20, 11, { rise: 8, wall: '#c8b8a8', roof: '#6a5a6a', door: false }); chimney(x, 2, -2, 11); paint(x, P('M-10 14V7Q-6 3 -2 7V14Z'), '#5a2418', 1); solid(x, P('M-9 14Q-9 9 -6 6Q-3 9 -3 14Z'), '#ffa62c', 0.8, 0.8); solid(x, P('M4 7H15Q14 10 11 10V12H13V14H5V12H7V10Q4 10 4 7Z'), '#6a7488', 1.1, 1); },
        cathedral(x) { hut(x, -6, 14, 20, 13, { rise: 9, win: [0.4, 0.75], door: false }); spire(x, -8, 14, 10, 20, 1); },
        university(x) { hut(x, -14, 14, 28, 13, { rise: 6, roof: '#7a4aa8', win: [0.12, 0.3, 0.7, 0.88] }); solid(x, P('M-9 -9L0 -14L9 -9L0 -4Z'), '#33304a', 1.2, 1.2); two(x, 'M7 -9V-2', 0.9, GOLD); },
        bank(x) { solid(x, boxPath(-13, 11, 26, 3.4), '#d8ccb8', 1, 0.8); for (const a of [-11, -4.4, 1.8, 8.4]) solid(x, boxPath(a, -2, 3.2, 13), '#fff6e4', 1, 0.9); solid(x, P('M-15 -2L0 -12L15 -2Z'), '#d8ccb8', 1.3, 1.6); coin(x, 0, -5.4, 3.2); },
        sewer(x) { solid(x, P('M-13 14V2Q-13 -10 0 -10Q13 -10 13 2V14Z'), '#c8bca8', 1.4, 2); paint(x, P('M-8 14V3Q-8 -5 0 -5Q8 -5 8 3V14Z'), '#3a3040', 1.1); paint(x, P('M-8 10Q-4 8 0 10T8 10V14H-8Z'), '#58aed6', 0.8); for (const a of [-4, 0, 4]) line(x, [[a, -4.4], [a, 9]], 1.3, '#8c98b0'); },
        factory(x) { for (const a of [-9, -2.6]) chimney(x, a, 2, 13); solid(x, P('M-14 14V0L-5 5V0L4 5V0L14 5V14Z'), '#c8745a', 1.3, 1.6); for (const a of [-10, -4, 2, 8]) paint(x, boxPath(a, 7.6, 3.4, 3), '#ffd95a', 0.8); },
        stockexchange(x) { D.bank(x); paint(x, P('M4 14V2H15V14Z'), '#fffaf0', 1); line(x, [[5.4, 11.6], [8, 8], [10, 9.6], [14, 4]], 1.5, '#3a9a44'); },
        powerplant(x) { hut(x, -14, 14, 16, 11, { rise: 6, roof: '#5a72a0', win: [0.7], door: 0.3 }); chimney(x, -10, -1, 11); solid(x, P('M9 -13L2 2H7L4.4 14L14 -3H8.6L13 -13Z'), '#ffd83a', 1.3, 1.2); },
        researchlab(x) { hut(x, -14, 14, 28, 11, { rise: 5, roof: '#48a890', win: [0.14, 0.86] }); put(x, 0, -2, 0.72, D.flask); },
        // ---- wonders ----
        pyramids(x) { solid(x, boxPath(-12, -1, 24, 15), '#d87a4e', 1.3, 1.8); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) line(x, [[-11 + i * 5 + (j % 2) * 2, 2 + j * 4], [-8 + i * 5 + (j % 2) * 2, 2 + j * 4]], 0.6, 'rgba(90,30,16,0.6)'); for (const a of [-11, 11]) { solid(x, boxPath(a - 4, -5, 8, 19), '#d87a4e', 1.2, 1.4); solid(x, P(`M${a - 5} -4.6L${a} -12L${a + 5} -4.6Z`), '#8a3a24', 1.1, 1.2); } paint(x, P('M-3.4 14V6Q0 2 3.4 6V14Z'), '#4a2418', 1); solid(x, boxPath(-3.6, -9, 7.2, 9), '#e88a5a', 1.1, 1); solid(x, P('M-4.8 -8.6L0 -15L4.8 -8.6Z'), '#8a3a24', 1.1, 1); },
        colossus(x) { paint(x, P('M-16 10Q-8 7 0 10T16 10V14H-16Z'), '#58aed6', 1.1); solid(x, P('M-14 7H6V11Q-4 13 -14 11Z'), WOOD, 1.1, 1.2); hut(x, -12, 8, 14, 10, { rise: 7, wall: '#d8a868', win: [0.75], door: 0.3 }); wheel(x, 8.4, 4, 7); },
        gardens(x) { solid(x, boxPath(-13, -12, 26, 26), WALL, 1.3, 1.4); for (const [a, b] of [[-7, -7], [7, -7], [-7, 5], [7, 5]]) { paint(x, boxPath(a - 3.4, b - 4, 6.8, 7), '#7ac0e8', 0.9); line(x, [[a, b - 4], [a, b + 3]], 0.7, INK); for (let i = -2; i < 3; i++) { leaf(x, a + i * 2, b + 4, 4, 1.4, 1.2 + i * 0.2, '#4a9a38', 0.4); flower(x, a + i * 2.1, b + 3.6, 2, i % 2 ? '#f86a8a' : RED); } } },
        greatlibrary(x) { hut(x, -14, 14, 28, 12, { rise: 8, roof: '#7a4aa8', win: [0.1, 0.9], door: false }); for (let i = 0; i < 6; i++) solid(x, boxPath(-9 + i * 3.1, 3 + (i % 2), 2.8, 11 - (i % 2), 0.6), [RED, '#3a72cc', GOLD, '#4a9a38', '#ee7a2c', '#8a3aa8'][i], 0.8, 0.5); put(x, 0, -5, 0.5, y => book(y, '#3a72cc')); },
        greatwall(x) { solid(x, P('M-15 -13L-6 -11Q0 -8 6 -11L15 -13L13 -4Q10 1 13 6L15 14L6 12Q0 9 -6 12L-15 14L-13 6Q-10 1 -13 -4Z'), '#d0c2ac', 1.5, 2); solid(x, P('M-9 -7Q0 -4 9 -7Q6 1 9 8Q0 5 -9 8Q-6 1 -9 -7Z'), '#7cb84a', 1, 1); hut(x, -4, 5, 8, 4, { rise: 4 }); },
        chapel(x) { hut(x, -14, 14, 28, 14, { rise: 6, win: [], door: false }); solid(x, boxPath(-8, -1, 16, 12, 0.8), GOLD, 1.2, 1); paint(x, boxPath(-6.2, 0.8, 12.4, 8.4), '#7ac0f0', 0.8); solid(x, P('M-6.2 9.2V6Q0 3 6.2 6V9.2Z'), '#6cb84a', 0.6, 0.6); solid(x, ovalPath(2.6, 3.6, 1.7, 1.7), GOLD, 0.6, 0.4); put(x, -2.6, 8, 0.24, D.house); },
        copernicus(x) { solid(x, boxPath(-9, 0, 18, 14), WALL, 1.3, 1.6); solid(x, P('M-10.4 0Q-10 -12 0 -12.4Q10 -12 10.4 0Z'), '#5a72a0', 1.4, 2); paint(x, P('M1 -12Q5 -11 7 -8L3 -3L-1 -5Z'), '#1c2244', 0.9); put(x, 5, -9, 1, () => { solid(x, boxPath(-3, -2, 14, 4, 1), GOLD, 1.1, 0.9); }, -0.7); paint(x, starPath(-10, -10, 3), '#ffe26a', 0.8); paint(x, P('M-2.4 14V8Q0 5 2.4 8V14Z'), '#8a4a26', 0.9); },
        smith(x) { put(x, -5, 2, 0.8, D.colosseum); put(x, 8, 6, 0.55, D.marketplace); },
        liberty(x) { solid(x, boxPath(-8, 9, 16, 5, 1), '#d8ccb8', 1.2, 1); for (const [t, c] of [[-2.5, '#3a72cc'], [-2.9, RED], [-3.3, '#4a9a38']]) leaf(x, -4, 0, 12, 3.4, t + 0.3, c, 1); solid(x, P('M-7 0Q-4 9 3 8Q9 4 7 -5Q6 -11 2 -10Q-1 -8 0 -3Q-4 -1 -7 0Z'), '#e8863a', 1.4, 2); solid(x, P('M1 -10Q0 -15 3 -13.6Q4 -16 5.6 -13Q8 -13 6.4 -9.4Z'), RED, 1, 0.8); solid(x, P('M7 -8L12 -6.4L7 -5Z'), GOLD, 0.9, 0.5); oval(x, 4.6, -7.6, 0.9, 1, INK, 0); two(x, 'M0 8V10M3 8V10', 1.1, GOLD); },
        hoover(x) { paint(x, P('M-16 -8H16V0H-16Z'), '#3f8fc8', 1.1); solid(x, P('M-16 -4H16L11 14H-11Z'), '#d8d0c8', 1.3, 2); for (const a of [-7, 0, 7]) { paint(x, P(`M${a - 2} 0H${a + 2}L${a + 1.6} 13H${a - 1.6}Z`), '#a8e0f6', 0.8); line(x, [[a, 2], [a, 12]], 0.8, '#fff'); } solid(x, P('M2 -16L-3 -9H0L-2 -4L5 -11H1.6L4 -16Z'), '#ffd83a', 1, 0.8); },
        colony(x) { put(x, 0, 0, 1, () => { solid(x, P('M-4 13Q0 20 4 13Z'), '#ffa62c', 1, 0.8); for (const s of [-1, 1]) solid(x, P(`M${s * 5} 2L${s * 11} 13L${s * 4} 11Z`), '#3a72cc', 1.1, 1); solid(x, P('M-6 12Q-9 -4 0 -16Q9 -4 6 12Z'), '#d8a060', 1.4, 2.2); solid(x, P('M-4.6 -8Q-2.6 -13 0 -16Q2.6 -13 4.6 -8Q0 -6 -4.6 -8Z'), RED, 1, 1); solid(x, ovalPath(0, -2, 3, 3), '#bfe8fa', 1.1, 0.8); flower(x, 0, 7, 3, RED); }, 0.35); },
        // ---- edicts and what can be learned without a building ----
        road(x) { solid(x, P('M-13 14L-3 -10H3L13 14Z'), '#e4c48e', 1.5, 1.8); for (const [a, b, r] of [[0, -5, 1], [-1, 1, 1.4], [2, 8, 1.9], [-5, 11, 1.4]]) oval(x, a, b, r * 1.3, r, '#b88a54', 0.5); },
    };
    Object.assign(D, { hall: D.palace, church: D.temple, wealth: D.coin, farm: D.wheat, mine: D.iron, quarry: D.stone, lumber: D.wood, pasture: D.horses, military: D.swords, clergy: D.temple, merchants: D.coin, peasants: D.wheat });

    // The signs that stand in the texts of the rules; Icons.text paints them in place of the letters.
    const SIGNS = { '💰': 'coin', '🔬': 'flask', '🪵': 'wood', '🪨': 'stone', '🔩': 'iron', '🐎': 'horses', '👑': 'crown', '🌾': 'wheat', '⚒': 'hammer', '🏠': 'house', '😊': 'happy', '🙂': 'happy', '😄': 'happy', '😠': 'angry', '🛡': 'shield', '⚔': 'swords', '🏛': 'hall', '⛪': 'church', '📜': 'scroll', '🐄': 'cattle', '🐟': 'fish', '💎': 'gems', '🍇': 'wine', '🌶': 'spices', '🦊': 'furs' };
    const SPLIT = new RegExp('(' + Object.keys(SIGNS).join('|') + ')\\uFE0F?', 'u');
    const draw = (x, name) => (D[name] || D.idea)(x);
    const stamps = {};
    function stamp(name) { // 34 units square, for texts
        if (!stamps[name]) { const [c, x] = canvas(34, 34, 2.4); x.translate(17, 17); draw(x, name); stamps[name] = c; }
        return stamps[name];
    }
    // Makes a text object draw painted signs: its context measures and writes them as if they were letters.
    function text(t) {
        const x = t.context, proto = CanvasRenderingContext2D.prototype, em = () => +/([\d.]+)px/.exec(x.font)[1];
        const parts = s => String(s).split(SPLIT).filter(q => q);
        x.measureText = s => {
            const m = proto.measureText.call(x, SPLIT.test(s) ? 'M' : s); if (!SPLIT.test(s)) return m;
            let w = 0; for (const q of parts(s)) w += SIGNS[q] ? em() * 1.2 : proto.measureText.call(x, q).width;
            return { width: w, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w };
        };
        const write = (name, signs) => { x[name] = (s, a, b) => { for (const q of parts(s)) if (SIGNS[q]) { const e = em(); if (signs) x.drawImage(stamp(SIGNS[q]), a - e * 0.05, b - e * 0.98, e * 1.28, e * 1.28); a += e * 1.2; } else { proto[name].call(x, q, a, b); a += proto.measureText.call(x, q).width; } }; };
        write('fillText', true); write('strokeText', false);
        return t;
    }
    // what stands for a technology: the first thing it allows
    function ofTech(k) {
        for (const set of [BUILDINGS, WONDERS, PROJECTS, UNITS, IMPROVEMENTS]) for (const n in set) if (set[n].tech === k) return n;
        return { alphabet: 'scroll', steam: 'factory' }[k] || 'idea';
    }
    return { draw, text, ofTech, put, hut, spire, chimney, stoneTower, wheel, two, D };
})();
