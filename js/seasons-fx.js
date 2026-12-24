/* Tin Jo — what moves on a festive day. js/seasons.js loads this file only when a theme is on.
   One canvas over the page that no tap can touch, with two things on it:
   - what falls (or rises): snow, petals, red envelopes…
   - the moment of the day (SCENES): fireworks and a dragon for Chinese New Year, Santa's sleigh for Christmas…
   It opens with the page, comes back every little while, and stops when the tab is hidden.
   A slow device gets fewer pieces by itself (see "pace"). To look at one: index.html?season=lunar&intro=0 */
window.TINJO_FX = function (kind, amount, scene, o) {
  'use strict';
  o = o || {};
  var cv = document.createElement('canvas'), cx = cv.getContext('2d');
  if (!cx || !window.Path2D) return function () {};
  cv.className = 'season-fall'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var R = Math.random, PI2 = Math.PI * 2, small, W, H, U, FLOOR, dpr, raf = 0, last = 0, clock = 0, dead = false;
  function rnd(a, b) { return a + R() * (b - a); }
  function any(list) { return list[Math.floor(R() * list.length)]; }

  /* ---------- drawings: each is an SVG painted once into its own small canvas, then stamped ---------- */
  var HEART = 'M0 4.6C-6-.4-4.6-5-1.900-5-.700-5 0-4 0-3.200 0-4 .7-5 1.900-5 4.600-5 6-.4 0 4.600Z';
  var BAT = 'M0-2c1-2.600 1.600-2.600 2-1l1 1c3-4 8-4.500 12-3-2 1.500-3 3.500-3 6-2-1.400-4-1-5 1-1.500-1.500-3-1-4 .5L0 6l-3-3.500c-1-1.500-2.500-2-4-.5-1-2-3-2.400-5-1 0-2.500-1-4.500-3-6 4-1.500 9-1 12 3l1-1c.4-1.600 1-1.600 2 1z';
  var STAR = 'M0-5 1.300-1.600 5-1.500 2.100.700 3.100 4.200 0 2.100-3.100 4.200-2.100.700-5-1.500-1.300-1.600z';
  /* x, y: the point of the drawing that sits on the spot (its middle, unless said) */
  function art(w, h, body, x, y) {
    var a = { w: w, h: h, x: x == null ? w / 2 : x, y: y == null ? h / 2 : y, c: null }, i = new Image();
    i.onload = function () { var c = document.createElement('canvas'), k = 2.5; c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); a.c = c; };
    i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 3 + '" height="' + h * 3 + '">' + body + '</svg>');
    return a;
  }
  function photo(src, w, h, y) { var a = { w: w, h: h, x: w / 2, y: y, c: null }, i = new Image(); i.onload = function () { a.c = i; }; i.src = src; return a; }
  function at(x, y, turn, sx, sy) { cx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr); if (turn) cx.rotate(turn); if (sx != null) cx.scale(sx, sy == null ? sx : sy); }
  function stamp(a) { if (a.c) cx.drawImage(a.c, -a.x, -a.y, a.w, a.h); }
  function p(d, fill, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" ' + (more || '') + '/>'; }
  function line(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(x, y, r, c, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (ry || r) + '" fill="' + c + '"/>'; }

  var MAKE = {
    /* --- Chinese New Year --- */
    envelope: function () { return art(16, 23, '<rect x=".5" y=".5" width="15" height="22" rx="2" fill="#D3261B"/>' + p('M.5 2.500Q8 11 15.500 2.500V2Q15.500.5 14 .5H2Q.5.5.5 2z', '#B21A12') + dot(8, 10.5, 3.9, '#F0C452') + p('M8 7.900v5.200M5.900 9.300h4.200M6.300 11.600h3.400', '', 'stroke="#B21A12" stroke-width="1"') + line('M4.500 18.500h7', '#F0C452', 1.1)); },
    coin: function () { return art(16, 16, dot(8, 8, 7.6, '#C98F22') + dot(8, 8, 6.4, '#F0C452') + '<rect x="5.600" y="5.600" width="4.800" height="4.800" fill="#8A5B12"/>'); },
    head: function () { /* the dragon's head, looking right */
      return art(150, 120,
        /* mane */ p('M58 22C40 10 22 12 6 2c4 14 12 20 20 24C16 28 8 28 0 24c4 12 14 20 26 22-8 4-14 6-22 4 6 12 18 18 30 16-6 6-10 8-18 10 12 8 26 6 36-2-2 8-6 12-12 18 14 0 26-8 32-20z', '#F0B62F') +
        p('M60 30C46 22 34 24 24 18c4 10 10 14 18 16-8 4-14 4-20 2 6 10 16 14 26 12-6 6-10 6-16 8 10 6 22 4 30-4l8 12z', '#E8671F') +
        /* lower jaw, beard */ p('M66 84c14 14 40 16 62 6l-6-10-46-8z', '#B3170F') + p('M78 90c0 12-6 18-14 24 12 0 20-6 24-14 0 8-2 12-6 18 12-4 18-12 18-22 4 6 4 10 2 16 10-6 12-14 10-24z', '#F0B62F') +
        /* mouth */ p('M74 74c18 2 40 0 58-6l-4 20c-18 8-40 6-54-6z', '#5A0B0B') + p('M88 84c12-6 26-6 38 0-12 6-26 6-38 0z', '#F2748A') +
        /* upper head */ p('M50 60C46 36 66 20 90 24c10 2 16 8 20 16 8 2 16 0 24-4 10 4 14 14 10 24-4 8-12 12-22 13-18 3-36 3-50 3-12 0-20-6-22-16z', '#D9271C') +
        p('M110 40c8 2 16 0 24-4 10 4 14 14 10 24-8-6-22-4-32-8-6-2-6-8-2-12z', '#F04A32') + dot(135, 45, 3.2, '#7A0F0A', 2.4) +
        /* teeth */ p('M126 71l5 11 5-14zM112 73l4 9 5-10zM98 74l3 7 5-7z', '#FFF6DE') +
        /* cheek, brow, eye */ p('M56 58c4 12 16 16 28 14-6-4-8-8-8-14-6 4-14 4-20 0z', '#F0B62F') +
        dot(90, 46, 10.500, '#FFF6DE') + dot(93, 46, 5.4, '#1A120C') + dot(95, 44, 1.7, '#fff') + p('M74 38c8-10 24-12 34-2-10-2-22 0-30 8z', '#2F8F5B') +
        /* horns */ p('M72 28C66 14 54 8 40 8c10-6 26-4 34 6 2-6 0-10-4-14 12 4 18 14 16 26z', '#F7DE9A') +
        /* whiskers */ line('M138 60c10 4 10 14 2 20', '#F0B62F', 3) + line('M124 66c8 12 2 22-8 24', '#F0B62F', 3), 48, 58);
    },
    scale: function () { /* one piece of the body: back up, belly down */
      return art(44, 54, p('M22 0c8 6 10 12 8 18H14C12 12 14 6 22 0z', '#F0B62F') + dot(22, 32, 19, '#C31E15') + p('M4 38a19 19 0 0 0 36 0c-10 5-26 5-36 0z', '#F7D98A') + line('M12 26c4 5 8 5 10 0 2 5 6 5 10 0M8 33c4 5 10 5 14 0 4 5 10 5 14 0', '#F0B62F', 1.8), 22, 32);
    },
    foot: function () { return art(34, 34, p('M10 0c12 2 14 10 10 18l8 6-10-2 2 10-7-8-5 8 1-11-9 2 9-7C8 12 6 6 10 0z', '#F0B62F'), 13, 2); },
    tail: function () { return art(64, 50, p('M64 16C44 8 34 4 20 0c4 6 4 8 2 10C14 8 8 10 0 8c4 8 10 10 16 12C10 22 6 24 0 32c10 2 16-2 22-4-2 6-4 10-8 16 18 0 38-8 50-18z', '#F0B62F') + p('M64 18C48 12 40 12 30 10c2 6 2 8 0 10-6 0-8 0-12 2 6 4 10 4 16 4 0 4-2 6-4 10 14 0 26-4 34-12z', '#E8671F'), 58, 22); },
    /* --- Dragon Boat --- */
    boat: function () {
      return art(270, 74, p('M10 22C2 16 0 8 6 0c4 8 10 10 18 12-4 2-6 4-6 8 10 10 20 14 32 14h170c16 0 26-6 32-16l12 6c-6 20-22 34-46 34H58C34 58 16 44 10 22z', '#B81F17') +
        p('M22 36c10 12 22 18 38 18h160c18 0 32-8 40-24-8 4-18 6-30 6H50c-10 0-18 0-28 0z', '#1F7A55') + line('M48 36h176', '#F0C452', 3.2) +
        line('M50 47q6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0 6-7 12 0', '#F0C452', 1.7), 135, 48);
    },
    rower: function () { return art(26, 40, p('M4 40c-2-12 2-20 10-20s10 8 8 20z', '#F0B62F') + dot(14, 12, 7, '#E5B48A') + p('M6 10c2-8 14-9 16-1l-1 1z', '#C4281C') + line('M6 9.600h16', '#fff', 1.6), 13, 38); },
    drum: function () { return art(30, 26, '<rect x="3" y="4" width="24" height="18" rx="6" fill="#C4281C"/>' + dot(15, 5, 12, '#F7E6BE', 4) + line('M5 14h20', '#F0C452', 2), 15, 24); },
    /* --- Christmas --- */
    deerA: function () { return deer('M42 31 54 34 60 29M38 33 49 40 56 38M16 32 7 38 0 35M20 33 11 42 4 41'); },
    deerB: function () { return deer('M42 31 47 40 41 46M38 33 39 43 33 46M16 32 21 41 27 45M20 33 27 41 33 43'); },
    sleigh: function () {
      return art(96, 78, /* sack */ p('M6 30C-2 14 8 2 24 4c12 2 16 14 14 26z', '#8A5B34') + p('M14 5c4-5 12-5 14 0z', '#F0C452') +
        /* Santa */ p('M36 46c-4-18 2-28 14-28s18 12 14 28z', '#D3261B') + line('M52 32c8 4 14 4 20 2', '#D3261B', 7) + dot(73, 33, 3.6, '#fff') +
        dot(53, 14, 7.500, '#EFC09A') + p('M45 15c0 14 16 16 18 2-4 3-6 2-8 0-4 2-8 2-10-2z', '#fff') + p('M44 11C44 0 56-2 62 6c-6-3-8 0-7 5z', '#D3261B') + line('M44.500 11.500h13', '#fff', 3.6) + dot(63, 7, 3, '#fff') + line('M37 44h28', '#2B1B12', 3.4) +
        /* sleigh */ p('M4 28c-6 20 6 36 24 36h40c14 0 20-12 24-28-10 0-14 8-24 8H40C28 44 24 36 22 26 16 20 6 20 4 28z', '#F0C452') + p('M9 34c0 12 8 22 20 22h38c8 0 12-5 15-11-4 3-8 5-14 5H38C26 50 20 44 17 32c-3-4-8-3-8 2z', '#1F6B49') +
        line('M20 64v8M66 64v8M6 73h76c12 0 13-13 4-15', '#F0C452', 3.4), 48, 74);
    },
    /* --- Easter --- */
    dove: function () { return art(70, 34, p('M66 11 58 8c-3-6-12-7-16 0C32 5 22 6 14 12L0 10l7 7-5 7 16-3c14 6 32 4 40-8z', '#FFFFFF') + p('M18 21c14 6 32 4 40-8-10 7-26 9-40 8z', '#DCE4EA') + dot(58, 9.5, 1.3, '#2B2B2B') + p('M65 10.500 70 12l-5 1.500z', '#E8A23A') + line('M69 12c2 3 1 7-2 10', '#6C9A4A', 1.3) + p('M69 15c-4 0-5 2-5 4 3 0 5-1 5-4zM68 18c3 1 3 3 2 5-2-1-3-3-2-5z', '#6C9A4A'), 34, 14); },
    wing: function () { return art(40, 38, p('M34 38C36 24 30 8 8 0c2 5 2 6 0 8 3 1 3 4 1 6 4 1 4 4 3 6 4 0 5 3 4 6 6 0 10 6 12 12z', '#FFFFFF') + p('M34 38C34 24 26 12 14 6c8 8 14 18 16 32z', '#DCE4EA'), 31, 36); },
    /* --- balloons, planes, ghosts, rabbits --- */
    ghost: function () { return art(56, 68, p('M4 64C2 30 8 2 29 2s25 26 22 60c-4 6-8 5-11 0-4 6-8 6-12 1-4 5-9 5-12 0-4 5-8 6-12 1z', '#F6F3FA') + p('M40 6c14 10 14 34 11 56-3 5-6 5-9 2 4-20 5-40-2-58z', '#D9D2E6') + dot(21, 25, 4, '#2B1608', 5.4) + dot(36, 25, 4, '#2B1608', 5.4) + dot(28.5, 38, 4.6, '#2B1608', 6) + dot(14, 34, 3.4, '#F3BCC8', 2.2) + dot(43, 34, 3.4, '#F3BCC8', 2.2)); },
    rabbit: function () { return art(66, 54, p('M40 20C32 12 28 4 32 1c5-2 9 8 11 17zM46 18C42 8 42 0 47 0c5 1 5 10 3 18z', '#FBF7EE') + p('M41 17c-4-5-7-10-6-13 3 1 5 7 7 12zM47 15c-2-5-1-10 0-12 2 2 2 7 1 12z', '#F2B9BE') + dot(8, 36, 6, '#fff') + p('M8 42c0-16 12-20 26-18 2-6 8-9 14-8 8 1 13 7 12 13-1 5-6 7-12 7-1 6-2 10-6 12l-8 1H18C11 49 8 47 8 42z', '#FBF7EE') + p('M12 45c8-8 20-6 26 3l-4 1H18c-3 0-5-2-6-4z', '#E8E0D0') + p('M40 47l12 2c2 2 0 4-3 4H38zM16 49h16c3 1 2 4-1 4H18z', '#FBF7EE') + dot(51, 24, 2.1, '#3A2420') + dot(60, 28, 1.6, '#E88A94'), 34, 52); },
    lampion: function () { return art(26, 44, line('M13 0v8M13 32v10', '#C9A24A', 1.4) + dot(13, 20, 11.500, '#F3B544', 12) + dot(13, 20, 6, '#FFE9AE', 11) + '<rect x="7.500" y="7" width="11" height="3" rx="1" fill="#A3291C"/><rect x="7.500" y="30" width="11" height="3" rx="1" fill="#A3291C"/>' + line('M10.500 40v4M13 40v4M15.500 40v4', '#A3291C', 1.3), 13, 0); },
    /* --- vegetarian days --- */
    carrot: function () { return art(20, 44, p('M10 13C8 6 4 4 3 0c4 1 6 3 7 6 0-3 1-5 3-6 1 3 0 6-1 8 2-3 4-4 6-4-1 4-4 7-7 9z', '#5E9A3F') + p('M3 15c4-4 10-4 14 0-1 12-4 22-7 29C7 37 4 27 3 15z', '#EE7F2B') + line('M5 20h5M11 26h4M7 32h4', '#C95F17', 1.3)); },
    chilli: function () { return art(18, 42, p('M8 8C8 4 10 1 13 0l1 2c-2 1-3 3-3 6z', '#5E9A3F') + p('M3 10c3-4 10-4 12 0 2 12-2 24-13 32 5-10 1-20 1-32z', '#D8281C') + line('M6 13c0 6 1 11 0 17', '#F58A6E', 1.6)); },
    shiitake: function () { return art(34, 28, p('M12 14h10c0 6 1 10 2 13H10c1-4 2-8 2-13z', '#F0E2C6') + p('M1 15C1 6 8 0 17 0s16 6 16 15c-10 4-22 4-32 0z', '#8E5A33') + line('M10 7l5 4M24 6l-4 5M17 3v5', '#E9CDA0', 1.9)); },
    basil: function () { return art(20, 34, p('M10 0c12 8 12 22 0 34C-2 22-2 8 10 0z', '#5E9A3F') + line('M10 3v30M10 12l5-4M10 12 5 8M10 20l5-4M10 20l-5-4', '#A5CF7C', 1.1)); },
    pea: function () { return art(44, 16, p('M0 6c10 12 34 12 44 0-4 12-12 10-22 10S4 18 0 6z', '#4F8A35') + dot(12, 9, 4, '#A5CF7C') + dot(22, 10.5, 4.4, '#A5CF7C') + dot(32, 9, 4, '#A5CF7C')); },
    krathong: function () { return photo('assets/seasons/krathong-top.webp', 92, 72.6, 62); }
  };
  function deer(legs) {
    return art(76, 58, '<g transform="translate(4 10)">' + line(legs, '#8F5F36', 3) + p('M12 26c0-8 10-9 24-8l9-9c3-4 8-4 11-1l8 5c3 2 1 5-2 5l-8 1-4 9c-2 6-8 6-14 6H20c-6 0-8-3-8-8z', '#B47C49') + dot(12, 23, 3.4, '#F7EBD7') +
      line('M50 8C49 1 45-1 44-7M48 3l6-6M46-2l-6-3M54 7c1-5 4-7 5-12M56 1l5-3', '#E3C28F', 1.9) + dot(56, 11, 1.4, '#1A120C') + dot(66, 14, 2.2, '#D3261B') + line('M44 11l5 11', '#D3261B', 2.6) + dot(48, 22, 1.8, '#F0C452') + '</g>', 40, 40);
  }
  var clouds = {};
  function cloud(c) { /* a soft round of powder in one colour */
    if (clouds[c]) return clouds[c];
    var k = document.createElement('canvas'), x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    k.width = k.height = 64;
    g.addColorStop(0, c + 'CC'); g.addColorStop(.45, c + '77'); g.addColorStop(1, c + '00');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (clouds[c] = k);
  }
  function some(perSecond, dt) { var n = perSecond * dt; return Math.floor(n) + (R() < n % 1 ? 1 : 0); } /* the same number on a 60 and on a 120 Hz screen */
  var store = {};
  function get(n) { return store[n] || (store[n] = MAKE[n]()); }

  /* ---------- what falls, or rises ---------- */
  var INK = {
    snow: ['#FFFFFF', '#C4D6E2', '#E8F0F4'], tricolor: ['#1B53B8', '#F7F4EA', '#D3202E'], redgold: ['#D22A1F', '#E8BC4E', '#B81F17'], gold: ['#E8BC4E', '#F3E3B4', '#C99A3A'],
    hearts: ['#D5394A', '#F2A9A6', '#E8606C'], petals: ['#D9A6D6', '#F3DDEB', '#B66BB4'], lilies: ['#FFFFFF', '#F4EFE2', '#E9E4F2'], stars: ['#E8BC4E', '#F3DFA2'], bats: ['#D9731F'],
    confetti: ['#D9432F', '#F0B323', '#3E9BD1', '#4FA06A', '#EE8C2F'], sakura: ['#F6CFD8', '#FBE6EB', '#EBA9B8'],
    osmanthus: ['#F0B93A', '#F7D77A', '#E29A24'], leaves: ['#7FA857', '#A5C878', '#5E8A3F'], drops: ['#A9E3EE', '#D8F4F8', '#7CCBDC'], veggies: ['#7FA857'],
    powder: ['#E5317F', '#1FB1C4', '#F4C430', '#7F4FC9', '#F07B28'], embers: ['#F6B347', '#FFD98A', '#F0873A'], skylanterns: ['#F6C46A', '#FFDFA0', '#F0A848']
  };
  var KIND = { /* how many on a phone and on a computer, how fast, and which way */
    snow: [34, 80, 26, 34, 1], bats: [4, 8, 0, 0, 1], drops: [18, 40, 60, 60, 1], powder: [6, 12, 14, 16, 1], embers: [16, 34, 18, 26, -1], skylanterns: [6, 11, 9, 11, -1], gold: [14, 30, 26, 30, 1],
    redgold: [15, 32, 30, 34, 1], veggies: [8, 16, 26, 26, 1], lilies: [9, 20, 20, 22, 1], none: [0, 0, 0, 0, 1]
  };
  var heartP = new Path2D(HEART), batP = new Path2D(BAT), starP = new Path2D(STAR), leafP = new Path2D('M0-8q6 6 0 16q-6-10 0-16z'), dropP = new Path2D('M0-6q4.400 6 3.600 8.400a3.700 3.700 0 0 1-7.200 0q-.8-2.400 3.600-8.400z');
  var sakuraP = new Path2D('M0 5.500C-5 3-5-3-1.600-5.500L0-3.800 1.600-5.500C5-3 5 3 0 5.500z'), lampP = new Path2D('M-7-8q7-4 14 0l-2.400 17h-9.200z');
  var flakeP = new Path2D('M0-6V6M-5.200-3 5.200 3M-5.200 3 5.200-3M-1.800-5 0-3.400 1.800-5M-1.800 5 0 3.400 1.800 5M-5.200-1-3-1.700-3.400-4M5.200 1 3 1.700 3.400 4M-5.200 1-3 1.700-3.400 4M5.200-1 3-1.700 3.400-4');
  var inks = INK[kind] || INK.stars, how = KIND[kind] || [16, 38, 34, 42, 1], up = how[4] < 0, bits = [], wind = 0;
  function bit(first) {
    var z = .55 + R() * .75;
    if (kind === 'bats') { var dir = R() < .5 ? 1 : -1; return { x: first ? R() * W : dir > 0 ? -40 : W + 40, y: H * (.06 + R() * .6), vx: dir * (46 + R() * 60) * z, vy: 0, z: z, p: R() * 6.3, s: 5 + R() * 3, c: inks[0] }; }
    var b = { x: R() * W, y: first ? R() * H : up ? H + 14 : -24, vx: (R() - .5) * 14, vy: how[4] * (how[2] + R() * how[3]) * z, z: z, p: R() * 6.3, s: .6 + R() * 1.4, c: any(inks) };
    if (kind === 'redgold') b.a = R() < .3 ? 'envelope' : R() < .5 ? 'coin' : '';
    if (kind === 'veggies') b.a = any(['carrot', 'chilli', 'shiitake', 'basil', 'basil', 'pea']);
    return b;
  }
  function drawBit(b, t) {
    var sway = Math.sin(t * b.s + b.p), z = b.z, k;
    at(b.x, b.y); cx.fillStyle = b.c; cx.globalAlpha = .92;
    if (b.a) { cx.translate(sway * 16, 0); cx.rotate(b.a === 'coin' ? sway * .3 : t * .5 * (b.p > 3 ? 1 : -1) + b.p); k = (b.a === 'coin' ? .95 : b.a === 'envelope' ? 1.15 : .8) * (.55 + z * .5); cx.scale(k * (b.a === 'coin' ? .2 + .8 * Math.abs(Math.cos(t * 2 * b.s + b.p)) : 1), k); stamp(get(b.a)); return; }
    switch (kind) {
      case 'snow':
        if (z > 1.08) { cx.globalAlpha = .9; cx.translate(sway * 9, 0); cx.rotate(t * .35 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(z, z); cx.strokeStyle = b.c; cx.lineWidth = .95; cx.lineCap = 'round'; cx.stroke(flakeP); return; }
        cx.globalAlpha = .55 + z * .3; cx.beginPath(); cx.arc(sway * 6, 0, 1.1 + z * 1.7, 0, PI2); cx.fill(); return;
      case 'powder': cx.globalAlpha = .6; k = 20 * z; cx.drawImage(cloud(b.c), sway * 10 - k, -k, k * 2, k * 2); return;
      case 'embers': cx.globalAlpha = .25 + .65 * Math.abs(Math.sin(t * b.s * 1.6 + b.p)); cx.beginPath(); cx.arc(sway * 12, 0, 1.2 + z * 1.3, 0, PI2); cx.fill(); return;
      case 'skylanterns': cx.translate(sway * 10, 0); cx.rotate(sway * .06); cx.scale(z * 1.5, z * 1.5); cx.globalAlpha = .88; cx.fill(lampP); cx.fillStyle = '#FFF3CF'; cx.beginPath(); cx.arc(0, 5, 3 + .5 * Math.sin(t * 7 + b.p), 0, PI2); cx.fill(); return;
      case 'drops': cx.globalAlpha = .8; cx.scale(z * .8, z * .8); cx.fill(dropP); return;
      case 'bats': cx.translate(0, Math.sin(t * 1.4 + b.p) * 16); cx.scale(z * 1.15 * (.62 + .38 * Math.abs(Math.sin(t * b.s + b.p))), z * 1.15); cx.fill(batP); return;
    }
    cx.translate(sway * 14, 0);
    switch (kind) {
      case 'hearts': cx.rotate(sway * .35); cx.scale(z * 1.5, z * 1.5); cx.fill(heartP); return;
      case 'stars': cx.rotate(t * .6 + b.p); cx.scale(z * 1.3, z * 1.3); cx.fill(starP); return;
      case 'sakura': case 'leaves': cx.rotate(t * .6 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(z * 1.15, z * 1.15 * (.45 + .55 * Math.abs(Math.cos(t * b.s + b.p)))); cx.fill(kind === 'sakura' ? sakuraP : leafP); return;
      case 'osmanthus': cx.rotate(t * .7 + b.p); for (k = 0; k < 4; k++) { cx.rotate(1.571); cx.beginPath(); cx.ellipse(0, -3 * z, 1.7 * z, 2.9 * z, 0, 0, PI2); cx.fill(); } return;
      case 'petals': case 'lilies': cx.rotate(t * .5 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(z, z * (.5 + .5 * Math.abs(sway))); cx.beginPath(); cx.ellipse(0, 0, 8, 4.6, 0, 0, PI2); cx.fill(); return;
    }
    cx.rotate(t * 1.2 * (b.p > 3 ? 1 : -1) + b.p); cx.scale(1, .35 + .65 * Math.abs(Math.cos(t * 2 * b.s + b.p))); cx.fillRect(-4 * z, -2.6 * z, 8 * z, 5.2 * z);
  }

  /* ---------- sparks: fireworks, fountains, water, powder. One list, one loop ---------- */
  var sparks = [], MOST = 900;
  function spark(x, y, vx, vy, c, s) { if (sparks.length < MOST) { s = s || {}; sparks.push({ x: x, y: y, vx: vx, vy: vy, c: c, life: 1, last: s.last || 1.5, drag: s.drag == null ? 1.5 : s.drag, g: s.g == null ? 42 : s.g, w: s.w || 1.7, tail: s.tail == null ? .07 : s.tail, kind: s.kind || '', p: R() * 6 }); } }
  function drawSparks(dt, t) {
    sparks = sparks.filter(function (s) {
      s.life -= dt / s.last;
      if (s.life <= 0) return false;
      var d = Math.max(0, 1 - s.drag * dt);
      s.vx *= d; s.vy = s.vy * d + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (s.kind === 'puff') { var r = s.w * (3.4 - 1.7 * s.life); cx.globalAlpha = Math.min(1, s.life * 1.5) * .62; cx.drawImage(cloud(s.c), s.x - r, s.y - r, r * 2, r * 2); return true; }
      if (s.kind === 'drop') { cx.globalAlpha = Math.min(1, s.life * 2) * .85; cx.fillStyle = s.c; cx.beginPath(); cx.ellipse(s.x, s.y, s.w, s.w * 1.35, Math.atan2(s.vy, s.vx) + 1.57, 0, PI2); cx.fill(); return true; }
      if (s.kind === 'glint') { at(s.x, s.y, s.p + t, s.w * s.life); cx.globalAlpha = s.life; cx.fillStyle = s.c; cx.fill(starP); return true; }
      cx.globalAlpha = (s.life < .35 && s.kind === 'twinkle' ? .35 + .65 * Math.abs(Math.sin(t * 24 + s.p)) : 1) * Math.min(1, s.life * 1.7);
      cx.strokeStyle = s.c; cx.lineWidth = s.w; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(s.x, s.y); cx.lineTo(s.x - s.vx * s.tail, s.y - s.vy * s.tail); cx.stroke();
      return true;
    });
  }

  /* a firework: a rocket climbs, opens in one of its shapes, and rains down */
  function open(x, y, colours, shape) {
    var n = [small ? 46 : 84, 40, 26][slow], v = (small ? 124 : 200) * rnd(.85, 1.2), c = any(colours), c2 = any(colours), i, a, r, turn = R() * 6;
    sparks.push({ x: x, y: y, vx: 0, vy: 0, c: c, life: 1, last: .55, drag: 0, g: 0, w: small ? 46 : 74, tail: 0, kind: 'puff', p: 0 }); /* the flash */
    for (i = 0; i < 9; i++) spark(x, y, rnd(-30, 30), rnd(-30, 30), '#FFF6D8', { last: .35, w: 4, tail: 0 });
    if (shape === 'heart') { for (i = 0; i < n; i++) { a = PI2 * i / n; r = v / 15; spark(x, y, r * 16 * Math.pow(Math.sin(a), 3), -r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), c, { last: 2.1, w: 3.2, g: 24, kind: 'twinkle', tail: .06 }); } return; }
    if (shape === 'star') { for (i = 0; i < n; i++) { a = PI2 * i / n + turn; r = v * (.55 + .45 * Math.abs(Math.cos(2.5 * (a - turn)))); spark(x, y, Math.cos(a) * r, Math.sin(a) * r, c, { last: 1.8, w: 2.5, tail: .1 }); } return; }
    if (shape === 'ring') { for (i = 0; i < n * .6; i++) { a = PI2 * i / (n * .6); spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .5, c, { last: 1.6, w: 2.6, tail: .1 }); } for (i = 0; i < n * .4; i++) { a = R() * PI2; r = v * .4 * R(); spark(x, y, Math.cos(a) * r, Math.sin(a) * r, c2, { last: 1.3, w: 2.6, kind: 'twinkle' }); } return; }
    if (shape === 'willow') { for (i = 0; i < n * 1.1; i++) { a = R() * PI2; r = v * Math.sqrt(R()) * .95; spark(x, y, Math.cos(a) * r, Math.sin(a) * r - 20, '#F3C65A', { last: 2.7, w: 1.6, g: 58, drag: 1.15, tail: .17, kind: 'twinkle' }); } return; }
    for (i = 0; i < n; i++) { a = PI2 * i / n; r = v * (i % 3 ? rnd(.86, 1.02) : rnd(.35, .6)); spark(x, y, Math.cos(a) * r, Math.sin(a) * r, i % 3 ? c : c2, { last: 1.9, w: 2.5, tail: .11, kind: 'twinkle' }); }
  }
  function works(colours, shapes, every) {
    var rockets = [], next = 0, fired = 0;
    return function (dt, t) {
      if (t > next) {
        rockets.push({ x: W * rnd(.12, .88), y: H + 10, to: H * rnd(.12, small ? .36 : .42), from: H, s: shapes[fired % shapes.length], c: any(colours), p: R() * 6 });
        next = t + (++fired < 9 ? rnd(.3, .65) : fired % 3 ? rnd(.3, .6) : every * rnd(1, 1.6)); /* a volley to open, then three at a time now and then */
      }
      rockets = rockets.filter(function (r) {
        var left = r.y - r.to;
        r.y -= Math.max(90, left * 2.3) * dt; r.x += Math.sin(t * 9 + r.p) * 12 * dt;
        for (var i = some(60, dt); i > 0; i--) spark(r.x, r.y, rnd(-8, 8), rnd(20, 60), '#F7D58A', { last: .45, w: 1.8, tail: .05 });
        if (left > 6) return true;
        open(r.x, r.to, colours, r.s); return false;
      });
    };
  }

  /* ---------- the ones that pass by. every: seconds between one pass and the next ---------- */
  function passes(first, every, make) {
    var next = first, live = [];
    return function (dt, t) {
      if (t > next) { live.push(make(t)); next = t + every * rnd(.85, 1.2) * (o.quiet ? 2 : 1); }
      live = live.filter(function (run) { return run(dt, t) !== false; });
    };
  }
  function glints(x, y, c, s) { spark(x, y, rnd(-14, 14), rnd(4, 30), c, { kind: 'glint', w: s || rnd(.5, 1.1), last: 1.1, g: 14, drag: .6 }); }

  function dragon() { /* it chases the pearl across the page, and its body follows the path of its head */
    var dir = R() < .5 ? 1 : -1, k = U * (small ? .56 : .82), n = small ? 26 : 34, gap = 17 * k, d = -60, len = n * gap, base = H * (small ? .3 : .34), amp = H * .1, wave = small ? 62 : 118;
    function where(s) { return { x: dir > 0 ? s : W - s, y: base + Math.sin(s / wave) * amp + Math.sin(s / wave * .43 + 1) * amp * .6 }; }
    return function (dt, t) {
      d += (small ? 128 : 235) * dt;
      if (d - len > W + 160) return false;
      var i, a, b, turn, q;
      cx.globalAlpha = 1;
      for (i = n; i > 0; i--) {
        a = where(d - i * gap); b = where(d - i * gap + 4); turn = Math.atan2(b.y - a.y, (b.x - a.x) * dir);
        q = k * (i > n * .55 ? 1 - .62 * (i - n * .55) / (n * .45) : i < 4 ? .86 + i * .03 : 1);
        at(a.x, a.y, 0, dir, 1); cx.rotate(turn); cx.scale(q, q);
        if (i === n) { cx.scale(1.35, 1.35); stamp(get('tail')); continue; }
        if (i === 7 || i === 8 || i === Math.round(n * .55) || i === Math.round(n * .55) + 1) { cx.save(); cx.translate(0, 14); cx.rotate(Math.sin(t * 6 + i * 2) * .5); stamp(get('foot')); cx.restore(); }
        stamp(get('scale'));
      }
      a = where(d); b = where(d + 6); turn = Math.atan2(b.y - a.y, (b.x - a.x) * dir);
      at(a.x, a.y, 0, dir, 1); cx.rotate(turn * .8 + Math.sin(t * 3) * .05); cx.scale(k * 1.12, k * 1.12); stamp(get('head'));
      a = where(d + 150 * k + Math.sin(t * 2.2) * 12); /* the pearl */
      at(a.x, a.y, 0, k); cx.fillStyle = '#F7C948'; cx.globalAlpha = .3; cx.beginPath(); cx.arc(0, 0, 24 + Math.sin(t * 8) * 3, 0, PI2); cx.fill(); cx.globalAlpha = 1; cx.beginPath(); cx.arc(0, 0, 13, 0, PI2); cx.fill(); cx.fillStyle = '#FFF6D8'; cx.beginPath(); cx.arc(-4, -4, 5, 0, PI2); cx.fill();
      if (some(30, dt)) glints(a.x, a.y, '#F7D98A');
    };
  }
  function sleigh() {
    var dir = R() < .5 ? 1 : -1, k = U * (small ? .62 : .95), d = -40, top = H * (small ? rnd(.22, .29) : rnd(.19, .26)), pairs = small ? 2 : 4;
    function where(s) { return { x: dir > 0 ? s : W - s, y: top + H * .1 * Math.cos(s / W * 3.4) + Math.sin(s / 70) * 5 }; }
    return function (dt, t) {
      d += (small ? 105 : 215) * dt;
      if (d - (pairs * 62 + 130) * k > W + 40) return false;
      var i, a, b, step = 62 * k, s = where(d - pairs * step - 26 * k), sx = s.x + dir * 40 * k, sy = s.y - 34 * k;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.strokeStyle = '#F0C452'; cx.lineWidth = 1.6 * k; cx.beginPath(); cx.moveTo(sx, sy);
      for (i = pairs - 1; i >= 0; i--) { a = where(d - i * step); cx.lineTo(a.x + dir * 8 * k, a.y - 18 * k); }
      cx.stroke();
      for (i = 0; i < pairs; i++) {
        a = where(d - i * step); b = where(d - i * step + 5);
        at(a.x, a.y - Math.abs(Math.sin(t * 7 + i)) * 5 * k, 0, dir, 1); cx.rotate(Math.atan2(b.y - a.y, (b.x - a.x) * dir)); cx.scale(k, k); stamp(get(Math.sin(t * 7 + i) > 0 ? 'deerA' : 'deerB'));
      }
      at(s.x, s.y + 6 * k, 0, dir, 1); cx.rotate(-.05 + Math.sin(t * 2) * .03); cx.scale(k, k); stamp(get('sleigh'));
      if (some(45, dt)) glints(s.x - dir * 46 * k, s.y - rnd(0, 26) * k, any(['#F7D98A', '#FFFFFF', '#F0C452']));
    };
  }
  function boat() {
    var dir = R() < .5 ? 1 : -1, k = U * (small ? .78 : 1.15), d = -170 * k, y = FLOOR - 26 * k, crew = 6;
    return function (dt, t) {
      var beat = t * 5, x, i, j, q;
      d += (small ? 74 : 130) * (1 + .35 * Math.sin(beat)) * dt;
      if (d > W + 190 * k) return false;
      x = dir > 0 ? d : W - d;
      var bob = Math.sin(t * 2.2) * 2.5 * k;
      for (i = 0; i < crew; i++) { at(x, y + bob, 0, dir * k, k); cx.globalAlpha = 1; cx.translate(-78 + i * 27, -12); cx.rotate(.16 * Math.sin(beat)); stamp(get('rower')); }
      at(x, y + bob, 0, dir * k, k); cx.save(); cx.translate(86, -11); stamp(get('drum')); cx.restore();
      stamp(get('boat'));
      cx.save(); cx.translate(132, -28); cx.rotate(-.12); cx.scale(.5, .5); stamp(get('head')); cx.restore();
      for (i = 0; i < crew; i++) { cx.save(); cx.translate(-70 + i * 27, -14); cx.rotate(.55 * Math.sin(beat) - .1); cx.strokeStyle = '#E3C28F'; cx.lineWidth = 3; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(0, -8); cx.lineTo(0, 30); cx.stroke(); cx.fillStyle = '#E3C28F'; cx.beginPath(); cx.ellipse(0, 34, 4, 10, 0, 0, PI2); cx.fill(); cx.restore(); }
      water(x - 190 * k, x + 190 * k, y + 8 * k, t, k);
      if (Math.sin(beat) > .8) for (j = some(110, dt); j > 0; j--) { q = x + rnd(-80, 80) * k; spark(q, y + 6 * k, rnd(-40, 40), rnd(-90, -30), any(INK.drops), { kind: 'drop', w: rnd(1.4, 2.6), g: 260, drag: .2, last: .7 }); }
    };
  }
  function water(x1, x2, y, t, k) { /* three lines of ripples that thin out at both ends */
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.lineCap = 'round';
    for (var r = 0; r < 3; r++) {
      cx.strokeStyle = ['#D8F4F8', '#7CCBDC', '#A9E3EE'][r]; cx.lineWidth = (3 - r * .6) * k;
      for (var x = x1; x < x2; x += 34 * k) {
        var m = 1 - Math.abs((x - (x1 + x2) / 2) / ((x2 - x1) / 2)), yy = y + r * 7 * k + Math.sin(t * 2 + x * .02 + r) * 2;
        cx.globalAlpha = Math.max(0, Math.min(1, m * 1.8)) * .8;
        cx.beginPath(); cx.moveTo(x + r * 9 * k, yy); cx.quadraticCurveTo(x + (r * 9 + 10) * k, yy - 5 * k, x + (r * 9 + 20) * k, yy); cx.stroke();
      }
    }
  }
  function flock(n, one) { return function (t) { var list = []; for (var i = 0; i < n; i++) list.push(one(i, t)); return function (dt, tt) { list = list.filter(function (f) { return f(dt, tt) !== false; }); return list.length > 0; }; }; }
  function dove(i) {
    var dir = i % 2 ? -1 : 1, k = U * rnd(.75, 1.05), d = -60 - i * rnd(90, 150), y = H * rnd(.12, .42), v = (small ? 62 : 105) * rnd(.9, 1.15), ph = R() * 6;
    return function (dt, t) {
      d += v * dt; if (d > W + 60) return false;
      var flap = Math.sin(t * 7 + ph) * (Math.sin(t * .8 + ph) > -.5 ? 1 : .25), yy = y + Math.sin(d / 130 + ph) * 34 - flap * 4;
      cx.globalAlpha = .97; at(dir > 0 ? d : W - d, yy, 0, dir * k, k); cx.rotate(-.1);
      cx.save(); cx.translate(5, -4); cx.scale(.9, .3 + flap * .7); cx.globalAlpha = .8; stamp(get('wing')); cx.restore();
      cx.globalAlpha = 1; stamp(get('dove')); cx.translate(-2, -1); cx.scale(1, .2 + flap * .95); stamp(get('wing'));
    };
  }
  function plane(i) {
    var dir = i % 2 ? -1 : 1, k = U * rnd(1, 1.35), d = -50 - i * 170, y = H * rnd(.16, .5), v = small ? 92 : 170, loop = rnd(.35, .6) * W, path = [], c = any(['#F0C452', '#9CC7E4', '#FFFFFF']);
    return function (dt, t) {
      d += v * dt; if (d > W + 340) return false;
      var turn = 0, j, x = d, yy = y + Math.sin(d / 90 + i) * 16, r = 46 * U, a = (d - loop) / r;
      if (a > 0 && a < PI2) { x = loop + Math.sin(a) * r; yy = y + Math.sin(loop / 90 + i) * 16 - (1 - Math.cos(a)) * r; turn = -a; } else if (a >= PI2) { x = d - PI2 * r; yy = y + Math.sin(loop / 90 + i + (x - loop) / 90) * 16; }
      if (dir < 0) x = W - x;
      j = path.length; if (!j || Math.hypot(x - path[j - 2], yy - path[j - 1]) > 4) path.push(x, yy); if (path.length > (small ? 60 : 90)) path.splice(0, 2);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.strokeStyle = c; cx.globalAlpha = .75; cx.lineWidth = 2; cx.lineCap = 'round'; cx.setLineDash([1, 9]); cx.beginPath(); for (j = 0; j < path.length; j += 2) cx.lineTo(path[j], path[j + 1]); cx.stroke(); cx.setLineDash([]);
      at(x, yy, 0, dir * k, k); cx.rotate(turn - .08); cx.globalAlpha = 1;
      cx.fillStyle = '#FFFFFF'; cx.beginPath(); cx.moveTo(24, 0); cx.lineTo(-18, -14); cx.lineTo(-10, 1); cx.fill(); cx.fillStyle = '#B9CFE0'; cx.beginPath(); cx.moveTo(24, 0); cx.lineTo(-10, 1); cx.lineTo(-9, 11); cx.fill(); cx.fillStyle = '#E3EDF4'; cx.beginPath(); cx.moveTo(24, 0); cx.lineTo(-4, 4); cx.lineTo(-19, 8); cx.lineTo(-10, 1); cx.fill();
    };
  }
  function butterfly(colours) {
    return function (i) {
      var x = rnd(.05, .95) * W, y = H + 20 + i * 50, k = U * rnd(.8, 1.25), c = colours[i % colours.length], ph = R() * 6, v = rnd(34, 54) * (small ? 1 : 1.3), h = rnd(-1.9, -1.2);
      return function (dt, t) {
        h += Math.sin(t * 1.3 + ph) * 1.1 * dt; x += (Math.cos(h) * v + Math.sin(t * 2.4 + ph) * 26) * dt; y += (Math.sin(h) * v + Math.cos(t * 3.1 + ph) * 18) * dt;
        if (y < -40 || x < -60 || x > W + 60) return false;
        var f = .4 + .6 * Math.abs(Math.cos(t * 8 + ph)), s;
        for (s = -1; s < 2; s += 2) {
          at(x, y, h + 1.57, s * f * k, k); cx.globalAlpha = .96;
          cx.fillStyle = c[0]; cx.beginPath(); cx.moveTo(0, -1); cx.bezierCurveTo(6, -20, 24, -19, 21, -6); cx.bezierCurveTo(20, 0, 10, 3, 0, 1); cx.fill();
          cx.fillStyle = c[1]; cx.beginPath(); cx.moveTo(0, 1); cx.bezierCurveTo(14, 2, 18, 10, 12, 15); cx.bezierCurveTo(7, 18, 2, 10, 0, 3); cx.fill();
          cx.fillStyle = '#FFF6DE'; cx.beginPath(); cx.arc(15, -10, 2.6, 0, PI2); cx.arc(10, 10, 1.8, 0, PI2); cx.fill();
        }
        at(x, y, h + 1.57, k); cx.fillStyle = '#33241C'; cx.beginPath(); cx.ellipse(0, 1, 1.6, 8, 0, 0, PI2); cx.fill(); cx.strokeStyle = '#33241C'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, -6); cx.lineTo(-4, -13); cx.moveTo(0, -6); cx.lineTo(4, -13); cx.stroke();
      };
    };
  }
  function balloon(colours, heart) {
    return function (i) {
      var x = rnd(.06, .94) * W, y = H + 50 + i * rnd(40, 90), k = U * rnd(.85, 1.3), c = colours[i % colours.length], ph = R() * 6, v = rnd(46, 74) * (small ? 1 : 1.35);
      return function (dt, t) {
        y -= v * dt; if (y < -130) return false;
        var s = Math.sin(t * 1.1 + ph);
        at(x + s * 16, y, s * .09, k); cx.globalAlpha = .95; cx.strokeStyle = '#E9E2CF'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(0, 24); cx.bezierCurveTo(8 * s, 40, -9 * s, 54, 4 * s, 78); cx.stroke();
        cx.fillStyle = c;
        if (heart) { cx.save(); cx.scale(5.2, 5.2); cx.fill(heartP); cx.restore(); } else { cx.beginPath(); cx.ellipse(0, 0, 19, 24, 0, 0, PI2); cx.fill(); }
        cx.beginPath(); cx.moveTo(0, 22); cx.lineTo(-4, 29); cx.lineTo(4, 29); cx.fill();
        cx.fillStyle = '#FFFFFF'; cx.globalAlpha = .45; cx.beginPath(); cx.ellipse(heart ? -11 : -8, heart ? -13 : -10, 3.6, 7, .5, 0, PI2); cx.fill();
      };
    };
  }
  function ghost(i) {
    var dir = i % 2 ? -1 : 1, k = U * rnd(.8, 1.15), d = -50 - i * 130, y = H * rnd(.2, .62), v = (small ? 40 : 68) * rnd(.9, 1.2), ph = R() * 6;
    return function (dt, t) {
      d += v * dt; if (d > W + 60) return false;
      at(dir > 0 ? d : W - d, y + Math.sin(t * 1.5 + ph) * 26, Math.sin(t * 1.2 + ph) * .13, dir * k * (1 + .04 * Math.sin(t * 4)), k * (1 - .04 * Math.sin(t * 4)));
      cx.globalAlpha = .82 + .12 * Math.sin(t * 2 + ph); stamp(get('ghost'));
    };
  }
  function rabbits() { /* the jade rabbit and two small ones, hopping with a lantern along the foot of the page */
    var dir = R() < .5 ? 1 : -1, d = -40, k = U * (small ? .85 : 1.1);
    return function (dt, t) {
      d += (small ? 72 : 118) * dt; if (d > W + 260 * k) return false;
      for (var i = 2; i >= 0; i--) {
        var q = k * (i ? .62 : 1), x = d - (i ? 30 + i * 62 : 0) * k, a = (x / (58 * q)) % 1, hop = Math.sin(Math.max(0, a) * Math.PI);
        at(dir > 0 ? x : W - x, FLOOR - 4 - hop * 26 * q, 0, dir, 1); cx.rotate(-.22 * Math.cos(Math.max(0, a) * Math.PI)); cx.scale(q * (1 + .05 * hop), q * (1 - .04 * hop)); cx.globalAlpha = 1;
        if (!i) { cx.strokeStyle = '#A9834A'; cx.lineWidth = 2.4; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(12, -18); cx.lineTo(44, -46); cx.stroke(); cx.save(); cx.translate(44, -46); cx.rotate(.25 * Math.cos(t * 5)); cx.fillStyle = '#FFE9AE'; cx.globalAlpha = .22; cx.beginPath(); cx.arc(0, 20, 26, 0, PI2); cx.fill(); cx.globalAlpha = 1; stamp(get('lampion')); cx.restore(); }
        stamp(get('rabbit'));
      }
    };
  }
  function krathongs(i) { /* candles on the river */
    var k = U * rnd(.7, 1), d = -80 - i * rnd(130, 210), v = (small ? 24 : 40) * rnd(.9, 1.1), ph = R() * 6, y = FLOOR - 6 - (i % 3) * 13 * U;
    return function (dt, t) {
      d += v * dt; if (d > W + 90) return false;
      var b = Math.sin(t * 1.4 + ph);
      water(d - 78 * k, d + 78 * k, y + 2, t + ph, k * .8);
      at(d, y - 58 * k, 0, k); cx.fillStyle = '#FFD98A'; cx.globalAlpha = .16 + .05 * Math.sin(t * 9 + ph); cx.beginPath(); cx.arc(0, 0, 34, 0, PI2); cx.fill();
      at(d, y + b * 2, b * .04, k); cx.globalAlpha = 1; stamp(get('krathong'));
    };
  }
  function fountain() { /* Diwali: sparks that spring from the foot of the page */
    var x = W * any([.16, .3, .7, .84]), born = clock, k = small ? .72 : 1;
    return function (dt) {
      var a = clock - born; if (a > 4.6) return false;
      for (var i = some(small ? 170 : 330, dt); i > 0; i--) spark(x, FLOOR, rnd(-78, 78) * k, -rnd(330, 560) * k * Math.min(1, a * 1.6 + .25), any(['#FFE3A0', '#F6B347', '#F0873A', '#FFF6D8']), { last: 1.5, w: 1.9, g: 390, drag: .35, tail: .045, kind: 'twinkle' });
    };
  }
  function splash() { /* Songkran: two throws of water that cross */
    var born = clock, k = small ? .78 : 1.2;
    return function (dt) {
      var a = clock - born; if (a > 1.1) return false;
      for (var s = -1; s < 2; s += 2) for (var i = some(small ? 130 : 260, dt); i > 0; i--) spark(s < 0 ? -10 : W + 10, H * .72 + rnd(-14, 14), -s * rnd(170, small ? 340 : 720), -rnd(250, 470) * k, any(['#A9E3EE', '#D8F4F8', '#7CCBDC', '#FFFFFF']), { kind: 'drop', w: rnd(1.6, 5.4) * (small ? .8 : 1), g: 520, drag: .12, last: 2 });
    };
  }
  function puff() { /* Holi: a handful of powder thrown in the air */
    var x = W * rnd(.12, .88), y = H * rnd(.2, .7), c = any(INK.powder), i, a, v, n = small ? 20 : 32;
    for (i = 0; i < n; i++) { a = R() * PI2; v = rnd(20, small ? 150 : 250); spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, c, { kind: 'puff', w: rnd(9, 26) * U, drag: 2.6, g: 20, last: rnd(1.6, 2.8) }); }
    for (i = 0; i < n * 1.4; i++) { a = R() * PI2; v = rnd(80, small ? 260 : 420); spark(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, c, { kind: 'drop', w: rnd(1, 2.6), drag: 1.9, g: 90, last: rnd(1.1, 2) }); }
    return function () { return false; };
  }
  function gust() { /* cherry blossom: the wind picks up and brings a cloud of petals */
    var born = clock, dir = R() < .5 ? 1 : -1, extra = [], n = small ? 34 : 80, i;
    for (i = 0; i < n; i++) extra.push({ x: -rnd(0, W * .8), y: rnd(-.1, .75) * H, v: rnd(210, 380) * (small ? .7 : 1.2), z: rnd(.7, 1.35), p: R() * 6.3, s: rnd(1, 2.4), c: any(INK.sakura) });
    return function (dt, t) {
      var a = clock - born; wind = dir * 150 * Math.max(0, Math.sin(Math.min(1, a / 4.5) * Math.PI));
      extra = extra.filter(function (e) {
        e.x += e.v * dt; e.y += (34 + Math.sin(t * 2 + e.p) * 60) * dt; if (e.x > W + 30) return false;
        at(dir > 0 ? e.x : W - e.x, e.y, t * 3 * (e.p > 3 ? 1 : -1) + e.p, e.z * 1.25, e.z * 1.25 * (.4 + .6 * Math.abs(Math.cos(t * e.s * 2 + e.p)))); cx.globalAlpha = .95; cx.fillStyle = e.c; cx.fill(sakuraP);
        return true;
      });
      if (!extra.length && a > 4.5) { wind = 0; return false; }
    };
  }

  /* ---------- the moment of each theme ---------- */
  var SCENES = {
    fireworks: function () { return [works(['#F3C65A', '#FFF1C4', '#8FB8F0', '#F08CB4', '#9BE0C0'], ['peony', 'willow', 'ring', 'star', 'peony', 'willow'], 3.2)]; },
    newyear: function () { return [works(['#E8281C', '#F3C65A', '#FF7A4A', '#FFE3A0'], ['peony', 'willow', 'ring', 'peony'], 3.4), passes(3.2, 24, dragon)]; },
    flagworks: function () { return [works(['#2F6FE0', '#FFFFFF', '#E3303E'], ['peony', 'ring', 'star', 'peony'], 3.2)]; },
    lovebirds: function () { return [works(['#E8405A', '#F7A6B8'], ['heart'], 6), passes(1.6, 13, flock(small ? 4 : 7, balloon(['#D5394A', '#F2A9A6', '#B3202F', '#F7D3D6'], true)))]; },
    colours: function () { return [passes(.7, 1.5, puff)]; },
    gust: function () { return [passes(1.2, 13, gust)]; },
    doves: function () { return [passes(.9, 17, flock(small ? 3 : 6, dove))]; },
    splash: function () { return [passes(1, 5.5, splash)]; },
    boat: function () { return [passes(1, small ? 17 : 20, boat)]; },
    planes: function () { return [passes(.9, 15, flock(small ? 2 : 3, plane))]; },
    butterflies: function () { return [passes(.6, 11, flock(small ? 4 : 7, butterfly([['#B45FC0', '#E3A3DE'], ['#F08CB4', '#FBD3E0'], ['#7E6BD0', '#C5B8F0']])))]; },
    garden: function () { return [passes(.6, 12, flock(small ? 3 : 6, butterfly([['#F0B62F', '#F7DE9A'], ['#FFFFFF', '#DDEBC8'], ['#EE7F2B', '#F9C48A']])))]; },
    balloons: function () { return [passes(.5, 9, flock(small ? 5 : 9, balloon(['#D9432F', '#F0B323', '#3E9BD1', '#4FA06A', '#EE8C2F', '#B66BB4'])))]; },
    rabbits: function () { return [passes(1, small ? 18 : 22, rabbits)]; },
    sparklers: function () { return [works(['#F6B347', '#E5317F', '#7FD4C0', '#C78CF0'], ['peony', 'ring', 'willow'], 4.5), passes(.8, 5.5, fountain)]; },
    ghosts: function () { return [passes(.9, 15, flock(small ? 2 : 4, ghost))]; },
    river: function () { return [passes(.3, small ? 26 : 34, flock(small ? 3 : 7, krathongs))]; },
    sleigh: function () { return [passes(1.2, small ? 18 : 22, sleigh)]; }
  };

  /* ---------- the clockwork ---------- */
  var slow = 0, frames = 0, sum = 0;
  function size() {
    small = window.innerWidth <= 720; W = window.innerWidth; H = window.innerHeight; U = small ? .8 : Math.min(1.3, Math.max(.9, W / 1280));
    FLOOR = H - (small && document.querySelector('.has-dock, .has-cart') ? 84 : 14); /* what walks or floats does it above the bar of the phone */
    dpr = Math.min(window.devicePixelRatio || 1, [small ? 1.6 : 1.75, 1.25, 1][slow]);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  /* pace: a device that cannot keep up gets a lighter picture, twice at most */
  function pace(ms) {
    if (ms > 120) return;
    sum += ms; if (++frames < 90) return;
    if (sum / frames > 26 && slow < 2) { slow++; MOST = [900, 480, 260][slow]; bits.length = Math.ceil(bits.length * .65); size(); }
    frames = sum = 0;
  }
  function frame(now) {
    raf = 0;
    if (dead) return;
    var ms = last ? now - last : 16, dt = Math.min(ms / 1000, .05), i, b;
    if (last) pace(ms);
    last = now; clock += dt;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.clearRect(0, 0, cv.width, cv.height);
    for (i = 0; i < bits.length; i++) {
      b = bits[i]; b.x += (b.vx + wind * b.z) * dt; b.y += b.vy * dt;
      if (up ? b.y < -24 : b.y > H + 24) bits[i] = b = bit(false);
      else if (b.x < -50 || b.x > W + 50) { if (kind === 'bats') bits[i] = b = bit(false); else b.x = b.x < 0 ? W + 40 : -40; }
      drawBit(b, clock);
    }
    for (i = 0; i < acts.length; i++) acts[i](dt, clock);
    drawSparks(dt, clock);
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && !dead && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function hush() { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else go(); }
  function stop() { dead = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', hush); cv.remove(); }
  size();
  var acts = SCENES[scene] ? SCENES[scene]() : [];
  for (var i = Math.round(how[small ? 0 : 1] * [0, .5, 1, 1.7][amount || 2]); i > 0; i--) bits.push(bit(true));
  window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', hush);
  go();
  return stop;
};
