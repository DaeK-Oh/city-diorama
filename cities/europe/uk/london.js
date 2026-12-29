/* 런던: 빅벤과 국회의사당, 런던아이, 타워브리지, 세인트폴 대성당, 더 샤드, 거킨, 버킹엄 궁전, 템스강 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE, WIDE = 0.78;
  function riverZ(x) { return 1.65 + 0.55 * Math.sin(x * 0.7 + 0.6); }

  function parliament(B) {
    var c = '#d8bf8c', d = '#c9ae79', x = -3.6, z = riverZ(-3.6) - 1.4, i, bx = -2.62, y;
    B.box(x, 0, z, 1.6, 0.36, 0.38, c, { win: { s: 1.2, nx: 22, nz: 5, ny: 3 } }); C.gable(B, x, 0.36, z, 1.55, 0.1, 0.32, '#6f7472');
    for (i = 0; i < 9; i++) { B.box(x - 0.76 + i * 0.19, 0, z + 0.2, 0.04, 0.44, 0.04, d); C.pyramid(B, x - 0.76 + i * 0.19, 0.44, z + 0.2, 0.045, 0.1, 0.045, d); }
    B.box(x - 0.72, 0, z, 0.32, 0.95, 0.32, c, { win: { s: 1.3, nx: 4, nz: 4, ny: 6 } }); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.box(x - 0.72 + p[0] * 0.15, 0.9, z + p[1] * 0.15, 0.06, 0.14, 0.06, d); C.pyramid(B, x - 0.72 + p[0] * 0.15, 1.04, z + p[1] * 0.15, 0.065, 0.12, 0.065, d); }); // 빅토리아 타워
    B.cyl(x + 0.05, 0.4, z, 0.05, 0.11, 0.3, 8, c); B.cyl(x + 0.05, 0.7, z, 0.005, 0.05, 0.3, 8, d);
    // 빅벤
    B.box(bx, 0, z, 0.21, 1.1, 0.21, c, { win: { s: 1.25, nx: 3, nz: 3, ny: 9 } }); B.box(bx, 1.1, z, 0.25, 0.27, 0.25, d);
    [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (p) { B.add(new T.CircleBufferGeometry(0.095, 18), '#fff6dc', { x: bx + p[0] * 0.127, y: 1.235, z: z + p[1] * 0.127, ry: Math.atan2(p[0], p[1]), glow: 1 }); C.beam(B, [bx + p[0] * 0.13, 1.235, z + p[1] * 0.13], [bx + p[0] * 0.13, 1.31, z + p[1] * 0.13], 0.012, '#2b2b2b'); });
    y = 1.37; C.taper(B, bx, y, z, 0.26, 0.13, 0.26, 0.62, '#5f6a68'); B.box(bx, y + 0.13, z, 0.15, 0.09, 0.15, '#f2d48a', { glow: 1 }); C.pyramid(B, bx, y + 0.22, z, 0.17, 0.33, 0.17, '#5f6a68');
  }
  function towerBridge(B, x) {
    var zc = riverZ(x), stone = '#d9ceb6', blue = '#5fa3c9', i;
    C.deck(B, [x, zc - 1.45], [x, zc + 1.45], 0.2, 0.34, '#7fb4d1');
    [-0.42, 0.42].forEach(function (s) {
      var z = zc + s; B.box(x, -0.7, z, 0.52, 0.8, 0.34, '#b9b09c'); B.box(x, 0.1, z, 0.36, 1.05, 0.28, stone, { win: { s: 1.3, nx: 4, nz: 3, ny: 6 } }); B.box(x, 0.24, z, 0.19, 0.3, 0.3, '#4d4840');
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.cyl(x + p[0] * 0.17, 0.1, z + p[1] * 0.13, 0.04, 0.04, 1.12, 6, '#e6dcc6'); B.cyl(x + p[0] * 0.17, 1.22, z + p[1] * 0.13, 0.002, 0.045, 0.17, 6, '#7c8a8f'); });
      C.pyramid(B, x, 1.15, z, 0.36, 0.38, 0.28, '#6f7f86');
    });
    [-0.1, 0.1].forEach(function (s) { C.beam(B, [x + s, 0.84, zc - 0.3], [x + s, 0.84, zc + 0.3], 0.07, blue); });
    [-1, 1].forEach(function (d) { [-0.16, 0.16].forEach(function (s) { for (i = 0; i < 7; i++) { var a = i / 7, b = (i + 1) / 7; C.beam(B, [x + s, 0.24 + 0.6 * a * a, zc + d * (1.4 - 0.84 * a)], [x + s, 0.24 + 0.6 * b * b, zc + d * (1.4 - 0.84 * b)], 0.035, blue); if (i > 2) B.box(x + s, 0.2, zc + d * (1.4 - 0.84 * a), 0.012, 0.6 * a * a + 0.03, 0.012, '#dcebf2'); } }); });
  }

  C.define({
    id: 'london', name: '런던', plate: 'LONDON', base: '#5a3b40', continent: '유럽', country: '영국', lat: 51.5072, lon: -0.1276, tz: 'Europe/London', offset: 0,
    mean: [5, 6, 8, 10, 14, 17, 19, 19, 16, 12, 8, 6], flora: C.FLORA.west, margin: 0.55, ground: '#cbc5b8', open: 0.6,
    shore: function (x, z) { return Math.abs(z - riverZ(x)) - WIDE; },
    paint: function (c, x, y, z, n, d, month, flora) { if (x < -2.6 && z < -3.35 && d > 0.4) { c.set(flora.grass); return true; } return false; }, // 하이드파크
    keep: [[-3.5, -0.1, 1.55, 0.75], [0.35, -1.0, 1.0, 0.75], [0.8, 4.15, 1.45, 0.65], [4.75, 4.6, 0.75, 0.75], [3.0, -1.7, 1.15, 0.9], [4.3, 1.3, 0.45, 2.0], [-4.1, -2.45, 1.4, 1.1], [-4.3, -4.8, 1.8, 1.3], [-0.9, 1.5, 0.35, 1.5], [1.1, 1.5, 0.22, 1.5], [-2.9, 4.6, 0.45, 0.45]],
    block: C.midrise({ tones: ['#c98f72', '#b97b60', '#e6dcc8', '#d8c3a5', '#efe9dc', '#a86f58', '#cfc9bd'], glass: 0.7, park: 0.13, roof: ['#5f666b', '#6d5f58', '#757c80'], core: function (x, z) { return 1.0 * C.bump(x, z, 2.8, -1.3, 1.3) + 0.35 * C.bump(x, z, 2.1, 4.1, 0.9); } }),
    bank: 44,
    plant: function (tree, rand) { for (var i = 0; i < 46; i++) tree(-5.8 + rand() * 3, -5.8 + rand() * 2.3, 0.26 + rand() * 0.16); for (i = 0; i < 6; i++) { tree(-5.2, -2.2 + i * 0.22, 0.3); tree(-3.0, -2.2 + i * 0.22, 0.3); } },
    landmarks: function (B) {
      var x, z, i, y;
      var bz = riverZ(4.3);
      C.move(B, [-3.4, 0.25], [-3.5, 0.25], [1.5, 1.75, 1.5], function () { parliament(B); });
      C.move(B, [4.3, bz], [4.3, bz], [1.7, 1.75, 1.3], function () { towerBridge(B, 4.3); });
      C.ferris(B, 0.8, 0, 4.15, 1.38, '#f1f4f5', 0.12, 32);
      // 세인트폴 대성당
      x = 0.2; z = -0.75; C.move(B, [0.2, -0.75], [0.35, -1], 1.65, function () {
      B.box(x, 0, z, 1.15, 0.36, 0.42, '#e6e0d1', { win: { s: 1.2, nx: 13, nz: 5, ny: 2 } }); B.box(x + 0.05, 0, z, 0.4, 0.36, 0.86, '#e6e0d1', { win: { s: 1.25, nx: 5, nz: 9, ny: 2 } }); C.gable(B, x, 0.36, z, 1.15, 0.12, 0.38, '#8f979a');
      B.cyl(x + 0.05, 0.36, z, 0.25, 0.27, 0.32, 18, '#efeadd', { win: { s: 1.3, nx: 18, ny: 1 } }); C.dome(B, x + 0.05, 0.68, z, 0.245, '#8ea3a6', 1.15); B.cyl(x + 0.05, 0.94, z, 0.045, 0.06, 0.14, 8, '#efeadd'); C.ball(B, x + 0.05, 1.12, z, 0.03, '#e2b650');
      [-0.15, 0.15].forEach(function (s) { B.box(x - 0.55, 0, z + s, 0.15, 0.62, 0.15, '#efeadd'); C.dome(B, x - 0.55, 0.62, z + s, 0.075, '#8ea3a6', 1.4); });
      });
      // 더 샤드
      x = 2.1; z = 4.1; C.move(B, [2.1, 4.1], [4.75, 4.6], [1.45, 1.2, 1.45], function () {
      C.block(B, x, z, 0.85, 0.2, 0.8, '#c9d2d6', 2); C.taper(B, x, 0.15, z, 0.66, 3.4, 0.6, 0.12, '#b5d0de', { ry: 0.2, win: { s: 2.35, nx: 32, ny: 32 } }); [-1, 1].forEach(function (s) { C.pyramid(B, x + s * 0.03, 3.4, z, 0.045, 0.45, 0.07, '#dcebf2'); });
      });
      // 거킨, 워키토키
      C.move(B, [2.8, -1.1], [3.0, -1.7], 1.5, function () {
      x = 2.4; z = -1.5; y = 0; [[0.2, 0.26, 0.4], [0.26, 0.275, 0.45], [0.275, 0.25, 0.4], [0.25, 0.18, 0.35], [0.18, 0.07, 0.24]].forEach(function (p, k) { B.cyl(x, y, z, p[1], p[0], p[2], 14, k % 2 ? '#7fa6a6' : '#94b9bb', { ry: k * 0.22, win: { s: 2.3, nx: 14, ny: Math.round(p[2] * 9) } }); y += p[2]; }); C.dome(B, x, y, z, 0.07, '#3f4f54');
      x = 3.15; z = -0.75; y = 0; [0.38, 0.4, 0.43, 0.47, 0.5].forEach(function (w, k) { C.block(B, x, z, w, 0.32, w * 0.75, k % 2 ? '#a9c3cf' : '#b5ced9', 2, { base: y, seed: k * 0.07 }); y += 0.32; }); B.add(new T.CylinderBufferGeometry(0.19, 0.19, 0.5, 14, 1, false, 0, Math.PI), '#d5e0e5', { x: x, y: y, z: z, rx: 0, rz: Math.PI / 2 });
      });
      // 버킹엄 궁전
      x = -4.1; z = -2.75; C.move(B, [-4.1, -2.4], [-4.1, -2.45], 1.35, function () {
      C.block(B, x, z, 1.7, 0.4, 0.4, '#e9e1cf', 1); B.box(x, 0, z + 0.05, 0.34, 0.48, 0.44, '#f1eadb'); C.gable(B, x, 0.48, z + 0.05, 0.46, 0.1, 0.36, '#e2d9c6', Math.PI / 2); [-0.75, 0.75].forEach(function (s) { B.box(x + s, 0, z + 0.05, 0.22, 0.45, 0.44, '#f1eadb'); });
      B.cyl(x, 0, -1.95, 0.2, 0.24, 0.07, 16, '#efece4'); B.box(x, 0.07, -1.95, 0.1, 0.26, 0.1, '#f4f2ec'); C.ball(B, x, 0.4, -1.95, 0.05, '#e2b650'); B.box(x, -0.02, -1.75, 1.2, 0.03, 0.9, '#c98a78');
      });
      // 다리: 웨스트민스터, 밀레니엄
      C.deck(B, [-0.9, riverZ(-0.9) - 1.15], [-0.9, riverZ(-0.9) + 1.15], 0.1, 0.34, '#7fa58c'); [-0.4, 0, 0.4].forEach(function (s) { B.box(-0.9, -0.7, riverZ(-0.9) + s, 0.3, 0.78, 0.1, '#c4bfb2'); }); C.deck(B, [1.1, riverZ(1.1) - 1.1], [1.1, riverZ(1.1) + 1.1], 0.12, 0.12, '#c9d0d3');
      // 빨간 이층버스와 전화부스
      B.box(-0.9, 0.14, riverZ(-0.9) + 0.25, 0.2, 0.36, 0.56, '#d22f27', { win: { s: 1.3, nx: 2, nz: 5, ny: 2 } }); C.move(B, [-3.3, 4.7], [-2.9, 4.6], 3.4, function () { B.box(-3.3, 0, 4.7, 0.13, 0.33, 0.13, '#d22f27', { win: { s: 2.2, nx: 2, nz: 2, ny: 3 } }); C.dome(B, -3.3, 0.33, 4.7, 0.065, '#d22f27', 0.6); });
    }
  });
})();
