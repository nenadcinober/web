'use strict';
// Every move, Dudek's and the opponents'. Timings are in ms; opponents' windups are stretched
// (see startMove) so each attack has a readable tell. `strike` names the joints (or the weapon)
// that hit in the active phase. A `high` attack misses a crouching target and a `low` one a
// jumping target, which is also what the AI reads when it decides how to dodge. `air` moves stay
// active until the fighter lands; `jump` launches the fighter when the windup ends.
const MOVES = {
    punch: { pose: 'punch', windPose: 'punchWind', wind: 45, act: 80, rec: 90, strike: ['fh'], dmg: 1, pts: 100, high: true },
    kick: { pose: 'kick', windPose: 'kickWind', wind: 75, act: 90, rec: 120, strike: ['ff'], dmg: 1, pts: 200 },
    highkick: { pose: 'highkick', windPose: 'highWind', wind: 100, act: 100, rec: 150, strike: ['ff'], dmg: 2, pts: 300, high: true },
    lowpunch: { pose: 'lowpunch', crouch: true, wind: 40, act: 80, rec: 90, strike: ['fh'], dmg: 1, pts: 100, low: true },
    sweep: { pose: 'sweep', windPose: 'sweepWind', crouch: true, wind: 75, act: 100, rec: 150, strike: ['ff'], dmg: 1, pts: 200, low: true },
    flykick: { pose: 'flykick', air: true, wind: 45, strike: ['ff'], dmg: 2, pts: 400, landRec: 120 },
    flypunch: { pose: 'flypunch', air: true, wind: 40, strike: ['fh'], dmg: 1, pts: 300, high: true, landRec: 100 },

    slap: { pose: 'punch', windPose: 'throwback', wind: 140, act: 110, rec: 240, strike: ['fh'], dmg: 1, high: true },
    leap: { pose: 'belly', windPose: 'crouch', wind: 200, jump: 110, leap: true, air: true, strike: ['head', 'fh'], dmg: 2, landRec: 520, high: true },
    jumpkick: { pose: 'flykick', windPose: 'crouch', wind: 140, jump: 160, jumpVx: 85, air: true, strike: ['ff'], dmg: 1, landRec: 260 },
    jumpslash: { pose: 'thrust', windPose: 'crouch', wind: 160, jump: 160, jumpVx: 85, air: true, strike: 'weapon', dmg: 2, landRec: 300 },
    minijump: { pose: 'flykick', windPose: 'crouch', wind: 110, jump: 125, jumpVx: 95, air: true, strike: ['ff'], dmg: 1, landRec: 320 },
    throwHigh: { pose: 'punch', windPose: 'throwback', wind: 220, act: 60, rec: 260, projectile: 'high', cd: 1500 },
    throwLow: { pose: 'lowpunch', windPose: 'crouch', wind: 200, act: 60, rec: 260, projectile: 'low', cd: 1500 },
    wHigh: { pose: 'thrust', windPose: 'swing', wind: 200, act: 120, rec: 260, strike: 'weapon', dmg: 2, high: true },
    wLow: { pose: 'lowswing', windPose: 'crouch', wind: 200, act: 120, rec: 260, strike: 'weapon', dmg: 1, low: true },
    smash: { pose: 'smash', windPose: 'swing', wind: 320, act: 140, rec: 380, strike: 'weapon', dmg: 3 },
};

const PLAYER_MOVES = ['punch', 'kick', 'highkick', 'lowpunch', 'sweep', 'flykick', 'flypunch'];

// How tall Fašnik's little ones are.
const MINI = 0.55;

