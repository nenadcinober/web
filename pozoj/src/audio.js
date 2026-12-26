// WebAudio synth: bells, blows, beasts, and a small band of tamburas playing tunes of our own.
const Sfx = (() => {
    let ctx = null, master, musicBus, sfxBus, noiseBuf, muted = false, musicOn = false, timer = null, nextTime = 0, step = 0, mood = 'calm';
    const LOUD = 0.32, MUTE_KEY = 'pozoj.muted';
    try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage blocked */ }
    const midi = m => 440 * Math.pow(2, (m - 69) / 12);

    function init() {
        if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
        master = gain(muted ? 0 : LOUD, ctx.destination);
        const hall = gain(0.25, ctx.createGain());
        for (const t of [0.13, 0.21]) { const d = ctx.createDelay(), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = t; fb.gain.value = 0.4; lp.type = 'lowpass'; lp.frequency.value = 2400; hall.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master); }
        musicBus = gain(0.5, master); musicBus.connect(hall); sfxBus = gain(0.9, master); sfxBus.connect(hall);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        if (musicOn) startMusic();
    }
    function tone(bus, t, f, dur, type, vol, f2, attack = 0.006) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, dur * 0.4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(bus, t, dur, vol, f, f2, type = 'bandpass', q = 1) {
        const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = noiseBuf; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
    }
    // the uneven overtones that make a bell a bell
    function bell(bus, t, f, vol, dur = 2.6) {
        for (const [k, v, l] of [[0.5, 0.5, 1], [1, 1, 0.8], [1.19, 0.6, 0.6], [1.5, 0.35, 0.5], [2, 0.7, 0.45], [2.74, 0.3, 0.25], [3.76, 0.2, 0.15]]) {
            const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k;
            g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * l); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur * l + 0.05);
        }
        noise(bus, t, 0.05, vol * 1.5, 3000, 1500);
    }
    function pluck(t, m, vol, dur = 0.5) {
        const o = ctx.createOscillator(), p = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), f = midi(m);
        o.type = 'sawtooth'; p.type = 'triangle'; o.frequency.value = f; p.frequency.value = f * 2.003;
        fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 7, t); fl.frequency.exponentialRampToValueAtTime(f * 1.4, t + dur * 0.6);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(fl); p.connect(fl); fl.connect(g); g.connect(musicBus); for (const n of [o, p]) { n.start(t); n.stop(t + dur + 0.05); }
    }
    const S1 = (...a) => tone(sfxBus, ...a), N1 = (...a) => noise(sfxBus, ...a);
    const SFX = {
        swing: t => N1(t, 0.16, 0.35, 900, 3000, 'bandpass', 0.8), hit: t => { N1(t, 0.12, 0.6, 1800, 500); S1(t, 180, 0.12, 'square', 0.1, 70); },
        clang: t => bell(sfxBus, t, 740, 0.1, 0.8), hurt: t => { S1(t, 220, 0.2, 'sawtooth', 0.12, 110); N1(t, 0.1, 0.3, 600); }, arrow: t => N1(t, 0.22, 0.35, 2500, 900, 'bandpass', 2),
        fire: t => N1(t, 0.25, 0.18, 500, 1500, 'lowpass'), bolt: t => { N1(t, 0.35, 0.35, 300, 1800, 'lowpass'); S1(t, 160, 0.3, 'sawtooth', 0.07, 60); }, ice: t => { S1(t, 1600, 0.3, 'sine', 0.1, 2400); N1(t, 0.25, 0.25, 4000, 2000, 'highpass'); },
        heal: t => S1(t, 660, 0.35, 'sine', 0.06, 990),
        grom: t => { bell(sfxBus, t, 392, 0.24); bell(sfxBus, t + 0.17, 294, 0.24); N1(t + 0.05, 1.3, 0.7, 260, 50, 'lowpass'); }, vihor: t => { bell(sfxBus, t, 1175, 0.1, 0.9); bell(sfxBus, t + 0.09, 1568, 0.1, 0.9); N1(t, 0.5, 0.6, 400, 3000); }, olovo: t => { bell(sfxBus, t, 98, 0.5, 4.5); N1(t, 1.4, 0.5, 300, 40, 'lowpass'); },
        bell0: t => bell(sfxBus, t, 784, 0.18), bell1: t => bell(sfxBus, t, 330, 0.24), bell2: t => bell(sfxBus, t, 523, 0.2), gong: t => bell(sfxBus, t, 160, 0.35, 2),
        roar: t => { S1(t, 150, 1.5, 'sawtooth', 0.26, 48, 0.15); S1(t + 0.05, 520, 0.7, 'square', 0.05, 240, 0.1); N1(t, 1.5, 0.6, 700, 150, 'bandpass', 0.7); }, breath: t => N1(t, 1.3, 0.45, 300, 1200, 'lowpass'), boom: t => { N1(t, 0.8, 0.8, 400, 50, 'lowpass'); S1(t, 80, 0.6, 'sine', 0.4, 30); },
        coin: t => { S1(t, 1320, 0.08, 'square', 0.05); S1(t + 0.07, 1760, 0.15, 'square', 0.05); }, pickup: t => S1(t, 520, 0.12, 'triangle', 0.12, 780), open: t => { N1(t, 0.3, 0.3, 300, 150); S1(t, 90, 0.3, 'square', 0.05, 60); }, door: t => { N1(t, 0.9, 0.5, 200, 80, 'lowpass'); S1(t, 55, 0.9, 'sawtooth', 0.08, 40); }, click: t => N1(t, 0.05, 0.4, 1600, 900),
        crow: t => [[0, 620, 740, 0.16], [0.18, 700, 820, 0.14], [0.35, 880, 1040, 0.3], [0.68, 980, 560, 0.6]].forEach(([o, a, b, d]) => { S1(t + o, a, d, 'sawtooth', 0.14, b, 0.02); S1(t + o, a * 2, d, 'square', 0.03, b * 2, 0.02); }),
        groan: t => { S1(t, 110, 0.9, 'sawtooth', 0.1, 70, 0.2); N1(t, 0.9, 0.2, 400, 200); }, growl: t => { S1(t, 160, 0.5, 'sawtooth', 0.09, 90); N1(t, 0.5, 0.25, 500, 250); }, die: t => S1(t, 200, 0.6, 'sawtooth', 0.1, 50),
        level: t => [67, 71, 74, 79].forEach((m, i) => bell(sfxBus, t + i * 0.14, midi(m), 0.1, 1.6)), quest: t => [62, 67, 71].forEach((m, i) => bell(sfxBus, t + i * 0.2, midi(m), 0.09, 1.5)), gift: t => [55, 62, 67, 71, 74, 79].forEach((m, i) => bell(sfxBus, t + i * 0.24, midi(m), 0.13, 2.6)),
        win: t => { for (let i = 0; i < 9; i++) for (const [m, o] of [[55, 0], [62, 0.31], [67, 0.55]]) bell(sfxBus, t + i * 0.95 + o + (i % 2) * 0.06, midi(m), 0.16, 3); },
    };
    function play(name) { if (ctx && !muted && SFX[name]) SFX[name](ctx.currentTime + 0.01); }

    // Tunes as [note, eighths]; 0 is a rest. By day a walking song in G, a quick dance in E minor for
    // a fight, and under the ground only drops of it.
    const TUNES = {
        calm: { beat: 0.27, bass: [43, 43, 48, 43, 50, 43, 48, 50], mel: [[67, 2], [71, 1], [74, 1], [72, 2], [71, 2], [69, 1], [71, 1], [72, 1], [69, 1], [67, 4], [74, 2], [76, 1], [74, 1], [71, 2], [67, 2], [69, 2], [72, 1], [71, 1], [69, 4], [66, 1], [69, 1], [72, 2], [71, 1], [69, 1], [67, 2], [64, 2], [67, 1], [69, 1], [67, 4], [0, 8]] },
        battle: { beat: 0.17, bass: [40, 40, 45, 40, 47, 40, 45, 47], mel: [[76, 1], [76, 1], [79, 1], [78, 1], [76, 2], [71, 2], [72, 1], [71, 1], [69, 1], [72, 1], [71, 4], [76, 1], [78, 1], [79, 1], [81, 1], [79, 1], [78, 1], [76, 2], [75, 1], [78, 1], [76, 1], [75, 1], [76, 4]] },
        under: { beat: 0.42, bass: [40, 0, 41, 0, 40, 0, 38, 0], mel: [[64, 3], [65, 1], [64, 4], [0, 4], [71, 2], [69, 2], [65, 4], [0, 6], [60, 2], [59, 4], [0, 6]] },
    };
    let mi = 0, wait = 0;
    function scheduler() {
        while (nextTime < ctx.currentTime + 0.4) {
            const T = TUNES[mood], t = nextTime, root = T.bass[Math.floor(step / 8) % 8];
            if (root) {
                if (step % 4 === 0) pluck(t, step % 8 ? root + 7 : root, 0.16, T.beat * 3.4);
                else if (step % 2 === 0 && mood !== 'under') for (const c of [12, 16 - (mood === 'battle' ? 1 : 0), 19]) pluck(t, root + c, 0.035, T.beat * 1.2);
            }
            if (mood === 'battle' && step % 4 === 0) noise(musicBus, t, 0.2, 0.4, 130, 50, 'lowpass');
            if (wait <= 0) {
                const [m, len] = T.mel[mi % T.mel.length]; mi++; wait = len;
                if (m) for (let k = 0; k < (len > 2 && mood !== 'under' ? len * 2 : 1); k++) pluck(t + k * T.beat / 2, m, (k ? 0.05 : 0.1) * (mood === 'under' ? 0.7 : 1), mood === 'under' ? 1.4 : k || len > 2 ? 0.2 : T.beat * len * 1.3);
            }
            wait--; step++; nextTime += T.beat;
        }
    }
    function startMusic() { musicOn = true; if (!ctx || timer) return; nextTime = ctx.currentTime + 0.1; timer = setInterval(() => { if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; scheduler(); }, 100); }
    function setMood(m) { if (m === mood) return; mood = m; mi = wait = step = 0; }
    function toggleMute() { muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* storage blocked */ } if (master) master.gain.value = muted ? 0 : LOUD; return muted; }
    return { init, play, startMusic, setMood, toggleMute, get muted() { return muted; } };
})();
