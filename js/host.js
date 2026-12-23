/* Ведущий - Дед Мороз. На 90-е переодевается в малиновый пиджак. */
window.Host = (() => {
  const root = document.getElementById('host');
  const art = document.getElementById('host-art');
  const bubble = document.getElementById('bubble-box');
  const bubbleText = document.getElementById('bubble-text');
  const calm = window.FX.calm;

  const flake = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"><path d="M0-10V10M-8.700-5 8.700 5M-8.700 5 8.700-5"/></g>`;

  art.innerHTML = `
  <svg viewBox="0 0 340 440" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="skin" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ffd9bd"/><stop offset="1" stop-color="#f0ab86"/></radialGradient>
      <linearGradient id="beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d3e0f5"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
    </defs>
    <ellipse class="h-shadow" cx="170" cy="427" rx="112" ry="11" fill="#0a1230" opacity=".32"/>
    <g id="h-all">
      <g id="h-armR">
        <g class="only-ussr">
          <path d="M296 120V424" stroke="#e9f2ff" stroke-width="9" stroke-linecap="round"/>
          <path d="M296 130V424" stroke="#5fb6e8" stroke-width="9" stroke-dasharray="14 22" stroke-linecap="butt"/>
          <g transform="translate(296 98)"><path d="M0-34 9-10 34-8 14 7 21 31 0 17-21 31-14 7-34-8-9-10Z" fill="#bfe8ff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle r="6" fill="#fff"/></g>
        </g>
        <path d="M226 206q40 12 62 62l-34 26q-26-22-44-34z" class="coat"/>
        <path d="M296 262 252 298" stroke="#fff" stroke-width="24" stroke-linecap="round"/>
        <circle cx="292" cy="288" r="20" class="mitt"/><path d="M276 280q-8-14 4-18 10 0 12 14z" class="mitt"/>
      </g>
      <path d="M112 396h48v26q0 6-6 6h-44q-12 0-10-10 2-8 12-10z" fill="#7a7f92"/><path d="M228 396h-48v26q0 6 6 6h44q12 0 10-10-2-8-12-10z" fill="#7a7f92"/>
      <path d="M118 196q52-26 104 0 24 60 40 196-92 26-184 0 16-136 40-196z" class="coat"/>
      <g class="only-ussr">${flake(104, 330, 1.1)}${flake(236, 322, 1.1)}${flake(120, 372, .7)}${flake(222, 366, .7)}</g>
      <path d="M118 196q52-26 104 0 24 60 40 196-92 26-184 0 16-136 40-196z" fill="url(#shade)"/>
      <g class="only-ussr"><path d="M158 200h24v196h-24z" fill="#fff"/><path d="M76 380q94 28 188 0l3 22q-97 28-194 0z" fill="#fff"/></g>
      <path d="M91 296q79 22 158 0l4 24q-83 22-166 0z" class="belt"/><rect x="152" y="300" width="36" height="32" rx="5" fill="none" stroke="#ffd34d" stroke-width="6"/>
      <g class="only-90"><path d="M170 300 128 200l-16 8 8 46 12 2-6 12zM170 300l42-100 16 8-8 46-12 2 6 12z" fill="#7c0f3c"/><circle cx="170" cy="350" r="6" fill="#ffd34d"/><circle cx="170" cy="374" r="6" fill="#ffd34d"/><path d="M96 352h42M202 352h42" stroke="#7c0f3c" stroke-width="6"/></g>
      <g id="h-armL">
        <path d="M116 204q-42 12-64 60l32 28q26-20 46-34z" class="coat"/>
        <path d="M44 260 88 298" stroke="#fff" stroke-width="24" stroke-linecap="round"/>
        <circle cx="48" cy="288" r="20" class="mitt"/><path d="M64 280q8-14-4-18-10 0-12 14z" class="mitt"/>
      </g>
      <g id="h-head">
        <path d="M112 110q-14 50 4 84h108q18-34 4-84z" fill="#e6eefb"/>
        <ellipse cx="170" cy="136" rx="54" ry="50" fill="url(#skin)"/>
        <g id="h-beard">
          <path d="M112 126q-16 62 4 104 14 40 54 66 40-26 54-66 20-42 4-104-6 34-28 36-30-8-60 0-22-2-28-36z" fill="url(#beard)"/>
          <path d="M136 196q2 38 22 66M204 196q-2 38-22 66M170 206v56" fill="none" stroke="#b9cbe8" stroke-width="3.500" stroke-linecap="round"/>
        </g>
        <g id="h-mouth"><ellipse cx="170" cy="184" rx="15" ry="10" fill="#7e1f2b"/><path d="M160 189q10 7 20 0-3 5-10 5t-10-5z" fill="#ff8a8a"/></g>
        <path d="M170 164q-12-12-30-6-20 6-30 22 22 10 42 4 14-4 18-14 4 10 18 14 20 6 42-4-10-16-30-22-18-6-30 6z" fill="#fff" stroke="#d5e1f4" stroke-width="2"/>
        <circle cx="130" cy="150" r="11" fill="#ff7f74" opacity=".55"/><circle cx="210" cy="150" r="11" fill="#ff7f74" opacity=".55"/>
        <g id="h-eyes">
          <ellipse cx="149" cy="131" rx="10" ry="11.500" fill="#fff"/><ellipse cx="191" cy="131" rx="10" ry="11.500" fill="#fff"/>
          <g id="h-pupils"><circle cx="149" cy="132" r="6" fill="#2b5fa8"/><circle cx="191" cy="132" r="6" fill="#2b5fa8"/><circle cx="149" cy="132" r="3" fill="#10203c"/><circle cx="191" cy="132" r="3" fill="#10203c"/><circle cx="151.500" cy="129" r="2" fill="#fff"/><circle cx="193.500" cy="129" r="2" fill="#fff"/></g>
        </g>
        <g id="h-smile-eyes" fill="none" stroke="#5b3426" stroke-width="4.500" stroke-linecap="round" opacity="0"><path d="M139 134q10-13 20 0M181 134q10-13 20 0"/></g>
        <circle cx="170" cy="152" r="12.500" fill="#ff8f7c"/><circle cx="166" cy="148" r="4" fill="#fff" opacity=".6"/>
        <g class="only-90"><path d="M124 122h40l-2 14q-2 12-17 12t-19-12zM176 122h40l-2 14q-4 12-19 12t-17-12z" fill="#15151f"/><path d="M118 122h104" stroke="#15151f" stroke-width="5"/><path d="M132 128l10 0-7 11zM184 128l10 0-7 11z" fill="#fff" opacity=".35"/></g>
        <g id="h-brows" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M136 115q12-9 25-2"/><path d="M204 115q-12-9-25-2"/></g>
        <g id="h-hat">
          <path d="M112 92Q112 30 170 26q58 4 58 66z" class="coat"/>
          <path d="M112 92Q112 30 170 26q58 4 58 66z" fill="url(#shade)"/>
          <g class="only-ussr">${flake(170, 58, 1.2)}${flake(136, 70, .6)}${flake(204, 70, .6)}</g>
          <circle cx="170" cy="24" r="13" fill="#fff"/>
          <rect x="102" y="82" width="136" height="27" rx="13.500" fill="#fff"/><path d="M114 102q56 8 112 0" stroke="#d5e1f4" stroke-width="4" fill="none" stroke-linecap="round"/>
        </g>
      </g>
      <g class="only-90"><path d="M124 214q4 78 46 84 42-6 46-84" fill="none" stroke="#c98f14" stroke-width="9"/><path d="M124 214q4 78 46 84 42-6 46-84" fill="none" stroke="#ffd34d" stroke-width="7" stroke-dasharray="9 4"/><path d="M170 292l6 12 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#ffd34d" stroke="#c98f14" stroke-width="2"/></g>
    </g>
  </svg>`;

  const $ = (s) => art.querySelector(s);
  const el = { all: $('#h-all'), head: $('#h-head'), armL: $('#h-armL'), armR: $('#h-armR'), mouth: $('#h-mouth'), eyes: $('#h-eyes'), smile: $('#h-smile-eyes'), brows: $('#h-brows'), pupils: $('#h-pupils'), beard: $('#h-beard') };

  gsap.set(el.all, { svgOrigin: '170 428' });
  gsap.set(el.head, { svgOrigin: '170 196' });
  gsap.set(el.beard, { svgOrigin: '170 160' });
  gsap.set(el.armL, { svgOrigin: '112 214' });
  gsap.set(el.armR, { svgOrigin: '228 214' });
  gsap.set(el.mouth, { svgOrigin: '170 178', scaleY: 0.25 });
  gsap.set(el.eyes, { svgOrigin: '170 131' });

  if (!calm) {
    gsap.to(el.all, { scaleY: 1.012, scaleX: 0.994, duration: 1.9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(el.beard, { rotation: 1.6, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    (function blink() {
      gsap.to(el.eyes, { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: 1 });
      gsap.delayedCall(2 + Math.random() * 3.5, blink);
    })();
    (function look() {
      gsap.to(el.pupils, { x: (Math.random() - 0.5) * 7, y: (Math.random() - 0.5) * 4, duration: 0.35 });
      gsap.delayedCall(1.6 + Math.random() * 3, look);
    })();
  }

  let moodTl = null;
  function mood(name) {
    if (moodTl) moodTl.kill();
    gsap.killTweensOf([el.armL, el.armR, el.head, el.brows, art]);
    const tl = (moodTl = gsap.timeline());
    tl.to([el.armL, el.armR, el.head], { rotation: 0, duration: 0.25 }, 0)
      .to(el.brows, { y: 0, duration: 0.2 }, 0)
      .to(art, { y: 0, rotation: 0, duration: 0.2 }, 0);
    const happy = name === 'happy' || name === 'party';
    gsap.set(el.smile, { opacity: happy ? 1 : 0 });
    gsap.set(el.eyes, { opacity: happy ? 0 : 1 });
    if (calm) return;
    if (name === 'wave') {
      tl.to(el.armL, { rotation: 118, duration: 0.45, ease: 'back.out(1.6)' })
        .to(el.armL, { rotation: 92, duration: 0.24, yoyo: true, repeat: 5, ease: 'sine.inOut' })
        .to(el.armL, { rotation: 0, duration: 0.5, ease: 'power2.inOut' });
    } else if (happy) {
      tl.to(el.armL, { rotation: 125, duration: 0.3, ease: 'back.out(2)' }, 0.1)
        .to(el.armR, { rotation: -26, duration: 0.3, ease: 'back.out(2)' }, 0.1)
        .to(el.brows, { y: -5, duration: 0.2 }, 0.1)
        .to(art, { y: '-9%', duration: 0.24, yoyo: true, repeat: name === 'party' ? 9 : 5, ease: 'power2.out' }, 0.1)
        .to(el.head, { rotation: 6, duration: 0.24, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0.1)
        .to([el.armL, el.armR], { rotation: 0, duration: 0.5, ease: 'power2.inOut' });
    } else if (name === 'sad') {
      tl.to(el.brows, { y: 4, duration: 0.3 }, 0)
        .fromTo(el.head, { rotation: -6 }, { rotation: 6, duration: 0.32, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.1)
        .to(el.head, { rotation: 0, duration: 0.3 });
    } else if (name === 'think') {
      tl.to(el.head, { rotation: -7, duration: 0.6, ease: 'power2.out' }, 0).to(el.brows, { y: -6, duration: 0.4 }, 0.1);
    } else if (name === 'point') {
      tl.to(el.armL, { rotation: 60, duration: 0.35, ease: 'back.out(2)' }, 0.1).to(el.armL, { rotation: 0, duration: 0.5 }, 1.6);
    } else if (name === 'shock') {
      tl.to(el.brows, { y: -11, duration: 0.15 }, 0)
        .to(art, { y: '-6%', duration: 0.16, yoyo: true, repeat: 1 }, 0)
        .to([el.armL], { rotation: 60, duration: 0.2 }, 0).to([el.armL], { rotation: 0, duration: 0.5 }, 1.3);
    }
  }

  let typing = null;
  let hideCall = null;
  function hush() {
    clearInterval(typing);
    if (hideCall) hideCall.kill();
    gsap.killTweensOf(el.mouth);
    gsap.to(el.mouth, { scaleY: 0.25, duration: 0.1 });
    gsap.to(bubble, { autoAlpha: 0, scale: 0.9, duration: 0.18 });
  }

  /* Реплика печатается по буквам, рот двигается в такт. hold - сколько секунд висит (0 - не исчезает). */
  function say(text, { mood: m, hold = 0 } = {}) {
    clearInterval(typing);
    if (hideCall) hideCall.kill();
    if (m) mood(m);
    // Невидимый остаток текста держит размер пузыря постоянным
    bubbleText.innerHTML = '<span></span><span class="ghost"></span>';
    const [shown, ghost] = bubbleText.children;
    ghost.textContent = text;
    gsap.killTweensOf(bubble);
    gsap.fromTo(bubble, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' });
    const finish = () => {
      clearInterval(typing);
      shown.textContent = text;
      ghost.textContent = '';
      gsap.to(el.mouth, { scaleY: 0.25, duration: 0.12 });
      if (hold) hideCall = gsap.delayedCall(hold, hush);
    };
    if (calm) { finish(); return; }
    let i = 0;
    typing = setInterval(() => {
      i += 1;
      shown.textContent = text.slice(0, i);
      ghost.textContent = text.slice(i);
      if (i % 3 === 0) {
        gsap.to(el.mouth, { scaleY: 0.4 + Math.random() * 0.9, duration: 0.07 });
        if (/[а-яё]/i.test(text[i] || '')) window.Sound.blip();
      }
      if (i >= text.length) finish();
    }, 32);
  }

  return { say, mood, hush, outfit(era) { root.dataset.era = era; } };
})();
