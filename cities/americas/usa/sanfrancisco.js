/* 샌프란시스코: 금문교, 알카트라즈, 트랜스아메리카 피라미드, 세일즈포스 타워, 코이트 타워, 페인티드 레이디스, 수트로 타워 */
(function () {
  'use strict';
  var C = Scene, K = Kit, BX = -3.9;
  function north(x) { return -1.0 + 0.25 * Math.sin(x * 0.8) + (x < -3 ? 0.35 : 0); } // 도시의 북쪽 해안
  function marin(x) { return -4.35 - 0.3 * Math.sin(x * 1.1 + 1) - Math.max(0, x + 1.5) * 0.55; }

  C.define({
    id: 'sanfrancisco', name: '샌프란시스코', plate: 'SAN FRANCISCO', base: '#84443a', continent: '미주', country: '미국', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles', offset: -28800,
    mean: [11, 12, 13, 14, 14, 16, 16, 17, 18, 17, 14, 11], freeze: 0, flora: C.FLORA.dry, margin: 0.5, ground: '#d3ccbe',
    shore: function (x, z) {
      var city = Math.min(z - north(x), x + 5.35 + 0.25 * Math.sin(z * 1.4)); // 서쪽은 태평양
      return Math.max(city, marin(x) - z, C.islet(x, z * 1.3, 1.1, -3.6, 0.9));
    },
    hills: function (x, z) {
      return C.peaks([[-4.9, -5.6, 1.5, 0.9], [-3.1, -5.9, 1.7, 0.9], [-1.4, -6.1, 1.3, 0.8]], x, z) * (z < -3.6 ? 1 : 0) + 0.4 * C.bump(x, z, 1.1, -2.8, 0.65) +
        1.05 * C.bump(x, z, -2.6, 3.5, 0.95) + 0.95 * C.bump(x, z, -3.5, 4.3, 0.8) + 0.55 * C.bump(x, z, 1.2, 0.05, 0.6);
    },
    rock: [1.8, 2.6],
    keep: [[BX, 0, 0.55, 1.6], [3.6, 0.85, 1.55, 1.15], [1.2, 0.05, 0.7, 0.7], [1.35, 4.25, 2.2, 1.15], [-2.9, 3.8, 0.4, 0.4], [1.0, 2.55, 2.1, 0.22]],
    block: function (B, x, z, r, r2, seed, rand) {
      if (r < 0.12 || x < -3.2) return r < 0.6;
      var c = 0.85 * C.bump(x, z, 3.3, 0.6, 1.6);
      if (c < 0.25) { // 빅토리안 연립주택
        var h = 0.22 + r2 * 0.1, col = ['#e9d8c0', '#c9d8dc', '#f0e6d2', '#e3bfae', '#cfd6b8', '#f2efe8', '#d9c2d2'];
        [-0.12, 0.12].forEach(function (s, k) { B.box(x + s, 0, z, 0.22, h, 0.3, col[Math.floor(rand() * 7)], { win: { s: 1.1 + seed * 0.8, nx: 3, nz: 4, ny: 3 } }); C.gable(B, x + s, h, z, 0.34, 0.1, 0.23, ['#7a6a60', '#8c7b6d'][k], Math.PI / 2); });
        return false;
      }
      return C.midrise({ tones: ['#e6e0d4', '#cfd3d3', '#d9c8b2', '#bcc6cb'], glass: 0.5, park: 0, core: function () { return c; } })(B, x, z, r, r2, seed, rand);
    },
    forest: { n: 90, pine: 0.7, skip: function (x, z) { return C.hyp(x - 1.2, z - 0.05) < 0.4 || C.hyp(x + 2.9, z - 3.8) < 0.35 || C.hyp(x - 1.1, z + 2.8) < 0.95; } }, bank: 24, bankTree: 'pine',
    landmarks: function (B, h) {
      var x, y, z, i;
      C.suspension(B, [BX, 0.75], [BX, -5.0], { y: 0.62, top: 2.8, w: 0.5, t: [0.3, 0.76], color: '#d2492e', cable: '#d2492e', deck: '#c4452c', n: 30 });
      B.box(BX, -0.05, 0.9, 0.62, 0.64, 0.5, '#cfc8ba'); B.box(BX, -0.2, 0.35, 0.3, 0.68, 0.12, '#cfc8ba');
      // 알카트라즈
      x = 1.1; z = -2.8; y = h(x, z); C.move(B, [x, z], [x, z], 1.5, function () {
      C.block(B, x, z, 0.66, 0.2, 0.26, '#e6dfcf', 1, { base: y - 0.08 }); B.box(x - 0.42, y - 0.15, z + 0.1, 0.18, 0.18, 0.16, '#d8cfbc'); C.lighthouse(B, x + 0.4, y - 0.1, z + 0.12, 0.42, '#f1eee6'); B.cyl(x - 0.3, y - 0.1, z - 0.18, 0.05, 0.05, 0.36, 8, '#b9a98f');
      }, [y, y]);
      // 트랜스아메리카 피라미드
      C.move(B, [3.4, 0.75], [3.6, 0.85], 1.32, function () {
      x = 2.55; z = 0.35; C.taper(B, x, 0, z, 0.56, 2.35, 0.56, 0.2, '#f3f1ea', { win: { s: 1.35, nx: 32, ny: 24 } }); C.pyramid(B, x, 2.35, z, 0.112, 0.6, 0.112, '#e7ebec'); [-1, 1].forEach(function (s) { C.taper(B, x + s * 0.16, 1.0, z, 0.09, 0.95, 0.16, 0.6, '#e9e6de'); });
      // 세일즈포스 타워
      x = 3.75; z = 0.95; [[0.27, 0.27, 1.2], [0.27, 0.25, 0.8], [0.25, 0.205, 0.6], [0.205, 0.13, 0.4]].reduce(function (b, p, k) { B.cyl(x, b, z, p[1], p[0], p[2], 12, k % 2 ? '#b3ccd8' : '#bcd4df', { win: { s: 2.3, nx: 24, ny: Math.round(p[2] * 10) } }); return b + p[2]; }, 0); B.cyl(x, 3.0, z, 0.1, 0.13, 0.12, 12, '#d8ecf6', { glow: 1 });
      [[3.2, 1.35, 1.5, '#8b6a58'], [4.25, 0.35, 1.35, '#a9bfca'], [3.1, 0.75, 1.2, '#cfd3d3'], [4.3, 1.4, 1.1, '#d9c8b2'], [3.35, 0.15, 1.05, '#9fb7c3']].forEach(function (p, k) { C.block(B, p[0], p[1], 0.35, p[2], 0.33, p[3], k % 2 ? 2 : 1, { seed: k * 0.08 }); });
      });
      // 코이트 타워
      x = 1.2; z = 0.05; y = h(x, z) - 0.05; C.move(B, [x, z], [x, z], 1.7, function () {
      B.box(x, y, z, 0.26, 0.1, 0.26, '#e6e0d3'); B.cyl(x, y + 0.1, z, 0.085, 0.095, 0.62, 14, '#f4f0e6'); B.cyl(x, y + 0.72, z, 0.09, 0.09, 0.12, 14, '#e2dac8', { win: { s: 1.3, nx: 10, ny: 1 } });
      }, [y, y]);
      // 알라모 광장의 페인티드 레이디스
      C.move(B, [0.6, 4.1], [1.35, 4.2], 1.45, function () {
      B.box(0.6, -0.01, 4.55, 2.9, 0.03, 0.65, '#a3bd74');
      ['#e8a9a0', '#8fb9cf', '#f0d9a0', '#a9cbb0', '#d9b8d6', '#f2ede2', '#c9a585'].forEach(function (c, k) {
        x = -0.6 + k * 0.4; z = 3.75; B.box(x, 0, z, 0.33, 0.42, 0.44, c, { win: { s: 1.1 + k * 0.05, nx: 3, nz: 4, ny: 3 } }); C.gable(B, x, 0.42, z, 0.5, 0.24, 0.36, '#6f625b', Math.PI / 2);
        B.box(x - 0.06, 0.05, z + 0.24, 0.16, 0.34, 0.08, '#faf7ef', { win: { s: 1.15 + k * 0.05, nx: 2, nz: 1, ny: 2 } }); B.box(x, 0.4, z + 0.23, 0.35, 0.025, 0.06, '#ffffff'); B.box(x + 0.1, 0, z + 0.27, 0.09, 0.07, 0.12, '#e2dccf');
      });
      });
      // 수트로 타워
      x = -2.9; z = 3.8; y = h(x, z) - 0.05; C.move(B, [x, z], [x, z], 1.45, function () {
      C.lattice(B, x, y, z, [[0, 0.17], [0.45, 0.1], [0.9, 0.09], [1.2, 0.13]], function (i) { return i % 2 ? '#f3f1ec' : '#d2503c'; }, 0.03, { open: 2 }); [[-0.13, -0.13], [0.13, -0.13], [0, 0.13]].forEach(function (p) { B.cyl(x + p[0], y + 1.2, z + p[1], 0.01, 0.018, 0.42, 5, '#d2503c'); });
      }, [y, y]);
      // 케이블카
      C.move(B, [1.75, 1.72], [1.0, 2.55], 2, function () {
      B.box(1.75, 0.03, 1.72, 0.34, 0.13, 0.14, '#7d2f28'); B.box(1.75, 0.13, 1.72, 0.3, 0.07, 0.15, '#e9d9a8', { win: { s: 2.2, nx: 5, nz: 2, ny: 1 } }); B.box(1.75, 0.2, 1.72, 0.37, 0.025, 0.17, '#e9e3d2'); [-0.05, 0.05].forEach(function (s) { B.box(1.75, 0, 1.72 + s, 2.0, 0.012, 0.015, '#6d7278'); });
      });
      // 부두
      for (i = 0; i < 4; i++) { x = 2.0 + i * 1.0; B.box(x, -0.3, north(x) - 0.25, 0.42, 0.36, 0.85, '#c4bcac'); B.box(x, 0.06, north(x) - 0.25, 0.34, 0.18, 0.7, i % 2 ? '#f0ece1' : '#d9e0e2'); C.gable(B, x, 0.24, north(x) - 0.25, 0.74, 0.12, 0.4, '#8d9aa1', Math.PI / 2); }
    }
  });
})();
