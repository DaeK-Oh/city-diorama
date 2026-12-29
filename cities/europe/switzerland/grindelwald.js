/* 그린델발트: 아이거 북벽·묀히·융프라우, 베터호른, 샬레 마을, 피르스트 곤돌라와 클리프 워크, 산악열차, 바흐알프 호수 */
(function () {
  'use strict';
  var C = Scene, K = Kit, FX = 4.6, FZ = -0.4, LX = -3.9, LZ = 3.7;
  function lake(x, z) { return C.hyp((x - LX) / 1.45, z - LZ) - 0.95 + 0.1 * Math.sin(x * 3 + z * 2); }
  var PEAKS = [[-4.9, -5.0, 4.1, 2.5], [-3.3, -5.3, 3.5, 2.2], [-2.1, -5.2, 3.9, 2.2], [0.2, -4.7, 4.9, 2.5], [1.2, -5.2, 3.8, 2.0], [2.7, -5.5, 2.9, 1.9], [4.7, -5.0, 4.2, 2.3], [3.9, -5.4, 3.3, 1.9]];
  function hills(x, z) {
    var h = 0, i; for (i = 0; i < PEAKS.length; i++) { var p = PEAKS[i], a = Math.abs(x - p[0]), b = Math.abs(z - p[1]), r = (Math.max(a, b) * 0.62 + (a + b) * 0.42 + 0.1 * Math.sin(x * 6 + i * 2) * Math.cos(z * 5)) / p[3]; h = Math.max(h, p[2] * Math.max(0, 1 - r) * (1 - 0.25 * r)); } // 뾰족한 봉우리
    h *= 1 + 0.09 * C.wob(x * 1.1, z * 1.1);
    return Math.max(0, h) + 0.4 * K.smooth(1.0, -2.4, z) + 1.35 * K.smooth(1.7, 0.4, C.hyp(x - FX - 0.4, z - FZ)) * (1 - K.smooth(1.4, 2.2, z));
  }
  function chalet(B, k) { // 넓은 처마의 목조 샬레
    var w = ['#8a5a38', '#9c6b43', '#75492e'][k % 3];
    B.box(0, -0.12, 0, 0.42, 0.24, 0.36, '#f4efe4', { win: { s: 1.3, nx: 4, nz: 3, ny: 1 } }); B.box(0, 0.12, 0, 0.43, 0.15, 0.37, w, { win: { s: 1.35, nx: 4, nz: 3, ny: 1 } }); C.gable(B, 0, 0.26, 0, 0.38, 0.16, 0.42, w, Math.PI / 2); B.box(0, 0.12, 0.215, 0.46, 0.025, 0.07, '#a87a50'); for (var i = 0; i < 5; i++) C.ball(B, -0.18 + i * 0.09, 0.165, 0.245, 0.024, i % 2 ? '#e8453a' : '#f27a9a');
    [-1, 1].forEach(function (s) { C.beam(B, [s * 0.29, 0.235, 0], [0, 0.455, 0], 0.03, '#5c4132', { w: 0.52 }); }); B.box(0.1, 0.33, -0.08, 0.06, 0.16, 0.06, '#d9d2c2');
  }
  function cow(B, x, y, z, ry) { C.put(B, x, z, 1.25, function () { B.box(0, 0.08, 0, 0.2, 0.1, 0.09, '#c98f5a'); B.box(0.03, 0.079, 0, 0.06, 0.103, 0.094, '#fbf6ea'); B.box(0.13, 0.13, 0, 0.08, 0.07, 0.06, '#c98f5a'); [[-0.07, -0.03], [-0.07, 0.03], [0.07, -0.03], [0.07, 0.03]].forEach(function (p) { B.box(p[0], 0, p[1], 0.022, 0.09, 0.022, '#a87345'); }); }, y, ry); }

  C.define({
    id: 'grindelwald', name: '그린델발트', plate: 'GRINDELWALD', base: '#5e4a3a', continent: '유럽', country: '스위스', lat: 46.6242, lon: 8.0414, tz: 'Europe/Zurich', offset: 3600,
    mean: [-3, -2, 1, 5, 10, 13, 15, 15, 11, 7, 1, -2], flora: C.FLORA.west, ground: 'grass', margin: 0.6, water: '#4fa9b0', beach: 0.1, sand: '#a9a594',
    shore: function (x, z) { return lake(x, z); }, hills: hills,
    paint: function (c, x, y, z, n, d, month, flora) {
      var snow = (month > 5 && month < 10 ? 2.35 : month > 3 && month < 12 ? 1.9 : 1.45) + 0.3 * Math.sin(x * 5 + z * 2) + 0.2 * Math.sin(x * 11);
      if (z < -2.2 || C.hyp(x - FX, z - FZ) < 2.1) {
        if (y > snow && (n.y > 0.3 || Math.sin(x * 9 + y * 4) > 0)) { c.set('#f4f8fc'); return true; }
        if (y > 1.35 && (z < -2.6 || n.y < 0.7) || n.y < 0.5) { c.set(Math.sin(y * 9 + x * 2) > 0 ? '#8b8f96' : '#777c85'); return true; }
      }
      if (d > 0.1) { c.set(y > 0.35 ? flora.hill : flora.grass); return true; }
      return false;
    },
    forest: { n: 210, min: 0.2, max: 1.35, pine: 0.95, skip: function (x, z) { return z > -1.0 && x < 3.0 || C.hyp(x - FX, z - FZ) < 0.9; } }, bank: 16, bankTree: 'pine',
    plant: function (tree) { [[-5.4, 0.9], [-5.1, 0.5], [2.6, 5.3], [3.0, 5.0], [5.3, 4.9], [-0.9, -0.8], [0.5, -1.0], [-1.6, 5.4], [1.9, -0.7], [5.4, 3.0]].forEach(function (p) { tree(p[0], p[1], 0.52, 'pine'); }); },
    landmarks: function (B, h) {
      var i, y, P;
      [[-3.4, -0.3, 0.2], [-2.2, 0.3, -0.2], [-4.6, 0.3, 0.1], [-2.7, 1.35, 0.3], [-1.3, 1.2, -0.1], [0.2, -0.1, 0.15], [1.6, 0.5, -0.25], [1.4, 1.9, 0.1], [2.6, 1.6, -0.2], [0.0, 3.0, 0.25], [1.3, 3.5, -0.15], [4.6, 3.5, -0.3]].forEach(function (p, k) { C.put(B, p[0], p[1], 1.7 + (k % 3) * 0.2, function () { chalet(B, k); }, h(p[0], p[1]) + 0.12, p[2]); });
      // 마을 교회
      C.put(B, -0.5, 0.75, 1.6, function () { B.box(0, 0, -0.35, 0.42, 0.36, 0.7, '#f7f2e7', { win: { s: 1.3, nx: 3, nz: 5, ny: 1 } }); C.gable(B, 0, 0.36, -0.35, 0.74, 0.27, 0.5, '#6d5a4c', Math.PI / 2); B.box(0, 0, 0.1, 0.25, 0.72, 0.25, '#f7f2e7'); C.disc(B, 0, 0.58, 0.23, 0.07, '#ffe6a8', { glow: 1 }); C.ring(B, 0, 0.58, 0.235, 0.07, 0.01, '#4a4540'); C.taper(B, 0, 0.72, 0.1, 0.3, 0.12, 0.3, 0.6, '#6d4a3a'); C.pyramid(B, 0, 0.83, 0.1, 0.19, 0.62, 0.19, '#6d4a3a'); C.ball(B, 0, 1.47, 0.1, 0.02, '#f0c65a'); }, h(-0.5, 0.75) - 0.02);
      // 피르스트 곤돌라와 클리프 워크
      y = h(FX, FZ); C.cableway(B, [2.9, 0.95, 3.9], [FX, y + 0.62, FZ], 5, ['#f0b93a', '#e8503c', '#3f86bd']); C.put(B, 2.9, 4.1, 1.35, function () { C.block(B, 0, 0, 0.7, 0.42, 0.55, '#dfe6e8', 2); C.gable(B, 0, 0.42, 0, 0.8, 0.24, 0.66, '#7a5238'); }); B.box(3.8, 0, 1.75, 0.09, h(3.8, 1.75) + 1.55, 0.09, '#8b969c');
      C.put(B, FX + 0.1, FZ, 1.35, function () { C.block(B, 0, -0.1, 0.55, 0.3, 0.42, '#8f6240', 2); C.gable(B, 0, 0.3, -0.1, 0.64, 0.2, 0.52, '#5c4132'); }, y - 0.03);
      P = [[FX - 0.2, y + 0.02, FZ + 0.35], [FX - 1.35, y + 0.02, FZ + 0.6], [FX - 2.1, y + 0.05, FZ + 0.25]]; for (i = 0; i < 2; i++) { C.beam(B, P[i], P[i + 1], 0.04, '#b9c4ca', { w: 0.17 }); [-0.08, 0.08].forEach(function (s) { C.beam(B, [P[i][0], y + 0.15, P[i][2] + s], [P[i + 1][0], y + 0.16, P[i + 1][2] + s], 0.018, '#e6ecef'); }); } C.beam(B, [FX - 1.35, y, FZ + 0.6], [FX - 0.85, y - 0.8, FZ + 0.5], 0.035, '#9aa6ad');
      // 산악열차
      P = [[-5.95, 2.1], [-3.4, 2.2], [-0.6, 2.35], [2.0, 2.75], [5.95, 2.6]]; for (i = 0; i < 4; i++) { C.beam(B, [P[i][0], 0.02, P[i][1]], [P[i + 1][0], 0.02, P[i + 1][1]], 0.05, '#a49c8c', { w: 0.24 }); [-0.05, 0.05].forEach(function (s) { C.beam(B, [P[i][0], 0.05, P[i][1] + s], [P[i + 1][0], 0.05, P[i + 1][1] + s], 0.018, '#5d666c'); }); }
      C.train(B, 1.1, 0.05, 2.6, -0.15, 3, '#f3d23c', '#3f8f4f', 1.55);
      [[-1.6, 3.5, 0.4], [-0.9, 4.1, 2.4], [-1.9, 4.5, -0.5], [0.3, 4.7, 0.9], [4.3, 4.7, 2.8], [1.4, 4.9, 0.1]].forEach(function (p) { cow(B, p[0], h(p[0], p[1]), p[1], p[2]); });
      C.put(B, LX + 0.6, LZ - 0.85, 1.2, function () { B.box(0, -0.15, 0, 0.16, 0.2, 0.55, '#8a6a4b'); }); C.boat(B, LX - 0.2, LZ + 0.1, 0.5, 0.5, '#9c6b43', { mast: 0, cabin: '#b98a5e' });
    }
  });
})();
