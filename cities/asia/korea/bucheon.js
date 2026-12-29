/* 부천: 상동호수공원과 수피아 온실, 한국만화박물관, 중동 리첸시아, 부천시청, 부천아트센터, 원미산 진달래 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE;
  function lake(x, z) { var a = (x - 1.7) / 2.1, b = (z - 3.5) / 1.15; return (Math.sqrt(a * a + b * b) - 1) * 1.3 + 0.09 * Math.sin(x * 3 + z * 2); }

  C.define({
    id: 'bucheon', name: '부천', plate: 'BUCHEON', base: '#6b4a5c', continent: '아시아', country: '한국', lat: 37.5034, lon: 126.766, tz: 'Asia/Seoul', offset: 32400,
    mean: [-2, 1, 6, 12, 17, 22, 25, 26, 21, 15, 7, 0], margin: 0.95, townTop: -3.8, open: 0.64,
    shore: lake,
    hills: function (x, z) { return C.peaks([[3.6, -4.6, 1.55, 1.25], [1.2, -5.4, 1.15, 1.1], [5.5, -5.2, 1.3, 1.0], [-1.6, -5.9, 0.8, 1.1]], x, z, 0.08) * (1 - K.smooth(-3.6, -2.7, z)); },
    rock: [3, 4],
    paint: function (c, x, y, z, n, d, month) { // 원미산 진달래 군락
      if (month === 4 && y > 0.25 && x > 2 && C.wob(x * 0.6, z * 0.6) > -0.45) { c.set('#e58bb4'); return true; }
      return false;
    },
    keep: [[-0.7, -0.7, 1.05, 0.8], [2.0, -0.5, 1.3, 1.1], [-1.5, 4.0, 1.0, 1.6], [-4.0, 4.6, 1.4, 1.2], [4.65, -0.5, 1.05, 0.7]],
    block: function (B, x, z, r, r2, seed, rand) { // 중동신도시 아파트 단지
      if (r < 0.15) return true;
      if (r < 0.75) {
        var h = 0.62 + r2 * 0.5, side = Math.floor((x + 6) / 1.6) % 2;
        C.block(B, x, z, side ? 0.17 : 0.43, h, side ? 0.43 : 0.17, ['#f0ede6', '#e8e2d6', '#dfe4e4'][Math.floor(r2 * 3)], 1, { seed: seed });
        B.box(x, h, z, 0.12, 0.05, 0.12, '#d88f5e');
        return false;
      }
      return C.midrise({ tones: ['#e2cdb6', '#d3cbbd', '#c7d0d4', '#e6dfd2'], glass: 0.5, park: 0, core: function (a, b) { return 0.45 * C.bump(a, b, 0, -0.6, 2.2); } })(B, x, z, r, r2, seed, rand);
    },
    forest: { n: 120, pine: 0.3 }, bank: 40,
    plant: function (tree) { for (var i = 0; i < 7; i++) { tree(0.95 + i * 0.35, 0.68, 0.32); } },
    landmarks: function (B) {
      var i, x, z;
      // 리첸시아 중동 쌍둥이 타워
      C.move(B, [-0.7, -0.7], [-0.7, -0.7], [1.4, 1.2, 1.4], function () {
      B.box(-0.7, 0, -0.7, 1.4, 0.24, 1.0, '#cfd3d2', { win: { s: 2.1, nx: 18, nz: 12, ny: 2 } });
      [[-1.05, 3.7], [-0.35, 3.35]].forEach(function (p, k) {
        C.taper(B, p[0], 0.24, -0.7, 0.42, p[1], 0.42, 0.9, k ? '#aecbd9' : '#a4c3d3', { win: { s: 2.25, nx: 24, ny: Math.round(p[1] * 9) } });
        C.taper(B, p[0], 0.24 + p[1], -0.7, 0.38, 0.26, 0.38, 0.45, '#dbe6eb'); B.cyl(p[0], 0.5 + p[1], -0.7, 0.01, 0.02, 0.25, 5, '#f1f1ee');
      });
      });
      // 부천시청과 잔디광장
      C.move(B, [2, -0.5], [2, -0.6], 1.4, function () {
      B.box(2.0, -0.015, 0.05, 1.7, 0.03, 0.7, '#9dbb74'); C.block(B, 2.0, -0.75, 0.62, 1.5, 0.42, '#dcdfdd', 2); C.block(B, 1.4, -0.7, 0.55, 0.5, 0.5, '#e8e4da', 1); C.block(B, 2.6, -0.7, 0.55, 0.5, 0.5, '#e8e4da', 1); B.box(2.0, 1.5, -0.75, 0.7, 0.06, 0.5, '#b7c0c4');
      });
      // 부천아트센터: 물결치는 곡면 홀
      C.move(B, [4.4, -0.4], [4.65, -0.5], 1.4, function () {
      for (i = 0; i < 7; i++) B.cyl(4.0 + i * 0.13, 0, -0.5 + Math.sin(i * 0.9) * 0.06, 0.3, 0.32, 0.5 + 0.1 * Math.sin(i * 0.9), 12, i % 2 ? '#d9c7a8' : '#e6d8be');
      B.box(4.4, 0, -0.1, 1.2, 0.2, 0.22, '#9fc0cf', { win: { s: 2.2, nx: 14, nz: 3, ny: 1 } });
      });
      // 수피아 온실
      x = -1.55; z = 3.6;
      C.move(B, [-1.55, 3.6], [-1.5, 3.55], 1.5, function () {
      B.cyl(x, 0, z, 0.62, 0.64, 0.09, 24, '#dcd7cb'); C.dome(B, x, 0.09, z, 0.56, '#bfe3df', 0.95, { win: { s: 2.4, nx: 18, ny: 7 } }); C.dome(B, x - 0.1, 0.05, z, 0.3, '#6fa35c', 1.3);
      for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; C.beam(B, [x + Math.cos(a) * 0.57, 0.09, z + Math.sin(a) * 0.57], [x + Math.cos(a) * 0.4, 0.49, z + Math.sin(a) * 0.4], 0.018, '#f2f4f3'); C.beam(B, [x + Math.cos(a) * 0.4, 0.49, z + Math.sin(a) * 0.4], [x, 0.65, z], 0.018, '#f2f4f3'); }
      });
      // 한국만화박물관: 만화 칸 외벽과 말풍선
      x = -3.9; z = 4.2;
      C.move(B, [-3.9, 4.2], [-4.0, 4.3], 1.45, function () {
      B.box(x, 0, z, 1.7, 0.62, 0.95, '#f1efe8');
      [['#e8574a', -0.6, 0.34, 0.36, 0.2], ['#f4c542', -0.12, 0.3, 0.42, 0.28], ['#4aa3d8', 0.35, 0.36, 0.34, 0.18], ['#6cc08b', -0.6, 0.07, 0.36, 0.2], ['#5a4d8c', 0.35, 0.06, 0.34, 0.24], ['#f08a4b', -0.12, 0.06, 0.42, 0.19]].forEach(function (p) { B.box(x + p[1], p[2], z + 0.48, p[3], p[4], 0.02, p[0]); });
      B.cyl(x + 0.45, 0.62, z, 0.03, 0.03, 0.28, 6, '#8d959a'); C.ball(B, x + 0.45, 1.1, z, 1, '#fdfcf7', { sx: 0.42, sy: 0.25, sz: 0.13 }); B.add(new T.ConeBufferGeometry(0.08, 0.2, 4), '#fdfcf7', { x: x + 0.28, y: 0.83, z: z, rz: 2.7 });
      [-0.15, 0, 0.15].forEach(function (d) { C.ball(B, x + 0.45 + d, 1.1, z + 0.13, 0.035, '#2f3a44'); });
      });
      // 호수 산책 데크
      C.deck(B, [1.2, 2.2], [1.9, 4.85], 0.05, 0.16, '#a9805a');
      C.move(B, [3, 3.5], [3, 3.5], 2.2, function () {
      B.box(3.0, -0.05, 3.5, 0.02, 0.4, 0.02, '#cfe8f2', { glow: 1 }); for (i = 0; i < 9; i++) C.ball(B, 3.0 + Math.cos(i * 0.7) * 0.13, 0.12 + (i % 3) * 0.09, 3.5 + Math.sin(i * 0.7) * 0.13, 0.025, '#d9f0f7', { glow: 1 }); // 분수
      });
      
    }
  });
})();
