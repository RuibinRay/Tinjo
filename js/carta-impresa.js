/* Tin Jo — the printed carta, redrawn. Builds letter-size sheets from window.TINJO_MENU
   (menu-data.js) following the plan in window.TINJO_PRINT (carta-impresa-data.js).
   ?lang=en or ?lang=zh prints the same carta in English or Chinese. */
(function () {
  'use strict';

  var BASE = window.TINJO_MENU || { groups: [], cats: [], items: [] }, LIVE = window.TINJO_LIVE;
  var MENU = BASE;
  var PLAN = window.TINJO_PRINT || { sheets: [] };
  var I18N = window.TINJO_MENU_I18N || {};
  var HTML_LANG = { es: 'es-CR', en: 'en', zh: 'zh-Hans' };
  var OWN = {
    es: { welcome: '¡Bienvenidos al Tin Jo!', drinks: 'Refrescos y cervezas', print: 'Imprimir o guardar como PDF',
      hint: 'Tamaño carta, sin márgenes y con «gráficos de fondo» activados. 16 hojas.', back: 'Tin Jo · la carta',
      noprice: 'Donde no hay precio, consulte a su salonero.', title: 'Carta para imprimir · Tin Jo' },
    en: { welcome: 'Welcome to Tin Jo!', drinks: 'Soft drinks and beers', print: 'Print or save as PDF',
      hint: 'Letter size, no margins, with “background graphics” on. 16 sheets.', back: 'Tin Jo · the menu',
      noprice: 'Where no price is shown, please ask your server.', title: 'Menu to print · Tin Jo' },
    zh: { welcome: '欢迎光临 Tin Jo！', drinks: '软饮与啤酒', print: '打印或保存为 PDF',
      hint: '纸张选 Letter，无边距，并勾选“背景图形”。共 16 页。', back: 'Tin Jo · 菜单',
      noprice: '未标价的饮品请向服务员询问。', title: '打印版菜单 · Tin Jo' }
  };

  var lang = 'es';
  var CATS = {}, ITEMS = {};
  function adopt() { /* prices, new and removed dishes from admin.html */
    MENU = LIVE ? LIVE.mergeMenu(BASE, {}).menu : BASE; ITEMS = {};
    MENU.cats.forEach(function (c) { CATS[c.id] = c; });
    MENU.items.forEach(function (it) { ITEMS[it.id] = it; });
  }
  adopt();
  var $ = function (s) { return document.querySelector(s); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function t(key) { return (I18N[lang] && I18N[lang][key]) || (I18N.es && I18N.es[key]) || key; }
  function own(key) { return (OWN[lang] || OWN.es)[key]; }
  function L(obj) { return obj ? (obj[lang] || obj.es || '') : ''; }
  function money(n) { return '₡' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? ' ' : ','); }
  var SEP = { es: ' · ', en: ' · ', zh: ' · ' };

  function sheetTitle(sheet) {
    var names = sheet.cats.map(function (id) { return L(CATS[id].n); });
    if (names.length > 3) return own('drinks');
    return names.join(SEP[lang]);
  }
  function origins(sheet) {
    var seen = [];
    sheet.cats.forEach(function (id) {
      var o = CATS[id].o;
      if (!o) return;
      L(o).split(' · ').forEach(function (place) { if (seen.indexOf(place) < 0) seen.push(place); });
    });
    return seen.slice(0, 6).join(' · ');
  }
  function itemHTML(it) {
    var one = it.v.length === 1 && !it.v[0].l, h = '<div class="it"><div class="it-h"><span class="it-n">' + esc(L(it.n));
    if (it.t) h += it.t.map(function (k) { return '<span class="tag">' + esc(t('tag.' + k)) + '</span>'; }).join('');
    h += '</span>';
    if (one && it.v[0].p != null) h += '<span class="it-p">' + money(it.v[0].p) + '</span>';
    h += '</div>';
    if (it.d) h += '<p class="it-d">' + esc(L(it.d)) + '</p>';
    if (!one) {
      var vs = it.v.filter(function (v) { return v.p != null || v.l; });
      var rows = vs.length > 2 || vs.some(function (v) { return L(v.l).length > 16; });
      var parts = vs.map(function (v) {
        return rows
          ? '<span class="it-r"><span>' + esc(L(v.l)) + '</span>' + (v.p != null ? '<b>' + money(v.p) + '</b>' : '') + '</span>'
          : '<span>' + esc(L(v.l)) + '</span>' + (v.p != null ? ' ' + money(v.p) : '');
      });
      if (parts.length) h += '<p class="it-v">' + parts.join(rows ? '' : ' &nbsp;·&nbsp; ') + '</p>';
    }
    if (it.x) it.x.forEach(function (x) { h += '<p class="it-x">' + esc(L(x.l)) + (x.p != null ? ' · +' + money(x.p) : '') + '</p>'; });
    return h + '</div>';
  }
  function footHTML(n, noPrice) {
    return '<footer class="foot"><span>Tin Jo · ' + esc(t('foot.addr')) + '</span>' +
      '<span class="hl">' + esc(noPrice ? own('noprice') : t('fine.price')) + '</span>' +
      '<span class="foot-n">' + n + '</span></footer>';
  }
  function coverHTML() {
    var toc = PLAN.sheets.map(function (s, i) {
      return '<li><span class="toc-n">' + esc(sheetTitle(s)) + '</span><span class="toc-p">' + (i + 2) + '</span></li>';
    }).join('');
    return '<section class="sheet cover"><div class="cover-img"><img src="' + esc(PLAN.cover) + '" alt=""></div>' +
      '<div class="cover-body"><div class="band"><img src="assets/img/tinjo-sello.png" alt=""><h1>' + esc(own('welcome')) + '</h1></div>' +
      '<p class="cover-lede">' + esc(t('lede.free')) + ' ' + esc(t('fine.allergy')) + '</p>' +
      '<ol class="toc">' + toc + '</ol>' +
      '<footer class="foot"><span>Tin Jo · ' + esc(t('foot.addr')) + '</span><span>' + esc(t('fine.source')) + ' ' + esc(t('fine.photos')) + '</span></footer>' +
      '</div></section>';
  }
  function sheetHTML(sheet, i) {
    var g = CATS[sheet.cats[0]].g, title = sheetTitle(sheet), from = origins(sheet), noPrice = false, words = '';
    sheet.cats.forEach(function (id) {
      var items = MENU.items.filter(function (it) { return it.c === id; });
      var list = items.map(function (it, k) {
        if (it.v.some(function (v) { return v.p == null; })) noPrice = true;
        var html = itemHTML(it);
        // the label of a part never stays alone at the foot of a column
        if (k === 0 && sheet.cats.length > 1) html = '<div class="sub-wrap"><p class="sub">' + esc(L(CATS[id].n)) + '</p>' + html + '</div>';
        return html;
      }).join('');
      words += list;
    });
    var shots = '';
    if (sheet.wide) shots = '<figure><img src="' + esc(sheet.wide) + '" alt="" style="object-position:' + esc(sheet.pos || '50% 50%') + '"></figure>';
    else (sheet.photos || []).forEach(function (p) {
      var it = ITEMS[p.id];
      if (!it) return;
      shots += '<figure><img src="' + esc(p.src) + '" alt=""><figcaption>' + esc(it ? L(it.n) : '') + '</figcaption></figure>';
    });
    return '<section class="sheet' + (i % 2 ? ' is-flip' : '') + '" data-g="' + esc(g) + '">' +
      '<header class="band"><img src="assets/img/tinjo-sello.png" alt=""><h2' + (title.length > 26 ? ' class="is-long"' : '') + '>' + esc(title) + '</h2></header>' +
      '<div class="shots">' + shots + (from ? '<p class="ribbon">' + esc(from) + '</p>' : '') + '</div>' +
      '<div class="panel">' + words + '</div>' +
      footHTML(i + 2, noPrice) + '</section>';
  }

  /* words first: when a sheet runs over, its type steps down until the photographs fit again */
  function fit() {
    Array.prototype.forEach.call(document.querySelectorAll('.sheet:not(.cover)'), function (sheet) {
      var fs = 14;
      sheet.style.setProperty('--fs', fs + 'px');
      var shots = sheet.querySelector('.shots');
      // the photographs keep at least 2.5 in of height; below 12 px only a real overflow shrinks the type
      while (fs > 9 && (sheet.scrollHeight > sheet.clientHeight + 1 || (fs > 12 && shots && shots.clientHeight < 240))) {
        fs -= 0.5;
        sheet.style.setProperty('--fs', fs + 'px');
      }
      sheet.setAttribute('data-fs', fs);
    });
  }
  function scale() {
    document.documentElement.style.setProperty('--z', Math.min(1, (document.documentElement.clientWidth - 16) / 816).toFixed(3));
  }
  function render() {
    document.documentElement.lang = HTML_LANG[lang];
    document.title = own('title');
    $('#print').textContent = own('print');
    $('#hint').textContent = own('hint');
    $('#back').textContent = own('back');
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    $('#hojas').innerHTML = coverHTML() + PLAN.sheets.map(sheetHTML).join('');
    fit();
  }

  try {
    var q = new URLSearchParams(location.search).get('lang');
    var saved = null;
    try { saved = localStorage.getItem('tinjo-lang'); } catch (e) {}
    lang = HTML_LANG[q] ? q : (HTML_LANG[saved] ? saved : 'es');
  } catch (e) {}
  scale();
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', scale);
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.id === 'print') return window.print();
    if (b.hasAttribute('data-lang')) { lang = b.getAttribute('data-lang'); render(); }
  });
  if (LIVE) LIVE.on(function () { adopt(); render(); });
})();
