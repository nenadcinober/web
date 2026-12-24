'use strict';

const LEVEL_NAMES = ['LAGANO', 'NORMALNO', 'TEŠKO'];

// The village ground behind every screen but the match: seen from the middle of the pitch, high
// enough for the roofs.
function paintBackdrop(scene, home = Save.team, away = home ? 0 : 1) {
  Sound.use(scene.sound);
  scene.cameras.main.setOrigin(0, 0).setZoom(RES).setScroll(PITCH_L / 2 - VIEW_W / 2, LAND_TOP);
  const ground = new Grounds.Ground(scene, [TEAMS[home], TEAMS[away]]);
  scene.update = time => ground.show(PITCH_L / 2, null, time / 1000, 1);
}

// The lettering has to be there before the first word is written.
class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  create() {
    const face = '40px "Titan One"', go = () => this.scene.start('menu');
    const fonts = document.fonts ? Promise.all(['AZaz09', 'ČĆŽŠĐčćžšđ'].map(text => document.fonts.load(face, text))) : Promise.resolve();
    Promise.race([fonts, new Promise(done => setTimeout(done, 2500))]).then(go, go);
  }
}

// A room code in the address means a friend sent the link. Follow it once: coming back to the
// menu must not join again.
let invitation = new URLSearchParams(location.search).get('room');
const showRoom = code => history.replaceState(null, '', location.pathname + (code ? '?room=' + encodeURIComponent(code) : ''));

class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }

  create() {
    Net.leave();
    if (invitation) {
      const room = invitation.slice(0, 20).replace(/[^\w-]/g, '');
      invitation = null;
      if (room) {
        this.scene.start('lobby', { room });
        return;
      }
    }
    showRoom(null);
    paintBackdrop(this);
    UI.title(this, 'GRUNTOVEC', 78, 0.66);
    UI.band(this, VIEW_W / 2, 168, 560, 72);
    hudText(this, VIEW_W / 2, 163, 'INTERNATIONAL SOCCER', 25);
    UI.board(this, VIEW_W / 2, 460, 500, 500);
    const [us, them] = [TEAMS[Save.team], TEAMS[Save.team ? 0 : 1]], striker = TEAM_SIZE - 1;
    UI.player(this, 'left man', us, striker, { x: 138, y: 662, k: 2.5, face: 0.75, pose: { name: 'kick', phase: 0.34 }, mood: 'joy' });
    UI.player(this, 'right man', them, striker, { x: 890, y: 662, k: 2.5, face: 0.9, opponent: us }).setFlipX(true);
    const online = room => this.scene.start('lobby', { room });
    new Choices(this, 278, 60, 25, [
      ['PRIJATELJSKA UTAKMICA', () => this.scene.start('team', { opponent: true })],
      ['LIGA PODRAVINE', () => this.scene.start('season', { kind: 'league' })],
      ['KUP PODRAVINE', () => this.scene.start('season', { kind: 'cup' })],
      ['ONLINE: BILO TKO', () => online(null)],
      ['ONLINE: S PRIJATELJEM', () => online(Math.random().toString(36).slice(2, 8))],
      [`MOMČAD: ${TEAMS[Save.team].name}`, () => this.scene.start('team', { opponent: false })],
      [levelLabel(), button => {
        Save.level = (Save.level + 1) % CPU_LEVELS.length;
        Save.write();
        button.setText(levelLabel());
      }],
    ]);
    hudText(this, VIEW_W / 2, 738, isTouch(this) ? 'Dodirni izbor' : 'Strelice gore / dolje · Enter', 16);
  }
}

// a word on a wooden sign; returns the word
function signButton(scene, x, y, str, size, action, color = CREAM, w = 210) {
  pressable(UI.sign(scene, x, y, w, 58, 5001), action);
  return hudText(scene, x, y - 1, str, size, color);
}

const levelLabel = () => `TEŽINA: ${LEVEL_NAMES[Save.level]}`;
const CONFIRM_KEYS = ['ENTER', 'SPACE', 'X', 'C'];

// held keys repeat, and one press must not choose on two screens
const onKeys = (scene, names, action) => {
  for (const name of names) scene.input.keyboard.on('keydown-' + name, e => { if (!e.repeat) action(); });
};

// a column of buttons, also worked with the arrows; an action is given its own button
class Choices {
  constructor(scene, y, step, size, entries) {
    this.bar = UI.choice(scene, VIEW_W / 2, y, 440, Math.min(52, step - 1), 5001);
    this.press = i => entries[i][1](this.items[i]);
    this.items = entries.map(([label], i) => {
      const item = pressable(inkText(scene, VIEW_W / 2, y + i * step, label, size), () => this.press(i)).setPadding(14, 0);
      const spare = Math.max(0, step - item.height) / 2;       // fill the step, but no finger hits two
      item.setPadding(14, spare);
      item.input.hitArea.setSize(item.width, item.height);
      return item.on('pointerover', () => this.choose(i));
    });
    const move = by => this.choose((this.chosen + by + entries.length) % entries.length);
    onKeys(scene, ['UP', 'W'], () => move(-1));
    onKeys(scene, ['DOWN', 'S'], () => move(1));
    onKeys(scene, CONFIRM_KEYS, () => this.press(this.chosen));
    this.choose(0);
  }

