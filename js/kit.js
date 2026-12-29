/* 디오라마 공용 도구: 정적 지오메트리 병합기, 재질, 나무, 기와지붕.
   도시 전체를 몇 개의 draw call로 합쳐 구형 GPU(A7)에서도 가볍게 그린다. */
(function () {
  'use strict';
  var T = THREE;

  // 모든 재질이 공유하는 uniform
  var U = {
    uTime: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 },
    uWind: { value: new T.Vector2(0.1, 0) }, uRain: { value: 0 }, uIce: { value: 0 },
    uSky: { value: new T.Color() }, uSkyTop: { value: new T.Color() }, uLight: { value: 1 }
  };

  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(a, b, v) { v = clamp01((v - a) / (b - a)); return v * v * (3 - 2 * v); }

  /* ---- 병합기 ---- */
  function Builder() { this.p = []; this.n = []; this.c = []; this.w = []; this.xf = null; }
  var m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
  var a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), nn = new T.Vector3(), col = new T.Color();

  // Scene.move와 Scene.put이 정한 확대, 회전, 이동. up은 바깥쪽 변환
  function place(v, f) {
    var x = (v.x - f.from[0]) * f.s[0], z = (v.z - f.from[1]) * f.s[2], r = f.r;
    v.set(f.to[0] + (r ? x * r[0] + z * r[1] : x), f.y[1] + (v.y - f.y[0]) * f.s[1], f.to[1] + (r ? z * r[0] - x * r[1] : z));
    if (f.up) place(v, f.up);
  }

  /* o: x y z ry rx rz sx sy sz / win:{s,nx,ny,nz} 창문 / glow 야간 발광 / sway 흔들림 */
  Builder.prototype.add = function (geo, color, o) {
    o = o || {};
    var g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, uv = g.attributes.uv, i, k;
    e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ');
    q.setFromEuler(e);
    m4.compose(v3.set(o.x || 0, o.y || 0, o.z || 0), q, s3.set(o.sx || 1, o.sy || 1, o.sz || 1));
    var isFn = typeof color === 'function';
    if (!isFn) col.set(color);
    for (i = 0; i < P.count; i += 3) {
      a.fromBufferAttribute(P, i).applyMatrix4(m4);
      b.fromBufferAttribute(P, i + 1).applyMatrix4(m4);
      c.fromBufferAttribute(P, i + 2).applyMatrix4(m4);
      if (this.xf) { place(a, this.xf); place(b, this.xf); place(c, this.xf); }
      nn.copy(c).sub(b).cross(v3.copy(a).sub(b));
      if (nn.lengthSq() < 1e-14) continue;
      nn.normalize();
      var face = Math.floor(i / 6), tri = [a, b, c];
      if (isFn) color(col, (a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3, nn);
      for (k = 0; k < 3; k++) {
        this.p.push(tri[k].x, tri[k].y, tri[k].z);
        this.n.push(nn.x, nn.y, nn.z);
        this.c.push(col.r, col.g, col.b);
        if (o.win && Math.abs(nn.y) < 0.6) {
          var nu = o.win.nz && face < 2 ? o.win.nz : o.win.nx;
          this.w.push(uv.getX(i + k) * nu, uv.getY(i + k) * o.win.ny, o.win.s);
        } else if (o.sway !== undefined) this.w.push(clamp01(tri[k].y - o.sway), 0, 0);
        else this.w.push(0, 0, o.glow ? 3 : 0);
      }
    }
    return this;
  };
  var unitBox = new T.BoxBufferGeometry(1, 1, 1);
  unitBox.translate(0, 0.5, 0);
  // y는 바닥 기준
  Builder.prototype.box = function (x, y, z, w, h, d, color, o) {
    o = o || {}; o.x = x; o.y = y; o.z = z; o.sx = w; o.sy = h; o.sz = d;
    return this.add(unitBox, color, o);
  };
  Builder.prototype.cyl = function (x, y, z, rt, rb, h, seg, color, o) {
    o = o || {}; o.x = x; o.y = y + h / 2; o.z = z;
    return this.add(new T.CylinderBufferGeometry(rt, rb, h, seg), color, o);
  };
  Builder.prototype.geometry = function () {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aWin', new T.Float32BufferAttribute(this.w, 3));
    return g;
  };
  Builder.prototype.mesh = function (material) {
    var m = new T.Mesh(this.geometry(), material);
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  /* ---- 재질: 눈 쌓임, 젖음, 창문 불빛 ---- */
  function hook(material, sway) {
    material.onBeforeCompile = function (s) {
      s.uniforms.uNight = U.uNight; s.uniforms.uSnow = U.uSnow; s.uniforms.uWet = U.uWet;
      s.uniforms.uTime = U.uTime; s.uniforms.uWind = U.uWind;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aWin; varying vec3 vWin; varying float vUp; uniform float uTime; uniform vec2 uWind;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normal.y; vWin = aWin;' + (sway ?
          // 돌풍이 바람 방향으로 물결처럼 지나가고, 바람이 셀수록 잎이 잘게 떤다
          'float ws = length(uWind); float gust = .5 + .5*sin(dot(position.xz, uWind)/max(ws, .001)*.8 - uTime*1.5);' +
          'float sw = sin(uTime*1.1 + position.x*1.7 + position.z*1.3) + .4*sin(uTime*2.3 + position.x*4.);' +
          'transformed.xz += uWind * aWin.x * (.35 + .3*sw + ws*(2.2*gust*gust + .5*sin(uTime*7. + position.x*5. + position.z*3.))); vWin = vec3(0.);' : ''));
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWin; varying float vUp; uniform float uNight; uniform float uSnow; uniform float uWet;' +
          'float h21(vec2 p){ p = fract(p*vec2(.1031,.1130)); p += dot(p, p.yx + 33.33); return fract((p.x+p.y)*p.x*7.3); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\n' +
          'vec3 lit = vec3(0.);' +
          'if (vWin.z > 2.5) { lit = diffuseColor.rgb * uNight; }' +
          'else if (vWin.z > .5) {' +
          '  vec2 f = fract(vWin.xy); float glass = step(1.5, vWin.z); float m = mix(.2, .07, glass);' +
          '  float w = step(m, f.x)*step(f.x, 1.-m)*step(mix(.28,.1,glass), f.y)*step(f.y, .86);' +
          '  float r = h21(floor(vWin.xy) + floor(fract(vWin.z)*64.+.5)*7.);' +
          '  diffuseColor.rgb *= 1. - w*mix(.38, .2, glass)*(.75+.5*r);' +
          '  lit = w * step(r, .4) * uNight * mix(vec3(1.,.74,.38), vec3(.95,.88,.7), fract(r*9.)) * (.45 + .5*fract(r*23.));' +
          '}' +
          'diffuseColor.rgb *= 1. - .24*uWet;' +
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.94,.96,1.), smoothstep(.3,.75,vUp)*uSnow);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += lit;');
    };
    return material;
  }

  /* ---- 월별 식생 ---- */
  // leaf: 활엽수 색, pine: 침엽수, grass/hill: 지면, full: 잎이 남은 비율
  var WINTER = { leaf: ['#9a7b5c'], pine: ['#3f6350', '#4a6e58'], grass: '#b3a67e', hill: '#8f8566', full: 0, fall: null };
  var MONTHS = {
    1: WINTER, 2: WINTER, 12: WINTER,
    3: { leaf: ['#b5c978', '#c9cf8b', '#f0c9d2'], pine: ['#4a7355'], grass: '#b0b777', hill: '#959b69', full: 0.6, fall: null },
    4: { leaf: ['#f7c5d3', '#fadbe3', '#f2aabf', '#a9cd72'], pine: ['#4f8058'], grass: '#9dc26c', hill: '#83ab62', full: 1, fall: '#f9c9d6' },
    5: { leaf: ['#86bf5b', '#9bcc68', '#74b155'], pine: ['#4a7d53'], grass: '#8fc067', hill: '#72a658', full: 1, fall: null },
    6: { leaf: ['#5da24a', '#6fb255', '#4f9445'], pine: ['#3e7048'], grass: '#7db35a', hill: '#5b944b', full: 1, fall: null },
    9: { leaf: ['#7dab4d', '#a5b450', '#6c9c48'], pine: ['#42704a'], grass: '#9bb25c', hill: '#7b9a50', full: 1, fall: null },
    10: { leaf: ['#e0a63a', '#d97a35', '#a9ae4c', '#c9512f'], pine: ['#466f4b'], grass: '#b3ab5e', hill: '#a98a4a', full: 1, fall: '#e2a03a' },
    11: { leaf: ['#d9622f', '#e6a52f', '#bf3f2b', '#eebf3f'], pine: ['#456a4a'], grass: '#bba45f', hill: '#ad7d45', full: 0.85, fall: '#dd8a34' }
  };
  MONTHS[7] = MONTHS[8] = MONTHS[6];

  /* ---- 나무 ---- */
  var blob = new T.IcosahedronBufferGeometry(1, 0), cone = new T.ConeBufferGeometry(1, 1, 6), twig = new T.CylinderBufferGeometry(0.3, 1, 1, 4);
  cone.translate(0, 0.5, 0); twig.translate(0, 0.5, 0);
  function tree(B, x, y, z, s, kind, flora, rand) {
    var i, r = rand();
    if (kind === 'palm') {
      B.add(twig, '#94795a', { x: x, y: y, z: z, sx: s * 0.09, sy: s * 1.35, sz: s * 0.09, rz: (r - 0.5) * 0.12, sway: y });
      for (i = 0; i < 7; i++) B.add(blob, i % 2 ? '#6f9b4c' : '#5f8c45', { x: x + Math.cos(i * 0.9 + r) * s * 0.27, y: y + s * 1.3, z: z + Math.sin(i * 0.9 + r) * s * 0.27,
        sx: s * 0.33, sy: s * 0.045, sz: s * 0.085, ry: -(i * 0.9 + r), rz: -0.45, order: 'YXZ', sway: y });
      return;
    }
    if (kind === 'pine') {
      var pc = flora.pine[Math.floor(r * flora.pine.length)];
      B.add(twig, '#6b4f3a', { x: x, y: y, z: z, sx: s * 0.09, sy: s * 0.4, sz: s * 0.09, sway: y });
      B.add(cone, pc, { x: x, y: y + s * 0.25, z: z, sx: s * 0.42, sy: s * 0.7, sz: s * 0.42, ry: r * 6, sway: y });
      B.add(cone, pc, { x: x, y: y + s * 0.62, z: z, sx: s * 0.3, sy: s * 0.62, sz: s * 0.3, ry: r * 9, sway: y });
      return;
    }
    B.add(twig, '#765a45', { x: x, y: y, z: z, sx: s * 0.08, sy: s * 0.6, sz: s * 0.08, sway: y });
    if (rand() >= flora.full) { // 앙상한 가지
      for (i = 0; i < 5; i++) {
        B.add(twig, '#846852', { x: x, y: y + s * (0.32 + i * 0.07), z: z, ry: i * 2.4 + r * 6, rz: 0.55 + 0.1 * (i % 2),
          sx: s * 0.04, sy: s * 0.55, sz: s * 0.04, sway: y });
      }
      return;
    }
    var lc = flora.leaf[Math.floor(r * flora.leaf.length)];
    B.add(blob, lc, { x: x, y: y + s * 0.78, z: z, sx: s * 0.4, sy: s * 0.4, sz: s * 0.4, ry: r * 6, sway: y });
    B.add(blob, lc, { x: x + s * 0.2, y: y + s * 0.62, z: z + s * 0.12, sx: s * 0.27, sy: s * 0.25, sz: s * 0.27, ry: r * 9, sway: y });
  }

  /* ---- 한옥 팔작지붕: 처마 모서리가 들린 곡선 ---- */
  function roof(B, x, y, z, w, d, h, color, ry) {
    var pos = [], rings = [], lv = [[1, 0, 0.16], [0.74, 0.32, 0.05], [0.56, 0.62, 0], [0.5, 1, 0]], i, k;
    for (i = 0; i < lv.length; i++) {
      var W = w / 2 * lv[i][0], D = d / 2 * (i === 3 ? 0.06 : i === 2 ? 0.42 : lv[i][0]), Y = h * lv[i][1], L = h * lv[i][2] * 1.6;
      rings.push([[-W, Y + L, D], [0, Y, D], [W, Y + L, D], [W, Y, 0], [W, Y + L, -D], [0, Y, -D], [-W, Y + L, -D], [-W, Y, 0]]);
    }
    function t(p, r, s) { pos.push(p[0], p[1], p[2], r[0], r[1], r[2], s[0], s[1], s[2]); }
    for (i = 0; i < 3; i++) for (k = 0; k < 8; k++) {
      var A = rings[i][k], A2 = rings[i][(k + 1) % 8], C = rings[i + 1][k], C2 = rings[i + 1][(k + 1) % 8];
      t(A, A2, C2); t(A, C2, C);
    }
    for (k = 1; k < 7; k++) { t(rings[3][0], rings[3][k], rings[3][k + 1]); t(rings[0][0], rings[0][k + 1], rings[0][k]); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    B.add(g, color, { x: x, y: y, z: z, ry: ry });
    B.box(x, y + h * 0.95, z, w * 0.52, h * 0.13, d * 0.07, '#d9d6cc', { ry: ry }); // 용마루
  }

  window.Kit = { U: U, rng: rng, clamp01: clamp01, smooth: smooth, Builder: Builder, hook: hook, MONTHS: MONTHS, tree: tree, roof: roof };
})();
