/* Tin Jo — turns the sheets of carta-impresa.html into a real PDF file, in the browser.
   It reads where every letter, box and photograph landed on the page and writes the same thing in PDF:
   the text stays text (sharp, searchable), the photographs are cut to size, and no print dialog is needed.
   window.TINJO_PDF.make(sheets, { fonts, dpi, title, lang, onStep }) -> Promise<Blob> */
(function () {
  'use strict';

  var PT = 0.75; // one CSS pixel in points
  var enc = new TextEncoder();
  function n(x) { return String(Math.round(x * 1000) / 1000); }
  function hex4(g) { return ('000' + g.toString(16)).slice(-4); }
  function u16(s) { var h = 'FEFF', i; for (i = 0; i < s.length; i++) h += hex4(s.charCodeAt(i)); return '<' + h + '>'; }
  function deflate(bytes) {
    if (!('CompressionStream' in window)) return Promise.resolve(null);
    return new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  /* ---------- the file ---------- */
  function File() { this.objs = []; }
  File.prototype.slot = function () { this.objs.push(null); return this.objs.length; };
  File.prototype.set = function (id, dict, stream) { this.objs[id - 1] = { d: dict, s: stream || null }; return id; };
  File.prototype.add = function (dict, stream) { return this.set(this.slot(), dict, stream); };
  File.prototype.pack = function (dict, bytes) { /* a stream, compressed when the browser can */
    var self = this, id = this.slot();
    return deflate(bytes).then(function (z) { return self.set(id, dict + (z ? '/Filter/FlateDecode' : ''), z || bytes); });
  };
  File.prototype.blob = function (root, info) {
    var parts = [], at = 0, xref = [], put = function (x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); at += b.length; };
    put('%PDF-1.6\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    this.objs.forEach(function (o, i) {
      xref.push(at);
      put((i + 1) + ' 0 obj\n');
      if (o.s) { put('<<' + o.d + '/Length ' + o.s.length + '>>\nstream\n'); put(o.s); put('\nendstream'); } else put(o.d);
      put('\nendobj\n');
    });
    var start = at;
    put('xref\n0 ' + (xref.length + 1) + '\n0000000000 65535 f \n' + xref.map(function (x) { return ('000000000' + x).slice(-10) + ' 00000 n \n'; }).join(''));
    put('trailer\n<</Size ' + (xref.length + 1) + '/Root ' + root + ' 0 R/Info ' + info + ' 0 R>>\nstartxref\n' + start + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  };

  /* ---------- a TrueType font: read it, and write back only the letters used ---------- */
  function Font(buf, name, flags) {
    var v = this.v = new DataView(buf), t = this.t = {}, i, k;
    this.b = new Uint8Array(buf); this.name = name; this.flags = flags; this.used = {}; this.count = 0;
    for (i = 0; i < v.getUint16(4); i++) {
      k = 12 + i * 16;
      t[String.fromCharCode(v.getUint8(k), v.getUint8(k + 1), v.getUint8(k + 2), v.getUint8(k + 3))] = { o: v.getUint32(k + 8), l: v.getUint32(k + 12) };
    }
    if (!t.glyf || !t.cmap) throw new Error('font');
    this.upm = v.getUint16(t.head.o + 18); this.long = v.getInt16(t.head.o + 50);
    this.box = [36, 38, 40, 42].map(function (o) { return v.getInt16(t.head.o + o); });
    this.asc = v.getInt16(t.hhea.o + 4); this.desc = v.getInt16(t.hhea.o + 6);
    this.nh = v.getUint16(t.hhea.o + 34); this.ng = v.getUint16(t.maxp.o + 4);
    var best = null, rank = -1;
    for (i = 0; i < v.getUint16(t.cmap.o + 2); i++) {
      var o = t.cmap.o + v.getUint32(t.cmap.o + 4 + i * 8 + 4), f = v.getUint16(o), r = f === 12 ? 2 : f === 4 ? 1 : -1;
      if (r > rank) { rank = r; best = o; }
    }
    this.cm = best; this.cf = rank === 2 ? 12 : 4; this.memo = {};
  }
  Font.prototype.gid = function (cp) {
    if (cp in this.memo) return this.memo[cp];
    var v = this.v, o = this.cm, g = 0, lo = 0, hi, m;
    if (this.cf === 12) {
      hi = v.getUint32(o + 12) - 1;
      while (lo <= hi) {
        m = (lo + hi) >> 1; var p = o + 16 + m * 12;
        if (cp < v.getUint32(p)) hi = m - 1; else if (cp > v.getUint32(p + 4)) lo = m + 1; else { g = v.getUint32(p + 8) + cp - v.getUint32(p); break; }
      }
    } else if (cp < 65536) {
      var sc = v.getUint16(o + 6), e = o + 14, s = e + sc + 2, d = s + sc, ro = d + sc, i;
      for (i = 0; i < sc; i += 2) if (cp <= v.getUint16(e + i)) {
        if (cp >= v.getUint16(s + i)) {
          var off = v.getUint16(ro + i);
          g = off ? v.getUint16(ro + i + off + (cp - v.getUint16(s + i)) * 2) : cp;
          if (g || !off) g = (g + v.getInt16(d + i)) & 65535;
        }
        break;
      }
    }
    return (this.memo[cp] = g);
  };
  Font.prototype.adv = function (g) { return this.v.getUint16(this.t.hmtx.o + Math.min(g, this.nh - 1) * 4) / this.upm; };
  Font.prototype.span = function (g) {
    var o = this.t.loca.o, v = this.v, a = this.long ? v.getUint32(o + g * 4) : v.getUint16(o + g * 2) * 2, b = this.long ? v.getUint32(o + g * 4 + 4) : v.getUint16(o + g * 2 + 2) * 2;
    return [this.t.glyf.o + a, b - a];
  };
  Font.prototype.take = function (cp) { var g = this.gid(cp); if (g && !(g in this.used)) { this.used[g] = cp; this.count++; } return g; };
  Font.prototype.subset = function () { /* same glyph numbers, but the shapes of unused letters are left out */
    var self = this, v = this.v, keep = { 0: 1 }, todo = [0].concat(Object.keys(this.used).map(Number));
    while (todo.length) {
      var g = todo.pop(), s = this.span(g); keep[g] = 1;
      if (s[1] && v.getInt16(s[0]) < 0) { /* made of other glyphs */
        var p = s[0] + 10, fl, c;
        do {
          fl = v.getUint16(p); c = v.getUint16(p + 2); p += 4 + (fl & 1 ? 4 : 2) + (fl & 8 ? 2 : fl & 64 ? 4 : fl & 128 ? 8 : 0);
          if (!keep[c]) { keep[c] = 1; todo.push(c); }
        } while (fl & 32);
      }
    }
    var ids = Object.keys(keep).map(Number).sort(function (a, b) { return a - b; }), size = 0;
    ids.forEach(function (g) { size += (self.span(g)[1] + 3) & ~3; });
    var glyf = new Uint8Array(size), loca = new DataView(new ArrayBuffer((this.ng + 1) * 4)), at = 0, k = 0, g2;
    for (g2 = 0; g2 < this.ng; g2++) {
      loca.setUint32(g2 * 4, at);
      if (ids[k] === g2) { var sp = this.span(g2); glyf.set(this.b.subarray(sp[0], sp[0] + sp[1]), at); at += (sp[1] + 3) & ~3; k++; }
    }
    loca.setUint32(this.ng * 4, at);
    var out = {}; ['cvt ', 'fpgm', 'head', 'hhea', 'hmtx', 'maxp', 'prep'].forEach(function (x) { if (self.t[x]) out[x] = self.b.slice(self.t[x].o, self.t[x].o + self.t[x].l); });
    out.glyf = glyf; out.loca = new Uint8Array(loca.buffer);
    var hd = new DataView(out.head.buffer); hd.setUint32(8, 0); hd.setInt16(50, 1);
    var names = Object.keys(out).sort(), total = 12 + names.length * 16, pos = total;
    names.forEach(function (x) { total += (out[x].length + 3) & ~3; });
    var file = new Uint8Array(total), w = new DataView(file.buffer), pw = Math.floor(Math.log(names.length) / Math.LN2);
    w.setUint32(0, 65536); w.setUint16(4, names.length); w.setUint16(6, 16 << pw); w.setUint16(8, pw); w.setUint16(10, names.length * 16 - (16 << pw));
    names.forEach(function (x, i) {
      var r = 12 + i * 16, sum = 0, j;
      for (j = 0; j < 4; j++) file[r + j] = x.charCodeAt(j);
      file.set(out[x], pos);
      for (j = pos; j < pos + out[x].length; j += 4) sum = (sum + w.getUint32(j)) >>> 0;
      w.setUint32(r + 4, sum); w.setUint32(r + 8, pos); w.setUint32(r + 12, out[x].length);
      pos += (out[x].length + 3) & ~3;
    });
    return file;
  };
  Font.prototype.write = function (pdf, id) {
    var self = this, k = 1000 / this.upm, gs = Object.keys(this.used).map(Number).sort(function (a, b) { return a - b; });
    var name = 'TINJO' + String.fromCharCode(65 + id % 26) + '+' + this.name, data = this.subset(), chunks = [], i;
    for (i = 0; i < gs.length; i += 100) {
      var part = gs.slice(i, i + 100);
      chunks.push(part.length + ' beginbfchar\n' + part.map(function (g) {
        var s = String.fromCodePoint(self.used[g]), h = '', j; for (j = 0; j < s.length; j++) h += hex4(s.charCodeAt(j));
        return '<' + hex4(g) + '> <' + h + '>';
      }).join('\n') + '\nendbfchar');
    }
    var cmap = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n' + chunks.join('\n') + '\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    return Promise.all([pdf.pack('/Length1 ' + data.length, data), pdf.pack('', enc.encode(cmap))]).then(function (r) {
      var fd = pdf.add('<</Type/FontDescriptor/FontName/' + name + '/Flags ' + self.flags + '/FontBBox[' + self.box.map(function (x) { return Math.round(x * k); }).join(' ') + ']/ItalicAngle 0/Ascent ' + Math.round(self.asc * k) + '/Descent ' + Math.round(self.desc * k) + '/CapHeight 700/StemV 90/FontFile2 ' + r[0] + ' 0 R>>');
      var cid = pdf.add('<</Type/Font/Subtype/CIDFontType2/BaseFont/' + name + '/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ' + fd + ' 0 R/DW 1000/CIDToGIDMap/Identity/W[' + gs.map(function (g) { return g + '[' + Math.round(self.adv(g) * 1000) + ']'; }).join('') + ']>>');
      pdf.set(id, '<</Type/Font/Subtype/Type0/BaseFont/' + name + '/Encoding/Identity-H/DescendantFonts[' + cid + ' 0 R]/ToUnicode ' + r[1] + ' 0 R>>');
    });
  };

  function grab(url, as, left) { /* a weak connection drops a file now and then: each one gets three tries */
    left = left == null ? 2 : left;
    return fetch(url).then(function (r) { if (r.ok) return r[as](); var e = new Error(r.status + ' ' + url); e.gone = r.status >= 400 && r.status < 500; throw e; }).catch(function (e) {
      if (!left || e.gone) throw e;
      return new Promise(function (ok) { setTimeout(ok, left > 1 ? 350 : 1200); }).then(function () { return grab(url, as, left - 1); });
    });
  }

  var kept = {}; // fonts already fetched in this visit
  function loadFont(f) {
    if (!kept[f.url]) kept[f.url] = grab(f.url, 'arrayBuffer').catch(function (e) { delete kept[f.url]; throw e; });
    return kept[f.url].then(function (b) { return new Font(b, f.name, f.flags || 32); });
  }

  /* ---------- pictures ---------- */
  function picture(src) {
    return grab(src, 'blob').then(function (b) {
      var url = URL.createObjectURL(b), im = new Image();
      return new Promise(function (ok, no) {
        im.onload = function () { ok({ im: im, end: function () { URL.revokeObjectURL(url); } }); };
        im.onerror = function () { URL.revokeObjectURL(url); no(new Error('img')); };
        im.src = url;
      });
    });
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function free(c) { c.width = c.height = 1; }
  function seeThrough(pdf, c) { /* a drawing with transparent parts */
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, rgb = new Uint8Array(w * h * 3), a = new Uint8Array(w * h), i, j;
    for (i = j = 0; i < d.length; i += 4) { a[i >> 2] = d[i + 3]; rgb[j++] = d[i]; rgb[j++] = d[i + 1]; rgb[j++] = d[i + 2]; }
    free(c);
    var head = '/Type/XObject/Subtype/Image/Width ' + w + '/Height ' + h + '/BitsPerComponent 8';
    return pdf.pack(head + '/ColorSpace/DeviceGray', a).then(function (m) { return pdf.pack(head + '/ColorSpace/DeviceRGB/SMask ' + m + ' 0 R', rgb); });
  }
  function jpegSize(b) { /* read from the header of the file */
    for (var i = 2; i < b.length;) {
      if (b[i] !== 255) { i++; continue; }
      var m = b[i + 1]; if (m > 191 && m < 208 && m !== 196 && m !== 200 && m !== 204) return [b[i + 7] << 8 | b[i + 8], b[i + 5] << 8 | b[i + 6], b[i + 9]];
      i += 2 + (b[i + 2] << 8 | b[i + 3]);
    }
    throw new Error('jpeg');
  }
  function color(s) { var m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; var p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); return p.length > 3 && p[3] === 0 ? null : p; }
  function rgb(p) { return n(p[0] / 255) + ' ' + n(p[1] / 255) + ' ' + n(p[2] / 255); }
  function pos(part, room) { return /%$/.test(part) ? room * parseFloat(part) / 100 : parseFloat(part) || 0; }

  function path(x, y, w, h, cs) { /* a box with its rounded corners, as the page draws it */
    var K = .5523, r = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(function (k) {
      var p = cs['border' + k + 'Radius'].split(' '); if (p.length < 2) p[1] = p[0];
      return [pos(p[0], w), pos(p[1], h)];
    }), f = Math.min(1, w / (r[0][0] + r[1][0] || 1), w / (r[3][0] + r[2][0] || 1), h / (r[0][1] + r[3][1] || 1), h / (r[1][1] + r[2][1] || 1));
    r = r.map(function (q) { return [q[0] * f, q[1] * f]; });
    if (!r.some(function (q) { return q[0] > .1 && q[1] > .1; })) return n(x) + ' ' + n(y) + ' ' + n(w) + ' ' + n(h) + ' re ';
    var a = r[0], b = r[1], c = r[2], d = r[3], X = x + w, Y = y + h, P = function () { return Array.prototype.map.call(arguments, n).join(' ') + ' '; };
    return P(x + a[0], y) + 'm ' + P(X - b[0], y) + 'l ' + P(X - b[0] * (1 - K), y, X, y + b[1] * (1 - K), X, y + b[1]) + 'c ' +
      P(X, Y - c[1]) + 'l ' + P(X, Y - c[1] * (1 - K), X - c[0] * (1 - K), Y, X - c[0], Y) + 'c ' +
      P(x + d[0], Y) + 'l ' + P(x + d[0] * (1 - K), Y, x, Y - d[1] * (1 - K), x, Y - d[1]) + 'c ' +
      P(x, y + a[1]) + 'l ' + P(x, y + a[1] * (1 - K), x + a[0] * (1 - K), y, x + a[0], y) + 'c h ';
  }

  /* ---------- drawings: their lines and curves are written as they are, so they print sharp at any size ---------- */
  function curves(d) { /* an SVG path with only moves, lines and cubic curves left, in PDF words */
    var i = 0, out = [], x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, cmd = '', was = '';
    function skip() { while (i < d.length && /[\s,]/.test(d[i])) i++; }
    function num() { skip(); var m = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(d.slice(i, i + 32)); if (!m) { i = d.length; return 0; } i += m[0].length; return +m[0]; }
    function flag() { skip(); return +d[i++]; } /* the two switches of an arc may come glued to what follows */
    function put() { var a = Array.prototype.slice.call(arguments), op = a.pop(); out.push(a.map(n).join(' ') + ' ' + op); }
    function to(a, b, c, e, u, v) { put(a, b, c, e, u, v, 'c'); x = u; y = v; }
    function quad(a, b, u, v) { to(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, u + (a - u) * 2 / 3, v + (b - v) * 2 / 3, u, v); }
    function arc(rx, ry, turn, big, way, u, v) {
      rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || (x === u && y === v)) { put(u, v, 'l'); x = u; y = v; return; }
      var f = turn * Math.PI / 180, co = Math.cos(f), si = Math.sin(f), dx = (x - u) / 2, dy = (y - v) / 2, a = co * dx + si * dy, b = co * dy - si * dx, l = a * a / rx / rx + b * b / ry / ry;
      if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
      var q = (big === way ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a))), ca = q * rx * b / ry, cb = -q * ry * a / rx;
      var cx = co * ca - si * cb + (x + u) / 2, cy = si * ca + co * cb + (y + v) / 2, t0 = Math.atan2((b - cb) / ry, (a - ca) / rx), t1 = Math.atan2((-b - cb) / ry, (-a - ca) / rx), dt = t1 - t0;
      if (way && dt < 0) dt += 2 * Math.PI; if (!way && dt > 0) dt -= 2 * Math.PI;
      var k = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-6) || 1, s = dt / k, h = 4 / 3 * Math.tan(s / 4), j, at = function (p, q2) { return [cx + co * rx * p - si * ry * q2, cy + si * rx * p + co * ry * q2]; };
      for (j = 0; j < k; j++) { var g = t0 + j * s, e = g + s, A = at(Math.cos(g) - h * Math.sin(g), Math.sin(g) + h * Math.cos(g)), B = at(Math.cos(e) + h * Math.sin(e), Math.sin(e) - h * Math.cos(e)), C = at(Math.cos(e), Math.sin(e)); to(A[0], A[1], B[0], B[1], C[0], C[1]); }
      x = u; y = v;
    }
    while (true) {
      skip(); if (i >= d.length) break;
      if (/[a-z]/i.test(d[i])) cmd = d[i++]; else if (cmd === 'M') cmd = 'L'; else if (cmd === 'm') cmd = 'l';
      var r = cmd > 'Z', C = cmd.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0, a, b, c, e;
      if (C === 'Z') { out.push('h'); x = sx; y = sy; }
      else if (C === 'M') { x = sx = ox + num(); y = sy = oy + num(); put(x, y, 'm'); }
      else if (C === 'L') { x = ox + num(); y = oy + num(); put(x, y, 'l'); }
      else if (C === 'H') { x = ox + num(); put(x, y, 'l'); }
      else if (C === 'V') { y = oy + num(); put(x, y, 'l'); }
      else if (C === 'C') { a = ox + num(); b = oy + num(); px = ox + num(); py = oy + num(); c = ox + num(); e = oy + num(); to(a, b, px, py, c, e); }
      else if (C === 'S') { a = /[CS]/i.test(was) ? 2 * x - px : x; b = /[CS]/i.test(was) ? 2 * y - py : y; px = ox + num(); py = oy + num(); c = ox + num(); e = oy + num(); to(a, b, px, py, c, e); }
      else if (C === 'Q') { px = ox + num(); py = oy + num(); c = ox + num(); e = oy + num(); quad(px, py, c, e); }
      else if (C === 'T') { px = /[QT]/i.test(was) ? 2 * x - px : x; py = /[QT]/i.test(was) ? 2 * y - py : y; c = ox + num(); e = oy + num(); quad(px, py, c, e); }
      else if (C === 'A') { a = num(); b = num(); c = num(); e = flag(); var w = flag(); arc(a, b, c, e, w, ox + num(), oy + num()); }
      else break;
      was = cmd;
    }
    return out.join(' ') + ' ';
  }
  function outline(e, tag) { /* one shape of a drawing as a path */
    var g = function (k) { return parseFloat(e.getAttribute(k)) || 0; }, x, y, w, h, r, q, K = .5523;
    if (tag === 'path') return curves(e.getAttribute('d') || '');
    if (tag === 'line') return [g('x1'), g('y1')].map(n).join(' ') + ' m ' + [g('x2'), g('y2')].map(n).join(' ') + ' l ';
    if (tag === 'polyline' || tag === 'polygon') return curves('M' + e.getAttribute('points') + (tag === 'polygon' ? 'Z' : ''));
    if (tag === 'rect') {
      x = g('x'); y = g('y'); w = g('width'); h = g('height'); r = Math.min(g('rx') || g('ry'), w / 2); q = Math.min(g('ry') || g('rx'), h / 2);
      return curves('M' + (x + r) + ' ' + y + 'H' + (x + w - r) + (r ? 'A' + [r, q, 0, 0, 1, x + w, y + q].join(' ') : '') + 'V' + (y + h - q) + (r ? 'A' + [r, q, 0, 0, 1, x + w - r, y + h].join(' ') : '') + 'H' + (x + r) + (r ? 'A' + [r, q, 0, 0, 1, x, y + h - q].join(' ') : '') + 'V' + (y + q) + (r ? 'A' + [r, q, 0, 0, 1, x + r, y].join(' ') : '') + 'Z');
    }
    x = g('cx'); y = g('cy'); r = tag === 'circle' ? g('r') : g('rx'); q = tag === 'circle' ? r : g('ry');
    var p = function () { return Array.prototype.map.call(arguments, n).join(' ') + ' '; };
    return p(x + r, y) + 'm ' + p(x + r, y + q * K, x + r * K, y + q, x, y + q) + 'c ' + p(x - r * K, y + q, x - r, y + q * K, x - r, y) + 'c ' + p(x - r, y - q * K, x - r * K, y - q, x, y - q) + 'c ' + p(x + r * K, y - q, x + r, y - q * K, x + r, y) + 'c h ';
  }
  var SHAPE = /^(path|circle|ellipse|rect|line|polyline|polygon)$/, QUIET = /^(title|desc|metadata)$/;
  function drawable(e) { /* flat colours and plain shapes only; anything else goes in as a picture */
    return Array.prototype.every.call(e.children, function (c) {
      var tag = c.tagName.toLowerCase(); if (QUIET.test(tag)) return true;
      if (tag !== 'g' && !SHAPE.test(tag)) return false;
      var s = getComputedStyle(c);
      if (/url/.test(s.fill + s.stroke) || (s.clipPath && s.clipPath !== 'none') || (s.filter && s.filter !== 'none') || (s.maskImage && s.maskImage !== 'none')) return false;
      return tag !== 'g' || drawable(c);
    });
  }
  function drawing(e, x, y, w, h, states) {
    var out = ['q ' + n(x) + ' ' + n(y) + ' ' + n(w) + ' ' + n(h) + ' re W n\n'];
    (function go(node, seen) {
      Array.prototype.forEach.call(node.children, function (c) {
        var tag = c.tagName.toLowerCase(), s = getComputedStyle(c); if (QUIET.test(tag) || s.display === 'none' || s.visibility === 'hidden') return;
        var a = seen * parseFloat(s.opacity); if (tag === 'g') return go(c, a);
        var f = s.fill === 'none' ? null : color(s.fill), l = s.stroke === 'none' ? null : color(s.stroke), wide = parseFloat(s.strokeWidth) || 0, m = c.getCTM();
        if (!wide) l = null; if (!m || (!f && !l) || !a) return;
        var fa = f ? a * parseFloat(s.fillOpacity) * (f.length > 3 ? f[3] : 1) : 1, la = l ? a * parseFloat(s.strokeOpacity) * (l.length > 3 ? l[3] : 1) : 1, key = 'A' + Math.round(fa * 100) + '_' + Math.round(la * 100);
        var dash = s.strokeDasharray && s.strokeDasharray !== 'none' ? '[' + s.strokeDasharray.split(/[ ,]+/).map(parseFloat).map(n).join(' ') + '] ' + n(parseFloat(s.strokeDashoffset) || 0) + ' d ' : '';
        if (key !== 'A100_100') states[key] = '<</ca ' + n(fa) + '/CA ' + n(la) + '>>';
        out.push('q ' + [m.a, m.b, m.c, m.d, m.e + x, m.f + y].map(function (v) { return String(Math.round(v * 1e5) / 1e5); }).join(' ') + ' cm ' + (key !== 'A100_100' ? '/' + key + ' gs ' : '') + (f ? rgb(f) + ' rg ' : '') +
          (l ? rgb(l) + ' RG ' + n(wide) + ' w ' + ({ round: 1, square: 2 }[s.strokeLinecap] || 0) + ' J ' + ({ round: 1, bevel: 2 }[s.strokeLinejoin] || 0) + ' j ' + dash : '') + outline(c, tag) + (f ? (l ? 'B' : 'f') + (s.fillRule === 'evenodd' ? '*' : '') : 'S') + ' Q\n');
      });
    })(e, 1);
    return out.join('') + 'Q\n';
  }

  /* Safari rounds the place of every letter to whole pixels, which prints as uneven words.
     There the first letter of a line gives its place and the text's own measure gives the rest. */
  var rounds = null, pen = null;
  function roundsLetters() {
    if (rounds !== null) return rounds;
    var d = document.createElement('div'), r = document.createRange(), i, q; d.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;font:13.3px sans-serif'; d.textContent = 'averiguar cada letra';
    document.body.appendChild(d); rounds = true;
    for (i = 1; i < d.firstChild.data.length; i++) { r.setStart(d.firstChild, i); r.setEnd(d.firstChild, i + 1); q = r.getBoundingClientRect().left; if (Math.abs(q - Math.round(q)) > .01) rounds = false; }
    d.remove(); return rounds;
  }
  function measure(font, t) { if (!pen) pen = canvas(1, 1).getContext('2d'); if (pen.font !== font) pen.font = font; return pen.measureText(t).width; }

  function breath() { /* lets the page show its progress; unlike a timer it is not slowed down in a tab that is not in view */
    return new Promise(function (ok) { var c = new MessageChannel(); c.port1.onmessage = function () { c.port1.close(); ok(); }; c.port2.postMessage(0); });
  }

  /* ---------- one sheet ---------- */
  function Job(o) { this.o = o; this.pdf = new File(); this.imgs = {}; this.inks = {}; this.names = []; this.asc = {}; this.links = []; this.states = {}; }
  Job.prototype.image = function (key, make) { /* the same picture is stored once */
    var self = this;
    if (!this.imgs[key]) this.imgs[key] = make().then(function (id) { self.names.push('/I' + id + ' ' + id + ' 0 R'); return id; });
    return this.imgs[key];
  };
  Job.prototype.top = function (cs) { /* from the top of the letters' box to the line they stand on */
    var fam = cs.fontFamily.split(',')[0], k = cs.fontWeight + fam;
    if (!this.asc[k]) { var x = canvas(1, 1).getContext('2d'); x.font = cs.fontWeight + ' 200px ' + fam; this.asc[k] = x.measureText('H').fontBoundingBoxAscent / 200; }
    return this.asc[k];
  };
  Job.prototype.sheet = function (el) {
    var self = this, o = this.o, box = el.getBoundingClientRect(), ops = [], later = [], links = [];
    var W = box.width, H = box.height;
    function put(s) { ops.push(s); }
    function hold(promise) { var i = ops.length; ops.push(''); later.push(promise.then(function (s) { ops[i] = s; })); }
    function place(id, x, y, w, h) { return 'q ' + n(w) + ' 0 0 ' + n(-h) + ' ' + n(x) + ' ' + n(y + h) + ' cm /I' + id + ' Do Q\n'; }

    function drawImg(e, x, y, w, h, cs) {
      if (w < 1 || h < 1) return;
      var src = e.currentSrc || e.src, clear = e.hasAttribute('data-clear'), p = cs.objectPosition.split(' '), fit = cs.objectFit;
      var px = Math.round(w / 96 * o.dpi), py = Math.round(h / 96 * o.dpi);
      hold(self.image([src, px, py, cs.objectPosition].join('|'), function () {
        return picture(src).then(function (r) {
          var iw = r.im.naturalWidth, ih = r.im.naturalHeight, k = fit === 'cover' ? Math.max(w / iw, h / ih) : 0;
          var sw = k ? w / k : iw, sh = k ? h / k : ih, sx = k ? pos(p[0], iw - sw) : 0, sy = k ? pos(p[1], ih - sh) : 0, s = Math.min(1, px / sw, py / sh), c = canvas(sw * s, sh * s), g = c.getContext('2d');
          if (!clear) { g.fillStyle = '#2B2018'; g.fillRect(0, 0, c.width, c.height); }
          g.imageSmoothingQuality = 'high'; g.drawImage(r.im, sx, sy, sw, sh, 0, 0, c.width, c.height); r.end();
          if (clear) return seeThrough(self.pdf, c);
          var t = atob(c.toDataURL('image/jpeg', o.quality || .84).split(',')[1]), b = new Uint8Array(t.length), i; /* toBlob waits for an idle moment, which a tab not in view hardly gets */
          for (i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
          var id = self.pdf.add('/Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode', b);
          free(c); return id;
        });
      }).then(function (id) { return place(id, x, y, w, h); }, function () { if (o.onMiss) o.onMiss(src); return ''; }));
    }
    function drawInk(e, x, y, w, h, bg, cs) { /* brushwork: a grey picture (white = ink) through which the colour of the box shows; stored once, whatever its size, colour or page */
      var src = e.getAttribute('data-ink'), a = parseFloat(cs.opacity), key = '';
      if (!bg || !a || w < 1 || h < 1) return;
      if (o.dpi < 180 && !/-m\.jpg$/.test(src)) src = src.replace(/\.jpg$/, '-m.jpg');
      if (a < 1) { key = 'A' + Math.round(a * 100) + '_100'; self.states[key] = '<</ca ' + n(a) + '/CA 1>>'; }
      if (!self.inks[src]) self.inks[src] = grab(src, 'arrayBuffer').then(function (r) {
        var b = new Uint8Array(r), z = jpegSize(b); if (z[2] !== 1) throw new Error('not grey');
        return self.pdf.add('/Type/XObject/Subtype/Image/Width ' + z[0] + '/Height ' + z[1] + '/ColorSpace/DeviceGray/BitsPerComponent 8/Filter/DCTDecode', b);
      });
      hold(self.image('ink ' + src + rgb(bg), function () {
        return self.inks[src].then(function (m) { return self.pdf.add('/Type/XObject/Subtype/Image/Width 1/Height 1/ColorSpace/DeviceRGB/BitsPerComponent 8/SMask ' + m + ' 0 R', new Uint8Array(bg.slice(0, 3))); });
      }).then(function (id) { return key ? 'q /' + key + ' gs ' + place(id, x, y, w, h) + 'Q\n' : place(id, x, y, w, h); }, function () { if (o.onMiss) o.onMiss(src); return ''; }));
    }
    function drawSvg(e, x, y, w, h, cs) {
      if (w < .5 || h < .5) return;
      if (drawable(e)) return put(drawing(e, x, y, w, h, self.states));
      var c = e.cloneNode(true), k = 8; c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w * k); c.setAttribute('height', h * k); c.setAttribute('color', cs.color); c.style.color = cs.color;
      var code = new XMLSerializer().serializeToString(c);
      hold(self.image(code, function () {
        return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code); }).then(function (im) {
          var v = canvas(w * k, h * k); v.getContext('2d').drawImage(im, 0, 0, v.width, v.height); return seeThrough(self.pdf, v);
        });
      }).then(function (id) { return place(id, x, y, w, h); }, function () { return ''; }));
    }
    function drawGlyph(ch, x, base, size, cs, col) { /* a letter none of the fonts has: the browser's own, as a small sharp stamp */
      var css = cs.fontWeight + ' ' + size * 10 + 'px ' + cs.fontFamily;
      hold(self.image('g' + ch + css + col, function () {
        var c = canvas(size * 14, size * 14), g = c.getContext('2d'); g.font = css; g.fillStyle = 'rgb(' + col.slice(0, 3).join(',') + ')'; g.fillText(ch, size * 2, size * 11); return seeThrough(self.pdf, c);
      }).then(function (id) { return place(id, x - size * .2, base - size * 1.1, size * 1.4, size * 1.4); }));
    }
    function drawText(node, cs) {
      var s = node.data; if (!s.trim()) return;
      var col = color(cs.color), size = parseFloat(cs.fontSize), up = cs.textTransform === 'uppercase', r = document.createRange(), i = 0, run = null, first = o.fonts[cs.fontWeight + cs.fontFamily.split(',')[0].replace(/["']/g, '')], heavy = +cs.fontWeight >= 600;
      var asc = self.top(cs) * size, crc = node.parentNode.className === 'crc';
      var exact = roundsLetters(), face = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, gap = parseFloat(cs.letterSpacing) || 0, line = null;
      var edge = parseFloat(cs.webkitTextStrokeWidth) || 0, rim = edge ? color(cs.webkitTextStrokeColor) : null, under = '', over = ''; /* outlined letters: the edge goes first and the letters on top (paint-order: stroke fill) */
      if (crc) put('/Span <</ActualText <FEFF20A1>>> BDC\n');
      function end() {
        if (!run) return;
        var fat = run.f.fake && heavy ? size * (+cs.fontWeight >= 800 ? .045 : .02) : 0, ink = 'BT /F' + run.f.id + ' ' + n(size) + ' Tf ', words = '1 0 0 -1 ' + n(run.x) + ' ' + n(run.y) + ' Tm [' + run.a.join('') + '] TJ ET\n';
        if (rim) under += ink + rgb(rim) + ' RG ' + n(edge + fat) + ' w 1 j 1 Tr ' + words;
        over += ink + rgb(col) + ' rg ' + (fat ? rgb(col) + ' RG ' + n(fat) + ' w 1 j 2 Tr ' : '0 Tr ') + words;
        run = null;
      }
      while (i < s.length) {
        var ch = String.fromCodePoint(s.codePointAt(i)), len = ch.length;
        r.setStart(node, i); r.setEnd(node, i + len); i += len;
        var q = r.getClientRects(), b = q[q.length - 1];
        if (!b || !b.width) continue;
        if (up) ch = ch.toLocaleUpperCase('es');
        var cp = ch.codePointAt(0), x = b.left - box.left, y = b.top - box.top + asc;
        if (/\s/.test(ch)) cp = 32;
        if (exact) {
          if (!line || Math.abs(line.y - y) > size * .5) line = { x: x, y: y, t: '', k: 0 };
          line.t += cp === 32 ? '\u00a0' : ch; x = line.x + measure(face, line.t) - measure(face, cp === 32 ? '\u00a0' : ch) + gap * line.k++; y = line.y;
        }
        var f = first && first.take(cp) ? first : null;
        if (!f) (o.spare || []).some(function (z) { if (z.take(cp)) { f = z; return true; } return false; });
        if (!f) { end(); if (cp !== 32) drawGlyph(ch, x, y, size, cs, col); continue; }
        if (run && (run.f !== f || Math.abs(run.y - y) > .5 || x < run.next - size)) end();
        if (!run) run = { f: f, x: x, y: y, next: x, a: [] };
        var shift = (run.next - x) / size * 1000;
        if (Math.abs(shift) > .5) run.a.push(n(shift));
        run.a.push('<' + hex4(f.gid(cp)) + '>');
        run.next = (Math.abs(shift) > .5 ? x : run.next) + f.adv(f.gid(cp)) * size;
      }
      end();
      put((under ? '/Artifact BMC\n' + under + 'EMC\n' : '') + over);
      if (crc) { /* the two strokes of ₡, as .crc::after draws them */
        var z = node.parentNode.getBoundingClientRect(), zx = z.left - box.left, zy = z.top - box.top + .1 * size, zh = .98 * size, bar = function (a, c) { return n(zx + a * z.width) + ' ' + n(zy + .98 * zh) + ' m ' + n(zx + c * z.width) + ' ' + n(zy + .02 * zh) + ' l S\n'; };
        put(rgb(col) + ' RG ' + n(.07 * z.width) + ' w ' + bar(.3, .54) + bar(.52, .76) + 'EMC\n');
      }
    }
    function walk(e) {
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      var turn = e !== el && /^matrix\(([^)]+)\)$/.exec(cs.transform), m = turn && turn[1].split(',').map(parseFloat);
      if (m && (m[1] || m[2] || m[0] < 0)) { /* a tilted piece: written straight, inside a turned space */
        var was = e.style.transform, o = cs.transformOrigin.split(' ').map(parseFloat); e.style.transform = 'none';
        var at = e.getBoundingClientRect(), ox = at.left - box.left + o[0], oy = at.top - box.top + o[1];
        put('q ' + [m[0], m[1], m[2], m[3], m[4] + ox - m[0] * ox - m[2] * oy, m[5] + oy - m[1] * ox - m[3] * oy].map(function (v) { return String(Math.round(v * 1e5) / 1e5); }).join(' ') + ' cm\n');
        walk(e); put('Q\n'); e.style.transform = was; return;
      }
      var b = e.getBoundingClientRect(), x = b.left - box.left, y = b.top - box.top, w = b.width, h = b.height, bg = color(cs.backgroundColor), tag = e.tagName.toLowerCase();
      if (e.hasAttribute('data-ink')) return drawInk(e, x, y, w, h, bg, cs);
      if (bg && w && h) put(rgb(bg) + ' rg ' + path(x, y, w, h, cs) + 'f\n');
      if (e.hasAttribute('data-goto')) links.push([x, y, w, h, +e.getAttribute('data-goto')]);
      if (tag === 'img') return drawImg(e, x, y, w, h, cs);
      if (tag === 'svg') return drawSvg(e, x, y, w, h, cs);
      var clip = e !== el && cs.overflowX === 'hidden';
      if (clip) put('q ' + path(x, y, w, h, cs) + 'W n\n');
      Array.prototype.forEach.call(e.childNodes, function (c) { if (c.nodeType === 1) walk(c); else if (c.nodeType === 3) drawText(c, cs); });
      if (clip) put('Q\n');
    }
    walk(el);
    /* pictures of one sheet at a time, so a phone does not run out of memory */
    return Promise.all(later).then(function () {
      return self.pdf.pack('', enc.encode('q ' + PT + ' 0 0 ' + -PT + ' 0 ' + n(H * PT) + ' cm\n' + ops.join('') + 'Q')).then(function (c) { return { c: c, w: W * PT, h: H * PT, links: links }; });
    });
  };

  function make(sheets, o) {
    var job = new Job(o), pdf = job.pdf, all = [], list = o.faces;
    return Promise.all(list.map(function (f) {
      return loadFont(f).then(function (x) { x.id = pdf.slot(); x.fake = f.fake; all.push(x); return { f: f, x: x }; }, function (e) { if (f.must) throw e; return null; });
    })).then(function (r) {
      o = job.o = Object.assign({}, o, { fonts: {}, spare: [] });
      r.forEach(function (z) { if (!z) return; if (z.f.spare) o.spare.push(z.x); else o.fonts[z.f.css] = z.x; });
      all = r.filter(Boolean).map(function (z) { return z.x; });
      var pages = [], i = 0;
      return (function next() {
        if (i >= sheets.length) return Promise.resolve(pages);
        if (o.onStep) o.onStep(i, sheets.length);
        return job.sheet(sheets[i++]).then(function (p) { pages.push(p); return breath(); }).then(next);
      })();
    }).then(function (pages) {
      if (o.onStep) o.onStep(sheets.length, sheets.length);
      var spare = all.filter(function (f) { return f.count; }), empty = all.filter(function (f) { return !f.count; });
      empty.forEach(function (f) { pdf.set(f.id, 'null'); });
      return Promise.all(spare.map(function (f) { return f.write(pdf, f.id); })).then(function () {
        var tree = pdf.slot(), res = pdf.add('<</Font<<' + spare.map(function (f) { return '/F' + f.id + ' ' + f.id + ' 0 R'; }).join(' ') + '>>/XObject<<' + job.names.join(' ') + '>>/ExtGState<<' + Object.keys(job.states).map(function (k) { return '/' + k + job.states[k]; }).join('') + '>>>>');
        var ids = pages.map(function () { return pdf.slot(); });
        pages.forEach(function (p, i) {
          var notes = p.links.filter(function (l) { return ids[l[4] - 1]; }).map(function (l) {
            return '<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[' + [l[0] * PT, p.h - (l[1] + l[3]) * PT, (l[0] + l[2]) * PT, p.h - l[1] * PT].map(n).join(' ') + ']/Dest[' + ids[l[4] - 1] + ' 0 R/Fit]>>';
          });
          pdf.set(ids[i], '<</Type/Page/Parent ' + tree + ' 0 R/MediaBox[0 0 ' + n(p.w) + ' ' + n(p.h) + ']/Resources ' + res + ' 0 R/Contents ' + p.c + ' 0 R' + (notes.length ? '/Annots[' + notes.join('') + ']' : '') + '>>');
        });
        pdf.set(tree, '<</Type/Pages/Count ' + ids.length + '/Kids[' + ids.map(function (x) { return x + ' 0 R'; }).join(' ') + ']>>');
        var root = pdf.add('<</Type/Catalog/Pages ' + tree + ' 0 R/Lang(' + (o.lang || 'es-CR') + ')/ViewerPreferences<</DisplayDocTitle true>>>>');
        var d = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
        var info = pdf.add('<</Title ' + u16(o.title || 'Tin Jo') + '/Author ' + u16('Tin Jo') + '/Creator ' + u16('Tin Jo') + '/CreationDate(D:' + d + 'Z)>>');
        return pdf.blob(root, info);
      });
    });
  }
  window.TINJO_PDF = { make: make };
})();
