/* Tin Jo — the "Lujo" menu: ink paintings by the masters of China, Korea and Japan, and careful wording.
   carta-impresa.js gives it the dishes of today (K); this file writes the pages.
   The wording is in carta-textos.js; a dish the kitchen has rewritten prints the kitchen's words.
   The paintings (assets/menu/tinta) are in the public domain, from the Cleveland Museum of Art: their ink was
   lifted off the old paper, so a page prints them in any colour (black on ivory, gold on night blue). */
(function () {
  'use strict';
  var ALL = window.TINJO_DESIGNS = window.TINJO_DESIGNS || {}, FINE = window.TINJO_FINE, BRUSH = window.TINJO_BRUSH, G = 'https://fonts.gstatic.com/s/', BM = G + 'bodonimoda/v28/aFT67PxzY382XsXX63LUYL6GYFcan6NJrKp-', DIR = 'assets/menu/tinta/';
  var FACES = [
    { css: '500LX Display', url: BM + 'pPvfJMShrpsGFUt8oXzawIA.ttf', name: 'BodoniModa-Display', must: true },
    { css: '500LX Title', url: BM + 'hPjfJMShrpsGFUt8oXzawIA.ttf', name: 'BodoniModa-Title', must: true },
    { css: '500LX Name', url: BM + 'VPjfJMShrpsGFUt8oXzawIA.ttf', name: 'BodoniModa-Text', must: true },
    { css: '400LX Text', url: G + 'newsreader/v26/cY9qfjOCX1hbuyalUrK49dLac06G1ZGsZBtoBCzBDXXD9JVF438weI_ADA.ttf', name: 'Newsreader-Regular', must: true },
    { css: '400LX Slant', url: G + 'newsreader/v26/cY9kfjOCX1hbuyalUrK439vogqC9yFZCYg7oRZaLP4obnf7fTXglsMwoT-ZA.ttf', name: 'Newsreader-Italic', must: true }
  ];
  var CHINESE = { spare: true, fake: true, url: G + 'notoserifsc/v36/H4cyBXePl9DZ0Xe7gG9cyOj7uK2-n-D2rd4FY7SCqyWv.ttf', name: 'NotoSerifSC-Regular', flags: 4 };

  var SAY = {
    es: { cover: 'La carta', sub: 'Cocina de Asia en San José, Costa Rica, desde 1972', hi: 'Bienvenidos a nuestra casa', sign: 'La familia de Tin Jo', price: 'Precios en colones. Incluyen el 13% de impuestos y el 10% de servicio.', wine: 'Vino sugerido', gf: 'sg', gfl: 'Sin gluten a pedido', without: 'Puede pedirse sin ', and: ' ni ', egg: 'huevo', fish: 'salsa de pescado', cheese: 'queso ni yogurt', again: '{n}, continuación', ask: 'Consulte el precio a su salonero.', beer: 'Cerveza',
      letter: ['En 1972 la familia Hon abrió en San José un restaurante de doce mesas y lo llamó Tin Jo: «el mejor», en cantonés. En 1994 María y Roberto tomaron la cocina y sumaron a la tradición china los sabores de Tailandia, India, Indonesia y Japón. Cada país tiene hoy su propio salón.', 'Esta carta recorre ese camino. Bajo cada plato encontrará el vino que le sugerimos y, junto a su nombre, si es picante o vegetariano. La acompañan pinturas de tinta de China, Corea y Japón, de los siglos XIII al XIX.', 'Si tiene alguna alergia o restricción, cuénteselo a su salonero antes de pedir.'],
      parts: { carta: ['La cocina', 'Sopas, entradas, curris, parrilla y wok: los platos de la casa, de Japón a Indonesia.', 'El verdadero sabor de la vida está en la alegría sencilla.', 'Su Shi, siglo XI'], veg: ['El jardín', 'La carta vegetariana. Donde se indica, el plato puede pedirse sin huevo, sin salsa de pescado o sin queso.', 'Se puede comer sin carne; no se puede vivir sin bambú.', 'Su Shi, siglo XI'], bar: ['La cava y el bar', 'Vinos, cocteles con acento de Asia, tés y cafés.', 'Alzo mi copa e invito a la luna.', 'Li Bai, siglo VIII'] },
      back: ['Calle 11, avenidas 6 y 8, San José, Costa Rica', 'Teléfono 2221-7605', 'reservaciones@tinjo.com', 'tinjo.com'], thanks: 'Gracias por su visita.', arts: 'Las pinturas de esta carta', from: 'Detalles de obras de dominio público del Cleveland Museum of Art.' },
    en: { cover: 'The menu', sub: 'The cooking of Asia in San José, Costa Rica, since 1972', hi: 'Welcome to our house', sign: 'The Tin Jo family', price: 'Prices in colones. They include 13% tax and 10% service.', wine: 'Suggested wine', gf: 'gf', gfl: 'Gluten-free on request', without: 'Can be made without ', and: ' or ', egg: 'egg', fish: 'fish sauce', cheese: 'cheese or yogurt', again: '{n}, continued', ask: 'Please ask your server for the price.', beer: 'Beer',
      letter: ['In 1972 the Hon family opened a twelve-table restaurant in San José and named it Tin Jo, “the best” in Cantonese. In 1994 María and Roberto took over the kitchen and joined to the Chinese tradition the flavors of Thailand, India, Indonesia and Japan. Today each country has a room of its own.', 'This menu follows that road. Beneath each dish you will find the wine we suggest and, next to its name, whether it is spicy or vegetarian. Ink paintings from China, Korea and Japan, from the 13th to the 19th century, keep it company.', 'If you have an allergy or a dietary need, please tell your server before ordering.'],
      parts: { carta: ['The kitchen', 'Soups, starters, curries, grill and wok: the dishes of the house, from Japan to Indonesia.', 'The true flavor of life is found in simple joys.', 'Su Shi, 11th century'], veg: ['The garden', 'The vegetarian menu. Where noted, a dish can be made without egg, fish sauce or cheese.', 'One can dine without meat; one cannot live without bamboo.', 'Su Shi, 11th century'], bar: ['Cellar and bar', 'Wines, cocktails with an Asian accent, teas and coffees.', 'I raise my cup and invite the moon.', 'Li Bai, 8th century'] },
      back: ['Calle 11, between avenidas 6 and 8, San José, Costa Rica', 'Telephone +506 2221-7605', 'reservaciones@tinjo.com', 'tinjo.com'], thanks: 'Thank you for your visit.', arts: 'The paintings in this menu', from: 'Details of works in the public domain, from the Cleveland Museum of Art.' },
    zh: { cover: '菜单', sub: '圣何塞的亚洲风味，始于 1972 年', hi: '欢迎光临', sign: 'Tin Jo 家族', price: '价格以科朗计，已含 13% 税及 10% 服务费。', wine: '推荐葡萄酒', gf: '无麸', gfl: '可做无麸质', without: '可以不加', and: '、', egg: '鸡蛋', fish: '鱼露', cheese: '奶酪或酸奶', again: '{n}（续）', ask: '价格请向服务员询问。', beer: '啤酒',
      letter: ['1972 年，Hon 家在圣何塞开了一间只有十二张桌子的餐厅，取名 Tin Jo，在粤语里是“最好”的意思。1994 年，María 与 Roberto 接手厨房，在中餐传统之上融入泰国、印度、印度尼西亚与日本的风味。如今，每个国家都有自己的厅堂。', '这本菜单便沿着这条路展开。菜品下方写有我们推荐的葡萄酒，菜名旁标明是否辣、是否素食。书页间的水墨画出自十三至十九世纪的中国、朝鲜与日本。', '如有过敏或忌口，请在点餐前告知服务员。'],
      parts: { carta: ['厨房', '汤、前菜、咖喱、炙烤与小炒：从日本到印度尼西亚的本店菜肴。', '人间有味是清欢。', '苏轼《浣溪沙》'], veg: ['素园', '素食菜单。有标注的菜品可以不加鸡蛋、鱼露或奶酪。', '可使食无肉，不可居无竹。', '苏轼《於潜僧绿筠轩》'], bar: ['酒窖与吧台', '葡萄酒、带亚洲风味的鸡尾酒、茶与咖啡。', '举杯邀明月，对影成三人。', '李白《月下独酌》'] },
      back: ['哥斯达黎加圣何塞 Calle 11，Avenida 6 与 8 之间', '电话 +506 2221-7605', 'reservaciones@tinjo.com', 'tinjo.com'], thanks: '感谢您的光临。', arts: '本菜单中的画作', from: '画作局部，出自克利夫兰艺术博物馆的公有领域藏品。' }
  };
  var WORKS = [ /* painter, title, date: as in the museum's own records */
    ['Muqi (Fachang)', '牧溪', ['Golondrina y loto', 'Swallow and Lotus', '莲燕图'], ['s. XIII', '13th c.', '13 世纪']],
    ['Puming (Xuechuang)', '普明', ['Bambú al viento', 'Bamboo in the Wind', '风竹图'], ['s. XIV', '14th c.', '14 世纪']],
    ['Sesshū Tōyō', '雪舟等杨', ['Haboku, tinta salpicada', 'Haboku, Splashed Ink', '破墨山水图'], ['s. XV–XVI', '15th–16th c.', '15–16 世纪']],
    ['Liu Jie', '刘节', ['Carpa que salta', 'Leaping Carp', '跃鲤图'], ['dinastía Ming', 'Ming dynasty', '明代']],
    [['Corea', 'Korea'], '朝鲜', ['Bambú a la luz de la luna', 'Bamboo in Moonlight', '月竹图'], ['s. XVI', '16th c.', '16 世纪']],
    ['Zha Shibiao', '查士标', ['Paisaje a la manera de Mi Fei', 'Landscape after Mi Fei', '仿米芾山水'], ['1684', '1684', '1684']],
    ['Wang Hui', '王翚', ['Bambúes altos y montañas lejanas', 'Tall Bamboo and Distant Mountains', '修竹远山图'], ['1694', '1694', '1694']],
    ['Wang Shishen', '汪士慎', ['Flores de ciruelo', 'Plum Blossoms', '墨梅图'], ['c. 1739', 'c. 1739', '约 1739']],
    ['Ike Taiga', '池大雅', ['Bambú y rocas en cielo despejado', 'Bamboo and Rocks in Clearing Skies', '竹岩新霁图'], ['s. XVIII', '18th c.', '18 世纪']],
    ['Min Zhen', '闵贞', ['Lu Tong y su sirviente', 'Lu Tong and Servant', '卢仝烹茶图'], ['1788', '1788', '1788']],
    [['China', 'China'], '中国', ['La vid', 'Grapevine', '葡萄图'], ['s. XVIII–XIX', '18th–19th c.', '18–19 世纪']],
    ['Hong Fan', '洪范', ['Bambú en la nieve', 'Bamboo in Snow', '雪竹图'], ['1818', '1818', '1818']]
  ];
  var PARTS = [ /* the order of the sections; any new one goes at the end of its part */
    { id: 'carta', g: ['carta'], cats: ['carta-sopas', 'carta-ensaladas', 'carta-entradas', 'carta-sushi-nori-maki', 'carta-curry-de-tailandia', 'carta-curry-de-india', 'carta-a-la-parrilla', 'carta-a-fuego-lento-y-al-vapor', 'carta-pad-krapao', 'carta-arroz-tostado', 'carta-salteados', 'carta-agridulces', 'carta-pastas-y-chop-suey', 'carta-arroces', 'carta-acompanamientos', 'carta-ninos', 'carta-postres'] },
    { id: 'veg', g: ['veg'], cats: ['veg-sopas-y-ensaladas-vegetarianas', 'veg-entradas-vegetarianas', 'veg-platos-fuertes-vegetarianos', 'veg-fideos-y-arroces-vegetarianos'] },
    { id: 'bar', g: ['bebidas', 'alcohol'], cats: ['bebidas-vinos-blancos', 'bebidas-vinos-rojos', 'bebidas-roses', 'bebidas-espumantes', 'bebidas-cocteles-premium-con-inspiracion-asiatica', 'bebidas-cocteles', 'bebidas-sake', 'bebidas-soju', 'bebidas-cervezas', 'bebidas-infusiones-frias-y-tes-frios-tin-jo', 'bebidas-burbujas-tin-jo-sodas-saborizadas', 'bebidas-agua-embotellada', 'bebidas-gaseosas', 'bebidas-tes', 'bebidas-cafes', 'bebidas-licores-digestivos'] }
  ];
  /* what the brush writes beside each section, and the paintings that suit it: lotus for the curries of Thailand and India,
     the carp for sushi, sour plum for the sweet and sour, the vine for the wines, Lu Tong making tea for the teas */
  var MARK = { 'carta-sopas': '汤羹', 'carta-ensaladas': '凉拌', 'carta-entradas': '点心', 'carta-sushi-nori-maki': '寿司', 'carta-curry-de-tailandia': '泰国咖喱', 'carta-curry-de-india': '印度咖喱', 'carta-a-la-parrilla': '炭烤', 'carta-a-fuego-lento-y-al-vapor': '慢炖清蒸', 'carta-pad-krapao': '打抛', 'carta-arroz-tostado': '锅巴', 'carta-salteados': '小炒', 'carta-agridulces': '糖醋', 'carta-pastas-y-chop-suey': '面食', 'carta-arroces': '米饭', 'carta-acompanamientos': '配菜', 'carta-ninos': '童趣', 'carta-postres': '甜品',
    'veg-sopas-y-ensaladas-vegetarianas': '素汤', 'veg-entradas-vegetarianas': '素点', 'veg-platos-fuertes-vegetarianos': '素食', 'veg-fideos-y-arroces-vegetarianos': '素面', 'bebidas-vinos-blancos': '白葡萄酒', 'bebidas-vinos-rojos': '红葡萄酒', 'bebidas-roses': '桃红', 'bebidas-espumantes': '起泡', 'bebidas-cocteles-premium-con-inspiracion-asiatica': '亚洲特调', 'bebidas-cocteles': '鸡尾酒', 'bebidas-sake': '清酒', 'bebidas-soju': '烧酒', 'bebidas-cervezas': '啤酒', 'bebidas-infusiones-frias-y-tes-frios-tin-jo': '冰茶', 'bebidas-burbujas-tin-jo-sodas-saborizadas': '气泡', 'bebidas-agua-embotellada': '清泉', 'bebidas-gaseosas': '汽水', 'bebidas-tes': '香茶', 'bebidas-cafes': '咖啡', 'bebidas-licores-digestivos': '餐后酒' };
  var ART = { /* side, where it goes on the page, and where the free paper for the characters begins and ends */
    bambu: ['l', 0, 615.4, 397.5, 593.6, 76, 600], loto: ['l', 0, 561.8, 295.4, 647.1, 76, 520], hojas: ['l', 0, 792.9, 289.6, 367.1, 76, 780], puente: ['l', 0, 648.9, 327.9, 560, 76, 640], pabellon: ['l', 0, 572.5, 262.9, 636.4, 76, 570],
    ciruelo: ['r', 432.9, 486.4, 399.3, 607.5, 76, 520], parra: ['r', 509.3, 0, 322.9, 739.6, 792, 1150], tinta: ['r', 533.9, 742.9, 298.2, 433.2, 76, 770], nieve: ['r', 510.7, 32.5, 321.4, 437.9, 540, 1150], cana: ['r', 441.4, 869.6, 390.7, 339.3, 76, 860],
    te: ['r', 532.1, 713.2, 300, 487.5, 76, 700], luna: ['r', 536.1, 505.4, 296.1, 703.6, 76, 500], carpa: ['r', 587.9, 824.3, 234.6, 261.4, 76, 800], montana: ['r', 501.8, 769.6, 330.4, 427.5, 76, 760], peces: ['r', 531.1, 977.9, 301.1, 170.4, 76, 920]
  };
  var SUITS = { 'carta-sopas': ['tinta', 'montana'], 'carta-ensaladas': ['bambu', 'pabellon'], 'carta-entradas': ['cana', 'bambu', 'montana'], 'carta-sushi-nori-maki': ['carpa', 'peces'], 'carta-curry-de-tailandia': ['loto'], 'carta-curry-de-india': ['loto', 'nieve'], 'carta-a-la-parrilla': ['hojas', 'tinta'], 'carta-a-fuego-lento-y-al-vapor': ['montana', 'tinta'], 'carta-pad-krapao': ['hojas', 'nieve'], 'carta-arroz-tostado': ['pabellon', 'hojas'], 'carta-salteados': ['bambu', 'pabellon'], 'carta-agridulces': ['ciruelo'], 'carta-pastas-y-chop-suey': ['puente', 'cana'], 'carta-arroces': ['puente', 'montana'], 'carta-acompanamientos': ['cana', 'nieve'], 'carta-ninos': ['peces'], 'carta-postres': ['loto', 'ciruelo'],
    'veg-sopas-y-ensaladas-vegetarianas': ['pabellon', 'bambu'], 'veg-entradas-vegetarianas': ['nieve', 'cana'], 'veg-platos-fuertes-vegetarianos': ['hojas', 'bambu'], 'veg-fideos-y-arroces-vegetarianos': ['puente', 'montana'], 'bebidas-vinos-blancos': ['parra'], 'bebidas-vinos-rojos': ['parra'], 'bebidas-roses': ['parra'], 'bebidas-espumantes': ['parra'], 'bebidas-cocteles-premium-con-inspiracion-asiatica': ['luna'], 'bebidas-cocteles': ['luna', 'bambu'], 'bebidas-sake': ['ciruelo'], 'bebidas-cervezas': ['ciruelo', 'montana'], 'bebidas-infusiones-frias-y-tes-frios-tin-jo': ['ciruelo', 'loto'], 'bebidas-burbujas-tin-jo-sodas-saborizadas': ['peces'], 'bebidas-agua-embotellada': ['peces', 'montana'], 'bebidas-tes': ['te'], 'bebidas-cafes': ['te', 'tinta'] };
  var ANY = ['montana', 'cana', 'bambu', 'nieve', 'pabellon', 'puente', 'ciruelo', 'hojas', 'tinta', 'loto'];
  var WIDE = 512, CAP = 1000, SEP = 40;

  /* ---------- drawings ---------- */
  function svg(w, h, body, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" fill="none" aria-hidden="true">' + body + '</svg>'; }
  function path(d, w) { return '<path d="' + d + '" stroke="currentColor" stroke-width="' + w + '"/>'; }
  function notched(x, y, w, h, k) { return 'M' + (x + k) + ' ' + y + 'H' + (x + w - k) + 'V' + (y + k) + 'H' + (x + w) + 'V' + (y + h - k) + 'H' + (x + w - k) + 'V' + (y + h) + 'H' + (x + k) + 'V' + (y + h - k) + 'H' + x + 'V' + (y + k) + 'H' + (x + k) + 'Z'; }
  function box(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z'; }
  function frame() { /* a plain line, and inside it one with the stepped corners of Chinese windows */
    var k = 19, a = 32, s = 8.500, m = 5.200, W = 832 - 2 * a, H = 1209 - 2 * a;
    return svg(832, 1209, path(box(25.500, 25.500, 781, 1158), 1) + path(notched(a, a, W, H, k), .7) + path([[a + m, a + m], [a + W - m - s, a + m], [a + m, a + H - m - s], [a + W - m - s, a + H - m - s]].map(function (p) { return box(p[0], p[1], s, s); }).join(''), .7), 'lx-frame');
  }
  var KNOT = (function () { /* the endless knot: a cord woven over a square standing on its corner, with a loop at each side */
    var d = '', i, c = 15, s = 3.600, e = 7.200;
    for (i = -1; i <= 1; i++) d += 'M' + (c + i * s) + ' ' + (c - e) + 'V' + (c + e) + 'M' + (c - e) + ' ' + (c + i * s) + 'H' + (c + e);
    d += 'M' + (c - s) + ' ' + (c - e) + 'a1.800 1.800 0 0 1 3.600 0M' + c + ' ' + (c + e) + 'a1.800 1.800 0 0 0 3.600 0M' + (c - e) + ' ' + c + 'a1.800 1.800 0 0 0 0 3.600M' + (c + e) + ' ' + (c - s) + 'a1.800 1.800 0 0 1 0 3.600';
    d += 'M' + (c + s) + ' ' + (c - e) + 'a3.600 3.600 0 1 1 3.600 3.600M' + (c - s) + ' ' + (c + e) + 'a3.600 3.600 0 1 1 -3.600 -3.600M' + (c - e) + ' ' + (c - s) + 'a3.600 3.600 0 1 1 3.600 -3.600M' + (c + e) + ' ' + (c + s) + 'a3.600 3.600 0 1 1 -3.600 3.600';
    return svg(30, 30, '<g transform="rotate(45 15 15)">' + path(d, .95) + '</g>', 'lx-knot');
  })();
  function ink(name, b, cls, small) { /* a painting: a grey picture through which the colour of the box is seen (carta-pdf.js draws it the same way) */
    var u = DIR + name + (small ? '-m' : '') + '.jpg';
    return '<i class="lx-ink' + (cls ? ' ' + cls : '') + '" data-ink="' + u + '" style="left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')"></i>';
  }
  function brush(text, size, gap) { /* written downwards, each character as tall as the brush made it */
    var y = 0, out = '', k = size / 100;
    text.split('').forEach(function (c) { var g = BRUSH[c]; if (!g) return; out += '<path fill="currentColor" transform="translate(0 ' + (y - 50 + g[0] / 2).toFixed(1) + ')" d="' + g[1] + '"/>'; y += g[0] + gap; });
    y = Math.max(1, y - gap); return { h: y * k, html: '<svg class="lx-brush" viewBox="0 0 100 ' + y.toFixed(1) + '" width="' + size + '" height="' + (y * k).toFixed(1) + '" aria-hidden="true">' + out + '</svg>' };
  }
  function scroll(text, x, top, bottom, size, plain) { /* the characters and, below them, the seal of the house, as a painter signs */
    var gap = 13, b = brush(text, size, gap), seal = Math.round(size * .42), room = bottom - top - seal * 1.372 - 16;
    if (b.h > room) { size *= room / b.h; b = brush(text, size, gap); }
    return '<div class="lx-mark" style="left:' + (x - size / 2).toFixed(1) + 'px;top:' + top + 'px">' + b.html + '</div>' + (plain ? '' : ink('sello', [(x - seal / 2).toFixed(1), (top + b.h + 16).toFixed(1), seal, (seal * 1.372).toFixed(1)], 'is-seal', true));
  }

  /* ---------- pages ---------- */
  function build(K, night) {
    var L = K.L, esc = K.esc, S = SAY[K.lang], at = { es: 0, en: 1, zh: 2 }[K.lang], other = K.lang === 'es' ? 'en' : 'es', paper = '<img class="lx-paper" src="' + DIR + (night ? 'papel-noche' : 'papel') + '.jpg" alt="">';
    var cls = 'lx' + (night ? ' is-night' : ''), sheet = function (more, html, attr) { return '<section class="sheet ' + cls + ' ' + more + '"' + (attr || '') + '>' + paper + frame() + html + '</section>'; };

    var Y = window.TINJO_WORDS(K), own = Y.own, word = Y.word, price = Y.price, either = Y.either;
    function and(h) { return h.replace(/&amp;/g, '<span class="lx-and">&amp;</span>'); } /* the & of the other face runs into the next word */
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function signs(it, veg) {
      var m = Y.marks(it), h = '', i;
      for (i = 0; i < m.hot; i++) h += K.icon('hot', 'is-hot');
      if (!veg && m.veg) h += K.icon('veg', 'is-veg');
      if (m.gf) h += '<span class="lx-gf">' + esc(S.gf) + '</span>';
      return h;
    }
    function named(it, veg) {
      var n = and(esc(K.near(word(it, 'n')))), s = signs(it, veg), cut = n.lastIndexOf(' '), tags = '';
      if (s) n = n.slice(0, cut + 1) + '<span class="keep">' + n.slice(cut + 1) + s + '</span>';
      if (it.badge) tags += '<span class="lx-tag">' + esc(K.own(it.badge)) + '</span>';
      (it.t || []).forEach(function (k) { tags += '<span class="lx-tag">' + esc(K.t('tag.' + k).toLowerCase()) + '</span>'; });
      return n + tags;
    }
    function without(id) {
      var o = K.omit(id); if (!o.length) return '';
      return '<p class="lx-v"><i>' + esc(S.without + o.map(function (k) { return S[k]; }).join(S.and)) + '</i></p>';
    }
    function dish(it, said, veg) {
      var o = Y.options(it), w = K.wines(it.id), h;
      h = '<div class="lx-it"><div class="lx-h"><p class="lx-n">' + named(it, veg) + '</p>' + (!o.rows.length ? '<p class="lx-p">' + (o.unit ? '<i>' + esc(o.unit) + '</i>' : '') + price(o.price) + '</p>' : '') + '</div>';
      var d = said ? '' : word(it, 'd'), rice = Y.rice(it); if (d) h += '<p class="lx-d">' + esc(K.near(d)) + '</p>';
      if (rice) h += '<p class="lx-v"><i>' + esc(rice) + '</i></p>';
      if (it.combo) h += '<p class="lx-v"><i>' + esc(either(it.combo.a.o)) + '</i></p><p class="lx-v"><i>' + esc(either(it.combo.b.o)) + '</i></p>';
      else if (o.same) h += '<p class="lx-v">' + o.names.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>';
      else if (o.pair) h += o.rows.map(function (r) { return '<p class="lx-v"><span>' + esc(r.l) + '</span>' + r.p.map(function (x) { return '<span><i>' + esc(x[0]) + '</i><b>' + price(x[1]) + '</b></span>'; }).join('') + '</p>'; }).join('');
      else if (o.rows.length) h += '<p class="lx-v">' + o.rows.map(function (r) { return '<span>' + esc(r.l) + '<b>' + price(r.p[0][1]) + '</b></span>'; }).join('') + '</p>';
      (it.x || []).forEach(function (x) { h += '<p class="lx-v"><span><i>' + esc(L(x.l)) + '</i><b>+' + price(x.p) + '</b></span></p>'; });
      return h + without(it.id) + (w.length ? '<p class="lx-w">' + K.icon('wine', 'is-wine') + w.map(esc).join('<em> · </em>') + '</p>' : '') + '</div>';
    }
    function cellar(it, cols) { /* a wine, and under it where it comes from */
      return '<div class="lx-it lx-r"><div class="lx-cel"><p class="lx-n">' + and(esc(K.near(L(it.n)))) + (it.badge ? '<span class="lx-tag">' + esc(K.own(it.badge)) + '</span>' : '') + '</p>' + (it.d ? '<p class="lx-d">' + esc(K.near(L(it.d))) + '</p>' : '') + '</div>' + cols.map(function (c, k) {
        var x = it.v.filter(function (z) { return z.l ? z.l.es === c.es : k === cols.length - 1; })[0]; return '<p class="lx-p lx-t">' + (x ? price(x.p) : '') + '</p>';
      }).join('') + '</div>';
    }

    function glasses() { /* half glass, glass, bottle: the same three columns for every wine */
      var c = []; K.cats().filter(function (x) { return /vinos|roses|espumantes/.test(x.id); }).forEach(function (x) { K.items(x.id).forEach(function (i) { i.v.forEach(function (v) { if (v.l && !c.some(function (z) { return z.es === v.l.es; })) c.push(v.l); }); }); });
      return c.length > 1 && c.length < 4 ? c : null;
    }
    /* one section: its title, the title when it goes on in the next page, and its pieces */
    function section(id) {
      var c = K.cat(id), its = K.items(id), veg = c.g === 'veg', small = its.length < 3 && c.g !== 'carta' && c.g !== 'veg', say = Y.intro(id);
      var bare = its.length > 3 && its.every(function (i) { return i.v.length === 1 && i.v[0].p == null && !i.d; }), cols = /vinos|roses|espumantes/.test(id) ? glasses() : c.g === 'alcohol' ? K.wineCols(its) : null, d0 = its[0].d && its[0].d.es;
      var said = its.length > 2 && !!d0 && its.every(function (i) { return i.d && i.d.es === d0 && !own(i); }), body;
      var th = cols ? '<div class="lx-it lx-r" style="padding-bottom:5px"><p class="lx-cel"></p>' + cols.map(function (x) { return '<p class="lx-t lx-th">' + (its.some(function (i) { return i.v.some(function (v) { return v.l && v.l.es === x.es && v.p != null; }); }) ? esc(L(x).replace('1/2', '½')) : '') + '</p>'; }).join('') + '</div>' : '';
      var alt = c.n[other] && c.n[other] !== L(c.n) ? c.n[other] : '';
      var top = function (h2, more, text) {
        var n = h2.length * (K.lang === 'zh' ? 2 : 1);
        return '<div class="lx-c ' + more + '"><h2 class="' + (n < 13 ? 'is-l' : n < 25 ? 'is-m' : 'is-s') + '">' + esc(K.near(h2)) + '</h2>' + (more === 'is-again' ? '' : '<p class="lx-alt">' + (alt ? '<span lang="' + other + '">' + esc(alt) + '</span>' : '') + '<i></i>' + KNOT + '</p>') + (text ? '<p class="lx-say">' + esc(text) + '</p>' : '') + '</div>';
      };
      if (bare) body = ['<div class="lx-it"><p class="lx-run">' + its.map(function (i) { return '<span>' + esc(L(i.n)) + ((i.t || []).length ? '<span class="lx-tag">' + i.t.map(function (k) { return esc(K.t('tag.' + k).toLowerCase()); }).join(', ') + '</span>' : '') + '</span>'; }).join('<em> · </em>') + '</p><p class="lx-d">' + esc(S.ask) + '</p></div>'];
      else body = its.map(function (i) { return cols ? cellar(i, cols) : dish(i, said, veg); });
      if (K.plan.notes[id]) body.push('<div class="lx-it lx-note">' + KNOT + '<p>' + esc(FINE.notes[id] ? FINE.notes[id][at] : L(K.plan.notes[id])) + '</p></div>');
      return { id: id, name: L(c.n), ids: its.map(function (i) { return i.id; }), head: top(L(c.n), small ? 'is-small' : '', say) + th, again: top(S.again.replace('{n}', L(c.n)), 'is-again', '') + th, body: body };
    }
    /* where each page ends: the cheapest set of breaks, so no page is left nearly empty and no dish stands alone */
    function flow(list) {
      var all = [], hs = K.size(cls, WIDE, list.map(function (s) { return s.head; })), as = K.size(cls, WIDE, list.map(function (s) { return s.again; }));
      list.forEach(function (s, c) { var h = K.size(cls, WIDE, s.body); s.body.forEach(function (b, k) { all.push({ c: c, k: k, n: s.body.length, h: h[k], html: b }); }); });
      var n = all.length, best = [], to = [], i, j; best[n] = 0;
      for (i = n - 1; i >= 0; i--) {
        var h = 0; best[i] = Infinity;
        for (j = i; j < n; j++) {
          var x = all[j], next = all[j + 1], bad = 12;
          h += x.h + (x.k === 0 ? hs[x.c] + (j > i ? SEP : 0) : j === i ? as[x.c] : 0);
          if (h > CAP && j > i) break;
          if (next && next.k) { if (x.k === 0) bad += 400; if (next.n - next.k < 2) bad += 200; bad += 12; }
          bad += Math.pow(Math.max(0, CAP - h) / CAP, 2) * (next ? 70 : 14);
          if (bad + best[j + 1] < best[i]) { best[i] = bad + best[j + 1]; to[i] = j + 1; }
        }
      }
      var pages = []; for (i = 0; i < n; i = to[i]) pages.push(all.slice(i, to[i]));
      return pages.map(function (p) {
        var h = 0, joins = 0, starts = [], size = {}, y = 0; p.forEach(function (x, k) { h += x.h; size[list[x.c].id] = (size[list[x.c].id] || 0) + x.h; if (x.k === 0) { h += hs[x.c]; if (k) { h += SEP; joins++; } } else if (!k) h += as[x.c]; });
        var free = Math.max(0, CAP - h), air = Math.min(8, free * .6 / p.length), sep = SEP + (joins ? Math.min(44, (free - air * p.length) / joins) : 0);
        var html = p.map(function (x, k) {
          if (x.k === 0) { y += k ? sep : 0; starts.push({ id: list[x.c].id, y: y }); y += hs[x.c]; } else if (!k) y += as[x.c];
          y += x.h + air;
          return (x.k === 0 ? '<div style="padding-top:' + (k ? sep : 0).toFixed(1) + 'px">' + list[x.c].head + '</div>' : k ? '' : list[x.c].again) + '<div style="padding-bottom:' + air.toFixed(1) + 'px">' + x.html + '</div>';
        }).join('');
        return { starts: starts, size: size, html: html };
      });
    }
    function foot(html, k, part) {
      var key = '', add = function (i, s) { key += '<span class="lx-key">' + i + esc(s) + '</span>'; };
      if (html.indexOf('is-wine') > -1) add(K.icon('wine', 'is-wine'), S.wine);
      if (html.indexOf('is-hot') > -1) add(K.icon('hot', 'is-hot'), K.own('hot'));
      if (html.indexOf('is-veg') > -1) add(K.icon('veg', 'is-veg'), K.own('veg'));
      if (html.indexOf('lx-gf') > -1) add('<span class="lx-gf">' + esc(S.gf) + '</span>', S.gfl);
      return '<footer class="lx-foot"><p>' + (key ? key + '<br>' : '') + esc(S.price) + (part === 'bar' ? ' ' + esc(K.t('fine.age')) : '') + '</p><b>' + k + '</b></footer>';
    }

    /* what the brush writes on a page: each section's characters beside its own title, where the painting leaves the paper free */
    function marks(f, n) {
      var a = ART[n], alone = f.starts.length === 1 && Object.keys(f.size).length === 1, put = [], lost = 0;
      f.starts.slice().sort(function (p, q) { return f.size[q.id] - f.size[p.id]; }).forEach(function (s) {
        var text = MARK[s.id]; if (!text) return;
        var size = f.size[s.id] < 150 ? 58 : text.length > 3 ? 70 : text.length > 2 ? 78 : 88, h = brush(text, size, 13).h + size * .577 + 16, y = 76 + s.y, top = Math.min(Math.max(y, a[5]), a[6] - h);
        if ((!alone && Math.abs(top - y) > 44) || top < a[5] || put.some(function (z) { return top < z.y + z.h + 22 && z.y < top + h + 22; })) { lost += f.size[s.id]; return; }
        put.push({ text: text, size: size, y: top, h: h });
      });
      return { put: put, lost: lost };
    }
    /* the painting of a page: one that suits its sections; the few that suit a single page go there first, and none returns too soon */
    var used = [], times = {}, wanted = {};
    function paint(f) {
      var all = 0, seen = {}, best = null, low = Infinity; Object.keys(f.size).forEach(function (k) { all += f.size[k]; });
      Object.keys(f.size).forEach(function (id) { (SUITS[id] || []).forEach(function (n, i) { var v = i * 1.5 - 4 * f.size[id] / all; if (!(n in seen) || v < seen[n]) seen[n] = v; }); });
      ANY.forEach(function (n, i) { if (!(n in seen)) seen[n] = 5 + i * .3; });
      Object.keys(seen).forEach(function (n) {
        var ago = used.length - used.lastIndexOf(n), v = seen[n] + (wanted[n] || 0) * .7 + (times[n] || 0) * 1.6 + (times[n] && ago < 4 ? 9 : 0) + (used.length && ART[used[used.length - 1]][0] === ART[n][0] ? .8 : 0) + 3 * marks(f, n).lost / all;
        if (v < low) { low = v; best = n; }
      });
      used.push(best); times[best] = (times[best] || 0) + 1;
      var a = ART[best];
      return { side: a[0], html: ink(best === 'luna' && night ? 'luna-n' : best, a.slice(1, 5)) + marks(f, best).put.map(function (m) { return scroll(m.text, a[0] === 'l' ? 128 : 708, +m.y.toFixed(1), 1160, m.size); }).join('') };
    }
    var OPEN = { /* the page that opens each part: a landscape and a verse, which is read from right to left */
      carta: function () { return ink('luna-oro', [452, 366, 236, 236], 'is-gold') + ink('niebla', [0, 443.2, 832.1, 765.7]) + scroll('人间有味是清欢', 742, 88, 640, 66); },
      veg: function () { return ink('jardin', [40.7, 402, 763.9, 977.9]) + scroll('可使食无肉', 752, 84, 430, 56, true) + scroll('不可居无竹', 686, 84, 430, 56); },
      bar: function () { return ink(night ? 'luna-gn' : 'luna-g', [251.8, 46.4, 580.4, 1162.5]) + scroll('举杯邀明月', 118, 556, 960, 72); }
    };

    var pages = [], toc = [], known = {};
    PARTS.forEach(function (p) { p.cats.forEach(function (c) { known[c] = 1; }); });
    var parts = PARTS.map(function (p) {
      var ids = p.cats.concat(K.cats().filter(function (c) { return !known[c.id] && p.g.indexOf(c.g) > -1; }).map(function (c) { return c.id; })).filter(function (c) { return K.cat(c) && K.items(c).length; }), secs = ids.map(section), names = {};
      secs.forEach(function (s) { names[s.id] = s.name; });
      return { id: p.id, names: names, flow: ids.length ? flow(secs) : [] };
    }).filter(function (p) { return p.flow.length; });
    parts.forEach(function (p) { p.flow.forEach(function (f) { var here = {}; Object.keys(f.size).forEach(function (id) { (SUITS[id] || []).forEach(function (n) { here[n] = 1; }); }); Object.keys(here).forEach(function (n) { wanted[n] = (wanted[n] || 0) + 1; }); }); });
    parts.forEach(function (p) {
      var q = S.parts[p.id], t = { n: q[0], p: pages.length + 3, list: [] }; toc.push(t);
      var h2 = esc(K.near(q[0])), tall = K.size(cls, 560, ['', ' class="is-one"'].map(function (c) { return '<div class="lx-open-t" style="position:static"><h2' + c + '>' + h2 + '</h2></div>'; })); /* a title that only just breaks in two is set a little smaller, on one line */
      pages.push(sheet('lx-open', OPEN[p.id]() + '<div class="lx-open-t"><h2' + (tall[1] < 100 && tall[0] > 100 ? ' class="is-one"' : '') + '>' + h2 + '</h2><p class="lx-alt"><i></i>' + KNOT + '</p><p class="lx-open-p">' + esc(q[1]) + '</p><p class="lx-verse">' + esc(q[2]) + '<br><span>' + esc(q[3]) + '</span></p></div>', ' data-part="' + p.id + '"'));
      p.flow.forEach(function (f) {
        var k = pages.length + 3, art = paint(f); f.starts.forEach(function (c) { t.list.push({ n: p.names[c.id], p: k }); });
        pages.push(sheet('is-' + art.side, art.html + '<div class="lx-body">' + f.html + '</div>' + foot(f.html, k, p.id)));
      });
    });
    var cover = sheet('lx-cover', (night ? ink('luna-gn', [251.8, 46.4, 580.4, 1162.5]) : ink('luna-oro', [386, 196, 406, 406], 'is-gold') + ink('viento', [0.0, 253.2, 720.0, 955.7])) + ink('oro', [0, 0, 832, 1209], 'is-gold') +
      '<div class="lx-cov"><h1>' + esc(S.cover).replace(' ', '<br>') + '</h1><p class="lx-alt"><i></i>' + KNOT + '</p><p class="lx-sub">' + esc(S.sub) + '</p></div>' + ink('sello', night ? [64, 962, 118, 162] : [650, 962, 118, 162], 'is-seal'));
    var front = sheet('lx-front', ink('ciruelo-g', [438.9, 23.2, 393.2, 588.6]) + '<div class="lx-hi"><h2>' + esc(S.hi) + '</h2><p class="lx-alt"><i></i>' + KNOT + '</p><div class="lx-letter">' + S.letter.map(function (x) { return '<p>' + esc(K.near(x)) + '</p>'; }).join('') + '<p class="lx-sign">' + esc(K.near(S.sign)) + '</p></div></div>' +
      '<div class="lx-toc">' + toc.map(function (t) { return '<div><h3>' + esc(t.n) + '</h3><ol>' + t.list.map(function (x) { return '<li data-goto="' + x.p + '"><span>' + esc(K.near(x.n)) + '</span><b>' + x.p + '</b></li>'; }).join('') + '</ol></div>'; }).join('') + '</div>');
    var comma = K.lang === 'zh' ? '，' : ', ', works = WORKS.map(function (w) { var who = K.lang === 'zh' ? w[1] : typeof w[0] === 'string' ? w[0] : w[0][at]; return '<li>' + esc(who) + comma + '<span>' + esc(w[2][at]) + '</span>' + comma + esc(w[3][at]) + '</li>'; }).join('');
    var back = sheet('lx-back', ink('enso', [206, 92, 420, 420]) + ink('sello', [361, 226, 110, 151], 'is-seal') + '<p class="lx-back-a">' + S.back.map(esc).join('<br>') + '</p><p class="lx-back-b">' + esc(S.thanks) + '</p><div class="lx-works"><h3>' + esc(S.arts) + '</h3><p>' + esc(S.from) + '</p><ul>' + works + '</ul></div>');
    return { html: cover + front + pages.join('') + back, photos: 0 };
  }

  function design(night) {
    return { w: 832, h: 1209, faces: FACES, zh: CHINESE, zhCss: 'Noto+Serif+SC:wght@400', fonts: ['500 60px "LX Display"', '500 40px "LX Title"', '500 20px "LX Name"', '400 16px "LX Text"', '400 16px "LX Slant"'], draw: function (K) { return build(K, night); } };
  }
  ALL['lujo'] = design(false);
  ALL['lujo-noche'] = design(true);
})();
