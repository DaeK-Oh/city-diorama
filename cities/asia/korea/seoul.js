/* 서울: 북한산, 경복궁, 남산, 한강 */
(function () {
  'use strict';
  var T = THREE, K = Kit, C = Scene, S = 6, WIDE = 1.15, height;

  var PEAKS = [[-5, -5.1, 1.7, 1.1], [-2.9, -5.5, 2.2, 0.95], [-0.7, -5.2, 2.9, 0.8], [0.5, -5.5, 2.5, 0.7], [2.5, -5.3, 1.9, 1], [4.8, -5.2, 1.6, 1.1]];
  var NAMSAN = [1.35, -0.55];

  function riverZ(x) { return 2.1 + 0.5 * Math.sin(x * 0.55 + 0.4); }
  function hills(x, z) {
    var h = C.peaks(PEAKS, x, z) * (1 - K.smooth(-4.1, -3.2, z)), dx = x - NAMSAN[0], dz = z - NAMSAN[1];
    return h + 1.3 * Math.exp(-(dx * dx * 0.8 + dz * dz * 1.3) / 0.85);
  }

  /* ---- 랜드마크 ---- */
  function palace(B) {
    var x = -1.75, tile = '#4a545e', red = '#9c4630', green = '#4f8a72', stone = '#ddd5c4', i;
    function hall(hx, hy, hz, w, d, h) {
      B.box(hx, hy, hz, w, h, d, '#e9dcc0');
      B.box(hx, hy + h * 0.72, hz, w + 0.03, h * 0.28, d + 0.03, green);
      var n = Math.max(2, Math.round(w / 0.14)), m = Math.max(2, Math.round(d / 0.16)), j;
      for (j = 0; j <= n; j++) B.box(hx - w / 2 + w * j / n, hy, hz, 0.032, h * 0.72, d + 0.03, red);
      for (j = 1; j < m; j++) B.box(hx, hy, hz - d / 2 + d * j / m, w + 0.03, h * 0.72, 0.032, red);
    }
    // 궁궐 마당과 담장
    B.box(x, -0.02, -2.55, 2.5, 0.06, 2.2, '#e0d6bf');
    [[x - 1.25, -2.55, 0.07, 2.2], [x + 1.25, -2.55, 0.07, 2.2], [x, -3.65, 2.5, 0.07], [x - 0.82, -1.45, 0.86, 0.07], [x + 0.82, -1.45, 0.86, 0.07]].forEach(function (w) {
      B.box(w[0], 0, w[1], w[2], 0.2, w[3], '#cdb99b');
      B.box(w[0], 0.2, w[1], w[2] + 0.05, 0.05, w[3] + 0.05, tile);
    });
    // 광화문: 석축 + 홍예 3칸 + 2층 문루
    B.box(x, 0, -1.45, 1.0, 0.34, 0.36, stone);
    for (i = -1; i <= 1; i++) {
      B.box(x + i * 0.27, 0, -1.265, 0.13, 0.17, 0.02, '#4b3a32');
      B.add(new T.CircleBufferGeometry(0.065, 10), '#4b3a32', { x: x + i * 0.27, y: 0.17, z: -1.254 });
    }
    hall(x, 0.34, -1.45, 0.84, 0.24, 0.15);
    K.roof(B, x, 0.49, -1.45, 1.12, 0.5, 0.17, tile);
    hall(x, 0.6, -1.45, 0.6, 0.15, 0.12);
    K.roof(B, x, 0.71, -1.45, 0.9, 0.42, 0.22, tile);
    // 근정전: 2단 월대 + 중층
    B.box(x, 0.02, -2.8, 1.5, 0.1, 1.05, stone);
    B.box(x, 0.12, -2.8, 1.25, 0.1, 0.84, stone);
    hall(x, 0.22, -2.8, 0.96, 0.58, 0.24);
    K.roof(B, x, 0.46, -2.8, 1.32, 0.92, 0.24, tile);
    hall(x, 0.62, -2.8, 0.7, 0.4, 0.17);
    K.roof(B, x, 0.78, -2.8, 1.04, 0.72, 0.34, tile);
    // 행각
    [-1, 1].forEach(function (s) {
      hall(x + s, 0.04, -2.6, 0.2, 1.3, 0.15);
      K.roof(B, x + s, 0.19, -2.6, 1.5, 0.36, 0.13, tile, Math.PI / 2);
    });
  }

  function sejong(B) {
    var x = -1.75, stone = '#ddd5c4';
    B.box(x, 0, -0.55, 0.16, 0.12, 0.16, stone);
    B.cyl(x, 0.12, -0.55, 0.035, 0.07, 0.14, 7, '#c79a3c');
    B.add(new T.IcosahedronBufferGeometry(0.038, 1), '#c79a3c', { x: x, y: 0.29, z: -0.55 });
  }

  function namsanTower(B) {
    var x = NAMSAN[0], z = NAMSAN[1], y = height(x, z) - 0.08;
    B.cyl(x, y, z, 0.3, 0.36, 0.17, 12, '#d8d3c8');
    B.cyl(x, y + 0.17, z, 0.17, 0.22, 0.14, 12, '#bcc7cc', { win: { s: 2, nx: 12, ny: 1 } });
    B.cyl(x, y + 0.31, z, 0.062, 0.095, 1.05, 10, '#eeece6');
    B.cyl(x, y + 1.28, z, 0.2, 0.09, 0.13, 14, '#dfe3e4');
    B.cyl(x, y + 1.41, z, 0.215, 0.215, 0.1, 14, '#6fb7d6', { glow: 1 });
    B.cyl(x, y + 1.51, z, 0.2, 0.215, 0.06, 14, '#eeece6');
    B.cyl(x, y + 1.57, z, 0.16, 0.16, 0.1, 14, '#6fb7d6', { glow: 1 });
    B.cyl(x, y + 1.67, z, 0.08, 0.17, 0.09, 14, '#dfe3e4');
    for (var i = 0; i < 6; i++) B.cyl(x, y + 1.76 + i * 0.15, z, 0.034 - i * 0.004, 0.038 - i * 0.004, 0.15, 6, i % 2 ? '#f3f1ec' : '#d2503c');
    B.add(new T.IcosahedronBufferGeometry(0.035, 0), '#ff5a45', { x: x, y: y + 2.68, z: z, glow: 1 });
  }

  function lotteTower(B) {
    var x = 4.55, z = 4.65, prof = [0.5, 0.49, 0.47, 0.44, 0.405, 0.365, 0.32, 0.27, 0.215], h = 0.56, i;
    B.box(x - 0.15, 0, z + 0.05, 1.7, 0.3, 1.3, '#d5d9da', { win: { s: 2, nx: 14, nz: 10, ny: 2 } });
    for (i = 0; i < 8; i++) B.cyl(x, 0.3 + i * h, z, prof[i + 1], prof[i], h, 12, i % 2 ? '#b7d3e0' : '#bfd9e4', { ry: 0.26, win: { s: 2.3, nx: 24, ny: 6 } });
    // 갈라진 꼭대기
    [-1, 1].forEach(function (s) {
      B.add(new T.CylinderBufferGeometry(0.02, 0.1, 0.62, 5), '#dcebf1', { x: x + s * 0.115, y: 0.6 + 8 * h, z: z, sz: 1.7, rz: s * 0.1 });
    });
    B.cyl(x, 0.3 + 8 * h, z, 0.07, 0.12, 0.3, 8, '#ffe2a6', { glow: 1 });
  }

  function yeouido(B) {
    C.move(B, [-4.75, 4.45], [-4.85, 4.75], [1.35, 1.18, 1.35], function () { // 63빌딩
    var g = new T.CylinderBufferGeometry(0.5, 0.72, 1, 4);
    g.rotateY(Math.PI / 4);
    B.add(g, '#dba94f', { x: -4.75, y: 1.3, z: 4.45, sx: 0.62, sy: 2.6, sz: 0.4, win: { s: 2.4, nx: 32, ny: 24 } });
    B.box(-4.75, 0, 4.45, 0.95, 0.22, 0.75, '#c9a264', { win: { s: 2.1, nx: 10, nz: 8, ny: 1 } });
    });
    C.move(B, [-3, 5], [-2.4, 4.85], 1.45, function () { // 국회의사당
    var x = -3.0, z = 5.0, i, stone = '#efebe1';
    B.box(x, 0, z, 1.35, 0.07, 0.95, '#d9d3c6');
    B.box(x, 0.07, z, 1.0, 0.36, 0.6, '#c5c6bf', { win: { s: 1.4, nx: 12, nz: 7, ny: 2 } });
    [-1, 1].forEach(function (s) {
      for (i = 0; i < 9; i++) B.box(x - 0.54 + i * 0.135, 0.07, z + s * 0.37, 0.045, 0.38, 0.045, stone);
      for (i = 0; i < 5; i++) B.box(x + s * 0.54, 0.07, z - 0.37 + i * 0.185, 0.045, 0.38, 0.045, stone);
    });
    B.box(x, 0.45, z, 1.2, 0.07, 0.86, '#e6e1d5');
    B.cyl(x, 0.52, z, 0.27, 0.29, 0.08, 18, '#e6e1d5');
    B.add(new T.SphereBufferGeometry(0.28, 18, 7, 0, Math.PI * 2, 0, Math.PI / 2), '#6fa39a', { x: x, y: 0.6, z: z, sy: 0.8 });
    });
  }

  function ddp(B) {
    var g = new T.SphereBufferGeometry(1, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2);
    B.cyl(4.35, -0.02, -1.15, 0.72, 0.74, 0.05, 20, '#f3ead0', { glow: 1, sx: 1.25, sz: 0.76, ry: 0.35 });
    B.add(g, '#c3c9ce', { x: 4.35, y: 0.02, z: -1.15, sx: 0.85, sy: 0.33, sz: 0.5, ry: 0.35 });
    B.add(g, '#aeb6bd', { x: 3.75, y: 0, z: -0.75, sx: 0.5, sy: 0.24, sz: 0.36, ry: -0.5 });
  }

  function bridges(B) {
    var len = 3.0, i, k, x, z0, mid;
    function deck() {
      z0 = riverZ(x) - len / 2; mid = z0 + len / 2;
      B.box(x, 0.1, mid, 0.36, 0.07, len + 0.5, '#d9d6cd');
      B.box(x, 0.171, mid, 0.25, 0.006, len + 0.5, '#6d7278');
      for (i = 0; i < 9; i++) [-0.17, 0.17].forEach(function (s) { B.box(x + s, 0.17, z0 + i * 0.375, 0.03, 0.045, 0.03, '#ffd58a', { glow: 1 }); });
    }
    C.move(B, [-2.3, 0], [-2.3, 0], [1.6, 1.4, 1], function () { // 한강대교: 연속 아치
    x = -2.3; deck();
    for (i = 0; i < 4; i++) B.box(x, -0.7, z0 + 0.375 + i * 0.75, 0.24, 0.8, 0.09, '#c4bfb2');
    [-0.16, 0.16].forEach(function (s) {
      for (i = 0; i < 3; i++) for (k = 0; k < 8; k++) {
        var a0 = Math.PI * k / 8, a1 = Math.PI * (k + 1) / 8, c = z0 + 0.75 * (i + 1), R = 0.36, H = 0.33;
        var za = c - Math.cos(a0) * R, zb = c - Math.cos(a1) * R, ya = 0.17 + Math.sin(a0) * H, yb = 0.17 + Math.sin(a1) * H;
        B.add(new T.BoxBufferGeometry(0.035, 0.035, Math.hypot(zb - za, yb - ya) + 0.015), '#6fa3b8',
          { x: x + s, y: (ya + yb) / 2, z: (za + zb) / 2, rx: -Math.atan2(yb - ya, zb - za) });
        if (k) B.box(x + s, 0.17, za, 0.014, ya - 0.17, 0.014, '#8db7c7');
      }
    });
    });
    C.move(B, [2.75, 0], [2.75, 0], [1.6, 1.4, 1], function () { // 올림픽대교: 주탑 + 사장 케이블
    x = 2.75; deck();
    B.box(x, -0.7, mid, 0.5, 0.76, 0.24, '#c4bfb2');
    [-1, 1].forEach(function (s) { [-1, 1].forEach(function (t) {
      B.add(new T.CylinderBufferGeometry(0.022, 0.036, 1.2, 5), '#efebe2', { x: x + s * 0.12, y: 0.67, z: mid + t * 0.06, rz: s * 0.17, rx: -t * 0.08 });
      for (i = 1; i <= 5; i++) {
        var z = t * i * 0.26, top = 0.72 + i * 0.09;
        B.add(new T.BoxBufferGeometry(0.009, 0.009, Math.hypot(z, top - 0.17)), '#f3efe4',
          { x: x + s * 0.1, y: (top + 0.17) / 2, z: mid + z / 2, rx: Math.atan2(top - 0.17, z) });
      }
    }); });
    B.cyl(x, 1.24, mid, 0.03, 0.06, 0.16, 6, '#ffcf7d', { glow: 1 });
    });
  }

  // 강변북로, 올림픽대로, 광화문광장
  function roads(B) {
    [-1, 1].forEach(function (s) {
      for (var i = 0; i < 40; i++) {
        var x0 = -S + i * 0.3, x1 = x0 + 0.3, z0 = riverZ(x0) + s * 1.72, z1 = riverZ(x1) + s * 1.72, L = Math.hypot(x1 - x0, z1 - z0);
        var ry = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, end = i === 0 || i === 39;
        B.box(cx, -0.02, cz, end ? 0.29 : L + 0.02, 0.05, 0.2, '#7b8086', { ry: end ? 0 : ry });
        if (i % 2 && !end) B.box(cx, 0.031, cz, 0.1, 0.003, 0.014, '#f1ead2', { ry: ry });
      }
    });
    B.box(-2.3, -0.02, -0.3, 0.8, 0.035, 0.8, '#e3dccb');
    [-0.4, 0.4].forEach(function (s) { B.box(-2.3 + s * 1.3, -0.02, -0.3, 0.2, 0.04, 0.8, '#7b8086'); });
  }

  // 랜드마크가 차지한 자리 [x, z, 반폭, 반깊이]
  var KEEP = [[-2.3, -2.2, 1.7, 1.6], [-2.3, -0.3, 0.8, 0.4], [1.35, -0.55, 1.35, 1.1], [4.35, 4.85, 1.2, 0.9], [-4.85, 4.75, 0.75, 0.6],
    [-2.4, 4.85, 1.05, 0.75], [4.15, -1.2, 1.4, 1.0], [-2.3, 2, 0.4, 2.4], [2.75, 2, 0.4, 2.4]];
  var TONES = ['#e6dfd2', '#d3cbbd', '#c7d0d4', '#e3d2bf', '#b9c4ca', '#eee9df', '#cfb9a3'], APT = ['#efece5', '#e5e3dc', '#ece2d2'];
  var office = C.midrise({ tones: TONES, glass: 0.6, park: 0, core: function (x, z) { return C.bump(x, z, -1.8, 0.1, 2.2) + (z > riverZ(x) ? 0.5 * Math.exp(-(x - 1.5) * (x - 1.5) / 3) : 0); } });
  function block(B, x, z, r, r2, seed, rand) {
    if (x > -0.4 && x < 3.4 && z < -2.1) { // 북촌 한옥
      B.box(x, 0, z, 0.34, 0.12, 0.26, '#efe6d3');
      K.roof(B, x, 0.12, z, 0.46, 0.38, 0.14, r > 0.5 ? '#56606a' : '#4c555e');
      return false;
    }
    if (r < 0.13) return true;
    if (z > riverZ(x) && r < 0.62) { // 강남 아파트
      var h = 0.55 + r2 * 0.65;
      C.block(B, x, z, 0.42, h, 0.17, APT[Math.floor(r2 * 3)], 1, { seed: seed });
      B.box(x, h, z, 0.12, 0.05, 0.1, '#c9c4b8');
      return false;
    }
    return office(B, x, z, r, r2, seed, rand);
  }

  function plant(tree, rand) {
    var x, z;
    for (x = -5.8; x < 5.85; x += 0.27) [-1, 1].forEach(function (s) { // 한강공원
      if (rand() < 0.18 || Math.abs(x + 2.3) < 0.3 || Math.abs(x - 2.75) < 0.3) return;
      var px = x + rand() * 0.1; tree(px, riverZ(px) + s * (1.42 + rand() * 0.1), 0.27 + rand() * 0.14);
    });
    for (z = -0.52; z < 0; z += 0.22) [-0.34, 0.34].forEach(function (s) { tree(-2.3 + s, z, 0.24); });
    [[-2.62, -1.75], [-0.88, -1.75], [-2.3, -3.45], [-1.2, -3.45], [-1.75, -3.45]].forEach(function (p) { tree(-2.3 + 1.3 * (p[0] + 1.75), -2.25 + 1.3 * (p[1] + 2.55), 0.44, 'pine'); });
  }

  C.define({
    id: 'seoul', name: '서울', plate: 'SEOUL', base: '#6f5140', continent: '아시아', country: '한국', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul', offset: 32400,
    mean: [-2, 1, 6, 13, 18, 23, 25, 26, 22, 15, 8, 0],
    shore: function (x, z) { return Math.abs(z - riverZ(x)) - WIDE; }, hills: hills, keep: KEEP, margin: 0.93, townTop: -3.3, block: block, plant: plant,
    forest: { n: 190, skip: function (x, z) { return C.hyp(x - NAMSAN[0], z - NAMSAN[1]) < 0.42; } },
    landmarks: function (B, h) { height = h; 
      var n = NAMSAN, y = h(n[0], n[1]) - 0.08;
      roads(B); bridges(B);
      C.move(B, [-1.75, -2.55], [-2.3, -2.25], 1.3, function () { palace(B); });
      C.move(B, [-1.75, -0.55], [-2.3, -0.27], 2, function () { sejong(B); });
      C.move(B, n, n, 1.4, function () { namsanTower(B); }, [y, y]);
      C.move(B, [4.55, 4.65], [4.55, 4.8], [1.25, 1.12, 1.25], function () { lotteTower(B); });
      C.move(B, [4.35, -1.15], [4.3, -1.45], 1.35, function () { ddp(B); });
      yeouido(B);
    }
  });
})();
