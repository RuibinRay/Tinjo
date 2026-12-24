/* Tin Jo — la carta: table number from the QR, the list, the order and the printed pages.
   No dependencies. Reads window.TINJO_MENU (menu-data.js) and window.TINJO_MENU_I18N. */
(function () {
  'use strict';

  /* ---- settings the restaurant may want to change ---- */
  var ORDER_WHATSAPP = '50688868406';   // the number that receives orders
  var CART_HOURS = 4;                   // an order left on the phone is forgotten after this
  var PRINT_PAGES = 28;
  var PRINT_PDF = 'assets/menu/Menu_Tin_Jo_2026.pdf';

  /* BASE is the carta as generated; what the kitchen changes in admin.html is laid over it (js/live.js) */
  var BASE = window.TINJO_MENU || { groups: [], cats: [], items: [] };
  var LIVE = window.TINJO_LIVE;
  var MENU = BASE;
  var I18N = window.TINJO_MENU_I18N || {};
  var LANGS = ['es', 'en', 'zh'];
  var HTML_LANG = { es: 'es-CR', en: 'en', zh: 'zh-Hans' };
  var LANG_STORE = 'tinjo-lang';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = document.documentElement.classList.contains('calm'); /* full motion for everyone; js/motion.js: the visitor asked for less */

  var lang = 'es';
  var group = MENU.groups.length ? MENU.groups[0].id : '';
  var view = 'live';
  var query = '';
  var table = readTable();
  var cart = {};          // "itemId|variantIndex" -> quantity
  var note = '';
  var glutenFree = false;
  var out = { how: 'pick', name: '', time: '', addr: '' }; // an order without a table: who, when, where
  var slipMode = 'edit';  // edit | sent | ticket
  var viewerPage = 1;

  var ITEMS = {}, MARKS = {}, CATS = {};
  function adopt() {
    var m = LIVE ? LIVE.mergeMenu(BASE, window.TINJO_MENU_MARKS || {}) : { menu: BASE, marks: window.TINJO_MENU_MARKS || {} };
    MENU = m.menu; MARKS = m.marks; ITEMS = {}; CATS = {};
    MENU.items.forEach(function (it) { ITEMS[it.id] = it; });
    MENU.cats.forEach(function (c) { CATS[c.id] = c; });
    return JSON.stringify([MENU.items, MARKS]);
  }
  var menuSig = adopt();

  /* ---------- the marks of each dish: its country, vegetarian, how hot (js/menu-marks.js) ---------- */
  function star(cx, cy, r, fill, turn) {
    var pts = [], i, a, rr;
    for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2 + (turn || 0); rr = i % 2 ? r * .4 : r; pts.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }
  function bars(rows) { /* horizontal stripes: [[colour, height], …] on a 30 × 20 flag */
    var y = 0;
    return rows.map(function (r) { var h = '<rect y="' + y + '" width="30" height="' + r[1] + '" fill="' + r[0] + '"/>'; y += r[1]; return h; }).join('');
  }
  function trigram(x, y, deg) {
    return '<g transform="rotate(' + deg + ' ' + x + ' ' + y + ')" fill="#1A1A1A"><rect x="' + (x - 2.4) + '" y="' + (y - 1.9) + '" width="4.8" height="1"/><rect x="' + (x - 2.4) + '" y="' + (y - .5) + '" width="4.8" height="1"/><rect x="' + (x - 2.4) + '" y="' + (y + .9) + '" width="4.8" height="1"/></g>';
  }
  var FLAG = {
    jp: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>',
    cn: '<rect width="30" height="20" fill="#DE2910"/>' + star(6, 6, 3.6, '#FFDE00') + star(11.5, 2.4, 1.2, '#FFDE00', .4) + star(13.6, 4.8, 1.2, '#FFDE00', .9) + star(13.6, 8, 1.2, '#FFDE00', .2) + star(11.5, 10.4, 1.2, '#FFDE00', .6),
    th: bars([['#A51931', 3.33], ['#F4F5F8', 3.33], ['#2D2A4A', 6.68], ['#F4F5F8', 3.33], ['#A51931', 3.33]]),
    'in': bars([['#FF9933', 6.67], ['#fff', 6.66], ['#138808', 6.67]]) + '<circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" stroke-width=".9"/><circle cx="15" cy="10" r=".7" fill="#000080"/>',
    kr: '<rect width="30" height="20" fill="#fff"/><g transform="rotate(33.7 15 10)"><path d="M10 10a5 5 0 0 1 10 0z" fill="#CD2E3A"/><path d="M10 10a5 5 0 0 0 10 0z" fill="#0047A0"/><circle cx="12.5" cy="10" r="2.5" fill="#CD2E3A"/><circle cx="17.5" cy="10" r="2.5" fill="#0047A0"/></g>' + trigram(6.2, 4.2, -56.3) + trigram(23.8, 4.2, 56.3) + trigram(6.2, 15.8, 56.3) + trigram(23.8, 15.8, -56.3),
    vn: '<rect width="30" height="20" fill="#DA251D"/>' + star(15, 10.4, 6, '#FFFF00'),
    ph: bars([['#0038A8', 10], ['#CE1126', 10]]) + '<path d="M0 0l17.3 10L0 20z" fill="#fff"/><circle cx="5.8" cy="10" r="2.3" fill="#FCD116"/>',
    id: bars([['#CE1126', 10], ['#fff', 10]]),
    cr: bars([['#002B7F', 3.33], ['#fff', 3.33], ['#CE1126', 6.68], ['#fff', 3.33], ['#002B7F', 3.33]])
  };
  function flagSVG(o) { return '<svg viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">' + FLAG[o] + '</svg>'; }
  var LEAF = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M20 3.5C9.5 3.5 4 8.6 4 16.2V20h1.9l3-3.1c7.6-.4 11.1-5.4 11.1-13.4z" fill="currentColor"/></svg>';
  var CHILI = '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="M17.6 7.6c2.6 5.6-1.6 12.6-12 13.4-1.5.1-2.1-1.6-.8-2.2 5.2-2.4 7.2-5.6 7.4-10.4.1-2.6 4.3-3.2 5.4-.8z" fill="#C4281C"/><path d="M12.6 6.6c1.5-1.5 3.9-1.2 5 .7M15.6 5.6c0-1.6.8-2.7 2.4-3" fill="none" stroke="#4F7A1E" stroke-width="2" stroke-linecap="round"/></svg>';
  function marksOf(id) {
    var m = { o: '', veg: 0, hot: 0, gf: 0 };
    String(MARKS[id] || '').split(/\s+/).forEach(function (k) {
      if (FLAG[k]) m.o = k;
      else if (k === 'veg') m.veg = 1;
      else if (k === 'vegopt') m.veg = 2;
      else if (k === 'gfopt') m.gf = 1;
      else if (/^hot[123]$/.test(k)) m.hot = +k.charAt(3);
    });
    return m;
  }
  function vegHTML(kind) {
    var label = esc(t(kind === 2 ? 'mark.vegopt' : 'mark.veg'));
    return '<span class="mark-veg' + (kind === 2 ? ' is-opt' : '') + '" role="img" aria-label="' + label + '" title="' + label + '">' + LEAF + '</span>';
  }
  function hotHTML(n) {
    var label = esc(t('mark.hot' + n));
    return '<span class="mark-hot" role="img" aria-label="' + label + '" title="' + label + '">' + new Array(n + 1).join(CHILI) + '</span>';
  }
  function marksHTML(m) {
    if (!m.o && !m.veg && !m.hot) return '';
    return ' <span class="marks">' + (m.veg ? vegHTML(m.veg) : '') + (m.hot ? hotHTML(m.hot) : '') +
      (m.o ? '<span class="vh">' + esc(t('mark.from', { n: t('place.' + m.o) })) + '</span>' : '') + '</span>';
  }
  function legendHTML() {
    return '<span class="legend-item">' + vegHTML(1) + esc(t('mark.veg')) + '</span>' +
      '<span class="legend-item">' + vegHTML(2) + esc(t('mark.vegopt')) + '</span>' +
      '<span class="legend-item">' + hotHTML(1) + esc(t('mark.hot1')) + '</span>' +
      '<span class="legend-item">' + hotHTML(2) + esc(t('mark.hot2')) + '</span>' +
      '<span class="legend-item"><span class="dish-flag is-inline">' + flagSVG('th') + '</span>' + esc(t('legend.flag')) + '</span>';
  }

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || (I18N.es && I18N.es[key]) || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function L(obj, l) { return obj ? (obj[l || lang] || obj.es || '') : ''; }
  function money(n, l) {
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, (l || lang) === 'es' ? ' ' : ',');
    return '₡' + s;
  }
  function fold(s) {
    s = String(s || '').toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- table number: menu.html?mesa=4 ---------- */
  function readTable() {
    var raw = null;
    try {
      var p = new URLSearchParams(location.search);
      if (p.get('llevar')) { sessionStorage.removeItem('tinjo-mesa'); return null; } /* menu.html?llevar=1: an order to go */
      raw = p.get('mesa') || p.get('table') || p.get('t');
    } catch (e) {}
    if (raw != null) {
      raw = String(raw).replace(/\s+/g, ' ').trim().slice(0, 16);
      // letters of any alphabet, digits and a few separators: "4", "Bar", "Salón Bambú"
      if (!/^[A-Za-z0-9\u00C0-\u024F\u4E00-\u9FFF][A-Za-z0-9\u00C0-\u024F\u4E00-\u9FFF _.-]*$/.test(raw)) raw = null;
    }
    try {
      if (raw) sessionStorage.setItem('tinjo-mesa', raw);
      else raw = sessionStorage.getItem('tinjo-mesa');
    } catch (e) {}
    return raw || null;
  }
  function tableName(l) {
    if (!table) return '';
    var s = (I18N[l || lang] && I18N[l || lang]['table.name']) || 'Mesa {t}';
    return s.split('{t}').join(table);
  }
  function stampHTML() {
    var long = table.length > 2 ? ' is-long' : '';
    return '<div class="stamp seal" role="img" aria-label="' + esc(tableName()) + '">' +
      '<span class="stamp-w" aria-hidden="true">' + esc(t('stamp.word')) + '</span>' +
      '<span class="stamp-n' + long + '" aria-hidden="true">' + esc(table) + '</span></div>';
  }

  /* ---------- the order, remembered on this phone ---------- */
  function cartKey() { return 'tinjo-pedido-v1:' + (table || 'llevar'); }
  function loadCart() {
    try {
      var saved = JSON.parse(localStorage.getItem(cartKey()) || 'null');
      if (!saved || !saved.at || Date.now() - saved.at > CART_HOURS * 3600e3) return;
      Object.keys(saved.cart || {}).forEach(function (k) {
        var parts = k.split('|'), it = ITEMS[parts[0]], q = saved.cart[k] | 0;
        if (it && !it.out && it.v[+parts[1]] && q > 0) cart[k] = Math.min(q, 99);
      });
      note = String(saved.note || '').slice(0, 300);
      glutenFree = saved.gf === true;
      if (saved.out) Object.keys(out).forEach(function (k) { out[k] = String(saved.out[k] || out[k]).slice(0, 200); });
    } catch (e) {}
  }
  function saveCart() {
    try {
      if (!Object.keys(cart).length && !note) localStorage.removeItem(cartKey());
      else localStorage.setItem(cartKey(), JSON.stringify({ at: Date.now(), cart: cart, note: note, gf: glutenFree, out: out }));
    } catch (e) {}
  }
  function cartLines() {
    return Object.keys(cart).map(function (k) {
      var parts = k.split('|'), it = ITEMS[parts[0]], v = it.v[+parts[1]];
      return { key: k, item: it, variant: v, qty: cart[k] };
    }).sort(function (a, b) { return MENU.items.indexOf(a.item) - MENU.items.indexOf(b.item); });
  }
  function totals() {
    var sum = 0, count = 0, pending = 0;
    cartLines().forEach(function (l) {
      count += l.qty;
      if (l.variant.p == null) pending += l.qty; else sum += l.variant.p * l.qty;
    });
    return { sum: sum, count: count, pending: pending };
  }
  function setQty(key, q) {
    q = Math.max(0, Math.min(99, q));
    if (q) cart[key] = q; else delete cart[key];
    saveCart();
    syncQty(key);
    renderBar(true);
    if ($('#slip').open) renderSlip();
  }

  /* ---------- language ---------- */
  function pickLang() {
    var fromUrl = null, saved = null;
    try { fromUrl = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    try { saved = localStorage.getItem(LANG_STORE); } catch (e) {}
    if (LANGS.indexOf(fromUrl) > -1) return fromUrl;
    if (LANGS.indexOf(saved) > -1) return saved;
    var nav = (navigator.language || 'es').toLowerCase();
    if (nav.indexOf('zh') === 0) return 'zh';
    if (nav.indexOf('en') === 0) return 'en';
    return 'es';
  }
  function applyLang(next, remember) {
    lang = LANGS.indexOf(next) > -1 ? next : 'es';
    document.documentElement.lang = HTML_LANG[lang];
    document.title = t('meta.title');
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i > 0) el.setAttribute(pair.slice(0, i), t(pair.slice(i + 1)));
      });
    });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (remember) {
      try { localStorage.setItem(LANG_STORE, lang); } catch (e) {}
      try {
        var u = new URL(location.href);
        if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); history.replaceState(null, '', u); }
      } catch (e) {}
    }
    $('#lede').textContent = t(table ? 'lede.table' : /[?&]llevar=/.test(location.search) ? 'lede.out' : 'lede.free');
    if ($('#legend')) $('#legend').innerHTML = legendHTML();
    if (table) { $('#stamp-slot').innerHTML = stampHTML(); $('#top').classList.add('has-table'); }
    renderGroups();
    renderMenu(false);
    renderPages();
    renderBar(false);
    if ($('#slip').open) renderSlip();
    if ($('#viewer').open) showPage(viewerPage);
    if ($('#zoom').open && zoomId) openZoom(zoomId);
    document.dispatchEvent(new CustomEvent('tinjo:lang', { detail: lang }));
  }

  /* ---------- filters: diet and country, for the two food cartas ---------- */
  var filt = { veg: false, gf: false, mild: false, from: '' };
  try {
    var ver = new URLSearchParams(location.search).get('ver');
    if (ver === 'gf' || ver === 'veg') filt[ver] = true;
  } catch (e) {}
  function foodGroup() { return group === 'carta' || group === 'veg'; }
  function filterCount() { return foodGroup() ? (filt.veg ? 1 : 0) + (filt.gf ? 1 : 0) + (filt.mild ? 1 : 0) + (filt.from ? 1 : 0) : 0; }
  function passes(it) {
    if (!filterCount()) return true;
    var m = marksOf(it.id);
    return (!filt.veg || m.veg) && (!filt.gf || m.gf || (it.t || []).indexOf('gf') > -1) && (!filt.mild || !m.hot) && (!filt.from || m.o === filt.from);
  }
  function inGroup() { return MENU.items.filter(function (it) { return CATS[it.c].g === group; }); }
  function renderFilters() {
    var btn = $('#filter-open'), box = $('#filters'), n = filterCount(), food = foodGroup() && !query.trim();
    btn.hidden = !foodGroup();
    if (!food) { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.classList.toggle('is-on', n > 0);
    $('#filter-n').hidden = !n; $('#filter-n').textContent = n;
    if (!food) return;
    var places = [];
    inGroup().forEach(function (it) { var o = marksOf(it.id).o; if (o && places.indexOf(o) < 0) places.push(o); });
    if (filt.from && places.indexOf(filt.from) < 0) places.push(filt.from);
    var pill = function (key, val, on, label) { return '<button type="button" class="pill" data-filter="' + key + '" data-val="' + val + '" aria-pressed="' + !!on + '">' + label + '</button>'; };
    var hits = inGroup().filter(passes).length;
    box.innerHTML = '<p class="filters-l">' + esc(t('filter.diet')) + '</p><div class="pills">' + ['veg', 'gf', 'mild'].filter(function (k) { return k !== 'veg' || group !== 'veg'; }).map(function (k) { return pill(k, '', filt[k], esc(t('filter.' + k))); }).join('') + '</div>' +
      '<p class="filters-l">' + esc(t('filter.from')) + '</p><div class="pills">' + places.map(function (o) { return pill('from', o, filt.from === o, '<span class="dish-flag is-inline">' + flagSVG(o) + '</span>' + esc(t('place.' + o))); }).join('') + '</div>' +
      '<p class="filters-end"><span aria-live="polite">' + esc(hits === 1 ? t('filter.count.one') : t('filter.count', { n: hits })) + '</span>' + (n ? '<button type="button" class="link" data-filter="clear">' + esc(t('filter.clear')) + '</button>' : '') + '</p>';
  }

  /* ---------- the list ---------- */
  function renderGroups() {
    $('#groups').innerHTML = MENU.groups.map(function (g) {
      return '<button type="button" role="tab" data-group="' + esc(g.id) + '" aria-selected="' + (g.id === group) + '">' + esc(L(g.n)) + '</button>';
    }).join('');
  }
  function dishHTML(it, i) {
    var name = L(it.n), orig = lang !== 'es' && it.n.es !== name ? it.n.es : '';
    var mk = marksOf(it.id);
    var h = '<article class="dish rv' + (it.out ? ' is-out' : '') + (it.combo ? ' is-combo' : '') + (it.img ? '' : ' is-plain' + (it.v.length === 1 && !it.v[0].l && !it.x ? ' is-row' : '')) + '" id="d-' + esc(it.id) + '" style="--d:' + Math.min(i, 5) * 60 + 'ms">';
    h += '<div class="dish-text">' + '<h3>' + esc(name) + marksHTML(mk) + '</h3>';
    if (orig) h += '<p class="dish-orig" lang="es">' + esc(orig) + '</p>';
    if (it.d) h += '<p class="dish-desc">' + esc(L(it.d)) + '</p>';
    var tags = (it.badge ? ['badge.' + it.badge] : []).concat((it.t || []).map(function (k) { return 'tag.' + k; }));
    if (mk.gf && filt.gf && (it.t || []).indexOf('gf') < 0) tags.push('mark.gfopt');
    if (tags.length) h += '<p class="dish-tags">' + tags.map(function (k) { return '<span class="hl' + (k.indexOf('badge.') ? '' : ' is-badge') + '">' + esc(t(k)) + '</span>'; }).join('') + '</p>';
    h += '</div>';
    if (it.img) h += '<button type="button" class="dish-pic" data-act="zoom" data-id="' + esc(it.id) + '" aria-label="' + esc(t('img.open', { n: name })) + '">' +
      '<img class="dish-img seal" src="' + esc(it.img) + '" width="720" height="720" alt="" loading="lazy" decoding="async">' +
      (mk.o ? '<span class="dish-flag" title="' + esc(t('place.' + mk.o)) + '">' + flagSVG(mk.o) + '</span>' : '') + '</button>';
    var pick = it.combo ? comboPick(it) : -1;
    if (it.combo) h += comboHTML(it);
    h += '<ul class="opts">';
    it.v.forEach(function (v, vi) {
      var key = it.id + '|' + vi, q = cart[key] || 0;
      var full = name + (v.l ? ', ' + L(v.l) : '');
      h += '<li class="opt' + (q ? ' is-in' : '') + (vi === pick ? ' is-pick' : '') + '" data-key="' + esc(key) + '">' +
        (v.l ? '<span class="opt-l">' + esc(L(v.l)) + '</span>' : '') +
        (v.p == null ? '<span class="opt-p is-ask">' + esc(t('ask')) + '</span>' : '<span class="opt-p">' + money(v.p) + '</span>') +
        (v.l ? '' : '<span class="opt-gap"></span>') +
        (it.out ? '<span class="opt-out">' + esc(t('out')) + '</span></li>' : '<span class="qty">' +
        '<button type="button" class="qty-minus" data-act="less"' + (q ? '' : ' hidden') + ' aria-label="' + esc(t('less.aria', { n: full })) + '">' + ICON.minus + '</button>' +
        '<output' + (q ? '' : ' hidden') + '>' + q + '</output>' +
        '<button type="button" class="qty-plus" data-act="more" aria-label="' + esc(t('add.aria', { n: full })) + '">' + ICON.plus + '</button>' +
        '</span></li>');
    });
    h += '</ul>';
    if (it.x) {
      it.x.forEach(function (x) {
        h += '<p class="extra">' + esc(L(x.l)) + (x.p != null ? ' · +' + money(x.p) : '') + '</p>';
      });
    }
    return h + '</article>';
  }
  /* a plate put together from two choices (the children's menu): every pairing is a variant,
     the two rows of choices decide which one is on show */
  var comboSel = {};
  function comboPick(it) {
    var sel = comboSel[it.id] || (comboSel[it.id] = [0, 0]);
    return sel[0] * it.combo.b.o.length + sel[1];
  }
  function comboHTML(it) {
    var sel = comboSel[it.id] || (comboSel[it.id] = [0, 0]);
    return '<div class="combo" data-combo="' + esc(it.id) + '">' + ['a', 'b'].map(function (part, pi) {
      var grp = it.combo[part];
      return '<fieldset class="combo-set"><legend>' + esc(L(grp.n)) + '</legend><div class="combo-opts">' + grp.o.map(function (o, oi) {
        var label = L(o);
        return '<label class="combo-opt"><input type="radio" name="combo-' + esc(it.id) + '-' + part + '" data-part="' + pi + '" value="' + oi + '"' + (sel[pi] === oi ? ' checked' : '') + '>' +
          '<span>' + esc(label.charAt(0).toUpperCase() + label.slice(1)) + '</span></label>';
      }).join('') + '</div></fieldset>';
    }).join('') + '<p class="combo-note">' + vegMark() + esc(L(it.combo.note)) + '</p></div>';
  }
  function vegMark() { return '<span class="mark-veg" aria-hidden="true">' + LEAF + '</span>'; }
  document.addEventListener('change', function (e) {
    var input = e.target, box = input.closest && input.closest('.combo');
    if (!box || input.type !== 'radio') return;
    var it = ITEMS[box.getAttribute('data-combo')];
    if (!it) return;
    comboSel[it.id][+input.getAttribute('data-part')] = +input.value;
    var pick = comboPick(it), card = box.closest('.dish');
    $$('.opt', card).forEach(function (row, vi) { row.classList.toggle('is-pick', vi === pick); });
  });

  /* the children's hunt: six figures that live in the dining rooms */
  var HUNT_STORE = 'tinjo-hunt', HUNT_N = 6, hunt = {};
  try { hunt = JSON.parse(localStorage.getItem(HUNT_STORE) || '{}') || {}; } catch (e) { hunt = {}; }
  function huntCount() { var n = 0, i; for (i = 1; i <= HUNT_N; i++) if (hunt[i]) n++; return n; }
  function huntStatus() { var n = huntCount(); return n === HUNT_N ? t('hunt.done') : t('hunt.count', { n: n, t: HUNT_N }); }
  function huntHTML() {
    var h = '<aside class="hunt rv" aria-labelledby="hunt-title"><h3 id="hunt-title">' + esc(t('hunt.h')) + '</h3>' +
      '<p class="hunt-p">' + esc(t('hunt.p')) + '</p><ul class="hunt-list">';
    for (var i = 1; i <= HUNT_N; i++) {
      h += '<li><button type="button" class="hunt-btn" data-hunt="' + i + '" aria-pressed="' + !!hunt[i] + '">' +
        '<span class="hunt-tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '<span>' + esc(t('hunt.' + i)) + '</span></button></li>';
    }
    return h + '</ul><p class="hunt-status" id="hunt-status" aria-live="polite">' + esc(huntStatus()) + '</p></aside>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.hunt-btn');
    if (!b) return;
    var i = b.getAttribute('data-hunt');
    if (hunt[i]) delete hunt[i]; else hunt[i] = 1;
    try { localStorage.setItem(HUNT_STORE, JSON.stringify(hunt)); } catch (err) {}
    b.setAttribute('aria-pressed', String(!!hunt[i]));
    var st = $('#hunt-status');
    if (st) { st.textContent = huntStatus(); st.classList.toggle('is-done', huntCount() === HUNT_N); }
  });

  var ICON = {
    plus: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
  };
  function catHTML(c, items, showGroup) {
    var title = L(c.n);
    if (showGroup) {
      var g = MENU.groups.filter(function (x) { return x.id === c.g; })[0];
      if (g && c.g !== 'carta') title = L(g.n) + (lang === 'zh' ? '：' : ': ') + title;
    }
    return '<section class="cat" id="c-' + esc(c.id) + '" data-cat="' + esc(c.id) + '" aria-labelledby="h-' + esc(c.id) + '">' +
      '<header class="cat-head rv' + (c.o ? ' has-from' : '') + '"><div class="band cat-band">' +
      '<h2 id="h-' + esc(c.id) + '"' + (title.length > 26 ? ' class="is-long"' : '') + '>' + esc(title) + '</h2>' +
      (c.o ? '<p class="cat-from">' + esc(L(c.o)) + '</p>' : '') + '</div>' +
      (c.p ? '<button type="button" class="cat-print link" data-page="' + c.p + '">' + esc(t('cat.print', { p: c.p })) + '</button>' : '') + '</header>' +
      (c.img ? '<img class="cat-img rv" src="' + esc(c.img) + '" width="1280" height="480" alt="" loading="lazy" decoding="async">' : '') +
      '<div class="dishes">' + items.map(dishHTML).join('') + '</div>' + (c.id === 'carta-ninos' && !showGroup ? huntHTML() : '') + '</section>';
  }
  function renderMenu(animate) {
    var root = $('#carta'), html = '', q = fold(query.trim());
    document.body.setAttribute('data-group', q || view === 'print' ? 'carta' : group);
    if (q) {
      var words = q.split(/\s+/);
      var hits = MENU.items.filter(function (it) {
        var hay = fold([it.n.es, it.n[lang], it.d && it.d.es, it.d && it.d[lang], L(CATS[it.c].n), CATS[it.c].n.es].join(' '));
        return words.every(function (w) { return hay.indexOf(w) > -1; });
      });
      $('#chips').hidden = true;
      if (!hits.length) {
        html = '<p class="empty">' + esc(t('search.none', { q: query.trim() })) + '</p>';
      } else {
        MENU.cats.forEach(function (c) {
          var its = hits.filter(function (it) { return it.c === c.id; });
          if (its.length) html += catHTML(c, its, true);
        });
      }
    } else {
      var kept = inGroup().filter(passes), picked = filterCount();
      var cats = MENU.cats.filter(function (c) { return c.g === group && kept.some(function (it) { return it.c === c.id; }); });
      if (picked && filt.gf) html += '<p class="filter-note">' + esc(t('filter.gf.note')) + '</p>';
      if (picked && !kept.length) html += '<p class="empty">' + esc(t('filter.none')) + '</p>';
      $('#chips').hidden = false;
      $('#chips').innerHTML = cats.map(function (c) {
        return '<a href="#c-' + esc(c.id) + '" data-cat="' + esc(c.id) + '">' + esc(L(c.n)) + '</a>';
      }).join('');
      cats.forEach(function (c) {
        html += catHTML(c, kept.filter(function (it) { return it.c === c.id; }), false);
      });
    }
    root.innerHTML = html;
    renderFilters();
    watch(animate);
  }

  /* entrances and the category rail */
  var revealIO = null, spyIO = null, activeCat = null;
  function watch(animate) {
    if (revealIO) revealIO.disconnect();
    if (spyIO) spyIO.disconnect();
    var els = $$('#carta .rv');
    if (!animate || reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
    } else {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px' });
      els.forEach(function (el) { revealIO.observe(el); });
      setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 2500); // never leave content hidden
    }
    if ('IntersectionObserver' in window && !query.trim()) {
      spyIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target._on = e.isIntersecting; });
        var first = $$('#carta .cat').filter(function (s) { return s._on; })[0];
        if (first) markChip(first.getAttribute('data-cat'));
      }, { rootMargin: '-110px 0px -55% 0px' });
      $$('#carta .cat').forEach(function (s) { spyIO.observe(s); });
    }
    var firstCat = $('#carta .cat');
    markChip(firstCat ? firstCat.getAttribute('data-cat') : null);
  }
  function markChip(id) {
    if (id === activeCat && $('#chips a.is-on')) return;
    activeCat = id;
    var rail = $('#chips');
    $$('a', rail).forEach(function (a) {
      var on = a.getAttribute('data-cat') === id;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on && rail.scrollWidth > rail.clientWidth) {
        var left = a.offsetLeft - rail.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2;
        try { rail.scrollTo({ left: left, behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) { rail.scrollLeft = left; }
      }
    });
  }
  function syncQty(key) {
    var q = cart[key] || 0;
    $$('#carta .opt').forEach(function (row) {
      if (row.getAttribute('data-key') !== key) return;
      row.classList.toggle('is-in', q > 0);
      var out = $('output', row);
      out.textContent = q; out.hidden = !q;
      $('.qty-minus', row).hidden = !q;
      bump(out);
    });
  }
  function bump(el) {
    if (!el || reduceMotion) return;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  function toTop() {
    /* measured on the list's own box: the finder is sticky, so once stuck its top says nothing */
    var y = $('#view-live').getBoundingClientRect().top + window.pageYOffset;
    if (window.pageYOffset > y) window.scrollTo(0, y);
  }

  /* ---------- the order bar and the slip ---------- */
  function renderBar(animate) {
    var tt = totals(), bar = $('#cartbar');
    bar.hidden = tt.count === 0;
    document.body.classList.toggle('has-cart', tt.count > 0);
    $('#cartbar-n').textContent = tt.count;
    $('#cartbar-for').textContent = table ? tableName() : t('cart.free');
    $('#cartbar-t').textContent = tt.sum ? money(tt.sum) : '';
    if (animate) bump($('#cartbar-n'));
  }
  function out0() { return out; }
  function gfLines() { /* which plates of the order can be made without gluten */
    var yes = [], no = [];
    cartLines().forEach(function (l) {
      if (!/^(carta|veg)$/.test(CATS[l.item.c].g)) return;
      ((marksOf(l.item.id).gf || (l.item.t || []).indexOf('gf') > -1) ? yes : no).push(l);
    });
    return { yes: yes, no: no };
  }
  function orderText() {
    // always in Spanish: this is what the house reads
    var tt = totals(), to = out0(), out = [];
    out.push('*Tin Jo · ' + (table ? 'Mesa ' + table : to.how === 'send' ? 'Pedido a domicilio' : 'Pedido para recoger') + '*');
    out.push('Pedido desde la carta digital');
    if (glutenFree && gfLines().yes.length) out.push('*SIN GLUTEN: preparar así los platos marcados*');
    if (!table) {
      if (to.name.trim()) out.push('Nombre: ' + to.name.trim());
      out.push('Hora: ' + (to.time ? to.time : 'lo antes posible'));
      if (to.how === 'send' && to.addr.trim()) out.push('Dirección: ' + to.addr.trim());
    }
    out.push('');
    cartLines().forEach(function (l) {
      var s = l.qty + ' × ' + l.item.n.es;
      if (l.variant.l) s += ' (' + l.variant.l.es + ')';
      if (glutenFree && gfLines().yes.some(function (y) { return y.key === l.key; })) s += ' [sin gluten]';
      s += l.variant.p == null ? ' · precio por confirmar' : ' · ' + money(l.variant.p * l.qty, 'es');
      out.push(s);
    });
    out.push('');
    out.push('Total: ' + money(tt.sum, 'es') + (tt.pending ? ' + ' + tt.pending + ' por confirmar' : ''));
    if (note.trim()) out.push('Nota: ' + note.trim());
    return out.join('\n');
  }
  function lineHTML(l) {
    var name = L(l.item.n), p = l.variant.p, sub = [];
    if (l.variant.l) sub.push(esc(L(l.variant.l)));
    if (p != null) sub.push(esc(t('line.each', { p: money(p) })));
    return '<li class="line" data-key="' + esc(l.key) + '">' +
      '<div class="line-t"><p class="line-n">' + esc(name) + '</p>' +
      (sub.length ? '<p class="line-v">' + sub.join(' · ') + '</p>' : '') + '</div>' +
      (p == null ? '<span class="line-p is-ask">' + esc(t('ask')) + '</span>' : '<span class="line-p">' + esc(money(p * l.qty)) + '</span>') +
      '<div class="line-ctl">' +
      '<button type="button" class="line-rm" data-act="remove" aria-label="' + esc(t('remove.aria', { n: name })) + '">' + esc(t('line.remove')) + '</button>' +
      '<span class="qty">' +
      '<button type="button" class="qty-minus" data-act="less" aria-label="' + esc(t('less.aria', { n: name })) + '">' + ICON.minus + '</button>' +
      '<output>' + l.qty + '</output>' +
      '<button type="button" class="qty-plus" data-act="more" aria-label="' + esc(t('add.aria', { n: name })) + '">' + ICON.plus + '</button>' +
      '</span></div></li>';
  }
  function renderSlip() {
    var body = $('#slip-body'), foot = $('#slip-foot'), tt = totals(), lines = cartLines();
    var keepNote = document.activeElement && document.activeElement.id === 'note';
    $('#slip-for').textContent = (table ? tableName() : t('cart.free')) + (tt.count && slipMode !== 'sent' ? ' · ' + t('cart.items', { n: tt.count }) : '');
    $('#slip-title').textContent = t(slipMode === 'sent' ? 'sent.h2' : 'cart.h2');
    if (!lines.length && slipMode !== 'sent') slipMode = 'edit';

    if (slipMode === 'sent') {
      body.innerHTML = '<div class="sent"><p>' + esc(t('sent.p')) + '</p></div>';
      foot.innerHTML = '<button type="button" class="btn btn-forest" data-act="again">' + esc(t('sent.again')) + '</button>' +
        '<button type="button" class="btn btn-paper" data-act="keep">' + esc(t('sent.keep')) + '</button>';
      return;
    }
    if (slipMode === 'ticket') {
      var h = '<div class="ticket-top">' + (table ? stampHTML() : '') + '<p class="ticket-hint">' + esc(t('ticket.hint')) + '</p></div><ul class="ticket-lines" lang="es">';
      lines.forEach(function (l) {
        h += '<li><span class="ticket-q">' + l.qty + '</span><span class="ticket-n">' + esc(l.item.n.es) + '</span>' +
          '<span class="ticket-p">' + (l.variant.p == null ? 'por confirmar' : esc(money(l.variant.p * l.qty, 'es'))) + '</span>' +
          (l.variant.l ? '<span class="ticket-v">' + esc(l.variant.l.es) + '</span>' : '') + '</li>';
      });
      h += '</ul>';
      if (note.trim()) h += '<p class="ticket-note" lang="es">' + esc(note.trim()) + '</p>';
      h += '<div class="total"><span class="total-l">Total</span><span class="total-n">' + money(tt.sum, 'es') + '</span></div>';
      body.innerHTML = h;
      foot.innerHTML = '<button type="button" class="btn btn-paper" data-act="keep">' + esc(t('ticket.back')) + '</button>';
      body.scrollTop = 0;
      return;
    }
    if (!lines.length) {
      body.innerHTML = '<p class="slip-empty">' + esc(t('cart.empty')) + '</p>';
      foot.innerHTML = '';
      return;
    }
    var html = '<ul class="lines">' + lines.map(lineHTML).join('') + '</ul>' +
      '<button type="button" class="btn btn-paper more" data-act="addmore">' + ICON.plus + '<span>' + esc(t('cart.more')) + '</span></button>' +
      '<div class="total"><span class="total-l">' + esc(t('cart.total')) + '</span><span class="total-n">' + money(tt.sum) + '</span></div>';
    if (tt.pending) html += '<p class="slip-fine">' + esc(!table ? t('cart.pending.out', { n: tt.pending }) : tt.pending === 1 ? t('cart.pending.one') : t('cart.pending', { n: tt.pending })) + '</p>';
    html += '<p class="slip-fine">' + esc(t('fine.price')) + '</p>';
    var gfl = gfLines();
    if (gfl.yes.length) html += '<label class="tick"><input type="checkbox" id="gf-all"' + (glutenFree ? ' checked' : '') + '><span><strong>' + esc(t('gf.all')) + '</strong>' +
      esc(t('gf.p') + (glutenFree && gfl.no.length ? ' ' + t('gf.some', { n: gfl.no.map(function (l) { return L(l.item.n); }).join(lang === 'zh' ? '、' : ', ') }) : '')) + '</span></label>';
    if (!table) html += outHTML();
    html +=
      '<label class="note"><span>' + esc(t('cart.note')) + '</span>' +
      '<textarea id="note" maxlength="300" placeholder="' + esc(t('cart.note.ph')) + '">' + esc(note) + '</textarea></label>';
    var top = body.scrollTop;
    body.innerHTML = html;
    body.scrollTop = top;
    if (keepNote) { var n = $('#note'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    foot.innerHTML = '<a class="btn btn-forest" id="send" target="_blank" rel="noopener" href="' + esc(sendHref()) + '">' + esc(t('cart.send')) + '</a>' +
      '<div class="row' + (table ? '' : ' is-one') + '">' + (table ? '<button type="button" class="btn btn-paper" data-act="ticket">' + esc(t('cart.show')) + '</button>' : '') +
      '<button type="button" class="btn btn-paper" data-act="clear">' + esc(t('cart.clear')) + '</button></div>';
  }
  /* an order without a table: picked up or delivered */
  function outHTML() {
    var send = out.how === 'send';
    return '<fieldset class="togo"><legend>' + esc(t('out.how')) + '</legend><div class="combo-opts">' + ['pick', 'send'].map(function (k) {
      return '<label class="combo-opt"><input type="radio" name="togo" value="' + k + '"' + (out.how === k ? ' checked' : '') + '><span>' + esc(t('out.' + k)) + '</span></label>';
    }).join('') + '</div><div class="togo-row"><label><span>' + esc(t('out.name')) + '</span><input type="text" id="togo-name" data-out="name" maxlength="60" autocomplete="name" required value="' + esc(out.name) + '"></label>' +
      '<label><span>' + esc(t('out.time')) + '</span><input type="time" data-out="time" value="' + esc(out.time) + '"' + (out.time ? '' : ' class="is-empty"') + '></label></div>' +
      (send ? '<label><span>' + esc(t('out.addr')) + '</span><textarea id="togo-addr" data-out="addr" maxlength="200" required placeholder="' + esc(t('out.addr.ph')) + '">' + esc(out.addr) + '</textarea></label>' : '') +
      '<p class="slip-fine">' + (out.time ? '' : esc(t('out.time.ph') + (lang === 'zh' ? '' : ' '))) + esc(t(send ? 'out.p' : 'out.p.pick')) + '</p></fieldset>';
  }
  function togoMissing() {
    if (table) return null;
    return [$('#togo-name'), $('#togo-addr')].filter(function (f) { return f && !f.value.trim(); })[0] || null;
  }
  function sendHref() { return 'https://wa.me/' + ORDER_WHATSAPP + '?text=' + encodeURIComponent(orderText()); }
  function openSlip() {
    slipMode = 'edit';
    renderSlip();
    var d = $('#slip');
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function closeDialog(d) { if (d.close) d.close(); else d.removeAttribute('open'); }

  /* ---------- the printed carta ---------- */
  function renderPages() {
    var html = '';
    for (var p = 1; p <= PRINT_PAGES; p++) {
      html += '<li class="page" id="pagina-' + p + '"><figure>' +
        '<button type="button" data-page="' + p + '" aria-label="' + esc(t('print.zoom', { p: p })) + '">' +
        '<img src="assets/menu/print/p' + pad2(p) + '.webp" width="1500" height="2183" alt="' + esc(t('viewer.alt', { p: p })) + '" loading="lazy" decoding="async"></button>' +
        '<figcaption>' + esc(t('print.page', { p: p })) + '</figcaption></figure></li>';
    }
    $('#pages').innerHTML = html;
  }
  function setView(next, page) {
    view = next === 'print' ? 'print' : 'live';
    $('#view-live').hidden = view !== 'live';
    $('#view-print').hidden = view !== 'print';
    $$('.views button').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-view') === view)); });
    document.body.setAttribute('data-group', view === 'print' || query.trim() ? 'carta' : group);
    try { history.replaceState(null, '', view === 'print' ? '#impresa' : location.pathname + location.search); } catch (e) {}
    if (view === 'print' && page) {
      var el = document.getElementById('pagina-' + page);
      if (el) el.scrollIntoView({ block: 'start' });
    } else if (page !== false) {
      var y = $('.views').getBoundingClientRect().top + window.pageYOffset - 12;
      if (window.pageYOffset > y) window.scrollTo(0, y);
    }
  }
  function showPage(p) {
    viewerPage = Math.max(1, Math.min(PRINT_PAGES, p));
    var img = $('#viewer-img');
    img.src = 'assets/menu/print/p' + pad2(viewerPage) + '.webp';
    img.alt = t('viewer.alt', { p: viewerPage });
    $('#viewer-count').textContent = t('viewer.count', { p: viewerPage, n: PRINT_PAGES });
    $('#viewer-prev').disabled = viewerPage === 1;
    $('#viewer-next').disabled = viewerPage === PRINT_PAGES;
    var stage = $('#viewer-stage');
    stage.classList.remove('is-zoom');
    stage.scrollTop = 0; stage.scrollLeft = 0;
  }
  /* a dish photograph, enlarged */
  var zoomId = null;
  function openZoom(id) {
    var it = ITEMS[id];
    if (!it || !it.img) return;
    zoomId = id;
    $('#zoom-img').src = it.img;
    $('#zoom-name').textContent = L(it.n);
    $('#zoom-desc').textContent = it.d ? L(it.d) : '';
    $('#zoom-desc').hidden = !it.d;
    $('#zoom-note').hidden = !it.ai;
    var d = $('#zoom');
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function openViewer(p) {
    showPage(p);
    var d = $('#viewer');
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('button, a') : null;
    if (!el) return;

    if (el.hasAttribute('data-lang')) return applyLang(el.getAttribute('data-lang'), true);
    if (el.hasAttribute('data-view')) return setView(el.getAttribute('data-view'));

    if (el.hasAttribute('data-group')) {
      group = el.getAttribute('data-group');
      renderGroups();
      renderMenu(true);
      toTop();
      var again = $('#groups [data-group="' + group + '"]');
      if (again) { again.focus({ preventScroll: true }); $('#groups').scrollLeft = again.offsetLeft - 40; }
      return;
    }
    if (el.classList.contains('cat-print')) return setView('print', +el.getAttribute('data-page'));
    if (el.parentNode && el.parentNode.id === 'chips') {
      e.preventDefault();
      var sec = document.getElementById(el.getAttribute('href').slice(1));
      if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      return;
    }

    var act = el.getAttribute('data-act');
    if (act === 'more' || act === 'less') {
      var row = el.closest('[data-key]');
      if (!row) return;
      var key = row.getAttribute('data-key');
      setQty(key, (cart[key] || 0) + (act === 'more' ? 1 : -1));
      if (act === 'less' && !cart[key] && !$('#slip').open) { var plus = $('.qty-plus', row); if (plus) plus.focus(); }
      return;
    }
    if (act === 'remove') {
      var rm = el.closest('[data-key]');
      if (rm) setQty(rm.getAttribute('data-key'), 0);
      return;
    }
    if (act === 'addmore') return closeDialog($('#slip'));
    if (act === 'zoom') return openZoom(el.getAttribute('data-id'));
    if (el.id === 'zoom-close') return closeDialog($('#zoom'));
    if (el.id === 'cartbar') return openSlip();
    if (el.id === 'slip-close') return closeDialog($('#slip'));
    if (el.id === 'send') {
      var miss = togoMissing();
      if (miss) { e.preventDefault(); miss.setCustomValidity(t('out.need')); miss.reportValidity(); miss.focus(); return; }
      setTimeout(function () { slipMode = 'sent'; renderSlip(); }, 400);
      return;
    }
    if (act === 'ticket') { slipMode = 'ticket'; return renderSlip(); }
    if (act === 'keep') { slipMode = 'edit'; return renderSlip(); }
    if (act === 'clear' || act === 'again') {
      var keys = Object.keys(cart);
      cart = {}; note = ''; glutenFree = false; saveCart();
      keys.forEach(syncQty);
      renderBar(false);
      slipMode = 'edit';
      if (act === 'again') closeDialog($('#slip')); else renderSlip();
      return;
    }

    if (el.hasAttribute('data-page') && el.closest('.page')) return openViewer(+el.getAttribute('data-page'));
    if (el.id === 'viewer-prev') return showPage(viewerPage - 1);
    if (el.id === 'viewer-next') return showPage(viewerPage + 1);
    if (el.id === 'viewer-close') return closeDialog($('#viewer'));

    if (el.id === 'filter-open') {
      var fbox = $('#filters');
      fbox.hidden = !fbox.hidden;
      el.setAttribute('aria-expanded', String(!fbox.hidden));
      if (!fbox.hidden) toTop();
      return;
    }
    if (el.hasAttribute('data-filter')) {
      var fk = el.getAttribute('data-filter'), fv = el.getAttribute('data-val');
      if (fk === 'clear') filt = { veg: false, gf: false, mild: false, from: '' };
      else if (fk === 'from') filt.from = filt.from === fv ? '' : fv;
      else filt[fk] = !filt[fk];
      renderMenu(false);
      toTop();
      var same = $('#filters [data-filter="' + fk + '"]' + (fv ? '[data-val="' + fv + '"]' : '')) || $('#filters .pill');
      if (same) same.focus({ preventScroll: true });
      return;
    }

    if (el.id === 'search-open') {
      $('#finder-main').hidden = true; $('#finder-search').hidden = false;
      $('#q').focus();
      return;
    }
    if (el.id === 'search-close') {
      $('#finder-search').hidden = true; $('#finder-main').hidden = false;
      $('#q').value = '';
      if (query) { query = ''; renderMenu(false); }
      $('#search-open').focus();
      return;
    }
  });

  $('#q').addEventListener('input', function () {
    query = this.value;
    renderMenu(false);
    toTop();
  });
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#search-close').click(); });

  $('#slip').addEventListener('input', function (e) {
    if (e.target.id === 'note') {
      note = e.target.value.slice(0, 300);
      saveCart();
      var send = $('#send');
      if (send) send.href = sendHref();
    }
    var f = e.target.getAttribute('data-out');
    if (f) {
      e.target.setCustomValidity('');
      out[f] = e.target.value;
      saveCart();
      if ($('#send')) $('#send').href = sendHref();
    }
  });
  $('#slip').addEventListener('change', function (e) {
    if (e.target.id === 'gf-all') glutenFree = e.target.checked;
    else if (e.target.name === 'togo') out.how = e.target.value;
    else return;
    var back = e.target.id ? '#' + e.target.id : 'input[name="togo"]:checked';
    saveCart(); renderSlip();
    if ($(back)) $(back).focus({ preventScroll: true });
  });
  // a tap on the dark area beside the slip closes it
  $('#slip').addEventListener('click', function (e) { if (e.target === this) closeDialog(this); });
  $('#zoom').addEventListener('click', function (e) { if (e.target === this) closeDialog(this); });
  $('#viewer-stage').addEventListener('click', function (e) {
    if (e.target.id !== 'viewer-img') return;
    var r = e.target.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    var zoom = this.classList.toggle('is-zoom');
    if (zoom) {
      var img = e.target;
      this.scrollLeft = fx * img.offsetWidth - this.clientWidth / 2;
      this.scrollTop = fy * img.offsetHeight - this.clientHeight / 2;
    }
  });
  $('#viewer').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') showPage(viewerPage - 1);
    if (e.key === 'ArrowRight') showPage(viewerPage + 1);
  });
  // arrow keys move between the tabs
  $$('[role="tablist"]').forEach(function (list) {
    list.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var tabs = $$('[role="tab"]', list), i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
      e.preventDefault();
    });
  });

  /* ---------- start ---------- */
  loadCart();
  /* a link from another page may open one carta (menu.html#veg) or one part of it (menu.html#c-carta-postres) */
  function hashTarget() {
    var want = location.hash.slice(1), cat = CATS[want.replace(/^c-/, '')];
    if (cat) return { g: cat.g, chip: want };
    return MENU.groups.some(function (g) { return g.id === want; }) ? { g: want } : null;
  }
  function toHashChip(target) {
    if (!target || !target.chip) return;
    setTimeout(function () {
      var chip = $('#chips a[href="#' + target.chip + '"]');
      if (chip) chip.click();
    }, 60);
  }
  var first = hashTarget();
  if (first) group = first.g;
  /* ---------- the site's sections in the top bar ---------- */
  var navToggle = $('.nav-toggle'), siteNav = $('#nav');
  if (navToggle && siteNav) {
    var closeNav = function () { siteNav.classList.remove('is-open'); navToggle.setAttribute('aria-expanded', 'false'); };
    navToggle.addEventListener('click', function () {
      navToggle.setAttribute('aria-expanded', String(siteNav.classList.toggle('is-open')));
    });
    siteNav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.bar')) closeNav(); });
  }
  document.documentElement.classList.toggle('at-table', !!table); /* seated guests don't need "Reservar" */

  applyLang(pickLang(), false);
  renderMenu(true);
  if (LIVE) LIVE.on(function () {
    var sig = adopt();
    if (sig === menuSig) return;
    menuSig = sig;
    Object.keys(cart).forEach(function (k) { /* a plate that is no longer served leaves the order */
      var parts = k.split('|'), it = ITEMS[parts[0]];
      if (!it || it.out || !it.v[+parts[1]]) delete cart[k];
    });
    saveCart();
    renderMenu(false);
    renderBar(false);
    if ($('#slip').open && slipMode === 'edit') renderSlip();
  });
  if (location.hash === '#impresa') setView('print', false);
  else if (/^#pagina-\d+$/.test(location.hash)) setView('print', +location.hash.slice(8));
  else toHashChip(first);
  window.addEventListener('hashchange', function () {
    var target = hashTarget();
    if (!target) return;
    if (view !== 'live') setView('live');
    if (target.g !== group || query) { group = target.g; query = ''; $('#q').value = ''; renderGroups(); renderMenu(true); }
    if (target.chip) toHashChip(target); else toTop();
  });
})();
