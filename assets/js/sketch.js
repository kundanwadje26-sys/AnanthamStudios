/* ==========================================================================
   "Draw an idea" — a symmetry sketchpad. Any stroke is repeated around the
   centre and mirrored, so a scribble becomes a mandala in gold.
   ========================================================================== */
(function () {
  const pad = document.querySelector('[data-pad]');
  if (!pad) return;
  const canvas = pad.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const tools = document.querySelector('[data-pad-tools]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let N = 8, mirror = true, size = 0, dpr = 1, used = false, demo = null;
  let strokes = []; // kept so the drawing survives a resize

  function resize() {
    const r = pad.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    size = r.width;
    canvas.width = size * dpr; canvas.height = size * dpr;
    redraw();
  }
  function bgPaint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0A3632'; ctx.fillRect(0, 0, size, size);
    ctx.save(); ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = 'rgba(201,170,108,.12)'; ctx.lineWidth = 1;
    for (let i = 0; i < N; i++) { ctx.rotate(Math.PI * 2 / N); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size / 2); ctx.stroke(); }
    [.18, .33, .48].forEach(k => { ctx.beginPath(); ctx.arc(0, 0, size * k, 0, Math.PI * 2); ctx.stroke(); });
    ctx.restore();
  }
  function seg(a, b, w) {
    ctx.save(); ctx.translate(size / 2, size / 2);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#C9AA6C'; ctx.shadowColor = 'rgba(227,211,175,.55)'; ctx.shadowBlur = 6;
    ctx.lineWidth = w;
    for (let i = 0; i < N; i++) {
      ctx.rotate(Math.PI * 2 / N);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      if (mirror) { ctx.beginPath(); ctx.moveTo(-a[0], a[1]); ctx.lineTo(-b[0], b[1]); ctx.stroke(); }
    }
    ctx.restore();
  }
  function redraw() {
    bgPaint();
    strokes.forEach(s => { for (let i = 1; i < s.length; i++) seg(s[i - 1].p, s[i].p, s[i].w); });
  }
  // points are stored relative to the centre, in 0..1 units of the pad size
  const toLocal = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2), (e.clientY - r.top - r.height / 2)]; };
  let cur = null, last = null, lastT = 0;
  function addPoint(p, now) {
    const sp = last ? Math.hypot(p[0] - last[0], p[1] - last[1]) / Math.max(1, now - lastT) : 0;
    const w = Math.max(.8, Math.min(3.2, 3.2 - sp * 1.6));
    const norm = [p[0] / size, p[1] / size];
    if (last) seg(last, p, w);
    cur.push({ p: norm, w });
    last = p; lastT = now;
  }
  function stopDemo() { if (demo) { cancelAnimationFrame(demo); demo = null; strokes = []; redraw(); } }
  canvas.addEventListener('pointerdown', e => {
    stopDemo();
    canvas.setPointerCapture(e.pointerId);
    if (!used) { used = true; pad.classList.add('used'); }
    cur = []; strokes.push(cur); last = null; addPoint(toLocal(e), e.timeStamp);
  });
  canvas.addEventListener('pointermove', e => { if (!cur) return; addPoint(toLocal(e), e.timeStamp); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => canvas.addEventListener(t, () => { cur = null; last = null; }));
  // stored strokes are in pad units: rescale for redraw
  const _seg = seg;
  redraw = function () {
    bgPaint();
    strokes.forEach(s => { for (let i = 1; i < s.length; i++) _seg([s[i - 1].p[0] * size, s[i - 1].p[1] * size], [s[i].p[0] * size, s[i].p[1] * size], s[i].w); });
  };

  // A slow demo flourish until the visitor draws.
  function runDemo() {
    if (reduce.matches || used) return;
    strokes = []; redraw();
    let k = 0; let prev = null;
    const total = 260;
    const step = () => {
      if (used) return;
      const t = k / total;
      const a = t * Math.PI * 2;
      const r = size * (.12 + .3 * Math.abs(Math.sin(a * 1.5)) * (1 - t * .3));
      const p = [Math.sin(a * .5) * r * .55, -r];
      if (prev) _seg(prev, p, 1.6);
      prev = p; k++;
      if (k <= total) demo = requestAnimationFrame(step); else demo = null;
    };
    demo = requestAnimationFrame(step);
  }

  if (tools) tools.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { N = +b.dataset.n; tools.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); redraw(); }
    if (b.dataset.act === 'mirror') { mirror = !mirror; b.setAttribute('aria-pressed', mirror); redraw(); }
    if (b.dataset.act === 'clear') { stopDemo(); strokes = []; redraw(); }
    if (b.dataset.act === 'save') {
      const a = document.createElement('a');
      a.download = 'my-anantham-mandala.png'; a.href = canvas.toDataURL('image/png'); a.click();
    }
  });
  new ResizeObserver(resize).observe(pad);
  let started = false;
  new IntersectionObserver(([en]) => { if (en.isIntersecting && !started) { started = true; setTimeout(runDemo, 400); } }, { threshold: .4 }).observe(pad);
})();
