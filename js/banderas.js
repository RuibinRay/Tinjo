/* Tin Jo — the flags of the countries on the menu, 30 × 20 each: menu.html and the printed menu use them. */
window.TINJO_FLAGS = (function () {
  'use strict';
  function star(cx, cy, r, fill, turn) {
    var pts = [], i, a, rr;
    for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2 + (turn || 0); rr = i % 2 ? r * .4 : r; pts.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }
  function bars(rows) { /* horizontal stripes: [[colour, height], …] on a 30 × 20 flag */
    var y = 0;
    return rows.map(function (r) { var h = '<rect y="' + y + '" width="30" height="' + r[1] + '" fill="' + r[0] + '"/>'; y += r[1]; return h; }).join('');
  }
  function trigram(x, y, deg) {
    return '<g transform="rotate(' + deg + ' ' + x + ' ' + y + ')" fill="#1A1A1A"><rect x="' + (x - 2.4) + '" y="' + (y - 1.9) + '" width="4.8" height="1"/><rect x="' + (x - 2.4) + '" y="' + (y - .5) + '" width="4.8" height="1"/><rect x="' + (x - 2.4) + '" y="' + (y + .9) + '" width="4.8" height="1"/></g>';
  }
  return {
    jp: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>',
    cn: '<rect width="30" height="20" fill="#DE2910"/>' + star(6, 6, 3.6, '#FFDE00') + star(11.5, 2.4, 1.2, '#FFDE00', .4) + star(13.6, 4.8, 1.2, '#FFDE00', .9) + star(13.6, 8, 1.2, '#FFDE00', .2) + star(11.5, 10.4, 1.2, '#FFDE00', .6),
    th: bars([['#A51931', 3.33], ['#F4F5F8', 3.33], ['#2D2A4A', 6.68], ['#F4F5F8', 3.33], ['#A51931', 3.33]]),
    'in': bars([['#FF9933', 6.67], ['#fff', 6.66], ['#138808', 6.67]]) + '<circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" stroke-width=".9"/><circle cx="15" cy="10" r=".7" fill="#000080"/>',
    kr: '<rect width="30" height="20" fill="#fff"/><g transform="rotate(33.7 15 10)"><path d="M10 10a5 5 0 0 1 10 0z" fill="#CD2E3A"/><path d="M10 10a5 5 0 0 0 10 0z" fill="#0047A0"/><circle cx="12.5" cy="10" r="2.5" fill="#CD2E3A"/><circle cx="17.5" cy="10" r="2.5" fill="#0047A0"/></g>' + trigram(6.2, 4.2, -56.3) + trigram(23.8, 4.2, 56.3) + trigram(6.2, 15.8, 56.3) + trigram(23.8, 15.8, -56.3),
    vn: '<rect width="30" height="20" fill="#DA251D"/>' + star(15, 10.4, 6, '#FFFF00'),
    ph: bars([['#0038A8', 10], ['#CE1126', 10]]) + '<path d="M0 0l17.3 10L0 20z" fill="#fff"/><circle cx="5.8" cy="10" r="2.3" fill="#FCD116"/>',
    id: bars([['#CE1126', 10], ['#fff', 10]]),
    cr: bars([['#002B7F', 3.33], ['#fff', 3.33], ['#CE1126', 6.68], ['#fff', 3.33], ['#002B7F', 3.33]])
  };
})();
