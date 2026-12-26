/* Holiday calendar. Themes turn on and off by Pacific date, every year. */
(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;

  // Today in Pacific time. A ?hdate=YYYY-MM-DD override works on a local preview only.
  var iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now()));
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) {
    var q = /[?&]hdate=(\d{4}-\d\d-\d\d)/.exec(location.search);
    if (q) iso = q[1];
  }
  var y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10);
  function dow(mm, dd) { return new Date(Date.UTC(y, mm - 1, dd)).getUTCDay(); }
  var memorial = 31 - ((dow(5, 31) + 6) % 7);                 // last Monday of May
  var thanks = 1 + ((4 - dow(11, 1) + 7) % 7) + 21;           // fourth Thursday of November

  var t = null;
  if (m === 4) {
    var key = d <= 15 ? 'earthmonth' : d <= 22 ? 'earthday' : 'arbor';
    t = { key: key, host: true, fall: d <= 22 ? 'leaf' : 'petal',
          msg: d <= 15 ? 'Happy Earth Month. Every clean mile adds up.'
             : d <= 22 ? 'Happy Earth Day. Cleaner miles start close to home.'
             : 'Celebrating Arbor Day and Oregon\u2019s trees.' };
  } else if ((m === 9 && d >= 9) || (m === 10 && d <= 10)) {
    t = { key: 'drive', msg: (m === 9 && d === 9) ? 'Happy World EV Day. National Drive Electric Month starts today.' : 'It\u2019s National Drive Electric Month. Take the electric road.' };
  } else if (m === 5 && d >= memorial - 2 && d <= memorial) {
    t = { key: 'memorial', quiet: true, msg: 'Remembering those who gave their lives in service to our country.' };
  } else if (m === 7 && d <= 4) {
    t = { key: 'july', msg: 'Happy Independence Day from Standard Charging.' };
  } else if (m === 11 && d === 11) {
    t = { key: 'veterans', quiet: true, msg: 'Thank you, veterans, for your service.' };
  } else if (m === 11 && d >= thanks - 3 && d <= thanks + 3) {
    t = { key: 'thanks', fall: 'autumn', msg: 'Happy Thanksgiving from Standard Charging. We\u2019re grateful for this community.' };
  } else if (m === 12) {
    t = { key: 'winter', fall: 'snow', msg: 'Happy holidays from Standard Charging. Here\u2019s to a charged-up new year.' };
  }
  if (!t) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var april = m === 4;
  var grow = Math.min(1, 0.45 + (d - 1) / 21 * 0.55);          // leaves fill out April 1 to 22
  var bloom = Math.max(0, Math.min(1, (d - 21) / 7));           // blossoms arrive April 22 to 28

  var style = document.createElement('style');
  style.textContent =
    '.hol-lights{position:absolute;left:0;right:0;top:100%;height:18px;overflow:hidden;pointer-events:none;display:flex;justify-content:space-between;padding:0 6px}' +
    '.hol-lights:before{content:"";position:absolute;left:0;right:0;top:1px;height:1px;background:rgba(22,101,52,.45)}' +
    '.hol-lights i{position:relative;flex:none;width:6px;height:9px;margin-top:2px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;background:#f5b942;box-shadow:0 0 8px 2px rgba(245,185,66,.55)}' +
    '.hol-winter i:nth-child(3n+2){background:#22c55e;box-shadow:0 0 8px 2px rgba(34,197,94,.5)}' +
    '.hol-winter i:nth-child(3n){background:#e5484d;box-shadow:0 0 8px 2px rgba(229,72,77,.45)}' +
    '.hol-july i:nth-child(3n+1){background:#d62839;box-shadow:0 0 8px 2px rgba(214,40,57,.45)}' +
    '.hol-july i:nth-child(3n+2){background:#fff;border:1px solid #cbd5e1;box-shadow:0 0 8px 2px rgba(148,163,184,.45)}' +
    '.hol-july i:nth-child(3n){background:#2457c5;box-shadow:0 0 8px 2px rgba(36,87,197,.45)}' +
    '.hol-memorial,.hol-veterans{height:4px;padding:0;background:linear-gradient(90deg,#9f1d2f 0 33%,#e2e8f0 33% 67%,#1e3a6e 67%)}' +
    '.hol-memorial:before,.hol-veterans:before,.hol-drive:before{display:none}' +
    '.hol-drive{height:4px;padding:0;background:#bbf7d0}' +
    '.hol-drive b{position:absolute;top:0;bottom:0;width:22%;background:linear-gradient(90deg,transparent,#16a34a,transparent);left:39%}' +
    '.hol-vine{display:block;height:24px;padding:0}.hol-vine:before{display:none}.hol-vine svg{display:block}' +
    '.hol-greet{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;margin:0 0 18px;padding:8px 16px;border:1px solid #bbf7d0;border-radius:999px;background:#f0fdf4;color:#14532d;font-size:15px;font-weight:500;line-height:1.4}' +
    '.hol-greet a{background:#166534;color:#fff;text-decoration:none;border-radius:999px;padding:6px 14px;font-size:14px;white-space:nowrap}' +
    '@media(max-width:520px){.hol-greet{border-radius:16px}}' +
    '.hol-fall{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1050;transition:opacity 2s}';
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  var vine = april || t.key === 'thanks';
  bar.className = 'hol-lights hol-' + t.key + (vine ? ' hol-vine' : '');

  function leaf(x, y2, a, s, fill) {
    return '<path d="M0 0C4 -6 11 -6 15 0C11 6 4 6 0 0Z" fill="' + fill + '" transform="translate(' + x + ' ' + y2 + ') rotate(' + a + ') scale(' + s.toFixed(2) + ')"/>';
  }
  function flower(x, y2, o) {
    var s = '<g opacity="' + o.toFixed(2) + '" transform="translate(' + x + ' ' + y2 + ')">';
    for (var k = 0; k < 5; k++) s += '<ellipse cx="0" cy="-3.6" rx="2.6" ry="3.6" fill="#f9a8d4" transform="rotate(' + k * 72 + ')"/>';
    return s + '<circle r="1.8" fill="#f5b942"/></g>';
  }
  function hang() {
    var w = window.innerWidth, i, s;
    if (t.key === 'drive') { bar.innerHTML = '<b></b>'; return; }
    if (t.quiet) return;
    if (!vine) { bar.innerHTML = new Array(Math.max(8, Math.floor(w / 34)) + 1).join('<i></i>'); return; }
    var fills = april ? ['#22c55e', '#16a34a', '#4ade80'] : ['#d97706', '#b45309', '#c2410c'];
    s = '<svg width="' + w + '" height="24" viewBox="0 0 ' + w + ' 24"><path d="M0 4';
    for (i = 0; i < w; i += 60) s += 'q15 6 30 0t30 0';
    s += '" fill="none" stroke="' + (april ? '#3f7d4f' : '#92400e') + '" stroke-width="1.3"/>';
    var g = april ? grow : 1;
    for (i = 0; i * 26 < w; i++) s += leaf(i * 26 + 8, 5, i % 2 ? 55 : 125, g * (0.8 + (i % 3) * 0.12), fills[i % 3]);
    if (april && bloom > 0) for (i = 0; i * 92 < w; i++) s += flower(i * 92 + 40, 9, bloom);
    bar.innerHTML = s + '</svg>';
  }
  hang();
  window.addEventListener('resize', hang);
  nav.appendChild(bar);
  if (t.key === 'drive' && !still && bar.firstChild.animate) {
    bar.firstChild.animate([{ left: '-22%' }, { left: '100%' }], { duration: 3200, iterations: 3 });
  }

  // Greeting and brief motion: homepage only.
  var hero = document.querySelector('.hero .hero-wrap');
  if (!hero) return;

  var greet = document.createElement('div');
  greet.className = 'hol-greet hol-g-' + t.key;
  var span = document.createElement('span');
  span.textContent = t.msg;
  greet.appendChild(span);
  if (t.host) {
    var a = document.createElement('a');
    a.href = '/pages/become-a-host';
    a.textContent = 'Host a charger';
    greet.appendChild(a);
  }
  var wrap = document.createElement('div');
  wrap.appendChild(greet);
  hero.insertBefore(wrap, hero.firstChild);

  // Illustrated band. Objects were drawn by local models; this code only places them.
  if (['earthmonth','earthday','arbor','drive','memorial','july','veterans','thanks'].indexOf(t.key) > -1) {
    var TREE=(function(){
function TREE(bloom) {
  let svg = '<rect x="-5" y="-55" width="10" height="55" fill="#8b5e3c"/><circle cx="0" cy="-86" r="26" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="-22" cy="-72" r="18" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="22" cy="-72" r="18" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="-16" cy="-94" r="17" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="16" cy="-94" r="17" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="0" cy="-64" r="20" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="0" cy="-100" r="16" stroke="#334155" stroke-width="4" fill="#7cc47f"/><circle cx="0" cy="-86" r="26" stroke="none" fill="#7cc47f"/><circle cx="-22" cy="-72" r="18" stroke="none" fill="#7cc47f"/><circle cx="22" cy="-72" r="18" stroke="none" fill="#7cc47f"/><circle cx="-16" cy="-94" r="17" stroke="none" fill="#7cc47f"/><circle cx="16" cy="-94" r="17" stroke="none" fill="#7cc47f"/><circle cx="0" cy="-64" r="20" stroke="none" fill="#7cc47f"/><circle cx="0" cy="-100" r="16" stroke="none" fill="#7cc47f"/>';
  
  if (bloom) {
    const blossoms = [
      {x: -15, y: -90}, {x: 15, y: -90}, {x: -20, y: -75}, 
      {x: 20, y: -75}, {x: 0, y: -85}, {x: -10, y: -65},
      {x: 10, y: -65}, {x: -5, y: -100}, {x: 5, y: -100},
      {x: -25, y: -80}, {x: 25, y: -80}, {x: 0, y: -70},
      {x: -15, y: -55}, {x: 15, y: -55}
    ];
    
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      svg += `<circle cx="${b.x}" cy="${b.y}" r="2.4" fill="#f4a6c6"/><circle cx="${b.x}" cy="${b.y}" r="1.4" fill="#fbbf24"/>`;
    }
  }
  
  return svg;
}

;return TREE})();
    var TURBINE=(function(){
function TURBINE() {
  return `<polygon points="-4,0 4,0 2,-115 -2,-115" fill="white" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="translate(0,-115)">
<g class="rotor">
<path d="M0,0 C-3,-15 -2,-35 0,-50 C2,-35 3,-15 0,0 Z" fill="white" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M0,0 C-3,-15 -2,-35 0,-50 C2,-35 3,-15 0,0 Z" fill="white" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(120)"/>
<path d="M0,0 C-3,-15 -2,-35 0,-50 C2,-35 3,-15 0,0 Z" fill="white" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(240)"/>
<circle cx="0" cy="0" r="4" fill="white" stroke="#334155" stroke-width="2"/>
</g>
</g>`;
}

;return TURBINE})();
    var SOLAR=(function(){
function SOLAR() {
  const pts = (a) => a.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  const makePanel = (cx) => {
    const tl = [cx - 26, -62], tr = [cx + 26, -62];
    const bl = [cx - 30, -48], br = [cx + 30, -48];
    const id = 'cp' + cx;
    const s = [];

    s.push(`<clipPath id="${id}"><polygon points="${pts([tl, tr, br, bl])}"/></clipPath>`);
    s.push(`<polygon points="${pts([tl, tr, br, bl])}" fill="#2f6fd6" stroke="none"/>`);

    for (let i = 1; i <= 2; i++) {
      const t = i / 3;
      const a = lerp(tl, tr, t), b = lerp(bl, br, t);
      s.push(`<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" stroke="#ffffff" stroke-width="1" clip-path="url(#${id})"/>`);
    }
    const a = lerp(tl, bl, 0.5), b = lerp(tr, br, 0.5);
    s.push(`<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" stroke="#ffffff" stroke-width="1" clip-path="url(#${id})"/>`);

    s.push(`<polygon points="${pts([tl, tr, br, bl])}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`);
    return s;
  };

  const s = [];
  const posts = [[-50, -48], [-30, -62], [30, -62], [50, -48]];
  for (const [px, py] of posts) {
    s.push(`<line x1="${px}" y1="${py}" x2="${px}" y2="0" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`);
  }
  s.push(...makePanel(-30));
  s.push(...makePanel(30));
  return s.join('\n');
}

;return SOLAR})();
    var CHARGER=(function(){
function CHARGER() {
  return [
    '<rect x="-12" y="-76" width="24" height="76" rx="4" fill="#16a34a" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    '<rect x="-15" y="-6" width="30" height="6" rx="2" fill="#334155" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    '<rect x="-7" y="-68" width="14" height="12" rx="3" fill="#ffffff" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    '<polygon points="2,-48 -4,-38 0,-38 -2,-28 4,-38 0,-38" fill="#ffffff" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    '<rect x="-5" y="-76" width="10" height="3" rx="1.5" fill="#334155"/>'
  ].join('');
}

;return CHARGER})();
    var BURST=(function(){
function BURST(color) {
    let svg = '';
    const radius = 45;
    const startRadius = 14;
    const endRadius = 36;
    
    for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const x1 = Math.cos(angle) * startRadius;
        const y1 = -Math.sin(angle) * startRadius;
        const x2 = Math.cos(angle) * endRadius;
        const y2 = -Math.sin(angle) * endRadius;
        
        // Alternate lengths
        const length = i % 2 === 0 ? endRadius : startRadius;
        const x3 = Math.cos(angle) * length;
        const y3 = -Math.sin(angle) * length;
        
        svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
        svg += `<circle cx="${x3}" cy="${y3}" r="1" fill="${color}"/>`;
    }
    
    return svg;
}

;return BURST})();
    var CAR=(function(){
function CAR() {
  return `<path d="M-70,-16C-72,-28 -64,-34 -48,-36C-22,-47 -4,-48 16,-44C38,-31 60,-27 71,-20C70,-11 62,-9 -66,-9C-66,-9 -70,-16" fill="#dbeafe" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><path d="M-40,-35C-20,-44 -2,-45 15,-41C31,-31 31,-31 -40,-35" fill="#1e3a5f"/><line x1="-4" y1="-45" x2="-4" y2="-31" stroke="#dbeafe" stroke-width="2"/><line x1="-68" y1="-9" x2="-68" y2="-20" stroke="#334155" stroke-width="2"/><circle cx="-68" cy="-15" r="2" fill="#d62839"/><circle cx="70" cy="-15" r="2" fill="white"/><g class="wheel"><circle cx="-44" cy="-12" r="13" fill="#334155"/><circle cx="-44" cy="-12" r="8" fill="#cbd5e1"/><line x1="-44" y1="-25" x2="-44" y2="-25" stroke="#334155" stroke-width="1"/><line x1="-44" y1="1" x2="-44" y2="1" stroke="#334155" stroke-width="1"/><line x1="-57" y1="-12" x2="-57" y2="-12" stroke="#334155" stroke-width="1"/><line x1="-31" y1="-12" x2="-31" y2="-12" stroke="#334155" stroke-width="1"/><line x1="-44" y1="-25" x2="-44" y2="-25" stroke="#334155" stroke-width="1"/></g><g class="wheel"><circle cx="44" cy="-12" r="13" fill="#334155"/><circle cx="44" cy="-12" r="8" fill="#cbd5e1"/><line x1="44" y1="-25" x2="44" y2="-25" stroke="#334155" stroke-width="1"/><line x1="44" y1="1" x2="44" y2="1" stroke="#334155" stroke-width="1"/><line x1="31" y1="-12" x2="31" y2="-12" stroke="#334155" stroke-width="1"/><line x1="57" y1="-12" x2="57" y2="-12" stroke="#334155" stroke-width="1"/><line x1="44" y1="-25" x2="44" y2="-25" stroke="#334155" stroke-width="1"/></g>`;
}

;return CAR})();
    var POPPY=(function(){
function POPPY() {
  return `<path d="M0,0 C-1,-8 -1,-16 0,-28" stroke="#3f7d4e" stroke-width="2.5" fill="none"/><path d="M-2,-28 L0,-30 L2,-28 Z" fill="#3f7d4e"/><circle cx="0" cy="-34" r="9" fill="#c8102e"/><circle cx="0" cy="-34" r="6" fill="#c8102e"/><circle cx="0" cy="-34" r="3" fill="#c8102e"/><circle cx="0" cy="-34" r="1.5" fill="#c8102e"/><circle cx="0" cy="-34" r="3.5" fill="#1f2937"/>`;
}

;return POPPY})();
function FLAG(x,y,w) {
    const h = w / 1.9;
    const s = h / 13;
    const cw = 0.4 * w;
    const ch = 7 * s;
    
    let svg = `<g class="usflag" transform="translate(${x},${y})">`;
    
    // 13 stripes
    for (let i = 0; i < 13; i++) {
        const fill = i % 2 === 0 ? "#B22234" : "#ffffff";
        svg += `<rect class="stripe" x="0" y="${i * s}" width="${w}" height="${s}" fill="${fill}"/>`;
    }
    
    // Canton
    svg += `<rect x="0" y="0" width="${cw}" height="${ch}" fill="#3C3B6E"/>`;
    
    // 50 stars
    for (let r = 0; r < 9; r++) {
        const count = r % 2 === 0 ? 6 : 5;
        for (let c = 0; c < count; c++) {
            const cx = r % 2 === 0 ? cw * (2 * c + 1) / 12 : cw * (c + 1) / 6;
            const cy = ch * (r + 1) / 10;
            
            let points = "";
            for (let k = 0; k < 10; k++) {
                const a = -Math.PI / 2 + k * Math.PI / 5;
                const R = k % 2 === 0 ? 0.0308 * h : 0.0118 * h;
                const px = cx + R * Math.cos(a);
                const py = cy + R * Math.sin(a);
                points += `${px},${py} `;
            }
            
            svg += `<polygon class="star" fill="#fff" points="${points.trim()}"/>`;
        }
    }
    
    svg += "</g>";
    return svg;
}
    var at = function (x, y, inner, k) { return '<g transform="translate(' + x + ',' + y + ') scale(' + (k || 1) + ')">' + inner + '</g>'; };
    // Charger first, car in front of it: a Model 3 charges at the left rear.
    var plugged = function (x) {
      return at(x, 0, CHARGER()) +
        '<path class="hol-cable" d="M' + (x + 10) + ' -50 C' + (x + 20) + ' -8 ' + (x + 24) + ' -6 ' + (x + 31) + ' -27" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>' +
        '<g class="hol-car">' + at(x + 100, 0, CAR()) + '</g>' +
        '<g class="hol-batt" transform="translate(' + (x + 86) + ',-68)"><rect width="28" height="11" rx="3" fill="#fff" stroke="#334155" stroke-width="1.5"/><rect x="29" y="3" width="3" height="5" fill="#334155"/><rect class="hol-fill" x="2.5" y="2.5" width="23" height="6" rx="1.5" fill="#16a34a"/></g>';
    };
    var boom = function (x, y, c, k) { return at(x, y, '<g class="hol-boom">' + BURST(c) + '</g>', k); };
    var hung = function (x) { return '<rect x="' + (x - 6) + '" y="-166" width="91" height="5" rx="2.5" fill="#64748b"/><g transform="matrix(0,1,1,0,' + x + ',-160)">' + FLAG(0, 0, 150) + '</g>'; };
    var art = '';
    if (april) art = at(48, 0, TREE(t.key === 'arbor'), 1.1) + at(150, 0, TURBINE()) + at(255, 0, SOLAR()) + plugged(352) + at(565, 0, TREE(t.key === 'arbor'), 0.7);
    else if (t.key === 'drive') art = at(45, 0, TREE(false)) + plugged(105) + plugged(325) + at(560, 0, TREE(false), 0.85);
    else if (t.key === 'july') art = boom(70, -112, '#d62839', 1) + boom(150, -55, '#2457c5', 0.7) + boom(465, -108, '#2457c5', 1) + boom(540, -52, '#d62839', 0.75) +
      '<rect x="222" y="-160" width="5" height="160" rx="2" fill="#64748b"/><circle cx="224.5" cy="-161" r="5" fill="#d4a72c"/><g class="hol-wave">' + FLAG(227, -155, 165) + '</g>';
    else if (t.key === 'thanks') {
      var fallTree = function (c) { return TREE(false).replace(/#7cc47f/gi, c); };
      art = at(70, 0, fallTree('#e8892b'), 1.15) + at(150, 0, fallTree('#d4a72c'), 0.75) + plugged(232) + at(525, 0, fallTree('#c0492b'), 1.05);
    }
    else if (t.key === 'veterans') art = hung(165) + hung(356);
    else art = '<rect x="222" y="-165" width="5" height="165" rx="2" fill="#64748b"/><circle cx="224.5" cy="-166" r="5" fill="#d4a72c"/><g class="hol-wave">' + FLAG(227, -114, 140) + '</g>' +
      at(175, 0, POPPY()) + at(198, 0, POPPY(), 0.8) + at(252, 0, POPPY(), 0.9) + at(276, 0, POPPY(), 0.7);
    var scene = document.createElement('div');
    scene.style.cssText = 'margin:0 auto 14px;max-width:600px;text-align:center';
    scene.innerHTML = '<svg aria-hidden="true" viewBox="0 -172 600 178" style="display:block;width:100%;height:auto">' + art + '</svg>';
    wrap.insertBefore(scene, greet);
    if (!still && scene.animate) {
      scene.querySelectorAll('.rotor').forEach(function (e) { e.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 9000, iterations: Infinity }); });
      var T = 11000;
      scene.querySelectorAll('.hol-car').forEach(function (car, i) {
        var opt = { duration: T, delay: -i * T / 2 + (i ? 0 : -3000), iterations: Infinity };
        var box = car.parentNode, run = function (sel, frames) { var e = box.querySelectorAll(sel)[i]; if (e) e.animate(frames, opt); };
        var go = 'cubic-bezier(.2,.7,.3,1)';
        car.animate([{ transform: 'translateX(-130px)', opacity: 0, easing: go }, { opacity: 1, offset: 0.08 }, { transform: 'translateX(0)', opacity: 1, offset: 0.24 },
          { transform: 'translateX(0)', opacity: 1, offset: 0.74, easing: 'cubic-bezier(.5,0,.8,.4)' }, { opacity: 1, offset: 0.86 }, { transform: 'translateX(130px)', opacity: 0 }], opt);
        run('.hol-cable', [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.29 }, { opacity: 1, offset: 0.69 }, { opacity: 0, offset: 0.73 }, { opacity: 0 }]);
        run('.hol-batt', [{ opacity: 0 }, { opacity: 0, offset: 0.28 }, { opacity: 1, offset: 0.31 }, { opacity: 1, offset: 0.68 }, { opacity: 0, offset: 0.72 }, { opacity: 0 }]);
        var fill = box.querySelectorAll('.hol-fill')[i];
        fill.style.transformBox = 'fill-box'; fill.style.transformOrigin = 'left';
        fill.animate([{ transform: 'scaleX(.15)' }, { transform: 'scaleX(.15)', offset: 0.3 }, { transform: 'scaleX(1)', offset: 0.66 }, { transform: 'scaleX(1)' }], opt);
        car.querySelectorAll('.wheel').forEach(function (w) {
          w.style.transformBox = 'fill-box'; w.style.transformOrigin = 'center';
          w.animate([{ transform: 'rotate(0deg)', easing: go }, { transform: 'rotate(720deg)', offset: 0.24 }, { transform: 'rotate(720deg)', offset: 0.74, easing: 'ease-in' }, { transform: 'rotate(1440deg)' }], opt);
        });
      });
      scene.querySelectorAll('.hol-boom').forEach(function (e, i) { e.animate([{ transform: 'scale(.5)', opacity: 0.2 }, { transform: 'scale(1)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.1)', opacity: 0.15 }], { duration: t.quiet ? 4200 : 2400, delay: -i * 700, iterations: Infinity }); });
      scene.querySelectorAll('.hol-wave').forEach(function (e) { e.style.transformOrigin = '227px ' + (t.key === 'memorial' ? '-114px' : '-155px'); e.animate([{ transform: 'skewY(0deg)' }, { transform: 'skewY(2.5deg)' }, { transform: 'skewY(0deg)' }], { duration: 3600, iterations: Infinity }); });
    }
  }

  if (t.key === 'july' && !still) {
    var SHOW = (function () {
function SHOW(ctx, ms, W, H) {
  ctx.clearRect(0,0,W,H); if (ms >= 8000) return;
  const colors = ['#d62839','#2457c5','#d4a72c'];
  for (let i = 0; i < 12; i++) {
    const start = i*500;
    const age = ms - start;
    if (age < 0 || age > 2000) continue;
    const x = W*(0.1 + 0.8*((i*5)%12)/11);
    const top = H*(0.14 + 0.1*(i%4));
    const color = colors[i%3];
    if (age < 700) {
      const y = H - (H-top)*(age/700);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x,y+30);
      ctx.stroke();
    } else {
      const p = (age-700)/1300;
      const R = Math.min(W,H)*0.16*(1-Math.pow(1-p,3));
      ctx.globalAlpha = 1-p*p;
      for (let k = 0; k < 28; k++) {
        const a = k*Math.PI*2/28;
        const r = R*(k%2 ? 0.65 : 1);
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(x + r*Math.cos(a), top + r*Math.sin(a) + 40*p*p, 3, 0, Math.PI*2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

    ;return SHOW; })();
    var fc = document.createElement('canvas');
    fc.className = 'hol-fall';
    fc.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fc);
    fc.width = window.innerWidth;
    fc.height = window.innerHeight;
    var t0 = null;
    requestAnimationFrame(function frame(now) {
      if (t0 === null) t0 = now;
      SHOW(fc.getContext('2d'), now - t0, fc.width, fc.height);
      if (now - t0 > 8000) { fc.remove(); return; }
      requestAnimationFrame(frame);
    });
  }

  if (still || !t.fall) return;
  var c = document.createElement('canvas');
  c.className = 'hol-fall';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  var colors = { snow: ['rgba(148,184,214,.75)'], leaf: ['#4ade80', '#16a34a'], petal: ['#f9a8d4', '#fbcfe8', '#86efac'],
                 autumn: ['#d97706', '#b45309', '#c2410c'], spark: ['#d62839', '#2457c5', '#f5b942'] }[t.fall];
  var bits = [], count = Math.min(t.fall === 'snow' ? 70 : 34, c.width / (t.fall === 'snow' ? 16 : 30));
  for (var i = 0; i < count; i++) {
    bits.push({ x: Math.random() * c.width, y: -Math.random() * c.height * 0.6, r: 1.5 + Math.random() * 2, v: 40 + Math.random() * 50, p: Math.random() * 6, f: colors[i % colors.length] });
  }
  var start = null, last = null;
  function step(now) {
    if (start === null) start = last = now;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, c.width, c.height);
    bits.forEach(function (f) {
      f.y += f.v * dt;
      var x = f.x + Math.sin(now / 900 + f.p) * 12;
      ctx.fillStyle = f.f;
      ctx.beginPath();
      if (t.fall === 'snow') ctx.arc(x, f.y, f.r, 0, 6.3);
      else if (t.fall === 'spark') {
        for (var k = 0; k < 8; k++) { var rr = k % 2 ? f.r * 0.6 : f.r * 2.2, an = k * Math.PI / 4; ctx.lineTo(x + rr * Math.cos(an), f.y + rr * Math.sin(an)); }
      } else ctx.ellipse(x, f.y, f.r * 2.2, f.r * 1.1, Math.sin(now / 700 + f.p), 0, 6.3);
      ctx.fill();
    });
    if (now - start > 6000) c.style.opacity = '0';
    if (now - start > 8000) { c.remove(); return; }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
