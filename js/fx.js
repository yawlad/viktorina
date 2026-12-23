/* Снег, конфетти, салют и телевизионные помехи - на canvas. */
window.FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back = document.getElementById('fx-back');
  const front = document.getElementById('fx-front');
  const bx = back.getContext('2d');
  const fx = front.getContext('2d');
  const TAU = Math.PI * 2;
  const PARTY = ['#f4c542', '#e23b3b', '#2fb8a6', '#ff6fb1', '#fff4d6', '#4aa8ff'];
  let W = 0;
  let H = 0;
  let U = 1; // масштаб под размер экрана
  let flakes = [];
  let bits = [];
  let rockets = [];
  let sparks = [];
  let fireworksTimer = null;
  let snowOn = true;
  let lightsOn = true;
  let drawLights = null;
  let running = false;
  let frontDirty = false;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function resize() {
    // Выше полутора не поднимаем: на 4K-телевизоре это лишняя нагрузка
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth;
    H = innerHeight;
    U = Math.max(0.6, Math.min(W / 1920, H / 1080) * 1.1);
    [[back, bx], [front, fx]].forEach(([c, x]) => {
      c.width = W * dpr;
      c.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    const n = calm ? 40 : Math.round(Math.min(170, (W * H) / 9000));
    flakes = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 4) * U, s: rnd(18, 60) * U, p: rnd(0, TAU), a: rnd(0.35, 0.95) }));
  }

  function drawSnow(dt, t) {
    bx.clearRect(0, 0, W, H);
    if (!snowOn) return;
    if (drawLights && lightsOn) drawLights(bx, t, W, H);
    bx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.s * dt;
      f.x += Math.sin(t * 0.6 + f.p) * 14 * U * dt;
      if (f.y > H + 6) { f.y = -6; f.x = rnd(0, W); }
      bx.globalAlpha = f.a;
      bx.beginPath();
      bx.arc(f.x, f.y, f.r, 0, TAU);
      bx.fill();
    }
    bx.globalAlpha = 1;
  }

  function drawFront(dt) {
    const busy = bits.length + rockets.length + sparks.length > 0;
    if (!busy && !frontDirty) return;
    fx.clearRect(0, 0, W, H);
    frontDirty = busy;
    front.style.visibility = busy ? 'visible' : 'hidden';
    bits = bits.filter((b) => b.life > 0 && b.y < H + 40);
    for (const b of bits) {
      b.vy += 620 * U * dt;
      b.vx *= 1 - 1.4 * dt;
      b.vy *= 1 - 1.1 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      b.life -= dt;
      fx.save();
      fx.translate(b.x, b.y);
      fx.rotate(b.rot);
      fx.scale(1, Math.cos(b.rot * 2.3));
      fx.globalAlpha = Math.min(1, b.life);
      fx.fillStyle = b.c;
      fx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      fx.restore();
    }
    rockets = rockets.filter((r) => {
      r.y -= r.v * dt;
      r.v *= 1 - 0.55 * dt;
      fx.globalAlpha = 0.9;
      fx.fillStyle = '#ffe9b0';
      fx.beginPath();
      fx.arc(r.x, r.y, 2.6 * U, 0, TAU);
      fx.fill();
      if (r.y > r.top) return true;
      burst(r.x, r.y);
      return false;
    });
    sparks = sparks.filter((s) => s.life > 0);
    fx.globalCompositeOperation = 'lighter';
    fx.lineCap = 'round';
    for (const s of sparks) {
      const px = s.x;
      const py = s.y;
      s.vx *= 1 - 1.5 * dt;
      s.vy = s.vy * (1 - 1.5 * dt) + 70 * U * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      fx.globalAlpha = Math.max(0, s.life / s.max);
      fx.strokeStyle = s.c;
      fx.lineWidth = s.w;
      fx.beginPath();
      fx.moveTo(px - s.vx * 0.03, py - s.vy * 0.03);
      fx.lineTo(s.x, s.y);
      fx.stroke();
    }
    fx.globalCompositeOperation = 'source-over';
    fx.globalAlpha = 1;
  }

  function burst(x, y) {
    const c = pick(PARTY);
    const c2 = pick(PARTY);
    const n = calm ? 24 : 84;
    const power = rnd(260, 420) * U;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const v = power * (i % 3 === 0 ? 0.55 : 1) * rnd(0.88, 1.08);
      const life = rnd(1.1, 1.9);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, w: rnd(1.6, 3.2) * U, c: i % 3 === 0 ? c2 : c });
    }
    window.Sound.boom();
  }

  function confetti(x = W / 2, y = H / 2, n = 130) {
    const count = calm ? 24 : n;
    for (let i = 0; i < count; i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
      const v = rnd(350, 1250) * U;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: rnd(7, 15) * U, h: rnd(4, 9) * U, rot: rnd(0, TAU), vr: rnd(-7, 7), life: rnd(2, 4), c: pick(PARTY) });
    }
    wake();
  }

  function fireworks(on) {
    clearInterval(fireworksTimer);
    fireworksTimer = null;
    if (!on) { rockets = []; return; }
    const launch = () => {
      if (document.hidden) return;
      rockets.push({ x: rnd(W * 0.12, W * 0.88), y: H * 0.8, v: rnd(620, 820) * U * 1.5, top: rnd(H * 0.1, H * 0.36) });
      wake();
    };
    launch();
    fireworksTimer = setInterval(launch, calm ? 2600 : 850);
  }

  /* Помехи при включении телевизора */
  function staticNoise(canvas, ms) {
    return new Promise((done) => {
      const c = canvas.getContext('2d');
      canvas.width = 220;
      canvas.height = 130;
      canvas.style.opacity = 1;
      const img = c.createImageData(220, 130);
      const t0 = performance.now();
      (function frame(now) {
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.random() * 235;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        c.putImageData(img, 0, 0);
        const k = (now - t0) / ms;
        canvas.style.opacity = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4);
        if (k < 1 && !calm) requestAnimationFrame(frame);
        else { canvas.style.opacity = 0; done(); }
      })(t0);
    });
  }

  /* Цикл спит, когда рисовать нечего */
  let last = 0;
  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    drawSnow(dt, now / 1000);
    drawFront(dt);
    if (snowOn || frontDirty || bits.length || rockets.length) requestAnimationFrame(loop);
    else running = false;
  }
  addEventListener('resize', resize);
  resize();
  wake();

  return {
    calm, confetti, fireworks, staticNoise,
    lights(fn) { drawLights = fn; },
    /* Что видно на экране: снег и огни двора */
    scene({ snow, yard }) { snowOn = snow; lightsOn = yard; back.style.visibility = snow ? 'visible' : 'hidden'; wake(); },
  };
})();
