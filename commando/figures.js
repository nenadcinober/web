// The people. They are seen from the south and high up: the ground keeps its true shape, so a rifle
// points on the screen exactly where the rules aim it, and height goes up the picture by KZ.
// Legs and upper bodies are separate pictures, because a man can walk one way and shoot another.
// Each is painted for nine directions from north through east to south; the west is the same mirrored.
const Figures = (() => {
  const { INK, TAU, rng, shade, P, poly, ovalPath, box, blob, paint, solid, oval, line, rod, curve, inside, limb, chequers, sheet } = Brush;
  const KZ = 0.8, DIRS = 9, WALK = 8;
  const TOP = { w: 88, h: 88, ox: 44, oy: 58 };   // frame of an upper body, and where the ground point is in it
  const LEG = { w: 52, h: 48, ox: 26, oy: 28 };
  const POSES = ['aim', 'fire', 'throw0', 'throw1', 'hurt'];

  const LOOKS = {
    marko: { coat: '#55693f', dark: '#34452a', pale: '#8f9160', pants: '#4b5c3a', boot: '#2b211b', skin: '#d79f74', hat: 'helmet', cap: '#475833', pack: '#5a5230', hair: '#33221a', beard: true, sign: true, vest: '#3a3f26' },
    enemy: { coat: '#7d7059', dark: '#574c3d', pale: '#9d8f72', pants: '#665b49', boot: '#241d1a', skin: '#c49a78', hat: 'helmet', cap: '#5c5a4e', pack: '#4c4336', hair: '#2c221c', vest: '#4b4034' },
    enemy2: { coat: '#6a6a66', dark: '#494a4b', pale: '#8a8983', pants: '#57564f', boot: '#241d1a', skin: '#c49a78', hat: 'beanie', cap: '#2e2b2d', pack: '#3f3c37', hair: '#2c221c', beard: true, vest: '#39352f' },
  };

  const yawOf = d => -Math.PI / 2 + d * Math.PI / (DIRS - 1);
  // a point forward, to the right hand and up from the middle of a man, on the picture
  const eye = (yaw, ox, oy) => (f, s, z) => [ox + f * Math.cos(yaw) - s * Math.sin(yaw), oy + f * Math.sin(yaw) + s * Math.cos(yaw) - z * KZ];
  const nearness = (yaw, f, s) => f * Math.sin(yaw) + s * Math.cos(yaw);

  // ---------------------------------------------------------------- legs
  function legs(x, L, yaw, step) {
    const at = eye(yaw, LEG.ox, LEG.oy);
    const parts = [-1, 1].map(side => {
      let f = 0, lift = 0;
      if (step >= 0) {
        const t = ((step / WALK + (side > 0 ? 0.5 : 0)) % 1) * TAU;
        f = Math.cos(t) * 8.5; lift = Math.max(0, -Math.sin(t)) * 5.5;
      } else f = side * 2;
      return { side, f, lift, near: nearness(yaw, f * 0.5, side * 4) };
    }).sort((a, b) => a.near - b.near);
    for (const { side, f, lift } of parts) {
      const hip = at(0, side * 3.4, 17), knee = at(f * 0.5 + 2.6 + lift * 0.4, side * 3.8, 9 + lift * 0.6), foot = at(f, side * 3.8, 2.6 + lift);
      limb(x, [hip, knee, foot], 6, L.pants);
      line(x, [[knee[0] - 1.5, knee[1] + 1], [knee[0] + 1, knee[1] + 1.8]], 1, L.dark);
      const toe = at(f + 3.6, side * 4, 1.4 + lift);
      line(x, [foot, toe], 7.4, INK); line(x, [foot, toe], 5, L.boot);
      line(x, [[foot[0] - 1, foot[1] - 1.2], [toe[0] - 1, toe[1] - 1.2]], 1.3, shade(L.boot, 1.3));
    }
  }

  // ---------------------------------------------------------------- upper bodies
  // o moves it to the right hand side, so that it shows past a man who has his back to us
  function rifle(x, at, back, mg, o) {
    const A = at(-3 - back, 4 + o, 26), B = at(6 - back, 3 + o, 25.4), C = at(16 - back, 2 + o, 25.4), D = at((mg ? 28 : 25) - back, 1.4 + o, 25.4);
    const mag0 = at(8 - back, 2.8 + o, 24.5), mag1 = at(10.5 - back, 2.8 + o, 18);
    rod(x, [mag0, mag1], 5, 2.8, '#3a3733');
    line(x, [A, B], 6, INK); line(x, [B, C], 5.4, INK); line(x, [C, D], mg ? 4.4 : 3.6, INK);
    line(x, [A, B], 3.6, '#7a4a28'); line(x, [B, C], 3, '#8a5a32'); line(x, [B, at(10 - back, 2.6 + o, 26)], 3, '#4a4844');
    line(x, [C, D], 1.3, '#77746c');
  }

  function head(x, L, yaw, at, z, mood) {
    const [cx, cy] = at(0.8, 0, z), fx = Math.cos(yaw), fy = Math.sin(yaw), R = 7.4;
    const on = a => [Math.cos(yaw + a), Math.sin(yaw + a)];
    // the neck and the back of the head
    oval(x, cx, cy + 0.8, R * 0.95, R * 1.02, shade(L.skin, 0.82), 1.4);
    if (fy > -0.75) {
      const p = ovalPath(cx + fx * 1.4, cy + 1.6 + Math.max(0, fy) * 0.6, R * 0.86, R * 0.92);
      paint(x, p, L.skin, 0);
      inside(x, ovalPath(cx, cy + 0.8, R * 0.95, R * 1.02), () => {
        if (L.beard) { x.fillStyle = L.hair + 'b0'; x.fill(ovalPath(cx + fx * 4, cy + 7.4, R * 0.95, 3.6)); }
        for (const a of [-0.5, 0.5]) {
          const [ex, ey] = on(a); if (ey < -0.2) continue;
          const px = cx + ex * R * 0.82, py = cy + 1.4;
          if (mood === 'hurt') line(x, [[px - 1.5, py - 1], [px + 1.5, py + 0.8]], 1.3, INK);
          else { oval(x, px, py, 1.7, 1.5, '#efe6d6', 0); oval(x, px + fx * 0.5, py + 0.2, 1, 1.2, INK, 0); }
          line(x, [[px - 2, py - 2.2 + (a > 0 ? -0.2 : 0.4)], [px + 2, py - 2.2 + (a > 0 ? 0.4 : -0.2)]], 1.3, L.hair);
        }
        const nx = cx + fx * R * 0.96;
        line(x, [[nx, cy + 1.6], [nx + fx * 1.2, cy + 3.8]], 1.6, shade(L.skin, 0.72));
        if (L.beard) line(x, [[nx - 2.4, cy + 5.4], [nx + 2.4, cy + 5.4]], 1.8, L.hair);
        else line(x, [[nx - 1.6, cy + 6], [nx + 1.4, cy + 6]], 1, '#6a3a2c');
      });
      if (fx > 0.35) oval(x, cx - fx * 4.4, cy + 2.8, 1.5, 2, shade(L.skin, 0.9), 0.8);
    }
    if (L.hat === 'helmet') {
      const low = cy + (fy > 0.3 ? -0.6 : fy < -0.3 ? 3.4 : 0.8);
      const p = P(`M${cx - 9} ${low}Q${cx - 9.4} ${cy - 10.5} ${cx} ${cy - 10.8}Q${cx + 9.4} ${cy - 10.5} ${cx + 9} ${low}Q${cx} ${low + 3.4} ${cx - 9} ${low}Z`);
      solid(x, p, L.cap, 1.4, 2);
      inside(x, p, () => {
        const r = rng(5);
        for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? L.dark + 'a0' : L.pale + '90'; x.fill(blob(r, cx + r.in(-8, 8), cy + r.in(-9, 2), 2.6, 1.8, 6)); }
        curve(x, `M${cx - 9} ${low - 1.8}Q${cx} ${low + 1.6} ${cx + 9} ${low - 1.8}`, 1, 'rgba(20,12,8,.55)');
      });
      paint(x, p, null, 1.4);
      if (L.sign && fy > -0.2) chequers(x, cx + fx * 6 - 2.4 * Math.max(0.5, fy), cy - 6.6, 1.6);
    } else {
      const low = cy + (fy > 0.3 ? -1.6 : 2);
      const p = P(`M${cx - 7.8} ${low}Q${cx - 8.4} ${cy - 9.4} ${cx} ${cy - 9.6}Q${cx + 8.4} ${cy - 9.4} ${cx + 7.8} ${low}Q${cx} ${low + 2.6} ${cx - 7.8} ${low}Z`);
      solid(x, p, L.cap, 1.4, 2);
      curve(x, `M${cx - 7.6} ${low - 2.6}Q${cx} ${low} ${cx + 7.6} ${low - 2.6}`, 1, shade(L.cap, 1.35));
    }
  }

  function torso(x, L, yaw, pose, mg = false) {
    const at = eye(yaw, TOP.ox, TOP.oy), sn = Math.sin(yaw), cs = Math.cos(yaw);
    const back = pose === 'fire' ? 2.6 : 0, lean = pose === 'throw1' ? 3 : pose === 'hurt' ? -4 : pose === 'throw0' ? -1.5 : 1;
    const half = Math.hypot(8.6 * sn, 6.2 * cs), aside = Math.max(0, -sn) * 6;
    const [hx, hy] = at(0, 0, 16), [sx, sy] = at(lean, 0, 32);
    const items = [];
    const put = (near, draw) => items.push([near, draw]);

    put(0, () => {
      const p = P(`M${hx - half * 0.86} ${hy + 2.4}Q${sx - half * 1.15} ${sy + 6} ${sx - half * 0.94} ${sy + 0.6}Q${sx} ${sy - 4} ${sx + half * 0.94} ${sy + 0.6}Q${sx + half * 1.15} ${sy + 6} ${hx + half * 0.86} ${hy + 2.4}Q${hx} ${hy + 5} ${hx - half * 0.86} ${hy + 2.4}Z`);
      solid(x, p, L.coat, 1.4, 2);
      inside(x, p, () => {
        const r = rng(11);
        for (let i = 0; i < 9; i++) { x.fillStyle = (i % 2 ? L.dark : L.pale) + 'c0'; x.fill(blob(r, hx + r.in(-9, 9), hy + r.in(-15, 3), 2.8, 1.8, 6, 0.3)); }
        x.fillStyle = L.vest; x.fillRect(hx - 12, hy - 2.4, 24, 3.6);
        if (sn > 0.2) {
          for (const k of [-1, 0, 1]) paint(x, box(hx + cs * 3 + k * 4.6 - 2, hy - 7.4, 4, 5.6, 1), L.vest, 0.9);
          line(x, [[sx - half * 0.55, sy], [hx - half * 0.45, hy]], 1.6, L.vest); line(x, [[sx + half * 0.55, sy], [hx + half * 0.45, hy]], 1.6, L.vest);
          if (L.sign) { // a rosary, which many of the defenders wore round the neck
            x.fillStyle = '#e8dfc8';
            for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; x.fill(ovalPath(sx + cs * 2 + Math.cos(a) * 3.8, sy + 3 + Math.sin(a) * 4.4, 0.65, 0.65)); }
          }
        }
      });
      paint(x, p, null, 1.4);
    });

    if (!mg) put(nearness(yaw, -7, 0), () => {
      const [px, py] = at(-6, 0, 25), w = Math.hypot(6.4 * sn, 3.6 * cs);
      solid(x, box(px - w, py - 6.4, w * 2, 12.4, 3), L.pack, 1.3, 1.8);
      if (sn < 0.2) { line(x, [[px - w * 0.5, py - 6], [px - w * 0.5, py + 5]], 1, INK); line(x, [[px + w * 0.5, py - 6], [px + w * 0.5, py + 5]], 1, INK); }
      const roll = w + 1.2; rod(x, [[px - roll, py - 6.6], [px + roll, py - 6.6]], 5, 2.8, shade(L.pack, 0.8));
    });

    const throwing = pose === 'throw0' || pose === 'throw1';
    const right = throwing ? (pose === 'throw0' ? [-8, 10, 42] : [14, 6, 34]) : [5.5 - back, 4.4 + aside, 24.4], left = throwing ? [9, -5, 26] : [13.5 - back, 0.6 + aside, 24.6];
    for (const [s, h, e] of [[1, right, throwing ? [-5, 13, 32] : [-2.5 - back, 10.5, 23]], [-1, left, [6 - back, -8, 22]]]) {
      put(nearness(yaw, (h[0] + lean) * 0.45, (h[1] + s * 8) * 0.55), () => {
        const a = at(lean, s * 7.6, 29.5), b = at(...e), c = at(...h);
        limb(x, [a, b, c], 5, L.coat);
        if (s < 0 && L.sign) chequers(x, (a[0] + b[0]) / 2 - 2.2, (a[1] + b[1]) / 2 - 2.2, 1.5);
        oval(x, c[0], c[1], 2.5, 2.5, L.skin, 1.1);
        if (pose === 'throw0' && s > 0) { const g = at(-8.5, 10, 45.5); oval(x, g[0], g[1], 2.8, 3.2, '#46552b', 1.1); }
      });
    }
    if (throwing || pose === 'hurt') put(nearness(yaw, 3, -4), () => { line(x, [at(-4, -6, 18), at(12, -4, 27)], 4.8, INK); line(x, [at(-4, -6, 18), at(3, -5, 22)], 2.6, '#7a4a28'); line(x, [at(3, -5, 22), at(12, -4, 27)], 1.6, '#66635c'); });
    else put(nearness(yaw, 11, 2.4), () => rifle(x, at, back, mg, aside));
    put(sn < -0.2 ? 0.2 : 0.1, () => head(x, L, yaw, (f, s, z) => at(f + lean, s, z), 41.5, pose));
    items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
  }

  // ---------------------------------------------------------------- the fallen, lying on the ground
  function fallen(x, L, n) {
    x.save(); x.translate(38, 22);
    if (n) x.scale(1, -1);
    x.fillStyle = 'rgba(16,10,12,.3)'; x.fill(ovalPath(1, 4, 32, 11));
    limb(x, [[8, -2], [18, -6], [27, -3]], 6, L.pants); limb(x, [[8, 3], [19, 5], [29, 8]], 6, L.pants);
    for (const [a, b] of [[29, -3], [31, 8.5]]) oval(x, a, b, 3.8, 3, L.boot, 1.2);
    limb(x, [[-8, -5], [-13, -13], [-22, -13]], 5, L.coat); oval(x, -23.5, -13, 2.5, 2.5, L.skin, 1.1);
    const p = box(-13, -8, 24, 15, 6); solid(x, p, L.coat, 1.4, 2);
    inside(x, p, () => { const r = rng(4); for (let i = 0; i < 8; i++) { x.fillStyle = (i % 2 ? L.dark : L.pale) + 'c0'; x.fill(blob(r, r.in(-12, 10), r.in(-8, 7), 3, 2, 6, 0.3)); } x.fillStyle = L.vest; x.fillRect(4, -9, 3.4, 18); });
    paint(x, p, null, 1.4);
    limb(x, [[-7, 4], [-3, 12], [6, 13]], 5, L.coat); oval(x, 8, 13, 2.5, 2.5, L.skin, 1.1);
    oval(x, -19, 0, 6.6, 6.8, L.hair, 1.4);
    solid(x, P('M-21 -8Q-31 -7 -31 0Q-31 7 -21 8Q-18 0 -21 -8Z'), L.cap, 1.4, 2);
    x.restore();
  }

  // ---------------------------------------------------------------- civilians
  // 64 x 72, standing at 32, 60; frames 0 to 3 wave for help
  function civil(x, who, i) {
    const wave = [0, 5, 8, 4][i], sway = [0, 0.5, 0, -0.5][i];
    x.fillStyle = 'rgba(16,10,12,.3)'; x.fill(ovalPath(33, 60, 15, 5));
    x.save(); x.translate(32 + sway, 60);
    const arm = (s, c, up) => {
      const h = up ? [s * (15 - wave * 0.4), -43 - wave * 0.7] : [s * 9, -17];
      limb(x, [[s * 7, -29], up ? [s * 14, -31] : [s * 11, -23], h], 5, c); oval(x, h[0], h[1], 2.6, 2.6, '#d3a07a', 1.1);
    };
    const face = (y, r, old) => {
      oval(x, 0, y, r, r * 1.06, '#d3a07a', 1.4);
      for (const s of [-1, 1]) {
        oval(x, s * 2.8, y + 0.4, 1, 1.3, INK, 0); line(x, [[s * 1.6, y - 2.4], [s * 4.4, y - 1.6]], 1, old ? '#8d8780' : '#3a271d');
        if (old) curve(x, `M${s * 2} ${y + 2.4}q${s * 2} .8 ${s * 3} -.4`, 0.7, 'rgba(90,40,30,.6)');
      }
      line(x, [[0, y + 0.6], [0.5, y + 2.6]], 1.2, '#a4714f'); curve(x, `M-1.8 ${y + 4.8}q1.8 -1.2 3.6 0`, 1, '#6a3228');
    };
    if (who === 0) { // a grandmother in black, with a bundle
      const s = P('M-8 -24L-12 -2Q0 2 12 -2L8 -24Z'); solid(x, s, '#3b3540', 1.5, 2.4);
      inside(x, s, () => { for (let k = -10; k < 12; k += 4) line(x, [[k * 0.6, -24], [k, 0]], 0.8, 'rgba(0,0,0,.4)'); });
      solid(x, P('M-6 -21L-7.6 -5Q0 -2.4 7.6 -5L6 -21Z'), '#6f7a8c', 1.1, 1.6);
      arm(1, '#4d3a40', true); solid(x, box(-8.6, -33, 17.2, 13, 5), '#4d3a40', 1.5, 2); arm(-1, '#4d3a40', false);
      solid(x, blob(rng(8), -13, -10, 7, 6.4, 8, 0.1), '#8c3e34', 1.3, 1.8); line(x, [[-15, -16], [-10, -15]], 2, INK);
      solid(x, ovalPath(0, -39.4, 9.2, 9.4), '#332b33', 1.5, 2); face(-38.4, 6.4, true);
      curve(x, 'M-6.6 -36Q-3 -30 0 -30Q3 -30 6.6 -36', 2.4, '#332b33');
    } else if (who === 1) { // an old man with a hat and a suitcase
      for (const s of [-1, 1]) { limb(x, [[s * 3.6, -16], [s * 4, -3]], 6, '#4a4238'); oval(x, s * 4.6, -1.4, 4, 2.6, '#251c18', 1.2); }
      arm(1, '#5d5142', true); const c = P('M-8.6 -32Q0 -36 8.6 -32L9.6 -11Q0 -8 -9.6 -11Z'); solid(x, c, '#5d5142', 1.5, 2.4);
      line(x, [[0, -31], [0, -10]], 1, INK); paint(x, poly([[-3, -33], [0, -26], [3, -33]]), '#d8ceb8', 1); arm(-1, '#5d5142', false);
      solid(x, box(-18, -17, 13, 12, 2), '#7b4e2c', 1.3, 1.8); line(x, [[-18, -11], [-5, -11]], 1, INK);
      face(-38.6, 6.8, true); line(x, [[-3.2, -34.8], [3.2, -34.8]], 2.4, '#a7a098');
      oval(x, 0, -43, 10, 3.2, '#3d342c', 1.4); solid(x, P('M-6 -43.6Q-6 -51 0 -50Q6 -51 6 -43.6Q0 -41.6 -6 -43.6Z'), '#3d342c', 1.4, 1.8);
    } else { // a mother with a child held to her
      const s = P('M-7 -22L-9.6 -4Q0 -1 9.6 -4L7 -22Z'); for (const k of [-1, 1]) { limb(x, [[k * 3.4, -5], [k * 3.6, -2]], 4, '#c08d6a'); oval(x, k * 4, -1, 3.4, 2.2, '#251c18', 1.1); }
      solid(x, s, '#46546b', 1.5, 2.2); arm(1, '#74433d', true); solid(x, box(-8, -33, 16, 14, 5), '#74433d', 1.5, 2);
      solid(x, P('M-8 -38Q-9 -49 0 -49Q9 -49 8 -38L8.4 -31Q0 -28 -8.4 -31Z'), '#4b2f20', 1.4, 2); face(-39, 6.4); curve(x, 'M-6.4 -41Q0 -47.5 6.4 -41', 2.6, '#4b2f20');
      x.save(); x.translate(-11, 0);
      solid(x, P('M-5.4 -16L-6 -3Q0 -1 6 -3L5.4 -16Z'), '#8a7a45', 1.3, 1.8); for (const k of [-1, 1]) oval(x, k * 2.8, -1, 2.6, 1.8, '#251c18', 1);
      x.scale(0.78, 0.78); face(-25, 6.6); solid(x, P('M-6.8 -26Q-7 -33.6 0 -33.6Q7 -33.6 6.8 -26Q0 -29 -6.8 -26Z'), '#6a2f2a', 1.4, 1.6); oval(x, 0, -34, 2, 2, '#d8ceb8', 1);
      x.restore(); limb(x, [[-7, -29], [-13, -22], [-15, -16]], 5, '#74433d');
    }
    x.restore();
  }

  // ---------------------------------------------------------------- into textures
  function bake(scene) {
    const dirs = [...Array(DIRS).keys()], steps = [-1, ...Array(WALK).keys()];
    for (const [id, L] of Object.entries(LOOKS)) {
      sheet(scene, id + '-legs', dirs.flatMap(d => steps.map(s => `${d}/${s}`)), LEG.w, LEG.h, (x, n) => { const [d, s] = n.split('/').map(Number); legs(x, L, yawOf(d), s); });
      sheet(scene, id + '-top', dirs.flatMap(d => (id === 'marko' ? POSES : ['aim', 'fire']).map(p => `${d}/${p}`)), TOP.w, TOP.h, (x, n) => { const [d, p] = n.split('/'); torso(x, L, yawOf(+d), p); });
      sheet(scene, id + '-fallen', ['0', '1'], 76, 44, (x, n) => fallen(x, L, +n));
    }
    sheet(scene, 'gunner', dirs.flatMap(d => ['aim', 'fire'].map(p => `${d}/${p}`)), TOP.w, TOP.h, (x, n) => { const [d, p] = n.split('/'); torso(x, LOOKS.enemy, yawOf(+d), p, true); });
    sheet(scene, 'civils', [0, 1, 2].flatMap(w => [0, 1, 2, 3].map(i => `${w}/${i}`)), 64, 72, (x, n) => { const [w, i] = n.split('/').map(Number); civil(x, w, i); });
  }

  // Marko on his own, large, for the title, the endings and the HUD
  function portrait(x, a, b, s, yaw = 0.9) {
    x.save(); x.translate(a, b); x.scale(s, s);
    x.save(); x.translate(-LEG.ox, -LEG.oy); legs(x, LOOKS.marko, yaw, -1); x.restore();
    x.translate(-TOP.ox, -TOP.oy); torso(x, LOOKS.marko, yaw, 'aim'); x.restore();
  }

  return { TOP, LEG, WALK, bake, facing: a => Brush.facing(a, DIRS), portrait };
})();
