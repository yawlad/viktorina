/* Новогодний двор: панельные дома, ёлка, фонарь, заснеженная «копейка». Плюс гирлянда. */
window.Scene = (() => {
  // Свой генератор случайных чисел: двор одинаковый при каждом запуске
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const BULBS = ['#ff5a4f', '#ffd34d', '#46d3a8', '#58b4ff', '#ff86c3'];

  function house(x, y, cols, rows, cw, ch, wall, seam) {
    const w = cols * cw;
    const h = rows * ch;
    let s = `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h + 80}" fill="${wall}"/>`;
    for (let r = 0; r <= rows; r++) s += `<path d="M0 ${r * ch}H${w}" stroke="${seam}" stroke-width="2"/>`;
    for (let c = 0; c <= cols; c++) s += `<path d="M${c * cw} 0V${h}" stroke="${seam}" stroke-width="2"/>`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = rnd();
        const wx = c * cw + cw * 0.2;
        const wy = r * ch + ch * 0.22;
        const ww = cw * 0.6;
        const wh = ch * 0.52;
        const fill = lit > 0.42 ? ['#ffd27a', '#ffc15e', '#ffe3a6', '#f7a95c'][Math.floor(rnd() * 4)] : '#182544';
        const blink = lit > 0.42 && rnd() > 0.82 ? ` class="win-blink" style="animation-delay:-${(rnd() * 14).toFixed(1)}s"` : '';
        s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${fill}"${blink}/>`;
        s += `<path d="M${wx + ww * 0.55} ${wy}v${wh}" stroke="${wall}" stroke-width="3"/>`;
        s += `<path d="M${wx - 3} ${wy + wh + 2}h${ww + 6}" stroke="#e8f0ff" stroke-width="4" stroke-linecap="round"/>`;
        if (lit > 0.84) {
          for (let i = 0; i < 4; i++) {
            const col = BULBS[Math.floor(rnd() * 5)];
            s += `<circle class="bulb" cx="${wx + 6 + (i * (ww - 12)) / 3}" cy="${wy + 7 + (i % 2) * 5}" r="3.4" fill="${col}" style="animation-delay:-${(rnd() * 2).toFixed(1)}s"/>`;
          }
        }
      }
    }
    s += `<path d="M-8 2q${w * 0.2} -18 ${w * 0.45} -8t${w * 0.55 + 16} 6v8h-${w + 16}z" fill="#eef4ff"/></g>`;
    return s;
  }

  function tree() {
    const tiers = [[150, 0, 150], [215, 105, 175], [285, 225, 200], [350, 355, 215]];
    let s = '<g class="yard-tree" transform="translate(1795 545) scale(.7)"><rect x="-24" y="540" width="48" height="80" fill="#5a3826"/>';
    [...tiers].reverse().forEach(([w, y, h], i) => {
      const hw = w / 2;
      s += `<path d="M0 ${y}C${hw * 0.25} ${y + h * 0.5} ${hw * 0.6} ${y + h * 0.8} ${hw} ${y + h}Q${hw * 0.75} ${y + h + 22} ${hw * 0.5} ${y + h + 4}Q${hw * 0.25} ${y + h + 28} 0 ${y + h + 8}Q${-hw * 0.25} ${y + h + 28} ${-hw * 0.5} ${y + h + 4}Q${-hw * 0.75} ${y + h + 22} ${-hw} ${y + h}C${-hw * 0.6} ${y + h * 0.8} ${-hw * 0.25} ${y + h * 0.5} 0 ${y}Z" fill="${['#0e4a3c', '#12594a', '#176a57', '#1d7c65'][i]}"/>`;
      s += `<path d="M${-hw} ${y + h}q${hw * 0.25} 20 ${hw * 0.5} 4q${hw * 0.25} 24 ${hw * 0.5} 4" fill="none" stroke="#eaf3ff" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
    });
    tiers.forEach(([w, y, h], i) => {
      const n = 3 + i;
      for (let k = 0; k < n; k++) {
        const col = BULBS[(k + i) % 5];
        const bx = (k / (n - 1) - 0.5) * w * 0.62;
        const by = y + h * 0.72 + Math.cos((k / (n - 1) - 0.5) * 3) * 18;
        s += `<circle class="bulb" cx="${bx}" cy="${by}" r="${10 + i}" fill="${col}" style="animation-delay:-${(rnd() * 2).toFixed(1)}s"/><circle cx="${bx - 3}" cy="${by - 4}" r="3" fill="#fff" opacity=".7"/>`;
      }
    });
    s += '<g class="tree-star"><path d="M0-52 13-17 50-15 21 8 31 44 0 23-31 44-21 8-50-15-13-17Z" fill="#ff4a3d"/><path d="M0-30 8-10 28-9 12 4 18 24 0 13-18 24-12 4-28-9-8-10Z" fill="#ffd34d"/></g></g>';
    return s;
  }

  const car = `
    <g transform="translate(1130 850)">
      <ellipse cx="165" cy="118" rx="190" ry="14" fill="#8fa6cf" opacity=".5"/>
      <path d="M10 62q4-14 22-16l46-6 34-34q8-8 22-8h78q16 0 24 10l28 32 48 6q16 3 16 18v28q0 8-10 8H18q-10 0-10-10z" fill="#c8402f"/>
      <path d="M94 40 122 12q5-5 13-5h26v33zM171 7h36q10 0 16 8l22 25h-74z" fill="#223458"/>
      <path d="M10 66h318" stroke="#e9d9c4" stroke-width="4"/>
      <circle cx="318" cy="66" r="9" fill="#ffe9a8"/><rect x="8" y="58" width="9" height="16" fill="#ff7a5c"/>
      <g fill="#1a2238"><circle cx="76" cy="100" r="25"/><circle cx="262" cy="100" r="25"/></g>
      <g fill="#cfd8e8"><circle cx="76" cy="100" r="11"/><circle cx="262" cy="100" r="11"/></g>
      <path d="M100 6q10-24 48-20 50-10 74 6 16 6 12 16-60-10-134-2z" fill="#fff"/>
      <path d="M244 44q30-14 76 6l-4 4q-40-6-72-4zM12 52q26-16 64-10l-2 6q-40 0-62 8z" fill="#fff"/>
    </g>`;

  const lamp = `
    <g transform="translate(1010 470)">
      <path d="M0 40-190 460H190Z" fill="url(#cone)"/>
      <path d="M0 470V20q0-20-20-20" fill="none" stroke="#24314f" stroke-width="10" stroke-linecap="round"/>
      <path d="M-46 2q20-26 46 0z" fill="#24314f"/><ellipse cx="-22" cy="6" rx="17" ry="8" fill="#fff0c0"/>
      <path d="M-46-2q20-26 46 0-20-10-46 0z" fill="#fff"/>
    </g>`;

  function yard() {
    let stars = '';
    for (let i = 0; i < 70; i++) stars += `<circle cx="${(rnd() * 1920).toFixed(0)}" cy="${(rnd() * 460).toFixed(0)}" r="${(0.8 + rnd() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.3 + rnd() * 0.7).toFixed(2)}"/>`;
    return `
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1538"/><stop offset=".5" stop-color="#26316b"/><stop offset=".85" stop-color="#7a4f86"/></linearGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a6" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a6" stop-opacity="0"/></linearGradient>
        <linearGradient id="snow1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9ff"/><stop offset="1" stop-color="#9fb4de"/></linearGradient>
        <linearGradient id="snow2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c3d2f1"/></linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#sky)"/>${stars}
      <g transform="translate(270 0)"><circle cx="1330" cy="165" r="62" fill="#fff3cf"/><circle cx="1308" cy="150" r="11" fill="#eeddb0"/><circle cx="1350" cy="186" r="16" fill="#eeddb0"/></g>
      <g opacity=".75">${house(620, 430, 9, 6, 62, 62, '#3a4680', '#323d72')}</g>
      ${house(-40, 330, 9, 8, 74, 68, '#4b5490', '#414a82')}
      ${house(1240, 400, 10, 7, 72, 68, '#565c98', '#4a5089')}
      <path d="M0 850Q400 790 860 846T1920 830V1080H0Z" fill="url(#snow1)"/>
      ${lamp}${tree()}${car}
      <path d="M0 960Q360 890 820 962T1920 940V1080H0Z" fill="url(#snow2)"/>
    </svg>`;
  }

  /* Гирлянда на проводе вдоль верхнего края */
  function garland() {
    const spans = 8;
    const sw = 1920 / spans;
    let wire = 'M0 6';
    let bulbs = '';
    for (let i = 0; i < spans; i++) {
      const x0 = i * sw;
      wire += `Q${x0 + sw / 2} 74 ${x0 + sw} 6`;
      for (let k = 1; k < 6; k++) {
        const t = k / 6;
        const x = x0 + sw * t;
        const y = 6 * (1 - t) ** 2 + 2 * 74 * t * (1 - t) + 6 * t * t;
        const c = BULBS[(i * 5 + k) % 5];
        bulbs += `<g transform="translate(${x} ${y})"><rect x="-4" y="-2" width="8" height="8" rx="2" fill="#17352f"/><path class="bulb" style="animation-delay:-${((k * 7 + i * 3) % 10) / 5}s" d="M0 5c8 3 9 13 0 24-9-11-8-21 0-24z" fill="${c}"/></g>`;
      }
    }
    return `<svg viewBox="0 0 1920 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="${wire}" fill="none" stroke="#17352f" stroke-width="4"/>${bulbs}</svg>`;
  }

  document.getElementById('yard').innerHTML = yard();
  document.getElementById('garland').innerHTML = garland();
})();
