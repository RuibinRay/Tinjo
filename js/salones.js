/* Tin Jo — themed rooms page. Runs after main.js, which handles the language, the header and the entrances.
   Here: the doors that open with the scroll, the room index, the photograph viewer and the phone pan. */
(function () {
  'use strict';

  var all = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var one = function (s, root) { return (root || document).querySelector(s); };
  var t = window.TINJO_T || function () { return ''; };
  var calm = document.documentElement.classList.contains('calm');
  var chapters = all('.ch');

  /* ---------- Doors: each stage opens as it rises into view, and closes again on the way back ---------- */
  var stages = all('.ch-stage');
  var ticking = false;
  function open() {
    ticking = false;
    var vh = window.innerHeight;
    stages.forEach(function (st) {
      var r = st.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = (vh * 0.94 - r.top) / (vh * 0.6);
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      p = 1 - Math.pow(1 - p, 2); /* ease out: quick to start, gentle to settle */
      st.style.setProperty('--p', p.toFixed(4));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(open); } }
  if (!calm && window.matchMedia('(min-width: 721px)').matches) {
    stages.forEach(function (st) { st.style.setProperty('--p', '0'); });
    open();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---------- Room index: mark the room on screen, and keep its chip in view ---------- */
  var index = one('#sal-index');
  var links = index ? all('a', index) : [];
  function mark(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && index.scrollWidth > index.clientWidth) index.scrollLeft = a.offsetLeft - 16;
    });
  }
  if ('IntersectionObserver' in window && links.length) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach(function (c) { seen.observe(c); });
  }

  /* ---------- Phone: the wide photograph starts in the middle and sweeps in once ---------- */
  all('.ch-pan').forEach(function (pan) {
    var centre = function (sweep) {
      var mid = (pan.scrollWidth - pan.clientWidth) / 2;
      if (mid <= 0) return;
      if (sweep && !calm && pan.scrollTo) { pan.scrollLeft = 0; pan.scrollTo({ left: mid, behavior: 'smooth' }); }
      else pan.scrollLeft = mid;
    };
    centre(false);
    window.addEventListener('load', function () { centre(false); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        centre(true);
      }, { threshold: 0.6 });
      io.observe(pan);
    }
  });

  /* ---------- Words that carry a number or a room's name ---------- */
  function roomName(ch) { return t('room.' + ch.getAttribute('data-home') + '.title'); }
  function label() {
    chapters.forEach(function (ch) {
      var name = roomName(ch);
      var shots = all('.shot', ch);
      var count = one('.ch-count', ch);
      if (count) count.textContent = t('sal.photos', { n: shots.length });
      shots.forEach(function (b) {
        var n = parseInt(b.getAttribute('data-i'), 10) + 1;
        var text = t('sal.photo', { room: name, n: n, t: shots.length });
        var img = one('img', b);
        if (img) img.alt = text; else b.setAttribute('aria-label', t('sal.open') + ': ' + text);
      });
    });
    if (lb && lb.open) show(cur, false);
  }
  document.addEventListener('tinjo:lang', label);

  /* ---------- Photograph viewer ---------- */
  var lb = one('#lb'), lbImg = one('#lb-img'), lbCap = one('#lb-cap'), lbPan = one('.lb-pan');
  var set = [], cur = 0, opener = null, capRoom = null;
  function show(i, reset) {
    cur = (i + set.length) % set.length;
    var b = set[cur];
    if (reset !== false) {
      lbImg.removeAttribute('srcset');
      lbImg.sizes = '100vw';
      lbImg.width = b.getAttribute('data-w');
      lbImg.height = b.getAttribute('data-h');
      lbImg.srcset = b.getAttribute('data-full');
      lbImg.src = b.getAttribute('data-full').split(', ').pop().split(' ')[0];
    }
    var text = t('sal.photo', { room: roomName(capRoom), n: cur + 1, t: set.length });
    lbImg.alt = text;
    lbCap.textContent = text;
    if (reset !== false) requestAnimationFrame(function () { lbPan.scrollLeft = (lbPan.scrollWidth - lbPan.clientWidth) / 2; });
  }
  function openViewer(btn) {
    capRoom = btn.closest('.ch');
    set = all('.shot', capRoom).sort(function (a, b) { return a.getAttribute('data-i') - b.getAttribute('data-i'); });
    opener = btn;
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    show(set.indexOf(btn));
  }
  function closeViewer() { if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  if (lb) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.shot');
      if (b) openViewer(b);
    });
    one('#lb-prev').addEventListener('click', function () { show(cur - 1); });
    one('#lb-next').addEventListener('click', function () { show(cur + 1); });
    one('#lb-close').addEventListener('click', closeViewer);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbPan) closeViewer(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    });
    lb.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); opener = null; });
    lbImg.addEventListener('load', function () { lbPan.scrollLeft = (lbPan.scrollWidth - lbPan.clientWidth) / 2; });
  }

  label();
})();
