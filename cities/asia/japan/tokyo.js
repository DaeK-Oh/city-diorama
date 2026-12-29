/* 도쿄: 후지산, 도쿄타워, 스카이트리, 센소지, 도쿄도청, 레인보우브리지 */
(function () {
  'use strict';
  var C = Scene, K = Kit, FX = -3.1, FZ = -4.6;
  function coast(x) { return 2.75 + 0.35 * Math.sin(x * 0.9 + 0.5) - (x > 0 ? x * 0.08 : 0); }

  C.define({
    id: 'tokyo', name: '도쿄', plate: 'TOKYO', base: '#723f45', continent: '아시아', country: '일본', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', offset: 32400,
    mean: [5, 6, 9, 14, 19, 22, 26, 27, 23, 18, 13, 8], freeze: 0, margin: 0.5, townTop: -5.4, open: 0.62,
    shore: function (x, z) { return Math.max(coast(x) - z, C.islet(x, z * 1.15, 4.5, 5.9, 1.55)); },
    hills: function (x, z) { // 밑자락이 길게 퍼지는 원뿔형 화산
      var r = C.hyp(x - FX, z - FZ); return Math.max(0, 4.7 * Math.exp(-r / 1.2) - 0.16) * (1 - 0.14 * Math.exp(-r * r / 0.02)) * (1 - K.smooth(-2.9, -1.9, z));
    },
    paint: function (c, x, y, z, n, d, month) {
      if (C.hyp(x - FX, z - FZ) > 3.4 || y < 0.5) return false;
      var line = month > 6 && month < 10 ? 9 : month === 6 || month === 10 ? 2.7 : month === 5 || month === 11 ? 2.1 : 1.55; // 만년설 경계
      if (y > line + 0.28 * Math.sin(Math.atan2(z - FZ, x - FX) * 9)) c.set('#f5f8fb'); else c.set(y > 1.1 ? '#6d7f97' : '#6f8c74');
      return true;
    },
    keep: [[-0.7, 0.5, 0.95, 0.9], [3.9, -2.6, 0.9, 0.7], [2.75, 0.7, 1.4, 1.0], [-3.9, 0.6, 0.85, 0.6], [4.5, 5.1, 1.3, 0.9]],
    block: C.midrise({ tones: ['#e2ddd3', '#cdd2d4', '#d8cdbd', '#bcc5ca', '#ebe8e0', '#c6bcae'], glass: 0.55, park: 0.1, tall: 1.1, core: function (x, z) { return 0.85 * C.bump(x, z, -3.4, -0.2, 1.5) + 0.75 * C.bump(x, z, 0.6, -1.3, 1.6) + 0.15; } }),
    forest: { n: 110, max: 0.95 }, bank: 34,
    landmarks: function (B) {
      var x, y, z, i;
      // 도쿄타워
      x = -0.6; z = 0.6; C.move(B, [-0.6, 0.6], [-0.7, 0.5], 1.55, function () {
      B.box(x, 0, z, 0.55, 0.16, 0.55, '#d9d4c8');
      C.lattice(B, x, 0, z, [[0, 0.46], [0.35, 0.34], [0.7, 0.25], [1.05, 0.185], [1.4, 0.14], [1.75, 0.105], [2.1, 0.075], [2.4, 0.05]], function (i) { return i === 3 || i === 5 ? '#f6f1e8' : '#e5502f'; }, 0.05, { open: 1 });
      B.box(x, 1.12, z, 0.44, 0.15, 0.44, '#f4efe4', { win: { s: 2.2, nx: 8, nz: 8, ny: 1 } }); B.box(x, 1.95, z, 0.19, 0.1, 0.19, '#ffe0a0', { glow: 1 }); B.cyl(x, 2.4, z, 0.012, 0.035, 0.55, 6, '#e5502f');
      [0.5, 0.85, 1.4, 1.7].forEach(function (h, k) { C.ball(B, x, h, z, 0.1 - k * 0.015, '#ff9a4a', { glow: 1 }); });
      });
      // 스카이트리
      x = 3.9; z = -2.6; C.move(B, [3.9, -2.6], [3.9, -2.6], [1.5, 1.08, 1.5], function () {
      C.block(B, x, z, 1.1, 0.3, 0.8, '#cfd8dc', 2);
      B.cyl(x, 0.3, z, 0.15, 0.3, 1.8, 9, '#dfe7ec', { win: { s: 2.45, nx: 18, ny: 14 } }); B.cyl(x, 2.1, z, 0.12, 0.15, 1.1, 9, '#dfe7ec', { win: { s: 2.45, nx: 18, ny: 9 } });
      B.cyl(x, 3.2, z, 0.27, 0.15, 0.17, 18, '#d3dce1'); B.cyl(x, 3.37, z, 0.27, 0.27, 0.09, 18, '#8fd0ff', { glow: 1 }); B.cyl(x, 3.46, z, 0.1, 0.12, 0.5, 9, '#dfe7ec');
      B.cyl(x, 3.96, z, 0.19, 0.12, 0.13, 16, '#d3dce1'); B.cyl(x, 4.09, z, 0.18, 0.19, 0.07, 16, '#8fd0ff', { glow: 1 }); B.cyl(x, 4.16, z, 0.035, 0.055, 0.45, 8, '#eef2f4'); B.cyl(x, 4.61, z, 0.01, 0.025, 0.5, 6, '#f4f6f7');
      });
      // 센소지: 가미나리몬과 오층탑
      x = 2.05; z = 1.0; C.move(B, [2.3, 0.75], [2.65, 0.7], 1.5, function () {
      [-0.27, 0.27].forEach(function (s) { B.box(x + s, 0, z, 0.2, 0.36, 0.2, '#c23b2b'); }); B.box(x, 0.3, z, 0.74, 0.08, 0.22, '#c23b2b'); K.roof(B, x, 0.38, z, 0.98, 0.46, 0.25, '#56606a');
      B.cyl(x, 0.08, z, 0.085, 0.085, 0.2, 12, '#e8402c', { glow: 1 }); B.box(x, 0.06, z, 0.12, 0.03, 0.12, '#2b2523');
      B.box(x, 0, 0.35, 0.9, 0.1, 0.5, '#d8d0c0'); B.box(x, 0.1, 0.35, 0.72, 0.22, 0.36, '#c23b2b'); K.roof(B, x, 0.32, 0.35, 1.05, 0.7, 0.36, '#5b656e');
      x = 3.0; z = 0.65; y = 0.06; B.box(x, 0, z, 0.5, 0.06, 0.5, '#d8d0c0');
      for (i = 0; i < 5; i++) { B.box(x, y, z, 0.26 - i * 0.02, 0.17, 0.26 - i * 0.02, '#c23b2b'); B.box(x, y + 0.05, z, 0.27 - i * 0.02, 0.05, 0.27 - i * 0.02, '#f2e8d2'); y += 0.17; K.roof(B, x, y, z, 0.5 - i * 0.035, 0.5 - i * 0.035, i === 4 ? 0.16 : 0.1, '#56606a'); y += 0.055; }
      B.cyl(x, y + 0.08, z, 0.008, 0.02, 0.32, 6, '#d9ac3f');
      });
      // 도쿄도청 쌍둥이 탑
      x = -3.7; z = 0.3; C.move(B, [-3.7, 0.3], [-3.9, 0.6], 1.4, function () {
      C.block(B, x, z, 1.1, 1.25, 0.45, '#c9ccc9', 1, { seed: 0.3 });
      [-0.35, 0.35].forEach(function (s) { C.block(B, x + s, z, 0.34, 0.95, 0.4, '#d3d6d3', 1, { base: 1.25, seed: 0.1 }); C.taper(B, x + s, 2.2, z, 0.28, 0.14, 0.32, 0.6, '#b9bfc0', { ry: 0.5 }); B.cyl(x + s, 2.3, z, 0.01, 0.015, 0.2, 5, '#e9ecec'); });
      });
      // 레인보우브리지와 오다이바
      C.suspension(B, [-2.6, 2.35], [3.75, 5.0], { y: 0.52, top: 2.0, w: 0.46, t: [0.27, 0.72], color: '#f7f8f8', cable: '#eef2f4', double: true, n: 28 });
      x = 4.6; z = 5.2; C.move(B, [4.68, 5.2], [4.6, 5.1], 1.35, function () {
      C.block(B, x - 0.3, z, 0.34, 0.9, 0.34, '#c3ccd1', 2); C.block(B, x + 0.45, z, 0.34, 0.9, 0.34, '#c3ccd1', 2); [0.35, 0.75].forEach(function (h) { B.box(x + 0.08, h, z, 0.5, 0.07, 0.2, '#dfe4e6'); }); C.ball(B, x + 0.1, 0.72, z, 0.21, '#dfe7eb');
      });
      
    }
  });
})();
