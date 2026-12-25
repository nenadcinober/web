// The pictures the scenes ask for by name. Whatever is small and always there is painted at the
// start, the rest when it is first needed. What the painters are is in brushes.js.
const Art = {
    init(scene) {
        const { sprite, oval, glow } = Brush;
        Builds.init(scene);
        for (const k of ['att', 'def', 'pow', 'know']) Icons.quality(scene, k);
        sprite(scene, 'dot', 16, 16, x => oval(x, 8, 8, 4, 4, '#ffffff', 1.5));
        sprite(scene, 'spark', 32, 32, x => glow(x, 16, 16, 16, '#ffffff'));
    },
    creature: (scene, cid) => Faces.creature(scene, cid),
    hero: (scene, color, pose) => Faces.mounted(scene, color, pose),
    portrait(scene, h) { const k = 'pt_' + h.portrait; return scene.textures.exists(k) ? k : Brush.sprite(scene, k, 58, 64, (x, w, hh) => Faces.portrait(x, h.portrait, h.cls, w, hh), 2.4, true); },
    portraitTpl(scene, id) { return Art.portrait(scene, G.heroTpl[id]); },
    spell: Icons.spell, artifact: Icons.artifact, skill: Icons.skill,
};
