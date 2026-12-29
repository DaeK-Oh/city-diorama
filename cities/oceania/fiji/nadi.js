/* 나디: 스리 시바 수브라마니야 사원, 데나라우 항구, 마마누카 제도와 수상 방갈로, 전통 부레, 잠자는 거인 산, 사탕수수밭 */
(function () {
  'use strict';
  var C = Scene, IX = 3.5, IZ = 3.9;
  function coast(x) { return 1.35 + 0.35 * Math.sin(x * 0.9 + 2.2); }
  function cane(x, z) { return x > 1.6 && x < 5.6 && z < -1.7 && z > -4.0; }
  var FLORA = { leaf: ['#4f9a48', '#62ad52', '#3f8a44'], pine: ['#2f7a48'], grass: '#86c265', hill: '#5f9e4e', full: 1, fall: null };

  function gopuram(B, w, h, n) { // 신상으로 덮인 채색 탑문
    var i, k, c = ['#f27a5a', '#4fb3c9', '#f7c948', '#9a7fd0', '#6cc08a', '#f08fb0'], y = 0;
    for (i = 0; i < n; i++) {
      var u = w * (1 - i / n * 0.62), t = h / n * 0.8; B.box(0, y, 0, u, t * 0.7, u * 0.66, ['#fbf1dc', '#f6dcc0'][i % 2]); B.box(0, y + t * 0.7, 0, u * 1.06, t * 0.3, u * 0.73, c[i % 6]);
      for (k = 0; k < 7 - i; k++) { var x = ((k + 0.5) / (7 - i) - 0.5) * u * 0.92; B.cyl(x, y + t * 0.05, u * 0.34, 0.012, 0.03, t * 0.62, 5, c[(k + i * 2 + 1) % 6]); } for (k = 0; k < 4; k++) { B.cyl(-u * 0.515, y + t * 0.05, ((k + 0.5) / 4 - 0.5) * u * 0.58, 0.012, 0.03, t * 0.62, 5, c[(k + i + 3) % 6]); }
      y += t;
    }
    var g = new THREE.CylinderBufferGeometry(w * 0.13, w * 0.13, w * 0.46, 10); B.add(g, '#f7c948', { y: y + w * 0.06, rz: Math.PI / 2 }); for (i = 0; i < 4; i++) B.cyl(-w * 0.17 + i * w * 0.113, y + w * 0.17, 0, 0.004, 0.022, 0.13, 6, '#ffdf7a', { glow: 1 });
  }
  function temple(B) {
    var i; B.box(0, 0, 0, 2.3, 0.08, 1.9, '#e6d3bd'); [[0, -0.92, 2.3, 0.05], [-1.13, 0, 0.05, 1.9], [1.13, 0, 0.05, 1.9]].forEach(function (p) { B.box(p[0], 0.08, p[1], p[2], 0.16, p[3], '#f58f6a'); B.box(p[0], 0.24, p[1], p[2] + 0.02, 0.03, p[3] + 0.02, '#fbf1dc'); });
    B.box(0, 0.08, -0.05, 1.25, 0.34, 0.95, '#fbeed8'); for (i = 0; i < 6; i++) { B.cyl(-0.6 + i * 0.24, 0.08, 0.5, 0.03, 0.035, 0.34, 7, i % 2 ? '#4fb3c9' : '#f27a5a'); B.cyl(-0.7, 0.08, -0.45 + i * 0.17, 0.03, 0.035, 0.34, 7, i % 2 ? '#f7c948' : '#9a7fd0'); } B.box(0, 0.42, 0, 1.45, 0.06, 1.12, '#f7c948'); B.box(0, 0.48, 0, 1.38, 0.04, 1.05, '#4fb3c9');
    C.put(B, 0, -0.12, 1, function () { gopuram(B, 0.72, 1.35, 6); }, 0.5); [-0.52, 0.52].forEach(function (x) { C.put(B, x, 0.35, 1, function () { gopuram(B, 0.3, 0.42, 3); }, 0.5); C.put(B, x, -0.38, 1, function () { gopuram(B, 0.3, 0.42, 3); }, 0.5); });
    C.put(B, 0, 0.88, 1, function () { [-0.14, 0.14].forEach(function (u) { B.box(u, 0, 0, 0.1, 0.32, 0.13, '#fbf1dc'); }); }, 0.08); C.put(B, 0, 0.88, 1, function () { gopuram(B, 0.46, 0.5, 4); }, 0.38);
  }
  function bure(B, stilts) { // 초가 지붕집
    if (stilts) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.box(p[0] * 0.17, -0.75, p[1] * 0.13, 0.03, 0.8, 0.03, '#7d5f45'); }); B.box(0, 0.0, 0.05, 0.52, 0.03, 0.46, '#a9825a'); }
    B.box(0, 0.03, 0, 0.36, 0.17, 0.28, '#c9a070', { win: { s: 1.3, nx: 3, nz: 2, ny: 1 } }); C.taper(B, 0, 0.18, 0, 0.56, 0.27, 0.46, 0.22, '#b8935a'); B.box(0, 0.44, 0, 0.2, 0.03, 0.06, '#8f6f42');
  }

  C.define({
    id: 'nadi', name: '나디', plate: 'NADI', base: '#2f6462', continent: '오세아니아', country: '피지', south: true, lat: -17.7765, lon: 177.4356, tz: 'Pacific/Fiji', offset: 43200,
    mean: [27, 27, 27, 26, 25, 24, 23, 23, 24, 25, 26, 27], flora: function () { return FLORA; }, freeze: 0, ground: 'grass', sand: '#f6e6bd', beach: 0.6, margin: 1.1, water: '#3fd3c9', open: 0.72, townTop: -3,
    shore: function (x, z) { return Math.max(coast(x) - z, 1.05 - C.hyp((x - IX) / 1.15, z - IZ) + 0.1 * Math.sin(x * 4), C.islet(x, z, -4.6, 4.4, 0.8), C.islet(x, z, -0.7, 5.2, 0.45)); },
    hills: function (x, z) { return C.peaks([[-5.2, -5.3, 1.5, 1.1], [-3.3, -5.2, 2.2, 0.8], [-1.6, -5.5, 1.5, 1.0], [0.3, -5.3, 2.4, 1.0], [2.4, -5.6, 1.7, 1.1], [4.8, -5.4, 2.0, 1.0]], x, z) + 1.0 * C.bump(x, z, IX + 0.25, IZ - 0.1, 0.45) + 0.75 * C.bump(x, z, -4.7, 4.3, 0.36) + 0.12 * C.bump(x, z, -0.7, 5.2, 0.4); },
    rock: [2.1, 2.8], rockColor: '#8f8a72',
    paint: function (c, x, y, z) { if (cane(x, z) && y < 0.2) { c.set(Math.sin(x * 15) > 0 ? '#a3cf5c' : '#6fa845'); return true; } return false; },
    keep: [[-1.5, -0.9, 1.9, 1.55], [-4.7, -0.7, 1.0, 1.0], [3.6, -2.8, 2.1, 1.3], [2.2, 0.3, 1.3, 0.8]],
    block: function (B, x, z, r, r2, seed) { if (r < 0.5) return true; C.block(B, x, z, 0.34, 0.17, 0.26, ['#fbf3e0', '#f7d9b8', '#cfe9e4'][Math.floor(r2 * 3)], 1, { seed: seed }); C.gable(B, x, 0.17, z, 0.44, 0.13, 0.36, ['#d9563f', '#3f8fb5', '#4f9a6a'][Math.floor(r * 30) % 3]); return false; },
    spotTree: 'palm', bank: 34, bankTree: 'palm', forest: { n: 150, pine: 0.05, skip: function (x, z) { return z > 2; } },
    plant: function (tree, rand) { [[IX + 0.1, IZ, 0.55], [IX + 0.5, IZ + 0.1, 0.5], [IX - 0.45, IZ - 0.2, 0.6], [IX + 0.7, IZ - 0.4, 0.5], [-4.7, 4.2, 0.55], [-4.45, 4.55, 0.5], [-4.95, 4.55, 0.55], [-0.75, 5.2, 0.6], [-0.55, 5.35, 0.5], [-3.6, 0.1, 0.65], [-5.5, 0.1, 0.65], [0.6, 0.2, 0.65], [-3.5, -1.9, 0.6]].forEach(function (p) { tree(p[0], p[1], p[2] * 1.15, 'palm'); }); },
    landmarks: function (B, h) {
      var i, k, x;
      C.put(B, -1.5, -0.95, 1.55, function () { temple(B); });
      // 부레 칼로우: 높은 지붕의 전통 신전
      C.put(B, -4.7, -0.7, 1.45, function () { for (i = 0; i < 3; i++) B.box(0, i * 0.09, 0, 0.95 - i * 0.12, 0.09, 0.8 - i * 0.12, ['#9b9184', '#aba193', '#8d8477'][i]); B.box(0, 0.27, 0, 0.46, 0.26, 0.36, '#b98f5e'); B.box(0, 0.27, 0.185, 0.12, 0.2, 0.01, '#5a3f2a'); C.taper(B, 0, 0.5, 0, 0.62, 1.15, 0.52, 0.26, '#a98550'); B.box(0, 1.63, 0, 0.42, 0.05, 0.05, '#7d5f3a'); [-0.2, 0.2].forEach(function (u) { C.ball(B, u, 1.66, 0, 0.035, '#fbf6ea'); }); });
      // 데나라우: 항구와 리조트
      C.put(B, 2.2, -0.05, 1.35, function () { B.box(-0.3, 0, 0, 0.9, 0.3, 0.3, '#fbf3e4', { win: { s: 1.3, nx: 10, nz: 3, ny: 2 } }); C.taper(B, -0.3, 0.3, 0, 1.0, 0.18, 0.4, 0.5, '#c97a4a'); B.box(0.5, 0, 0, 0.5, 0.42, 0.34, '#fbf3e4', { win: { s: 1.3, nx: 5, nz: 3, ny: 3 } }); C.taper(B, 0.5, 0.42, 0, 0.6, 0.2, 0.44, 0.4, '#c97a4a'); B.box(0.1, 0.0, 0.36, 0.55, 0.02, 0.22, '#58c8dc'); });
      x = 0.6; B.box(x, -0.02, coast(x) + 0.55, 0.16, 0.05, 1.5, '#a9825a'); for (i = 0; i < 4; i++) { B.box(x, -0.7, coast(x) + 0.05 + i * 0.38, 0.12, 0.7, 0.05, '#7d5f45'); } C.boat(B, x + 0.55, coast(x) + 0.75, 0.75, 0.1, '#ffffff', { top: '#2f7fd0' }); C.boat(B, x - 0.6, coast(x) + 0.95, 0.75, Math.PI - 0.1, '#ffffff', { sail: '#ff9f5a' });
      // 섬의 수상 방갈로
      for (i = 0; i < 5; i++) { x = 1.9 - i * 0.0; k = [[2.0, 3.0], [1.6, 3.6], [1.5, 4.3], [1.8, 4.95], [2.4, 5.45]][i]; C.put(B, k[0], k[1], 1.25, function () { bure(B, true); }, 0.06, 0.5 - i * 0.25); if (i < 4) { var q = [[2.0, 3.0], [1.6, 3.6], [1.5, 4.3], [1.8, 4.95], [2.4, 5.45]][i + 1]; C.beam(B, [k[0] + 0.38, 0.05, k[1]], [q[0] + 0.38, 0.05, q[1]], 0.03, '#a9825a', { w: 0.11 }); } } C.beam(B, [1.88, 0.05, 4.3], [2.7, 0.05, 4.1], 0.03, '#a9825a', { w: 0.13 });
      C.put(B, IX - 0.05, IZ + 0.62, 1.2, function () { bure(B); }, h(IX - 0.05, IZ + 0.62) - 0.03); C.put(B, -4.35, 4.85, 1.15, function () { bure(B); }, h(-4.35, 4.85) - 0.02);
      for (i = 0; i < 2; i++) C.parasol(B, [-5.0, -4.05][i], h([-5.0, -4.05][i], 4.75), [4.95, 4.3][i], 1.3, i ? '#ff8a6a' : '#ffd23f', true);
      // 쌍동선과 산호초
      C.put(B, -2.4, 3.6, 1.5, function () { [-0.17, 0.17].forEach(function (z) { B.box(0, -0.06, z, 0.95, 0.12, 0.09, '#ffffff'); B.cyl(0.52, -0.06, z, 0.045, 0.02, 0.12, 6, '#ffffff'); }); C.block(B, -0.08, 0, 0.62, 0.13, 0.4, '#f3f7f8', 2, { base: 0.06 }); B.box(-0.12, 0.19, 0, 0.5, 0.03, 0.36, '#2f9fc0'); }, -0.09, 0.35);
      [[-3.4, 5.2], [0.6, 4.3], [-1.9, 5.5], [5.4, 2.4], [-5.3, 2.7]].forEach(function (p, j) { for (i = 0; i < 5; i++) C.ball(B, p[0] + Math.cos(i * 1.3 + j) * 0.2, -0.15, p[1] + Math.sin(i * 1.3 + j) * 0.17, 1, ['#f58a8a', '#f7b267', '#c98fd0', '#6fd0b5'][(i + j) % 4], { sx: 0.1, sy: 0.04, sz: 0.09 }); });
    }
  });
})();
