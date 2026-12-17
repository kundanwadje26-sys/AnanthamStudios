/* ==========================================================================
   Anantham line art: discipline icons and project cover artwork.
   Everything is drawn in the two brand colours, as fine "gold thread" lines.
   When you have real project photos, set `image` in projects.js and the
   photo replaces the artwork automatically.
   ========================================================================== */
(function () {
  const A = window.ANANTHAM;
  const C = { green: '#0F4C45', deep: '#0A3632', gold: '#C9AA6C', soft: '#E3D3AF', pale: '#EFE5CF', ivory: '#F7F2E8' };

  // One shared <symbol> of the mark, reused everywhere with <use>.
  function injectSymbol() {
    if (document.getElementById('am-mark')) return;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = '<symbol id="am-mark" viewBox="0 0 420 1478"><path d="' + A.markD + '"/></symbol>';
    document.body.prepend(s);
  }
  const mark = (x, y, h, fill, op) =>
    `<use href="#am-mark" x="${x}" y="${y}" width="${h * 420 / 1478}" height="${h}" fill="${fill}" opacity="${op == null ? 1 : op}"/>`;

  /* ---------- Small discipline drawings (200 x 150) ---------- */
  const P = 'pathLength="1"';
  const ICONS = {
    brand: `
      <rect ${P} x="22" y="30" width="96" height="64" rx="3"/>
      <rect ${P} x="62" y="60" width="96" height="64" rx="3" transform="rotate(-8 110 92)"/>
      <circle ${P} cx="160" cy="44" r="22"/>
      <path ${P} d="M160 28 C150 38 150 50 160 60 C170 50 170 38 160 28 Z"/>
      <line ${P} x1="34" y1="44" x2="78" y2="44"/><line ${P} x1="34" y1="52" x2="64" y2="52"/>`,
    interiors: `
      <path ${P} d="M20 130 L70 92 L130 92 L180 130"/>
      <path ${P} d="M70 92 L70 22 L130 22 L130 92"/>
      <path ${P} d="M86 70 L86 46 C86 34 114 34 114 46 L114 70 Z"/>
      <path ${P} d="M52 118 L52 104 C52 98 58 96 64 96 L136 96 C142 96 148 98 148 104 L148 118 Z"/>
      <line ${P} x1="100" y1="0" x2="100" y2="16"/><path ${P} d="M92 16 L108 16 L104 24 L96 24 Z"/>`,
    renders: `
      <path ${P} d="M100 30 L150 56 L150 106 L100 132 L50 106 L50 56 Z"/>
      <path ${P} d="M50 56 L100 82 L150 56 M100 82 L100 132"/>
      <path ${P} d="M14 20 L14 8 L26 8 M174 8 L186 8 L186 20 M186 130 L186 142 L174 142 M26 142 L14 142 L14 130"/>
      <circle ${P} cx="160" cy="28" r="6"/>`,
    catalogues: `
      <path ${P} d="M100 34 C80 24 46 22 22 28 L22 124 C46 118 80 120 100 130 C120 120 154 118 178 124 L178 28 C154 22 120 24 100 34 Z"/>
      <line ${P} x1="100" y1="34" x2="100" y2="130"/>
      <rect ${P} x="34" y="40" width="52" height="40"/>
      <line ${P} x1="114" y1="46" x2="164" y2="44"/><line ${P} x1="114" y1="58" x2="164" y2="56"/><line ${P} x1="114" y1="70" x2="150" y2="69"/>
      <line ${P} x1="34" y1="94" x2="86" y2="96"/><line ${P} x1="34" y1="104" x2="72" y2="106"/>`,
    mockups: `
      <path ${P} d="M30 60 L80 44 L130 60 L80 76 Z M30 60 L30 116 L80 132 L80 76 M130 60 L130 116 L80 132"/>
      <path ${P} d="M140 52 L184 52 L178 132 L146 132 Z"/>
      <path ${P} d="M152 52 C152 36 172 36 172 52"/>
      <circle ${P} cx="56" cy="92" r="9"/>`,
    custom: `
      <path ${P} d="M60 128 L60 50 C60 22 140 22 140 50 L140 128 Z"/>
      <path ${P} d="M72 128 L72 54 C72 34 128 34 128 54 L128 128"/>
      <path ${P} d="M100 52 C88 66 88 84 100 98 C112 84 112 66 100 52 Z"/>
      <circle ${P} cx="100" cy="75" r="3"/>
      <path ${P} d="M30 130 L170 130"/>`
  };
  function icon(key) {
    return `<svg viewBox="0 0 200 150" fill="none" stroke="${C.gold}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key] || ''}</svg>`;
  }

  /* ---------- Cover artwork (400 x 500) ---------- */
  const THEMES = {
    green: { bg: C.green, line: C.gold, soft: 'rgba(201,170,108,.35)', fill: C.deep },
    deep: { bg: C.deep, line: C.gold, soft: 'rgba(201,170,108,.3)', fill: C.green },
    ivory: { bg: C.ivory, line: C.green, soft: 'rgba(15,76,69,.25)', fill: C.pale },
    gold: { bg: C.pale, line: C.green, soft: 'rgba(15,76,69,.25)', fill: C.soft }
  };
  const SCENES = {
    identity: (t) => `
      <g transform="rotate(-7 200 250)">
        <rect x="70" y="90" width="190" height="260" fill="${t.fill}" stroke="${t.line}"/>
        ${mark(92, 112, 46, C.gold)}
        <line x1="92" y1="190" x2="230" y2="190" stroke="${t.soft}"/><line x1="92" y1="204" x2="230" y2="204" stroke="${t.soft}"/>
        <line x1="92" y1="218" x2="200" y2="218" stroke="${t.soft}"/><line x1="92" y1="232" x2="220" y2="232" stroke="${t.soft}"/>
      </g>
      <g transform="rotate(10 290 340)">
        <rect x="210" y="300" width="150" height="88" fill="${t.bg}" stroke="${t.line}"/>
        ${mark(226, 312, 60, C.gold)}
        <line x1="260" y1="350" x2="340" y2="350" stroke="${t.soft}"/><line x1="260" y1="362" x2="318" y2="362" stroke="${t.soft}"/>
      </g>
      <circle cx="315" cy="150" r="44" fill="none" stroke="${t.line}"/><circle cx="315" cy="150" r="37" fill="none" stroke="${t.soft}"/>
      ${mark(304, 117, 66, C.gold)}`,
    living: (t) => `
      <path d="M0 420 L120 330 L280 330 L400 420" fill="none" stroke="${t.line}"/>
      <path d="M120 330 L120 90 L280 90 L280 330" fill="none" stroke="${t.line}"/>
      <path d="M160 270 L160 170 C160 125 240 125 240 170 L240 270 Z" fill="${t.fill}" stroke="${t.line}"/>
      <line x1="200" y1="132" x2="200" y2="270" stroke="${t.soft}"/><line x1="160" y1="215" x2="240" y2="215" stroke="${t.soft}"/>
      <path d="M86 390 L86 352 C86 340 98 336 110 336 L290 336 C302 336 314 340 314 352 L314 390 Z" fill="${t.bg}" stroke="${t.line}"/>
      <path d="M86 364 L314 364" stroke="${t.soft}"/>
      <ellipse cx="200" cy="418" rx="62" ry="12" fill="none" stroke="${t.line}"/>
      <line x1="200" y1="0" x2="200" y2="58" stroke="${t.line}"/><path d="M182 58 L218 58 L210 76 L190 76 Z" fill="none" stroke="${t.line}"/>
      <path d="M340 330 C330 300 350 280 344 250 M344 300 C360 290 366 270 362 252 M342 290 C326 280 322 262 326 246" fill="none" stroke="${t.line}"/>
      <path d="M330 330 L356 330 L352 360 L334 360 Z" fill="none" stroke="${t.line}"/>`,
    kitchen: (t) => `
      <path d="M200 250 L330 316 L330 376 L200 442 L70 376 L70 316 Z" fill="${t.fill}" stroke="${t.line}"/>
      <path d="M70 316 L200 382 L330 316 M200 382 L200 442" fill="none" stroke="${t.line}"/>
      <path d="M70 316 L200 250 L330 316" fill="none" stroke="${t.line}"/>
      ${[130, 200, 270].map(x => `<line x1="${x}" y1="40" x2="${x}" y2="160" stroke="${t.line}"/><path d="M${x - 18} 160 C${x - 18} 140 ${x + 18} 140 ${x + 18} 160 Z" fill="none" stroke="${t.line}"/><ellipse cx="${x}" cy="200" rx="22" ry="6" fill="none" stroke="${t.soft}"/>`).join('')}
      <path d="M24 34 L24 14 L44 14 M356 14 L376 14 L376 34 M376 466 L376 486 L356 486 M44 486 L24 486 L24 466" fill="none" stroke="${t.line}"/>`,
    catalogue: (t) => `
      <path d="M200 140 C160 118 90 112 40 124 L40 380 C90 368 160 372 200 396 C240 372 310 368 360 380 L360 124 C310 112 240 118 200 140 Z" fill="${t.fill}" stroke="${t.line}"/>
      <line x1="200" y1="140" x2="200" y2="396" stroke="${t.line}"/>
      <rect x="62" y="150" width="114" height="130" fill="${t.bg}" stroke="${t.line}"/>
      ${mark(108, 164, 102, C.gold)}
      <line x1="62" y1="306" x2="176" y2="310" stroke="${t.soft}"/><line x1="62" y1="322" x2="150" y2="326" stroke="${t.soft}"/>
      <text x="224" y="186" font-family="GFS Didot, Didot, serif" font-size="34" fill="${t.line}">Aa</text>
      ${[212, 228, 244, 260, 276].map((y, i) => `<line x1="224" y1="${y}" x2="${i % 2 ? 320 : 336}" y2="${y - 2}" stroke="${t.soft}"/>`).join('')}
      <rect x="224" y="294" width="52" height="52" fill="${C.green}"/><rect x="284" y="294" width="52" height="52" fill="${C.gold}"/>`,
    packaging: (t) => `
      <path d="M60 220 L170 186 L280 220 L170 254 Z" fill="${t.bg}" stroke="${t.line}"/>
      <path d="M60 220 L60 360 L170 396 L170 254 Z" fill="${t.fill}" stroke="${t.line}"/>
      <path d="M280 220 L280 360 L170 396" fill="none" stroke="${t.line}"/>
      ${mark(98, 260, 92, C.gold)}
      <path d="M262 160 L350 160 L340 410 L272 410 Z" fill="${t.fill}" stroke="${t.line}"/>
      <path d="M286 160 C286 118 326 118 326 160" fill="none" stroke="${t.line}"/>
      <circle cx="306" cy="282" r="28" fill="none" stroke="${t.line}"/>
      ${mark(299, 259, 46, C.gold)}`,
    invitation: (t) => `
      <rect x="80" y="60" width="240" height="380" fill="${t.fill}" stroke="${t.line}"/>
      <path d="M110 420 L110 170 C110 95 290 95 290 170 L290 420 Z" fill="none" stroke="${t.line}"/>
      <path d="M124 420 L124 174 C124 112 276 112 276 174 L276 420" fill="none" stroke="${t.soft}"/>
      ${mark(183, 150, 220, C.gold)}
      <line x1="150" y1="396" x2="250" y2="396" stroke="${t.soft}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${100 + i * 28.5}" cy="78" r="2.2" fill="${C.gold}"/>`).join('')}`,
    retail: (t) => `
      <path d="M0 400 L400 400" stroke="${t.line}"/>
      ${[40, 160, 280].map(x => `<path d="M${x} 400 L${x} 170 C${x} 115 ${x + 80} 115 ${x + 80} 170 L${x + 80} 400" fill="${t.fill}" stroke="${t.line}"/>
        <line x1="${x + 10}" y1="230" x2="${x + 70}" y2="230" stroke="${t.soft}"/><line x1="${x + 10}" y1="290" x2="${x + 70}" y2="290" stroke="${t.soft}"/><line x1="${x + 10}" y1="350" x2="${x + 70}" y2="350" stroke="${t.soft}"/>`).join('')}
      <rect x="150" y="430" width="100" height="40" fill="none" stroke="${t.line}"/>
      <rect x="164" y="410" width="72" height="20" fill="none" stroke="${t.line}"/>`,
    guide: (t) => `
      <rect x="50" y="70" width="300" height="360" fill="${t.fill}" stroke="${t.line}"/>
      <rect x="74" y="96" width="120" height="120" fill="${C.green}"/><rect x="206" y="96" width="120" height="120" fill="${C.gold}"/>
      ${mark(120, 104, 104, C.gold)}
      <text x="74" y="300" font-family="GFS Didot, Didot, serif" font-size="74" fill="${t.line}">Aa</text>
      <text x="206" y="252" font-family="GFS Didot, Didot, serif" font-size="13" letter-spacing="3" fill="${t.line}">#0F4C45</text>
      <text x="206" y="272" font-family="GFS Didot, Didot, serif" font-size="13" letter-spacing="3" fill="${t.line}">#C9AA6C</text>
      ${[330, 346, 362, 378, 394].map((y, i) => `<line x1="74" y1="${y}" x2="${i % 2 ? 280 : 326}" y2="${y}" stroke="${t.soft}"/>`).join('')}`
  };
  function cover(scene, theme) {
    const t = THEMES[theme] || THEMES.green;
    const body = (SCENES[scene] || SCENES.identity)(t);
    return `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="500" fill="${t.bg}"/>
      ${mark(330, 380, 230, t.line, .06)}
      <g stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${body}</g>
    </svg>`;
  }

  function media(p) {
    if (p.image) return `<img src="${p.image}" alt="${p.alt || p.title}" loading="lazy">`;
    return cover(p.art, p.theme);
  }

  window.AnanthamArt = { injectSymbol, icon, cover, media, mark };
})();
