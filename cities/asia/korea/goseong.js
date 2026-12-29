/* 경남 고성: 공룡박물관과 공룡들, 상족암 층암절벽과 공룡발자국, 송학동 고분군, 거류산 */
(function () {
  'use strict';
  var C = Scene, CX = 3.7, CZ = 2.35, TOMBS = [[-4.4, -1.0, 0.72, 0.62], [-3.3, -1.5, 0.55, 0.5], [-3.5, -0.35, 0.45, 0.42], [-4.7, -2.2, 0.42, 0.42]];
  function coast(x) { return 1.95 + 0.35 * Math.sin(x * 0.9 + 0.6) + 1.15 * C.bump(x, 0, CX, 0, 1.3); }
  function tomb(x, z) { var h = 0, i; for (i = 0; i < TOMBS.length; i++) { var t = TOMBS[i], d = C.hyp(x - t[0], z - t[1]) / (t[3] * 1.5); if (d < 1) h = Math.max(h, t[2] * Math.sqrt(1 - d * d * d)); } return h; }

  function sauropod(B, c, d) { // 목 긴 공룡. 머리는 -x, 길이 약 2.4
    var i, N = [[-0.42, 0.72, 0.15], [-0.62, 0.98, 0.115], [-0.75, 1.27, 0.09], [-0.84, 1.55, 0.075]], Q = [[0.42, 0.66, 0.17], [0.72, 0.52, 0.11], [1.02, 0.36, 0.065], [1.32, 0.28, 0.02]];
    C.ball(B, 0, 0.66, 0, 1, c, { sx: 0.52, sy: 0.3, sz: 0.27 }); C.ball(B, -0.28, 0.7, 0, 1, c, { sx: 0.28, sy: 0.24, sz: 0.21 });
    [N, Q].forEach(function (L) { for (i = 0; i < L.length - 1; i++) { C.limb(B, L[i].slice(0, 2).concat(0), L[i + 1].slice(0, 2).concat(0), L[i][2], L[i + 1][2], c); C.ball(B, L[i][0], L[i][1], 0, L[i][2], c); } });
    C.ball(B, -0.93, 1.6, 0, 1, c, { sx: 0.15, sy: 0.085, sz: 0.085 }); [-1, 1].forEach(function (s) {
      C.ball(B, -0.93, 1.65, s * 0.065, 0.018, '#2b2a28'); [-0.3, 0.27].forEach(function (x) { C.limb(B, [x, 0.6, s * 0.17], [x - 0.02, 0.0, s * 0.19], 0.12, 0.085, d); B.cyl(x - 0.02, 0, s * 0.19, 0.09, 0.1, 0.05, 8, d); });
    });
  }
  function trex(B, c, d) { // 머리는 +x
    C.ball(B, 0, 0.62, 0, 1, c, { sx: 0.3, sy: 0.25, sz: 0.19, rz: 0.3 }); C.limb(B, [-0.15, 0.58, 0], [-0.62, 0.46, 0], 0.17, 0.08, c); C.limb(B, [-0.62, 0.46, 0], [-0.98, 0.5, 0], 0.08, 0.01, c); C.limb(B, [0.16, 0.7, 0], [0.32, 0.98, 0], 0.15, 0.1, c);
    B.box(0.45, 0.96, 0, 0.36, 0.15, 0.17, c); B.box(0.44, 0.84, 0, 0.3, 0.06, 0.14, d, { rz: -0.22 }); B.box(0.47, 0.92, 0, 0.29, 0.045, 0.15, '#fbf7ea'); [-1, 1].forEach(function (s) {
      C.ball(B, 0.38, 1.07, s * 0.085, 0.022, '#ffd34d'); C.limb(B, [0.2, 0.68, s * 0.14], [0.34, 0.57, s * 0.15], 0.035, 0.02, d); C.limb(B, [-0.02, 0.55, s * 0.15], [0.1, 0.3, s * 0.18], 0.12, 0.07, d); C.limb(B, [0.1, 0.3, s * 0.18], [0.0, 0.04, s * 0.18], 0.06, 0.045, d); B.box(0.07, 0, s * 0.18, 0.2, 0.05, 0.12, d);
    });
  }
  function triceratops(B, c, d) {
    C.ball(B, 0, 0.36, 0, 1, c, { sx: 0.4, sy: 0.23, sz: 0.21 }); C.limb(B, [-0.3, 0.36, 0], [-0.7, 0.2, 0], 0.14, 0.02, c); C.ball(B, 0.46, 0.36, 0, 1, c, { sx: 0.22, sy: 0.12, sz: 0.12 }); C.disc(B, 0.33, 0.46, 0, 0.23, d, { rx: 0, rz: Math.PI / 2 - 0.35 });
    [-1, 1].forEach(function (s) { C.limb(B, [0.45, 0.44, s * 0.08], [0.68, 0.58, s * 0.1], 0.03, 0.004, '#fbf7ea'); [-0.22, 0.2].forEach(function (x) { C.limb(B, [x, 0.3, s * 0.13], [x, 0, s * 0.14], 0.085, 0.065, d); }); }); C.limb(B, [0.62, 0.41, 0], [0.7, 0.52, 0], 0.025, 0.004, '#fbf7ea');
  }

  C.define({
    id: 'goseong', name: '경남 고성', plate: 'GOSEONG', base: '#5d5b3e', continent: '아시아', country: '한국', lat: 34.9730, lon: 128.3223, tz: 'Asia/Seoul', offset: 32400,
    mean: [2, 4, 8, 13, 18, 22, 25, 26, 22, 17, 10, 4], freeze: 0, ground: 'grass', sand: '#a39a89', beach: 0.28, margin: 0.8, townTop: -3.2, open: 0.7,
    shore: function (x, z) { return Math.max(coast(x) - z, C.islet(x, z, -4.7, 4.7, 0.6), C.islet(x, z, -1.3, 5.3, 0.4)); },
    hills: function (x, z) {
      return C.peaks([[2.4, -4.5, 3.0, 0.85], [0.4, -5.4, 1.7, 1.2], [4.9, -5.2, 1.6, 1.1], [-2.3, -5.6, 1.6, 1.2], [-5.2, -5.3, 1.3, 1.0]], x, z) + tomb(x, z) + 0.7 * C.bump(x, z, 1.1, -1.2, 1.35) + 0.7 * (C.bump(x, z, -4.7, 4.7, 0.42) + C.bump(x, z, -1.3, 5.3, 0.27));
    },
    rock: [1.9, 2.6],
    paint: function (c, x, y, z, n, d, month, flora) { if (tomb(x, z) > 0.02) { c.set(flora.grass).multiplyScalar(0.94); return true; } if (d < 0.75 && Math.abs(x - CX) < 1.7 && z > 1) { c.set('#8f887c'); return true; } return false; },
    keep: [[1.1, -1.0, 1.9, 1.6], [-4.0, -1.2, 1.7, 1.7], [-1.6, 1.0, 1.7, 0.8], [CX, 1.6, 1.8, 1.4], [4.5, -1.2, 0.9, 0.9]],
    block: function (B, x, z, r, r2, seed) { if (r < 0.5) return true; var h = 0.16 + r2 * 0.12; C.block(B, x, z, 0.34, h, 0.26, ['#f2ece0', '#e6dccb', '#dfe6e6'][Math.floor(r2 * 3)], 1, { seed: seed }); C.gable(B, x, h, z, 0.42, 0.12, 0.34, ['#4f7fa6', '#c9683f', '#5f8f6d'][Math.floor(r * 30) % 3]); return false; },
    forest: { n: 150, skip: function (x, z) { return tomb(x, z) > 0.01 || C.hyp(x - 1.1, z + 1) < 1.55 || z > 1; } }, bank: 24, bankTree: 'pine',
    plant: function (tree) { tree(-4.7, 4.65, 0.4, 'pine'); tree(-4.5, 4.8, 0.32, 'pine'); tree(-1.3, 5.3, 0.34, 'pine'); tree(3.0, 1.0, 0.36, 'pine'); tree(4.5, 1.0, 0.4, 'pine'); tree(3.7, 0.85, 0.34, 'pine'); },
    landmarks: function (B, h) {
      var i, k;
      // 언덕 위 공룡박물관과 상징 공룡탑
      C.put(B, 1.65, -1.75, 1.5, function () { B.cyl(0, -0.1, 0, 0.62, 0.66, 0.42, 22, '#e2dccf', { win: { s: 1.2, nx: 24, ny: 2 } }); B.cyl(0, 0.32, 0, 0.67, 0.67, 0.05, 22, '#c9734a'); C.dome(B, 0, 0.37, 0, 0.46, '#9fc6d6', 0.62, { win: { s: 2.4, nx: 24, ny: 6 } }); C.block(B, -0.85, 0.1, 0.6, 0.3, 0.5, '#ece7db', 2, { base: -0.05 }); }, h(1.65, -1.75));
      C.put(B, 0.75, -0.45, 1.75, function () { B.cyl(0, -0.08, 0, 0.62, 0.68, 0.1, 18, '#cfc7b6'); sauropod(B, '#c9a25e', '#b48d4c'); }, h(0.75, -0.45), 0.25);
      C.put(B, -2.2, 1.0, 1.4, function () { trex(B, '#8fae52', '#6f8f3e'); }, h(-2.2, 1.0), 0.2); C.put(B, -0.5, 1.15, 1.25, function () { triceratops(B, '#c77b52', '#a9613d'); }, h(-0.5, 1.15), 0.5);
      // 상족암: 책을 쌓은 듯한 지층과 뚫린 해식동굴
      C.put(B, CX, CZ, [1.5, 1.35, 1.3], function () {
        var c = ['#8d8478', '#a89d8c', '#7a7267', '#bcae98', '#968b7c'];
        for (k = 0; k < 15; k++) {
          var y = -0.15 + k * 0.085, w = 1.75 - 0.1 * Math.abs(Math.sin(k * 2.3)), cave = k > 1 && k < 8;
          if (cave) { var g = 0.24 - (k - 5) * (k > 5 ? 0.06 : 0); B.box(-0.62 - g / 2 + 0.12, y, 0, 0.62 - g + 0.2, 0.08, 0.95, c[k % 5]); B.box(0.62, y, 0, 0.66 - g / 2, 0.08, 0.95, c[k % 5]); B.box(0.06, y, 0, 0.17, 0.08, 0.8, c[(k + 1) % 5]); }
          else B.box(0.03 * Math.sin(k * 1.7), y, -0.02 * (k % 3), w, 0.08, 1.05 - 0.05 * (k % 2), c[k % 5]);
        }
        C.ball(B, 0, 1.12, -0.05, 1, '#6f9a52', { sx: 0.85, sy: 0.1, sz: 0.5 });
        B.box(0.0, -0.2, 0.85, 1.9, 0.12, 0.8, '#97907f');
        for (i = 0; i < 7; i++) C.ball(B, -0.75 + i * 0.25, -0.08, 0.78 + (i % 2) * 0.16, 1, '#4e4940', { sx: 0.06, sy: 0.012, sz: 0.075 }); // 공룡발자국
      });
      C.boat(B, 0.3, 4.2, 0.85, 0.3, '#ffffff', { top: '#2f77b5' }); C.boat(B, -3.0, 3.5, 0.75, -0.4, '#3f86bd'); C.lighthouse(B, -1.3, h(-1.3, 5.3) - 0.05, 5.15, 0.75, '#d8432f');
      C.put(B, 4.5, -1.2, 1.4, function () { C.hall(B, 0, 0, 0, 0.75, 0.45, 0.6, { wall: '#b5523c' }); });
    }
  });
})();
