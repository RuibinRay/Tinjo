/* Tin Jo — the friends of the children's menus: the food of the house with arms, legs and a face.
   TINJO_PALS() draws them in colour, TINJO_PALS(true) in black lines to colour in. Flat shapes only, so
   carta-pdf.js keeps them sharp. Each one is about 120 wide, centred on 0,0, and stands on y = 54. */
window.TINJO_PALS = function (line) {
  'use strict';
  var ink = line ? '#1E1E1E' : '#54291B', W = line ? 3 : 3.8, END = ' stroke-linejoin="round" stroke-linecap="round"/>';
  function r(v) { return Math.round(v * 10) / 10; }
  function tint(c) { return line ? '#FFFFFF' : c; }
  function b(d, c, w) { return '<path d="' + d + '" fill="' + tint(c) + '" stroke="' + ink + '" stroke-width="' + (w || W) + '"' + END; } /* a shape with its outline */
  function s(d, c) { return line ? '' : '<path d="' + d + '" fill="' + c + '"/>'; } /* a light or a shade: only in colour */
  function l(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (line || !c ? ink : c) + '" stroke-width="' + (line && c ? 1.8 : w || W) + '"' + END; }
  function tube(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="' + (w + 5) + '"' + END + '<path d="' + d + '" fill="none" stroke="' + tint(c) + '" stroke-width="' + w + '"' + END; } /* a noodle, a straw, a chopstick */
  function e(x, y, rx, ry, c, w, turn) { return '<ellipse' + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : '') + ' cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="' + tint(c) + '" stroke="' + ink + '" stroke-width="' + (w || W) + '"/>'; }
  function o(x, y, rx, ry, c, turn) { return line ? '' : '<ellipse' + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : '') + ' cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="' + c + '"/>'; }
  function black(x, y, rx, ry, turn, c) { return '<ellipse' + (turn ? ' transform="rotate(' + turn + ' ' + x + ' ' + y + ')"' : '') + ' cx="' + r(x) + '" cy="' + r(y) + '" rx="' + r(rx) + '" ry="' + r(ry) + '" fill="' + (c || ink) + '"/>'; }
  function at(x, y, k, body, turn) { return '<g transform="translate(' + r(x) + ' ' + r(y) + ')' + (turn ? ' rotate(' + turn + ')' : '') + ' scale(' + (k || 1) + ')">' + body + '</g>'; }

  /* ---------- the face: two eyes far apart, a small mouth, pink cheeks ---------- */
  function eye(x, y, k) { return black(x, y, 4.6 * k, 6 * k) + black(x + 1.5 * k, y - 2.2 * k, 1.8 * k, 1.9 * k, 0, '#FFFFFF') + black(x - 1.4 * k, y + 2.3 * k, .9 * k, .9 * k, 0, '#FFFFFF'); }
  function face(x, y, k, mood, wide) {
    k = k || 1; var g = (wide || 17) * k, h = '', w = 3.1 * k, arc = function (cx) { return l('M' + r(cx - 6 * k) + ' ' + r(y + 2 * k) + 'Q' + r(cx) + ' ' + r(y - 7 * k) + ' ' + r(cx + 6 * k) + ' ' + r(y + 2 * k), w); };
    [-1, 1].forEach(function (d) { h += '<ellipse cx="' + r(x + d * (g + 11 * k)) + '" cy="' + r(y + 8.5 * k) + '" rx="' + r(6.6 * k) + '" ry="' + r(4.3 * k) + '" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F98C93') + '"/>'; });
    h += mood === 'joy' ? arc(x - g) + arc(x + g) : mood === 'wink' ? eye(x - g, y, k) + arc(x + g) : eye(x - g, y, k) + eye(x + g, y, k);
    if (mood === 'open' || mood === 'joy') h += '<path d="M' + r(x - 7 * k) + ' ' + r(y + 4.5 * k) + 'H' + r(x + 7 * k) + 'C' + r(x + 7 * k) + ' ' + r(y + 17 * k) + ' ' + r(x - 7 * k) + ' ' + r(y + 17 * k) + ' ' + r(x - 7 * k) + ' ' + r(y + 4.5 * k) + 'Z" fill="' + (line ? '#FFFFFF' : '#C5384C') + '" stroke="' + ink + '" stroke-width="' + r(w) + '"' + END;
    else if (mood === 'oh') h += black(x, y + 8 * k, 3.4 * k, 4.2 * k);
    else h += l('M' + r(x - 5.5 * k) + ' ' + r(y + 5 * k) + 'Q' + r(x) + ' ' + r(y + 12.5 * k) + ' ' + r(x + 5.5 * k) + ' ' + r(y + 5 * k), w);
    return h;
  }
  function feet(x, y, c) { return e(-x, y || 50, 10, 6.5, c) + e(x, y || 50, 10, 6.5, c); }
  function arms(x, y, up) { return up === 'up' ? l('M' + -x + ' ' + y + 'q-13 -3 -15 -19') + l('M' + x + ' ' + y + 'q13 -3 15 -19') : up === 'hi' ? l('M' + -x + ' ' + y + 'q-10 4 -13 14') + l('M' + x + ' ' + y + 'q13 -3 15 -19') : l('M' + -x + ' ' + y + 'q-10 3 -13 13') + l('M' + x + ' ' + y + 'q10 3 13 13'); }

  /* ---------- China ---------- */
  function dumpling(mood, arm) {
    var h = '', i, a, n = 9;
    for (i = 0; i < n; i++) { a = Math.PI * (1.06 + i * .88 / (n - 1)); h += e(r(61 * Math.cos(a)), r(18 + 58 * Math.sin(a)), 9.5, 9.5, '#FFFBF0'); }
    h = feet(20, 49, '#FFF1D4') + h + b('M-60 18C-60 -16 -32 -38 0 -38C32 -38 60 -16 60 18C60 40 32 48 0 48C-32 48 -60 40 -60 18Z', '#FFF3DA') + s('M-57 24C-50 38 -28 41 0 41C28 41 50 38 57 24C55 40 32 46 0 46C-32 46 -55 40 -57 24Z', '#F6DCB0');
    for (i = 1; i < n - 1; i++) { a = Math.PI * (1.06 + i * .88 / (n - 1)); h += l('M' + r(59 * Math.cos(a)) + ' ' + r(18 + 55 * Math.sin(a)) + 'L' + r(48 * Math.cos(a)) + ' ' + r(18 + 42 * Math.sin(a)), 2.4, '#D9AE78'); }
    return arms(58, 22, arm || 'up') + h + face(0, 13, 1.05, mood);
  }
  function bao(mood, arm) {
    return arms(52, 20, arm || 'hi') + feet(18, 49, '#FFF6E6') + b('M-55 20C-60 -14 -34 -34 -11 -41C-6 -50 6 -50 11 -41C34 -34 60 -14 55 20C52 42 28 47 0 47C-28 47 -52 42 -55 20Z', '#FFFDF7') + s('M-52 26C-46 38 -26 40 0 40C26 40 46 38 52 26C49 41 28 45 0 45C-28 45 -49 41 -52 26Z', '#EFE0CC') +
      l('M-2 -42C-6 -30 -18 -23 -31 -21M-1 -41C-2 -30 -7 -23 -13 -17M2 -42C6 -30 18 -23 31 -21M1 -41C2 -30 7 -23 13 -17', 2.6, '#CDB79F') + e(0, -45, 5, 4.4, '#E8505B', 2.6) + face(0, 11, 1.05, mood);
  }
  function lantern(k) { /* hung from 0,-60 */
    return l('M0 -62V-46', 2.6) + b('M-14 -48H14V-40H-14Z', '#F4C04A') + e(0, -8, 38, 33, '#E8505B') + l('M0 -41C-20 -30 -20 14 0 25M0 -41C20 -30 20 14 0 25', 2.6, '#B93441') + (k ? face(0, -10, .95, k) : '') + b('M-14 24H14V32H-14Z', '#F4C04A') + l('M-6 33V50M0 33V56M6 33V50', 2.6, '#D99A1C');
  }

  /* ---------- Japan ---------- */
  function nigiri(mood) {
    return arms(50, 28, 'down') + feet(20, 50, '#FFFFFF') + b('M-48 6C-60 10 -60 48 -44 48H44C60 48 60 10 48 6Z', '#FFFFFF') + s('M-54 34C-52 44 -48 46 -44 46H44C48 46 52 44 54 34C46 41 30 41 0 41S-46 41 -54 34Z', '#E9E4DC') +
      b('M-63 7C-66 -24 -38 -37 0 -37C38 -37 66 -24 63 7C62 18 50 17 40 12C22 4 -22 4 -40 12C-50 17 -62 18 -63 7Z', '#FF9C70') + l('M-38 -26C-46 -15 -48 -6 -46 3M-14 -32C-20 -22 -22 -12 -21 -3M12 -32C7 -22 5 -13 6 -4M37 -26C32 -17 31 -8 32 0', 4.2, '#FFD6BF') + face(0, 25, .92, mood);
  }
  function maki(mood, arm) {
    return arms(46, 14, arm || 'up') + feet(18, 50, '#3C5B4A') + e(0, 0, 50, 48, '#3C5B4A') + e(0, 0, 40, 38, '#FFFFFF', 2.6) + b('M-17 -27H1V-10H-17Z', '#FF9C70', 2.6) + b('M1 -30C14 -30 18 -20 16 -10H1Z', '#A7D26A', 2.6) + face(0, 7, .95, mood, 16);
  }
  function onigiri(mood, arm) {
    return arms(49, 16, arm || 'hi') + feet(20, 51, '#FFFFFF') + b('M0 -50C16 -50 22 -39 30 -24L52 13C62 32 54 48 35 48H-35C-54 48 -62 32 -52 13L-30 -24C-22 -39 -16 -50 0 -50Z', '#FFFFFF') + s('M-54 28C-52 42 -44 46 -35 46H35C44 46 52 42 54 28C48 38 40 40 20 40H-20C-40 40 -48 38 -54 28Z', '#ECE6DC') + b('M-20 21C-20 19 20 19 20 21V48H-20Z', '#3C5B4A') + face(0, -2, 1, mood);
  }

  /* ---------- bowls ---------- */
  function bowl(c, dark, inside, mood, band) {
    return inside + b('M-19 48H19L16 56H-16Z', dark) + b('M-57 -4H57C57 28 36 50 15 50H-15C-36 50 -57 28 -57 -4Z', c) + s('M-51 18C-42 40 -28 47 -15 47H15C28 47 42 40 51 18C38 36 22 40 0 40S-38 36 -51 18Z', dark) + (band || '') + b('M-59 -11H59C64 -11 64 1 59 1H-59C-64 1 -64 -11 -59 -11Z', c) + face(0, 18, 1, mood);
  }
  function rice(mood) { /* fried rice with egg and scallions */
    var g = '', i, x, y, d = [[-34, -18], [-22, -32], [-8, -44], [10, -46], [26, -34], [38, -20], [-14, -20], [4, -26], [20, -16], [-30, -26], [0, -36], [30, -24], [-42, -14], [12, -34], [-4, -14]];
    for (i = 0; i < d.length; i++) { x = d[i][0]; y = d[i][1]; g += '<g transform="translate(' + x + ' ' + y + ') rotate(' + (i * 47 % 180) + ')">' + (line ? '<rect x="-3.5" y="-1.7" width="7" height="3.4" rx="1.7" fill="#FFFFFF" stroke="' + ink + '" stroke-width="1.2"/>' : '<rect x="-4" y="-1.9" width="8" height="3.8" rx="1.9" fill="#FFF6DC"/>') + '</g>'; }
    return bowl('#79C6EA', '#4BA3CC', b('M-51 -6C-54 -36 -30 -57 0 -57C30 -57 54 -36 51 -6Z', '#FFDF94') + g + b('M-34 -36C-28 -44 -16 -42 -16 -34C-16 -27 -30 -25 -34 -36Z', '#FFC928', 2.4) + b('M14 -52C22 -56 32 -48 26 -42C20 -37 10 -44 14 -52Z', '#FFC928', 2.4) + b('M8 -18C14 -24 25 -20 22 -13C19 -8 6 -10 8 -18Z', '#FFC928', 2.4) +
      [[-4, -50], [36, -30], [-24, -16], [-2, -28]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="#FFFFFF" stroke="' + (line ? ink : '#6DB543') + '" stroke-width="' + (line ? 1.6 : 3) + '"/>'; }).join(''), mood || 'smile');
  }
  function noodles(mood) {
    return bowl('#FF8D86', '#E4645F', tube('M58 -84L18 -20M74 -76L32 -14', 3.2, '#D79A5B') + b('M-51 -6C-52 -32 -30 -46 0 -46C30 -46 52 -32 51 -6Z', '#FFE08C') + l('M-44 -10C-40 -26 -24 -36 -6 -38M-32 -9C-28 -20 -14 -28 4 -28M-18 -9C-12 -17 2 -20 14 -18M10 -38C26 -36 40 -26 44 -10M18 -27C28 -24 34 -17 35 -10', 2.8, '#E9AE3B') +
      e(-25, -31, 16, 13, '#FFFFFF', 0, -18) + '<ellipse transform="rotate(-18 -25 -31)" cx="-24" cy="-31" rx="8" ry="7" fill="' + tint('#FFB52E') + '" stroke="' + ink + '" stroke-width="2.2"/>' + e(12, -40, 13, 11.5, '#FFFFFF', 3) + l('M12 -40C15 -44 19 -39 14 -36C8 -33 4 -40 8 -45', 2.6, '#F2708A'), mood || 'open');
  }

  /* ---------- the rest of Asia ---------- */
  function samosa(mood) { /* India */
    return arms(47, 20, 'hi') + feet(20, 51, '#EFB65F') + b('M0 -48C8 -48 12 -42 17 -34L54 30C61 43 53 50 40 50H-40C-53 50 -61 43 -54 30L-17 -34C-12 -42 -8 -48 0 -48Z', '#EFB65F') + s('M-56 34C-54 45 -48 48 -40 48H40C48 48 54 45 56 34C46 41 24 42 0 42S-46 41 -56 34Z', '#D8953A') + l('M15 -38L10 -31M25 -22L18 -17M34 -6L27 -1M43 9L36 14M51 24L43 28', 2.8, '#B9742A') + s('M-14 -28C-10 -36 -6 -40 0 -41C-5 -33 -10 -24 -17 -14C-20 -11 -23 -13 -21 -17Z', '#FAD793') + face(-2, 11, 1.02, mood);
  }
  function roll(mood) { /* a fresh roll, Vietnam */
    return feet(22, 46, '#F4FAEC') + b('M-42 -26H38C58 -26 58 44 38 44H-42C-62 44 -62 -26 -42 -26Z', '#F1F8E6') + s('M-46 -20H34C40 -20 42 -12 42 -6H-54C-54 -12 -52 -20 -46 -20Z', '#C4E59C') + s('M-40 -6C-30 -16 -16 -14 -10 -6ZM0 -6C10 -16 24 -14 30 -6Z', '#FFB59A') + l('M-30 -13L-28 -7M-20 -13L-18 -7M10 -13L12 -7M20 -13L22 -7', 2.2, '#F08A68') + e(38, 9, 15, 35, '#FFFFFF') + e(38, 9, 9, 25, '#A6D86F', 2.6) + s('M33 2C36 -6 42 -4 42 3C42 9 34 9 33 2Z', '#FF9F43') + s('M33 18C36 11 42 13 42 19C42 25 34 25 33 18Z', '#FFB59A') + face(-13, 14, 1, mood);
  }
  function coconut(mood) { /* Thailand */
    return feet(19, 50, '#9ACB56') + b('M-46 -8C-54 30 -28 50 0 50C28 50 54 30 46 -8Z', '#9ACB56') + s('M-46 16C-41 38 -22 48 0 48C22 48 41 38 46 16C35 34 18 40 0 40S-35 34 -46 16Z', '#77AC38') + e(0, -9, 46, 17, '#FFFFFF') + e(0, -8, 33, 10, '#DDF3F6', 2.6) + tube('M10 -8L20 -58L36 -64', 4.6, '#F2708A') + face(0, 23, 1, mood);
  }
  function kimchi(mood) { /* its jar, Korea */
    return arms(48, 14, 'up') + feet(18, 51, '#C07A45') + b('M-28 -26C-58 -14 -54 40 -28 50H28C54 40 58 -14 28 -26Z', '#C98549') + s('M-49 22C-46 38 -38 45 -28 48H28C38 45 46 38 49 22C40 36 24 40 0 40S-40 36 -49 22Z', '#A9652F') + b('M-24 -36C-40 -46 -34 -62 -20 -58C-18 -72 0 -72 4 -60C16 -70 34 -60 28 -46C34 -42 28 -34 24 -34Z', '#A5D66F') + l('M-12 -38C-12 -48 -8 -54 -4 -58M10 -38C12 -46 14 -50 18 -54', 2.6, '#E8505B') + b('M-36 -38H36C40 -38 40 -26 36 -26H-36C-40 -26 -40 -38 -36 -38Z', '#8E5230') + face(0, 9, 1.05, mood);
  }

  /* ---------- what a child can choose ---------- */
  function chicken(mood) {
    return '<g transform="translate(0 -7) scale(.9)"><g transform="rotate(16)">' + b('M-7 34V56C-17 54 -21 66 -11 70C-10 76 -2 77 0 71C2 77 10 76 11 70C21 66 17 54 7 56V34Z', '#FFF8EA') + b('M0 -58C38 -58 52 -28 46 0C41 24 22 32 10 42C6 46 -6 46 -10 42C-22 32 -41 24 -46 0C-52 -28 -38 -58 0 -58Z', '#E39A45') + s('M-34 -28C-32 -42 -18 -50 -6 -50C-14 -44 -26 -38 -28 -22C-29 -16 -36 -18 -34 -28Z', '#F6C583') + s('M44 -4C40 20 22 28 10 38C6 42 -6 42 -10 38C10 32 32 20 44 -4Z', '#C67A2B') +
      l('M22 -44l4 -3M34 -30l5 -1M12 -52l1 -4M36 -12l5 1', 2.8, '#B9691F') + '</g>' + face(1, -14, 1.12, mood) + '</g>';
  }
  function tofu(mood) {
    return arms(44, 18, 'down') + feet(18, 50, '#FFF0C9') + b('M28 -20L50 -40V20L28 48Z', '#D9973B') + b('M-46 -20L-22 -42H50L30 -18H-46Z', '#F1BE66') + b('M-46 -14C-46 -19 -44 -21 -39 -21H25C30 -21 32 -19 32 -14V41C32 46 30 48 25 48H-39C-44 48 -46 46 -46 41Z', '#FFF0C9') + s('M-44 34C-44 45 -43 46 -39 46H25C29 46 30 45 30 34C28 39 24 40 18 40H-32C-39 40 -42 39 -44 34Z', '#F0D49A') +
      l('M-14 -34l8 0M6 -30l8 -1M22 -35l7 0', 3.4, '#5FA83F') + face(-7, 9, 1, mood || 'joy');
  }
  function potato(mood) {
    return arms(48, 12, 'up') + feet(20, 48, '#E9BC72') + b('M-50 4C-56 -28 -26 -46 8 -44C40 -42 58 -16 50 14C44 40 14 48 -12 46C-36 43 -47 24 -50 4Z', '#EFC27A') + s('M46 18C38 38 14 45 -12 43C-30 41 -40 30 -45 16C-32 34 -14 36 8 34C26 32 38 28 46 18Z', '#D9A04F') + s('M-38 -14C-34 -28 -20 -36 -8 -37C-18 -30 -28 -22 -31 -12C-32 -7 -40 -7 -38 -14Z', '#F9DCA4') +
      b('M-9 -53L13 -57L18 -40L-4 -35Z', '#FFE681') + l('M-24 -42l3 5M28 -40l-2 5M36 -30l-4 4M-34 -30l5 2', 3, '#5FA83F') + '<g fill="' + (line ? ink : '#B47B33') + '"><circle cx="34" cy="-6" r="1.9"/><circle cx="-36" cy="8" r="1.9"/><circle cx="30" cy="26" r="1.9"/><circle cx="-26" cy="32" r="1.9"/></g>' + face(0, 5, 1.05, mood || 'wink');
  }
  function plate(mood) { return feet(20, 50, '#FFFFFF') + e(0, 4, 56, 46, '#FFFFFF') + e(0, 4, 42, 34, '#FFF3DA', 2.4) + face(0, 0, 1, mood); } /* for anything new the kitchen adds */

  /* ---------- the vegetables ---------- */
  function broccoli(mood) {
    return arms(17, 28, 'down') + b('M-17 0H17L15 44C14 55 -14 55 -15 44Z', '#C6E48D') + b('M-42 4C-62 2 -64 -25 -44 -30C-44 -51 -16 -60 0 -47C16 -60 44 -51 44 -30C64 -25 62 2 42 4C34 15 14 12 0 7C-14 12 -34 15 -42 4Z', '#74C055') + s('M-40 1C-56 0 -58 -16 -48 -22C-46 -8 -26 -2 0 -2S46 -8 48 -22C58 -16 56 0 40 1C32 11 14 8 0 4C-14 8 -32 11 -40 1Z', '#57A33C') + l('M-28 -38q5 -7 12 -5M16 -42q7 -4 12 2M-50 -16q0 -5 4 -7', 2.8, '#4B9333') + face(0, -18, 1, mood);
  }
  function carrot(mood) {
    return arms(25, 0, 'up') + b('M-6 -30C-18 -36 -26 -52 -20 -60C-10 -60 -4 -46 -2 -34ZM6 -30C18 -36 26 -52 20 -60C10 -60 4 -46 2 -34Z', '#74C055') + b('M0 -30C-9 -42 -9 -60 0 -68C9 -60 9 -42 0 -30Z', '#8FD06B') + b('M-27 -14C-28 -34 28 -34 27 -14C25 14 9 54 0 54C-9 54 -25 14 -27 -14Z', '#FF9F43') + l('M-23 12h11M22 18H12M-15 33h8', 2.8, '#E17A1C') + face(0, -9, .85, mood, 13);
  }
  function peas(mood) { /* an edamame pod */
    return b('M-64 4C-50 -22 -24 -14 -20 -18C-10 -26 10 -26 20 -18C24 -14 50 -22 64 4C52 28 26 22 20 25C10 31 -10 31 -20 25C-26 22 -52 28 -64 4Z', '#8FCB5B') + e(-31, 3, 15, 14.5, '#B7E283', 2.8) + e(31, 3, 15, 14.5, '#B7E283', 2.8) + e(0, 3, 19, 18, '#B7E283', 2.8) + face(0, 1, .55, mood || 'joy') + black(-35, 2, 2, 2.6) + black(-26, 2, 2, 2.6) + black(27, 2, 2, 2.6) + black(36, 2, 2, 2.6) + l('M-33 7q2.5 3 5 0M29 7q2.5 3 5 0', 1.8);
  }

  /* ---------- something sweet ---------- */
  function flan(mood) {
    return e(0, 43, 62, 11, '#FFFFFF') + b('M-32 -26C-32 -36 32 -36 32 -26L45 30C46 45 -46 45 -45 30Z', '#FFE38F') + s('M-42 28C-42 42 42 42 42 28C32 35 18 36 0 36S-32 35 -42 28Z', '#F2C75C') + b('M-32 -26C-33 -37 33 -37 32 -26L35 -11C32 0 25 -11 19 -5C13 3 6 -8 0 -4C-6 3 -13 -8 -19 -5C-25 0 -32 -11 -35 -11Z', '#B9652F') + s('M-26 -27C-22 -32 -8 -33 2 -32C-8 -29 -18 -27 -22 -22C-25 -19 -28 -23 -26 -27Z', '#DB9157') + e(0, -39, 8, 7.5, '#E8505B', 3) + l('M1 -46q2 -9 9 -11', 2.6) + face(0, 13, 1.02, mood);
  }
  function icecream(mood) {
    return b('M30 -46L52 -66L58 -59L38 -36Z', '#E9B263') + e(-21, -8, 25, 24, '#F7A9BE') + e(21, -8, 25, 24, '#C9E8A6') + e(0, -34, 28, 26, '#FFF0C9') + b('M-41 8H41C43 8 44 14 41 15L28 48C25 56 -25 56 -28 48L-41 15C-44 14 -43 8 -41 8Z', '#8FD3EC') + s('M-32 34C-27 46 -26 51 0 51S27 46 32 34C20 42 10 43 0 43S-20 42 -32 34Z', '#62B2D0') + l('M-10 -54l4 3M12 -50l5 -2M16 -38l4 3M-18 -40l-4 -3', 3, '#F2708A') + face(0, -34, .8, 'joy', 12) + face(0, 27, .8, mood || 'smile');
  }
  function banana(mood) {
    return b('M-50 -40C-44 -48 -33 -45 -33 -36C-30 -4 -4 14 34 10C44 8 54 18 47 28C20 60 -48 48 -54 -26C-55 -32 -54 -36 -50 -40Z', '#FFDB4D') + s('M46 24C20 54 -42 44 -50 -20C-36 26 8 40 46 24Z', '#EDB82C') + b('M-50 -40C-46 -46 -36 -46 -33 -37L-36 -32C-42 -36 -48 -34 -53 -30C-54 -34 -53 -37 -50 -40Z', '#7C4A25', 2.8) + b('M36 10C46 8 53 18 47 28L40 30C43 24 41 16 34 14Z', '#7C4A25', 2.8) + '<g transform="rotate(28 -10 16)">' + face(-10, 14, .85, mood || 'joy', 14) + '</g>';
  }
  function apple(mood) {
    return arms(48, 10, 'up') + feet(18, 50, '#F0606A') + b('M0 -30C-18 -46 -54 -38 -52 0C-50 34 -26 52 -10 47C-4 45 4 45 10 47C26 52 50 34 52 0C54 -38 18 -46 0 -30Z', '#F0606A') + s('M48 8C42 34 24 48 10 44C4 42 -4 42 -10 44C-22 47 -40 34 -46 14C-32 34 -8 38 8 36C26 34 40 24 48 8Z', '#CC3E4B') + s('M-40 -10C-40 -24 -28 -32 -18 -30C-26 -26 -32 -20 -33 -9C-34 -3 -40 -4 -40 -10Z', '#FF9A9F') + l('M0 -30C0 -40 3 -48 9 -54') + b('M6 -44C14 -60 32 -58 38 -52C32 -40 18 -36 6 -44Z', '#74C055') + face(0, 5, 1.05, mood);
  }
  function lychee(mood) {
    var h = '', i, q = [[-30, 24], [-16, 34], [0, 38], [16, 34], [30, 24], [-22, 20], [-8, 26], [8, 26], [22, 20]];
    for (i = 0; i < q.length; i++) h += l('M' + (q[i][0] - 4) + ' ' + q[i][1] + 'q4 -6 8 0', 2.4, '#B72E48');
    return feet(18, 50, '#E4506B') + e(0, 0, 47, 47, '#FFF9F7') + b('M-46 8C-34 0 -24 14 -12 7C-4 2 4 14 14 7C24 0 34 12 46 8C46 32 26 47 0 47C-26 47 -46 32 -46 8Z', '#E4506B') + h + l('M0 -47C0 -54 3 -58 8 -62') + b('M5 -52C14 -66 30 -64 36 -58C30 -48 16 -44 5 -52Z', '#74C055') + face(0, -14, 1, mood);
  }
  function passion(mood) {
    var h = '', i, a; for (i = 0; i < 11; i++) { a = i * Math.PI * 2 / 11 + .3; h += '<ellipse transform="translate(' + r(25 * Math.cos(a)) + ' ' + r(25 * Math.sin(a)) + ') rotate(' + r(a * 57.3) + ')" rx="4.2" ry="2.6" fill="' + ink + '"/>'; }
    return feet(18, 51, '#8E5BB0') + e(0, 0, 50, 50, '#8E5BB0') + e(0, 0, 41, 41, '#FFF3DC', 2.6) + e(0, 0, 34, 34, '#FFC93F', 2.6) + h + e(0, 1, 19, 17, '#FFD970', .1) + face(0, -2, .72, mood, 9);
  }

  /* ---------- something fresh ---------- */
  function glass(c, dark, mood, slice) { /* the colour of the drink; slice: what sits on the rim */
    return tube('M4 -20L20 -76L38 -80', 4.6, '#F2708A') + b('M-34 -42H34L27 46C26 56 -26 56 -27 46Z', '#EFFAFD') + b('M-31 -20C-20 -26 -10 -14 0 -20S20 -26 31 -20L26 45C25 52 -25 52 -26 45Z', c, 2.8) + s('M-28 26L-26 45C-25 51 25 51 26 45L28 26C18 38 10 40 0 40S-18 38 -28 26Z', dark) + e(-31, -44, 17, 17, slice || c) + '<circle cx="-31" cy="-44" r="11.5" fill="' + tint('#FFF9E0') + '" stroke="' + ink + '" stroke-width="' + (line ? 1.6 : .1) + '"/>' + l('M-31 -54V-34M-41 -44H-21M-38 -51L-24 -37M-24 -51L-38 -37', 2.2, dark) +
      b('M18 -44C18 -58 32 -60 38 -56C38 -46 28 -40 18 -44Z', '#74C055', 2.8) + face(0, 12, 1, mood);
  }
  function lemonade(m) { return glass('#DDF09A', '#B5D35A', m || 'smile', '#A9D552'); }
  function orange(m) { return glass('#FFC163', '#F09A2B', m || 'joy', '#FFA53A'); }
  function sunny(m) { return glass('#FFDD63', '#F0B429', m || 'open', '#FFC93F'); }
  function berry(m) { return glass('#F47C93', '#D44A67', m || 'wink', '#E8505B'); }

  /* ---------- the animals ---------- */
  function pandaHead(mood) { /* 170 wide, 140 high, centred on 0,0 */
    var D = line ? '#FFFFFF' : '#3A2B33';
    return e(-58, -50, 25, 25, D) + e(58, -50, 25, 25, D) + b('M-84 8C-88 -40 -50 -66 0 -66C50 -66 88 -40 84 8C80 50 46 64 0 64C-46 64 -80 50 -84 8Z', '#FFFFFF') + s('M-80 22C-72 52 -42 60 0 60S72 52 80 22C66 46 36 50 0 50S-66 46 -80 22Z', '#EDE6EA') + e(-34, 0, 19, 24, D, 0, 24) + e(34, 0, 19, 24, D, 0, -24) +
      '<circle cx="-31" cy="0" r="9.5" fill="#FFFFFF"' + (line ? ' stroke="' + ink + '" stroke-width="2.2"' : '') + '/><circle cx="31" cy="0" r="9.5" fill="#FFFFFF"' + (line ? ' stroke="' + ink + '" stroke-width="2.2"' : '') + '/>' + black(-30, 1, 6.4, 7.2, 0, '#1E1518') + black(30, 1, 6.4, 7.2, 0, '#1E1518') + black(-27.6, -2, 2.5, 2.5, 0, '#FFFFFF') + black(32.4, -2, 2.5, 2.5, 0, '#FFFFFF') +
      '<ellipse cx="-56" cy="26" rx="10" ry="6.5" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F9A3AE') + '"/><ellipse cx="56" cy="26" rx="10" ry="6.5" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F9A3AE') + '"/>' + '<path d="M-8 18H8Q11 18 9 22L3 28Q0 30 -3 28L-9 22Q-11 18 -8 18Z" fill="' + ink + '"/>' +
      (mood === 'open' ? '<path d="M-14 34H14C14 54 -14 54 -14 34Z" fill="' + tint('#C5384C') + '" stroke="' + ink + '" stroke-width="3.2"' + END : l('M0 29V33C-3 42 -14 42 -17 35M0 33C3 42 14 42 17 35', 3.2));
  }
  function paw(turn) { var D = line ? '#FFFFFF' : '#3A2B33'; return '<g transform="rotate(' + (turn || 0) + ')">' + b('M-20 14C-24 -14 -14 -26 0 -26C14 -26 24 -14 20 14C18 24 -18 24 -20 14Z', D) + l('M-7 18V9M7 18V9', 2.6, '#6B5862') + '</g>'; }
  function panda(mood) { /* sitting, 150 high, stands on 54 */
    var D = line ? '#FFFFFF' : '#3A2B33';
    return '<g transform="translate(0 4)">' + b('M-44 6C-50 40 -34 52 0 52S50 40 44 6Z', '#FFFFFF') + e(-30, 44, 17, 13, D) + e(30, 44, 17, 13, D) + e(-30, 45, 8, 6, '#F9A3AE', 2) + e(30, 45, 8, 6, '#F9A3AE', 2) + b('M-42 4C-58 14 -56 34 -44 34C-34 34 -32 18 -30 8Z', D) + b('M42 4C58 14 56 34 44 34C34 34 32 18 30 8Z', D) + at(0, -34, .72, pandaHead(mood)) + '</g>';
  }
  function tiger(mood) { /* the head, 150 wide */
    var M = line ? ink : '#54291B', both = function (d) { return '<path d="' + d + '" fill="' + M + '"/><path transform="scale(-1 1)" d="' + d + '" fill="' + M + '"/>'; };
    return e(-48, -46, 22, 22, '#F9A43A') + e(48, -46, 22, 22, '#F9A43A') + e(-48, -45, 11, 11, '#FFD9B8', 2.4) + e(48, -45, 11, 11, '#FFD9B8', 2.4) + b('M-72 6C-76 -36 -44 -58 0 -58C44 -58 76 -36 72 6C70 44 40 56 0 56C-40 56 -70 44 -72 6Z', '#F9A43A') +
      (line ? l('M-9 -55V-38M9 -55V-38M0 -56V-32M-70 -8L-50 -4M-71 8L-54 9M70 -8L50 -4M71 8L54 9', 3) : both('M-73 -10L-48 -5L-73 2Z') + both('M-72 10L-50 12L-69 23Z') + '<path d="M-5 -57H5L2 -30H-2Z" fill="' + M + '"/>' + both('M-22 -55L-12 -57L-11 -38Z')) + b('M0 13C-9 3 -39 5 -39 26C-39 46 -11 50 0 39C11 50 39 46 39 26C39 5 9 3 0 13Z', '#FFF6E6', 2.8) +
      b('M-10 10H10Q14 10 11 15L4 22Q0 25 -4 22L-11 15Q-14 10 -10 10Z', '#F2708A', 2.8) + l('M0 24V29M0 29C-4 37 -14 36 -16 31M0 29C4 37 14 36 16 31', 3) + eye(-31, -7, 1.35) + eye(31, -7, 1.35) + '<ellipse cx="-50" cy="24" rx="8" ry="5" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F98C73') + '"/><ellipse cx="50" cy="24" rx="8" ry="5" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F98C73') + '"/>';
  }
  function cat() { /* the lucky cat, 150 high, stands on 54 */
    return b('M34 -16C36 -40 40 -58 52 -60C66 -60 66 -44 58 -28C54 -16 48 -4 38 6Z', '#FFFFFF') + b('M-40 14C-48 40 -36 54 0 54S48 40 40 14Z', '#FFFFFF') + b('M-46 -86L-22 -76L-44 -56Z', '#FFFFFF') + b('M46 -86L22 -76L44 -56Z', '#FFFFFF') + s('M-41 -80L-28 -74L-40 -63Z', '#F9A3AE') + s('M41 -80L28 -74L40 -63Z', '#F9A3AE') + b('M-52 -34C-56 -66 -30 -80 0 -80C30 -80 56 -66 52 -34C50 -4 28 6 0 6C-28 6 -50 -4 -52 -34Z', '#FFFFFF') + b('M-38 4C-20 14 20 14 38 4L36 14C18 24 -18 24 -36 14Z', '#E8505B', 3) + e(0, 20, 9, 9, '#FFD23F', 3) + l('M0 22V27', 2.6) + e(-14, 46, 13, 8, '#FFFFFF', 3) + e(14, 46, 13, 8, '#FFFFFF', 3) + l('M-44 -22L-60 -26M-44 -14L-60 -13M44 -22L60 -26M44 -14L60 -13', 2.6) + face(0, -36, 1.1, 'joy') + '<path d="M-4 -30H4L0 -25Z" fill="' + tint('#F2708A') + '" stroke="' + ink + '" stroke-width="1.6"/>';
  }

  function dragon() { /* the head, looking left; its neck begins at 28,20 */
    return b('M18 -22C34 -36 52 -36 60 -28C52 -22 56 -14 66 -12C56 -4 60 4 68 8C56 14 50 22 40 26C28 14 18 -4 18 -22Z', '#F9A43A', 2.6) + b('M10 -32C4 -52 12 -68 30 -74C26 -62 30 -48 26 -34Z', '#FFE9AE', 2.8) + b('M-4 -34C-14 -48 -12 -62 2 -72C2 -60 10 -48 12 -34Z', '#FFE9AE', 2.8) +
      b('M-66 8C-72 -6 -64 -17 -52 -17C-46 -17 -42 -14 -38 -18C-26 -38 0 -44 20 -32C42 -18 44 12 26 26C12 36 -14 37 -34 32C-52 28 -62 20 -66 8Z', '#74C055', 3) + black(-57, -5, 2.6, 3.2) + l('M-62 14C-46 24 -20 24 -4 8', 2.6) + l('M-60 6C-78 4 -92 -8 -88 -26C-86 -34 -76 -34 -76 -26', 2.4) + l('M-52 22C-66 30 -84 28 -92 16', 2.4) + eye(-10, -10, 1.5) + l('M-22 -24Q-12 -32 0 -26', 3) + '<ellipse cx="8" cy="8" rx="8" ry="5" fill="' + (line ? '#FFFFFF" stroke="' + ink + '" stroke-width="1.2' : '#F98C93') + '"/>' + b('M-28 32C-30 42 -24 48 -18 50C-20 44 -16 40 -12 34Z', '#FFE9AE', 2.4);
  }
  function lotus() { /* 110 wide, rests on 0,0 */
    var p = function (a, k, z, c) { return '<g transform="rotate(' + a + ')">' + b('M0 0C' + -z + ' ' + r(-k * .25) + ' ' + r(-z * .9) + ' ' + r(-k * .72) + ' 0 ' + -k + 'C' + r(z * .9) + ' ' + r(-k * .72) + ' ' + z + ' ' + r(-k * .25) + ' 0 0Z', c, line ? 4 : 3.4) + '</g>'; };
    return p(-74, 50, 11, '#F7B7CB') + p(74, 50, 11, '#F7B7CB') + p(-48, 58, 14, '#F7B7CB') + p(48, 58, 14, '#F7B7CB') + p(0, 66, 17, '#FBD9E3') + p(-24, 56, 15, '#F088A9') + p(24, 56, 15, '#F088A9') + b('M-34 0C-18 -9 18 -9 34 0C18 12 -18 12 -34 0Z', '#74C055', line ? 4 : 3.4);
  }

  /* what the words of the menu call for */
  var LOOK = [[/pollo|chicken|鸡/i, chicken], [/tofu|豆腐/i, tofu], [/arroz|rice|饭/i, rice], [/fideo|pasta|noodle|面|粉/i, noodles], [/papa|potato|土豆/i, potato], [/sushi|maki|卷/i, maki], [/dumpling|wantan|wonton|饺|馄饨/i, dumpling], [/sopa|soup|ramen|汤/i, noodles], [/broccoli|br[oó]coli|vegetal|vegetable|蔬/i, broccoli]];
  function like(words) { for (var i = 0; i < LOOK.length; i++) if (LOOK[i][0].test(words)) return LOOK[i][1]; return plate; }

  return { ink: ink, b: b, s: s, l: l, e: e, at: at, face: face, eye: eye, dumpling: dumpling, bao: bao, samosa: samosa, roll: roll, coconut: coconut, kimchi: kimchi, tube: tube, lantern: lantern, nigiri: nigiri, maki: maki, onigiri: onigiri, rice: rice, noodles: noodles, chicken: chicken, tofu: tofu, potato: potato, plate: plate, broccoli: broccoli, carrot: carrot, peas: peas, flan: flan, icecream: icecream, banana: banana, apple: apple, lychee: lychee, passion: passion, lemonade: lemonade, orange: orange, sunny: sunny, berry: berry, pandaHead: pandaHead, paw: paw, panda: panda, tiger: tiger, cat: cat, dragon: dragon, lotus: lotus, like: like };
};
