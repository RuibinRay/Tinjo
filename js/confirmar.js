/* Tin Jo — the page behind the link in a reservation email: what the customer asked for, and one answer. Opening it answers
   nothing (mail programs open links by themselves); only a tap does. The code after the # is the key to one request. */
(function () {
  'use strict';
  var FN = 'https://thsdycbptuwdocxgowxm.supabase.co/functions/v1/whatsapp/confirm', token = location.hash.slice(1), box = document.getElementById('box'), now = null, other = false, busy = false;
  var LOGO = '<img src="assets/img/tinjo-sello.webp" width="554" height="760" alt="Tin Jo">';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(h, p, again) { box.innerHTML = LOGO + '<h1>' + esc(h) + '</h1>' + (p ? '<p>' + esc(p) + '</p>' : '') + (again ? '<button type="button" class="btn is-main" data-act="again">Probar de nuevo</button>' : ''); }
  function post(body) {
    return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (x) { if (r.ok) return x; throw r.status === 404 ? 'link' : 'net'; });
    });
  }
  function oops(e) {
    if (e === 'link') say('Este enlace ya no sirve', 'Busque el correo más reciente o conteste desde la administración.');
    else say('No se pudo conectar', 'Revise la conexión e inténtelo otra vez.', true);
  }
  function lines() { return '<div class="wa-lines">' + now.lines.map(function (l) { return '<span>' + (/^ALERGIA/.test(l) ? '<b class="pill is-bad">' + esc(l) + '</b>' : esc(l)) + '</span>'; }).join('') + '</div>'; }
  function draw() {
    if (!now.open) { box.innerHTML = LOGO + '<h1>' + esc(now.title) + '</h1>' + lines() + '<p><b>' + esc(now.said || '') + '</b></p>'; return; }
    box.innerHTML = LOGO + '<h1>' + esc(now.title) + '</h1>' + lines() + (other
      ? '<form class="wa-other" novalidate><p class="f"><label for="day">Día</label><input id="day" type="date" value="' + esc(now.day || '') + '" min="' + today() + '"></p><p class="f"><label for="time">Hora</label><input id="time" type="time" step="900"></p><button type="submit" class="btn is-main">Ofrecer</button><button type="button" class="btn" data-act="back">Volver</button><p class="err" id="err" role="alert" hidden></p></form>'
      : '<button type="button" class="btn is-main" data-act="yes">Sí, confirmar</button><button type="button" class="btn" data-act="other">Otra hora</button><button type="button" class="btn is-bad" data-act="no">No se puede</button><p class="hint">Se lo decimos al cliente por WhatsApp.</p>');
    if (other) document.getElementById('time').focus();
  }
  function today() { return new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); } // Costa Rica is always six hours behind
  function open() {
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) return oops('link'); // mail programs sometimes cut a link short
    post({ token: token }).then(function (x) { now = x; draw(); }, oops);
  }
  function answer(a) {
    if (busy) return; // one answer, even with two quick taps
    busy = true; box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    post({ token: token, answer: a }).then(function (x) { now.open = false; now.said = x.said; draw(); }, oops).then(function () { busy = false; });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'), a = b && b.getAttribute('data-act');
    if (a === 'yes' || a === 'no') answer(a);
    else if (a === 'other' || a === 'back') { other = a === 'other'; draw(); }
    else if (a === 'again') { box.innerHTML = '<p>Abriendo…</p>'; open(); }
  });
  box.addEventListener('submit', function (e) {
    e.preventDefault();
    var day = document.getElementById('day').value, time = document.getElementById('time').value, err = document.getElementById('err');
    err.textContent = !time ? 'Elija la hora.' : !day || day < today() ? 'Ese día ya pasó.' : ''; err.hidden = !err.textContent;
    if (err.hidden) answer({ day: day, time: time });
  });
  window.addEventListener('hashchange', function () { token = location.hash.slice(1); other = false; open(); });
  open();
})();
