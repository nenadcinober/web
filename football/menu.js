'use strict';

const FONT = 'Arial, Helvetica, sans-serif';
const LEVEL_NAMES = ['LAGANO', 'NORMALNO', 'TEŠKO'];
const GOLD = '#ffe14d', PALE = '#9fc3ff';

const isTouch = scene => scene.sys.game.device.input.touch;

// the lettering used all over the game; it stays put when the camera moves
function hudText(scene, x, y, str, size, color = '#ffffff') {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: size, fontStyle: 'bold', color, stroke: '#101522', strokeThickness: 5, align: 'center',
  }).setOrigin(0.5).setScrollFactor(0).setDepth(5000);
}

// Pressed and let go on the same button: a finger that went down on the screen before this one
// must not choose anything here.
function hudButton(scene, x, y, str, size, action) {
  let down = false;
  return hudText(scene, x, y, str, size).setPadding(14, 8).setInteractive({ useHandCursor: true })
    .on('pointerdown', () => { down = true; })
    .on('pointerout', () => { down = false; })
    .on('pointerup', () => {
      if (down) action();
      down = false;
    });
}

function paintBackdrop(scene) {
  Sound.use(scene.sound);
  paintPitch(scene);
  scene.add.image(VIEW_W / 2, TEX_TOP, 'pitch').setOrigin(0.5, 0);
  scene.add.rectangle(VIEW_W / 2, VIEW_H / 2 + 60, 760, 520, 0x101522, 0.85).setStrokeStyle(4, 0xffffff, 0.9);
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
    hudText(this, VIEW_W / 2, 260, 'GRUNTOVEC\nINTERNATIONAL SOCCER', 46, GOLD);
    const online = room => this.scene.start('lobby', { room });
    new Choices(this, 350, 46, 27, [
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
    hudText(this, VIEW_W / 2, 678, isTouch(this) ? 'Dodirni izbor' : 'Strelice gore / dolje · Enter', 16);
  }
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
    this.press = i => entries[i][1](this.items[i]);
    this.items = entries.map(([label], i) => {
      const item = hudButton(scene, VIEW_W / 2, y + i * step, label, size, () => this.press(i)).setPadding(14, 0);
      const spare = Math.max(0, step - item.height) / 2;       // fill the step, but no finger hits two
      return item.setPadding(14, spare).on('pointerover', () => this.choose(i));
    });
    const move = by => this.choose((this.chosen + by + entries.length) % entries.length);
    onKeys(scene, ['UP', 'W'], () => move(-1));
    onKeys(scene, ['DOWN', 'S'], () => move(1));
    onKeys(scene, CONFIRM_KEYS, () => this.press(this.chosen));
    this.choose(0);
  }

  choose(i) {
    this.chosen = i;
    this.items.forEach((item, k) => item.setColor(k === i ? GOLD : '#ffffff'));
  }
}

// Leafing through the teams, to choose your own or whom to play a friendly against.
class TeamScene extends Phaser.Scene {
  constructor() { super('team'); }

  init({ opponent }) { this.opponent = opponent; }

