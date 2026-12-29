/* 태백: 매봉산 바람의언덕과 고랭지 배추밭, 태백산 천제단, 황지연못, 구문소, 철암탄광, 겨울 눈축제 */
(function () {
  'use strict';
  var C = Scene, K = Kit, AX = -4.1, AZ = -2.3, PX = -0.5, PZ = 2.6;
  function streamX(z) { return 3.0 + 0.45 * Math.sin(z * 0.9 + 0.6); }
  function field(x, z) { return x > -1.6 && x < 5 && z < -1.5 && z > -4.4; } // 배추밭 비탈

  C.define({
    id: 'taebaek', name: '태백', plate: 'TAEBAEK', base: '#484a4c', continent: '아시아', country: '한국', lat: 37.1641, lon: 128.9856, tz: 'Asia/Seoul', offset: 32400,
    mean: [-5, -2, 3, 9, 15, 18, 22, 22, 17, 11, 4, -2], ground: 'grass', margin: 0.55, townTop: -0.9, flow: [0, 1], open: 0.62,
    shore: function (x, z) { return Math.min(z > -0.9 ? Math.abs(x - streamX(z)) - 0.32 : C.hyp(x - streamX(-0.9), z + 0.9) - 0.32, C.hyp((x - PX) / 1.25, z - PZ) - 0.75); },
    hills: function (x, z) { var r = 2.15 * K.smooth(-0.9, -4.6, z) * (0.85 + 0.12 * Math.sin(x * 1.1)); return Math.max(r, C.peaks([[AX, AZ, 2.35, 1.25], [-5.6, -4.9, 2.6, 1.2]], x, z, 0.08)); },
    rock: [2.5, 3.2],
    paint: function (c, x, y, z, n, d, month, flora) {
      if (field(x, z) && y > 0.2) { var g = Math.sin((z + x * 0.25) * 17) > 0; c.set(month > 5 && month < 10 ? (g ? '#8fca6a' : '#5f8f49') : g ? '#a98d68' : '#93774f'); return true; }
      if (y > 0.1) { c.set(flora.hill); return true; }
      return false;
    },
    keep: [[PX, PZ, 1.3, 1.1], [-3.8, 2.6, 1.7, 1.5], [3.1, 3.2, 1.3, 1.1], [0.6, 4.9, 1.3, 0.8], [-3.4, 4.75, 2.5, 0.45]],
    block: function (B, x, z, r, r2, seed) { if (r < 0.35) return true; var h = 0.18 + r2 * 0.34; C.block(B, x, z, 0.36, h, 0.28, ['#efe7d8', '#dfd3c0', '#d6dfe0'][Math.floor(r2 * 3)], 1, { seed: seed }); if (r2 < 0.65) C.gable(B, x, h, z, 0.44, 0.14, 0.36, ['#4f7fa6', '#b9563d', '#66806b'][Math.floor(r * 30) % 3]); return false; },
    forest: { n: 150, max: 2.7, pine: 0.75, skip: function (x, z) { return field(x, z) || C.hyp(x - AX, z - AZ) < 0.85; } }, bank: 22,
    landmarks: function (B, h, month) {
      var i, k, x, y, z;
      [[-1.0, -4.4, 0.2], [0.35, -4.7, 1.4], [1.7, -4.4, 0.9], [3.05, -4.7, 0.1], [4.4, -4.4, 1.1]].forEach(function (p) { C.turbine(B, p[0], h(p[0], p[1]) - 0.05, p[1], 1.9, p[2]); });
      if (month > 5 && month < 10) for (i = 0; i < 16; i++) for (k = 0; k < 4; k++) { x = -1.2 + i * 0.38; z = -2.0 - k * 0.52 - x * 0.06; C.ball(B, x, h(x, z) + 0.03, z, 1, k % 2 ? '#a6da7a' : '#8fce66', { sx: 0.09, sy: 0.07, sz: 0.09 }); }
      // 천제단: 돌로 쌓은 둥근 제단
      C.put(B, AX, AZ, 1.7, function () { for (i = 0; i < 5; i++) B.cyl(0, i * 0.085 - 0.1, 0, 0.47 - i * 0.02, 0.49 - i * 0.02, 0.08, 16, ['#9b958a', '#b0a99c', '#8a8479'][i % 3]); B.cyl(0, 0.32, 0, 0.29, 0.29, 0.03, 14, '#c9c2b3'); for (i = 0; i < 6; i++) B.box(0, -0.12 + i * 0.075, 0.68 - i * 0.05, 0.24, 0.08, 0.07, '#c4bdae'); B.box(0, 0.35, -0.03, 0.1, 0.24, 0.05, '#e6e1d5'); }, h(AX, AZ) + 0.02);
      // 황지연못: 돌 난간과 구름다리
      for (i = 0; i < 26; i++) { var a = i * 0.2417; B.box(PX + Math.cos(a) * 1.12, -0.05, PZ + Math.sin(a) * 0.9, 0.16, 0.15, 0.12, i % 2 ? '#b8b1a3' : '#a59e90', { ry: -a }); }
      for (i = 0; i < 9; i++) { x = PX - 1.1 + i * 0.275; y = 0.05 + 0.24 * Math.sin(Math.PI * i / 8); B.box(x, y, PZ, 0.29, 0.05, 0.28, '#c9c2b3'); [-0.13, 0.13].forEach(function (s) { B.box(x, y + 0.05, PZ + s, 0.03, 0.1, 0.03, '#e4dfd2'); }); }
      // 구문소: 강물이 뚫은 바위 문
      C.put(B, streamX(3.2), 3.2, 1.35, function () {
        var c = ['#8c867b', '#a19a8c', '#777167']; [[-0.62, 0], [0.62, 0.05], [-0.95, -0.12], [0.95, -0.1]].forEach(function (p, j) { B.cyl(p[0], -0.4, p[1], 0.22, 0.38, 1.35 + (j < 2 ? 0.2 : -0.35), 7, c[j % 3], { ry: j * 1.3 }); });
        for (i = 0; i < 7; i++) { var u = i / 6; C.ball(B, -0.5 + u, 0.86 + 0.3 * Math.sin(u * Math.PI), 0, 1, c[i % 3], { sx: 0.25, sy: 0.24, sz: 0.31 }); } C.ball(B, 0, 1.33, -0.02, 1, '#6d9752', { sx: 0.5, sy: 0.09, sz: 0.26 });
      });
      // 철암탄광: 수직갱 권양탑과 선탄 시설
      C.put(B, -3.8, 2.6, 1.45, function () {
        var s = '#4f6470'; [-0.18, 0.18].forEach(function (u) { [-0.15, 0.15].forEach(function (v) { C.beam(B, [-0.55 + u, 0, v], [-0.55 + u * 0.6, 1.45, v * 0.7], 0.045, s); }); C.beam(B, [-0.02, 0, u], [-0.5, 1.4, u * 0.5], 0.05, s); });
        [0.4, 0.8, 1.2].forEach(function (y) { B.box(-0.55, y, 0, 0.34 - y * 0.08, 0.035, 0.29 - y * 0.06, s); }); B.box(-0.55, 1.45, 0, 0.4, 0.04, 0.34, s);
        [-0.06, 0.06].forEach(function (v) { C.ring(B, -0.55, 1.66, v, 0.19, 0.02, '#c8452f', { n: 18 }); }); for (i = 0; i < 4; i++) B.box(-0.55, 1.655, 0, 0.36, 0.014, 0.12, '#c8452f', { rz: i * 0.785 });
        C.block(B, 0.35, -0.15, 0.7, 0.62, 0.5, '#a9a193', 1); C.gable(B, 0.35, 0.62, -0.15, 0.76, 0.18, 0.58, '#7a5a48'); C.beam(B, [0.55, 0.6, 0.15], [0.05, 0.12, 0.78], 0.13, '#8c969b'); B.cyl(0.0, 0, 0.75, 0.01, 0.34, 0.3, 10, '#2f3032'); B.cyl(-0.45, 0, 0.72, 0.01, 0.24, 0.2, 10, '#38393b');
      });
      C.beam(B, [-5.95, -0.0, 4.75], [-1.2, -0.0, 4.75], 0.04, '#8f887b', { w: 0.24 }); C.train(B, -2.2, 0.02, 4.75, 0, 4, '#f3f1ea', '#e0508a', 1.5); // 협곡열차
      // 겨울에는 눈조각과 이글루, 그 밖에는 해바라기밭
      if (month === 12 || month < 3) C.put(B, 0.7, 4.9, 1.6, function () { C.dome(B, -0.42, 0, 0, 0.28, '#f1f7fc', 0.95); B.box(-0.42, 0, 0.27, 0.14, 0.17, 0.12, '#cfe2ef'); C.ball(B, 0.25, 0.17, 0, 0.19, '#fbfdff'); C.ball(B, 0.25, 0.43, 0, 0.14, '#fbfdff'); C.ball(B, 0.25, 0.63, 0, 0.1, '#fbfdff'); C.limb(B, [0.25, 0.63, 0.09], [0.25, 0.62, 0.21], 0.022, 0.004, '#f28a2e', 5); B.cyl(0.25, 0.7, 0, 0.07, 0.07, 0.1, 10, '#2f3a48'); B.cyl(0.25, 0.7, 0, 0.12, 0.12, 0.018, 10, '#2f3a48'); B.box(0.25, 0.52, 0, 0.2, 0.04, 0.2, '#d8402f'); }, 0);
      else for (i = 0; i < 7; i++) for (k = 0; k < 4; k++) { x = -0.35 + i * 0.32; z = 4.5 + k * 0.28; B.box(x, 0, z, 0.02, 0.24, 0.02, '#6f9a4a'); if (month > 6 && month < 10) { C.disc(B, x, 0.26, z, 0.085, '#ffc52e', { n: 9 }); C.disc(B, x, 0.26, z + 0.01, 0.04, '#6b4526', { n: 8 }); } else C.ball(B, x, 0.2, z, 0.06, '#7fa857'); }
    }
  });
})();
