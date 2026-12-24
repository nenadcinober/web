'use strict';
// Dudek and the six fighters of the Podravina league, with their moves and everything they say.
//
// A move's windup ends in the strike; `tell` is the flashing, blinking last part of the windup that
// warns the player. `strike` is how long the punch takes to land. `block`/`dodge` say whether
// holding guard or stepping aside avoids it, and a dodged move leaves the fighter `open` for that
// many ms. `star: true` means the first counter-punch into that opening earns a star, and
// `interrupt: true` means a punch to the head during the tell stops the move and earns one too.
// `mash` is how many more taps Dudek needs to get up against him, `helmet` makes punches to the head
// bounce while he's on guard, and `finale` is the big ending for beating him.

// How each of them looks: chest `width` and head size, the rest are colours and pieces of costume.
const LOOKS = {
    dudek: { width: 146, headR: 44, skin: '#f6bd90', hair: '#4e3524', beard: '#5a3a22', hat: '#2a2430', band: '#d62a22', shirt: 'singlet', cloth: '#2b3a72', trim: '#f6c42c', trunks: '#e02a26', checks: '#fffaf0', belt: '#fffaf0', gloves: '#2f9e48', cuff: '#fffaf0', gloveMark: '#ee3a34', shoes: '#a8261e' },
    jozek: { width: 132, headR: 45, waist: 0.88, jaw: 'thin', skin: '#fad0ae', hair: '#dc9c44', brow: '#b07428', browW: 4, eyes: '#3a7ac0', hat: '#9c1f3a', shirt: 'smock', cloth: '#a8d4f4', trunks: '#3a68cc', stripe: '#fffaf0', belt: '#fffaf0', trim: '#e63a30', gloves: '#dc3028', cuff: '#fffaf0', shoes: '#7a4a28', arm: 0.92 },
    ferenc: { width: 152, headR: 45, waist: 0.9, jaw: 'square', skin: '#eeb083', hair: '#33201a', beard: '#33201a', browW: 6.5, nose: 1.45, noseCol: '#e8785e', hat: '#2f5a34', chestHair: true, hairy: true, trunks: '#cc1a2c', stripe: '#2a8a3e', belt: '#2a8a3e', trim: '#fff6e0', gloves: '#8a1c20', cuff: '#ffe9b8', shoes: '#3a2c30' },
    stef: { width: 196, headR: 47, jaw: 'fat', skin: '#f6b892', hair: '#33262a', beard: '#33262a', browW: 6, nose: 1.25, belly: true, hat: '#fff6e0', trunks: '#f4bc22', stripe: '#cc2822', belt: '#cc2822', gloves: '#9a5a26', cuff: '#fff0cc', shoes: '#4a3030', arm: 1.16, mouthY: 4 },
    duka: { width: 172, headR: 45, waist: 0.88, jaw: 'square', skin: '#e2a076', hair: '#5a3a24', browW: 6, nose: 1.15, stubble: 'rgba(60,40,50,0.34)', hat: '#ffbe1e', shirt: 'braces', trunks: '#2c5a9c', stripe: '#ffd23a', belt: '#5a606c', trim: '#ffd23a', gloves: '#e87a1e', cuff: '#d8dce4', shoes: '#3a3a44', arm: 1.12, gold: true },
    lojz: { width: 160, headR: 44, waist: 0.8, jaw: 'square', skin: '#dc9c66', hair: '#201c2c', browW: 5, abs: true, smirk: true, stubble: 'rgba(40,26,40,0.24)', hat: '#f4bc22', trunks: '#2050b4', stripe: '#f4bc22', belt: '#f4bc22', champ: true, gloves: '#2c2836', cuff: '#f4bc22', gloveMark: '#ffd84a', shoes: '#f0ece4', arm: 1.06, gold: true },
    crni: { width: 154, headR: 45, waist: 0.84, skin: '#a994b4', cheek: 'rgba(150,40,110,0.55)', hair: '#17121e', beard: '#17121e', hat: '#1c1622', band: '#a8141c', ghost: true, shirt: 'singlet', cloth: '#1e1826', trim: '#d62a22', trunks: '#8a1018', checks: '#17101a', belt: '#17101a', gloves: '#6a1424', cuff: '#2a2030', gloveMark: '#ff5a2a', shoes: '#1e1620', arm: 1.04 },
};
for (const id in LOOKS) LOOKS[id].id = id;

