/* Ход игры: экраны, табло, вопрос, счёт, сохранение. */
(() => {
  'use strict';

  const QUIZ = window.QUIZ;
  const { Sound, FX, Host } = window;
  const KEY = 'ny-quiz-v1';
  const MAX_TEAMS = 6;
  const COLORS = ['#d8342c', '#1f8f7a', '#e0962a', '#2f6fd0', '#b3418f', '#6b7a2c'];
  const NAMES = ['Снежинки', 'Мандарины', 'Бенгальские огни', 'Хлопушки', 'Снегири', 'Шишки'];
  const TOTAL = QUIZ.reduce((n, t) => n + t.levels.reduce((k, l) => k + l.length, 0), 0);
  const $ = (id) => document.getElementById(id);
  const small = matchMedia('(max-width: 900px), (max-height: 500px)');

  /* ---------- мелкие помощники ---------- */
  function h(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v; // только для собственных SVG, не для ввода игроков
      else if (k === 'style') n.style.cssText = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    n.append(...kids.filter((x) => x != null));
    return n;
  }

  function shuffle(a) {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }

  function points(n) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return `${n} баллов`;
    if (b === 1) return `${n} балл`;
    if (b > 1 && b < 5) return `${n} балла`;
    return `${n} баллов`;
  }

  const parseKey = (key) => {
    const [id, l, i] = key.split('-');
    const topic = QUIZ.find((t) => t.id === id);
    return { topic, level: +l, item: topic.levels[+l][+i], base: (+l + 1) * 10 };
  };

  /* ---------- состояние ---------- */
  let state = null;
  let history = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ state, history })); } catch { /* приватный режим: играем без сохранения */ }
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      return d && d.state && Array.isArray(d.state.teams) && d.state.teams.length ? d : null;
    } catch { return null; }
  }
  function remember() {
    history.push(JSON.stringify(state));
    if (history.length > TOTAL) history.shift();
  }

  function newState(teams, timer) {
    const cats = {};
    // Кот прячется во втором или третьем ряду: удваивать десятку скучно
    QUIZ.forEach((t) => {
      const l = 1 + Math.floor(Math.random() * 2);
      cats[t.id] = `${t.id}-${l}-${Math.floor(Math.random() * t.levels[l].length)}`;
    });
    return { teams, timer, played: {}, cats, turn: 0 };
  }

  /* ---------- шутки ведущего ---------- */
  let jokeCall = null;
  function joke() {
    if (!document.querySelector('dialog[open]')) Host.say(Host.line('joke'), { mood: ['point', 'wave', 'think'][Math.floor(Math.random() * 3)], hold: 7 });
  }
  function jokeLater() {
    jokeCall = gsap.delayedCall(20 + Math.random() * 8, () => { joke(); jokeLater(); });
  }
  $('host-art').onclick = (e) => {
    if (e.detail) $('host-art').blur(); // чтобы пробел и дальше открывал ответ
    if (q && q.phase !== 'question' && q.phase !== 'answer') return;
    joke();
  };

  /* ---------- экраны ---------- */
  function show(name) {
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== `screen-${name}`; });
    document.body.dataset.screen = name;
    FX.scene({ snow: name !== 'question', yard: name !== 'question' && name !== 'board' });
    if (name !== 'final') FX.fireworks(false);
    Sound.track(name === 'question' ? q.topic.id : 'yard');
    scrollTo(0, 0);
    if (jokeCall) { jokeCall.kill(); jokeCall = null; }
    const el = $(`screen-${name}`);
    gsap.killTweensOf(el);
    gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
  }

  /* ---------- заставка ---------- */
  function intro() {
    show('intro');
    Host.outfit('ussr');
    $('btn-resume').hidden = !load();
    if (!FX.calm) {
      gsap.from('.logo-a', { y: -90, opacity: 0, duration: 0.9, ease: 'back.out(1.5)', delay: 0.15 });
      gsap.from('.intro-box .logo-b', { scale: 0.3, opacity: 0, rotation: -10, duration: 1, ease: 'elastic.out(1,.6)', delay: 0.45 });
      gsap.from('.intro-sub, .intro-actions .btn', { y: 30, opacity: 0, stagger: 0.12, duration: 0.5, delay: 0.95, clearProps: 'transform,opacity' });
      gsap.from('#host-art svg', { yPercent: 110, duration: 0.9, ease: 'back.out(1.2)', delay: 0.4 });
    }
    gsap.delayedCall(1.4, () => {
      if (document.body.dataset.screen === 'intro') Host.say(Host.line('hello'), { mood: 'wave' });
    });
  }

  /* ---------- команды ---------- */
  function teamRow(i, name = '') {
    const input = h('input', { type: 'text', maxlength: 22, placeholder: NAMES[i], 'aria-label': `Команда ${i + 1}`, value: name });
    return h('li', {}, h('span', { class: 'dot', style: `background:${COLORS[i]}` }), input, h('button', {
      type: 'button', class: 'btn-del', 'aria-label': `Убрать команду ${i + 1}`,
      onclick: () => { Sound.click(); setRows(readRows().filter((_, k) => k !== i)); },
    }, '×'));
  }
  const readRows = () => [...$('team-inputs').querySelectorAll('input')].map((x) => x.value);
  function setRows(names) {
    $('team-inputs').replaceChildren(...names.map((n, i) => teamRow(i, n)));
    $('team-inputs').classList.toggle('single', names.length === 1);
    $('btn-add-team').hidden = names.length >= MAX_TEAMS;
  }
  function setup() {
    setRows(state ? state.teams.map((t) => t.name) : ['', '']);
    show('setup');
    Host.say(Host.line('setup'), { mood: 'point' });
    if (!FX.calm) gsap.from('.setup-card', { y: 70, duration: 0.6, ease: 'back.out(1.3)' });
  }

  $('btn-add-team').onclick = () => {
    Sound.pick();
    const rows = readRows();
    setRows([...rows, '']);
    $('team-inputs').lastElementChild.querySelector('input').focus();
  };
  $('setup-form').onsubmit = (e) => {
    e.preventDefault();
    const teams = readRows().map((n, i) => ({ name: n.trim() || NAMES[i], color: COLORS[i], score: 0 }));
    state = newState(teams, +new FormData(e.target).get('timer'));
    history = [];
    save();
    Sound.pick();
    board(true);
  };

  /* ---------- табло ---------- */
  const MOTIFS = [
    '<circle cx="50" cy="52" r="17" fill="#fff"/><path d="M39 40 12 14M34 50 4 38M61 40 88 14M66 50l30-12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="46" r="5" fill="#0003"/>',
    '<g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M50 10v80M15 30l70 40M15 70l70-40M50 24l-9-9M50 24l9-9M50 76l-9 9M50 76l9 9M27 37l-12 2M27 37l-3-12M73 63l12-2M73 63l3 12M27 63l-12-2M27 63l-3 12M73 37l12 2M73 37l3-12"/></g>',
    '<path d="M50 8 72 40H60l20 24H56v22H44V64H20l20-24H28z" fill="#fff"/><circle cx="46" cy="52" r="4" fill="#0004"/><circle cx="58" cy="58" r="4" fill="#0004"/><circle cx="50" cy="34" r="3.500" fill="#0004"/>',
    '<path d="M50 6q20 20 18 50l12 16-14 2-6 8H40l-6-8-14-2 12-16Q30 26 50 6z" fill="#fff"/><circle cx="50" cy="40" r="8" fill="#0004"/><path d="M44 84h12l-6 14z" fill="#ffd34d"/>',
    '<circle cx="50" cy="58" r="30" fill="#fff"/><path d="M44 18h12v12H44z" fill="#fff"/><path d="M50 18q-2-12 6-12" stroke="#fff" stroke-width="4" fill="none"/><path d="M22 52q28 14 56 0M22 64q28 14 56 0" stroke="#0003" stroke-width="5" fill="none"/>',
  ];
  const REEL = '<svg class="reel" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f3efe4"/><circle cx="20" cy="20" r="7" fill="#15151f"/><path d="M20 3v8M20 29v8M5 11l7 4M28 25l7 4M5 29l7-4M28 15l7-4" stroke="#15151f" stroke-width="4"/></svg>';

  function cell(topic, l, i) {
    const key = `${topic.id}-${l}-${i}`;
    const val = (l + 1) * 10;
    const done = state.played[key];
    const winner = done && done.team != null ? state.teams[done.team] : null;
    const face = topic.id === 'ussr'
      ? h('span', { class: 'stamp' }, h('span', { class: 'stamp-pic', html: `<svg viewBox="0 0 100 100">${MOTIFS[(i + l * 2) % 5]}</svg>` }), h('span', { class: 'num' }, String(val)))
      : h('span', { class: 'vhs' }, h('span', { class: 'vhs-label' }, h('span', { class: 'num' }, String(val))), h('span', { class: 'vhs-window', html: REEL + REEL }));
    const what = `${topic.title}, вопрос ${i + 1}, ${points(val)}`;
    const btn = h('button', {
      type: 'button', class: `cell lvl${l}${done ? ' done' : ''}`, 'data-key': key, disabled: Boolean(done),
      'aria-label': done ? `${what}: сыгран${winner ? `, ответили ${winner.name}` : ''}` : what,
      onclick: () => openQuestion(key, btn),
    }, face);
    if (done) btn.append(h('span', { class: 'cancel', style: `--c:${winner ? winner.color : '#8b93a7'}` }, winner ? winner.name : 'мимо'));
    return btn;
  }

  function renderPanels() {
    $('panels').replaceChildren(...QUIZ.map((t) => h('section', { class: `panel panel-${t.id}`, 'aria-label': `Тема: ${t.title}` },
      h('header', { class: 'panel-head' }, h('h3', {}, t.title), h('p', {}, t.years)),
      h('div', { class: 'grid' }, ...t.levels.flatMap((lvl, l) => lvl.map((_, i) => cell(t, l, i)))))));
  }

  function renderTeams() {
    $('teams').dataset.count = state.teams.length;
    $('teams').replaceChildren(...state.teams.map((t, i) => h('li', {},
      h('button', {
        type: 'button', class: `team${i === state.turn ? ' active' : ''}`, style: `--c:${t.color}`, 'data-team': i,
        title: 'Изменить название или счёт',
        'aria-label': `${t.name}: ${points(t.score)}${i === state.turn ? ', выбирает вопрос' : ''}. Изменить`,
        onclick: () => editTeam(i),
      }, h('span', { class: 'team-name' }, t.name), h('span', { class: 'team-score' }, String(t.score)), h('span', { class: 'team-turn' }, 'выбирает')))));
  }

  function board(first = false) {
    renderPanels();
    renderTeams();
    $('btn-undo').disabled = !history.length;
    show('board');
    Host.outfit('ussr');
    const left = TOTAL - Object.keys(state.played).length;
    if (first && !FX.calm) {
      Sound.intro();
      gsap.from('.panel', { y: 80, opacity: 0, stagger: 0.15, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.from('.cell', { scale: 0, rotation: () => gsap.utils.random(-25, 25), duration: 0.5, stagger: { each: 0.025, from: 'random' }, ease: 'back.out(1.7)', delay: 0.35, clearProps: 'transform,opacity' });
    }
    if (!left) { Host.say(Host.line('empty'), { mood: 'happy' }); return; }
    const name = state.teams[state.turn].name;
    Host.say(Host.line(first ? 'first' : left === 1 ? 'last' : 'turn', { name }), { mood: 'point', hold: small.matches ? 5 : 0 });
    jokeLater();
  }

  /* ---------- вопрос ---------- */
  let q = null; // { key, topic, item, value, cat, phase, options, left, ticking }
  let tickId = null;
  let catTl = null;

  const CAT = `
    <svg class="cat-svg" viewBox="0 0 400 360" aria-hidden="true" focusable="false">
      <g class="cat"><path d="M128 120 118 38l54 40q28-8 56 0l54-40-10 82q14 40-8 76H136q-22-36-8-76z" fill="#e8943a"/><path d="M130 62l4 36 22-16zM270 62l-4 36-22-16z" fill="#ffc9a8"/><path d="M200 74v26M180 78l5 20M220 78l-5 20" stroke="#b5651d" stroke-width="8" stroke-linecap="round"/>
      <g class="cat-eyes"><ellipse cx="166" cy="130" rx="17" ry="20" fill="#d8f56a"/><ellipse cx="234" cy="130" rx="17" ry="20" fill="#d8f56a"/><ellipse cx="166" cy="130" rx="6" ry="17" fill="#1b1b28"/><ellipse cx="234" cy="130" rx="6" ry="17" fill="#1b1b28"/></g>
      <path d="M190 156h20l-10 11z" fill="#ff7f91"/><path d="M200 167q-2 13-18 10M200 167q2 13 18 10" stroke="#5b3010" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M150 160l-50-8M150 170l-48 8M250 160l50-8M250 170l48 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <g class="bag"><path d="M92 196q108-30 216 0 60 70 42 126-8 30-60 32H110q-52-2-60-32-18-56 42-126z" fill="#b3202c"/><path d="M92 196q108-30 216 0l-8 24q-100-26-200 0z" fill="#fff"/><path d="M84 262q30 60 20 90M316 262q-30 60-20 90" stroke="#7d1420" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M200 240l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#ffd34d"/>
      <g fill="#e8943a" stroke="#b5651d" stroke-width="4"><ellipse cx="146" cy="202" rx="22" ry="17"/><ellipse cx="254" cy="202" rx="22" ry="17"/></g></g>
    </svg>`;

  async function openQuestion(key, btn) {
    if (q) return;
    const { topic, level, item, base } = parseKey(key);
    const cat = state.cats[topic.id] === key;
    q = { key, topic, item, level, cat, value: cat ? base * 2 : base, base, phase: 'opening', options: shuffle([item.a, ...item.wrong]), left: state.timer, ticking: false };
    if (topic.id === 'ussr') Sound.stamp(); else Sound.cassette();
    if (!FX.calm) await gsap.to(btn, { scale: 1.35, rotation: topic.id === 'ussr' ? 8 : 0, zIndex: 5, duration: 0.32, ease: 'back.in(2)' });

    $('tv').className = `tv tv-${topic.id}`;
    $('screen-question').dataset.era = topic.id;
    $('osd-topic').textContent = topic.id === 'ussr' ? 'СССР' : '90-Е';
    $('osd-points').textContent = String(base);
    $('tv-brand').textContent = topic.id === 'ussr' ? 'Снежинка-3' : 'SNEGOVIK';
    $('tv-content').replaceChildren();
    $('controls').replaceChildren();
    renderTimer();
    Host.hush();
    Host.outfit(topic.id);
    show('question');
    Sound.tvOn();
    if (!FX.calm) {
      gsap.from('.tv', { y: 120, scale: 0.92, duration: 0.55, ease: 'back.out(1.2)' });
      await FX.staticNoise($('tv-static'), 750);
    }
    if (!q || q.key !== key) return; // пока шли помехи, вернулись к табло
    if (cat) showCat(); else showQuestion();
  }

  function showCat() {
    q.phase = 'cat';
    $('tv-content').replaceChildren(h('div', { class: 'cat-box', html: CAT }), h('p', { class: 'cat-title' }, 'Кот в мешке!'), h('p', { class: 'cat-sub' }, `Баллы удваиваются: ${q.base} превращается в ${q.value}`));
    setControls([['Показать вопрос', showQuestion, 'main', 'Пробел']]);
    Sound.drum();
    if (FX.calm) { Host.say('Мяу! Баллы удваиваются!'); return; }
    catTl = gsap.timeline()
      .set('.cat', { y: 170 })
      .set('.cat-title, .cat-sub', { opacity: 0 })
      .to('.cat-svg', { rotation: 5, duration: 0.09, yoyo: true, repeat: 13, ease: 'sine.inOut' })
      .to('.cat', { y: 0, duration: 0.55, ease: 'back.out(2.2)', onStart: () => { Sound.meow(); Host.say(Host.line('cat'), { mood: 'shock' }); } })
      .fromTo('.cat-title', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, '<.15')
      .to('.cat-sub', { opacity: 1, duration: 0.3 })
      .to('.cat-eyes', { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.09, yoyo: true, repeat: 3, repeatDelay: 0.25 });
  }

  function showQuestion() {
    if (!q) return;
    if (catTl) { catTl.kill(); catTl = null; }
    q.phase = 'question';
    $('osd-points').textContent = q.cat ? `${q.base} × 2` : String(q.base);
    const long = q.item.q.length > 105;
    $('tv-content').replaceChildren(
      h('p', { class: `q-text${long ? ' long' : ''}`, id: 'q-text', tabindex: '-1' }, q.item.q),
      h('ul', { class: 'options', id: 'options', hidden: true }),
      h('p', { class: 'answer', id: 'answer', hidden: true }));
    setControls([['Подсказка', hint, 'ghost', 'П'], ['Показать ответ', reveal, 'main', 'Пробел'], ['К табло', backToBoard, 'quiet', 'Esc']]);
    renderTimer();
    Host.say(Host.line(q.level === 2 ? 'hard' : 'think', { era: q.topic.id }), { mood: 'think', hold: 7 });
    if (!FX.calm) gsap.from('#q-text', { y: 26, opacity: 0, duration: 0.5, ease: 'power3.out' });
    $('q-text').focus({ preventScroll: true });
    startTimer();
  }

  function hint() {
    if (!q || q.phase !== 'question' || !$('options').hidden) return;
    Sound.hint();
    const ul = $('options');
    ul.hidden = false;
    ul.replaceChildren(...q.options.map((o, i) => h('li', { class: o === q.item.a ? 'right' : 'wrong' }, h('b', {}, 'АБВГ'[i]), h('span', {}, o))));
    $('tv-content').classList.add('with-options');
    $('controls').querySelector('.btn-ghost')?.remove();
    Host.say(Host.line('hint'), { mood: 'point', hold: 5 });
    if (!FX.calm) gsap.from('#options li', { x: -40, opacity: 0, stagger: 0.09, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' });
  }

  function reveal() {
    if (!q || q.phase !== 'question') return;
    q.phase = 'answer';
    stopTimer();
    renderTimer();
    Sound.reveal();
    $('answer').textContent = q.item.a;
    $('answer').hidden = false;
    // Ответ могли открыть, пока варианты ещё выезжают
    const opts = [...$('options').children];
    if (opts.length) {
      gsap.killTweensOf(opts);
      gsap.set(opts, { clearProps: 'transform,opacity' });
    }
    $('options').classList.add('revealed');
    $('tv-content').classList.add('with-answer');
    if (!FX.calm) gsap.from('#answer', { scale: 0.5, opacity: 0, duration: 0.6, ease: 'elastic.out(1,.6)' });
    Host.say(q.item.fact, { mood: 'point' });
    const wrap = $('controls');
    wrap.className = 'controls ask';
    wrap.replaceChildren(
      h('p', { class: 'ask-title' }, `Кто ответил верно? Плюс ${points(q.value)}`),
      h('div', { class: `ask-teams${state.teams.length > 3 ? ' many' : ''}` },
        ...state.teams.map((t, i) => h('button', { type: 'button', class: 'btn btn-team', style: `--c:${t.color}`, onclick: () => award(i) }, h('span', {}, t.name), h('kbd', {}, String(i + 1)))),
        h('button', { type: 'button', class: 'btn btn-nobody', onclick: () => award(null) }, h('span', {}, 'Никто'), h('kbd', {}, '0'))));
    if (small.matches) wrap.scrollIntoView({ block: 'center', behavior: FX.calm ? 'auto' : 'smooth' });
    if (!FX.calm) gsap.from('.ask-teams .btn', { y: 30, opacity: 0, stagger: 0.06, duration: 0.3, clearProps: 'transform,opacity' });
  }

  function award(team) {
    if (!q || q.phase !== 'answer') return;
    q.phase = 'closing';
    const { key, value } = q;
    remember();
    state.played[key] = { team };
    if (team == null) {
      state.turn = (state.turn + 1) % state.teams.length;
      Sound.nobody();
      Host.say(Host.line('no', { era: q.topic.id }), { mood: 'sad' });
    } else {
      state.teams[team].score += value;
      state.turn = team; // ответил верно - выбирает следующий вопрос
      Sound.correct();
      FX.confetti(innerWidth * 0.6, innerHeight * 0.62);
      Host.say(Host.line('yes', { era: q.topic.id }), { mood: 'happy' });
    }
    save();
    $('controls').querySelectorAll('button').forEach((b) => { b.disabled = true; });
    gsap.delayedCall(team == null ? 2.2 : 2.7, () => {
      q = null;
      board();
      if (team != null) countUp(team, value);
      const last = document.querySelector(`[data-key="${key}"] .cancel`);
      if (last && !FX.calm) gsap.from(last, { scale: 3, opacity: 0, duration: 0.35, ease: 'power4.in', clearProps: 'transform,opacity', onComplete: Sound.stamp });
      if (Object.keys(state.played).length === TOTAL) gsap.delayedCall(2.4, () => { if (document.body.dataset.screen === 'board') final(); });
    });
  }

  function countUp(team, value) {
    const el = document.querySelector(`[data-team="${team}"] .team-score`);
    if (!el || FX.calm) return;
    const to = state.teams[team].score;
    const c = { v: to - value };
    gsap.to(c, { v: to, duration: 0.8, onUpdate: () => { el.textContent = Math.round(c.v); } });
    gsap.fromTo(el, { scale: 1.6 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,.5)' });
  }

  function backToBoard() {
    if (!q || (q.phase !== 'question' && q.phase !== 'cat')) return;
    if (catTl) { catTl.kill(); catTl = null; }
    stopTimer();
    q = null;
    Sound.click();
    board();
  }

  function setControls(list) {
    const wrap = $('controls');
    wrap.className = 'controls';
    $('tv-content').classList.remove('with-options', 'with-answer');
    wrap.replaceChildren(...list.map(([text, fn, kind, key]) => h('button', { type: 'button', class: `btn btn-${kind}`, onclick: () => fn() }, h('span', {}, text), h('kbd', {}, key))));
  }

  /* ---------- таймер ---------- */
  function renderTimer() {
    const t = $('timer');
    const none = !state.timer;
    t.hidden = none;
    $('timer-label').hidden = none;
    if (none) return;
    $('timer-num').textContent = q.left;
    $('ring').style.strokeDashoffset = 100 - (q.left / state.timer) * 100;
    const live = q.phase === 'question';
    t.disabled = !live;
    t.classList.toggle('low', q.left <= 10 && q.ticking);
    t.classList.toggle('waiting', live && !q.ticking && q.left > 0);
    const label = q.left === 0 ? 'Время!' : q.ticking ? 'Пауза' : 'Пуск';
    $('timer-label').textContent = live ? label : '';
    t.setAttribute('aria-label', `Таймер: ${q.left} сек. ${label}`);
  }
  function stopTimer() {
    clearInterval(tickId);
    if (q) q.ticking = false;
  }
  function toggleTimer() {
    if (!q || q.phase !== 'question' || !state.timer) return;
    Sound.pick();
    if (q.ticking) { stopTimer(); renderTimer(); return; }
    startTimer();
  }
  function startTimer() {
    if (!state.timer) return;
    clearInterval(tickId);
    if (q.left === 0) q.left = state.timer;
    q.ticking = true;
    renderTimer();
    tickId = setInterval(() => {
      q.left -= 1;
      if (q.left <= 10 && q.left > 0) Sound.tick(q.left <= 3);
      if (q.left <= 0) {
        q.left = 0;
        stopTimer();
        Sound.timeUp();
        Host.say(Host.line('timeUp'), { mood: 'shock' });
      }
      renderTimer();
    }, 1000);
  }
  // После щелчка мышью снимаем фокус, чтобы пробел открывал ответ, а не ставил паузу
  $('timer').onclick = (e) => { toggleTimer(); if (e.detail) $('timer').blur(); };

  /* ---------- финал ---------- */
  function final() {
    const list = state.teams.map((t) => ({ ...t })).sort((a, b) => b.score - a.score);
    // Одинаковый счёт - одинаковое место
    list.forEach((t) => { t.place = 1 + list.filter((x) => x.score > t.score).length; });
    const winners = list.filter((t) => t.place === 1);
    const solo = list.length === 1;
    $('final-title').textContent = solo ? 'С Новым годом!' : winners.length > 1 ? 'Ничья!' : 'Победа!';
    const top = list.slice(0, 3);
    const order = top.length === 3 ? [top[1], top[0], top[2]] : top;
    $('podium').replaceChildren(...order.map((t) => h('div', { class: `place place-${t.place}`, style: `--c:${t.color}` },
      h('p', { class: 'place-name' }, t.name), h('p', { class: 'place-score' }, points(t.score)),
      h('div', { class: 'gift' }, h('span', { class: 'gift-num' }, String(t.place))))));
    $('final-rest').replaceChildren(...list.slice(3).map((t) => h('li', { style: `--c:${t.color}` }, h('b', {}, `${t.place} место`), h('span', {}, t.name), h('span', {}, points(t.score)))));
    show('final');
    Host.outfit('ussr');
    Sound.finale();
    FX.fireworks(true);
    FX.confetti(innerWidth / 2, innerHeight * 0.5, 200);
    const names = winners.map((t) => t.name).join(' и ');
    Host.say(solo ? Host.line('solo', { name: points(list[0].score) }) : Host.line(winners.length > 1 ? 'draw' : 'win', { name: names }), { mood: 'party' });
    if (!FX.calm) {
      gsap.from('.logo-final .logo-b', { scale: 0.2, rotation: -12, opacity: 0, duration: 1, ease: 'elastic.out(1,.55)' });
      gsap.from('.place', { yPercent: 120, opacity: 0, duration: 0.7, stagger: 0.25, ease: 'back.out(1.3)', delay: 0.3 });
    }
  }

  /* ---------- окна ---------- */
  function ask(title, text, yes, fn) {
    const d = $('dlg-confirm');
    $('dlg-confirm-title').textContent = title;
    $('dlg-confirm-text').textContent = text;
    $('dlg-confirm-yes').textContent = yes;
    d.returnValue = 'no';
    d.onclose = () => { if (d.returnValue === 'yes') fn(); };
    d.showModal();
  }

  function editTeam(i) {
    if (q) return;
    const d = $('dlg-team');
    const t = state.teams[i];
    let score = t.score;
    const draw = () => { $('dlg-team-score').textContent = score; };
    $('dlg-team-name').value = t.name;
    $('dlg-team-turn').checked = state.turn === i;
    $('dlg-team-turn').disabled = state.turn === i;
    $('dlg-minus').onclick = () => { score = Math.max(0, score - 10); Sound.click(); draw(); };
    $('dlg-plus').onclick = () => { score += 10; Sound.click(); draw(); };
    draw();
    d.returnValue = 'no';
    d.onclose = () => {
      if (d.returnValue !== 'yes') return;
      remember();
      t.name = $('dlg-team-name').value.trim() || t.name;
      t.score = score;
      if ($('dlg-team-turn').checked) state.turn = i;
      save();
      renderPanels();
      renderTeams();
      $('btn-undo').disabled = false;
    };
    d.showModal();
  }
  // Enter в поле имени сохраняет, а не нажимает первую кнопку «Отмена»
  $('dlg-team-name').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('dlg-team').close('yes'); } };

  /* ---------- кнопки ---------- */
  $('btn-start').onclick = () => { Sound.intro(); setup(); };
  $('btn-resume').onclick = () => {
    const d = load();
    if (!d) return;
    state = d.state;
    history = d.history || [];
    Sound.pick();
    board();
  };
  $('btn-undo').onclick = () => {
    if (q || !history.length) return;
    state = JSON.parse(history.pop());
    save();
    Sound.click();
    board();
    Host.say(Host.line('undo'), { mood: 'point' });
  };
  $('btn-finish').onclick = () => {
    if (q) return;
    const left = TOTAL - Object.keys(state.played).length;
    if (!left) { final(); return; }
    ask('Подвести итоги?', `Ещё не сыграно вопросов: ${left}. К табло можно будет вернуться.`, 'Подвести итоги', final);
  };
  $('btn-new').onclick = () => { if (!q) ask('Начать новую игру?', 'Текущий счёт сбросится.', 'Новая игра', setup); };
  $('btn-again').onclick = () => { Sound.pick(); setup(); };
  $('btn-back-board').onclick = () => { Sound.click(); board(); };

  function toggleSound() {
    Sound.muted = !Sound.muted;
    $('btn-sound').setAttribute('aria-pressed', String(!Sound.muted));
    try { localStorage.setItem(`${KEY}-muted`, Sound.muted ? '1' : ''); } catch { /* не критично */ }
    Sound.click();
  }
  function toggleMusic() {
    Sound.music = !Sound.music;
    $('btn-music').setAttribute('aria-pressed', String(Sound.music));
    try { localStorage.setItem(`${KEY}-nomusic`, Sound.music ? '' : '1'); } catch { /* не критично */ }
    Sound.click();
  }
  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => { /* браузер запретил - играем в окне */ });
  }
  $('btn-sound').onclick = toggleSound;
  $('btn-music').onclick = toggleMusic;
  $('btn-full').onclick = toggleFull;
  $('btn-full').hidden = !document.documentElement.requestFullscreen;
  try { if (localStorage.getItem(`${KEY}-nomusic`)) toggleMusic(); } catch { /* не критично */ }
  try { if (localStorage.getItem(`${KEY}-muted`)) toggleSound(); } catch { /* не критично */ }

  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]') || e.target.matches('input')) return;
    // e.code не зависит от раскладки: русская и английская работают одинаково
    if (e.code === 'KeyM') { toggleSound(); return; }
    if (e.code === 'KeyN') { toggleMusic(); return; }
    if (e.code === 'KeyF') { toggleFull(); return; }
    if (!q) return;
    if (e.code === 'Space') {
      if (e.target.matches('button')) return; // кнопка в фокусе нажмётся сама
      e.preventDefault();
      if (q.phase === 'cat') showQuestion(); else reveal();
    } else if (e.code === 'KeyG') hint(); // «П» в русской раскладке
    else if (e.code === 'KeyT') toggleTimer();
    else if (e.code === 'Escape') backToBoard();
    else if (/^(Digit|Numpad)\d$/.test(e.code)) {
      const n = +e.code.slice(-1);
      if (n === 0) award(null);
      else if (n <= state.teams.length) award(n - 1);
    }
  });

  intro();
})();
