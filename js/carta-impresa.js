/* Tin Jo — the printed carta, arranged by itself.
   Takes the dishes as they are now (menu-data.js plus what the kitchen changed in admin.html) and the
   plan in carta-impresa-data.js, measures every dish, decides how many pages each chapter needs, and
   puts the photographs of the house's best dishes next to their own words. carta-pdf.js turns the
   result into a PDF. admin.html uses this same page through window.TINJO_CARTA.
   That arrangement is the "Clásica" version. The others (carta-lujo.js, carta-fotos.js, carta-ninos.js) take
   the dishes of today from here (KIT, below) and draw their own pages; carta-versiones.js names them all.
   ?v=lujo|lujo-noche|fotos|clasica|ninos-tigre|ninos-amigos|ninos-colorear   ?lang=es|en|zh   ?embed=1 (without the toolbar) */
(function () {
  'use strict';

  var BASE = window.TINJO_MENU, LIVE = window.TINJO_LIVE, PLAN = window.TINJO_PRINT, I18N = window.TINJO_MENU_I18N || {}, MARKS0 = window.TINJO_MENU_MARKS || {};
  var HTML_LANG = { es: 'es-CR', en: 'en', zh: 'zh-Hans' };
  var OWN = {
    es: { welcome: '¡Bienvenidos al Tin Jo!', make: 'Crear PDF', again: 'Guardar otra vez', share: 'Compartir', open: 'Abrir', back: 'Tin Jo · la carta', title: 'Carta · Tin Jo', file: 'Carta', size: 'Calidad', version: 'Versión', kids: 'Para niños, una página', whole: 'La carta completa', one: '1 página, tamaño carta. Con los precios de hoy.', kfile: 'Menu_de_ninos', ktitle: 'Menú de niños · Tin Jo', print: 'Para imprimir', phone: 'Liviano, para WhatsApp',
      hint: '{n} páginas, {d} platos y bebidas, {f} fotos. Con los precios de hoy.', step: 'Creando el PDF: página {i} de {n}…', fonts: 'Preparando las letras…', done: 'Listo: {n} páginas, {m} MB.', done1: 'Listo: una página, {m} MB.', bad: 'No se pudo crear el PDF. Revise la conexión e intente de nuevo.', miss1: ' Faltó una foto: revise la conexión y créelo de nuevo.', miss: ' Faltaron {k} fotos: revise la conexión y créelo de nuevo.',
      stale: ' No se pudo consultar los cambios más recientes: revise la conexión y créelo de nuevo.', noprice: 'Donde no hay precio, consulte a su salonero.', wine: 'Vino sugerido', hot: 'Picante', veg: 'Vegetariano', egg: 'Huevo', fish: 'Salsa de pescado', cheese: 'Queso o yogurt', omit: 'Se puede pedir sin:', beer: 'Cerveza', 'new': 'Nuevo', chef: 'Recomendado', or: ' o ', nof: 'Página {p}' },
    en: { welcome: 'Welcome to Tin Jo!', make: 'Make the PDF', again: 'Save again', share: 'Share', open: 'Open', back: 'Tin Jo · the menu', title: 'Menu · Tin Jo', file: 'Menu', size: 'Quality', version: 'Version', kids: 'For children, one page', whole: 'The whole menu', one: '1 page, Letter size. With today’s prices.', kfile: 'Kids_menu', ktitle: 'Kids’ menu · Tin Jo', print: 'For printing', phone: 'Light, for WhatsApp',
      hint: '{n} pages, {d} dishes and drinks, {f} photos. With today’s prices.', step: 'Making the PDF: page {i} of {n}…', fonts: 'Preparing the lettering…', done: 'Done: {n} pages, {m} MB.', done1: 'Done: one page, {m} MB.', bad: 'The PDF could not be made. Check the connection and try again.', miss1: ' One photo is missing: check the connection and make it again.', miss: ' {k} photos were missing: check the connection and make it again.',
      stale: ' The latest changes could not be read: check the connection and make it again.', noprice: 'Where no price is shown, please ask your server.', wine: 'Suggested wine', hot: 'Spicy', veg: 'Vegetarian', egg: 'Egg', fish: 'Fish sauce', cheese: 'Cheese or yogurt', omit: 'Can be made without:', beer: 'Beer', 'new': 'New', chef: 'Recommended', or: ' or ' },
    zh: { welcome: '欢迎光临 Tin Jo！', make: '生成 PDF', again: '再次保存', share: '分享', open: '打开', back: 'Tin Jo · 菜单', title: '菜单 · Tin Jo', file: 'Menu', size: '质量', version: '版本', kids: '儿童菜单，一页', whole: '完整菜单', one: '1 页，Letter 纸。价格为今日价格。', kfile: 'Kids_menu', ktitle: '儿童菜单 · Tin Jo', print: '打印用', phone: '小文件，适合 WhatsApp',
      hint: '共 {n} 页，{d} 道菜品与饮料，{f} 张照片。价格为今日价格。', step: '正在生成 PDF：第 {i} 页，共 {n} 页…', fonts: '正在准备字体…', done: '完成：{n} 页，{m} MB。', done1: '完成：1 页，{m} MB。', bad: '无法生成 PDF，请检查网络后重试。', miss1: ' 有 1 张照片未载入，请检查网络后重新生成。', miss: ' 有 {k} 张照片未载入，请检查网络后重新生成。',
      stale: ' 未能读取最新更改，请检查网络后重新生成。', noprice: '未标价的饮品请向服务员询问。', wine: '推荐葡萄酒', hot: '辣', veg: '素食', egg: '鸡蛋', fish: '鱼露', cheese: '奶酪或酸奶', omit: '可以不加：', beer: '啤酒', 'new': '新品', chef: '推荐', or: ' / ' }
  };
  var G = 'https://fonts.gstatic.com/s/';
  var FACES = [ /* css: weight + family, as in carta-impresa.css; the same files are drawn on the page and put in the PDF */
    { css: '700TJ Display', url: G + 'josefinsans/v34/Qw3PZQNVED7rKGKxtqIqX5E-AVSJrOCfjY46_N_XXME.ttf', name: 'JosefinSans-Bold', must: true },
    { css: '400TJ Text', url: G + 'instrumentsans/v4/pximypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr-yp2JGEJOH9npSTF-Qf1.ttf', name: 'InstrumentSans-Regular', must: true },
    { css: '600TJ Text', url: G + 'instrumentsans/v4/pximypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr-yp2JGEJOH9npSQb_gf1.ttf', name: 'InstrumentSans-SemiBold', must: true }
  ];
  var CHINESE = { spare: true, fake: true, url: G + 'notosanssc/v41/k3kCo84MPvpLmixcA63oeAL7Iqp5IZJF9bmaG9_FnYw.ttf', name: 'NotoSansSC-Regular', flags: 4 };
  var ICON = {
    wine: '<path d="M7 3h10c.6 5-1.300 8.500-5 8.500S6.400 8 7 3zM12 11.500V20M8 20.500h8M7.200 6.500h9.600"/>',
    hot: '<path fill="currentColor" stroke="none" d="M15.800 6.400c3.700 1 4.600 5.200 2.300 8.900-2.700 4.300-8.200 6.300-14.900 5.300 4.300-1 6.600-3.300 7.700-6.900.9-3 1.500-7 4.900-7.300z"/><path d="M16 6.500c0-1.700.8-3 2.400-3.700"/>',
    veg: '<path fill="currentColor" stroke="none" d="M20.500 3.500C10 3.200 4 7.300 4 13.600c0 1.900.7 3.500 1.800 4.700C8 13.700 11 11 15 9.200c-3.500 2.600-6.200 5.700-7.700 10.400 1.100.5 2.300.8 3.700.8 6.300 0 9.500-6.400 9.500-16.900z"/>',
    egg: '<path fill="currentColor" stroke="none" d="M12 3c3.600 0 6.800 5.800 6.800 10.500S15.800 21 12 21s-6.800-2.800-6.800-7.500S8.400 3 12 3z"/>',
    fish: '<path fill="currentColor" stroke="none" d="M2.500 12c2.400-3.600 5.600-5.400 9-5.400 3 0 5.400 1.500 7 3.600l3-2.700v9l-3-2.700c-1.600 2.100-4 3.600-7 3.600-3.400 0-6.600-1.800-9-5.400z"/>',
    cheese: '<path fill="currentColor" stroke="none" d="M3 12.500 16 5c2.700.7 4.600 3.200 5 7.500zM3 14h18v5.500H3z"/>'
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = 'es', MENU, MARKS, CATS = {}, GRAPES = {}, IMG0 = {}, report = {}, WINELIST = '';
  BASE.items.forEach(function (i) { IMG0[i.id] = i.img || ''; });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(k) { return (I18N[lang] && I18N[lang][k]) || (I18N.es && I18N.es[k]) || k; }
  function own(k, v) { var s = OWN[lang][k]; if (v) Object.keys(v).forEach(function (x) { s = s.replace('{' + x + '}', v[x]); }); return s; }
  function L(o) { return o ? o[lang] || o.es || '' : ''; }
  function money(p) { return '<span class="crc">C</span>' + String(p).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? ' ' : ','); }
  function icon(k, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }

  function near(s) { return s.replace(/Tin Jo/g, 'Tin\u00a0Jo').replace(/(\d) (g|ml|cl|kg)\b/g, '$1\u00a0$2'); } /* 230 g and the name of the house stay in one piece */
  var DESIGNS = window.TINJO_DESIGNS || {}, VERSIONS = window.TINJO_VERSIONS || [], design = 'clasica', W = 832;
  function level(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  /* ---------- the dishes of today ---------- */
  function adopt() {
    var m = LIVE ? LIVE.mergeMenu(BASE, MARKS0) : { menu: BASE, marks: MARKS0 }, gone = {};
    if (LIVE) LIVE.data.dishes.forEach(function (r) { if (r.sold_out && !r.hidden) gone[r.id] = 1; }); /* sold out until further notice: not worth printing */
    MENU = { cats: m.menu.cats, items: m.menu.items.filter(function (i) { return !gone[i.id]; }) }; MARKS = m.marks;
    report = { out: m.menu.items.filter(function (i) { return gone[i.id]; }) };
    MENU.cats.forEach(function (c) { CATS[c.id] = c; });
    WINELIST = MENU.items.filter(function (i) { return /vinos|roses|espumantes/.test(i.c); }).map(function (i) { return level(i.n.es); }).join('|');
    MENU.items.forEach(function (i) { /* the Chinese name of a grape is the one the wine list uses */
      if (/vinos/.test(i.c) && i.n.zh) { var g = level(i.n.es.split(',')[0]); GRAPES[g] = GRAPES[g] || i.n.zh.split(/[,，]/)[0]; }
    });
  }
  /* which photograph a dish may print, and how much it deserves the place.
     The house already chose: the dishes pictured in its June 2026 carta. The kitchen can add or take away any (pf). */
  function shot(it) {
    if (!it.img || it.pf === 0) return null;
    var same = it.img === IMG0[it.id], house = same && PLAN.photos[it.id], theirs = !same && it.img;
    if (!house && !theirs && it.pf !== 1) return null;
    return { id: it.id, src: house ? PLAN.dir + it.id + '.jpg' : it.img, ar: house ? house[0] : 1, cy: house ? house[1] : .5, name: L(it.n),
      rank: (it.pf === 1 ? 4 : 0) + (it.badge === 'chef' ? 3 : 0) + (it.badge === 'new' ? 2 : 0) + (theirs ? 1 : 0) + (house ? 1 : 0) };
  }

  /* ---------- the words ---------- */
  function omitHTML(id) { return (PLAN.omit[id] || []).map(function (k) { return icon(k, 'is-omit'); }).join(''); }
  function wines(id) {
    return (PLAN.wines[id] || []).filter(function (w) { return w === 'beer' || WINELIST.indexOf(level(w)) > -1; }).map(function (w) { return w === 'beer' ? own('beer') : lang === 'zh' ? GRAPES[level(w)] || w : w; });
  }
  function listed(o) { return o.map(L).join(own('or')); }
  function itemHTML(it, noText) {
    var v = it.v, one = v.length === 1 && !v[0].l, prices = v.map(function (x) { return x.p; }), flat = !one && v.length > 2 && prices[0] != null && prices.every(function (p) { return p === prices[0]; });
    var m = ' ' + (MARKS[it.id] || '') + ' ', veg = CATS[it.c].g === 'veg', hot = +(/ hot([123]) /.exec(m) || [0, 0])[1], tags = '', i;
    for (i = 0; i < hot; i++) tags += icon('hot', 'is-hot');
    if (!veg && / veg /.test(m)) tags += icon('veg', 'is-veg');
    tags += omitHTML(it.id);
    var name = esc(near(L(it.n))), cutAt = name.lastIndexOf(' ');
    if (tags) name = name.slice(0, cutAt + 1) + '<span class="keep">' + name.slice(cutAt + 1) + ' ' + tags + '</span>'; /* the signs stay with the last word */
    tags = '';
    if (it.badge) tags += '<span class="tag is-' + it.badge + '">' + esc(own(it.badge)) + '</span>';
    (it.t || []).forEach(function (k) { tags += '<span class="tag">' + esc(t('tag.' + k)) + '</span>'; });
    var price = one || flat ? prices[0] : null;
    var h = '<div class="it"><div class="it-h"><p class="it-n">' + name + (tags ? ' ' + tags : '') + '</p>' + (price != null ? '<p class="it-p">' + money(price) + '</p>' : '') + '</div>';
    if (it.d && !noText) h += '<p class="it-d">' + esc(L(it.d)) + '</p>';
    var rice = LIVE ? LIVE.riceNote(it, CATS[it.c], MENU.items.filter(function (i) { return i.c === it.c; }), lang) : ''; if (rice) h += '<p class="it-d">' + esc(rice) + '</p>';
    if (it.combo) h += '<p class="it-d"><b>' + esc(L(it.combo.a.n)) + ':</b> ' + esc(listed(it.combo.a.o)) + '</p><p class="it-d"><b>' + esc(L(it.combo.b.n)) + ':</b> ' + esc(listed(it.combo.b.o)) + '</p>';
    else if (flat) h += '<p class="it-d">' + esc(v.map(function (x) { return L(x.l); }).join(' · ')) + '</p>';
    else if (!one) {
      var cut = v.map(function (x) { return L(x.l).split(' · '); }), pair = v.length > 2 && cut.every(function (c) { return c.length === 2; }), rows = [], seen = {};
      if (pair) { /* shrimp · small, shrimp · large: one line for each filling */
        cut.forEach(function (c, k) { if (!seen[c[0]]) rows.push(seen[c[0]] = { l: c[0], p: [] }); seen[c[0]].p.push('<span>' + esc(c[1].charAt(0).toUpperCase() + c[1].slice(1)) + '</span> ' + (prices[k] != null ? '<b>' + money(prices[k]) + '</b>' : '')); });
        rows.forEach(function (r) { h += '<p class="it-pair"><b>' + esc(r.l) + '</b>' + r.p.map(function (x) { return '<span class="cell">' + x + '</span>'; }).join('') + '</p>'; });
      } else v.forEach(function (x) { h += '<p class="it-r"><span>' + esc(L(x.l)) + '</span>' + (x.p != null ? '<b>' + money(x.p) + '</b>' : '') + '</p>'; });
    }
    (it.x || []).forEach(function (x) { h += '<p class="it-r"><span>' + esc(L(x.l)) + '</span>' + (x.p != null ? '<b>+' + money(x.p) + '</b>' : '') + '</p>'; });
    var w = wines(it.id);
    if (w.length) h += '<p class="it-w">' + icon('wine', 'is-wine') + '<span>' + esc(w.join(', ')) + '</span></p>';
    return h + '</div>';
  }
  /* half glass, glass, bottle: a table */
  function wineCols(items) {
    var c = []; items.forEach(function (i) { i.v.forEach(function (x) { var k = x.l ? x.l.es : ''; if (k && !c.some(function (z) { return z.es === k; })) c.push(x.l); }); });
    return c.length > 1 && c.length < 4 && items.length > 3 && items.every(function (i) { return i.v.every(function (x) { return x.l || i.v.length === 1; }); }) ? c : null;
  }
  function wineHTML(it, cols) {
    return '<div class="it is-row"><div class="w-n"><p class="it-n">' + esc(L(it.n)) + (it.badge ? ' <span class="tag is-' + it.badge + '">' + esc(own(it.badge)) + '</span>' : '') + '</p>' + (it.d ? '<p class="it-d">' + esc(L(it.d)) + '</p>' : '') + '</div>' + cols.map(function (c, k) {
      var x = it.v.filter(function (z) { return z.l ? z.l.es === c.es : k === cols.length - 1; })[0];
      return '<p class="w-p">' + (x && x.p != null ? money(x.p) : '') + '</p>';
    }).join('') + '</div>';
  }

  /* ---------- measuring and sharing out ---------- */
  function measure(list, width, fs) { /* how tall each piece is, at this width and letter size */
    var m = $('#measure'); m.style.width = width + 'px'; m.style.setProperty('--fs', fs + 'px');
    m.innerHTML = list.map(function (h) { return '<div>' + h + '</div>'; }).join('');
    var r = $$('#measure > div').map(function (d) { return d.getBoundingClientRect().height; });
    m.innerHTML = ''; return r;
  }
  function pour(P, cap) { /* fill columns in order; a category name never stays alone at the foot */
    var cols = [], cur = null;
    P.items.forEach(function (x) {
      var first = !cur || cur.cat !== x.cat, lead = first ? (x.start ? P.head[x.cat] : P.again[x.cat]) : 0;
      if (cur && cur.h + lead + x.h > cap) { cur = null; lead = x.start ? P.head[x.cat] : P.again[x.cat]; first = true; }
      if (!cur) cols.push(cur = { h: 0, list: [], cat: null });
      if (first) { cur.list.push(x.start ? 'h:' + x.cat : 'a:' + x.cat); cur.cat = x.cat; }
      cur.list.push(x); cur.h += lead + x.h;
    });
    return cols;
  }
  function even(P, cap, per) { /* as few pages as possible, and then all about as full */
    var need = Math.ceil(pour(P, cap).length / per) * per, lo = 0, hi = cap, k, mid;
    for (k = 0; k < 12; k++) { mid = (lo + hi) / 2; if (pour(P, mid).length <= need && mid >= P.tall) hi = mid; else lo = mid; }
    return pour(P, hi);
  }
  var LARGE = [18, 17.5, 17, 16.5, 16, 15.5], SMALL = LARGE.concat([15, 14.5]); /* letters never go under 11 points */

  function chapter(ch) {
    var multi = ch.cats.length > 1, all = [], cats = ch.cats.filter(function (c) { return MENU.items.some(function (i) { return i.c === c; }); });
    if (!cats.length) return [];
    var by = {}, cols = {}, plain = {}, html = {}, head = {}, again = {};
    cats.forEach(function (c) {
      var its = by[c] = MENU.items.filter(function (i) { return i.c === c; }), d = its[0].d && its[0].d.es;
      cols[c] = CATS[c].g === 'alcohol' ? wineCols(its) : null;
      plain[c] = its.length > 2 && !!d && its.every(function (i) { return i.d && i.d.es === d; }); /* the same description on every dish: said once */
      var intro = PLAN.intros[c] ? LIVE ? LIVE.riceIntro(L(PLAN.intros[c]), CATS[c], its) : L(PLAN.intros[c]) : plain[c] ? L(its[0].d) : '', name = '<p class="sub">' + esc(near(L(CATS[c].n))) + '</p>';
      var top = cols[c] ? '<div class="it is-row is-top"><div class="w-n">' + name + '</div>' + cols[c].map(function (x) { return '<p class="w-p"><span class="sub">' + esc(L(x)) + '</span></p>'; }).join('') + '</div>' : multi ? name : '';
      head[c] = top + (intro ? '<p class="intro">' + esc(intro) + '</p>' : ''); again[c] = cols[c] || multi ? top : '';
      its.forEach(function (i, k) { html[i.id] = cols[c] ? wineHTML(i, cols[c]) : itemHTML(i, plain[c]); all.push({ it: i, id: i.id, cat: c, start: k === 0 }); });
    });
    var told = cats.filter(function (c) { return PLAN.notes[c]; }).map(function (c) { return '<p class="aside">' + esc(L(PLAN.notes[c])) + '</p>'; }).join(''), end = all[all.length - 1].id;
    var shots = {}, any = 0; all.forEach(function (x) { var s = shot(x.it); if (s) { shots[x.id] = s; any++; } });
    var scenes = (ch.scenes || []).map(function (k) { return { scene: 1, src: PLAN.scenes[k].src, pos: PLAN.scenes[k].pos, note: L(PLAN.scenes[k].note), ar: 1 }; });
    var text = ch.kind === 'text' || (!any && !scenes.length), table = cats.some(function (c) { return cols[c]; }) && text, per = text && !table ? 2 : 1;
    var width = per === 2 ? S.wide2 : text ? S.wide : S.col, cap = S.body - S.pad;
    var SIZES = text ? SMALL : LARGE, trial = function (fs) {
      var keys = Object.keys(html), a = measure(cats.map(function (c) { return head[c]; }), width, fs), b = measure(cats.map(function (c) { return again[c]; }), width, fs), h = measure(keys.map(function (k) { return html[k]; }), width, fs), H = {}, P = { head: {}, again: {} };
      keys.forEach(function (k, i) { H[k] = h[i]; }); cats.forEach(function (c, i) { P.head[c] = a[i]; P.again[c] = b[i]; });
      P.items = all.map(function (x) { return { id: x.id, cat: x.cat, start: x.start, h: H[x.id] }; });
      P.tall = Math.max.apply(null, P.items.map(function (x) { return x.h + Math.max(P.head[x.cat], P.again[x.cat]); }));
      P.fs = fs; P.n = Math.ceil(pour(P, cap).length / per); return P;
    };
    /* as few pages as the smallest letters need, and then the largest letters that still fit in them */
    var least = trial(SIZES[SIZES.length - 1]).n, bare = html[end];
    var fits = function (room) { var best = null; SIZES.some(function (fs) { var x = trial(fs); if (x.n === least && Math.ceil(pour(x, room).length / per) === least && room >= x.tall) best = x; return best; }); return best; };
    var biggest = function () { return (text && scenes.length && fits(cap - 270)) || fits(cap); }; /* pages of only words keep room for their picture */
    if (told) html[end] = bare + told;
    var P = biggest();
    if (told && (!P || P.fs < 16)) { html[end] = bare; P = biggest(); } /* the story gives way to the dishes */
    var flow = even(P, cap, per), pages = [], i;
    var draw = function (col) { return col.list.map(function (x) { return typeof x === 'string' ? (x[0] === 'h' ? head : again)[x.slice(2)] : html[x.id]; }).join(''); };
    for (i = 0; i < flow.length; i += per) {
      var part = flow.slice(i, i + per), ids = []; part.forEach(function (c) { c.list.forEach(function (x) { if (x.id) ids.push(x.id); }); });
      var pics = ids.map(function (k) { return shots[k]; }).filter(Boolean);
      pages.push({ ch: ch, cats: cats, g: CATS[cats[0]].g, fs: P.fs, text: text, table: table, cols: part.map(draw), h: Math.max.apply(null, part.map(function (c) { return c.h; })) + S.pad, n: part.map(function (c) { return c.list.length; }), ids: ids, pics: pics, scenes: [] });
    }
    if (text) pages[pages.length - 1].scenes = scenes;
    else { /* scenes where photographs are few; a page without any borrows from its neighbour */
      scenes.forEach(function (s) { pages.slice().sort(function (a, b) { return a.pics.length + a.scenes.length * 1.5 - b.pics.length - b.scenes.length * 1.5; })[0].scenes.push(s); });
      pages.forEach(function (p) {
        if (p.pics.length + p.scenes.length) return;
        var rich = pages.slice().sort(function (a, b) { return b.pics.length - a.pics.length; })[0];
        if (rich.pics.length > 1) p.pics.push(rich.pics.pop());
      });
    }
    pages.forEach(function (p, k) { p.last = k === pages.length - 1; });
    return pages;
  }

  /* ---------- what the other versions need from here ---------- */
  var KIT = {
    get lang() { return lang; }, plan: PLAN, esc: esc, t: t, own: own, L: L, money: money, icon: icon, near: near, wines: wines, wineCols: wineCols, shot: shot, edition: edition,
    cats: function () { return MENU.cats; }, cat: function (id) { return CATS[id]; }, items: function (c) { return MENU.items.filter(function (i) { return i.c === c; }); }, item: function (id) { return MENU.items.filter(function (i) { return i.id === id; })[0]; },
    marks: function (it) { return MARKS[it.id] || ''; }, omit: function (id) { return PLAN.omit[id] || []; },
    size: function (cls, width, list) { /* how tall each piece is in this design */
      var m = $('#measure'), was = m.className; m.className = cls; m.style.cssText = 'width:' + width + 'px'; /* nothing left over from the design drawn before */ m.innerHTML = list.map(function (h) { return '<div>' + h + '</div>'; }).join('');
      var r = $$('#measure > div').map(function (d) { return d.getBoundingClientRect().height; }); m.innerHTML = ''; m.className = was; return r;
    }
  };

  /* ---------- drawing a page ---------- */
  var S = {}; // the sizes of the sheet, read from the style sheet once
  function sizes() {
    S = { body: 1008, pad: 40, col: 354, wide: 740, wide2: 352, gap: 10, all: 788 };
  }
  function title(ch) { return ch.title ? L(ch.title) : ch.cats.filter(function (c) { return CATS[c]; }).map(function (c) { return L(CATS[c].n); }).join(' · '); }
  function origin(p) {
    var seen = []; p.cats.forEach(function (c) { if (CATS[c].o) L(CATS[c].o).split(' · ').forEach(function (x) { if (seen.indexOf(x) < 0) seen.push(x); }); });
    return seen.slice(0, 5).join(' · ');
  }
  function fig(x, w, h, cls) { /* the frame is cut around the plate */
    var seen = x.ar / (w / h), pos = x.pos || (seen < 1 ? '50% ' + Math.round(Math.max(0, Math.min(1, (x.cy - seen / 2) / (1 - seen))) * 100) + '%' : '50% 50%');
    return '<figure class="' + (cls || '') + '" style="width:' + w + 'px;height:' + h + 'px"><img src="' + esc(x.src) + '" alt="" data-pos="' + pos + '">' + (x.note ? '<p class="note">' + esc(x.note) + '</p>' : '') + (x.name ? '<figcaption>' + esc(x.name) + '</figcaption>' : '') + '</figure>';
  }
  function row(list, w, h) { var k = list.length, each = (w - S.gap * (k - 1)) / k; return '<div class="shots" style="height:' + h + 'px">' + list.map(function (x) { return fig(x, each, h); }).join('') + '</div>'; }
  function best(list, k) { /* the k that deserve it most, in the order of the menu */
    return list.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return (b.x.rank || 0) - (a.x.rank || 0) || a.i - b.i; }).slice(0, k).sort(function (a, b) { return a.i - b.i; }).map(function (z) { return z.x; });
  }
  function panel(html, w, h, n, used, more) { /* spare height goes between the dishes, up to a point */
    var air = Math.max(0, Math.min(26, (h - used) / Math.max(1, n)));
    return '<div class="panel ' + (more || '') + '" style="width:' + w + 'px;height:' + h + 'px;--air:' + air.toFixed(1) + 'px">' + html + '</div>';
  }
  function body(p) {
    var H = S.body, half = (S.all - S.gap) / 2, o = origin(p), rib = function (x, y) { return o ? '<p class="ribbon" style="left:' + x + 'px;top:' + y + 'px">' + esc(o) + '</p>' : ''; };
    if (p.text) {
      var cols = p.cols.length > 1 || !p.table ? p.cols.map(function (c) { return '<div class="half">' + c + '</div>'; }).join('') : p.cols[0];
      var room = H - p.h - S.gap, scene = p.scenes[0], extra = p.pics.length ? best(p.pics, 3) : [], low = '';
      if (room >= 150 && (scene || extra.length)) {
        var bh = Math.min(room, extra.length ? 330 : 360), card = p.ch.card && L(PLAN.cards[p.ch.card]);
        low = extra.length && !card ? row(extra.concat(scene && extra.length < 3 ? [scene] : []), S.all, bh) : card ? '<div class="shots" style="height:' + bh + 'px">' + fig(scene, half * .8, bh) + '<div class="card" style="width:' + (S.all - S.gap - half * .8) + 'px;height:' + bh + 'px"><img class="card-seal" data-clear src="assets/img/tinjo-sello.png" alt=""><p>' + esc(card) + '</p></div></div>' : row([scene], S.all, bh);
        p.shown = low.indexOf('figcaption') > -1 ? extra.length : 0;
        return '<div class="body">' + panel(cols, S.all, H - bh - S.gap, Math.max.apply(null, p.n), p.h, p.table ? 'is-table' : 'is-two') + low + '</div>';
      }
      p.shown = 0;
      return '<div class="body">' + panel(cols, S.all, H, Math.max.apply(null, p.n), p.h, p.table ? 'is-table' : 'is-two') + '</div>';
    }
    var pics = best(p.pics, 4), sc = p.scenes;
    if (p.h <= H * .66 && pics.length + sc.length > 1) { /* few words: a tall picture beside them and a row below */
      var tall = sc[0] || pics.slice().sort(function (a, b) { return a.ar - b.ar; })[0], rest = sc.slice(1).concat(pics).filter(function (x) { return x !== tall; }).slice(0, p.h < H * .42 && pics.length > 3 ? 3 : 2);
      var th = Math.max(p.h + 24, Math.min(H * .6, p.h + 100)); if (rest.length === 1) th = Math.max(p.h, Math.min(th, H - 390)); var bh2 = H - th - S.gap;
      p.shown = rest.concat([tall]).filter(function (x) { return !x.scene; }).length;
      return '<div class="body"><div class="top">' + fig(tall, half, th) + panel(p.cols[0], half, th, p.n[0], p.h) + '</div>' + row(rest, S.all, bh2) + rib(half + S.gap / 2, th + S.gap / 2) + '</div>';
    }
    if (pics.length < 2) pics = pics.concat(sc); else if (pics.length < 3 && sc.length && p.h > H * .5) pics = [sc[0]].concat(pics);
    var k = pics.length, each = (H - S.gap * (k - 1)) / k;
    p.shown = pics.filter(function (x) { return !x.scene; }).length;
    var seam = k > 1 ? Math.round(each * Math.ceil(k / 2) + S.gap * (Math.ceil(k / 2) - .5)) : 34;
    return '<div class="body"><div class="top"><div class="stack" style="width:' + half + 'px">' + pics.map(function (x) { return fig(x, half, each); }).join('') + '</div>' + panel(p.cols[0], half, H, p.n[0], p.h) + '</div>' + rib(half / 2, seam) + '</div>';
  }
  function keys(p, h) { /* only the signs this page uses */
    var k = [];
    if (h.indexOf('is-wine') > -1) k.push(icon('wine') + esc(own('wine')));
    if (h.indexOf('is-hot') > -1) k.push(icon('hot', 'is-hot') + esc(own('hot')));
    if (h.indexOf('is-veg') > -1) k.push(icon('veg', 'is-veg') + esc(own('veg')));
    var om = ['egg', 'fish', 'cheese'].filter(function (x) { return p.ids.some(function (i) { return (PLAN.omit[i] || []).indexOf(x) > -1; }); });
    return '<p class="tax">' + esc(t('fine.price')) + '</p>' + (k.length ? '<p class="key">' + k.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>' : '') +
      (om.length ? '<p class="key"><span>' + esc(own('omit')) + '</span>' + om.map(function (x) { return '<span>' + icon(x, 'is-omit') + esc(own(x)) + '</span>'; }).join('') + '</p>' : '');
  }
  function edition() {
    var d = new Date((LIVE ? LIVE.today() : new Date().toISOString().slice(0, 10)) + 'T12:00:00Z').toLocaleDateString(lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en-US' : 'es-CR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    d = d.replace('septiembre', 'setiembre'); return d.charAt(0).toUpperCase() + d.slice(1);
  }
  function foot(k, mid) { return '<footer class="foot"><span>Tin Jo · ' + esc(t('foot.addr')) + '</span><span>' + esc(mid || '') + '</span><span class="foot-n">' + k + '</span></footer>'; }
  function sheetHTML(p, k) {
    var b = body(p), noPrice = MENU.items.some(function (i) { return p.ids.indexOf(i.id) > -1 && i.v.some(function (v) { return v.p == null; }) && !/sorbet/.test(i.id); });
    return '<section class="sheet" data-g="' + esc(p.g) + '" style="--fs:' + p.fs + 'px"><header class="band"><i class="sweep"></i><img class="seal" data-clear src="assets/img/tinjo-sello.png" alt="">' +
      '<h2>' + title(p.ch).split(' ').map(function (w) { return '<span class="keep">' + esc(w) + '</span>'; }).join(' ') + '</h2><div class="keys">' + keys(p, b) + '</div></header>' + b + foot(k, noPrice ? own('noprice') : '') + '</section>';
  }
  function coverHTML(toc) {
    return '<section class="sheet cover"><figure style="width:832px;height:' + (toc.length > 24 ? 560 : 610) + 'px"><img src="' + esc(PLAN.cover) + '" alt="" data-pos="50% 50%"></figure>' +
      '<div class="cover-b"><div class="band"><i class="sweep"></i><img class="seal" data-clear src="assets/img/tinjo-sello.png" alt=""><h1>' + esc(near(own('welcome'))) + '</h1></div>' +
      '<p class="lede">' + esc(t('lede.free')) + ' ' + esc(t('fine.allergy')) + '</p><div class="toc">' +
      [toc.slice(0, Math.ceil(toc.length / 2)), toc.slice(Math.ceil(toc.length / 2))].map(function (c) { return '<ol>' + c.map(function (x) { return '<li data-goto="' + x.p + '"><span>' + esc(x.n) + '</span><b>' + x.p + '</b></li>'; }).join('') + '</ol>'; }).join('') + '</div></div>' +
      foot('', t('fine.price')).replace('Tin Jo · ' + esc(t('foot.addr')), esc(edition())) + '</section>';
  }
  function settle() { /* what depends on the finished drawing: long titles step down, pictures keep their place */
    $$('.band').forEach(function (b) {
      var h = $('h1,h2', b), k = $('.keys', b), fs = parseFloat(getComputedStyle(h).fontSize), two = h.tagName === 'H1';
      while (fs > 24 && (h.scrollWidth > h.clientWidth + 1 || h.getBoundingClientRect().height > (two ? 130 : 96))) { fs -= 2; h.style.fontSize = fs + 'px'; }
      if (k) h.classList.toggle('is-tall', false);
    });
    $$('img[data-pos]').forEach(function (i) { i.style.objectPosition = i.getAttribute('data-pos'); });
  }
  function scale(z) { document.documentElement.style.setProperty('--z', z || Math.min(1, (document.documentElement.clientWidth - 16) / W).toFixed(3)); }
  function render() {
    var root = document.documentElement, D = DESIGNS[design]; root.lang = HTML_LANG[lang]; document.title = own(kids() ? 'ktitle' : 'title'); W = D ? D.w : 832; sizes(); scale(1);
    var sc = D ? D.zhCss : 'Noto+Sans+SC:wght@400;700';
    if (lang === 'zh' && !$('link[data-sc="' + sc + '"]')) { var l = document.createElement('link'); l.setAttribute('data-sc', sc); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + sc + '&display=swap'; document.head.appendChild(l); }
    if (D) {
      var made = D.draw(KIT); $('#hojas').innerHTML = made.html; $$('img[data-pos]').forEach(function (i) { i.style.objectPosition = i.getAttribute('data-pos'); });
      report.pages = $$('.sheet').length; report.photos = made.photos || 0; report.ids = made.ids || null; return drawn();
    }
    var seen = {}, list = PLAN.chapters.slice(), pages = [], toc = [];
    list.forEach(function (c) { c.cats.forEach(function (x) { seen[x] = 1; }); });
    MENU.cats.forEach(function (c) { if (!seen[c.id]) list.push({ cats: [c.id] }); }); /* a category the plan does not know yet */
    list.forEach(function (c) { var p = chapter(c); if (p.length) { toc.push({ n: title(c), p: pages.length + 2 }); pages = pages.concat(p); } });
    $('#hojas').innerHTML = coverHTML(toc) + pages.map(function (p, i) { return sheetHTML(p, i + 2); }).join('');
    settle();
    report.ids = null; report.pages = pages.length + 1; report.photos = pages.reduce(function (a, p) { return a + p.shown; }, 0);
    drawn();
  }
  function drawn() {
    report.version = design; report.dishes = MENU.items.length;
    report.starred = MENU.items.filter(shot).length;
    report.unpriced = MENU.items.filter(function (i) { return i.v.every(function (v) { return v.p == null; }) && !(i.x || []).length; });
    report.untold = lang === 'es' ? [] : MENU.items.filter(function (i) { return LIVE && LIVE.data.dishes.some(function (r) { return r.id === i.id && r.data && r.data.n && !r.data.n[lang]; }); });
    scale(); words();
    document.dispatchEvent(new CustomEvent('tinjo:carta', { detail: report }));
  }
  function words() {
    if (!$('.tools')) return;
    $('#make').textContent = own('make'); $('#back').textContent = own('back'); $('#q-l').textContent = own('size');
    $('#q').options[0].textContent = own('print'); $('#q').options[1].textContent = own('phone');
    if (!busy && !last) $('#hint').textContent = kids() ? own('one') : own('hint', { n: report.pages, d: report.dishes, f: report.photos });
    var d = $('#d'); $('#d-l').textContent = own('version');
    d.innerHTML = [['menu', 'whole'], ['ninos', 'kids']].map(function (g) { return '<optgroup label="' + esc(own(g[1])) + '">' + VERSIONS.filter(function (v) { return v.kind === g[0]; }).map(function (v) { return '<option value="' + v.id + '"' + (v.id === design ? ' selected' : '') + '>' + esc(L(v.n)) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
  }

  function kids() { return VERSIONS.some(function (v) { return v.id === design && v.kind === 'ninos'; }); }
  function letters() { /* the letters of this version must be here before anything is measured */
    var D = DESIGNS[design], f = D ? D.fonts : ['700 20px "TJ Display"', '400 16px "TJ Text"', '600 16px "TJ Text"'];
    return Promise.all(f.map(function (x) { return document.fonts.load(x, 'Añ₡').catch(function () {}); }));
  }

  document.addEventListener('error', function (e) { /* a photo of the preview that the connection dropped: two more tries */
    var i = e.target, k = i && i.tagName === 'IMG' ? +i.getAttribute('data-try') || 0 : 2;
    if (k > 1) return;
    i.setAttribute('data-try', k + 1); setTimeout(function () { var s = i.getAttribute('src'); i.removeAttribute('src'); i.setAttribute('src', s); }, k ? 1500 : 400);
  }, true);

  function settled() { /* the letters on the page have arrived; document.fonts.ready may never come in a tab that is not in view */
    return new Promise(function (ok) {
      var end = Date.now() + 9000;
      (function look() { void document.body.offsetHeight; if (document.fonts.status === 'loaded' || Date.now() > end) ok(); else setTimeout(look, 60); })();
    });
  }

  /* ---------- the PDF ---------- */
  var busy = false, last = null;
  function make(o) { /* { quality: 'print' | 'phone', onStep(i, n) } -> { blob, name, pages, missing } */
    o = o || {};
    if (busy) return Promise.reject(new Error('busy'));
    busy = true;
    var lost = {}, sheets, at = [window.pageXOffset, window.pageYOffset];
    return ready.then(function () { if (LIVE && LIVE.refresh) return LIVE.refresh(); }).then(letters).then(function () {
      adopt(); render(); return settled();
    }).then(function () { if (lang === 'zh') { render(); return settled(); } }).then(function () {
      var D = DESIGNS[design], faces = D ? D.faces : FACES; scale(1); sheets = $$('.sheet');
      return window.TINJO_PDF.make(sheets, { faces: lang === 'zh' ? faces.concat(D ? D.zh : CHINESE) : faces, dpi: o.quality === 'phone' ? 130 : 250, quality: o.quality === 'phone' ? .74 : .86, title: own(kids() ? 'ktitle' : 'title'), lang: HTML_LANG[lang], onStep: o.onStep, onMiss: function (s) { lost[s] = 1; } });
    }).then(function (b) {
      busy = false; scale(); window.scrollTo(at[0], at[1]);
      return { blob: b, name: own(kids() ? 'kfile' : 'file') + '_Tin_Jo_' + (LIVE ? LIVE.today() : '') + (design === 'clasica' ? '' : '_' + design.replace(/^ninos-/, '')) + '_' + lang + '.pdf', pages: sheets.length, missing: Object.keys(lost).length };
    }, function (e) { busy = false; scale(); if (window.console) console.error(e); throw e; });
  }
  function save(r) {
    var a = document.createElement('a'), u = URL.createObjectURL(r.blob);
    a.href = u; a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60e3);
  }
  function shareable(r) { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([r.blob], r.name, { type: 'application/pdf' })] })); } catch (e) { return false; } }
  function share(r) { return navigator.share({ files: [new File([r.blob], r.name, { type: 'application/pdf' })], title: own('title') }).catch(function () {}); }
  function say(r, l) { /* in the language of who reads it, which may not be the language of the PDF */
    var was = lang, s; if (OWN[l]) lang = l;
    s = own(r.pages === 1 ? 'done1' : 'done', { n: r.pages, m: (r.blob.size / 1048576).toFixed(1).replace('.', lang === 'es' ? ',' : '.') }) + (r.missing ? own(r.missing === 1 ? 'miss1' : 'miss', { k: r.missing }) : '') + (LIVE && LIVE.stale ? own('stale') : '');
    lang = was; return s;
  }

  /* ---------- start ---------- */
  var q = new URLSearchParams(location.search), kept = null;
  try { kept = localStorage.getItem('tinjo-lang'); } catch (e) {}
  lang = OWN[q.get('lang')] ? q.get('lang') : OWN[kept] ? kept : 'es';
  if (q.get('embed')) document.documentElement.classList.add('is-embed');
  if (DESIGNS[q.get('v')]) design = q.get('v');
  adopt();
  var ready = letters()
    .then(function () { return LIVE && LIVE.refresh ? LIVE.refresh() : null; }).then(function () { adopt(); render(); });
  function setLang(l) { if (!OWN[l]) return Promise.resolve(); lang = l; last = null; return ready.then(function () { render(); return settled(); }).then(function () { if (lang === 'zh') render(); }); }
  function setVersion(v) { /* one of carta-versiones.js */
    if (v !== 'clasica' && !DESIGNS[v]) return Promise.resolve();
    design = v; last = null; return ready.then(letters).then(function () { render(); window.scrollTo(0, 0); return settled(); }).then(function () { if (lang === 'zh') render(); });
  }
  window.TINJO_CARTA = { ready: ready, make: make, save: save, share: share, shareable: shareable, say: say, setLang: setLang, setVersion: setVersion, shot: function (it) { return !!shot(it); }, report: function () { return report; }, reload: function () { return ready.then(function () { return LIVE.refresh(); }).then(function () { adopt(); render(); }); } };

  window.addEventListener('resize', function () { if (!busy) scale(); });
  $('#d').addEventListener('change', function () { if (!busy) { $('#more').hidden = true; setVersion(this.value); } });
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.hasAttribute('data-lang')) { if (!busy) { $('#more').hidden = true; setLang(b.getAttribute('data-lang')); } return; }
    if (b.id === 'again') return save(last);
    if (b.id === 'share') return void share(last);
    if (b.id === 'make') {
      b.disabled = true; $('#more').hidden = true; last = null; $('#hint').textContent = own('fonts');
      make({ quality: $('#q').value, onStep: function (i, n) { $('#hint').textContent = own('step', { i: Math.min(i + 1, n), n: n }); } }).then(function (r) {
        last = r; save(r); $('#hint').textContent = say(r); $('#more').hidden = false; $('#again').textContent = own('again'); $('#share').textContent = own('share'); $('#share').hidden = !shareable(r);
      }, function () { $('#hint').textContent = own('bad'); }).then(function () { b.disabled = false; });
    }
  });
  if (LIVE) LIVE.on(function () { if (!busy) ready.then(letters).then(function () { if (!busy) { adopt(); render(); } }); });
})();
