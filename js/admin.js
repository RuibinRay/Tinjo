/* Tin Jo — admin.html: dishes, special seasons, notices, news and the team.
   Nothing here decides who may write: the database does (row level security). This page only asks.
   Without an account (trial mode) everything stays in this browser. */
(function () {
  'use strict';
  if (window.top !== window.self) return; // never inside another page

  var LIVE = window.TINJO_LIVE, BASE = window.TINJO_MENU, MARKS = window.TINJO_MENU_MARKS || {}, SEAS = window.TINJO_SEASONS, SOC = window.TINJO_SOCIAL;
  var TX = window.TINJO_ADMIN_I18N, MI = window.TINJO_MENU_I18N;
  var API = LIVE.api, KEY = LIVE.key, SESSION = 'tinjo-admin-session-v1', DRAFT = 'tinjo-season-draft';
  var LANGS = ['es', 'en', 'zh'], PLACES = ['jp', 'cn', 'th', 'in', 'kr', 'vn', 'ph', 'id', 'cr'];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var app = $('#app');

  function readJSON(store, k) { try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- language ---------- */
  var lang = (function () {
    var q = null, s = null;
    try { q = new URLSearchParams(location.search).get('lang'); s = localStorage.getItem('tinjo-lang'); } catch (e) {}
    return LANGS.indexOf(q) > -1 ? q : LANGS.indexOf(s) > -1 ? s : 'es';
  })();
  function t(k, v) {
    var a = TX[k], s = a ? a[LANGS.indexOf(lang)] : k;
    if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  function T(k, v) { return esc(t(k, v)); }
  function L(o) { return o ? o[lang] || o.es || '' : ''; }
  function money(n) { return n == null ? t('d.ask') : '₡' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? ' ' : ','); }
  function locale() { return lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en-US' : 'es-CR'; }
  function dateText(iso, year) {
    var o = { day: 'numeric', month: 'long', timeZone: 'UTC' };
    if (year) o.year = 'numeric';
    return tico(new Date(iso + 'T12:00:00Z').toLocaleDateString(locale(), o));
  }
  function tico(s) { return s.replace('septiembre', 'setiembre'); } /* as it is written in Costa Rica */
  function monthName(m) { return tico(new Date(Date.UTC(2026, m - 1, 15)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' })); }

  /* ---------- sign in ---------- */
  var demo = LIVE.demo, session = demo ? null : readJSON(localStorage, SESSION), me = null;
  function keep(r) {
    session = { a: r.access_token, r: r.refresh_token, x: Date.now() + (r.expires_in || 3600) * 1000,
      email: ((r.user && r.user.email) || (session && session.email) || '').toLowerCase(),
      must: r.user ? !!(r.user.user_metadata && r.user.user_metadata.must_change) : !!(session && session.must) };
    try { localStorage.setItem(SESSION, JSON.stringify(session)); } catch (e) {}
  }
  function forget() { session = null; me = null; try { localStorage.removeItem(SESSION); } catch (e) {} }
  function fail(kind, more) { var e = new Error(kind); e.kind = kind; e.more = more; return e; }
  function http(url, o) {
    return fetch(url, o).catch(function () { throw fail('net'); }).then(function (r) {
      return r.text().then(function (s) {
        var b = null; try { b = s ? JSON.parse(s) : null; } catch (e) {}
        if (r.ok) return b;
        throw fail(r.status === 401 ? 'auth' : r.status === 403 ? 'denied' : 'other', { status: r.status, body: b });
      });
    });
  }
  function auth(path, body, method, token) {
    var h = { apikey: KEY, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    return http(API + '/auth/v1/' + path, { method: method || 'POST', headers: h, body: body ? JSON.stringify(body) : undefined });
  }
  var renewing = null;
  function token() {
    if (!session) return Promise.reject(fail('auth'));
    if (session.x - Date.now() > 60e3) return Promise.resolve(session.a);
    if (!renewing) renewing = auth('token?grant_type=refresh_token', { refresh_token: session.r }).then(function (r) { renewing = null; keep(r); return r.access_token; }, function (e) {
      renewing = null;
      if (e.kind === 'net') throw e;
      var other = readJSON(localStorage, SESSION); // another tab may have renewed it already
      if (other && other.r !== session.r) { session = other; return session.a; }
      throw fail('auth');
    });
    return renewing;
  }
  function rest(path, o) {
    o = o || {};
    return token().then(function (tk) {
      var h = { apikey: KEY, Authorization: 'Bearer ' + tk };
      if (o.body && !o.raw) h['Content-Type'] = 'application/json';
      if (o.prefer) h.Prefer = o.prefer;
      Object.keys(o.headers || {}).forEach(function (k) { h[k] = o.headers[k]; });
      return http(API + path, { method: o.method || 'GET', headers: h, body: o.raw || (o.body ? JSON.stringify(o.body) : undefined), cache: 'no-store' });
    }).then(function (r) { if (o.method && o.method !== 'GET') LIVE.ping(); return r; });
  }

  /* ---------- where things are kept: the database, or this browser in trial mode ---------- */
  var rows = {}, settings = { seasons: null, notices: null }, stamps = {}, posts = [], team = [], plan = {};
  function demoRead() { return readJSON(localStorage, LIVE.demoStore) || { dishes: [], settings: {}, posts: null }; }
  function demoWrite() {
    var d = { dishes: Object.keys(rows).map(function (k) { return rows[k]; }), settings: { seasons: settings.seasons || {}, notices: settings.notices || {}, home: settings.home || {} }, posts: posts, plan: plan };
    try { localStorage.setItem(LIVE.demoStore, JSON.stringify(d)); LIVE.ping(); return Promise.resolve(); } catch (e) { return Promise.reject(fail('full')); }
  }
  function load() {
    if (demo) {
      var d = demoRead(), start = d.posts ? Promise.resolve(d.posts) : fetch(API + '/rest/v1/posts?select=id,day,title,body,img,published&order=day.desc', { headers: { apikey: KEY } }).then(function (r) { return r.json(); }).catch(function () { return []; });
      return start.then(function (p) {
        rows = {}; (d.dishes || []).forEach(function (r) { rows[r.id] = r; });
        settings = { seasons: d.settings.seasons || {}, notices: d.settings.notices || {}, home: d.settings.home || {} };
        posts = Array.isArray(p) ? p : []; plan = d.plan || {}; team = []; me = { role: 'owner', email: '' };
      });
    }
    return Promise.all([
      rest('/rest/v1/admins?select=email,role,name,added_at&order=added_at'),
      rest('/rest/v1/dishes?select=id,data,hidden,sold_out,sold_out_until,badge,sort'),
      rest('/rest/v1/settings?select=key,value,updated_at'),
      rest('/rest/v1/posts?select=id,day,title,body,img,published&order=day.desc'),
      rest('/rest/v1/social_plan?select=id,day,body,lang,done&order=day').catch(function (e) { if (e.kind === 'auth' || e.kind === 'net') throw e; return []; })
    ]).then(function (r) {
      team = r[0]; me = team.filter(function (a) { return a.email === session.email; })[0] || null;
      rows = {}; r[1].forEach(function (x) { rows[x.id] = x; });
      settings = { seasons: {}, notices: {}, home: {} }; stamps = {};
      r[2].forEach(function (s) { settings[s.key] = s.value; stamps[s.key] = s.updated_at; });
      posts = r[3];
      plan = {}; r[4].forEach(function (x) { plan[x.id] = x; });
    });
  }
  var UP = 'resolution=merge-duplicates,return=minimal';
  function plain(r) { return !r.data && !r.hidden && !r.sold_out && !r.sold_out_until && !r.badge && r.sort == null; }
  function saveDishes(list) { /* rows that say nothing new are removed, so the built-in dish shows as it is */
    var put = list.filter(function (r) { return !(byId[r.id] && plain(r)); }), drop = list.filter(function (r) { return byId[r.id] && plain(r) && rows[r.id]; });
    var done = function () { put.forEach(function (r) { rows[r.id] = r; }); drop.forEach(function (r) { delete rows[r.id]; }); };
    if (demo) { done(); return demoWrite(); }
    var body = put.map(function (r) { return { id: r.id, data: r.data, hidden: r.hidden, sold_out: r.sold_out, sold_out_until: r.sold_out_until, badge: r.badge, sort: r.sort }; });
    return (body.length ? rest('/rest/v1/dishes?on_conflict=id', { method: 'POST', body: body, prefer: UP }) : Promise.resolve())
      .then(function () { return Promise.all(drop.map(function (r) { return rest('/rest/v1/dishes?id=eq.' + encodeURIComponent(r.id), { method: 'DELETE' }); })); }).then(done);
  }
  function deleteDish(id) {
    if (demo) { delete rows[id]; return demoWrite(); }
    return rest('/rest/v1/dishes?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).then(function () { delete rows[id]; });
  }
  function saveSetting(key, value) {
    if (demo) { settings[key] = value; return demoWrite(); }
    var got = function (r) {
      if (!r || !r.length) return load().then(function () { throw fail('conflict'); });
      settings[key] = r[0].value; stamps[key] = r[0].updated_at;
    };
    if (stamps[key]) return rest('/rest/v1/settings?key=eq.' + key + '&updated_at=eq.' + encodeURIComponent(stamps[key]), { method: 'PATCH', body: { value: value }, prefer: 'return=representation' }).then(got);
    return rest('/rest/v1/settings', { method: 'POST', body: { key: key, value: value }, prefer: 'return=representation' }).then(got, function (e) {
      if (e.more && e.more.status === 409) return got([]);
      throw e;
    });
  }
  function savePost(p) {
    var done = function () { posts = posts.filter(function (x) { return x.id !== p.id; }).concat([p]).sort(function (a, b) { return a.day < b.day ? 1 : -1; }); };
    if (demo) { done(); return demoWrite(); }
    return rest('/rest/v1/posts?on_conflict=id', { method: 'POST', body: p, prefer: UP }).then(done);
  }
  function deletePost(id) {
    var done = function () { posts = posts.filter(function (x) { return x.id !== id; }); };
    if (demo) { done(); return demoWrite(); }
    return rest('/rest/v1/posts?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).then(done);
  }
  function savePlan(x) {
    var done = function () { plan[x.id] = x; };
    if (demo) { done(); return demoWrite(); }
    return rest('/rest/v1/social_plan?on_conflict=id', { method: 'POST', body: x, prefer: UP }).then(done);
  }
  function deletePlan(id) {
    if (demo) { delete plan[id]; return demoWrite(); }
    return rest('/rest/v1/social_plan?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).then(function () { delete plan[id]; });
  }
  function teamCall(action, body) {
    body.action = action;
    return token().then(function (tk) {
      return http(API + '/functions/v1/team', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    });
  }

  /* ---------- photographs: made smaller in the browser, then uploaded ---------- */
  var picked = null; // { blob, url } waiting to be saved, or 'none' to remove
  function shrink(file, max) {
    var url = URL.createObjectURL(file);
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (b && b.type === 'image/webp') return ok(b);
          var w = document.createElement('canvas'), x = w.getContext('2d'); // Safari: no webp, so a jpeg on white
          w.width = c.width; w.height = c.height; x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); x.drawImage(c, 0, 0);
          w.toBlob(function (j) { if (j) ok(j); else no(fail('image')); }, 'image/jpeg', .84);
        }, 'image/webp', .84);
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(fail('image')); };
      im.src = url;
    });
  }
  function upload(folder, id) { /* → the address to keep, '' when removed, null when nothing changed */
    if (!picked) return Promise.resolve(null);
    if (picked === 'none') return Promise.resolve('');
    if (demo) return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(picked.blob); });
    var path = folder + '/' + id + '-' + Date.now().toString(36) + (picked.blob.type === 'image/webp' ? '.webp' : '.jpg');
    return rest('/storage/v1/object/photos/' + path, { method: 'POST', raw: picked.blob, headers: { 'Content-Type': picked.blob.type, 'Cache-Control': 'max-age=31536000' } })
      .then(function () { return API + '/storage/v1/object/public/photos/' + path; });
  }
  function photoHTML(src, hint) {
    var ok = LIVE.safeImg(src);
    return '<div class="photo" data-has="' + (ok ? 1 : 0) + '"><div id="photo-box">' + photoBox(ok) + '</div><div>' +
      '<label class="btn"><span id="photo-l">' + T(ok ? 'd.photo.change' : 'd.photo.set') + '</span><input type="file" id="photo" accept="image/*" aria-label="' + T('d.photo.set') + '"></label>' +
      '<button type="button" class="text-btn is-bad" data-act="photo-rm"' + (ok ? '' : ' hidden') + '>' + T('d.photo.rm') + '</button><p class="hint">' + T(hint) + '</p><span class="err" id="photo-e" hidden></span></div></div>';
  }
  function photoBox(src) { return src ? '<img src="' + esc(src) + '" alt="">' : '<div class="photo-none"><img src="assets/img/tinjo-sello.webp" alt=""></div>'; }

  /* ---------- the dishes as they are now ---------- */
  var byId = {}, CATS = {}, WORDS3 = {};
  BASE.items.forEach(function (it, i) { byId[it.id] = { it: it, o: (i + 1) * 10 }; (it.v || []).forEach(function (v) { if (v.l && v.l.es) WORDS3[v.l.es.toLowerCase()] = v.l; }); });
  BASE.cats.forEach(function (c) { CATS[c.id] = c; });
  function dish(id) {
    var b = byId[id] && byId[id].it, r = rows[id], d = (r && r.data) || null, x = { id: id, base: !!b, combo: !!(b && b.combo), row: r || null };
    var get = function (k, dflt) { return d && k in d ? d[k] : b && b[k] !== undefined ? b[k] : dflt; };
    x.n = get('n', { es: '' }); x.d = get('d', null); x.c = get('c', BASE.cats[0].id); x.v = get('v', [{ p: null }]); x.img = get('img', ''); x.t = get('t', []) || [];
    x.m = d && typeof d.m === 'string' ? d.m : MARKS[id] || '';
    x.pf = d && (d.pf === 0 || d.pf === 1) ? d.pf : '';
    if (!CATS[x.c]) x.c = b ? b.c : BASE.cats[0].id;
    x.own = d && (d.r === 0 || d.r === 1) ? d.r : null; x.r = LIVE.riceOf(x.own, x.d, CATS[x.c]); /* does rice come with it? own: what the kitchen chose */
    x.badge = r ? r.badge : null; x.hidden = !!(r && r.hidden);
    x.avail = !r ? 'on' : r.hidden ? 'hidden' : r.sold_out ? 'long' : r.sold_out_until && r.sold_out_until >= LIVE.today() ? 'today' : 'on';
    x.o = r && r.sort != null ? r.sort : b ? byId[id].o : 1e6;
    x.changed = !!(r && !plain(r));
    return x;
  }
  function allDishes() {
    var ids = BASE.items.map(function (i) { return i.id; });
    Object.keys(rows).forEach(function (k) { if (!byId[k] && rows[k].data) ids.push(k); });
    return ids.map(dish).sort(function (a, b) { return a.o - b.o; });
  }
  function rowOf(id) {
    var r = rows[id] || {};
    return { id: id, data: r.data || null, hidden: !!r.hidden, sold_out: !!r.sold_out, sold_out_until: r.sold_out_until || null, badge: r.badge || null, sort: r.sort == null ? null : r.sort };
  }
  function setAvail(r, a) {
    r.hidden = a === 'hidden'; r.sold_out = a === 'long'; r.sold_out_until = a === 'today' ? LIVE.today() : null;
    return r;
  }

  /* ---------- small pieces ---------- */
  var toastT = 0;
  function toast(text, bad) {
    var el = $('#toast'), top = $('dialog[open]');
    (top || document.body).appendChild(el);
    el.textContent = text; el.className = 'toast' + (bad ? ' is-bad' : ''); el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; document.body.appendChild(el); }, bad ? 7000 : 3200);
  }
  function oops(e) {
    if (!e.kind) { if (window.console) console.error(e); e = fail('other'); }
    if (e.kind === 'auth') { dirty = false; forget(); gate('in', t('err.auth')); return; }
    if (e.kind === 'conflict') { dirty = false; route(); }
    toast(t(TX['err.' + e.kind] ? 'err.' + e.kind : 'err.other'), true);
  }
  function ask(h, p, yes, o) {
    o = o || {};
    var d = $('#ask');
    d.innerHTML = '<h2 id="ask-h">' + esc(h) + '</h2>' + (p ? '<p>' + esc(p) + '</p>' : '') + (o.secret ? '<output>' + esc(o.secret) + '</output>' : '') +
      '<div class="ask-b">' + (o.secret ? '<button type="button" class="btn" data-ask="copy">' + T('t.copy') + '</button>' : '<button type="button" class="btn" data-ask="no">' + esc(o.no || t('cancel')) + '</button>') +
      '<button type="button" class="btn ' + (o.bad ? 'is-bad-main' : 'is-main') + '" data-ask="yes">' + esc(yes) + '</button></div>';
    d.showModal();
    return new Promise(function (ok) {
      var end = function (v) { d.onclick = d.oncancel = null; d.close(); d.innerHTML = ''; ok(v); };
      d.oncancel = function (e) { e.preventDefault(); if (!o.secret) end(false); };
      d.onclick = function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-ask');
        if (a === 'copy') { if (navigator.clipboard) navigator.clipboard.writeText(o.secret).then(function () { e.target.textContent = t('t.copied'); }, function () {}); }
        else if (a) end(a === 'yes');
      };
    });
  }
  function field(label, inner, more) { return '<label class="f"><span>' + esc(label) + '</span>' + inner + (more || '') + '</label>'; }
  function input(name, value, attrs) { return '<input name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || 'type="text" maxlength="120"') + '>'; }
  function lang3(name, label, o, long, max) { /* the same text in the three languages, Spanish first */
    o = o || {};
    return '<div class="lang3" data-lang3="' + name + '"><div class="lang3-h"><strong>' + esc(label) + '</strong><a href="https://translate.google.com/" target="_blank" rel="noopener noreferrer" data-act="translate">' + T('tr.help') + '</a></div>' +
      LANGS.map(function (l) {
        var a = 'name="' + name + '.' + l + '" lang="' + (l === 'zh' ? 'zh-Hans' : l) + '" maxlength="' + (max || (long ? 600 : 120)) + '"';
        return field(t(l), long ? '<textarea ' + a + '>' + esc(o[l] || '') + '</textarea>' : '<input type="text" ' + a + ' value="' + esc(o[l] || '') + '">');
      }).join('') + '<p class="hint is-warn" data-miss hidden></p></div>';
  }
  function seg(name, label, opts, value) {
    return '<fieldset class="seg"><legend' + (/^(avail|kind|k-lang|k-q|c-fmt|c-lang)$/.test(name) ? ' class="vh"' : '') + '>' + esc(label) + '</legend>' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' checked' : '') + '><span' + (o[2] || '') + '>' + esc(o[1]) + '</span></label>';
    }).join('') + '</fieldset>';
  }
  function select(name, opts, value, attrs) {
    return '<select name="' + name + '" ' + (attrs || '') + '>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function check(name, label, on) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }
  function part(h, p, body) { return '<section class="set"><div class="set-h"><h2>' + esc(h) + '</h2>' + (p ? '<p>' + esc(p) + '</p>' : '') + '</div><div class="set-b">' + body + '</div></section>'; }
  function pill(text, kind) { return '<span class="pill' + (kind ? ' is-' + kind : '') + '">' + esc(text) + '</span>'; }
  function saveBar(extra, word) { return '<div class="bar-save"><button type="submit" class="btn is-main">' + (word ? esc(word) : T('save')) + '</button>' + (extra || '') + '</div>'; }
  function backTo(hash, label) { return '<a class="back" href="#' + hash + '"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>' + esc(label) + '</a>'; }
  function head(h, p, btn) { return '<div class="head"><div><h1>' + esc(h) + '</h1>' + (p ? '<p>' + esc(p) + '</p>' : '') + '</div>' + (btn || '') + '</div>'; }
  function sw(on, label, attrs) { return '<button type="button" class="switch" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label) + '" ' + attrs + '></button>'; }

  /* reading a form back */
  function val(f, n) { var e = f.elements[n]; return e ? String(e.value || '').trim() : ''; }
  function on(f, n) { var e = f.elements[n]; return !!(e && e.checked); }
  function read3(f, n) { var o = {}; LANGS.forEach(function (l) { var s = val(f, n + '.' + l); if (s) o[l] = s; }); return o; }
  function wrong(f, n, text) {
    var e = typeof n === 'string' ? f.elements[n] : n;
    if (!e) return false;
    e.setAttribute('aria-invalid', 'true');
    var s = document.createElement('span'); s.className = 'err'; s.textContent = text; s.setAttribute('role', 'alert');
    e.closest('.f').appendChild(s);
    if (!f._first) { f._first = true; e.focus(); }
    return false;
  }
  function clearWrong(f) { f._first = false; $$('.err:not(#photo-e)', f).forEach(function (x) { x.remove(); }); $$('[aria-invalid]', f).forEach(function (x) { x.removeAttribute('aria-invalid'); }); }
  function missing(root) {
    $$('[data-lang3]', root || document).forEach(function (box) {
      var v = LANGS.map(function (l) { var e = $('[name$=".' + l + '"]', box); return e && e.value.trim(); }), p = $('[data-miss]', box), a = $('[data-act="translate"]', box);
      var no = v[0] ? LANGS.slice(1).filter(function (l, i) { return !v[i + 1]; }).map(function (l) { return t(l).toLowerCase(); }) : [];
      p.hidden = !no.length; p.textContent = no.length ? t('tr.miss', { l: no.join(lang === 'zh' ? '、' : lang === 'en' ? ' and ' : ' y ') }) : '';
      a.href = 'https://translate.google.com/?sl=es&tl=' + (v[1] ? 'zh-CN' : 'en') + '&text=' + encodeURIComponent(v[0] || '');
    });
  }

  /* ---------- the shell ---------- */
  var ICON = {
    whatsapp: '<path d="M12 3.500a8.500 8.500 0 0 0-7.300 12.800L3.500 20.500l4.300-1.100A8.500 8.500 0 1 0 12 3.500z"/><path d="M9.300 8.200c-.4 3.500 3 6.900 6.500 6.500l.4-1.800-2.200-.9-.9.8c-1-.4-1.800-1.200-2.200-2.200l.8-.9-.9-2.200z"/>',
    inicio: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>',
    platos: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>', fechas: '<path d="M12 3.500l2.400 5.300 5.600.6-4.200 3.900 1.200 5.700-5-2.900-5 2.900 1.200-5.700L4 9.400l5.600-.6z"/>',
    calendario: '<rect x="4" y="5.500" width="16" height="14" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4M8 13.500h.01M12 13.500h.01M16 13.500h.01M8 16.500h.01M12 16.500h.01"/>',
    carta: '<path d="M6 3.500h8.500L18.500 7.500V20.500H6z"/><path d="M14 3.500V8h4.500M12 11v6M9.500 14.600 12 17l2.500-2.400"/>',
    avisos: '<path d="M4 10v4h3l8 4V6l-8 4zM18.500 9.500v5"/>', novedades: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9.500h8M8 13h8M8 16h4"/>', equipo: '<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c0-3 2.400-5 5.500-5s5.500 2 5.500 5M16 6.500a3 3 0 0 1 0 5.500M17.500 14.300c1.900.7 3 2.300 3 4.700"/>'
  };
  var VIEWS = ['platos', 'whatsapp', 'inicio', 'carta', 'calendario', 'fechas', 'avisos', 'novedades', 'equipo'], dirty = false, here = '';
  function langs() { return '<div class="langs" role="group" aria-label="Idioma / Language / 语言">' + [['es', 'ES'], ['en', 'EN'], ['zh', '中文']].map(function (l) { return '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (lang === l[0]) + '">' + l[1] + '</button>'; }).join('') + '</div>'; }
  function shell(view, html) {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang === 'en' ? 'en' : 'es-CR';
    document.title = t('nav.' + view) + ' · ' + t('title');
    app.innerHTML = '<div class="shell"><header class="side"><a class="mark" href="#platos"><img src="assets/img/tinjo-sello.webp" width="554" height="760" alt=""><span>Tin Jo<small>' + T('brand') + '</small></span></a>' +
      '<nav class="nav" aria-label="' + T('nav') + '">' + VIEWS.map(function (v) { return '<a href="#' + v + '"' + (v === view ? ' aria-current="page"' : '') + ' data-v="' + v + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">' + ICON[v] + '</svg>' + T('nav.' + v) + '</a>'; }).join('') + '</nav>' +
      '<div class="side-end">' + langs() + '<a class="side-team" href="#equipo"' + (view === 'equipo' ? ' aria-current="page"' : '') + ' aria-label="' + T('nav.equipo') + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">' + ICON.equipo + '</svg></a><a class="text-btn" href="index.html" target="_blank" rel="noopener">' + T('site') + '</a>' + (demo ? '' : '<button type="button" class="text-btn" data-act="signout">' + T('signout') + '</button>') + '</div></header>' +
      '<main class="main" id="main" tabindex="-1">' + (demo ? '<div class="demo"><p>' + T('demo') + '</p><a href="index.html?demo=1" target="_blank" rel="noopener">' + T('demo.see') + '</a><a href="admin.html?demo=0">' + T('demo.leave') + '</a></div>' : '') + html + '</main></div>';
    missing();
    dirty = false; picked = null;
  }

  /* ---------- sign-in screens ---------- */
  var gateView = 'in';
  function gate(view, note, bad) {
    gateView = view;
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang === 'en' ? 'en' : 'es-CR';
    document.title = t('title');
    var mail = field(t('email'), input('email', '', 'type="email" required autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254"'));
    var pass = function (ac) { return '<div class="f passw"><label class="f"><span>' + T('pass') + '</span><input type="password" name="pass" required autocomplete="' + ac + '" maxlength="72"></label><button type="button" data-act="see" aria-pressed="false">' + T('pass.show') + '</button></div>'; };
    var say = note ? '<p class="note' + (bad === false ? '' : ' is-bad') + '" role="status">' + esc(note) + '</p>' : '';
    app.innerHTML = '<main class="gate"><form class="gate-in" data-form="' + view + '" novalidate><img src="assets/img/tinjo-sello.webp" width="554" height="760" alt="Tin Jo">' +
      '<h1>' + T(view === 'in' ? 'in.h' : view === 'first' ? 'first.h' : 'new.h') + '</h1><p>' + T(view === 'in' ? 'in.p' : view === 'first' ? 'first.p' : 'new.p') + '</p>' + say +
      (view === 'in' ? mail + pass('current-password') + '<button type="submit" class="btn is-main">' + T('in.go') + '</button><div class="gate-links"><button type="button" class="text-btn" data-act="first">' + T('in.first') + '</button><a class="text-btn" href="admin.html?demo=1">' + T('in.demo') + '</a></div>'
        : view === 'first' ? mail + '<button type="submit" class="btn is-main">' + T('first.go') + '</button><div class="gate-links"><button type="button" class="text-btn" data-act="to-in">' + T('back') + '</button></div>'
          : pass('new-password') + '<button type="submit" class="btn is-main">' + T('new.go') + '</button>' + (session && session.must ? '' : '<div class="gate-links"><button type="button" class="text-btn" data-act="to-app">' + T('back') + '</button></div>')) + '</form>' + langs() + '</main>';
  }
  function submitGate(f) {
    var btn = $('[type="submit"]', f), kind = f.getAttribute('data-form'), email = val(f, 'email').toLowerCase();
    clearWrong(f);
    if (kind !== 'new' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return wrong(f, 'email', t('t.bademail'));
    btn.disabled = true;
    var back = function (e) { btn.disabled = false; gate(kind, t(e.kind === 'net' ? 'err.load' : kind === 'in' ? 'in.bad' : 'err.other')); if (f.elements.email) app.querySelector('[name=email]').value = email; };
    if (kind === 'in') auth('token?grant_type=password', { email: email, password: f.elements.pass.value }).then(function (r) { keep(r); start(); }, back);
    else if (kind === 'first') {
      http(API + '/functions/v1/team', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'prepare', email: email }) })
        .then(function () { return auth('recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { email: email }).catch(function (e) { if (e.kind === 'net') throw e; }); })
        .then(function () { gate('in', t('first.sent'), false); }, back);
    } else {
      if (f.elements.pass.value.length < 10) { btn.disabled = false; return wrong(f, 'pass', t('new.short')); }
      token().then(function (tk) { return auth('user', { password: f.elements.pass.value, data: { must_change: false } }, 'PUT', tk); })
        .then(function () { session.must = false; localStorage.setItem(SESSION, JSON.stringify(session)); start(); toast(t('new.done')); }, back);
    }
  }

  /* ---------- dishes ---------- */
  var flt = { q: '', c: '', s: 'all' };
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function catOptions(first) {
    return (first ? [['', first]] : []).concat(BASE.cats.map(function (c) { var g = BASE.groups.filter(function (x) { return x.id === c.g; })[0]; return [c.id, (c.g === 'carta' ? '' : L(g.n) + ' · ') + L(c.n)]; }));
  }
  function priceText(x) {
    var p = x.v.map(function (v) { return v.p; }).filter(function (p) { return p != null; });
    if (!p.length) return t('d.ask');
    var a = Math.min.apply(null, p), b = Math.max.apply(null, p);
    return money(a) + (a === b ? '' : ' – ' + money(b));
  }
  function dishRows() {
    var q = fold(flt.q.trim()), list = allDishes().filter(function (x) {
      return (!flt.c || x.c === flt.c) && (flt.s === 'all' || (flt.s === 'out' && (x.avail === 'today' || x.avail === 'long')) || (flt.s === 'hidden' && x.hidden) || (flt.s === 'changed' && x.changed)) &&
        (!q || fold([x.n.es, x.n.en, x.n.zh, L(CATS[x.c].n)].join(' ')).indexOf(q) > -1);
    });
    if (!list.length) return '<p class="empty">' + T('d.none') + '</p>';
    return BASE.cats.map(function (c) {
      var its = list.filter(function (x) { return x.c === c.id; });
      return its.length ? '<h2 class="group-h">' + esc(catOptions().filter(function (o) { return o[0] === c.id; })[0][1]) + '</h2><ul class="rows">' + its.map(function (x) {
        var src = LIVE.safeImg(x.img), out = x.avail === 'today' || x.avail === 'long';
        return '<li><a class="row-go" href="#platos/' + esc(x.id) + '">' + (src ? '<img class="thumb" src="' + esc(src) + '" width="44" height="44" alt="" loading="lazy">' : '<span class="thumb is-none"><img src="assets/img/tinjo-sello.webp" alt=""></span>') +
          '<span class="row-t"><b>' + esc(L(x.n)) + '</b><small>' + esc(priceText(x)) + (x.avail === 'today' ? pill(t('d.out'), 'bad') : x.avail === 'long' ? pill(t('p.long'), 'bad') : x.hidden ? pill(t('p.hidden')) : '') + (x.badge ? pill(t('p.' + x.badge), 'warn') : '') + (x.r ? pill(t('p.rice')) : '') + '</small></span></a>' +
          (x.hidden ? '' : '<button type="button" class="btn quick" data-act="out" data-id="' + esc(x.id) + '" aria-pressed="' + out + '">' + T(out ? 'd.back' : 'd.out') + '</button>') + '</li>';
      }).join('') + '</ul>' : '';
    }).join('');
  }
  function dishSum() {
    var a = allDishes(), n = 0, o = 0, h = 0;
    a.forEach(function (x) { if (x.hidden) h++; else n++; if (x.avail === 'today' || x.avail === 'long') o++; });
    return t('d.sum', { n: n, o: o, h: h });
  }
  function viewDishes() {
    shell('platos', '<div class="head"><div><h1>' + T('d.h') + '</h1><p id="d-sum">' + esc(dishSum()) + '</p></div><div class="acts"><a class="btn is-phone" href="#inicio">' + T('i.h') + '</a><a class="btn" href="#carta">' + T('k.btn') + (cartaOld() ? pill(t('k.changed'), 'warn') : '') + '</a><a class="btn is-main" href="#platos/nuevo">' + T('d.add') + '</a></div></div>' +
      '<div class="tools">' + field(t('d.search'), '<input type="search" id="d-q" value="' + esc(flt.q) + '" autocomplete="off">') + field(t('d.cat'), select('cat', catOptions(t('d.all')), flt.c, 'id="d-c"')) + '</div>' +
      '<div class="tabs" role="group" aria-label="' + T('d.show') + '">' + ['all', 'out', 'hidden', 'changed'].map(function (s) { return '<button type="button" data-act="d-f" data-s="' + s + '" aria-pressed="' + (flt.s === s) + '">' + T('d.f.' + s) + '</button>'; }).join('') + '</div>' +
      '<div class="panel" id="d-list">' + dishRows() + '</div>');
  }
  function priceRow(v, i, many) {
    var l = v.l || {}, p = field(t('d.price.n'), input('p' + i, v.p, 'type="text" inputmode="numeric" maxlength="9" data-p'));
    if (!many) return '<div class="price-row is-one" data-i="' + i + '">' + p + '</div>';
    return '<div class="price-row" data-i="' + i + '">' + field(t('d.opt'), input('l' + i, l.es, 'type="text" maxlength="80" data-l placeholder="' + T('d.opt.ph') + '"')) + p +
      '<button type="button" class="btn is-bad" data-act="opt-rm" aria-label="' + T('d.opt.rm') + ' ' + esc(l.es || '') + '">' + T('d.opt.rm') + '</button>' +
      '<div class="price-tr">' + field(t('en'), input('le' + i, l.en, 'type="text" maxlength="80" data-le')) + field(t('zh'), input('lz' + i, l.zh, 'type="text" maxlength="80" data-lz')) + '</div></div>';
  }
  function readPrices() {
    return $$('.price-row', $('#prices')).map(function (r) {
      var g = function (a) { var e = $('[' + a + ']', r); return e ? e.value.trim() : ''; }, raw = g('data-p').replace(/[₡\s.,]/g, '');
      return { l: g('data-l') ? { es: g('data-l'), en: g('data-le'), zh: g('data-lz') } : null, p: raw === '' ? null : /^\d{1,7}$/.test(raw) ? +raw : NaN, el: $('[data-p]', r), le: $('[data-l]', r) };
    });
  }
  function drawPrices(list) { $('#prices').innerHTML = list.map(function (v, i) { return priceRow(v, i, list.length > 1 || !!v.l); }).join(''); }
  function afterOptions(id, cat) {
    var list = allDishes().filter(function (x) { return x.c === cat && x.id !== id; });
    return [['', t('d.first')]].concat(list.map(function (x) { return [x.id, L(x.n)]; }));
  }
  function before(id, cat) { /* the dish this one follows today */
    var list = allDishes().filter(function (x) { return x.c === cat; }), i = list.map(function (x) { return x.id; }).indexOf(id);
    if (i < 0) return list.length ? list[list.length - 1].id : '';
    return i ? list[i - 1].id : '';
  }
  /* Rice: the kitchen says dish by dish whether it comes with it. Until then its description decides, or the heading of its part of the menu */
  var RICE = 'p14-arroz-aromatico-de-jazmin', NO_RICE = /^(bebidas-|carta-(postres|ninos|arroces|arroz-tostado|acompanamientos)$)/; /* where nobody would ask */
  function riceHTML(x) {
    return part(t('d.rice.h'), '', '<div>' + seg('r', t('d.rice'), [[0, t('d.rice.0')], [1, t('d.rice.1')]], x.r ? 1 : 0) + '<p class="hint" id="r-say" aria-live="polite"></p></div>')
      .replace('<section', '<section id="d-rice" data-own="' + (x.own === null ? '' : x.own) + '"' + (x.combo || NO_RICE.test(x.c) ? ' hidden' : ''));
  }
  function riceSay(f) { /* what the choice means; or that the description says the opposite */
    var yes = +f.elements.r.value, said = LIVE.saysRice(read3(f, 'd')), odd = said !== null && said !== yes, x = byId[RICE] ? dish(RICE) : null, p = x && !x.hidden ? x.v[0].p : null, el = $('#r-say');
    el.className = 'hint' + (odd ? ' is-warn' : ''); el.textContent = odd ? t('d.rice.odd') : yes ? t('d.rice.yes') : p ? t('d.rice.no', { p: money(p) }) : t('d.rice.ask');
  }
  function riceFollow(f) { /* another description or another part of the menu: what the words say counts, then what was chosen by hand */
    var box = $('#d-rice'), c = val(f, 'c'), d = read3(f, 'd'), said = LIVE.saysRice(d), own = box.getAttribute('data-own');
    if (f.elements.c.disabled) return;
    if (said !== null && own !== '' && +own !== said) box.setAttribute('data-own', own = '');
    f.elements.r.value = said !== null ? said : own !== '' ? own : LIVE.riceOf(null, d, CATS[c]) ? 1 : 0;
    box.hidden = NO_RICE.test(c); riceSay(f);
  }
  function viewDish(id) {
    var isNew = id === 'nuevo', x = isNew ? { id: '', n: {}, d: null, c: flt.c || BASE.cats[0].id, v: [{ p: null }], img: '', t: [], m: '', avail: 'on', badge: 'new', own: null } : dish(id);
    if (isNew) x.r = LIVE.riceOf(null, null, CATS[x.c]);
    if (!isNew && !x.base && !x.row) return go('platos');
    var m = ' ' + x.m + ' ', has = function (k) { return m.indexOf(' ' + k + ' ') > -1; };
    var o = PLACES.filter(has)[0] || '', hot = (/hot([123])/.exec(m) || [0, 0])[1];
    var many = x.v.length > 1 || !!x.v[0].l;
    shell('platos', backTo('platos', t('d.h')) + head(isNew ? t('d.new') : L(x.n)) + '<form data-form="dish" data-id="' + esc(isNew ? '' : id) + '" novalidate><div class="panel">' +
      part(t('d.avail'), '', seg('avail', t('d.avail'), ['on', 'today', 'long', 'hidden'].map(function (a) { return [a, t('d.a.' + a)]; }), x.avail)) +
      part(t('d.photo'), '', photoHTML(x.img, 'd.photo.p') + '<div>' + seg('pf', t('d.pf'), [['', t('d.pf.auto')], [1, t('d.pf.1')], [0, t('d.pf.0')]], x.pf === undefined ? '' : x.pf) + '<p class="hint">' + T('d.pf.p') + '</p></div>') +
      part(t('d.name'), '', lang3('n', t('d.name'), x.n) + lang3('d', t('d.desc'), x.d, true)) + riceHTML(x) +
      part(t('d.price'), t(x.combo ? 'd.combo' : 'd.price.p'), '<div class="prices" id="prices">' + (x.combo ? priceRow({ p: x.v[0].p }, 0, false) : x.v.map(function (v, i) { return priceRow(v, i, many); }).join('')) + '</div>' +
        (x.combo ? '' : '<div><button type="button" class="btn" data-act="opt-add">' + T('d.opt.add') + '</button></div>')) +
      part(t('d.where'), '', '<div class="two is-soft">' + field(t('d.cat'), select('c', catOptions(), x.c, x.combo ? 'disabled' : '')) + field(t('d.after'), select('after', afterOptions(id, x.c), before(isNew ? '' : id, x.c))) + '</div>') +
      part(t('d.marks'), '', seg('badge', t('d.badge'), [['', t('d.badge.0')], ['new', t('p.new')], ['chef', t('p.chef')]], x.badge || '') +
        '<div class="two">' + field(t('d.country'), select('o', [['', t('d.nocountry')]].concat(PLACES.map(function (p) { return [p, (MI[lang] || MI.es)['place.' + p]]; })), o)) + '</div>' +
        seg('veg', t('d.diet'), [['', t('d.diet.0')], ['veg', t('d.diet.veg')], ['vegopt', t('d.diet.vegopt')]], has('veg') ? 'veg' : has('vegopt') ? 'vegopt' : '') +
        seg('hot', t('d.hot'), [0, 1, 2, 3].map(function (n) { return [n, t('d.hot.' + n)]; }), hot) +
        seg('gf', t('d.gf'), [['', t('d.gf.0')], ['opt', t('d.gf.opt')], ['gf', t('d.gf.gf')]], x.t.indexOf('gf') > -1 ? 'gf' : has('gfopt') ? 'opt' : '')) +
      '</div>' + saveBar('<a class="btn" href="#platos">' + T('cancel') + '</a>' + (isNew ? '' : !x.base ? '<button type="button" class="btn is-bad is-end" data-act="d-del">' + T('d.del') + '</button>' : x.changed ? '<button type="button" class="btn is-end" data-act="d-reset">' + T('d.reset') + '</button>' : '')) + '</form>');
    riceSay($('form[data-form="dish"]'));
  }
  function slug(s) { return fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'plato'; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function tidy3(o) { return o && o.es ? { es: o.es, en: o.en || '', zh: o.zh || '' } : null; }
  function submitDish(f) {
    var id = f.getAttribute('data-id'), isNew = !id, was = isNew ? null : dish(id), n = read3(f, 'n'), d = read3(f, 'd'), ok = true;
    if (!n.es) ok = wrong(f, 'n.es', t('need.es'));
    if ((d.en || d.zh) && !d.es) ok = wrong(f, 'd.es', t('need.es'));
    var list = readPrices();
    list.forEach(function (v) {
      if (v.p !== v.p) ok = wrong(f, v.el, t('d.price.bad'));
      if (list.length > 1 && !v.l) ok = wrong(f, v.le, t('d.opt.need'));
    });
    if (!ok) return;
    if (isNew) id = 'n-' + slug(n.es) + '-' + Date.now().toString(36);
    var v = was && was.combo ? was.v.map(function (x) { return { l: x.l, p: list[0].p }; }) : list.map(function (x) { return { l: tidy3(x.l), p: x.p }; });
    var c = val(f, 'c') || was.c, gf = f.elements.gf.value, m = [f.elements.o.value, f.elements.veg.value, +f.elements.hot.value ? 'hot' + f.elements.hot.value : '', gf === 'opt' ? 'gfopt' : ''].filter(Boolean).join(' ');
    var tags = ((was && was.t) || []).filter(function (k) { return k !== 'gf'; }); if (gf === 'gf') tags.unshift('gf');
    busy(f, upload('dish', id).then(function (src) {
      var img = src === null ? (was ? was.img || '' : '') : src;
      var data = { c: c, n: tidy3(n), d: tidy3(d), v: v, img: img, t: tags, m: m }, b = byId[id] && byId[id].it, pf = f.elements.pf.value;
      if (pf !== '') data.pf = +pf;
      var rice = +f.elements.r.value; if (!$('#d-rice').hidden && rice !== (LIVE.riceOf(null, data.d, CATS[c]) ? 1 : 0)) data.r = rice; /* only what the menu would not say by itself */
      if (b && pf === '' && data.r === undefined) { /* the same as the original: keep no copy, so the original's own corrections still arrive */
        var key = function (z) { return z.trim().split(/\s+/).sort().join(' '); };
        var orig = { c: b.c, n: tidy3(b.n), d: tidy3(b.d), v: b.v.map(function (y) { return { l: tidy3(y.l), p: y.p }; }), img: b.img || '', t: b.t || [], m: key(MARKS[id] || '') };
        if (same(orig, { c: c, n: data.n, d: data.d, v: v.map(function (y) { return { l: tidy3(y.l), p: y.p }; }), img: img, t: tags, m: key(m) })) data = null;
      }
      var r = setAvail(rowOf(id), f.elements.avail.value), after = f.elements.after.value, all = [r];
      r.data = data; r.badge = f.elements.badge.value || null;
      if (isNew || after !== before(id, was.c) || c !== was.c) all = place(r, c, after);
      return saveDishes(all);
    }), 'platos');
  }
  function place(r, cat, after) { /* a number between its neighbours, or the whole category numbered again */
    var list = allDishes().filter(function (x) { return x.c === cat && x.id !== r.id; }), i = after ? list.map(function (x) { return x.id; }).indexOf(after) + 1 : 0;
    var a = i ? list[i - 1].o : null, b = list[i] ? list[i].o : null;
    if (a == null && b == null) r.sort = 10;
    else if (a == null) r.sort = b - 10;
    else if (b == null) r.sort = a + 10;
    else if (b - a > 1) r.sort = Math.floor((a + b) / 2);
    else {
      var line = list.map(function (x) { return rowOf(x.id); }); line.splice(i, 0, r);
      line.forEach(function (x, k) { x.sort = (k + 1) * 100; });
      return line;
    }
    return [r];
  }
  function busy(f, job, next, said) { /* one save at a time, and the form stays as it was if it fails */
    var b = $('.bar-save [type="submit"]', f) || $('[type="submit"]', f);
    var word = b.textContent; b.disabled = true; b.textContent = t('saving');
    return job.then(function () { dirty = false; if (next != null) go(next); toast(said || t('saved')); }, function (e) { b.disabled = false; b.textContent = word; oops(e); });
  }

  /* ---------- the printed carta: carta-impresa.html does the work, in a frame ---------- */
  var KPDF = demo ? 'tinjo-pdf-demo' : 'tinjo-pdf', VERS = window.TINJO_VERSIONS, pdf = { v: '', lang: '', q: 'print', last: null, busy: false };
  function cartaKids(v) { return VERS.some(function (x) { return x.id === v && x.kind === 'ninos'; }); }
  function cartaNow() { /* what the carta would print: name and prices of every dish */
    var o = {};
    allDishes().forEach(function (x) { if (!x.hidden && x.avail !== 'long') o[x.id] = [x.n.es, x.v.map(function (v) { return v.p == null ? '' : v.p; }).join('/'), [x.c, x.d && x.d.es, x.img && x.img.slice(-40), x.pf, x.badge || '', x.v.map(function (v) { return v.l && v.l.es; }).join('/')].join('|') + (x.own === null ? '' : '|r' + x.own)]; });
    return o;
  }
  function cartaMade() { /* the last PDF of each design made on this device; the first ones were all of the classic design */
    try { var o = JSON.parse(localStorage.getItem(KPDF) || 'null') || {}; return o.made ? o : { v: '', made: o.sig ? { clasica: o } : {} }; } catch (e) { return { v: '', made: {} }; }
  }
  function cartaOld() { return Object.keys(cartaMade().made).some(cartaNews); }
  function cartaNews(v) { /* what changed since the last PDF of this design */
    var was = cartaMade().made[v], now = cartaNow(), kids = cartaKids(v), r = { added: [], gone: [], price: [], text: [] }; if (!was || !was.sig) return null;
    Object.keys(now).forEach(function (k) {
      var a = was.sig[k], b = now[k], n = L(dish(k).n);
      if (!a) { if (!kids || dish(k).c === 'carta-ninos') r.added.push(n); } else if (a[1] !== b[1]) r.price.push(n); else if (a[0] !== b[0] || a[2] !== b[2]) r.text.push(n);
    });
    Object.keys(was.sig).forEach(function (k) { if (!now[k]) r.gone.push(was.sig[k][0]); });
    return r.added.length + r.gone.length + r.price.length + r.text.length ? r : null;
  }
  function names(list) { return list.slice(0, 12).join(', ') + (list.length > 12 ? ' ' + t('k.more', { n: list.length - 12 }) : ''); }
  function cartaNotes() {
    var was = cartaMade().made[pdf.v], r = cartaNews(pdf.v), out = [], long = allDishes().filter(function (x) { return x.avail === 'long'; }), raw = pdf.lang === 'es' ? [] : allDishes().filter(function (x) { return !x.hidden && x.avail !== 'long' && !x.n[pdf.lang]; });
    var line = function (k, list) { if (list.length) out.push('<li><b>' + T(k) + '</b> ' + esc(names(list)) + '</li>'); };
    if (r) { line('k.added', r.added); line('k.gone', r.gone); line('k.price', r.price); line('k.text', r.text); }
    var h = '<p>' + (was ? T(r ? 'k.since' : 'k.same', { d: dateText(was.at) }) : T('k.first')) + '</p>' + (out.length ? '<ul class="plain">' + out.join('') + '</ul>' : '');
    out = []; if (!cartaKids(pdf.v)) line('k.long', long.map(function (x) { return L(x.n); })); line('k.raw', raw.map(function (x) { return x.n.es; }));
    return h + (out.length ? '<ul class="plain">' + out.join('') + '</ul>' : '');
  }
  function cartaPick(kind) { /* the designs, each with a small picture of its pages */
    return '<fieldset class="vers"><legend>' + T('k.' + kind) + '</legend><div class="vers-in is-' + kind + '">' + VERS.filter(function (v) { return v.kind === kind; }).map(function (v) {
      return '<label><input type="radio" name="k-v" value="' + v.id + '"' + (v.id === pdf.v ? ' checked' : '') + '><span><img alt="" width="' + (kind === 'ninos' ? 269 : 484) + '" height="348" src="assets/menu/versiones/' + v.id + '.webp"><b>' + esc(L(v.n)) + '</b><small>' + esc(L(v.d)) + '</small></span></label>';
    }).join('') + '</div></fieldset>';
  }
  function cartaLook() { return t(cartaKids(pdf.v) ? 'k.look.k' : 'k.look.p'); }
  function viewCarta() {
    var was = cartaMade().v;
    pdf.v = pdf.v || (VERS.some(function (v) { return v.id === was; }) ? was : VERS[0].id); pdf.lang = pdf.lang || lang; pdf.last = null; pdf.busy = false;
    shell('carta', head(t('k.h'), t('k.p')) + '<div class="panel">' + cartaPick('menu') + cartaPick('ninos') +
      part(t('k.lang'), '', seg('k-lang', t('k.lang'), LANGS.map(function (l) { return [l, t(l)]; }), pdf.lang)) +
      '<div id="k-size"' + (cartaKids(pdf.v) ? ' hidden' : '') + '>' + part(t('k.q'), t('k.q.p'), seg('k-q', t('k.q'), [['print', t('k.q.print')], ['phone', t('k.q.phone')]], pdf.q)) + '</div>' +
      part(t('k.changes'), '', '<div id="k-notes">' + cartaNotes() + '</div>') +
      '<div class="carta-go"><button type="button" class="btn is-main" data-act="k-make">' + T('k.make') + '</button><p id="k-say" role="status"></p><div class="acts" id="k-done" hidden><button type="button" class="btn" data-act="k-save">' + T('k.save') + '</button><button type="button" class="btn" data-act="k-share" hidden>' + T('k.share') + '</button></div></div></div>' +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('k.look') + '</h2><p id="k-look">' + esc(cartaLook()) + '</p></div></div><iframe class="carta-view" id="k-frame" title="' + T('k.look') + '" src="carta-impresa.html?embed=1&v=' + pdf.v + '&lang=' + pdf.lang + (demo ? '&demo=1' : '') + '"></iframe></section>');
  }
  function cartaPage() { /* the frame, once it is ready */
    var w = $('#k-frame').contentWindow, n = 0;
    return new Promise(function (ok, no) { (function look() { if (w.TINJO_CARTA) return w.TINJO_CARTA.ready.then(function () { ok(w.TINJO_CARTA); }, no); if (n++ > 100) return no(fail('load')); setTimeout(look, 150); })(); });
  }
  function keepPdf(r) { var a = document.createElement('a'), u = URL.createObjectURL(r.blob); a.href = u; a.download = r.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60e3); }
  function makeCarta(b) {
    if (pdf.busy) return;
    var say = function (s) { var e = $('#k-say'); if (e) e.textContent = s; }, sig = cartaNow(), v = pdf.v, page, lock = function (on) { $$('[name^="k-"]').forEach(function (e) { e.disabled = on; }); };
    pdf.busy = true; b.disabled = true; lock(true); $('#k-done').hidden = true; say(t('k.wait'));
    cartaPage().then(function (p) { page = p; return p.setVersion(v); }).then(function () { return page.setLang(pdf.lang); }).then(function () {
      return page.make({ quality: pdf.q, onStep: function (i, n) { say(t('k.step', { i: Math.min(i + 1, n), n: n })); } });
    }).then(function (r) {
      pdf.last = r; keepPdf(r); say(page.say(r, lang));
      var m = cartaMade(), ids = page.report().ids, few = {}; if (ids) { ids.forEach(function (i) { if (sig[i]) few[i] = sig[i]; }); sig = few; }
      m.v = v; m.made[v] = { at: LIVE.today(), sig: sig };
      try { localStorage.setItem(KPDF, JSON.stringify(m)); } catch (e) {}
      if ($('#k-notes')) { $('#k-notes').innerHTML = cartaNotes(); $('#k-done').hidden = false; $('[data-act="k-share"]').hidden = !page.shareable(r); }
    }, function () { say(t('k.bad')); }).then(function () { pdf.busy = false; b.disabled = false; lock(false); });
  }

  /* ---------- the calendar and the post advisor ---------- */
  var cal = { m: '', sel: '', land: '', all: false, lang: 'es' }, idea = null, years = {}, yearsOf = null;
  var LANDS = ['cr', 'cn', 'jp', 'in', 'th', 'kr', 'vn', 'id', 'world', 'own'];
  function calYear(y) { /* worked out once, until the dates change */
    var k = JSON.stringify(settings.seasons || {});
    if (yearsOf !== k) { years = {}; yearsOf = k; }
    return years[y] || (years[y] = SOC.year(y, settings.seasons || {}));
  }
  function calDish(id) { var x = dish(id); return x && !x.hidden && x.avail !== 'long' ? x : null; }
  function calDates(from, to) {
    var out = [], y;
    for (y = +from.slice(0, 4) - 1; y <= +to.slice(0, 4) + 1; y++) out = out.concat(calYear(y));
    return out.filter(function (o) { return cal.land === '' || (cal.land === 'big' ? o.big : o.land === cal.land); });
  }
  function calKey(s) { var r = SEAS.range(s, LIVE.today()), y = r && +(r.day || r.from).slice(0, 4), o = r && calYear(y).filter(function (x) { return x.id === s.id; })[0]; return o ? o.key : ''; }
  function planId(o, i) { return o.key + '-' + i.id; }
  function planParts(id) { /* holi-2027-dish1 → the date and the idea */
    var m = /^(.+-\d{4}(?:-\d)?)-([a-z]+\d*)$/.exec(id), o = m && SOC.find(m[1], settings.seasons || {}), i = null;
    if (o) SOC.slots(o, calDish).forEach(function (s) { s.ideas.forEach(function (x) { if (x.id === m[2]) i = x; }); });
    return { o: o, i: i };
  }
  function calClosed(iso) { return notices().days.filter(function (d) { return iso >= d.from && iso <= (d.to || d.from); })[0] || null; }
  function calMap(from, to) { /* day → what there is on it */
    var days = {}, put = function (iso, k, v) { if (iso < from || iso > to) return; (days[iso] = days[iso] || { dates: [], posts: [], plan: [] })[k].push(v); };
    calDates(from, to).forEach(function (o) {
      put(o.day, 'dates', o);
      if (o.end !== o.day && (o.id === 'navidad' || o.id === 'anonuevo' || o.id === 'songkran')) for (var d = LIVE.addDays(o.day, 1); d <= o.end; d = LIVE.addDays(d, 1)) put(d, 'dates', o);
      if (LIVE.addDays(o.day, -30) > to || LIVE.addDays(o.end, 5) < from) return;
      SOC.slots(o, calDish).forEach(function (s) { put(s.day, 'posts', { o: o, s: s }); });
    });
    Object.keys(plan).forEach(function (id) { put(plan[id].day, 'plan', plan[id]); });
    return days;
  }
  function shortName(o) { return L(o.name).split(/[,，(（]/)[0]; }
  function kindName(i) { return t('q.k.' + i.kind); }
  function swatch(o) { return '<span class="season-sw" data-bar="' + esc(o.wall) + '">' + (o.look ? '<img alt="" loading="lazy" src="' + SEAS.pic(o, 'top') + '">' : '<b>' + +o.day.slice(8) + '</b>') + '</span>'; }
  function paint() { $$('[data-bar]').forEach(function (e) { e.style.backgroundColor = e.getAttribute('data-bar'); }); }
  function gap(day, main) { /* «7 días antes» */
    var n = Math.round((Date.parse(main) - Date.parse(day)) / 864e5);
    return n === 0 ? t('q.same') : n === 1 ? t('q.eve') : n > 0 ? t('q.before', { n: n }) : t('q.after');
  }
  function weekday(iso) { return tico(new Date(iso + 'T12:00:00Z').toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })).replace(/^(\S+), /, lang === 'es' ? '$1 ' : '$1, '); }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function monthTitle(m) { return lang === 'zh' ? m.slice(0, 4) + '年' + +m.slice(5) + '月' : up(monthName(+m.slice(5))) + ' ' + m.slice(0, 4); }
  function moveMonth(m, n) { var d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)); return d.toISOString().slice(0, 7); }

  function ideaRow(o, i, more) {
    var p = plan[planId(o, i)], x = i.dish && calDish(i.dish), src = ideaSrc(o, i, x);
    return '<li><a class="row-go" href="#calendario/' + esc(o.key) + '/' + esc(i.id) + '">' + (src ? '<img class="thumb" src="' + esc(src) + '" width="44" height="44" alt="" loading="lazy">' : '<span class="thumb is-none"><img src="assets/img/tinjo-sello.webp" alt=""></span>') +
      '<span class="row-t"><b>' + esc(more ? shortName(o) + ': ' + kindName(i).charAt(0).toLowerCase() + kindName(i).slice(1) : kindName(i)) + (i.kind === 'dish' && x ? ': ' + esc(L(x.n)) : '') + '</b><small>' + T(i.kind === 'reel' ? 'q.reel' : 'q.' + i.fmt) + ' · ' + T('q.at', { h: hour(i.time) }) + ' ' + (p ? pill(t(p.done ? 'q.done' : 'q.planned'), 'ok') : i.best ? pill(t('q.best'), 'warn') : '') + '</small></span></a></li>';
  }
  function hour(h) { return lang === 'zh' ? h : ((+h.slice(0, 2) + 11) % 12 + 1) + ':' + h.slice(3) + (+h.slice(0, 2) < 12 ? ' a. m.' : ' p. m.').replace(/(\w)\. m\./, lang === 'en' ? '$1m' : '$1. m.'); }
  function ideaSrc(o, i, x) { return o.calm ? 'assets/img/about-casa-wide.webp' : i.kind === 'room' ? 'assets/img/room-' + o.room + '-1280.webp' : i.kind === 'kids' || i.kind === 'events' ? 'assets/img/room-bambu-1280.webp' : i.kind === 'gift' ? 'assets/img/gift-art.webp' : x ? LIVE.safeImg(x.img) : ''; }

  function viewCalendar() {
    var today = LIVE.today();
    cal.m = cal.m || today.slice(0, 7);
    var opts = [['', t('q.all')], ['big', t('q.big')]].concat(LANDS.map(function (l) { return [l, t('q.l.' + l)]; }));
    shell('calendario', head(t('q.h'), t('q.p')) + '<div class="cal-bar"><div class="cal-nav"><button type="button" class="btn" data-act="c-prev" aria-label="' + T(cal.all ? 'q.y.prev' : 'q.prev') + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><h2 id="cal-t" aria-live="polite"></h2><button type="button" class="btn" data-act="c-next" aria-label="' + T(cal.all ? 'q.y.next' : 'q.next') + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><button type="button" class="btn" data-act="c-today">' + T('q.today') + '</button></div>' +
      '<div class="cal-tools"><label class="f"><span class="vh">' + T('q.show') + '</span>' + select('c-land', opts, cal.land) + '</label><div class="tabs">' + [[0, 'q.month'], [1, 'q.year']].map(function (x) { return '<button type="button" data-act="c-mode" data-id="' + x[0] + '" aria-pressed="' + (!!x[0] === cal.all) + '">' + T(x[1]) + '</button>'; }).join('') + '</div></div></div><div id="cal"></div>');
    drawCal();
  }
  function drawCal() {
    $('#cal-t').textContent = cal.all ? cal.m.slice(0, 4) : monthTitle(cal.m);
    $('[data-act="c-prev"]').disabled = cal.all ? +cal.m.slice(0, 4) <= 2026 : cal.m <= '2026-12';
    $('[data-act="c-next"]').disabled = cal.all ? +cal.m.slice(0, 4) >= SOC.last : cal.m >= SOC.last + '-12';
    $('#cal').innerHTML = cal.all ? yearHTML() : monthHTML();
    paint();
  }
  function dateRow(o) {
    var c = calClosed(o.day), n = SOC.slots(o, calDish).reduce(function (a, s) { return a + s.ideas.length; }, 0);
    return '<li><a class="row-go" href="#calendario/' + esc(o.key) + '">' + swatch(o) + '<span class="row-t"><b>' + esc(L(o.name)) + '</b><small>' + esc(up(SOC.when(o, lang))) + ' · ' + T(n === 1 ? 'q.n1' : 'q.n', { n: n }) + ' ' + pill(t('q.l.' + o.land)) + (o.about ? pill(t('q.about'), 'warn') : '') + (c && c.closed ? pill(t('n.closed'), 'bad') : '') + '</small></span></a></li>';
  }
  function yearHTML() {
    var y = cal.m.slice(0, 4), list = calDates(y + '-01-01', y + '-12-31').filter(function (o) { return o.day.slice(0, 4) === y; }), by = {};
    list.sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; }).forEach(function (o) { (by[o.day.slice(5, 7)] = by[o.day.slice(5, 7)] || []).push(o); });
    return '<div class="panel">' + (list.length ? Object.keys(by).sort().map(function (m) { return '<h3 class="group-h">' + esc(up(monthName(+m))) + '</h3><ul class="rows">' + by[m].map(dateRow).join('') + '</ul>'; }).join('') : '<p class="empty">' + T('q.none') + '</p>') + '</div>';
  }
  function monthHTML() {
    var first = cal.m + '-01', lead = (new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7, from = LIVE.addDays(first, -lead), last = LIVE.addDays(moveMonth(cal.m, 1) + '-01', -1), n = Math.ceil((lead + +last.slice(8)) / 7) * 7, to = LIVE.addDays(from, n - 1), days = calMap(from, to), today = LIVE.today(), cells = '', k;
    for (k = 0; k < 7; k++) cells += '<span class="cal-w">' + esc(new Date(LIVE.addDays(from, k) + 'T12:00:00Z').toLocaleDateString(locale(), { weekday: 'short', timeZone: 'UTC' }).replace('.', '')) + '</span>';
    for (k = 0; k < n; k++) {
      var iso = LIVE.addDays(from, k), x = days[iso] || { dates: [], posts: [], plan: [] }, shut = calClosed(iso), chips = [], seen = {}, news = posts.filter(function (p) { return p.day === iso; }).length;
      x.dates.forEach(function (o) { chips.push('<i class="ch is-date" data-bar="' + esc(o.wall) + '">' + esc(shortName(o)) + '</i>'); });
      if (shut) chips.push('<i class="ch is-shut">' + T(shut.closed ? 'n.closed' : 'n.hours') + '</i>');
      x.plan.forEach(function (p) { var z = planParts(p.id); if (z.o) { seen[z.o.key] = 1; chips.push('<i class="ch is-plan">' + (p.done ? '✓ ' : '') + esc(shortName(z.o)) + '</i>'); } });
      x.posts.forEach(function (p) { if (p.s.off !== 0 && !seen[p.o.key]) { seen[p.o.key] = 1; chips.push('<i class="ch is-post">' + esc(shortName(p.o)) + '</i>'); } });
      if (news) chips.push('<i class="ch is-news">' + T('nav.novedades') + '</i>');
      cells += '<button type="button" class="cal-d' + (iso.slice(0, 7) !== cal.m ? ' is-out' : '') + (iso < today ? ' is-past' : '') + '" data-act="c-day" data-id="' + iso + '" aria-pressed="' + (iso === cal.sel) + '"' + (iso === today ? ' aria-current="date"' : '') + ' aria-label="' + esc(weekday(iso) + (x.dates.length ? '. ' + x.dates.map(shortName).join(', ') : '') + (x.posts.length ? '. ' + t('q.topost') : '') + (shut && shut.closed ? '. ' + t('n.closed') : '')) + '"><b>' + +iso.slice(8) + '</b><span class="chs">' + chips.slice(0, 3).join('') + (chips.length > 3 ? '<i class="ch is-more">+' + (chips.length - 3) + '</i>' : '') + '</span></button>';
    }
    var list = calDates(first, last).filter(function (o) { return o.day <= last && o.end >= first; });
    return '<div class="cal-two"><div><div class="cal-grid">' + cells + '</div><p class="cal-key"><span><i class="ch is-date" data-bar="#7A1510"></i>' + T('q.key.date') + '</span><span><i class="ch is-post"></i>' + T('q.key.post') + '</span><span><i class="ch is-plan"></i>' + T('q.key.plan') + '</span><span><i class="ch is-shut"></i>' + T('n.closed') + '</span></p></div>' +
      '<section class="panel cal-side" id="cal-side" aria-live="polite">' + sideHTML() + '</section></div>' +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('q.of', { m: lang === 'zh' ? monthName(+cal.m.slice(5)) : monthName(+cal.m.slice(5)) }) + '</h2></div></div>' + (list.length ? '<ul class="rows">' + list.map(dateRow).join('') + '</ul>' : '<p class="empty">' + T('q.none') + '</p>') + '</section>';
  }
  function sideHTML() {
    var today = LIVE.today(), h = '';
    if (!cal.sel) { /* what comes next, whatever month is on screen: the plan first, then the best idea of each day */
      var to = LIVE.addDays(today, 45), days = calMap(today, to), out = [];
      Object.keys(days).sort().forEach(function (iso) {
        days[iso].plan.forEach(function (p) { var z = planParts(p.id); if (z.o && z.i && !p.done) out.push([iso, z.o, z.i]); });
        days[iso].posts.forEach(function (p) { if (p.o.big || cal.land) { var i = p.s.ideas[0]; if (!p.s.ideas.some(function (q) { return plan[planId(p.o, q)]; })) out.push([iso, p.o, i]); } });
      });
      h = '<div class="panel-h"><div><h2>' + T('q.soon') + '</h2><p>' + T('q.soon.p') + '</p></div></div>';
      return h + (out.length ? out.slice(0, 5).map(function (r, n) { return (n && out[n - 1][0] === r[0] ? '' : '<h3 class="group-h">' + esc(r[0] === today ? t('q.today') : up(weekday(r[0]))) + '</h3>') + '<ul class="rows">' + ideaRow(r[1], r[2], true) + '</ul>'; }).join('') : '<p class="empty">' + T('q.soon.none') + '</p>');
    }
    var x = calMap(cal.sel, cal.sel)[cal.sel] || { dates: [], posts: [], plan: [] }, shut = calClosed(cal.sel), news = posts.filter(function (p) { return p.day === cal.sel; }), shown = {};
    h = '<div class="panel-h"><div><h2>' + esc(up(weekday(cal.sel))) + '</h2></div><button type="button" class="text-btn" data-act="c-clear">' + T('q.soon') + '</button></div>';
    if (shut) h += '<p class="cal-note is-bad">' + T(shut.closed ? 'q.shut' : 'q.hours') + ' <a href="#avisos/dia-' + esc(shut.id) + '">' + T('q.see') + '</a></p>';
    if (x.dates.length) h += '<ul class="rows">' + x.dates.map(dateRow).join('') + '</ul>';
    var moved = x.plan.map(function (p) { shown[p.id] = 1; return planParts(p.id); }).filter(function (z) { return z.o && z.i; });
    if (moved.length) h += '<h3 class="group-h">' + T('q.key.plan') + '</h3><ul class="rows">' + moved.map(function (z) { return ideaRow(z.o, z.i, true); }).join('') + '</ul>';
    x.posts.forEach(function (p) {
      var left = p.s.ideas.filter(function (i) { return !shown[planId(p.o, i)]; });
      if (left.length) h += '<h3 class="group-h">' + T('q.for', { n: shortName(p.o) }) + (lang === 'zh' ? '，' : ', ') + esc(gap(p.s.day, p.s.off < 0 ? p.o.end : p.o.day)) + '</h3><ul class="rows">' + left.map(function (i) { return ideaRow(p.o, i); }).join('') + '</ul>';
    });
    if (news.length) h += '<h3 class="group-h">' + T('nav.novedades') + '</h3><ul class="rows">' + news.map(function (p) { return '<li><a class="row-go" href="#novedades/' + esc(p.id) + '"><span class="row-t"><b>' + esc(L(p.title)) + '</b></span></a></li>'; }).join('') + '</ul>';
    if (!x.dates.length && !x.posts.length && !moved.length && !news.length && !shut) h += '<p class="empty">' + T('q.free') + '</p>';
    return h;
  }

  function viewDate(key) {
    var o = SOC.find(key, settings.seasons || {});
    if (!o) return go('calendario');
    var c = calClosed(o.day), s = o.theme && seasonOf(o.id), today = LIVE.today();
    shell('calendario', backTo('calendario', t('q.h')) + head(L(o.name), up(SOC.when(o, lang)) + (o.day.slice(0, 4) !== today.slice(0, 4) ? (lang === 'zh' ? '，' : ', ') + o.day.slice(0, 4) : '')) +
      '<div class="panel"><div class="date-top">' + swatch(o) + '<div>' + (o.f ? '<p>' + esc(L(o.f)) + '</p>' : '') + '<p class="date-pills">' + pill(t('q.l.' + o.land)) + (o.about ? pill(t('q.about'), 'warn') : '') + (s ? ' <a href="#fechas/' + esc(o.id) + '">' + T(s.on ? 'q.dec.on' : 'q.dec.off') + '</a>' : '') + '</p></div></div>' +
      (o.about ? '<p class="cal-note">' + T('q.about.p') + '</p>' : '') + (o.calm ? '<p class="cal-note">' + T('q.calm') + '</p>' : '') + (c && c.closed ? '<p class="cal-note is-bad">' + T('q.shut') + ' <a href="#avisos/dia-' + esc(c.id) + '">' + T('q.see') + '</a></p>' : '') + '</div>' +
      SOC.slots(o, calDish).map(function (x) {
        return '<section class="panel"><div class="panel-h"><div><h2>' + esc(up(weekday(x.day))) + '</h2><p>' + esc(up(gap(x.day, x.off < 0 ? o.end : o.day))) + '. ' + T(x.ideas.length > 1 ? 'q.pick' : 'q.pick1') + '</p></div>' + (x.day < today ? pill(t('n.past')) : x.day === today ? pill(t('q.today'), 'ok') : '') + '</div><ul class="rows">' + x.ideas.map(function (i) { return ideaRow(o, i); }).join('') + '</ul></section>';
      }).join(''));
    paint();
  }

  function viewIdea(key, id) {
    var o = SOC.find(key, settings.seasons || {}), i = null;
    if (o) SOC.slots(o, calDish).forEach(function (s) { s.ideas.forEach(function (x) { if (x.id === id) i = x; }); });
    if (!i) return go(o ? 'calendario/' + key : 'calendario');
    var p = plan[planId(o, i)], x = calDish(i.dish), c = calClosed(o.day);
    idea = { o: o, i: i, lang: (p && p.lang) || cal.lang, fmt: i.fmt, dish: x, own: '', texts: {}, n: 0 };
    if (p) idea.texts[idea.lang] = p.body;
    var picks = allDishes().filter(function (d) { return !d.hidden && d.avail !== 'long' && LIVE.safeImg(d.img); }).map(function (d) { return [d.id, L(d.n)]; });
    shell('calendario', backTo('calendario/' + key, L(o.name)) + head(kindName(i) + (i.kind === 'dish' && x ? ': ' + L(x.n) : ''), up(weekday(p ? p.day : i.day)) + ' · ' + t('q.at', { h: hour(i.time) })) +
      '<form data-form="social" data-id="' + esc(planId(o, i)) + '" novalidate><div class="idea"><div class="idea-pic"><canvas id="c-pic" role="img" aria-label="' + T('q.pic') + '"></canvas>' + seg('c-fmt', t('q.fmt'), [['post', t('q.post')], ['story', t('q.story')]], idea.fmt) +
      (o.calm || i.kind === 'room' || i.kind === 'gift' || i.kind === 'kids' || i.kind === 'events' ? '' : field(t('q.photo'), select('c-dish', picks, x ? x.id : ''))) +
      '<label class="btn is-file" for="c-photo">' + T('q.own') + '<input type="file" id="c-photo" accept="image/*"></label></div>' +
      '<div class="idea-txt"><p class="cal-note">' + T('q.tip.' + i.kind) + '</p>' + (c && c.closed && /^(book|count|dish|story|room|last)$/.test(i.kind) ? '<p class="cal-note is-bad">' + T('q.shut') + '</p>' : '') + seg('c-lang', t('q.lang'), LANGS.map(function (l) { return [l, t(l)]; }), idea.lang) +
      field(t('q.text'), '<textarea name="body" rows="11" maxlength="3000"></textarea>') +
      '<div class="acts"><button type="button" class="btn is-main" data-act="c-copy">' + T('q.copy') + '</button><button type="button" class="btn" data-act="c-save">' + T('q.save') + '</button>' + (navigator.canShare ? '<button type="button" class="btn" data-act="c-share">' + T('q.share') + '</button>' : '') + '</div></div></div>' +
      '<div class="panel">' + part(t('q.plan'), t('q.plan.p'), '<div class="two">' + field(t('q.day'), input('day', p ? p.day : i.day, 'type="date"')) + '</div>' + check('done', t('q.isdone'), p && p.done)) + '</div>' +
      saveBar(p ? '<button type="button" class="btn is-bad is-end" data-act="c-out">' + T('q.out') + '</button>' : '', t(p ? 'save' : 'q.add')) + '</form>');
    ideaText(); ideaPic();
  }
  function ideaText() { $('[name="body"]').value = idea.texts[idea.lang] != null ? idea.texts[idea.lang] : SOC.caption(idea.o, idea.i, idea.lang, idea.dish); }
  function ideaPic() {
    var n = ++idea.n, me2 = idea, wide = idea.o.calm || { room: 1, kids: 1, events: 1 }[idea.i.kind], src = idea.own || (wide && !idea.o.calm ? 'assets/img/room-' + (idea.i.kind === 'room' ? idea.o.room : 'bambu') + '-3200.webp' : ideaSrc(idea.o, idea.i, idea.dish));
    idea.ready = SOC.draw(idea.o, idea.i, { lang: idea.lang, fmt: idea.fmt, src: src, room: !!wide, dish: idea.dish }).then(function (c) {
      var v = $('#c-pic'); if (me2 !== idea || n !== idea.n || !v) return c;
      v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); return c;
    });
  }
  function ideaFile() {
    return idea.ready.then(function (c) { return new Promise(function (ok, no) { try { c.toBlob(function (b) { if (b) ok(new File([b], 'TinJo_' + idea.o.key + '_' + idea.i.id + '_' + idea.fmt + '.jpg', { type: 'image/jpeg' })); else no(fail('image')); }, 'image/jpeg', .92); } catch (e) { no(fail('image')); } }); });
  }
  function calChange(el) {
    if (el.name === 'c-land') { cal.land = el.value; return drawCal(); }
    if (el.id === 'c-photo') { var file = el.files && el.files[0]; if (!file) return; el.value = ''; return void shrink(file, 1600).then(function (b) { idea.own = URL.createObjectURL(b); ideaPic(); }, oops); }
    if (el.name === 'c-fmt') idea.fmt = el.value;
    if (el.name === 'c-dish') { idea.dish = calDish(el.value); idea.own = ''; if (idea.i.kind === 'dish' || idea.i.kind === 'reel') { idea.texts = {}; ideaText(); } }
    if (el.name === 'c-lang') { var was = $('[name="body"]').value; if (was !== SOC.caption(idea.o, idea.i, idea.lang, idea.dish)) idea.texts[idea.lang] = was; idea.lang = cal.lang = el.value; ideaText(); }
    ideaPic();
  }
  function calAct(act, el) {
    var id = el.getAttribute('data-id'), f = el.closest('form');
    if (act === 'c-prev' || act === 'c-next') { cal.m = moveMonth(cal.m, (act === 'c-prev' ? -1 : 1) * (cal.all ? 12 : 1)); if (cal.m < '2026-12') cal.m = '2026-12'; if (cal.m > SOC.last + '-12') cal.m = SOC.last + '-12'; cal.sel = ''; return drawCal(); }
    if (act === 'c-today') { cal.m = LIVE.today().slice(0, 7); cal.sel = ''; return drawCal(); }
    if (act === 'c-mode') { cal.all = id === '1'; return viewCalendar(); }
    if (act === 'c-clear') { cal.sel = ''; return drawCal(); }
    if (act === 'c-day') {
      cal.sel = id; if (id.slice(0, 7) !== cal.m && id >= '2026-12-01' && id <= SOC.last + '-12-31') cal.m = id.slice(0, 7);
      drawCal(); var b = $('.cal-d[data-id="' + id + '"]'), side = $('#cal-side'); if (b) b.focus({ preventScroll: true });
      if (side.getBoundingClientRect().top > window.innerHeight * .72) side.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (act === 'c-copy') {
      var a = $('[name="body"]', f), said = function () { toast(t('q.copied')); }, old = function () { a.focus(); a.select(); try { if (document.execCommand('copy')) said(); } catch (e) {} };
      return void (navigator.clipboard ? navigator.clipboard.writeText(a.value).then(said, old) : old());
    }
    if (act === 'c-save') return void ideaFile().then(function (x) { keepPdf({ blob: x, name: x.name }); toast(t('q.saved')); }, oops);
    if (act === 'c-share') return void ideaFile().then(function (x) { var d = { files: [x], text: $('[name="body"]', f).value }; if (!navigator.canShare(d)) { toast(t('q.noshare'), true); return; } return navigator.share(d).catch(function () {}); }, oops);
    if (act === 'c-out') return void deletePlan(f.getAttribute('data-id')).then(function () { dirty = false; go('calendario/' + idea.o.key); toast(t('q.gone')); }, oops);
  }
  function submitSocial(f) {
    var x = { id: f.getAttribute('data-id'), day: val(f, 'day'), body: val(f, 'body'), lang: idea.lang, done: on(f, 'done') }, ok = true;
    if (!x.body) ok = wrong(f, 'body', t('q.need'));
    if (!x.day) ok = wrong(f, 'day', t('n.need'));
    if (!ok) return;
    cal.m = x.day.slice(0, 7) >= '2026-12' && x.day.slice(0, 4) <= SOC.last ? x.day.slice(0, 7) : cal.m; cal.sel = x.day; cal.all = false;
    busy(f, savePlan(x), 'calendario', t('q.kept'));
  }

  /* ---------- the home page: its four dishes ---------- */
  var HOUSE4 = ['p07-curry-de-camaron-y-pina', 'p17-t-ramen', 'p08-palet-panner-espinaca-con-queso', 'p13-pollo-frito-coreano'], spot = 0, homeQ = '', homeC = '';
  function homeIds() {
    var h = settings.home && Array.isArray(settings.home.dishes) ? settings.home.dishes.filter(function (id) { return byId[id] || rows[id]; }) : [];
    HOUSE4.forEach(function (id) { if (h.length < 4 && h.indexOf(id) < 0) h.push(id); });
    return h.slice(0, 4);
  }
  function homeNote(x) { return x.hidden || !LIVE.safeImg(x.img) ? pill(t(x.hidden ? 'i.gone' : 'i.nophoto'), 'bad') : x.avail !== 'on' ? pill(t('d.out'), 'bad') : ''; }
  function viewHome() {
    shell('inicio', head(t('i.h'), t('i.p'), '<a class="btn" href="index.html' + (demo ? '?demo=1&intro=0' : '?intro=0') + '#menu" target="_blank" rel="noopener">' + T('i.see') + '</a>') +
      '<div id="i-four"></div><div class="panel i-pick"><div class="panel-h"><div><h2 id="i-t" aria-live="polite"></h2><p>' + T('i.pick.p') + '</p></div></div>' +
      '<div class="tools">' + field(t('d.search'), '<input type="search" id="i-q" value="' + esc(homeQ) + '" autocomplete="off">') + field(t('d.cat'), select('i-c', catOptions(t('d.all')), homeC, 'id="i-c"')) + '</div><div id="i-list"></div></div>');
    paintHome();
  }
  function paintHome(busy) {
    var ids = homeIds(), off = busy ? ' disabled' : '';
    $('#i-four').innerHTML = '<ol class="i-four">' + ids.map(function (id, i) {
      var x = dish(id), src = LIVE.safeImg(x.img);
      return '<li data-n="' + (i + 1) + '"><button type="button" data-act="i-spot" data-n="' + i + '" aria-pressed="' + (i === spot) + '"' + off + '>' + (src ? '<img src="' + esc(src) + '" alt="">' : '') + '<span class="i-n">' + (i + 1) + '</span><span class="i-name"><b>' + esc(L(x.n)) + '</b> ' + homeNote(x) + '</span></button></li>';
    }).join('') + '</ol><div class="acts i-acts"><button type="button" class="btn" data-act="i-left"' + (spot ? off : ' disabled') + '>' + T('i.left') + '</button><button type="button" class="btn" data-act="i-right"' + (spot < 3 ? off : ' disabled') + '>' + T('i.right') + '</button><a class="btn" href="#platos/' + esc(ids[spot]) + '">' + T('i.edit') + '</a>' +
      (same(ids, HOUSE4) ? '' : '<button type="button" class="text-btn" data-act="i-reset"' + off + '>' + T('i.reset') + '</button>') + '</div>';
    $('#i-t').textContent = t('i.pick', { n: spot + 1, d: L(dish(ids[spot]).n) });
    $('#i-list').innerHTML = homeRows(ids, off);
  }
  function homeRows(ids, off) {
    var q = fold(homeQ.trim()), list = allDishes().filter(function (x) { return !x.hidden && (!homeC || x.c === homeC) && (!q || fold([x.n.es, x.n.en, x.n.zh, L(CATS[x.c].n)].join(' ')).indexOf(q) > -1); });
    var pics = list.filter(function (x) { return LIVE.safeImg(x.img); }), none = list.length - pics.length;
    return (pics.length ? '<ul class="i-grid">' + pics.map(function (x) {
      var at = ids.indexOf(x.id);
      return '<li><button type="button" data-act="i-set" data-id="' + esc(x.id) + '" aria-pressed="' + (at === spot) + '"' + off + '><img src="' + esc(LIVE.safeImg(x.img)) + '" width="160" height="160" alt="" loading="lazy">' + (at > -1 ? '<span class="i-n">' + (at + 1) + '</span>' : '') + '<b>' + esc(L(x.n)) + '</b><small>' + esc(priceText(x).replace(/(\d) (\d)/g, '$1\u00a0$2')) + '</small></button></li>';
    }).join('') + '</ul>' : '<p class="empty">' + T('d.none') + '</p>') + (none ? '<p class="hint i-none">' + esc(t('i.none', { n: none })) + '</p>' : '');
  }
  function setHome(ids, said) { /* saved and on the page at once; if someone else saved meanwhile, theirs is loaded and shown */
    var was = settings.home, next = { dishes: ids };
    settings.home = next; paintHome(true);
    return saveSetting('home', next).then(function () { toast(said); }, function (e) { if (e.kind !== 'conflict') settings.home = was; oops(e); }).then(function () { if ($('#i-four')) paintHome(); });
  }
  function homeAct(act, el) {
    var ids = homeIds(), n = +el.getAttribute('data-n'), id = el.getAttribute('data-id'), to, at, k;
    if (act === 'i-spot') { spot = n; paintHome(); $('[data-act="i-spot"][data-n="' + n + '"]').focus({ preventScroll: true }); if (window.innerWidth <= 860) $('.i-pick').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (act === 'i-reset') return void setHome(HOUSE4.slice(), t('i.done.reset'));
    if (act === 'i-left' || act === 'i-right') {
      to = spot + (act === 'i-left' ? -1 : 1); k = ids[spot]; ids[spot] = ids[to]; ids[to] = k; spot = to;
      return void setHome(ids, t('i.done.move', { d: L(dish(k).n), n: to + 1 }));
    }
    at = ids.indexOf(id);
    if (at === spot) return;
    if (at > -1) ids[at] = ids[spot]; /* it was in another place: the two change places */
    ids[spot] = id;
    k = window.scrollY;
    setHome(ids, t('i.done', { d: L(dish(id).n), n: spot + 1 })).then(function () { window.scrollTo(0, k); });
  }

  /* ---------- special seasons ---------- */
  function seasonList() { /* in the order in which they come */
    var day = LIVE.today(), k = function (s) { return (SEAS.range(s, day) || { from: '9' }).from; };
    return SEAS.list(settings.seasons || {}).sort(function (a, b) { return k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0; });
  }
  function seasonOf(id) { return seasonList().filter(function (s) { return s.id === id; })[0]; }
  function seasonState(s) {
    var day = LIVE.today(), r = SEAS.range(s, day);
    if ((SEAS.active(settings.seasons || {}, day) || {}).id === s.id) return pill(t('s.live'), 'ok');
    if (!s.on) return '';
    if (!r || r.to < day) return pill(t('s.past'));
    return r.from <= day ? '' : pill(t('s.on', { d: dateText(r.from) }));
  }
  function seasonDates(s) {
    var r = SEAS.range(s, LIVE.today());
    if (!r) return '';
    if (r.from.slice(0, 4) !== r.to.slice(0, 4)) return dateText(r.from) + ' – ' + dateText(r.to);
    try { return tico(new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(new Date(r.from + 'T12:00:00Z'), new Date(r.to + 'T12:00:00Z'))); }
    catch (e) { return dateText(r.from) + ' – ' + dateText(r.to); }
  }
  /* The switch of a theme means "on the site now": one at a time. The calendar is the other switch, at the top. */
  function viewSeasons() {
    shell('fechas', head(t('s.h'), '', '<a class="btn" href="#fechas/nueva">' + T('s.add') + '</a>') +
      '<div class="now"><div id="s-now"></div><div class="now-page"><iframe title="' + T('s.page') + '" tabindex="-1" src="index.html?intro=0' + (demo ? '&demo=1' : '') + '&lang=' + lang + '"></iframe></div></div>' +
      '<div class="panel"><ul class="rows" id="s-list"></ul></div>');
    paintSeasons();
  }
  function paintSeasons(busy) {
    var day = LIVE.today(), all = seasonList(), now = SEAS.active(settings.seasons || {}, day), hand = SEAS.picked(settings.seasons || {}, day), pick = (settings.seasons || {}).pick || {};
    var auto = all.filter(function (s) { return s.on; }).length, off = busy ? ' disabled' : '', r = now && SEAS.range(now, day);
    $('#s-now').innerHTML = '<div class="now-top" aria-live="polite">' + (now ? swatchOf(now) : '') + '<div><small>' + T('s.now') + '</small><h2>' + esc(now ? L(now.name) : t('s.nothing')) + '</h2><p>' +
      esc(!now ? t('s.nothing.p') : !hand ? t('s.till.auto', { d: dateText(r.to) }) : pick.until ? t('s.till', { d: dateText(pick.until) }) : t('s.till.off')) + '</p></div></div>' +
      '<div class="now-auto"><div><b>' + T('s.auto') + '</b><p>' + esc(t('s.auto.p')) + '</p>' + (auto && auto < all.length ? '<p>' + esc(t('s.auto.some', { n: auto, all: all.length })) + ' <button type="button" class="text-btn" data-act="s-all" data-on="1"' + off + '>' + T('s.all.on') + '</button></p>' : '') + '</div>' +
      sw(auto, t('s.auto'), 'data-act="s-all" data-on="' + (auto ? '' : 1) + '"' + off) + '</div>';
    $('#s-list').innerHTML = all.map(function (s) {
      return '<li><a class="row-go" href="#fechas/' + esc(s.id) + '">' + swatchOf(s) + '<span class="row-t"><b>' + esc(L(s.name)) + '</b><small>' + esc(seasonDates(s)) + ' ' + seasonState(s) + '</small></span></a>' +
        sw(now && now.id === s.id, t('s.toggle', { n: L(s.name) }), 'data-act="s-on" data-id="' + esc(s.id) + '"' + off) + '</li>';
    }).join('');
    $$('[data-bar]').forEach(function (e) { e.style.backgroundColor = e.getAttribute('data-bar'); });
  }
  function swatchOf(s) { return '<span class="season-sw" data-bar="' + esc(s.wall || s.bar) + '">' + (s.look ? '<img alt="" src="' + SEAS.pic(s, 'top') + '">' : '') + '</span>'; }
  /* change the themes: shown at once, then saved; if someone else saved in between, the change is made again on top of theirs */
  function setSeasons(change, done) {
    var was = settings.seasons, next = change(copy(was)), here = location.hash;
    settings.seasons = next; paintSeasons(true);
    return saveSetting('seasons', next).catch(function (e) {
      if (e.kind !== 'conflict') throw e;
      return saveSetting('seasons', change(copy(settings.seasons)));
    }).then(function () { toast(done()); }, function (e) { if (e.kind !== 'conflict') settings.seasons = was; oops(e); }).then(function () { if (location.hash === here && $('#s-list')) paintSeasons(); });
  }
  function wearSeason(id) {
    var day = LIVE.today();
    if ((SEAS.active(settings.seasons || {}, day) || {}).id !== id) return setSeasons(function (all) { /* on: this one, now; the one before steps aside */
      var r = SEAS.range(seasonOf(id), day);
      all.pick = { id: id, from: day };
      if (r && r.to >= day && r.from <= LIVE.addDays(day, 45)) all.pick.until = r.to; /* near its dates it leaves with them; far from them it stays until switched off */
      return all;
    }, function () { return t('s.done.on', { n: L(seasonOf(id).name) }); });
    return setSeasons(function (all) { /* off: back to the calendar, and if the calendar would bring the same one, that one is taken out of it */
      delete all.pick;
      if ((SEAS.active(all, day) || {}).id === id) {
        var own = (all.custom || []).filter(function (x) { return x.id === id; })[0];
        if (own) own.on = false; else { all.items = all.items || {}; all.items[id] = all.items[id] || {}; all.items[id].on = false; }
      }
      return all;
    }, function () { var n = SEAS.active(settings.seasons || {}, day); return n ? t('s.done.back', { n: L(n.name) }) : t('s.done.off'); });
  }
  function copy(o) { return JSON.parse(JSON.stringify(o || {})); }
  function withSeason(s, value) { /* the settings with one season changed */
    var all = copy(settings.seasons);
    if (s.custom) { all.custom = (all.custom || []).filter(function (x) { return x.id !== s.id; }); if (value) all.custom.push(value); }
    else { all.items = all.items || {}; all.items[s.id] = value; }
    return all;
  }
  function storedSeason(s) { return s.custom ? (copy(settings.seasons).custom || []).filter(function (x) { return x.id === s.id; })[0] : ((settings.seasons || {}).items || {})[s.id] || {}; }
  function mdHTML(name, label, md) {
    var p = (md || '01-01').split('-'), days = [], months = [], i;
    for (i = 1; i <= 31; i++) days.push([(i < 10 ? '0' : '') + i, i]);
    for (i = 1; i <= 12; i++) months.push([(i < 10 ? '0' : '') + i, monthName(i)]);
    return '<div><span class="f-l">' + esc(label) + '</span><div class="two"><div class="f">' + select(name + 'd', days, p[1], 'aria-label="' + esc(label) + ', ' + T('s.day') + '"') + '</div><div class="f">' + select(name + 'm', months, p[0], 'aria-label="' + esc(label) + ', ' + T('s.month') + '"') + '</div></div></div>';
  }
  function dateFields(s) {
    var full = s.custom && s.from && s.from.length === 10;
    if (s.days) { var r = SEAS.range(s, LIVE.today()); return r ? '<p>' + T('s.moves', { d: dateText(r.day, 1), a: dateText(r.from, 1), b: dateText(r.to, 1) }) + (r.about ? ' ' + T('s.about') : '') + '</p>' : ''; }
    return (s.custom ? check('yearly', t('s.yearly'), !full) : '') + '<div class="two is-soft">' + (full
      ? field(t('s.from'), input('from', s.from, 'type="date"')) + field(t('s.to'), input('to', s.to, 'type="date"'))
      : mdHTML('from', t('s.from'), s.from) + mdHTML('to', t('s.to'), s.to)) + '</div>';
  }
  function viewSeason(id) {
    var isNew = id === 'nueva', s = isNew ? { custom: true, id: 'e' + Date.now().toString(36), name: {}, from: LIVE.today().slice(5), to: LIVE.addDays(LIVE.today(), 7).slice(5), on: false, amount: 2, text: {}, art: '', look: '', fall: 'stars', scene: 'none', garland: 'lights', bar: SEAS.bars[4], show: { fall: 1, garland: 1, bar: 1, greet: 1 } } : seasonOf(id);
    if (!s) return go('fechas');
    var opts = function (k, list) { return list.map(function (x) { return [x, t(k + '.' + x)]; }); };
    var look = SEAS.switches.filter(function (k) { return s.custom ? k === 'greet' || k === 'bar' : true; }).map(function (k) {
      var what = k === 'fall' ? t('fall.' + s.fall) : k === 'scene' ? t('scene.' + s.scene) : k === 'garland' ? t('garland.' + s.garland) : '';
      return check('show.' + k, t('s.' + k) + (what ? (lang === 'zh' ? '：' : ': ') + what.charAt(0).toLowerCase() + what.slice(1) : ''), s.show[k]);
    }).join('');
    shell('fechas', backTo('fechas', t('s.h')) + head(isNew ? t('s.new') : L(s.name)) + '<form data-form="season" data-id="' + esc(s.id) + '" data-new="' + (isNew ? 1 : 0) + '" novalidate><div class="panel">' +
      part(t('s.when'), '', check('on', t('s.alone'), s.on) + '<div id="s-dates" class="set-b">' + dateFields(s) + '</div>') +
      (s.custom ? part(t('s.name'), '', lang3('name', t('s.name'), s.name, false, 60)) : '') +
      part(t('s.look'), '', (s.custom ? '<div class="two is-soft">' + field(t('s.fall'), select('fall', opts('fall', SEAS.falls), s.fall)) + field(t('s.scene'), select('scene', opts('scene', SEAS.scenes), s.scene)) + field(t('s.look.of'), select('look', [['', t('s.look.none')]].concat(SEAS.list({}).map(function (d) { return [d.id, L(d.name)]; })), s.look || '')) + field(t('s.garland'), select('garland', opts('garland', Object.keys(SEAS.garlands)), s.garland)) + '</div>' +
        seg('bar', t('s.bar'), SEAS.bars.map(function (b, i) { return [b, '', ' class="dot" data-bar="' + b + '" title="' + T('color', { n: i + 1 }) + '"']; }), s.bar) : '') + '<div>' + look + '</div>' +
        seg('amount', t('s.amount'), [1, 2, 3].map(function (n) { return [n, t('s.amount.' + n)]; }), s.amount)) +
      part(t('s.greet'), t('s.text.p'), lang3('text', t('s.text'), s.text, false, 140) + '<div><span class="f-l">' + T('s.art') + '</span>' + photoHTML(s.art, 's.art.p') + '</div>') +
      '</div>' + saveBar('<button type="button" class="btn" data-act="s-peek">' + T('s.preview') + '</button>' + (!isNew && calKey(s) ? '<a class="btn" href="#calendario/' + esc(calKey(s)) + '">' + T('q.ideas') + '</a>' : '') + (s.custom && !isNew ? '<button type="button" class="btn is-bad is-end" data-act="s-del">' + T('delete') + '</button>' : '')) + '</form>');
    $$('[data-bar]').forEach(function (e) { e.style.backgroundColor = e.getAttribute('data-bar'); });
    $$('.seg input[name="bar"]').forEach(function (e, i) { e.setAttribute('aria-label', t('color', { n: i + 1 })); });
  }
  function readSeason(f) {
    var id = f.getAttribute('data-id'), s = seasonOf(id) || { custom: true, id: id }, out = s.custom ? { id: id } : {};
    out.on = on(f, 'on'); out.amount = +f.elements.amount.value; out.text = read3(f, 'text'); out.show = {};
    SEAS.switches.forEach(function (k) { out.show[k] = f.elements['show.' + k] ? on(f, 'show.' + k) : true; });
    if (!s.days) ['from', 'to'].forEach(function (k) {
      if (f.elements[k]) return void (out[k] = val(f, k));
      var m = val(f, k + 'm'), max = new Date(Date.UTC(2028, +m, 0)).getUTCDate(), d = Math.min(+val(f, k + 'd'), m === '02' ? 28 : max);
      out[k] = m + '-' + (d < 10 ? '0' : '') + d;
    });
    if (s.custom) { out.name = read3(f, 'name'); ['look', 'fall', 'scene', 'garland', 'bar'].forEach(function (k) { out[k] = f.elements[k].value; }); }
    out.art = (storedSeason(s) || {}).art || '';
    return { s: s, out: out };
  }
  function submitSeason(f) {
    var r = readSeason(f), ok = true;
    if (r.s.custom && !r.out.name.es) ok = wrong(f, 'name.es', t('need.es'));
    if (f.elements.from && (!r.out.from || !r.out.to || r.out.to < r.out.from)) ok = wrong(f, 'to', t('s.dates.bad'));
    if (!ok) return;
    busy(f, upload('season', r.s.id).then(function (src) { if (src !== null) r.out.art = src; return saveSetting('seasons', withSeason(r.s, r.out)); }), 'fechas');
  }
  function peek(f) { /* the real page, dressed with what is on the form, saved or not */
    var r = readSeason(f), show = function () {
      r.out.on = true;
      if (!r.out.from && !r.s.days) r.out.from = r.out.to = LIVE.today();
      try { localStorage.setItem(DRAFT, JSON.stringify(withSeason(r.s, r.out))); } catch (e) {}
      var d = $('#peek');
      d.innerHTML = '<button type="button" class="btn" data-act="peek-x">' + T('s.close') + '</button><iframe title="' + T('s.preview') + '" src="index.html?intro=0&draft=1&season=' + encodeURIComponent(r.s.id) + '&lang=' + lang + '"></iframe>';
      d.showModal();
    };
    if (picked === 'none') r.out.art = '';
    show();
  }

  /* ---------- notices and closed days ---------- */
  function notices() { var n = copy(settings.notices); n.notices = n.notices || []; n.days = n.days || []; return n; }
  function noticeState(x) {
    var d = LIVE.today();
    return x.on === false ? pill(t('n.off')) : x.to && x.to < d ? pill(t('n.past')) : x.from && x.from > d ? pill(t('n.wait', { d: dateText(x.from) }), 'warn') : pill(t('n.live'), 'ok');
  }
  function viewNotices() {
    var n = notices(), day = LIVE.today();
    n.days.sort(function (a, b) { return a.from < b.from ? -1 : 1; });
    shell('avisos', head(t('n.h'), t('n.p')) +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('n.days') + '</h2><p>' + T('n.days.p') + '</p></div><a class="btn is-main" href="#avisos/dia-nuevo">' + T('n.days.add') + '</a></div>' + (n.days.length ? '<ul class="rows">' + n.days.map(function (d) {
        return '<li><a class="row-go" href="#avisos/dia-' + esc(d.id) + '"><span class="row-t"><b>' + esc(LIVE.dayText(d, lang)) + '</b><small>' + ((d.to || d.from) < day ? pill(t('n.past')) : pill(t(d.closed ? 'n.closed' : 'n.hours'), d.closed ? 'bad' : 'warn')) + '</small></span></a></li>';
      }).join('') + '</ul>' : '<p class="empty">' + T('n.days.none') + '</p>') + '</section>' +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('n.list') + '</h2></div><a class="btn" href="#avisos/nuevo">' + T('n.add') + '</a></div>' + (n.notices.length ? '<ul class="rows">' + n.notices.map(function (x) {
        return '<li><a class="row-go" href="#avisos/' + esc(x.id) + '"><span class="row-t"><b>' + esc(L(x.text)) + '</b><small>' + noticeState(x) + '</small></span></a></li>';
      }).join('') + '</ul>' : '<p class="empty">' + T('n.none') + '</p>') + '</section>');
  }
  function viewNotice(id) {
    var day = /^dia-/.test(id), key = id.replace(/^dia-/, ''), isNew = key === 'nuevo', n = notices(), list = day ? n.days : n.notices;
    var x = isNew ? { id: '', on: true, text: {}, from: '', to: '', closed: true, open: '12:00', close: '17:00', reason: {} } : list.filter(function (y) { return y.id === key; })[0];
    if (!x) return go('avisos');
    shell('avisos', backTo('avisos', t('n.h')) + head(t(day ? (isNew ? 'n.day.new' : 'n.day.edit') : isNew ? 'n.new' : 'n.edit')) + '<form data-form="' + (day ? 'day' : 'notice') + '" data-id="' + esc(x.id) + '" novalidate><div class="panel">' + (day
      ? part(t('s.when'), '', '<div class="two">' + field(t('s.from'), input('from', x.from, 'type="date"')) + field(t('s.to'), input('to', x.to || x.from, 'type="date"')) + '</div>') +
        part(t('n.day.kind'), '', seg('kind', t('n.day.kind'), [['closed', t('n.closed')], ['hours', t('n.hours')]], x.closed ? 'closed' : 'hours') + '<div class="two" id="n-hours"' + (x.closed ? ' hidden' : '') + '>' + field(t('n.open'), input('open', x.open || '12:00', 'type="time"')) + field(t('n.close'), input('close', x.close || '17:00', 'type="time"')) + '</div>') +
        part(t('n.reason'), '', lang3('reason', t('n.reason'), x.reason, false, 80))
      : part(t('n.text'), '', lang3('text', t('n.text'), x.text, false, 140)) +
        part(t('s.when'), '', check('on', t('n.on'), x.on !== false) + '<div class="two">' + field(t('n.from'), input('from', x.from, 'type="date"')) + field(t('n.to'), input('to', x.to, 'type="date"')) + '</div>')) +
      '</div>' + saveBar('<a class="btn" href="#avisos">' + T('cancel') + '</a>' + (isNew ? '' : '<button type="button" class="btn is-bad is-end" data-act="n-del">' + T('delete') + '</button>')) + '</form>');
  }
  function submitNotice(f) {
    var day = f.getAttribute('data-form') === 'day', id = f.getAttribute('data-id') || 'a' + Date.now().toString(36), n = notices(), x = { id: id, from: val(f, 'from'), to: val(f, 'to') }, ok = true, list = day ? 'days' : 'notices';
    if (day) {
      x.closed = f.elements.kind.value === 'closed'; x.reason = read3(f, 'reason');
      if (!x.to) x.to = x.from;
      if (!x.from) ok = wrong(f, 'from', t('n.need'));
      if (!x.closed) { x.open = val(f, 'open'); x.close = val(f, 'close'); if (!x.open || !x.close || x.close <= x.open) ok = wrong(f, 'close', t('n.hours.bad')); }
      if ((x.reason.en || x.reason.zh) && !x.reason.es) ok = wrong(f, 'reason.es', t('need.es'));
    } else {
      x.on = on(f, 'on'); x.text = read3(f, 'text');
      if (!x.text.es) ok = wrong(f, 'text.es', t('need.es'));
    }
    if (x.from && x.to && x.to < x.from) ok = wrong(f, 'to', t('s.dates.bad'));
    if (!ok) return;
    var i = n[list].map(function (y) { return y.id; }).indexOf(id);
    if (i < 0) n[list].push(x); else n[list][i] = x;
    busy(f, saveSetting('notices', n), 'avisos');
  }

  /* ---------- news ---------- */
  function viewPosts() {
    var day = LIVE.today();
    shell('novedades', head(t('w.h'), t('w.p'), '<a class="btn is-main" href="#novedades/nueva">' + T('w.add') + '</a>') + '<div class="panel">' + (posts.length ? '<ul class="rows">' + posts.map(function (p) {
      var src = LIVE.safeImg(p.img);
      return '<li><a class="row-go" href="#novedades/' + esc(p.id) + '">' + (src ? '<img class="thumb" src="' + esc(src) + '" width="44" height="44" alt="" loading="lazy">' : '<span class="thumb is-none"><img src="assets/img/tinjo-sello.webp" alt=""></span>') + '<span class="row-t"><b>' + esc(L(p.title)) + '</b><small>' + esc(dateText(p.day, 1)) + ' ' + (!p.published ? pill(t('w.draft')) : p.day > day ? pill(t('w.wait', { d: dateText(p.day) }), 'warn') : '') + '</small></span></a></li>';
    }).join('') + '</ul>' : '<p class="empty">' + T('w.none') + '</p>') + '</div>');
  }
  function viewPost(id) {
    var isNew = id === 'nueva', p = isNew ? { id: '', day: LIVE.today(), title: {}, body: {}, img: '', published: true } : posts.filter(function (x) { return x.id === id; })[0];
    if (!p) return go('novedades');
    shell('novedades', backTo('novedades', t('w.h')) + head(isNew ? t('w.new') : L(p.title)) + '<form data-form="post" data-id="' + esc(p.id) + '" novalidate><div class="panel">' +
      part(t('w.title'), '', lang3('title', t('w.title'), p.title)) + part(t('w.body'), '', lang3('body', t('w.body'), p.body, true, 2500)) + part(t('d.photo'), '', photoHTML(p.img, 'w.photo.p')) +
      part(t('w.day'), '', '<div class="two">' + field(t('w.day'), input('day', p.day, 'type="date"')) + '</div>' + check('published', t('w.pub'), p.published)) + '</div>' +
      saveBar('<a class="btn" href="#novedades">' + T('cancel') + '</a>' + (isNew ? '' : '<button type="button" class="btn is-bad is-end" data-act="w-del">' + T('delete') + '</button>')) + '</form>');
  }
  function uuid() {
    if (window.crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
  }
  function submitPost(f) {
    var id = f.getAttribute('data-id') || uuid(), was = posts.filter(function (x) { return x.id === id; })[0], p = { id: id, day: val(f, 'day'), title: read3(f, 'title'), body: read3(f, 'body'), published: on(f, 'published') }, ok = true;
    if (!p.title.es) ok = wrong(f, 'title.es', t('need.es'));
    if ((p.body.en || p.body.zh) && !p.body.es) ok = wrong(f, 'body.es', t('need.es'));
    if (!p.day) ok = wrong(f, 'day', t('n.need'));
    if (!ok) return;
    busy(f, upload('news', id).then(function (src) { p.img = src === null ? (was ? was.img : null) : src || null; return savePost(p); }), 'novedades');
  }

  /* ---------- the team and the history ---------- */
  var history30 = [];
  function changeName(c) {
    var d = c.after || c.before || {};
    if (c.what === 'dishes') return t('c.dishes') + ': ' + (L(d.data && d.data.n) || (byId[c.key] ? L(byId[c.key].it.n) : c.key));
    if (c.what === 'posts') return t('c.posts') + ': ' + L(d.title);
    if (/^wa_/.test(c.what)) return t('c.' + c.what) + (d.name ? ': ' + d.name : '');
    return t('c.' + c.key);
  }
  function viewTeam() {
    var owner = me && me.role === 'owner';
    if (demo) return shell('equipo', head(t('t.h'), t('t.demo')));
    shell('equipo', head(t('t.h'), t('t.p')) + '<section class="panel"><ul class="rows is-stack">' + team.map(function (a) {
      var mine = a.email === session.email, n = a.name || a.email;
      return '<li><div class="row-go"><span class="row-t"><b>' + esc(n) + (mine ? ' (' + T('t.you') + ')' : '') + '</b><small>' + (a.name ? esc(a.email) + ' ' : '') + pill(t('t.' + a.role)) + '</small></span></div>' +
        (owner && !mine ? '<div class="acts"><button type="button" class="btn quick" data-act="t-reset" data-id="' + esc(a.email) + '">' + T('t.reset') + '</button><button type="button" class="btn quick is-bad" data-act="t-rm" data-id="' + esc(a.email) + '">' + T('t.rm') + '</button></div>' : '') + '</li>';
    }).join('') + '</ul></section>' +
      (owner ? '<form class="panel" data-form="team" novalidate>' + part(t('t.add'), '', '<div class="two is-soft">' + field(t('t.name'), input('name', '', 'type="text" maxlength="60" autocomplete="off"')) + field(t('email'), input('email', '', 'type="email" maxlength="254" autocomplete="off" autocapitalize="none" spellcheck="false"')) + '</div>' +
        seg('role', t('t.role'), [['chef', t('t.role.chef')], ['owner', t('t.role.owner')]], 'chef') + '<div><button type="submit" class="btn is-main">' + T('t.go') + '</button></div>') + '</form>' : '') +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('c.h') + '</h2></div></div><div id="hist"><p class="empty">…</p></div></section>' +
      '<section class="panel"><div class="panel-h"><div><h2>' + T('t.mine') + '</h2><p>' + esc(session.email) + '</p></div><div class="acts"><button type="button" class="btn" data-act="mypass">' + T('t.mypass') + '</button><button type="button" class="btn" data-act="signout">' + T('signout') + '</button></div></div></section>');
    rest('/rest/v1/changes?select=id,at,who,what,key,before,after&order=id.desc&limit=30').then(function (r) {
      history30 = r;
      var box = $('#hist'); if (!box) return;
      box.innerHTML = r.length ? '<ul class="rows">' + r.map(function (c) {
        var who = team.filter(function (a) { return a.email === c.who; })[0];
        return '<li><div class="row-go"><span class="row-t"><b>' + esc(changeName(c)) + '</b><small>' + esc(new Date(c.at).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Costa_Rica' })) + ' · ' + esc((who && who.name) || c.who || t('c.system')) + '</small></span></div>' +
          (c.what === 'dishes' ? '<button type="button" class="btn quick" data-act="undo" data-id="' + c.id + '">' + T('c.undo') + '</button>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="empty">' + T('c.none') + '</p>';
    }, oops);
  }
  function submitTeam(f) {
    var email = val(f, 'email').toLowerCase(), name = val(f, 'name'), b = $('[type="submit"]', f);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return wrong(f, 'email', t('t.bademail'));
    b.disabled = true;
    teamCall('add', { email: email, name: name, role: f.elements.role.value }).then(function (r) {
      dirty = false;
      return ask(t('t.pass.h', { n: name || email }), t('t.pass.p'), t('t.close'), { secret: r.password }).then(load).then(route);
    }).catch(function (e) {
      b.disabled = false;
      var why = e.more && e.more.body && e.more.body.error;
      if (why === 'exists' || why === 'self') return wrong(f, 'email', t('t.exists'));
      if (why === 'email') return wrong(f, 'email', t('t.bademail'));
      oops(e);
    });
  }

  /* ---------- WhatsApp: js/admin-whatsapp.js, with the tools of this page ---------- */
  var WA = window.TINJO_ADMIN_WA({
    t: t, T: T, esc: esc, $: $, $$: $$, lang: function () { return lang; }, locale: locale, weekday: weekday, hour: hour, today: LIVE.today, addDays: LIVE.addDays,
    demo: demo, api: API, key: KEY, me: function () { return me; }, token: token, http: http, rest: rest, fail: fail,
    shell: shell, head: head, part: part, field: field, input: input, select: select, check: check, pill: pill, sw: sw, saveBar: saveBar, backTo: backTo,
    ask: ask, toast: toast, oops: oops, busy: busy, val: val, on: on, wrong: wrong, go: go, at: function () { return here.split('/')[0]; }, touch: function () { dirty = true; }, clean: function () { dirty = false; }
  });

  /* ---------- moving about ---------- */
  function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }
  function route() {
    var h = location.hash.slice(1) || 'platos', p = h.split('/'), v = VIEWS.indexOf(p[0]) > -1 ? p[0] : 'platos', id = p[1] ? decodeURIComponent(p[1]) : '', same = here === h;
    here = h;
    if (v === 'platos') id ? viewDish(id) : viewDishes();
    else if (v === 'whatsapp') WA.view(id, p[2] ? decodeURIComponent(p[2]) : '');
    else if (v === 'inicio') viewHome();
    else if (v === 'carta') viewCarta();
    else if (v === 'calendario') p[2] ? viewIdea(id, decodeURIComponent(p[2])) : id ? viewDate(id) : viewCalendar();
    else if (v === 'fechas') id ? viewSeason(id) : viewSeasons();
    else if (v === 'avisos') id ? viewNotice(id) : viewNotices();
    else if (v === 'novedades') id ? viewPost(id) : viewPosts();
    else viewTeam();
    if (!same) { window.scrollTo(0, v === 'platos' && !id ? listAt : 0); $('#main').focus({ preventScroll: true }); }
  }
  var listAt = 0;
  function leave(then) {
    if (!dirty) return then();
    ask(t('leave.h'), t('leave.p'), t('leave.go'), { no: t('leave.stay') }).then(function (y) { if (y) { dirty = false; then(); } });
  }
  window.addEventListener('hashchange', function () {
    var to = location.hash.slice(1);
    if (to === here || (!me && !demo)) return;
    if (dirty) { history.replaceState(null, '', '#' + here); return leave(function () { go(to); }); }
    route();
  });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  document.addEventListener('input', function (e) {
    var f = e.target.closest('form[data-form]');
    if (e.target.id === 'i-q') { homeQ = e.target.value; $('#i-list').innerHTML = homeRows(homeIds(), ''); return; }
    if (e.target.id === 'd-q') { flt.q = e.target.value; $('#d-list').innerHTML = dishRows(); return; }
    if (WA.input(e.target) || !f || !$('.shell') || /^c-/.test(e.target.name)) return;
    if (f.getAttribute('data-form') !== 'team') dirty = true;
    if (e.target.closest('[data-lang3]')) missing(f);
    if (/^d\./.test(e.target.name) && f.getAttribute('data-form') === 'dish') riceFollow(f);
    if (e.target.hasAttribute('data-l')) { /* an option the carta already knows brings its own translation */
      var w = WORDS3[e.target.value.trim().toLowerCase()], r = e.target.closest('.price-row');
      if (w) { $('[data-le]', r).value = w.en || ''; $('[data-lz]', r).value = w.zh || ''; }
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'i-c') { homeC = el.value; $('#i-list').innerHTML = homeRows(homeIds(), ''); return; }
    if (el.id === 'd-c') { flt.c = el.value; $('#d-list').innerHTML = dishRows(); return; }
    if (el.id === 'photo') {
      var file = el.files && el.files[0], err = $('#photo-e');
      if (!file) return;
      err.hidden = true;
      return void shrink(file, 1200).then(function (b) {
        picked = { blob: b, url: URL.createObjectURL(b) }; dirty = true;
        $('#photo-box').innerHTML = photoBox(picked.url); $('#photo-l').textContent = t('d.photo.change'); $('[data-act="photo-rm"]').hidden = false;
        el.value = '';
      }, function () { err.textContent = t('d.photo.bad'); err.hidden = false; el.value = ''; });
    }
    if (/^c-/.test(el.name || '') || el.id === 'c-photo') return calChange(el);
    if (el.name === 'k-q') { pdf.q = el.value; return; }
    if (el.name === 'k-v') {
      pdf.v = el.value; pdf.last = null; $('#k-notes').innerHTML = cartaNotes(); $('#k-done').hidden = true; $('#k-say').textContent = ''; $('#k-size').hidden = cartaKids(pdf.v); $('#k-look').textContent = cartaLook();
      return void cartaPage().then(function (p) { return p.setVersion(pdf.v); }, function () {});
    }
    if (el.name === 'k-lang') { pdf.lang = el.value; pdf.last = null; $('#k-say').textContent = ''; $('#k-notes').innerHTML = cartaNotes(); $('#k-done').hidden = true; return void cartaPage().then(function (p) { return p.setLang(pdf.lang); }, function () {}); }
    if (el.name === 'kind') $('#n-hours').hidden = el.value !== 'hours';
    if (el.name === 'c' && el.form.getAttribute('data-form') === 'dish') {
      var id = el.form.getAttribute('data-id'), o = afterOptions(id, el.value);
      el.form.elements.after.innerHTML = o.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('');
      el.form.elements.after.value = o[o.length - 1][0];
      riceFollow(el.form);
    }
    if (el.name === 'r') { $('#d-rice').setAttribute('data-own', el.value); riceSay(el.form); }
    if (el.name === 'yearly') {
      var y = +LIVE.today().slice(0, 4), md = LIVE.today().slice(5), end = LIVE.addDays(LIVE.today(), 7);
      $('#s-dates').innerHTML = dateFields({ custom: true, from: el.checked ? md : y + '-' + md, to: el.checked ? end.slice(5) : end });
    }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, k = f.getAttribute('data-form');
    if (!k) return;
    e.preventDefault();
    if (k === 'in' || k === 'first' || k === 'new') return void submitGate(f);
    clearWrong(f);
    if (/^wa-/.test(k)) return void WA.submit(k, f);
    ({ dish: submitDish, season: submitSeason, notice: submitNotice, day: submitNotice, post: submitPost, team: submitTeam, social: submitSocial })[k](f);
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act], [data-lang], a[href^="#"]');
    if (!el) return;
    if (el.hasAttribute('data-lang')) return leave(function () {
      lang = el.getAttribute('data-lang');
      try { localStorage.setItem('tinjo-lang', lang); } catch (x) {}
      if ($('.shell')) route(); else gate(gateView);
    });
    var href = el.getAttribute('href'), act = el.getAttribute('data-act'), id = el.getAttribute('data-id'), f = el.closest('form');
    if (!act && href) {
      if (here === 'platos') listAt = window.pageYOffset;
      if (dirty) { e.preventDefault(); leave(function () { go(href.slice(1)); }); }
      return;
    }
    if (act === 'translate') return;
    if (act === 'first') return gate('first');
    if (act === 'to-in') return gate('in');
    if (act === 'to-app') return route();
    if (act === 'see') {
      var i = $('[name="pass"]'), vis = i.type === 'password';
      i.type = vis ? 'text' : 'password'; el.setAttribute('aria-pressed', vis); el.textContent = t(vis ? 'pass.hide' : 'pass.show'); return;
    }
    if (/^c-/.test(act)) return calAct(act, el);
    if (/^wa-/.test(act)) return void WA.act(act, el);
    if (act === 'k-make') return makeCarta(el);
    if (act === 'k-save') return keepPdf(pdf.last);
    if (act === 'k-share') return void cartaPage().then(function (p) { p.share(pdf.last); });
    if (act === 'signout') return leave(function () { token().then(function (tk) { return auth('logout?scope=local', null, 'POST', tk); }).catch(function () {}).then(function () { forget(); history.replaceState(null, '', location.pathname); here = ''; gate('in'); }); });
    if (act === 'mypass') return gate('new');
    if (act === 'retry') return start();
    if (act === 'photo-rm') { picked = 'none'; dirty = true; $('#photo-box').innerHTML = photoBox(''); $('#photo-l').textContent = t('d.photo.set'); el.hidden = true; return; }
    if (act === 'peek-x') { $('#peek').close(); $('#peek').innerHTML = ''; try { localStorage.removeItem(DRAFT); } catch (x) {} return; }

    if (/^i-/.test(act)) return homeAct(act, el);
    if (act === 'd-f') { flt.s = el.getAttribute('data-s'); $$('[data-act="d-f"]').forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); $('#d-list').innerHTML = dishRows(); return; }
    if (act === 'out') {
      var x = dish(id), away = x.avail === 'today' || x.avail === 'long';
      el.disabled = true;
      return void saveDishes([setAvail(rowOf(id), away ? 'on' : 'today')]).then(function () {
        $('#d-list').innerHTML = dishRows(); $('#d-sum').textContent = dishSum(); toast(L(x.n) + ': ' + t(away ? 'd.a.on' : 'd.out').toLowerCase());
        var b = $('[data-act="out"][data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true });
      }, function (er) { el.disabled = false; oops(er); });
    }
    if (act === 'opt-add') {
      var list = readPrices(); list.push({ l: null, p: null });
      drawPrices(list.map(function (v) { return { l: v.l || {}, p: v.p !== v.p ? v.el.value : v.p }; })); dirty = true;
      var inputs = $$('#prices [data-l]'), empty = inputs.filter(function (z) { return !z.value; })[0]; if (empty) empty.focus(); return;
    }
    if (act === 'opt-rm') {
      var k = +el.closest('.price-row').getAttribute('data-i'), left = readPrices().filter(function (v, j) { return j !== k; });
      drawPrices(left.length ? left.map(function (v) { return { l: v.l || (left.length > 1 ? {} : null), p: v.p !== v.p ? v.el.value : v.p }; }) : [{ p: null }]); dirty = true; return;
    }
    if (act === 'd-del' || act === 'd-reset') {
      var did = f.getAttribute('data-id'), dn = L(dish(did).n), w = act === 'd-del' ? 'd.del' : 'd.reset';
      return void ask(t(w + '.h', { n: dn }), t(w + '.p'), t(w), { bad: act === 'd-del' }).then(function (y) { if (y) deleteDish(did).then(function () { dirty = false; go('platos'); toast(t('saved')); }, oops); });
    }
    if (act === 's-on') return void wearSeason(id);
    if (act === 's-all') { /* the calendar: every theme by itself on its own days, or none */
      var turn = !!el.getAttribute('data-on');
      return void setSeasons(function (set) {
        set.items = set.items || {};
        SEAS.defs.forEach(function (x) { set.items[x.id] = set.items[x.id] || {}; set.items[x.id].on = turn; });
        (set.custom || []).forEach(function (x) { x.on = turn; });
        return set;
      }, function () { return t(turn ? 's.done.auto' : 's.done.manual'); });
    }
    if (act === 's-peek') return peek(f);
    if (act === 's-del') {
      var sd = seasonOf(f.getAttribute('data-id'));
      return void ask(t('s.del.h', { n: L(sd.name) }), t('s.del.p'), t('delete'), { bad: 1 }).then(function (y) { if (y) saveSetting('seasons', withSeason(sd, null)).then(function () { dirty = false; go('fechas'); toast(t('saved')); }, oops); });
    }
    if (act === 'n-del') {
      var kind = f.getAttribute('data-form') === 'day' ? 'days' : 'notices', nid = f.getAttribute('data-id');
      return void ask(t(kind === 'days' ? 'n.day.del.h' : 'n.del.h'), t('del.p'), t('delete'), { bad: 1 }).then(function (y) {
        if (!y) return;
        var n = notices(); n[kind] = n[kind].filter(function (z) { return z.id !== nid; });
        saveSetting('notices', n).then(function () { dirty = false; go('avisos'); toast(t('saved')); }, oops);
      });
    }
    if (act === 'w-del') {
      var pid = f.getAttribute('data-id'), po = posts.filter(function (z) { return z.id === pid; })[0];
      return void ask(t('w.del.h', { n: L(po.title) }), t('del.p'), t('delete'), { bad: 1 }).then(function (y) { if (y) deletePost(pid).then(function () { dirty = false; go('novedades'); toast(t('saved')); }, oops); });
    }
    if (act === 't-reset' || act === 't-rm') {
      var a = team.filter(function (z) { return z.email === id; })[0], an = a.name || a.email, rm = act === 't-rm';
      return void ask(t(act.replace('-', '.') + '.h', { n: an }), t(act.replace('-', '.') + '.p'), t(act.replace('-', '.')), { bad: rm }).then(function (y) {
        if (!y) return;
        teamCall(rm ? 'remove' : 'reset', { email: id }).then(function (r) { return rm ? null : ask(t('t.pass.h', { n: an }), t('t.pass.p'), t('t.close'), { secret: r.password }); }).then(load).then(route).catch(oops);
      });
    }
    if (act === 'undo') {
      var c = history30.filter(function (z) { return String(z.id) === id; })[0], b = c.before;
      return void ask(t('c.undo.h'), t('c.undo.p', { n: changeName(c).replace(/^[^:]+: /, '') }), t('c.undo')).then(function (y) {
        if (!y) return;
        (b ? saveDishes([{ id: b.id, data: b.data, hidden: b.hidden, sold_out: b.sold_out, sold_out_until: b.sold_out_until || null, badge: b.badge, sort: b.sort }]) : deleteDish(c.key)).then(function () { route(); toast(t('c.undone')); }, oops);
      });
    }
  });

  /* ---------- start ---------- */
  function start() {
    if (!demo && session && session.must) return gate('new');
    app.innerHTML = '<p class="loading gate">…</p>';
    load().then(function () {
      if (!me) { forget(); return gate('in', t('in.notteam')); }
      here = ''; route();
    }, function (e) {
      if (e.kind === 'auth') { forget(); return gate('in', t('err.auth')); }
      app.innerHTML = '<main class="gate"><p>' + T('err.load') + '</p><button type="button" class="btn is-main" data-act="retry">' + T('retry') + '</button></main>';
    });
  }
  /* the link of the "choose a password" email brings a session in the address: take it and wipe the address */
  var h = new URLSearchParams(location.hash.slice(1));
  if (!demo && h.get('access_token')) {
    history.replaceState(null, '', location.pathname);
    var tk = h.get('access_token');
    auth('user', null, 'GET', tk).then(function (u) {
      keep({ access_token: tk, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, user: u });
      if (h.get('type') === 'recovery' || h.get('type') === 'invite') { session.must = true; localStorage.setItem(SESSION, JSON.stringify(session)); }
      start();
    }, function () { gate('in', t('link.bad')); });
  } else if (h.get('error')) { history.replaceState(null, '', location.pathname); gate('in', t('link.bad')); }
  else if (demo || session) start();
  else gate('in');
})();
