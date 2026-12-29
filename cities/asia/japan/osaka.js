/* 오사카: 오사카성과 해자, 도톤보리 네온, 쓰텐카쿠, 우메다 스카이빌딩, 아베노하루카스, 덴포잔 대관람차 */
(function () {
  'use strict';
  var C = Scene, K = Kit, CX = -2.9, CZ = -1.95;
  function canalZ(x) { return 2.35 + 0.12 * Math.sin(x * 0.7); }

  function castle(B) {
    var y, i, wall = '#f5f3ec', tile = '#5f8f7e', gold = '#d9ac3f';
    C.taper(B, CX, -0.02, CZ, 2.0, 0.26, 2.0, 0.9, '#b3aa9b'); C.taper(B, CX, 0.24, CZ, 1.12, 0.42, 1.0, 0.8, '#a59c8d');
    y = 0.66;
    [[0.84, 0.74, 0.24], [0.7, 0.61, 0.21], [0.56, 0.48, 0.19], [0.42, 0.36, 0.2]].forEach(function (p, k) {
      B.box(CX, y, CZ, p[0], p[2], p[1], k === 3 ? '#2f3336' : wall, k === 3 ? null : { win: { s: 1.3, nx: 8 - k, nz: 7 - k, ny: 2 } });
      if (k === 3) { B.box(CX, y + 0.06, CZ, p[0] + 0.015, 0.05, p[1] + 0.015, gold); }
      y += p[2];
      K.roof(B, CX, y, CZ, p[0] + 0.3, p[1] + 0.28, k === 3 ? 0.28 : 0.17, tile);
      if (k < 3) [-1, 1].forEach(function (s) { C.gable(B, CX, y + 0.01, CZ + s * (p[1] / 2 + 0.02), 0.2, 0.13, 0.26, tile, Math.PI / 2); B.box(CX, y + 0.02, CZ + s * (p[1] / 2 + 0.15), 0.06, 0.05, 0.02, gold); });
      y += k === 3 ? 0.28 : 0.07;
    });
    [-0.17, 0.17].forEach(function (s) { C.beam(B, [CX + s, y, CZ], [CX + s * 1.25, y + 0.1, CZ], 0.035, gold); }); // 금빛 샤치호코
    for (i = 0; i < 4; i++) { var a = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]][i]; B.box(CX + a[0], 0.22, CZ + a[1], 0.24, 0.17, 0.24, wall); K.roof(B, CX + a[0], 0.39, CZ + a[1], 0.38, 0.38, 0.13, tile); }
  }
  // 운하 양쪽의 번쩍이는 간판
  function dotonbori(B) {
    var c = ['#ff5a4e', '#ffc83d', '#4fb7ff', '#ff7ab8', '#69e0a5', '#ff9640', '#f4f1ea', '#a98bff'], i, k = 0;
    [-1, 1].forEach(function (s) {
      for (i = 0; i < 6; i++) {
        var x = -4.9 + i * 1.9, z = canalZ(x) + s * 1.08, h = (s < 0 ? 0.62 : 0.26) + (s < 0 ? 0.5 : 0.08) * Math.abs(Math.sin(i * 1.9 + s));
        if (s < 0 && i === 2) { // 두 팔을 든 달리기 선수 간판
          C.block(B, x, z, 1.4, 1.5, 0.5, '#cfc6b8', 1); var f = z + 0.32, w = '#fffdf4';
          B.box(x, 0.2, z + 0.26, 1.05, 1.2, 0.05, '#3f8fe0', { glow: 1 }); B.box(x, 0.2, z + 0.28, 1.05, 0.26, 0.05, '#ff5a4e', { glow: 1 }); B.box(x, 0.75, f, 0.2, 0.3, 0.03, w, { glow: 1 }); C.ball(B, x, 1.16, f, 0.08, '#ffd2a8', { glow: 1 });
          [-1, 1].forEach(function (d) { C.beam(B, [x + d * 0.08, 1.02, f], [x + d * 0.3, 1.32, f], 0.06, '#ffd2a8', { glow: 1 }); });
          C.beam(B, [x - 0.05, 0.76, f], [x - 0.12, 0.34, f], 0.08, '#ffd2a8', { glow: 1 }); C.beam(B, [x + 0.05, 0.76, f], [x + 0.24, 0.6, f], 0.08, '#ffd2a8', { glow: 1 }); C.beam(B, [x + 0.24, 0.6, f], [x + 0.2, 0.42, f], 0.07, '#ffd2a8', { glow: 1 });
          continue;
        }
        C.block(B, x, z, 1.4, h, 0.5, ['#cfc6b8', '#b9bec2', '#dcd3c4'][i % 3], 1, { seed: (i % 9) * 0.05 });
        B.box(x - 0.35, h * 0.35, z - s * 0.27, 0.54, h * 0.56, 0.05, c[k++ % 8], { glow: 1 }); B.box(x + 0.33, h * 0.5, z - s * 0.27, 0.5, h * 0.4, 0.05, c[(k * 3) % 8], { glow: 1 });
        if (i % 2 === 0) { B.box(x, h, z, 1.1, 0.3, 0.07, c[(k + 2) % 8], { glow: 1 }); B.box(x, h + 0.045, z, 1.0, 0.21, 0.085, '#fffdf4', { glow: 1 }); }
      }
    });
  }

  C.define({
    id: 'osaka', name: '오사카', plate: 'OSAKA', base: '#5b4668', continent: '아시아', country: '일본', lat: 34.6937, lon: 135.5023, tz: 'Asia/Tokyo', offset: 32400,
    mean: [6, 7, 10, 16, 20, 24, 28, 29, 25, 20, 14, 9], margin: 0.55, open: 0.62,
    shore: function (x, z) {
      var r = Math.max(Math.abs(x - CX), Math.abs(z - CZ)), moat = Math.abs(r - 1.82) - 0.24, canal = Math.abs(z - canalZ(x)) - 0.52;
      return Math.min(moat, canal);
    },
    hills: function (x, z) { return C.peaks([[-4.6, -5.8, 0.9, 1.1], [-1.4, -6.1, 1.15, 1.1], [2.2, -6, 1.0, 1.2], [5.2, -5.8, 1.3, 1.0]], x, z) * (1 - K.smooth(-5.1, -4.4, z)); },
    keep: [[CX, CZ, 2.25, 2.25], [0, 2.35, 7, 1.35], [1.75, -1.6, 1.0, 0.7], [3.5, 4.75, 0.9, 0.85], [4.5, -0.8, 0.75, 0.65], [-4.2, 4.9, 1.6, 0.85]], townTop: -4,
    block: C.midrise({ tones: ['#e4ded2', '#cfd3d4', '#d9cbb8', '#bfc6ca', '#ebe7de', '#c9b9a6'], glass: 0.5, park: 0.09, core: function (x, z) { return 0.8 * C.bump(x, z, 1.6, -1.6, 1.8) + 0.45 * C.bump(x, z, 4, 0, 1.6); } }),
    forest: { n: 60 }, bank: 34,
    landmarks: function (B) {
      var x, z, i;
      C.move(B, [CX, CZ], [CX, CZ], [1.38, 1.5, 1.38], function () { castle(B); }); dotonbori(B);
      C.deck(B, [CX, CZ + 1.3], [CX, CZ + 2.25], 0.08, 0.42, '#b3aa9b');
      [-0.15, 3.65].forEach(function (x) { C.deck(B, [x, canalZ(x) - 0.8], [x, canalZ(x) + 0.8], 0.09, 0.4); });
      // 우메다 스카이빌딩: 두 동을 잇는 공중정원
      x = 1.5; z = -1.5;
      C.move(B, [1.5, -1.5], [1.75, -1.6], 1.45, function () {
      [-0.42, 0.42].forEach(function (s) { C.block(B, x + s, z, 0.4, 2.3, 0.44, '#a7c5d4', 2, { seed: 0.3 }); });
      B.box(x, 2.3, z, 1.3, 0.16, 0.56, '#c5d5dc', { win: { s: 2.2, nx: 14, nz: 6, ny: 1 } }); B.cyl(x, 2.45, z, 0.26, 0.26, 0.06, 20, '#ffe3a0', { glow: 1 }); B.cyl(x, 2.46, z, 0.2, 0.2, 0.06, 20, '#5b6a73');
      [-0.13, 0.13].forEach(function (s) { C.beam(B, [x - 0.2, 1.7, z + s], [x + 0.2, 2.3, z + s], 0.05, '#dfe5e7'); });
      });
      // 아베노하루카스
      C.move(B, [4.4, -0.2], [4.5, -0.8], [1.4, 1.2, 1.4], function () {
      x = 4.4; z = -0.2; C.block(B, x, z, 0.9, 0.75, 0.72, '#b9d0da', 2, { seed: 0.1 }); C.block(B, x - 0.05, z, 0.68, 1.25, 0.6, '#aac6d3', 2, { base: 0.75, seed: 0.2 }); C.block(B, x - 0.1, z, 0.48, 1.35, 0.5, '#b9d3de', 2, { base: 2.0, seed: 0.3 }); B.box(x - 0.1, 3.35, z, 0.5, 0.05, 0.52, '#f2f5f5', { glow: 1 });
      });
      // 쓰텐카쿠
      x = 3.5; z = 4.5;
      C.move(B, [3.5, 4.5], [3.5, 4.75], 1.6, function () {
      B.box(x, 0, z, 0.75, 0.32, 0.75, '#c7ccce', { win: { s: 2.2, nx: 8, nz: 8, ny: 3 } }); C.lattice(B, x, 0.32, z, [[0, 0.27], [0.4, 0.2], [0.8, 0.155], [1.2, 0.13]], '#dfe3e4', 0.045);
      B.box(x, 0.45, z, 0.16, 1.0, 0.3, '#ff6a5a', { glow: 1 }); B.cyl(x, 1.5, z, 0.3, 0.2, 0.12, 8, '#d7dcde'); B.cyl(x, 1.62, z, 0.3, 0.3, 0.1, 8, '#ffd77a', { glow: 1 }); B.cyl(x, 1.72, z, 0.16, 0.29, 0.12, 8, '#d7dcde'); B.cyl(x, 1.84, z, 0.12, 0.12, 0.1, 8, '#6fc3ff', { glow: 1 }); B.cyl(x, 1.94, z, 0.01, 0.03, 0.3, 5, '#c9ced0');
      });
      C.move(B, [-4.5, 4.75], [-4.4, 4.9], 1.25, function () {
      C.ferris(B, -4.5, 0.05, 4.75, 0.88, '#5fa9cf', 0.25, 24); B.box(-4.5, 0, 4.75, 1.5, 0.1, 0.6, '#d9cfbf');
      for (i = 0; i < 3; i++) B.box(-3.7 + i * 0.3, 0, 5.4, 0.24, 0.26, 0.2, ['#d96c5a', '#f0c65a', '#6fa9c4'][i]);
      });
      
    }
  });
})();
