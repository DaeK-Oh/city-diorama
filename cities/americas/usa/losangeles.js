/* 로스앤젤레스: 할리우드 사인, 그리피스 천문대, 다운타운, 디즈니 콘서트홀, 산타모니카 피어, 야자수 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE;
  var FONT = { H: ['101', '101', '111', '101', '101'], O: ['111', '101', '101', '101', '111'], L: ['100', '100', '100', '100', '111'], Y: ['101', '101', '010', '010', '010'], W: ['10101', '10101', '10101', '10101', '01010'], D: ['110', '101', '101', '101', '110'] };
  function coast(x) { return 3.0 + 0.3 * Math.sin(x * 0.6 + 1) + x * 0.13; }

  C.define({
    id: 'losangeles', name: 'LA', plate: 'LOS ANGELES', base: '#80573a', continent: '미주', country: '미국', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles', offset: -28800,
    mean: [14, 15, 16, 17, 19, 21, 24, 24, 24, 21, 17, 14], freeze: 0, flora: C.FLORA.dry, sand: '#ecdcb2', beach: 0.6, margin: 0.95, townTop: -3, ground: '#d2c9b6',
    shore: function (x, z) { return coast(x) - z; },
    hills: function (x, z) { return C.peaks([[-5, -5.4, 1.7, 1.2], [-2.7, -5.2, 2.0, 1.2], [-0.4, -5.3, 2.25, 1.2], [2.3, -4.9, 1.7, 1.15], [5, -5.3, 2.0, 1.2]], x, z, 0.12) * (1 - K.smooth(-3.7, -2.7, z)); },
    rock: [2.4, 3.2],
    keep: [[3.75, -0.2, 1.75, 1.2], [0.4, 0.8, 1.05, 0.8], [2.95, -3.8, 0.9, 0.5]],
    block: function (B, x, z, r, r2, seed, rand) {
      return C.midrise({ tones: ['#f2e8d6', '#e9d3b8', '#e6c3a6', '#f4f0e6', '#d8d5cb', '#efdcc0'], glass: 0.2, park: 0.3, roof: ['#c9744f', '#b8633f', '#d6d0c2', '#cf8259'], core: function (a, b) { return 0.75 * C.bump(a, b, 2.9, 0.1, 1.5); } })(B, x, z, r, r2, seed, rand);
    },
    spotTree: 'palm', forest: { n: 120, pine: 0.35, max: 1.5, skip: function (x, z) { return (x > -2.6 && x < 1.0 && z > -4.6) || C.hyp(x - 2.95, z + 3.8) < 0.95 || (x < 2.2 && x > -3.4 && z > -4.6); } },
    plant: function (tree) { for (var x = -5.7; x < 5.8; x += 0.66) { tree(x, coast(x) - 0.82, 0.58 + 0.08 * Math.sin(x * 7), 'palm'); } for (x = -4.5; x < 1; x += 0.75) tree(x, -0.4, 0.55, 'palm'); },
    landmarks: function (B, h) {
      var x, y, z, i, cx = -2.35, mean = 0;
      for (i = 0; i < 9; i++) mean += h(-2.2 + i * 0.5, -3.95) / 9;
      // 산비탈의 흰 글자
      'HOLLYWOOD'.split('').forEach(function (ch) {
        var f = FONT[ch], w = f[0].length, r, c, u = 0.108, gy = mean + 0.12 + 0.3 * (h(cx + w * u / 2, -3.95) - mean);
        for (r = 0; r < 5; r++) for (c = 0; c < w; c++) if (f[r].charAt(c) === '1') B.box(cx + c * u, gy + 0.02 + (4 - r) * u, -3.92, u * 1.02, u * 1.02, 0.05, '#ffffff');
        B.box(cx + w * u / 2 - u / 2, gy - 0.75, -3.96, 0.03, 0.85, 0.03, '#9a958a');
        cx += (w + 1) * u + 0.045;
      });
      // 그리피스 천문대
      x = 2.95; z = -3.75; y = h(x, z) - 0.12;
      C.move(B, [x, z], [x, z], 1.5, function () {
      B.box(x, y - 0.3, z, 1.15, 0.46, 0.55, '#e6e0d2'); C.block(B, x, z, 0.95, 0.2, 0.3, '#f6f3ea', 1, { base: y + 0.16 });
      B.cyl(x, y + 0.16, z, 0.21, 0.21, 0.27, 16, '#f6f3ea'); C.dome(B, x, y + 0.43, z, 0.2, '#5f7f78'); [-0.42, 0.42].forEach(function (s) { B.cyl(x + s, y + 0.16, z, 0.12, 0.12, 0.23, 12, '#f6f3ea'); C.dome(B, x + s, y + 0.39, z, 0.115, '#5f7f78'); });
      }, [y, y]);
      // 다운타운
      x = 2.9; z = 0.1;
      C.move(B, [3.1, 0], [3.75, -0.2], 1.3, function () {
      B.cyl(x, 0, z, 0.27, 0.3, 2.2, 14, '#dcd8cc', { win: { s: 1.25, nx: 26, ny: 21 } }); B.cyl(x, 2.2, z, 0.22, 0.27, 0.28, 14, '#e8e4d8', { win: { s: 1.2, nx: 22, ny: 3 } }); B.cyl(x, 2.48, z, 0.2, 0.22, 0.09, 14, '#ffe2a6', { glow: 1 }); // 원통형 뱅크타워
      C.taper(B, x + 0.72, 0, z - 0.3, 0.42, 2.75, 0.42, 0.88, '#a5c4d3', { win: { s: 2.3, nx: 24, ny: 26 } }); C.taper(B, x + 0.72, 2.75, z - 0.3, 0.36, 0.3, 0.12, 0.2, '#cfe0e8'); B.cyl(x + 0.72, 3.0, z - 0.3, 0.01, 0.02, 0.35, 5, '#eef2f3'); // 윌셔그랜드
      [[-0.55, -0.45, 1.75, '#8f7565'], [-0.1, -0.62, 1.95, '#b5c3ca'], [0.35, 0.45, 1.45, '#a9b9c1'], [0.95, 0.35, 1.2, '#c9c0b2'], [-0.6, 0.3, 1.25, '#90aebd']].forEach(function (p, k) { C.block(B, x + p[0], z + p[1], 0.36, p[2], 0.34, p[3], k % 2 ? 2 : 1, { seed: k * 0.08 }); });
      // LA 시청
      C.block(B, 4.65, 0.4, 0.62, 0.42, 0.5, '#f1ede1', 1); C.block(B, 4.65, 0.4, 0.27, 1.05, 0.27, '#f4f1e6', 1, { base: 0.42 }); C.pyramid(B, 4.65, 1.47, 0.4, 0.27, 0.26, 0.27, '#e4dfd0');
      });
      // 디즈니 콘서트홀: 휘어진 금속판
      x = 1.0; z = 0.7; C.move(B, [1, 0.7], [0.4, 0.8], 1.75, function () {
      B.box(x, 0, z, 1.1, 0.08, 0.8, '#d8d2c4');
      [[-0.3, 0.1, 0.5, 0.52, 0.5, 0.25], [0.05, -0.1, 0.6, 0.7, -0.35, -0.2], [0.32, 0.12, 0.42, 0.5, 0.9, 0.28], [-0.08, 0.24, 0.55, 0.36, 0.1, -0.3], [-0.36, -0.16, 0.36, 0.44, -0.8, 0.3]].forEach(function (p) {
        B.add(new T.CylinderBufferGeometry(p[2] * 0.5, p[2] * 0.3, p[3], 14), '#d3d9dd', { x: x + p[0], y: 0.08 + p[3] / 2, z: z + p[1], ry: p[4] * 3, rz: p[5], sz: 0.5 });
      });
      });
      // 산타모니카 피어
      x = -2.7; var z0 = coast(x) - 0.45; B.box(x, 0.06, (z0 + 5.6) / 2, 1.15, 0.05, 5.6 - z0, '#a98360');
      for (z = z0 + 0.3; z < 5.6; z += 0.36) [-0.5, 0, 0.5].forEach(function (s) { B.box(x + s, -0.6, z, 0.045, 0.68, 0.045, '#7b5f47'); });
      C.ferris(B, x + 0.05, 0.11, 4.55, 0.92, '#e25a4a', 0.35, 18); B.box(x, 0.11, 3.35, 0.6, 0.28, 0.5, '#f0c65a'); C.gable(B, x, 0.39, 3.35, 0.72, 0.18, 0.62, '#4a93c4'); C.pyramid(B, x + 0.2, 0.11, 5.35, 0.42, 0.45, 0.42, '#e8705a');
      for (i = 0; i < 9; i++) C.beam(B, [x - 0.3, 0.2 + 0.18 * Math.abs(Math.sin(i * 0.8)), 4.0 + i * 0.13], [x - 0.3, 0.2 + 0.18 * Math.abs(Math.sin((i + 1) * 0.8)), 4.13 + i * 0.13], 0.03, '#f0c65a');
      // 해변 구조대 초소와 파라솔
      [0.4, 3.4].forEach(function (a) { var b = coast(a) - 0.3; C.move(B, [a, b], [a, b], 1.7, function () { B.box(a, 0, b, 0.03, 0.12, 0.03, '#8f7a60'); B.box(a, 0.1, b, 0.2, 0.14, 0.18, '#7fb8d6'); C.gable(B, a, 0.24, b, 0.25, 0.06, 0.24, '#f3f1ea'); }); });
      for (i = 0; i < 9; i++) { x = -1.4 + i * 0.8; if (Math.abs(x - 0.4) < 0.2) continue; z = coast(x) - 0.22 - 0.16 * (i % 2); y = h(x, z); B.cyl(x, y, z, 0.01, 0.01, 0.23, 4, '#efece4'); B.cyl(x, y + 0.2, z, 0.005, 0.14, 0.08, 8, ['#e8574a', '#f4c542', '#4aa3d8', '#f3f1ea'][i % 4]); }
    }
  });
})();