// ai.moves: [move, weight, min distance, max distance]. tempo stretches windups and recoveries.
// `look` is what the rules need to know: size, a fat hurtbox, a shield, and the weapon, which sets the reach.
// How somebody is painted is in LOOKS (figures.js) under the same id.
const OPPONENTS = [
    {
        id: 'trbuh', name: 'Mišo Trbuh', hp: 10, tempo: 1.25,
        place: 'novigrad', village: 'Novigrad Podravski', arms: 'trbuh tvrd kao bačva',
        look: { size: 1.18, fat: true },
        taunt: 'Ovaj su trbuh gradile tri generacije gostioničara!',
        tip: 'Kad Mišo poleti trbuhom naprijed, čučni (↓) i preletjet će te. Udari ga dok se diže.',
        ai: { speed: 38, think: 320, aggr: 0.70, dodge: 0.20, range: 44, moves: [['slap', 3, 0, 32], ['leap', 2, 46, 120]] },
    },
    {
        id: 'kata', name: 'Kata Licitarka', she: true, hp: 10, tempo: 1.05,
        place: 'koprivnica', village: 'Koprivnica', arms: 'licitarska srca',
        look: { weapon: 'srce' },
        taunt: 'Moja srca su slatka, ali tvrda kao kamen.',
        tip: 'Visoka srca prođi čučnjem, niska skokom (↑). Udarac nogom razbija srce u letu.',
        ai: { speed: 55, think: 260, aggr: 0.75, dodge: 0.35, range: 72, moves: [['throwHigh', 3, 50, 220], ['throwLow', 3, 50, 220], ['kick', 2, 0, 34], ['punch', 1, 0, 30]] },
    },
    {
        id: 'franc', name: 'Franc Mlatac', hp: 11, tempo: 1,
        place: 'peteranec', village: 'Peteranec', arms: 'cijep za mlaćenje',
        look: { weapon: 'cijep' },
        taunt: 'Dva drva i jedan remen, a ti samo dvije ruke.',
        tip: 'Cijep doseže dalje od šake. Uđi mu pod udarac niskim udarcem (↓ + Z).',
        ai: { speed: 55, think: 240, aggr: 0.75, dodge: 0.40, range: 36, moves: [['wHigh', 3, 0, 46], ['wLow', 2, 0, 44], ['kick', 1, 0, 34]] },
    },
    {
        id: 'skelar', name: 'Dida Skelar', hp: 12, tempo: 1.1,
        place: 'legrad', village: 'Legrad na Dravi', arms: 'duga skelarska motka',
        look: { size: 1.05, weapon: 'motka' },
        taunt: 'Motka će te dohvatiti prije nego ti dohvatiš moju bradu.',
        tip: 'Motka je duga: ne stoj na pola puta. Skoči mu iza leđa letećim udarcem (↑ pa X).',
        ai: { speed: 45, think: 260, aggr: 0.75, dodge: 0.40, range: 48, moves: [['wHigh', 3, 0, 58], ['wLow', 3, 0, 56], ['jumpkick', 1, 50, 100]] },
    },
    {
        id: 'fasnik', name: 'Fašnik', hp: 12, tempo: 1, minions: true,
        place: 'molve', village: 'Molve', arms: 'vojska malih fašnika',
        look: {},
        taunt: 'Nas je puno, a ti si sam!',
        tip: 'Mali fašniki su niski i visoka ruka ih promaši. Udaraj nogom ili iz čučnja.',
        ai: null,
    },
    {
        id: 'kovac', name: 'Kovač Blaž', hp: 12, tempo: 1.25,
        place: 'virje', village: 'Virje', arms: 'lanac s potkovom',
        look: { size: 1.12, weapon: 'lanac' },
        taunt: 'Potkova nosi sreću. Meni, ne tebi.',
        tip: 'Lanac je spor, ali dug. Pričekaj da zamahne pa uskoči blizu prije nego ga povuče natrag.',
        ai: { speed: 38, think: 300, aggr: 0.75, dodge: 0.30, range: 56, moves: [['wHigh', 3, 20, 68], ['wLow', 3, 20, 66], ['kick', 1, 0, 34]] },
    },
    {
        id: 'pintar', name: 'Mato Pintar', hp: 13, tempo: 1.4,
        place: 'kalnik', village: 'Kalničko gorje', arms: 'bat i dno od bačve',
        look: { size: 1.2, weapon: 'bat', shield: true },
        taunt: 'Moje bačve ne puštaju. Ni vino, ni šake.',
        tip: 'Dno bačve hvata udarce u glavu i trbuh. Gađaj noge (↓ + X) ili ga udari dok zamahuje.',
        ai: { speed: 35, think: 320, aggr: 0.65, dodge: 0.20, range: 32, moves: [['smash', 3, 0, 46], ['kick', 1, 0, 36]] },
    },
    {
        id: 'mara', name: 'Mara Guščarica', she: true, hp: 13, tempo: 0.95,
        place: 'gotalovo', village: 'Gotalovo', arms: 'guščje peruške',
        look: { weapon: 'peruska' },
        taunt: 'S guskama sam izašla na kraj. Budem i s tobom.',
        tip: 'Peruške lete u valovima. Mara je brza, ali ne podnosi niske udarce.',
        ai: { speed: 65, think: 220, aggr: 0.80, dodge: 0.50, range: 66, moves: [['throwHigh', 2, 46, 220], ['throwLow', 2, 46, 220], ['jumpkick', 2, 40, 90], ['kick', 2, 0, 34]] },
    },
    {
        id: 'kosac', name: 'Ivek Kosac', hp: 14, tempo: 0.95,
        place: 'hlebine', village: 'Hlebine', arms: 'oštrica od kose',
        look: { weapon: 'kosa' },
        taunt: 'Do podne pokosim jutro. Tebe prije doručka.',
        tip: 'Ivek skače s kosom ispred sebe. Kad sleti, udari ga letećim udarcem.',
        ai: { speed: 55, think: 220, aggr: 0.80, dodge: 0.45, range: 42, moves: [['wHigh', 3, 0, 50], ['wLow', 2, 0, 48], ['jumpslash', 1, 44, 90]] },
    },
    {
        id: 'slava', name: 'Kuharica Slava', she: true, hp: 14, tempo: 0.85,
        place: 'drnje', village: 'Drnje', arms: 'dva valjka za tijesto',
        look: { weapon: 'valjak' },
        taunt: 'Razvaljala sam ja i tvrđe tijesto od tebe.',
        tip: 'Slava je najbrža do sada. Ne mlati naslijepo: čekaj da promaši pa uzvrati.',
        ai: { speed: 70, think: 180, aggr: 0.85, dodge: 0.55, range: 30, moves: [['wHigh', 3, 0, 38], ['wLow', 2, 0, 36], ['kick', 2, 0, 34], ['highkick', 1, 0, 32]] },
    },
    {
        id: 'crni', name: 'Crni Dudek', hp: 16, tempo: 0.8,
        place: 'djurdjevac', village: 'Đurđevac, Stari grad', arms: 'sve što i ti znaš',
        look: {},
        taunt: 'Ja sam ti sjena, Dudek. Znam svaki tvoj potez.',
        tip: 'Crni Dudek zna sve tvoje udarce i izmiče im. Miješaj visoke, niske i leteće.',
        ai: { speed: 75, think: 160, aggr: 0.85, dodge: 0.65, range: 32, moves: [['punch', 2, 0, 30], ['kick', 2, 0, 36], ['highkick', 2, 0, 32], ['sweep', 2, 0, 34], ['lowpunch', 1, 0, 30], ['jumpkick', 2, 40, 90]] },
    },
];
