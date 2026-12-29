/* 파리: 에펠탑, 개선문과 샹젤리제, 루브르 피라미드, 노트르담, 사크레쾨르, 물랭루주, 센강 */
(function () {
  'use strict';
  var C = Scene, K = Kit, NX = 3.2, EX = -2.9, EZ = 4.15;
  function riverZ(x) { return 1.85 + 0.45 * Math.sin(x * 0.55 + 2.4); }
  function wide(x) { return 0.58 + 0.72 * Math.exp(-(x - NX) * (x - NX) / 1.9); }

  function eiffel(B) {
    var iron = '#9a7452', prof = [[0, 0.62], [0.3, 0.5], [0.62, 0.4], [0.95, 0.31], [1.3, 0.235], [1.7, 0.175], [2.1, 0.13], [2.55, 0.095], [3.0, 0.068], [3.4, 0.05]], i, k;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { // 네 다리: 각각 가는 격자 기둥
      B.box(EX + p[0] * 0.6, 0, EZ + p[1] * 0.6, 0.26, 0.07, 0.26, '#cfc6b4');
      for (i = 0; i < 3; i++) { var a = prof[i], b = prof[i + 1], w = 0.17 - i * 0.02;
        [0, 1].forEach(function (u) { [0, 1].forEach(function (v) { C.beam(B, [EX + p[0] * (a[1] - u * w), a[0] + 0.05, EZ + p[1] * (a[1] - v * w)], [EX + p[0] * (b[1] - u * w * 0.85), b[0] + 0.05, EZ + p[1] * (b[1] - v * w * 0.85)], 0.032, iron); }); });
        C.beam(B, [EX + p[0] * a[1], a[0] + 0.05, EZ + p[1] * (a[1] - w)], [EX + p[0] * b[1], b[0] + 0.05, EZ + p[1] * b[1]], 0.02, iron); C.beam(B, [EX + p[0] * (a[1] - w), a[0] + 0.05, EZ + p[1] * a[1]], [EX + p[0] * b[1], b[0] + 0.05, EZ + p[1] * b[1]], 0.02, iron);
      }
    });
    for (k = 0; k < 4; k++) for (i = 0; i < 8; i++) { // 1층 아래 아치
      var t0 = Math.PI * i / 8, t1 = Math.PI * (i + 1) / 8, R = 0.4, pt = function (t) { var u = -Math.cos(t) * R, y = 0.2 + Math.sin(t) * 0.36, q = 0.47; return k === 0 ? [EX + u, y, EZ + q] : k === 1 ? [EX + u, y, EZ - q] : k === 2 ? [EX + q, y, EZ + u] : [EX - q, y, EZ + u]; };
      C.beam(B, pt(t0), pt(t1), 0.026, iron);
    }
    B.box(EX, 0.62, EZ, 0.92, 0.09, 0.92, '#a87f5b'); B.box(EX, 0.71, EZ, 0.86, 0.025, 0.86, '#ffcf7d', { glow: 1 }); B.box(EX, 1.27, EZ, 0.54, 0.07, 0.54, '#a87f5b'); B.box(EX, 1.34, EZ, 0.5, 0.02, 0.5, '#ffcf7d', { glow: 1 });
    C.lattice(B, EX, 0.05, EZ, prof.slice(3), iron, 0.034); B.box(EX, 3.42, EZ, 0.17, 0.09, 0.17, '#a87f5b'); B.box(EX, 3.51, EZ, 0.1, 0.07, 0.1, '#ffe0a0', { glow: 1 }); B.cyl(EX, 3.58, EZ, 0.008, 0.02, 0.35, 5, iron);
    for (i = 0; i < 9; i++) C.ball(B, EX, 1.5 + i * 0.21, EZ, 0.035, '#ffb95a', { glow: 1 }); // 야간 조명
  }
  function arc(B, x, z) {
    var c = '#e9dfc9'; B.cyl(x, -0.02, z, 0.72, 0.72, 0.035, 28, '#b9b4aa'); B.cyl(x, 0.0, z, 0.52, 0.52, 0.03, 28, '#dcd5c6');
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.box(x + p[0] * 0.23, 0.02, z + p[1] * 0.12, 0.2, 0.5, 0.14, c); B.box(x + p[0] * 0.23, 0.16, z + p[1] * 0.2, 0.12, 0.2, 0.02, '#cfc2a6'); });
    B.box(x, 0.46, z, 0.66, 0.26, 0.38, c); B.box(x, 0.54, z, 0.7, 0.03, 0.42, '#d8ccb2'); B.box(x, 0.72, z, 0.7, 0.03, 0.42, '#d8ccb2'); B.box(x, 0.38, z, 0.28, 0.1, 0.34, c);
  }
  function notreDame(B) {
    var x = NX + 0.05, z = riverZ(NX) + 0.02, c = '#e2d6bd', d = '#6c757b', i;
    B.box(x, 0, z, 1.0, 0.32, 0.26, c, { win: { s: 1.2, nx: 12, nz: 4, ny: 2 } }); C.gable(B, x, 0.32, z, 1.0, 0.17, 0.26, d); B.box(x + 0.12, 0, z, 0.17, 0.32, 0.4, c); C.gable(B, x + 0.12, 0.32, z, 0.4, 0.17, 0.17, d, Math.PI / 2);
    [-0.12, 0.12].forEach(function (s) { B.box(x - 0.52, 0, z + s, 0.17, 0.7, 0.16, c, { win: { s: 1.3, nx: 2, nz: 2, ny: 4 } }); B.box(x - 0.52, 0.7, z + s, 0.19, 0.025, 0.18, '#d0c3a7'); });
    B.box(x - 0.52, 0, z, 0.15, 0.45, 0.12, c); B.cyl(x - 0.605, 0.32, z, 0.055, 0.055, 0.02, 14, '#8fb6cf', { rz: 0, glow: 1 }); B.cyl(x + 0.12, 0.45, z, 0.003, 0.035, 0.55, 6, d);
    for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { C.beam(B, [x - 0.3 + i * 0.17, 0.05, z + s * 0.23], [x - 0.3 + i * 0.17, 0.27, z + s * 0.13], 0.022, c); });
  }

  C.define({
    id: 'paris', name: '파리', plate: 'PARIS', base: '#5c5768', continent: '유럽', country: '프랑스', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', offset: 3600,
    mean: [5, 6, 9, 12, 16, 19, 21, 21, 17, 13, 8, 6], flora: C.FLORA.west, margin: 0.52, ground: '#d3cbba', open: 0.58,
    shore: function (x, z) {
      var a = (x - NX) / 1.35, b = (z - riverZ(NX)) / 0.62, isle = (1 - Math.sqrt(a * a + b * b)) * 0.5; // 시테섬
      return Math.max(Math.abs(z - riverZ(x)) - wide(x), isle);
    },
    hills: function (x, z) { return 1.15 * C.bump(x, z, 1.9, -4.1, 1.35); },
    paint: function (c, x, y, z, n, d, month, flora) { if ((Math.abs(x - EX) < 0.5 && z > 3 && d > 0.3) || (y > 0.2 && d > 0.3)) { c.set(flora.grass); return true; } return false; },
    keep: [[EX, EZ + 0.4, 1.05, 1.6], [-3.8, -1.5, 1.2, 1.2], [-1.2, -0.9, 1.6, 0.42], [1.7, -0.55, 1.35, 1.0], [NX, 1.7, 1.5, 0.6], [-1.3, -3.4, 0.7, 0.6], [3.7, 4.5, 0.9, 0.7], [-0.7, 1.7, 0.25, 1.2]],
    block: function (B, x, z, r, r2, seed) { // 오스만 양식: 크림색 벽과 회청색 망사르드 지붕
      if (r < 0.13) return true;
      var h = 0.3 + r2 * 0.14;
      C.block(B, x, z, 0.42, h, 0.36, ['#efe4cb', '#e8dabd', '#f2ead8', '#e2d3b8'][Math.floor(r * 4) % 4], 1, { seed: seed }); B.box(x, h, z, 0.44, 0.02, 0.38, '#d8cbb0');
      C.taper(B, x, h + 0.02, z, 0.41, 0.12, 0.35, 0.72, r2 > 0.5 ? '#74828c' : '#66747f', { win: { s: 1.1 + seed * 0.5, nx: 12, ny: 1 } }); B.box(x + 0.1, h + 0.12, z, 0.04, 0.09, 0.09, '#c98f6c');
      return false;
    },
    forest: { n: 34, pine: 0.15, skip: function (x, z) { return C.hyp(x - 1.9, z + 4.1) < 0.8; } }, bank: 46,
    plant: function (tree) { var i; for (i = 0; i < 10; i++) { tree(-2.5 + i * 0.28, -1.32 + i * 0.055, 0.32); tree(-2.5 + i * 0.28, -0.84 + i * 0.055, 0.32); } for (i = 0; i < 4; i++) { tree(EX - 0.72, 4.85 + i * 0.24, 0.26); tree(EX + 0.72, 4.85 + i * 0.24, 0.26); } },
    landmarks: function (B, h) {
      var x, y, z, i;
      C.move(B, [EX, EZ], [EX, EZ], [1.4, 1.4, 1.4], function () { eiffel(B); });
      C.move(B, [-3.6, -1.6], [-3.8, -1.5], 1.65, function () { arc(B, -3.6, -1.6); });
      z = riverZ(NX); C.move(B, [NX, z], [NX, z], 1.5, function () { notreDame(B); });
      C.beam(B, [-2.7, 0.0, -1.2], [0.4, 0.0, -0.45], 0.03, '#a5a29b', { w: 0.32 }); // 샹젤리제
      // 루브르: ㄷ자 궁전과 유리 피라미드
      x = 1.4; z = -0.35; C.move(B, [1.4, -0.35], [1.7, -0.55], 1.4, function () {
      B.box(x, -0.015, z, 1.8, 0.03, 1.2, '#e0d6c0');
      [[0, -0.48, 1.8, 0.24], [0, 0.48, 1.8, 0.24], [0.78, 0, 0.24, 1.0]].forEach(function (p) { C.block(B, x + p[0], z + p[1], p[2], 0.28, p[3], '#ecdfc3', 1); C.taper(B, x + p[0], 0.28, z + p[1], p[2], 0.12, p[3], 0.75, '#6c7a85'); });
      C.pyramid(B, x - 0.1, 0.01, z, 0.68, 0.52, 0.68, '#bfe0ea', { win: { s: 2.45, nx: 24, ny: 6 } }); C.pyramid(B, x - 0.1, 0.0, z, 0.42, 0.3, 0.42, '#ffe2a6', { glow: 1 }); [[-0.42, 0], [0.24, 0.18], [0.24, -0.18]].forEach(function (p) { C.pyramid(B, x + p[0], 0.01, z + p[1], 0.1, 0.08, 0.1, '#cfe8f0'); });
      });
      // 사크레쾨르 대성당
      x = 1.9; z = -4.1; y = h(x, z) - 0.12; C.move(B, [x, z], [x, z], 1.6, function () {
      B.box(x, y, z, 0.62, 0.42, 0.7, '#f7f4ec', { win: { s: 1.3, nx: 6, nz: 7, ny: 2 } }); B.cyl(x, y + 0.42, z, 0.17, 0.18, 0.2, 14, '#f7f4ec', { win: { s: 1.3, nx: 12, ny: 1 } }); C.dome(B, x, y + 0.62, z, 0.175, '#f2eee4', 1.75); B.cyl(x, y + 0.9, z, 0.03, 0.04, 0.12, 8, '#f7f4ec');
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (p) { B.cyl(x + p[0] * 0.22, y + 0.42, z + p[1] * 0.25, 0.08, 0.085, 0.1, 10, '#f7f4ec'); C.dome(B, x + p[0] * 0.22, y + 0.52, z + p[1] * 0.25, 0.082, '#f2eee4', 1.6); });
      }, [y, y]);
      for (i = 0; i < 9; i++) B.box(x, h(x, z + 0.42 + i * 0.09) - 0.05, z + 0.42 + i * 0.09, 0.3, 0.07, 0.09, '#e4ddcc');
      // 물랭루주
      x = -1.1; z = -3.4; C.move(B, [-1.1, -3.4], [-1.3, -3.4], 1.8, function () {
      C.block(B, x, z, 0.7, 0.24, 0.42, '#d8b79a', 1); B.box(x, 0.05, z + 0.22, 0.6, 0.07, 0.02, '#ff5a4e', { glow: 1 }); B.cyl(x, 0.24, z, 0.1, 0.15, 0.32, 8, '#b8322a'); B.cyl(x, 0.56, z, 0.01, 0.12, 0.13, 8, '#8d2620');
      for (i = 0; i < 4; i++) { var a = 0.5 + i * Math.PI / 2; C.beam(B, [x, 0.52, z + 0.16], [x + Math.cos(a) * 0.32, 0.52 + Math.sin(a) * 0.32, z + 0.16], 0.03, '#e8453a', { glow: 1, w: 0.05 }); }
      });
      // 팡테옹
      x = 3.6; z = 4.3; C.move(B, [3.6, 4.3], [3.7, 4.5], 1.5, function () {
      B.box(x, 0, z, 0.95, 0.34, 0.6, '#e6dcc6', { win: { s: 1.2, nx: 9, nz: 6, ny: 1 } }); for (i = 0; i < 6; i++) B.cyl(x - 0.52, 0, z - 0.2 + i * 0.08, 0.022, 0.022, 0.32, 7, '#f1ead8'); C.gable(B, x - 0.45, 0.34, z, 0.3, 0.13, 0.56, '#e0d5bd'); B.cyl(x + 0.05, 0.34, z, 0.2, 0.22, 0.28, 16, '#efe6d2', { win: { s: 1.3, nx: 14, ny: 1 } }); C.dome(B, x + 0.05, 0.62, z, 0.205, '#8b979d', 1.15); B.cyl(x + 0.05, 0.85, z, 0.035, 0.045, 0.12, 8, '#efe6d2');
      });
      [-0.7, 1.75].forEach(function (x) { var c = riverZ(x), w = wide(x) + 0.35; C.deck(B, [x, c - w], [x, c + w], 0.08, 0.3, '#e2d8c2'); [-0.3, 0, 0.3].forEach(function (s) { B.box(x, -0.7, c + s, 0.28, 0.76, 0.09, '#cfc4ac'); }); });
      C.move(B, [0.6, riverZ(0.6) + 0.1], [0.5, riverZ(0.5)], 1.6, function () {
      B.box(0.6, -0.17, riverZ(0.6) + 0.1, 0.62, 0.1, 0.17, '#f4f2ec'); B.box(0.62, -0.07, riverZ(0.6) + 0.1, 0.44, 0.07, 0.14, '#a9cbd8', { win: { s: 2.2, nx: 10, nz: 2, ny: 1 } }); // 유람선
      }, [-0.13, -0.13]);
      
    }
  });
})();
