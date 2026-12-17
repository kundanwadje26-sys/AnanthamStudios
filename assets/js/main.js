/* ==========================================================================
   Anantham Studios — shared site behaviour
   ========================================================================== */
(function () {
  const doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------------------------------------------------------------------
     The mark, drawn as a line. Used by the preloader, page transitions,
     the homepage story and the studio page.
     --------------------------------------------------------------------- */
  let maskSeq = 0;
  function createMark(opts = {}) {
    const A = window.ANANTHAM;
    const id = 'mk' + (++maskSeq);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 420 1478');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.overflow = 'visible';
    const strokeW = opts.strokeWidth || 54;
    let html = `<defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" stop-color="#C9AA6C"/><stop class="sh0" offset="0.45" stop-color="#C9AA6C"/>
        <stop class="sh1" offset="0.5" stop-color="#EFE5CF"/><stop class="sh2" offset="0.55" stop-color="#C9AA6C"/>
        <stop offset="1" stop-color="#C9AA6C"/>
      </linearGradient>
      <mask id="${id}m" maskUnits="userSpaceOnUse" x="-60" y="-60" width="540" height="1600">
        <g fill="none" stroke="#fff" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round">`;
    Object.keys(A.strokes).forEach(k => { html += `<path data-k="${k}" d="${A.strokes[k]}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" opacity="0"/>`; });
    html += `</g><g fill="#fff">`;
    A.dots.forEach((d, i) => { html += `<circle data-k="dot${i + 1}" cx="${d[0]}" cy="${d[1]}" r="0"/>`; });
    html += `</g></mask></defs>
      <path class="mk-fill" d="${A.markD}" fill="${opts.color || `url(#${id}g)`}" mask="url(#${id}m)"/>`;
    svg.innerHTML = html;
    const parts = {};
    $$('[data-k]', svg).forEach(el => { parts[el.dataset.k] = el; });
    const R = A.dots.map(d => d[2]);
    function set(state) {
      for (const k in state) {
        const el = parts[k]; if (!el) continue;
        const v = clamp(state[k]);
        if (k.startsWith('dot')) el.setAttribute('r', (R[+k.slice(3) - 1] * v).toFixed(2));
        else { el.setAttribute('stroke-dashoffset', (1 - v).toFixed(4)); el.setAttribute('opacity', v > 0.001 ? 1 : 0); }
      }
    }
    // Draw everything in reading order from a single 0..1 value.
    const ORDER = [['dot1', 0, .08], ['loopUp', .04, .34], ['loopDn', .3, .58], ['dot2', .5, .58], ['flameR_top', .55, .75], ['flameL', .58, .86], ['flameR', .62, .92], ['tailL', .78, 1]];
    function draw(p) {
      const s = {};
      ORDER.forEach(([k, a, b]) => { s[k] = (p - a) / (b - a); });
      set(s);
    }
    return { svg, set, draw, id, gradient: svg.querySelector('linearGradient') };
  }
  window.AnanthamMark = createMark;

  /* ---------------------------------------------------------------------
     Curtain: preloader on first visit, transition between pages
     --------------------------------------------------------------------- */
  const curtain = $('.curtain');
  let curtainMark = null;
  if (curtain && window.ANANTHAM) {
    curtain.style.animation = 'none';
    const holder = $('.c-mark', curtain);
    curtainMark = createMark({ color: '#C9AA6C' });
    holder.appendChild(curtainMark.svg);
  }
  function liftCurtain(delay = 0) {
    if (!curtain) return;
    setTimeout(() => { curtain.classList.add('is-up'); document.dispatchEvent(new Event('anantham:ready')); }, delay);
  }
  function runPreloader() {
    if (!curtain || !curtainMark) { document.dispatchEvent(new Event('anantham:ready')); return; }
    let first = true;
    try { first = !sessionStorage.getItem('anantham-visited'); sessionStorage.setItem('anantham-visited', '1'); } catch (e) {}
    const count = $('.c-count', curtain);
    if (reduce.matches) { curtainMark.draw(1); liftCurtain(150); return; }
    const dur = first ? 2100 : 650;
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    (function step(now) {
      const t = clamp((now - t0) / dur);
      curtainMark.draw(ease(t));
      if (count) count.textContent = first ? String(Math.round(ease(t) * 100)).padStart(3, '0') : '';
      if (t < 1) requestAnimationFrame(step);
      else liftCurtain(first ? 250 : 60);
    })(t0);
    if (!first) { const w = $('.c-word', curtain); if (w) w.style.display = 'none'; }
  }
  // Leaving: curtain rises from the bottom, then navigate.
  function isInternal(a) {
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http') || href.startsWith('//')) return false;
    const norm = p => p.replace(/index\.html$/, '');
    if (norm(a.pathname) === norm(location.pathname) && a.hash) return false;
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !isInternal(a) || !curtain) return;
    e.preventDefault();
    const go = () => { window.location.href = a.href; };
    if (reduce.matches) return go();
    curtain.classList.remove('is-up');
    curtain.classList.add('is-down-start');
    if (curtainMark) curtainMark.draw(1);
    const w = $('.c-word', curtain), c = $('.c-count', curtain);
    if (w) w.style.display = 'none'; if (c) c.textContent = '';
    void curtain.offsetHeight;
    curtain.classList.remove('is-down-start');
    setTimeout(go, 750);
  });
  window.addEventListener('pageshow', e => { if (e.persisted && curtain) curtain.classList.add('is-up'); });

  /* ---------------------------------------------------------------------
     Header: shrink, hide on scroll down, mobile menu
     --------------------------------------------------------------------- */
  const header = $('.site-header');
  let lastY = window.scrollY;
  function onScrollHeader() {
    const y = window.scrollY;
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 40);
    const menuOpen = doc.classList.contains('menu-open');
    if (!menuOpen) header.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = !doc.classList.contains('menu-open');
      doc.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
      const mm = $('.mobile-menu');
      if (mm) mm.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && doc.classList.contains('menu-open')) menuBtn.click(); });
    $$('.mobile-menu a').forEach(a => a.addEventListener('click', () => { if (doc.classList.contains('menu-open')) { doc.classList.remove('menu-open'); document.body.style.overflow = ''; } }));
  }

  /* ---------------------------------------------------------------------
     Custom cursor
     --------------------------------------------------------------------- */
  if (fine.matches && !reduce.matches) {
    const dot = document.createElement('div'); dot.className = 'cursor';
    const ring = document.createElement('div'); ring.className = 'cursor-ring'; ring.innerHTML = '<span></span>';
    document.body.append(dot, ring);
    const label = ring.firstChild;
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
      doc.classList.add('has-cursor');
    }, { passive: true });
    document.addEventListener('pointerleave', () => doc.classList.remove('has-cursor'));
    (function loop() {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, label, select, input, textarea, .disc');
      ring.classList.toggle('is-label', !!lab);
      ring.classList.toggle('is-link', !lab && !!link);
      ring.classList.toggle('is-hidden', !!e.target.closest('.pad'));
      label.textContent = lab ? lab.dataset.cursor : '';
    });
  }

  /* ---------------------------------------------------------------------
     Magnetic buttons
     --------------------------------------------------------------------- */
  if (fine.matches && !reduce.matches) {
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .28, y = (e.clientY - r.top - r.height / 2) * .38;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), color .5s'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 700); });
    });
  }

  /* ---------------------------------------------------------------------
     Text and block reveals
     --------------------------------------------------------------------- */
  $$('.split').forEach(el => {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    walk(el);
    $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  function observeReveals(root = document) { $$('.reveal, .split', root).forEach(el => { if (!el.dataset.manual) io.observe(el); }); }
  document.addEventListener('anantham:ready', () => observeReveals(), { once: true });

  /* ---------------------------------------------------------------------
     Marquee that speeds up with scroll
     --------------------------------------------------------------------- */
  $$('.marquee').forEach(mq => {
    const track = $('.track', mq);
    if (!track) return;
    track.innerHTML += track.innerHTML; // two copies for a seamless loop
    let x = 0, vel = 0, dir = -1, last = window.scrollY, visible = false;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(mq);
    window.addEventListener('scroll', () => { const y = window.scrollY; vel = clamp(Math.abs(y - last) * .4, 0, 30); dir = y > last ? -1 : 1; last = y; }, { passive: true });
    (function loop() {
      if (visible && !reduce.matches) {
        const half = track.scrollWidth / 2;
        x += dir * (0.6 + vel); vel *= .92;
        if (x <= -half) x += half; if (x > 0) x -= half;
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(loop);
    })();
  });

  /* ---------------------------------------------------------------------
     Disciplines accordion + line drawings
     --------------------------------------------------------------------- */
  $$('.disc').forEach(d => {
    const art = $('.d-art', d);
    if (art && window.AnanthamArt) art.innerHTML = AnanthamArt.icon(art.dataset.icon);
    const btn = $('.d-plus', d);
    const toggle = () => {
      const open = !d.classList.contains('open');
      d.classList.toggle('open', open);
      if (btn) btn.setAttribute('aria-expanded', open);
    };
    d.addEventListener('click', e => { if (!e.target.closest('a')) toggle(); });
    if (art) {
      let ax = 0, ay = 0, tx = 0, ty = 0, raf = 0;
      const follow = () => { ax += (tx - ax) * .18; ay += (ty - ay) * .18; art.style.left = ax + 'px'; art.style.top = ay + 'px'; raf = Math.abs(tx - ax) + Math.abs(ty - ay) > .5 ? requestAnimationFrame(follow) : 0; };
      d.addEventListener('pointerenter', e => { const r = d.getBoundingClientRect(); ax = tx = e.clientX - r.left; ay = ty = e.clientY - r.top; art.style.left = ax + 'px'; art.style.top = ay + 'px'; });
      d.addEventListener('pointermove', e => { const r = d.getBoundingClientRect(); tx = e.clientX - r.left + 140; ty = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(follow); });
    }
  });

  /* ---------------------------------------------------------------------
     Project cards, filters and the project viewer
     --------------------------------------------------------------------- */
  const projects = window.ANANTHAM_PROJECTS || [];
  const cats = window.ANANTHAM_CATEGORIES || {};
  if (window.AnanthamArt) AnanthamArt.injectSymbol();
  function cardHTML(p, i) {
    return `<a class="card reveal" href="work.html#p${i}" data-index="${i}" data-cat="${p.category}" data-cursor="View" style="transition-delay:${(i % 3) * 90}ms">
      <div class="c-media">${AnanthamArt.media(p)}<span class="c-veil"></span></div>
      <div class="c-meta"><h3>${p.title}</h3><span class="c-cat">${cats[p.category] || ''}</span></div>
    </a>`;
  }
  const rail = $('[data-rail]');
  if (rail && window.AnanthamArt) {
    rail.innerHTML = projects.map((p, i) => p.featured ? cardHTML(p, i) : '').join('');
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) rail.classList.add('dragging'); rail.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { down = false; setTimeout(() => rail.classList.remove('dragging'), 0); });
    rail.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    const bar = $('.rail-bar i');
    const upd = () => { if (!bar) return; const max = rail.scrollWidth - rail.clientWidth; const w = rail.clientWidth / rail.scrollWidth; bar.style.width = (w * 100) + '%'; bar.style.left = (max > 0 ? rail.scrollLeft / max * (1 - w) * 100 : 0) + '%'; };
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }
  const grid = $('[data-grid]');
  if (grid && window.AnanthamArt) {
    grid.innerHTML = projects.map(cardHTML).join('');
    const filters = $('[data-filters]');
    if (filters) {
      const used = Array.from(new Set(projects.map(p => p.category)));
      filters.innerHTML = `<button class="chip" aria-pressed="true" data-f="all">All work</button>` + used.map(c => `<button class="chip" aria-pressed="false" data-f="${c}">${cats[c] || c}</button>`).join('');
      filters.addEventListener('click', e => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        $$('[data-f]', filters).forEach(x => x.setAttribute('aria-pressed', x === b));
        const f = b.dataset.f;
        $$('.card', grid).forEach(c => {
          const show = f === 'all' || c.dataset.cat === f;
          c.classList.toggle('hide', !show);
          if (show) { c.classList.remove('in'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('in'))); }
        });
      });
    }
  }

  // Viewer
  let lb = null, lbIndex = 0, lastFocus = null;
  function buildLightbox() {
    lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Project');
    lb.innerHTML = `<button class="lb-close" aria-label="Close project"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1l14 14M15 1L1 15"/></svg></button>
      <div class="lb-media"></div>
      <div class="lb-body">
        <p class="eyebrow lb-cat"></p>
        <h2 class="display h-l lb-title"></h2>
        <p class="lead lb-sum" style="margin-top:24px"></p>
        <dl class="lb-facts"><dt>Scope</dt><dd class="lb-scope"></dd><dt>Year</dt><dd class="lb-year"></dd></dl>
        <div class="lb-nav"><button class="btn ghost lb-prev">Previous</button><button class="btn lb-next">Next project</button></div>
      </div>`;
    document.body.appendChild(lb);
    $('.lb-close', lb).addEventListener('click', closeLB);
    $('.lb-prev', lb).addEventListener('click', () => openLB((lbIndex - 1 + projects.length) % projects.length));
    $('.lb-next', lb).addEventListener('click', () => openLB((lbIndex + 1) % projects.length));
    lb.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeLB();
      if (e.key === 'Tab') { const f = $$('button', lb); const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
    });
  }
  function openLB(i) {
    if (!lb) buildLightbox();
    const p = projects[i]; if (!p) return;
    if (!lb.classList.contains('open')) lastFocus = document.activeElement;
    lbIndex = i;
    $('.lb-media', lb).innerHTML = AnanthamArt.media(p);
    $('.lb-cat', lb).textContent = cats[p.category] || '';
    $('.lb-title', lb).textContent = p.title;
    $('.lb-sum', lb).textContent = p.summary || '';
    $('.lb-scope', lb).textContent = p.scope || '';
    $('.lb-year', lb).textContent = p.year || '';
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
    history.replaceState(null, '', '#p' + i);
    setTimeout(() => $('.lb-close', lb).focus(), 50);
  }
  function closeLB() {
    if (!lb) return;
    lb.classList.remove('open'); document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('.card[data-index]');
    if (!c || !grid) return; // on the homepage cards go to the work page
    e.preventDefault(); e.stopPropagation();
    openLB(+c.dataset.index);
  }, true);
  if (grid && /^#p\d+$/.test(location.hash)) document.addEventListener('anantham:ready', () => setTimeout(() => openLB(+location.hash.slice(2)), 500), { once: true });

  /* ---------------------------------------------------------------------
     Small things
     --------------------------------------------------------------------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  $$('[data-top]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }); }));

  /* Contact form: sends to Formspree if an endpoint is set, else opens email */
  const form = $('form[data-contact]');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const status = $('.form-status', form);
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const fd = new FormData(form);
      const types = fd.getAll('type').join(', ');
      const endpoint = form.dataset.endpoint;
      if (endpoint && !endpoint.includes('YOUR_FORM_ID')) {
        status.textContent = 'Sending…';
        try {
          const res = await fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error();
          form.reset(); status.textContent = 'Thank you. Your idea is with us, and we will be in touch soon.';
        } catch (err) { status.textContent = 'That did not send. Please email us directly at ' + form.dataset.email + '.'; }
        return;
      }
      const body = `Name: ${fd.get('name')}\nEmail: ${fd.get('email')}\nPhone: ${fd.get('phone') || '-'}\nProject: ${types || '-'}\nTimeline: ${fd.get('timeline') || '-'}\n\n${fd.get('message')}`;
      window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('New project enquiry from ' + fd.get('name'))}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app should open with your message ready to send.';
    });
  }

  /* Boot */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runPreloader); else runPreloader();
  if (!curtain) observeReveals();
})();
