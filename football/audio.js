'use strict';

// Small synthesized sound effects, played through Phaser's own audio context: Phaser unlocks it
// on the first key or touch. Without Web Audio there is no context and the game stays silent.
const Sound = {
  ctx: null,
  out: null,

  use(manager) {
    this.ctx = manager.context;
    this.out = manager.destination;
  },

  tone(type, from, to, secs, vol, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + secs);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + secs);
  },

  // blasts: how long each one lasts
  whistle(...blasts) {
    let at = 0;
    for (const secs of blasts) {
      this.tone('square', 2300, 2180, secs, 0.05, at);
      at += secs + 0.07;
    }
  },

  cheer(secs) {
    const c = this.ctx, t = c.currentTime;
    const buf = c.createBuffer(1, c.sampleRate * secs, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf;
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 0.7;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    src.connect(f).connect(g).connect(this.out);
    src.start(t);
  },

  play(e) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    switch (e.type) {
      case 'touch': this.tone('sine', 170, 90, 0.05, 0.08); break;
      case 'kick': this.tone('triangle', 220, 55, 0.13, 0.25 + 0.35 * e.power); break;
      case 'tackle': this.tone('triangle', 140, 60, 0.1, 0.25); break;
      case 'save': this.tone('sine', 260, 90, 0.12, 0.35); break;
      case 'bounce': this.tone('sine', 130, 70, 0.08, 0.2 * e.power); break;
      case 'post': this.tone('square', 900, 620, 0.22, 0.12); break;
      case 'out': this.whistle(e.kind === 'freekick' || e.kind === 'penalty' ? 0.5 : 0.18); break;
      case 'half': case 'shootout': this.whistle(0.25, 0.7); break;
      case 'full':
        this.whistle(0.25, 0.25, 0.9);
        this.cheer(3);
        break;
      case 'penalty': if (e.scored) this.cheer(1.6); break;
      case 'goal':
        this.whistle(0.15, 0.45);
        this.cheer(4.4);
        // a fanfare from the stand
        [[392, 0.14], [523, 0.14], [659, 0.14], [784, 0.3], [659, 0.14], [784, 0.6]].reduce((at, [hz, secs]) => {
          this.tone('sawtooth', hz, hz * 0.995, secs + 0.1, 0.07, at);
          return at + secs + 0.03;
        }, 0.8);
        break;
    }
  },
};
