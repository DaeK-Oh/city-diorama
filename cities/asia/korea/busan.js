/* 부산: 광안대교, 해운대 엘시티, 용두산 부산타워, 감천문화마을, 영화의전당, 오륙도 */
(function () {
  'use strict';
  var C = Scene, K = Kit;
  var PEAKS = [[-4.7, -2.4, 1.45, 1.05], [-2.6, -5.3, 1.9, 1.2], [0.2, -5.6, 2.3, 1.2], [3.0, -5.3, 1.6, 1.1], [5.3, -4.9, 1.9, 0.9]];
  function coast(x) { return 1.5 + 0.45 * Math.sin(x * 0.75 - 0.9) + (x < -4 ? (x + 4) * -0.5 : 0); }

  function gamcheon(B, h) { // 산비탈을 따라 층층이 놓인 파스텔 집
    var c = ['#7fb6d6', '#f2b9a8', '#f3dc8e', '#a5d3b4', '#e58f88', '#f4efe4', '#b7a6d4', '#8fcac7'], i, k, n = 0;
    for (k = 0; k < 6; k++) for (i = 0; i < 9; i++) {
      var x = -5.72 + i * 0.3 + (k % 2) * 0.14, z = -2.5 + k * 0.32, y = h(x, z);
      if (y < 0.12) continue;
      B.box(x, y - 0.2, z, 0.25, 0.43, 0.23, c[(n * 5 + k * 3) % 8], { win: { s: 1.05 + (n % 9) * 0.04, nx: 2, nz: 2, ny: 2 } });
      if (n % 3 === 0) B.box(x + 0.05, y + 0.23, z, 0.08, 0.08, 0.08, '#4f8fc4'); // 옥상 물탱크
      n++;
    }
  }
  function lct(B, x, z, h, s) {
    B.cyl(x, 0.28, z, 0.235 * s, 0.25 * s, h, 9, '#a9cbdc', { win: { s: 2.2, nx: 18, ny: Math.round(h * 10) } });
    B.cyl(x, 0.28 + h, z, 0.13 * s, 0.235 * s, 0.17, 9, '#c9dfe8');
  }
  function zenith(B, x, z, h, ry) { // 마린시티의 곡면 타워
    var i, w = [0.36, 0.4, 0.41, 0.38, 0.31, 0.2];
    for (i = 0; i < 5; i++) C.taper(B, x, i * h / 5, z, w[i], h / 5, w[i] * 0.72, w[i + 1] / w[i], i % 2 ? '#8fb3c7' : '#99bccd', { ry: ry, win: { s: 2.3, nx: 24, ny: Math.round(h * 2) } });
  }

  C.define({
    id: 'busan', name: '부산', plate: 'BUSAN', continent: '아시아', country: '한국', lat: 35.1796, lon: 129.0756, tz: 'Asia/Seoul', offset: 32400,
    mean: [3, 5, 9, 14, 18, 21, 25, 27, 23, 18, 12, 6], freeze: 0, sand: '#e6d6ac', beach: 0.38, margin: 0.85, townTop: -4,
    shore: function (x, z) { return Math.max(coast(x) - z, C.islet(x, z, 4.9, 4.9, 0.55), C.islet(x, z, 3.95, 5.25, 0.42), C.islet(x, z, 5.6, 4.35, 0.32)); },
    hills: function (x, z) {
      return C.peaks(PEAKS, x, z) * (1 - K.smooth(-0.9, 0.2, z)) + 0.62 * C.bump(x, z, -1.7, -0.75, 0.75) + 0.9 * (C.bump(x, z, 4.9, 4.9, 0.38) + C.bump(x, z, 3.95, 5.25, 0.3) + C.bump(x, z, 5.6, 4.35, 0.24));
    },
    rock: [1.6, 2.4], rockColor: '#a9a496',
    paint: function (c, x, y, z) { if (z > 4 && y > -0.2) { c.set(y > 0.4 ? '#8a9a62' : '#8f887b'); return true; } return false; },
    keep: [[3.9, -0.45, 1.35, 0.85], [1.75, -0.1, 0.7, 0.7], [-1.7, -0.75, 0.9, 0.8], [-0.05, 0.0, 0.95, 0.65], [-4.6, -1.8, 1.4, 1.2]],
    block: C.midrise({ tones: ['#e9e3d8', '#d7cfc2', '#c7d3d8', '#e6d3c0', '#eeebe3', '#cfd9d6'], glass: 0.5, core: function (x, z) { return 0.75 * C.bump(x, z, 2.4, -0.6, 1.9); } }),
    forest: { n: 170, skip: function (x, z) { return z > 3 || C.hyp(x + 1.7, z + 0.75) < 0.3 || (x < -3.2 && z > -2.6); } }, bank: 26,
    landmarks: function (B, h) {
      C.suspension(B, [-5.98, 4.1], [5.98, 3.3], { y: 0.66, top: 2.35, w: 0.54, t: [0.32, 0.68], color: '#f0f2f2', cable: '#dfe6ea', double: true, n: 34 });
      [0.06, 0.15, 0.24, 0.76, 0.85, 0.94].forEach(function (t) { B.box(-5.98 + 11.96 * t, -0.7, 4.1 - 0.8 * t, 0.16, 1.2, 0.46, '#cfccc2'); });
      C.move(B, [3.6, -0.3], [3.9, -0.45], [1.35, 1.12, 1.35], function () {
      B.box(3.6, 0, -0.3, 1.9, 0.28, 1.15, '#d8dcdb', { win: { s: 2.1, nx: 22, nz: 14, ny: 2 } });
      lct(B, 4.15, -0.35, 4.0, 1.1); lct(B, 3.5, -0.05, 3.1, 1); lct(B, 3.05, -0.5, 3.0, 1);
      });
      C.move(B, [1.5, 0], [1.75, -0.1], 1.35, function () {
      zenith(B, 1.75, -0.2, 2.6, 0.4); zenith(B, 1.2, 0.15, 2.05, -0.2);
      });
      gamcheon(B, h);
      // 부산타워
      var x = -1.7, z = -0.75, y = h(x, z) - 0.06;
      C.move(B, [x, z], [x, z], 1.5, function () {
      B.cyl(x, y, z, 0.26, 0.3, 0.1, 8, '#e4dfd4'); K.roof(B, x + 0.36, y + 0.12, z + 0.12, 0.34, 0.34, 0.14, '#4f6a63'); B.box(x + 0.36, y - 0.08, z + 0.12, 0.2, 0.2, 0.2, '#a8503a');
      B.cyl(x, y + 0.1, z, 0.06, 0.085, 1.25, 10, '#f3f1ec');
      B.cyl(x, y + 1.33, z, 0.17, 0.1, 0.09, 8, '#e4e6e6'); B.cyl(x, y + 1.42, z, 0.17, 0.17, 0.09, 8, '#7ec0de', { glow: 1 }); B.cyl(x, y + 1.51, z, 0.1, 0.18, 0.1, 8, '#e4e6e6'); B.cyl(x, y + 1.61, z, 0.01, 0.03, 0.3, 5, '#d2503c');
      }, [y, y]);
      // 영화의전당: 한쪽 기둥으로 받친 거대한 지붕
      C.move(B, [0.25, -1.75], [-0.05, 0], 1.3, function () {
      B.cyl(-0.15, 0, -1.75, 0.13, 0.09, 0.62, 8, '#cfd4d8');
      B.box(0.3, 0.6, -1.75, 1.5, 0.09, 0.85, '#dfe4e7', { rz: 0.05 }); B.box(0.3, 0.585, -1.75, 1.4, 0.01, 0.76, '#7fa6ff', { glow: 1, rz: 0.05 });
      C.block(B, 0.65, -1.85, 0.5, 0.36, 0.4, '#b9c2c8', 2);
      });
      // 방파제와 등대
      C.beam(B, [-5.2, -0.1, 2.3], [-3.6, -0.1, 2.95], 0.16, '#bdb8ac', { w: 0.2 }); C.lighthouse(B, -3.65, 0, 2.93, 1.05, '#d8432f');
    }
  });
})();
