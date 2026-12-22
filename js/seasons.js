/* Tin Jo — festive dress for the site: Navidad, Halloween, 15 de septiembre, Año Nuevo Lunar…
   Everything here is laid on top of the page and lets every tap through, so no block of the layout moves.
   Every season is OFF until someone turns it on in admin.html (Fechas especiales).
   To look at one without turning it on: index.html?season=navidad&intro=0
   Drawings live in this file as SVG; a picture made later goes in "art" (admin.html, or assets/seasons/). */
(function () {
  'use strict';

  /* ---------- drawings ---------- */
  function svg(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>'; }
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  var HEART = 'M0 4.6C-6-.4-4.6-5-1.900-5-.700-5 0-4 0-3.200 0-4 .7-5 1.900-5 4.600-5 6-.4 0 4.600Z';
  function heart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="' + HEART + '" fill="' + c + '"/>'; }
  function flower(x, y, r, c, mid) {
    var s = '';
    for (var i = 0; i < 5; i++) s += '<ellipse cx="' + x + '" cy="' + (y - r * .62) + '" rx="' + r * .4 + '" ry="' + r * .62 + '" fill="' + c + '" transform="rotate(' + i * 72 + ' ' + x + ' ' + y + ')"/>';
    return s + '<circle cx="' + x + '" cy="' + y + '" r="' + r * .26 + '" fill="' + mid + '"/>';
  }
  function bulb(x, y, c) { return '<rect x="' + (x - 2) + '" y="' + (y - 1) + '" width="4" height="4" rx="1" fill="#6B5A3A"/><path d="M' + (x - 3.6) + ' ' + (y + 6) + 'a3.600 3.600 0 0 1 7.200 0c0 3-2 6-3.600 7.500-1.600-1.500-3.600-4.500-3.600-7.500z" fill="' + c + '"/>'; }
  function lantern(x, y, c, cap) {
    return '<path d="M' + x + ' ' + (y - 4) + 'v4" stroke="' + cap + '" stroke-width="1.4"/><rect x="' + (x - 5) + '" y="' + y + '" width="10" height="2.600" rx="1" fill="' + cap + '"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 9) + '" rx="10" ry="7.400" fill="' + c + '"/><path d="M' + x + ' ' + (y + 1.8) + 'v14.400M' + (x - 5) + ' ' + (y + 3) + 'q-3 6 0 12M' + (x + 5) + ' ' + (y + 3) + 'q3 6 0 12" stroke="' + cap + '" stroke-width=".9" fill="none"/>' +
      '<rect x="' + (x - 5) + '" y="' + (y + 15.6) + '" width="10" height="2.400" rx="1" fill="' + cap + '"/><path d="M' + x + ' ' + (y + 18) + 'v7M' + (x - 2.4) + ' ' + (y + 18) + 'v5M' + (x + 2.4) + ' ' + (y + 18) + 'v5" stroke="' + c + '" stroke-width="1.400"/>';
  }
  function pumpkin(x, y, r) {
    return '<path d="M' + x + ' ' + (y - r * .7) + 'q1-4 4-4.500" stroke="#5E7A3A" stroke-width="2.200" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="' + (x - r * .5) + '" cy="' + y + '" rx="' + r * .62 + '" ry="' + r * .78 + '" fill="#D9731F"/><ellipse cx="' + (x + r * .5) + '" cy="' + y + '" rx="' + r * .62 + '" ry="' + r * .78 + '" fill="#D9731F"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + r * .55 + '" ry="' + r * .84 + '" fill="#EE8C2F"/>' +
      '<path d="M' + (x - r * .55) + ' ' + (y - r * .05) + 'l' + r * .2 + '-' + r * .34 + ' ' + r * .2 + ' ' + r * .34 + 'zM' + (x + r * .15) + ' ' + (y - r * .05) + 'l' + r * .2 + '-' + r * .34 + ' ' + r * .2 + ' ' + r * .34 + 'zM' + (x - r * .5) + ' ' + (y + r * .2) + 'h' + r + 'q-' + r * .14 + ' ' + r * .4 + '-' + r * .5 + ' ' + r * .4 + 't-' + r * .5 + '-' + r * .4 + 'z" fill="#2B1608"/>';
  }
  var BAT = 'M0-2c1-2.600 1.600-2.600 2-1l1 1c3-4 8-4.500 12-3-2 1.500-3 3.500-3 6-2-1.400-4-1-5 1-1.500-1.500-3-1-4 .5L0 6l-3-3.500c-1-1.500-2.500-2-4-.5-1-2-3-2.400-5-1 0-2.500-1-4.500-3-6 4-1.500 9-1 12 3l1-1c.4-1.600 1-1.600 2 1z';

  var GARLAND = {
    lights: function () {
      var c = ['#F0B323', '#C4281C', '#4FA06A', '#E4D3A6'];
      return { w: 128, h: 32, a: svg(128, 32, '<path d="M0 2C32 17 96 17 128 2" fill="none" stroke="#7C6B47" stroke-width="1.600"/>' + bulb(16, 7.5, c[0]) + bulb(80, 12, c[2])),
        b: svg(128, 32, bulb(48, 12, c[1]) + bulb(112, 7.5, c[3])) };
    },
    web: function () {
      var web = '<path d="M0 0C30 10 40 12 70 3 100 12 110 10 140 0M0 0C30 5 40 6 70 1 100 6 110 5 140 0M35 0v9M105 0v9M70 0v14" fill="none" stroke="#B9B4A6" stroke-width="1"/>';
      return { w: 140, h: 34, a: svg(140, 34, web + pumpkin(70, 21, 8)), b: svg(140, 34, '<path transform="translate(24 17) scale(.8)" d="' + BAT + '" fill="#D9731F"/><path transform="translate(116 19) scale(.65)" d="' + BAT + '" fill="#D9731F"/>') };
    },
    flags: function () {
      function tri(x, y, c) { return '<path d="M' + (x - 11) + ' ' + y + 'h22l-11 18z" fill="' + c + '"/>'; }
      return { w: 156, h: 32, a: svg(156, 32, '<path d="M0 2C39 15 117 15 156 2" fill="none" stroke="#E9E2CF" stroke-width="1.600"/>' + tri(16, 6, '#12439B') + tri(47, 10, '#F7F4EA') + tri(78, 11.5, '#D3202E') + tri(109, 10, '#F7F4EA') + tri(140, 6, '#12439B')), b: null };
    },
    lanterns: function () {
      return { w: 150, h: 36, a: svg(150, 36, '<path d="M0 1C37 11 113 11 150 1" fill="none" stroke="#D9A93A" stroke-width="1.600"/>' + lantern(38, 9, '#C8251C', '#E8BC4E')), b: svg(150, 36, lantern(112, 9, '#C8251C', '#E8BC4E')) };
    },
    hearts: function () {
      return { w: 120, h: 28, a: svg(120, 28, '<path d="M0 2C30 13 90 13 120 2" fill="none" stroke="#E7B9B4" stroke-width="1.500"/>' + heart(20, 13, 1.35, '#D5394A') + heart(80, 17, 1.35, '#D5394A')), b: svg(120, 28, heart(50, 17, 1.35, '#F2A9A6') + heart(106, 12, 1.1, '#F2A9A6')) };
    },
    flowers: function () {
      return { w: 132, h: 30, a: svg(132, 30, '<path d="M0 2C33 14 99 14 132 2" fill="none" stroke="#5E8A4E" stroke-width="1.800"/><path d="M38 11q6 6 12 3-6-6-12-3zM98 12q-6 7-13 4 6-7 13-4z" fill="#5E8A4E"/>' + flower(20, 12, 8, '#B66BB4', '#F0D36A') + flower(112, 11, 8, '#B66BB4', '#F0D36A')), b: svg(132, 30, flower(66, 17, 9, '#F1E6EF', '#E3A93A')) };
    }
  };

  var HAT = {
    santa: svg(72, 54, '<path d="M10 42C10 20 26 6 46 8c10 1 18 8 20 18-6-4-12-5-17-2 5 5 8 11 9 18z" fill="#C4281C"/><path d="M49 24c-6-3-12-3-17 1 7-1 12 0 17-1z" fill="#8E1A12"/><circle cx="64" cy="29" r="6.500" fill="#F7F4EA"/><rect x="5" y="38" width="58" height="13" rx="6.500" fill="#F7F4EA"/>'),
    witch: svg(72, 54, '<path d="M20 42 34 4c1-3 5-3 7 0l3 6 6 1-4 5 8 26z" fill="#4A3B45"/><path d="M22.500 35 52 35l2.200 7H20z" fill="#E2801F"/><rect x="33" y="34" width="8" height="8" rx="1.500" fill="none" stroke="#F3D27A" stroke-width="2"/><path d="M3 45c10-6 56-6 66 0-8 7-58 7-66 0z" fill="#4A3B45"/>'),
    chonete: svg(72, 54, '<path d="M18 38c-1-16 6-27 18-27s19 11 18 27z" fill="#F7F4EA"/><path d="M17.600 31h36.800l.1 7H17.500z" fill="#12439B"/><path d="M17.500 33.300h37v2.400h-37z" fill="#D3202E"/><path d="M4 41c8-6 56-6 64 0 1 4-4 7-9 6-14-3-32-3-46 0-5 1-10-2-9-6z" fill="#EDE7D6"/>'),
    cap: svg(72, 54, '<path d="M14 42c-1-18 9-29 22-29s23 11 22 29z" fill="#B81F17"/><path d="M36 13v29M24 17c-4 6-5 15-4 25M48 17c4 6 5 15 4 25" stroke="#8E1710" stroke-width="1.600" fill="none"/><circle cx="36" cy="11" r="5" fill="#E8BC4E"/><rect x="10" y="38" width="52" height="11" rx="5.500" fill="#8E1710"/><circle cx="36" cy="43.500" r="3.600" fill="#E8BC4E"/>'),
    hearts: svg(72, 54, heart(24, 34, 2.6, '#D5394A') + heart(46, 27, 3.4, '#E8606C')),
    flower: svg(72, 54, '<path d="M16 46q-8-12 2-18 8 8-2 18zM54 46q12-8 6-18-11 5-6 18z" fill="#5E8A4E"/>' + flower(36, 30, 19, '#B66BB4', '#F0D36A')),
    none: ''
  };

  /* ---------- the seasons. Dates are month-day and repeat every year. ---------- */
  var DEFS = [
    { id: 'navidad', name: { es: 'Navidad', en: 'Christmas', zh: '圣诞节' }, from: '12-01', to: '01-06', fall: 'snow', hat: 'santa', garland: 'lights', bar: '#5E1712',
      text: { es: 'Felices fiestas de parte de la familia Tin Jo.', en: 'Happy holidays from the Tin Jo family.', zh: 'Tin Jo 全家祝您节日快乐。' } },
    { id: 'halloween', name: { es: 'Halloween', en: 'Halloween', zh: '万圣节' }, from: '10-24', to: '10-31', fall: 'bats', hat: 'witch', garland: 'web', bar: '#2B1608',
      text: { es: 'Feliz Halloween. Venga disfrazado: la mesa está lista.', en: 'Happy Halloween. Come in costume: your table is ready.', zh: '万圣节快乐！欢迎装扮前来，餐桌已为您备好。' } },
    { id: 'independencia', name: { es: '15 de setiembre', en: 'Independence Day (15 September)', zh: '哥斯达黎加独立日（9月15日）' }, from: '09-10', to: '09-15', fall: 'tricolor', hat: 'chonete', garland: 'flags', bar: '#0C2D6B',
      text: { es: '¡Que viva Costa Rica! Celebre la Independencia con nosotros.', en: 'Long live Costa Rica! Celebrate Independence Day with us.', zh: '哥斯达黎加万岁！与我们一起庆祝独立日。' } },
    { id: 'lunar', name: { es: 'Año Nuevo Chino', en: 'Lunar New Year', zh: '春节' }, lunar: true, before: 7, after: 14, fall: 'redgold', hat: 'cap', garland: 'lanterns', bar: '#7A1510',
      text: { es: 'Feliz Año Nuevo Chino. Que no falte nada en su mesa.', en: 'Happy Lunar New Year. May your table never want for anything.', zh: '新春快乐，恭喜发财，年年有余！' } },
    { id: 'valentin', name: { es: 'San Valentín', en: 'Valentine’s Day', zh: '情人节' }, from: '02-10', to: '02-14', fall: 'hearts', hat: 'hearts', garland: 'hearts', bar: '#5A1A27',
      text: { es: 'Feliz día del amor y la amistad.', en: 'Happy Valentine’s Day.', zh: '情人节快乐。' } },
    { id: 'madre', name: { es: 'Día de la Madre', en: 'Mother’s Day (Costa Rica)', zh: '母亲节（哥斯达黎加）' }, from: '08-10', to: '08-15', fall: 'petals', hat: 'flower', garland: 'flowers', bar: '#3F1E44',
      text: { es: 'Feliz Día de la Madre. Hoy cocinamos nosotros.', en: 'Happy Mother’s Day. Today we do the cooking.', zh: '母亲节快乐。今天由我们来下厨。' } }
  ];
  var LUNAR = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28' };
  var FALLS = ['snow', 'bats', 'tricolor', 'redgold', 'hearts', 'petals', 'stars', 'none'];
  var BARS = ['#5E1712', '#7A1510', '#5A1A27', '#0C2D6B', '#183D35', '#3F1E44', '#2B1608', '#3D2814'];
  var SWITCHES = ['fall', 'hat', 'garland', 'bar', 'greet'];

  function add(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function span(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }

  /* the built-in seasons with the restaurant's choices laid over them, then its own events */
  function list(settings) {
    settings = settings || {};
    var out = DEFS.map(function (d) {
      var s = (settings.items || {})[d.id] || {}, x = {}, k;
      for (k in d) x[k] = d[k];
      x.on = s.on === true;
      if (!d.lunar) { if (s.from) x.from = s.from; if (s.to) x.to = s.to; }
      x.amount = s.amount || 2;
      x.show = {}; SWITCHES.forEach(function (k) { x.show[k] = !s.show || s.show[k] !== false; });
      if (s.text) x.text = { es: s.text.es || d.text.es, en: s.text.en || d.text.en, zh: s.text.zh || d.text.zh };
      x.art = s.art || '';
      return x;
    });
    (settings.custom || []).forEach(function (s) {
      if (!s || !s.id) return;
      var x = { custom: true, id: s.id, name: s.name || { es: '' }, from: s.from, to: s.to, on: s.on === true, amount: s.amount || 2, text: s.text || {}, art: s.art || '',
        fall: FALLS.indexOf(s.fall) > -1 ? s.fall : 'stars', hat: HAT[s.hat] != null ? s.hat : 'none', garland: GARLAND[s.garland] ? s.garland : 'lights', bar: BARS.indexOf(s.bar) > -1 ? s.bar : BARS[4], show: {} };
      SWITCHES.forEach(function (k) { x.show[k] = !s.show || s.show[k] !== false; });
      out.push(x);
    });
    return out;
  }
  /* the dates of a season nearest to a day: { from, to } in full, the one running or the next one */
  function range(s, iso) {
    var y = +iso.slice(0, 4), best = null;
    if (s.from && s.from.length === 10) return { from: s.from, to: s.to && s.to >= s.from ? s.to : s.from };
    [y - 1, y, y + 1].forEach(function (yy) {
      var r;
      if (s.lunar) { if (!LUNAR[yy]) return; var d = yy + '-' + LUNAR[yy]; r = { from: add(d, -s.before), to: add(d, s.after), day: d }; }
      else {
        if (!s.from || !s.to) return;
        r = { from: yy + '-' + s.from, to: (s.to < s.from ? yy + 1 : yy) + '-' + s.to };
      }
      if (r.to >= iso && (!best || r.from < best.from)) best = r;
    });
    return best;
  }
  function active(settings, iso) {
    var hits = list(settings).filter(function (s) { if (!s.on) return false; var r = range(s, iso); return r && iso >= r.from && iso <= r.to; });
    /* two at once: the shorter one wins, it is the more particular */
    hits.sort(function (a, b) { var p = range(a, iso), q = range(b, iso); return span(p.from, p.to) - span(q.from, q.to); });
    return hits[0] || null;
  }
  window.TINJO_SEASONS = { defs: DEFS, falls: FALLS, bars: BARS, switches: SWITCHES, hats: HAT, garlands: GARLAND, list: list, range: range, active: active, uri: uri };

  /* ---------- on the page ---------- */
  if (document.body.hasAttribute('data-no-season')) return;
  var LIVE = window.TINJO_LIVE;
  var root = document.documentElement;
  var calm = /[?&]motion=0(&|$)/.test(location.search);
  var small = window.matchMedia('(max-width: 720px)').matches;
  var on = null, parts = [], stopFall = null;

  function lang() { var l = (root.lang || 'es').slice(0, 2); return l === 'en' || l === 'zh' ? l : 'es'; }
  function wanted() {
    var settings = LIVE ? LIVE.data.settings.seasons : null, force = null;
    try {
      var q = new URLSearchParams(location.search);
      force = q.get('season');
      if (q.get('draft') === '1') settings = JSON.parse(localStorage.getItem('tinjo-season-draft') || 'null') || settings; /* the preview in admin.html */
    } catch (e) {}
    if (force) return list(settings).filter(function (s) { return s.id === force; })[0] || null;
    return active(settings, LIVE ? LIVE.today() : new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10));
  }
  function el(cls, parent) { var d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); (parent || document.body).appendChild(d); parts.push(d); return d; }

  function clear() {
    if (stopFall) { stopFall(); stopFall = null; }
    parts.forEach(function (p) { p.remove(); });
    parts = [];
    root.removeAttribute('data-season');
    root.style.removeProperty('--season-bar');
  }
  function dress() {
    var s = wanted(), sig = s ? JSON.stringify(s) : '';
    if (on === sig) return;
    clear();
    on = sig;
    if (!s) return;
    root.setAttribute('data-season', s.id);
    var head = document.querySelector('.site-header, .bar'), brand = head && head.querySelector('.brand');
    if (s.show.bar && s.bar) root.style.setProperty('--season-bar', s.bar);
    if (s.show.hat && HAT[s.hat] && brand) el('season-hat season-hat-' + s.hat, brand).innerHTML = HAT[s.hat];
    if (s.show.garland && GARLAND[s.garland] && head) {
      var g = GARLAND[s.garland](), box = el('season-garland', head);
      box.style.setProperty('--gw', g.w + 'px'); box.style.setProperty('--gh', g.h + 'px');
      ['a', 'b'].forEach(function (k) {
        if (!g[k]) return;
        var layer = document.createElement('i'); layer.className = 'is-' + k; layer.style.backgroundImage = uri(g[k]); box.appendChild(layer);
      });
    }
    if (s.show.fall && s.fall !== 'none' && !calm) whenSeen(function () { if (on === sig) stopFall = fall(s.fall, s.amount); });
    if (s.show.greet) whenSeen(function () { if (on === sig) greet(s); });
  }
  /* the home page opens with the turning seal: wait until it is done */
  function whenSeen(cb) {
    if (!root.classList.contains('intro-on')) return setTimeout(cb, 500);
    var tries = 0, wait = setInterval(function () { if (!root.classList.contains('intro-on') || ++tries > 60) { clearInterval(wait); cb(); } }, 200);
  }

  function greet(s) {
    var seen = 'tinjo-saludo-' + s.id, l = lang(), text = s.text[l] || s.text.es, forced = /[?&]season=/.test(location.search);
    if (!text) return;
    try { if (!forced && sessionStorage.getItem(seen)) return; sessionStorage.setItem(seen, '1'); } catch (e) {}
    var c = document.createElement('aside'), art = s.art && LIVE ? LIVE.safeImg(s.art) : '';
    c.className = 'saludo'; c.setAttribute('role', 'status');
    c.innerHTML = '<span class="saludo-art" aria-hidden="true">' + (art ? '<img alt="">' : HAT[s.hat] || HAT.flower) + '</span><p></p>' +
      '<button type="button"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>';
    if (art) c.querySelector('img').src = art;
    c.querySelector('p').textContent = text;
    var b = c.querySelector('button');
    b.setAttribute('aria-label', l === 'zh' ? '关闭' : l === 'en' ? 'Close' : 'Cerrar');
    var leave = function () { c.classList.add('is-gone'); setTimeout(function () { c.remove(); }, 400); };
    b.addEventListener('click', leave);
    document.body.appendChild(c); parts.push(c);
    setTimeout(leave, small ? 6500 : 9000);
  }

  /* ---------- what falls, or flies: one canvas over the page that no tap can touch ---------- */
  var INK = {
    snow: ['#FFFFFF', '#C4D6E2', '#E8F0F4'], tricolor: ['#1B53B8', '#F7F4EA', '#D3202E'], redgold: ['#D22A1F', '#E8BC4E', '#B81F17'],
    hearts: ['#D5394A', '#F2A9A6', '#E8606C'], petals: ['#D9A6D6', '#F3DDEB', '#B66BB4'], stars: ['#E8BC4E', '#F3DFA2'], bats: ['#D9731F']
  };
  function fall(kind, amount) {
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    if (!cx || !window.Path2D) return function () {};
    cv.className = 'season-fall'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75), W, H, raf = 0, last = 0, bits = [], born = performance.now(), fade = 1, dead = false;
    var inks = INK[kind] || INK.stars, heartP = new Path2D(HEART), batP = new Path2D(BAT);
    var star = new Path2D('M0-5 1.300-1.600 5-1.500 2.100.700 3.100 4.200 0 2.100-3.100 4.200-2.100.700-5-1.500-1.300-1.600z');
    var count = (kind === 'bats' ? (small ? 4 : 8) : kind === 'snow' ? (small ? 34 : 80) : (small ? 16 : 38)) * [0, .5, 1, 1.7][amount || 2];

    function size() { W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
    function bit(first) {
      var r = Math.random, z = .55 + r() * .75;
      if (kind === 'bats') { var dir = r() < .5 ? 1 : -1; return { x: first ? r() * W : dir > 0 ? -40 : W + 40, y: H * (.06 + r() * .6), vx: dir * (46 + r() * 60) * z, vy: 0, z: z, p: r() * 6.3, s: 5 + r() * 3, c: inks[0] }; }
      return { x: r() * W, y: first ? r() * H : -14, vx: (r() - .5) * 14, vy: (kind === 'snow' ? 26 + r() * 34 : 34 + r() * 42) * z, z: z, p: r() * 6.3, s: .6 + r() * 1.4, c: inks[Math.floor(r() * inks.length)] };
    }
    function draw(b, t) {
      var sway = Math.sin(t * b.s + b.p);
      cx.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr);
      cx.fillStyle = b.c;
      if (kind === 'snow') { cx.globalAlpha = fade * (.55 + b.z * .3); cx.beginPath(); cx.arc(sway * 6, 0, 1.1 + b.z * 1.7, 0, 6.3); cx.fill(); return; }
      cx.globalAlpha = fade * .92;
      if (kind === 'bats') { cx.translate(0, Math.sin(t * 1.4 + b.p) * 16); cx.scale(b.z * 1.15 * (.62 + .38 * Math.abs(Math.sin(t * b.s + b.p))), b.z * 1.15); cx.fill(batP); return; }
      cx.translate(sway * 14, 0);
      if (kind === 'hearts') { cx.rotate(sway * .35); cx.scale(b.z * 1.5, b.z * 1.5); cx.fill(heartP); return; }
      if (kind === 'stars') { cx.rotate(t * .6 + b.p); cx.scale(b.z * 1.3, b.z * 1.3); cx.fill(star); return; }
      cx.rotate(t * (kind === 'petals' ? .5 : 1.2) * (b.p > 3 ? 1 : -1) + b.p);
      if (kind === 'petals') { cx.scale(b.z, b.z * (.5 + .5 * Math.abs(sway))); cx.beginPath(); cx.ellipse(0, 0, 8, 4.600, 0, 0, 6.3); cx.fill(); return; }
      cx.scale(1, .35 + .65 * Math.abs(Math.cos(t * 2 * b.s + b.p))); cx.fillRect(-4 * b.z, -2.600 * b.z, 8 * b.z, 5.200 * b.z);
    }
    function frame(now) {
      raf = 0;
      if (dead) return;
      var dt = Math.min((now - (last || now)) / 1000, .05), t = now / 1000;
      last = now;
      if (small && now - born > 45e3) fade = Math.max(0, fade - dt / 3); /* on a phone it falls for a while, then rests: the battery is the guest's */
      if (!fade) return stop();
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < bits.length; i++) {
        var b = bits[i];
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.y > H + 16 || b.x < -50 || b.x > W + 50) bits[i] = b = bit(false);
        draw(b, t);
      }
      raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf && !dead && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    function hush() { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else go(); }
    function stop() { dead = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', hush); cv.remove(); }
    size();
    for (var i = 0; i < Math.round(count); i++) bits.push(bit(true));
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', hush);
    go();
    return stop;
  }

  window.addEventListener('scroll', function () { root.classList.toggle('season-scrolled', window.pageYOffset > 60); }, { passive: true });
  if (LIVE) LIVE.on(dress);
  dress();
})();
