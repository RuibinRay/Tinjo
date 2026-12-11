/* Tin Jo — table cards: one QR code per table, each opening menu.html?mesa=N */
(function () {
  'use strict';

  var KEY = 'tinjo-mesas-v1';
  var $ = function (s) { return document.querySelector(s); };
  var base = $('#base'), count = $('#count'), extra = $('#extra');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function guessBase() {
    return location.href.replace(/[?#].*$/, '').replace(/mesas\.html$/, 'menu.html');
  }
  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    base.value = saved.base || guessBase();
    if (saved.count != null) count.value = saved.count;
    extra.value = saved.extra || '';
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ base: base.value.trim(), count: count.value, extra: extra.value })); } catch (e) {}
  }
  function tables() {
    var list = [], n = Math.max(0, Math.min(200, parseInt(count.value, 10) || 0));
    for (var i = 1; i <= n; i++) list.push(String(i));
    extra.value.split(',').forEach(function (name) {
      name = name.replace(/\s+/g, ' ').trim().slice(0, 16);
      if (name && list.indexOf(name) < 0) list.push(name);
    });
    return list;
  }
  function tableUrl(root, t) {
    return root + (root.indexOf('?') < 0 ? '?' : '&') + 'mesa=' + encodeURIComponent(t);
  }
  function qrSvg(text) {
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }
  function warning(root) {
    if (!/^https?:\/\//i.test(root)) return 'Escriba la dirección completa, empezando por https://';
    if (/^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/i.test(root) || location.protocol === 'file:' && root === guessBase()) {
      return 'Esta dirección solo funciona en esta computadora o en esta red. Antes de imprimir, cámbiela por la dirección pública del sitio.';
    }
    if (!/menu\.html(\?|$)/.test(root)) return 'La dirección debería terminar en menu.html, la página de la carta.';
    return '';
  }
  function render() {
    var root = base.value.trim(), list = tables(), warn = warning(root), html = '';
    $('#warn').hidden = !warn;
    $('#warn').textContent = warn;
    $('#try').href = tableUrl(/^https?:\/\//i.test(root) ? root : 'menu.html', list[0] || '1');
    $('#try').textContent = 'Probar ' + (/^\d+$/.test(list[0] || '1') ? 'la mesa ' + (list[0] || '1') : list[0]);
    $('#summary').textContent = list.length + (list.length === 1 ? ' tarjeta' : ' tarjetas');
    if (/^https?:\/\//i.test(root)) {
      list.forEach(function (t) {
        var url = tableUrl(root, t), num = /^\d+$/.test(t);
        html += '<li class="card">' +
          '<div class="card-top"><img class="card-logo" src="assets/img/tinjo-sello.png" width="554" height="760" alt="">' +
          '<p class="card-t' + (num ? '' : ' is-long') + '">' + esc(num ? 'Mesa ' + t : t) + '</p></div>' +
          '<div class="card-qr" role="img" aria-label="Código QR de ' + esc(num ? 'la mesa ' + t : t) + '">' + qrSvg(url) + '</div>' +
          '<p class="card-c">Escanee para ver la carta y pedir<br><span lang="en">Scan to see the menu and order</span><br><span lang="zh-Hans">扫码查看菜单并点餐</span></p>' +
          '<p class="card-u">' + esc(url.replace(/^https?:\/\//i, '')) + '</p></li>';
      });
    }
    $('#cards').innerHTML = html;
  }

  load();
  render();
  $('#form').addEventListener('input', function () { save(); render(); });
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#print').addEventListener('click', function () { window.print(); });
})();
