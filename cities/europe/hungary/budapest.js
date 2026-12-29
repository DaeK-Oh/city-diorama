/* 부다페스트: 국회의사당, 세체니 다리, 부다성, 어부의 요새와 마차시 성당, 성 이슈트반 대성당, 겔레르트 언덕, 도나우강 */
(function () {
  'use strict';
  var C = Scene, CX = -4.1, CZ = 0.6, FX = -3.9, FZ = -2.7, GX = -4.5, GZ = 4.3, BR = 1.9;
  function riverX(z) { return -0.55 + 0.3 * Math.sin(z * 0.5 + 0.8); }

  function parliament(B) { // 정면은 +z, 폭 약 3
    var c = '#f1e8d6', d = '#a5574a', i;
    B.box(0, 0, 0, 2.9, 0.36, 0.5, c, { win: { s: 1.25, nx: 34, nz: 6, ny: 2 } }); C.taper(B, 0, 0.36, 0, 2.86, 0.16, 0.48, 0.86, d); [-1.3, 1.3].forEach(function (x) { B.box(x, 0, 0, 0.36, 0.44, 0.66, c, { win: { s: 1.25, nx: 4, nz: 7, ny: 3 } }); C.taper(B, x, 0.44, 0, 0.36, 0.2, 0.64, 0.5, d); });
    [-0.72, 0.72].forEach(function (x) { B.box(x, 0, 0, 0.42, 0.52, 0.62, c, { win: { s: 1.25, nx: 5, nz: 7, ny: 3 } }); C.taper(B, x, 0.52, 0, 0.42, 0.3, 0.6, 0.35, d); });
    B.box(0, 0, 0.05, 0.72, 0.52, 0.7, c, { win: { s: 1.25, nx: 8, nz: 7, ny: 3 } }); B.cyl(0, 0.52, 0, 0.3, 0.33, 0.24, 16, c, { win: { s: 1.3, nx: 16, ny: 1 } }); C.dome(B, 0, 0.76, 0, 0.295, d, 1.45); B.cyl(0, 1.15, 0, 0.05, 0.07, 0.16, 8, c); B.cyl(0, 1.31, 0, 0.002, 0.055, 0.42, 8, d);
    for (i = 0; i < 16; i++) { var a = i * Math.PI / 8; B.cyl(Math.cos(a) * 0.33, 0.52, Math.sin(a) * 0.33, 0.003, 0.022, 0.42, 5, c); }
    [-0.4, 0.4].forEach(function (x) { B.box(x, 0, 0.32, 0.13, 0.75, 0.13, c, { win: { s: 1.3, nx: 1, nz: 1, ny: 4 } }); B.cyl(x, 0.75, 0.32, 0.003, 0.08, 0.5, 8, d); });
    for (i = 0; i < 22; i++) if (Math.abs(i - 10.5) > 2.4) { B.cyl(-1.42 + i * 0.135, 0.3, 0.26, 0.003, 0.024, 0.3, 5, '#fbf5e8'); B.box(-1.42 + i * 0.135, 0, 0.27, 0.028, 0.34, 0.035, '#fbf5e8'); }
    B.box(0, -0.05, 0.42, 3.1, 0.06, 0.35, '#d9cfba');
  }
  function buda(B) { // 정면은 +z, 폭 약 2.6
    var c = '#eadfc8', d = '#6f9a8c', i;
    B.box(0, -0.4, 0.05, 2.75, 0.42, 0.75, '#c4b799'); C.block(B, 0, 0, 2.5, 0.44, 0.42, c, 1); C.taper(B, 0, 0.44, 0, 2.5, 0.13, 0.42, 0.8, d); [-1.1, 1.1].forEach(function (x) { C.block(B, x, 0.08, 0.38, 0.5, 0.58, c, 1); C.taper(B, x, 0.5, 0.08, 0.38, 0.17, 0.58, 0.5, d); });
    B.box(0, 0, 0.1, 0.62, 0.56, 0.5, c, { win: { s: 1.25, nx: 7, nz: 5, ny: 3 } }); for (i = 0; i < 6; i++) B.cyl(-0.25 + i * 0.1, 0.05, 0.38, 0.022, 0.022, 0.48, 7, '#f7efdd'); C.gable(B, 0, 0.55, 0.25, 0.3, 0.12, 0.62, c, Math.PI / 2); B.cyl(0, 0.56, 0, 0.23, 0.25, 0.24, 14, c, { win: { s: 1.3, nx: 12, ny: 1 } }); C.dome(B, 0, 0.8, 0, 0.24, d, 1.05); B.cyl(0, 1.03, 0, 0.06, 0.07, 0.11, 8, c); C.dome(B, 0, 1.14, 0, 0.07, d, 1.3);
  }
  function bastion(B) { // 어부의 요새: 흰 고깔 탑들
    var c = '#f7f1e3', i; B.box(0, -0.35, 0, 1.9, 0.47, 0.3, '#e6dcc6'); for (i = 0; i < 11; i++) B.box(-0.85 + i * 0.17, 0.12, 0.1, 0.05, 0.16, 0.05, c); B.box(0, 0.27, 0.1, 1.85, 0.04, 0.1, c);
    [[-0.9, 0.42, 0.13], [-0.45, 0.36, 0.11], [0.05, 0.62, 0.17], [0.5, 0.36, 0.11], [0.92, 0.42, 0.13]].forEach(function (t) { B.cyl(t[0], -0.35, 0.04, t[2], t[2] * 1.12, t[1] + 0.35, 10, c, { win: { s: 1.3, nx: 8, ny: 4 } }); B.cyl(t[0], t[1], 0.04, t[2] * 1.1, t[2] * 1.1, 0.03, 10, '#e6dcc6'); B.cyl(t[0], t[1] + 0.03, 0.04, 0.004, t[2] * 1.05, t[2] * 2.4, 10, '#ece2cd'); });
    // 마차시 성당: 무늬 기와와 높은 탑
    B.box(0.1, 0, -0.55, 1.0, 0.42, 0.42, c, { win: { s: 1.3, nx: 8, nz: 4, ny: 1 } }); for (i = 0; i < 5; i++) C.gable(B, -0.3 + i * 0.2, 0.42, -0.55, 0.2, 0.34, 0.46, ['#c9763c', '#5f8f5a', '#e0b04c'][i % 3]); B.box(-0.5, 0, -0.45, 0.24, 1.0, 0.24, c, { win: { s: 1.3, nx: 2, nz: 2, ny: 5 } }); B.cyl(-0.5, 1.0, -0.45, 0.004, 0.135, 0.72, 8, '#e4d9c2'); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.cyl(-0.5 + p[0] * 0.1, 0.98, -0.45 + p[1] * 0.1, 0.003, 0.03, 0.26, 5, c); });
  }
  function basilica(B) {
    var c = '#efe3cb', d = '#5f8f86', i; B.box(0, 0, -0.25, 0.9, 0.5, 1.0, c, { win: { s: 1.2, nx: 7, nz: 8, ny: 2 } }); B.box(0, 0.5, -0.25, 0.94, 0.04, 1.04, '#d9ccb0'); [-0.37, 0.37].forEach(function (x) { B.box(x, 0, 0.25, 0.27, 0.82, 0.27, c, { win: { s: 1.3, nx: 2, nz: 2, ny: 4 } }); B.box(x, 0.82, 0.25, 0.3, 0.03, 0.3, '#d9ccb0'); C.dome(B, x, 0.85, 0.25, 0.13, d, 1.25); B.cyl(x, 1.0, 0.25, 0.01, 0.035, 0.14, 6, c); });
    for (i = 0; i < 4; i++) B.cyl(-0.15 + i * 0.1, 0, 0.36, 0.022, 0.025, 0.42, 7, '#fbf3e0'); C.gable(B, 0, 0.44, 0.3, 0.24, 0.15, 0.46, c, Math.PI / 2); B.cyl(0, 0.54, -0.3, 0.29, 0.31, 0.32, 16, c, { win: { s: 1.3, nx: 14, ny: 1 } }); C.dome(B, 0, 0.86, -0.3, 0.3, d, 1.1); B.cyl(0, 1.17, -0.3, 0.06, 0.07, 0.14, 8, c); B.cyl(0, 1.31, -0.3, 0.003, 0.06, 0.2, 8, d);
  }

  C.define({
    id: 'budapest', name: '부다페스트', plate: 'BUDAPEST', base: '#6a553a', continent: '유럽', country: '헝가리', lat: 47.4979, lon: 19.0402, tz: 'Europe/Budapest', offset: 3600,
    mean: [1, 3, 7, 13, 17, 21, 23, 22, 17, 12, 6, 2], flora: C.FLORA.west, margin: 0.55, ground: '#d8cdb8', open: 0.46, flow: [0, 1],
    shore: function (x, z) { return Math.abs(x - riverX(z)) - 1.2; },
    hills: function (x, z) {
      function flat(cx, cz, a, b, h) { return h * Kit.smooth(1.4, 0.72, C.hyp((x - cx) / a, (z - cz) / b)); }
      return Math.max(flat(CX, CZ, 1.15, 1.85, 0.8), flat(FX, FZ, 1.1, 1.35, 0.8), 1.45 * C.bump(x, z, GX, GZ, 1.1));
    },
    rock: [1.1, 1.7],
    keep: [[2.1, -1.9, 1.0, 2.4], [CX, CZ, 1.5, 2.0], [FX, FZ, 1.5, 1.6], [3.7, 2.4, 0.95, 1.2], [1.4, BR, 0.7, 0.5], [4.4, -4.2, 1.0, 0.8]],
    block: function (B, x, z, r, r2, seed) {
      if (r < 0.12) return true;
      var h = 0.26 + r2 * 0.16; C.block(B, x, z, 0.42, h, 0.34, ['#f0dfb8', '#e9cfa9', '#e6dcc8', '#dcc9b0', '#f3e6c8'][Math.floor(r * 50) % 5], 1, { seed: seed }); C.taper(B, x, h, z, 0.45, 0.13, 0.37, 0.6, r2 > 0.5 ? '#b5614a' : '#8f5346'); return false;
    },
    forest: { n: 80, pine: 0.15, max: 1.2, skip: function (x, z) { return C.hyp((x - CX) / 1.1, (z - CZ) / 1.75) < 1 || C.hyp((x - FX) / 1.1, (z - FZ) / 1.3) < 1; } }, bank: 42,
    landmarks: function (B, h) {
      var i, x0 = riverX(BR) - 1.85, x1 = riverX(BR) + 1.85;
      C.put(B, 1.75, -1.9, [1.42, 1.5, 1.42], function () { parliament(B); }, 0, -Math.PI / 2);
      C.suspension(B, [x0, BR], [x1, BR], { y: 0.36, top: 1.45, w: 0.48, t: [0.27, 0.73], color: '#cbbd9f', cable: '#59666b', stone: true, n: 26 }); // 세체니 다리
      [x0 + 0.05, x1 - 0.05].forEach(function (x, k) { [-0.32, 0.32].forEach(function (s) { B.box(x, 0, BR + s, 0.24, 0.34, 0.15, '#cbbd9f'); C.ball(B, x, 0.42, BR + s, 1, '#b3a588', { sx: 0.15, sy: 0.08, sz: 0.07 }); C.ball(B, x + (k ? 0.13 : -0.13), 0.49, BR + s, 0.075, '#b3a588'); }); }); // 사자상
      C.put(B, CX + 0.25, CZ, 1.35, function () { buda(B); }, h(CX, CZ) - 0.03, Math.PI / 2); C.put(B, FX + 0.35, FZ, 1.35, function () { bastion(B); }, h(FX, FZ) - 0.03, Math.PI / 2 - 0.35);
      C.put(B, 3.7, 2.55, 1.55, function () { B.box(0, -0.01, 0, 1.15, 0.03, 1.5, '#dccfb6'); basilica(B); });
      // 겔레르트 언덕의 자유의 여신상
      C.put(B, GX, GZ, 1.4, function () { C.taper(B, 0, -0.1, 0, 0.3, 0.55, 0.3, 0.6, '#dcd3c0'); B.cyl(0, 0.45, 0, 0.05, 0.08, 0.32, 8, '#6d8577'); C.ball(B, 0, 0.81, 0, 0.045, '#6d8577'); [-1, 1].forEach(function (s) { C.limb(B, [s * 0.05, 0.75, 0], [s * 0.04, 0.98, 0.03], 0.018, 0.014, '#6d8577', 5); }); C.ball(B, 0, 1.02, 0.03, 1, '#7f9a8b', { sx: 0.15, sy: 0.02, sz: 0.045 }); }, h(GX, GZ));
      // 영웅광장
      C.put(B, 4.4, -4.2, 1.35, function () { B.cyl(0, -0.01, 0, 0.7, 0.7, 0.03, 24, '#d3c8b2'); B.box(0, 0, 0, 0.26, 0.14, 0.26, '#e6dcc6'); B.cyl(0, 0.14, 0, 0.045, 0.055, 1.25, 10, '#efe6d2'); C.ball(B, 0, 1.42, 0, 0.055, '#6d8577'); B.box(0, 1.46, 0, 0.17, 0.12, 0.02, '#6d8577'); for (i = 0; i < 12; i++) { var a = 0.35 + i * 0.22 + (i > 5 ? 0.25 : 0); B.cyl(Math.cos(a) * 0.58, 0, -Math.sin(a) * 0.5, 0.025, 0.025, 0.42, 6, '#efe6d2'); B.box(Math.cos(a) * 0.58, 0.42, -Math.sin(a) * 0.5, 0.14, 0.05, 0.08, '#e6dcc6', { ry: a + Math.PI / 2 }); } });
      C.boat(B, riverX(-1.6) - 0.2, -1.6, 1.15, Math.PI / 2, '#ffffff', { top: '#2f77b5', mast: 0 }); C.boat(B, riverX(4.0) + 0.3, 4.0, 0.95, Math.PI / 2 + 0.15, '#ffffff', { top: '#d8533f', mast: 0 });
      C.lattice(B, riverX(-4.6) - 0.0, 0.1, -4.6, [[0, 0.16], [0.35, 0.1], [0.75, 0.04]], '#4f8a6a', 0.03); C.deck(B, [riverX(-4.6) - 1.6, -4.6], [riverX(-4.6) + 1.6, -4.6], 0.12, 0.32, '#5a9474'); // 자유의 다리
    }
  });
})();