const DIDA = 'Dida Imbro';

const OPPONENTS = [
    {
        id: 'jozek', mash: 0, name: 'Jožek Kistić', nick: 'Staklena Brada', from: 'Hlebine', record: '1 – 38', job: 'naivni slikar',
        hp: 100, hearts: 22, faceMult: 1.5, bodyMult: 1.3, guard: 'alt', guardSwitch: [1600, 2600], comboLimit: 4, counter: 0, adapt: 0.15,
        idle: [1500, 2500], getUp: [6, 10], getUpHp: [0.6, 0.4],
        moves: [
            { kind: 'hook', side: 'rand', windup: 1100, tell: 380, strike: 150, dmg: 11, open: 1300, star: true, w: 3, interrupt: true },
            { kind: 'jab', side: 'rand', windup: 800, tell: 320, strike: 120, dmg: 6, open: 800, w: 2 },
            { kind: 'taunt', dur: 1900, w: 1.2, say: 'Joj, kak sam lep!' },
        ],
        intro: 'Bum te naslikal na staklu! ... Samo me nemoj v bradu, molim te lepo.',
        quips: ['Moja brada! Kak je čaša pukla!', 'Mama mi je rekla da budem slikar, a ne boksač...', 'Generalić bi me sad naslikal kak padam.'],
        tips: [
            'Dečec, Jožek ima bradu od stakla! Kad zamahne i trepne, makni se v stran (← →) pa ga lupi po glavi (↑ + Z/X).',
            'Kad se Jožek hvali i maše rukama, lupi ga — dobiš zvijezdu! Zvijezdu potrošiš s ENTER ili SPACE.',
        ],
        win: 'Jožek je pukel kak staklenka od kiselih krastavaca!',
        lose: 'Naslikal te je... na podu ringa.',
    },
    {
        id: 'ferenc', mash: 2, name: 'Bači Ferenc', nick: 'Paprika', from: 'Legrad', record: '14 – 9', job: 'ribič s Drave i Mure',
        hp: 150, hearts: 18, faceMult: 1.0, bodyMult: 1.2, guard: 'high', guardSwitch: [2200, 3600], comboLimit: 3, counter: 0.25, adapt: 0.5,
        idle: [1100, 2000], getUp: [4, 8, 10], getUpHp: [0.7, 0.45, 0.3],
        moves: [
            { kind: 'jab', side: 'rand', windup: 620, tell: 300, strike: 110, dmg: 7, open: 650, chain: 1, w: 3 },
            { kind: 'hook', side: 'rand', windup: 880, tell: 380, strike: 140, dmg: 12, open: 1000, star: true, w: 2.5 },
            { kind: 'upper', side: 'rand', windup: 1400, tell: 420, strike: 150, dmg: 22, block: false, open: 1500, star: true, w: 1.3, flash: 0xff2a10, say: 'Paprikaš!' },
            { kind: 'taunt', dur: 1500, w: 0.8, say: 'Ej, ej, ej... gyere!' },
        ],
        intro: 'Bači Ferenc iz Legrada! Tri sela sam izmlatil prek Drave, a ti si mi samo četrto.',
        quips: ['Kaj?! Nitko ne lupa Ferenca po brkima!', 'Moj šaran je jači od tebe!', 'Paprika ide v oči, dečec!'],
        tips: [
            'Ferenc drži gard visoko — šibni ga v trbuh (Z/X bez ↑). Kad pocrveni kak paprika, ide aperkat: samo se makni, blokirati ne moreš!',
            'Kratke ti daje dvaput zaredom. Drži gard (↓) pa onda ti njega. Kad mu se dupli zamah izjalovi, ima rupu kak Drava.',
        ],
        win: 'Ferenc je pal kak šaran na pesek. Brki su mu ostali cijeli.',
        lose: 'Paprikaš je bil preljut.',
    },
    {
        id: 'stef', mash: 4, name: 'Štef Picokar', nick: 'Pijetao iz Topa', from: 'Đurđevac', record: '22 – 4', job: 'gazda s pet krav',
        hp: 170, hearts: 16, faceMult: 1.0, bodyMult: 0.15, dizzyBodyMult: 3.0, guard: 'high', guardSwitch: null, comboLimit: 3, counter: 0.3, adapt: 0,
        idle: [1200, 2100], getUp: [5, 9, 10], getUpHp: [0.6, 0.4, 0.3],
        moves: [
            { kind: 'bump', windup: 1000, tell: 380, strike: 160, dmg: 18, block: false, open: 900, w: 2, say: 'Trbuuuh!' },
            { kind: 'slam', windup: 1200, tell: 520, strike: 150, dmg: 20, dodge: false, open: 1000, openOnBlock: true, star: true, w: 2 },
            { kind: 'hook', side: 'rand', windup: 820, tell: 360, strike: 140, dmg: 12, open: 800, w: 2 },
            { kind: 'crow', dur: 1500, w: 1.6, say: 'KUKURIKUUU!' },
        ],
        intro: 'Kukuriku! Mi Picokari smo Turke otjerali s pijetlom iz topa. Kaj buš ti meni?',
        quips: ['Moj trbuh je jači od đurđevečkih zidina!', 'Kukuri... joj.', 'Još jemput i budem te pojel s mlincima!'],
        tips: [
            'Na trbuh ga ne buš zabil, to ti je bačva od špeka! Kad zakukuriče i otvori kljun — lupi ga v glavu (↑ + Z/X)!',
            'Kad se zavrti od udarca, mlati ga po trbuhu kolko stigneš. Kad digne obje ruke nad glavu, drži gard (↓) — tog se ne moreš makniti.',
        ],
        win: 'Štef je pal kak vreća krumpira. Picok je zašutil.',
        lose: 'Pregazil te je kak traktor na oranicu.',
    },
    {
        id: 'duka', mash: 5, name: 'Đuka Plinar', nick: 'Bušotina', from: 'Molve', record: '29 – 2', job: 'majstor na plinskoj bušotini',
        hp: 180, hearts: 15, faceMult: 1.1, bodyMult: 1.0, helmet: true, guard: 'alt', guardSwitch: [1300, 2200], comboLimit: 3, counter: 0.35, adapt: 0.25,
        idle: [950, 1750], getUp: [4, 7, 10], getUpHp: [0.65, 0.45, 0.3],
        moves: [
            { kind: 'jab', side: 'rand', windup: 520, tell: 260, strike: 100, dmg: 7, open: 550, chain: 1, w: 2.5 },
            { kind: 'hook', side: 'rand', windup: 760, tell: 340, strike: 130, dmg: 13, open: 900, star: true, w: 2 },
            { kind: 'drill', side: 'rand', windup: 1000, tell: 420, strike: 110, dmg: 8, dodge: false, chain: 3, open: 1400, openOnBlock: true, star: true, w: 1.8, say: 'Bušim!' },
            { kind: 'gas', windup: 1300, tell: 420, strike: 160, dmg: 22, block: false, open: 1500, star: true, flash: 0xff8a1e, w: 1.5, say: 'Ide plin!' },
            { kind: 'taunt', dur: 1300, w: 0.7, say: 'Šljem je zakon!' },
        ],
        intro: 'Probušil sam tri kilometra zemlje pod Molvama. Tebe bum probušil prije marende.',
        quips: ['Pazi na ventil, dečec!', 'Šljem mi je zazvonil kak crkva v Molvama...', 'Neko mi je pritisek spustil!'],
        tips: [
            'Po šljemu ga ne lupaj, samo zvoni! Mlati ga v trbuh dok drži gard gore. Kad mu šljem opadne na oči, onda v glavu!',
            'Kad buši, drži gard (↓) dok ne stane, bu ih štiri zaredom. A kad pocrveni i zine — makni se, to je plin!',
        ],
        win: 'Đuki je pukel ventil. Bušotina je zatvorena!',
        lose: 'Zabušil te je v pod kak cijev.',
    },
    {
        id: 'lojz', mash: 6, name: 'Lojz Vegeta', nick: 'Kralj Podravine', from: 'Koprivnica', record: '41 – 0', job: 'prvak lige i začinski majstor',
        hp: 190, hearts: 14, faceMult: 0.9, bodyMult: 0.9, guard: 'alt', guardSwitch: [700, 1300], comboLimit: 2, counter: 0.45, adapt: 0.6,
        idle: [700, 1350], getUp: [3, 6, 10], getUpHp: [0.7, 0.5, 0.3],
        moves: [
            { kind: 'jab', side: 'rand', windup: 420, tell: 220, strike: 90, dmg: 7, open: 450, chain: 2, w: 3 },
            { kind: 'hook', side: 'rand', windup: 640, tell: 300, strike: 120, dmg: 14, open: 800, star: true, interrupt: true, w: 2.5 },
            { kind: 'upper', side: 'rand', windup: 780, tell: 330, strike: 120, dmg: 24, block: false, open: 1100, star: true, flash: 0xffd020, w: 1.5 },
            { kind: 'cloud', side: 'R', windup: 700, tell: 350, strike: 140, dur: 2600, w: 0.8, say: 'Malo začina!' },
            { kind: 'feint', side: 'rand', windup: 520, tell: 260, w: 1 },
            { kind: 'taunt', dur: 1200, w: 0.5, say: 'Kaj, bojiš se?' },
        ],
        intro: 'Ja sam Lojz Vegeta, kralj Podravine. Bez mene je ovaj ring — bljutav.',
        quips: ['Ti si ko juha bez začina.', 'Ni jedan Gruntovčan me još ni dotaknul!', 'Malo soli, malo papra... i gotov si!'],
        tips: [
            'Lojz je brz kak lasica. Kad trepne, imaš pol sekunde. Kad zamahne kukom, lupi ga v glavu prije nego udari — to je zvijezda!',
            'Kad baci oblak začina, ništ ne vidiš — drži gard (↓) dok se ne razide. I pazi, zna i lažno zamahnuti!',
        ],
        finale: { head: 'PRVAK PODRAVINE!', story: 'Cijeli Gruntovec slavi v vatrogasnom domu! Samo... kam je nestal pojas? V kutu se netko tiho smeje.' },
        win: 'Kralj je pal! Pojas prvaka ide v Gruntovec!',
        lose: 'Lojz te je posolil i popapril.',
    },
    {
        id: 'crni', mash: 9, name: 'Crni Dudek', nick: 'Zli Dvojnik', from: 'Repaš', record: '66 – 0', job: 'kradljivac pojasa',
        hp: 205, hearts: 14, faceMult: 0.9, bodyMult: 0.9, guard: 'alt', guardSwitch: [650, 1200], comboLimit: 2, counter: 0.5, adapt: 0.6,
        idle: [650, 1250], getUp: [3, 5, 8, 10], getUpHp: [0.7, 0.5, 0.35, 0.3],
        moves: [
            { kind: 'jab', side: 'rand', windup: 420, tell: 220, strike: 90, dmg: 7, open: 450, chain: 1, w: 2.5 },
            { kind: 'hook', side: 'rand', windup: 620, tell: 300, strike: 120, dmg: 14, open: 800, star: true, interrupt: true, w: 2.2 },
            { kind: 'vanish', side: 'rand', windup: 1250, tell: 360, strike: 130, dmg: 17, open: 1100, star: true, w: 1.8, say: 'Bu!' },
            { kind: 'bump', windup: 880, tell: 360, strike: 150, dmg: 19, block: false, open: 950, star: true, w: 1.4, say: 'Na roge!' },
            { kind: 'upper', side: 'rand', windup: 780, tell: 330, strike: 120, dmg: 25, block: false, open: 1100, star: true, flash: 0xb84aff, w: 1.3 },
            { kind: 'feint', side: 'rand', windup: 520, tell: 260, w: 0.9 },
            { kind: 'taunt', dur: 1200, w: 0.5, say: 'Ja sam bolji Dudek!' },
        ],
        intro: 'Dok si ti slavil, ja sam ti ukral pojas. Dojdi po njega, Dudek... ako se sam sebe ne bojiš.',
        quips: ['Znam sve kaj i ti znaš!', 'Senu ne moreš zbiti na pod!', 'Hehehe... to je mene samo poškakljalo.'],
        tips: [
            'To si ti, samo hudi! Kad nestane v dimu, gledi oči: na koju stran zasvetiju, s te strane bu udaril. Makni se ili drži gard!',
            'Kad spusti roge ili poplavi, gard ti ništ ne vredi — samo izmicanje! A kuku mu prekini s udarcem v glavu.',
        ],
        finale: { head: 'POJAS JE DOMA!', story: 'Senka se vrnula v Repaš, a Regica je pojas obesila nad špargetom. Gruntovec slavi do zore!' },
        win: 'Crni Dudek je nestal v dimu, a pojas je ostal v ringu!',
        lose: 'Senka te je progutala. Dida te je našel pod klupom.',
    },
];
