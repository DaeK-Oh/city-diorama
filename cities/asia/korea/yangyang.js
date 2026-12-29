/* 양양: 서피비치와 서퍼, 낙산사 해수관음상과 의상대, 하조대와 등대, 남대천 */
(function () {
  'use strict';
  var C = Scene, GX = 3.4, GZ = -0.9, UX = 4.75, UZ = 1.6, HX = -4.9, HZ = 2.0;
  function coast(x) { return 1.55 + 0.2 * Math.sin(x * 0.8) + 1.35 * C.bump(x, 0, UX, 0, 0.85) + 1.5 * C.bump(x, 0, HX, 0, 0.9); }
  function riverX(z) { return -2.1 + 0.35 * Math.sin(z * 0.8); }
  function surfer(B, x, z, ry, c) {
    C.put(B, x, z, 1.5, function () {
      C.ball(B, 0, 0, 0, 1, c, { sx: 0.26, sy: 0.022, sz: 0.075 }); C.limb(B, [-0.06, 0.02, 0], [-0.02, 0.13, 0], 0.022, 0.028, '#26323c', 6); C.limb(B, [0.08, 0.02, 0], [0.0, 0.13, 0], 0.022, 0.028, '#26323c', 6);
      C.limb(B, [-0.01, 0.12, 0], [0.03, 0.26, 0], 0.035, 0.035, '#26323c', 6); C.ball(B, 0.045, 0.31, 0, 0.034, '#e8b98f'); C.limb(B, [0.03, 0.24, 0], [0.13, 0.22, 0.09], 0.016, 0.012, '#e8b98f', 5); C.limb(B, [0.02, 0.24, 0], [-0.09, 0.25, -0.08], 0.016, 0.012, '#e8b98f', 5);
    }, -0.02, ry);
  }

  C.define({
    id: 'yangyang', name: '양양', plate: 'YANGYANG', base: '#386270', continent: '아시아', country: '한국', lat: 38.0754, lon: 128.6190, tz: 'Asia/Seoul', offset: 32400,
    mean: [0, 2, 6, 12, 17, 21, 24, 24, 20, 15, 8, 2], freeze: 0.25, sand: '#efdcab', beach: 0.95, margin: 1.4, townTop: -3, flow: [0, 1], open: 0.62, water: '#5fb3b8',
    shore: function (x, z) { return Math.min(coast(x) - z, z < 1.9 ? Math.abs(x - riverX(z)) - 0.42 : 9); },
    hills: function (x, z) {
      return C.peaks([[-5.3, -5.0, 2.3, 1.2], [-3.0, -5.5, 2.7, 1.1], [-0.3, -5.6, 2.2, 1.2], [2.4, -5.4, 1.9, 1.2], [5.3, -5.0, 1.6, 1.0]], x, z) + 1.05 * C.bump(x, z, GX, GZ, 1.0) + 0.75 * C.bump(x, z, UX, UZ, 0.72) + 0.85 * C.bump(x, z, HX, HZ, 0.75);
    },
    rock: [1.8, 2.5],
    paint: function (c, x, y, z, n, d, month, flora) { if (d > 0.12 && d < 1 && coast(x) - z > 1.0 && y > -0.1) { c.set(y > 0.09 ? flora.hill : flora.grass); return true; } if ((C.hyp(x - UX, z - UZ) < 1.4 || C.hyp(x - HX, z - HZ) < 1.4) && z > 0.4) { if (y > 0.4 && n.y > 0.6) c.set(flora.hill); else if (y > -0.5) c.set('#938a7c'); return true; } return false; },
    keep: [[GX, GZ, 1.3, 1.2], [HX, HZ, 1.2, 1.4], [UX, UZ, 1.2, 1.2], [0.7, 0.2, 1.6, 0.9]],
    block: function (B, x, z, r, r2, seed) { if (r < 0.4) return true; var h = 0.18 + r2 * 0.26; C.block(B, x, z, 0.36, h, 0.28, ['#f3ede1', '#e6dccb', '#dbe4e5'][Math.floor(r2 * 3)], 1, { seed: seed }); if (r2 < 0.6) C.gable(B, x, h, z, 0.44, 0.12, 0.36, ['#3f86bd', '#c9653f', '#5a8f74'][Math.floor(r * 30) % 3]); return false; },
    forest: { n: 175, pine: 0.7, skip: function (x, z) { return C.hyp(x - GX, z - GZ) < 0.7 || C.hyp(x - UX, z - UZ) < 0.6 || C.hyp(x - HX, z - HZ) < 0.75; } }, bank: 30, bankTree: 'pine',
    plant: function (tree) { tree(UX - 0.55, UZ - 0.2, 0.5, 'pine'); tree(UX + 0.5, UZ - 0.35, 0.45, 'pine'); tree(HX + 0.5, HZ + 0.15, 0.5, 'pine'); tree(HX - 0.1, HZ - 0.6, 0.42, 'pine'); },
    landmarks: function (B, h) {
      var i, x, z, c = ['#ff7a59', '#ffd23f', '#3fb6c9', '#f45d8d', '#6a7ff0', '#ffffff', '#4ecb8f'];
      // 낙산사 해수관음상과 원통보전
      C.put(B, GX, GZ, 2.0, function () { B.cyl(0, -0.1, 0, 0.42, 0.46, 0.12, 8, '#d3ccbd'); C.guanyin(B, '#f4f1e9'); }, h(GX, GZ)); C.put(B, 2.35, -1.75, 1.35, function () { C.hall(B, 0, 0, 0, 0.72, 0.42, 0.62, { wall: '#b8573f' }); C.pagoda(B, 0.0, 0, 0.5, 0.16, 5, '#cfc9bb'); }, h(2.35, -1.75) - 0.06);
      // 의상대
      C.put(B, UX, UZ, 1.6, function () { B.cyl(0, 0, 0, 0.27, 0.29, 0.06, 6, '#c9c2b3'); for (i = 0; i < 6; i++) B.cyl(Math.cos(i * 1.047) * 0.22, 0.05, Math.sin(i * 1.047) * 0.22, 0.017, 0.017, 0.3, 6, '#a8402f'); B.cyl(0, 0.33, 0, 0.25, 0.25, 0.04, 6, '#4f8f7c'); B.cyl(0, 0.36, 0, 0.03, 0.4, 0.25, 6, '#565d63'); C.ball(B, 0, 0.63, 0, 0.04, '#d9d6cc'); }, h(UX, UZ) - 0.04);
      // 하조대와 무인등대
      C.put(B, HX + 0.15, HZ - 0.15, 1.3, function () { C.hall(B, 0, 0, 0, 0.42, 0.42, 0.6, { open: 1, bays: 2, post: '#a8402f' }); }, h(HX + 0.15, HZ - 0.15) - 0.05); C.lighthouse(B, HX - 0.35, h(HX - 0.35, HZ + 0.6) - 0.05, HZ + 0.6, 1.05, '#fbfaf6');
      // 서피비치: 노란 간판, 세워 둔 보드, 파라솔
      C.put(B, 0.65, 0.35, 1.6, function () {
        [-0.75, 0.75].forEach(function (u) { B.box(u, 0, 0, 0.06, 0.62, 0.06, '#fbfbf6'); }); B.box(0, 0.5, 0, 1.66, 0.26, 0.06, '#ffc92e'); for (i = 0; i < 9; i++) B.box(-0.62 + i * 0.155, 0.56, 0.035, i % 3 === 1 ? 0.05 : 0.09, 0.14, 0.012, '#26323c');
        for (i = 0; i < 7; i++) C.ball(B, -0.6 + i * 0.2, 0.21, -0.16, 1, c[i], { sx: 0.062, sy: 0.25, sz: 0.02 }); B.box(0, 0.16, -0.19, 1.45, 0.025, 0.03, '#a58259');
      });
      [[-0.95, 0.75], [-0.35, 1.05], [0.25, 0.85], [1.5, 1.0], [2.15, 0.7], [2.7, 1.0]].forEach(function (p, k) { C.parasol(B, p[0], h(p[0], p[1]), p[1], 1.55, k % 2 ? '#ffffff' : '#ffc92e', true); });
      // 파도 줄기와 서퍼
      [[-2.4, 3.1, 2.4], [0.9, 2.75, 3.2], [2.6, 3.9, 2.6], [-1.6, 4.5, 3.0], [1.2, 5.2, 2.8]].forEach(function (p, k) { for (i = 0; i < 12; i++) { var u = i / 11 - 0.5, s = Math.cos(u * 2.9); C.ball(B, p[0] + u * p[2], -0.13, p[1] + 0.16 * Math.sin(u * 5 + k), 1, i % 2 ? '#e4f4f5' : '#ffffff', { sx: p[2] / 15, sy: 0.05 + 0.14 * s, sz: 0.1 + 0.05 * s }); } });
      surfer(B, 0.7, 3.0, 0.4, '#ffd23f'); surfer(B, 2.9, 4.15, -0.3, '#ff7a59'); surfer(B, -1.8, 4.75, 0.5, '#3fb6c9'); surfer(B, 1.5, 5.4, 2.7, '#f45d8d');
      [-0.6, -2.4].forEach(function (z) { x = riverX(z); C.deck(B, [x - 0.8, z], [x + 0.8, z], 0.1, 0.3); });
    }
  });
})();
