/* Tin Jo — what the kitchen changes from admin.html reaches every page through here.
   The site is complete without it: the menu, the texts and the hours are built in. This file asks the
   database for the changes, keeps a copy on the device, and lays them over the built-in content.
   If the database does not answer, the last copy (or the built-in content) stays on the page.
   The key below is the public one: it can only read. What each person may write is decided in the database. */
(function () {
  'use strict';

  var API = 'https://thsdycbptuwdocxgowxm.supabase.co';
  var KEY = 'sb_publishable_YijwaSnFtBs7Oo75HxO2uQ_I7QOeKBb';
  var CACHE = 'tinjo-live-v1', DEMO = 'tinjo-demo-v1', DEMO_ON = 'tinjo-demo-on';
  var ROWS = 'dishes?select=id,data,hidden,sold_out,sold_out_until,badge,sort&order=id';
  var listeners = [];

  function read(store, key) { try { return JSON.parse(store.getItem(key) || 'null'); } catch (e) { return null; } }
  function param(name) { try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; } }

  /* trial mode: admin.html without an account keeps its changes on this device only; ?demo=1 shows them */
  var demo = false;
  try {
    if (param('demo') === '1') sessionStorage.setItem(DEMO_ON, '1');
    if (param('demo') === '0') sessionStorage.removeItem(DEMO_ON);
    demo = sessionStorage.getItem(DEMO_ON) === '1';
  } catch (e) { demo = param('demo') === '1'; }

  function tidy(d) {
    d = d || {};
    return { dishes: Array.isArray(d.dishes) ? d.dishes : [], settings: d.settings || {}, posts: Array.isArray(d.posts) ? d.posts : null };
  }
  var data = tidy(demo ? read(localStorage, DEMO) : read(localStorage, CACHE));

  function get(path) {
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 9000);
    return fetch(API + '/rest/v1/' + path, { headers: { apikey: KEY }, signal: ctl ? ctl.signal : undefined, cache: 'no-store' }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('live ' + r.status);
      return r.json();
    });
  }
  function publish() { listeners.forEach(function (cb) { try { cb(data); } catch (e) { if (window.console) console.error(e); } }); }
  function refresh() {
    if (demo) { data = tidy(read(localStorage, DEMO)); publish(); return Promise.resolve(data); }
    if (!window.fetch || !window.Promise) return { then: function () {} };
    return Promise.all([
      get(ROWS),
      get('settings?select=key,value&order=key'),
      get('posts?select=id,day,title,body,img,published&order=day.desc,updated_at.desc&limit=60')
    ]).then(function (r) {
      var next = { dishes: r[0], settings: {}, posts: r[2] };
      r[1].forEach(function (s) { next.settings[s.key] = s.value; });
      var same = JSON.stringify(next) === JSON.stringify(data);
      data = next;
      try { localStorage.setItem(CACHE, JSON.stringify(next)); } catch (e) {}
      if (!same) publish();
      return data;
    }).then(function (d) { window.TINJO_LIVE.stale = false; return d; }, function () { window.TINJO_LIVE.stale = true; return data; });
  }

  /* a change saved in admin.html reaches the pages already open: at once in this browser, within 15 seconds everywhere else */
  var chan = null, shownDay = '';
  try { chan = new BroadcastChannel('tinjo-live'); chan.onmessage = function () { refresh(); }; } catch (e) {}
  function ping() { if (chan) try { chan.postMessage(1); } catch (e) {} }
  function look() {
    if (document.hidden) return;
    var day = today();
    if (shownDay && day !== shownDay) publish(); /* past midnight: another day, perhaps another theme */
    shownDay = day;
    if (demo || !window.fetch) return;
    Promise.all([get(ROWS), get('settings?select=key,value&order=key')]).then(function (r) {
      var next = {};
      r[1].forEach(function (s) { next[s.key] = s.value; });
      if (JSON.stringify(r[0]) !== JSON.stringify(data.dishes) || JSON.stringify(next) !== JSON.stringify(data.settings)) refresh();
    }, function () {});
  }

  /* ---------- dates, always in Costa Rica (UTC-6, no daylight saving) ---------- */
  function today() {
    var f = param('fecha');
    if (f && /^\d{4}-\d\d-\d\d$/.test(f)) return f; /* ?fecha=2027-09-15 shows the site as it will be that day */
    return new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
  }
  function addDays(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function within(iso, from, to) { return !!from && iso >= from && iso <= (to || from); }

  /* a special day (closed, or with other hours): { from, to, closed, open: '12:00', close: '17:00', reason: {es,en,zh} } */
  function specialDay(iso) {
    var days = (data.settings.notices && data.settings.notices.days) || [];
    return days.filter(function (d) { return d && within(iso, d.from, d.to); })[0] || null;
  }
  function minutes(hhmm) { var p = /^(\d\d?):(\d\d)$/.exec(hhmm || ''); return p ? p[1] * 60 + +p[2] : null; }
  /* the hours of one day: [from, to] in minutes, or null when closed */
  function hoursFor(iso, usual) {
    var s = specialDay(iso);
    if (!s) return usual;
    if (s.closed) return null;
    var a = minutes(s.open), b = minutes(s.close);
    return a != null && b != null && b > a ? [a, b] : usual;
  }

  /* ---------- the menu: built-in dishes, with the kitchen's changes laid over them ---------- */
  function safeImg(src) {
    if (typeof src !== 'string') return '';
    if (/^assets\/[\w./-]+$/.test(src) && src.indexOf('..') < 0) return src;
    if (src.indexOf(API + '/storage/v1/object/public/photos/') === 0) return src;
    if (demo && /^data:image\/(webp|jpeg|png);base64,/.test(src)) return src;
    return '';
  }
  function text3(o) { return o && typeof o === 'object' ? { es: String(o.es || ''), en: String(o.en || o.es || ''), zh: String(o.zh || o.es || '') } : null; }

  /* Rice: some dishes come with it. The kitchen says so dish by dish in admin.html (r: 1 or 0); without that, what the
     description of the dish says counts, and then the heading of its part of the menu (r in menu-data.js).
     The assistant of WhatsApp has the same rule (menu.ts), so that nobody is charged for rice that is included. */
  var RICE = { es: 'Incluye arroz', en: 'Rice included', zh: '含米饭' };
  var OTHER_RICE = /\b(?:pasta|fideos?|tallarin(?:es)?|papel|hojas?|vinagre|vino|harina|galletas?|almidon)s? de arroz\b|\barroz (?:con leche|tostado|crujiente|inflado|glutinoso)\b|\brice (?:noodles?|paper|vinegar|wine|flour|cakes?|crackers?|pudding|vermicelli)\b|\b(?:toasted|crispy|crunchy|sticky|puffed) rice\b|\bpueden? (?:pedir|agregar|anadir|acompanar|servir|ordenar)(?:se)?\b[^.;]{0,24}?\barroz\b|\bcan be (?:ordered|served|made)\b[^.;]{0,24}?\brice\b|糯米饭|可[^，。；]{0,4}(?:米饭|白饭)/g; /* rice that is something else, or only if they ask for it */
  var NO_RICE = /\bno (?:se )?(?:incluyen?|traen?|llevan?|vienen?|sirven?|tienen?|contienen?)\b[^.;,]{0,24}\barroz\b|\bsin (?:el |su )?arroz\b|\barroz\b[^.;,]{0,20}\b(?:no incluid[oa]|aparte|por separado|adicional|extra)\b|\b(?:without|no) (?:\w+ )?rice\b|(?:\bnot|n't) (?:included?|come|served?)\b[^.;,]{0,14}\brice\b|\brice\b[^.;,]{0,14}\b(?:not included|separate(?:ly)?|extra)\b|(?:不|无|没有?|未)(?:含|配|带|附|送|包含|包括|提供)?(?:茉莉香|白|糙)?(?:米饭|白饭)|另[^，。；]{0,2}(?:米饭|白饭)|(?:米饭|白饭)[^，。；]{0,2}(?:另|不含|不包)/;
  var WITH_RICE = /\b(?:incluyen?|traen?|con|sobre|acompanad[oa]s? (?:de|por)|porcion de|includ(?:es?|ing)|with|over|on|and|plus)\b[^.;]{0,60}?\b(?:arroz|rice)\b|\barroz\b[^.;]{0,14}\bincluid[oa]\b|\brice\b[^.;]{0,14}\bincluded\b|(?:配|含|附|送|带|搭|加|连)[^，。；]{0,10}(?:米饭|白饭)/;
  function saysRice(d) { /* what a description says: 1 rice comes with the dish, 0 it does not, null nothing */
    var s = d ? [d.es, d.en, d.zh].filter(Boolean).join(' . ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’´`]/g, "'").replace(OTHER_RICE, ' ') : '';
    return NO_RICE.test(s) ? 0 : WITH_RICE.test(s) ? 1 : null;
  }
  function riceOf(own, d, cat) { /* 0 no; 1 yes, to be told; 2 yes, and its description says so */
    var said = saysRice(d);
    return own === 0 ? 0 : said === 1 ? 2 : own === 1 || (said === null && cat && cat.r) ? 1 : 0;
  }
  function riceText(it, cat, l) { return it.r === 1 ? (cat && cat.r ? cat.r[l] || cat.r.es : RICE[l] || RICE.es) : ''; }
  /* in print a heading says it for all of its dishes; when one of them comes without, the others say it themselves */
  function riceAll(cat, items) { return !!cat.r && items.every(function (i) { return i.r; }); }
  function riceIntro(text, cat, items) {
    if (!cat.r || riceAll(cat, items)) return text;
    return text.replace(/\s*[^.。]*\b(?:arroz|rice)\b[^.。]*\./i, '').replace(/[，,]?配[^。，]*米饭/, '').replace(/^。/, '').trim();
  }
  function riceNote(it, cat, items, l) { return riceAll(cat, items) ? '' : riceText(it, cat, l); }
  function riceWith(name) { return /arroz/i.test(name) ? '' : / con /.test(name) && name.indexOf(' - ') < 0 ? ' y arroz' : ' con arroz'; } /* in the order that the house reads */

  function mergeMenu(base, marks) {
    var rows = {}, known = {}, day = today(), cats = {}, all = [];
    data.dishes.forEach(function (r) { rows[r.id] = r; });
    base.cats.forEach(function (c) { cats[c.id] = c; });
    var outMarks = {};
    Object.keys(marks || {}).forEach(function (k) { outMarks[k] = marks[k]; });

    function lay(it, r, order) {
      var x = {}, k;
      for (k in it) x[k] = it[k];
      if (r && r.data) {
        var d = r.data;
        if (d.n) x.n = text3(d.n);
        if ('d' in d) { if (d.d && d.d.es) x.d = text3(d.d); else delete x.d; }
        if (d.c && cats[d.c]) x.c = d.c;
        if (Array.isArray(d.v) && d.v.length) x.v = d.v.map(function (v) {
          var o = { p: typeof v.p === 'number' && v.p >= 0 ? v.p : null };
          if (v.l && v.l.es) o.l = text3(v.l);
          return o;
        });
        if ('img' in d) { if (safeImg(d.img)) x.img = safeImg(d.img); else delete x.img; if (d.img !== it.img) delete x.ai; }
        if (Array.isArray(d.t)) { if (d.t.length) x.t = d.t.filter(function (t) { return /^(gf|vegan|na|decaf)$/.test(t); }); else delete x.t; }
        if (typeof d.m === 'string') outMarks[x.id] = d.m;
        if (d.pf === 0 || d.pf === 1) x.pf = d.pf; /* the photograph in the printed carta: never, always */
      }
      x.r = riceOf(r && r.data ? r.data.r : undefined, x.d, cats[x.c]);
      if (r && r.badge) x.badge = r.badge; else delete x.badge;
      x.out = !!(r && (r.sold_out || (r.sold_out_until && r.sold_out_until >= day)));
      x._o = r && typeof r.sort === 'number' ? r.sort : order;
      return x;
    }
    base.items.forEach(function (it, i) {
      known[it.id] = 1;
      if (rows[it.id] && rows[it.id].hidden) return;
      all.push(lay(it, rows[it.id], (i + 1) * 10));
    });
    data.dishes.forEach(function (r, i) {
      if (known[r.id] || r.hidden || !r.data || !r.data.n || !r.data.n.es || !cats[r.data.c] || !Array.isArray(r.data.v) || !r.data.v.length) return;
      all.push(lay({ id: r.id, v: [{ p: null }] }, r, 1e6 + i));
    });
    all.sort(function (a, b) { return a._o - b._o; });
    var menu = {};
    for (var k in base) menu[k] = base[k];
    menu.items = all;
    return { menu: menu, marks: outMarks };
  }

  window.TINJO_LIVE = {
    api: API, key: KEY, demo: demo, demoStore: DEMO,
    get data() { return data; },
    on: function (cb) { listeners.push(cb); },
    refresh: refresh, ping: ping, today: today, addDays: addDays, within: within,
    specialDay: specialDay, hoursFor: hoursFor, mergeMenu: mergeMenu, safeImg: safeImg,
    saysRice: saysRice, riceOf: riceOf, riceText: riceText, riceIntro: riceIntro, riceNote: riceNote, riceWith: riceWith
  };

  /* ---------- the notice at the top of the page ---------- */
  var WORDS = {
    es: { shut: 'Cerrado {d}', hours: 'Horario especial {d}: {a} a {b}', on: 'el {a}', span: 'del {a} al {b}', aria: 'Aviso', x: 'Cerrar el aviso', demo: 'Modo de prueba: solo se ve en este dispositivo.', leave: 'Salir' },
    en: { shut: 'Closed {d}', hours: 'Special hours {d}: {a} to {b}', on: 'on {a}', span: 'from {a} to {b}', aria: 'Notice', x: 'Close the notice', demo: 'Trial mode: only visible on this device.', leave: 'Leave' },
    zh: { shut: '{d}休息', hours: '{d}特别营业时间：{a}–{b}', on: '{a}', span: '{a}至{b}', aria: '公告', x: '关闭公告', demo: '试用模式：仅在此设备上可见。', leave: '退出' }
  };
  function lang() { var l = (document.documentElement.lang || 'es').slice(0, 2); return WORDS[l] ? l : 'es'; }
  function fill(s, v) { Object.keys(v).forEach(function (k) { s = s.replace('{' + k + '}', v[k]); }); return s; }
  function longDate(iso, l) {
    return new Date(iso + 'T12:00:00Z').toLocaleDateString(l === 'zh' ? 'zh-CN' : l === 'en' ? 'en-US' : 'es-CR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace('septiembre', 'setiembre');
  }
  function clock(hhmm, l) {
    var m = minutes(hhmm);
    if (l === 'zh' || m == null) return hhmm;
    var h = Math.floor(m / 60), mm = m % 60;
    return ((h + 11) % 12 + 1) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? ' am' : ' pm');
  }
  function dayText(d, l) {
    var w = WORDS[l], to = d.to && d.to > d.from ? d.to : '';
    var a = longDate(d.from, l), b = to ? longDate(to, l) : '';
    if (to && to.slice(0, 7) === d.from.slice(0, 7)) { /* one month: say it once */
      if (l === 'es') a = String(+d.from.slice(8)); else if (l === 'en') b = String(+to.slice(8)); else b = +to.slice(8) + '日';
    }
    var when = to ? fill(w.span, { a: a, b: b }) : fill(w.on, { a: a });
    var s = d.closed ? fill(w.shut, { d: when }) : fill(w.hours, { d: when, a: clock(d.open, l), b: clock(d.close, l) });
    var why = d.reason && (d.reason[l] || d.reason.es);
    return s + (why ? (l === 'zh' ? '：' : ': ') + why : '');
  }
  function messages(l) {
    var n = data.settings.notices || {}, day = today(), out = [];
    (n.notices || []).forEach(function (x) {
      var s = x && x.text && (x.text[l] || x.text.es);
      if (s && x.on !== false && (!x.from || day >= x.from) && (!x.to || day <= x.to)) out.push(s);
    });
    (n.days || []).filter(function (d) { return d && d.from && (d.to || d.from) >= day && d.from <= addDays(day, 10); })
      .sort(function (a, b) { return a.from < b.from ? -1 : 1; }).slice(0, 2).forEach(function (d) { out.push(dayText(d, l)); });
    return out;
  }
  window.TINJO_LIVE.dayText = dayText;

  var bar = null;
  function renderBar() {
    if (document.body.hasAttribute('data-no-notice')) return;
    var l = lang(), list = messages(l), key = list.join('|'), gone = '';
    try { gone = sessionStorage.getItem('tinjo-aviso') || ''; } catch (e) {}
    if (bar) { bar.remove(); bar = null; }
    if (demo) list.push(WORDS[l].demo);
    else if (!list.length || gone === key) return;
    bar = document.createElement('aside');
    bar.className = 'aviso' + (demo ? ' is-demo' : '');
    bar.setAttribute('aria-label', WORDS[l].aria);
    var p = document.createElement('p');
    list.forEach(function (s) { var x = document.createElement('span'); x.textContent = s; p.appendChild(x); });
    bar.appendChild(p);
    if (demo) {
      var a = document.createElement('a');
      a.href = 'admin.html?demo=0'; a.textContent = WORDS[l].leave;
      bar.appendChild(a);
    } else {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', WORDS[l].x);
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
      b.addEventListener('click', function () { try { sessionStorage.setItem('tinjo-aviso', key); } catch (e) {} bar.remove(); bar = null; });
      bar.appendChild(b);
    }
    var head = document.querySelector('.site-header, .bar');
    if (head) head.parentNode.insertBefore(bar, head); else document.body.insertBefore(bar, document.body.firstChild);
  }
  listeners.push(renderBar);
  document.addEventListener('tinjo:lang', renderBar);
  renderBar();

  refresh();
  /* a page left open on a table's phone catches up when it is looked at again */
  var last = Date.now();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && Date.now() - last > 5e3) { last = Date.now(); refresh(); }
  });
  shownDay = today();
  if (!document.body.hasAttribute('data-no-season')) setInterval(look, 15e3);
})();
