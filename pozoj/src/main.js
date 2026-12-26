// Boot: waits for the lettering, paints what every page needs, then opens the title page.
class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
        const go = () => { World.build(); Art.generate(this); UI = new GameUI(); document.getElementById('loading').remove(); UI.title(); this.scene.stop(); };
        const fonts = Promise.all([document.fonts.load(`40px ${FONT}`, 'POZOJ'), document.fonts.load(`700 20px ${TEXT_FONT}`, 'čćžšđ')]);
        Promise.race([fonts, new Promise(r => setTimeout(r, 2500))]).then(go, go);
    }
}
const game = window.game = new Phaser.Game({
    type: Phaser.AUTO, width: W * K, height: H * K, parent: 'game-container', backgroundColor: '#2a1a14',
    physics: { default: 'arcade', arcade: { debug: false } }, input: { windowEvents: false },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [BootScene, GameScene],
});
