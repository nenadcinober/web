// The villages on the map. They grow with their people and have roofs in the colour of their owner, a
// church from the second size on, something of their own from home, walls, and their wonders beside them.
const Towns = (() => {
    const { INK, P, polyPath, boxPath, paint, solid, oval, line, flower, limb } = Brush;
    const { put, hut, spire, chimney, stoneTower, two, D } = Icons;
    const W = 76, H = 68, FOOT = 46; // the middle of the tile is at W / 2, FOOT

    // what each of the ten villages is known for, standing on 0, 0, in the order of CIVS
    const OWN = [
        x => { limb(x, [[-3, 0], [-3, -13]], [2, 1.6], '#8a5a34', 0.8); limb(x, [[-10, -7], [5, -18]], [1.6, 1.2], '#a87440', 0.7); line(x, [[4.6, -17.6], [4.6, -7]], 0.6, INK); solid(x, boxPath(1.6, -5, 6, 5, 0.6), '#d8ccb8', 0.9, 0.8); solid(x, P('M3.2 -7H6.2L5.8 -4.6H3.6Z'), '#a8683a', 0.6, 0.4); },
        x => { for (const a of [-4, 4]) limb(x, [[0, -14], [a, 0]], [1.3, 1.3], '#a8683a', 0.6); solid(x, boxPath(-5.6, -13, 11, 8.6, 0.6), '#fffaf0', 0.9, 0.7); paint(x, boxPath(-4.4, -11.8, 8.6, 6.2), '#7ac0f0', 0.5); solid(x, P('M-4.4 -5.6V-8Q0 -10 4.2 -8V-5.6Z'), '#6cb84a', 0.4, 0.4); flower(x, 1.6, -9, 1.9, '#f6c42c'); },
        x => { solid(x, P('M-9 -4Q0 -1 9 -4Q8 1 5 1H-5Q-8 1 -9 -4Z'), '#a8683a', 1, 1.2); two(x, 'M0 -3V-15', 1, '#8a5a34'); solid(x, P('M1 -14Q8 -10 7 -5H1Z'), '#fff6e4', 0.9, 0.9); put(x, -4, -6, 0.3, D.fish); },
        x => { stoneTower(x, 0, 0, 9, 13, '#d87a4e'); solid(x, P('M-6 -15.6L0 -22L6 -15.6Z'), '#8a3a24', 0.9, 1); put(x, 1, -24, 0.32, D.liberty); },
        x => { for (const s of [-1, 1]) limb(x, [[s * 5, 0], [s * 1.2, -16]], [1.5, 1.2], '#8c98a8', 0.6); for (const b of [-4, -9]) line(x, [[-4 + (b + 9) * 0.2, b], [4, b]], 1, '#6a7488'); solid(x, P('M-2.6 -16Q-4 -21 0 -26Q4 -21 2.6 -16Z'), '#ff8a2c', 0.9, 0.7); solid(x, P('M-1.2 -16Q-1.6 -19 0 -21.6Q1.6 -19 1.2 -16Z'), '#ffe26a', 0, 0); },
        x => { hut(x, -8, 0, 16, 9, { roof: '#7a5aa0', rise: 5, win: [0.2, 0.8] }); hut(x, -3, 0, 6, 12, { gable: true, rise: 5, roof: '#7a5aa0' }); },
        x => { limb(x, [[0, 0], [0, -9], [-4, -15]], [3, 2.4, 1.2], '#4a3440', 0.8); limb(x, [[0, -8], [4, -15]], [2, 1], '#4a3440', 0.7); for (const [a, b] of [[-5, -17], [5, -17]]) solid(x, P(`M${a - 3.4} ${b}Q${a} ${b - 3} ${a + 2} ${b - 1}L${a + 4} ${b}L${a + 1} ${b + 2}Z`), '#2a2430', 0.6, 0.5); },
        x => { for (const [a, b] of [[-5, 0], [4, 1]]) { solid(x, P(`M${a - 4.4} ${b - 3}Q${a} ${b - 6} ${a + 4} ${b - 3}Q${a + 3} ${b + 0.6} ${a - 1} ${b}Q${a - 4} ${b} ${a - 4.4} ${b - 3}Z`), '#fffaf0', 0.8, 0.9); limb(x, [[a + 3, b - 3], [a + 3.6, b - 8]], [1.8, 1.7], '#fffaf0', 0.7); solid(x, P(`M${a + 4} ${b - 9}L${a + 7} ${b - 7.6}L${a + 4} ${b - 7}Z`), '#f0882c', 0.5, 0.3); } },
        x => { for (const a of [-6, 6]) limb(x, [[a, 0], [a, -11]], [1.4, 1.4], '#a8683a', 0.6); for (let i = 0; i < 4; i++) solid(x, P(`M${-8 + i * 4} -15H${-4 + i * 4}V-11Q${-6 + i * 4} -8.6 ${-8 + i * 4} -11Z`), i % 2 ? '#fff6e4' : '#e23a2e', 0.7, 0.5); solid(x, boxPath(-7, -5, 14, 5), '#c8904c', 0.8, 0.8); for (const a of [-4, 0, 4]) solid(x, Brush.heartPath(a, -7, 2), '#e23a2e', 0.6, 0.4); },
        x => { solid(x, P('M-10 -3H10L8 1H-8Z'), '#a8683a', 0.9, 1); for (const a of [-7, 7]) limb(x, [[a, -3], [a, -8]], [1, 1], '#8a5a34', 0.5); line(x, [[-14, -11], [14, -8]], 0.8, INK); hut(x, -3, -3, 6, 4, { rise: 3, roof: '#3a72cc' }); },
    ];
    const HOUSES = [
        [[-10, -5, 0], [4, -7, 1], [-4, 6, 1]],
        [[-19, -4, 0], [8, -8, 0], [-14, 8, 1], [7, 8, 0]],
        [[-22, -8, 1], [12, -11, 0], [-23, 4, 0], [15, 1, 1], [-12, 12, 0], [7, 12, 1]],
        [[-24, -11, 0], [12, -14, 1], [-25, 0, 1], [18, -3, 0], [-22, 11, 0], [15, 10, 1], [-7, 14, 1], [3, 15, 0]],
    ];
    const size = c => c.pop >= 13 ? 3 : c.pop >= 8 ? 2 : c.pop >= 4 ? 1 : 0;
    function town(x, tier, roof, own, walls, works) {
        x.translate(W / 2, FOOT);
        const r = [17, 23, 27, 30][tier];
        oval(x, 0, 2, r + 2, r * 0.62, 'rgba(60,40,30,0.24)', 0); oval(x, 0, 1, r, r * 0.58, '#d8b47c', 0.9, 'rgba(90,60,30,0.6)');
        const things = HOUSES[tier].map(([a, b, g]) => [b, () => hut(x, a, b, g ? 9 : 12, 7, { gable: !!g, rise: g ? 7 : 6, roof, win: g ? [] : [0.76], door: g ? 0.5 : 0.3 })]);
        if (tier) things.push([1, () => { hut(x, -4, 1, 12, 9, { rise: 7, roof: '#c84a2c', door: false, win: [0.6] }); spire(x, -5, 1, 6.4, 17 + tier * 2, 1); }]);
        if (own !== undefined) things.push([tier ? 5 : 2, () => put(x, tier ? [0, 17, 6, 9][tier] : 14, tier ? 5 : 3, 0.8, OWN[own])]);
        if (works) things.push([-6, () => { chimney(x, 0, -8, 12); chimney(x, 5, -7, 14); }]);
        if (walls) { // the far half of the wall, then the houses, then the near half with the gate
            const ring = (y0, s) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10; pts.push([-Math.cos(t) * (r + 3), 1 + s * Math.sin(t) * (r * 0.62 + 2)]); } solid(x, polyPath([...pts, ...pts.slice().reverse().map(q => [q[0], q[1] - y0])]), '#d8ccb8', 1, 1.2); for (let i = 1; i < 10; i++) line(x, [[pts[i][0], pts[i][1] - 1.4], [pts[i][0], pts[i][1] - y0 + 1.2]], 0.6, 'rgba(90,70,60,0.5)'); };
            ring(5, -1); things.push([99, () => { ring(6, 1); for (const s of [-1, 1]) stoneTower(x, s * (r + 3), 3, 6, 11); const g = r * 0.62 + 4; stoneTower(x, -5, g, 5, 11); stoneTower(x, 5, g, 5, 11); paint(x, P(`M-2.6 ${g}V${g - 5}Q0 ${g - 8} 2.6 ${g - 5}V${g}Z`), '#5a3020', 0.8); }]);
        }
        things.sort((a, b) => a[0] - b[0]).forEach(t => t[1]());
    }
    // the picture of a city as it is now, a new one whenever something in it has changed
    function key(scene, c) {
        const Pl = G.players[c.owner], tier = size(c), walls = !!c.buildings.walls || hasGlobal(Pl, 'walls'), own = G.players[c.origOwner].civ, works = !!c.buildings.factory;
        const k = `town_${tier}_${Pl.color.toString(16)}_${own}_${walls ? 1 : 0}${works ? 1 : 0}`;
        return Brush.sprite(scene, k, W, H, x => town(x, tier, People.css(Pl.color), OWN[own] ? own : undefined, walls, works), 2.6);
    }
    // a sign as a texture 36 units square
    function sign(scene, name, fine = Math.max(2, Brush.K)) { const k = 'sign_' + name; return Brush.sprite(scene, k, 36, 36, x => { x.translate(18, 18.4); Icons.draw(x, name); }, fine); }
    return { key, sign, size, H, FOOT };
})();
