/* 당진: 서해대교, 삽교호 함상공원과 대관람차, 합덕성당, 제철소, 왜목마을 해돋이 조형물, 합덕평야 */
(function () {
  'use strict';
  var C = Scene, HX = -1.6, HZ = -1.7;
  function coast(x) { return 1.55 + 0.35 * Math.sin(x * 0.7 - 0.6); }
  function rice(x, z) { return x > 0.3 && z < -1.4 && z > -5.6; }

  function warship(B) { // 퇴역 구축함. 길이 약 2.2
    var g = '#8b979f', l = '#a4b0b7', i;
    B.box(-0.1, -0.2, 0, 1.7, 0.27, 0.3, g); B.add(new THREE.CylinderBufferGeometry(0.17, 0.1, 0.27, 3), g, { x: 0.83, y: -0.065, z: 0, ry: Math.PI / 2, sx: 1, sz: 1.9 }); B.box(-0.1, -0.2, 0, 1.71, 0.07, 0.305, '#a5402f');
    B.box(-0.1, 0.07, 0, 1.05, 0.12, 0.22, l, { win: { s: 1.2, nx: 16, nz: 3, ny: 1 } }); B.box(0.2, 0.19, 0, 0.34, 0.16, 0.2, l, { win: { s: 2.2, nx: 6, nz: 3, ny: 1 } }); B.box(0.22, 0.35, 0, 0.2, 0.08, 0.15, g);
    B.cyl(-0.12, 0.19, 0, 0.055, 0.07, 0.24, 8, g); B.cyl(-0.42, 0.19, 0, 0.055, 0.07, 0.2, 8, g); B.box(0.12, 0.43, 0, 0.02, 0.5, 0.02, l); [0.62, 0.76].forEach(function (y) { B.box(0.12, y, 0, 0.02, 0.015, 0.24, l); }); C.beam(B, [0.12, 0.9, 0], [-0.9, 0.1, 0], 0.008, '#dfe4e6');
    [[0.58, 1], [-0.72, -1]].forEach(function (p) { B.box(p[0], 0.07, 0, 0.17, 0.1, 0.15, g); C.limb(B, [p[0] + p[1] * 0.08, 0.13, 0], [p[0] + p[1] * 0.32, 0.18, 0], 0.016, 0.013, '#6f7b83', 6); });
  }
  function steelworks(B) {
    var i;
    [[-0.75, 0.42], [0.05, 0.42]].forEach(function (p) { B.cyl(p[0], 0, p[1], 0.4, 0.4, 0.14, 24, '#dfe5e8'); C.dome(B, p[0], 0.14, p[1], 0.4, '#eef2f4', 0.72); }); // 밀폐형 원료 돔
    B.cyl(0.55, 0, -0.25, 0.14, 0.2, 0.7, 12, '#a8563d'); B.cyl(0.55, 0.7, -0.25, 0.07, 0.14, 0.24, 12, '#8f4a35'); C.limb(B, [0.55, 0.95, -0.25], [0.2, 0.62, -0.3], 0.045, 0.045, '#7c8890'); [0, 1, 2].forEach(function (k) { B.cyl(0.05 - k * 0.2, 0, -0.35, 0.075, 0.075, 0.56, 10, '#9aa6ad'); C.dome(B, 0.05 - k * 0.2, 0.56, -0.35, 0.075, '#9aa6ad'); });
    B.box(-0.75, 0, -0.42, 0.75, 0.34, 0.4, '#5f8fb0', { win: { s: 1.2, nx: 9, nz: 5, ny: 1 } }); [[0.85, 1.5], [1.02, 1.25]].forEach(function (c) { B.cyl(c[0], 0, -0.5, 0.04, 0.06, c[1], 8, '#f0f0ec'); for (i = 0; i < 2; i++) B.cyl(c[0], c[1] * (0.72 + i * 0.16), -0.5, 0.046, 0.048, c[1] * 0.08, 8, '#d8432f'); }); C.beam(B, [0.05, 0.5, 0.42], [0.5, 0.9, -0.2], 0.07, '#7c8890');
  }

  C.define({
    id: 'dangjin', name: '당진', plate: 'DANGJIN', base: '#665446', continent: '아시아', country: '한국', lat: 36.8897, lon: 126.6457, tz: 'Asia/Seoul', offset: 32400,
    mean: [-2, 0, 5, 11, 17, 22, 25, 26, 21, 14, 7, 0], freeze: 0.3, margin: 0.75, beach: 0.3, sand: '#a99d8a', open: 0.6, townTop: -1.2,
    shore: function (x, z) { return Math.max(coast(x) - z, C.islet(x, z, 4.9, 2.6, 0.55)); },
    hills: function (x, z) { return C.peaks([[-5.3, -5.3, 1.1, 1.1], [-3.2, -5.6, 0.9, 1.0]], x, z) + 0.4 * C.bump(x, z, HX, HZ, 1.15) + 0.35 * C.bump(x, z, 4.9, 2.6, 0.4); },
    paint: function (c, x, y, z, n, d, month) {
      if (!rice(x, z) || y > 0.1) return false; // 합덕평야
      var a = (x + 9) % 0.86 < 0.07 || (z + 9) % 0.6 < 0.07, k = (Math.floor((x + 9) / 0.86) + Math.floor((z + 9) / 0.6)) % 2;
      c.set(a ? '#a08d66' : month === 5 || month === 6 ? (k ? '#86b9b6' : '#8fc47a') : month > 6 && month < 9 ? (k ? '#79b84f' : '#8ac95d') : month === 9 || month === 10 ? (k ? '#e3bd45' : '#efd065') : k ? '#b9a675' : '#c9b888');
      return true;
    },
    keep: [[HX, HZ, 1.2, 1.3], [-4.2, -1.6, 1.65, 1.4], [3.4, 0.1, 1.2, 0.9], [3.2, -3.5, 3.2, 2.2], [0.4, 0.6, 1.2, 0.7]],
    block: C.midrise({ tones: ['#efe9dc', '#e3d8c6', '#d3dcdf', '#e9d5c0'], glass: 0.25, tall: 0.45, park: 0.2, core: function (x, z) { return 0.4 * C.bump(x, z, -2.6, 0.5, 1.6); } }),
    forest: { n: 80, skip: function (x, z) { return C.hyp(x - HX, z - HZ) < 1.0 || x > 4; } }, bank: 26, bankTree: 'pine',
    plant: function (tree) { tree(4.65, 2.4, 0.4, 'pine'); tree(HX - 0.95, HZ + 0.3, 0.4); tree(HX + 0.95, HZ + 0.2, 0.4); },
    landmarks: function (B, h, month) {
      var i, x, z;
      C.cableStayed(B, [-5.98, 5.2], [5.98, 4.5], 0.62, 0.46, [0.31, 0.69], 2.75, '#f1f2ef', '#f3d98a'); [0.06, 0.14, 0.5, 0.86, 0.94].forEach(function (t) { B.box(-5.98 + 11.96 * t, -0.7, 5.2 - 0.7 * t, 0.17, 1.3, 0.42, '#cfccc2'); });
      C.put(B, 1.1, 2.5, 1.45, function () { warship(B); }, 0, 0.08); C.ferris(B, 3.4, 0, 0.1, 0.98, '#e8574a', 0.3, 20);
      // 합덕성당
      C.put(B, HX, HZ + 0.3, 1.5, function () { B.box(0, -0.1, -0.25, 1.2, 0.12, 1.6, '#d3cabb'); C.brickChurch(B, '#ad5b44', '#e8dfcf', '#6a747a'); for (i = 0; i < 5; i++) B.box(0, -0.1 - i * 0.05, 0.6 + i * 0.07, 0.5, 0.06, 0.09, '#cfc7b6'); }, h(HX, HZ) + 0.02);
      C.put(B, -4.2, -1.6, 1.35, function () { steelworks(B); });
      // 왜목마을 '새빛왜목': 하늘로 오르는 왜가리
      C.put(B, 5.0, 2.7, 1.5, function () { B.cyl(0, -0.1, 0, 0.22, 0.26, 0.14, 12, '#d3ccbd'); C.limb(B, [-0.12, 0, 0], [0.02, 0.72, 0], 0.03, 0.085, '#cfdbe2', 6); C.limb(B, [0.02, 0.72, 0], [0.12, 1.4, 0], 0.085, 0.006, '#e6eff3', 6); C.limb(B, [0.14, 0, 0.05], [0.02, 0.62, 0], 0.02, 0.05, '#b5c6d0', 6); }, h(5.0, 2.7));
      if (month > 9 || month < 3) for (i = 0; i < 5; i++) { x = 1.0 + (i % 3) * 1.75; z = -2.6 - Math.floor(i / 3) * 1.8; B.cyl(x, 0, z, 0.15, 0.15, 0.24, 12, '#f1efe6'); } // 볏짚 곤포
      C.boat(B, -2.6, 3.0, 0.8, 0.3, '#2f77b5'); C.boat(B, -4.4, 2.8, 0.75, -0.3, '#ffffff', { top: '#d8533f' });
    }
  });
})();
