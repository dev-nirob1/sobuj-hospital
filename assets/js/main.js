// Shobuj Hospital scripts. All markup is static HTML; JS only adds behaviour.
(function () {
  var isDesktop = function () { return window.matchMedia('(min-width: 1024px)').matches; };

  /* ---------- Navbar dropdowns (hover on desktop via CSS, click/tap everywhere) ---------- */
  var groups = Array.prototype.slice.call(document.querySelectorAll('[data-dd-group]'));
  function closeAll(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.setAttribute('data-open', 'false');
      var b = g.querySelector('[data-dd]');
      if (b) b.setAttribute('aria-expanded', 'false');
      if (!isDesktop()) g.querySelector('[data-dd-panel]').classList.add('hidden');
    });
  }
  groups.forEach(function (g) {
    var btn = g.querySelector('[data-dd]');
    var panel = g.querySelector('[data-dd-panel]');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = g.getAttribute('data-open') === 'true';
      closeAll(g);
      if (!isDesktop()) panel.classList.toggle('hidden', open);
      g.setAttribute('data-open', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-dd-group]')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  window.addEventListener('resize', function () {
    groups.forEach(function (g) {
      g.setAttribute('data-open', 'false');
      g.querySelector('[data-dd-panel]').classList.add('hidden');
    });
  });

  /* ---------- Swiper sliders ---------- */
  if (typeof Swiper !== 'undefined') {
    if (document.querySelector('.doctor-swiper')) {
      new Swiper('.doctor-swiper', {
        loop: true, spaceBetween: 24, slidesPerView: 1,
        autoplay: { delay: 3500, disableOnInteraction: false },
        navigation: { prevEl: '.doc-prev', nextEl: '.doc-next' },
        breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
      });
    }
  }

  /* ---------- Doctor search + department filter ---------- */
  var dGrid = document.getElementById('doctor-grid');
  if (dGrid) {
    var dSearch = document.getElementById('doctor-search');
    var dCards = Array.prototype.slice.call(dGrid.querySelectorAll('[data-dept]'));
    var dBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var dEmpty = document.getElementById('doctor-empty');
    var dept = 'all';
    var applyDocs = function () {
      var q = (dSearch.value || '').toLowerCase().trim(), shown = 0;
      dCards.forEach(function (c) {
        var ok = (dept === 'all' || c.getAttribute('data-dept') === dept) && c.getAttribute('data-name').indexOf(q) > -1;
        c.parentElement === dGrid ? c.classList.toggle('hidden', !ok) : null;
        if (ok) shown++;
      });
      if (dEmpty) dEmpty.classList.toggle('hidden', shown > 0);
    };
    dBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        dept = b.getAttribute('data-filter');
        dBtns.forEach(function (x) { x.setAttribute('data-active', x === b ? 'true' : 'false'); });
        applyDocs();
      });
    });
    dSearch.addEventListener('input', applyDocs);
    var q0 = new URLSearchParams(location.search).get('q');
    if (q0) { dSearch.value = q0; applyDocs(); }
  }

  /* ---------- Test price search + category filter ---------- */
  var tSearch = document.getElementById('test-search');
  if (tSearch) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-test]'));
    var tBtns = Array.prototype.slice.call(document.querySelectorAll('[data-tfilter]'));
    var tEmpty = document.getElementById('test-empty');
    var cat = 'all';
    var applyTests = function () {
      var q = tSearch.value.toLowerCase().trim(), shown = 0;
      rows.forEach(function (r) {
        var d = r.getAttribute('data-test');
        var ok = d.indexOf(q) > -1 && (cat === 'all' || d.indexOf(cat) > -1);
        r.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      if (tEmpty) tEmpty.classList.toggle('hidden', shown > 0);
    };
    tBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-tfilter');
        tBtns.forEach(function (x) { x.setAttribute('data-active', x === b ? 'true' : 'false'); });
        applyTests();
      });
    });
    tSearch.addEventListener('input', applyTests);
  }

  /* ---------- Serial form: preselect doctor / department from the link ---------- */
  var sp = new URLSearchParams(location.search);
  var selD = document.getElementById('serial-doctor');
  var selP = document.getElementById('serial-dept');
  if (selD && sp.get('doctor')) selD.value = sp.get('doctor');
  if (selP && sp.get('dept')) selP.value = sp.get('dept');

  /* ---------- Demo forms (no backend): show a thank-you message ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-demo-form]'), function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = f.querySelector('[data-form-msg]');
      if (m) m.classList.remove('hidden');
      f.reset();
    });
  });

  /* ---------- Count-up numbers ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, end = parseInt(el.getAttribute('data-count'), 10), start = null;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1400, 1);
          el.textContent = Math.floor(end * p);
          if (p < 1) requestAnimationFrame(step); else el.textContent = end;
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- Back-to-top ---------- */
  var topBtn = document.getElementById('back-to-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (topBtn) { topBtn.classList.toggle('hidden', y < 400); topBtn.classList.toggle('grid', y >= 400); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();
