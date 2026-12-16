(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* ---------- theme toggle ---------- */
  var toggle = $('#theme-toggle');
  function syncToggle() {
    var dark = document.documentElement.classList.contains('dark');
    if (toggle) toggle.textContent = dark ? '☀' : '☾';
  }
  syncToggle();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var root = document.documentElement;
      var dark = root.className === 'light';
      root.className = dark ? 'dark' : 'light';
      root.style.colorScheme = dark ? 'dark' : 'light';
      try { localStorage.setItem('seclab-theme', dark ? 'dark' : 'light'); } catch (e) {}
      syncToggle();
      if (window.__refreshParticles) window.__refreshParticles();
    });
  }

  /* ---------- nav scroll state ---------- */
  var header = $('#site-header');
  var backTop = $('#back-to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (backTop) backTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- scroll cue ---------- */
  var cue = $('#scroll-cue');
  if (cue) cue.addEventListener('click', function () {
    var target = $('#main-posts');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- mobile menu ---------- */
  var navToggle = $('#nav-toggle');
  var nav = $('#main-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () { nav.classList.toggle('open'); });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  /* ---------- typed text ---------- */
  var typed = $('#typed');
  if (typed) {
    var words = [
      'echo "keep learning, keep building"',
      '网络安全 · 渗透测试 · CTF',
      'network security, one command at a time',
      'learning by building things'
    ];
    var wi = 0, ci = 0, del = false;
    function tick() {
      var w = words[wi];
      if (!del) {
        ci++;
        typed.textContent = w.slice(0, ci);
        if (ci >= w.length) { del = true; setTimeout(tick, 1900); return; }
      } else {
        ci--;
        typed.textContent = w.slice(0, ci);
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; }
      }
      setTimeout(tick, del ? 24 : 58);
    }
    setTimeout(tick, 500);
  }

  /* ---------- particle network on hero ---------- */
  var canvas = $('#particles');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var pts = [], w = 0, h = 0, dpr = 1;
    function colors() {
      var dark = document.documentElement.classList.contains('dark');
      return dark ? { dot: 'rgba(120,200,255,.5)', line: 'rgba(109,131,242,', glow: 'rgba(74,158,255,.5)' }
                  : { dot: 'rgba(109,131,242,.4)', line: 'rgba(109,131,242,', glow: 'rgba(74,158,255,.45)' };
    }
    var col = colors();
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = canvas.offsetWidth * dpr;
      h = canvas.height = canvas.offsetHeight * dpr;
    }
    function seed() {
      pts = [];
      var n = Math.min(64, Math.floor(w / 22));
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
          r: (1.4 + Math.random() * 1.8) * dpr
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var limit = 130 * dpr;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < limit) {
            ctx.strokeStyle = col.line + (1 - d / limit) * .2 + ')';
            ctx.lineWidth = dpr * .6;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = col.dot;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    window.__refreshParticles = function () { col = colors(); };
    resize(); seed(); draw();
    window.addEventListener('resize', function () { resize(); seed(); });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- search ---------- */
  var searchOpen = $('#search-open');
  var searchModal = $('#search-modal');
  var searchInput = $('#search-input');
  var searchClose = $('#search-close');
  var searchResults = $('#search-results');
  var posts = window.__POSTS__ || [];

  function renderResults(q) {
    if (!searchResults) return;
    var key = q.trim().toLowerCase();
    var list = key ? posts.filter(function (p) { return p.title.toLowerCase().indexOf(key) >= 0; }) : posts.slice(0, 8);
    if (!list.length) { searchResults.innerHTML = '<div class="search-empty">没有找到匹配的文章</div>'; return; }
    searchResults.innerHTML = list.map(function (p) {
      return '<a class="search-result" href="' + p.url + '"><strong>' + p.title + '</strong><small>' + p.date + '</small></a>';
    }).join('');
  }
  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('open');
    searchModal.setAttribute('aria-hidden', 'false');
    if (searchInput) { searchInput.value = ''; renderResults(''); searchInput.focus(); }
  }
  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.remove('open');
    searchModal.setAttribute('aria-hidden', 'true');
  }
  if (searchOpen) searchOpen.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchModal) searchModal.addEventListener('click', function (e) { if (e.target === searchModal) closeSearch(); });
  if (searchInput) searchInput.addEventListener('input', function () { renderResults(this.value); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
    if (e.key === '/' && !/input|textarea/i.test((e.target.tagName || ''))) { e.preventDefault(); openSearch(); }
  });
})();
