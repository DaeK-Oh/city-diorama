/* 속초: 설악산 울산바위, 속초아이 대관람차, 청초호와 설악대교·금강대교, 아바이마을, 엑스포타워, 영금정, 속초등대 */
(function () {
  'use strict';
  var C = Scene, LX = -0.3, LZ = 2.5;
  function coast(z) { return 2.75 + 0.22 * Math.sin(z * 1.1 + 0.5); }
  function lake(x, z) { return C.hyp((x - LX) / 1.6, (z - LZ) / 1.15) - 1.0; } // 청초호
  function canal(x, z, c) { return x > LX ? Math.abs(z - c) - 0.3 : 9; }

  C.define({
    id: 'sokcho', name: '속초', plate: 'SOKCHO', base: '#46566a', continent: '아시아', country: '한국', lat: 38.2070, lon: 128.5918, tz: 'Asia/Seoul', offset: 32400,
    mean: [0, 1, 5, 11, 16, 20, 24, 24, 20, 15, 8, 2], freeze: 0.3, sand: '#ead9ad', beach: 0.4, margin: 0.55, townTop: -2.4,
    shore: function (x, z) { return Math.max(Math.min(coast(z) - x, lake(x, z), canal(x, z, 1.75), canal(x, z, 3.45)), C.islet(x, z, 4.6, -0.9, 0.55), C.islet(x, z, 5.1, 3.6, 0.4)); },
    hills: function (x, z) {
      return C.peaks([[-5.4, -4.6, 2.2, 1.1], [-3.0, -5.6, 2.0, 1.3], [-0.6, -5.4, 1.6, 1.3], [1.6, -5.6, 1.3, 0.9], [-5.6, -2.0, 1.5, 0.8]], x, z) + 0.75 * C.bump(x, z, 2.0, -0.6, 0.45) + 0.5 * (C.bump(x, z, 4.6, -0.9, 0.4) + C.bump(x, z, 5.1, 3.6, 0.28));
    },
    rock: [1.5, 2.2],
    paint: function (c, x, y, z) { if (x > 4 && y > -0.3) { c.set('#8a8175'); return true; } return false; },
    keep: [[1.75, -2.6, 1.0, 0.9], [2.0, -0.6, 0.6, 0.6], [-3.0, 3.6, 0.8, 0.8], [2.1, 2.6, 0.8, 0.6], [-3.9, -0.6, 1.1, 1.0], [LX, LZ, 1.9, 1.4]],
    block: C.midrise({ tones: ['#f0ebe0', '#e3d9ca', '#d3dde0', '#ecd8c4'], glass: 0.3, tall: 0.5, core: function (x, z) { return 0.4 * C.bump(x, z, -0.6, -0.2, 1.6); } }),
    forest: { n: 170, pine: 0.6, skip: function (x, z) { return (z < -3.4 && z > -4.7 && x > -4.4 && x < 0.9) || C.hyp(x - 2, z + 0.6) < 0.35 || x > 4; } }, bank: 26, bankTree: 'pine',
    landmarks: function (B, h) {
      var i, x;
      // 울산바위: 병풍처럼 늘어선 화강암 봉우리
      for (i = 0; i < 9; i++) {
        x = -4.0 + i * 0.55; var z = -4.2 + 0.18 * Math.sin(i * 1.9);
        C.put(B, x, z, 1, function () { C.crag(B, 0, 0, 1.0, 1.5 + 1.0 * Math.sin(Math.PI * (i + 1) / 10) + 0.38 * Math.sin(i * 2.7), i + 1); }, h(x, z) * 0.7 - 0.2);
      }
      C.ferris(B, 1.75, 0, -2.6, 1.05, '#ffffff', 0.55, 22); C.block(B, 1.75, -2.6, 0.9, 0.16, 0.5, '#dfe7ea', 2, { ry: 0.55 }); // 속초아이
      // 설악대교(빨강)와 금강대교(파랑)
      C.archBridge(B, [2.1, 4.25], [2.1, 2.7], 0.42, 0.34, 1, 0.8, '#d8402f'); C.archBridge(B, [2.1, 2.55], [2.1, 1.0], 0.42, 0.34, 1, 0.8, '#2f77c2');
      [[4.25, 5.3], [1.0, 0.1]].forEach(function (p, k) { C.beam(B, [2.1, k ? 0.42 : 0.42, p[0]], [2.1, 0.03, p[1]], 0.06, '#d9d6cd', { w: 0.34 }); });
      [[1.5, 2.45], [1.35, 2.8], [2.6, 2.75]].forEach(function (p, k) { C.block(B, p[0], p[1], 0.34, 0.17, 0.26, '#efe8da', 1, { seed: k * 0.1 }); C.gable(B, p[0], 0.17, p[1], 0.42, 0.13, 0.34, ['#3f86bd', '#d9653f', '#5a9a78'][k]); }); // 아바이마을
      C.put(B, 1.35, 1.75, 1.2, function () { B.box(0, -0.12, 0, 0.42, 0.07, 0.26, '#8a6b4b'); [-0.18, 0.18].forEach(function (u) { B.box(u, -0.05, 0.11, 0.02, 0.2, 0.02, '#e9e6dc'); B.box(u, -0.05, -0.11, 0.02, 0.2, 0.02, '#e9e6dc'); }); B.box(0, 0.15, 0, 0.44, 0.02, 0.28, '#3f86bd'); }); // 갯배
      // 엑스포타워
      C.put(B, -3.0, 3.6, 1.35, function () {
        B.cyl(0, 0, 0, 0.42, 0.46, 0.12, 18, '#dfe4e5'); B.cyl(0, 0.12, 0, 0.09, 0.12, 1.6, 10, '#c6d6dd', { win: { s: 2.2, nx: 8, ny: 12 } });
        for (i = 0; i < 26; i++) { var a = i * 0.42, r = 0.34 - i * 0.0065, b = a + 0.42, q = r - 0.0065; C.beam(B, [Math.cos(a) * r, 0.12 + i * 0.062, Math.sin(a) * r], [Math.cos(b) * q, 0.182 + i * 0.062, Math.sin(b) * q], 0.045, '#f4f6f6'); }
        B.cyl(0, 1.7, 0, 0.34, 0.15, 0.12, 18, '#f4f6f6'); B.cyl(0, 1.82, 0, 0.35, 0.34, 0.13, 18, '#7fc0de', { glow: 1 }); B.cyl(0, 1.95, 0, 0.1, 0.36, 0.12, 18, '#f4f6f6'); B.cyl(0, 2.07, 0, 0.006, 0.02, 0.4, 5, '#d8533f');
      });
      C.put(B, 2.0, -0.6, 1.6, function () { C.lighthouse(B, 0, 0, 0, 0.95, '#fbfaf6'); }, h(2, -0.6) - 0.05); // 속초등대
      // 영금정: 바다 위 정자
      C.put(B, 4.6, -0.9, 1.45, function () { C.hall(B, 0, 0, 0, 0.42, 0.42, 0.62, { open: 1, bays: 2, post: '#b5432f' }); }, h(4.6, -0.9) - 0.04); C.deck(B, [2.6, -0.95], [4.35, -0.9], 0.3, 0.2, '#e3ddd0');
      [3.1, 3.7].forEach(function (u) { B.box(u, -0.7, -0.92, 0.07, 1, 0.12, '#bcb6a8'); });
      // 신흥사 청동대불
      C.put(B, -3.9, -0.6, 1.75, function () { B.cyl(0, 0, 0, 0.52, 0.58, 0.18, 12, '#cfc8b8'); C.put(B, 0, 0, 1, function () { C.buddha(B, '#7b7a5c'); }, 0.18); });
      C.lighthouse(B, 5.1, h(5.1, 3.6) - 0.05, 3.6, 0.8, '#d8432f');
      C.boat(B, -0.8, 2.2, 0.75, 0.3, '#2f77b5'); C.boat(B, 0.1, 3.0, 0.7, -0.4, '#ffffff', { top: '#d8533f' }); C.boat(B, 4.3, 1.6, 0.85, 0.9, '#ffffff', { top: '#2f77b5' }); C.boat(B, 4.6, -3.2, 0.75, -0.7, '#d8533f');
    }
  });
})();
