// Phaser bootstrap.

window.addEventListener('load', function () {
  window.game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 1024 * Brush.K,
    height: 768 * Brush.K,
    parent: 'game-container',
    backgroundColor: '#e8d7ae',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, MenuScene, MapScene, HudScene],
  });
});
