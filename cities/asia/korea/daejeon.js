/* 대전: 엑스포 한빛탑, 엑스포다리, 신세계 엑스포타워, 국립중앙과학관, 철도 쌍둥이빌딩, 갑천 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE;
  function riverZ(x) { return 1.9 + 0.4 * Math.sin(x * 0.5 - 0.5); }

  C.define({
    id: 'daejeon', name: '대전', plate: 'DAEJEON', base: '#4d5870', continent: '아시아', country: '한국', lat: 36.3504, lon: 127.3845, tz: 'Asia/Seoul', offset: 32400,
    mean: [-1, 2, 7, 13, 18, 23, 26, 26, 21, 15, 8, 1], margin: 0.65, townTop: -3.4,
    shore: function (x, z) { return Math.abs(z - riverZ(x)) - 0.85; },
    hills: function (x, z) { return C.peaks([[-5.2, -5, 1.5, 1.2], [-2.6, -5.6, 2.0, 1.2], [0.4, -5.4, 1.5, 1.2], [3.2, -5.5, 2.1, 1.1], [5.5, -4.8, 1.3, 0.9]], x, z) * (1 - K.smooth(-4.1, -3.1, z)); },
    rock: [1.7, 2.4],
    keep: [[2.1, -0.6, 1.2, 1.15], [4.55, -1.0, 0.9, 0.7], [-0.45, -0.7, 1.05, 0.7], [-3.6, -1.5, 1.2, 0.85], [-4.0, 4.5, 1.4, 1.15], [0.9, 1.9, 0.5, 1.7], [4.4, 4.5, 0.9, 0.9]],
    block: function (B, x, z, r, r2, seed, rand) {
      if (r < 0.17) return true;
      if (z < -0.4 && x > -2 && r < 0.6) { // 대덕연구단지: 낮고 넓은 연구동
        C.block(B, x, z, 0.4, 0.18 + r2 * 0.14, 0.34, r2 > 0.5 ? '#e9ebea' : '#d5dadb', 2, { seed: seed });
        if (r2 > 0.7) C.dome(B, x, 0.3, z, 0.1, '#f4f5f4');
        return false;
      }
      var h = 0.5 + r2 * 0.6;
      if (r < 0.62) { C.block(B, x, z, 0.42, h, 0.17, r2 > 0.5 ? '#efece5' : '#e6ddcf', 1, { seed: seed }); return false; }
      return C.midrise({ tones: ['#e6dfd2', '#d3cbbd', '#c7d0d4', '#dfc9b4'], glass: 0.4, park: 0, core: function (a, b) { return 0.4 * C.bump(a, b, -2.6, -0.6, 2); } })(B, x, z, r, r2, seed, rand);
    },
    forest: { n: 170 }, bank: 60,
    landmarks: function (B) {
      var i, x = 2.1, z = -0.35;
      // 한빛탑: 첨성대형 하부에서 솟는 은빛 탑과 전망대 고리
      C.move(B, [2.1, -0.35], [2.1, -0.6], 1.5, function () {
      B.cyl(x, 0, z, 0.72, 0.76, 0.06, 28, '#e6e1d6'); B.cyl(x, 0.06, z, 0.5, 0.56, 0.05, 28, '#8fc3dd', { glow: 1 });
      B.cyl(x, 0.1, z, 0.13, 0.34, 0.75, 14, '#e4e4df', { win: { s: 1.3, nx: 10, ny: 4 } }); B.cyl(x, 0.85, z, 0.085, 0.13, 0.4, 14, '#eceeee');
      B.cyl(x, 1.22, z, 0.34, 0.16, 0.12, 20, '#cfd6da'); B.cyl(x, 1.34, z, 0.36, 0.34, 0.1, 20, '#79c0e2', { glow: 1 }); B.cyl(x, 1.44, z, 0.12, 0.34, 0.12, 20, '#e4e8ea');
      B.cyl(x, 1.56, z, 0.012, 0.09, 1.0, 10, '#dfe4e6');
      });
      // 엑스포다리: 빨강과 파랑 비대칭 아치
      var bx = 0.9, z0 = riverZ(bx) - 1.35, z1 = riverZ(bx) + 1.35;
      C.move(B, [bx, 0], [bx, 0], [1.6, 1.5, 1], function () {
      C.deck(B, [bx, z0], [bx, z1], 0.14, 0.34);
      [-1, 1].forEach(function (s) {
        for (i = 0; i < 14; i++) {
          var a = Math.PI * i / 14, b = Math.PI * (i + 1) / 14;
          function p(t) { return [bx + s * (0.2 - 0.26 * Math.sin(t)), 0.12 + Math.sin(t) * 0.85, (z0 + z1) / 2 - Math.cos(t) * 1.2 - s * 0.06]; }
          C.beam(B, p(a), p(b), 0.055, s < 0 ? '#d2442f' : '#2f6fbd');
          if (i > 1 && i < 13) { var q = p(a); C.beam(B, q, [bx + s * 0.16, 0.16, q[2]], 0.009, '#f1efe9'); }
        }
      });
      [z0 + 0.7, z1 - 0.7].forEach(function (z) { // 교각
         B.box(bx, -0.7, z, 0.26, 0.8, 0.12, '#c4bfb2'); });
      });
      // 신세계 엑스포타워
      C.move(B, [4.1, -0.45], [4.55, -1.0], [1.35, 1.2, 1.35], function () {
      C.block(B, 4.1, -0.45, 1.25, 0.42, 0.9, '#d9dcda', 2); C.taper(B, 4.3, 0.42, -0.5, 0.46, 2.5, 0.46, 0.86, '#a9c8d8', { win: { s: 2.3, nx: 24, ny: 24 } });
      });
      // 국립중앙과학관 천체관
      C.move(B, [0.15, -0.55], [-0.45, -0.7], 1.5, function () {
      B.box(0.15, 0, -0.55, 1.3, 0.16, 0.8, '#e2ded4'); C.dome(B, -0.1, 0.16, -0.5, 0.36, '#dfe6ea'); C.block(B, 0.58, -0.6, 0.36, 0.42, 0.55, '#c98f6a', 1);
      });
      // 대전역 철도 쌍둥이빌딩
      C.move(B, [-3.6, -1.7], [-3.6, -1.5], 1.35, function () {
      C.block(B, -3.6, -1.45, 1.6, 0.24, 0.45, '#cfd8dc', 2); [-0.27, 0.27].forEach(function (s) { C.block(B, -3.6 + s, -1.95, 0.36, 2.15, 0.36, '#9fbccb', 2, { seed: 0.3 + s / 4 }); B.box(-3.6 + s, 2.15, -1.95, 0.2, 0.1, 0.2, '#dfe5e8'); });
      B.box(-3.6, 1.65, -1.95, 0.24, 0.1, 0.2, '#dfe5e8');
      });
      C.move(B, [-4, 4.5], [-4, 4.5], 1.25, function () {
      C.stadium(B, -4.0, 4.5, 1.0, 0.82, 0.42, '#d9dcd9', '#f2f3f0');
      });
      // 전파망원경
      C.move(B, [4.3, 4.6], [4.4, 4.5], 1.6, function () {
      B.box(4.3, 0, 4.6, 0.5, 0.24, 0.5, '#e4e1d8'); B.cyl(4.3, 0.24, 4.6, 0.07, 0.16, 0.42, 8, '#cfd3d5');
      B.add(new T.CylinderBufferGeometry(0.52, 0.12, 0.2, 18), '#f3f4f3', { x: 4.24, y: 0.82, z: 4.68, rx: 0.55, rz: 0.4 }); C.beam(B, [4.22, 0.85, 4.7], [4.06, 1.2, 4.95], 0.02, '#c3c8cb'); C.ball(B, 4.06, 1.2, 4.95, 0.04, '#d2503c');
      });
      
    }
  });
})();
