/* Tin Jo — the drawings of the printed menus: the front of the house on Calle 11 (pink roof, blue eave, yellow wall,
   the mural's waves, lotus, bamboo and its long noodle).
   Flat colours and plain shapes only, so carta-pdf.js writes them as lines that stay sharp at any size.
   Every function returns the inside of an SVG; svg() closes it. */
window.TINJO_ART = (function () {
  'use strict';
  function r(v) { return Math.round(v * 10) / 10; }
  function svg(w, h, body, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + body + '</svg>'; }
  function at(x, y, s, body, turn) { return '<g transform="translate(' + r(x) + ' ' + r(y) + ')' + (turn ? ' rotate(' + turn + ')' : '') + ' scale(' + (s || 1) + ')">' + body + '</g>'; }
  function p(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
  function line(d, stroke, w) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dice(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- the house ---------- */
  function roof(w, h, tone) { /* corrugated sheet, its ribs opening a little towards the street */
    var t = tone || ['#C8405F', '#B73453', '#D65874'], b = '<rect width="' + w + '" height="' + h + '" fill="' + t[0] + '"/>', i, x, y, k = 13;
    for (x = k / 2 - 6 * k, i = 0; x < w + 6 * k; x += k, i++) b += '<line x1="' + r(w / 2 + (x - w / 2) * .93) + '" y1="0" x2="' + r(x) + '" y2="' + h + '" stroke="' + (i % 2 ? t[2] : t[1]) + '" stroke-width="' + (i % 2 ? 1.6 : 2.4) + '"/>';
    [.36, .74].forEach(function (f, j) { y = h * f; b += line('M0 ' + r(y + (j ? 5 : 0)) + 'H' + r(w * (j ? .42 : .61)) + 'M' + r(w * (j ? .42 : .61)) + ' ' + r(y + (j ? 0 : 4)) + 'H' + w, t[1], 1.4); });
    return b;
  }
  function eave(w, h, night) { /* the blue board under the roof, its bracket shadows and a string of small lights */
    var c = night ? ['#2C7FB0', '#5FB0D8', '#1C5C86'] : ['#45AEE0', '#8BD3F0', '#2A87B8'], b = '<rect width="' + w + '" height="' + h + '" fill="' + c[0] + '"/><rect width="' + w + '" height="' + r(h * .2) + '" fill="' + c[1] + '"/><rect y="' + r(h * .8) + '" width="' + w + '" height="' + r(h * .2) + '" fill="' + c[2] + '"/>';
    return b;
  }
  function lights(w, y, n, warm) {
    var b = '', s = w / n, i, j;
    for (i = 0; i < n; i++) {
      b += line('M' + r(i * s) + ' ' + y + 'Q' + r((i + .5) * s) + ' ' + (y + 22) + ' ' + r((i + 1) * s) + ' ' + y, warm ? '#0E2A4A' : '#8A5A14', 1);
      for (j = 1; j < 6; j++) { var t = j / 6, cy = y + 44 * t * (1 - t); b += '<circle cx="' + r((i + t) * s) + '" cy="' + r(cy + 3) + '" r="2.7" fill="' + (warm ? '#FFE08A' : '#FFFBE6') + '"/>'; }
    }
    return b;
  }
  function lantern() { /* 60 wide, 104 high, hung from 0,0 */
    return line('M0 0V14', '#5B2F17', 2) + '<rect x="-12" y="13" width="24" height="7" rx="2" fill="#E9B949"/><ellipse cx="0" cy="46" rx="30" ry="27" fill="#D8303A"/>' +
      '<ellipse cx="0" cy="46" rx="18" ry="27" fill="#E5474D"/><ellipse cx="0" cy="46" rx="6" ry="27" fill="#F0696A"/><rect x="-12" y="71" width="24" height="7" rx="2" fill="#E9B949"/>' + line('M0 78V88M-5 88V102M0 88V106M5 88V102', '#E9B949', 2.4);
  }

  /* ---------- the mural ---------- */
  function petal(l, w) { return 'M0 0C' + -w + ' ' + r(-l * .22) + ' ' + r(-w * .9) + ' ' + r(-l * .7) + ' 0 ' + -l + 'C' + r(w * .9) + ' ' + r(-l * .7) + ' ' + w + ' ' + r(-l * .22) + ' 0 0Z'; }
  function lotus(tint) { /* 100 wide, 62 high, resting on 0,0 */
    var c = tint || ['#F7B7CB', '#F088A9', '#E05A86', '#FBD9E3'], b = '';
    [[-74, 46, 9, 0], [74, 46, 9, 0], [-52, 54, 11, 0], [52, 54, 11, 0]].forEach(function (q) { b += '<path transform="rotate(' + q[0] + ')" d="' + petal(q[1], q[2]) + '" fill="' + c[q[3]] + '"/>'; });
    [[-30, 60, 13], [30, 60, 13]].forEach(function (q) { b += '<path transform="rotate(' + q[0] + ')" d="' + petal(q[1], q[2]) + '" fill="' + c[1] + '"/>'; });
    b += p(petal(62, 14), c[3]) + '<path transform="rotate(-15)" d="' + petal(46, 9) + '" fill="' + c[2] + '"/><path transform="rotate(15)" d="' + petal(46, 9) + '" fill="' + c[2] + '"/>' + p(petal(38, 8), c[1]);
    return b + p('M-20 0Q0 9 20 0Q0 -7 -20 0Z', '#3F9B57');
  }
  function pad(c) { return p('M-34 0C-34 -9 -16 -13 3 -12L8 -3L19 -10C29 -8 34 -5 34 0C34 9 16 13 0 13S-34 9 -34 0Z', c || '#3F9B57') + line('M0 0L-24 -4M0 0L-20 6M0 0L4 11M0 0L22 6M0 0L26 -3', '#2F7F45', 1.4); }
  function leaf(l, w, c) { return p('M0 0C' + r(l * .3) + ' ' + -w + ' ' + r(l * .72) + ' ' + r(-w * .8) + ' ' + l + ' 0C' + r(l * .7) + ' ' + r(w * .5) + ' ' + r(l * .3) + ' ' + r(w * .6) + ' 0 0Z', c); }
  function bamboo(h, seed, tones) { /* a cane that grows up from 0,0 */
    var t = tones || ['#4FA84A', '#79C25B', '#2F7F3C'], d = dice(seed || 7), b = '', y = 0, k = 0, s, side;
    while (h - y > 6) { /* no joint shorter than that */
      s = Math.min(h - y, 58 + d() * 16); b += '<rect x="-6" y="' + r(-y - s + 1.5) + '" width="12" height="' + r(s - 1.5) + '" rx="3" fill="' + t[0] + '"/><rect x="-4" y="' + r(-y - s + 4) + '" width="3" height="' + r(Math.max(0, s - 7)) + '" rx="1.5" fill="' + t[1] + '"/>';
      y += s; k++; side = k % 2 ? 1 : -1;
      if (y < h - 4 && k > 1) b += line('M' + side * 5 + ' ' + r(-y) + 'q' + side * 14 + ' -12 ' + side * 26 + ' -13', t[2], 2.2) + [[-26, 34], [6, 38], [34, 30]].map(function (q, j) { return '<g transform="translate(' + side * 30 + ' ' + r(-y - 13) + ') scale(' + side + ' 1) rotate(' + r(q[0] + d() * 14) + ')">' + leaf(q[1] + d() * 8, 7, t[j % 2 ? 1 : 2]) + '</g>'; }).join('');
    }
    return b;
  }
  function swell(w, y, amp, step, from) { /* the top edge of a wave, from left to right */
    var d = 'M0 ' + r(y + (from ? amp : -amp)), x = 0, up = from;
    while (x < w) { var a = y + (up ? amp : -amp), b = y + (up ? -amp : amp); d += 'C' + r(x + step * .5) + ' ' + r(a) + ' ' + r(x + step * .5) + ' ' + r(b) + ' ' + r(x + step) + ' ' + r(b); x += step; up = !up; }
    return { d: d, x: x };
  }
  function wave(w, h, y, amp, step, from, fill) { var s = swell(w, y, amp, step, from); return p(s.d + 'V' + h + 'H0Z', fill); }
  function noodle(w, y, seed, c) { /* the long noodle that runs through the whole mural */
    var d = dice(seed || 3), x = -10, s = 'M-10 ' + y, n = 0;
    while (x < w) { var l = 70 + d() * 60, a = 10 + d() * 12, up = n++ % 2 ? 1 : -1; if (n % 4 === 3) { s += 'c' + r(l * .5) + ' ' + r(up * a * 2) + ' ' + r(l * .72) + ' ' + r(-up * a * 2.4) + ' ' + r(l * .3) + ' ' + r(-up * a * 1.4) + 's' + r(l * .1) + ' ' + r(up * a * 2) + ' ' + r(l * .7) + ' ' + r(up * a * 1.4); } else s += 'q' + r(l / 2) + ' ' + r(up * a * 1.7) + ' ' + r(l) + ' 0'; x += l; }
    return line(s, c || '#FFF1C4', 2.6);
  }
  function mural(w, h, o) { /* the foot of the wall: h = how high it grows; the last 58 px stay plain for the words */
    o = o || {}; var d = dice(o.seed || 5), n = o.night, c = n ? ['#1F8E9C', '#12658C', '#0C3F6B'] : ['#27B0AE', '#1684AE', '#0E5488'], b = '', top = 26, tall = h > 150, i, k;
    if (tall && !o.bare) [[.045, .9], [.1, .62], [.955, .84], [.9, .55]].forEach(function (q, j) { b += at(w * q[0], h - 20, 1, bamboo((h - 34) * q[1], 11 + j * 7 + (o.seed || 0))); });
    b += wave(w, h, top + (tall ? h - 176 : 0), 11, w / 7, true, c[0]);
    if (tall) b += noodle(w, h - 128, 3 + (o.seed || 0));
    b += wave(w, h, h - 70, 9, w / 5, false, c[1]) + (tall ? '' : noodle(w, h - 67, 3 + (o.seed || 0))) + wave(w, h, h - 53, 5, w / 6, true, c[2]);
    k = tall ? 5 : 3;
    for (i = 0; i < k; i++) { var x = w * (tall ? .22 + i * .14 : [.09, .52, .9][i]) + d() * 26, y = tall ? h - 82 + (i % 2) * 20 : h - 59; b += i % 2 && tall ? at(x, y, .95, pad()) : at(x, y, tall ? .86 : .52, lotus(i % 4 === 2 ? ['#FFD9A8', '#FFB65C', '#F08A3C', '#FFEBCB'] : null)); }
    return b;
  }
  function cloud(c) { return p('M-66 12C-84 12 -84 -10 -64 -12C-62 -32 -34 -36 -26 -20C-18 -42 18 -40 20 -18C34 -30 58 -22 54 -6C76 -8 80 12 62 12Z', c || '#FFFFFF'); }
  function sun(R, c) { var b = '', i; for (i = 0; i < 24; i++) b += '<path transform="rotate(' + i * 15 + ')" d="M-' + r(R * .07) + ' -' + r(R * 1.12) + 'L0 -' + r(R * (i % 2 ? 1.34 : 1.52)) + 'L' + r(R * .07) + ' -' + r(R * 1.12) + 'Z" fill="' + (c || ['#FFD04A'])[0] + '"/>'; return b + '<circle r="' + R + '" fill="' + (c || [0, '#FFD04A'])[1] + '"/>'; }
  function door(w, h) { /* carved wood, two leaves */
    var b = '<rect width="' + w + '" height="' + h + '" fill="#4A2614"/><rect x="9" y="9" width="' + (w - 18) + '" height="' + (h - 9) + '" fill="#C4762D"/>', k, x, lw = (w - 18) / 2;
    for (k = 0; k < 2; k++) { x = 9 + k * lw; b += '<rect x="' + r(x + 8) + '" y="22" width="' + r(lw - 16) + '" height="' + r(h * .36) + '" rx="' + r((lw - 16) / 2.6) + '" fill="#A85F1F"/><rect x="' + r(x + 14) + '" y="30" width="' + r(lw - 28) + '" height="' + r(h * .36 - 16) + '" rx="' + r((lw - 28) / 2.6) + '" fill="#DB9145"/><rect x="' + r(x + 8) + '" y="' + r(h * .52) + '" width="' + r(lw - 16) + '" height="' + r(h * .4) + '" rx="4" fill="#A85F1F"/><rect x="' + r(x + 14) + '" y="' + r(h * .52 + 7) + '" width="' + r(lw - 28) + '" height="' + r(h * .4 - 14) + '" rx="3" fill="#DB9145"/>'; }
    return b + '<rect x="' + r(w / 2 - 1.2) + '" y="9" width="2.4" height="' + (h - 9) + '" fill="#7A421A"/><circle cx="' + r(w / 2 - 9) + '" cy="' + r(h * .485) + '" r="4" fill="#F3C95B"/><circle cx="' + r(w / 2 + 9) + '" cy="' + r(h * .485) + '" r="4" fill="#F3C95B"/>';
  }
  function tiger(k) { /* the tiger mask of the mural, 380 across, centred on 0,0. k: colours, or 'line' to colour in */
    var L = k === 'line', c = L ? {} : k || { rim: '#F5B729', ring: '#1F8A8A', ear: '#EE8B2B', in: '#F9CFA4', face: '#F59A33', mark: '#3B1D0C', nose: '#F2839F', snout: '#FFF3DC', eye: '#FFFFFF' }, o = L ? ' stroke="#1D1D1D" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"' : '', f = function (x) { return ' fill="' + (L ? '#FFFFFF' : x) + '"' + o; };
    var both = function (d2, x) { return '<path d="' + d2 + '"' + f(x) + '/><path transform="scale(-1 1)" d="' + d2 + '"' + f(x) + '/>'; };
    return '<circle r="190"' + f(c.rim) + '/><circle r="160"' + f(c.ring) + '/><circle cx="-90" cy="-88" r="46"' + f(c.ear) + '/><circle cx="90" cy="-88" r="46"' + f(c.ear) + '/><circle cx="-90" cy="-88" r="22"' + f(c['in']) + '/><circle cx="90" cy="-88" r="22"' + f(c['in']) + '/><ellipse cy="16" rx="130" ry="120"' + f(c.face) + '/>' +
      '<path d="M-10 -98H10L3 -48H-3Z"' + f(c.mark) + '/>' + both('M-42 -88L-24 -92L-22 -50L-30 -48Z', c.mark) + both('M-126 0L-80 8L-124 22Z', c.mark) + both('M-120 44H-76L-112 66Z', c.mark) + '<ellipse cy="68" rx="64" ry="46"' + f(c.snout) + '/><ellipse cx="-48" cy="-8" rx="17" ry="20"' + f(c.eye) + '/><ellipse cx="48" cy="-8" rx="17" ry="20"' + f(c.eye) + '/><circle cx="-46" cy="-5" r="8.5" fill="#1D1D1D"/><circle cx="46" cy="-5" r="8.5" fill="#1D1D1D"/>' + (L ? '' : '<circle cx="-43" cy="-8" r="2.8" fill="#FFFFFF"/><circle cx="49" cy="-8" r="2.8" fill="#FFFFFF"/>') +
      '<path d="M-22 38H22Q26 38 23 43L4 65Q0 69 -4 65L-23 43Q-26 38 -22 38Z"' + f(c.nose) + '/>' + line('M0 68V77M0 77Q-15 95 -32 83M0 77Q15 95 32 83', '#1D1D1D', 5) + [[-40, 62], [-51, 76], [40, 62], [51, 76]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.5" fill="#1D1D1D"/>'; }).join('');
  }
  function flag(o) { return window.TINJO_FLAGS && window.TINJO_FLAGS[o] ? svg(30, 20, window.TINJO_FLAGS[o], 'flag') : ''; }

  return { svg: svg, at: at, p: p, line: line, roof: roof, eave: eave, lights: lights, lantern: lantern, lotus: lotus, pad: pad, bamboo: bamboo, wave: wave, noodle: noodle, mural: mural, cloud: cloud, sun: sun, door: door, tiger: tiger, flag: flag };
})();
