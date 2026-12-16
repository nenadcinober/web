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
  scene.add.image(VIEW_W / 2, 0, 'pitch').setOrigin(0.5, 0);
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
    const level = () => this.registry.get('level') ?? 1;
    const levelLabel = () => `TEŽINA: ${LEVEL_NAMES[level()]}`;
    const items = [
      ['PROTIV RAČUNALA', () => this.scene.start('match', { mode: 'cpu' })],
      [levelLabel(), () => {
        this.registry.set('level', (level() + 1) % CPU_LEVELS.length);
        this.items[1].setText(levelLabel());
      }],
      ['ONLINE: BILO TKO', () => this.scene.start('lobby', { room: null })],
      ['ONLINE: S PRIJATELJEM', () => this.scene.start('lobby', { room: Math.random().toString(36).slice(2, 8) })],
    ];
    this.items = items.map(([label, action], i) => hudButton(this, VIEW_W / 2, 385 + i * 62, label, 30, action).on('pointerover', () => this.choose(i)));
    hudText(this, VIEW_W / 2, 658, isTouch(this) ? 'Dodirni izbor' : 'Strelice gore / dolje · Enter', 18);
    this.choose(0);
    const keys = this.input.keyboard;
    for (const [key, by] of [['UP', -1], ['W', -1], ['DOWN', 1], ['S', 1]]) {
      keys.on('keydown-' + key, () => this.choose((this.chosen + by + items.length) % items.length));
    }
    for (const key of ['ENTER', 'SPACE', 'X', 'C']) keys.on('keydown-' + key, e => { if (!e.repeat) items[this.chosen][1](); });
  }

  choose(i) {
    this.chosen = i;
    this.items.forEach((item, k) => item.setColor(k === i ? GOLD : '#ffffff'));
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
      ready: role => this.scene.start('match', { mode: role }),
    };
    this.events.once('shutdown', () => { Net.on = {}; });
    Net.start(this.room);
  }
}
