/* Tin Jo — the "Con fotos" menu: every page is the front of the house on Calle 11. Pink roof with the section's name,
   blue eave, yellow wall, each dish in a wooden window with its photo, and the mural's waves at the foot.
   The vegetarian pages are painted bamboo green, and the bar is the same house at night.
   carta-impresa.js gives it the dishes of today (K); the wording is in carta-textos.js, the drawings in carta-dibujos.js. */
(function () {
  'use strict';
  var ALL = window.TINJO_DESIGNS = window.TINJO_DESIGNS || {}, ART = window.TINJO_ART, FINE = window.TINJO_FINE, G = 'https://fonts.gstatic.com/s/', IS = G + 'instrumentsans/v4/pximypc9vsFDm051Uf6KVwgkfoSxQ0GsQv8ToedPibnr-yp2JGEJOH9np';
  var FACES = [
    { css: '800FT Title', url: G + 'bricolagegrotesque/v10/3y9U6as8bTXq_nANBjzKo3IeZx8z6up5BeSl5jBNz_19PpZJMnuECpwUxJBOm_OJWiaaD30YfKfjZZoLvZvlyM0.ttf', name: 'BricolageGrotesque-ExtraBold', must: true },
    { css: '400TJ Text', url: IS + 'STF-Qf1.ttf', name: 'InstrumentSans-Regular', must: true },
    { css: '600TJ Text', url: IS + 'SQb_gf1.ttf', name: 'InstrumentSans-SemiBold', must: true }
  ];
  var CHINESE = { spare: true, fake: true, url: G + 'notosanssc/v41/k3kCo84MPvpLmixcA63oeAL7Iqp5IZJF9bmaG9_FnYw.ttf', name: 'NotoSansSC-Regular', flags: 4 };
  var SAY = {
    es: { cover: 'Viaje culinario a Asia', sub: 'La carta de Tin Jo, con fotos', open: '¿Qué se le antoja hoy?', openp: 'Toque un nombre para ir a su página.', again: 'continuación', price: 'Precios en colones, con el 13% de impuestos y el 10% de servicio incluidos. Fotos ilustrativas.', gf: 'SG', gfl: 'Sin gluten a pedido', wine: 'Vino sugerido', without: 'Puede pedirse sin ', and: ' ni ', egg: 'huevo', fish: 'salsa de pescado', cheese: 'queso ni yogurt', ask: 'Consulte el precio a su salonero.', parts: { carta: 'La cocina', veg: 'Vegetariano', bar: 'El bar' }, read: 'Cómo leer la carta', from: 'La bandera dice de qué cocina viene cada plato.', land: { jp: 'Japón', cn: 'China', th: 'Tailandia', 'in': 'India', kr: 'Corea', vn: 'Vietnam', ph: 'Filipinas', id: 'Indonesia', cr: 'Costa Rica' }, tell: 'Si tiene alguna alergia o restricción, cuénteselo a su salonero antes de pedir.', back: ['Calle 11, avenidas 6 y 8, San José, Costa Rica', 'Teléfono 2221-7605', 'reservaciones@tinjo.com · tinjo.com'], thanks: 'Gracias por su visita', years: 'Desde 1972', kids: 'Elija una proteína', kids2: 'y un acompañamiento', veg: 'Siempre con vegetales' },
    en: { cover: 'A culinary journey to Asia', sub: 'The Tin Jo menu, with photos', open: 'What are you in the mood for?', openp: 'Tap a name to go to its page.', again: 'continued', price: 'Prices in colones, including 13% tax and 10% service. Photos are illustrative.', gf: 'GF', gfl: 'Gluten-free on request', wine: 'Suggested wine', without: 'Can be ordered without ', and: ' or ', egg: 'egg', fish: 'fish sauce', cheese: 'cheese or yogurt', ask: 'Please ask your server for the price.', parts: { carta: 'The kitchen', veg: 'Vegetarian', bar: 'The bar' }, read: 'How to read the menu', from: 'The flag tells which cuisine each dish comes from.', land: { jp: 'Japan', cn: 'China', th: 'Thailand', 'in': 'India', kr: 'Korea', vn: 'Vietnam', ph: 'Philippines', id: 'Indonesia', cr: 'Costa Rica' }, tell: 'If you have an allergy or a dietary restriction, please tell your server before ordering.', back: ['Calle 11, avenidas 6 y 8, San José, Costa Rica', 'Phone +506 2221-7605', 'reservaciones@tinjo.com · tinjo.com'], thanks: 'Thank you for your visit', years: 'Since 1972', kids: 'Pick a protein', kids2: 'and a side', veg: 'Always with vegetables' },
    zh: { cover: '亚洲美食之旅', sub: 'Tin Jo 图片菜单', open: '今天想吃点什么？', openp: '点按名称即可跳转到对应页面。', again: '续', price: '价格以科朗计，已含 13% 税和 10% 服务费。图片仅供参考。', gf: '无麸', gfl: '可做无麸质', wine: '推荐葡萄酒', without: '可以不加', and: '、', egg: '鸡蛋', fish: '鱼露', cheese: '奶酪或酸奶', ask: '价格请向服务员询问。', parts: { carta: '厨房', veg: '素食', bar: '吧台' }, read: '如何看菜单', from: '旗帜表示菜品所属的菜系。', land: { jp: '日本', cn: '中国', th: '泰国', 'in': '印度', kr: '韩国', vn: '越南', ph: '菲律宾', id: '印度尼西亚', cr: '哥斯达黎加' }, tell: '如有过敏或忌口，请在点餐前告知服务员。', back: ['哥斯达黎加圣何塞 Calle 11，Avenida 6 与 8 之间', '电话 +506 2221-7605', 'reservaciones@tinjo.com · tinjo.com'], thanks: '感谢您的光临', years: '始于 1972 年', kids: '任选一种蛋白质', kids2: '和一种主食', veg: '均配蔬菜' }
  };
  var C = 'carta-', V = 'veg-', B = 'bebidas-', PARTS = [ /* the order of the sections; a list inside the list shares one row of boards; any new section goes at the end of its part */
    { id: 'carta', g: ['carta'], cats: [C + 'sopas', C + 'ensaladas', C + 'entradas', C + 'sushi-nori-maki', C + 'curry-de-tailandia', C + 'curry-de-india', C + 'a-la-parrilla', C + 'a-fuego-lento-y-al-vapor', C + 'pad-krapao', C + 'arroz-tostado', C + 'salteados', C + 'agridulces', C + 'pastas-y-chop-suey', C + 'arroces', C + 'acompanamientos', C + 'ninos', C + 'postres'] },
    { id: 'veg', g: ['veg'], cats: [V + 'sopas-y-ensaladas-vegetarianas', V + 'entradas-vegetarianas', V + 'platos-fuertes-vegetarianos', V + 'fideos-y-arroces-vegetarianos'] },
    { id: 'bar', g: ['alcohol', 'bebidas'], cats: [B + 'cocteles-premium-con-inspiracion-asiatica', B + 'cocteles', B + 'vinos-blancos', [B + 'roses', B + 'espumantes'], B + 'vinos-rojos', [B + 'cervezas', B + 'sake', B + 'soju'], B + 'licores-digestivos', B + 'infusiones-frias-y-tes-frios-tin-jo', B + 'burbujas-tin-jo-sodas-saborizadas', [B + 'gaseosas', B + 'agua-embotellada'], B + 'tes', B + 'cafes'] }
  ];
  var SCENE = {}; SCENE[B + 'vinos-blancos'] = 'vino-blanco'; SCENE[B + 'vinos-rojos'] = 'vino-tinto';
  var CROP = { 'p09-teriyaki-de-lomito-230-g': .66, 'p14-arroz-tin-jo': .64, 'p15-chapche-coreano': .6, 'p09-salmon-thai-al-coco': .65, 'p13-a-la-naranja': .67, 'p13-pollo-frito-coreano': .65, 'p11-pad-krapao-de-camaron': .6, 'p15-pad-thai': .58 }; /* the middle of the plate in the photos where it is not in the usual place (0 top, 1 bottom) */
  function aim(id, w, h, liquid) { /* which part of the square photo a window of this size shows */
    var seen = h / w, mid = CROP[id] || (liquid ? .46 : .535); return seen < 1 ? '50% ' + Math.round(Math.max(0, Math.min(1, (mid - seen / 2) / (1 - seen))) * 100) + '%' : '50% 50%';
  }
  var W = 832, H = 1209, COL = 249, COL2 = 512, COL4 = 183, GAP = 14, WALL = 775, TOP = 164, FOOT = 90, CAP = H - TOP - FOOT - 10, PLANK = 60, cls = 'ft';

  function build(K) {
    var L = K.L, esc = K.esc, S = SAY[K.lang], Y = window.TINJO_WORDS(K), at = Y.at, photos = 0, zh = K.lang === 'zh';
    function colon(p) { return p == null ? '' : '₡' + Y.price(p); }
    function shows(it) { return it.img && it.pf !== 0; }
    function drink(it) { return K.cat(it.c).g !== 'carta' && K.cat(it.c).g !== 'veg'; }

    /* ---------- one dish ---------- */
    function named(it) {
      var n = esc(K.near(Y.word(it, 'n'))), m = Y.marks(it), veg = K.cat(it.c).g === 'veg', s = '', i, cut = n.lastIndexOf(' ');
      if (m.veg && !veg) s += K.icon('veg', 'is-veg');
      for (i = 0; i < m.hot; i++) s += K.icon('hot', 'is-hot');
      if (m.gf) s += '<span class="ft-gf">' + esc(S.gf) + '</span>';
      return s ? n.slice(0, cut + 1) + '<span class="keep">' + n.slice(cut + 1) + s + '</span>' : n;
    }
    function words(it, said) { /* the ivory board under the window */
      var o = Y.options(it), w = K.wines(it.id), om = K.omit(it.id), d = said ? '' : Y.word(it, 'd'), h = '<p class="ft-n">' + named(it) + '</p>', tags = '';
      if (it.badge) tags += '<span class="ft-tag">' + esc(K.own(it.badge)) + '</span>';
      (it.t || []).forEach(function (k) { tags += '<span class="ft-tag">' + esc(K.t('tag.' + k)) + '</span>'; });
      if (tags) h += '<p class="ft-tags">' + tags + '</p>';
      if (d) h += '<p class="ft-d">' + esc(K.near(d)) + '</p>';
      if (Y.rice(it)) h += '<p class="ft-d is-soft">' + esc(Y.rice(it)) + '</p>';
      if (it.combo) h += '<p class="ft-d">' + esc(Y.either(it.combo.a.o)) + '</p><p class="ft-d">' + esc(Y.either(it.combo.b.o)) + '</p>';
      else if (o.same) h += '<p class="ft-d is-soft">' + o.names.map(esc).join(' · ') + '</p>';
      else if (o.pair && o.rows.every(function (r) { return r.p.length === o.rows[0].p.length && r.p.every(function (x, k) { return x[0] === o.rows[0].p[k][0]; }); })) h += '<div class="ft-v is-pair"><p><span></span>' + o.rows[0].p.map(function (x) { return '<i>' + esc(x[0]) + '</i>'; }).join('') + '</p>' + o.rows.map(function (r) { return '<p><span>' + esc(r.l) + '</span>' + r.p.map(function (x) { return '<b>' + colon(x[1]) + '</b>'; }).join('') + '</p>'; }).join('') + '</div>';
      else if (o.rows.length) h += '<div class="ft-v">' + o.rows.map(function (r) { return '<p><span>' + esc(r.l) + '</span>' + r.p.map(function (x) { return '<b>' + (x[0] ? '<i>' + esc(x[0]) + '</i> ' : '') + colon(x[1]) + '</b>'; }).join('') + '</p>'; }).join('') + '</div>';
      (it.x || []).forEach(function (x) { h += '<div class="ft-v"><p><span>' + esc(L(x.l)) + '</span><b>+' + colon(x.p) + '</b></p></div>'; });
      if (om.length) h += '<p class="ft-d is-soft">' + esc(S.without + om.map(function (k) { return S[k]; }).join(S.and)) + '</p>';
      if (w.length) h += '<p class="ft-w">' + K.icon('wine', 'is-wine') + '<span>' + w.map(esc).join(', ') + '</span></p>';
      return h;
    }
    function frame(it, w, h) { /* the window: photo, price and flag */
      var o = Y.options(it), m = Y.marks(it), pic, src = w > COL ? it.img && it.img.replace('/menu/dish/', '/menu/dish-l/') : it.img;
      if (shows(it)) { photos++; pic = '<img src="' + esc(src) + '" alt="" data-pos="' + aim(it.id, w - 14, h - 7, drink(it)) + '" style="width:' + (w - 14) + 'px;height:' + (h - 7) + 'px">'; }
      else pic = '<div class="ft-none" style="width:' + (w - 14) + 'px;height:' + (h - 7) + 'px">' + ART.svg(120, 84, ART.at(60, 74, 1.15, ART.lotus())) + '</div>';
      return '<div class="ft-win" style="width:' + w + 'px;height:' + h + 'px">' + pic + (m.from ? '<span class="ft-flag">' + ART.flag(m.from) + '</span>' : '') + (o.price != null ? '<span class="ft-price">' + (o.unit ? '<i>' + esc(o.unit) + '</i> ' : '') + colon(o.price) + '</span>' : '') + '</div>';
    }
    function sill(w) { return '<div class="ft-sill" style="width:' + (w + 10) + 'px"></div>'; }
    function card(it, said, h, tx, w) { return '<div class="ft-card" style="width:' + w + 'px">' + frame(it, w, h - tx - 9) + sill(w) + '<div class="ft-txt" style="height:' + tx + 'px">' + words(it, said) + '</div></div>'; }
    function wide(it, said, h) { return '<div class="ft-card is-wide" style="width:' + COL2 + 'px;height:' + h + 'px"><div>' + frame(it, COL, h - 9) + sill(COL) + '</div><div class="ft-txt" style="width:' + (COL + GAP) + 'px;height:' + h + 'px">' + words(it, said) + '</div></div>'; }
    function kids(it) { /* the plate for children has its own sign, with the tiger of the mural */
      var c = it.combo, box = function (t, o) { return '<div><p class="ft-n">' + esc(t) + '</p>' + o.map(function (x) { var w = L(x); return '<p class="ft-d">' + esc(w.charAt(0).toUpperCase() + w.slice(1)) + '</p>'; }).join('') + '</div>'; };
      return { lo: 196, hi: 216, html: function (h) { return '<div class="ft-kids" style="height:' + h + 'px">' + ART.svg(166, 166, ART.at(83, 83, .415, ART.tiger())) + '<div class="ft-kids-t"><h3>' + esc(Y.word(it, 'n')) + '<span class="ft-price">' + colon(Y.options(it).price) + '</span></h3><div>' + box(S.kids, c.a.o) + box(S.kids2, c.b.o) + '</div><p class="ft-veg">' + K.icon('veg', 'is-leaf') + esc(c.note ? L(c.note) : S.veg) + '</p></div></div>'; } };
    }

    /* ---------- a section as rows of windows; a row is never left with a hole ---------- */
    function windows(id) {
      var its = K.items(id), n = its.length, d0 = its[0].d && its[0].d.es, said = n > 2 && !!d0 && its.every(function (i) { return i.d && i.d.es === d0 && !Y.own(i); }), rows = [], bar = drink(its[0]), side = its.filter(function (x) { return !x.d; }).length * 2 > n;
      var tall = {}, at4 = Infinity, low = bar ? 140 : side ? 132 : 146, high = bar ? 300 : side ? 200 : 236, broad = K.size(cls, COL + GAP, its.map(function (x) { return '<div class="ft-card is-wide"><div class="ft-txt" style="width:' + (COL + GAP) + 'px">' + words(x, said) + '</div></div>'; }));
      function measure(w) { return tall[w] || (tall[w] = K.size(cls, w, its.map(function (x) { return '<div class="ft-txt">' + words(x, said) + '</div>'; })).map(Math.ceil)); }
      if (bar || side) at4 = Math.max.apply(null, measure(COL4));
      function few(list, w) { var tx = Math.max.apply(null, list.map(function (k) { return measure(w)[k]; })); rows.push({ lo: low + tx + 9, hi: high + tx + 9, html: function (h) { return list.map(function (k) { return card(its[k], said, h, own(k, w, tx), w); }).join(''); } }); }
      function own(k, w, tx) { var t = measure(w)[k]; return tx - t < 40 ? tx : t + 10; } /* few words beside many: the window grows instead of leaving the board empty */
      function pair(a, b, flip) { /* one of the two takes two columns: many words go beside its photo, few go under it */
        var T = measure(COL), star = function (k) { return its[k].pf === 1 || its[k].badge ? 60 : 0; }, first = star(a) + T[a] === star(b) + T[b] ? !flip : star(a) + T[a] > star(b) + T[b], big = first ? a : b, small = first ? b : a, beside = bar || broad[big] > 172, tx = beside ? T[small] : Math.max(T[small], measure(COL2)[big]), least = beside ? Math.ceil(broad[big]) : 0;
        rows.push({ lo: Math.max(low + tx + 9, least), hi: Math.max(high + tx + 9, least), html: function (h) { var A = beside ? wide(its[big], said, h) : card(its[big], said, h, tx, COL2), Z = card(its[small], said, h, beside ? tx : own(small, COL, tx), COL); return first ? A + Z : Z + A; } });
      }
      if (n === 1 && its[0].combo) return [kids(its[0])];
      if (n === 1) { var t1 = Math.ceil(broad[0]); return [{ lo: Math.max(200, t1), hi: Math.max(260, t1), html: function (h) { return wide(its[0], said, h); } }]; }
      var plan = [], left = n; /* how many go in each row */
      if (at4 < 100 && n % 3) { while (left % 4 && left >= 3) { plan.push(3); left -= 3; } while (left >= 4) { plan.unshift(4); left -= 4; } if (left) plan = null; } else plan = null;
      if (!plan) { plan = []; for (left = n; left % 3; left -= 2) plan.push(2); if (plan.length > 1) plan.pop(); while (left >= 3) { plan.push(3); left -= 3; } if (n % 3 === 1) plan.push(2); }
      var i = 0; plan.forEach(function (k, r) { if (k === 2) pair(i, i + 1, r % 2); else few([0, 1, 2, 3].slice(0, k).map(function (x) { return x + i; }), k === 4 ? COL4 : COL); i += k; });
      return rows;
    }
    /* ---------- a section of only words: a board with its prices ---------- */
    function lines(id) {
      var its = K.items(id), bare = its.length > 3 && its.every(function (i) { return i.v.length === 1 && i.v[0].p == null && !i.d; }), cols = K.wineCols(its);
      if (bare) return ['<div class="ft-l"><p class="ft-run">' + its.map(function (i) { return '<span class="keep">' + esc(L(i.n)) + (i.t || []).map(function (k) { return ' <i>(' + esc(K.t('tag.' + k).toLowerCase()) + ')</i>'; }).join('') + '</span>'; }).join('<em> · </em>') + '</p><p class="ft-d is-soft">' + esc(S.ask) + '</p></div>'];
      return (cols ? ['<div class="ft-l is-row is-top"><div></div>' + cols.map(function (c) { return '<p>' + esc(L(c).replace('1/2', zh ? '半' : '½')) + '</p>'; }).join('') + '</div>'] : []).concat(its.map(function (i) {
        var o = Y.options(i), name = '<div><p class="ft-n">' + esc(K.near(Y.word(i, 'n'))) + (i.badge ? '<span class="ft-tag">' + esc(K.own(i.badge)) + '</span>' : '') + '</p>' + (i.d ? '<p class="ft-d">' + esc(K.near(Y.word(i, 'd'))) + '</p>' : '') + '</div>';
        return '<div class="ft-l is-row">' + name + (cols ? cols.map(function (c, k) { var x = i.v.filter(function (z) { return z.l ? z.l.es === c.es : k === cols.length - 1; })[0]; return '<p>' + (x ? colon(x.p) : '') + '</p>'; }).join('') : '<p class="is-one">' + (o.unit ? '<i>' + esc(o.unit) + '</i>' : '') + colon(o.price) + '</p>') + '</div>';
      }));
    }
    function board(w, h, html) { return '<div class="ft-board" style="width:' + w + 'px;height:' + h + 'px"><div style="height:' + (h - 14) + 'px">' + html + '</div></div>'; }
    function tallOf(w, list) { return Math.ceil(K.size(cls, w, list.map(function (h) { return '<div class="ft-board" style="width:' + w + 'px"><div>' + h + '</div></div>'; }))[0]); }
    function boards(ids) {
      if (ids.length > 1) { /* several small sections side by side; a long list of names takes two columns and the rest share the third */
        var bare = ids.filter(function (id) { return K.items(id).length > 3 && lines(id).length === 1; }), rest = ids.filter(function (id) { return bare.indexOf(id) < 0; });
        var cols = bare.length === 1 && rest.length ? [{ w: COL2, ids: bare }, { w: COL, ids: rest }] : ids.map(function (id) { return { w: Math.floor((WALL - GAP * (ids.length - 1)) / ids.length), ids: [id] }; });
        cols.forEach(function (c) { c.html = c.ids.map(function (id) { return '<div class="ft-part"><p class="ft-mini">' + esc(L(K.cat(id).n)) + '</p>' + lines(id).join('') + '</div>'; }).join(''); });
        var h = Math.max.apply(null, cols.map(function (c) { return tallOf(c.w, [c.html]); }));
        return [{ lo: h, hi: h + 16, html: function (x) { return cols.map(function (c) { return board(c.w, x, c.html); }).join(''); } }];
      }
      var id = ids[0], all = lines(id), pic = SCENE[id] && K.plan.scenes[SCENE[id]], bw = pic ? COL2 : WALL, rows = [], part = [];
      function close() { if (!part.length) return; var body = part.join(''), h1 = tallOf(bw, [body]); part = []; rows.push({ lo: h1, hi: h1 + 26, html: function (x) { return board(bw, x, body) + (pic ? '<div class="ft-card" style="width:' + COL + 'px"><div class="ft-win" style="width:' + COL + 'px;height:' + (x - 9) + 'px"><img src="' + esc(pic.src) + '" alt="" data-pos="' + pic.pos + '" style="width:' + (COL - 14) + 'px;height:' + (x - 16) + 'px"></div>' + sill(COL) + '</div>' : ''); } }); }
      all.forEach(function (l) { part.push(l); if (tallOf(bw, [part.join('')]) > 560) close(); }); close();
      return rows;
    }

    /* ---------- sharing out the rows ---------- */
    function section(ids) {
      var photo = ids.length === 1 && (K.items(ids[0]).filter(shows).length * 2 >= K.items(ids[0]).length || (K.items(ids[0]).length === 1 && K.items(ids[0])[0].combo)), id = ids[0], name = ids.map(function (x) { return L(K.cat(x).n); }).join(' · '), rows = photo ? windows(id) : boards(ids);
      var say = ids.length > 1 ? '' : Y.intro(id), note = K.plan.notes[id] ? FINE.notes[id] ? FINE.notes[id][at] : L(K.plan.notes[id]) : '';
      if (note) { var nh = Math.ceil(K.size(cls, WALL, ['<div class="ft-note"><p>' + esc(note) + '</p></div>'])[0]); rows.push({ lo: nh, hi: nh, note: true, html: function () { return '<div class="ft-note" style="height:' + nh + 'px"><p>' + esc(note) + '</p></div>'; } }); }
      return { ids: ids, name: name, say: say, rows: rows };
    }
    function flow(secs) { /* the cheapest set of breaks: full pages, and no section left with one row on its own */
      var all = [], n, best = [], to = [], i, j;
      secs.forEach(function (s) { s.rows.forEach(function (r, k) { all.push({ s: s, k: k, n: s.rows.length, r: r }); }); });
      n = all.length; best[n] = 0;
      for (i = n - 1; i >= 0; i--) {
        var need = -GAP, give = 0; best[i] = Infinity;
        for (j = i; j < n; j++) {
          var x = all[j], next = all[j + 1], bad = 10, free, left;
          need += x.r.lo + GAP + (x.k === 0 && j > i ? PLANK : 0); give += x.r.hi - x.r.lo; free = CAP - need;
          if (free < 0 && j > i) break;
          left = Math.max(0, free - give) / CAP; bad += left * left * (next ? 90 : 20) + Math.pow(Math.max(0, free) / CAP, 2) * 12;
          if (next && next.k) { bad += 2; if (x.k === 0) bad += 5; if (next.k === next.n - 1) bad += next.r.note ? 60 : 4; }
          if (bad + best[j + 1] < best[i]) { best[i] = bad + best[j + 1]; to[i] = j + 1; }
        }
      }
      var pages = []; for (i = 0; i < n; i = to[i]) pages.push(all.slice(i, to[i]));
      return pages;
    }

    /* ---------- a page ---------- */
    function sheet(more, html, attr) { return '<section class="sheet ' + cls + ' ' + more + '"' + (attr || '') + '>' + html + '</section>'; }
    function facade(part, title, say, again, mur, seed) {
      var night = part === 'bar', size = title.length * (zh ? 2 : 1), step = size > 32 ? 'is-s' : size > (say ? 15 : 24) ? 'is-m' : 'is-l';
      return '<div class="ft-roof">' + ART.svg(W, 112, ART.roof(W, 112, night ? ['#A92F55', '#972748', '#BB4768'] : null)) + '</div><div class="ft-eave">' + ART.svg(W, 24, ART.eave(W, 24, night)) + '</div><div class="ft-shade"></div><div class="ft-lights">' + ART.svg(W, 20, ART.lights(W, 1, 6, night)) + '</div>' +
        '<div class="ft-mural" style="height:' + mur + 'px;top:' + (H - mur) + 'px">' + ART.svg(W, mur, ART.mural(W, mur, { night: night, seed: seed })) + '</div>' +
        '<div class="ft-top"><h2 class="' + step + '">' + esc(K.near(title)) + (again ? '<span>' + esc(S.again) + '</span>' : '') + '</h2>' + (say ? '<p>' + esc(say) + '</p>' : '') + '</div>';
    }
    function foot(html, k) {
      var key = '', add = function (i, s) { key += '<span class="ft-key">' + i + esc(s) + '</span>'; };
      if (html.indexOf('is-hot') > -1) add(K.icon('hot', 'is-hot'), K.own('hot'));
      if (html.indexOf('is-veg') > -1) add(K.icon('veg', 'is-veg'), K.own('veg'));
      if (html.indexOf('ft-gf') > -1) add('<span class="ft-gf">' + esc(S.gf) + '</span>', S.gfl);
      if (html.indexOf('is-wine') > -1) add(K.icon('wine', 'is-wine'), S.wine);
      return '<footer class="ft-foot"><p>' + (key ? key + '<br>' : '') + esc(S.price) + '</p><b>' + k + '</b></footer>';
    }
    var pages = [], toc = [], known = {};
    PARTS.forEach(function (p) { p.cats.forEach(function (c) { [].concat(c).forEach(function (x) { known[x] = 1; }); }); });
    PARTS.forEach(function (p) {
      var cats = p.cats.concat(K.cats().filter(function (c) { return !known[c.id] && p.g.indexOf(c.g) > -1; }).map(function (c) { return c.id; })), secs = [];
      cats.forEach(function (c) { var ids = [].concat(c).filter(function (x) { return K.cat(x) && K.items(x).length; }); if (ids.length) secs.push(section(ids)); });
      if (!secs.length) return;
      var t = { id: p.id, n: S.parts[p.id], list: [] }; toc.push(t);
      flow(secs).forEach(function (rows) {
        var k = pages.length + 3, first = rows[0], lo = -GAP, give = 0; rows.forEach(function (x, i) { lo += x.r.lo + GAP + (x.k === 0 && i ? PLANK : 0); give += x.r.hi - x.r.lo; });
        var free = Math.max(0, CAP - lo), f = give ? Math.min(1, free / give) : 0, rest = free - give * f, air = Math.min(16, rest / (rows.length + 1)), y = 0;
        var html = rows.map(function (x, i) {
          var h = Math.floor(x.r.lo + (x.r.hi - x.r.lo) * f), plank = x.k === 0 && i ? '<div class="ft-plank"><h3>' + esc(K.near(x.s.name)) + '</h3>' + (x.s.say ? '<p>' + esc(x.s.say) + '</p>' : '') + '</div>' : '';
          y += h + (plank ? PLANK : 0) + (i ? GAP + air : 0); if (x.k === 0) x.s.ids.forEach(function (id) { t.list.push({ n: L(K.cat(id).n), p: k }); });
          return '<div style="padding-top:' + (i ? GAP + air : 0).toFixed(1) + 'px">' + plank + '<div class="ft-row" style="height:' + h + 'px">' + x.r.html(h) + '</div></div>';
        }).join(''), mur = Math.max(FOOT, Math.min(330, H - TOP - Math.ceil(y) - 14));
        pages.push(sheet('is-' + p.id, facade(p.id, first.s.name, first.k ? '' : first.s.say, first.k > 0, mur, k) + '<div class="ft-body">' + html + '</div>' + foot(html, k)));
      });
    });
    return { html: front(K, S, esc, toc, sheet, facade) + pages.join('') + back(K, S, esc, sheet), photos: photos };
  }

  /* ---------- cover, contents and back ---------- */
  function pick(K, ids, n) { /* the first of these that are still on the menu and have a photo */
    var ok = function (it) { return it && it.img && it.pf !== 0; }, out = ids.map(K.item).filter(ok);
    K.cats().forEach(function (c) { if (c.g === 'carta') K.items(c.id).forEach(function (it) { if (ok(it) && out.indexOf(it) < 0) out.push(it); }); });
    return out.slice(0, n);
  }
  function pane(it, x, y, w, h) { return '<div class="ft-pane" style="left:' + x + 'px;top:' + y + 'px"><div class="ft-win" style="width:' + w + 'px;height:' + h + 'px"><img src="' + it.img + '" alt="" data-pos="' + aim(it.id, w - 14, h - 7) + '" style="width:' + (w - 14) + 'px;height:' + (h - 7) + 'px"></div><div class="ft-sill" style="width:' + (w + 10) + 'px"></div></div>'; }
  function front(K, S, esc, toc, sheet, facade) {
    var four = pick(K, ['p07-curry-de-camaron-y-pina', 'p02-t-ramen', 'p15-pad-thai', 'p06-californiano', 'p04-dumplings-al-vapor-o-fritos', 'p11-mongolian-beef-tin-jo'], 4), A = ART, big = '', i;
    big = '<rect width="832" height="1209" fill="#BFE8F6"/>' + A.at(640, 372, 1, A.sun(118, ['#FFE08A', '#FFD04A'])) + A.at(128, 330, 1.05, A.cloud()) + A.at(742, 214, .8, A.cloud()) + A.at(420, 398, .7, A.cloud('#E9F7FC')) +
      '<path d="M96 430H736L832 590H0Z" fill="#C8405F"/>';
    for (i = -4; i <= 60; i++) { var bx = i * 14.6, tx = 96 + (bx / 832) * 640; if (bx > 0 && bx < 832) big += '<line x1="' + tx.toFixed(1) + '" y1="430" x2="' + bx.toFixed(1) + '" y2="590" stroke="' + (i % 2 ? '#B73453' : '#D65874') + '" stroke-width="' + (i % 2 ? 2.4 : 1.6) + '"/>'; }
    big += A.line('M96 430H736', '#A92C4A', 7) + A.line('M60 490H470M470 494H772', '#B73453', 1.6) + A.at(0, 590, 1, A.eave(832, 32)) + '<rect y="622" width="832" height="587" fill="#F5B729"/><rect y="622" width="832" height="12" fill="#DD9F1D"/>' + A.lights(832, 634, 6) +
      A.at(20, 1130, 1.1, A.bamboo(400, 5)) + A.at(816, 1130, 1.05, A.bamboo(420, 12)) + A.at(338, 742, 1, A.door(156, 330)) + A.at(0, 1022, 1, A.mural(832, 187, { seed: 9, bare: true }));
    var cover = sheet('ft-cover', '<div class="ft-sky">' + A.svg(832, 1209, big) + '</div><img class="ft-seal" data-clear src="assets/img/tinjo-sello.png" alt=""><div class="ft-hello"><h1>' + esc(K.near(S.cover)) + '</h1><p>' + esc(K.near(S.sub)) + '</p></div>' +
      '<p class="ft-sign">' + esc(S.years) + '</p>' + [[62, 690, 236, 150], [62, 868, 236, 150], [534, 690, 236, 150], [534, 868, 236, 150]].map(function (q, k) { return four[k] ? pane(four[k], q[0], q[1], q[2], q[3]) : ''; }).join('') + '<p class="ft-ed">' + esc(K.edition()) + '</p>');
    var heads = [pick(K, ['p11-mongolian-beef-tin-jo', 'p08-murg-masala-curry-de-pollo'], 1)[0]].concat(['veg', 'alcohol'].map(function (g) { var got = null; K.cats().forEach(function (c) { if (!got && c.g === g) got = K.items(c.id).filter(function (i2) { return i2.img && i2.pf !== 0; })[0] || null; }); return got; })), COLW = 249;
    var keys = [K.icon('hot', 'is-hot') + esc(K.own('hot')), K.icon('veg', 'is-veg') + esc(K.own('veg')), '<span class="ft-gf">' + esc(S.gf) + '</span>' + esc(S.gfl), K.icon('wine', 'is-wine') + esc(S.wine)], from = {}, Y = window.TINJO_WORDS(K);
    K.cats().forEach(function (c) { K.items(c.id).forEach(function (it) { var o = Y.marks(it).from; if (o) from[o] = 1; }); });
    var read = '<div class="ft-board ft-read"><div><p class="ft-mini">' + esc(S.read) + '</p>' + keys.map(function (x) { return '<p class="ft-k">' + x + '</p>'; }).join('') + '<p class="ft-d">' + esc(S.from) + '</p><div class="ft-lands">' + ['cn', 'jp', 'kr', 'th', 'vn', 'id', 'ph', 'in', 'cr'].filter(function (o) { return from[o]; }).map(function (o) { return '<p class="ft-k">' + ART.flag(o) + esc(S.land[o]) + '</p>'; }).join('') + '</div></div></div>';
    var index = sheet('is-carta ft-index', facade('carta', S.open, S.openp, false, 176, 21) + '<div class="ft-body"><div class="ft-row">' + toc.map(function (t, k) {
      return '<div class="ft-card" style="width:' + COLW + 'px">' + (heads[k] ? '<div class="ft-win" style="width:249px;height:190px"><img src="' + heads[k].img + '" alt="" data-pos="' + aim(heads[k].id, 235, 183, k === 2) + '" style="width:235px;height:183px"></div><div class="ft-sill" style="width:259px"></div>' : '') + '<div class="ft-txt ft-toc"><h3>' + esc(t.n) + '</h3><ol>' + t.list.map(function (x) { return '<li data-goto="' + x.p + '"><span>' + esc(K.near(x.n)) + '</span><b>' + x.p + '</b></li>'; }).join('') + '</ol></div>' + (t.id === 'veg' ? read : '') + '</div>';
    }).join('') + '</div><div class="ft-note ft-tell"><p>' + esc(S.tell) + '</p></div></div>');
    return cover + index;
  }
  function back(K, S, esc, sheet) {
    var A = ART, sc = K.plan.scenes.fachada;
    return sheet('is-carta ft-back', '<img class="ft-photo" src="' + esc(sc.src) + '" alt="" data-pos="50% 60%"><div class="ft-eave" style="top:556px">' + A.svg(832, 24, A.eave(832, 24)) + '</div><div class="ft-shade" style="top:580px"></div><div class="ft-lights" style="top:590px">' + A.svg(832, 20, A.lights(832, 1, 6)) + '</div><div class="ft-mural" style="top:969px;height:240px">' + A.svg(832, 240, A.mural(832, 240, { seed: 33 })) + '</div>' +
      '<div class="ft-bye"><img data-clear src="assets/img/tinjo-sello.png" alt=""><h2>' + esc(S.thanks) + '</h2>' + S.back.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div>');
  }

  ALL.fotos = { w: W, h: H, faces: FACES, zh: CHINESE, zhCss: 'Noto+Sans+SC:wght@400;800', fonts: ['800 40px "FT Title"', '400 16px "TJ Text"', '600 16px "TJ Text"'], draw: build };
})();
