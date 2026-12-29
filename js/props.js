/* 여러 도시가 함께 쓰는 소품. Scene에 더한다: 한옥, 불상, 성당, 배, 파라솔, 풍력발전기, 케이블카, 아치교, 사장교 */
(function () {
  'use strict';
  var T = THREE, C = Scene, K = Kit;

  // 원점에 그린 모형을 (x, z)에 s배로 놓는다. y는 바닥 높이, ry는 회전. 겹쳐 쓸 수 있다
  C.put = function (B, x, z, s, fn, y, ry) {
    var prev = B.xf;
    B.xf = { from: [0, 0], to: [x, z], s: typeof s === 'number' ? [s, s, s] : s, y: [0, y || 0], r: ry ? [Math.cos(ry), Math.sin(ry)] : null, up: prev };
    fn(); B.xf = prev;
  };
  // 두 점을 잇는 둥근 막대. ra, rb는 양 끝 반지름
  C.limb = function (B, a, b, ra, rb, color, seg, o) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], p = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, order: 'YXZ' }, k;
    var g = new T.CylinderBufferGeometry(rb, ra, C.hyp(dx, dy, dz), seg || 8);
    g.rotateX(Math.PI / 2); p.ry = Math.atan2(dx, dz); p.rx = -Math.atan2(dy, C.hyp(dx, dz));
    for (k in o) p[k] = o[k];
    B.add(g, color, p);
  };
  // 옆면이 xy 평면을 향한 고리. 문, 시계, 장미창에 쓴다
  C.ring = function (B, x, y, z, r, t, color, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z;
    B.add(new T.TorusBufferGeometry(r, t, 6, o.n || 24, o.arc || Math.PI * 2), color, o);
  };
  C.disc = function (B, x, y, z, r, color, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z; o.rx = Math.PI / 2;
    B.add(new T.CylinderBufferGeometry(r, r, 0.02, o.n || 18), color, o);
  };

  /* 한옥 한 채. 정면은 +z / o: wall 벽색, roof 기와색, open 벽 없는 누각, bays 칸 수 */
  C.hall = function (B, x, y, z, w, d, h, o) {
    o = o || {};
    var n = o.bays || 3, i, wall = o.wall || '#e9e2d2', post = o.post || '#7d4a35', b = h * 0.12, H = h * 0.45;
    B.box(x, y, z, w * 1.12, b, d * 1.15, '#c9c2b3');
    if (!o.open) {
      B.box(x, y + b, z, w * 0.96, H, d * 0.94, wall);
      for (i = 0; i < n; i++) B.box(x + ((i + 0.5) / n - 0.5) * w, y + b, z + d * 0.48, w / n * 0.62, H * 0.75, 0.012, '#a8835a');
    } else B.box(x, y + b, z, w, H * 0.12, d, '#8b6547');
    for (i = 0; i <= n; i++) [-1, 1].forEach(function (s) { B.cyl(x + (i / n - 0.5) * w, y + b, z + s * d / 2, h * 0.035, h * 0.035, H, 6, post); });
    B.box(x, y + b + H * 0.9, z, w * 1.04, H * 0.14, d * 1.06, o.trim || '#5d7f70');
    K.roof(B, x, y + b + H, z, w * 1.4, d * 1.6, h * 0.45, o.roof || '#565d63');
  };
  // 화강암 봉우리. 높이가 다른 바위가 겹쳐 솟는다
  C.crag = function (B, x, z, w, h, seed) {
    var c = ['#cdc5b6', '#b9b1a2', '#dad3c5', '#aaa294'], i;
    for (i = 0; i < 5; i++) {
      var a = seed * 1.7 + i * 2.5, r = i ? w * 0.3 : 0, H = h * (i ? 0.5 + 0.3 * Math.abs(Math.sin(seed * 3 + i * 1.9)) : 1);
      B.cyl(x + Math.cos(a) * r, 0, z + Math.sin(a) * r, w * (0.05 + 0.06 * (i % 2)), w * (i ? 0.3 : 0.4), H, 5, c[(i + Math.floor(seed)) % 4], { ry: a, rz: 0.07 * Math.sin(a * 2), rx: 0.05 * Math.cos(a) });
    }
  };
  // 층층이 줄어드는 석탑
  C.pagoda = function (B, x, y, z, w, n, color) {
    for (var i = 0, k = w; i < n; i++, k *= 0.82) {
      B.box(x, y, z, k * 0.72, k * 0.5, k * 0.72, color); y += k * 0.5;
      C.taper(B, x, y, z, k, k * 0.17, k, 0.8, color); y += k * 0.17;
    }
    B.cyl(x, y, z, 0.01, w * 0.07, w * 0.4, 6, color);
  };
  /* 좌불. 높이 약 1 / hat: 갓 */
  C.buddha = function (B, c, hat) {
    B.cyl(0, 0, 0, 0.42, 0.46, 0.12, 14, '#b9b2a4');
    C.ball(B, 0, 0.2, 0.04, 1, c, { sx: 0.42, sy: 0.13, sz: 0.3 }); C.ball(B, 0, 0.42, -0.02, 1, c, { sx: 0.22, sy: 0.28, sz: 0.17 });
    [-1, 1].forEach(function (s) { C.limb(B, [s * 0.2, 0.56, 0], [s * 0.27, 0.34, 0.06], 0.075, 0.06, c); C.limb(B, [s * 0.27, 0.34, 0.06], [s * 0.05, 0.27, 0.2], 0.06, 0.045, c); });
    B.cyl(0, 0.62, 0, 0.06, 0.08, 0.1, 8, c); C.ball(B, 0, 0.8, 0.01, 1, c, { sx: 0.12, sy: 0.15, sz: 0.12 });
    [-1, 1].forEach(function (s) { B.box(s * 0.12, 0.7, 0, 0.025, 0.16, 0.05, c); });
    if (hat) { B.cyl(0, 0.93, 0, 0.3, 0.31, 0.05, 9, hat); B.cyl(0, 0.98, 0, 0.1, 0.13, 0.05, 8, hat); } else C.ball(B, 0, 0.96, 0, 0.055, c);
  };
  // 서 있는 관음상. 높이 약 1
  C.guanyin = function (B, c) {
    B.cyl(0, 0, 0, 0.17, 0.21, 0.1, 10, '#c9c4b8'); B.cyl(0, 0.1, 0, 0.09, 0.15, 0.5, 9, c); C.ball(B, 0, 0.64, 0, 1, c, { sx: 0.12, sy: 0.15, sz: 0.09 });
    C.limb(B, [-0.1, 0.7, 0], [-0.03, 0.52, 0.11], 0.04, 0.03, c); C.limb(B, [0.1, 0.7, 0], [0.04, 0.6, 0.11], 0.04, 0.03, c);
    C.ball(B, 0, 0.85, 0, 1, c, { sx: 0.065, sy: 0.08, sz: 0.065 }); B.cyl(0, 0.89, 0, 0.03, 0.065, 0.1, 8, c); B.box(0, 0.25, 0.12, 0.05, 0.3, 0.02, c);
  };

  /* 붉은 벽돌 쌍탑 성당. 정면은 +z, 폭 약 0.8, 높이 약 1.7 */
  C.brickChurch = function (B, brick, trim, roof) {
    B.box(0, 0, -0.45, 0.56, 0.45, 1.2, brick, { win: { s: 1.25, nx: 4, nz: 8, ny: 1 } }); C.gable(B, 0, 0.45, -0.45, 1.22, 0.3, 0.62, roof, Math.PI / 2);
    B.box(0, 0, -0.6, 1.0, 0.4, 0.34, brick); C.gable(B, 0, 0.4, -0.6, 1.02, 0.26, 0.4, roof);
    B.box(0, 0, 0.17, 0.34, 0.62, 0.12, brick); C.gable(B, 0, 0.62, 0.17, 0.12, 0.2, 0.34, trim, Math.PI / 2); C.disc(B, 0, 0.47, 0.235, 0.085, '#ffdf9a', { glow: 1 }); C.ring(B, 0, 0.47, 0.24, 0.09, 0.014, trim);
    B.box(0, 0, 0.235, 0.13, 0.24, 0.02, '#5d3a2c');
    [-0.27, 0.27].forEach(function (x) {
      B.box(x, 0, 0.12, 0.24, 0.85, 0.24, brick); [0.3, 0.58, 0.84].forEach(function (y) { B.box(x, y, 0.12, 0.26, 0.03, 0.26, trim); });
      [[0, 0.125], [-0.125, 0]].forEach(function (p) { B.box(x + p[0], 0.62, 0.12 + p[1], p[0] ? 0.01 : 0.09, 0.17, p[0] ? 0.09 : 0.01, '#4b352c'); B.box(x + p[0], 0.36, 0.12 + p[1], p[0] ? 0.01 : 0.07, 0.15, p[0] ? 0.07 : 0.01, '#ffdf9a', { glow: 1 }); });
      B.cyl(x, 0.87, 0.12, 0.005, 0.165, 0.62, 8, roof, { ry: Math.PI / 8 }); B.box(x, 1.47, 0.12, 0.012, 0.14, 0.012, '#e8d9a8'); B.box(x, 1.54, 0.12, 0.07, 0.012, 0.012, '#e8d9a8');
    });
  };

  /* 작은 배. 길이 1, 수면에 뜬다 */
  C.boat = function (B, x, z, s, ry, hull, o) {
    o = o || {};
    C.put(B, x, z, s, function () {
      B.box(-0.08, -0.06, 0, 0.72, 0.13, 0.26, hull); B.add(new T.CylinderBufferGeometry(0.13, 0.13, 0.13, 3), hull, { x: 0.34, y: 0.005, sx: 1.9, ry: Math.PI / 2 * 0, rx: 0 });
      B.box(-0.08, 0.06, 0, 0.7, 0.02, 0.22, o.deck || '#e9dcc0');
      if (o.sail) { B.box(0.02, 0.06, 0, 0.02, 1.15, 0.02, '#e9ecec'); sail(B, 0, 0.16, -0.4, 0.95, o.sail); sail(B, 0.04, 0.14, 0.36, 0.8, '#ffffff'); }
      else { B.box(-0.12, 0.07, 0, 0.32, 0.15, 0.18, o.cabin || '#ffffff', { win: { s: 2.2, nx: 5, nz: 2, ny: 1 } }); B.box(-0.12, 0.22, 0, 0.36, 0.025, 0.21, o.top || hull); if (o.mast !== 0) B.box(0.1, 0.07, 0, 0.018, 0.36, 0.018, '#c9ced0'); }
    }, -0.12, ry);
  };
  function sail(B, x, y, w, h, color) {
    var p = [x, y, 0.012, x + w, y, 0.012, x, y + h, 0.012, x, y, -0.012, x, y + h, -0.012, x + w, y, -0.012], g = new T.BufferGeometry();
    if (w < 0) p = [x, y, 0.012, x, y + h, 0.012, x + w, y, 0.012, x, y, -0.012, x + w, y, -0.012, x, y + h, -0.012];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); B.add(g, color, {});
  }

  C.parasol = function (B, x, y, z, s, color, bed) {
    B.box(x, y, z, 0.018 * s, 0.3 * s, 0.018 * s, '#eae5d8'); B.cyl(x, y + 0.24 * s, z, 0.01, 0.2 * s, 0.1 * s, 8, color);
    if (bed) B.box(x + 0.13 * s, y + 0.03 * s, z, 0.1 * s, 0.03 * s, 0.26 * s, '#ffffff');
  };
  C.turbine = function (B, x, y, z, h, phase) {
    B.cyl(x, y, z, h * 0.014, h * 0.028, h, 8, '#f6f7f7'); B.box(x, y + h * 0.97, z, h * 0.05, h * 0.05, h * 0.13, '#eef0f0'); C.ball(B, x, y + h, z + h * 0.08, h * 0.03, '#ffffff');
    for (var k = 0; k < 3; k++) {
      var a = phase + k * Math.PI * 2 / 3, q = [x + Math.sin(a) * h * 0.45, y + h + Math.cos(a) * h * 0.45, z + h * 0.08];
      C.limb(B, [x, y + h, z + h * 0.08], q, h * 0.022, h * 0.006, '#ffffff', 5);
    }
  };
  /* 케이블카. a, b: [x, y, z] 줄의 양 끝, n: 객차 수 */
  C.cableway = function (B, a, b, n, colors) {
    var i, t, p;
    C.beam(B, a, b, 0.018, '#59636a');
    for (i = 0; i < n; i++) {
      t = (i + 0.7) / (n + 0.4); p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      B.box(p[0], p[1] - 0.12, p[2], 0.015, 0.12, 0.015, '#59636a'); B.box(p[0], p[1] - 0.34, p[2], 0.2, 0.22, 0.18, colors[i % colors.length], { win: { s: 2.2, nx: 2, nz: 2, ny: 1 } }); B.box(p[0], p[1] - 0.13, p[2], 0.21, 0.02, 0.19, '#f3f4f3');
    }
  };
  /* 아치교. p, q: [x, z], y 상판, arcs 아치 수, h 아치 높이 */
  C.archBridge = function (B, p, q, y, w, arcs, h, color, deckColor) {
    var dx = q[0] - p[0], dz = q[1] - p[1], L = C.hyp(dx, dz), nx = -dz / L * w / 2, nz = dx / L * w / 2, N = 12, i, k;
    C.deck(B, p, q, y, w, deckColor);
    for (k = 0; k < arcs; k++) [-1, 1].forEach(function (s) {
      function at(t, up) { var u = (k + t) / arcs; return [p[0] + dx * u + nx * s, y + (up ? Math.sin(t * Math.PI) * h : 0), p[1] + dz * u + nz * s]; }
      for (i = 0; i < N; i++) { C.beam(B, at(i / N, 1), at((i + 1) / N, 1), 0.06, color); if (i > 0 && i % 2 === 0) C.beam(B, at(i / N, 0), at(i / N, 1), 0.014, '#f1efe9'); }
    });
    for (k = 0; k <= arcs; k++) B.box(p[0] + dx * k / arcs, -0.7, p[1] + dz * k / arcs, 0.2, 0.68 + y, 0.2, '#c4bfb2');
  };
  /* 사장교. towers: 주탑 위치 비율, top 주탑 높이 */
  C.cableStayed = function (B, p, q, y, w, towers, top, color, cable) {
    var dx = q[0] - p[0], dz = q[1] - p[1], L = C.hyp(dx, dz), nx = -dz / L * w / 2, nz = dx / L * w / 2, ry = Math.atan2(dx, dz), i;
    C.deck(B, p, q, y, w);
    towers.forEach(function (u) {
      var x = p[0] + dx * u, z = p[1] + dz * u;
      B.box(x, -0.7, z, w * 1.6, 0.66, 0.4, '#bcb7ab', { ry: ry });
      [-1, 1].forEach(function (s) {
        C.beam(B, [x + nx * s * 1.35, -0.1, z + nz * s * 1.35], [x + nx * s * 1.15, y, z + nz * s * 1.15], 0.13, color); C.beam(B, [x + nx * s * 1.15, y, z + nz * s * 1.15], [x + nx * s * 0.8, top, z + nz * s * 0.8], 0.11, color);
        for (i = 1; i <= 8; i++) [-1, 1].forEach(function (d) {
          var r = i / 8 * L * (towers.length > 1 ? (towers[1] - towers[0]) / 2 : 0.4) * 0.96 / L * d + u;
          C.beam(B, [p[0] + dx * r + nx * s, y + 0.04, p[1] + dz * r + nz * s], [x + nx * s * 0.85, y + (top - y) * (0.5 + 0.055 * i), z + nz * s * 0.85], 0.013, cable || '#f0e6c4');
        });
      });
      [0.45, 0.97].forEach(function (f) { B.box(x, y + (top - y) * f - 0.05, z, w * 0.95, 0.1, 0.09, color, { ry: ry }); });
    });
  };
  // 객차가 이어진 열차. 앞은 +x
  C.train = function (B, x, y, z, ry, n, body, stripe, s) {
    C.put(B, x, z, s || 1, function () {
      for (var i = 0; i < n; i++) { var u = -i * 0.5; B.box(u, 0.03, 0, 0.47, 0.2, 0.17, body, { win: { s: 2.3, nx: 6, nz: 2, ny: 1 } }); B.box(u, 0.05, 0, 0.475, 0.05, 0.176, stripe); B.box(u, 0.23, 0, 0.43, 0.02, 0.13, '#8d9498'); }
    }, y, ry);
  };
})();
