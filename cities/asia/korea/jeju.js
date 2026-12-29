/* 제주도: 한라산 백록담, 성산일출봉, 오름, 돌하르방, 감귤밭, 풍력발전기, 유채꽃밭 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE, HX = -0.3, HZ = -1.0, SX = 4.35, SZ = 1.0;
  var OREUM = [[-3.2, -1.2, 0.5, 0.42], [2.2, -1.9, 0.55, 0.45], [2.9, 0.1, 0.42, 0.36], [-2.6, 1.0, 0.45, 0.4], [1.5, 1.3, 0.4, 0.38], [-4.1, 0.6, 0.3, 0.3]];
  function island(x, z) { var a = x / 5.45, b = (z + 0.15) / 4.75; return (1 - Math.sqrt(a * a + b * b)) * 4 + 0.13 * Math.sin(x * 2.6 + z) + 0.1 * Math.cos(z * 3.1 - x); }
  function field(x, z) { return (x > 2.0 && x < 3.5 && z > 1.0 && z < 2.1) || (x > -4.0 && x < -3.0 && z > 1.4 && z < 2.3); } // 유채꽃밭

  C.define({
    id: 'jeju', name: '제주', plate: 'JEJU', base: '#4b4642', continent: '아시아', country: '한국', lat: 33.4996, lon: 126.5312, tz: 'Asia/Seoul', offset: 32400,
    mean: [6, 7, 10, 15, 19, 22, 27, 27, 23, 18, 13, 8], freeze: 0, ground: 'grass', sand: '#5f5c5a', beach: 0.16, margin: 0.55, flora: C.FLORA.mild,
    shore: function (x, z) { return Math.max(island(x, z), C.islet(x, z, SX, SZ, 1.2), C.islet(x, z, 5.1, -2.2, 0.5), C.islet(x, z, -3.9, 4.6, 0.4)); },
    hills: function (x, z) {
      var r = C.hyp(x - HX, (z - HZ) * 1.15), h = 3.35 * Math.exp(-r * r / 2.5) + 0.35 * Math.exp(-r * r / 9) - 0.95 * Math.exp(-r * r / 0.13);
      var s = C.hyp(x - SX, z - SZ), crater = 1.4 * Math.exp(-(s - 0.58) * (s - 0.58) / 0.06);
      return Math.max(h, 0) * (1 + 0.05 * C.wob(x, z)) + C.peaks(OREUM, x, z, 0) + crater + 0.5 * C.bump(x, z, 5.1, -2.2, 0.35) + 0.45 * C.bump(x, z, -3.9, 4.6, 0.3);
    },
    rock: [2.3, 3.0], rockColor: '#8f8a84',
    paint: function (c, x, y, z, n, d, month) {
      if (C.hyp(x - SX, z - SZ) < 1.2 && y > 0.1 && n.y < 0.62) { c.set('#8a7f70'); return true; }
      if (field(x, z) && d > 0.3) { c.set(month === 3 || month === 4 ? '#f3d23c' : month > 4 && month < 10 ? '#7fae4f' : '#b89a63'); return true; }
      return false;
    },
    keep: [[-1.75, 2.85, 1.1, 0.7], [2.75, 1.55, 0.85, 0.65], [-3.5, 1.85, 0.6, 0.55], [0.75, 2.8, 1.3, 0.8], [SX, SZ, 1.2, 1.2], [-4.5, -0.8, 0.7, 1.4]],
    block: function (B, x, z, r, r2, seed) { // 낮은 돌집과 돌담
      if (r < 0.45) return r < 0.3;
      if (z < -2.6 && r > 0.6) { C.block(B, x, z, 0.34, 0.24 + r2 * 0.5, 0.3, r2 > 0.5 ? '#eeeae1' : '#d5dcdf', 1, { seed: seed }); return false; } // 제주시
      if (r < 0.8) {
        B.box(x, 0, z, 0.27, 0.11, 0.2, '#e9e4d8'); C.gable(B, x, 0.11, z, 0.34, 0.09, 0.27, ['#d9733f', '#4f86b5', '#c9ad6a'][Math.floor(r2 * 3)]);
        B.box(x, 0, z + 0.2, 0.46, 0.055, 0.04, '#57534f'); B.box(x - 0.22, 0, z, 0.04, 0.055, 0.42, '#57534f');
      }
      return false;
    },
    forest: { n: 170, max: 2.0, pine: 0.5, skip: function (x, z) { return C.hyp(x - SX, z - SZ) < 1.2 || z > 4.2 || field(x, z); } }, bank: 26, bankTree: 'palm',
    landmarks: function (B, h, month) {
      var i, k, x, z, y;
      B.cyl(HX, h(HX, HZ) + 0.02, HZ, 0.24, 0.24, 0.07, 16, '#4f8fae'); // 백록담
      // 돌하르방
      x = -1.75; z = 2.85; y = h(x, z);
      [[-0.5, 2.0], [0.5, 1.7]].forEach(function (p) {
        var X = x + p[0], s = p[1], c = '#6b6763', d = '#4a4744';
        B.box(X, y - 0.05, z, 0.42 * s, 0.1, 0.36 * s, '#8b867f');
        B.cyl(X, y + 0.05, z, 0.165 * s, 0.2 * s, 0.46 * s, 12, c); C.ball(B, X, y + 0.05 + 0.6 * s, z, 1, c, { sx: 0.165 * s, sy: 0.19 * s, sz: 0.155 * s });
        B.cyl(X, y + 0.05 + 0.7 * s, z, 0.19 * s, 0.2 * s, 0.045 * s, 14, c); C.dome(B, X, y + 0.05 + 0.74 * s, z, 0.155 * s, c, 0.8);
        [-1, 1].forEach(function (q) { C.ball(B, X + q * 0.065 * s, y + 0.05 + 0.63 * s, z + 0.135 * s, 0.042 * s, d); });
        B.box(X, y + 0.05 + 0.53 * s, z + 0.15 * s, 0.05 * s, 0.1 * s, 0.05 * s, '#77736e'); B.box(X, y + 0.05 + 0.49 * s, z + 0.14 * s, 0.09 * s, 0.018, 0.03, d);
        B.box(X - 0.04 * s, y + 0.05 + 0.29 * s, z + 0.175 * s, 0.2 * s, 0.055 * s, 0.05, '#7a7671', { rz: 0.12 }); B.box(X + 0.04 * s, y + 0.05 + 0.18 * s, z + 0.185 * s, 0.2 * s, 0.055 * s, 0.05, '#7a7671', { rz: -0.12 });
      });
      // 감귤밭: 겨울이면 귤이 익는다
      C.move(B, [0.27, 2.5], [0.75, 2.8], 1.3, function () {
      for (i = 0; i < 6; i++) for (k = 0; k < 4; k++) {
        x = -0.4 + i * 0.27; z = 2.15 + k * 0.24; y = h(x, z);
        C.ball(B, x, y + 0.1, z, 0.105, '#4c7f42');
        if (month >= 10 || month < 3) for (var j = 0; j < 5; j++) C.ball(B, x + Math.cos(j * 1.3 + i) * 0.095, y + 0.1 + (j % 3) * 0.035, z + Math.sin(j * 1.3 + i) * 0.095, 0.024, '#f28a1e');
      }
      [[0.27, 3.03, 1.75, 0.05], [0.27, 2.0, 1.75, 0.05], [-0.6, 2.5, 0.05, 1.05], [1.15, 2.5, 0.05, 1.05]].forEach(function (p) { B.box(p[0], -0.02, p[1], p[2], 0.09, p[3], '#57534f'); });
      });
      // 풍력발전기
      [[-4.35, -1.6, 0.4], [-4.6, -0.8, 1.2], [-4.45, 0.0, 0.1]].forEach(function (p) {
        y = h(p[0], p[1]);
        C.move(B, p, p, 1.5, function () {
        B.cyl(p[0], y - 0.05, p[1], 0.018, 0.035, 1.15, 8, '#f6f7f7'); B.box(p[0], y + 1.08, p[1], 0.06, 0.06, 0.14, '#eef0f0');
        for (k = 0; k < 3; k++) { var a = p[2] + k * Math.PI * 2 / 3; C.beam(B, [p[0], y + 1.11, p[1] + 0.09], [p[0] + Math.sin(a) * 0.5, y + 1.11 + Math.cos(a) * 0.5, p[1] + 0.09], 0.028, '#ffffff'); }
        }, [y, y]);
      });
      // 해안 주상절리
      for (i = 0; i < 26; i++) { x = 0.6 + (i % 13) * 0.17; for (z = 2.5; island(x, z) > 0.08;) z += 0.03; z += Math.floor(i / 13) * 0.17; B.cyl(x, -0.6, z, 0.095, 0.095, 0.8 + 0.3 * Math.abs(Math.sin(i * 2.1)), 6, i % 2 ? '#4d4a49' : '#5b5856'); }
      C.lighthouse(B, 5.1, h(5.1, -2.2) - 0.04, -2.2, 0.85, '#f4f3ef');
    }
  });
})();
