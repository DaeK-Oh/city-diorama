/* 뉴욕: 자유의 여신상, 엠파이어 스테이트, 크라이슬러, 원 월드 트레이드 센터, 센트럴파크, 브루클린 브리지 */
(function () {
  'use strict';
  var C = Scene, K = Kit, LX = -3.45, LZ = 3.8;
  function west(z) { return -2.35 + (z > 1 ? (z - 1) * (z - 1) * 0.22 : 0); }
  function east(z) { return 2.7 - (z > 0.5 ? (z - 0.5) * (z - 0.5) * 0.15 : 0); }

  function liberty(B) {
    var g = '#7fb5a2', d = '#6ba28f', y = 0.05, x = LX, z = LZ, i;
    for (i = 0; i < 11; i++) B.add(new THREE.ConeBufferGeometry(0.17, 0.16, 3), '#cfc6b2', { x: x + Math.cos(i * 0.571) * 0.38, y: y + 0.03, z: z + Math.sin(i * 0.571) * 0.38, ry: -i * 0.571 }); // 별 모양 요새
    B.cyl(x, y - 0.05, z, 0.4, 0.42, 0.14, 11, '#d3cab7'); C.taper(B, x, y + 0.09, z, 0.42, 0.18, 0.42, 0.78, '#dcd4c2'); C.taper(B, x, y + 0.27, z, 0.3, 0.42, 0.3, 0.8, '#d3cab7'); B.box(x, y + 0.69, z, 0.27, 0.04, 0.27, '#e4ddcd');
    y += 0.73;
    B.cyl(x, y, z, 0.075, 0.135, 0.5, 9, g); B.cyl(x + 0.02, y, z + 0.03, 0.05, 0.12, 0.4, 7, d); B.cyl(x, y + 0.5, z, 0.05, 0.09, 0.09, 9, g); C.ball(B, x, y + 0.65, z, 0.057, g);
    for (i = 0; i < 7; i++) { var a = -1.2 + i * 0.4; C.beam(B, [x + Math.sin(a) * 0.05, y + 0.68 + Math.cos(a) * 0.02, z], [x + Math.sin(a) * 0.14, y + 0.7 + Math.cos(a) * 0.09, z], 0.014, g); }
    C.beam(B, [x - 0.07, y + 0.54, z], [x - 0.15, y + 0.9, z + 0.02], 0.05, g); B.cyl(x - 0.155, y + 0.9, z + 0.02, 0.05, 0.025, 0.06, 8, d); C.ball(B, x - 0.155, y + 1.0, z + 0.02, 0.04, '#ffc94d', { sy: 0.065, glow: 1 });
    C.beam(B, [x + 0.07, y + 0.52, z], [x + 0.12, y + 0.36, z + 0.07], 0.05, g); B.box(x + 0.12, y + 0.32, z + 0.1, 0.09, 0.15, 0.03, d, { rx: -0.2 });
  }
  function empire(B, x, z) {
    var c = '#d9d0bd', b = 0;
    [[0.95, 0.62, 0.35], [0.74, 0.52, 0.4], [0.56, 0.42, 1.55], [0.42, 0.34, 0.32], [0.3, 0.26, 0.2]].forEach(function (p, k) { C.block(B, x, z, p[0], p[2], p[1], c, 1, { base: b, seed: 0.1 + k * 0.05 }); b += p[2]; });
    B.cyl(x, b, z, 0.075, 0.11, 0.22, 8, '#e4dcc9', { glow: 1 }); B.cyl(x, b + 0.22, z, 0.03, 0.075, 0.1, 8, '#cfd3d4'); B.cyl(x, b + 0.32, z, 0.008, 0.022, 0.5, 6, '#cfd3d4');
  }
  function chrysler(B, x, z) {
    var b, i; C.block(B, x, z, 0.6, 0.5, 0.6, '#dcd8ce', 1); C.block(B, x, z, 0.38, 1.4, 0.38, '#e6e3da', 1, { base: 0.5, seed: 0.3 }); b = 1.9;
    for (i = 0; i < 5; i++) { C.taper(B, x, b, z, 0.36 - i * 0.065, 0.13, 0.36 - i * 0.065, 0.8, i % 2 ? '#c3ccd1' : '#dbe2e6'); [0, 1].forEach(function (s) { C.gable(B, x, b + 0.02, z, 0.37 - i * 0.065, 0.13, 0.17 - i * 0.02, '#eef3f5', s * Math.PI / 2); }); b += 0.12; }
    C.pyramid(B, x, b, z, 0.08, 0.6, 0.08, '#dfe6ea'); B.cyl(x, 1.95, z, 0.13, 0.13, 0.42, 8, '#fff0c4', { glow: 1 });
  }

  C.define({
    id: 'newyork', name: '뉴욕', plate: 'NEW YORK', base: '#4a4f5a', continent: '미주', country: '미국', lat: 40.7128, lon: -74.006, tz: 'America/New_York', offset: -18000,
    mean: [1, 2, 6, 12, 17, 22, 25, 25, 21, 15, 9, 4], freeze: 0.55, flora: C.FLORA.west, margin: 0.36, flow: [0, 1], ground: '#c9c5bb', step: 0.76, open: 0.46, size: [1.5, 1.15, 1.5],
    shore: function (x, z) {
      var man = Math.min(x - west(z), east(z) - x), bk = x - (4.15 + 0.25 * Math.sin(z * 0.9)), nj = -5.05 - x + 0.2 * Math.sin(z * 1.3);
      return Math.max(man, bk, nj, C.islet(x, z, LX, LZ, 0.95));
    },
    paint: function (c, x, y, z, n, d, month, flora) { // 센트럴파크
      if (x > -1.05 && x < 1.25 && z < -3.0 && d > 0.3) { c.set(flora.grass); return true; }
      if (C.hyp(x - LX, z - LZ) < 0.95 && d > 0.12) { c.set(flora.grass); return true; }
      return false;
    },
    keep: [[0.1, -4.6, 1.2, 1.65], [-0.75, -0.9, 0.7, 0.5], [1.0, -1.1, 0.48, 0.48], [0.85, 2.0, 0.55, 0.55], [0.55, -2.55, 0.25, 0.2], [LX, LZ, 0.9, 0.9], [3.2, 1.75, 2.1, 0.35]],
    block: C.midrise({ tones: ['#d8cab4', '#c9b6a0', '#b98f76', '#dcd6ca', '#b5bdc1', '#a8806a', '#e3ddd0'], glass: 0.45, park: 0.03, tall: 1.5,
      core: function (x, z) { return x > 3 || x < -4 ? 0.05 : 0.8 * C.bump(x, z, 0.3, -1.3, 1.6) + 0.95 * C.bump(x, z, 0.1, 2.3, 1.0) + 0.12; } }),
    bank: 30,
    plant: function (tree, rand) { for (var i = 0; i < 75; i++) { var x = -0.95 + rand() * 2.1, z = -5.75 + rand() * 2.6; if (C.hyp(x - 0.3, (z + 4.3) * 1.2) > 0.42) tree(x, z, 0.24 + rand() * 0.13); } tree(LX - 0.7, LZ - 0.25, 0.26); tree(LX + 0.7, LZ - 0.2, 0.26); },
    landmarks: function (B) {
      C.move(B, [LX, LZ], [LX, LZ], 1.55, function () { liberty(B); });
      C.move(B, [-0.45, -0.8], [-0.75, -0.9], [1.35, 1.15, 1.35], function () { empire(B, -0.45, -0.8); });
      C.move(B, [1.25, -1.2], [1.0, -1.1], [1.4, 1.25, 1.4], function () { chrysler(B, 1.25, -1.2); });
      // 원 월드 트레이드 센터: 모서리를 깎아 올린 유리탑
      C.move(B, [0.05, 2.3], [0.85, 2.0], [1.5, 1.2, 1.5], function () {
      C.block(B, 0.05, 2.3, 0.56, 0.35, 0.56, '#c3d2d9', 2); C.taper(B, 0.05, 0.35, 2.3, 0.56, 2.75, 0.56, 0.7, '#a6c6d6', { win: { s: 2.3, nx: 28, ny: 26 } }); C.taper(B, 0.05, 0.35, 2.3, 0.4, 2.76, 0.4, 0.98, '#b9d4e0', { ry: Math.PI / 4, win: { s: 2.2, nx: 20, ny: 26 } }); B.cyl(0.05, 3.1, 2.3, 0.12, 0.12, 0.05, 12, '#e9eef0'); B.cyl(0.05, 3.15, 2.3, 0.008, 0.03, 0.75, 6, '#eef2f3'); C.ball(B, 0.05, 3.9, 2.3, 0.022, '#ff5a45', { glow: 1 });
      });
      C.block(B, 0.55, -2.55, 0.23, 3.05, 0.23, '#eae8e1', 1, { seed: 0.3 }); // 432 파크
      C.taper(B, -0.35, 0, -2.6, 0.2, 2.6, 0.26, 0.45, '#cdb79a', { win: { s: 1.3, nx: 16, ny: 26 } });
      B.cyl(0.3, -0.01, -4.3, 0.4, 0.4, 0.03, 20, '#6fa6bf', { sz: 0.75 }); // 저수지
      C.suspension(B, [1.45, 1.6], [5.3, 1.95], { y: 0.46, top: 1.7, w: 0.52, t: [0.29, 0.66], color: '#a98d73', cable: '#d8d4c8', stone: true, n: 26 });
      // 타임스스퀘어 전광판
      C.move(B, [-1.2, -1.1], [0.55, -0.1], 2, function () {
      ['#ff5a4e', '#ffc83d', '#4fb7ff', '#ff7ab8', '#69e0a5', '#f4f1ea'].forEach(function (c, i) { B.box(-1.25 + (i % 2) * 0.14, 0.12 + (i % 3) * 0.16, -1.45 + i * 0.13, 0.1, 0.15, 0.09, c, { glow: 1 }); });
      });
      // 스태튼아일랜드 페리
      C.move(B, [-1.2, 4.9], [-0.9, 5.1], 1.7, function () {
      B.box(-1.2, -0.16, 4.9, 0.6, 0.14, 0.22, '#e88a2e'); B.box(-1.2, -0.02, 4.9, 0.46, 0.1, 0.18, '#f0963a', { win: { s: 1.2, nx: 9, nz: 3, ny: 1 } }); B.box(-1.2, 0.08, 4.9, 0.12, 0.07, 0.1, '#f7f4ec');
      }, [-0.15, -0.15]);
      
    }
  });
})();
