/* Studio page: the mark, drawn in three parts you can explore. */
(function () {
  const wrap = document.querySelector('[data-anatomy]');
  const holder = document.querySelector('[data-anatomy-svg]');
  if (!wrap || !holder || !window.AnanthamMark) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PARTS = {
    dots: ['dot1', 'dot2'],
    loops: ['loopUp', 'loopDn'],
    flames: ['flameR_top', 'flameL', 'flameR', 'tailL']
  };
  holder.style.position = 'relative';
  holder.style.aspectRatio = '420 / 1478';
  holder.style.height = 'min(78vh, 760px)';
  const layers = {};
  Object.keys(PARTS).forEach((name, i) => {
    const m = AnanthamMark({ color: '#C9AA6C' });
    m.svg.classList.add('part');
    m.svg.dataset.part = name;
    m.svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible';
    holder.appendChild(m.svg);
    layers[name] = m;
  });
  function drawAll(p) {
    Object.keys(PARTS).forEach(name => {
      const s = {};
      PARTS[name].forEach((k, j) => {
        const order = ['dot1', 'loopUp', 'loopDn', 'dot2', 'flameR_top', 'flameL', 'flameR', 'tailL'].indexOf(k);
        s[k] = (p * 9 - order) / 1.6;
      });
      layers[name].set(s);
    });
  }
  let played = false;
  function play() {
    if (played) return; played = true;
    if (reduce.matches) return drawAll(1);
    const t0 = performance.now(), dur = 2600;
    (function step(now) {
      const t = Math.min(1, (now - t0) / dur);
      drawAll(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }
  drawAll(0);
  new IntersectionObserver(([en]) => { if (en.isIntersecting) play(); }, { threshold: .3 }).observe(holder);

  const items = Array.from(wrap.querySelectorAll('[data-part]')).filter(el => el.tagName === 'BUTTON');
  function focus(name) {
    wrap.classList.toggle('focusing', !!name);
    Object.values(layers).forEach(m => m.svg.classList.toggle('on', m.svg.dataset.part === name));
    items.forEach(b => { b.classList.toggle('on', b.dataset.part === name); b.setAttribute('aria-pressed', b.dataset.part === name); });
  }
  items.forEach(b => {
    b.addEventListener('mouseenter', () => focus(b.dataset.part));
    b.addEventListener('focus', () => focus(b.dataset.part));
    b.addEventListener('click', () => focus(b.classList.contains('on') ? null : b.dataset.part));
    b.addEventListener('mouseleave', () => focus(null));
    b.addEventListener('blur', () => focus(null));
  });
})();
