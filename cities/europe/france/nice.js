/* 니스: 천사의 만과 프롬나드 데 장글레, 네그레스코 호텔, 마세나 광장, 성 언덕 폭포와 벨란다 탑, 러시아 정교회 성당, 요트 항구 */
(function () {
  'use strict';
  var C = Scene, HX = 4.5, HZ = 0.5;
  function coast(x) { return 1.0 + 0.055 * (x + 1.5) * (x + 1.5) - 0.2 * Math.max(0, x - 3) + 0.9 * C.bump(x, 0, HX, 0, 1.0); } // 활처럼 휜 만

  function negresco(B) { // 흰 벽, 분홍 돔
    var i, w = '#fbf6ea', r = '#e59aa0';
    C.block(B, 0.15, -0.05, 1.45, 0.62, 0.5, w, 1); C.taper(B, 0.15, 0.62, -0.05, 1.48, 0.2, 0.53, 0.82, '#8fa39b', { win: { s: 1.2, nx: 18, nz: 6, ny: 1 } }); for (i = 0; i < 7; i++) { B.box(-0.35 + i * 0.18, 0, 0.21, 0.03, 0.62, 0.03, '#efe3c8'); B.box(-0.26 + i * 0.18, 0.02, 0.24, 0.13, 0.09, 0.1, i % 2 ? '#3f7fc0' : '#d8533f'); }
    B.cyl(-0.62, 0, 0.12, 0.23, 0.24, 0.74, 16, w, { win: { s: 1.3, nx: 12, ny: 5 } }); B.cyl(-0.62, 0.74, 0.12, 0.26, 0.26, 0.04, 16, '#efe3c8'); C.dome(B, -0.62, 0.78, 0.12, 0.24, r, 1.15); B.cyl(-0.62, 1.04, 0.12, 0.05, 0.06, 0.09, 8, w); C.dome(B, -0.62, 1.13, 0.12, 0.055, r, 1.4); B.box(-0.62, 1.2, 0.12, 0.01, 0.2, 0.01, '#d8d2c2'); B.box(-0.56, 1.33, 0.12, 0.12, 0.07, 0.008, '#3f5fb0');
    B.cyl(0.85, 0, 0.12, 0.16, 0.17, 0.7, 12, w, { win: { s: 1.3, nx: 9, ny: 5 } }); C.dome(B, 0.85, 0.7, 0.12, 0.17, r, 1.1);
  }
  function massena(B) { // 붉은 회랑 건물과 체크무늬 바닥
    var i, k, r = '#c9564a';
    for (i = 0; i < 9; i++) for (k = 0; k < 7; k++) B.box(-0.6 + i * 0.15, 0, -0.38 + k * 0.15, 0.15, 0.025, 0.15, (i + k) % 2 ? '#f0ece2' : '#8c8a88');
    [[-0.88, 0, 0.32, 1.35], [0.88, 0, 0.32, 1.35], [0, -0.68, 1.35, 0.3]].forEach(function (p, j) { C.block(B, p[0], p[1], p[2], 0.42, p[3], r, 1, { base: 0.14, seed: j * 0.1 }); B.box(p[0], 0, p[1], p[2] * 0.96, 0.14, p[3] * 0.96, '#e9cbb0'); B.box(p[0], 0.13, p[1], p[2] + 0.02, 0.025, p[3] + 0.02, '#f3e8d6'); C.taper(B, p[0], 0.56, p[1], p[2] + 0.04, 0.1, p[3] + 0.04, 0.65, '#b9785c'); });
    B.cyl(0, 0.02, 0.25, 0.27, 0.27, 0.05, 18, '#d8d2c4'); B.cyl(0, 0.04, 0.25, 0.23, 0.23, 0.04, 18, '#74c4dc'); B.cyl(0, 0.07, 0.25, 0.06, 0.08, 0.12, 8, '#efeae0'); B.cyl(0, 0.19, 0.25, 0.035, 0.05, 0.27, 7, '#fbfaf5'); C.ball(B, 0, 0.5, 0.25, 0.04, '#fbfaf5');
    [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.55], [0.45, 0.55]].forEach(function (p, j) { B.box(p[0], 0, p[1], 0.018, 0.72, 0.018, '#d9dcdc'); C.ball(B, p[0], 0.77, p[1], 1, ['#ff9f5a', '#8fe0c0', '#f58fc0', '#8fb8ff'][j], { sx: 0.045, sy: 0.06, sz: 0.045, glow: 1 }); }); // 밤에 빛나는 좌상
  }
  function orthodox(B) {
    var b = '#a85a48', w = '#ece2cf', g = '#4f9a8a';
    B.box(0, 0, 0, 0.8, 0.5, 0.8, b, { win: { s: 1.3, nx: 5, nz: 5, ny: 2 } }); B.box(0, 0.5, 0, 0.84, 0.04, 0.84, w); B.box(0, 0, 0.45, 0.32, 0.36, 0.16, w); C.gable(B, 0, 0.36, 0.45, 0.2, 0.16, 0.36, g, Math.PI / 2);
    [[0, 0, 0.15, 0.36], [-0.28, -0.28, 0.09, 0.2], [0.28, -0.28, 0.09, 0.2], [-0.28, 0.28, 0.09, 0.2], [0.28, 0.28, 0.09, 0.2]].forEach(function (t, i) { var y = 0.54 + t[3], r = t[2]; B.cyl(t[0], 0.54, t[1], r, r, t[3], 10, w, { win: { s: 1.3, nx: 8, ny: 1 } }); C.ball(B, t[0], y + r * 0.95, t[1], 1, ['#4fa59a', '#d9a441', '#4f7fc0', '#5aa56a', '#c9564a'][i], { sx: r * 1.25, sy: r * 1.15, sz: r * 1.25 }); B.cyl(t[0], y + r * 1.75, t[1], 0.004, r * 0.6, r * 1.3, 8, ['#4fa59a', '#d9a441', '#4f7fc0', '#5aa56a', '#c9564a'][i]); B.box(t[0], y + r * 2.9, t[1], 0.014, 0.14, 0.014, '#f0c65a'); B.box(t[0], y + r * 2.9 + 0.08, t[1], 0.07, 0.012, 0.012, '#f0c65a'); });
  }

  C.define({
    id: 'nice', name: '니스', plate: 'NICE', base: '#3a5b80', continent: '유럽', country: '프랑스', lat: 43.7102, lon: 7.2620, tz: 'Europe/Paris', offset: 3600,
    mean: [9, 9, 11, 13, 17, 21, 24, 24, 21, 17, 13, 10], flora: function (m) { var f = C.FLORA.dry(m), r = {}, k; for (k in f) r[k] = f[k]; r.hill = m > 5 && m < 10 ? '#93a562' : '#84a45c'; r.grass = '#a3bb6c'; return r; }, freeze: 0, sand: '#e3dac6', beach: 0.62, margin: 1.15, water: '#2fb4cc', open: 0.36, townTop: -3.8, ground: '#dccfb8',
    shore: function (x, z) { return coast(x) - z; },
    hills: function (x, z) { return C.peaks([[-5.2, -5.4, 1.6, 1.1], [-2.6, -5.8, 2.1, 1.1], [0.2, -5.7, 1.8, 1.2], [2.9, -5.6, 2.3, 1.1], [5.5, -5.1, 1.7, 1.0]], x, z) + 1.35 * Kit.smooth(1.45, 0.6, C.hyp(x - HX, (z - HZ) * 0.95)); },
    rock: [1.2, 1.9], rockColor: '#d3c9b8',
    paint: function (c, x, y, z, n, d, month, flora) { if (C.hyp(x - HX, z - HZ) < 1.75 && y > 0.05 && d > 0.2) { c.set(n.y < 0.6 ? '#b9ab94' : flora.hill); return true; } return false; },
    keep: [[-3.1, 0.05, 1.45, 0.75], [0.6, -1.15, 1.65, 1.35], [HX, HZ, 1.6, 1.7], [-3.9, -2.8, 0.9, 0.9]],
    block: function (B, x, z, r, r2, seed) { if (r < 0.14) return true; var h = 0.3 + r2 * 0.18; C.block(B, x, z, 0.4, h, 0.33, ['#f3cf96', '#eeb28a', '#f6e2b8', '#e79c7f', '#f4dcc4'][Math.floor(r * 50) % 5], 1, { seed: seed }); C.taper(B, x, h, z, 0.45, 0.09, 0.38, 0.55, '#c9754f'); return false; },
    forest: { n: 95, pine: 0.4, skip: function (x, z) { return C.hyp(x - HX, z - HZ) < 0.75 || (x < HX && Math.abs(z - 1.3) < 0.5 && x > 3.6); } },
    plant: function (tree) { var i, x; for (i = 0; i < 17; i++) { x = -5.6 + i * 0.53; if (x < 2.9) tree(x, coast(x) - 0.86, 0.5, 'palm'); } [[0.0, -0.1], [1.2, -0.1], [-3.0, -2.4], [-4.8, -2.4]].forEach(function (p) { tree(p[0], p[1], 0.45, 'palm'); }); },
    landmarks: function (B, h) {
      var i, x, y;
      for (i = 0; i < 28; i++) { x = -5.9 + i * 0.32; if (x > 3.0) break; C.beam(B, [x, 0.0, coast(x) - 0.92], [x + 0.33, 0.0, coast(x + 0.33) - 0.92], 0.05, '#efe9db', { w: 0.3 }); } // 프롬나드
      C.put(B, -3.1, 0.0, 1.55, function () { negresco(B); }); C.put(B, 0.6, -1.15, 1.45, function () { massena(B); }); C.put(B, -3.9, -2.8, 1.4, function () { orthodox(B); });
      for (i = 0; i < 9; i++) { x = -5.2 + i * 0.9; if (x < 2.9) { C.parasol(B, x, h(x, coast(x) - 0.4), coast(x) - 0.38, 1.45, i % 2 ? '#ffffff' : '#2f7fd0', true); if (i % 3 === 0) B.box(x + 0.42, h(x, coast(x) - 0.4) + 0.02, coast(x) - 0.4, 0.13, 0.05, 0.13, '#2f7fd0'); } }
      // 성 언덕: 폭포와 벨란다 탑
      y = h(HX, HZ); C.put(B, HX - 0.15, HZ + 0.75, 1.5, function () { B.cyl(0, -0.75, 0, 0.27, 0.3, 0.95, 14, '#dfc79c', { win: { s: 1.2, nx: 9, ny: 4 } }); for (i = 0; i < 12; i++) B.box(Math.cos(i * 0.5236) * 0.27, 0.2, Math.sin(i * 0.5236) * 0.27, 0.07, 0.07, 0.05, '#cfb588', { ry: -i * 0.5236 + Math.PI / 2 }); }, y - 0.35);
      C.put(B, HX - 1.0, HZ - 0.05, 1, function () { C.rock(B, 0.15, 0, 0.55, 1.25, 3); [-0.09, 0.06].forEach(function (z, k) { B.box(-0.25 - k * 0.02, 0, z, 0.06, 1.2 - k * 0.15, 0.12, '#e8f6fa', { rz: -0.22 }); }); B.cyl(-0.42, -0.02, 0, 0.3, 0.32, 0.08, 12, '#7cc8dc'); });
      B.box(HX + 0.1, y - 0.05, HZ - 0.2, 0.5, 0.25, 0.35, '#e6d6b4'); B.box(HX + 0.1, y + 0.2, HZ - 0.2, 0.02, 0.4, 0.02, '#e9e6dc'); B.box(HX + 0.22, y + 0.46, HZ - 0.2, 0.24, 0.14, 0.012, '#3f5fb0');
      // 만에 뜬 요트
      [[-3.6, 3.7, 0.95, 0.3], [-1.3, 4.6, 1.15, -0.25], [1.2, 3.4, 0.9, 0.5], [2.9, 4.9, 1.05, 0.1]].forEach(function (p, k) { C.boat(B, p[0], p[1], p[2], p[3], '#ffffff', { sail: ['#f3f6f7', '#ffb35a', '#e9f3f7', '#f07f6a'][k] }); });
      C.put(B, 0.1, 5.35, 1.7, function () { B.box(0, -0.1, 0, 1.0, 0.14, 0.24, '#fbfbf8'); C.block(B, -0.08, 0, 0.66, 0.12, 0.2, '#ffffff', 2, { base: 0.04 }); C.block(B, -0.12, 0, 0.4, 0.1, 0.17, '#ffffff', 2, { base: 0.16 }); B.add(new THREE.CylinderBufferGeometry(0.139, 0.09, 0.14, 3), '#fbfbf8', { x: 0.55, y: -0.03, ry: Math.PI / 2, sz: 1.8 }); }, -0.05, 0.12);
    }
  });
})();
