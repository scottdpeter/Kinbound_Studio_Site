(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // Mobile nav
  var tog = document.querySelector('.nav-toggle'), menu = document.getElementById('nav-menu');
  if (tog && menu) tog.addEventListener('click', function () {
    var open = menu.classList.toggle('open'); tog.setAttribute('aria-expanded', open);
  });

  // Hero: cursor glow, bubbles you can pop, eyes in the dark
  var hero = document.querySelector('.hero');
  if (hero && !reduce) {
    var glow = hero.querySelector('.cursor-glow');
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      glow.style.setProperty('--my', (e.clientY - r.top) + 'px');
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
  }
  var mouse = { x: -999, y: -999 };
  var cv = hero && hero.querySelector('canvas');
  if (cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var bubbles = [], pops = [];
    function size() { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(initial) {
      var r = 4 + Math.random() * 20;
      bubbles.push({ x: Math.random() * W, y: initial ? Math.random() * H : H + r, r: r, vy: .25 + 14 / (r + 8) * .35, ph: Math.random() * 6.28, hue: Math.random() < .12 ? 'warm' : 'cool' });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      bubbles.forEach(function (b) {
        if (!reduce) { b.y -= b.vy; b.ph += .02; b.x += Math.sin(b.ph) * .35;
          var dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 90) { b.x += dx / d * 1.2; b.y += dy / d * 1.2; } }
        var g = ctx.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, b.r * .1, b.x, b.y, b.r);
        var c = b.hue === 'warm' ? '246,196,69' : '140,224,234';
        g.addColorStop(0, 'rgba(' + c + ',.05)'); g.addColorStop(1, 'rgba(' + c + ',.28)');
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(' + c + ',.55)'; ctx.stroke();
      });
      bubbles = bubbles.filter(function (b) { return b.y > -40; });
      while (bubbles.length < Math.max(14, W / 40)) spawn(false);
      pops.forEach(function (p) { p.t += 1; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.t * 1.6, 0, 6.283); ctx.strokeStyle = 'rgba(241,231,211,' + (1 - p.t / 18) + ')'; ctx.lineWidth = 2; ctx.stroke(); });
      pops = pops.filter(function (p) { return p.t < 18; });
      if (!reduce) requestAnimationFrame(draw);
    }
    size(); for (var i = 0; i < Math.max(14, W / 40); i++) spawn(true); draw();
    window.addEventListener('resize', function () { size(); if (reduce) draw(); });
    hero.addEventListener('click', function (e) {
      if (e.target.closest('a,button')) return;
      var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (var i = bubbles.length - 1; i >= 0; i--) {
        var b = bubbles[i];
        if (Math.hypot(b.x - x, b.y - y) < b.r + 6) { pops.push({ x: b.x, y: b.y, r: b.r, t: 0 }); bubbles.splice(i, 1); break; }
      }
    });
  }
  var eyes = document.querySelector('.eyes');
  if (eyes && !reduce) {
    setInterval(function () { eyes.classList.add('on'); setTimeout(function () { eyes.classList.add('blink'); setTimeout(function () { eyes.classList.remove('blink'); }, 140); }, 2200); setTimeout(function () { eyes.classList.remove('on'); }, 4600); }, 14000);
  }

  // Card tilt
  if (!reduce) document.querySelectorAll('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateX(' + (-py * 5) + 'deg) rotateY(' + (px * 6) + 'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  // Devlog filters
  var fbtns = document.querySelectorAll('.filters button');
  if (fbtns.length) {
    var status = document.getElementById('filter-status');
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filter, n = 0;
        fbtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        document.querySelectorAll('.timeline li').forEach(function (li) {
          var show = f === 'all' || li.dataset.tags.split(' ').indexOf(f) > -1; li.hidden = !show; if (show) n++;
        });
        if (status) status.textContent = n + (n === 1 ? ' post' : ' posts') + ' shown';
      });
    });
  }
})();