  choose(i) {
    this.chosen = i;
    this.items.forEach((item, k) => item.setColor(k === i ? CREAM : BROWN).setStroke(k === i ? Brush.INK : CREAM, k === i ? 5 : 0));
    this.bar.setY(this.items[i].y);
  }
}

// Leafing through the teams, to choose your own or whom to play a friendly against.
class TeamScene extends Phaser.Scene {
  constructor() { super('team'); }

  init({ opponent }) { this.opponent = opponent; }

  create() {
    paintBackdrop(this);
    const back = () => this.scene.start('menu');
    UI.band(this, VIEW_W / 2, 190, 520, 78);
    hudText(this, VIEW_W / 2, 184, this.opponent ? 'PROTIV KOGA?' : 'TVOJA MOMČAD', 29);
    UI.board(this, VIEW_W / 2, 486, 900, 520);
    this.nameText = inkText(this, VIEW_W / 2, 278, '', 42, RED);
    this.table = [];
    this.shown = this.opponent ? this.next(Save.team, 1) : Save.team;
    const turn = by => {
      this.shown = this.next(this.shown, by);
      this.show();
    };
    const take = () => {
      if (this.opponent) this.scene.start('match', { mode: 'cpu', teams: [Save.team, this.shown] });
      else {
        Save.team = this.shown;
        Save.write();
        back();
      }
    };
    for (const [x, by] of [[232, -1], [VIEW_W - 232, 1]]) {
      UI.button(this, 'arrow', x, 278, 58, '#d62a22').setDepth(5001);
      pressable(hudText(this, x, 277, by < 0 ? '‹' : '›', 42), () => turn(by)).setPadding(18, 0);
    }
    signButton(this, 390, 690, 'NATRAG', 24, back);
    signButton(this, 650, 690, this.opponent ? 'IGRAJ' : 'ODABERI', 24, take, GOLD);
    onKeys(this, ['LEFT', 'A'], () => turn(-1));
    onKeys(this, ['RIGHT', 'D'], () => turn(1));
    onKeys(this, CONFIRM_KEYS, take);
    onKeys(this, ['ESC'], back);
    this.show();
  }

  next(from, by) {
    const id = (from + by + TEAMS.length) % TEAMS.length;
    return this.opponent && id === Save.team ? this.next(id, by) : id;
  }

  show() {
    for (const o of this.table) o.destroy();
    const team = TEAMS[this.shown], cells = this.table = [];
    const put = o => cells.push(o) && o;
    this.nameText.setText(team.name);
    put(UI.crest(this, team.id, 146, 352, 1.15));
    put(UI.player(this, 'star man', team, TEAM_SIZE - 1, { x: 212, y: 622, k: 2.25 }));
    put(inkText(this, 212, 660, `Snaga ${strength(team).toFixed(1)}`, 22));
    const columns = [['BRZ', 620], ['UDA', 696], ['DOD', 772], ['DUE', 848]];
    for (const [label, x] of columns) put(inkText(this, x, 330, label, 16, RED));
    team.players.forEach((p, i) => {
      const y = 366 + i * 44;
      put(faceOf(this, `${team.id}-${i}`, 372, y + 2));
      put(inkText(this, 408, y, p.name, 21)).setOrigin(0, 0.5);
      if (!i) put(inkText(this, 734, y, `vratar, obrane ${p.keep}`, 19));
      else MARKS.forEach((m, k) => put(inkText(this, columns[k][1], y, String(p[m]), 22, p[m] > 6 ? RED : BROWN)));
    });
  }
}

// the head of a player, looking at the viewer
function faceOf(scene, man, x, y) {
  const key = `face ${man}`;
  if (!scene.textures.exists(key)) {
    Brush.image(scene, key, HEAD_W, HEAD_H, g => { g.translate(HEAD_W / 2, CHIN_Y); People.head(g, Math.PI / 2 - 0.3, manOf(man), 'calm'); });
  }
  return UI.pic(scene, key, x, y, 5001).setOrigin(0.5, CHIN_Y / HEAD_H);
}

const CONTESTS = { league: 'LIGA PODRAVINE', cup: 'KUP PODRAVINE' };

// The table or the draw, and the way to the next match.
class SeasonScene extends Phaser.Scene {
  constructor() { super('season'); }

  init({ kind }) { this.kind = kind; }

