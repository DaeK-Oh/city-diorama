/* 대구: 83타워와 이월드, 계산성당, 팔공산 갓바위, 대구삼성라이온즈파크, 수성못, 신천 */
(function () {
  'use strict';
  var C = Scene, TX = -2.5, TZ = -0.9, GX = 3.3, GZ = -3.1;
  function riverX(z) { return 1.35 + 0.25 * Math.sin(z * 0.7 + 1); }
  function lake(x, z) { return C.hyp((x - 4.0) / 1.25, z - 3.5) - 1.15; }

  function tower83(B) { // 다보탑을 본뜬 팔각 탑
    var c = '#ece9e2', g = '#8fb9cc', o = Math.PI / 8;
    B.cyl(0, 0, 0, 0.62, 0.68, 0.1, 8, '#d3cdbf', { ry: o }); B.cyl(0, 0.1, 0, 0.44, 0.5, 0.3, 8, '#b9d0da', { ry: o, win: { s: 2.2, nx: 24, ny: 3 } }); B.cyl(0, 0.4, 0, 0.5, 0.54, 0.05, 8, c, { ry: o });
    B.cyl(0, 0.45, 0, 0.13, 0.22, 1.5, 8, c, { ry: o });
    [0, 1, 2, 3].forEach(function (i) { var a = i * Math.PI / 2; C.beam(B, [Math.cos(a) * 0.4, 0.42, Math.sin(a) * 0.4], [Math.cos(a) * 0.12, 1.25, Math.sin(a) * 0.12], 0.07, '#dcd8ce'); });
    [[1.7, 0.36, 0.13], [1.93, 0.42, 0.14], [2.17, 0.33, 0.12]].forEach(function (p) {
      B.cyl(0, p[0], 0, p[1], p[1] * 0.75, 0.07, 8, c, { ry: o }); B.cyl(0, p[0] + 0.07, 0, p[1] * 0.94, p[1] * 0.94, p[2], 8, g, { ry: o, win: { s: 2.4, nx: 24, ny: 1 } }); B.cyl(0, p[0] + 0.05, 0, p[1] * 1.03, p[1] * 1.03, 0.02, 8, '#ffd98c', { ry: o, glow: 1 });
    });
    B.cyl(0, 2.36, 0, 0.12, 0.34, 0.14, 8, c, { ry: o }); B.cyl(0, 2.5, 0, 0.05, 0.09, 0.3, 8, '#d8533f'); B.cyl(0, 2.8, 0, 0.03, 0.045, 0.3, 6, '#f4f2ec'); B.cyl(0, 3.1, 0, 0.005, 0.025, 0.35, 5, '#d8533f');
  }
  function ballpark(B) { // 팔각형 야구장
    var i, o = Math.PI / 8;
    B.cyl(0, 0, 0, 1, 1, 0.03, 8, '#6fae55', { ry: o }); B.box(0.18, 0.03, 0.18, 0.62, 0.012, 0.62, '#c08d5c', { ry: Math.PI / 4 }); B.box(0.18, 0.04, 0.18, 0.4, 0.012, 0.4, '#6fae55', { ry: Math.PI / 4 });
    for (i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, x = Math.cos(a), z = Math.sin(a), low = i > 4 && i < 8, h = low ? 0.16 : 0.42;
      B.box(x * 0.88, 0, z * 0.88, 0.62, h * 0.5, 0.12, '#2d62ad', { ry: -a + Math.PI / 2 }); B.box(x * 1.0, 0, z * 1.0, 0.76, h, 0.12, '#e6e8e9', { ry: -a + Math.PI / 2, win: { s: 1.2, nx: 8, nz: 1, ny: 2 } });
      if (!low) B.box(x * 0.92, h, z * 0.92, 0.72, 0.035, 0.3, '#2d62ad', { ry: -a + Math.PI / 2 });
      if (i % 2) { B.box(x * 1.1, 0, z * 1.1, 0.03, 0.95, 0.03, '#b9c0c4'); B.box(x * 1.08, 0.9, z * 1.08, 0.26, 0.13, 0.03, '#fff6d6', { ry: -a + Math.PI / 2, glow: 1 }); }
    }
  }

  C.define({
    id: 'daegu', name: '대구', plate: 'DAEGU', base: '#7a4a3c', continent: '아시아', country: '한국', lat: 35.8714, lon: 128.6014, tz: 'Asia/Seoul', offset: 32400,
    mean: [1, 4, 9, 15, 20, 24, 27, 27, 22, 16, 9, 3], margin: 0.5, townTop: -2.6,
    shore: function (x, z) { return Math.min(Math.abs(x - riverX(z)) - 0.34, lake(x, z)); },
    hills: function (x, z) {
      return C.peaks([[-5.2, -5.3, 1.7, 1.2], [-2.6, -5.5, 2.3, 1.2], [0.2, -5.6, 2.0, 1.1], [5.4, -5.0, 2.2, 1.1]], x, z) + 1.5 * C.bump(x, z, GX, GZ - 0.35, 1.0) + 0.45 * C.bump(x, z, TX, TZ, 1.05);
    },
    rock: [1.4, 2.1],
    paint: function (c, x, y, z, n) { if (C.hyp(x - GX, z - GZ) < 1.3 && y > 0.5 && n.y < 0.72) { c.set('#a39d90'); return true; } return false; },
    keep: [[TX, TZ, 1.35, 1.2], [-4.75, 0.9, 0.95, 0.7], [-0.4, 1.6, 0.85, 1.15], [GX, GZ, 1.3, 1.2], [-3.7, 3.9, 1.65, 1.5], [4, 3.5, 1.7, 1.5]],
    block: C.midrise({ tones: ['#e8e1d4', '#dccfbd', '#cfd8db', '#e4cdb8', '#efece4'], glass: 0.45, core: function (x, z) { return 0.6 * C.bump(x, z, 3.6, 0.2, 1.7); } }),
    forest: { n: 150, skip: function (x, z) { return C.hyp(x - TX, z - TZ) < 0.95 || C.hyp(x - GX, z - GZ) < 0.75; } }, bank: 54,
    landmarks: function (B, h) {
      var i, a;
      C.put(B, TX, TZ, [1.2, 1.12, 1.2], function () { tower83(B); }, h(TX, TZ) - 0.06);
      C.ferris(B, -4.75, 0, 0.9, 0.78, '#e2574c', 0.35, 18);
      C.put(B, -0.4, 1.9, 1.35, function () { B.box(0, -0.01, -0.3, 1.15, 0.03, 1.6, '#d8d0c0'); C.brickChurch(B, '#a4553f', '#e6dccb', '#5b666c'); });
      // 갓바위: 넓적한 돌갓을 쓴 석불
      C.put(B, GX, GZ + 0.1, 1.6, function () { B.box(0, -0.2, -0.05, 1.0, 0.22, 0.8, '#a8a295'); C.buddha(B, '#c3bdaf', '#8f897c'); C.crag(B, -0.5, -0.42, 0.6, 0.85, 2); C.crag(B, 0.42, -0.5, 0.65, 1.1, 5); }, h(GX, GZ + 0.1) - 0.02);
      C.put(B, -3.7, 3.9, 1.25, function () { ballpark(B); });
      // 수성못: 가운데 섬과 오리배
      B.cyl(4.5, -0.4, 3.0, 0.24, 0.3, 0.36, 10, '#7fa65c');
      [[3.5, 3.3, 0.4], [4.2, 4.0, 2.1], [3.3, 4.0, -0.8]].forEach(function (p) {
        C.put(B, p[0], p[1], 1.5, function () { C.ball(B, 0, 0, 0, 1, '#ffffff', { sx: 0.17, sy: 0.08, sz: 0.11 }); C.limb(B, [0.12, 0.03, 0], [0.15, 0.2, 0], 0.035, 0.025, '#ffffff'); C.ball(B, 0.16, 0.22, 0, 0.045, '#ffffff'); B.box(0.21, 0.2, 0, 0.05, 0.02, 0.03, '#f2a02c'); B.box(-0.03, 0.15, 0, 0.18, 0.02, 0.16, '#e8584b'); }, -0.12, p[2]);
      });
      for (i = 0; i < 3; i++) { a = [-1.4, 0.55, 4.4][i]; C.deck(B, [riverX(a) - 0.7, a], [riverX(a) + 0.7, a], 0.09, 0.32); }
    },
    plant: function (tree) { tree(4.5, 3.0, 0.4); tree(4.38, 3.12, 0.3, 'pine'); }
  });
})();
