'use strict';

// The teams of Podravina. Marks go from 1 to 9 and 5 is average: pace, shot, pass and duel for
// the men on the pitch, one mark for the keeper's hands. In order: keeper, two backs, three
// midfielders from the far side to the near one, striker.

const MARKS = ['pace', 'shot', 'pass', 'duel'];
const AVERAGE = { pace: 5, shot: 5, pass: 5, duel: 5, keep: 5 };

// shirt, shorts, socks, trim
const TEAMS = [
  ['GRUNTOVEC', [0xd8262c, 0xffffff, 0xd8262c, 0xffffff], 'Pišpek 6, Besni 4357, Štefek 4456, Presvetli 7565, Cinober 5677, Martin 5556, Dudek 6745'],
  ['HLEBINE', [0x2a5fd0, 0x16306e, 0xffffff, 0xffffff], 'Generalić 5, Krsto 5346, Ivek 4356, Franjo 6564, Mirko 5576, Štef 6555, Jožek 5654'],
  ['KOPRIVNICA', [0xf4f4f4, 0x2a5fd0, 0xf4f4f4, 0x2a5fd0], 'Vegeta 7, Lojz 6468, Zlatko 6457, Robi 7676, Igor 6787, Dario 7666, Kruno 7855'],
  ['ĐURĐEVAC', [0xf2c230, 0x23232b, 0xf2c230, 0x23232b], 'Picok 7, Tuna 5358, Blaž 5347, Pero 7555, Legenda 6676, Mato 6565, Ulama 6756'],
  ['LEGRAD', [0x1f8f4a, 0xffffff, 0x1f8f4a, 0xffffff], 'Ferenc 6, Pišta 4348, Imbra 4347, Laci 5565, Bači 5666, Šandor 6455, Drava 5745'],
  ['VIRJE', [0x7a1f3d, 0x7a1f3d, 0xbfd4ee, 0xbfd4ee], 'Miškina 5, Đuka 5357, Ladislav 4356, Vinko 8454, Petar 5566, Marko 7554, Valent 7645'],
  ['MOLVE', [0xf08a24, 0x23232b, 0xf08a24, 0x23232b], 'Plin 4, Bara 4348, Jura 5347, Stanko 5655, Tomo 5465, Joža 6555, Naftaš 4846'],
  ['DRNJE', [0x23232b, 0x23232b, 0xffffff, 0xffffff], 'Šoder 6, Čamac 4346, Vrba 4355, Slavek 6454, Brod 4465, Skela 6545, Som 5635'],
].map(([name, kit, squad], id) => ({
  id, name, kit,
  players: squad.split(', ').map((entry, role) => {
    const [who, marks] = entry.split(' ');
    const stats = { ...AVERAGE };
    if (role) MARKS.forEach((m, i) => { stats[m] = Number(marks[i]); });
    else stats.keep = Number(marks);
    return { name: who, ...stats };
  }),
}));

const isTeam = id => Number.isInteger(id) && id in TEAMS;

const mean = list => list.reduce((sum, v) => sum + v, 0) / list.length;

// one number for a whole team; the keeper counts as two
function strength({ players: [keeper, ...field] }) {
  return mean([keeper.keep, keeper.keep, ...field.map(p => mean(MARKS.map(m => p[m])))]);
}
