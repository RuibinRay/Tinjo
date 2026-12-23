/* Tin Jo — the post advisor of admin.html. From a date it works out the days to post, several ideas for each day, the words in
   three languages and the finished picture. It never publishes anything: people copy, save or share it themselves. */
window.TINJO_SOCIAL = (function () {
  'use strict';
  var D = window.TINJO_SOCIAL_DATA, S = window.TINJO_SEASONS, LIVE = window.TINJO_LIVE;
  var LANGS = ['es', 'en', 'zh'], LAST = 2036;
  function at(a, l) { return a[LANGS.indexOf(l)] || a[0]; }
  function o3(a) { return { es: a[0], en: a[1], zh: a[2] }; }
  function add(iso, n) { return LIVE.addDays(iso, n); }

  /* ---------- the dates of one year ---------- */
  function year(y, settings) {
    var out = [];
    S.list(settings || {}).forEach(function (s) {
      var def = S.defs.filter(function (d) { return d.id === s.id; })[0], t = D.themes[s.id], a, b, r;
      if (s.custom) {
        if (!s.from) return;
        if (s.from.length === 10) { if (+s.from.slice(0, 4) !== y) return; a = s.from; b = s.to && s.to > a ? s.to : a; }
        else { a = y + '-' + s.from; b = (s.to && s.to < s.from ? y + 1 : y) + '-' + (s.to || s.from); }
      } else if (def.days) { if (!def.days[y]) return; a = b = y + '-' + def.days[y]; }
      else if (def.main && !def.main.length) { a = y + '-' + s.from; b = y + '-' + s.to; if (b < a) b = a; }
      else { var m = def.main || [def.to]; a = y + '-' + m[0]; b = (m[m.length - 1] < m[0] ? y + 1 : y) + '-' + m[m.length - 1]; }
      if (s.id === 'songkran') b = y + '-04-15';
      out.push({ key: s.id + '-' + y, id: s.id, year: y, name: s.name, day: a, end: b, land: t ? t.land : 'own', big: true, theme: true, custom: !!s.custom, on: s.on,
        look: s.look, wall: s.wall || s.bar, garland: s.garland, title: def ? def.title : null, greet: s.text || {}, about: !!def && !!def.sure && y > def.sure,
        p: t ? o3(t.p) : s.name, f: t ? o3(t.f) : null, q: t ? o3(t.q) : null, d: t ? t.d : [], tags: t ? t.tags : '', room: t && t.room, x: t && t.x, eve: t && t.eve });
    });
    D.more.forEach(function (m) {
      var list = m.md ? [m.md] : m.rule ? [m.rule(y)] : (m.days[y] || []);
      if (y > LAST) return;
      list.forEach(function (md, i) {
        var day = y + '-' + md, look = m.look && S.defs.filter(function (d) { return d.id === m.look; })[0];
        out.push({ key: m.id + '-' + y + (i ? '-' + (i + 1) : ''), id: m.id, year: y, name: o3(m.name), day: day, end: day, land: m.land, big: false, calm: !!m.calm, look: m.look || '', wall: m.wall,
          garland: look ? look.garland : '', about: !!m.about || (!!m.sure && y > m.sure), greet: {}, p: o3(m.p), f: o3(m.f), q: o3(m.q), d: m.d, tags: m.tags, room: m.room, x: m.x });
      });
    });
    return out.sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : (b.big ? 1 : 0) - (a.big ? 1 : 0); });
  }
  function find(key, settings) { var m = /-(\d{4})(?:-\d)?$/.exec(key); return m ? year(+m[1], settings).filter(function (o) { return o.key === key; })[0] || null : null; }

  /* ---------- the ideas: which day, which kind ---------- */
  /* kinds: book, count, dish, story, room, reel, last, ask, day, hello, thanks, gift, kids, events */
  var TIME = { book: '17:00', count: '18:00', dish: '11:00', story: '19:00', room: '17:00', reel: '12:00', last: '16:00', ask: '12:00', day: '09:00', hello: '09:00', thanks: '11:00', gift: '10:00', kids: '16:00', events: '10:00' };
  var STORY = { count: 1, last: 1, ask: 1, hello: 1, thanks: 1, reel: 1 };
  function slots(o, dishOf) {
    var by = {}, dishes = o.d.filter(function (id) { return dishOf(id); });
    function put(off, kind, n) {
      var day = off < 0 ? add(o.end, -off) : add(o.day, -off), k = off;
      (by[k] = by[k] || { off: off, day: day, ideas: [] }).ideas.push({ id: kind + (n == null ? '' : n + 1), kind: kind, n: n || 0, dish: kind === 'dish' ? dishes[n] : dishes[0] || '', fmt: STORY[kind] ? 'story' : 'post', time: TIME[kind] });
    }
    if (o.calm) put(0, 'day');
    else if (o.big) {
      put(14, 'book'); put(14, 'count');
      dishes.forEach(function (d, i) { put(7, 'dish', i); });
      if (o.f) put(4, 'story');
      if (o.room) put(4, 'room');
      if (dishes.length) put(4, 'reel');
      put(1, 'last'); if (o.q) put(1, 'ask');
      put(0, 'day'); put(0, 'hello');
      put(-1, 'thanks');
    } else {
      dishes.forEach(function (d, i) { put(5, 'dish', i); });
      if (o.room) put(5, 'room');
      put(1, 'ask'); if (dishes.length) put(1, 'reel');
      put(0, 'day'); put(0, 'hello');
    }
    for (var x = o.x; x; x = x.y) put(x.off, x.kind);
    return Object.keys(by).map(function (k) { by[k].ideas.forEach(function (i, n) { i.best = n === 0; i.day = by[k].day; }); return by[k]; }).sort(function (a, b) { return a.day < b.day ? -1 : 1; });
  }

  /* ---------- the words ---------- */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function loc(l) { return l === 'zh' ? 'zh-CN' : l === 'en' ? 'en-US' : 'es-CR'; }
  function when(o, l) {
    var a = new Date(o.day + 'T12:00:00Z'), b = new Date(o.end + 'T12:00:00Z'), s, one = { day: 'numeric', month: 'long', timeZone: 'UTC' };
    if (o.day === o.end) s = a.toLocaleDateString(loc(l), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    else if (a.getUTCMonth() === b.getUTCMonth()) s = l === 'zh' ? a.toLocaleDateString(loc(l), one) + '至' + b.getUTCDate() + '日' : l === 'en' ? a.toLocaleDateString(loc(l), one) + ' to ' + b.getUTCDate() : a.getUTCDate() + ' al ' + b.toLocaleDateString(loc(l), one);
    else s = a.toLocaleDateString(loc(l), one) + (l === 'es' ? ' al ' : l === 'en' ? ' to ' : '至') + b.toLocaleDateString(loc(l), one);
    return (l === 'es' ? s.replace(/^([a-záéíóú]+), /, '$1 ') : s).replace('septiembre', 'setiembre');
  }
  var BOOK = { es: 'Reservas: 2221-7605 o WhatsApp 8886-8406.', en: 'Reservations: 2221-7605 or WhatsApp 8886-8406.', zh: '订位：2221-7605 或 WhatsApp 8886-8406。' };
  function dishLine(d, l) { var n = d.n[l] || d.n.es, t = d.d && (d.d[l] || d.d.es); return n + (t ? (l === 'zh' ? '：' : ': ') + t + (/[.。!?]$/.test(t) ? '' : l === 'zh' ? '。' : '.') : l === 'zh' ? '。' : '.'); }
  function words(o, i, l, dish) {
    var full = o.p[l] || o.p.es || '', p = l === 'zh' ? full : full.split(',')[0], eve = o.eve && at(o.eve, l), plural = /^(los|las|our) /.test(full), w = when(o, l), g = o.greet[l] || o.greet.es || '', f = o.f && o.f[l], q = o.q && o.q[l], room = o.room && at(D.rooms[o.room], l), E = l === 'es', N = l === 'en', t = '';
    var many = o.day !== o.end;
    switch (i.kind) {
      case 'book': t = E ? cap(full) + ': ' + w + '.\n\nJunte a los suyos. Nosotros ponemos la mesa.\n\n' + BOOK.es : N ? cap(full) + ': ' + w + '.\n\nBring your people. We will set the table.\n\n' + BOOK.en : p + '：' + w + '。\n\n约上家人朋友，我们为您备好餐桌。\n\n' + BOOK.zh; break;
      case 'count': t = E ? cap(full) + ': ' + w + '. ¿Ya tiene mesa?' : N ? cap(full) + ': ' + w + '. Have you got a table?' : p + '：' + w + '。您订好位了吗？'; break;
      case 'dish': if (!dish) break;
        var lead = [E ? 'Para ' + p + ', un plato de nuestra carta:' : N ? 'For ' + p + ', a dish from our menu:' : '为' + p + '推荐本店一道菜：', E ? '¿Ya sabe qué va a pedir en ' + p + '? Le damos una idea:' : N ? 'Do you know what you will order for ' + p + '? Here is an idea:' : p + '想好吃什么了吗？给您一个建议：', E ? ('En la mesa de ' + p).replace(' de el ', ' del ') + ' no puede faltar:' : N ? 'No table for ' + p + ' is complete without this:' : p + '的餐桌上少不了它：'][i.n % 3];
        t = lead + '\n\n' + dishLine(dish, l) + '\n\n' + (E ? '¿Con quién lo compartiría?' : N ? 'Who would you share it with?' : '您想和谁一起分享？') + '\n\n' + BOOK[l]; break;
      case 'story': t = f + '\n\n' + (E ? cap(p) + ': ' + w + '. Lo esperamos.' : N ? cap(p) + ': ' + w + '. We will be waiting for you.' : p + '：' + w + '。期待您的光临。') + '\n\n' + BOOK[l]; break;
      case 'room': t = (E ? 'Una mesa en nuestro ' + room + ' para ' + p + '.\n\nPídala al reservar.' : N ? 'A table in our ' + room + ' for ' + p + '.\n\nAsk for it when you book.' : p + '，来我们的' + room + '坐坐。\n\n订位时告诉我们即可。') + '\n\n' + BOOK[l]; break;
      case 'reel': if (!dish) break; t = E ? 'Así se prepara en Tin Jo: ' + (dish.n.es) + '.\n\nGuárdelo para ' + p + '.\n\n' + BOOK.es : N ? 'How we make it at Tin Jo: ' + (dish.n.en || dish.n.es) + '.\n\nSave it for ' + p + '.\n\n' + BOOK.en : '看看我们怎么做：' + (dish.n.zh || dish.n.es) + '。\n\n先收藏，' + p + '来吃。\n\n' + BOOK.zh; break;
      case 'last': t = E ? (eve ? 'Mañana es ' + eve : (many ? 'Mañana ' + (plural ? 'empiezan ' : 'empieza ') : 'Mañana es ') + p) + '. Si todavía no tiene mesa, escríbanos y vemos qué queda.\n\nWhatsApp 8886-8406' : N ? (eve ? 'Tomorrow is ' + eve : many ? cap(p) + (plural ? ' start' : ' starts') + ' tomorrow' : 'Tomorrow is ' + p) + '. If you have no table yet, write to us and we will see what is left.\n\nWhatsApp 8886-8406' : '明天就是' + (eve || p) + '。还没订位？发消息给我们，看看还有没有位子。\n\nWhatsApp 8886-8406'; break;
      case 'ask': t = q; break;
      case 'day': t = o.theme ? g || (E ? 'Feliz ' + cap(p) : N ? 'Happy ' + p : p + '快乐') : f + (q && !o.calm ? '\n\n' + q : ''); break;
      case 'hello': t = o.theme ? g || cap(p) : cap(full) + (l === 'zh' ? '：' : ': ') + w; break;
      case 'thanks': t = E ? 'Gracias por celebrar ' + p + ' con nosotros. Etiquétenos en sus fotos y las compartimos.' : N ? 'Thank you for celebrating ' + p + ' with us. Tag us in your photos and we will share them.' : '感谢您与我们共度' + p + '。发照片时 @我们，我们会转发。'; break;
      case 'gift': var due = o.id !== 'viernes'; t = (E ? (due ? '¿Todavía sin regalo para ' + p + '? ' : '') + 'Regale una comida en Tin Jo.\n\nLa tarjeta es del monto que usted elija, no vence, y el saldo queda para otra visita. Pídala por WhatsApp: 8886-8406.' : N ? (due ? 'Still no present for ' + p + '? ' : '') + 'Give a meal at Tin Jo.\n\nThe card is for any amount you choose, it never expires, and what is left stays for another visit. Order it on WhatsApp: 8886-8406.' : (due ? p + '还没想好送什么？' : '') + '送一顿 Tin Jo 的美餐。\n\n礼品卡金额自选，永久有效，余额可下次再用。WhatsApp 订购：8886-8406。'); break;
      case 'kids': t = (E ? 'Los fines de semana, en el Salón Bambú hay un rincón para colorear mientras usted disfruta la mesa. Y también hay menú de niños.' : N ? 'At weekends there is a colouring corner in the Bamboo Room while you enjoy the table. And there is a kids’ menu too.' : '每逢周末，竹园厅有涂色角，孩子玩得开心，您安心用餐。还有专门的儿童菜单。') + '\n\n' + BOOK[l]; break;
      case 'events': t = (E ? '¿La cena de la oficina o de toda la familia? Tenemos salones para su evento privado.\n\nCuéntenos cuántos son y qué día.' : N ? 'The office dinner, or the whole family together? We have rooms for your private event.\n\nTell us how many you are and which day.' : '公司年夜饭还是家族聚会？我们有包间可办私人活动。\n\n告诉我们人数和日期。') + '\n\n' + BOOK[l]; break;
    }
    return t || '';
  }
  function tags(o, i) { return i.fmt === 'story' && i.kind !== 'reel' ? '' : ('#TinJo #SanJoséCR' + (o.tags ? ' ' + o.tags : '')); }
  function caption(o, i, l, dish) { var t = words(o, i, l, dish), h = tags(o, i); return t + (h ? '\n\n' + h : ''); }

  /* ---------- the words on the picture ---------- */
  function big(o, i, l, dish) {
    var ttl = o.title ? (o.title[l] || o.title.es).replace(/<br>/g, l === 'zh' ? '' : ' ') : '', nm = (o.name[l] || o.name.es || '').split(/[,，(（]/)[0];
    if (i.kind === 'dish' || i.kind === 'reel') return dish ? dish.n[l] || dish.n.es : nm;
    if (i.kind === 'day' || i.kind === 'hello') return ttl || nm;
    if (i.kind === 'ask') return (o.q && o.q[l]) || nm;
    if (i.kind === 'last') return l === 'es' ? 'Mañana' : l === 'en' ? 'Tomorrow' : '就在明天';
    if (i.kind === 'thanks') return l === 'es' ? 'Gracias' : l === 'en' ? 'Thank you' : '谢谢您';
    if (i.kind === 'gift') return l === 'es' ? 'Tarjeta de regalo' : l === 'en' ? 'Gift card' : '礼品卡';
    if (i.kind === 'kids') return l === 'es' ? 'Una mesa para ellos' : l === 'en' ? 'A table for them' : '孩子的餐桌';
    if (i.kind === 'events') return l === 'es' ? 'Su evento, aquí' : l === 'en' ? 'Your event, here' : '私人宴会';
    if (i.kind === 'room') return cap(at(D.rooms[o.room], l));
    return nm;
  }
  function small(o, i, l) {
    if (i.kind === 'gift' || i.kind === 'events') return 'WhatsApp 8886-8406';
    var nm = (o.name[l] || o.name.es || '').split(/[,，(（]/)[0];
    if (i.kind === 'dish' || i.kind === 'reel' || i.kind === 'last' || i.kind === 'thanks' || i.kind === 'ask' || i.kind === 'room') return nm;
    if (i.kind === 'day' && !o.theme || i.kind === 'hello' && !o.theme || i.kind === 'book' || i.kind === 'count' || i.kind === 'story') return when(o, l);
    return 'Tin Jo';
  }

  /* ---------- the picture ---------- */
  var fonts = null, kept = {};
  function font() {
    if (fonts) return fonts;
    var F = window.FontFace, u = 'url(https://fonts.gstatic.com/s/josefinsans/v34/Qw3PZQNVED7rKGKxtqIqX5E-AVSJrOCfjY46_N_XXME.ttf)';
    if (!F) return fonts = Promise.resolve();
    var a = new F('TJ Display', u, { weight: '700' });
    return fonts = Promise.race([a.load().then(function (x) { document.fonts.add(x); }, function () {}), new Promise(function (ok) { setTimeout(ok, 4000); })]);
  }
  function image(src) {
    if (!src) return Promise.resolve(null);
    if (kept[src]) return kept[src];
    return kept[src] = new Promise(function (ok) { var im = new Image(); if (/^https:/.test(src)) im.crossOrigin = 'anonymous'; im.onload = function () { ok(im); }; im.onerror = function () { delete kept[src]; ok(null); }; im.src = src; });
  }
  function svg(s, w, h) { return image('data:image/svg+xml,' + encodeURIComponent(s.replace(/width="\d+" height="\d+">/, 'width="' + w * 2 + '" height="' + h * 2 + '">'))); }
  function lines(x, text, max, size, l) { /* the biggest size at which the text fits in three lines */
    var parts = l === 'zh' ? text.split('') : text.split(' '), join = l === 'zh' ? '' : ' ', out, s = size;
    for (;; s -= 4) {
      x.font = '700 ' + s + 'px "TJ Display","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
      out = ['']; var wide = false;
      parts.forEach(function (w) { var t = out[out.length - 1] ? out[out.length - 1] + join + w : w; if (x.measureText(t).width <= max) out[out.length - 1] = t; else { if (out[out.length - 1]) out.push(w); else out[out.length - 1] = w; if (x.measureText(w).width > max) wide = true; } });
      if ((out.length <= (text.length > 34 ? 3 : 2) && !wide) || s <= 40) return { rows: out, size: s };
    }
  }
  function cover(x, im, a, b, w, h) { var k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, a, b, w, h); }
  /* o: the date. i: the idea. q: { lang, fmt: 'post' | 'story', src: the photo, room: a wide photo, dish } → a canvas */
  function draw(o, i, q) {
    var W = 1080, H = q.fmt === 'story' ? 1920 : 1350, tall = H > 1400, g = o.garland && S.garlands[o.garland] && S.garlands[o.garland]();
    return Promise.all([image(q.src), image(q.room ? '' : S.pic(o, 'ring')), image('assets/img/tinjo-sello.webp'), g ? svg(g.a, g.w, g.h) : null, g && g.b ? svg(g.b, g.w, g.h) : null, font()]).then(function (r) {
      var c = document.createElement('canvas'), x = c.getContext('2d'), n;
      c.width = W; c.height = H;
      x.fillStyle = /^#[0-9a-f]{6}$/i.test(o.wall || '') ? o.wall : '#183D35'; x.fillRect(0, 0, W, H);
      x.imageSmoothingQuality = 'high';
      var top = tall ? 250 : 0, gw = W / 4;
      if (r[3]) for (n = 0; n < 4; n++) { var gh = gw * g.h / g.w; x.drawImage(r[3], n * gw, 0, gw, gh); if (r[4]) x.drawImage(r[4], n * gw, 0, gw, gh); }
      var sh = 132, sw = sh * 554 / 760; if (r[2]) x.drawImage(r[2], (W - sw) / 2, top + (tall ? 0 : 74), sw, sh);
      var cy, bottom;
      if (q.room) { var ph = tall ? 860 : 640, py = top + (tall ? 190 : 250); if (r[0]) { x.save(); x.beginPath(); x.rect(0, py, W, ph); x.clip(); cover(x, r[0], 0, py, W, ph); x.restore(); } bottom = py + ph; }
      else {
        var R = r[1] ? (tall ? 960 : 800) : (tall ? 860 : 740), d = r[1] ? R * .735 : R; cy = top + (tall ? 190 : 214) + R / 2;
        if (r[0]) { x.save(); x.beginPath(); x.arc(W / 2, cy, d / 2, 0, 7); x.clip(); cover(x, r[0], W / 2 - d / 2, cy - d / 2, d, d); x.restore(); }
        if (r[1]) x.drawImage(r[1], (W - R) / 2, cy - R / 2, R, R);
        else { x.lineWidth = 6; x.strokeStyle = '#E4D3A6'; x.beginPath(); x.arc(W / 2, cy, d / 2 + 14, 0, 7); x.stroke(); }
        bottom = cy + R / 2;
      }
      var end = H - (tall ? 270 : 56), room = end - bottom, t = lines(x, big(o, i, q.lang, q.dish), W - 140, tall ? 116 : 100, q.lang);
      while (t.rows.length * t.size * 1.04 + 74 > room && t.size > 40) t = lines(x, big(o, i, q.lang, q.dish), W - 140, t.size - 6, q.lang);
      var hh = t.rows.length * t.size * 1.04, y0 = bottom + (room - hh - 66) / 2 + t.size * .82;
      x.textAlign = 'center'; x.fillStyle = '#FBF5E6';
      t.rows.forEach(function (s, k) { x.fillText(s, W / 2, y0 + k * t.size * 1.04); });
      x.font = '600 36px "Instrument Sans","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif'; x.fillStyle = '#EBD9AE';
      x.fillText(small(o, i, q.lang), W / 2, y0 + hh - t.size * .24 + 34);
      return c;
    });
  }
  return { year: year, find: find, slots: slots, caption: caption, when: when, draw: draw, rooms: D.rooms, last: LAST };
})();
