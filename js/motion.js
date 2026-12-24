/* Tin Jo — movement. Everyone gets the full version, on every phone and computer; a button in the header
   (inside "Secciones" on a phone) and at the foot of the page asks for less, and the choice is remembered on that device.
   Loaded in the head, before anything is painted. "calm" on <html> is the still version; ?motion=0 and ?motion=1 force one. */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'tinjo-motion', less = false, forced = null;
  try { forced = new URLSearchParams(location.search).get('motion'); less = localStorage.getItem(KEY) === 'less'; } catch (e) {}
  if (forced === '0' || forced === '1') less = forced === '0';
  if (less) root.classList.add('calm');

  var WORDS = { es: ['Menos movimiento', 'Más movimiento'], en: ['Less motion', 'More motion'], zh: ['减少动画', '开启动画'] };
  var ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' + (less ? '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>' : '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="currentColor"/>') + '</svg>';
  function word() { var l = (root.lang || 'es').slice(0, 2); return (WORDS[l] || WORDS.es)[less ? 1 : 0]; }
  function change() {
    try { if (less) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'less'); } catch (e) {}
    try { sessionStorage.setItem('tinjo-y', String(Math.round(window.scrollY))); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.delete('motion'); u.searchParams.set('intro', '0'); /* the same page, at the same height, without the opening */
    location.replace(u.href.split('#')[0] + (u.hash || ''));
    if (u.href === location.href) location.reload();
  }
  window.addEventListener('load', function () {
    var y = null;
    try { y = sessionStorage.getItem('tinjo-y'); sessionStorage.removeItem('tinjo-y'); } catch (e) {}
    if (y !== null) setTimeout(function () { window.scrollTo({ top: +y, behavior: 'instant' }); }, 60);
  });
  function button(cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'motion-btn ' + cls; b.innerHTML = ICON + '<span></span>';
    b.addEventListener('click', change);
    return b;
  }
  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.getElementById('nav'), foot = document.querySelector('.footer-last, .footer-slim, .foot-links'), all = [];
    if (nav) { all.push(button('is-head')); nav.parentNode.insertBefore(all[0], nav.nextSibling); all.push(button('is-nav')); nav.appendChild(all[1]); }
    if (foot) { var f = button('is-foot'); foot.insertBefore(f, foot.classList.contains('footer-last') ? foot.lastElementChild : null); all.push(f); }
    function say() { all.forEach(function (b) { b.lastChild.textContent = word(); b.title = word(); }); }
    say();
    new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ['lang'] });
  });
})();
