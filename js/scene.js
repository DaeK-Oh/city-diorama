/* 도시 공용 틀. 각 도시 파일은 Scene.define({...})로 지형, 물가, 랜드마크만 기술한다.
   좌표계: x 동(+), z 남(+), 바닥 12 x 12, 지면 y = 0.

   shore(x,z)  물가까지의 거리. 양수는 육지, 음수는 물. 생략하면 물 없음
   hills(x,z)  언덕 높이
   paint(...)  지면 색을 직접 정할 때 true 반환
   water       얕은 물의 색. 생략하면 기본 청록
   south       남반구 도시. 계절 미리보기가 반대로 적용된다
   base        받침대 색. 밝은 글자가 읽히도록 어두운 색을 쓴다
   gulls       갈매기 비행 경로 목록 (Effects.gulls)
   keep        랜드마크 자리 [x, z, 반폭, 반깊이]
   block(...)  시가지 한 칸을 채우는 함수. true를 돌려주면 나무 자리 */
(function () {
  'use strict';
  var T = THREE, K = Kit, S = 6, WATER = -0.13;
  function hyp(a, b, c) { return Math.sqrt(a * a + b * b + (c || 0) * (c || 0)); }

  /* ---- 지형 함수 ---- */
  function wob(x, z) { return Math.sin(x * 5.1 + z * 2.3) * Math.cos(z * 4.7 - x * 1.9); }
  // peaks: [x, z, 높이, 폭]
  function peaks(list, x, z, rough) {
    var h = 0, i, p, dx, dz;
    for (i = 0; i < list.length; i++) {
      p = list[i]; dx = x - p[0]; dz = z - p[1];
      h = Math.max(h, p[2] * Math.exp(-(dx * dx + dz * dz) / (p[3] * p[3] * 1.3)));
    }
    return h * (1 + (rough === undefined ? 0.17 : rough) * wob(x, z));
  }
  function islet(x, z, cx, cz, r) { return r - hyp(x - cx, z - cz); }

  /* ---- 조형 도구 ---- */
  // fn이 그리는 모형을 from [x, z] 기준으로 s배 확대해 to [x, z]로 옮긴다. s는 숫자 또는 [가로, 높이, 세로], y는 [원래 바닥, 새 바닥]
  function move(B, from, to, s, fn, y) {
    var prev = B.xf;
    B.xf = { from: from, to: to, s: typeof s === 'number' ? [s, s, s] : s, y: y || [0, 0] };
    fn(); B.xf = prev;
  }
  // 바다에 솟은 바위기둥 무리
  function rock(B, x, z, w, h, seed) {
    var c = ['#8b7f70', '#9c9080', '#7b7063'], i;
    for (i = 0; i < 4; i++) B.cyl(x + Math.sin(seed + i * 2.1) * w * 0.35, -0.6, z + Math.cos(seed + i * 1.7) * w * 0.3, w * 0.12, w * (0.6 - i * 0.06), 0.6 + h * (1 - i * 0.2), 6, c[i % 3], { ry: seed + i });
  }
  function beam(B, a, b, t, color, o) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], k, p = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - t / 2, z: (a[2] + b[2]) / 2 };
    for (k in o) p[k] = o[k];
    p.ry = Math.atan2(dx, dz); p.rx = -Math.atan2(dy, hyp(dx, dz)); p.order = 'YXZ';
    B.box(p.x, p.y, p.z, p.w || t, t, hyp(dx, dy, dz), color, p);
  }
  function dome(B, x, y, z, r, color, sy, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z; o.sx = o.sz = r; o.sy = r * (sy || 1);
    B.add(new T.SphereBufferGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), color, o);
  }
  function ball(B, x, y, z, r, color, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z; o.sx = o.sx || r; o.sy = o.sy || r; o.sz = o.sz || r;
    B.add(new T.IcosahedronBufferGeometry(1, 1), color, o);
  }
  var pyr = new T.CylinderBufferGeometry(0, Math.SQRT1_2, 1, 4);
  pyr.rotateY(Math.PI / 4); pyr.translate(0, 0.5, 0);
  function pyramid(B, x, y, z, w, h, d, color, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z; o.sx = w; o.sy = h; o.sz = d; B.add(pyr, color, o);
  }
  // 위로 갈수록 좁아지는 사각 기둥. top은 윗면 비율
  function taper(B, x, y, z, w, h, d, top, color, o) {
    var g = new T.CylinderBufferGeometry(Math.SQRT1_2 * top, Math.SQRT1_2, 1, 4);
    g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0);
    o = o || {}; o.x = x; o.y = y; o.z = z; o.sx = w; o.sy = h; o.sz = d; B.add(g, color, o);
  }
  // 맞배지붕. 용마루는 x 방향
  function gable(B, x, y, z, w, h, d, color, ry) {
    var a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0.5, 0, -0.5], e = [-0.5, 0, -0.5], r = [-0.5, 1, 0], s = [0.5, 1, 0], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([].concat(a, b, s, a, s, r, c, e, r, c, r, s, b, c, s, e, a, r), 3));
    B.add(g, color, { x: x, y: y, z: z, sx: w, sy: h, sz: d, ry: ry || 0 });
  }
  // 창문 있는 건물. style 1 일반 창, 2 유리
  function block(B, x, z, w, h, d, color, style, o) {
    o = o || {};
    o.win = { s: (style || 1) + (o.seed || 0.2), nx: Math.max(2, Math.round(w / 0.08)), nz: Math.max(2, Math.round(d / 0.08)), ny: Math.max(1, Math.round(h / 0.1)) };
    B.box(x, o.base || 0, z, w, h, d, color, o);
  }
  function lighthouse(B, x, y, z, h, color) {
    B.cyl(x, y, z, h * 0.1, h * 0.15, h * 0.75, 10, color);
    B.cyl(x, y + h * 0.75, z, h * 0.16, h * 0.16, h * 0.04, 10, '#e9e6de');
    B.cyl(x, y + h * 0.79, z, h * 0.08, h * 0.08, h * 0.12, 8, '#ffe7a8', { glow: 1 });
    B.cyl(x, y + h * 0.91, z, 0.005, h * 0.11, h * 0.09, 8, color);
  }
  function deck(B, p, q, y, w, color) {
    beam(B, [p[0], y, p[1]], [q[0], y, q[1]], 0.06, color || '#d9d6cd', { w: w });
    beam(B, [p[0], y + 0.035, p[1]], [q[0], y + 0.035, q[1]], 0.01, '#6d7278', { w: w * 0.7 });
    var n = Math.round(hyp(q[0] - p[0], q[1] - p[1]) / 0.4), i, L = hyp(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L;
    for (i = 0; i <= n; i++) [-1, 1].forEach(function (s) {
      B.box(p[0] + (q[0] - p[0]) * i / n + nx * s * w * 0.46, y + 0.03, p[1] + (q[1] - p[1]) * i / n + nz * s * w * 0.46, 0.028, 0.05, 0.028, '#ffd58a', { glow: 1 });
    });
  }
  /* 현수교. p, q: [x, z] / o: y 상판, top 주탑 높이, t 주탑 위치 비율, w 폭, color, cable, stone */
  function suspension(B, p, q, o) {
    var dx = q[0] - p[0], dz = q[1] - p[1], L = hyp(dx, dz), nx = -dz / L * o.w / 2, nz = dx / L * o.w / 2, t = o.t || [0.27, 0.73], N = o.n || 26, i, ry = Math.atan2(dx, dz);
    function cable(u) {
      var a = t[0], b = t[1], v;
      if (u < a) { v = u / a; return o.y + 0.05 + (o.top - o.y - 0.05) * v * v; }
      if (u > b) { v = (1 - u) / (1 - b); return o.y + 0.05 + (o.top - o.y - 0.05) * v * v; }
      v = (u - (a + b) / 2) / ((b - a) / 2); return o.y + 0.09 + (o.top - o.y - 0.09) * v * v;
    }
    var fat = o.w / 0.36;
    deck(B, p, q, o.y, o.w, o.deck);
    if (o.double) deck(B, p, q, o.y - 0.13, o.w * 0.9, o.deck);
    t.forEach(function (u) {
      var x = p[0] + dx * u, z = p[1] + dz * u;
      B.box(x, -0.7, z, o.w * 1.35, 0.62, 0.26 * fat, '#c4bfb2', { ry: ry });
      if (o.stone) {
        B.box(x, -0.1, z, o.w * 1.15, o.top + 0.1, 0.13 * fat, o.color, { ry: ry });
        B.box(x, o.top, z, o.w * 1.3, 0.06 * fat, 0.19 * fat, o.color, { ry: ry });
        [-1, 1].forEach(function (s) { B.box(x + nx * s * 0.5, o.y + 0.04, z + nz * s * 0.5, o.w * 0.3, (o.top - o.y) * 0.62, 0.15 * fat, '#5c4d44', { ry: ry }); });
      } else {
        [-1, 1].forEach(function (s) { B.box(x + nx * s, -0.1, z + nz * s, 0.065 * fat, o.top + 0.13, 0.085 * fat, o.color, { ry: ry }); });
        [0.35, 0.66, 0.98].forEach(function (f) { B.box(x, o.y + (o.top - o.y) * f - 0.03, z, o.w, 0.06 * fat, 0.05 * fat, o.color, { ry: ry }); });
      }
    });
    for (i = 0; i < N; i++) [-1, 1].forEach(function (s) {
      var a = i / N, b = (i + 1) / N, ya = cable(a), yb = cable(b), ox = nx * s, oz = nz * s;
      beam(B, [p[0] + dx * a + ox, ya, p[1] + dz * a + oz], [p[0] + dx * b + ox, yb, p[1] + dz * b + oz], 0.022 * fat, o.cable || o.color);
      if (i && ya - o.y > 0.07) B.box(p[0] + dx * a + ox, o.y, p[1] + dz * a + oz, 0.009, ya - o.y, 0.009, o.cable || o.color);
    });
  }
  // 대관람차. ry는 바퀴 면의 방향
  function ferris(B, x, y, z, r, color, ry, N) {
    var c = Math.cos(ry), s = -Math.sin(ry), i, k, cy = y + r * 1.18;
    N = N || 20;
    function at(a, off, m) { return [x + Math.cos(a) * r * m * c - s * off, cy + Math.sin(a) * r * m, z + Math.cos(a) * r * m * s + c * off]; }
    for (i = 0; i < N; i++) {
      var a = Math.PI * 2 * i / N, b = Math.PI * 2 * (i + 1) / N;
      for (k = -1; k < 2; k += 2) beam(B, at(a, k * 0.04, 1), at(b, k * 0.04, 1), 0.026, color);
      if (i % 2 === 0) beam(B, at(a, 0, 0), at(a, 0, 1), 0.012, color);
      var p = at(a, 0, 1.06); ball(B, p[0], p[1], p[2], 0.042, '#ffe3a0', { glow: 1 });
    }
    [-1, 1].forEach(function (d) { [-1, 1].forEach(function (g) {
      beam(B, [x + c * r * 0.5 * d - s * 0.2 * g, y, z + s * r * 0.5 * d + c * 0.2 * g], [x - s * 0.06 * g, cy, z + c * 0.06 * g], 0.045, '#eceae4');
    }); });
  }
  /* 철골탑. prof: [[높이, 반폭], ...] 아래에서 위로. color는 문자열 또는 층 함수 */
  function lattice(B, x, y, z, prof, color, t, o) {
    var i, j, a = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (i = 0; i < prof.length - 1; i++) {
      var p = prof[i], q = prof[i + 1], c = typeof color === 'function' ? color(i) : color, k = Math.max(0.35, 1 - i / prof.length);
      for (j = 0; j < 4; j++) {
        var m = a[j], n = a[(j + 1) % 4];
        beam(B, [x + m[0] * p[1], y + p[0], z + m[1] * p[1]], [x + m[0] * q[1], y + q[0], z + m[1] * q[1]], t * (0.5 + k), c, o ? { glow: o.glow } : null);
        if (q[1] > 0.03 && !(o && o.open > i)) {
          beam(B, [x + m[0] * p[1], y + p[0], z + m[1] * p[1]], [x + n[0] * q[1], y + q[0], z + n[1] * q[1]], t * 0.5, c);
          beam(B, [x + n[0] * p[1], y + p[0], z + n[1] * p[1]], [x + m[0] * q[1], y + q[0], z + m[1] * q[1]], t * 0.5, c);
        }
        beam(B, [x + m[0] * q[1], y + q[0], z + m[1] * q[1]], [x + n[0] * q[1], y + q[0], z + n[1] * q[1]], t * 0.6, c);
      }
    }
  }
  function stadium(B, x, z, rx, rz, h, wall, roof) {
    B.cyl(x, 0, z, 1, 1, 0.03, 24, '#6fa653', { sx: rx * 0.8, sz: rz * 0.8 });
    for (var i = 0; i < 24; i++) {
      var a = Math.PI * 2 * i / 24, c = Math.cos(a), s = Math.sin(a), w = 0.275 * Math.max(rx, rz);
      B.box(x + c * rx, 0, z + s * rz, w, h * 0.75, 0.1, wall, { ry: -Math.atan2(s * rx, c * rz) + Math.PI / 2 });
      B.box(x + c * rx * 0.87, h * 0.75, z + s * rz * 0.87, w, 0.035, 0.3 * rx, roof, { ry: -Math.atan2(s * rx, c * rz) + Math.PI / 2 });
    }
  }

  /* ---- 시가지 기본형 ----
     o: tones 외벽색, glass 유리 건물 비율, park 나무 자리 비율, core(x,z) 도심 밀도 0~1, roof 지붕색(지정 시 낮은 집은 박공) */
  function midrise(o) {
    return function (B, x, z, r, r2, seed, rand) {
      if (r < (o.park === undefined ? 0.13 : o.park)) return true;
      var c = o.core ? o.core(x, z) : 0, h = 0.2 + r2 * 0.32 + c * (0.25 + r2 * (o.tall || 0.9)), w = 0.28 + 0.11 * rand(), d = 0.28 + 0.11 * rand();
      var glass = rand() < (o.glass || 0) * (0.4 + c), tone = o.tones[Math.floor(rand() * o.tones.length)];
      if (o.roof && c < 0.25) {
        h = 0.14 + r2 * 0.14;
        block(B, x, z, w + 0.04, h, d - 0.02, tone, 1, { seed: seed });
        gable(B, x, h, z, w + 0.1, 0.12, d + 0.05, o.roof[Math.floor(r2 * o.roof.length)]);
        return false;
      }
      block(B, x, z, w, h, d, glass ? '#a9c3cf' : tone, glass ? 2 : 1, { seed: seed });
      B.box(x - w * 0.18, h, z, w * 0.35, 0.05, d * 0.4, '#b5b1a7');
      return false;
    };
  }
  function bump(x, z, cx, cz, r) { x -= cx; z -= cz; return Math.exp(-(x * x + z * z) / (r * r)); }

  /* ---- 식생 변형 ---- */
  function clone(f, over) { var r = {}, k; for (k in f) r[k] = f[k]; for (k in over) r[k] = over[k]; return r; }
  var FLORA = {
    // 벚꽃이 드문 도시: 4월에도 신록 위주
    west: function (m) { return m === 4 ? clone(K.MONTHS[4], { leaf: ['#a9cd72', '#b9d780', '#95c163', '#f7c5d3'], fall: null }) : K.MONTHS[m]; },
    // 난대: 겨울에도 상록수가 남는다
    mild: function (m) {
      if (m === 12 || m < 3) return clone(K.MONTHS[m], { leaf: ['#5f8a4c', '#6d9455', '#557d49'], full: 0.75, grass: '#a5ad6b', hill: '#86965a' });
      return K.MONTHS[m];
    },
    // 지중해성: 여름엔 마른 풀, 겨울엔 초록
    dry: function (m) {
      var wet = m === 12 || m < 5;
      return { leaf: ['#6b9450', '#7ba35a', '#5c8748'], pine: ['#4b7350', '#557d55'], grass: wet ? '#94b866' : '#c3b273', hill: wet ? '#86a55c' : '#b89f66', full: 1, fall: null };
    }
  };

  /* ---- 도시 정의 ---- */
  function define(spec) {
    var margin = spec.margin === undefined ? 0.5 : spec.margin, keep = spec.keep || [];
    function shore(x, z) { return spec.shore ? spec.shore(x, z) : 9; }
    function height(x, z) {
      var d = shore(x, z), h = spec.hills ? spec.hills(x, z) * K.smooth(-0.05, 0.3, d) : 0;
      return h - 0.6 * (1 - K.smooth(-0.25, 0.22, d));
    }
    function free(x, z, m) {
      if (Math.abs(x) > S - 0.12 - m || Math.abs(z) > S - 0.12 - m) return false;
      for (var i = 0; i < keep.length; i++) if (Math.abs(x - keep[i][0]) < keep[i][2] + m && Math.abs(z - keep[i][1]) < keep[i][3] + m) return false;
      return true;
    }

    // 시가지는 몇 개 구역에만 모으고 나머지는 녹지로 비운다. open이 클수록 녹지가 넓다
    var open = spec.open === undefined ? 0.58 : spec.open;
    function quarter(x, z) { return 0.5 + 0.5 * Math.sin(x * 1.25 + 0.8 * Math.sin(z * 0.9) + 0.6) * Math.cos(z * 1.3 - 0.5 * Math.sin(x) + 0.4); }

    function terrain(B, flora, month) {
      var grass = new T.Color(flora.grass), hill = new T.Color(flora.hill), city = new T.Color(spec.ground === 'grass' ? flora.grass : spec.ground || '#cfc8ba');
      var rock = new T.Color(spec.rockColor || '#b9b5ac'), sand = new T.Color(spec.sand || '#b8a988'), beach = spec.beach || 0.12, ry = spec.rock || [1.3, 2.2];
      var N = 90, g = new T.PlaneBufferGeometry(2 * S, 2 * S, N, N), P = g.attributes.position, i;
      g.rotateX(-Math.PI / 2);
      for (i = 0; i < P.count; i++) P.setY(i, height(P.getX(i), P.getZ(i)));
      B.add(g, function (c, x, y, z, n) {
        var d = shore(x, z);
        if (spec.paint && spec.paint(c, x, y, z, n, d, month, flora)) return;
        if (d < beach) c.copy(sand);
        else if (d < beach + 0.3) c.copy(grass);
        else if (y > 0.09) c.copy(hill).lerp(rock, K.smooth(ry[0], ry[1], y) * (n.y < 0.75 ? 0.95 : 0.55)).multiplyScalar(1 + 0.05 * wob(x * 3, z * 3));
        else if (spec.block && quarter(x, z) < open - 0.06 && free(x, z, 0)) c.copy(grass);
        else c.copy(city);
      });
      var pos = [], k, M = 90, bottom = -0.9; // 흙 단면
      sides(function (f) {
        for (k = 0; k < M; k++) {
          var p = f(-S + 2 * S * k / M), r = f(-S + 2 * S * (k + 1) / M), hp = height(p[0], p[1]), hr = height(r[0], r[1]), mp = Math.min(-0.42, hp), mr = Math.min(-0.42, hr);
          [[bottom, bottom, mr, mp], [mp, mr, hr, hp]].forEach(function (y) {
            pos.push(p[0], y[0], p[1], r[0], y[1], r[1], r[0], y[2], r[1], p[0], y[0], p[1], r[0], y[2], r[1], p[0], y[3], p[1]);
          });
        }
      });
      var w = new T.BufferGeometry();
      w.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      B.add(w, function (c, x, y) { c.set(y > -0.42 ? '#a68763' : '#8a6d51'); });
    }
    function sides(fn) {
      fn(function (u) { return [u, S]; }); fn(function (u) { return [-u, -S]; });
      fn(function (u) { return [S, -u]; }); fn(function (u) { return [-S, u]; });
    }

    // 수면: 물이 있는 칸만 남긴 격자 + 큐브 벽의 물 단면
    function water() {
      var pos = [], A = [], N = 100, st = 2 * S / N, i, j, k, D = [];
      for (i = 0; i <= N; i++) { D[i] = []; for (j = 0; j <= N; j++) D[i][j] = shore(-S + i * st, -S + j * st); }
      function pt(i, j) { pos.push(-S + i * st, WATER, -S + j * st); A.push(D[i][j]); }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        if (Math.min(D[i][j], D[i + 1][j], D[i][j + 1], D[i + 1][j + 1]) > 0.25) continue;
        pt(i, j); pt(i, j + 1); pt(i + 1, j + 1); pt(i, j); pt(i + 1, j + 1); pt(i + 1, j);
      }
      if (!pos.length) return null;
      sides(function (f) {
        for (k = 0; k < 120; k++) {
          var p = f(-S + 2 * S * k / 120), q = f(-S + 2 * S * (k + 1) / 120), b0 = Math.min(WATER, height(p[0], p[1])), b1 = Math.min(WATER, height(q[0], q[1])), e = 1.001;
          if (b0 === WATER && b1 === WATER) continue;
          pos.push(p[0] * e, WATER, p[1] * e, p[0] * e, b0, p[1] * e, q[0] * e, b1, q[1] * e, p[0] * e, WATER, p[1] * e, q[0] * e, b1, q[1] * e, q[0] * e, WATER, q[1] * e);
          A.push(-1, -1, -1, -1, -1, -1);
        }
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('aShore', new T.Float32BufferAttribute(A, 1));
      return new T.Mesh(g, Effects.waterMaterial(spec.flow || [1, 0], spec.freeze === undefined ? 1 : spec.freeze, spec.water));
    }

    function town(B, rand, month) {
      var spots = [], gx, gz, step = spec.step || 0.86;
      if (!spec.block) return spots;
      for (gx = -5.6; gx < 5.8; gx += step) for (gz = spec.townTop || -5.4; gz < 5.8; gz += step) {
        var x = gx + (rand() - 0.5) * 0.1, z = gz + (rand() - 0.5) * 0.1, r = rand(), r2 = rand(), seed = 0.05 + 0.4 * rand();
        if (shore(x, z) < margin || !free(x, z, 0.33) || Math.abs(height(x, z)) > 0.12) continue;
        if (quarter(x, z) < open) { if (r < 0.42) spots.push([x, z]); continue; }
        var tree = false;
        move(B, [x, z], [x, z], spec.size || [1.5, 1.2, 1.5], function () { tree = spec.block(B, x, z, r, r2, seed, rand, month); });
        if (tree) spots.push([x, z]);
      }
      return spots;
    }

    function trees(flora, rand, spots) {
      var B = new K.Builder(), f = spec.forest || {}, n = 0, i, x, z, h, put = [];
      for (i = 0; i < 5000 && n < (f.n || 0); i++) {
        x = (rand() - 0.5) * 11.7; z = (rand() - 0.5) * 11.7; h = height(x, z);
        if (h < (f.min || 0.14) || h > (f.max || 1.75) || shore(x, z) < 0.3 || (f.skip && f.skip(x, z))) continue;
        K.tree(B, x, h - 0.03, z, 0.24 + rand() * 0.16, rand() < (f.pine === undefined ? 0.4 : f.pine) ? 'pine' : 'leaf', flora, rand); n++;
      }
      for (i = 0, n = 0; i < 9000 && n < (spec.bank || 0); i++) { // 물가 가로수
        x = (rand() - 0.5) * 11.6; z = (rand() - 0.5) * 11.6; h = shore(x, z);
        var b = spec.beach || 0.12;
        if (h < b + 0.12 || h > b + 0.3 || !free(x, z, 0) || put.some(function (p) { return hyp(p[0] - x, p[1] - z) < 0.24; })) continue;
        put.push([x, z]); n++;
        K.tree(B, x, height(x, z) - 0.02, z, 0.27 + rand() * 0.14, spec.bankTree || 'leaf', flora, rand);
      }
      spots.forEach(function (p) {
        for (i = 0; i < 3; i++) K.tree(B, p[0] + (rand() - 0.5) * 0.5, height(p[0], p[1]), p[1] + (rand() - 0.5) * 0.5, 0.32 + rand() * 0.15, spec.spotTree || (rand() < 0.25 ? 'pine' : 'leaf'), flora, rand);
      });
      if (spec.plant) spec.plant(function (x, z, s, kind) { K.tree(B, x, height(x, z) - 0.02, z, s, kind || 'leaf', flora, rand); }, rand, height);
      return B;
    }

    spec.build = function (month) {
      var flora = (spec.flora || function (m) { return K.MONTHS[m]; })(month), rand = K.rng(20261), group = new T.Group();
      var solid = K.hook(new T.MeshLambertMaterial({ vertexColors: true }), false), leafy = K.hook(new T.MeshLambertMaterial({ vertexColors: true }), true);
      var land = new K.Builder(), B = new K.Builder(), w;
      terrain(land, flora, month); group.add(land.mesh(solid));
      spec.landmarks(B, height, month, flora);
      var spots = town(B, rand, month);
      group.add(B.mesh(solid));
      var leaves = trees(flora, rand, spots);
      if (leaves.p.length) group.add(leaves.mesh(leafy));
      if ((w = water())) group.add(w);
      if (spec.gulls) group.add(Effects.gulls(spec.gulls));
      return { group: group, flora: flora };
    };
    window.Cities = window.Cities || {};
    window.Cities[spec.id] = spec;
  }

  window.Scene = { define: define, move: move, rock: rock, S: S, hyp: hyp, wob: wob, peaks: peaks, islet: islet, beam: beam, dome: dome, ball: ball, pyramid: pyramid, taper: taper, gable: gable,
    block: block, lighthouse: lighthouse, deck: deck, suspension: suspension, ferris: ferris, lattice: lattice, stadium: stadium, midrise: midrise, bump: bump, FLORA: FLORA };
})();
