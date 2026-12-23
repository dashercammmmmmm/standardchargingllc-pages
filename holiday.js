/* Holiday look, 2026. Turns itself off as Jan 1, 2027 begins (Pacific). Safe to delete in January. */
(function () {
  if (Date.now() >= Date.parse('2027-01-01T00:00:00-08:00')) return;
  var nav = document.querySelector('.nav');
  if (!nav) return;

  var style = document.createElement('style');
  style.textContent =
    '.hol-lights{position:absolute;left:0;right:0;top:100%;height:16px;overflow:hidden;pointer-events:none;display:flex;justify-content:space-between;padding:0 6px}' +
    '.hol-lights:before{content:"";position:absolute;left:0;right:0;top:1px;height:1px;background:rgba(22,101,52,.45)}' +
    '.hol-lights i{position:relative;flex:none;width:6px;height:9px;margin-top:2px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;background:#f5b942;box-shadow:0 0 8px 2px rgba(245,185,66,.55)}' +
    '.hol-lights i:nth-child(3n+2){background:#22c55e;box-shadow:0 0 8px 2px rgba(34,197,94,.5)}' +
    '.hol-lights i:nth-child(3n){background:#e5484d;box-shadow:0 0 8px 2px rgba(229,72,77,.45)}' +
    '.hol-greet{display:inline-block;margin:0 0 18px;padding:8px 16px;border:1px solid #bbf7d0;border-radius:999px;background:#f0fdf4;color:#14532d;font-size:15px;font-weight:500;line-height:1.4}' +
    '@media(max-width:520px){.hol-greet{border-radius:16px}}' +
    '.hol-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1050;transition:opacity 2s}';
  document.head.appendChild(style);

  var lights = document.createElement('div');
  lights.className = 'hol-lights';
  lights.setAttribute('aria-hidden', 'true');
  function hang() {
    var n = Math.max(8, Math.floor(window.innerWidth / 34));
    lights.innerHTML = new Array(n + 1).join('<i></i>');
  }
  hang();
  window.addEventListener('resize', hang);
  nav.appendChild(lights);

  // Greeting and snow: homepage only.
  var hero = document.querySelector('.hero .hero-wrap');
  if (!hero) return;

  var greet = document.createElement('div');
  greet.className = 'hol-greet';
  greet.textContent = 'Happy holidays from Standard Charging. Here\u2019s to a charged-up new year.';
  var wrap = document.createElement('div');
  wrap.appendChild(greet);
  hero.insertBefore(wrap, hero.firstChild);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  c.className = 'hol-snow';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  var flakes = [];
  for (var i = 0; i < Math.min(70, c.width / 16); i++) {
    flakes.push({ x: Math.random() * c.width, y: -Math.random() * c.height * 0.6, r: 1.5 + Math.random() * 2, v: 40 + Math.random() * 50, p: Math.random() * 6 });
  }
  var start = null, last = null;
  function fall(t) {
    if (start === null) start = last = t;
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(148,184,214,.75)';
    flakes.forEach(function (f) {
      f.y += f.v * dt;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(t / 900 + f.p) * 12, f.y, f.r, 0, 6.3);
      ctx.fill();
    });
    if (t - start > 6000) c.style.opacity = '0';
    if (t - start > 8000) { c.remove(); return; }
    requestAnimationFrame(fall);
  }
  requestAnimationFrame(fall);
})();
