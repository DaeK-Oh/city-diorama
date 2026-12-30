/* 2026 Christmas: 유리 큐브에 눈과 전구를 두르고, 도시에 트리를 세우고, 하늘에 산타 썰매를 띄운다.
   큐브 안의 비와 눈은 실제 날씨를 그대로 보여 주므로 테마가 눈을 내리게 하지 않는다 */
(function () {
  'use strict';
  // 트리 자리 [x, z, 땅 높이, 빈 땅의 반지름]. 건물, 길, 물과 겹치지 않는 곳을 계산한 값. 없는 도시에는 트리를 세우지 않는다
  var SPOT = {
    seoul: [4.75, -0.15, 0, 0.62], busan: [1.05, -1.25, 0, 0.62], daegu: [-1.75, 4.85, 0, 0.62], daejeon: [-2.05, 3.85, 0, 0.62], gwangju: [-1.65, 4.35, 0, 0.62], jeonju: [-0.85, 2.35, 0, 0.62],
    bucheon: [-4.85, 2.85, 0, 0.62], ansan: [4.85, 1.85, 0, 0.62], dangjin: [-2.95, -0.05, 0, 0.62], chuncheon: [4.05, 4.85, 0, 0.62], sokcho: [-4.25, 2.95, 0, 0.62], yangyang: [-3.55, 0.85, 0, 0.62],
    taebaek: [-1.15, 4.55, 0, 0.62], goseong: [-4.85, 0.75, 0, 0.62], namhae: [1.75, 2.45, -0.03, 0.5], jeju: [2.55, 2.75, 0.01, 0.62], ulleung: [-3.35, 1.25, 0.64, 0.3], dokdo: [-3.55, -2.45, 0.95, 0.3],
    tokyo: [-4.75, 1.85, 0, 0.62], osaka: [-2.45, 4.55, 0, 0.62], newyork: [1.55, -2.25, 0, 0.62], losangeles: [4.75, -1.45, 0, 0.62], sanfrancisco: [-0.55, 4.85, 0, 0.62],
    london: [-2.05, 3.95, 0, 0.62], paris: [-4.85, -0.45, 0, 0.62], nice: [4.65, 2.85, -0.01, 0.62], prague: [-4.45, 3.05, 0, 0.62], budapest: [3.75, 4.85, 0, 0.62],
    grindelwald: [-0.65, 4.95, 0, 0.62], melbourne: [-0.15, 4.85, 0, 0.62], nadi: [-4.65, -2.05, 0, 0.62]
  };
  var SKY = { tokyo: 6.15 }; // 썰매가 나는 높이. 기본은 5.5, 하늘길에 더 높은 건물이 있는 도시만 적는다
  var RED = '#b3262f', GOLD = '#e8b84a', LIGHTS = ['#ff4a3d', '#ffc84a', '#4fd07a', '#5aa8ff', '#fff0c8'];

  function decor() {
    var T = THREE, U = Kit.U, E = 6.05, TOP = 8.1, LEDGE = -0.87, group = new T.Group(), rand = Kit.rng(2512);

    /* 반짝이는 전구: 작은 공 하나하나와 그 둘레의 빛무리를 각각 한 번에 그린다 */
    function lights(list) { // [x, y, z, 색, 반지름]
      var ball = new T.IcosahedronBufferGeometry(1, 0).toNonIndexed().attributes.position, P = [], C = [], F = [], N = [], GP = [], GC = [], GF = [], c = new T.Color(), g = new T.Group();
      list.forEach(function (b) {
        var ph = rand(), i; c.set(b[3]);
        for (i = 0; i < ball.count; i++) {
          P.push(b[0] + ball.getX(i) * b[4], b[1] + ball.getY(i) * b[4], b[2] + ball.getZ(i) * b[4]); N.push(ball.getX(i), ball.getY(i), ball.getZ(i)); C.push(c.r, c.g, c.b); F.push(ph);
        }
        GP.push(b[0], b[1], b[2]); GC.push(c.r, c.g, c.b); GF.push(ph, b[4]);
      });
      function geo(a) { var o = new T.BufferGeometry(), k; for (k in a) o.setAttribute(k, new T.Float32BufferAttribute(a[k][0], a[k][1])); return o; }
      var TW = 'float tw = .5 + .5*sin(uTime*1.6 + aF.x*6.283);';
      g.add(new T.Mesh(geo({ position: [P, 3], normal: [N, 3], aCol: [C, 3], aF: [F, 1] }), new T.ShaderMaterial({ uniforms: { uTime: U.uTime },
        vertexShader: 'attribute vec3 aCol; attribute float aF; uniform float uTime; varying vec3 vC; void main(){ ' + TW.replace('aF.x', 'aF') + ' vC = aCol*(.62 + .38*tw) + vec3(.3)*max(0., normal.y)*tw; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
        fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.); }' })));
      g.glow = new T.Points(geo({ position: [GP, 3], aCol: [GC, 3], aF: [GF, 2] }), new T.ShaderMaterial({ uniforms: { uTime: U.uTime, uNight: U.uNight, uPx: { value: 1000 } },
        vertexShader: 'attribute vec3 aCol; attribute vec2 aF; uniform float uTime, uPx, uNight; varying vec3 vC; void main(){ ' + TW + ' vC = aCol*(.25 + .75*tw)*mix(.3, .75, uNight);' +
          ' vec4 mv = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*mv; gl_PointSize = uPx*aF.y*7./-mv.z; }',
        fragmentShader: 'varying vec3 vC; void main(){ float d = 1. - min(1., 2.*length(gl_PointCoord - .5)); gl_FragColor = vec4(vC*d*d, 1.); }',
        transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      g.glow.renderOrder = 10; g.glow.frustumCulled = false; g.add(g.glow);
      return g;
    }

    /* 큐브 윗변과 받침대에 쌓인 눈 */
    var B = new Kit.Builder();
    function ridge(side, r, y, half, h, drip) {
      var N = 44, pos = [], rows = [], i, k;
      for (i = 0; i <= N; i++) {
        var u = -r - half + (2 * r + 2 * half) * i / N, n = 0.55 + 0.45 * Math.sin(i * 0.9 + side * 2) * Math.sin(i * 0.37 + side), hh = h * (0.55 + 0.6 * n), d = drip * Math.pow(Math.abs(Math.sin(i * 0.8 + side * 1.7)), 3);
        rows.push([[u, y - d, half], [u, y + hh * 0.65, half * 0.85], [u, y + hh, 0], [u, y + hh * 0.65, -half * 0.85], [u, y - d * 0.6, -half]]);
      }
      for (i = 0; i < N; i++) for (k = 0; k < 4; k++) {
        var a = rows[i][k], b = rows[i + 1][k], c = rows[i + 1][k + 1], e = rows[i][k + 1];
        [a, b, c, a, c, e].forEach(function (p) { pos.push(p[0], p[1], p[2] + r); });
      }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      B.add(g, '#f7fbff', { ry: side * Math.PI / 2 });
    }
    for (var s = 0; s < 4; s++) { ridge(s, E, TOP - 0.02, 0.17, 0.2, 0.2); ridge(s, 6.24, LEDGE - 0.01, 0.12, 0.1, 0); }
    var snow = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#2a2c30' }), DAY = new T.Color('#ffffff'), NIGHT = new T.Color('#dcd6c8'); // 밤의 푸른 조명을 조금 누른다
    group.add(new T.Mesh(B.geometry(), snow));

    /* 윗변에 늘어뜨린 전구 줄 */
    var bulbs = [], wire = [], R = E + 0.2, SWAG = 3;
    for (s = 0; s < 4; s++) (function (a) {
      function at(t) { var u = (t - 0.5) * 2 * R, w = (t * SWAG) % 1, x = u * Math.cos(a) + R * Math.sin(a), z = -u * Math.sin(a) + R * Math.cos(a); return [x, TOP - 0.28 - 1.9 * w * (1 - w), z]; }
      var i, n = SWAG * 12, p, q;
      for (i = 0; i < n; i++) { p = at(i / n); q = at((i + 0.999) / n); wire.push(p[0], p[1], p[2], q[0], q[1], q[2]); }
      for (i = 0; i < SWAG * 6; i++) { p = at((i + 0.5) / (SWAG * 6)); bulbs.push([p[0], p[1] - 0.09, p[2], LIGHTS[(i + s) % 5], 0.095]); }
    })(s * Math.PI / 2);
    var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wire, 3));
    group.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: '#2b4a3a' })));
    var string = lights(bulbs); group.add(string);

    /* 트리와 선물. 원점에 세우고 도시마다 옮긴다 */
    var tree = new T.Group(), orn = [], i, k;
    B = new Kit.Builder();
    B.cyl(0, -0.05, 0, 0.07, 0.09, 0.3, 6, '#6b4a34');
    [[0.2, 0.56, 0.62], [0.55, 0.46, 0.56], [0.9, 0.34, 0.5], [1.2, 0.22, 0.42]].forEach(function (c, n) {
      B.cyl(0, c[0], 0, 0.02, c[1], c[2], 9, n % 2 ? '#2f7a4c' : '#286b42', { ry: n * 0.35 });
      B.cyl(0, c[0] + 0.015, 0, c[1] * 0.93, c[1] * 1.02, 0.035, 9, '#eaf4f5', { ry: n * 0.35 }); // 가지 끝의 눈
      for (k = 0; k < 7 - n; k++) { var an = k / (7 - n) * 6.283 + n * 0.8, q = c[1] * 0.8; orn.push([Math.cos(an) * q, c[0] + c[2] * 0.24, Math.sin(an) * q, LIGHTS[(k + n) % 5], 0.045]); }
    });
    [[0.42, 0.36, 0.2, RED, GOLD], [-0.4, 0.4, 0.17, '#2f6f9e', '#f4f0e4'], [0.08, 0.55, 0.15, '#f4ead2', RED]].forEach(function (g) {
      B.box(g[0], 0, g[1], g[2], g[2] * 0.85, g[2], g[3]); B.box(g[0], 0, g[1], g[2] * 0.22, g[2] * 0.88, g[2] * 1.03, g[4]); B.box(g[0], 0, g[1], g[2] * 1.03, g[2] * 0.88, g[2] * 0.22, g[4]);
    });
    for (i = 0; i < 5; i++) B.box(0, 1.6, 0, 0.055, 0.17, 0.05, '#ffd65a', { rz: i * Math.PI * 0.4, glow: true, order: 'XYZ' }); // 별
    var tm = B.mesh(Kit.hook(new T.MeshLambertMaterial({ vertexColors: true }), false)); tree.add(tm);
    orn.push([0, 1.6, 0, '#ffe28a', 0.075]);
    var tl = lights(orn); tree.add(tl); group.add(tree);

    /* 산타 썰매: 앞에서부터 루돌프, 순록 두 줄, 썰매. 큐브 안쪽 하늘을 돈다 */
    var furry = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#2c241e' });
    function deer(x, nose) {
      var c = '#9a6a42', d = '#6d4a30';
      B.box(x, 0.16, 0, 0.13, 0.14, 0.34, c); B.box(x, 0.25, 0.16, 0.08, 0.17, 0.09, c, { rx: 0.35 }); B.box(x, 0.38, 0.27, 0.085, 0.09, 0.17, c); B.box(x, 0.24, -0.19, 0.05, 0.06, 0.05, '#f2e8d8');
      B.box(x, 0.395, 0.36, 0.045, 0.045, 0.045, nose);
      [-1, 1].forEach(function (s) {
        B.box(x + s * 0.045, 0, 0.17, 0.03, 0.18, 0.03, d, { rx: -0.6 }); B.box(x + s * 0.045, 0, -0.17, 0.03, 0.18, 0.03, d, { rx: 0.6 });
        B.box(x + s * 0.05, 0.46, 0.22, 0.02, 0.17, 0.02, '#e2cda4', { rz: -s * 0.5 }); B.box(x + s * 0.09, 0.54, 0.22, 0.02, 0.1, 0.02, '#e2cda4', { rz: s * 0.4 });
      });
      B.box(x, 0.2, 0.08, 0.14, 0.11, 0.035, RED);
    }
    function part(make) { B = new Kit.Builder(); make(); return B.geometry(); }
    var lead = part(function () { deer(0, '#ff3b30'); }), pair = part(function () { deer(-0.14, '#33241c'); deer(0.14, '#33241c'); });
    var sleigh = part(function () {
      B.box(0, 0.12, 0, 0.36, 0.2, 0.6, RED); B.box(0, 0.3, -0.27, 0.36, 0.22, 0.08, RED, { rx: -0.25 }); B.box(0, 0.24, 0.3, 0.36, 0.14, 0.06, RED, { rx: 0.4 });
      B.box(0, 0.31, 0.02, 0.38, 0.025, 0.58, GOLD); B.box(0, 0.51, -0.31, 0.38, 0.03, 0.09, GOLD);
      [-1, 1].forEach(function (s) { B.box(s * 0.16, 0.02, 0.02, 0.03, 0.03, 0.74, GOLD); B.box(s * 0.16, 0.03, 0.4, 0.03, 0.14, 0.03, GOLD, { rx: 0.3 }); B.box(s * 0.16, 0.03, 0.18, 0.025, 0.1, 0.025, GOLD); B.box(s * 0.16, 0.03, -0.18, 0.025, 0.1, 0.025, GOLD); });
      B.box(0, 0.3, 0.08, 0.2, 0.22, 0.17, RED); B.box(0, 0.3, 0.17, 0.16, 0.14, 0.03, '#ffffff'); B.box(0, 0.51, 0.09, 0.12, 0.11, 0.12, '#f0c4a0'); B.box(0, 0.48, 0.145, 0.13, 0.08, 0.04, '#ffffff');
      B.box(0, 0.6, 0.08, 0.15, 0.035, 0.15, '#ffffff'); B.add(new T.ConeBufferGeometry(0.07, 0.17, 6), RED, { y: 0.71, z: 0.06, rx: -0.35 }); B.box(0, 0.77, 0.02, 0.045, 0.045, 0.045, '#ffffff');
      B.add(new T.IcosahedronBufferGeometry(0.17, 1), '#8a6238', { y: 0.42, z: -0.14 }); B.box(0.06, 0.52, -0.14, 0.1, 0.1, 0.1, '#3f9a63');
    });
    var train = [[lead, 0.56], [pair, 0.4], [pair, 0.24], [sleigh, 0]].map(function (t) { var m = new T.Mesh(t[0], furry); m.scale.set(1.35, 1.35, 1.35); m.userData.ahead = t[1]; group.add(m); return m; });

    var sky = 5.5;
    return {
      group: group,
      city: function (id) {
        sky = SKY[id] || 5.5;
        var p = SPOT[id]; tree.visible = !!p;
        if (p) { tree.position.set(p[0], p[2], p[1]); tree.scale.set(p[3] / 0.62, p[3] / 0.62, p[3] / 0.62); }
      },
      update: function (time, dt, env) {
        snow.color.copy(NIGHT).lerp(DAY, env.day);
        string.glow.material.uniforms.uPx.value = tl.glow.material.uniforms.uPx.value = env.px;
        train.forEach(function (m) {
          var a = time * 0.16 + m.userData.ahead, vx = -Math.sin(a) * 4.3, vz = Math.cos(a) * 3.9, run = Math.sin(time * 4 + m.userData.ahead * 9);
          m.position.set(Math.cos(a) * 4.3, sky + Math.sin(a * 2) * 0.3 + run * 0.03, Math.sin(a) * 3.9);
          m.rotation.set(-Math.cos(a * 2) * 0.12 + run * 0.05, Math.atan2(vx, vz), 0, 'YXZ');
        });
      }
    };
  }

  Themes.define({
    id: 'christmas-2026', extends: 'default-v1.1', name: '2026 Christmas', nameEn: '2026 Christmas',
    dark: true, base: '#8e1f27', decor: decor,
    page: {
      clear: ['#24523f', '#15342a'], partly: ['#28533f', '#17352b'], overcast: ['#33504a', '#1d3431'], fog: ['#3a4f47', '#28393a'],
      drizzle: ['#28504f', '#17343a'], rain: ['#234a4d', '#142f38'], thunder: ['#34405a', '#20293f'], snow: ['#33565b', '#1f3f48']
    },
    dawn: '#6a2c34', dusk: '#5e2230'
  });
})();
