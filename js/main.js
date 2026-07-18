(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- scroll reveal ----------
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // ---------- scroll progress bar ----------
  var progressEl = document.getElementById('progress-bar');
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    if (progressEl) progressEl.style.transform = 'scaleX(' + p + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- rotating headline word ----------
  var words = ['think', 'worry', 'stress'];
  var wordEl = document.getElementById('rotating-word');
  if (wordEl && !reduceMotion) {
    var wi = 0;
    setInterval(function () {
      wi = (wi + 1) % words.length;
      wordEl.textContent = words[wi];
      wordEl.style.animation = 'none';
      void wordEl.offsetWidth;
      wordEl.style.animation = 'wordSwap 0.55s ease';
    }, 2600);
  }

  // ---------- custom cursor ----------
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var cur = document.getElementById('cursor');
    var pill = document.getElementById('cursor-pill');
    var arrow = document.getElementById('cursor-arrow');
    if (cur && pill && arrow) {
      document.body.setAttribute('data-custom-cursor', '');
      var tx = -100, ty = -100, x = -100, y = -100, shown = false;
      var accent = function () {
        return (getComputedStyle(document.body).getPropertyValue('--accent') || '#b9502e').trim() || '#b9502e';
      };
      window.addEventListener('mousemove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!shown) { cur.style.opacity = '1'; shown = true; }
        var t = e.target;
        var link = t.closest ? t.closest('a') : null;
        var sec = t.closest ? t.closest('[data-cursor-label]') : null;
        var label = link ? 'open ↗' : (sec ? sec.getAttribute('data-cursor-label') : 'hello');
        var theme = link ? 'accent' : (sec ? (sec.getAttribute('data-cursor-theme') || 'dark') : 'dark');
        if (pill.textContent !== label) pill.textContent = label;
        var bg = '#1c1712', fg = '#f7f3ec', ar = '#1c1712';
        if (theme === 'light') { bg = '#f7f3ec'; fg = '#1c1712'; ar = '#f7f3ec'; }
        else if (theme === 'accent') { bg = accent(); fg = '#f7f3ec'; ar = accent(); }
        pill.style.background = bg; pill.style.color = fg;
        arrow.style.borderLeftColor = ar;
      }, { passive: true });
      (function loop() {
        x += (tx - x) * 0.25; y += (ty - y) * 0.25;
        cur.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        requestAnimationFrame(loop);
      })();
      document.documentElement.addEventListener('mouseleave', function () {
        cur.style.opacity = '0'; shown = false;
      });
    }
  }

  // ---------- particles ----------
  if (!reduceMotion) {
    startParticles(document.getElementById('canvas-hero'), 'rgba(28,23,18,', 0.35, 55);
    startParticles(document.getElementById('canvas-process'), 'rgba(247,243,236,', 0.28, 55);
    startParticles(document.getElementById('canvas-footer'), 'rgba(247,243,236,', 0.28, 55);
  }

  function startParticles(canvas, colorPrefix, lineAlpha, density) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0;
    var dpr = window.devicePixelRatio || 1;
    function resize() {
      var r = canvas.getBoundingClientRect();
      w = canvas.width = r.width * dpr;
      h = canvas.height = r.height * dpr;
    }
    resize();
    var ro = new ResizeObserver(resize);
    ro.observe(canvas);
    var n = Math.round(density * Math.min(1.6, (w * h) / (1400 * 700 * dpr * dpr) + 0.4));
    var pts = Array.from({ length: Math.max(18, n) }, function () {
      return {
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35 * dpr,
        vy: (Math.random() - 0.5) * 0.35 * dpr,
        r: (Math.random() * 1.6 + 0.8) * dpr,
      };
    });
    var linkDist = 130 * dpr;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = colorPrefix + '0.5)';
        ctx.fill();
      }
      for (var a = 0; a < pts.length; a++) {
        for (var b = a + 1; b < pts.length; b++) {
          var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
          var d = Math.hypot(dx, dy);
          if (d < linkDist) {
            ctx.beginPath();
            ctx.moveTo(pts[a].x, pts[a].y);
            ctx.lineTo(pts[b].x, pts[b].y);
            ctx.strokeStyle = colorPrefix + (lineAlpha * (1 - d / linkDist)).toFixed(3) + ')';
            ctx.lineWidth = dpr * 0.7;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
