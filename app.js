(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = new URLSearchParams(location.search).has('still');
  const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) document.documentElement.classList.add('still');
  const tall = () => innerWidth <= 820 || innerWidth <= innerHeight;

  /* время в Каспийске */
  const msk = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 180) * 6e4);
  const openNow = () => { const h = msk().getHours(), on = h >= M1.open && h < M1.close, e = $('#openNow'); e.classList.toggle('off', !on); e.textContent = on ? `Открыто до ${M1.close}:00` : `Откроемся в ${M1.open}:00`; };
  openNow(); setInterval(openNow, 6e4);

  /* снег: рисуется только на открытом варианте */
  function snow(cv, n, warm) {
    const c = cv.getContext('2d'); let w = 0, h = 0, fl = [], on = false, last = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; if (!w) return; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
      fl = Array.from({ length: Math.round(n * clamp(w * h / 9e5, .45, 1.3)) }, () => ({ x: Math.random() * w, y: Math.random() * h, z: .2 + Math.random() ** 2 * .8, p: Math.random() * 6.3 })); };
    const draw = t => { if (!on) return; const dt = Math.min(50, t - last || 16) / 1000; last = t; c.clearRect(0, 0, w, h);
      for (const f of fl) { f.y += (24 + f.z * 84) * dt; f.x += Math.sin(t / 1900 + f.p) * 13 * dt; if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        let a = .14 + f.z * .42, col = '#fff'; if (warm) { const k = warm(f.x / w, f.y / h); a = Math.min(1, a + k * .5); if (k > .25) col = '#ffe3b4'; }
        c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(f.x, f.y, .7 + f.z * 2.1, 0, 6.3); c.fill(); }
      if (!calm) requestAnimationFrame(draw); };
    return { start() { size(); on = true; requestAnimationFrame(t => { last = t; draw(t); }); }, stop() { on = false; }, size };
  }

  /* 1. ворота: створка лежит ровно в проёме картинки */
  const GATE = M1.gate, v1 = $('#v1');
  function layGate() {
    const g = tall() ? GATE.m : GATE.d, W = v1.clientWidth, H = v1.clientHeight; if (!W) return;
    const s = Math.max(W / g.w, H / g.h), x = (W - g.w * s) / 2, y = (H - g.h * s) * g.py;
    $$('.pic', v1).forEach(i => { const src = `img/${g.name}${i.classList.contains('off') ? '-off' : ''}.webp`; if (!i.src.endsWith(src)) i.src = src; i.style.cssText = `left:${x}px;top:${y}px;width:${g.w * s}px;height:${g.h * s}px`; });
    const [a, b, c, d] = g.hole; $('.hole', v1).style.cssText = `left:${x + a * s}px;top:${y + b * s}px;width:${(c - a) * s}px;height:${(d - b) * s}px;--up:${(-(d - g.up) / (d - b) * 100).toFixed(2)}%`;
    const t = $('h1', v1); t.style.cssText = `top:${y + g.wall * s}px;font-size:${Math.min(g.font * s, W * (tall() ? .118 : .062))}px`;
  }
  const snow1 = snow($('.snow', v1), 190, (x, y) => y > .42 && y < .92 ? clamp(1 - Math.abs(x - .5) / .32) : 0);

  /* 2. рентген: камера подъезжает к больному узлу */
  const v2 = $('#v2'), cam = $('.cam', v2), mult = $('.mult', v2), ray = $('.ray', v2), diag = $('.diag', v2), btn = {}; let sel = null, idleT = 0, idleN = 0, startT = 0;
  function look() {
    const ch = cam.offsetWidth * 16 / 9, H = v2.clientHeight; let z = sel ? 1.1 : 1, ty;
    if (tall()) { // телефон: узел целиком между заголовком и текстом
      const base = v2.getBoundingClientRect().top, a = $(sel ? 'h1' : '.ask', v2).getBoundingClientRect().bottom - base, b = $(sel ? '.dl' : '.side.l', v2).getBoundingClientRect().top - base;
      const q = sel ? sel.zones.flatMap(i => M1_ZONES[i]) : [[50, 67, 0, 46]], y0 = Math.min(...q.map(e => e[1] - e[3] / 2)) / 100, y1 = Math.max(...q.map(e => e[1] + e[3] / 2)) / 100;
      z = clamp((b - a - 48) / ((y1 - y0) * ch), .58, 1); ty = Math.min(a, (a + b) / 2 - (y0 + y1) / 2 * ch * z);
      v2.style.setProperty('--a', a.toFixed(0) + 'px'); v2.style.setProperty('--b', (H - b).toFixed(0) + 'px');
    } else ty = Math.min(H * .22, H * .56 - (sel ? clamp(focus(sel), .36, .72) : .6) * ch * z);
    cam.style.transform = `translateY(${ty.toFixed(1)}px) scale(${z.toFixed(3)})`;
  }
  function light(ids) {
    mult.replaceChildren(); $$('.spark', ray).forEach(e => e.remove()); mult.classList.toggle('hot', !!ids);
    (ids || []).flatMap(z => M1_ZONES[z]).forEach(([x, y, w, h]) => { const st = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; mult.append(el('i', { style: st })); ray.append(el('span', { className: 'spark', style: st })); });
  }
  const focus = s => { const z = s.zones.flatMap(i => M1_ZONES[i]); return z.reduce((a, q) => a + q[1], 0) / z.length / 100; };
  function idle() { if (calm || sel) return; clearInterval(idleT); const go = () => { const s = M1.symptoms[idleN++ % 8]; Object.values(btn).forEach(b => b.classList.remove('hint')); btn[s.id].classList.add('hint'); light(s.zones); }; go(); idleT = setInterval(go, 2000); }
  function stopIdle() { clearTimeout(startT); clearInterval(idleT); Object.values(btn).forEach(b => b.classList.remove('hint')); }
  function back() { sel = null; diag.hidden = true; v2.classList.remove('open'); $('h1', v2).textContent = 'Что с\u00a0машиной?'; light(null); look(); idle(); }
  function pick(s) {
    stopIdle(); sel = s; light(s.zones); v2.classList.add('open'); $('h1', v2).textContent = s.name;
    diag.dataset.go = s.go; diag.hidden = false;
    diag.replaceChildren(el('div', { className: 'dl' }, el('strong', { textContent: s.say }), el('p', { textContent: s.tip })),
      el('div', { className: 'dr' }, el('p', { textContent: 'Чаще всего это' }), el('ul', {}, ...s.why.map(w => el('li', { textContent: w }))),
        el('div', { className: 'btns' }, el('button', { className: 'btn', type: 'button', textContent: 'Записаться', onclick: () => book(s.name) }), el('button', { className: 'btn btn-line', type: 'button', textContent: 'Назад', onclick: back }))));
    look();
  }
  M1.symptoms.forEach((s, i) => { btn[s.id] = el('button', { className: 'sy', type: 'button', textContent: s.name, onclick: () => pick(s) }); $(i % 2 ? '.side.r' : '.side.l', v2).append(btn[s.id]); });
  function lamps() {
    const L = $('.lamps', v2), w = L.clientWidth, h = L.clientHeight, n = tall() ? 9 : 17; if (!w) return; L.replaceChildren();
    const y = x => 4 + (h - 22) * 4 * x * (1 - x) * .8, pts = Array.from({ length: 41 }, (_, i) => `${(i / 40 * w).toFixed(1)} ${y(i / 40).toFixed(1)}`);
    L.innerHTML = `<svg aria-hidden="true"><path d="M${pts.join('L')}" fill="none" stroke="#33383d" stroke-width="2"/></svg>`;
    for (let i = 0; i < n; i++) { const x = (i + .5) / n, e = el('i'); e.style.cssText = `left:${x * 100}%;top:${y(x)}px;--i:${i * 5 % 7}`; L.append(e); }
  }
  const snow2 = snow($('.snow', v2), 70);

  /* 3. снежинка из деталей: собирается, расступается под пальцем, разбирается по нажатию */
  const v3 = $('#v3'), cv = $('.flake', v3), cx = cv.getContext('2d'), IMG = {}; let spr = {}, parts = [], U = 1, CX = 0, CY = 0, on3 = false, t0 = 0, ex = 0, exTo = 0, exT = 0, mx = -1e4, my = -1e4, ready = null;
  const load = () => ready ||= Promise.all(Object.keys(M1.parts).map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = `img/p-${k}.webp`; })));
  function build() {
    parts = []; const add = (k, r, a, rot, size, o) => parts.push({ k, r, a, rot, size, o, x: 0, y: 0, vx: 0, vy: 0, s: Math.random() * 2 - 1 });
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 6, side = M1.flake; side(add, a, b, i); }
    add('disc', 0, 0, 0, M1.parts.disc.size, 0); add('bearing', 0, 0, 0, .13, 0);
  }
  function sprites() {
    const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const t = tall(), o = v3.getBoundingClientRect().top; CX = W / 2; U = Math.min(H * .385, W * .22); CY = H * .43;
    if (t) { const a = $('h1', v3).getBoundingClientRect().bottom - o + 12, b = $('.say', v3).getBoundingClientRect().top - o - 14; U = Math.min(W * .48, (b - a) / 2); CY = (a + b) / 2; }
    const bulb = () => { const R = U * .05, G = R * 5, z = Math.ceil(G * 2 * d), c = el('canvas', { width: z, height: z }), q = c.getContext('2d'); q.scale(d, d); q.translate(G, G); const g = q.createRadialGradient(0, 0, 0, 0, 0, G); g.addColorStop(0, 'rgba(255,186,96,.75)'); g.addColorStop(.3, 'rgba(255,170,74,.26)'); g.addColorStop(1, 'rgba(255,160,60,0)'); q.fillStyle = g; q.fillRect(-G, -G, G * 2, G * 2); const c2 = el('canvas', { width: z, height: z }), q2 = c2.getContext('2d'); q2.scale(d, d); q2.translate(G, G);
      const b = q.createRadialGradient(0, -R * .1, 0, 0, 0, R * 1.25); b.addColorStop(0, '#fff8e6'); b.addColorStop(.55, '#ffdc98'); b.addColorStop(1, '#f39a31'); q2.fillStyle = b; q2.beginPath(); q2.ellipse(0, -R * .2, R * .86, R * 1.12, 0, 0, 6.3); q2.fill(); return { c: c2, glow: c, w: G * 2, h: G * 2 }; };
    spr = { ['lamp' + .1]: bulb() }; for (const p of parts) { const key = p.k + p.size; if (spr[key] || !IMG[p.k]) continue; const im = IMG[p.k], h = p.size * U, w = h * im.width / im.height; let src = im, sw = im.width, sh = im.height; const tw = Math.max(1, Math.round(w * d)), th = Math.max(1, Math.round(h * d));
      while (sw > tw * 2) { const c = el('canvas', { width: Math.ceil(sw / 2), height: Math.ceil(sh / 2) }); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); src = c; sw = c.width; sh = c.height; }
      const c = el('canvas', { width: tw, height: th }), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, tw, th); spr[key] = { c, w, h }; }
  }
  const ease = k => 1 - (1 - k) ** 4;
  function frame(t) {
    if (!on3) return; const T = (t - t0) / 1000, W = cv.clientWidth, H = cv.clientHeight; cx.clearRect(0, 0, W, H); ex += (exTo - ex) * .075;
    const swing = calm ? 0 : Math.sin(T * .42) * .026, R = U * .3;
    for (const p of parts) {
      const s = spr[p.k + p.size]; if (!s) continue;
      const k = calm ? 1 : ease(clamp((T - .1 - (p.o * .16)) / 1.25)), far = (1 - k) * 2.4, e = ex * (.35 + p.r * .75), a = p.a + swing + (1 - k) * .9 * (p.o % 2 ? 1 : -1);
      const r = (p.r * (1 + e) + far) * U, hx = CX + Math.sin(a) * r, hy = CY - Math.cos(a) * r; let fx = 0, fy = 0;
      const dx = hx + p.x - mx, dy = hy + p.y - my, d = Math.hypot(dx, dy); if (d < R && d > .1 && p.r) { const f = (1 - d / R) * 2.6; fx = dx / d * f; fy = dy / d * f; }
      p.vx = (p.vx + fx - p.x * .045) * .86; p.vy = (p.vy + fy - p.y * .045) * .86; p.x += p.vx; p.y += p.vy;
      cx.save(); cx.globalAlpha = clamp(k * 1.6); cx.translate(hx + p.x, hy + p.y); cx.rotate(p.rot + swing + (1 - k) * 3 * p.s + ex * p.s * 1.1 + (p.x * .004)); cx.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); if (s.glow) { cx.globalAlpha *= calm ? 1 : .72 + .28 * Math.sin(T * 2.1 + p.a * 3); cx.drawImage(s.glow, -s.w / 2, -s.h / 2, s.w, s.h); } cx.restore();
    }
    if (!calm) requestAnimationFrame(frame);
  }
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.addEventListener('pointerleave', () => { mx = my = -1e4; });
  cv.addEventListener('click', () => { clearTimeout(exT); exTo = 1; exT = setTimeout(() => { exTo = 0; mx = my = -1e4; }, 1500); });
  const snow3 = snow($('.snow', v3), 90);

  /* переключатель */
  const V = {
    1: { start() { layGate(); snow1.start(); }, stop() { snow1.stop(); }, size() { layGate(); snow1.size(); } },
    2: { start() { sel = null; diag.hidden = true; v2.classList.remove('open'); $('h1', v2).textContent = 'Что с\u00a0машиной?'; light(null); lamps(); look(); snow2.start(); startT = setTimeout(idle, calm ? 0 : 2900); }, stop() { stopIdle(); snow2.stop(); }, size() { lamps(); snow2.size(); look(); } },
    3: { async start() { on3 = true; await load(); if (!on3) return; build(); sprites(); t0 = performance.now(); ex = exTo = 0; requestAnimationFrame(frame); snow3.start(); }, stop() { on3 = false; snow3.stop(); }, size() { sprites(); snow3.size(); if (calm) requestAnimationFrame(frame); } },
  };
  let cur = 0;
  function show(n) { if (V[n] === undefined) n = 1; if (cur) V[cur].stop(); $$('.v').forEach(s => { s.hidden = s.id !== 'v' + n; }); $$('.switch button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n)); cur = n; V[n].start(); history.replaceState(null, '', '#' + n); }
  $$('.switch button').forEach(b => { b.onclick = () => show(+b.dataset.v); });
  addEventListener('resize', () => V[cur].size()); addEventListener('hashchange', () => show(+location.hash.slice(1) || 1));
  addEventListener('keydown', e => { if (!dlg.open && '123'.includes(e.key)) show(+e.key); });

  /* запись: в примере никуда не уходит */
  const dlg = $('#book'), form = $('#bookForm'), doneBox = $('#bookDone'), err = $('#bErr'), WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']; let day, slot;
  const d0 = msk(); d0.setHours(0, 0, 0, 0); const dates = Array.from({ length: 12 }, (_, i) => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i));
  const free = (d, s) => +d !== +d0 || parseInt(s) > msk().getHours(), works = d => M1.slots.some(s => free(d, s));
  function chips() {
    $('#bDays').replaceChildren(...dates.map(d => { const b = el('button', { type: 'button', disabled: !works(d), onclick: () => { day = d; if (!free(d, slot)) slot = M1.slots.find(s => free(d, s)); chips(); } }, String(d.getDate()), el('small', { textContent: WD[d.getDay()] })); b.setAttribute('aria-pressed', +d === +day); return b; }));
    $('#bSlots').replaceChildren(...M1.slots.map(s => { const b = el('button', { type: 'button', textContent: s, disabled: !free(day, s), onclick: () => { slot = s; chips(); } }); b.setAttribute('aria-pressed', s === slot); return b; }));
  }
  function book(what) { day ||= dates.find(works); slot = slot && free(day, slot) ? slot : M1.slots.find(s => free(day, s)); if (what) form.car.value = what; err.textContent = ''; form.hidden = false; doneBox.hidden = true; chips(); dlg.showModal(); }
  $$('[data-book]').forEach(b => { b.onclick = () => book(); }); $('.x', dlg).onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  form.tel.addEventListener('input', () => { let d = form.tel.value.replace(/\D/g, ''); if (!d) { form.tel.value = ''; return; } if (d[0] === '8') d = '7' + d.slice(1); else if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    form.tel.value = '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? '-' + d.slice(7, 9) : '') + (d.length > 9 ? '-' + d.slice(9, 11) : ''); });
  form.addEventListener('submit', e => { e.preventDefault(); if (!form.car.value.trim()) { err.textContent = 'Напишите, что с машиной'; form.car.focus(); return; } if (form.tel.value.replace(/\D/g, '').length !== 11) { err.textContent = 'Проверьте телефон: нужно 10 цифр после +7'; form.tel.focus(); return; }
    doneBox.replaceChildren(el('h2', { textContent: `Ждём вас ${day.getDate()} ${MON[day.getMonth()]} в ${slot}` }), el('p', { textContent: 'Это пример, заявка никуда не ушла. На готовом сайте она придёт мастеру в WhatsApp.' }), el('button', { className: 'btn', type: 'button', textContent: 'Хорошо', onclick: () => dlg.close() })); form.hidden = true; doneBox.hidden = false; });

  document.fonts.ready.then(() => show(+location.hash.slice(1) || 1));
})();
