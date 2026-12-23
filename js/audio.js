/* Все звуки синтезируются на лету (Web Audio): ни одного чужого файла. */
window.Sound = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;

  function ready() {
    if (muted) return false;
    // До первого щелчка браузер звук не разрешает
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp).connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function tone(freq, at, dur, { type = 'sine', vol = 0.2, to = null, attack = 0.005 } = {}) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(at, dur, { vol = 0.2, freq = 1000, q = 1, type = 'bandpass', to = null } = {}) {
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master);
    s.start(t);
    s.stop(t + dur + 0.05);
  }

  /* Колокольчик: основной тон и негармонические призвуки */
  function bell(freq, at, vol = 0.16, dur = 1.4) {
    tone(freq, at, dur, { vol });
    tone(freq * 2.76, at, dur * 0.5, { vol: vol * 0.35 });
    tone(freq * 5.4, at, dur * 0.25, { vol: vol * 0.18 });
  }

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98 };

  const lib = {
    click() { tone(900, 0, 0.06, { vol: 0.12, type: 'triangle' }); },
    pick() { tone(520, 0, 0.09, { vol: 0.14, type: 'triangle' }); tone(780, 0.07, 0.12, { vol: 0.14, type: 'triangle' }); },
    stamp() { noise(0, 0.12, { vol: 0.5, freq: 180, type: 'lowpass' }); tone(110, 0, 0.16, { vol: 0.4, to: 55 }); },
    cassette() { noise(0, 0.05, { vol: 0.35, freq: 2200 }); noise(0.12, 0.08, { vol: 0.4, freq: 900 }); tone(70, 0.13, 0.12, { vol: 0.35 }); noise(0.25, 0.5, { vol: 0.05, freq: 500 }); },
    tvOn() { noise(0, 0.55, { vol: 0.16, freq: 4000, q: 0.4 }); tone(60, 0, 0.3, { vol: 0.3, to: 45 }); tone(11000, 0.05, 0.5, { vol: 0.012 }); },
    hint() { [N.E5, N.G5, N.B5, N.E6].forEach((f, i) => tone(f, i * 0.07, 0.25, { vol: 0.12, type: 'triangle' })); },
    tick(last) { tone(last ? 1300 : 950, 0, 0.05, { vol: last ? 0.2 : 0.1, type: 'square' }); },
    timeUp() { [0, 0.45].forEach((t) => { tone(196, t, 1.2, { vol: 0.28 }); tone(196 * 2.4, t, 0.8, { vol: 0.1 }); }); },
    reveal() { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, i * 0.08, 0.11, 0.9)); },
    correct() {
      [[N.G5, 0], [N.G5, 0.12], [N.G5, 0.24], [N.C6, 0.38], [N.E6, 0.38]].forEach(([f, t]) => {
        tone(f, t, t > 0.3 ? 0.7 : 0.14, { vol: 0.13, type: 'sawtooth' });
        tone(f / 2, t, t > 0.3 ? 0.7 : 0.14, { vol: 0.12, type: 'triangle' });
      });
      for (let i = 0; i < 6; i++) bell(N.C6 + i * 160, 0.45 + i * 0.06, 0.05, 0.6);
    },
    nobody() { [[392, 0], [370, 0.22], [349, 0.44], [311, 0.66]].forEach(([f, t], i) => tone(f, t, i === 3 ? 0.7 : 0.22, { vol: 0.13, type: 'triangle', to: i === 3 ? 262 : null })); },
    drum() { for (let i = 0; i < 26; i++) noise(i * 0.05, 0.06, { vol: 0.08 + i * 0.008, freq: 260, type: 'lowpass' }); },
    meow() {
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(420, t);
      o.frequency.linearRampToValueAtTime(760, t + 0.18);
      o.frequency.linearRampToValueAtTime(430, t + 0.75);
      f.type = 'bandpass';
      f.Q.value = 3;
      f.frequency.setValueAtTime(700, t);
      f.frequency.linearRampToValueAtTime(2000, t + 0.22);
      f.frequency.linearRampToValueAtTime(650, t + 0.75);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      o.connect(f).connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.85);
    },
    boom() { noise(0, 0.7, { vol: 0.35, freq: 320, type: 'lowpass', to: 60 }); noise(0.12, 0.7, { vol: 0.05, freq: 5000, q: 0.5 }); },
    /* Бормотание ведущего: короткие низкие слоги */
    blip() { tone(150 + Math.random() * 70, 0, 0.055, { vol: 0.07, type: 'triangle' }); },
    /* Собственная заставка: колокольчики и бубенцы */
    intro() {
      const m = [[N.E5, 0], [N.G5, 0.2], [N.C6, 0.4], [N.B5, 0.7], [N.G5, 0.9], [N.A5, 1.1], [N.F5, 1.4], [N.A5, 1.6], [N.D6, 1.8], [N.C6, 2.1], [N.B5, 2.3], [N.C6, 2.5], [N.E6, 2.8]];
      m.forEach(([f, t]) => bell(f, t, 0.13));
      [[N.C5, 0], [N.G5 / 2, 0.7], [N.F5 / 2, 1.4], [N.G5 / 2, 2.1], [N.C5, 2.8]].forEach(([f, t]) => tone(f / 2, t, 0.8, { vol: 0.16, type: 'triangle' }));
      for (let i = 0; i < 15; i++) noise(i * 0.2, 0.05, { vol: i % 2 ? 0.03 : 0.06, freq: 8000, q: 2 });
    },
    finale() {
      const m = [[N.C5, 0], [N.E5, 0.16], [N.G5, 0.32], [N.C6, 0.48], [N.G5, 0.8], [N.C6, 0.96], [N.E6, 1.28], [N.D6, 1.6], [N.E6, 1.76], [N.G6, 2.0]];
      m.forEach(([f, t]) => {
        tone(f, t, 0.4, { vol: 0.1, type: 'sawtooth' });
        tone(f / 2, t, 0.4, { vol: 0.12, type: 'triangle' });
        bell(f, t, 0.07);
      });
    },
  };

  const api = {
    get muted() { return muted; },
    set muted(v) {
      muted = v;
      if (master) master.gain.value = v ? 0 : 0.55;
    },
  };
  Object.keys(lib).forEach((name) => {
    api[name] = (...args) => {
      // Звук - украшение: сбой аудио не должен останавливать игру
      try { if (ready()) lib[name](...args); } catch (e) { console.warn('sound', name, e); }
    };
  });
  return api;
})();
