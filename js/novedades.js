/* Tin Jo — novedades.html: the posts written in admin.html, newest first */
(function () {
  'use strict';
  var LIVE = window.TINJO_LIVE, root = document.getElementById('news');
  if (!LIVE || !root) return;

  function lang() { var l = (document.documentElement.lang || 'es').slice(0, 2); return l === 'en' || l === 'zh' ? l : 'es'; }
  function pick(o, l) { return (o && (o[l] || o.es)) || ''; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function render() {
    var l = lang(), day = LIVE.today();
    var posts = (LIVE.data.posts || []).filter(function (p) { return p.published !== false && p.day <= day && pick(p.title, l); })
      .sort(function (a, b) { return a.day < b.day ? 1 : -1; });
    root.textContent = '';
    if (!posts.length) { root.appendChild(el('p', 'news-empty', window.TINJO_T ? window.TINJO_T('news.empty') : '')); return; }
    posts.forEach(function (p, i) {
      var a = el('article', 'post' + (i === 0 ? ' is-first' : '')), src = LIVE.safeImg(p.img), box = el('div', 'post-text');
      if (src) { var img = el('img'); img.src = src; img.alt = ''; img.loading = i ? 'lazy' : 'eager'; a.appendChild(img); } else a.classList.add('is-plain');
      box.appendChild(el('h2', '', pick(p.title, l)));
      var time = el('time', '', new Date(p.day + 'T12:00:00Z').toLocaleDateString(l === 'zh' ? 'zh-CN' : l === 'en' ? 'en-US' : 'es-CR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace('septiembre', 'setiembre'));
      time.dateTime = p.day;
      box.appendChild(time);
      pick(p.body, l).split(/\n+/).forEach(function (s) { if (s.trim()) box.appendChild(el('p', '', s.trim())); });
      a.appendChild(box);
      root.appendChild(a);
    });
  }
  LIVE.on(render);
  document.addEventListener('tinjo:lang', render);
  render();
})();
