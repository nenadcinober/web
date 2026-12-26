// Waits for the lettering, which has to be there before the first text is drawn.
var BootScene = new Phaser.Class({
  Extends: Phaser.Scene,
  initialize: function BootScene() { Phaser.Scene.call(this, { key: 'Boot' }); },
  create: function () {
    var self = this, gone = false;
    function go() { if (gone) return; gone = true; self.scene.start('Menu'); }
    // A soft round glow for sparks and smoke, and the shadow of a cloud.
    Brush.sprite(this, 'puff', 24, 24, function (x) { Brush.solid(x, Brush.ovalPath(12, 12, 9, 7.6), '#f4eef0', 1, 2); });
    Brush.sprite(this, 'cloudshade', 300, 150, function (x) { [[90, 80, 70], [160, 66, 64], [215, 86, 60], [150, 98, 50]].forEach(function (c) { Brush.glow(x, c[0], c[1], c[2], 'rgba(30,30,70,0.5)', 'rgba(30,30,70,0)'); }); }, 0.5);
    Brush.sprite(this, 'burst', 64, 64, function (x) {
      Brush.paint(x, Brush.starPath(32, 32, 28, 11, 0.56), '#ff8a2c', 2); Brush.paint(x, Brush.starPath(32, 32, 19, 9, 0.5, 0.2), '#ffe26a', 1.2); Brush.paint(x, Brush.starPath(32, 32, 9, 7, 0.5), '#fffbe8', 0);
    });
    Brush.sprite(this, 'stork', 40, 26, function (x) {
      var B = Brush; B.limb(x, [[12, 15], [3, 17]], [1.4, 1.2], '#ee4a26', 0.7); B.solid(x, B.P('M9 14Q16 9 26 13Q18 19 9 14Z'), '#fffaf0', 1, 1.2); B.limb(x, [[25, 13], [32, 11]], [3, 2.4], '#fffaf0', 0.8); B.solid(x, B.P('M32 9.6L39 11.6L32 12.6Z'), '#f0502a', 0.8, 0.5);
      B.solid(x, B.P('M21 13Q17 5 9 1Q10 8 14 13Z'), '#fffaf0', 1, 1); B.solid(x, B.P('M12 4.4L9 1Q9 5 11 9Z'), '#2a2430', 0.6, 0.4);
    });
    if (document.fonts && document.fonts.load) Promise.all(['700 16px Nunito', '800 16px Nunito', '400 16px "Titan One"'].map(function (f) { return document.fonts.load(f, 'aAčćđšž'); })).then(go, go);
    else go();
    setTimeout(go, 3000);
  },
});
