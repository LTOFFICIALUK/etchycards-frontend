window.BANDS = Object.assign({ ca: '', x: '' }, window.BANDS || {});

(() => {
  // molten halftone: a dot grid that lights up and swells around the pointer, with embers rising through it
  const c = document.getElementById('bg');
  if (c) {
    const x = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = 12;
    let w, h, cols, rows, mouse = null, cur = { x: 0, y: 0 }, embers = [];
    const size = () => {
      w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / S) + 1; rows = Math.ceil(h / S) + 1;
      cur = { x: w / 2, y: h * .38 };
      embers = Array.from({ length: Math.round(Math.min(60, w / 24)) }, () => ({ x: Math.random() * w, y: Math.random() * h, v: .25 + Math.random() * .6, r: .8 + Math.random() * 1.6, p: Math.random() * 6.28 }));
    };
    size(); addEventListener('resize', size);
    addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    document.addEventListener('pointerleave', () => { mouse = null; });
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = t => {
      const tg = mouse || { x: w / 2 + Math.sin(t / 2400) * w * .22, y: h * .4 + Math.cos(t / 3100) * h * .16 };
      cur.x += (tg.x - cur.x) * .12; cur.y += (tg.y - cur.y) * .12;
      x.clearRect(0, 0, w, h);
      const R = Math.max(220, Math.min(w, h) * .42), R2 = R * R;
      x.fillStyle = 'rgba(255,255,255,.045)';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) x.fillRect(i * S, j * S, 1.2, 1.2);
      const i0 = Math.max(0, Math.floor((cur.x - R) / S)), i1 = Math.min(cols, Math.ceil((cur.x + R) / S));
      const j0 = Math.max(0, Math.floor((cur.y - R) / S)), j1 = Math.min(rows, Math.ceil((cur.y + R) / S));
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const px = i * S, py = j * S, dx = px - cur.x, dy = py - cur.y, d2 = dx * dx + dy * dy;
        if (d2 > R2) continue;
        const k = 1 - Math.sqrt(d2) / R, wave = still ? 1 : .8 + .2 * Math.sin(t / 600 - Math.sqrt(d2) / 28);
        const r = .6 + k * k * 2.4 * wave;
        x.fillStyle = `rgba(255,${Math.round(110 + 60 * k)},${Math.round(20 + 30 * k)},${(.08 + k * .62).toFixed(3)})`;
        x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill();
      }
      for (const e of embers) {
        if (!still) { e.y -= e.v; e.x += Math.sin(t / 900 + e.p) * .3; if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; } }
        const a = .25 + .35 * Math.sin(t / 500 + e.p) ** 2;
        x.fillStyle = `rgba(255,157,58,${a.toFixed(3)})`;
        x.beginPath(); x.arc(e.x, e.y, e.r, 0, 6.283); x.fill();
      }
      const fan = document.querySelector('.fan');
      if (fan) fan.style.setProperty('--fy', `${((cur.x / w) - .5) * 18}px`);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // nav goes solid on scroll
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // 3D card tilt
  const cards = [...document.querySelectorAll('.card.tilt')];
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    cards.forEach(cd => {
      const r = cd.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      cd.classList.add('live');
      cd.style.setProperty('--rx', `${-ny * 26}deg`);
      cd.style.setProperty('--ry', `${nx * 34}deg`);
      const s = cd.querySelector('.sheen'); if (s) s.style.setProperty('--sx', `${50 + nx * 80}%`);
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => cards.forEach(cd => {
    cd.classList.remove('live'); cd.style.removeProperty('--rx'); cd.style.removeProperty('--ry');
  }));

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // faq
  document.querySelectorAll('.q button').forEach(b => b.addEventListener('click', () => {
    const q = b.parentElement, open = q.classList.contains('open');
    document.querySelectorAll('.q.open').forEach(o => o.classList.remove('open'));
    if (!open) q.classList.add('open');
    b.setAttribute('aria-expanded', String(!open));
  }));

  // footer: X + full CA
  const ca = document.getElementById('ca');
  if (ca) {
    const v = window.BANDS.ca;
    if (v) {
      ca.innerHTML = `<i class="ti ti-copy" aria-hidden="true"></i><span>${v}</span>`;
      ca.addEventListener('click', () => navigator.clipboard.writeText(v).then(() => {
        const s = ca.querySelector('span'); s.textContent = 'Copied'; setTimeout(() => s.textContent = v, 1200);
      }));
    } else {
      ca.classList.add('pending');
      ca.textContent = 'CA pending launch';
    }
  }
  const xl = document.getElementById('xlink');
  if (xl) {
    if (window.BANDS.x) { xl.href = 'https://x.com/' + window.BANDS.x.replace('@', ''); xl.querySelector('span').textContent = '@' + window.BANDS.x.replace('@', ''); }
    else { xl.removeAttribute('href'); xl.querySelector('span').textContent = 'X account soon'; }
  }
})();
