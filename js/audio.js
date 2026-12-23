/* Все звуки синтезируются на лету (Web Audio): ни одного чужого файла. */
window.Sound = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let voiceBus = null;
  let duckGain = null; // через него идёт вся музыка: приглушаем, когда звучит что-то важнее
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
      voiceBus = ctx.createGain();
      voiceBus.gain.value = 0.9;
      voiceBus.connect(master);
      duckGain = ctx.createGain();
      duckGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  /* Усилитель, закрытый до начала ноты. По умолчанию он открыт на 1, и первый отсчёт звука щёлкает. */
  function shut() {
    const g = ctx.createGain();
    g.gain.value = 0;
    return g;
  }

  function tone(freq, at, dur, { type = 'sine', vol = 0.2, to = null, attack = 0.005 } = {}) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = shut();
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
    const g = shut();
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
      const g = shut();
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

  /* ---------- голос Деда Мороза ----------
     Игровая тарабарщина: гудение связок (пила) проходит через три резонанса, как во рту.
     Частоты резонансов дают гласную, их быстрый разбег в начале слога - «б» или «д». */
  const VOWELS = {
    а: [760, 1250, 2600], о: [520, 900, 2500], у: [350, 720, 2400],
    е: [560, 1850, 2650], и: [310, 2250, 3000], ы: [350, 1600, 2500],
  };
  const SAME = { я: 'а', ё: 'о', ю: 'у', э: 'е' };

  function syllable(letter, { hard = false, pitch = 1, era = 'ussr' } = {}) {
    const f = VOWELS[SAME[letter] || letter];
    if (!f) return;
    const t = ctx.currentTime + 0.01;
    const dur = 0.07;
    const f0 = (era === 'nineties' ? 172 : 215) * pitch * (0.86 + Math.random() * 0.28);
    const src = ctx.createOscillator();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(f0 * 0.94, t);
    src.frequency.linearRampToValueAtTime(f0 * 1.12, t + 0.035);
    src.frequency.linearRampToValueAtTime(f0 * 0.95, t + dur);
    const env = shut();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.14, t + 0.006); // губы сомкнуты
    env.gain.setValueAtTime(0.14, t + 0.013);
    env.gain.linearRampToValueAtTime(1, t + 0.02); // раскрылись
    env.gain.setValueAtTime(1, t + dur - 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const start = [230, hard ? 1750 : 780, hard ? 2700 : 2150];
    [1.5, 1, 0.45].forEach((level, i) => {
      const band = ctx.createBiquadFilter();
      const g = ctx.createGain();
      band.type = 'bandpass';
      band.Q.value = [5, 9, 11][i];
      band.frequency.setValueAtTime(start[i], t + 0.012);
      band.frequency.exponentialRampToValueAtTime(f[i] * 1.18, t + 0.036);
      g.gain.value = level;
      src.connect(band).connect(g).connect(env);
    });
    env.connect(voiceBus);
    src.start(t);
    src.stop(t + dur + 0.02);
    duck(0.4, 0.5);
  }

  /* ---------- музыка ----------
     Три собственные мелодии. Ноты - номера MIDI, 0 - пауза. */
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  function note(out, m, t, dur, { type = 'triangle', vol = 0.1, attack = 0.006, cut = 0 } = {}) {
    const o = ctx.createOscillator();
    const g = shut();
    o.type = type;
    o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (cut) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cut;
      o.connect(f).connect(g);
    } else o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function hiss(out, t, dur, vol, freq) {
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = shut();
    s.buffer = noiseBuf;
    f.type = 'highpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.8);
    s.stop(t + dur + 0.02);
  }

  function kick(out, t) {
    const o = ctx.createOscillator();
    const g = shut();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.34, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.21);
  }
  /* Свист с вибрато */
  function whistle(out, m, t, dur) {
    const o = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    const g = shut();
    o.frequency.setValueAtTime(hz(m) * 0.97, t);
    o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.05);
    lfo.frequency.value = 5.8;
    depth.gain.value = hz(m) * 0.012;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lfo.connect(depth).connect(o.frequency);
    o.connect(g).connect(out);
    [o, lfo].forEach((x) => { x.start(t); x.stop(t + dur + 0.03); });
  }

  const TRACKS = {
    /* Двор и табло: музыкальная шкатулка, бубенцы, мягкий бас */
    yard: {
      vol: 0.85, step: 60 / 100 / 2, perBar: 8,
      chords: [[41, 57, 60, 65], [38, 57, 62, 65], [43, 58, 62, 67], [36, 58, 60, 64], [41, 57, 60, 65], [45, 57, 61, 67], [38, 57, 62, 65], [43, 59, 62, 65],
        [46, 58, 62, 65], [48, 60, 64, 67], [45, 57, 60, 64], [38, 57, 62, 65], [43, 58, 62, 67], [36, 58, 60, 64], [41, 57, 60, 65], [36, 58, 60, 64]],
      tune: [[72, 0, 77, 0, 76, 77, 79, 0], [81, 0, 0, 77, 74, 0, 0, 0], [74, 0, 79, 0, 77, 79, 82, 0], [79, 0, 0, 76, 72, 0, 0, 0],
        [72, 0, 77, 0, 76, 77, 81, 0], [79, 0, 76, 0, 73, 0, 76, 0], [77, 0, 0, 76, 74, 0, 69, 0], [71, 0, 74, 0, 72, 0, 0, 0],
        [82, 0, 81, 82, 0, 77, 0, 0], [79, 0, 77, 79, 0, 76, 0, 0], [81, 0, 79, 76, 0, 72, 0, 0], [77, 0, 76, 74, 0, 69, 0, 0],
        [70, 0, 74, 0, 79, 0, 77, 0], [76, 0, 74, 0, 72, 0, 70, 0], [69, 0, 72, 0, 77, 0, 0, 0], [0, 0, 0, 0, 67, 0, 70, 0]],
      play(out, t, s, chord, m, pass) {
        // Каждый второй круг мелодия отдыхает: фон не должен надоедать
        if (m && pass % 2 === 0) {
          note(out, m, t, 1.1, { type: 'sine', vol: 0.15 });
          note(out, m + 12, t, 0.5, { type: 'sine', vol: 0.045 });
        } else if (pass % 2 && s % 2 === 0) note(out, chord[1 + ((s / 2) % 3)] + 12, t, 0.8, { type: 'sine', vol: 0.075 });
        if (s === 0) note(out, chord[0], t, 0.5, { vol: 0.2 });
        if (s === 4) note(out, chord[0] + 7, t, 0.4, { vol: 0.14 });
        if (s === 2 || s === 6) chord.slice(1).forEach((c) => note(out, c, t, 0.2, { vol: 0.045 }));
        if (s % 2 === 0) hiss(out, t, 0.07, s % 4 ? 0.028 : 0.016, 7000);
      },
    },
    /* Вопрос про СССР: баян, балалайка, туба и малый барабан, а на втором круге - свист, как в старом кино */
    ussr: {
      vol: 1.6, step: 60 / 126 / 2, perBar: 8,
      chords: [[45, 57, 60, 64], [38, 57, 62, 65], [40, 56, 59, 62], [45, 57, 60, 64], [45, 57, 60, 64], [38, 57, 62, 65], [40, 56, 59, 62], [45, 57, 60, 64],
        [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 65], [48, 55, 60, 64], [38, 57, 62, 65], [45, 57, 60, 64], [40, 56, 59, 62], [45, 57, 60, 64]],
      tune: [[69, 71, 72, 0, 76, 0, 72, 0], [77, 0, 76, 74, 0, 0, 69, 0], [71, 0, 74, 0, 80, 0, 77, 0], [76, 0, 0, 0, 0, 0, 64, 0],
        [69, 71, 72, 0, 76, 0, 81, 0], [81, 0, 79, 77, 0, 0, 74, 0], [76, 77, 76, 0, 74, 0, 71, 0], [69, 0, 0, 0, 0, 0, 0, 0],
        [72, 0, 77, 0, 81, 0, 79, 77], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 79, 0, 83, 0, 81, 79], [76, 0, 0, 0, 72, 0, 76, 0],
        [77, 0, 77, 76, 74, 0, 69, 0], [76, 0, 76, 74, 72, 0, 69, 0], [71, 72, 74, 0, 80, 0, 76, 0], [69, 0, 0, 0, 0, 0, 0, 0]],
      play(out, t, s, chord, m, pass) {
        const len = m >= 76 && s === 0 ? 0.6 : 0.42;
        if (m && pass % 2 === 0) {
          // Три голоса баяна чуть расстроены между собой - отсюда его дрожащий звук
          [[0, 'sawtooth', 0.042], [0.13, 'square', 0.022], [-12, 'sawtooth', 0.022]].forEach(([d, type, vol]) => note(out, m + d, t, len, { type, vol, attack: 0.03, cut: 1900 }));
        } else if (m) whistle(out, m + 12, t, len + 0.12);
        // Балалайка: частый перебор в конце каждого второго такта
        if (s >= 4) for (let k = 0; k < 2; k++) note(out, chord[1 + ((s + k) % 3)] + 12, t + (k * 60) / 126 / 4, 0.11, { type: 'triangle', vol: 0.05, attack: 0.003 });
        if (s === 0) note(out, chord[0], t, 0.32, { vol: 0.2 });
        if (s === 4) note(out, chord[0] + (chord[0] > 43 ? -5 : 7), t, 0.3, { vol: 0.17 });
        if (s % 4 === 2) {
          chord.slice(1).forEach((c) => note(out, c, t, 0.13, { type: 'sawtooth', vol: 0.028, attack: 0.01, cut: 1400 }));
          hiss(out, t, 0.08, 0.04, 2500);
        }
        if (s === 7) hiss(out, t, 0.04, 0.02, 3500);
      },
    },
    /* Вопрос про 90-е: евродэнс - прямая бочка, бас в слабую долю, рояльные аккорды и синтезатор */
    nineties: {
      vol: 0.66, step: 60 / 138 / 4, perBar: 16,
      chords: [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62], [33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62]],
      tune: [[81, 0, 0, 79, 0, 0, 76, 0, 79, 0, 0, 76, 0, 0, 74, 0], [77, 0, 0, 76, 0, 0, 72, 0, 74, 0, 0, 72, 0, 0, 69, 0],
        [76, 0, 0, 79, 0, 0, 84, 0, 83, 0, 0, 79, 0, 0, 76, 0], [79, 0, 0, 77, 0, 0, 74, 0, 76, 0, 0, 74, 0, 0, 71, 0],
        [81, 0, 81, 0, 84, 0, 81, 0, 79, 0, 76, 0, 79, 0, 0, 0], [77, 0, 77, 0, 81, 0, 77, 0, 76, 0, 72, 0, 74, 0, 0, 0],
        [76, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 0, 0], [79, 0, 79, 0, 83, 0, 86, 0, 83, 0, 79, 0, 74, 0, 0, 0]],
      play(out, t, s, chord, m, pass) {
        const lead = pass % 3 !== 2; // каждый третий круг мелодия отдыхает, остаются рояль и ритм
        if (s % 4 === 0) kick(out, t);
        if (s % 4 === 2) { hiss(out, t, 0.09, 0.05, 7000); note(out, chord[0] + 12, t, 0.13, { type: 'sawtooth', vol: 0.15, cut: 700 }); }
        if (s % 4 === 3) note(out, chord[0] + 12, t, 0.09, { type: 'sawtooth', vol: 0.1, cut: 600 });
        if (s === 4 || s === 12) hiss(out, t, 0.13, 0.09, 1600);
        if ([0, 3, 6, 10, 13].includes(s)) chord.slice(1).forEach((c) => note(out, c + 12, t, 0.2, { type: 'triangle', vol: lead ? 0.04 : 0.065, attack: 0.003 }));
        if (m && lead) [0, 0.12].forEach((d) => note(out, m + d, t, 0.24, { type: 'sawtooth', vol: 0.045, attack: 0.006, cut: 3200 }));
      },
    },
  };

  let musicOn = true;
  let wanted = null; // что должно играть на этом экране
  let deck = null; // что играет: { name, out, pos, next }

  function duck(level, sec) {
    const g = duckGain.gain;
    const t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(level, t, 0.05);
    g.setTargetAtTime(1, t + sec, 0.4);
  }

  function dropDeck() {
    if (!deck) return;
    const { out } = deck;
    deck = null;
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => out.disconnect(), 1500);
  }

  /* Ноты ставятся с запасом в 0,35 с, поэтому музыка не спотыкается на анимациях */
  function pump() {
    if (document.hidden || !musicOn || !wanted || !ready()) {
      if (deck) dropDeck();
      return;
    }
    if (!deck || deck.name !== wanted) {
      dropDeck();
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, ctx.currentTime);
      out.gain.linearRampToValueAtTime(TRACKS[wanted].vol, ctx.currentTime + 1.6);
      out.connect(duckGain);
      deck = { name: wanted, out, pos: 0, next: ctx.currentTime + 0.15 };
    }
    const tr = TRACKS[deck.name];
    if (deck.next < ctx.currentTime) deck.next = ctx.currentTime + 0.05;
    while (deck.next < ctx.currentTime + 0.35) {
      const s = deck.pos % tr.perBar;
      const bar = Math.floor(deck.pos / tr.perBar);
      const k = bar % tr.chords.length;
      tr.play(deck.out, deck.next, s, tr.chords[k], tr.tune[k][s], Math.floor(bar / tr.chords.length));
      deck.pos += 1;
      deck.next += tr.step;
    }
  }
  setInterval(() => { try { pump(); } catch (e) { console.warn('music', e); } }, 90);

  lib.syllable = syllable;
  // Под фанфары и гонг музыка уходит на второй план
  const LOUD = { intro: 3.6, finale: 3, correct: 1.4, nobody: 1.4, timeUp: 1.8, meow: 1, drum: 1.4, reveal: 1 };

  const api = {
    get muted() { return muted; },
    set muted(v) {
      muted = v;
      if (master) master.gain.value = v ? 0 : 0.55;
    },
    get music() { return musicOn; },
    set music(v) { musicOn = v; },
    track(name) { wanted = name; },
  };
  Object.keys(lib).forEach((name) => {
    api[name] = (...args) => {
      // Звук - украшение: сбой аудио не должен останавливать игру
      try {
        if (!ready()) return;
        lib[name](...args);
        if (LOUD[name]) duck(0.22, LOUD[name]);
      } catch (e) { console.warn('sound', name, e); }
    };
  });
  return api;
})();
