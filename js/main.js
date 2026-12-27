/* Tin Jo — home page behaviour. No dependencies; works from the file system. */
(function () {
  'use strict';

  var I18N = window.TINJO_I18N || {};
  var LANGS = ['es', 'en', 'zh'];
  var HTML_LANG = { es: 'es-CR', en: 'en', zh: 'zh-Hans' };
  var WA = 'https://wa.me/50688868406?text=';
  var STORE = 'tinjo-lang';
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var reduceMotion = document.documentElement.classList.contains('calm'); /* js/motion.js: the visitor asked for less */

  /* ---------- Language ---------- */
  var lang = 'es';
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || (I18N.es && I18N.es[key]) || '';
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  function pickLang() {
    var fromUrl = null, saved = null;
    try { fromUrl = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    try { saved = localStorage.getItem(STORE); } catch (e) {}
    if (LANGS.indexOf(fromUrl) > -1) return fromUrl;
    if (LANGS.indexOf(saved) > -1) return saved;
    var nav = (navigator.language || 'es').toLowerCase();
    if (nav.indexOf('zh') === 0) return 'zh';
    if (nav.indexOf('en') === 0) return 'en';
    return 'es';
  }
  function money(n) {
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? ' ' : ',');
    return '₡' + s;
  }
  function applyLang(next, remember) {
    lang = LANGS.indexOf(next) > -1 ? next : 'es';
    document.documentElement.lang = HTML_LANG[lang];
    $$('[data-i18n]').forEach(function (el) {
      var s = t(el.getAttribute('data-i18n'));
      if (s) el.innerHTML = s;
    });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        var s = t(p[1]);
        if (p[0] && s) el.setAttribute(p[0], s);
      });
    });
    $$('.price').forEach(function (el) {
      var p = money(el.getAttribute('data-price'));
      el.textContent = el.hasAttribute('data-from') ? t('dishes.from', { p: p }) : p;
    });
    $$('.sheet .kids-tiger .zone').forEach(function (z) { z.setAttribute('aria-label', t('kids.zone')); });
    renderGift();
    /* each page names its own title and description keys on <body>; the home page uses the defaults */
    document.title = t(document.body.getAttribute('data-title') || 'meta.title');
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute('content', t(document.body.getAttribute('data-desc') || 'meta.desc'));
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    if (remember) { try { localStorage.setItem(STORE, lang); } catch (e) {} }
    if (remember) {
      // keep a ?lang= in the address in step with the switch, so a reload or a shared link keeps the language
      try {
        var u = new URL(location.href);
        if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); history.replaceState(null, '', u); }
      } catch (e) {}
    }
    renderRoom(false);
    renderSpace();
    renderFeatured();
    renderStatus();
    renderCaption();
    /* other scripts on the page (the themed rooms page) follow the language from here */
    try { document.dispatchEvent(new CustomEvent('tinjo:lang', { detail: { lang: lang } })); } catch (e) {}
  }
  window.TINJO_T = t;
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang'), true); });
  });

  /* ---------- Open now (Costa Rica time, UTC-6, no daylight saving) ---------- */
  var HOURS = { 0: [690, 1260], 1: [690, 1290], 2: [690, 1290], 3: [690, 1290], 4: [690, 1290], 5: [690, 1350], 6: [690, 1350] };
  function crNow() {
    var d = new Date(Date.now() - 6 * 3600 * 1000);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), iso: d.toISOString().slice(0, 10) };
  }
  function clock(min) {
    var h = Math.floor(min / 60), m = min % 60, mm = (m < 10 ? '0' : '') + m;
    if (lang === 'zh') return h + ':' + mm;
    return ((h + 11) % 12 + 1) + ':' + mm + (h < 12 ? ' am' : ' pm');
  }
  var LIVE = window.TINJO_LIVE;
  function isoPlus(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  /* the hours of a date, with the closed days and special hours set in admin.html; null when closed */
  function hoursOn(iso) {
    var usual = HOURS[new Date(iso + 'T00:00:00Z').getUTCDay()];
    return LIVE ? LIVE.hoursFor(iso, usual) : usual;
  }
  function dayName(iso, n) {
    if (n === 1) return lang === 'zh' ? '明日' : lang === 'en' ? 'tomorrow' : 'mañana';
    var d = new Date(iso + 'T12:00:00Z');
    if (lang === 'es') return 'el ' + d.toLocaleDateString('es-CR', { weekday: 'long', timeZone: 'UTC' }) + ' ' + d.getUTCDate();
    return d.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
  }
  function renderStatus() {
    var now = crNow(), today = hoursOn(now.iso), open = !!today && now.min >= today[0] && now.min < today[1], text;
    if (open) text = t('status.open', { t: clock(today[1]) });
    else if (today && now.min < today[0]) text = t('status.today', { t: clock(today[0]) });
    else {
      var n = 1, next = null;
      while (n < 40 && !(next = hoursOn(isoPlus(now.iso, n)))) n++;
      text = next ? t(today ? 'status.next' : 'status.closed', { t: clock(next[0]), d: dayName(isoPlus(now.iso, n), n) }) : t('status.fallback');
    }
    $$('#open-status, [data-status]').forEach(function (el) {
      el.setAttribute('data-open', String(open));
      el.textContent = text;
    });
    $$('.hours tr[data-days]').forEach(function (tr) {
      var on = tr.getAttribute('data-days').split(',').indexOf(String(now.day)) > -1;
      tr.classList.toggle('is-today', on);
    });
  }
  setInterval(renderStatus, 60000);

  /* ---------- Hero: slow crossfade ---------- */
  var slides = $$('#hero-slides img');
  var slideIndex = 0;
  function renderCaption() {
    var cap = $('#hero-cap');
    if (cap && slides[slideIndex]) cap.textContent = t(slides[slideIndex].getAttribute('data-cap'));
  }
  function nextSlide() {
    if (document.hidden || slides.length < 2) return;
    slides[slideIndex].classList.remove('is-on');
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add('is-on');
    renderCaption();
  }
  if (!reduceMotion && slides.length > 1) {
    slides.forEach(function (img) { img.loading = 'eager'; });
    setInterval(nextSlide, 6500);
  }

  /* ---------- Rooms: pick a country ---------- */
  var ROOMS = {
    china: { img: 'room-china-wide', wa: 'Salón Chino' },
    india: { img: 'room-india-wide', wa: 'Salón Indio' },
    indonesia: { img: 'room-indonesia-wide', wa: 'Salón Indonesio' },
    japan: { img: 'room-japan-wide', wa: 'Salón Japonés' },
    thailand: { img: 'room-thailand-wide', wa: 'Salón Thai' },
    bambu: { img: 'room-bambu-wide', wa: 'Salón Bambú' },
    bar: { img: 'room-bar-wide', wa: 'Nandini Lounge' }
  };
  var room = 'china';
  var roomImgs = [$('#room-img-a'), $('#room-img-b')];
  var roomFront = 0;
  var tabs = $$('.rooms-tabs [role="tab"]');
  function fillRoomText() {
    $('#room-title').innerHTML = t('room.' + room + '.title');
    $('#room-desc').innerHTML = t('room.' + room + '.desc');
    $('#room-detail').innerHTML = t('room.' + room + '.detail');
    ['#room-title', '#room-desc', '#room-detail'].forEach(function (id, i) {
      $(id).setAttribute('data-i18n', 'room.' + room + '.' + ['title', 'desc', 'detail'][i]);
    });
    $('#room-reserve').href = WA + encodeURIComponent('Hola, quisiera reservar una mesa en el ' + ROOMS[room].wa + ' de Tin Jo.');
    $('#room-panel').setAttribute('aria-labelledby', 'tab-' + room);
    var all = $('#room-all');
    if (all) all.href = 'salones.html#' + (room === 'bar' ? 'nandini' : room);
  }
  function renderRoom(animate) {
    if (!roomImgs[0]) return;
    var field = $('#salones');
    if (field) field.setAttribute('data-theme', room); /* the section takes the room's colour */
    var src = 'assets/img/' + ROOMS[room].img + '.webp';
    var front = roomImgs[roomFront];
    if (front.getAttribute('src') !== src) {
      var back = roomImgs[1 - roomFront];
      /* the browser picks the file that is sharp on this screen: 1280, 2048 or 3200 pixels wide */
      back.srcset = src.replace('-wide', '-1280') + ' 1280w, ' + src + ' 2048w, ' + src.replace('-wide', '-3200') + ' 3200w';
      back.src = src;
      back.alt = t('room.' + room + '.alt');
      front.alt = '';
      back.classList.add('is-on');
      front.classList.remove('is-on');
      roomFront = 1 - roomFront;
      centreRoom(false);
    } else {
      front.alt = t('room.' + room + '.alt');
    }
    var text = $('.rooms-text');
    if (animate && !reduceMotion) {
      text.classList.add('is-swapping');
      setTimeout(function () { fillRoomText(); text.classList.remove('is-swapping'); }, 220);
    } else {
      fillRoomText();
    }
  }
  function selectRoom(id, focus) {
    room = id;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-room') === id;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
      if (on && tab.scrollIntoView && tab.parentNode.scrollWidth > tab.parentNode.clientWidth) {
        tab.parentNode.scrollLeft = tab.offsetLeft - tab.parentNode.offsetLeft - 16;
      }
    });
    renderRoom(true);
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectRoom(tab.getAttribute('data-room'), false); });
    tab.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectRoom(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-room'), true);
    });
  });
  /* on a phone the photo is wider than the screen and pans sideways: start each room in the middle,
     and the first time it comes into view sweep in from the left edge so the pan is noticed */
  var roomPan = $('.rooms-photo');
  function centreRoom(sweep) {
    if (!roomPan) return;
    var mid = (roomPan.scrollWidth - roomPan.clientWidth) / 2;
    if (mid <= 0) return;
    if (sweep && !reduceMotion && roomPan.scrollTo) { roomPan.scrollLeft = 0; roomPan.scrollTo({ left: mid, behavior: 'smooth' }); }
    else roomPan.scrollLeft = mid;
  }
  if (roomPan) {
    centreRoom(false);
    window.addEventListener('load', function () { centreRoom(false); });
    if ('IntersectionObserver' in window) {
      var panSeen = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        panSeen.disconnect();
        centreRoom(true);
      }, { threshold: 0.6 });
      panSeen.observe(roomPan);
    }
  }

  /* ---------- Private events: five rooms, one photograph that follows the choice ---------- */
  var SPACES = {
    patio: { src: 'assets/img/hero-patio.webp' },
    wok: { src: 'assets/img/more-mesa.webp' },
    nandini: { room: 'bar' },
    japones: { room: 'japan' },
    bambu: { room: 'bambu' }
  };
  var space = 'bambu';
  var spaceImgs = [$('#event-img-a'), $('#event-img-b')];
  var spaceFront = 0;
  var spaceBtns = $$('#event-spaces .space');
  function renderSpace() {
    if (!spaceImgs[0]) return;
    var sp = SPACES[space];
    var src = sp.room ? 'assets/img/room-' + sp.room + '-wide.webp' : sp.src;
    var front = spaceImgs[spaceFront];
    if (front.getAttribute('src') !== src) {
      var back = spaceImgs[1 - spaceFront];
      if (sp.room) back.srcset = src.replace('-wide', '-1280') + ' 1280w, ' + src + ' 2048w, ' + src.replace('-wide', '-3200') + ' 3200w';
      else back.removeAttribute('srcset');
      back.src = src;
      back.alt = t('events.s.' + space + '.alt');
      front.alt = '';
      back.classList.add('is-on');
      front.classList.remove('is-on');
      spaceFront = 1 - spaceFront;
    } else {
      front.alt = t('events.s.' + space + '.alt');
    }
  }
  function selectSpace(id) {
    if (!SPACES[id] || id === space) return;
    space = id;
    spaceBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-space') === id)); });
    var says = $('#space-for');
    says.setAttribute('data-i18n', 'events.s.' + id + '.for');
    says.innerHTML = t('events.s.' + id + '.for');
    renderSpace();
  }
  spaceBtns.forEach(function (b) {
    b.addEventListener('click', function () { selectSpace(b.getAttribute('data-space')); });
    /* with a mouse, the photograph follows the pointer down the list */
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') selectSpace(b.getAttribute('data-space')); });
    b.addEventListener('focus', function () { selectSpace(b.getAttribute('data-space')); });
  });

  /* warm the other rooms only when someone reaches for the tabs, and in the size this screen will use */
  var roomsWarm = false;
  function warmRooms() {
    if (roomsWarm) return; roomsWarm = true;
    Object.keys(ROOMS).forEach(function (k) {
      var im = new Image(), src = 'assets/img/' + ROOMS[k].img + '.webp';
      im.sizes = '100vw';
      im.srcset = src.replace('-wide', '-1280') + ' 1280w, ' + src + ' 2048w, ' + src.replace('-wide', '-3200') + ' 3200w';
      im.src = src;
    });
  }
  var tabsBox = $('.rooms-tabs');
  if (tabsBox) ['pointerenter', 'focusin', 'touchstart'].forEach(function (ev) { tabsBox.addEventListener(ev, warmRooms, { passive: true }); });

  /* the messages are written in Spanish, for the house: this line says in which language to answer */
  function tongue() { return lang === 'es' ? '' : '\nIdioma: ' + (lang === 'en' ? 'inglés' : 'chino'); }

  /* ---------- Reservation coupon → WhatsApp ---------- */
  var form = $('#reserve-form');
  if (form) {
    var date = $('#f-date');
    var today = crNow().iso;
    date.min = today;
    if (!date.value) date.value = today;
    var val = function (id) { var el = $(id); return el ? String(el.value || '').trim() : ''; };
    /* a date the house is closed, or an hour outside that day's opening, is said on the spot */
    var checkDate = function () {
      var h = date.value ? hoursOn(date.value) : true, tm = $('#f-time'), at = /^(\d\d):(\d\d)/.exec(tm.value);
      date.setCustomValidity(h ? '' : t('form.shut'));
      var min = at ? at[1] * 60 + +at[2] : null;
      tm.setCustomValidity(h && h !== true && min != null && (min < h[0] || min > h[1]) ? t('form.hoursbad', { a: clock(h[0]), b: clock(h[1]) }) : '');
    };
    date.addEventListener('change', checkDate);
    $('#f-time').addEventListener('change', checkDate);
    $('#f-guests').addEventListener('change', function () { $('#f-big').hidden = this.selectedIndex < 20; });
    $('#f-occasion').addEventListener('change', function () { $('#f-honored-box').hidden = !this.value; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      checkDate();
      if (form.reportValidity && !form.reportValidity()) return;
      var parts = date.value.split('-');
      var msg = 'Hola, quisiera reservar una mesa en Tin Jo.\n' +
        'Nombre: ' + val('#f-name') + '\n' +
        'Fecha: ' + parts[2] + '/' + parts[1] + '/' + parts[0] + '\n' +
        'Hora: ' + $('#f-time').value + '\n' +
        'Personas: ' + $('#f-guests').value;
      if (val('#f-room')) msg += '\nSalón preferido: ' + val('#f-room');
      if (val('#f-contact')) msg += '\nContacto: ' + val('#f-contact');
      if (val('#f-occasion')) msg += '\nOcasión: ' + val('#f-occasion') + (val('#f-honored') > 1 ? ' (' + val('#f-honored') + ' personas celebran)' : '');
      if (+val('#f-baby')) msg += '\nSillas de bebé: ' + val('#f-baby');
      if ($('#f-first').checked) msg += '\nPrimera visita: sí';
      if ($('#f-split').checked) msg += '\nCuentas separadas: sí';
      if (val('#f-heard')) msg += '\nCómo supo de Tin Jo: ' + val('#f-heard');
      msg += tongue();
      if (val('#f-notes')) msg += '\nComentarios: ' + val('#f-notes');
      window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* ---------- Sheets: the event request, the tiger and the gift card open where they were tapped ----------
     Without a script, or without <dialog>, the same links lead to WhatsApp or to the rooms page. */
  $$('[data-sheet]').forEach(function (a) {
    var sheet = document.getElementById(a.getAttribute('data-sheet'));
    if (!sheet || !sheet.showModal) return;
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) {
      e.preventDefault();
      sheet.dispatchEvent(new CustomEvent('sheet:open'));
      sheet.showModal();
    });
    a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  });
  $$('dialog.sheet').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  });

  /* ---------- Private event: the request, by WhatsApp or by email ---------- */
  var eventDialog = $('#event-dialog');
  if (eventDialog) {
    var eventForm = $('#event-form'), shutEvent = function () { eventDialog.close(); };
    $('#e-date').min = crNow().iso;
    eventDialog.addEventListener('sheet:open', function () {
      var pressed = $('.space[aria-pressed="true"]'), opt = pressed && $('#e-space option[data-space="' + pressed.getAttribute('data-space') + '"]');
      if (opt) opt.selected = true;
    });
    eventForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var by = e.submitter && e.submitter.value === 'mail' ? 'mail' : 'wa', d = $('#e-date').value.split('-');
      var msg = 'Hola, quisiera información para un evento privado en Tin Jo.\n' +
        'Nombre: ' + $('#e-name').value.trim() + '\n' + 'Contacto: ' + $('#e-contact').value.trim() + '\n' +
        'Fecha: ' + d[2] + '/' + d[1] + '/' + d[0] + '\n' + 'Personas: ' + $('#e-people').value +
        '\nSalón: ' + ($('#e-space').value || 'por definir') + ($('#e-kind').value ? '\nOcasión: ' + $('#e-kind').value : '') + tongue() +
        ($('#e-msg').value.trim() ? '\nDetalles: ' + $('#e-msg').value.trim() : '');
      if (by === 'mail') location.href = 'mailto:reservaciones@tinjo.com?subject=' + encodeURIComponent('Evento privado · ' + $('#e-name').value.trim()) + '&body=' + encodeURIComponent(msg.replace(/\n/g, '\r\n'));
      else window.open(WA + encodeURIComponent(msg), '_blank', 'noopener');
      shutEvent();
    });
  }

  /* ---------- The four dishes: the ones chosen in admin.html (Inicio), or the house's four ----------
     They follow the menu: name, photograph, price, sold out. One that leaves the menu gives its place to a spare one.
     The menu itself is fetched only when the page needs a dish, or a change, that is not written in index.html. */
  var plates = $('.plates'), house = $$('[data-dish]').map(function (li) {
    var img = $('img', li), p = $('.price', li);
    return { li: li, ids: li.getAttribute('data-dish').split(' '), name: $('strong', li).getAttribute('data-i18n'), src: img.getAttribute('src'), set: img.getAttribute('srcset'), price: +p.getAttribute('data-price'), from: p.hasAttribute('data-from') };
  });
  var SIZES = { 1: '(max-width: 720px) 46vw, 42vw', 4: '(max-width: 720px) 46vw, 58vw' }, LAND = {
    cn: ['China', 'China', '中国'], jp: ['Japón', 'Japan', '日本'], th: ['Tailandia', 'Thailand', '泰国'], in: ['India', 'India', '印度'], kr: ['Corea', 'Korea', '韩国'],
    vn: ['Vietnam', 'Vietnam', '越南'], ph: ['Filipinas', 'Philippines', '菲律宾'], id: ['Indonesia', 'Indonesia', '印度尼西亚'], cr: ['Costa Rica', 'Costa Rica', '哥斯达黎加']
  };
  var menuAsked = 0, others = {};
  function askMenu() { /* menu-data.js and menu-marks.js, once */
    if (menuAsked) return;
    menuAsked = 2;
    var me = $('script[src*="js/main.js"]').getAttribute('src');
    ['menu-data.js', 'menu-marks.js'].forEach(function (f) {
      var s = document.createElement('script');
      s.src = me.replace('main.js', f);
      s.onload = s.onerror = function () { if (!--menuAsked) { menuAsked = -1; renderFeatured(); } };
      document.head.appendChild(s);
    });
  }
  function say(o) { return o ? o[lang] || o.es || '' : ''; }
  function houseOf(id) { return house.filter(function (h) { return h.ids.indexOf(id) > -1; })[0]; }
  function photo(img, src, set, slot) {
    img.sizes = SIZES[slot] || '(max-width: 720px) 46vw, 30vw';
    if ((img.getAttribute('srcset') || '') !== set) { if (set) img.srcset = set; else img.removeAttribute('srcset'); }
    if (img.getAttribute('src') !== src) img.src = src;
  }
  function photoSet(src) { /* the house's photographs come in a second, sharper size */
    var m = /^assets\/menu\/dish\/([\w-]+\.webp)$/.exec(src);
    return m ? src + ' 720w, assets/menu/dish-l/' + m[1] + ' 1100w' : '';
  }
  function setPrice(p, n, from) {
    p.setAttribute('data-price', n);
    p.textContent = n === Infinity ? '' : from ? t('dishes.from', { p: money(n) }) : money(n);
  }
  function lowest(v) {
    var list = (v || []).map(function (x) { return x.p; }).filter(function (x) { return typeof x === 'number'; });
    return { n: Math.min.apply(null, list), from: list.some(function (x) { return x !== list[0]; }) };
  }
  function renderFeatured() {
    if (!LIVE || !plates) return;
    var rows = {}, day = LIVE.today(), home = LIVE.data.settings.home, menu = null, items = {}, first = {}, slot = 0, used = [];
    LIVE.data.dishes.forEach(function (r) { rows[r.id] = r; });
    var picks = (home && Array.isArray(home.dishes) ? home.dishes : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 4);
    if (picks.some(function (id) { return !houseOf(id); }) || house.some(function (h) { return h.ids.some(function (id) { return rows[id] && rows[id].data; }); })) {
      if (menuAsked !== -1) { askMenu(); if (picks.length) return; } /* drawn once, when the menu is here */
    }
    if (window.TINJO_MENU && window.TINJO_MENU_MARKS) {
      menu = LIVE.mergeMenu(window.TINJO_MENU, window.TINJO_MENU_MARKS);
      menu.menu.items.forEach(function (it) { items[it.id] = it; });
      window.TINJO_MENU.items.forEach(function (it) { first[it.id] = it; });
    }
    function away(r) { return !!r && (r.sold_out || (!!r.sold_out_until && r.sold_out_until >= day)); }

    function fromHouse(h, id) {
      var alive = h.ids.filter(function (x) { return !(rows[x] && rows[x].hidden); }), main = alive.indexOf(id) > -1 ? id : alive[0];
      if (!alive.length) return null;
      var r = rows[main], d = r && r.data, b = first[main], name = $('strong', h.li), low = lowest(d && d.v), img = LIVE.safeImg(d && d.img);
      var renamed = d && b && d.n && d.n.es && d.n.es !== b.n.es, newPhoto = img && b && img !== b.img;
      name.textContent = renamed ? say(d.n) : t(h.name);
      photo($('img', h.li), newPhoto ? img : h.src, newPhoto ? photoSet(img) : h.set, slot + 1);
      setPrice($('.price', h.li), low.n === Infinity ? h.price : low.n, low.n === Infinity ? h.from : low.from);
      h.li.classList.toggle('is-out', alive.every(function (x) { return away(rows[x]); }));
      return h.li;
    }
    function fromMenu(id) {
      var it = items[id], src = it && LIVE.safeImg(it.img), low = it && lowest(it.v), li = others[id], land;
      if (!src) return null;
      if (!li) {
        li = others[id] = document.createElement('li');
        li.className = 'plate';
        li.innerHTML = '<img width="1100" height="1100" alt="" loading="lazy" decoding="async"><p class="plate-name"><strong></strong><span></span></p><span class="price"></span>';
      }
      land = ((menu.marks[id] || '').split(' ').filter(function (m) { return LAND[m]; })[0]) || '';
      photo($('img', li), src, photoSet(src), slot + 1);
      $('strong', li).textContent = say(it.n);
      $('.plate-name span', li).textContent = land ? LAND[land][{ en: 1, zh: 2 }[lang] || 0] : '';
      setPrice($('.price', li), low.n, low.from);
      li.classList.toggle('is-out', it.out);
      return li;
    }
    function put(id, at) {
      var h = houseOf(id), li;
      if (h && used.indexOf(h.li) > -1) return false;
      slot = at;
      li = h ? fromHouse(h, id) : fromMenu(id);
      if (!li || used.indexOf(li) > -1) return false;
      used[at] = li; li.setAttribute('data-slot', at + 1); li.hidden = false;
      return true;
    }
    picks.forEach(put);
    var spare = house.map(function (h) { return h.ids[0]; });
    for (var n = 0; n < 4; n++) while (!used[n] && spare.length) put(spare.shift(), n); /* a dish that left the menu: a spare one takes its very place */
    used = used.filter(Boolean);
    used.forEach(function (li, i) { if (plates.children[i] !== li) plates.insertBefore(li, plates.children[i] || null); });
    $$('.plate', plates).forEach(function (li) {
      if (used.indexOf(li) > -1) return;
      if (li.hasAttribute('data-dish')) { li.hidden = true; li.removeAttribute('data-slot'); } else li.remove();
    });
  }
  if (LIVE) LIVE.on(function () { renderFeatured(); renderStatus(); });

  /* ---------- Kids' area: colour in the mural's tiger ---------- */
  var tiger = $('.kids-tiger');
  if (tiger) {
    var pencil = '#E8642C';
    var zones = $$('.zone', tiger);
    zones.forEach(function (z) {
      if (z.getAttribute('data-fill')) z.style.fill = z.getAttribute('data-fill');
      z.setAttribute('tabindex', '0');
      z.setAttribute('role', 'button');
    });
    /* a small copy on the page invites the child in, already coloured; once coloured here, it shows the child's own */
    var small = tiger.cloneNode(true), mini = $$('.zone', small), invite = $('#tiger-preview');
    var SAMPLE = ['#F0B323', '#1F8A8A', '#E8642C', '#E8642C', '#F2A0B5', '#F2A0B5', '#E8642C', '#6B3A1E', '#6B3A1E', '#6B3A1E', '#6B3A1E', '#6B3A1E', '#6B3A1E', '#6B3A1E', '#FFFDF6', '#FFFDF6', '#FFFDF6', '#F2A0B5'];
    small.removeAttribute('role'); small.removeAttribute('aria-labelledby'); small.setAttribute('aria-hidden', 'true');
    mini.forEach(function (z, i) { z.removeAttribute('tabindex'); z.removeAttribute('role'); z.style.fill = SAMPLE[i]; });
    if (invite) invite.appendChild(small);
    var paint = function (z) {
      z.style.fill = pencil;
      zones.forEach(function (o, i) { mini[i].style.fill = o.style.fill || '#FFFDF6'; });
    };
    tiger.addEventListener('click', function (e) {
      var z = e.target.closest && e.target.closest('.zone');
      if (z) paint(z);
    });
    tiger.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('zone')) {
        e.preventDefault();
        paint(e.target);
      }
    });
    var pencils = $$('.kids-pencils button');
    pencils.forEach(function (b) {
      b.addEventListener('click', function () {
        pencil = b.getAttribute('data-c');
        pencils.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
    });
    var wipe = $('.kids-reset');
    if (wipe) wipe.addEventListener('click', function () {
      zones.forEach(function (z) { z.style.fill = z.getAttribute('data-fill') || ''; });
    });
  }

  /* ---------- Gift card: what is typed appears on the card, and goes into the WhatsApp message ---------- */
  var giftForm = $('#gift-form');
  function giftAmount() {
    var other = parseInt($('#g-other').value, 10);
    if (other > 0) return other;
    var picked = $('input[name="monto"]:checked', giftForm);
    return picked ? parseInt(picked.value, 10) : 0;
  }
  function renderGift() {
    if (!giftForm) return;
    var to = $('#g-to').value.trim(), from = $('#g-from').value.trim(), amount = giftAmount();
    var says = { to: to, from: from, amount: amount ? money(amount) : '' };
    $$('[data-gift]').forEach(function (el) { el.textContent = says[el.getAttribute('data-gift')]; });
    var msg = 'Hola, quisiera una Tarjeta de Regalo Tin Jo' +
      (amount ? ' de ₡' + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '') + '.';
    if (to) msg += '\nPara: ' + to;
    if (from) msg += '\nDe: ' + from;
    msg += tongue();
    $('#gift-send').href = WA + encodeURIComponent(msg);
  }
  if (giftForm) {
    $('#gift-copy').appendChild($('.gift-stage .gift-card').cloneNode(true)); /* the card is written in the sheet and seen on the page */
    giftForm.addEventListener('input', function (e) {
      if (e.target.id === 'g-other' && e.target.value) {
        $$('input[name="monto"]', giftForm).forEach(function (r) { r.checked = false; });
      }
      if (e.target.name === 'monto') $('#g-other').value = '';
      renderGift();
    });
    giftForm.addEventListener('submit', function (e) {
      e.preventDefault();
      window.open($('#gift-send').href, '_blank', 'noopener');
    });
    var giftStage = $('.gift-stage'), giftTilt = $('.gift-tilt');
    if (giftStage && giftTilt && !reduceMotion) {
      giftStage.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = giftStage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        giftTilt.style.transform = 'rotateY(' + (x * 24).toFixed(2) + 'deg) rotateX(' + (-y * 18).toFixed(2) + 'deg)';
        giftStage.classList.add('is-held');
      });
      giftStage.addEventListener('pointerleave', function () {
        giftTilt.style.transform = '';
        giftStage.classList.remove('is-held');
      });
    }
  }

  /* ---------- Phone navigation ---------- */
  var toggle = $('.nav-toggle'), nav = $('#nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- Phone: the bar under the thumb steps aside while the booking form is on screen ---------- */
  var dock = $('.dock');
  if (dock && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { dock.classList.toggle('is-away', en[0].isIntersecting); }, { rootMargin: '-35% 0px -25% 0px' }).observe($('#reserve-form'));
  }

  /* ---------- Entrances ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.setProperty('--d', (shown++ * 75) + 'ms');
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () { /* never leave content hidden */
      reveals.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('is-in');
      });
    }, 2500);
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Intro: the seal turns over and becomes a dish ---------- */
  var root = document.documentElement;
  function endIntro() {
    root.classList.remove('intro-on', 'intro-hold');
    root.classList.add('intro-done');
  }
  (function intro() {
    var el = $('#intro');
    if (!el || !root.classList.contains('intro-on')) return;
    var frame = $('#hero-slides');
    var coin = $('.intro-coin', el), spin = $('.intro-spin', el), plate = $('.intro-plate img', el);
    var morph = $('.intro-morph', el), morphImg = $('.intro-morph img', el);
    var back = $('.intro-back', el), skip = $('.intro-skip', el);
    if (!frame || !coin || !el.animate) { endIntro(); return; }

    var anims = [], timers = [], done = false;
    function clean() {
      endIntro();
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    }
    function finish(skipped) {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      root.classList.remove('intro-hold');
      if (!skipped) { clean(); return; }
      var out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' });
      anims.push(out);
      out.onfinish = clean;
      timers.push(setTimeout(clean, 400));
    }
    el.addEventListener('click', function () { finish(true); });
    el.addEventListener('wheel', function () { finish(true); }, { passive: true });
    /* a real swipe skips it; a thumb that only rests or trembles on the glass does not */
    var touchY = null;
    el.addEventListener('touchstart', function (e) { touchY = e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      var y = e.touches[0] ? e.touches[0].clientY : null;
      if (touchY === null || y === null || Math.abs(y - touchY) > 28) finish(true);
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(true);
    });
    /* phones resize the window whenever the address bar slides in or out: only a change of width (a turn of the phone) ends it */
    var w0 = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== w0) finish(true); });

    function run() {
      if (done) return;
      var box = el.getBoundingClientRect(), vw = box.width, vh = box.height;
      var f = frame.getBoundingClientRect();
      var GLIDE = 'cubic-bezier(.65,0,.2,1)';
      var D = Math.round(Math.min(vw, vh) * (vw < 720 ? 0.6 : 0.46));
      coin.style.width = coin.style.height = D + 'px';
      coin.style.marginLeft = coin.style.marginTop = (-D / 2) + 'px';

      /* refreshed further down the page: the hero is not on screen, so the seal turns twice and the curtain lifts on the place the visitor was */
      if (f.bottom < vh * 0.35 || f.top > vh * 0.65) {
        var TS = 2300, s2 = 1750, os = function (ms) { return ms / TS; };
        var shortPlay = function (node, frames) { var a = node.animate(frames, { duration: TS, fill: 'both' }); anims.push(a); return a; };
        var lead = shortPlay(coin, [
          { offset: 0, opacity: 1, transform: 'scale(1)', easing: 'ease-in-out' },
          { offset: os(s2 / 2), opacity: 1, transform: 'scale(1.16)', easing: 'ease-in-out' },
          { offset: os(s2), opacity: 1, transform: 'scale(1)', easing: 'ease-out' },
          { offset: 1, opacity: 0, transform: 'scale(1.08)' }
        ]);
        shortPlay(spin, [
          { offset: 0, transform: 'rotateY(0deg)', easing: GLIDE },
          { offset: os(s2), transform: 'rotateY(720deg)' },
          { offset: 1, transform: 'rotateY(720deg)' }
        ]);
        shortPlay(el, [
          { offset: 0, opacity: 1 },
          { offset: os(s2), opacity: 1, easing: 'ease-out' },
          { offset: 1, opacity: 0 }
        ]);
        timers.push(setTimeout(function () { root.classList.remove('intro-hold'); }, s2));
        lead.onfinish = function () { finish(false); };
        timers.push(setTimeout(function () { finish(false); }, TS + 600));
        return;
      }
      /* if the browser moves the page under the curtain after all, lift the curtain rather than fly the picture to the wrong place */
      var y0 = window.pageYOffset;
      window.addEventListener('scroll', function () { if (Math.abs(window.pageYOffset - y0) > 80) finish(true); }, { passive: true });
      /* where the plate sits inside hero-dish.webp: centre x, centre y, radius, as fractions of the picture's width */
      var PX = 0.494, PY = 0.62, PR = 0.37;
      var W0 = D / (2 * PR);

      plate.style.width = plate.style.height = W0 + 'px';
      plate.style.left = (D / 2 - PX * W0) + 'px';
      plate.style.top = (D / 2 - PY * W0) + 'px';

      /* the same picture, laid exactly where the hero shows it (object-fit: cover, centred) */
      var S = Math.max(f.width, f.height);
      var L = f.left + (f.width - S) / 2, T0 = f.top + (f.height - S) / 2;
      morphImg.style.width = morphImg.style.height = S + 'px';
      morphImg.style.left = L + 'px';
      morphImg.style.top = T0 + 'px';
      var from = 'translate(' + (vw / 2 - PX * W0 - L).toFixed(2) + 'px,' + (vh / 2 - PY * W0 - T0).toFixed(2) + 'px) scale(' + (W0 / S).toFixed(5) + ')';
      var to = 'translate(0px,0px) scale(1)';
      var px = function (n) { return Math.max(0, n).toFixed(1) + 'px'; };
      var c0 = 'inset(' + px(vh / 2 - D / 2) + ' ' + px(vw / 2 - D / 2) + ' ' + px(vh / 2 - D / 2) + ' ' + px(vw / 2 - D / 2) + ' round ' + px(D / 2) + ')';
      /* the hero frame is a round plate on wide screens and the cut seal on phones: land on whichever it is */
      var isRound = /%/.test(getComputedStyle(frame).borderTopLeftRadius);
      var edge = isRound ? 0 : Math.min(f.width, f.height) * 0.02;
      var c1 = 'inset(' + px(f.top + edge) + ' ' + px(vw - f.right + edge) + ' ' + px(vh - f.bottom + edge) + ' ' + px(f.left + edge) + ' round ' + px(Math.min(f.width, f.height) * (isRound ? 0.5 : 0.09)) + ')';

      /* one clock for everything: spin (the styles have already brought the seal in), open into the hero, hand over to the page */
      var T = 3150, t2 = 1750, t3 = 2800;
      var o = function (ms) { return ms / T; };
      var play = function (node, frames) {
        if (!node) return null;
        var a = node.animate(frames, { duration: T, fill: 'both' });
        anims.push(a);
        return a;
      };
      var main = play(coin, [
        { offset: 0, opacity: 1, transform: 'scale(1)', easing: 'ease-in-out' },
        { offset: o(t2 / 2), opacity: 1, transform: 'scale(1.16)', easing: 'ease-in-out' },
        { offset: o(t2), opacity: 1, transform: 'scale(1)' },
        { offset: o(t2) + 0.0005, opacity: 0, transform: 'scale(1)' },
        { offset: 1, opacity: 0, transform: 'scale(1)' }
      ]);
      play(spin, [
        { offset: 0, transform: 'rotateY(0deg)', easing: GLIDE },
        { offset: o(t2), transform: 'rotateY(900deg)' },
        { offset: 1, transform: 'rotateY(900deg)' }
      ]);
      play(morph, [
        { offset: 0, opacity: 0, clipPath: c0 },
        { offset: o(t2), opacity: 0, clipPath: c0 },
        { offset: o(t2) + 0.0005, opacity: 1, clipPath: c0, easing: GLIDE },
        { offset: o(t3), opacity: 1, clipPath: c1, easing: 'ease-out' },
        { offset: 1, opacity: 0, clipPath: c1 }
      ]);
      play(morphImg, [
        { offset: 0, transform: from },
        { offset: o(t2) + 0.0005, transform: from, easing: GLIDE },
        { offset: o(t3), transform: to },
        { offset: 1, transform: to }
      ]);
      play(back, [
        { offset: 0, opacity: 1 },
        { offset: o(t2 + 120), opacity: 1, easing: 'ease-in-out' },
        { offset: o(t3 - 150), opacity: 0 },
        { offset: 1, opacity: 0 }
      ]);
      play(skip, [
        { offset: 0, opacity: 1 },
        { offset: o(t2), opacity: 1 },
        { offset: o(t2 + 250), opacity: 0 },
        { offset: 1, opacity: 0 }
      ]);
      /* the page's own picture waits underneath until the travelling one has landed on it */
      [frame, $('#open-status'), $('#hero-cap')].forEach(function (node, i) {
        play(node, [
          { offset: 0, opacity: 0 },
          { offset: o(t3), opacity: 0 },
          { offset: i ? 1 : o(t3) + 0.0005, opacity: 1 },
          { offset: 1, opacity: 1 }
        ]);
      });
      timers.push(setTimeout(function () { root.classList.remove('intro-hold'); }, t2 + 380)); /* the card's words rise as the curtain thins */
      if (main) main.onfinish = function () { finish(false); };
      timers.push(setTimeout(function () { finish(false); }, T + 600));
    }

    var ready = [];
    /* let the styles finish bringing the seal in before the turn starts */
    var sinceStart = window.performance && performance.now ? performance.now() : 700;
    ready.push(new Promise(function (res) { setTimeout(res, Math.max(0, 620 - sinceStart)); }));
    $$('img', el).forEach(function (img) { if (img.decode) ready.push(img.decode().catch(function () {})); });
    if (document.fonts && document.fonts.ready) ready.push(document.fonts.ready);
    var started = false;
    var go = function () { if (!started) { started = true; run(); } };
    /* after a refresh the browser puts the page back where it was: give it a moment to do so before measuring
       (waiting for the whole page to load would leave a phone looking at an empty curtain) */
    if (root.classList.contains('intro-re') && !window.pageYOffset) {
      ready.push(new Promise(function (res) {
        window.addEventListener('scroll', function () { res(); }, { once: true, passive: true });
        setTimeout(res, 300);
      }));
    }
    Promise.all(ready).then(go);
    timers.push(setTimeout(go, 1500)); /* never wait long on a slow phone: the seal is already showing */
  })();

  /* ---------- Where we are: the scroll opens the front door, the address is inside ---------- */
  var door = $('.door'), stage = $('.door-stage'), doorPanel = $('#door-panel');
  var doorClosed = $('.door-still:not(.door-open) img'), doorOpen = $('.door-open');
  var doorShade = $('.door-shade'), doorHint = $('.door-hint');
  var stageTop = 0, doorP = 0;
  var clip = null, clipReady = false, clipAsked = false, clipCur = 0, clipTarget = 0, clipLoop = false;
  var DOOR_OPENS = 0.58;           // share of the scroll the door takes to swing open
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function span(p, a, b) { return clamp01((p - a) / (b - a)); }
  function smooth(v) { return v * v * (3 - 2 * v); }
  function measureWalk() { if (stage) stageTop = parseFloat(getComputedStyle(stage).top) || 0; }

  // The film is fetched whole and played from memory, so any host can scrub it.
  function mountClip(src) {
    var v = document.createElement('video');
    v.className = 'door-clip';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('aria-hidden', 'true'); v.setAttribute('disablepictureinpicture', '');
    v.tabIndex = -1;
    v.addEventListener('loadedmetadata', function () { clipReady = true; renderWalk(); });
    // The still stays up until a real frame has painted (Safari shows nothing before that).
    v.addEventListener('seeked', function () { stage.classList.add('has-clip'); }, { once: true });
    // A muted clip may start by itself everywhere: one play-then-pause wakes the decoder so the first scrub paints.
    v.addEventListener('loadeddata', function () { prime(); }, { once: true });
    v.src = src;
    stage.insertBefore(v, doorShade);
    clip = v;
    try { v.load(); } catch (e) {}
  }
  function loadClip() {
    if (clipAsked || reduceMotion || !door) return;
    var c = navigator.connection;
    if (c && c.saveData) return;
    clipAsked = true;
    var small = window.matchMedia('(max-width: 720px) and (orientation: portrait)').matches; /* phones held upright get the vertical film */
    var url = (small && door.getAttribute('data-clip-m')) || door.getAttribute('data-clip');
    if (!url) return;
    // Opened straight from a folder, or in a browser without fetch: the file itself can be scrubbed.
    if (!window.fetch || !window.URL || location.protocol === 'file:') { mountClip(url); return; }
    fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (blob) { mountClip(URL.createObjectURL(blob)); })
      .catch(function () { if (!clip) mountClip(url); });
  }
  function prime() {
    if (!clip) return;
    try {
      var pl = clip.play();
      if (pl && pl.then) pl.then(function () { clip.pause(); if (!clipLoop) { clipLoop = true; requestAnimationFrame(stepClip); } }).catch(function () {});
      else { clip.pause(); }
    } catch (e) {}
  }
  ['touchstart', 'pointerdown', 'keydown', 'wheel'].forEach(function (type) {
    window.addEventListener(type, prime, { once: true, passive: true });
  });

  function stepClip() {
    clipLoop = false;
    if (!clip || !clipReady) return;
    if (!clip.seeking) {
      clipCur += (clipTarget - clipCur) * 0.2;
      if (Math.abs(clipTarget - clipCur) < 0.0015) clipCur = clipTarget;
      var time = clamp01(clipCur) * Math.max(0, (clip.duration || 0) - 0.05);
      if (Math.abs(clip.currentTime - time) > 0.012) { try { clip.currentTime = time; } catch (e) {} }
    }
    if (clipCur !== clipTarget || clip.seeking) { clipLoop = true; requestAnimationFrame(stepClip); }
  }

  function renderWalk() {
    if (!door || !stage) return;
    var r = door.getBoundingClientRect(), vh = window.innerHeight;
    if (r.top < vh * 2.2 && r.bottom > -vh) loadClip();
    if (r.bottom < 0 || r.top > vh) return;
    var room = r.height - stage.offsetHeight;
    var p = doorP = room > 0 ? clamp01((stageTop - r.top) / room) : 0;
    var opened = span(p, 0, DOOR_OPENS);
    var shown = reduceMotion ? (p >= 0.4 ? 1 : 0) : smooth(span(p, 0.5, 0.72));

    if (reduceMotion) {
      doorOpen.style.opacity = p >= 0.4 ? 1 : 0;
    } else {
      clipTarget = opened;
      if (clip && clipReady && !clipLoop) { clipLoop = true; requestAnimationFrame(stepClip); }
      // Until the film is in memory the two stills do the same job: push in, then open.
      doorClosed.style.transform = 'scale(' + (1 + 0.22 * smooth(opened)).toFixed(4) + ')';
      doorOpen.style.opacity = smooth(span(p, DOOR_OPENS * 0.45, DOOR_OPENS * 0.9)).toFixed(3);
    }
    doorShade.style.opacity = (0.42 * shown).toFixed(3);
    doorHint.style.opacity = (1 - span(p, 0.04, 0.2)).toFixed(3);
    doorPanel.style.opacity = shown.toFixed(3);
    if (!reduceMotion) doorPanel.style.transform = 'translateY(' + (28 * (1 - shown)).toFixed(1) + 'px) scale(' + (0.94 + 0.06 * shown).toFixed(4) + ')';
    doorPanel.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
  }
  // Reaching the address by keyboard brings the open door with it.
  if (doorPanel) doorPanel.addEventListener('focusin', function () {
    var end = $('#llegar');
    if (doorP < 0.72 && end) end.scrollIntoView({ behavior: 'auto', block: 'start' });
  });

  /* ---------- Photographs drift a little against the scroll ---------- */
  var drifters = $$('[data-parallax]');
  function renderParallax() {
    if (reduceMotion) return;
    var mid = window.innerHeight / 2;
    drifters.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      var y = (r.top + r.height / 2 - mid) * -parseFloat(el.getAttribute('data-parallax'));
      el.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }

  function onScroll() { renderWalk(); renderParallax(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measureWalk(); onScroll(); });
  measureWalk();
  onScroll();

  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  applyLang(pickLang(), false);
})();
