'use strict';

// Players and spectators. A player is a small 3D skeleton turned to face any direction, then
// projected and painted. His body and his head are two pictures: bodies are the same for everyone
// in the same kit, while every man has a head of his own.

const PLAYER_SCALE = 1.15;

const People = (() => {
  const { INK, TAU, shade, glow, P, polyPath, ovalPath, boxPath, paint, solid, oval, line, curve, leaf, flower } = Brush;
  const SKIN = '#f3b98c', NOSE = '#ea9670', BOOTS = '#2c2430';

  // ---- who is who ----
  // In the order of the squads in teams.js: hair colour and cut, what grows on the face, what he
  // wears on his head and its colour, then height and width.

  const HAIR = { black: '#241a1c', brown: '#5a3622', fair: '#d8a040', red: '#b8481e', grey: '#b8b4b0' };
  const LOOKS = [
    [ // Gruntovec
      'brown short stubble cap #2f6aa8 1.02 1.08', 'red curly beard - - 1.05 1.12', 'fair bowl - - - .95 .95', 'grey bald glasses - - 1 1.04',
      'black short - band #f6c42c 1.02 .96', 'brown long mo - - 1.03 .98', 'brown short curl hat #2a2430 .98 1.08',
    ],
    [ // Hlebine: painters, some in their berets
      'grey short beard beret #23305c 1 1.1', 'brown short mo straw #ecc85a 1.02 1.04', 'black bowl - - - .96 .96', 'fair long - - - 1 .95',
      'red short glasses beret #a82a2a .98 1', 'brown curly stubble - - 1.03 1.02', 'black short curl - - 1 1.06',
    ],
    [ // Koprivnica
      'black short - cap #c4262a 1.05 1.04', 'fair short - - - 1.05 1.05', 'brown short stubble - - 1.03 1.04', 'black curly - band #f4f0e4 .98 .95',
      'brown long - - - 1.02 1', 'fair curly - - - 1 .98', 'black short beard - - 1.05 1.05',
    ],
    [ // Đurđevac
      'red short curl cap #2a8a4a 1.03 1.08', 'grey short mo - - 1.04 1.14', 'brown bald beard - - 1.02 1.1', 'fair bowl - - - .95 .94',
      'black long mo band #c4262a 1.02 1', 'brown curly - - - .99 .98', 'red short - - - 1.03 1.02',
    ],
    [ // Legrad: from the river, by the Hungarian border
      'black short curl bucket #7a8a4a 1.03 1.05', 'black short curl - - 1.03 1.12', 'brown bald curl - - 1 1.14', 'black bowl - - - .95 .94',
      'black short curl hat #5a3a24 1 1.03', 'fair long mo - - 1.02 .98', 'brown curly beard - - 1.02 1',
    ],
    [ // Virje: from the vineyards
      'grey short glasses cap #5a2a3a 1.02 1.02', 'brown short mo straw #ecc85a 1 1.1', 'black bald stubble - - 1.02 1.1', 'fair short - band #7a1f3d .96 .92',
      'red curly - - - 1 1', 'black long - - - 1 .95', 'brown short curl - - 1.02 1.04',
    ],
    [ // Molve: gas men
      'black short stubble helmet #f6c42c 1.03 1.1', 'brown short beard - - 1.04 1.14', 'fair bald mo - - 1.01 1.1', 'brown bowl - - - .97 .96',
      'red short - - - .99 1', 'black curly mo - - 1.01 1', 'fair short stubble helmet #e8562a 1.05 1.08',
    ],
    [ // Drnje: anglers
      'grey short beard bucket #4a7a9a 1.03 1.08', 'brown short mo bucket #a8a04a 1 1.06', 'fair long - - - 1.05 .94', 'black short - - - .98 1',
      'brown bald curl - - 1 1.1', 'red bowl - - - .96 .95', 'black curly beard - - 1.04 1.08',
    ],
  ].map(squad => squad.map(entry => {
    const [hair, cut, face, gear, dye, tall, wide] = entry.split(' ');
    return { hair: HAIR[hair], cut, face, gear, dye, tall: Number(tall), wide: Number(wide) };
  }));

  // ---- skeleton ----

  // local joint (forward, side, up) -> offset on screen from the player's feet, plus its depth
  function joint(face, f, s, u) {
    const c = Math.cos(face), n = Math.sin(face), y = f * n + s * c;
    return { x: f * c - s * n, y: y * DEPTH - u, d: y };
  }

  function legPose(pose, side, speed, ph) {
    let thigh = Math.sin(ph) * 0.85 * speed;
    let bend = 0.08 + speed * (0.25 + 1.15 * Math.max(0, Math.cos(ph)));
    if (pose.name === 'kick' && side > 0) {        // right foot swings through the ball
      const t = pose.phase;
      thigh = t < 0.3 ? -0.3 + t / 0.3 * 1.6 : 1.3 * (1 - (t - 0.3) / 0.7);
      bend = t < 0.3 ? 0.5 * (1 - t / 0.3) : 0.1;
    } else if (pose.name === 'slide') {            // one leg stretched at the ball, one tucked under
      thigh = side > 0 ? 0.25 : 0.5;
      bend = side > 0 ? 0 : 1.5;
    } else if (pose.name === 'dive' || pose.name === 'fall') {
      thigh = side > 0 ? 0.35 : -0.15;
      bend = side > 0 ? 0.9 : 0.25;
    } else if (pose.name === 'jump') {
      thigh = 0.1;
      bend = side > 0 ? 0.9 : 0.5;
    } else if (pose.name === 'knees') {            // shins flat on the grass behind him
      thigh = side * 0.12 + 0.2;
      bend = 1.75;
    }
    return { thigh, bend };
  }

  // how far the arms are raised, and how far the whole body is tipped over, forwards positive
  const ARMS = { slide: -0.9, fall: 2.4, dive: 2.9, jump: 1.1, hold: 0.5, throw: 3, cheer: 2.8, knees: 2.7, gloom: 0.1 };   // 0 hangs down, pi points past the head
  const TILT = { slide: -1.05, fall: 1.45, dive: 1.4 };

  function measure(pose, face) {
    const speed = pose.phase >= 0 && ['run', 'hold', 'cheer'].includes(pose.name) ? 1 : 0;
    const tilt = TILT[pose.name] || 0, ct = Math.cos(tilt), st = Math.sin(tilt);
    // a body lying down is drawn centred on the spot and a little off the grass
    const J = (f, s, u) => tilt
      ? joint(face, f * ct + (u - 34) * st, s, (u - 34) * ct - f * st + 34 * ct + 8)
      : joint(face, f, s, u);
    const stride = pose.phase * TAU * speed;
    const bob = Math.abs(Math.cos(stride)) * 3 * speed;
    const lean = pose.name === 'cheer' ? 2 * speed : pose.name === 'gloom' ? 6 : pose.name === 'kick' ? -3 : 7 * speed;
    const hipZ = (pose.name === 'knees' ? 19 : 33) + bob;
    return { J, speed, tilt, stride, lean, hipZ, neckZ: hipZ + 25 };
  }

  // where the head sits on the shoulders, in game units from the feet, and how it leans
  function headOf(pose, face) {
    const { J, tilt, lean, neckZ } = measure(pose, face);
    const neck = J(lean, 0, neckZ), top = J(lean + (pose.name === 'gloom' ? 4 : 2), 0, neckZ + (pose.name === 'gloom' ? 9 : 12.5));
    const turn = Math.atan2(top.x - neck.x, Math.max(2, neck.y - top.y));      // never upside down
    return { x: top.x * PLAYER_SCALE, y: top.y * PLAYER_SCALE, turn: tilt ? turn * 0.75 : turn * 0.45 };
  }

  // ---- the body ----

  const near = (p, q) => p.d - q.d;

  // a body part is a few thick strokes sharing one outline, so limbs stay readable against the
  // shirt; light falls from the upper left
  function part(x, strokes) {
    const stroke = (a, b, w, c, o) => line(x, [[a.x + o, a.y + o], [b.x + o, b.y + o + 0.01]], w, c);
    for (const [a, b, w, , flat] of strokes) if (!flat) stroke(a, b, w + 2.8, INK, 0);
    for (const [a, b, w, c, flat] of strokes) stroke(a, b, w, flat ? c : shade(c, 0.74), 0);
    for (const [a, b, w, c, flat] of strokes) if (!flat) stroke(a, b, w * 0.72, c, -w * 0.12);
    for (const [a, b, w, c, flat] of strokes) if (!flat && w > 6 && w < 12) stroke(a, b, w * 0.16, shade(c, 1.4), -w * 0.27);
  }

  function boot(x, heel, toe) {
    part(x, [[heel, toe, 6.4, BOOTS]]);
    line(x, [[heel.x - 1, heel.y + 3.4], [toe.x + 0.5, toe.y + 3.3]], 1.3, '#f4ecd8');
    const mid = [(heel.x + toe.x) / 2, (heel.y + toe.y) / 2];
    line(x, [[mid[0] - 1.2, mid[1] - 2.4], [mid[0] + 1.4, mid[1] - 1]], 1, '#fff6dc');
  }

  // x's origin is at the player's feet; kit colours are css strings
  function body(x, pose, face, kit) {
    const { J, speed, stride, lean, hipZ, neckZ } = measure(pose, face);
    const arms = [], legs = [], shorts = [[J(0, -4, hipZ), J(0, 4, hipZ), 13, kit.shorts]], piping = [];
    for (const side of [1, -1]) {
      const ph = stride + (side > 0 ? 0 : Math.PI);
      const { thigh, bend } = legPose(pose, side, speed, ph);
      const hip = J(0, side * 4.5, hipZ - 1);
      const kf = Math.sin(thigh) * 16, kz = hipZ - Math.cos(thigh) * 16;
      const knee = J(kf, side * 5, kz), shin = thigh - bend;
      const at = t => J(kf + Math.sin(shin) * t, side * 5, Math.max(3, kz - Math.cos(shin) * t));
      const toeF = kf + Math.sin(shin) * 16, toeZ = Math.max(3, kz - Math.cos(shin) * 16);
      const toe = Math.max(-0.6, Math.min(0.9, -shin)) * 5;       // the toe points down as the foot swings back
      legs.push({ d: knee.d, strokes: [
        [hip, knee, 8.6, SKIN],
        [knee, at(6), 7.2, SKIN],
        [at(5.5), at(14), 7.8, kit.socks],
        [at(5.6), at(6.2), 8, kit.trim],
      ], boot: [J(toeF - 1, side * 5, toeZ), J(toeF + 6.5, side * 5.6, Math.max(2.5, toeZ - 1 - Math.max(0, toe)))] });
      const hem = J(kf * 0.58, side * 5, hipZ - (hipZ - kz) * 0.58);
      shorts.push([hip, hem, 12, kit.shorts]);
      const out = [J(0, side * 9.4, hipZ), J(kf * 0.55, side * 10, hipZ - (hipZ - kz) * 0.5)];
      if (out[0].d > -1) piping.push([...out, 1.8, kit.trim, true]);

      // arms swing against the legs, reach for the ball, or carry it
      const reach = ARMS[pose.name];
      const swing = reach === undefined ? (pose.name === 'kick' ? side * -0.9 : -Math.sin(ph) * 0.9 * speed) : reach;
      const arm = (t, o) => J(lean + Math.sin(swing) * t, side * o, neckZ - 4 - Math.cos(swing) * t);
      const long = pose.name === 'dive' ? 1.55 : 1;      // at full stretch the gloves show past the head
      const wide = pose.name === 'cheer' || pose.name === 'knees' ? 1 : pose.name === 'kick' ? 0.6 : 0;      // arms in a V, clear of the head
      const elbowF = lean + Math.sin(swing) * 12 * long, elbowZ = neckZ - 4 - Math.cos(swing) * 12 * long;
      const hand = pose.name === 'hold' ? J(lean + 15, side * 5, neckZ - 20)
        : reach === undefined ? J(elbowF + 3 + 6 * speed, side * (12 + 8 * wide), elbowZ - 10 + 9 * speed)
        : J(elbowF + Math.sin(swing) * 11 * long, side * (10 + 13 * wide), elbowZ - Math.cos(swing) * 11 * long);
      const palm = kit.glove ? [hand, hand, 9, kit.glove] : [hand, hand, 6.6, SKIN];
      if (pose.name === 'despair') {               // head in his hands
        const elbow = J(3, side * 17, neckZ + 1), brow = J(5, side * 10, neckZ + 13);
        arms.push({ d: elbow.d, strokes: [
          [J(0, side * 10, neckZ - 4), elbow, 5.4, SKIN], [elbow, brow, 5.2, SKIN], [brow, brow, kit.glove ? 9 : 6.4, kit.glove || SKIN],
          [J(0, side * 9, neckZ - 4), J(1.5, side * 13, neckZ - 2), 8, kit.shirt],
        ] });
        continue;
      }
      arms.push({ d: arm(12, 13).d, strokes: [
        [arm(6, 11.5), arm(12 * long, 13 + 4 * wide), 5.6, SKIN],
        [arm(12 * long, 13 + 4 * wide), hand, 5.2, SKIN],
        palm,
        [arm(0, 9), arm(7.5, 11.7), 8.4, kit.pattern === 'sleeves' ? kit.trim : kit.shirt],
        [arm(8.4, 11.9), arm(8.8, 12), 8, kit.trim],
      ] });
    }
    const shirt = [
      [J(0, -4, hipZ + 4), J(0, 4, hipZ + 4), 12.6, kit.shirt],
      [J(lean, -7, neckZ - 6), J(0, -4, hipZ + 4), 12.4, kit.shirt],
      [J(lean, 7, neckZ - 6), J(0, 4, hipZ + 4), 12.4, kit.shirt],
      [J(lean, -7, neckZ - 6), J(lean, 7, neckZ - 6), 12.6, kit.shirt],
      [J(lean, 0, neckZ - 8), J(0, 0, hipZ + 5), 13.4, kit.shirt],
    ];
    const collar = [
      [J(lean, 0, neckZ), J(lean + 1, 0, neckZ + 6), 7, SKIN],
      [J(lean, -3, neckZ - 0.4), J(lean, 3, neckZ - 0.4), 5, kit.trim],
    ];

    const chestD = J(lean, 0, 0).d;
    arms.sort(near);
    for (const a of arms) if (a.d < chestD) part(x, a.strokes);
    for (const l of legs.sort(near)) { part(x, l.strokes); boot(x, ...l.boot); }
    part(x, [...shorts, ...piping]);
    part(x, shirt);
    pattern(x, J, lean, hipZ, neckZ, kit);
    part(x, collar);
    for (const a of arms) if (a.d >= chestD) part(x, a.strokes);
  }

  // stripes and bands run round the chest like round a barrel; only the near half is seen
  function pattern(x, J, lean, hipZ, neckZ, kit) {
    const middle = J(lean, 0, neckZ - 12).d;
    const on = (a, t) => {                         // a: angle round the chest, t: 0 at the hips, 1 at the shoulders
      const z = hipZ + 1 + t * (neckZ - hipZ - 6);
      return J(lean * t + Math.cos(a) * 6.4, Math.sin(a) * (9.6 + t * 2.6), z);
    };
    const ribbon = (list, w) => {
      let run = [];
      const flush = () => { if (run.length > 1) line(x, run, w, kit.trim); run = []; };
      for (const [a, t] of list) { const p = on(a, t); if (p.d - middle > 1.2) run.push([p.x, p.y]); else flush(); }
      flush();
    };
    const round = t => Array.from({ length: 25 }, (_, i) => [i / 24 * TAU, t]);
    if (kit.pattern === 'band') ribbon(round(0.56), 5.4);
    if (kit.pattern === 'hoops') for (const t of [0.24, 0.52, 0.8]) ribbon(round(t), 2.8);
    if (kit.pattern === 'stripes') for (let i = 0; i < 8; i++) ribbon([0.04, 0.35, 0.65, 0.94].map(t => [(i + 0.5) / 8 * TAU, t]), 2.3);
    if (kit.pattern === 'sash') for (const from of [0, Math.PI]) ribbon(Array.from({ length: 9 }, (_, i) => [from - 1.3 + i / 8 * 2.6, 0.08 + i / 8 * 0.82]), 4);
  }

  // ---- the head ----
  // A ball with everything on it placed by direction and seen slightly from above. It is painted
  // round (0, 0) for faces turned to the right, to the viewer or away.

  const R = 12.6;

  function head(x, face, man, mood) {
    const nod = mood === 'sad' ? 0.42 : 0.2, cf = Math.cos(face), sf = Math.sin(face), ct = Math.cos(nod), st = Math.sin(nod);
    // unit direction (forward, side, up) -> screen offset, and how far it points at the camera
    const dir = (f, s, u) => {
      const y = f * sf + s * cf;
      return { x: (f * cf - s * sf) * R, y: (y * st - u * ct) * R * 1.04, near: y * ct + u * st };
    };
    // the part of a round patch on the ball that can be seen; the patch looks along (f, 0, u)
    const patch = (f, u, span, grow = 1) => {
      const l = Math.hypot(f, u), af = f / l, au = u / l, ca = Math.cos(span), sa = Math.sin(span);
      const mid = dir(af, 0, au), list = [];
      for (let i = 0; i < 40; i++) {
        const c = Math.cos(i / 40 * TAU), n = Math.sin(i / 40 * TAU);
        const p = dir(af * ca + au * c * sa, n * sa, au * ca - af * c * sa);
        if (p.near >= 0) list.push([p.x * grow, p.y * grow]);
        if ((mid.x * c + mid.y / 1.04 * n) / R >= ca) list.push([c * R * grow, n * R * 1.04 * grow]);
      }
      if (list.length < 3) return null;
      const mx = list.reduce((sum, p) => sum + p[0], 0) / list.length, my = list.reduce((sum, p) => sum + p[1], 0) / list.length;
      return polyPath(list.sort((p, q) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(q[1] - my, q[0] - mx)));
    };
    const { hair, cut, face: beard, gear } = man, seen = dir(1, 0, 0).near;
    const covered = !['-', 'band'].includes(gear);

    // long hair hangs behind the neck, in front of it when he turns away
    const mane = () => {
      const c = dir(-0.45, 0, -0.55);
      solid(x, ovalPath(c.x, c.y + 1, R * (0.72 + 0.25 * Math.abs(sf)), R * 0.82), hair, 1.6, 2, 0.24, 0.2);
      for (let i = -2; i <= 2; i++) curve(x, `M${c.x + i * 3.4} ${c.y - 3}q${i} 6 ${i * 0.4} 11`, 0.9, 'rgba(30,14,10,0.4)');
    };
    if (cut === 'long' && seen > -0.35) mane();

    const ear = s => {
      const e = dir(-0.08, s, -0.08);
      solid(x, ovalPath(e.x * 1.03, e.y, 3, 3.9), SKIN, 1.4, 1.1);
      curve(x, `M${e.x * 1.03 - 1} ${e.y - 1.6}q2 1.4 0.6 3.4`, 0.8, 'rgba(150,60,40,0.7)');
    };
    const ears = [1, -1].map(s => ({ s, near: dir(-0.08, s, -0.08).near }));
    for (const e of ears) if (e.near < 0.3) ear(e.s);
    const nose = dir(1.04, 0, -0.14);
    const snout = () => solid(x, ovalPath(nose.x * 1.04, nose.y, 3.5, 3.2), NOSE, 1.2, 1.1, 0.2, 0.5);
    if (nose.near < 0.05 && nose.near > -0.3) snout();

    const ball = ovalPath(0, 0, R, R * 1.04);
    solid(x, ball, SKIN, 1.8, 2.8, 0.22, 0.35);
    x.save(); x.clip(ball);
    for (const s of [-0.62, 0.62]) { const c = dir(0.78, s, -0.3); if (c.near > 0) glow(x, c.x, c.y, 5.6, `rgba(228,66,56,${0.62 * Math.min(1, c.near * 2)})`, 'rgba(228,66,56,0)'); }
    x.restore();
    if (beard === 'stubble') { const p = patch(0.8, -0.62, 0.82); if (p && seen > -0.5) paint(x, p, 'rgba(70,50,60,0.28)', 0); }

    if (seen > -0.3) {
      if (beard === 'beard') { const p = patch(0.72, -0.72, 0.86, 1.06); if (p) solid(x, p, hair, 1.3, 1.8, 0.2, 0.25); }
      expression(x, dir, mood, hair, beard);
    }

    // hair: a cap tilted towards the back, so there is a hairline over the forehead
    if (cut !== 'bald') {
      const cap = patch(cut === 'bowl' ? -0.2 : -0.45, 0.9, cut === 'bowl' ? 1.44 : 1.4, cut === 'curly' ? 1.02 : 1.06);
      if (cut === 'curly') {
        const curls = [];
        for (let i = 0; i < 60; i++) {
          const u = 1 - (i + 0.5) / 60 * 1.15, w = Math.sqrt(1 - u * u), a = i * 2.4, p = dir(Math.cos(a) * w - 0.2, Math.sin(a) * w, u);
          if (p.near > -0.25 && !(Math.cos(a) * w > 0.55 && u < 0.62)) curls.push([p.x * 1.05, p.y * 1.05 - 1, 3.3, p.near]);
        }
        curls.sort((p, q) => p[3] - q[3]);
        Brush.blobs(x, curls, shade(hair, 0.8), 1.4);
        for (const [a, b, , d] of curls) if (d > 0.1) oval(x, a - 0.5, b - 0.6, 1.9, 1.8, shade(hair, 1.14), 0);
      } else if (cap) {
        solid(x, cap, hair, 1.5, 2.2, 0.26, 0.24);
        x.save(); x.clip(cap);
        const crown = dir(-0.3, 0, 0.95);
        for (let i = 0; i < 15; i++) {
          const a = i / 15 * TAU, p = dir(Math.cos(a), Math.sin(a), 0);
          line(x, [[crown.x * 0.8, crown.y * 0.8], [p.x * 1.1, p.y * 1.1]], 0.8, i % 3 ? 'rgba(30,14,10,0.28)' : 'rgba(255,230,180,0.3)');
        }
        x.restore();
      }
    } else { // a wreath of hair round a shining crown
      const p = patch(-0.9, -0.1, 1.05, 1.04);
      if (p) solid(x, p, hair, 1.3, 1.6, 0.22, 0.24);
      oval(x, -3.6, -8.4, 3.6, 1.8, 'rgba(255,255,255,0.6)', 0, INK, -0.4);
    }
    for (const e of ears) if (e.near >= 0.3) ear(e.s);
    if (cut === 'long' && seen <= -0.35) mane();
    if (beard === 'mo' || beard === 'curl') moustache(x, dir, hair, beard === 'curl', nose);
    if (nose.near >= 0.05) snout();
    if (beard === 'glasses' && seen > -0.2) {
      const rims = [-0.38, 0.38].map(s => dir(0.93, s, 0.08)).filter(p => p.near > 0);
      for (const p of rims) oval(x, p.x, p.y, 3.8 * Math.max(0.45, p.near + 0.25), 3.9, 'rgba(210,236,250,0.35)', 1.5, '#3a2a30');
      if (rims.length > 1) line(x, [[rims[0].x, rims[0].y], [rims[1].x, rims[1].y]], 1.1, 'rgba(58,42,48,0.55)');
    }
    if (gear === 'band') {
      const ring = [];
      for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, p = dir(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.42); ring.push([p.x * 1.1, p.y * 1.04, p.near]); }
      const from = ring.findIndex((p, i) => p[2] > 0 && ring[(i + 47) % 48][2] <= 0);
      const front = [...ring.slice(from), ...ring.slice(0, from)].filter(p => p[2] > 0);
      line(x, front, 5.6, INK); line(x, front, 3.4, man.dye);
    } else if (covered) headgear(x, dir, gear, man.dye, seen);
  }

  function expression(x, dir, mood, hair, beard) {
    for (const s of [-0.36, 0.36]) {
      const e = dir(0.93, s, 0.1), w = Math.max(0.35, Math.min(1, e.near + 0.25));
      if (e.near < 0.05) continue;
      if (mood === 'joy') curve(x, `M${e.x - 2.8 * w} ${e.y + 1}q${2.8 * w} -4 ${5.6 * w} 0`, 1.6, INK);
      else {
        oval(x, e.x, e.y, 3 * w, 3.6, '#fffdf6', 1);
        const p = dir(1, s * 0.84, mood === 'sad' ? -0.02 : 0.08);
        oval(x, p.x * 0.96, p.y * 0.98, 1.7 * w, 2.1, INK, 0); oval(x, p.x * 0.96 + 0.5, p.y * 0.98 - 0.8, 0.6, 0.6, '#fff', 0);
      }
      const a = dir(0.86, s * 0.45, mood === 'sad' ? 0.58 : 0.42), b = dir(0.8, s * 1.55, mood === 'sad' ? 0.36 : 0.44);
      line(x, [[a.x, a.y], [b.x, b.y]], 1.9, beard === 'glasses' ? shade(hair, 0.8) : shade(hair, 0.7));
    }
    const m = dir(0.88, 0, -0.52), l = dir(0.8, -0.3, -0.5), r = dir(0.8, 0.3, -0.5);
    if (m.near < 0) return;
    if (mood === 'joy') paint(x, P(`M${l.x} ${l.y}Q${m.x} ${m.y + 1} ${r.x} ${r.y}Q${m.x} ${m.y + 9} ${l.x} ${l.y}Z`), '#8a1c20', 1.2);
    else if (mood === 'sad') curve(x, `M${l.x} ${l.y + 2}Q${m.x} ${m.y - 2} ${r.x} ${r.y + 2}`, 1.5, INK);
    else curve(x, `M${l.x} ${l.y}Q${m.x} ${m.y + 2.4} ${r.x} ${r.y}`, 1.5, 'rgba(110,30,26,0.9)');
  }

  // the moustache follows the curve of the face; the big one curls up at its tips
  function moustache(x, dir, hair, big, nose) {
    if (nose.near < -0.12) return;
    for (const s of [-1, 1]) {
      const path = [0, 0.25, 0.5, 0.75, 1].map(t => dir(1 - t * t * 0.3, s * t * (big ? 0.82 : 0.5), -0.38 - Math.sin(t * Math.PI) * 0.1 + (big ? t ** 3 * 0.42 : -t * 0.06)));
      const shown = path.filter(p => p.near > -0.18);
      if (shown.length < 2) continue;
      const grow = 1.07, w = t => (big ? 3.7 : 3.4) * (1 - t * 0.55);
      for (const [extra, c] of [[2, INK], [0, hair]]) for (let i = 0; i + 1 < shown.length; i++) line(x, [[shown[i].x * grow, shown[i].y * grow], [shown[i + 1].x * grow, shown[i + 1].y * grow]], w(i / 4) + extra, c);
    }
  }

  function headgear(x, dir, gear, dye, seen) {
    // a hat is a stack of level rings; the nearer half of each one is what shows
    const ring = (u, r) => { const c = dir(0, 0, u); return { x: c.x, y: c.y, rx: r * R, ry: r * R * 0.27 }; };
    const dome = (lo, hi, dip = 0) => P(`M${lo.x - lo.rx} ${lo.y}L${hi.x - hi.rx} ${hi.y}Q${hi.x} ${hi.y - hi.ry * 2.2 + dip} ${hi.x + hi.rx} ${hi.y}L${lo.x + lo.rx} ${lo.y}A${lo.rx} ${lo.ry} 0 0 1 ${lo.x - lo.rx} ${lo.y}Z`);
    const band = (at, w, c) => { for (const [k, col] of [[w + 1.8, INK], [w, c]]) { x.beginPath(); x.ellipse(at.x, at.y, at.rx, at.ry, 0, 0.05, Math.PI - 0.05); x.lineWidth = k; x.strokeStyle = col; x.stroke(); } };
    const peak = u => {                            // the peak of a cap points where he looks
      const c = dir(0.98, 0, u);
      solid(x, ovalPath(c.x * 1.12, c.y + 0.5, 4 + 5 * Math.abs(dir(0, 1, 0).x) / R, 3.2, 0), shade(dye, 0.8), 1.5, 1.4);
    };
    if (gear === 'hat' || gear === 'straw' || gear === 'bucket') {
      const low = ring(0.66, 0.92), brim = ring(0.62, gear === 'bucket' ? 1.32 : 1.62), high = ring(gear === 'straw' ? 1.24 : 1.42, gear === 'bucket' ? 0.84 : 0.72);
      const side = dir(0.1, 0.94, 0.84);
      if (gear === 'hat') { leaf(x, side.x, side.y, 19, 4, -1.9, '#fbf6e6', 1.2); leaf(x, side.x + 1, side.y, 13, 3, -1.3, '#4aa04a', 1); }
      solid(x, ovalPath(brim.x, brim.y, brim.rx, brim.ry + 1.4), dye, 1.8, 1.8, 0.3, 0.3);
      solid(x, dome(low, high, gear === 'hat' ? 4 : 0), dye, 1.7, 2.6, 0.3, 0.26);
      if (gear !== 'bucket') band(ring(0.78, 0.9), 3, '#d62a22');
      if (gear === 'straw') for (const r of [1.2, 1.42]) { x.beginPath(); x.ellipse(brim.x, brim.y, r * R, r * R * 0.27, 0, 0.1, Math.PI - 0.1); x.lineWidth = 0.9; x.strokeStyle = 'rgba(140,90,20,0.6)'; x.stroke(); }
      if (gear === 'hat' && side.near > -0.2) flower(x, side.x * 0.96, side.y + 1.5, 4.4, '#f0463c', '#ffe070');
      return;
    }
    if (gear === 'beret') {
      const at = ring(0.92, 1.16);
      solid(x, ovalPath(at.x - 2, at.y + 1, at.rx, R * 0.52, -0.12), dye, 1.8, 2.6, 0.28, 0.3);
      band(ring(0.6, 0.94), 2.4, shade(dye, 0.7)); line(x, [[at.x - 2, at.y - 5], [at.x, at.y - 9]], 2.4, INK);
      return;
    }
    const low = ring(0.4, 1.06), high = ring(gear === 'helmet' ? 1 : 0.94, 0.8);
    if (seen < -0.1) peak(0.38);
    solid(x, dome(low, high), dye, 1.8, 2.8, 0.26, 0.34);
    if (gear === 'helmet') { band(ring(0.38, 1.12), 2.6, shade(dye, 0.86)); curve(x, `M${high.x} ${high.y - 6}V${low.y - 1}`, 2.2, shade(dye, 1.4)); }
    else { oval(x, high.x, high.y - 4.4, 1.9, 1.5, shade(dye, 0.8), 1.1); for (const s of [-1, 1]) curve(x, `M${high.x} ${high.y - 4}Q${high.x + s * 6} ${high.y + 1} ${low.x + s * 6.5} ${low.y + 1}`, 0.9, 'rgba(30,14,20,0.45)'); }
    if (seen >= -0.1) peak(0.36);
  }

  // ---- spectators, seen from the pitch ----

  const FANS = 9, FAN_W = 48, FAN_H = 66;
  const FAN_FRAMES = ['idle', 'look', 'wave', 'up', 'sad'];
  const COATS = ['#3a6ab0', '#c4503a', '#e8c86a', '#5a8a4a', '#8a5a94', '#f0e4c8', '#4a4a5c', '#b87a4a', '#d88aa0'];

  function fan(x, colors, i, frame) {
    const coat = colors ? (i % 2 ? colors[0] : COATS[(i * 2 + 2) % 9]) : COATS[i], scarf = colors || [COATS[(i + 4) % 9], '#fff6dc'];
    const woman = i % 3 === 1, child = i === 5, cheer = frame === 'up' || frame === 'wave', sad = frame === 'sad';
    x.save(); x.translate(FAN_W / 2, FAN_H);
    if (child) x.scale(0.82, 0.82);
    const top = -37 + (sad ? 2 : 0), turn = frame === 'look' ? 2.6 : frame === 'wave' ? -1 : 0;
    const arm = (s, up) => {
      const hand = up ? [s * (frame === 'up' ? 16 : 19), top - (frame === 'up' ? 21 : 15)] : sad ? [s * 9, top - 7] : [s * 8, top + 25];
      const elbow = up ? [s * 17, top - 3] : [s * 15, top + 14];
      Brush.limb(x, [[s * 9, top + 5], elbow, hand], [8, 7, 5.4], coat, 1.3);
      solid(x, ovalPath(hand[0], hand[1], 3.4, 3.4), SKIN, 1.2, 1);
    };
    if (!cheer && !sad) for (const s of [-1, 1]) arm(s, false);
    solid(x, P(`M-13 0L-13 ${top + 8}Q-12 ${top} 0 ${top}Q12 ${top} 13 ${top + 8}L13 0Z`), coat, 1.7, 2.8);
    if (!woman) { line(x, [[0, top + 6], [0, 0]], 1, 'rgba(30,14,20,0.5)'); for (const b of [12, 20]) oval(x, 2.4, top + b, 1, 1, '#fff0c0', 0.5); }
    else for (let k = -1; k <= 1; k++) flower(x, k * 7, top + 18 + (k ? 0 : 5), 3, '#fff6e0', '#f6c42c');
    // a scarf in the colours of his side
    for (let k = 0; k < 5; k++) paint(x, boxPath(-9.5 + k * 3.8, top - 0.6 + Math.abs(k - 2) * -0.8, 3.9, 5.4, 1), scarf[k % 2], 0.6);
    solid(x, boxPath(3, top + 4, 5.4, 13, 1), scarf[0], 1, 1); for (const b of [7, 12]) line(x, [[3.6, top + b], [7.8, top + b]], 1.8, scarf[1]);

    const hy = top - 9 + (sad ? 1.6 : 0), hair = Object.values(HAIR)[(i * 2 + 1) % 5];
    if (woman) solid(x, ovalPath(0, hy - 0.5, 10.2, 11), [ '#d62a22', '#2f6ab8', '#f0b830'][(i / 3 | 0) % 3], 1.6, 2);
    solid(x, ovalPath(turn * 0.3, hy + (woman ? 1 : 0), woman ? 7.4 : 8.8, woman ? 8 : 9.2), SKIN, woman ? 1 : 1.6, 1.8);
    for (const s of [-1, 1]) glow(x, s * 4.6 + turn, hy + 3, 3.4, 'rgba(228,66,56,0.6)', 'rgba(228,66,56,0)');
    for (const s of [-1, 1]) {
      if (cheer) curve(x, `M${s * 3.2 - 1.7 + turn} ${hy - 0.6}q1.7 -2.4 3.4 0`, 1.2, INK);
      else oval(x, s * 3.2 + turn, hy - 0.8 + (sad ? 1 : 0), 1.1, 1.5, INK, 0);
    }
    if (cheer) paint(x, P(`M${turn - 3.4} ${hy + 3.2}h6.8q-0.6 5 -3.4 5t-3.4 -5Z`), '#8a1c20', 0.9);
    else curve(x, sad ? `M${turn - 2.4} ${hy + 6}q2.4 -2.4 4.8 0` : `M${turn - 2.4} ${hy + 4.6}q2.4 1.6 4.8 0`, 1.1, 'rgba(110,30,26,0.9)');
    oval(x, turn * 1.3, hy + 1.8, 1.9, 1.7, NOSE, 0.8);
    if (!woman) {
      if (i % 3 === 2) curve(x, `M${turn - 5} ${hy + 3}q2.4 1.4 5 0.4q2.6 1 5 -0.4`, 2.6, hair);
      const cap = i % 4;
      if (cap === 0) { solid(x, P(`M-7.6 ${hy - 5}Q-8 ${hy - 14} 0 ${hy - 13}Q8 ${hy - 14} 7.6 ${hy - 5}Z`), '#2a2430', 1.4, 1.6); solid(x, ovalPath(0, hy - 5, 13, 2.8), '#2a2430', 1.4, 1); line(x, [[-7, hy - 7], [7, hy - 7]], 1.8, scarf[0]); }
      else if (cap === 1 || child) { solid(x, P(`M-9 ${hy - 3}Q-9 ${hy - 13} 0 ${hy - 13}Q9 ${hy - 13} 9 ${hy - 3}Q0 ${hy - 6} -9 ${hy - 3}Z`), scarf[0], 1.4, 1.6); line(x, [[-8, hy - 4.6], [0, hy - 6.4], [8, hy - 4.6]], 2.2, scarf[1]); solid(x, ovalPath(0, hy - 14, 2.8, 2.8), scarf[1], 1.1, 0.8); }
      else solid(x, P(`M-9.2 ${hy - 0.5}Q-10 ${hy - 11} 0 ${hy - 11}Q10 ${hy - 11} 9.2 ${hy - 0.5}Q6 ${hy - 6.4} 0 ${hy - 5.4}Q-6 ${hy - 6.4} -9.2 ${hy - 0.5}Z`), hair, 1.4, 1.6);
    } else flower(x, 0, hy - 8, 2.8, '#fff6e0', '#f6c42c');
    if (cheer || sad) for (const s of [-1, 1]) arm(s, cheer);
    x.restore();
  }

  // paints everybody who comes to a match between these two sides
  function gather(scene, teams) {
    const names = [];
    for (let side = 0; side < 3; side++) for (let i = 0; i < FANS; i++) for (const f of FAN_FRAMES) names.push(`${side} ${i} ${f}`);
    Brush.sheet(scene, 'fans', names, FAN_W, FAN_H, (x, name) => {
      const [side, i, f] = name.split(' '), kit = teams[side] && teams[side].kit;
      fan(x, kit && [css(kit[0]), css(accent(kit))], Number(i), f);
    });
  }

  // a whole player on one picture, k times his size on the pitch; origin at his feet
  function portrait(x, man, kit, pose, face, mood, k) {
    x.save(); x.scale(k * man.wide, k * man.tall);
    x.save(); x.scale(PLAYER_SCALE, PLAYER_SCALE); body(x, pose, face, kit); x.restore();
    const at = headOf(pose, face);
    x.translate(at.x, at.y); x.rotate(at.turn); head(x, face, man, mood);
    x.restore();
  }

  return { LOOKS, FANS, headOf, body, head, gather, portrait };
})();
