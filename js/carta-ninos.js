/* Tin Jo — the children's menus: one Letter page each, in three designs.
   "El tigre": the page is the tiger of the mural with its mouth wide open, and the menu is inside.
   "Los amigos": a lunch box full of food with a face, and a panda leaning over the edge.
   "Para colorear": the house on Calle 11 in black lines; the menu is on its door and a new maze leads there every day.
   The plate, the desserts, the drinks and the prices are those of today (K, from carta-impresa.js);
   the characters are in carta-amigos.js. */
(function () {
  'use strict';
  var ALL = window.TINJO_DESIGNS = window.TINJO_DESIGNS || {}, G = 'https://fonts.gstatic.com/s/', BAL = G + 'baloo2/v23/wXK0E3kTposypRydzVT08TS3JnAmtd';
  var TEXT = [{ css: '600KD Text', url: BAL + 'jEyqpv.ttf', name: 'Baloo2-SemiBold', must: true }, { css: '800KD Text', url: BAL + 'iayqpv.ttf', name: 'Baloo2-ExtraBold', must: true }];
  var ZH = [{ css: '400KD Zh', url: G + 'zcoolkuaile/v22/tssqApdaRQokwFjFJjvM6h2Wpg.ttf', name: 'ZCOOLKuaiLe', flags: 4 }, { spare: true, fake: true, url: G + 'notosanssc/v41/k3kCo84MPvpLmixcA63oeAL7Iqp5IZJF9bmaG9_FnYw.ttf', name: 'NotoSansSC-Regular', flags: 4 }];
  var W = 816, H = 1056;
  var SAY = {
    es: { one: 'Elija uno', two: 'y uno más', sweet: 'Algo dulce', fresh: 'Algo fresco', fizz: function (n) { return 'Burbujas de ' + n.charAt(0).toLowerCase() + n.slice(1); }, ask: 'Pregunte a su salonero por el plato de niños de hoy.', price: 'Precios en colones, con el 13% de impuestos y el 10% de servicio incluidos.', allergy: 'Si tiene alguna alergia, avísenos antes de pedir.', key: 'Respuestas: ',
      tiger: { a: 'El tigre de', b: '', c: '¡tiene hambre!', king: 'En su frente dice «rey» en chino.', feed: 'Dele de comer', game: 'Cuatro amigos comparten los fideos del tigre. Siga cada fideo y escriba su letra.' },
      box: { title: 'Arme su lonchera', sub: 'En Japón se llama bento y va llena de sorpresas.', name: 'Esta lonchera es de', one: 'Primero, uno de estos', two: 'Luego, uno de estos', hunt: 'Hay 8 dumplings escondidos en la página. ¿Los encuentra?', thanks: 'Así dan las gracias los amigos', hi: '¡Pura vida!' },
      house: { title: 'Menú de niños', sub: 'para colorear', name: 'Me llamo', maze: 'Lleve el dumpling hasta la puerta.', count: '¿Cuántos faroles hay?', count2: '¿Y flores de loto?' },
      land: { cn: 'China', jp: 'Japón', kr: 'Corea', th: 'Tailandia', vn: 'Vietnam', 'in': 'India' } },
    en: { one: 'Pick one', two: 'and one more', sweet: 'Something sweet', fresh: 'Something cool', fizz: function (n) { return n + ' bubbles'; }, ask: 'Ask your server about today’s kids’ plate.', price: 'Prices in colones, including 13% tax and 10% service.', allergy: 'If you have an allergy, please tell us before ordering.', key: 'Answers: ',
      tiger: { a: '', b: '’s tiger', c: 'is hungry!', king: 'Its forehead says “king” in Chinese.', feed: 'Feed it', game: 'Four friends share the tiger’s noodles. Follow each noodle and write its letter.' },
      box: { title: 'Pack your lunch box', sub: 'In Japan it is called a bento, and it is full of surprises.', name: 'This lunch box belongs to', one: 'First, one of these', two: 'Then, one of these', hunt: '8 dumplings are hiding on this page. Can you find them?', thanks: 'How the friends say thank you', hi: '¡Pura vida!' },
      house: { title: 'Kids’ menu', sub: 'to colour in', name: 'My name is', maze: 'Take the dumpling to the door.', count: 'How many lanterns?', count2: 'And lotus flowers?' },
      land: { cn: 'China', jp: 'Japan', kr: 'Korea', th: 'Thailand', vn: 'Vietnam', 'in': 'India' } },
    zh: { one: '选一种', two: '再选一种', sweet: '甜甜的', fresh: '清凉的', fizz: function (n) { return n + '气泡水'; }, ask: '今日儿童餐请询问服务员。', price: '价格以科朗计，已含 13% 税和 10% 服务费。', allergy: '如有过敏，请在点餐前告诉我们。', key: '答案：',
      tiger: { a: '', b: '的小老虎', c: '肚子饿啦！', king: '额头上写着“王”字。', feed: '快来喂它', game: '四个小伙伴分吃老虎的面条。沿着每根面条找一找，写上字母。' },
      box: { title: '装满你的便当盒', sub: '日本人叫它“bento”，里面装满惊喜。', name: '这个便当盒属于', one: '先选一种', two: '再选一种', hunt: '这一页藏着 8 个饺子，你能都找到吗？', thanks: '小伙伴们这样说“谢谢”', hi: '¡Pura vida!' },
      house: { title: '儿童菜单', sub: '来涂颜色吧', name: '我叫', maze: '带小饺子走到门口。', count: '有几个灯笼？', count2: '有几朵莲花？' },
      land: { cn: '中国', jp: '日本', kr: '韩国', th: '泰国', vn: '越南', 'in': '印度' } }
  };

  /* ---------- what there is for them today ---------- */
  var SWEET = { c: ['carta-postres'], known: [['p16-tin-jo-sorbets-y-helados', 'icecream'], ['p16-flan-de-coco', 'flan'], ['p16-tempura-de-banano', 'banana'], ['p16-lotus-de-manzana', 'apple'], ['p16-lichis-sobre-hielo', 'lychee'], ['p16-tarta-cremosa-de-maracuya', 'passion'], ['p16-khao-neao-con-helado-de-coco', 'icecream']], other: 'icecream' };
  var FIZZ = 'bebidas-burbujas-tin-jo-sodas-saborizadas', FRESH = { c: ['bebidas-infusiones-frias-y-tes-frios-tin-jo', FIZZ], known: [['p27-limonada-con-hierbabuena', 'lemonade'], ['p27-naranja', 'orange'], ['p27-maracuya', 'sunny'], ['p27-arandano', 'berry'], ['p27-tamarindo-y-hierbabuena', 'orange'], ['p27-jengibre-y-hierbabuena', 'lemonade']], other: 'sunny' };
  var NOT = /licor|liqueur|\bron\b|\brum\b|vino|wine|sake|cerveza|beer|酒|caf[eé]|coffee|espresso|咖啡|\bt[eé]\b|\btea\b|jazm[ií]n|jasmine|matcha|茶|almendra|almond|杏仁|mara[nñ][oó]n|cashew|腰果|man[ií]\b|peanut|花生|nuez|nueces|\bnuts?\b|walnut|pecan|核桃|坚果|chile|chil[il]i|picante|spicy|辣/i;
  function today(K) {
    var ids = [], Y = window.TINJO_WORDS(K), S = SAY[K.lang], kids = K.items('carta-ninos'), main = kids.filter(function (i) { return i.combo; })[0], up = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    function cost(it) { var p = it.v.map(function (v) { return v.p; }).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; }); return p.length ? '₡' + Y.price(p[0]) + (p[p.length - 1] !== p[0] ? '–' + Y.price(p[p.length - 1]) : '') : ''; }
    function mild(it) { return !NOT.test([it.n, it.d].map(function (x) { return x ? [x.es, x.en, x.zh].join(' ') : ''; }).join(' ')); }
    function entry(it, pal) { ids.push(it.id); var n = Y.word(it, 'n').replace(/\s*Tin\s?Jo\s*/, ''); n = up(n); return { n: K.near(it.c === FIZZ && !Y.own(it) ? S.fizz(n) : n), p: cost(it), pal: pal }; }
    function choose(o, k) { /* the ones we know children like, and anything mild the kitchen has added since */
      var a = o.known.map(function (x) { return [K.item(x[0]), x[1]]; }).filter(function (x) { return x[0] && cost(x[0]) && (!Y.own(x[0]) || mild(x[0])); });
      var b = [].concat.apply([], o.c.map(K.items)).filter(function (i) { return !window.TINJO_MENU.items.some(function (z) { return z.id === i.id; }) && cost(i) && mild(i); }).map(function (i) { return [i, o.other]; });
      return a.slice(0, 2).concat(b, a.slice(2)).slice(0, k).map(function (x) { return entry(x[0], x[1]); });
    }
    kids.forEach(function (i) { ids.push(i.id); });
    return { ids: ids, name: main ? K.near(Y.word(main, 'n')) : '', price: main ? cost(main) : '', note: main ? K.L(main.combo.note) : '',
      a: main ? main.combo.a.o.map(function (x) { return { n: up(K.L(x)), w: x.es }; }) : [], b: main ? main.combo.b.o.map(function (x) { return { n: up(K.L(x)), w: x.es }; }) : [],
      more: kids.filter(function (i) { return i !== main && cost(i); }).slice(0, 4).map(function (i) { return { n: K.near(Y.word(i, 'n')), p: cost(i), w: i.n.es }; }), sweet: function (k) { return choose(SWEET, k); }, fresh: function (k) { return choose(FRESH, k); }, seed: +String(window.TINJO_LIVE ? window.TINJO_LIVE.today() : new Date().toISOString()).slice(0, 10).replace(/\D/g, '') };
  }

  /* ---------- small tools ---------- */
  function r(v) { return Math.round(v * 10) / 10; }
  function flat(d, c) { return '<path d="' + d + '" fill="' + c + '"/>'; }
  function dot(x, y, R, c) { return '<circle cx="' + r(x) + '" cy="' + r(y) + '" r="' + R + '" fill="' + c + '"/>'; }
  function both(s) { return s + '<g transform="translate(' + W + ' 0) scale(-1 1)">' + s + '</g>'; } /* the same on the other side */
  function dice(seed) { seed = seed % 2147483646 + 1; return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function mixed(a, d) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var k = Math.floor(d() * (i + 1)), t = a[i]; a[i] = a[k]; a[k] = t; } return a; }
  function spline(p) { /* a smooth line through these points */
    var s = 'M' + p[0], i, a, b, c, e; for (i = 0; i < p.length - 1; i++) { a = p[i - 1] || p[i]; b = p[i]; c = p[i + 1]; e = p[i + 2] || c; s += 'C' + [b[0] + (c[0] - a[0]) / 5.4, b[1] + (c[1] - a[1]) / 5.4, c[0] - (e[0] - b[0]) / 5.4, c[1] - (e[1] - b[1]) / 5.4, c[0], c[1]].map(r).join(' '); }
    return s;
  }
  function svg(body, cls) { return '<svg class="kd-art' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' + body + '</svg>'; }
  function box(cls, x, y, w, html, more) { return '<div class="kd-b ' + cls + '" style="left:' + r(x) + 'px;top:' + r(y) + 'px;width:' + r(w) + 'px;' + (more || '') + '">' + html + '</div>'; }
  function blank(w) { return '<i class="kd-line" style="width:' + w + 'px"></i>'; }
  function sheet(K, cls, html, ids) { return { ids: ids, html: '<section class="sheet kd ' + cls + (K.lang === 'zh' ? ' is-zh' : '') + '">' + html + '</section>', photos: 0 }; }
  function fine(K) { return K.esc(SAY[K.lang].price) + ' ' + K.esc(SAY[K.lang].allergy); }
  function seal(x, y, w, ink) { /* the house's seal, in its colour or in black */
    var b = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + r(w * 1.372) + 'px;', u = 'assets/menu/tinta/sello-m.jpg';
    return ink ? '<i class="kd-seal is-ink" data-ink="' + u + '" style="' + b + '-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')"></i>' : '<img class="kd-seal" data-clear src="assets/img/tinjo-sello.png" alt="Tin Jo" style="' + b + '">';
  }
  function rows(list, esc) { return list.map(function (x) { return '<p class="kd-row"><span>' + esc(x.n) + '</span><b>' + x.p + '</b></p>'; }).join(''); }

  /* ================================================================ the tiger */
  function tigre(K) {
    var D = today(K), P = window.TINJO_PALS(), S = SAY[K.lang], T = S.tiger, esc = K.esc, A = P.at, art = '', h = '', i, x, t = D.seed ? dice(D.seed) : Math.random;
    var FUR = '#F9A43A', MARK = '#54291B', CREAM = '#FFF3DA';
    /* the sky behind, with rays */
    art += '<rect width="816" height="1056" fill="#16918F"/>';
    for (i = 0; i < 18; i++) { var a = (i * 20 - 4) * Math.PI / 180, z = a + 10 * Math.PI / 180; art += flat('M408 300L' + r(408 + 900 * Math.cos(a)) + ' ' + r(300 + 900 * Math.sin(a)) + 'L' + r(408 + 900 * Math.cos(z)) + ' ' + r(300 + 900 * Math.sin(z)) + 'Z', '#23A6A1'); }
    /* the head */
    art += both(P.e(104, 182, 92, 92, FUR, 7) + P.e(108, 186, 50, 50, '#FFC9AE', 5)) + P.b('M-24 412C-34 240 96 146 268 130C340 116 476 116 548 130C720 146 850 240 840 412V1090H-24Z', FUR, 7);
    art += flat('M356 146Q408 130 460 146Q468 154 457 157Q408 143 359 157Q348 154 356 146ZM368 169Q408 157 448 169Q455 176 445 178Q408 169 371 178Q361 176 368 169ZM346 197Q408 179 470 197Q479 205 467 208Q408 193 349 208Q337 205 346 197ZM401 138H415L412 200H404Z', MARK) + P.l('M508 152C498 146 488 145 478 148M485 142L477 148L485 154', 2.6); /* the king's mark */
    art += both(flat('M-6 306C30 308 62 316 92 332C60 340 28 346 -6 348ZM-6 368C34 368 72 376 104 390C70 400 32 406 -6 406Z', MARK) + '<ellipse cx="256" cy="258" rx="86" ry="74" transform="rotate(-10 256 258)" fill="#FFE6BB"/>' + P.e(260, 262, 56, 57, '#FFFFFF', 6) + dot(270, 269, 40, '#2A1712') + dot(255, 253, 14, '#FFFFFF') + dot(286, 288, 7, '#FFFFFF') + dot(289, 261, 3.6, '#FFFFFF') + P.l('M192 200Q222 181 256 184', 12) + '<ellipse cx="142" cy="384" rx="40" ry="21" fill="#FB8F7E"/>');
    /* the mouth */
    var lips = 'M40 478C40 432 116 424 204 436C290 448 350 462 408 436C466 462 526 448 612 436C700 424 776 432 776 478V704C776 814 640 838 408 838C176 838 40 814 40 704Z';
    art += P.b(lips, '#7C1E37', 7) + flat('M196 822C206 782 316 774 408 790C500 774 610 782 620 822C560 832 256 832 196 822Z', '#F0708A') + P.l('M408 796V828', 4, '#D65573') + P.l(lips, 7);
    art += both(P.b('M84 433C118 427 156 429 184 434L143 506C137 517 127 517 122 506Z', '#FFFFFF', 5) + P.b('M54 442C62 436 74 434 84 433L75 464C71 473 63 473 60 464Z', '#FFFFFF', 5) + P.b('M66 772L92 722C97 713 106 713 111 722L140 806C112 800 84 790 66 772Z', '#FFFFFF', 5));
    art += both(P.l('M210 390L92 374M206 412L96 422', 4.6)) + P.b('M408 390C374 338 216 352 206 416C200 472 332 502 408 442C484 502 616 472 610 416C600 352 442 338 408 390Z', '#FFF8EB', 6) + both([[262, 408], [292, 426], [300, 398]].map(function (q) { return dot(q[0], q[1], 5.5, MARK); }).join(''));
    art += P.b('M362 326H454C472 326 474 342 465 352L426 390C415 400 401 400 390 390L351 352C342 342 344 326 362 326Z', '#F0708A', 6) + '<ellipse cx="384" cy="342" rx="17" ry="6.5" fill="#FFBCCB"/>';

    /* the plate, inside */
    var n = D.a.length + D.b.length, g = 30, step = Math.min(118, (640 - g) / Math.max(1, n)), y = 588, x0 = 408 - (n * step + (D.a.length && D.b.length ? g : 0)) / 2 + step / 2, dish = function (o, k, off) {
      x = x0 + k * step + off; art += P.e(x, y, 47, 47, CREAM, 4) + A(x + 1, y + 1, .62, P.like(o.w)()) + '<circle cx="' + r(x - 38) + '" cy="' + (y - 34) + '" r="12.5" fill="#FFFFFF" stroke="' + P.ink + '" stroke-width="3.4"/>';
      h += box('kd-c kd-name', x - step / 2 - 3, y + 50, step + 6, esc(o.n));
    };
    D.a.forEach(function (o, k) { dish(o, k, 0); }); D.b.forEach(function (o, k) { dish(o, k + D.a.length, D.a.length ? g : 0); });
    if (D.a.length) h += box('kd-c kd-pick', x0 - step / 2, y - 71, D.a.length * step, esc(S.one)); if (D.b.length) h += box('kd-c kd-pick', x0 - step / 2 + D.a.length * step + g, y - 71, D.b.length * step, esc(S.two));
    h += box('kd-c kd-dish', 190, 482, 436, D.name ? '<h2>' + esc(D.name) + '</h2><b class="kd-tag">' + D.price + '</b>' : '<p>' + esc(S.ask) + '</p>');
    if (D.more.length) h += box('kd-c kd-more', 150, 672, 516, D.more.slice(0, 2).map(function (m) { return '<span>' + esc(m.n) + ' <b>' + m.p + '</b></span>'; }).join('')); /* other dishes the kitchen has added for children */
    y = D.more.length ? 696 : 684; i = D.more.length ? 2 : 3;
    h += box('', 150, y, 232, '<h3>' + esc(S.sweet) + '</h3>' + rows(D.sweet(i), esc)) + box('', 424, y, 242, '<h3>' + esc(S.fresh) + '</h3>' + rows(D.fresh(i), esc));

    /* the noodles and who eats them */
    var ends = [116, 308, 504, 690], to = [2, 0, 3, 1], who = mixed(['dumpling', 'onigiri', 'maki', 'bao'], t), way = [
      [[300, 806], [286, 842], [214, 858], [156, 884], [206, 912], [300, 900], [386, 884], [462, 900], [500, 922], [504, 950]],
      [[372, 808], [388, 846], [462, 858], [560, 866], [610, 890], [548, 912], [430, 918], [300, 916], [180, 914], [122, 922], [116, 950]],
      [[444, 808], [424, 838], [352, 846], [268, 852], [240, 872], [320, 884], [420, 862], [510, 880], [596, 916], [668, 918], [690, 950]],
      [[516, 806], [534, 838], [612, 842], [690, 852], [700, 878], [628, 890], [520, 886], [420, 896], [330, 918], [308, 950]]];
    way.forEach(function (p) { art += P.tube(spline(p), 7.5, '#FFE9AE'); });
    way.forEach(function (p, k) { art += '<circle cx="' + p[0][0] + '" cy="' + (p[0][1] - 4) + '" r="13" fill="#FFD23F" stroke="' + P.ink + '" stroke-width="3.4"/>'; h += box('kd-c kd-abc', p[0][0] - 20, p[0][1] - 15, 40, 'ABCD'.charAt(k)); });
    art += '<rect x="-10" y="1000" width="836" height="66" fill="#C8405F" stroke="' + P.ink + '" stroke-width="6"/>';
    ends.forEach(function (e, k) { art += A(e, 970, .62, P[who[k]](['open', 'joy', 'smile', 'wink'][k], 'up')) + '<circle cx="' + (e + 66) + '" cy="962" r="17" fill="#FFFFFF" stroke="' + P.ink + '" stroke-width="3.4"/>'; });
    var key = way.map(function (p, k) { return 'ABCD'.charAt(k) + ' ' + (K.lang === 'zh' ? { dumpling: '饺子', onigiri: '饭团', maki: '寿司', bao: '包子' }[who[to[k]]] : who[to[k]]); }).join(', ');

    h += box('kd-c kd-shout', 90, 18, 636, '<p>' + esc(T.a) + ' ' + blank(196) + esc(T.b) + '</p><h1>' + esc(T.c) + '</h1>') + box('kd-king', 514, 139, K.lang === 'zh' ? 84 : 118, esc(T.king)) + box('kd-c kd-game', 30, 1004, 756, esc(T.game)) + box('kd-c kd-fine', 30, 1023, 756, fine(K)) + box('kd-key', 22, 858, 88, esc(S.key + key), 'transform:rotate(180deg)');
    return sheet(K, 'kd-tigre', svg(art) + seal(26, 22, 44) + h, D.ids);
  }

  /* ================================================================ the friends */
  function amigos(K) {
    var D = today(K), P = window.TINJO_PALS(), S = SAY[K.lang], T = S.box, esc = K.esc, A = P.at, I = P.ink, art = '', h = '', i, k, x, y;
    var HEART = 'M0 13C-20 0 -16 -15 -7 -15C-3 -15 -1 -13 0 -10C1 -13 3 -15 7 -15C16 -15 20 0 0 13Z', tray = function (x, y, w, z, R, c, s) { return P.b('M' + (x + R) + ' ' + y + 'H' + (x + w - R) + 'A' + [R, R, 0, 0, 1, x + w, y + R].join(' ') + 'V' + (y + z - R) + 'A' + [R, R, 0, 0, 1, x + w - R, y + z].join(' ') + 'H' + (x + R) + 'A' + [R, R, 0, 0, 1, x, y + z - R].join(' ') + 'V' + (y + R) + 'A' + [R, R, 0, 0, 1, x + R, y].join(' ') + 'Z', c, s || 4); };
    var hide = function (x, y, k, turn, mood) { art += A(x, y, k, P.dumpling(mood || 'smile', 'up'), turn); }; /* one of the eight */
    /* the paper */
    art += '<rect width="816" height="1056" fill="#FFE2E8"/>';
    for (y = 0, k = 0; y < 27; y++) for (x = 0; x < 18; x++, k++) art += k % 2 ? '<circle cx="' + (x * 48 + (y % 2 ? 24 : 0)) + '" cy="' + (y * 42 + 6) + '" r="3.6" fill="#FFCBD6"/>' : A(x * 48 + (y % 2 ? 24 : 0), y * 42 + 6, .42, flat(HEART, '#FFCBD6'));
    /* the panda, behind the box */
    hide(498, 92, .34, -24); hide(92, 226, .4, 0, 'joy');
    art += A(604, 148, 1.24, P.pandaHead('open')) + P.b('M716 34H786C794 34 798 38 798 46V70C798 78 794 82 786 82H738L720 98L722 82H716C708 82 704 78 704 70V46C704 38 708 34 716 34Z', '#FFFFFF', 3.4);
    /* the box */
    art += tray(28, 234, 760, 634, 46, '#F27C8D', 6) + flat('M34 806H782V822C782 848 762 862 742 862H74C54 862 34 848 34 822Z', '#DB6076') + P.l('M30 806H786', 4) + tray(50, 256, 284, 208, 26, '#FFF9EE') + tray(346, 256, 420, 208, 26, '#FFF9EE') + tray(50, 476, 716, 86, 26, '#D5F0C8') + tray(50, 574, 352, 222, 26, '#FFF0B8') + tray(414, 574, 352, 222, 26, '#CFECF8');
    art += A(500, 240, .98, P.paw(-8)) + A(708, 240, .98, P.paw(8));
    /* the plate */
    var pick = function (o, x, w) { art += A(x, 357, .86, P.like(o.w)()) + '<g transform="translate(' + (x - 50) + ' 313) scale(.98)">' + P.b(HEART, '#FFFFFF', 3.2) + '</g>'; h += box('kd-c kd-name', x - w / 2, 411, w, esc(o.n)); };
    hide(300, 346, .36, 20, 'wink'); hide(494, 384, .32, -16);
    D.a.forEach(function (o, k) { var w = 270 / D.a.length; pick(o, 57 + w * (k + .5), w); }); D.b.forEach(function (o, k) { var w = 408 / D.b.length; pick(o, 352 + w * (k + .5), w); });
    if (D.a.length) h += box('kd-pick', 74, 266, 250, esc(T.one)); if (D.b.length) h += box('kd-pick', 370, 266, 386, esc(T.two));
    if (D.more.length) h += box('kd-extra', 330, 484, 306, rows(D.more.slice(0, 3), esc)); /* other dishes the kitchen has added for children */
    else art += A(396, 523, .66, P.broccoli('open'));
    hide(D.more.length ? 316 : 520, D.more.length ? 544 : 536, .3, 18, 'joy');
    if (!D.more.length) art += A(482, 517, .62, P.carrot('smile')) + A(580, 522, .84, P.peas());
    if (D.price) { var ring = ''; for (i = 0; i < 14; i++) { x = i * Math.PI / 7; ring += (i ? 'A' + [11.5, 11.5, 0, 0, 1].join(' ') + ' ' : 'M') + r(50 * Math.cos(x)) + ' ' + r(44 * Math.sin(x)); } art += '<g transform="translate(704 519)">' + P.b(ring + 'A11.5 11.5 0 0 1 50 0Z', '#FFD23F', 4) + '</g>'; h += box('kd-c kd-cost', 650, 503, 108, D.price); }
    h += box('kd-plate', 72, 485, 300, D.name ? '<h2>' + esc(D.name) + '</h2><p>' + esc(D.note) + '</p>' : '<p>' + esc(S.ask) + '</p>');
    /* sweet and fresh, each with its face */
    [[D.sweet(4), 50, S.sweet], [D.fresh(4), 414, S.fresh]].forEach(function (g, j) {
      h += box('', g[1] + 20, 581, 240, '<h3>' + esc(g[2]) + '</h3>');
      g[0].forEach(function (o, k) { y = 632 + k * 43; art += A(g[1] + 42, y + (j ? 4 : 0), j ? .305 : .37, P[o.pal]()); h += box('kd-row', g[1] + 74, y - 9, 260, '<span>' + esc(o.n) + '</span><b>' + o.p + '</b>'); });
    });
    hide(368, 600, .27, 14); hide(98, 836, .33, -10, 'joy');
    /* the name tag */
    art += tray(164, 814, 488, 42, 14, '#FFFFFF', 3.4) + '<rect x="170" y="820" width="476" height="30" rx="9" fill="none" stroke="#F27C8D" stroke-width="1.8" stroke-dasharray="6 5"/>';
    h += box('kd-c kd-tagname', 176, 823, 464, esc(T.name) + ' ' + blank(K.lang === 'zh' ? 240 : 210));
    /* thank you, in six countries */
    hide(675, 948, .34, 12);
    [['bao', 'cn', 'xièxie'], ['onigiri', 'jp', 'arigatō'], ['kimchi', 'kr', 'gamsahamnida'], ['coconut', 'th', 'khop khun'], ['roll', 'vn', 'cảm ơn'], ['samosa', 'in', 'dhanyavād']].forEach(function (f, k) {
      x = 83 + k * 130; art += tray(x - 58, 898, 116, 27, 12, '#FFFFFF', 3) + flat('M' + (x - 8) + ' 923H' + (x + 8) + 'L' + x + ' 933Z', '#FFFFFF') + P.l('M' + (x - 8) + ' 925L' + x + ' 934L' + (x + 8) + ' 925', 3) + A(x, 971, .5, P[f[0]](['smile', 'joy', 'open', 'smile', 'wink', 'open'][k], 'up'));
      h += box('kd-c kd-hey', x - 58, 902, 116, f[2]) + box('kd-c kd-land', x - 62, 1000, 124, window.TINJO_ART.flag(f[1]) + '<span>' + esc(S.land[f[1]]) + '</span>');
    });
    h += box('kd-title', 38, 24, 430, '<h1>' + esc(T.title) + '</h1><p>' + esc(T.sub) + '</p><p class="is-hunt">' + esc(T.hunt) + '</p>') + box('kd-c kd-hi', 704, 48, 94, esc(T.hi)) + box('kd-c kd-thanks', 60, 873, 696, esc(T.thanks)) + box('kd-c kd-fine', 30, 1020, 756, fine(K));
    return sheet(K, 'kd-amigos', svg(art) + seal(698, 812, 33) + h, D.ids);
  }

  /* ================================================================ the house, to colour in */
  function maze(cols, rows, seed, into, out) { /* one way only, never the same two days */
    var best, t, tries;
    for (tries = 0; tries < 60; tries++) {
      var d = dice(seed + tries * 7919), N = cols * rows, seen = [], R = [], B = [], st = [into * cols], i, c, x, o, z;
      for (i = 0; i < N; i++) { R[i] = B[i] = 1; seen[i] = 0; } seen[st[0]] = 1; t = 0;
      while (st.length) {
        c = st[st.length - 1]; x = c % cols; o = []; if (c === out) t = st.length;
        if (x > 0 && !seen[c - 1]) o.push(-1); if (x < cols - 1 && !seen[c + 1]) o.push(1); if (c >= cols && !seen[c - cols]) o.push(-cols); if (c < N - cols && !seen[c + cols]) o.push(cols);
        if (!o.length) { st.pop(); continue; }
        o = o[Math.floor(d() * o.length)]; z = c + o; seen[z] = 1; if (o === 1) R[c] = 0; else if (o === -1) R[z] = 0; else if (o > 0) B[c] = 0; else B[z] = 0; st.push(z);
      }
      if (t > N * .3 && t < N * .5) return { R: R, B: B, len: t };
      if (!best || Math.abs(t - N * .4) < Math.abs(best.len - N * .4)) best = { R: R, B: B, len: t };
    }
    return best;
  }
  function walls(m, cols, rows, s, X, Y, into, out) {
    var p = '', x, y, a, on;
    for (y = 0; y <= rows; y++) for (x = 0, a = -1; x <= cols; x++) { on = x < cols && (y === 0 ? x !== out : y === rows ? 1 : m.B[(y - 1) * cols + x]); if (on && a < 0) a = x; if (!on && a > -1) { p += 'M' + r(X + a * s) + ' ' + r(Y + y * s) + 'H' + r(X + x * s); a = -1; } }
    for (x = 0; x <= cols; x++) for (y = 0, a = -1; y <= rows; y++) { on = y < rows && (x === 0 ? y !== into : x === cols ? 1 : m.R[y * cols + x - 1]); if (on && a < 0) a = y; if (!on && a > -1) { p += 'M' + r(X + x * s) + ' ' + r(Y + a * s) + 'V' + r(Y + y * s); a = -1; } }
    return p;
  }
  function casa(K) {
    var D = today(K), P = window.TINJO_PALS(true), S = SAY[K.lang], T = S.house, esc = K.esc, A = P.at, art = '', h = '', i, x, y, w = 2.8;
    var B = function (d, k) { return P.b(d, '#fff', k || w); }, L = function (d, k) { return P.l(d, k || w); }, Q = function (x, y, a, b, R, k) { return '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + b + '" rx="' + (R || 0) + '" fill="#FFFFFF" stroke="' + P.ink + '" stroke-width="' + (k || w) + '"/>'; };
    /* the sky: a sun, clouds and the dragon that runs along the roof after its pearl */
    var cloud = 'M-52 14C-70 14 -72 -6 -54 -9C-52 -28 -28 -32 -20 -18C-12 -38 18 -36 20 -16C32 -26 52 -18 49 -5C68 -6 70 14 54 14Z';
    for (i = 0; i < 9; i++) { x = (i * 13 - 7) * Math.PI / 180; art += L('M' + r(2 + 58 * Math.cos(x)) + ' ' + r(58 * Math.sin(x)) + 'L' + r(2 + (i % 2 ? 70 : 80) * Math.cos(x)) + ' ' + r((i % 2 ? 70 : 80) * Math.sin(x))); }
    art += P.e(2, 0, 47, 47, '#fff', w) + A(346, 46, .82, B(cloud)) + A(520, 62, .6, B(cloud, 3.4));
    var back = [[214, 104], [226, 138], [262, 178], [306, 158], [344, 112], [384, 152], [416, 184], [452, 156], [490, 110], [530, 150], [560, 184], [598, 158], [636, 122], [682, 116], [716, 92]], d = spline(back), pts = trace(back, 9);
    pts.forEach(function (q, k) { if (k % 4 === 2 && q[1] < 172 && k > 6 && k < pts.length - 6) { var nx = q[3], ny = -q[2]; if (ny > 0) { nx = -nx; ny = -ny; } var bx = q[0] + nx * 19, by = q[1] + ny * 19; art += B('M' + r(bx - q[2] * 9) + ' ' + r(by - q[3] * 9) + 'L' + r(bx + nx * 17) + ' ' + r(by + ny * 17) + 'L' + r(bx + q[2] * 9) + ' ' + r(by + q[3] * 9) + 'Z', 2.4); } });
    art += '<path d="' + d + '" fill="none" stroke="' + P.ink + '" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width="39.5" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (q, k) { if (k % 3 === 1 && q[1] < 176 && k > 3) { var a = Math.atan2(q[3], q[2]) * 180 / Math.PI; art += '<g transform="translate(' + r(q[0]) + ' ' + r(q[1]) + ') rotate(' + r(a) + ')">' + L('M-4 -14Q5 -9 -4 -3M-4 0Q5 5 -4 11', 1.7) + '</g>'; } });
    art += A(724, 82, 1, B('M-14 12C-4 4 -2 -8 2 -26C8 -16 10 -10 10 -4C16 -12 24 -16 32 -16C26 -8 24 -2 24 4C32 2 38 4 42 8C30 12 20 22 6 26C-6 28 -16 22 -14 12Z')) + A(186, 84, 1, P.dragon()) + A(84, 128, 1, B('M-6 -20C2 -30 0 -38 -4 -44C10 -40 16 -28 14 -18C20 -20 22 -26 22 -32C30 -20 26 -6 18 2Z', 2.4) + P.e(0, 0, 17, 17, '#fff', w) + L('M-7 -6Q-3 -11 3 -10', 2));
    /* the roof with the sign */
    art += B('M88 156H728L808 292H8Z'); for (i = 1; i < 16; i++) { x = i / 16; art += L('M' + r(88 + 640 * x) + ' 156L' + r(8 + 800 * x) + ' 292', 1.5); }
    art += Q(78, 148, 660, 13, 6) + Q(160, 176, 496, 96, 18, 3.4) + Q(168, 184, 480, 80, 12, 1.5);
    for (i = 0; i < 24; i++) art += B('M' + (i * 34) + ' 312V322A17 14 0 0 0 ' + (i * 34 + 34) + ' 322V312Z', 2.2);
    art += Q(-6, 292, 828, 24, 0);
    /* the wall: windows with friends, the pond of the mural */
    var hall = [[34, 402, [[0, 8, 1.02, 'panda', 'open']]], [584, 402, [[0, 12, 1.06, 'tiger']]], [34, 584, [[44, -31, .52, 'bao', 'smile'], [-40, 18, .74, 'noodles', 'open'], [46, 24, .66, 'maki', 'wink']]], [584, 584, [[-38, 18, .84, 'cat'], [48, 24, .66, 'onigiri', 'smile']]]];
    hall.forEach(function (o) { x = o[0]; y = o[1]; art += Q(x, y, 198, 154, 6, 3.4) + Q(x + 9, y + 9, 180, 145, 3, 1.8); o[2].forEach(function (f) { art += A(x + 99 + f[0], y + 88 + f[1], f[2], P[f[3]](f[4])); }); art += Q(x - 9, y + 152, 216, 13, 4); });
    [[-4, 250], [566, 822]].forEach(function (z, k) { art += L('M' + z[0] + ' 776' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (j) { return 'q16 -11 32 0'; }).join(''), 2) + L('M' + z[0] + ' 788' + [0, 1, 2, 3, 4, 5, 6, 7].map(function () { return 'q16 -8 32 0'; }).join(''), 1.5); });
    [[48, 794, .5], [128, 796, .62], [206, 794, .46], [610, 794, .5], [676, 796, .58], [734, 794, .44], [784, 797, .5]].forEach(function (z) { art += A(z[0], z[1], z[2], P.lotus()); });
    [58, 235, 408, 581, 758].forEach(function (z) { art += A(z, 357, .52, P.lantern()); });
    /* the door, and the way to it */
    art += Q(254, 392, 308, 414, 8, 3.6) + Q(263, 401, 290, 405, 4, 1.6) + Q(346, 806, 124, 12, 3);
    var cols = 31, rowsN = 8, cell = 20.5, X0 = 122, Y0 = 822, out = Math.floor((408 - X0) / cell), m = maze(cols, rowsN, D.seed || 7, 5, out);
    art += '<path d="' + walls(m, cols, rowsN, cell, X0, Y0, 5, out) + '" fill="none" stroke="' + P.ink + '" stroke-width="2.6" stroke-linecap="round"/>' + A(56, 928, .62, P.dumpling('open', 'up')) + L('M103 934H114M108 928L115 934L108 940', 2.6);
    /* the words */
    var tick = '<i class="kd-tick"><i></i></i>', opt = function (o) { return '<span class="kd-opt">' + tick + '<span>' + esc(o.n) + '</span></span>'; };
    h += box('kd-door', 278, 412, 260, (D.name ? '<div class="kd-row is-top"><h2>' + esc(D.name) + '</h2><b>' + D.price + '</b></div><p class="is-pick">' + esc(S.one) + '</p><p class="kd-opts">' + D.a.map(opt).join('') + '</p><p class="is-pick">' + esc(S.two) + '</p><p class="kd-opts">' + D.b.map(opt).join('') + '</p><p class="is-note">' + esc(D.note) + '</p>' : '<p>' + esc(S.ask) + '</p>') + rows(D.more, esc) +
      '<h3>' + esc(S.sweet) + '</h3>' + rows(D.sweet(D.more.length ? 2 : 3), esc) + '<h3>' + esc(S.fresh) + '</h3>' + rows(D.fresh(D.more.length ? 2 : 3), esc));
    h += box('kd-c kd-sign', 170, 190, 476, '<h1>' + esc(T.title) + '</h1>') + box('kd-c kd-sub', 208, 293, 400, esc(T.sub)) + box('kd-me', 556, 22, 236, esc(T.name) + ' ' + blank(K.lang === 'es' ? 150 : 140)) + box('kd-ask', 122, 993, 270, esc(T.maze)) + box('kd-ask is-right', 400, 993, 358, '<span>' + esc(T.count) + ' ' + tick + '</span><span>' + esc(T.count2) + ' ' + tick + '</span>') + box('kd-c kd-fine', 30, 1021, 756, fine(K));
    return sheet(K, 'kd-casa', svg(art) + seal(764, 846, 34, true) + h, D.ids);
  }
  function trace(p, n) { /* points along that smooth line, with its direction */
    var o = [], i, j, a, b, c, e, t, q = function (k, t) { var u = 1 - t, z = [b[k], b[k] + (c[k] - a[k]) / 5.4, c[k] - (e[k] - b[k]) / 5.4, c[k]]; return [u * u * u * z[0] + 3 * u * u * t * z[1] + 3 * u * t * t * z[2] + t * t * t * z[3], 3 * u * u * (z[1] - z[0]) + 6 * u * t * (z[2] - z[1]) + 3 * t * t * (z[3] - z[2])]; };
    for (i = 0; i < p.length - 1; i++) { a = p[i - 1] || p[i]; b = p[i]; c = p[i + 1]; e = p[i + 2] || c; for (j = 0; j < n; j++) { t = j / n; var X = q(0, t), Y = q(1, t), l = Math.sqrt(X[1] * X[1] + Y[1] * Y[1]) || 1; o.push([X[0], Y[0], X[1] / l, Y[1] / l]); } }
    return o;
  }

  var MORE = { w: W, h: H, zh: ZH, zhCss: 'Noto+Sans+SC:wght@400;700' };
  ALL['ninos-lonchera'] = { w: W, h: H, zh: ZH, zhCss: MORE.zhCss, draw: amigos, faces: TEXT.concat([{ css: '400KD Cherry', url: G + 'cherrybombone/v11/y83DW4od1h6KlV3c6JJhRhGOdhrKDA.ttf', name: 'CherryBombOne-Regular', must: true }]), fonts: ['600 16px "KD Text"', '800 16px "KD Text"', '400 40px "KD Cherry"'] };
  ALL['ninos-colorear'] = { w: W, h: H, zh: ZH, zhCss: MORE.zhCss, draw: casa, faces: TEXT.concat([{ css: '900KD Hand', url: G + 'grandstander/v20/ga6fawtA-GpSsTWrnNHPCSIMZhhKpFjyNZIQD_a5D3g.ttf', name: 'Grandstander-Black', must: true }]), fonts: ['600 16px "KD Text"', '800 16px "KD Text"', '900 40px "KD Hand"'] };
  ALL['ninos-tigre'] = { w: W, h: H, draw: tigre, faces: TEXT.concat([{ css: '700KD Puff', url: G + 'dynapuff/v9/z7N5dRvsZDIVHbYPMhZJ3HQ83UaSu4uhr7-ZFeoYkgAr1x8RS_Ep6Yg.ttf', name: 'DynaPuff-Bold', must: true }]), zh: ZH, zhCss: 'Noto+Sans+SC:wght@400;700', fonts: ['600 16px "KD Text"', '800 16px "KD Text"', '700 40px "KD Puff"'] };
})();
