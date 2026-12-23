/* Tin Jo — festive dress for the site: 18 themes, from Año Nuevo to Navidad, and the restaurant's own events.
   Everything here is laid on top of the page and lets every tap through, so no block of the layout moves.
   Every season is OFF until someone turns it on in admin.html (Fechas especiales).
   To look at one without turning it on: index.html?season=navidad&intro=0
   Each theme has three pictures in assets/seasons/ (tools/build_seasons.py): the wreath around the plate of the
   home page, the ornament that hangs in place of the lamp, and what the logo wears. Garlands are drawn here.
   The dates come from the family's calendar of 2027–2036, grouped: one theme for one date, whatever the country. */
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

  var STAR = 'M0-5 1.300-1.600 5-1.500 2.100.700 3.100 4.200 0 2.100-3.100 4.200-2.100.700-5-1.500-1.300-1.600z';
  function posies(stem, c1, m1, c2, m2) {
    return { w: 132, h: 30, a: svg(132, 30, '<path d="M0 2C33 14 99 14 132 2" fill="none" stroke="' + stem + '" stroke-width="1.700"/>' + flower(20, 12, 8, c1, m1) + flower(112, 11, 8, c1, m1)), b: svg(132, 30, flower(66, 17, 9, c2, m2)) };
  }
  function sprigs(c1, c2, c3) {
    function leaf(x, y, deg, c) { return '<path transform="translate(' + x + ' ' + y + ') rotate(' + deg + ')" d="M0 0q5 6 0 15q-5-9 0-15z" fill="' + c + '"/>'; }
    var d = '', k;
    for (k = 0; k < 9; k++) { var x = 7 + k * 14.6, y = 2 + 9 * (1 - Math.pow((x - 66) / 66, 2)); d += leaf(x, y, 24, k % 2 ? c1 : c2) + leaf(x + 3, y, -26, k % 3 ? c1 : c3); }
    return { w: 132, h: 30, a: svg(132, 30, '<path d="M0 2C33 14 99 14 132 2" fill="none" stroke="' + c3 + '" stroke-width="1.600"/>' + d), b: null };
  }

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
    stars: function () {
      function st(x, y, r, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + r + ')" d="' + STAR + '" fill="' + c + '"/>'; }
      return { w: 132, h: 30, a: svg(132, 30, '<path d="M0 2C33 13 99 13 132 2" fill="none" stroke="#B39A68" stroke-width="1.500"/>' + st(18, 13, 1.5, '#E8BC4E') + st(84, 17, 1.5, '#E8BC4E')), b: svg(132, 30, st(50, 17, 1.8, '#F3E3B4') + st(116, 13, 1.4, '#F3E3B4')) };
    },
    pennants: function () {
      function tri(x, y, c) { return '<path d="M' + (x - 11) + ' ' + y + 'h22l-11 18z" fill="' + c + '"/>'; }
      return { w: 156, h: 32, a: svg(156, 32, '<path d="M0 2C39 15 117 15 156 2" fill="none" stroke="#E9E2CF" stroke-width="1.600"/>' + tri(16, 6, '#D9432F') + tri(47, 10, '#F0B323') + tri(78, 11.5, '#3E9BD1') + tri(109, 10, '#4FA06A') + tri(140, 6, '#EE8C2F')), b: null };
    },
    leaves: function () { return sprigs('#6C9A4A', '#8DB560', '#4F7A3A'); },
    palms: function () { return sprigs('#A9B46A', '#D8CF9A', '#8C7FB8'); },
    blossom: function () { return posies('#8A6A5A', '#F3C3CF', '#C2566B', '#FBE9EC', '#D98A9A'); },
    jasmine: function () { return posies('#5E8A4E', '#FFFFFF', '#F0C23A', '#F7E9EE', '#E27C96'); },
    marigold: function () { return posies('#5E8A4E', '#EE8C2F', '#B4541A', '#F5C33B', '#C4551C'); },
    glow: function () {
      return { w: 150, h: 36, a: svg(150, 36, '<path d="M0 1C37 11 113 11 150 1" fill="none" stroke="#B39A68" stroke-width="1.600"/>' + lantern(38, 9, '#F2E3B8', '#B39A68')), b: svg(150, 36, lantern(112, 9, '#F0C877', '#B39A68')) };
    },
    flowers: function () {
      return { w: 132, h: 30, a: svg(132, 30, '<path d="M0 2C33 14 99 14 132 2" fill="none" stroke="#5E8A4E" stroke-width="1.800"/><path d="M38 11q6 6 12 3-6-6-12-3zM98 12q-6 7-13 4 6-7 13-4z" fill="#5E8A4E"/>' + flower(20, 12, 8, '#B66BB4', '#F0D36A') + flower(112, 11, 8, '#B66BB4', '#F0D36A')), b: svg(132, 30, flower(66, 17, 9, '#F1E6EF', '#E3A93A')) };
    }
  };

  /* ---------- the themes. Fixed dates are month-day and repeat every year; the others move, and carry their own table
     (the day itself, 2027–2036) with how many days before and after it the page stays dressed.
     main: the day itself, which nobody else takes. rank: when two still meet, the higher one shows; Costa Rica's own dates
     come first. ---------- */
  var DEFS = [
    { id: 'anonuevo', name: { es: 'Año Nuevo', en: 'New Year', zh: '新年' }, from: '12-27', to: '01-06', main: ['12-31', '01-01'], rank: 90, fall: 'fireworks', garland: 'stars', bar: '#1B2440', wall: '#26325A',
      title: { es: 'Feliz<br>Año Nuevo.', en: 'Happy<br>New Year.', zh: '新年<br>快乐。' },
      text: { es: 'Feliz Año Nuevo de parte de la familia Tin Jo.', en: 'Happy New Year from the Tin Jo family.', zh: 'Tin Jo 全家祝您新年快乐。' } },
    { id: 'lunar', name: { es: 'Año Nuevo Chino', en: 'Chinese New Year', zh: '春节' }, days: { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28' }, before: 7, after: 14, core: 1, rank: 75,
      fall: 'redgold', garland: 'lanterns', bar: '#7A1510', wall: '#9C1F17',
      title: { es: 'Feliz Año<br>Nuevo Chino.', en: 'Happy Chinese<br>New Year.', zh: '新春快乐，<br>恭喜发财。' },
      text: { es: 'Feliz Año Nuevo Chino. Que no falte nada en su mesa.', en: 'Happy Chinese New Year. May your table never want for anything.', zh: '新春快乐，恭喜发财，年年有余！' } },
    { id: 'valentin', name: { es: 'San Valentín', en: 'Valentine’s Day', zh: '情人节' }, from: '02-11', to: '02-14', rank: 78, fall: 'hearts', garland: 'hearts', bar: '#5A1A27', wall: '#7A2338',
      title: { es: 'Feliz<br>San Valentín.', en: 'Happy<br>Valentine’s.', zh: '情人节<br>快乐。' },
      text: { es: 'Feliz día del amor y la amistad.', en: 'Happy Valentine’s Day.', zh: '情人节快乐。' } },
    { id: 'holi', name: { es: 'Holi, la fiesta de los colores', en: 'Holi, festival of colours', zh: '洒红节' }, days: { 2027: '03-22', 2028: '03-11', 2029: '03-01', 2030: '03-20', 2031: '03-09', 2032: '03-27', 2033: '03-16', 2034: '03-05', 2035: '03-24', 2036: '03-12' }, before: 4, after: 1, rank: 62,
      fall: 'powder', garland: 'marigold', bar: '#43205C', wall: '#5B2B7A',
      title: { es: 'Feliz<br>Holi.', en: 'Happy<br>Holi.', zh: '洒红节<br>快乐。' },
      text: { es: 'Feliz Holi. Que su mesa se llene de colores.', en: 'Happy Holi. May your table be full of colour.', zh: '洒红节快乐，愿您的餐桌缤纷多彩。' } },
    { id: 'hanami', name: { es: 'Cerezos en flor', en: 'Cherry blossom season', zh: '樱花季' }, from: '03-29', to: '04-09', main: [], rank: 40, fall: 'sakura', garland: 'blossom', bar: '#5A2A3A', wall: '#8A4A5C',
      title: { es: 'Cerezos<br>en flor.', en: 'Cherry trees<br>in bloom.', zh: '樱花<br>盛开。' },
      text: { es: 'Es la temporada de los cerezos en Japón. Venga a celebrarla.', en: 'It is cherry blossom season in Japan. Come and celebrate it.', zh: '日本樱花季到了，欢迎来店同庆。' } },
    { id: 'santa', name: { es: 'Semana Santa y Pascua', en: 'Holy Week and Easter', zh: '圣周与复活节' }, days: { 2027: '03-28', 2028: '04-16', 2029: '04-01', 2030: '04-21', 2031: '04-13', 2032: '03-28', 2033: '04-17', 2034: '04-09', 2035: '03-25', 2036: '04-13' }, before: 3, after: 0, rank: 84,
      fall: 'none', garland: 'palms', bar: '#35244A', wall: '#4C3666',
      title: { es: 'Felices<br>Pascuas.', en: 'Happy<br>Easter.', zh: '复活节<br>快乐。' },
      text: { es: 'Que tenga una buena Semana Santa en familia.', en: 'Wishing you a good Easter with your family.', zh: '祝您与家人复活节快乐。' } },
    { id: 'songkran', name: { es: 'Songkran, año nuevo tailandés', en: 'Songkran, Thai New Year', zh: '宋干节（泰国新年）' }, from: '04-11', to: '04-15', main: ['04-13'], rank: 64, fall: 'drops', garland: 'jasmine', bar: '#0C4650', wall: '#126472',
      title: { es: 'Feliz<br>Songkran.', en: 'Happy<br>Songkran.', zh: '宋干节<br>快乐。' },
      text: { es: 'Feliz Songkran, el año nuevo tailandés.', en: 'Happy Songkran, the Thai New Year.', zh: '宋干节快乐，泰国新年快乐。' } },
    { id: 'dragon', name: { es: 'Festival del Bote del Dragón', en: 'Dragon Boat Festival', zh: '端午节' }, days: { 2027: '06-09', 2028: '05-28', 2029: '06-16', 2030: '06-05', 2031: '06-24', 2032: '06-12', 2033: '06-01', 2034: '06-20', 2035: '06-10', 2036: '05-30' }, before: 5, after: 1, rank: 66,
      fall: 'leaves', garland: 'leaves', bar: '#0F3D30', wall: '#17594A',
      title: { es: 'Fiesta del<br>Bote Dragón.', en: 'Dragon Boat<br>Festival.', zh: '端午<br>安康。' },
      text: { es: 'Celebramos el Festival del Bote del Dragón.', en: 'We are celebrating the Dragon Boat Festival.', zh: '端午安康，阖家幸福。' } },
    { id: 'padre', name: { es: 'Día del Padre', en: 'Father’s Day (Costa Rica)', zh: '父亲节（哥斯达黎加）' }, days: { 2027: '06-20', 2028: '06-18', 2029: '06-17', 2030: '06-16', 2031: '06-15', 2032: '06-20', 2033: '06-19', 2034: '06-18', 2035: '06-17', 2036: '06-15' }, before: 4, after: 0, rank: 86,
      fall: 'stars', garland: 'lights', bar: '#1B2F42', wall: '#27435C',
      title: { es: 'Feliz día,<br>papá.', en: 'Happy<br>Father’s Day.', zh: '父亲节<br>快乐。' },
      text: { es: 'Feliz Día del Padre. Tráigalo a su mesa favorita.', en: 'Happy Father’s Day. Bring him to his favourite table.', zh: '父亲节快乐，带爸爸来他最爱的餐桌。' } },
    { id: 'madre', name: { es: 'Día de la Madre', en: 'Mother’s Day (Costa Rica)', zh: '母亲节（哥斯达黎加）' }, from: '08-10', to: '08-15', rank: 88, fall: 'petals', garland: 'flowers', bar: '#3F1E44', wall: '#5C2F63',
      title: { es: 'Feliz día,<br>mamá.', en: 'Happy<br>Mother’s Day.', zh: '母亲节<br>快乐。' },
      text: { es: 'Feliz Día de la Madre. Hoy cocinamos nosotros.', en: 'Happy Mother’s Day. Today we do the cooking.', zh: '母亲节快乐。今天由我们来下厨。' } },
    { id: 'nino', name: { es: 'Día del Niño y la Niña', en: 'Children’s Day (Costa Rica)', zh: '儿童节（哥斯达黎加）' }, from: '09-06', to: '09-09', rank: 80, fall: 'confetti', garland: 'pennants', bar: '#174A70', wall: '#1F6596',
      title: { es: 'Feliz día,<br>niños.', en: 'Happy<br>Kids’ Day.', zh: '儿童节<br>快乐。' },
      text: { es: 'Feliz Día del Niño y la Niña. El área de juegos los espera.', en: 'Happy Children’s Day. The play area is waiting.', zh: '儿童节快乐，儿童区等着小朋友们。' } },
    { id: 'independencia', name: { es: '15 de setiembre', en: 'Independence Day (15 September)', zh: '哥斯达黎加独立日（9月15日）' }, from: '09-10', to: '09-15', rank: 89, fall: 'tricolor', garland: 'flags', bar: '#0C2D6B', wall: '#8E1B26',
      title: { es: '¡Viva<br>Costa Rica!', en: 'Long live<br>Costa Rica!', zh: '哥斯达黎加<br>独立日快乐！' },
      text: { es: '¡Que viva Costa Rica! Celebre la Independencia con nosotros.', en: 'Long live Costa Rica! Celebrate Independence Day with us.', zh: '哥斯达黎加万岁！与我们一起庆祝独立日。' } },
    { id: 'luna', name: { es: 'Festival de la Luna', en: 'Moon Festival', zh: '中秋节' }, days: { 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19', 2033: '09-08', 2034: '09-27', 2035: '09-16', 2036: '10-04' }, before: 6, after: 5, rank: 70,
      fall: 'osmanthus', garland: 'glow', bar: '#17233F', wall: '#22345C',
      title: { es: 'Feliz Fiesta<br>de la Luna.', en: 'Happy Moon<br>Festival.', zh: '中秋<br>快乐。' },
      text: { es: 'Feliz Festival de la Luna. Reúna a los suyos alrededor de la mesa.', en: 'Happy Moon Festival. Gather your people around the table.', zh: '中秋快乐，花好月圆，阖家团圆。' } },
    { id: 'vegetariana', name: { es: 'Días vegetarianos', en: 'Vegetarian days', zh: '素食节' }, from: '10-01', to: '10-12', main: [], rank: 50, fall: 'leaves', garland: 'leaves', bar: '#29401F', wall: '#3C5A2C',
      title: { es: 'Días<br>vegetarianos.', en: 'Vegetarian<br>days.', zh: '素食<br>时节。' },
      text: { es: 'Octubre empieza en verde: conozca nuestra carta vegetariana.', en: 'October starts green: see our vegetarian menu.', zh: '十月从素食开始，欢迎品尝我们的素食菜单。' } },
    { id: 'diwali', name: { es: 'Diwali, la fiesta de las luces', en: 'Diwali, festival of lights', zh: '排灯节' }, days: { 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26', 2031: '11-14', 2032: '11-02', 2033: '10-22', 2034: '11-10', 2035: '10-30', 2036: '10-18' }, before: 6, after: 1, rank: 72,
      fall: 'embers', garland: 'marigold', bar: '#4A1740', wall: '#6E2460',
      title: { es: 'Feliz<br>Diwali.', en: 'Happy<br>Diwali.', zh: '排灯节<br>快乐。' },
      text: { es: 'Feliz Diwali. Que nunca le falte luz.', en: 'Happy Diwali. May you never be without light.', zh: '排灯节快乐，愿光明常伴您。' } },
    { id: 'halloween', name: { es: 'Halloween', en: 'Halloween', zh: '万圣节' }, from: '10-26', to: '10-31', rank: 76, fall: 'bats', garland: 'web', bar: '#2B1608', wall: '#3C1F4E',
      title: { es: 'Feliz<br>Halloween.', en: 'Happy<br>Halloween.', zh: '万圣节<br>快乐。' },
      text: { es: 'Feliz Halloween. Venga disfrazado: la mesa está lista.', en: 'Happy Halloween. Come in costume: your table is ready.', zh: '万圣节快乐！欢迎装扮前来，餐桌已为您备好。' } },
    { id: 'krathong', name: { es: 'Loy Krathong, faroles de Tailandia', en: 'Loy Krathong, Thai lantern festival', zh: '水灯节' }, days: { 2027: '11-13', 2028: '11-01', 2029: '11-20', 2030: '11-10', 2031: '11-29', 2032: '11-17', 2033: '11-06', 2034: '11-25', 2035: '11-14', 2036: '11-02' }, sure: 2029, before: 4, after: 1, rank: 60,
      fall: 'skylanterns', garland: 'glow', bar: '#12294A', wall: '#1B3D6B',
      title: { es: 'Feliz Loy<br>Krathong.', en: 'Happy Loy<br>Krathong.', zh: '水灯节<br>快乐。' },
      text: { es: 'Feliz Loy Krathong, la noche de los faroles en Tailandia.', en: 'Happy Loy Krathong, Thailand’s night of lanterns.', zh: '水灯节快乐，愿好运随灯而来。' } },
    { id: 'navidad', name: { es: 'Navidad', en: 'Christmas', zh: '圣诞节' }, from: '12-01', to: '12-26', main: ['12-24', '12-25'], rank: 90, fall: 'snow', garland: 'lights', bar: '#123A2C', wall: '#7A1B17',
      title: { es: 'Feliz<br>Navidad.', en: 'Merry<br>Christmas.', zh: '圣诞<br>快乐。' },
      text: { es: 'Feliz Navidad de parte de la familia Tin Jo.', en: 'Merry Christmas from the Tin Jo family.', zh: 'Tin Jo 全家祝您圣诞快乐。' } }
  ];
  var FALLS = ['snow', 'fireworks', 'confetti', 'redgold', 'tricolor', 'hearts', 'petals', 'sakura', 'osmanthus', 'leaves', 'drops', 'powder', 'embers', 'skylanterns', 'stars', 'bats', 'none'];
  var BARS = ['#123A2C', '#7A1510', '#5A1A27', '#0C2D6B', '#1B2440', '#0C4650', '#3F1E44', '#29401F', '#2B1608', '#3D2814'];
  var SWITCHES = ['title', 'ring', 'hang', 'hat', 'garland', 'fall', 'bar', 'greet'];
  var KNOWN = {};
  DEFS.forEach(function (d) { KNOWN[d.id] = d; });

  function add(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function span(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }

  /* the built-in themes with the restaurant's choices laid over them, then its own events */
  function list(settings) {
    settings = settings || {};
    var out = DEFS.map(function (d) {
      var s = (settings.items || {})[d.id] || {}, x = {}, k;
      for (k in d) x[k] = d[k];
      x.look = d.id;
      x.on = s.on === true;
      if (!d.days) { if (s.from) x.from = s.from; if (s.to) x.to = s.to; }
      x.amount = s.amount || 2;
      x.show = {}; SWITCHES.forEach(function (k) { x.show[k] = !s.show || s.show[k] !== false; });
      if (s.text) x.text = { es: s.text.es || d.text.es, en: s.text.en || d.text.en, zh: s.text.zh || d.text.zh };
      x.art = s.art || '';
      return x;
    });
    (settings.custom || []).forEach(function (s) {
      if (!s || !s.id) return;
      var x = { custom: true, id: s.id, rank: 99, name: s.name || { es: '' }, from: s.from, to: s.to, on: s.on === true, amount: s.amount || 2, text: s.text || {}, art: s.art || '',
        look: KNOWN[s.look] ? s.look : '', wall: KNOWN[s.look] ? KNOWN[s.look].wall : '',
        fall: FALLS.indexOf(s.fall) > -1 ? s.fall : 'stars', garland: GARLAND[s.garland] ? s.garland : 'lights', bar: BARS.indexOf(s.bar) > -1 ? s.bar : BARS[4], show: {} };
      SWITCHES.forEach(function (k) { x.show[k] = !s.show || s.show[k] !== false; });
      out.push(x);
    });
    return out;
  }
  /* the dates of a theme nearest to a day: { from, to } in full, the one running or the next one */
  function range(s, iso) {
    var y = +iso.slice(0, 4), best = null;
    if (s.from && s.from.length === 10) return { from: s.from, to: s.to && s.to >= s.from ? s.to : s.from };
    [y - 1, y, y + 1].forEach(function (yy) {
      var r;
      if (s.days) { if (!s.days[yy]) return; var d = yy + '-' + s.days[yy]; r = { from: add(d, -s.before), to: add(d, s.after), day: d, about: !!s.sure && yy > s.sure }; }
      else {
        if (!s.from || !s.to) return;
        r = { from: yy + '-' + s.from, to: (s.to < s.from ? yy + 1 : yy) + '-' + s.to };
      }
      if (r.to >= iso && (!best || r.from < best.from)) best = r;
    });
    return best;
  }
  /* one theme a day: the restaurant's own events first, then whoever has its main day today, then by rank */
  function weight(s, r, iso) {
    if (s.custom) return 500;
    if (s.days ? iso === r.day : (s.main || [s.to]).indexOf(iso.slice(5)) > -1) return 200 + s.rank;
    return s.core && Math.abs(span(r.day, iso)) <= s.core ? 95 : s.rank;
  }
  /* a theme switched on by hand in admin.html goes first, whatever the date: settings.pick = { id, from, until }.
     Without one, the calendar decides among the themes that are allowed to come out by themselves. */
  function picked(settings, iso) {
    var p = (settings || {}).pick;
    if (!p || !p.id || (p.from && iso < p.from) || (p.until && iso > p.until)) return null;
    return list(settings).filter(function (s) { return s.id === p.id; })[0] || null;
  }
  function active(settings, iso) {
    var best = picked(settings, iso), top = -1;
    if (best) return best;
    list(settings).forEach(function (s) {
      if (!s.on) return;
      var r = range(s, iso);
      if (!r || iso < r.from || iso > r.to) return;
      var w = weight(s, r, iso);
      if (w > top) { top = w; best = s; }
    });
    return best;
  }
  function pic(s, kind) { return s.look ? 'assets/seasons/' + s.look + '-' + kind + '.webp' : ''; }
  window.TINJO_SEASONS = { defs: DEFS, falls: FALLS, bars: BARS, switches: SWITCHES, garlands: GARLAND, pic: pic, list: list, range: range, active: active, picked: picked, uri: uri };

  /* ---------- on the page ---------- */
  if (document.body.hasAttribute('data-no-season')) return;
  var LIVE = window.TINJO_LIVE;
  var root = document.documentElement;
  var calm = /[?&]motion=0(&|$)/.test(location.search);
  var small = window.matchMedia('(max-width: 720px)').matches;
  var on = null, parts = [], stopFall = null, now = null;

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
    ['data-season', 'data-season-ring', 'data-season-hang', 'data-season-hat'].forEach(function (a) { root.removeAttribute(a); });
    ['--season-bar', '--season-wall'].forEach(function (v) { root.style.removeProperty(v); });
    now = null; headline();
  }
  /* a decoration joins the page once its picture is ready to be drawn, so its entrance is seen on a slow phone too */
  function img(cls, src, parent, before) {
    var i = new Image(), mine = on, put = function () { if (on === mine) parent.insertBefore(i, before || null); };
    i.className = cls; i.alt = ''; i.setAttribute('aria-hidden', 'true');
    i.onload = function () { if (i.decode) i.decode().then(put, put); else put(); };
    i.onerror = function () { /* a dropped connection gets a second try, then the page goes on without it */
      i.onerror = null;
      setTimeout(function () { i.src = src + '?2'; }, 1500);
    };
    i.src = src; parts.push(i);
    return i;
  }
  /* the headline of the home page says the greeting while the theme lasts; the language switch puts its own text back first */
  function headline() {
    var h = document.getElementById('hero-title');
    if (!h) return;
    var t = now && now.show.title && now.title && now.title[lang()];
    if (t) { h.innerHTML = t; h.setAttribute('data-greets', ''); }
    else if (h.hasAttribute('data-greets')) { h.removeAttribute('data-greets'); if (window.TINJO_T) h.innerHTML = window.TINJO_T('hero.h1'); }
  }
  function dress() {
    var s = wanted(), sig = s ? JSON.stringify(s) : '';
    if (on === sig) return;
    clear();
    on = sig;
    if (!s) return;
    root.setAttribute('data-season', s.id);
    now = s; headline();
    var head = document.querySelector('.site-header, .bar'), brand = head && head.querySelector('.brand');
    if (s.show.bar && s.bar) root.style.setProperty('--season-bar', s.bar);
    if (s.show.bar && s.wall) root.style.setProperty('--season-wall', s.wall);
    if (s.look) {
      if (s.show.hat) {
        root.setAttribute('data-season-hat', s.look);
        [brand, document.querySelector('.hero-seal')].forEach(function (b) { if (b) img('season-hat', pic(s, 'top'), b); });
      }
      var plate = document.querySelector('.hero-plate'), lamps = document.querySelectorAll('.hero-lamp-a, .events-lamp');
      if (s.show.hang && lamps.length) {
        root.setAttribute('data-season-hang', '');
        lamps.forEach(function (l) { img('season-hang ' + l.className, pic(s, 'hang'), l.parentNode, l.nextSibling); });
      }
      if (s.show.ring && plate) {
        root.setAttribute('data-season-ring', '');
        whenSeen(function () { if (on === sig) img('season-ring', pic(s, small ? 'ring-m' : 'ring'), plate); });
      }
    }
    if (s.show.garland && GARLAND[s.garland] && head) {
      var g = GARLAND[s.garland](), box = el('season-garland' + (/^(lights|lanterns|glow|stars|web)$/.test(s.garland) ? ' is-lit' : ''), head);
      box.style.setProperty('--gw', g.w + 'px'); box.style.setProperty('--gh', g.h + 'px');
      ['a', 'b'].forEach(function (k) {
        if (!g[k]) return;
        var layer = document.createElement('i'); layer.className = 'is-' + k; layer.style.backgroundImage = uri(g[k]); box.appendChild(layer);
      });
    }
    if (s.show.fall && s.fall !== 'none' && !calm) whenSeen(function () { if (on === sig) stopFall = fall(s.fall, s.amount); });
    /* on the home page the headline already says it */
    if (s.show.greet && !document.querySelector('#hero-title[data-greets]')) whenSeen(function () { if (on === sig) greet(s); });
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
    var c = document.createElement('aside'), art = (s.art && LIVE ? LIVE.safeImg(s.art) : '') || pic(s, 'top');
    c.className = 'saludo'; c.setAttribute('role', 'status');
    c.innerHTML = '<span class="saludo-art" aria-hidden="true">' + (art ? '<img alt="">' : '') + '</span><p></p>' +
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
    hearts: ['#D5394A', '#F2A9A6', '#E8606C'], petals: ['#D9A6D6', '#F3DDEB', '#B66BB4'], stars: ['#E8BC4E', '#F3DFA2'], bats: ['#D9731F'],
    fireworks: ['#E8BC4E', '#F3E3B4', '#C99A3A'], confetti: ['#D9432F', '#F0B323', '#3E9BD1', '#4FA06A', '#EE8C2F'], sakura: ['#F6CFD8', '#FBE6EB', '#EBA9B8'],
    osmanthus: ['#F0B93A', '#F7D77A', '#E29A24'], leaves: ['#7FA857', '#A5C878', '#5E8A3F'], drops: ['#A9E3EE', '#D8F4F8', '#7CCBDC'],
    powder: ['#E5317F', '#1FB1C4', '#F4C430', '#7F4FC9', '#F07B28'], embers: ['#F6B347', '#FFD98A', '#F0873A'], skylanterns: ['#F6C46A', '#FFDFA0', '#F0A848']
  };
  var KIND = { /* how many on a phone and on a computer, how fast, and which way */
    snow: [34, 80, 26, 34, 1], bats: [4, 8, 0, 0, 1], drops: [18, 40, 60, 60, 1], powder: [9, 18, 14, 16, 1], embers: [16, 34, 18, 26, -1], skylanterns: [6, 11, 9, 11, -1], fireworks: [12, 26, 26, 30, 1]
  };
  function fall(kind, amount) {
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    if (!cx || !window.Path2D) return function () {};
    cv.className = 'season-fall'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75), W, H, raf = 0, last = 0, bits = [], born = performance.now(), fade = 1, dead = false;
    var inks = INK[kind] || INK.stars, heartP = new Path2D(HEART), batP = new Path2D(BAT);
    var star = new Path2D(STAR), leafP = new Path2D('M0-8q6 6 0 16q-6-10 0-16z'), dropP = new Path2D('M0-6q4.400 6 3.600 8.400a3.700 3.700 0 0 1-7.200 0q-.8-2.400 3.600-8.400z');
    var sakuraP = new Path2D('M0 5.500C-5 3-5-3-1.600-5.500L0-3.800 1.600-5.500C5-3 5 3 0 5.500z'), lampP = new Path2D('M-7-8q7-4 14 0l-2.400 17h-9.200z');
    var flake = new Path2D('M0-6V6M-5.200-3 5.200 3M-5.200 3 5.200-3M-1.800-5 0-3.400 1.800-5M-1.800 5 0 3.400 1.800 5M-5.200-1-3-1.700-3.400-4M5.200 1 3 1.700 3.400 4M-5.200 1-3 1.700-3.400 4M5.200-1 3-1.700 3.400-4');
    var how = KIND[kind] || [16, 38, 34, 42, 1], up = how[4] < 0, sparks = [], nextBurst = 0, bursts = 0;
    var count = how[small ? 0 : 1] * [0, .5, 1, 1.7][amount || 2];

    function size() { W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
    function bit(first) {
      var r = Math.random, z = .55 + r() * .75;
      if (kind === 'bats') { var dir = r() < .5 ? 1 : -1; return { x: first ? r() * W : dir > 0 ? -40 : W + 40, y: H * (.06 + r() * .6), vx: dir * (46 + r() * 60) * z, vy: 0, z: z, p: r() * 6.3, s: 5 + r() * 3, c: inks[0] }; }
      return { x: r() * W, y: first ? r() * H : up ? H + 14 : -14, vx: (r() - .5) * 14, vy: how[4] * (how[2] + r() * how[3]) * z, z: z, p: r() * 6.3, s: .6 + r() * 1.4, c: inks[Math.floor(r() * inks.length)] };
    }
    function draw(b, t) {
      var sway = Math.sin(t * b.s + b.p);
      cx.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr);
      cx.fillStyle = b.c;
      if (kind === 'snow' && b.z > 1.08) { cx.globalAlpha = fade * .9; cx.translate(sway * 9, 0); cx.rotate(t * .35 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(b.z, b.z); cx.strokeStyle = b.c; cx.lineWidth = .95; cx.lineCap = 'round'; cx.stroke(flake); return; }
      if (kind === 'powder') { for (var k = 0; k < 3; k++) { cx.globalAlpha = fade * (.1 + k * .09); cx.beginPath(); cx.arc(sway * 10 + k * 2, k * 1.5, (17 - k * 5) * b.z, 0, 6.3); cx.fill(); } return; }
      if (kind === 'embers') { cx.globalAlpha = fade * (.25 + .65 * Math.abs(Math.sin(t * b.s * 1.6 + b.p))); cx.beginPath(); cx.arc(sway * 12, 0, 1.2 + b.z * 1.3, 0, 6.3); cx.fill(); return; }
      if (kind === 'skylanterns') { cx.translate(sway * 10, 0); cx.rotate(sway * .06); cx.scale(b.z * 1.25, b.z * 1.25); cx.globalAlpha = fade * .85; cx.fill(lampP); cx.globalAlpha = fade * .9; cx.fillStyle = '#FFF3CF'; cx.beginPath(); cx.arc(0, 5, 3, 0, 6.3); cx.fill(); return; }
      if (kind === 'drops') { cx.globalAlpha = fade * .8; cx.scale(b.z * .8, b.z * .8); cx.fill(dropP); return; }
      if (kind === 'snow') { cx.globalAlpha = fade * (.55 + b.z * .3); cx.beginPath(); cx.arc(sway * 6, 0, 1.1 + b.z * 1.7, 0, 6.3); cx.fill(); return; }
      cx.globalAlpha = fade * .92;
      if (kind === 'bats') { cx.translate(0, Math.sin(t * 1.4 + b.p) * 16); cx.scale(b.z * 1.15 * (.62 + .38 * Math.abs(Math.sin(t * b.s + b.p))), b.z * 1.15); cx.fill(batP); return; }
      cx.translate(sway * 14, 0);
      if (kind === 'hearts') { cx.rotate(sway * .35); cx.scale(b.z * 1.5, b.z * 1.5); cx.fill(heartP); return; }
      if (kind === 'stars') { cx.rotate(t * .6 + b.p); cx.scale(b.z * 1.3, b.z * 1.3); cx.fill(star); return; }
      if (kind === 'sakura' || kind === 'leaves') { cx.rotate(t * .6 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(b.z * 1.15, b.z * 1.15 * (.45 + .55 * Math.abs(Math.cos(t * b.s + b.p)))); cx.fill(kind === 'sakura' ? sakuraP : leafP); return; }
      if (kind === 'osmanthus') { cx.rotate(t * .7 + b.p); for (var q = 0; q < 4; q++) { cx.rotate(1.571); cx.beginPath(); cx.ellipse(0, -3 * b.z, 1.7 * b.z, 2.9 * b.z, 0, 0, 6.3); cx.fill(); } return; }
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
        if ((up ? b.y < -24 : b.y > H + 16) || b.x < -50 || b.x > W + 50) bits[i] = b = bit(false);
        draw(b, t);
      }
      if (kind === 'fireworks') sky(dt, now);
      raf = requestAnimationFrame(frame);
    }
    /* a few fireworks when the page opens, then one now and then */
    function sky(dt, now) {
      if (now > nextBurst && fade === 1) {
        var bx = W * (.12 + Math.random() * .76), by = H * (.14 + Math.random() * .3), n = small ? 26 : 44, c = inks[bursts % 3];
        for (var i = 0; i < n; i++) { var a = 6.283 * i / n, v = (small ? 95 : 150) * (.55 + Math.random() * .5); sparks.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: c }); }
        nextBurst = now + (++bursts < 6 ? 900 : 5200) * (.8 + Math.random() * .5);
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sparks = sparks.filter(function (p) {
        p.life -= dt / 1.5; p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 42 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) return false;
        cx.globalAlpha = p.life * .95; cx.strokeStyle = p.c; cx.lineWidth = 1.7; cx.lineCap = 'round';
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .07, p.y - p.vy * .07); cx.stroke();
        return true;
      });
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
  document.addEventListener('tinjo:lang', headline);
  if (LIVE) LIVE.on(dress);
  dress();
})();
