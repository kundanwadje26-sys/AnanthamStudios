/* ==========================================================================
   Homepage story: an idea takes form, and becomes art.
   Scroll drives everything. A single point (the idea) grows into the
   Anantham mark, line by line, then turns into a mandala.
   ========================================================================== */
(function () {
  const story = document.querySelector('[data-story]');
  if (!story || !window.ANANTHAM || !window.AnanthamMark) return;
  const A = window.ANANTHAM;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const ss = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  const stage = story.querySelector('.stage');
  const bg = stage.querySelector('.stage-bg');
  const holder = stage.querySelector('.mark-holder');
  const canvas = stage.querySelector('canvas.dust');
  const chapters = Array.from(story.querySelectorAll('.chapter'));
  const header = document.querySelector('.site-header');
  const prog = document.querySelector('.story-progress');

  /* ---- Build the stage SVG ---- */
  const mk = AnanthamMark({ strokeWidth: 56 });
  const svg = mk.svg;
  svg.classList.add('mark-svg');
  svg.setAttribute('viewBox', '-900 -900 2220 3278'); // room around the mark for the mandala
  const CX = 210, CY = 739;

  // Construction geometry: the designer's guides, drawn before the form.
  const guides = document.createElementNS(NS, 'g');
  guides.setAttribute('fill', 'none');
  guides.setAttribute('stroke', '#C9AA6C');
  guides.setAttribute('stroke-width', '1.2');
  guides.setAttribute('vector-effect', 'non-scaling-stroke');
  const G = [
    'M210 -140 L210 1620',
    'M-120 512 L540 512', 'M-120 979 L540 979',
    'M210 390 A170 170 0 1 1 209.9 390', 'M210 809 A170 170 0 1 1 209.9 809',
    'M210 220 A520 520 0 1 1 209.9 220',
    'M20 40 L400 1440', 'M400 40 L20 1440',
    'M-60 739 L480 739'
  ];
  guides.innerHTML = G.map(d => `<path d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" vector-effect="non-scaling-stroke"/>`).join('') +
    [[210, 512], [210, 979], [210, 739], [202, 22], [207, 1458]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#C9AA6C" stroke="none"/>`).join('');
  const guidePaths = Array.from(guides.querySelectorAll('path'));
  const guideDots = Array.from(guides.querySelectorAll('circle'));

  // Halo around the first point: the idea, glowing.
  const halo = document.createElementNS(NS, 'g');
  halo.innerHTML = `<defs><radialGradient id="halo"><stop offset="0" stop-color="#C9AA6C" stop-opacity=".55"/><stop offset=".45" stop-color="#C9AA6C" stop-opacity=".14"/><stop offset="1" stop-color="#C9AA6C" stop-opacity="0"/></radialGradient></defs>
    <circle class="h1" cx="210" cy="512" r="150" fill="url(#halo)"/>
    <circle class="h2" cx="210" cy="512" r="60" fill="none" stroke="#C9AA6C" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    <circle class="h3" cx="210" cy="512" r="60" fill="none" stroke="#C9AA6C" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  const haloMain = halo.querySelector('.h1'), ring1 = halo.querySelector('.h2'), ring2 = halo.querySelector('.h3');

  // Mandala: copies of the finished mark, turning around its centre.
  const N = 8;
  const mandala = document.createElementNS(NS, 'g');
  let mhtml = '';
  for (let i = 0; i < N; i++) mhtml += `<g class="petal"><path d="${A.markD}" fill="#C9AA6C"/></g>`;
  mhtml += `<circle cx="${CX}" cy="${CY}" r="820" fill="none" stroke="#C9AA6C" stroke-width="1" vector-effect="non-scaling-stroke" class="ringA" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/>`;
  mhtml += `<circle cx="${CX}" cy="${CY}" r="860" fill="none" stroke="#C9AA6C" stroke-width="1" vector-effect="non-scaling-stroke" class="ringB" pathLength="1" stroke-dasharray=".004 .02" stroke-dashoffset="0" opacity="0"/>`;
  mandala.innerHTML = mhtml;
  const petals = Array.from(mandala.querySelectorAll('.petal'));
  const ringA = mandala.querySelector('.ringA'), ringB = mandala.querySelector('.ringB');

  const fill = svg.querySelector('.mk-fill');
  svg.insertBefore(guides, fill);
  svg.insertBefore(halo, fill);
  svg.insertBefore(mandala, fill);
  holder.appendChild(svg);

  // Sample points along the centre lines, for the gold dust to gather on.
  const samples = [];
  (function () {
    const tmp = document.createElementNS(NS, 'svg');
    tmp.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
    document.body.appendChild(tmp);
    Object.values(A.strokes).forEach(d => {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); tmp.appendChild(p);
      const L = p.getTotalLength();
      for (let s = 0; s < L; s += 26) { const pt = p.getPointAtLength(s); samples.push([pt.x, pt.y]); }
    });
    tmp.remove();
  })();

  /* ---- Gold dust ---- */
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const small = () => window.innerWidth < 900;
  const COUNT = () => (small() ? 60 : 130);
  let dust = [];
  function makeDust() {
    dust = Array.from({ length: COUNT() }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      r: .6 + Math.random() * 1.8, a: .25 + Math.random() * .55,
      t: samples[(i * 7) % samples.length], ph: Math.random() * Math.PI * 2
    }));
  }
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!dust.length || Math.abs(dust.length - COUNT()) > 10) makeDust();
    measure();
  }

  /* ---- Scroll mapping ---- */
  // f is a "chapter float": 0 at the hero, 1 at chapter 1, ... 5 at the last.
  let centers = [];
  function measure() {
    centers = chapters.map(c => c.offsetTop + c.offsetHeight / 2);
  }
  function chapterFloat() {
    const mid = window.scrollY - story.offsetTop + window.innerHeight / 2;
    if (mid <= centers[0]) return 0;
    for (let i = 0; i < centers.length - 1; i++) {
      if (mid < centers[i + 1]) return i + (mid - centers[i]) / (centers[i + 1] - centers[i]);
    }
    return centers.length - 1 + Math.min(1, (mid - centers[centers.length - 1]) / window.innerHeight);
  }
  // Where the mark sits for each chapter: opposite the text.
  const sideX = chapters.map(c => (c.classList.contains('right') ? .3 : .7));
  sideX[sideX.length - 1] = .68;

  let px = 0, py = 0, tpx = 0, tpy = 0, mouse = { x: -999, y: -999 };
  if (fine.matches) {
    window.addEventListener('pointermove', e => {
      tpx = (e.clientX / window.innerWidth - .5); tpy = (e.clientY / window.innerHeight - .5);
      mouse.x = e.clientX; mouse.y = e.clientY;
    }, { passive: true });
  }

  const paper = [251, 248, 242], green = [15, 76, 69];
  let lastF = -1, active = -1, darkOn = null, visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(story);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const f = reduce.matches ? Math.min(chapterFloat(), 5) : chapterFloat();
    const t = now / 1000;
    const vw = W, vh = H;
    const narrow = small();

    /* Mark placement */
    const i0 = Math.min(Math.floor(f), sideX.length - 1), i1 = Math.min(i0 + 1, sideX.length - 1);
    const xFrac = narrow ? .5 : lerp(sideX[i0], sideX[i1], ss(clamp((f - i0 - .25) / .5)));
    const markH = narrow ? vh * .44 : Math.min(vh * .8, vw * .62);
    const scale = markH / 1478;
    const art = seg(f, 4.15, 4.9);
    const shrink = lerp(1, narrow ? .5 : .56, ss(art));
    const heroZoom = lerp(1.35, 1, ss(seg(f, 0, .9)));
    const s = scale * shrink * heroZoom;
    px += (tpx - px) * .06; py += (tpy - py) * .06;
    const cx = vw * xFrac + px * 26, cy = (narrow ? vh * lerp(.2, .3, ss(seg(f, 0, 1))) : vh * .5) + py * 18;
    // keep the idea point centred at the start, the whole mark centred later
    const focusY = lerp(512, CY, ss(seg(f, .2, 2.4)));
    const vbW = 2220 * s, vbH = 3278 * s;
    svg.style.width = vbW + 'px'; svg.style.height = vbH + 'px';
    svg.style.left = (-(CX + 900) * s) + 'px';
    svg.style.top = (-(focusY + 900) * s) + 'px';
    holder.style.transform = `translate3d(${cx}px, ${cy - vh / 2}px, 0) rotateY(${px * 10}deg) rotateX(${-py * 8}deg)`;
    holder.style.top = '50%';

    /* Line drawing */
    mk.set({
      dot1: 1,
      loopUp: seg(f, .25, 1.1),
      loopDn: seg(f, 1.15, 1.95), dot2: seg(f, 1.8, 2.05),
      flameR_top: seg(f, 2.1, 2.75), flameL: seg(f, 2.2, 3.0), flameR: seg(f, 2.3, 3.05), tailL: seg(f, 2.75, 3.15)
    });

    /* Guides */
    const gIn = seg(f, 1.1, 2.2), gOut = 1 - seg(f, 3.1, 3.7);
    guidePaths.forEach((p, i) => {
      const k = seg(gIn, i * .06, i * .06 + .5);
      p.setAttribute('stroke-dashoffset', (1 - k).toFixed(3));
      p.setAttribute('opacity', (k > 0 ? .55 * gOut : 0).toFixed(3));
    });
    guideDots.forEach((c, i) => c.setAttribute('opacity', (seg(gIn, .3 + i * .1, .5 + i * .1) * gOut).toFixed(3)));

    /* Halo: the idea, breathing */
    const hk = 1 - seg(f, .4, 1.4);
    const pulse = reduce.matches ? .5 : (Math.sin(t * 2.2) + 1) / 2;
    haloMain.setAttribute('opacity', (hk * (.7 + .3 * pulse)).toFixed(3));
    haloMain.setAttribute('r', (130 + 30 * pulse).toFixed(1));
    const r1 = (t * .55) % 1, r2 = (t * .55 + .5) % 1;
    ring1.setAttribute('r', (30 + r1 * 170).toFixed(1)); ring1.setAttribute('opacity', (hk * (1 - r1) * .8).toFixed(3));
    ring2.setAttribute('r', (30 + r2 * 170).toFixed(1)); ring2.setAttribute('opacity', (hk * (1 - r2) * .8).toFixed(3));

    /* Craft: background turns jungle green, gold sheen runs over the mark */
    const dk = ss(seg(f, 3.25, 3.9));
    const col = paper.map((c, i) => Math.round(lerp(c, green[i], dk)));
    bg.style.background = `rgb(${col.join(',')})`;
    const sh = seg(f, 3.4, 3.8) * (reduce.matches ? 0 : 1);
    const pos = ((t * .25) % 1.6) - .3;
    const stops = mk.gradient.querySelectorAll('stop');
    stops[2].setAttribute('stop-color', sh > 0 ? '#F3EAD5' : '#C9AA6C');
    stops[1].setAttribute('offset', clamp(pos - .06).toFixed(3));
    stops[2].setAttribute('offset', clamp(pos).toFixed(3));
    stops[3].setAttribute('offset', clamp(pos + .06).toFixed(3));
    const isDark = dk > .5;
    if (isDark !== darkOn) {
      darkOn = isDark;
      if (header) header.classList.toggle('is-dark', isDark);
      if (prog) prog.classList.toggle('dark', isDark);
    }

    /* Art: the mark becomes a mandala */
    const ak = ss(art);
    const spin = reduce.matches ? 0 : t * 4 * ak;
    petals.forEach((p, i) => {
      const ang = (360 / N) * i * ak + spin;
      p.setAttribute('transform', `rotate(${ang.toFixed(2)} ${CX} ${CY})`);
      p.setAttribute('opacity', (i === 0 ? 0 : ak * .9).toFixed(3));
    });
    ringA.setAttribute('stroke-dashoffset', (1 - seg(f, 4.4, 5)).toFixed(3));
    ringA.setAttribute('opacity', (seg(f, 4.4, 4.5) * .6).toFixed(3));
    ringB.setAttribute('opacity', (seg(f, 4.6, 5) * .7).toFixed(3));
    fill.setAttribute('transform', `rotate(${spin.toFixed(2)} ${CX} ${CY})`);

    /* Dust */
    ctx.clearRect(0, 0, vw, vh);
    const gather = ss(seg(f, 2.6, 3.6));
    const orbit = ss(art);
    const gold = dk > .5 ? '227,211,175' : '201,170,108';
    const m2 = (s * 1478) / 1478;
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      if (!reduce.matches) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < -10) d.x = vw + 10; if (d.x > vw + 10) d.x = -10;
        if (d.y < -10) d.y = vh + 10; if (d.y > vh + 10) d.y = -10;
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dd = dx * dx + dy * dy;
        if (dd < 14000) { const k = (1 - dd / 14000) * 1.6; d.x += dx / Math.sqrt(dd + 1) * k; d.y += dy / Math.sqrt(dd + 1) * k; }
      }
      // target on the mark (rotated into the mandala at the end)
      let tx = d.t[0] - CX, ty = d.t[1] - focusY;
      if (orbit > 0) {
        const ang = ((i % N) * (Math.PI * 2 / N)) * orbit + (spin * Math.PI / 180);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ox = d.t[0] - CX, oy = d.t[1] - CY;
        tx = ox * ca - oy * sa; ty = ox * sa + oy * ca + (CY - focusY);
      }
      const sx = cx + tx * m2, sy = cy + ty * m2;
      const g = gather * (.55 + .45 * Math.sin(t + d.ph));
      const x = lerp(d.x, sx, g), y = lerp(d.y, sy, g);
      ctx.globalAlpha = d.a * (0.5 + 0.5 * (1 - gather * .4));
      ctx.fillStyle = `rgb(${gold})`;
      ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* Chapter text */
    if (Math.abs(f - lastF) > .0005 || lastF < 0) {
      lastF = f;
      const mid = window.innerHeight / 2;
      chapters.forEach((c, i) => {
        const txt = c.querySelector('.ch-text');
        const r = c.getBoundingClientRect();
        const d = (r.top + r.height / 2 - mid) / window.innerHeight;
        const o = i === 0 ? clamp(1 - Math.max(0, -d - .05) / .35) : clamp(1 - (Math.abs(d) - .24) / .3);
        txt.style.opacity = o.toFixed(3);
        txt.style.transform = reduce.matches ? 'none' : `translate3d(0, ${(d * 70).toFixed(1)}px, 0)`;
        txt.style.visibility = o < .01 ? 'hidden' : 'visible';
      });
      const a = Math.min(chapters.length - 1, Math.round(f));
      if (a !== active && prog) {
        active = a;
        prog.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === a));
      }
      if (prog) prog.classList.toggle('off', f > chapters.length - .4 || window.scrollY < 10 && false);
    }
  }

  /* Chapter dots */
  if (prog) {
    prog.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
      const c = chapters[i];
      const y = story.offsetTop + c.offsetTop + c.offsetHeight / 2 - window.innerHeight / 2;
      window.scrollTo({ top: i === 0 ? 0 : y, behavior: reduce.matches ? 'auto' : 'smooth' });
    }));
  }

  window.addEventListener('resize', () => { resize(); });
  window.addEventListener('load', measure);
  resize();
  requestAnimationFrame(frame);
})();
