/* 남해: 남해대교, 독일마을, 가천 다랭이논, 금산 보리암, 죽방렴 */
(function () {
  'use strict';
  var C = Scene, BX = 1.5, BZ = -2.3;
  var STEP = 0.19;
  function island(x, z) { var a = (x - 2.0) / 4.5, b = (z + 1.1) / 4.1; return (1 - Math.sqrt(a * a + b * b)) * 3.6 + 0.15 * Math.sin(x * 2.4 + z) + 0.1 * Math.cos(z * 3); }
  function main(x, z) { return 2.5 - C.hyp(x + 6.3, z + 4.9); }
  function paddy(x) { return C.bump(x, 0, 0.35, 0, 1.35); } // 다랭이논이 있는 비탈

  C.define({
    id: 'namhae', name: '남해', plate: 'NAMHAE', base: '#80503a', continent: '아시아', country: '한국', lat: 34.8377, lon: 127.8924, tz: 'Asia/Seoul', offset: 32400,
    mean: [3, 4, 8, 13, 18, 22, 25, 26, 22, 17, 11, 5], freeze: 0, ground: 'grass', sand: '#a89c86', beach: 0.14, margin: 0.6, water: '#58aab0',
    shore: function (x, z) { return Math.max(island(x, z), main(x, z), C.islet(x, z, 4.9, 5.0, 0.6)); },
    hills: function (x, z) {
      var d = island(x, z), h = C.peaks([[BX, BZ - 0.5, 2.3, 1.15], [3.6, -3.4, 1.7, 1.0], [-0.3, -3.6, 1.2, 0.9], [-5.6, -5.4, 1.4, 0.9]], x, z), t = 1.15 * Math.min(1, Math.max(0, d - 0.1) / 2.3) * Math.min(1, paddy(x) * 1.6) * Kit.smooth(-1.6, -0.4, z);
      t = Math.floor(t / STEP) * STEP; // 계단식 논
      return Math.max(h, t) + 0.55 * C.bump(x, z, 3.9, 0.3, 1.1) + 0.7 * C.bump(x, z, 4.9, 5.0, 0.4);
    },
    rock: [1.4, 2.0], rockColor: '#b3ac9e',
    paint: function (c, x, y, z, n, d, month) {
      if (z > -0.9 && paddy(x) > 0.42 && d > 0.14 && y > 0.1 && z < 4) {
        if (n.y < 0.8) c.set('#a59c80'); // 논두렁 석축
        else c.set(month === 5 || month === 6 ? (Math.floor(y / STEP + 0.3) % 2 ? '#8fc0bd' : '#8cc06a') : month > 6 && month < 9 ? (Math.floor(y / STEP + 0.3) % 2 ? '#7fbf55' : '#93cc62') : month === 9 || month === 10 ? (Math.floor(y / STEP + 0.3) % 2 ? '#e0bd4c' : '#ecd06a') : Math.floor(y / STEP + 0.3) % 2 ? '#8fae5a' : '#a9ad6b');
        return true;
      }
      return false;
    },
    forest: { n: 150, skip: function (x, z) { return C.hyp(x - BX, z - BZ) < 0.85 || (z > -0.9 && paddy(x) > 0.3) || (x > 2.6 && z > -0.9); } }, bank: 20, bankTree: 'pine',
    plant: function (tree) { [[2.75, -0.3], [5.2, -0.2], [2.9, 1.35], [5.3, 1.2], [4.95, 5.05], [4.75, 4.9]].forEach(function (p, i) { tree(p[0], p[1], 0.38, i % 2 ? 'pine' : 'leaf'); }); },
    landmarks: function (B, h) {
      var i, k, y;
      C.suspension(B, [-5.5, -3.3], [-1.2, -2.0], { y: 0.72, top: 2.25, w: 0.46, t: [0.24, 0.76], color: '#d6402f', cable: '#d6402f', n: 28 });
      C.deck(B, [-1.3, -2.03], [-0.6, -1.8], 0.7, 0.44); B.box(-1.35, -0.6, -2.04, 0.4, 1.28, 0.5, '#c4bfb2');
      // 독일마을: 흰 벽에 주황 지붕
      [[3.1, -0.45], [3.95, -0.6], [4.8, -0.4], [3.45, 0.3], [4.4, 0.3], [3.2, 1.05], [4.05, 1.1], [4.85, 0.95]].forEach(function (p, j) {
        C.put(B, p[0], p[1], 1.35, function () {
          C.block(B, 0, 0, 0.4, 0.26, 0.32, j % 3 ? '#fbf8f0' : '#f4e7cb', 1, { base: -0.1, seed: j * 0.06 }); C.gable(B, 0, 0.16, 0, 0.48, 0.24, 0.42, j % 2 ? '#e0713a' : '#d1602f'); B.box(0.12, 0.26, -0.06, 0.05, 0.16, 0.05, '#c9b8a0');
          [-0.12, 0, 0.12].forEach(function (u) { B.box(u, 0.02, 0.163, 0.012, 0.14, 0.008, '#7d5437'); }); B.box(0, 0.15, 0.163, 0.4, 0.014, 0.008, '#7d5437');
        }, h(p[0], p[1]), (j % 3 - 1) * 0.22);
      });
      // 금산 보리암: 기암절벽 위 암자와 해수관음상
      y = h(BX, BZ);
      C.put(B, BX, BZ + 0.25, 1.35, function () {
        B.box(0, -0.55, 0, 1.35, 0.55, 0.6, '#a39c8e'); C.hall(B, -0.22, 0, -0.03, 0.62, 0.36, 0.56, { wall: '#b8573f' }); C.pagoda(B, 0.52, 0, 0.12, 0.17, 3, '#cfc9bb');
        C.put(B, 0.27, 0.16, 0.62, function () { C.guanyin(B, '#f1eee6'); });
        [[-0.95, -0.15, 0.85, 1.15, 1], [1.0, -0.2, 0.9, 1.35, 4], [0.15, -0.6, 1.1, 1.75, 7], [-0.55, -0.55, 0.9, 1.45, 3]].forEach(function (r) { C.put(B, r[0], r[1], 1, function () { C.crag(B, 0, 0, r[2], r[3], r[4]); }, -0.5); });
      }, y - 0.08);
      // 죽방렴: 물살을 거슬러 V자로 세운 참나무 말뚝
      C.put(B, -3.7, 2.7, 1.5, function () {
        for (i = 0; i < 15; i++) [-1, 1].forEach(function (s) { B.box(0.15 - i * 0.11, -0.5, s * (0.16 + i * 0.075), 0.03, 0.78 - (i % 3) * 0.04, 0.03, '#7d6246'); });
        [-1, 1].forEach(function (s) { C.beam(B, [0.15, 0.08, s * 0.16], [-1.39, 0.08, s * 1.21], 0.02, '#a58a66'); });
        for (i = 0; i < 16; i++) B.box(0.42 + Math.cos(i * 0.3927) * 0.27, -0.5, Math.sin(i * 0.3927) * 0.27, 0.035, 0.82, 0.035, '#8b6d4d'); C.ring(B, 0.42, 0.18, 0, 0.27, 0.018, '#a58a66', { rx: Math.PI / 2 });
      });
      for (k = 0; k < 2; k++) C.boat(B, [-1.6, 1.9][k], [4.4, 4.7][k], 0.8, [0.3, -0.3][k], k ? '#d8533f' : '#2f77b5');
      C.lighthouse(B, 4.9, h(4.9, 5.0) - 0.05, 4.7, 0.8, '#fbfaf6');
    }
  });
})();
