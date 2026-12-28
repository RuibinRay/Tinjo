/* Tin Jo — the WhatsApp page of admin.html: what the assistant asks the team, the chats, who is in charge, its settings and a
   trial chat. admin.js hands over its tools (A). Nothing here decides who may read or write: the database and the function
   "whatsapp" do. In trial mode everything is made up (sample) and nothing leaves this browser. */
/* What a month of the assistant costs. `days` as the database counts them (whatsapp_usage.sql); prices in US dollars. WhatsApp
   charges what it delivers after the first 1,000 messages of the month: what it already said about a message counts as it said
   it, and the ones it has not told about yet go by that rule. */
window.TINJO_WA_COST = {
  FREE: 1000,
  sum: function (days, price, fixed) {
    var s = { chats: 0, got: 0, sent: 0, paid: 0, free: 0, read: 0, usd: 0, booked: 0 }, untold;
    days.forEach(function (d) { Object.keys(s).forEach(function (k) { s[k] += +d[k] || 0; }); });
    untold = Math.max(0, s.sent - s.paid - s.free);
    s.left = Math.max(0, this.FREE - s.free - untold); s.charged = s.paid + Math.max(0, untold - Math.max(0, this.FREE - s.free));
    s.wa = s.charged * price; s.total = s.wa + s.usd + fixed;
    return s;
  },
  ahead: function (days, price, fixed, today) { /* the whole month, if it goes on as until today */
    var first = days.filter(function (d) { return d.chats > 0; }).map(function (d) { return d.day; }).sort()[0], n = +today.slice(8), end = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0)).getUTCDate(), gone = first ? n - +first.slice(8) + 1 : 0, s, k;
    if (gone < 3) return null;
    s = this.sum(days, price, fixed); k = (gone + end - n) / gone;
    var x = { chats: Math.round(s.chats * k), sent: Math.round(s.sent * k), usd: s.usd * k };
    x.wa = Math.max(s.charged, x.sent - this.FREE) * price; x.total = x.wa + x.usd + fixed;
    return x;
  },
  per: function (days) { /* what one chat takes: from the month's own chats or, while they are few, a little over what the tests measured */
    var s = this.sum(days, 0, 0), own = s.chats >= 30;
    return { sent: own ? s.sent / s.chats : 5, usd: own ? s.usd / s.chats : 0.001, own: own };
  },
  guess: function (chats, per, price, fixed) {
    var x = { chats: chats * 30 };
    x.sent = Math.round(x.chats * per.sent); x.charged = Math.max(0, x.sent - this.FREE); x.wa = x.charged * price; x.usd = x.chats * per.usd; x.total = x.wa + x.usd + fixed;
    return x;
  },
  step: function (top) { var s = [5, 10, 20, 25, 50, 100, 150, 200, 250, 500, 1000, 2500, 5000].filter(function (x) { return x * 2 >= top; })[0]; return s || Math.ceil(top / 2000) * 1000; } /* the middle line of the chart: a round number, twice it holds the highest day */
};
/* Who the assistant writes to, as Settings shows it: the manager and, while it is the same person all week, the front desk. */
window.TINJO_WA_WHO = {
  read: function (s) { /* a number with its country in front, as WhatsApp needs it: 8 digits are Costa Rican, 10 are from the United States or Canada, any other brings its own. '' when it cannot be right */
    var d = String(s || '').replace(/\D/g, ''), abroad = /^\s*(\+|00)/.test(s);
    if (abroad) d = d.replace(/^00/, ''); else if (d.length === 8) d = '506' + d; else if (/^(?!506)[2-9]\d\d[2-9]\d{6}$/.test(d)) d = '1' + d;
    return /^(506\d{8}|1[2-9]\d\d[2-9]\d{6}|(?!506|1|0)\d{10,15})$/.test(d) && (abroad || d.length > 10) ? d : '';
  },
  show: function (p) { /* and as people read it */
    p = String(p || '');
    return !p ? '' : /^506\d{8}$/.test(p) ? '+506 ' + p.slice(3, 7) + '-' + p.slice(7) : /^1\d{10}$/.test(p) ? '+1 ' + p.slice(1, 4) + ' ' + p.slice(4, 7) + '-' + p.slice(7) : p.length === 8 ? p.slice(0, 4) + '-' + p.slice(4) : '+' + p;
  },
  now: function (st, staff) { /* who has each place; byDay: the front desk changes during the week, and that is set in the turns */
    var by = function (id) { return staff.filter(function (s) { return s.id === id; })[0] || null; }, week = [0, 1, 2, 3, 4, 5, 6].map(function (w) { var d = (st.week || {})[w] || {}; return by(d.a) || by(d.b); }), one = week.every(function (p) { return p === week[0]; });
    return { boss: by(st.boss), desk: one ? week[0] : null, byDay: !one };
  },
  /* What was typed ({ boss: { name, phone }, desk: { name, phone } }) → who gets each place: someone on the list (id) or somebody new, and in
     `row` what has to be written about them. ask: who still has to agree to get notices. bad: what is wrong, by field. */
  plan: function (st, staff, typed) {
    var me = this, now = me.now(st, staff), o = { boss: null, desk: null, ask: {}, bad: {} }, seen = {};
    ['boss', 'desk'].forEach(function (k) {
      if (k === 'desk' && now.byDay) return;
      var was = now[k], v = typed[k], other = typed[k === 'boss' ? 'desk' : 'boss'], same = !!was && v.phone === me.show(was.phone), d = same ? was.phone : me.read(v.phone), who, p;
      if (!v.phone) { if (v.name && !(was && v.name === was.name)) o.bad[k + '.phone'] = 'wa.need.phone'; else if (k === 'boss' && st.on) o.bad['boss.phone'] = 'wa.need.boss'; return; }
      if (!d) { o.bad[k + '.phone'] = 'wa.need.phone'; return; }
      p = seen[d];
      if (!p) {
        who = same ? was : staff.filter(function (s) { return s.phone === d; })[0];
        if (!who && was && (!v.name || v.name === was.name) && !(other && me.read(other.phone) === was.phone)) who = was; // the same person with another number
        p = seen[d] = { id: who ? who.id : '', was: who || null, row: {} };
        if (!who) p.row.name = v.name || typed.call[k];
        if (!who || who.phone !== d) p.row.phone = d;
      }
      if (p.row.phone || (!same && !(p.was.active && p.was.agreed))) { if (!p.row.agreed && (p.row.phone || !p.was.agreed)) o.ask[k] = true; p.row.agreed = p.row.active = true; }
      if (p.was && !p.row.name && v.name && v.name !== p.was.name && !(was && p.was !== was && v.name === was.name)) p.row.name = v.name; // not the name of the one before, still in its box
      o[k] = p;
    });
    return o;
  },
  set: function (st, now, boss, desk) { /* the settings with them in their places: ids, or '' for nobody */
    var o = { boss: boss };
    if (!now.byDay && desk !== (now.desk ? now.desk.id : '')) {
      o.week = {};
      [0, 1, 2, 3, 4, 5, 6].forEach(function (w) { var b = ((st.week || {})[w] || {}).b; o.week[w] = !desk ? {} : b && b !== desk ? { a: desk, b: b } : { a: desk }; });
    }
    return o;
  }
};
window.TINJO_ADMIN_WA = function (A) {
  'use strict';
  var esc = A.esc, $ = A.$, $$ = A.$$, COST = window.TINJO_WA_COST, WHO = window.TINJO_WA_WHO, phone = WHO.show;
  var DEF = { on: false, name: 'Emma', group: 20, wait1: 10, wait2: 20, mailWait: 240, from: '09:00', to: '22:30', mail: 'reservaciones@tinjo.com', sender: '', week: {}, days: {}, boss: '',
    routes: { complaint: '', invoice: 'mail', job: 'mail' }, facts: '', offers: '', pause: 4, daily: 40, cap: 800, price: 0.0113, fixed: 0 }; // as in functions/whatsapp/types.ts
  var TABS = ['reservas', 'chats', 'turnos', 'uso', 'ajustes', 'probar'], OWN = ['uso', 'ajustes'], ASK = ['today', 'later', 'group', 'order'];
  var raw = {}, st = DEF, stamp = '', staff = [], ready = null, asks = [], books = [], people = [], chat = null, q = '', extra = null, use = { month: '', days: [], n: 10 }; // what is on the page
  var tab = '', open = '', timer = 0, was = '', turn = 0, trialLog = null;

  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function owner() { var m = A.me(); return !!m && m.role === 'owner'; }
  function t(k, v) { v = v || {}; v.jo = st.name || DEF.name; return A.t(k, v).replace(/m\.\./g, 'm.'); } // every text may name the assistant; and «p. m.» already ends a sentence
  function T(k, v) { return esc(t(k, v)); }
  function person(id) { return staff.filter(function (s) { return s.id === id; })[0]; }
  function active() { return staff.filter(function (s) { return s.active; }); }
  function decides(r) { return ASK.indexOf(r.kind) > -1; }

  /* ---------- the function "whatsapp" and the tables ---------- */
  function call(body) {
    if (A.demo) return sample.call(body);
    return A.token().then(function (tk) {
      return A.http(A.api + '/functions/v1/whatsapp/team', { method: 'POST', headers: { apikey: A.key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    });
  }
  function got(value, at) { raw = value || {}; stamp = at || ''; st = Object.assign({}, DEF, raw, { routes: Object.assign({}, DEF.routes, raw.routes) }); }
  function loadHouse() { /* settings, people and what is connected */
    if (A.demo) { sample.start(); return Promise.resolve(); }
    return Promise.all([
      A.rest('/rest/v1/wa_settings?select=value,updated_at'), A.rest('/rest/v1/wa_staff?select=id,name,phone,agreed,active,last_in&order=name'),
      call({ do: 'state' }).catch(function (e) { if (e.kind === 'auth' || e.kind === 'net') throw e; return { ready: {} }; })
    ]).then(function (r) { got(r[0][0] && r[0][0].value, r[0][0] && r[0][0].updated_at); staff = r[1]; ready = r[2]; });
  }
  function loadDesk() {
    if (A.demo) return Promise.resolve();
    return Promise.all([
      A.rest('/rest/v1/wa_requests?status=in.(open,offered)&select=id,kind,status,text,change,offer,asked,at,contact:wa_contacts(id,name,phone,lang),booking:bookings(*)&order=at.asc'),
      A.rest('/rest/v1/bookings?day=gte.' + A.today() + '&status=in.(pending,confirmed)&select=*,contact:wa_contacts(id,name,phone)&order=day.asc,time.asc.nullslast&limit=300')
    ]).then(function (r) { asks = r[0]; books = r[1]; });
  }
  function loadPeople() {
    if (A.demo) return Promise.resolve();
    var s = q.replace(/[^\p{L}\p{N} +-]/gu, '').trim(), d = s.replace(/\D/g, '');
    return A.rest('/rest/v1/wa_contacts?select=id,name,phone,lang,paused_until,last_in,last:wa_messages(text,kind,dir,by,at)&last.order=at.desc&last.limit=1&order=last_in.desc.nullslast&limit=60' +
      (s ? '&or=(name.ilike.*' + encodeURIComponent(s) + '*' + (d ? ',phone.ilike.*' + d + '*' : '') + ')' : '')).then(function (r) { people = r; });
  }
  function loadChat(id) {
    if (A.demo) { chat = sample.chat(id); return Promise.resolve(); }
    return Promise.all([
      A.rest('/rest/v1/wa_contacts?id=eq.' + encodeURIComponent(id) + '&select=id,name,phone,lang,paused_until,last_in'),
      A.rest('/rest/v1/wa_messages?contact_id=eq.' + encodeURIComponent(id) + '&select=id,dir,by,kind,text,status,at&order=at.desc&limit=150')
    ]).then(function (r) { chat = r[0][0] ? { who: r[0][0], list: r[1].reverse() } : null; });
  }
  function save(change) {
    var v = Object.assign({}, raw, change);
    if (A.demo) { got(v); return Promise.resolve(); }
    return A.rest('/rest/v1/wa_settings?id=is.true&updated_at=eq.' + encodeURIComponent(stamp), { method: 'PATCH', body: { value: v }, prefer: 'return=representation' }).then(function (r) {
      if (!r || !r.length) return loadHouse().then(function () { throw A.fail('conflict'); });
      got(r[0].value, r[0].updated_at);
    });
  }

  /* ---------- words ---------- */
  function dayName(d) { var n = A.today(); return d === n ? t('wa.today') : d === A.addDays(n, 1) ? t('wa.tomorrow') : A.weekday(d); }
  function when(b) { return [b.day ? dayName(b.day) : '', b.time ? A.hour(b.time) : ''].filter(Boolean).join(A.lang() === 'zh' ? ' ' : ', '); }
  function size(b) { return b.people ? t(b.people === 1 ? 'wa.person' : 'wa.people', { n: b.people }) : b.tables ? t(b.tables === 1 ? 'wa.table' : 'wa.tables', { n: b.tables }) : ''; }
  function name(b, c) { return (b && b.name) || (c && (c.name || phone(c.phone))) || t('wa.noname'); }
  function clock(iso) { return new Date(iso).toLocaleTimeString(A.locale(), { hour: 'numeric', minute: '2-digit', timeZone: 'America/Costa_Rica' }); }
  function dayOf(iso) { return new Date(new Date(iso).getTime() - 6 * 3600e3).toISOString().slice(0, 10); }
  function ago(iso) { var m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60e3)); return m < 1 ? t('wa.now') : m < 60 ? t('wa.ago.m', { n: m }) : m < 1440 ? t('wa.ago.h', { n: Math.round(m / 60) }) : t('wa.ago.d', { n: Math.round(m / 1440) }); }
  function colon() { return A.lang() === 'zh' ? '：' : ': '; }
  function lines(b, c) { /* what the team has to know, one thing per line */
    var o = [b.what === 'order' ? [t(b.how === 'delivery' ? 'wa.delivery' : b.how === 'here' ? 'wa.here' : 'wa.pickup'), when(b.time ? b : { day: b.day })].filter(Boolean).join(' · ') : [size(b), when(b)].filter(Boolean).join(' · '),
      [name(b, c), phone(b.phone || (c && c.phone))].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' · ')];
    if (b.detail) o.push(b.detail);
    ['room', 'occasion', 'allergy', 'note', 'address', 'total'].forEach(function (k) { if (b[k]) o.push([t('wa.f.' + k), b[k], k === 'allergy']); });
    if (c && c.lang && c.lang !== 'es') o.push([t('wa.f.lang'), t(c.lang)]);
    return o.filter(function (x) { return x && x.length; }).map(function (x) { return typeof x === 'string' ? '<span>' + esc(x) + '</span>' : x[2] ? '<span>' + A.pill(x[0] + colon() + x[1], 'bad') + '</span>' : '<span><i>' + esc(x[0]) + colon() + '</i>' + esc(x[1]) + '</span>'; }).join('');
  }

  /* ---------- the page and its parts ---------- */
  function needs() { /* [what, is it there, without it nothing can be turned on] */
    var r = (ready && ready.ready) || {}, boss = person(st.boss);
    return [['number', !!(r.whatsapp && r.secret), true], ['people', !!(boss && boss.active), true], ['claude', !!r.claude, false], ['email', !!r.email, false]];
  }
  function missingNow() { return needs().filter(function (n) { return n[2] && !n[1]; }).length; }
  function frame(html) {
    var no = !st.on && missingNow();
    A.shell('whatsapp', '<div class="head"><div><h1>WhatsApp ' + A.pill(t(st.on ? 'wa.on' : 'wa.off'), st.on ? 'ok' : '') + '</h1><p>' + T('wa.p') + '</p></div>' +
      (owner() ? '<label class="wa-on"><span>' + T('wa.sw') + '</span>' + A.sw(st.on, t('wa.sw'), 'data-act="wa-on"' + (no ? ' disabled' : '')) + '</label>' : '') + '</div>' +
      '<nav class="tabs wa-tabs" aria-label="WhatsApp">' + TABS.filter(function (x) { return OWN.indexOf(x) < 0 || owner(); }).map(function (x) {
        var n = x === 'reservas' ? asks.filter(function (r) { return r.status === 'open'; }).length : 0;
        return '<a href="#whatsapp' + (x === 'reservas' ? '' : '/' + x) + '"' + (x === tab ? ' aria-current="page"' : '') + '>' + T('wa.t.' + x) + (n ? ' <b>' + n + '</b>' : '') + '</a>';
      }).join('') + '</nav><div id="wa">' + html + '</div>');
  }
  function inside(html) { var b = $('#wa'); if (b) b.innerHTML = html; }

  function needHTML() {
    return '<section class="panel"><div class="panel-h"><div><h2>' + T('wa.need') + '</h2><p>' + T('wa.need.p') + '</p></div></div><ul class="rows">' + needs().map(function (n) {
      return '<li><div class="row-go"><span class="row-t"><b>' + T('wa.need.' + n[0]) + '</b><small>' + T('wa.need.' + n[0] + '.p') + '</small></span></div>' +
        (n[2] && !n[1] && owner() ? '<a class="btn quick" href="#whatsapp/ajustes' + (n[0] === 'number' ? '/conexion' : '') + '">' + T('wa.t.ajustes') + '</a>' : A.pill(t(n[1] ? 'wa.ok' : n[2] ? 'wa.lack' : 'wa.later'), n[1] ? 'ok' : n[2] ? 'warn' : '')) + '</li>';
    }).join('') + '</ul></section>';
  }
  function askHTML(r) {
    var c = r.contact || {}, b = Object.assign({}, r.booking || {}, r.change || {}), dec = decides(r), to = (r.asked || []).filter(function (x) { return x[0] !== '!' && x !== 'customer'; }).map(function (x) { return x === 'mail' ? t('wa.mail') : (person(x) || {}).name; }).filter(Boolean);
    var change = dec && r.text, id = ' data-id="' + esc(r.id) + '"';
    return '<li class="wa-ask"><div class="wa-ask-h"><h3>' + T(change ? 'wa.k.change' : 'wa.k.' + r.kind) + '</h3><small>' + esc([ago(r.at), to.length ? t('wa.asked', { who: to.join(', ') }) : t('wa.unasked')].join(' · ')) + '</small></div>' +
      '<p class="wa-lines">' + (change ? '<span><i>' + T('wa.f.before') + colon() + '</i>' + esc(r.text) + '</span>' : '') + (r.booking ? lines(b, c) : lines({ name: c.name }, c)) + (!dec && r.text ? '<span class="wa-said">«' + esc(r.text) + '»</span>' : '') + '</p>' +
      (r.status === 'offered' ? '<p class="hint">' + T('wa.offered', { when: when(r.offer || {}) }) + '</p>' : '') +
      (open === r.id ? '<form class="wa-other" data-form="wa-other"' + id + ' novalidate>' + A.field(t('wa.day'), A.input('day', b.day, 'type="date" min="' + A.today() + '"')) + A.field(t('wa.time'), A.input('time', b.time || '', 'type="time"')) +
        '<button type="submit" class="btn is-main">' + T('wa.offer') + '</button><button type="button" class="btn" data-act="wa-other-x">' + T('cancel') + '</button></form>'
        : '<div class="acts">' + (r.status !== 'open' ? '' : dec ? '<button type="button" class="btn is-main" data-act="wa-yes"' + id + '>' + T('wa.yes') + '</button><button type="button" class="btn" data-act="wa-other"' + id + '>' + T('wa.other') + '</button><button type="button" class="btn is-bad" data-act="wa-no"' + id + '>' + T('wa.no') + '</button>'
          : '<button type="button" class="btn is-main" data-act="wa-mine"' + id + '>' + T('wa.mine') + '</button>') + (c.id ? '<a class="btn" href="#whatsapp/chats/' + esc(c.id) + '">' + T('wa.see') + '</a>' : '') + '</div>') + '</li>';
  }
  function bookHTML(b) {
    var c = b.contact || {}, order = b.what === 'order';
    return '<li><a class="row-go" href="#whatsapp/chats/' + esc(c.id || '') + '"><span class="wa-time">' + esc(b.time ? A.hour(b.time) : t('wa.soon')) + '</span><span class="row-t"><b>' + esc(name(b, c)) + '</b><small>' +
      esc([order ? t(b.how === 'delivery' ? 'wa.delivery' : b.how === 'here' ? 'wa.here' : 'wa.pickup') : size(b), phone(b.phone || c.phone)].filter(Boolean).join(' · ')) + (b.status === 'pending' ? A.pill(t('wa.pending'), 'warn') : '') + (b.allergy ? A.pill(t('wa.f.allergy') + colon() + b.allergy, 'bad') : '') +
      '</small>' + ([b.detail, b.room, b.occasion, b.note, b.address].some(Boolean) ? '<small>' + esc([b.detail && b.detail.replace(/\n/g, ', '), b.room, b.occasion, b.note, b.address].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></a>' +
      '<button type="button" class="btn quick is-bad" data-act="wa-cancel" data-id="' + esc(b.id) + '">' + T('wa.cancel') + '</button></li>';
  }
  function deskHTML() {
    var by = {}, first = asks.filter(function (r) { return r.status === 'open'; }), wait = asks.filter(function (r) { return r.status === 'offered'; });
    books.forEach(function (b) { (by[b.day] = by[b.day] || []).push(b); });
    return (!st.on || missingNow() ? needHTML() : '') +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('wa.asks') + '</h2>' + (first.length ? '<p>' + T('wa.asks.p') + '</p>' : '') + '</div></div>' + (first.length ? '<ul class="wa-asks">' + first.map(askHTML).join('') + '</ul>' : '<p class="empty">' + T('wa.asks.none') + '</p>') + '</section>' +
      (wait.length ? '<section class="panel"><div class="panel-h"><div><h2>' + T('wa.waiting') + '</h2></div></div><ul class="wa-asks">' + wait.map(askHTML).join('') + '</ul></section>' : '') +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('wa.books') + '</h2></div></div>' + (books.length ? Object.keys(by).sort().map(function (d) {
        var n = by[d].reduce(function (a, b) { return a + (b.what === 'table' ? b.people || 0 : 0); }, 0);
        return '<h3 class="group-h">' + esc(up(dayName(d))) + (n ? ' · ' + T(n === 1 ? 'wa.person' : 'wa.people', { n: n }) : '') + '</h3><ul class="rows">' + by[d].map(bookHTML).join('') + '</ul>';
      }).join('') : '<p class="empty">' + T('wa.books.none') + '</p>') + '</section>';
  }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* chats */
  function what(m) { return m.text || t(/^(audio|image|video|document|sticker|location|contacts|reaction)$/.test(m.kind) ? 'wa.m.' + m.kind : 'wa.m.other'); }
  function paused(c) { return !!c.paused_until && new Date(c.paused_until) > Date.now(); }
  function peopleHTML() {
    return people.length ? '<ul class="rows">' + people.map(function (c) {
      var m = c.last && c.last[0];
      return '<li><a class="row-go" href="#whatsapp/chats/' + esc(c.id) + '"><span class="row-t"><b>' + esc(c.name || phone(c.phone) || t('wa.noname')) + '</b><small class="wa-last">' + (m ? esc((m.dir === 'out' ? m.by + ': ' : '') + what(m).replace(/\s+/g, ' ')) : '') + '</small></span><span class="wa-side"><small>' + esc(c.last_in ? ago(c.last_in) : '') + '</small>' +
        (paused(c) ? A.pill(t('wa.quiet'), 'warn') : c.lang !== 'es' ? A.pill(t(c.lang)) : '') + '</span></a></li>';
    }).join('') + '</ul>' : '<p class="empty">' + T(q ? 'wa.chats.no' : 'wa.chats.none') + '</p>';
  }
  function bubbles(list, own) { /* own: whose side is on the right */
    var d = '';
    return list.map(function (m) {
      var day = dayOf(m.at), h = day !== d ? '<li class="wa-day">' + esc(up(dayName(day))) + '</li>' : ''; d = day;
      return h + '<li class="wa-b' + (m.dir === own ? ' is-own' : '') + '"><p>' + esc(what(m)) + '</p><small>' + esc((m.dir === 'out' ? m.by + ' · ' : '') + clock(m.at)) + (m.status === 'failed' ? ' ' + A.pill(t('wa.failed'), 'bad') : '') + '</small></li>';
    }).join('');
  }
  function viewChat() {
    if (!chat) return A.go('whatsapp/chats');
    var c = chat.who, quiet = paused(c), old = !c.last_in || Date.now() - new Date(c.last_in) > 235e2 * 3600;
    A.shell('whatsapp', A.backTo('whatsapp/chats', t('wa.t.chats')) + '<div class="head"><div><h1>' + esc(c.name || phone(c.phone) || t('wa.noname')) + '</h1><p>' + (c.phone ? '<a href="https://wa.me/' + esc(c.phone) + '" target="_blank" rel="noopener noreferrer">' + esc(phone(c.phone)) + '</a>' : '') + (c.lang !== 'es' ? ' · ' + T(c.lang) : '') + '</p></div>' +
      '<button type="button" class="btn" data-act="wa-pause" data-id="' + esc(c.id) + '" data-h="' + (quiet ? 0 : st.pause) + '">' + esc(t(quiet ? 'wa.resume' : 'wa.pause', { n: st.pause })) + '</button></div>' +
      '<div class="panel wa-chat"><ul class="wa-bs" id="wa-bs" tabindex="0" aria-label="' + T('wa.t.chats') + '">' + bubbles(chat.list, 'out') + '</ul>' +
      '<form class="wa-say" data-form="wa-say" data-id="' + esc(c.id) + '" novalidate>' + A.field(t('wa.say'), '<textarea name="text" rows="2" maxlength="1500" data-soft></textarea>') + '<button type="submit" class="btn is-main">' + T('wa.send') + '</button>' +
      '<p class="hint">' + esc(quiet ? t('wa.quiet.until', { h: clock(c.paused_until) }) : t('wa.say.p', { n: st.pause })) + (old ? ' ' + T('wa.say.old') : '') + '</p></form></div>' + (owner() ? '<button type="button" class="text-btn wa-forget" data-act="wa-forget" data-id="' + esc(c.id) + '">' + T('wa.forget') + '</button>' : ''));
    bottom();
  }
  function bottom() { var b = $('#wa-bs'); if (b) b.scrollTop = b.scrollHeight; }

  /* who is in charge */
  function options(first) { return [['', first]].concat(active().map(function (s) { return [s.id, s.name]; })); }
  function pickers(k, d) { return A.select(k + '.a', options(t('wa.nobody')), (d || {}).a || '', 'aria-label="' + esc(t('wa.a')) + '"') + A.select(k + '.b', options(t('wa.nobody')), (d || {}).b || '', 'aria-label="' + esc(t('wa.b')) + '"'); }
  function dutyHTML() {
    var mine = owner(), days = Object.keys(st.days || {}).filter(function (d) { return d >= A.today(); }).sort(), who = function (id) { return (person(id) || {}).name || '—'; };
    var list = '<section class="panel"><div class="panel-h"><div><h2>' + T('wa.staff') + '</h2><p>' + T('wa.staff.p') + '</p></div>' + (mine ? '<a class="btn is-main" href="#whatsapp/turnos/nueva">' + T('wa.staff.add') + '</a>' : '') + '</div>' + (staff.length ? '<ul class="rows">' + staff.map(function (s) {
      var in2 = '<span class="row-t"><b>' + esc(s.name) + '</b><small>' + esc(phone(s.phone)) + (s.active ? (s.last_in ? '' : A.pill(t('wa.never'), 'warn')) : A.pill(t('wa.inactive'))) + (s.id === st.boss ? A.pill(t('wa.boss')) : '') + '</small></span>';
      return '<li>' + (mine ? '<a class="row-go" href="#whatsapp/turnos/' + esc(s.id) + '">' + in2 + '</a>' : '<div class="row-go">' + in2 + '</div>') + '</li>';
    }).join('') + '</ul>' : '<p class="empty">' + T('wa.staff.none') + '</p>') + '</section>';
    if (!active().length) return list;
    var week = [1, 2, 3, 4, 5, 6, 0].map(function (w) {
      var d = (st.week || {})[w] || {}, n = up(new Date(Date.UTC(2026, 1, 1 + w)).toLocaleDateString(A.locale(), { weekday: 'long', timeZone: 'UTC' }));
      return '<li><b>' + esc(n) + '</b>' + (mine ? pickers('w' + w, d) : '<span>' + esc(who(d.a)) + '</span><span>' + esc(who(d.b)) + '</span>') + '</li>';
    }).join('');
    var head = '<li class="wa-week-h"><span></span><span>' + T('wa.a') + '</span><span>' + T('wa.b') + '</span></li>';
    if (!mine) return list + '<section class="panel"><div class="set"><div class="set-h"><h2>' + T('wa.week') + '</h2><p>' + T('wa.week.p') + '</p></div><div class="set-b"><ul class="wa-week">' + head + week + '</ul></div></div></section>';
    return list + '<form data-form="wa-duty" novalidate><div class="panel">' + A.part(t('wa.week'), t('wa.week.p'), '<ul class="wa-week">' + head + week + '</ul>') +
      A.part(t('wa.boss'), t('wa.boss.p'), A.field(t('wa.boss'), A.select('boss', options(t('wa.nobody')), st.boss))) +
      A.part(t('wa.days'), t('wa.days.p'), '<ul class="wa-week" id="wa-days">' + days.map(function (d) { return dayRow(d, st.days[d]); }).join('') + '</ul><div><button type="button" class="btn" data-act="wa-day-add">' + T('wa.days.add') + '</button></div>') + '</div>' + A.saveBar() + '</form>';
  }
  function dayRow(d, x) { turn++; return '<li class="is-date" data-day="' + turn + '">' + '<input type="date" name="d' + turn + '.d" value="' + esc(d) + '" min="' + A.today() + '" aria-label="' + T('wa.day') + '">' + pickers('d' + turn, x) + '<button type="button" class="btn is-bad" data-act="wa-day-rm" aria-label="' + T('delete') + '">×</button></li>'; }
  function viewStaff(id) {
    var s = id === 'nueva' ? { id: '', name: '', phone: '', agreed: false, active: true } : person(id);
    if (!s || !owner()) return A.go('whatsapp/turnos');
    A.shell('whatsapp', A.backTo('whatsapp/turnos', t('wa.t.turnos')) + A.head(s.id ? s.name : t('wa.staff.new')) + '<form data-form="wa-staff" data-id="' + esc(s.id) + '" novalidate><div class="panel">' +
      A.part(t('wa.staff.who'), '', '<div class="two is-soft">' + A.field(t('t.name'), A.input('name', s.name, 'type="text" maxlength="40" autocomplete="off"')) + A.field(t('wa.staff.phone'), A.input('phone', phone(s.phone), 'type="tel" inputmode="tel" maxlength="24" autocomplete="off" placeholder="8888-1234"')) + '</div>') +
      A.part(t('wa.staff.ok'), t('wa.staff.ok.p'), '<div class="f">' + A.check('agreed', t('wa.staff.agreed'), s.agreed) + '</div>' + A.check('active', t('wa.staff.active'), s.active)) +
      (s.id ? A.part(t('wa.test'), t('wa.test.p'), '<div><button type="button" class="btn" data-act="wa-hello" data-id="' + esc(s.id) + '">' + T('wa.test.go') + '</button></div>') : '') + '</div>' +
      A.saveBar('<a class="btn" href="#whatsapp/turnos">' + T('cancel') + '</a>' + (s.id ? '<button type="button" class="btn is-bad is-end" data-act="wa-staff-rm" data-id="' + esc(s.id) + '">' + T('delete') + '</button>' : '')) + '</form>');
  }

  /* settings */
  function num(n, label, value, min, max) { return A.field(label, A.input(n, value, 'type="number" inputmode="numeric" step="1" min="' + min + '" max="' + max + '" data-min="' + min + '" data-max="' + max + '"')); }
  function linkHTML() { /* what is connected; after "Revisar", whether it really works */
    var r = (ready && ready.ready) || {}, x = extra || {}, c = x.check || {}, row = function (h, p, kind, word) { return '<li><div class="row-go"><span class="row-t"><b>' + esc(h) + '</b><small>' + esc(p) + '</small></span></div>' + (word ? A.pill(t(word), kind) : '') + '</li>'; };
    var works = function (k, keys) {
      var no = k === 'whatsapp' ? x.check && !x.check.whatsapp : k === 'claude' ? x.check && x.check.claudeError : '';
      if (!r[k]) return row(t('wa.s.' + k), keys, 'warn', 'wa.lack');
      if (!x.check || (k !== 'whatsapp' && k !== 'claude')) return row(t('wa.s.' + k), keys, 'ok', 'wa.ok');
      return row(t('wa.s.' + k), no ? (k === 'claude' ? x.check.claudeError : x.check.whatsappError || keys) : k === 'whatsapp' ? x.check.whatsapp : keys, no ? 'bad' : 'ok', no ? 'wa.fails' : 'wa.works');
    };
    return '<div class="panel-h"><div><h2>' + T('wa.link') + '</h2><p>' + T('wa.link.p') + '</p></div><div class="acts"><button type="button" class="btn" data-act="wa-check">' + T('wa.check') + '</button><button type="button" class="btn" data-act="wa-tpl"' + (r.whatsapp && r.account ? '' : ' disabled') + '>' + T('wa.tpl') + '</button></div></div><ul class="rows">' +
      [['whatsapp', 'WHATSAPP_TOKEN, WHATSAPP_PHONE_ID'], ['secret', 'WHATSAPP_APP_SECRET'], ['account', 'WHATSAPP_ACCOUNT_ID'], ['claude', 'ANTHROPIC_API_KEY'], ['email', 'RESEND_API_KEY']].map(function (k) { return works(k[0], k[1]); }).join('') +
      (c.whatsapp ? row(t('wa.s.active'), c.active ? '' : t('wa.s.active.p'), c.active ? 'ok' : 'warn', c.active ? 'wa.works' : 'wa.lack') +
        row(t('wa.s.hears'), c.hears ? (c.last ? t('wa.s.last', { w: ago(c.last) }) : t('wa.s.none')) : t('wa.s.hears.p'), c.hears ? (c.last ? 'ok' : 'warn') : 'bad', c.hears ? (c.last ? 'wa.works' : 'wa.try') : 'wa.lack') +
        (c.until ? row(t('wa.s.until', { d: c.until.split('-').reverse().join('/') }), t('wa.s.until.p'), 'warn', 'wa.soon') : '') : '') +
      (x.check ? row(t('wa.s.menu'), t('wa.s.menu.n', { n: x.check.dishes }), x.check.dishes ? 'ok' : 'bad', x.check.dishes ? 'wa.works' : 'wa.fails') : '') +
      (ready && ready.word ? [['wa.hook', ready.hook], ['wa.word', ready.word]].map(function (y) {
        return '<li><div class="row-go"><span class="row-t"><b>' + T(y[0]) + '</b><small class="wa-hook">' + esc(y[1]) + '</small></span></div><button type="button" class="btn" data-act="wa-copy" data-v="' + esc(y[1]) + '" aria-label="' + T('wa.copy') + ': ' + T(y[0]) + '">' + T('wa.copy') + '</button></li>';
      }).join('') : '') + '</ul>' +
      (c.whatsapp && !c.active ? '<form class="wa-pin" data-form="wa-pin" novalidate>' + A.field(t('wa.pin'), A.input('pin', '', 'type="text" inputmode="numeric" maxlength="6" autocomplete="off" data-soft')) + '<button type="submit" class="btn is-main">' + T('wa.pin.go') + '</button><p class="hint">' + T('wa.pin.p') + '</p></form>' : '') +
      (x.tpl ? '<h3 class="group-h">' + T('wa.tpls') + '</h3><ul class="rows">' + (x.tpl.errors || []).map(function (e) { return row(e, '', 'bad', 'wa.fails'); }).join('') + (x.tpl.templates || []).map(function (y) {
        return row(y.name, y.language, y.status === 'APPROVED' ? 'ok' : y.status === 'REJECTED' ? 'bad' : 'warn', 'wa.tpl.' + (/^(APPROVED|REJECTED)$/.test(y.status) ? y.status : 'PENDING'));
      }).join('') + '</ul>' : '');
  }
  function whole(html) { return html.replace(/\+\d[\d -]*\d/g, '<span class="wa-nb">$&</span>'); } // a number does not break in two at the end of a line
  function whoHTML() { /* the two numbers, each with what it gets */
    var now = WHO.now(st, staff), on = !!(ready && ready.ready && ready.ready.whatsapp), day = A.today(), d = (st.days || {})[day] || (st.week || {})[new Date(day + 'T12:00:00Z').getUTCDay()] || {}, here = person(d.a) || person(d.b);
    var turns = function (k) { return ' <a href="#whatsapp/turnos">' + T(k) + '</a>'; }, second = Object.keys(st.week || {}).some(function (w) { return !!person((st.week[w] || {}).b); }), today = here && here !== now.desk ? '<b>' + whole(T('wa.desk.today', { n: here.name + ' · ' + phone(here.phone) })) + '</b> ' : '';
    var place = function (k, more) {
      var p = now[k] || {};
      return '<div class="wa-who" id="wa-' + k + '" role="group" aria-label="' + T('wa.' + k) + '"><div class="two">' + A.field(t('wa.s.whatsapp'), A.input(k + '.phone', phone(p.phone), 'type="tel" inputmode="tel" maxlength="24" autocomplete="off" placeholder="8888-1234"')) + A.field(t('t.name'), A.input(k + '.name', p.name, 'type="text" maxlength="40" autocomplete="off"')) + '</div>' +
        '<p class="hint wa-who-as" aria-live="polite"></p><div class="f" hidden>' + A.check(k + '.ok', t('wa.staff.agreed'), false) + '</div>' +
        (p.id && (on || !p.active) ? '<div class="wa-who-now">' + (p.active ? '<button type="button" class="btn quick" data-act="wa-hello" data-id="' + esc(p.id) + '">' + T('wa.test.go') + '</button>' + (p.last_in ? '' : A.pill(t('wa.never'), 'warn')) : A.pill(t('wa.inactive'), 'warn')) + '</div>' : '') + more + '</div>';
    };
    return A.part(t('wa.boss'), t('wa.boss.p'), place('boss', '')) +
      A.part(t('wa.desk'), t(second ? 'wa.desk.p2' : 'wa.desk.p', { n: st.wait1 }), now.byDay ? '<p class="hint">' + T('wa.desk.days') + ' ' + today + turns('wa.desk.see') + '</p>' : place('desk', '<p class="hint">' + today + T('wa.desk.none') + turns('wa.desk.other') + '</p>'));
  }
  function whoTyped(f) { var x = function (k) { return { name: A.val(f, k + '.name'), phone: A.val(f, k + '.phone') }; }; return { boss: x('boss'), desk: x('desk'), call: { boss: t('wa.boss'), desk: t('wa.desk') } }; }
  function whoHints(f) { /* while a number is typed: how it was understood or whose it is, and if somebody has to agree first */
    var now = WHO.now(st, staff), p = WHO.plan(st, staff, whoTyped(f));
    ['boss', 'desk'].forEach(function (k) {
      var box = $('#wa-' + k), d, same, known, live;
      if (!box) return;
      d = WHO.read(A.val(f, k + '.phone')); same = !!now[k] && now[k].phone === d; known = staff.filter(function (s) { return s.phone === d; })[0]; live = $('.wa-who-now', box);
      $('.wa-who-as', box).innerHTML = !d || same ? '' : known ? T('wa.who.known', { n: known.name }) : whole(T('wa.who.as', { n: phone(d) }));
      f.elements[k + '.ok'].closest('.f').hidden = !p.ask[k];
      if (live) live.hidden = !same;
    });
  }
  function whoLeft(now, who, routes) { /* who had a place and is now without any: still on the list, and that has to be said */
    var had = JSON.stringify([WHO.set(st, now, '', who.desk ? who.desk.id || 'new' : '').week || st.week, st.days, routes]), n = [now.boss, now.desk].filter(function (p, i, all) {
      return p && all.indexOf(p) === i && !(who.boss && who.boss.id === p.id) && !(who.desk && who.desk.id === p.id) && had.indexOf('"' + p.id + '"') < 0;
    }).map(function (p) { return p.name; });
    return n.length ? t(n[1] ? 'wa.who.left2' : 'wa.who.left', { n: n.join(A.lang() === 'zh' ? '、' : A.lang() === 'en' ? ' and ' : /^h?i(?!e)/i.test(n[1]) ? ' e ' : ' y ') }) : t('wa.saved');
  }
  function keepPeople(who) { /* the people first: the settings name them by id */
    return ['boss', 'desk'].reduce(function (job, k) {
      return job.then(function () {
        var p = who[k], row = p && p.row, old = p && person(p.id);
        if (!p || !Object.keys(row).length) return;
        p.row = {}; // the same person can have both places
        return (A.demo ? Promise.resolve([Object.assign({ id: 's' + Date.now() }, old, row, old && !row.phone ? {} : { last_in: null })])
          : A.rest('/rest/v1/wa_staff' + (old ? '?id=eq.' + encodeURIComponent(p.id) : ''), { method: old ? 'PATCH' : 'POST', body: row, prefer: 'return=representation' }).catch(function (e) { if (e.more && e.more.status === 409) return []; throw e; })
        ).then(function (r) {
          if (!r || !r.length) return loadHouse().then(function () { throw A.fail('conflict'); }); // somebody else changed the list meanwhile
          p.id = r[0].id; if (old) Object.assign(old, r[0]); else staff.push(r[0]); // should the settings fail now, saving again finds them on the list
        });
      });
    }, Promise.resolve());
  }
  function setHTML() {
    var to = function (n) { return A.select('r.' + n, [['', t('wa.boss')], ['mail', t('wa.mail.w')]].concat(active().map(function (s) { return [s.id, s.name]; })), st.routes[n]); };
    return '<form data-form="wa-set" novalidate><div class="panel"><div class="panel-h is-lead"><div><h2>' + T('wa.who') + '</h2><p>' + T('wa.who.p') + '</p></div></div>' + whoHTML() +
      A.part(t('wa.mails'), t('wa.mails.p'), A.field(t('wa.mail.to'), A.input('mail', st.mail, 'type="email" maxlength="254" autocapitalize="none" spellcheck="false"')) + A.field(t('wa.mail.from'), A.input('sender', st.sender, 'type="text" maxlength="160" autocapitalize="none" spellcheck="false" placeholder="Tin Jo &lt;reservas@tinjo.com&gt;"')) + num('mailWait', t('wa.mail.wait'), Math.round(st.mailWait / 60), 1, 48)) +
      A.part(t('wa.rest'), '', A.field(t('wa.k.complaint'), to('complaint')) + A.field(t('wa.k.invoice'), to('invoice')) + A.field(t('wa.k.job'), to('job'))) + '</div><div class="panel">' +
      A.part(t('wa.name'), t('wa.name.p'), A.field(t('t.name'), A.input('name', st.name, 'type="text" maxlength="20" autocomplete="off"'), '<p class="hint"><b id="wa-hi">' + T('wa.name.hi') + '</b></p>') + '<p class="hint">' + T('wa.name.ai') + '</p>') +
      A.part(t('wa.group'), t('wa.group.p'), num('group', t('wa.group.l'), st.group, 1, 500)) +
      A.part(t('wa.alert'), t('wa.alert.p'), '<div class="two">' + A.field(t('wa.from'), A.input('from', st.from, 'type="time"')) + A.field(t('wa.to'), A.input('to', st.to, 'type="time"')) + '</div><div class="two">' + num('wait1', t('wa.wait1'), st.wait1, 2, 120) + num('wait2', t('wa.wait2'), st.wait2, 3, 240) + '</div>') +
      A.part(t('wa.voice'), t('wa.voice.p'), A.field(t('wa.facts'), '<textarea name="facts" rows="4" maxlength="3000">' + esc(st.facts) + '</textarea>', '<p class="hint">' + T('wa.facts.p') + '</p>') + A.field(t('wa.offers'), '<textarea name="offers" rows="3" maxlength="1500">' + esc(st.offers) + '</textarea>', '<p class="hint">' + T('wa.offers.p') + '</p>')) +
      A.part(t('wa.limits'), t('wa.limits.p'), num('pause', t('wa.pause.l'), st.pause, 1, 72) + '<div class="two is-soft">' + num('daily', t('wa.daily'), st.daily, 5, 500) + num('cap', t('wa.cap'), st.cap, 20, 20000) + '</div>') +
      '</div>' + A.saveBar() + '</form><section class="panel" id="wa-link">' + linkHTML() + '</section>';
  }

  /* what it is used for and what it costs */
  function monthEnd(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).toISOString().slice(0, 10); }
  function loadUse() {
    var from = use.month + '-01', to = monthEnd(use.month);
    if (A.demo) { use.days = sample.days(from, to); return Promise.resolve(); }
    return A.rest('/rest/v1/rpc/wa_usage', { method: 'POST', body: { p_from: from, p_to: to } }).then(function (r) { use.days = r; });
  }
  function nf(n) { return (+n).toLocaleString(A.locale()); }
  function usd(n, about) { var d = about && n >= 10 ? 0 : n > 0 && n < 0.1 ? 3 : 2; return '$' + (+n).toLocaleString(A.locale(), { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function dateOf(d, o) { o.timeZone = 'UTC'; return new Date(d + 'T12:00:00Z').toLocaleDateString(A.locale(), o); }
  function dayIn(d, size) { return dateOf(d, A.lang() === 'en' ? { weekday: size, month: 'short', day: 'numeric' } : { weekday: size, day: 'numeric' }); } // sábado 7 · Saturday, Nov 7 · 7日星期六
  function costOf(x) { return x.paid * st.price + +x.usd; }
  function useHTML() {
    var m = use.month, here = A.today().slice(0, 7), s = COST.sum(use.days, st.price, st.fixed), next = m === here ? COST.ahead(use.days, st.price, st.fixed, A.today()) : null, M = nf(COST.FREE), price = '$' + st.price.toLocaleString(A.locale(), { maximumFractionDigits: 5 });
    var to = function (n) { var d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)); return d.toISOString().slice(0, 7); }, nav = function (n, k, sign) { return to(n) > here ? '<span class="btn" aria-hidden="true">' + sign + '</span>' : '<a class="btn" href="#whatsapp/uso/' + to(n) + '" aria-label="' + T(k) + '">' + sign + '</a>'; };
    var line = function (h, p, v, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + esc(h) + (p ? '<small>' + esc(p) + '</small>' : '') + '</th><td>' + esc(usd(v)) + '</td></tr>'; }, tile = function (k, v) { return '<div><dt>' + T(k) + '</dt><dd>' + esc(v) + '</dd></div>'; };
    var by = {}, all = [], top = null, i, d; use.days.forEach(function (x) { by[x.day] = x; if (x.sent && (!top || x.sent > top.sent)) top = x; });
    for (i = 1; i <= +monthEnd(m).slice(8); i++) { d = m + '-' + (i < 10 ? '0' : '') + i; all.push(by[d] || { day: d, sent: 0, chats: 0, booked: 0, paid: 0, usd: 0 }); }
    var step = COST.step(top ? top.sent : 0), roof = step * 2;
    return '<section class="panel"><div class="use-h">' + nav(-1, 'wa.u.prev', '‹') + '<h2>' + esc(up(dateOf(m + '-01', { month: 'long', year: 'numeric' }))) + '</h2>' + nav(1, 'wa.u.next', '›') + '</div>' +
      '<div class="use-top"><p class="use-big"><b>' + esc(usd(s.total)) + '</b> <span>' + T(m === here ? 'wa.u.now' : 'wa.u.all') + '</span></p>' + (m === here ? '<p>' + esc(next ? t('wa.u.ahead', { n: usd(next.total, true) }) : s.chats ? t('wa.u.soon') : t('wa.u.none')) + '</p>' : s.chats ? '' : '<p>' + T('wa.u.none') + '</p>') + '</div>' +
      '<dl class="use-n">' + tile('wa.u.chats', nf(s.chats)) + tile('wa.u.booked', nf(s.booked)) + tile('wa.u.each', s.chats ? usd((s.wa + s.usd) / s.chats) : '—') + '</dl></section>' +
      '<section class="panel use-b"><div class="panel-h"><div><h2>' + T('wa.u.wa') + '</h2><p>' + esc(s.left ? t('wa.u.left', { n: nf(s.left), p: price }) : t('wa.u.over', { m: M, p: price })) + '</p></div></div>' +
      '<div class="use-meter' + (s.left ? '' : ' is-full') + '" role="img" aria-label="' + T('wa.u.meter', { n: nf(COST.FREE - s.left), m: M }) + '"><i data-w="' + (100 - s.left / COST.FREE * 100) + '"></i></div><p class="use-m">' + T('wa.u.meter', { n: nf(COST.FREE - s.left), m: M }) + '</p>' +
      (top ? '<figure class="use-fig"><figcaption><h3>' + T('wa.u.day') + '</h3><p id="use-say">' + T('wa.u.peak', { d: dayIn(top.day, 'long'), n: nf(top.sent) }) + '</p></figcaption><div class="use-plot"><div class="use-grid" aria-hidden="true"><i><span>' + nf(step) + '</span></i><i><span>' + nf(roof) + '</span></i></div>' +
        '<div class="use-bars" role="group" aria-label="' + T('wa.u.day') + '">' + all.map(function (x, n) { return '<button type="button" tabindex="' + (n ? -1 : 0) + '" aria-label="' + esc(t('wa.u.read', { d: dayIn(x.day, 'long'), n: nf(x.sent), c: nf(x.chats), p: usd(costOf(x)) })) + '"><i data-h="' + (x.sent / roof * 100) + '"></i></button>'; }).join('') + '</div>' +
        '<div class="use-x" aria-hidden="true">' + all.map(function (x, n) { return '<span>' + (!n || (n + 1) % 5 === 0 && n < 30 ? n + 1 : '') + '</span>'; }).join('') + '</div></div></figure>' +
        '<details class="use-all"><summary>' + T('wa.u.table') + '</summary><table><thead><tr><th scope="col">' + T('wa.day') + '</th><th scope="col">' + T('wa.u.chats') + '</th><th scope="col">' + T('wa.u.c.sent') + '</th><th scope="col">' + T('wa.u.booked') + '</th><th scope="col">' + T('wa.u.c.cost') + '</th></tr></thead><tbody>' +
        all.filter(function (x) { return by[x.day]; }).map(function (x) { return '<tr><th scope="row">' + esc(dayIn(x.day, 'short')) + '</th><td>' + nf(x.chats) + '</td><td>' + nf(x.sent) + '</td><td>' + nf(x.booked) + '</td><td>' + esc(usd(costOf(x))) + '</td></tr>'; }).join('') + '</tbody></table></details>' : '') + '</section>' +
      '<section class="panel use-b"><div class="panel-h"><div><h2>' + T('wa.u.where') + '</h2><p>' + T('wa.u.note') + '</p></div></div><table class="use-sum"><tbody>' + line('WhatsApp', t('wa.u.w.wa', { n: nf(s.charged), m: nf(s.sent) }), s.wa) + line('Claude', t('wa.u.w.claude', { n: nf(s.read) }), s.usd) + line(t('wa.u.fixed'), '', st.fixed) + line(t('wa.u.total'), '', s.total, 'is-sum') + '</tbody></table></section>' +
      '<section class="panel use-b"><div class="panel-h"><div><h2>' + T('wa.u.if') + '</h2><p id="use-per"></p></div></div><div class="use-calc"><label class="f"><span>' + T('wa.u.range') + '</span><input type="range" id="use-n" min="1" max="100" value="' + use.n + '" data-soft></label><output id="use-of" for="use-n"></output><p class="use-big"><b id="use-is"></b> <span>' + T('wa.u.month') + '</span></p><p class="hint" id="use-how"></p></div></section>' +
      '<form data-form="wa-cost" novalidate><div class="panel">' + A.part(t('wa.u.prices'), t('wa.u.prices.p'), '<div class="two is-soft">' + A.field(t('wa.u.price'), A.input('price', st.price, 'type="text" inputmode="decimal" maxlength="9" autocomplete="off"')) + A.field(t('wa.u.fixed'), A.input('fixed', st.fixed, 'type="text" inputmode="decimal" maxlength="9" autocomplete="off"')) + '</div><p class="hint">' + T('wa.u.fixed.p') + '</p>') + '</div>' + A.saveBar() + '</form>';
  }
  function useCalc() { /* the calculator: how much with so many people a day */
    var per = COST.per(use.days), x = COST.guess(use.n, per, st.price, st.fixed);
    $('#use-per').textContent = t(per.own ? 'wa.u.own' : 'wa.u.tests', { n: nf(Math.round(per.sent * 10) / 10) });
    $('#use-of').textContent = nf(use.n); $('#use-is').textContent = usd(x.total, true);
    $('#use-how').textContent = t('wa.u.how', { c: nf(x.chats), w: usd(x.wa), k: usd(x.usd), f: usd(st.fixed) });
  }
  function useWire() { /* a day says its numbers when it is pointed at, tapped or reached with the arrows */
    var b = $('.use-bars'), said = $('#use-say'), was = said && said.textContent;
    $$('#wa [data-w]').forEach(function (x) { x.style.width = x.getAttribute('data-w') + '%'; }); // the page's security rules allow no sizes written in the HTML
    $$('#wa [data-h]').forEach(function (x) { x.style.height = x.getAttribute('data-h') + '%'; });
    useCalc();
    if (!b) return;
    var show = function (e) { var x = e.target.closest('button'); if (!x) return; $$('.is-on', b).forEach(function (y) { y.classList.remove('is-on'); }); x.classList.add('is-on'); said.textContent = x.getAttribute('aria-label'); };
    b.onpointerover = b.onclick = show; b.addEventListener('focusin', show);
    b.onpointerleave = function (e) { if (e.pointerType === 'touch' || b.contains(document.activeElement)) return; $$('.is-on', b).forEach(function (y) { y.classList.remove('is-on'); }); said.textContent = was; };
    b.onkeydown = function (e) {
      var to = { ArrowRight: 'nextElementSibling', ArrowLeft: 'previousElementSibling' }[e.key], x = to && document.activeElement[to];
      if (e.key === 'Home') x = b.firstElementChild; if (e.key === 'End') x = b.lastElementChild;
      if (x) { e.preventDefault(); document.activeElement.tabIndex = -1; x.tabIndex = 0; x.focus(); show({ target: x }); }
    };
  }

  /* ---------- coming in, and looking again every so often ---------- */
  function view(p, id) {
    clearInterval(timer);
    tab = TABS.indexOf(p) > -1 ? p : 'reservas'; open = ''; extra = null;
    if (OWN.indexOf(tab) > -1 && !owner()) tab = 'reservas';
    var mark = tab + '/' + id, now = function () { return mark === was && A.at() === 'whatsapp'; };
    was = mark;
    if (!ready) A.shell('whatsapp', '<p class="loading">…</p>');
    (ready ? Promise.resolve() : loadHouse()).then(function () {
      if (!now()) return;
      if (tab === 'turnos') { if (id) return viewStaff(id); return frame(dutyHTML()); }
      if (tab === 'ajustes') { frame(setHTML()); if (id === 'conexion') $('#wa-link').scrollIntoView(); return; }
      if (tab === 'uso') { use.month = /^\d{4}-(0[1-9]|1[0-2])$/.test(id) && id <= A.today().slice(0, 7) ? id : A.today().slice(0, 7); return loadUse().then(function () { if (now()) { frame(useHTML()); useWire(); } }); }
      if (tab === 'probar') { frame('<div id="wa-lab"></div>'); return window.TINJO_WA_LAB($('#wa-lab'), { t: t, esc: esc, lang: A.lang(), demo: A.demo ? sample.lab() : null, turn: function (x) { x.do = 'try'; return call(x); }, oops: A.oops, saved: trialLog, save: function (x) { trialLog = x; } }); }
      if (tab === 'chats' && id) return loadChat(id).then(function () { if (now()) { viewChat(); again(now, id); } });
      frame(tab === 'chats' ? A.field(t('wa.find'), '<input type="search" id="wa-q" value="' + esc(q) + '" autocomplete="off">') + '<div class="panel" id="wa-people"><p class="empty">…</p></div>' : asks.length || books.length ? deskHTML() : '<p class="loading">…</p>');
      return (tab === 'chats' ? loadPeople() : loadDesk()).then(function () { if (now()) { draw(); again(now, ''); } });
    }).catch(function (e) { if (now() || !ready) A.oops(e); });
  }
  function draw() {
    if (tab === 'chats') { var b = $('#wa-people'); if (b) b.innerHTML = peopleHTML(); } else { frame(deskHTML()); }
  }
  function again(now, id) {
    var seen = JSON.stringify(id ? chat : tab === 'chats' ? people : [asks, books]);
    clearInterval(timer);
    if (A.demo) return;
    timer = setInterval(function () {
      if (!now()) return clearInterval(timer);
      if (document.hidden || open || $('dialog[open]')) return;
      (id ? loadChat(id) : tab === 'chats' ? loadPeople() : loadDesk()).then(function () {
        var next = JSON.stringify(id ? chat : tab === 'chats' ? people : [asks, books]);
        if (!now() || open || next === seen) return;
        seen = next;
        if (id) { $('#wa-bs').innerHTML = bubbles(chat.list, 'out'); bottom(); } else { var y = window.pageYOffset; draw(); window.scrollTo(0, y); }
      }, function () { /* the next look will tell */ });
    }, id ? 8000 : 15000);
  }
  function reload(said) { return loadDesk().then(function () { open = ''; if (tab === 'reservas') draw(); if (said) A.toast(said); }); }
  function told(r) { return A.lang() === 'es' && r.said ? r.said : t('wa.c.' + (r.code || 'over')); }

  /* ---------- what is tapped, typed and sent ---------- */
  function act(a, el) {
    var id = el.getAttribute('data-id'), r = asks.filter(function (x) { return x.id === id; })[0], b, k;
    var decide = function (answer) { el.disabled = true; return call({ do: 'decide', request: id, answer: answer }).then(function (x) { return reload(told(x)); }).catch(function (e) { el.disabled = false; A.oops(e); }); };
    if (a === 'wa-yes') return decide('yes');
    if (a === 'wa-mine') return decide('mine');
    if (a === 'wa-no') return A.ask(t('wa.no.h', { n: name(r.booking, r.contact) }), t('wa.no.p'), t('wa.no'), { bad: 1 }).then(function (y) { if (y) decide('no'); });
    if (a === 'wa-other') { open = id; draw(); k = $('.wa-other [name="time"]'); if (k) k.focus(); return; }
    if (a === 'wa-other-x') { open = ''; return draw(); }
    if (a === 'wa-cancel') {
      b = books.filter(function (x) { return x.id === id; })[0];
      return A.ask(t('wa.cancel.h', { n: name(b, b.contact) }), t('wa.cancel.p'), t('wa.cancel.go'), { bad: 1, no: t('back') }).then(function (y) { if (y) call({ do: 'cancel', booking: id }).then(function () { return reload(t('wa.cancel.done')); }).catch(A.oops); });
    }
    if (a === 'wa-pause') { el.disabled = true; return call({ do: 'pause', contact: id, hours: +el.getAttribute('data-h') }).then(function () { return loadChat(id); }).then(viewChat).catch(function (e) { el.disabled = false; A.oops(e); }); }
    if (a === 'wa-forget') {
      return A.ask(t('wa.forget.h', { n: chat.who.name || phone(chat.who.phone) || t('wa.noname') }), t('wa.forget.p'), t('wa.forget.go'), { bad: 1, no: t('back') }).then(function (y) {
        if (y) call({ do: 'forget', contact: id }).then(function () { A.go('whatsapp/chats'); A.toast(t('wa.forget.done')); }).catch(A.oops);
      });
    }
    if (a === 'wa-on') {
      var turnOn = !st.on, set = function () { el.disabled = true; save({ on: turnOn }).then(function () { A.toast(t(turnOn ? 'wa.on.done' : 'wa.off.done')); view(tab === 'reservas' ? '' : tab, ''); }).catch(function (e) { el.disabled = false; A.oops(e); }); };
      return turnOn ? A.ask(t('wa.on.h'), t('wa.on.p'), t('wa.on.go')).then(function (y) { if (y) set(); }) : set();
    }
    if (a === 'wa-day-add') { $('#wa-days').insertAdjacentHTML('beforeend', dayRow('', {})); $$('#wa-days input').pop().focus(); return A.touch(); }
    if (a === 'wa-day-rm') { el.closest('li').remove(); return A.touch(); }
    if (a === 'wa-staff-rm') {
      b = person(id);
      return A.ask(t('wa.staff.rm', { n: b.name }), t('wa.staff.rm.p'), t('delete'), { bad: 1 }).then(function (y) {
        if (y) (A.demo ? Promise.resolve(staff = staff.filter(function (s) { return s.id !== id; })) : A.rest('/rest/v1/wa_staff?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).then(loadHouse)).then(function () { A.clean(); A.go('whatsapp/turnos'); A.toast(t('wa.saved')); }).catch(A.oops);
      });
    }
    if (a === 'wa-hello') { el.disabled = true; return call({ do: 'hello', staff: id }).then(function (x) { el.disabled = false; A.toast(x.error ? t('wa.test.no', { e: x.error }) : t('wa.test.ok'), !!x.error); }).catch(function (e) { el.disabled = false; e.more && e.more.body && e.more.body.error === 'whatsapp' ? A.toast(t('wa.test.off'), true) : A.oops(e); }); }
    if (a === 'wa-check' || a === 'wa-tpl') { el.disabled = true; el.textContent = t('wa.checking'); return look(a === 'wa-check' ? 'check' : 'templates'); }
    if (a === 'wa-copy') {
      var said = function () { A.toast(t('t.copied')); };
      return navigator.clipboard ? navigator.clipboard.writeText(el.getAttribute('data-v')).then(said, function () { /* the text can still be selected */ }) : undefined;
    }
  }
  function look(what) { return call({ do: what }).then(function (x) { extra = extra || {}; extra[what === 'check' ? 'check' : 'tpl'] = x; }, A.oops).then(function () { var b = $('#wa-link'); if (b) b.innerHTML = linkHTML(); }); }
  function submit(kind, f) {
    var id = f.getAttribute('data-id'), btn = $('[type="submit"]', f);
    if (kind === 'wa-other') {
      var time = A.val(f, 'time'), day = A.val(f, 'day');
      if (!time) return A.wrong(f, 'time', t('wa.time.need'));
      if (day && day < A.today()) return A.wrong(f, 'day', t('wa.day.past'));
      btn.disabled = true;
      return void call({ do: 'decide', request: id, answer: { day: day || undefined, time: time } }).then(function (x) { return reload(told(x)); }).catch(function (e) { btn.disabled = false; A.oops(e); });
    }
    if (kind === 'wa-say') {
      var text = A.val(f, 'text');
      if (!text) return A.wrong(f, 'text', t('wa.say.need'));
      btn.disabled = true;
      return void call({ do: 'say', contact: id, text: text }).then(function () { return loadChat(id); }).then(function () { viewChat(); }).catch(function (e) { btn.disabled = false; e.more && e.more.body && e.more.body.error === 'notsent' ? A.toast(t('wa.failed.p'), true) : A.oops(e); });
    }
    if (kind === 'wa-pin') {
      var pin = A.val(f, 'pin');
      if (!/^\d{6}$/.test(pin)) return A.wrong(f, 'pin', t('wa.pin.need'));
      btn.disabled = true;
      return void call({ do: 'activate', pin: pin }).then(function (x) { if (x.error) { btn.disabled = false; return A.wrong(f, 'pin', x.error); } A.toast(t('wa.pin.done')); return look('check'); }).catch(function (e) { btn.disabled = false; A.oops(e); });
    }
    if (kind === 'wa-staff') {
      var s = { name: A.val(f, 'name'), phone: WHO.read(A.val(f, 'phone')), agreed: A.on(f, 'agreed'), active: A.on(f, 'active') }, ok = true;
      if (!s.name) ok = A.wrong(f, 'name', t('wa.need.name'));
      if (!s.phone) ok = A.wrong(f, 'phone', t('wa.need.phone'));
      else if (staff.some(function (x) { return x.phone === s.phone && x.id !== id; })) ok = A.wrong(f, 'phone', t('wa.need.other'));
      if (s.active && !s.agreed) ok = A.wrong(f, 'agreed', t('wa.need.agreed'));
      if (!ok) return;
      var job = A.demo ? Promise.resolve(id ? Object.assign(person(id), s) : staff.push(Object.assign({ id: 's' + Date.now(), last_in: null }, s)))
        : A.rest('/rest/v1/wa_staff' + (id ? '?id=eq.' + encodeURIComponent(id) : ''), { method: id ? 'PATCH' : 'POST', body: s, prefer: 'return=minimal' }).then(loadHouse, function (e) { if (e.more && e.more.status === 409) { A.wrong(f, 'phone', t('wa.need.other')); } throw e; });
      return void A.busy(f, job, 'whatsapp/turnos', t('wa.saved'));
    }
    if (kind === 'wa-duty') {
      var week = {}, days = {}, good = true, pair = function (n) { var o = {}, a = A.val(f, n + '.a'), z = A.val(f, n + '.b'); if (a) o.a = a; if (z && z !== a) o.b = z; return o; };
      [0, 1, 2, 3, 4, 5, 6].forEach(function (w) { week[w] = pair('w' + w); });
      $$('#wa-days > li', f).forEach(function (li) { var n = 'd' + li.getAttribute('data-day'), d = A.val(f, n + '.d'), o = pair(n); if (d && o.a) days[d] = o; else if (d || o.a) { good = false; f.elements[d ? n + '.a' : n + '.d'].focus(); } });
      if (!good) return A.toast(t('wa.days.need'), true);
      return void A.busy(f, save({ week: week, days: days, boss: A.val(f, 'boss') }), 'whatsapp/turnos', t('wa.saved'));
    }
    if (kind === 'wa-cost') {
      var cost = {}, all = true;
      ['price', 'fixed'].forEach(function (n) { var x = A.val(f, n).replace(/[$\s]/g, '').replace(',', '.'), y = +x; if (!x || !isFinite(y) || y < 0 || y > (n === 'price' ? 5 : 10000)) all = A.wrong(f, n, t('wa.need.money', { n: n === 'price' ? '0.0113' : '25' })); else cost[n] = y; });
      return all ? void A.busy(f, save(cost), 'whatsapp/uso/' + use.month, t('wa.saved')) : undefined;
    }
    if (kind === 'wa-set') {
      var v = { routes: {} }, fine = true, now = WHO.now(st, staff), who = WHO.plan(st, staff, whoTyped(f));
      ['boss', 'desk'].forEach(function (k) {
        var no = who.bad[k + '.phone'], ok = f.elements[k + '.ok'];
        if (no) fine = A.wrong(f, k + '.phone', t(no));
        if (who.ask[k] && !ok.checked) fine = A.wrong(f, k + '.ok', t('wa.need.agreed'));
      });
      ['group', 'wait1', 'wait2', 'mailWait', 'pause', 'daily', 'cap'].forEach(function (n) {
        var e = f.elements[n], x = +e.value, lo = +e.getAttribute('data-min'), hi = +e.getAttribute('data-max');
        if (e.value === '' || x !== Math.round(x) || x < lo || x > hi) fine = A.wrong(f, n, t('wa.need.num', { a: lo, b: hi })); else v[n] = x;
      });
      ['from', 'to', 'mail', 'sender', 'name', 'facts', 'offers'].forEach(function (n) { v[n] = A.val(f, n); });
      ['complaint', 'invoice', 'job'].forEach(function (n) { v.routes[n] = A.val(f, 'r.' + n); });
      if (fine && v.wait2 <= v.wait1) fine = A.wrong(f, 'wait2', t('wa.need.wait'));
      if (!v.from || !v.to || v.to <= v.from) fine = A.wrong(f, 'to', t('n.hours.bad'));
      if (v.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.mail)) fine = A.wrong(f, 'mail', t('t.bademail'));
      if (v.sender && !/^([^<>"]+ <)?[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>?$/.test(v.sender)) fine = A.wrong(f, 'sender', t('t.bademail'));
      if (!v.name) fine = A.wrong(f, 'name', t('wa.need.name'));
      if (!fine) return;
      v.mailWait *= 60;
      var said = whoLeft(now, who, v.routes);
      return void A.busy(f, keepPeople(who).then(function () { return save(Object.assign(v, WHO.set(st, now, who.boss ? who.boss.id : '', who.desk ? who.desk.id : ''))); }).then(loadHouse), 'whatsapp/ajustes', said);
    }
  }
  var typing = 0;
  function input(el) { if (/^(boss|desk)\./.test(el.name)) whoHints(el.form); if (el.name === 'name' && $('#wa-hi')) $('#wa-hi').textContent = A.t('wa.name.hi', { jo: el.value.trim() || st.name }); if (el.id === 'use-n') { use.n = +el.value; useCalc(); return true; } if (el.id === 'wa-q') { q = el.value; clearTimeout(typing); typing = setTimeout(function () { loadPeople().then(draw, A.oops); }, 300); return true; } return el.hasAttribute('data-soft'); }

  /* ---------- trial mode: a made-up evening ---------- */
  var sample = {
    /* "hoy sábado a las 7:00 p. m." · "tomorrow, Sunday, at 6:00 pm", as Jo says it */
    said: function (b, L) {
      var n = A.today(), i = b.day === n ? 0 : b.day === A.addDays(n, 1) ? 1 : 2, w = new Date(b.day + 'T12:00:00Z').toLocaleDateString({ en: 'en-US', zh: 'zh-CN' }[L] || 'es-CR', { weekday: L === 'zh' ? 'short' : 'long', timeZone: 'UTC' }), h = b.time.split(':'), pm = h[0] > 11, x = (h[0] % 12 || 12) + ':' + h[1];
      if (L === 'zh') return ['今天', '明天', ''][i] + '（' + w + '）' + (+h[0] === 12 ? '中午' : pm ? '晚上' : '上午') + (h[0] % 12 || 12) + '点' + (h[1] === '30' ? '半' : '');
      return L === 'en' ? ['today, ', 'tomorrow, ', 'on '][i] + w + ', at ' + x + (pm ? ' pm' : ' am') : ['hoy ', 'mañana ', 'el '][i] + w + (x[0] === '1' && x[1] === ':' ? ' a la ' : ' a las ') + x + (pm ? ' p. m.' : ' a. m.');
    },
    start: function () {
      if (sample.on) return;
      sample.on = true;
      var d = A.today(), at = function (min) { return new Date(Date.now() - min * 60e3).toISOString(); }, m = function (dir, by, text, min) { return { id: 'm' + (++turn), dir: dir, by: by, kind: 'text', text: text, status: null, at: at(min) }; };
      staff = [{ id: 's1', name: 'Marta', phone: '50688880001', agreed: true, active: true, last_in: at(200) }, { id: 's2', name: 'Diego', phone: '50688880002', agreed: true, active: true, last_in: at(900) }, { id: 's3', name: 'Carmen', phone: '50688880003', agreed: true, active: true, last_in: null }];
      var party = {}; party[A.addDays(d, 5)] = { a: 's2', b: 's1' };
      got({ on: true, boss: 's3', days: party, week: { 0: { a: 's1', b: 's2' }, 1: { a: 's1', b: 's2' }, 2: { a: 's1', b: 's2' }, 3: { a: 's1', b: 's2' }, 4: { a: 's1', b: 's2' }, 5: { a: 's1', b: 's2' }, 6: { a: 's1', b: 's2' } }, fixed: 25 });
      ready = { ready: { whatsapp: true, secret: true, account: true, claude: true, email: true }, hook: A.api + '/functions/v1/whatsapp', word: '0123456789abcdef01234567' };
      var c = [{ id: 'c1', name: 'Ana', phone: '50688880011', lang: 'es', last_in: at(3) }, { id: 'c2', name: 'Laura', phone: '50688880012', lang: 'en', last_in: at(12) }, { id: 'c3', name: '陈先生', phone: '50688880013', lang: 'zh', last_in: at(95) }, { id: 'c4', name: 'Kevin', phone: '50688880014', lang: 'es', last_in: at(26) }, { id: 'c5', name: 'Sofía', phone: '50688880015', lang: 'es', last_in: at(1500) }];
      sample.list = {
        c1: [m('in', 'cliente', 'Buenas, tienen campo hoy para 4?', 6), m('out', st.name, '¡Buenas! Soy ' + st.name + ', de Tin Jo.\n¿A qué hora?', 6), m('in', 'cliente', 'A las 7, Ana Rojas. Una persona es alérgica al maní', 4), m('out', st.name, 'Anotado: mesa para 4 ' + sample.said({ day: d, time: '19:00' }) + ', a nombre de Ana Rojas. Anoté la alergia para la cocina. Le confirmo en unos minutos.', 3)],
        c2: [m('in', 'cliente', 'Hi! My daughter is having a birthday party tomorrow and we need like 15 tables', 15), m('out', st.name, "Hello! I'm " + st.name + ", from Tin Jo.\nI'll pass you to a supervisor, who confirms the space. What time would you like?", 14), m('in', 'cliente', '6pm, Laura Méndez', 13), m('out', st.name, 'Noted: booking of 15 tables ' + sample.said({ day: A.addDays(d, 1), time: '18:00' }, 'en') + ', under Laura Méndez. A supervisor checks the space and confirms here.', 12)],
        c3: [m('in', 'cliente', '你好，明天中午12点半，6位，姓陈', 97), m('out', st.name, '您好！我是 Tin Jo 的 ' + st.name + '。\n已记下：' + sample.said({ day: A.addDays(d, 1), time: '12:30' }, 'zh') + '，6位，姓陈。同事会在这里回复您确认。', 96), m('out', st.name, '陈先生/女士，您的预订已确认：' + sample.said({ day: A.addDays(d, 1), time: '12:30' }, 'zh') + '，6位。期待您的光临！', 95)],
        c4: [m('in', 'cliente', 'Quiero hablar con alguien, me cobraron dos veces', 26), m('out', st.name, '¡Buenas! Soy ' + st.name + ', de Tin Jo.\nLamento lo que pasó. Le paso su mensaje a un supervisor, que le responde por aquí.', 26)],
        c5: [m('in', 'cliente', '¿El pad thai tiene maní?', 1502), m('out', st.name, '¡Buenas! Soy ' + st.name + ', de Tin Jo.\nSí, el pad thai lleva maní.', 1501), m('in', 'cliente', 'Gracias!', 1500), m('out', st.name, 'Con mucho gusto.', 1500)]
      };
      people = c.map(function (x) { x.paused_until = null; x.last = sample.list[x.id].slice(-1); return x; });
      var b = function (o) { return Object.assign({ what: 'table', status: 'confirmed', time: null, people: null, tables: null, phone: null, room: null, occasion: null, allergy: null, note: null, detail: null, how: null, address: null, total: null, lang: 'es' }, o); };
      var b1 = b({ id: 'b1', contact: c[0], status: 'pending', day: d, time: '19:00', people: 4, name: 'Ana Rojas', phone: c[0].phone, allergy: 'maní' }), b2 = b({ id: 'b2', contact: c[1], status: 'pending', day: A.addDays(d, 1), time: '18:00', tables: 15, name: 'Laura Méndez', phone: c[1].phone, occasion: 'cumpleaños de la hija' });
      asks = [{ id: 'r3', kind: 'complaint', status: 'open', text: 'Quiero hablar con alguien, me cobraron dos veces', change: null, offer: null, asked: ['s3'], at: at(26), contact: c[3], booking: null }, { id: 'r2', kind: 'group', status: 'open', text: null, change: null, offer: null, asked: ['s3'], at: at(12), contact: c[1], booking: b2 }, { id: 'r1', kind: 'today', status: 'open', text: null, change: null, offer: null, asked: ['s1'], at: at(3), contact: c[0], booking: b1 }];
      books = [b({ id: 'b4', contact: { id: 'c5', name: 'Sofía', phone: '50688880015' }, what: 'order', day: d, time: '18:30', name: 'Sofía', phone: '50688880015', how: 'pickup', detail: '2 × Pad thai de pollo\n1 × Sopa miso' }), b1, b({ id: 'b5', contact: { id: 'c5', name: 'Sofía', phone: '50688880015' }, day: d, time: '20:00', people: 2, name: 'Mario Solano', phone: '50688880016', room: 'Salón Japonés' }), b({ id: 'b3', contact: c[2], day: A.addDays(d, 1), time: '12:30', people: 6, name: '陈先生', phone: c[2].phone, lang: 'zh' }), b2];
    },
    days: function (from, to) {
      var out = [], used = 0, d, n, chats, sent, paid, read;
      for (d = from; d <= to && d <= A.today(); d = A.addDays(d, 1)) {
        n = +d.slice(8); chats = [9, 5, 6, 7, 8, 13, 15][new Date(d + 'T12:00:00Z').getUTCDay()] + n * 7 % 5 - 2; sent = Math.round(chats * 4.4) + n % 3; read = Math.round(chats * 1.2);
        paid = Math.max(0, Math.min(sent, used + sent - COST.FREE)); used += sent;
        out.push({ day: d, chats: chats, got: Math.round(chats * 2.6), sent: sent, paid: paid, free: sent - paid, read: read, tok_in: read * 3900, tok_out: read * 340, usd: read * 0.00056, booked: Math.round(chats * 0.45) });
      }
      return out;
    },
    chat: function (id) { var c = people.filter(function (x) { return x.id === id; })[0]; return c ? { who: c, list: sample.list[id] } : null; },
    add: function (c, by, text) { var m = { id: 'm' + (++turn), dir: 'out', by: by, kind: 'text', text: text, status: null, at: new Date().toISOString() }; if (sample.list[c.id]) { sample.list[c.id].push(m); people.forEach(function (p) { if (p.id === c.id) p.last = [m]; }); } },
    call: function (x) {
      var r = asks.filter(function (y) { return y.id === x.request; })[0], c = people.filter(function (y) { return y.id === x.contact; })[0], ok = {};
      if (x.do === 'decide' && r) {
        asks = asks.filter(function (y) { return y !== r; });
        var b = r.booking, L = r.contact.lang, w = b && (typeof x.answer === 'object' ? { day: x.answer.day || b.day, time: x.answer.time } : b);
        ok.code = x.answer === 'yes' ? 'confirmed' : x.answer === 'no' ? 'refused' : x.answer === 'mine' ? 'mine' : 'offered';
        var en = L === 'en', first = b && b.name.split(' ')[0], full = b && (en ? 'We have no space left ' + sample.said(b, L) : up(sample.said(b, L)) + ' ya no nos queda campo');
        if (b && x.answer === 'yes') { b.status = 'confirmed'; sample.add(r.contact, st.name, en ? 'All set, ' + first + '! Your ' + (b.people ? 'table for ' + b.people : 'booking of ' + b.tables + ' tables') + ' is confirmed: ' + sample.said(b, L) + '. See you then!' : '¡Listo, ' + first + '! Queda confirmada su ' + (b.people ? 'mesa para ' + b.people : 'reserva de ' + b.tables + ' mesas') + ': ' + sample.said(b, L) + ' ¡Les esperamos!'); }
        if (b && x.answer === 'no') { books = books.filter(function (y) { return y !== b; }); sample.add(r.contact, st.name, full + (en ? '. Would another time or day work for you?' : '. ¿Le sirve otra hora u otro día?')); }
        if (ok.code === 'offered') { r.status = 'offered'; r.offer = w; asks.push(r); sample.add(r.contact, st.name, full + (en ? ', but we do ' + sample.said(w, L) + '. Shall I book it?' : ', pero sí ' + sample.said(w, L) + '. ¿Se la reservo?')); }
      }
      if (x.do === 'cancel') books = books.filter(function (y) { return y.id !== x.booking; });
      if (x.do === 'pause' && c) c.paused_until = x.hours ? new Date(Date.now() + x.hours * 3600e3).toISOString() : null;
      if (x.do === 'forget' && c) {
        people = people.filter(function (y) { return y !== c; });
        asks = asks.filter(function (y) { return y.contact.id !== c.id; }); books = books.filter(function (y) { return y.contact.id !== c.id; });
      }
      if (x.do === 'say' && c) { sample.add(c, t('wa.team'), x.text); c.paused_until = new Date(Date.now() + st.pause * 3600e3).toISOString(); }
      if (x.do === 'activate') sample.active = true;
      if (x.do === 'check') ok = { whatsapp: 'Tin Jo +506 8888-0000', active: !!sample.active, hears: true, until: null, last: sample.active ? new Date(Date.now() - 180e3).toISOString() : null, claudeError: null, dishes: 190 };
      if (x.do === 'templates') ok = { templates: [{ name: 'tinjo_por_confirmar', language: 'es', status: 'APPROVED' }, { name: 'tinjo_aviso', language: 'es', status: 'PENDING' }], errors: [] };
      return new Promise(function (done) { setTimeout(function () { done(ok); }, 250); });
    },
    lab: function () { /* the example that is shown without an account */
      var L = A.lang(), x = function (es, en, zh) { return L === 'zh' ? zh : L === 'en' ? en : es; }, b = { day: A.addDays(A.today(), 1), time: '18:00' }, when = sample.said(b, L), who = x('Laura Méndez', 'Grace Clark', '陈美玲'), buttons = function () { return [].map.call(arguments, function (s) { return { title: s }; }); };
      return [{ dir: 'in', text: x('Hola, mi hija cumple años mañana y necesitamos como 15 mesas', 'Oh, my daughter is having a birthday party tomorrow and we need like 15 tables', '你好，明天我女儿生日，大概需要15张桌子') },
        { dir: 'out', text: x('¡Buenas! Soy ' + st.name + ', de Tin Jo.\nLe paso con un supervisor, que confirma el espacio. ¿A qué hora?', "Hello! I'm " + st.name + ", from Tin Jo.\nI'll pass you to a supervisor, who confirms the space. What time would you like?", '您好！我是 Tin Jo 的 ' + st.name + '。\n我帮您转给主管确认场地。请问几点？'), list: { open: x('Elegir hora', 'Choose a time', '选择时间'), rows: buttons.apply(null, ['12:00', '12:30', '13:00', '14:00', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'].map(function (h) { return A.hour(h); })) }, foot: x('Asistente de IA', 'AI assistant', 'AI 助理') },
        { dir: 'in', text: A.hour(b.time) },
        { to: 'Carmen', text: 'Reserva especial\n15 mesas · ' + sample.said(b).replace(' a las', ',') + '\nA nombre de ' + who + ' · +506 0000-0000\nOcasión: Cumpleaños de la hija' + x('', '\nEscribe en inglés.', '\nEscribe en chino.'), buttons: buttons('Sí, confirmar', 'No se puede', 'Otra hora') },
        { dir: 'out', text: x('Anotado: reserva de 15 mesas ' + when + ', a nombre de ' + who + '. Un supervisor revisa el espacio y le confirma por aquí.', 'Noted: booking of 15 tables ' + when + ', under ' + who + '. A supervisor checks the space and confirms here.', '已记下：' + when + '，15桌，' + who + '。主管确认场地后，会在这里回复您。'), buttons: buttons.apply(null, x(['Cambiar', 'Cancelar'], ['Change it', 'Cancel it'], ['更改', '取消'])) },
        { to: 'Carmen', own: true, text: 'Sí, confirmar' }, { to: 'Carmen', text: 'Listo, ya le confirmé a ' + who + '.' },
        { dir: 'out', text: x('¡Listo, Laura! Queda confirmada su reserva de 15 mesas: ' + when + ' ¡Les esperamos!', 'All set, Grace! Your booking of 15 tables is confirmed: ' + when + '. See you then!', who + '，您的预订已确认：' + when + '，15桌。期待您的光临！'), link: { title: x('Cómo llegar', 'Get directions', '怎么走'), url: 'https://waze.com/ul/hd1u0qzg44' } }];
    }
  };
  return { view: view, act: act, submit: submit, input: input };
};

/* The trial chat, as in WhatsApp: on one side the customer, on the other the team. o.turn plays a turn and brings back what each one gets.
   o: t, esc, lang, turn, oops · demo: a chat to read only · saved, save: to go on with it later · name: the customer's ·
   pace: typed and answered at a person's speed (1 is normal) · head: what goes above each side · mine: the person at the screen did something · side: a message comes next on that side (true: the team's).
   What it gives back lets a page play a story by itself: act does a turn as a person would (types it, taps it), said is what Jo has written, hurry finishes the turn at once, stop leaves it. */
window.TINJO_WA_LAB = function (box, o) {
  'use strict';
  if (box.tinjoLab) box.tinjoLab.off();
  var t = o.t, esc = o.esc, saved = o.saved || {}, kept = saved.kept || null, log = [], els = [], waits = [], busy = false, fast = false, dead = false, run = 0, root = document.createElement('div');

  /* ---------- how it looks ---------- */
  function $(s) { return root.querySelector(s); }
  function side(team) { return $(team ? '.is-team' : '.is-customer'); }
  function clock(min) { return new Date(2000, 0, 1, 0, min).toLocaleTimeString({ en: 'en-US', zh: 'zh-CN' }[o.lang] || 'es-CR', { hour: 'numeric', minute: '2-digit' }); }
  function head(team) {
    return '<h2>' + esc(t(team ? 'wa.l.team' : 'wa.l.customer')) + '</h2>' + (team && !o.demo ? '<div class="acts"><button type="button" class="btn quick" data-lab="time">' + esc(t('wa.l.time')) + '</button><button type="button" class="btn quick" data-lab="new">' + esc(t('wa.l.new')) + '</button></div>' : '');
  }
  function part(team) {
    var write = esc(t('wa.l.write'));
    return '<section class="panel wa-chat ' + (team ? 'is-team' : 'is-customer') + '"><div class="panel-h">' + (o.head || head)(team) + '</div>' +
      '<div class="wa-bs" role="log" tabindex="0" aria-label="' + esc(t(team ? 'wa.l.team' : 'wa.l.customer')) + '"><p class="wa-day">' + esc(t(team ? 'wa.l.none' : 'wa.l.start')) + '</p><div class="wa-b is-wait" hidden><p><i></i><i></i><i></i></p></div></div>' +
      '<form class="wa-say"' + (o.demo ? ' hidden' : '') + '>' + (team ? '<label class="f"><span>' + esc(t('wa.l.as')) + '</span><select id="lab-who" name="who"></select></label>' : '') + '<label class="f"><span>' + write + '</span>' +
      (team ? '<input type="text" id="lab-team" name="text" maxlength="500" autocomplete="off" placeholder="' + write + '" data-soft>' : '<textarea id="lab-customer" name="text" rows="2" maxlength="1500" placeholder="' + write + '" data-soft></textarea>') +
      '</label><button type="submit" class="btn' + (team ? '' : ' is-main') + '">' + esc(t('wa.send')) + '</button></form>' + (team ? '' : '<div class="wa-sheet" role="dialog" aria-modal="true" aria-labelledby="lab-sheet" hidden></div>') + '</section>';
  }
  function tapOf(m, id) { return (m.buttons || []).concat(m.list ? m.list.rows : []).filter(function (b) { return b.id === id; })[0]; }
  function bubble(m, i) {
    var e = document.createElement('div'), own = m.to ? m.own : m.dir === 'in', under = '', time = m.at == null ? '' : '<time>' + esc(clock(m.at)) + '</time>';
    function tap(k, b) { return '<button type="button" class="btn' + (m.used ? m.used === b.id ? ' is-on' : ' is-done' : '') + '" data-lab="' + k + '" data-n="' + i + '" data-id="' + esc(b.id || '') + '">' + esc(b.title) + '</button>'; }
    if (m.to === 'note' || m.dir === 'note') { e.className = 'wa-day'; e.textContent = m.text; return e; }
    (m.buttons || []).forEach(function (b) { under += tap('tap', b); });
    if (m.list) under += tap('list', { title: m.list.open });
    if (m.place) under += tap('place', { title: t('wa.l.place') });
    if (m.link) under += '<a class="btn" href="' + esc(m.link.url) + '" target="_blank" rel="noopener">' + esc(m.link.title) + '</a>';
    e.className = 'wa-b' + (own ? ' is-own' : '') + (m.to === 'mail' ? ' is-mail' : '');
    e.innerHTML = (m.to ? '<small class="wa-to">' + esc(m.to === 'mail' ? t('wa.l.mail') : own ? m.to : t('wa.l.to', { n: m.to })) + '</small>' : '') +
      '<p>' + esc(m.text).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(\d) ([ap]\.) (m\.)/g, '$1&nbsp;$2&nbsp;$3').replace(/(?:\+\d+ )?\d{4}-\d{4}/g, '<span class="wa-nb">$&</span>') + (m.foot ? '<span class="wa-end"><small class="wa-foot">' + esc(m.foot) + '</small>' + time + '</span>' : time && ' ' + time) + '</p>' + (under ? '<div class="wa-bt">' + under + '</div>' : '');
    return e;
  }
  function see(e) { /* the last message whole or, if it does not fit, from its first line */
    var u = e.closest('.wa-bs'), y = u.scrollTop + e.getBoundingClientRect().top - u.getBoundingClientRect().top - 14;
    if (o.pace && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) u.scrollTo({ top: y, behavior: 'smooth' }); else u.scrollTop = y;
  }
  function put(m) {
    var u = side(!!m.to).querySelector('.wa-bs'), e = bubble(m, log.push(m) - 1), who = $('[name="who"]');
    els.push(e); if (o.pace) e.classList.add('is-new');
    u.firstChild.hidden = true; // "write a message…"
    u.insertBefore(e, u.querySelector('.is-wait')); see(e);
    if (m.staff && m.staff !== 'mail' && !m.own && document.activeElement !== who) who.value = m.staff; // whoever got it is the one who writes back
  }
  function dots(team) { [false, true].forEach(function (x) { var w = side(x).querySelector('.is-wait'); w.hidden = team !== x; if (team === x) see(w); }); }
  function lock() { /* what can be used right now */
    var f = document.activeElement, who = $('[name="who"]'), was = who.value;
    if (kept && who.options.length !== kept.staff.length) { who.innerHTML = kept.staff.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>'; }).join(''); if (was) who.value = was; }
    [].forEach.call(root.querySelectorAll('button, [name]'), function (b) {
      var k = b.getAttribute('data-lab'), m = log[+(b.getAttribute('data-n') || -1)];
      if (k !== 'shut' && (k || b.name || b.type === 'submit')) b.disabled = k === 'list' ? busy : !!o.demo || busy && !b.name || !!(m && m.used) || !kept && (k === 'time' || b.name === 'who' || side(true).querySelector('form').contains(b)) || k === 'new' && !log.length;
    });
    if (f && f.disabled && root.contains(f)) f.closest('.wa-chat').querySelector('.wa-bs').focus({ preventScroll: true });
  }
  function draw() {
    root.innerHTML = (o.head ? '' : '<p class="hint wa-lab-p">' + esc(t(o.demo ? 'wa.l.demo' : 'wa.l.p')) + '</p>' + (o.demo ? '' : '<div class="wa-try">' + ['1', '2', '3', '4', '5', '6'].map(function (n) { return '<button type="button" class="btn quick" data-lab="eg">' + esc(t('wa.l.eg' + n)) + '</button>'; }).join('') + '</div>')) + '<div class="wa-lab">' + part(false) + part(true) + '</div>';
    var pace = o.pace; o.pace = 0; log = []; els = []; (o.demo || saved.log || []).forEach(put); o.pace = pace; lock();
    if (o.demo) [false, true].forEach(function (x) { side(x).querySelector('.wa-bs').scrollTop = 0; }); // it is read from the start
  }

  /* ---------- the list that opens from below ---------- */
  function open(i, quiet) {
    var m = log[i], s = $('.wa-sheet');
    s.innerHTML = '<div class="wa-sheet-h"><b id="lab-sheet">' + esc(m.list.open) + '</b><button type="button" class="btn quick" data-lab="shut">' + esc(t('wa.l.shut')) + '</button></div><div class="wa-rows">' + m.list.rows.map(function (r) {
      return '<button type="button"' + (m.used === r.id ? ' class="is-on"' : '') + ' data-lab="tap" data-n="' + i + '" data-id="' + esc(r.id || '') + '"' + (o.demo || m.used || busy ? ' disabled' : '') + '><b>' + esc(r.title) + '</b>' + (r.more ? '<small>' + esc(r.more) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    s.hidden = false; s.scrollTop = 0; s.from = i; s.parentNode.classList.add('has-sheet');
    [].forEach.call(s.parentNode.children, function (x) { x.inert = x !== s; });
    if (!quiet) (s.querySelector('.wa-rows button:not(:disabled)') || s.querySelector('button')).focus({ preventScroll: true });
  }
  function shut(back) {
    var s = $('.wa-sheet'), b; if (s.hidden) return;
    s.hidden = true; s.parentNode.classList.remove('has-sheet'); [].forEach.call(s.parentNode.children, function (x) { x.inert = false; });
    b = back && els[s.from].querySelector('[data-lab="list"]'); if (b) b.focus({ preventScroll: true });
  }

  /* ---------- a turn ---------- */
  function rest(ms) { return !o.pace || fast ? Promise.resolve() : new Promise(function (ok) { var w = { ok: ok, id: setTimeout(function () { waits.splice(waits.indexOf(w), 1); ok(); }, ms / o.pace) }; waits.push(w); }); }
  function hurry() { fast = true; waits.splice(0).forEach(function (w) { clearTimeout(w.id); w.ok(); }); }
  function stop() { run++; hurry(); fast = busy; }
  function play(turn, src) {
    if (busy || dead || o.demo) return Promise.resolve(false);
    var team = !!turn.staff, before = log.length, who = turn.staff === 'mail' ? 'mail' : team && kept.staff.filter(function (s) { return s.id === turn.staff; })[0].name, now = kept ? kept.clock : null, mine;
    busy = true; shut();
    if (src) { src.used = turn.tap; els[log.indexOf(src)].replaceWith(els[log.indexOf(src)] = bubble(src, log.indexOf(src))); }
    if (turn.minutes) { put({ dir: 'note', text: t('wa.l.time') }); put({ to: 'note', text: t('wa.l.time') }); }
    else { mine = team ? { to: who, own: true, text: turn.text, at: now } : { dir: 'in', text: turn.place ? t('wa.l.here') : turn.text, at: now }; put(mine); }
    lock(); dots(team);
    if (kept) turn.kept = kept; else if (o.name) turn.name = o.name;
    return Promise.resolve().then(function () { return o.turn(turn); }).then(function (r) {
      if (dead) return false;
      kept = r.kept;
      if (mine && mine.at == null) { mine.at = kept.clock; els[before].replaceWith(els[before] = bubble(mine, before)); }
      var said = r.said.map(function (m) { return m.to === 'customer' ? { dir: 'out', text: m.text, buttons: m.buttons, list: m.list, link: m.link, place: m.place, foot: m.foot, at: kept.clock } : { to: m.to, staff: m.staff, text: m.text, buttons: m.buttons, at: kept.clock }; });
      if (!turn.minutes) said = said.filter(function (m) { return !!m.to === team; }).concat(said.filter(function (m) { return !!m.to !== team; })); // first the answer to whoever wrote
      if (!said.length && turn.minutes) said.push({ to: 'note', text: t('wa.l.quiet') });
      return said.reduce(function (p, m, i) {
        return p.then(function () { return i ? rest(350) : 0; }).then(function () { return o.side && m.to !== 'note' ? o.side(!!m.to) : 0; }).then(function () { if (!dead && o.pace && m.to !== 'note') { dots(!!m.to); return rest(Math.min(1500, 600 + m.text.length * 6)); } })
          .then(function () { if (dead) return; dots(null); put(m); });
      }, Promise.resolve()).then(function () { return !dead; });
    }, function (e) { /* as if it had not been said */
      if (dead) return false;
      while (log.length > before) { log.pop(); els.pop().remove(); }
      if (src) { delete src.used; els[log.indexOf(src)].replaceWith(els[log.indexOf(src)] = bubble(src, log.indexOf(src))); }
      else if (turn.text && !turn.tap) side(team).querySelector('[name="text"]').value = turn.text;
      o.oops(e); return false;
    }).then(function (ok) { if (dead) return false; busy = fast = false; dots(null); lock(); if (o.save) o.save({ kept: kept, log: log }); return ok; });
  }
  function act(turn) { /* as a person would do it: typed or tapped in sight */
    if (busy || dead) return Promise.resolve(false);
    var me = ++run, team = !!turn.staff, u = side(team), i, b, m, field;
    fast = false;
    function press(e) { if (e) e.classList.add('is-on'); }
    function still(f) { return function () { if (me === run && !dead) return f(); if (field) field.value = ''; shut(); return false; }; }
    if (turn.minutes) return play(turn);
    if (turn.tap) {
      for (i = log.length - 1; i >= 0 && !(!!log[i].to === team && tapOf(log[i], turn.tap)); i--);
      if (!(m = log[i])) return Promise.resolve(false);
      b = els[i].querySelector(m.list ? '[data-lab="list"]' : '[data-id="' + turn.tap + '"]');
      if (!m.list) return rest(500).then(still(function () { press(b); return rest(450).then(still(function () { return play(turn, m); })); }));
      return rest(500).then(still(function () {
        open(i, true); b = $('.wa-rows [data-id="' + turn.tap + '"]');
        return rest(1000).then(still(function () { b.scrollIntoView({ block: 'nearest' }); press(b); return rest(500).then(still(function () { return play(turn, m); })); }));
      }));
    }
    field = u.querySelector('[name="text"]'); if (team) u.querySelector('[name="who"]').value = turn.staff;
    var n = 0, more = Math.max(1, Math.ceil(turn.text.length / 45));
    if (turn.text.indexOf('\n') > -1) { field.value = turn.text; n = turn.text.length; } // it comes from the website, already written
    return (function type() {
      if (n >= turn.text.length) return rest(500);
      field.value = turn.text.slice(0, n += more); field.scrollTop = field.scrollHeight;
      return rest(34).then(function () { return me === run && !dead ? type() : false; });
    }()).then(still(function () { field.value = ''; return play(turn); }));
  }
  function go(turn, src) { if (o.mine) o.mine(turn); stop(); return play(turn, src); } // the person at the screen
  function said() { return log.filter(function (m) { return m.to ? !m.own && m.to !== 'note' : m.dir === 'out'; }).map(function (m) { return { to: m.to || 'customer', staff: m.staff, text: m.text, buttons: m.buttons || [], list: m.list, link: m.link }; }); }

  /* ---------- the person's taps and keys ---------- */
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lab]'), k = b && b.getAttribute('data-lab'), i, m, x;
    if (!b) { if (!$('.wa-sheet').hidden && !$('.wa-sheet').contains(e.target) && side(false).contains(e.target)) shut(true); return; }
    if (b.disabled || busy && k !== 'shut') return;
    i = +(b.getAttribute('data-n') || -1); m = log[i];
    if (k === 'shut') return shut(true);
    if (k === 'list') { if (o.mine) o.mine(null); stop(); return open(i); }
    if (k === 'new') { o.saved = null; if (o.save) o.save(null); return window.TINJO_WA_LAB(box, o); }
    if (k === 'eg') return go({ text: b.textContent });
    if (k === 'time') return go({ minutes: 10 });
    if (k === 'place') return go({ place: true, text: t('wa.l.here') }, m);
    x = tapOf(m, b.getAttribute('data-id')); go(m.staff ? { staff: m.staff, tap: x.id, text: x.title } : { tap: x.id, text: x.title }, m);
  });
  root.addEventListener('submit', function (e) {
    var f = e.target.elements, x = f.text.value.trim(); e.preventDefault(); e.stopPropagation();
    if (!x || busy) return; // what is typed stays until it can be sent
    f.text.value = ''; go(f.who ? { staff: f.who.value, text: x } : { text: x });
  });
  root.addEventListener('focusin', function (e) { if (e.target.name === 'text') { if (o.mine) o.mine(null); if (!busy) stop(); } });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('.wa-sheet').hidden) { e.stopPropagation(); return shut(true); }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.tagName === 'TEXTAREA' && window.matchMedia('(hover: hover)').matches) { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  box.replaceChildren(root); draw();
  return box.tinjoLab = { act: act, hurry: hurry, stop: stop, said: said, busy: function () { return busy; }, off: function () { dead = true; stop(); } };
};