  create() {
    paintBackdrop(this);
    const back = () => this.scene.start('menu');
    hudText(this, VIEW_W / 2, 214, this.opponent ? 'PROTIV KOGA?' : 'TVOJA MOMČAD', 24);
    this.nameText = hudText(this, VIEW_W / 2, 262, '', 44, GOLD);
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
    hudButton(this, 180, 262, '◀', 40, () => turn(-1));
    hudButton(this, VIEW_W - 180, 262, '▶', 40, () => turn(1));
    hudButton(this, VIEW_W / 2 + 130, 664, this.opponent ? 'IGRAJ' : 'ODABERI', 28, take).setColor(GOLD);
    hudButton(this, VIEW_W / 2 - 130, 664, 'NATRAG', 28, back);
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
    const team = TEAMS[this.shown], [outfit] = dressUp([team, team]);
    const cells = this.table = [];
    const put = o => cells.push(o) && o;
    this.nameText.setText(team.name);
    [outfit.keeper, ...outfit.field].forEach((look, i) => {
      const { key } = playerTexture(this, { look, face: Math.PI / 2 - 0.4 }, { name: 'run', phase: -1 });
      put(this.add.image(200 + i * 46, 480, key).setOrigin(0.5, FEET_Y / FRAME_H).setDepth(10));
    });
    put(hudText(this, 246, 520, `Snaga ${strength(team).toFixed(1)}`, 20));
    const columns = [['BRZ', 560], ['UDA', 640], ['DOD', 720], ['DUE', 800]];
    for (const [label, x] of columns) put(hudText(this, x, 322, label, 16, PALE));
    team.players.forEach((p, i) => {
      const y = 356 + i * 38;
      put(hudText(this, 370, y, p.name, 20)).setOrigin(0, 0.5);
      if (!i) put(hudText(this, 680, y, `vratar, obrane ${p.keep}`, 18));
      else MARKS.forEach((m, k) => put(hudText(this, columns[k][1], y, String(p[m]), 20, p[m] > 6 ? GOLD : '#ffffff')));
    });
  }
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
    paintBackdrop(this);
    const round = isOver(season) ? `PRVAK: ${TEAMS[champion(season)].name}` : kind === 'cup' ? ROUND_NAMES[season.round] : `${season.round + 1}. KOLO`;
    hudText(this, VIEW_W / 2, 214, CONTESTS[kind], 34, GOLD);
    hudText(this, VIEW_W / 2, 252, round, 22);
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
      entries.push([`IGRAJ PROTIV: ${TEAMS[foe].name}`, () => this.scene.start('match', { mode: 'cpu', teams: [season.you, foe], contest: kind })]);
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
    new Choices(this, 582, 42, 20, entries);
    onKeys(this, ['ESC'], back);
  }

  line(x, y, str, id, size = 17) {
    return hudText(this, x, y, str, size, id === Save[this.kind].you ? GOLD : '#ffffff');
  }

  showTable(season) {
    const columns = [[430, 'OD', r => r.played], [466, 'P', r => r.won], [502, 'N', r => r.drawn], [538, 'I', r => r.lost],
      [590, 'GOL', r => `${r.scored}:${r.against}`], [646, 'BOD', r => r.points]];
    for (const [x, label] of columns) hudText(this, x, 290, label, 14, PALE);
    table(season).forEach((row, i) => {
      const y = 316 + i * 29;
      this.line(170, y, `${i + 1}. ${TEAMS[row.id].name}`, row.id).setOrigin(0, 0.5);
      for (const [x, , value] of columns) this.line(x, y, String(value(row)), row.id);
    });
    const scorers = topScorers(season, 7);
    hudText(this, 780, 290, 'STRIJELCI', 14, PALE);
    scorers.forEach(({ id, name, goals }, i) => this.line(780, 316 + i * 29, `${name} ${goals}`, id));
  }

  showDraw(season) {
    season.rounds.forEach((matches, r) => {
      const x = 265 + r * 247, gap = [68, 136, 0][r];
      hudText(this, x, 290, ROUND_NAMES[r], 14, PALE);
      matches.forEach((m, i) => {
        const y = 438 + (i - (matches.length - 1) / 2) * gap, winner = m.score && winnerOf(m);
        m.teams.forEach((id, k) => {
          const goals = m.score ? `  ${m.score[k]}${m.pens ? ` (${m.pens[k]})` : ''}` : '';
          this.line(x, y - 12 + k * 24, TEAMS[id].name + goals, id).setAlpha(winner === null || winner === id ? 1 : 0.55);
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
    hudText(this, VIEW_W / 2, 250, this.room ? 'IGRA S PRIJATELJEM' : 'ONLINE UTAKMICA', 42, GOLD);
    const status = hudText(this, VIEW_W / 2, 350, '', 26);
    if (this.room) {
      showRoom(this.room);
      hudText(this, VIEW_W / 2, 440, 'Pošalji prijatelju ovaj link:', 20);
      hudText(this, VIEW_W / 2, 476, location.host + location.pathname + location.search, 20);
      const copy = hudButton(this, VIEW_W / 2, 530, 'KOPIRAJ LINK', 26, () => {
        navigator.clipboard.writeText(location.href).then(() => copy.setText('KOPIRANO'), () => copy.setText('KOPIRAJ GA IZ ADRESE'));
      }).setColor(GOLD);
    }
    const back = () => this.scene.start('menu');
    hudButton(this, VIEW_W / 2, 640, 'NATRAG', 26, back);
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
