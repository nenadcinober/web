'use strict';
// Tiny WebAudio beeper in the spirit of a PC speaker / early sound card.
const Sound = {
    ctx: null,
    init() {
        if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    },
    tone(freq, dur, type = 'square', vol = 0.06, when = 0) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime + when;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
    },
    seq(notes, step = 0.09, type = 'square', vol = 0.06) {
        notes.forEach((f, i) => f && this.tone(f, step * 1.1, type, vol, i * step));
    },
    sfx(name) {
        switch (name) {
            case 'select': this.tone(880, 0.05); break;
            case 'tick': this.tone(1400, 0.03, 'square', 0.03); break;
            case 'right': this.seq([523, 659, 784, 1047], 0.08); break;
            case 'wrong': this.seq([220, 165], 0.18, 'sawtooth', 0.05); break;
            case 'capture': this.seq([392, 523, 659], 0.07, 'triangle', 0.1); break;
            case 'hold': this.seq([330, 330, 262], 0.1, 'triangle', 0.1); break;
            case 'tower': this.seq([196, 147, 98], 0.12, 'sawtooth', 0.06); break;
            case 'clash': this.seq([110, 0, 110, 147, 196], 0.08, 'sawtooth', 0.07); break;
            case 'win': this.seq([523, 523, 523, 659, 0, 587, 659, 784, 1047], 0.12, 'square', 0.07); break;
        }
    },
};