  create() {
    const { kind } = this;
    if (!Save[kind]) {
      Save[kind] = newSeason(kind, Save.team);
      Save.write();
    }
    const season = Save[kind], next = yourMatch(season);
    paintBackdrop(this, ...(next ? next.teams : [season.you]));
    const round = isOver(season) ? `PRVAK: ${TEAMS[champion(season)].name}` : kind === 'cup' ? ROUND_NAMES[season.round] : `${season.round + 1}. KOLO`;
    UI.band(this, VIEW_W / 2, 186, 560, 82);
    hudText(this, VIEW_W / 2, 180, CONTESTS[kind], 32);
    UI.board(this, VIEW_W / 2, 486, 900, 520);
    inkText(this, VIEW_W / 2, 262, round, 24, RED);
    if (kind === 'league') this.showTable(season);
    else this.showDraw(season);

    const back = () => this.scene.start('menu'), afresh = () => {
      Save[kind] = null;
      Save.write();
      this.scene.restart({ kind });
    };
    const entries = [];
    if (next) {
      const foe = next.teams.find(id => id !== season.you);
      entries.push([`IGRAJ PROTIV: ${TEAMS[foe].name}`, () => this.scene.start('match', { mode: 'cpu', teams: [season.you, foe], contest: kind, ground: next.teams[0] })]);
    } else entries.push([kind === 'league' ? 'NOVA LIGA' : 'NOVI KUP', afresh]);
    entries.push(['NATRAG', back]);
    if (next) {
      let sure = false;
      entries.push(['POČNI ISPOČETKA', button => {
        if (sure) afresh();
        sure = true;
        button.setText('SIGURNO? SVE SE BRIŠE');
      }]);
    }
    new Choices(this, 600, 44, 20, entries);
    onKeys(this, ['ESC'], back);
  }

  line(x, y, str, id, size = 18) {
    return inkText(this, x, y, str, size, id === Save[this.kind].you ? RED : BROWN);
  }

  showTable(season) {
    const columns = [[404, 'OD', r => r.played], [444, 'P', r => r.won], [484, 'N', r => r.drawn], [524, 'I', r => r.lost],
      [580, 'GOL', r => `${r.scored}:${r.against}`], [646, 'BOD', r => r.points]];
    for (const [x, label] of columns) inkText(this, x, 298, label, 15, RED);
    table(season).forEach((row, i) => {
      const y = 326 + i * 32;
      this.line(108, y, `${i + 1}.`, row.id).setOrigin(0, 0.5);
      UI.crest(this, row.id, 152, y, 0.4);
      this.line(178, y, TEAMS[row.id].name, row.id).setOrigin(0, 0.5);
      for (const [x, , value] of columns) this.line(x, y, String(value(row)), row.id);
    });
    const scorers = topScorers(season, 7);
    inkText(this, 810, 298, 'STRIJELCI', 15, RED);
    scorers.forEach(({ id, name, goals }, i) => this.line(810, 326 + i * 32, `${name} ${goals}`, id));
  }

  showDraw(season) {
    season.rounds.forEach((matches, r) => {
      const x = 235 + r * 277, gap = [66, 132, 0][r];
      inkText(this, x, 298, ROUND_NAMES[r], 16, RED);
      matches.forEach((m, i) => {
        const y = 442 + (i - (matches.length - 1) / 2) * gap, winner = m.score && winnerOf(m);
        m.teams.forEach((id, k) => {
          const goals = m.score ? `  ${m.score[k]}${m.pens ? ` (${m.pens[k]})` : ''}` : '';
          const alpha = winner === null || winner === id ? 1 : 0.5, at = y - 14 + k * 28;
          UI.crest(this, id, x - 106, at, 0.36).setAlpha(alpha);
          this.line(x - 86, at, TEAMS[id].name + goals, id).setOrigin(0, 0.5).setAlpha(alpha);
        });
      });
    });
  }
}

class LobbyScene extends Phaser.Scene {
  constructor() { super('lobby'); }

  init({ room }) { this.room = room; }

  create() {
    paintBackdrop(this);
    UI.band(this, VIEW_W / 2, 196, 620, 84);
    hudText(this, VIEW_W / 2, 190, this.room ? 'IGRA S PRIJATELJEM' : 'ONLINE UTAKMICA', 32);
    UI.board(this, VIEW_W / 2, 480, 760, 460);
    UI.crest(this, Save.team, VIEW_W / 2, 318, 1.2);
    const status = inkText(this, VIEW_W / 2, 400, '', 25, RED);
    if (this.room) {
      showRoom(this.room);
      inkText(this, VIEW_W / 2, 460, 'Pošalji prijatelju ovaj link:', 20);
      inkText(this, VIEW_W / 2, 494, location.host + location.pathname + location.search, 20);
      const copy = signButton(this, VIEW_W / 2, 556, 'KOPIRAJ LINK', 22, () => {
        navigator.clipboard.writeText(location.href).then(() => copy.setText('KOPIRANO'), () => copy.setText('KOPIRAJ GA IZ ADRESE'));
      }, GOLD, 420);
    }
    const back = () => this.scene.start('menu');
    signButton(this, VIEW_W / 2, 640, 'NATRAG', 24, back);
    this.input.keyboard.on('keydown-ESC', back);
    Net.on = {
      status: text => status.setText(text),
      fail: text => status.setText(text),
      ready: ({ role, team }) => {
        const theirs = isTeam(team) ? team : 0;
        this.scene.start('match', { mode: role, teams: role === 'host' ? [Save.team, theirs] : [theirs, Save.team] });
      },
    };
    this.events.once('shutdown', () => { Net.on = {}; });
    Net.start(this.room, Save.team);
  }
}
