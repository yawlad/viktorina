/* Ведущий - Дед Мороз. На 90-е переодевается в малиновый пиджак. */
window.Host = (() => {
  const root = document.getElementById('host');
  const art = document.getElementById('host-art');
  const bubble = document.getElementById('bubble-box');
  const bubbleText = document.getElementById('bubble-text');
  const calm = window.FX.calm;

  /* ---------- рисунок ---------- */
  const flake = (x, y, s, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M0-12V12M-10.400-6 10.400 6M-10.400 6 10.400-6M-3-10 0-7 3-10M-3 10 0 7 3 10M-10-2.400-6-3.500-7.200-7.600M10 2.400 6 3.500 7.200 7.600M-10 2.400-6 3.500-7.200 7.600M10-2.400 6-3.500 7.200-7.600"/></g>`;

  const quad = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;

  /* Пушистая опушка вдоль кривой: белые комочки, под ними голубая тень */
  function fur(x0, y0, cx, cy, x1, y1, r, n) {
    let back = '';
    let front = '';
    for (let i = 0; i <= n; i++) {
      const x = quad(x0, cx, x1, i / n).toFixed(1);
      const y = quad(y0, cy, y1, i / n);
      const k = r * [1, 0.88, 1.06, 0.92][i % 4];
      back += `<circle cx="${x}" cy="${(y + r * 0.28).toFixed(1)}" r="${k.toFixed(1)}"/>`;
      front += `<circle cx="${x}" cy="${y.toFixed(1)}" r="${(k * 0.93).toFixed(1)}"/>`;
    }
    return `<g fill="#bccde8">${back}</g><g fill="#fff">${front}</g>`;
  }

  /* Золотая цепь: звенья разложены по кривой через равные промежутки и повёрнуты вдоль неё */
  function chain() {
    const cubic = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d;
    const pts = [];
    for (let k = 0; k <= 200; k++) {
      const t = k / 200;
      pts.push([cubic(128, 110, 138, 170, t), cubic(196, 248, 280, 281, t)]);
    }
    const half = [];
    let walked = 0;
    let next = 0;
    for (let k = 1; k < pts.length; k++) {
      const dx = pts[k][0] - pts[k - 1][0];
      const dy = pts[k][1] - pts[k - 1][1];
      walked += Math.hypot(dx, dy);
      if (walked >= next) { half.push([pts[k][0], pts[k][1], (Math.atan2(dy, dx) * 180) / Math.PI]); next += 8.6; }
    }
    const link = ([x, y, a], i) => (i % 2
      ? `<ellipse transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})" rx="6.200" ry="2.200" fill="#ffe27a" stroke="#a86a08" stroke-width="1.200"/>`
      : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})" fill="none"><ellipse rx="7" ry="5" stroke="#a86a08" stroke-width="5"/><ellipse rx="7" ry="5" stroke="#ffcf3d" stroke-width="3"/><path d="M-4-4.600Q0-6 4-4.600" stroke="#fff6cf" stroke-width="1.400" stroke-linecap="round"/></g>`);
    const left = half.map(link).join('');
    return `${left}<g transform="translate(340 0) scale(-1 1)">${left}</g>`;
  }

  const strands = (d, c = '#b4c6e6', w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  /* Рука нарисована один раз, вторая - зеркально */
  const sleeve = `
    <path d="M118 200q-44 12-68 58l34 34q26-20 46-38z" class="coat"/>
    <path d="M118 200q-44 12-68 58l34 34q26-20 46-38z" fill="url(#armShade)"/>
    <path d="M100 222q-12 8-20 22M112 236q-12 8-20 20" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="3" stroke-linecap="round"/>`;
  const mitten = `
    <g class="only-ussr">
      <path d="M58 270 82 294q-2 22-20 28-20 6-32-8-10-14 0-28 10-14 28-16z" fill="#1d5fae"/>
      <path d="M58 272q14-10 22 0 6 10-6 18-10 4-18-4z" fill="#2a74cc"/>
      <path d="M34 300q2 14 18 18" fill="none" stroke="#123f78" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      ${flake(50, 300, 0.75, '#dff0ff')}
      ${fur(50, 260, 66, 276, 84, 292, 11, 5)}
    </g>`;
  const along = (body) => `<g transform="translate(67 275) rotate(43)">${body}</g>`;
  const wrist = '<rect x="-14" y="2" width="28" height="18" rx="5" fill="#f0b08c"/>';
  const cuff = '<rect x="-23" y="-6" width="46" height="13" rx="5" fill="#f4f6fb"/><path d="M-20 5H20" stroke="#c4cde0" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="0" r="2.600" fill="url(#gold)"/>';
  const watch = '<rect x="-15.500" y="9" width="31" height="9" rx="3" fill="url(#gold)" stroke="#a86a08" stroke-width="1.200"/><path d="M-11 9v9M11 9v9" stroke="#a86a08" stroke-width="1.200"/><circle cx="0" cy="13.500" r="8.500" fill="url(#gold)" stroke="#a86a08" stroke-width="1.500"/><circle cx="0" cy="13.500" r="5.600" fill="#fff"/><path d="M0 13.500V9.800M0 13.500h2.800" stroke="#22222c" stroke-width="1.400" stroke-linecap="round"/>';
  // Расслабленная кисть: ладонь, четыре пальца, большой палец, перстень
  const hand = `
    <rect x="11" y="20" width="11" height="22" rx="5.500" transform="rotate(-16 16 22)" fill="#f3b691" stroke="#d08a66" stroke-width="1.300"/>
    <rect x="-18" y="18" width="34" height="24" rx="10" fill="url(#skinHand)"/>
    ${[-18, -9.5, -1, 7.5].map((x, i) => `<rect x="${x}" y="30" width="8.800" height="${[17, 20, 20, 17][i]}" rx="4.400" fill="#f6be9b" stroke="#d08a66" stroke-width="1.300"/>`).join('')}
    <rect x="-17" y="22" width="32" height="14" rx="7" fill="#f6be9b"/>
    <rect x="-10" y="37" width="9.800" height="5" rx="1.800" fill="url(#gold)" stroke="#a86a08" stroke-width="1"/>`;
  // Кулак, сжимающий телефон: ладонь за трубкой, пальцы поверх неё
  const palm = '<rect x="270" y="272" width="36" height="42" rx="13" fill="url(#skinHand)"/>';
  const grip = `
    ${[277, 286, 295, 304].map((y, i) => `<rect x="${282 + (i === 3 ? 2 : 0)}" y="${y}" width="${[29, 31, 30, 26][i]}" height="9.800" rx="4.900" fill="#f6be9b" stroke="#d08a66" stroke-width="1.300"/>`).join('')}
    <rect x="296" y="285.500" width="5.500" height="10.800" rx="1.800" fill="url(#gold)" stroke="#a86a08" stroke-width="1"/>
    <rect x="268" y="270" width="12" height="27" rx="6" transform="rotate(14 274 283)" fill="#f6be9b" stroke="#d08a66" stroke-width="1.300"/>`;

  const mirror = (s) => `<g transform="translate(340 0) scale(-1 1)">${s}</g>`;

  const sack = `
    <g class="only-ussr">
      <path d="M50 330V296q0-13 12-13t12 11" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M50 330V296q0-13 12-13t12 11" fill="none" stroke="#e0323a" stroke-width="9" stroke-dasharray="7 8"/>
      <g transform="rotate(-9 26 322)"><path d="M6 306h40v36H6z" fill="#2fa58e"/><path d="M22 306h8v36h-8zM6 318h40v7H6z" fill="#ffd34d"/><path d="M26 306q-16-14-15-3 2 5 15 3 14 2 15-3 1-11-15 3z" fill="none" stroke="#ffd34d" stroke-width="4"/></g>
      <circle cx="84" cy="328" r="13" fill="#ff9a2e"/><path d="M84 316q7-8 13-3-4 7-13 3z" fill="#3f9a52"/>
      <path d="M12 342q42-16 86 0 16 38 8 74-4 12-18 12H20q-14 0-17-12-6-38 9-74z" fill="#8a5a35"/>
      <path d="M12 342q42-16 86 0l-3 12q-40-14-80 0z" fill="#a8744a"/><path d="M14 352q40-13 82 0" fill="none" stroke="#f2d9a2" stroke-width="4" stroke-dasharray="7 4"/>
      <path d="M24 366q-6 26 0 50M88 364q4 26-2 52" fill="none" stroke="#5f3b20" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      <path d="M34 378h30v28H34z" fill="#c8343a"/><path d="M34 378h30v28H34z" fill="none" stroke="#f2d9a2" stroke-width="2.400" stroke-dasharray="5 3"/>${flake(49, 392, 0.8)}
    </g>
    <g class="only-90">
      <path d="M22 352q0-24 27-24t27 24" fill="none" stroke="#1d2f70" stroke-width="6"/><path d="M30 356q0-20 19-20t19 20" fill="none" stroke="#2f57c4" stroke-width="5"/>
      <rect x="2" y="350" width="104" height="78" rx="9" fill="#eef1f8"/><rect x="2" y="350" width="104" height="78" rx="9" fill="url(#plaid)"/>
      <path d="M8 362h92" stroke="#1d2f70" stroke-width="5" stroke-linecap="round"/><path d="M9 362h90" stroke="#ffd34d" stroke-width="2" stroke-dasharray="3 3"/><rect x="18" y="360" width="6" height="12" rx="2" fill="#ffcf3d" stroke="#a86a08" stroke-width="1"/>
    </g>`;

  const staff = `
    <g class="only-ussr">
      <circle cx="293" cy="96" r="56" fill="url(#glow)"/>
      <path d="M293 122V424" stroke="#8fb9e0" stroke-width="12" stroke-linecap="round"/><path d="M291 122V424" stroke="#eaf5ff" stroke-width="7" stroke-linecap="round"/>
      <path d="M287 150l12 12M287 176l12 12M287 202l12 12M287 228l12 12M287 254l12 12M287 330l12 12M287 356l12 12M287 382l12 12M287 408l12 12" stroke="#4aa3e0" stroke-width="5"/>
      <path d="M281 132h24l-5 12h-14z" fill="#ffd34d"/><circle cx="293" cy="130" r="6" fill="#ff5a4f"/>
      <g transform="translate(293 94)"><path d="M0-42 8-15 33-27 18-3 42 9 15 11 20 38 0 20-20 38-15 11-42 9-18-3-33-27-8-15Z" fill="#a9dcff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M0-42 8-15 0 0-8-15ZM42 9 15 11 0 0 18-3ZM20 38 0 20 0 0 15 11ZM-20 38-15 11 0 0 0 20ZM-42 9-18-3 0 0-15 11Z" fill="#fff" opacity=".45"/><circle r="8" fill="#fff"/><circle r="4" fill="#5fb6e8"/></g>
    </g>`;

  const phone = `
    <g transform="rotate(6 292 290)">
      <path d="M302 236v-44" stroke="#101016" stroke-width="7" stroke-linecap="round"/><path d="M300 232v-38" stroke="#4b4b58" stroke-width="2" stroke-linecap="round"/>
      <rect x="274" y="226" width="36" height="84" rx="7" fill="#22222c"/><rect x="274" y="226" width="7" height="84" rx="3.500" fill="#4a4a58"/>
      <path d="M284 233h20" stroke="#0b0b10" stroke-width="4" stroke-dasharray="3 2"/><rect x="283" y="241" width="22" height="13" rx="2" fill="#a6f08a"/><path d="M286 247h12" stroke="#2f6b22" stroke-width="2.500" stroke-dasharray="3 1.500"/>
      <path d="M285 262h18M285 270h18M285 278h18" stroke="#e8e8f0" stroke-width="4.500" stroke-dasharray="4.500 2.250"/>
    </g>`;

  const coatPath = 'M118 196q52-26 104 0 24 60 38 182-90 26-180 0 14-122 38-182z';
  const jacketPath = 'M118 196q52-26 104 0 22 56 34 166-86 24-172 0 12-110 34-166z';
  const hem = Array.from({ length: 11 }, (_, i) => {
    const t = 0.04 + (i / 10) * 0.92;
    return `<path transform="translate(${quad(84, 170, 256, t).toFixed(1)} ${quad(350, 376, 350, t).toFixed(1)})" d="M0-6 5 0 0 6-5 0z"/>`;
  }).join('');

  art.innerHTML = `
  <span class="breath"><svg viewBox="0 0 340 440" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="skin" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#ffe0c6"/><stop offset=".7" stop-color="#f8bf9b"/><stop offset="1" stop-color="#e29a74"/></radialGradient>
      <linearGradient id="skinHand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcfb0"/><stop offset="1" stop-color="#e9a27e"/></linearGradient>
      <radialGradient id="nose" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffc0ae"/><stop offset=".5" stop-color="#ff8a75"/><stop offset="1" stop-color="#dd5a4c"/></radialGradient>
      <radialGradient id="blush"><stop offset="0" stop-color="#ff5f55" stop-opacity=".7"/><stop offset="1" stop-color="#ff5f55" stop-opacity="0"/></radialGradient>
      <radialGradient id="iris"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#1f5fae"/></radialGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#cfeeff" stop-opacity=".75"/><stop offset="1" stop-color="#cfeeff" stop-opacity="0"/></radialGradient>
      <linearGradient id="beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1f6ff"/><stop offset="1" stop-color="#cbdaf2"/></linearGradient>
      <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <linearGradient id="armShade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#ffc930"/><stop offset="1" stop-color="#c17d0c"/></linearGradient>
      <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0d14"/><stop offset="1" stop-color="#4b3a63"/></linearGradient>
      <pattern id="plaid" width="26" height="26" patternUnits="userSpaceOnUse" x="2" y="350"><path d="M0 6h26M0 19h26" stroke="#2b4fb8" stroke-width="5" opacity=".75"/><path d="M6 0v26M19 0v26" stroke="#d8343c" stroke-width="4" opacity=".7"/></pattern>
    </defs>
    <ellipse cx="160" cy="427" rx="150" ry="11" fill="#0a1230" opacity=".32"/>
    ${sack}

    <g class="only-ussr">
      ${[0, 1].map((k) => { const b = '<path d="M114 384h46v34q0 10-10 10h-46q-15 0-13-13 2-11 23-16z" fill="#8d93a8"/><path d="M92 420q30 6 68 0v-2 6q0 4-8 4h-50q-9 0-10-8z" fill="#5f6579"/><path d="M116 410q14 4 28 1" stroke="#a9afc2" stroke-width="3" fill="none" stroke-linecap="round"/>'; return k ? mirror(b) : b; }).join('')}
    </g>
    <g class="only-90">
      ${[0, 1].map((k) => { const b = '<path d="M108 346h61v64h-54z" fill="#22243a"/><path d="M136 366l2 42" stroke="#0f1020" stroke-width="3"/><path d="M116 404h46v14q0 10-10 10h-48q-14 0-12-12 2-8 24-12z" fill="#fff"/><path d="M92 419h70v3q0 6-8 6h-52q-10 0-10-9z" fill="#c9d1e2"/><path d="M126 406l-9 12M138 406l-7 12" stroke="#d8343c" stroke-width="4"/>'; return k ? mirror(b) : b; }).join('')}
    </g>

    <g class="only-ussr">
      <path d="${coatPath}" class="coat"/><path d="${coatPath}" fill="url(#shade)"/>
      <path d="M126 320q-12 28-16 62M214 320q12 28 16 62M144 326q-4 26-4 60M196 326q4 26 4 60" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>
      ${flake(112, 338, 0.85)}${flake(228, 338, 0.85)}
      <path d="M85 340q85 26 170 0M83 360q87 26 174 0" fill="none" stroke="#ffcf4d" stroke-width="2.600"/><g fill="#ffcf4d">${hem}</g>
      ${fur(170, 206, 170, 290, 170, 384, 12, 13)}${fur(82, 378, 170, 404, 258, 378, 12, 15)}
      <path d="M92 292q78 24 156 0l4 26q-82 24-164 0z" fill="#1c5aa3"/><path d="M92 295q78 24 156 0M89 315q81 24 162 0" fill="none" stroke="#ffcf4d" stroke-width="2.600"/>
      <path d="M104 307l6-5 6 5-6 5zM124 311l6-5 6 5-6 5zM204 311l6-5 6 5-6 5zM224 307l6-5 6 5-6 5z" fill="#ffcf4d"/>
      <path d="M192 322q8 18 4 36M200 320q12 18 10 34" fill="none" stroke="#ffcf4d" stroke-width="3"/><path d="M191 356h10l2 16h-14zM205 352h10l2 16h-14z" fill="url(#gold)"/>
      <rect x="150" y="294" width="40" height="34" rx="7" fill="url(#gold)" stroke="#a86a08" stroke-width="2"/><rect x="156" y="300" width="28" height="22" rx="4" fill="#1c5aa3"/>${flake(170, 311, 0.72)}
    </g>
    <g class="only-90">
      <path d="${jacketPath}" class="coat"/><path d="${jacketPath}" fill="url(#shade)"/>
      <path d="M128 190h84L170 322z" fill="#16161f"/><path d="M150 268q20 10 40 0M156 284q14 7 28 0" fill="none" stroke="#33333f" stroke-width="2.500"/>
      ${[0, 1].map((k) => { const b = '<path d="M136 190 121 222l7 28 13-3-6 13 35 62-32-94z" fill="#8c0c3c"/><path d="M121 222l7 28 13-3-6 13 35 62" fill="none" stroke="#5e0628" stroke-width="2.500" stroke-linejoin="round"/><path d="M100 334h36v8q-18 5-37 1z" fill="#8c0c3c"/><path d="M99 334h37" stroke="#5e0628" stroke-width="2.500" stroke-linecap="round"/>'; return k ? mirror(b) : b; }).join('')}
      <path d="M170 322v50" stroke="#5e0628" stroke-width="3"/>
      <circle cx="179" cy="336" r="6" fill="url(#gold)" stroke="#a86a08" stroke-width="1.500"/><circle cx="179" cy="357" r="6" fill="url(#gold)" stroke="#a86a08" stroke-width="1.500"/>
    </g>

    <g class="lift"><g id="h-armR">
      ${mirror(sleeve)}
      ${staff}
      ${mirror(mitten)}
      <g class="only-90">${mirror(along(wrist + cuff))}${palm}${phone}${grip}</g>
    </g></g>
    <g class="lift"><g id="h-armL">
      ${sleeve}
      ${mitten}
      <g class="only-90">${along(wrist + hand + watch + cuff)}</g>
    </g></g>

    <g class="only-90">${chain()}
      <circle cx="170" cy="299" r="17" fill="url(#gold)" stroke="#a86a08" stroke-width="2"/><circle cx="170" cy="299" r="12.500" fill="none" stroke="#a86a08" stroke-width="1.200"/>${flake(170, 299, 0.8, '#8f5706')}<path d="M159 290q4-6 10-7" stroke="#fff" stroke-width="2.500" stroke-linecap="round" fill="none"/>
    </g>

    <g class="lift"><g id="h-head">
      <path d="M114 104q-18 48-2 92h116q16-44-2-92z" fill="#d5e1f4"/>
      <ellipse cx="170" cy="136" rx="54" ry="50" fill="url(#skin)"/>
      <path class="only-ussr" d="M122 132l-7-3M122 138l-8 1M218 132l7-3M218 138l8 1" stroke="#d58c69" stroke-width="2" stroke-linecap="round"/>
      <circle cx="131" cy="153" r="17" fill="url(#blush)"/><circle cx="209" cy="153" r="17" fill="url(#blush)"/>
      <g id="h-beard">
        <g class="only-ussr">
          <path d="M110 122C96 152 98 180 105 198 100 210 107 224 116 230 114 243 124 256 135 260 138 271 153 283 170 293 187 283 202 271 206 260 217 256 227 243 225 230 234 224 241 210 236 198 243 180 245 152 231 122 226 150 212 162 200 164 180 156 160 156 140 164 128 162 116 150 110 122Z" fill="#b9cbe8"/>
          <path d="M112 122C100 150 102 176 108 196 104 206 110 220 118 226 116 238 126 250 136 254 138 266 153 277 170 287 187 277 202 266 204 254 214 250 224 238 222 226 230 220 236 206 232 196 238 176 240 150 228 122 224 146 212 160 200 162 180 154 160 154 140 162 128 160 116 146 112 122Z" fill="url(#beard)"/>
          ${strands('M118 172Q116 200 130 222M130 184Q130 214 146 242M146 198Q146 230 161 260M170 206Q166 240 170 274M194 198Q194 230 179 260M210 184Q210 214 194 242M222 172Q224 200 210 222')}
          ${strands('M124 180Q124 206 138 230M138 194Q140 224 154 252M158 206Q157 236 166 262M182 206Q183 236 174 262M202 194Q200 224 186 252M216 180Q216 206 202 230', '#fff', 3)}
          ${strands('M136 254q8 2 10-6M204 254q-8 2-10-6M118 226q8 2 10-6M222 226q-8 2-10-6', '#a3b8dd')}
        </g>
        <g class="only-90">
          <path d="M110 122C96 152 98 178 106 194 103 208 110 220 121 223 125 237 137 244 147 243 154 253 163 257 170 258 177 257 186 253 193 243 203 244 215 237 219 223 230 220 237 208 234 194 242 178 244 152 230 122 226 150 212 162 200 164 180 156 160 156 140 164 128 162 116 150 110 122Z" fill="#b9cbe8"/>
          <path d="M112 122C100 150 102 174 109 191 107 204 113 215 123 218 127 231 138 238 149 237 156 247 164 250 170 251 176 250 184 247 191 237 202 238 213 231 217 218 227 215 233 204 231 191 238 174 240 150 228 122 224 146 212 160 200 162 180 154 160 154 140 162 128 160 116 146 112 122Z" fill="url(#beard)"/>
          ${strands('M118 172Q117 192 128 208M130 184Q131 206 144 224M147 198Q148 218 158 236M170 206V240M193 198Q192 218 182 236M210 184Q209 206 196 224M222 172Q223 192 212 208')}
          ${strands('M124 180Q125 200 136 216M139 194Q141 212 152 230M159 206Q159 222 164 236M181 206Q181 222 176 236M201 194Q199 212 188 230M216 180Q215 200 204 216', '#fff', 3)}
        </g>
      </g>
      <g id="h-mouth"><path d="M156 178Q170 184 184 178 183 199 170 199 157 199 156 178Z" fill="#6d1723"/><path d="M159 180Q170 185 181 180L180 185Q170 189 160 185Z" fill="#fff"/><path class="only-90" d="M172 182.600l6-.900v5l-6 .800z" fill="#ffcf3d"/><path d="M161 194q9 6 18 0-2 5-9 5t-9-5z" fill="#ff8a8a"/></g>
      <path d="M170 167C160 152 142 154 130 164 120 172 108 172 101 162 102 183 124 194 144 190 158 188 167 180 170 172 173 180 182 188 196 190 216 194 238 183 239 162 232 172 220 172 210 164 198 154 180 152 170 167Z" fill="#fff" stroke="#b9cbe8" stroke-width="2" stroke-linejoin="round"/>
      ${strands('M162 170Q148 164 134 172M158 178Q142 178 126 178M178 170Q192 164 206 172M182 178Q198 178 214 178', '#c3d3ec', 2.2)}
      <g id="h-eyes">
        <ellipse cx="149" cy="133" rx="11" ry="12" fill="#fff"/><ellipse cx="191" cy="133" rx="11" ry="12" fill="#fff"/>
        <g id="h-pupils"><circle cx="149" cy="134" r="7" fill="url(#iris)"/><circle cx="191" cy="134" r="7" fill="url(#iris)"/><circle cx="149" cy="134" r="3.400" fill="#0d1a33"/><circle cx="191" cy="134" r="3.400" fill="#0d1a33"/><circle cx="151.500" cy="131" r="2.200" fill="#fff"/><circle cx="193.500" cy="131" r="2.200" fill="#fff"/></g>
        <path d="M137 130q12-14 24 0M179 130q12-14 24 0" fill="none" stroke="#a8603f" stroke-width="3" stroke-linecap="round"/>
        <path d="M141 147q8 4 16 0M183 147q8 4 16 0" fill="none" stroke="#dc9470" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g id="h-smile-eyes" fill="none" stroke="#5b3426" stroke-width="4.500" stroke-linecap="round" opacity="0"><path d="M138 136q11-14 22 0M180 136q11-14 22 0"/></g>
      <path d="M170 142q-13 0-15 12 0 11 15 11t15-11q-2-12-15-12z" fill="url(#nose)"/><ellipse cx="165" cy="149" rx="4.500" ry="3.200" fill="#fff" opacity=".75"/>
      <g class="only-90"><path d="M164 127q6-4 12 0" fill="none" stroke="url(#gold)" stroke-width="3.500"/>
        <path d="M121 122q24-6 44 1 1 26-20 27-22 0-24-28zM219 122q-24-6-44 1-1 26 20 27 22 0 24-28z" fill="url(#lens)" stroke="#e9b22a" stroke-width="3" stroke-linejoin="round"/>
        <path d="M130 127l12-1-12 17zM184 127l12-1-12 17z" fill="#fff" opacity=".45"/></g>
      <g id="h-brows"><path class="only-ussr" d="M132 121C132 108 150 103 164 112 160 115 156 115 152 116 146 115 140 117 132 121ZM208 121C208 108 190 103 176 112 180 115 184 115 188 116 194 115 200 117 208 121Z" fill="#fff" stroke="#c3d3ec" stroke-width="1.600" stroke-linejoin="round"/></g>
      <g id="h-hat">
        <path d="M112 88Q110 26 170 20q60 6 58 68z" class="coat"/><path d="M112 88Q110 26 170 20q60 6 58 68z" fill="url(#shade)"/>
        <path d="M138 40q-12 16-12 36M202 40q12 16 12 36" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>
        <g class="only-ussr"><path d="M114 72q56 12 112 0" fill="none" stroke="#ffcf4d" stroke-width="2.600"/><g fill="#ffcf4d"><circle cx="124" cy="67" r="2.500"/><circle cx="142" cy="70" r="2.500"/><circle cx="198" cy="70" r="2.500"/><circle cx="216" cy="67" r="2.500"/></g>${flake(170, 52, 1.15)}${flake(138, 58, 0.55)}${flake(202, 58, 0.55)}</g>
        <text class="only-90 hat-text" x="170" y="68" text-anchor="middle" fill="url(#gold)" stroke="#8f5706" stroke-width=".8">ДМ</text>
        ${fur(108, 88, 170, 98, 232, 88, 12.5, 12)}
        ${fur(163, 20, 170, 8, 177, 20, 9, 3)}
        <g class="only-ussr"><circle cx="170" cy="93" r="11" fill="#1c5aa3" stroke="#ffcf4d" stroke-width="2.500"/>${flake(170, 93, 0.6)}</g>
      </g>
    </g></g>
  </svg></span>`;

  const $ = (s) => art.querySelector(s);
  const el = { head: $('#h-head'), armL: $('#h-armL'), armR: $('#h-armR'), mouth: $('#h-mouth'), eyes: $('#h-eyes'), smile: $('#h-smile-eyes'), brows: $('#h-brows'), pupils: $('#h-pupils'), beard: $('#h-beard') };

  gsap.set(el.head, { svgOrigin: '170 196' });
  gsap.set(el.beard, { svgOrigin: '170 160' });
  gsap.set(el.armL, { svgOrigin: '112 214' });
  gsap.set(el.armR, { svgOrigin: '228 214' });
  gsap.set(el.mouth, { svgOrigin: '170 180', scaleY: 0.34 });
  gsap.set(el.eyes, { svgOrigin: '170 133' });

  if (!calm) {
    // Двигаем части рисунка, а не растягиваем всю фигуру: от растяжения мелкие узоры дрожали
    gsap.to(art.querySelectorAll('.lift'), { y: -2, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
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
        .to(el.brows, { y: -2, duration: 0.2 }, 0.1)
        .to(art, { y: '-9%', duration: 0.24, yoyo: true, repeat: name === 'party' ? 9 : 5, ease: 'power2.out' }, 0.1)
        .to(el.head, { rotation: 6, duration: 0.24, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0.1)
        .to([el.armL, el.armR], { rotation: 0, duration: 0.5, ease: 'power2.inOut' });
    } else if (name === 'sad') {
      tl.to(el.brows, { y: 4, duration: 0.3 }, 0)
        .fromTo(el.head, { rotation: -6 }, { rotation: 6, duration: 0.32, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.1)
        .to(el.head, { rotation: 0, duration: 0.3 });
    } else if (name === 'think') {
      tl.to(el.head, { rotation: -7, duration: 0.6, ease: 'power2.out' }, 0).to(el.brows, { y: -3, duration: 0.4 }, 0.1);
    } else if (name === 'point') {
      tl.to(el.armL, { rotation: 60, duration: 0.35, ease: 'back.out(2)' }, 0.1).to(el.armL, { rotation: 0, duration: 0.5 }, 1.6);
    } else if (name === 'shock') {
      tl.to(el.brows, { y: -4, duration: 0.15 }, 0)
        .to(art, { y: '-6%', duration: 0.16, yoyo: true, repeat: 1 }, 0)
        .to([el.armL], { rotation: 60, duration: 0.2 }, 0).to([el.armL], { rotation: 0, duration: 0.5 }, 1.3);
    }
  }

  let typing = null;
  let hideCall = null;
  function hush() {
    clearTimeout(typing);
    if (hideCall) hideCall.kill();
    gsap.killTweensOf(el.mouth);
    gsap.to(el.mouth, { scaleY: 0.34, duration: 0.1 });
    gsap.to(bubble, { autoAlpha: 0, scale: 0.9, duration: 0.18 });
  }

  /* Реплика печатается по буквам, рот двигается в такт. hold - сколько секунд висит (0 - не исчезает). */
  function say(text, { mood: m, hold = 0 } = {}) {
    clearTimeout(typing);
    if (hideCall) hideCall.kill();
    if (m) mood(m);
    // Невидимый остаток текста держит размер пузыря постоянным
    bubbleText.innerHTML = '<span></span><span class="ghost"></span>';
    const [shown, ghost] = bubbleText.children;
    ghost.textContent = text;
    gsap.killTweensOf(bubble);
    gsap.fromTo(bubble, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' });
    const finish = () => {
      clearTimeout(typing);
      shown.textContent = text;
      ghost.textContent = '';
      gsap.to(el.mouth, { scaleY: 0.34, duration: 0.12 });
      if (hold) hideCall = gsap.delayedCall(hold, hush);
    };
    if (calm) { finish(); return; }
    // Рот и голос идут по гласным: сколько слогов в тексте, столько и «бебебе»
    const OPEN = { а: 1.25, я: 1.25, о: 1.05, ё: 1.05, э: 0.95, е: 0.9, ы: 0.65, и: 0.6, у: 0.5, ю: 0.5 };
    let i = 0;
    let from = 0; // начало текущей фразы
    let spoken = 0;
    const step = () => {
      const ch = text[i].toLowerCase();
      i += 1;
      shown.textContent = text.slice(0, i);
      ghost.textContent = text.slice(i);
      const now = performance.now();
      if (OPEN[ch] && now - spoken > 74) {
        spoken = now;
        const len = text.slice(from).search(/[.!?]/);
        const pos = len > 0 ? Math.min(1, (i - from) / len) : 0.5;
        const mark = len > 0 ? text[from + len] : '.';
        // Вопрос уходит вверх, восклицание звонче, обычная фраза плавно опускается
        const pitch = mark === '?' ? 0.92 + 0.65 * pos * pos : mark === '!' ? 1.12 + 0.22 * Math.sin(pos * 9) : 1.1 - 0.22 * pos;
        window.Sound.syllable(ch, { hard: /[дтнлсз]/i.test(text[i - 2] || ''), pitch, era: root.dataset.era });
        gsap.timeline().to(el.mouth, { scaleY: OPEN[ch], duration: 0.035 }).to(el.mouth, { scaleY: 0.36, duration: 0.04 });
      }
      if (i >= text.length) { finish(); return; }
      let wait = 25;
      if (/[.!?]/.test(ch)) { from = i; if (text[i] === ' ') wait = 150; } else if (ch === ',' || ch === ':') wait = 85;
      typing = setTimeout(step, wait);
    };
    step();
  }

  /* Реплика из колоды: пока не прозвучат все, ни одна не повторится */
  const decks = {};
  function line(key, { era = '', name = '' } = {}) {
    const id = key + era;
    if (!decks[id] || !decks[id].length) {
      const set = window.PHRASES[key];
      decks[id] = gsap.utils.shuffle([...set.any, ...(set[era] || [])]);
    }
    return decks[id].pop().replaceAll('{name}', () => name);
  }

  return { say, line, mood, hush, outfit(era) { root.dataset.era = era; } };
})();
