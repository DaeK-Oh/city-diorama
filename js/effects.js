/* 하늘 배경판, 해와 달, 구름, 비, 눈, 바람, 안개, 번개, 강물.
   입자 위치는 전부 버텍스 셰이더가 계산하므로 CPU 부담이 거의 없다. */
(function () {
  'use strict';
  var T = THREE, U = Kit.U, S = 6, TOP = 8, FLOOR = -0.9, rand = Kit.rng(77);
  var PASS = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  var NOISE = 'float h2(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }' +
    'float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x), mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x), f.y); }';

  function shader(vert, frag, uniforms, extra) {
    var o = { uniforms: uniforms, vertexShader: vert, fragmentShader: frag }, k;
    for (k in extra) o[k] = extra[k];
    return new T.ShaderMaterial(o);
  }

  /* 강물: 물결, 빗방울 파문, 살얼음, 야간 불빛 반사 */
  // flow: 흐르는 방향 [x, z], freeze: 결빙 정도(바다는 0)
  function waterMaterial(flow, freeze, tint) {
    var u = {}, k;
    for (k in U) u[k] = U[k];
    u.uFlow = { value: new T.Vector2(flow[0], flow[1]) }; u.uFreeze = { value: freeze };
    u.uShal = { value: new T.Color(tint || '#5c9ea3') }; u.uTint = { value: tint ? 0.5 : 0 };
    return shader('attribute float aShore; varying float vD; ' + PASS.replace('vP = position;', 'vP = position; vD = aShore;'),
      'varying vec3 vP; varying float vD; uniform vec2 uFlow; uniform float uFreeze; uniform vec3 uShal; uniform float uTint; uniform float uTime,uNight,uRain,uIce,uSnow,uLight,uWet; uniform vec2 uWind; uniform vec3 uSky,uSkyTop;' + NOISE +
      'void main(){ vec2 p = vec2(dot(vP.xz, uFlow), dot(vP.xz, vec2(-uFlow.y, uFlow.x))); float ice0 = uIce*uFreeze; float chop = .5 + 4.*length(uWind);' +
      ' float bank = smoothstep(-.7, .05, vD);' +
      ' float a = ns(vec2(p.x*2.2 - uTime*.16, p.y*6.)), b = ns(vec2(p.x*5. - uTime*.27, p.y*13. + uTime*.06));' +
      ' float wave = a*.6 + b*.4;' +
      ' vec3 deep = mix(mix(vec3(.13,.38,.5), uShal, uTint), vec3(.05,.1,.2), uNight), shal = mix(uShal, vec3(.09,.17,.28), uNight);' +
      ' vec3 c = mix(deep, shal, bank*.75) * mix(.72, 1., uLight);' +
      ' c = mix(c, mix(uSky, uSkyTop, .4), .24 + .3*smoothstep(.35,.8,wave));' +
      ' c += smoothstep(.7, .8, wave) * chop * .3 * (.25 + .75*uLight) * (1.-.7*uNight);' +
      ' c = mix(c, vec3(dot(c, vec3(.3,.5,.2)))*vec3(.84,.92,.93), uWet*.6*(1.-uNight));' +
      ' float col = ns(vec2(p.x*4.5, 3.)); c += uNight * smoothstep(.5,.95,col) * smoothstep(-1.05,-.2,vD) * (.35+.65*b) * vec3(1.,.66,.3) * .75;' +
      ' if (uRain > .01) { vec2 g = p*4.; vec2 id = floor(g); float t = fract(uTime*.45 + h2(id)); float d = length(fract(g) - .5 - .2*(vec2(h2(id+3.),h2(id+7.))-.5));' +
      '   c += uRain * .3 * (1.-t) * (1. - smoothstep(0., .05, abs(d - t*.4))); }' +
      ' if (ice0 > .01) { float n = ns(p*2.6)*.6 + ns(p*7.)*.4; float edge = .98 - ice0*.98 - bank*.32*smoothstep(0., .2, ice0); float ice = smoothstep(edge, edge+.05, n);' +
      '   float crack = 1. - smoothstep(0., .035, abs(ns(p*3.7+9.)-.5)); vec3 ic = mix(vec3(.78,.88,.93), vec3(.95,.97,1.), uSnow) * mix(.3, 1., uLight) - crack*.1;' +
      '   c = mix(c, ic, ice*.9); }' +
      ' if (vP.y < -.135) c = mix(deep, shal, .3) * mix(.6,1.,uLight);' +
      ' gl_FragColor = vec4(c, 1.); }',
      u, { side: T.DoubleSide });
  }

  /* 큐브 안쪽 뒷벽에 그린 하늘 */
  function backdrop() {
    var g = new T.BoxBufferGeometry(2 * S + 0.06, TOP - FLOOR, 2 * S + 0.06);
    g.translate(0, (TOP + FLOOR) / 2, 0);
    var m = shader(PASS,
      'varying vec3 vP; uniform vec3 uSky,uSkyTop; uniform float uNight,uClear,uTime;' + NOISE +
      'void main(){ float y = clamp((vP.y-.2)/7.6, 0., 1.); vec3 c = mix(uSky, uSkyTop, pow(y,.8));' +
      ' vec2 q = vec2(abs(vP.x)>6.01 ? vP.z : vP.x+40., vP.y)*3.2; vec2 id = floor(q); float r = h2(id);' +
      ' float st = step(.86, r) * (1. - smoothstep(.02, .09, length(fract(q) - .3 - .4*vec2(h2(id+5.), h2(id+9.)))));' +
      ' c += st * uNight * uClear * (.65 + .35*sin(uTime*.6 + r*90.)); gl_FragColor = vec4(c,1.); }',
      { uSky: U.uSky, uSkyTop: U.uSkyTop, uNight: U.uNight, uTime: U.uTime, uClear: { value: 1 } }, { side: T.BackSide, depthWrite: false });
    var mesh = new T.Mesh(g, m); mesh.renderOrder = -5; return mesh;
  }

  function radial(stops, size) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), i; c.width = c.height = size;
    var g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    return new T.CanvasTexture(c);
  }

  function orb(r, color, glow, size) {
    var o = new T.Group();
    o.ball = new T.Mesh(new T.SphereBufferGeometry(r, 24, 16), new T.MeshBasicMaterial({ color: color, transparent: true }));
    o.halo = new T.Sprite(new T.SpriteMaterial({ map: radial([[0, glow + ',.85)'], [0.3, glow + ',.35)'], [1, glow + ',0)']], 128), depthWrite: false, transparent: true }));
    o.halo.scale.set(size, size, 1);
    o.add(o.halo, o.ball); return o;
  }

  /* 구름: 바람 방향으로 천천히 흐르고 큐브 벽에 닿으면 작아졌다 반대편에서 다시 생긴다 */
  // 여러 도형을 정점 색과 함께 하나로 모은다. paint(정점 위치) -> 색, bend(위치, 법선)로 모양을 다듬는다
  function Merge() { this.p = []; this.n = []; this.c = []; }
  Merge.prototype.add = function (g, color, bend) {
    g = g.index ? g.toNonIndexed() : g;
    var P = g.attributes.position, N = g.attributes.normal, p = new T.Vector3(), n = new T.Vector3(), c = new T.Color(color), j;
    for (j = 0; j < P.count; j++) {
      p.fromBufferAttribute(P, j); n.fromBufferAttribute(N, j);
      if (bend) bend(p, n, c);
      this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b);
    }
  };
  Merge.prototype.geometry = function () {
    var G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); G.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    return G;
  };

  // 뭉게구름: 큰 덩어리 셋 위에 작은 덩어리를 얹고, 법선을 구름 전체 기준으로 눌러 덩어리 사이 주름을 없앤다
  function puffCloud() {
    var M = new Merge(), big = new T.IcosahedronBufferGeometry(1, 2), small = new T.IcosahedronBufferGeometry(1, 1), side = rand() < 0.5 ? -1 : 1, k;
    var white = new T.Color('#ffffff'), shade = new T.Color('#7389a6'), out = new T.Vector3();
    function lump(g, x, y, z, r) {
      g = g.clone(); g.scale(r, r * 0.88, r); g.translate(x * side, y, z);
      M.add(g, '#ffffff', function (p, n, c) {
        if (p.y < 0.1) p.y = 0.1 + (p.y - 0.1) * 0.15; // 밑은 평평하게
        out.set(p.x * 0.6, p.y + 0.25, p.z).normalize(); n.lerp(out, 0.6).normalize();
        c.copy(shade).lerp(white, Kit.smooth(0, 0.75, p.y));
      });
    }
    lump(big, 0.08, 0.42, 0, 0.56 + rand() * 0.08); lump(big, -0.58, 0.24, 0.08, 0.36 + rand() * 0.08); lump(big, 0.68, 0.26, -0.06, 0.38 + rand() * 0.08);
    lump(small, -0.98, 0.13, 0, 0.2); lump(small, 1.08, 0.13, 0.05, 0.2);
    lump(small, -0.3, 0.6, -0.1, 0.3); lump(small, 0.42, 0.58, 0.12, 0.26);
    for (k = 0; k < 3; k++) lump(small, -0.5 + k * 0.5 + rand() * 0.2, 0.18, (k % 2 ? -1 : 1) * (0.34 + rand() * 0.1), 0.26 + rand() * 0.08);
    return M.geometry();
  }

  // 서운(瑞雲): 전통 그림의 소용돌이 구름. 납작한 판이라 항상 카메라 쪽으로 돌려 세운다
  // 머리 [x, y, 반지름, 감기는 방향], 꼬리 [왼쪽 끝, 오른쪽 끝, y, 두께]
  var SCROLLS = [
    { head: [[-0.42, 0.3, 0.33, 1], [0.16, 0.47, 0.43, 1], [0.68, 0.25, 0.27, -1]], tail: [[-1.05, 1.0, 0.03, 0.2], [-0.5, 1.45, -0.15, 0.15], [-1.4, -0.3, 0.2, 0.13]] },
    { head: [[-0.2, 0.36, 0.38, -1], [0.4, 0.27, 0.29, -1]], tail: [[-0.85, 0.85, 0.02, 0.2], [-1.4, 0.25, -0.15, 0.14], [0.3, 1.3, 0.16, 0.13]] },
    { head: [[-0.72, 0.2, 0.25, 1], [-0.24, 0.42, 0.37, 1], [0.32, 0.36, 0.35, -1], [0.78, 0.18, 0.23, -1]], tail: [[-1.1, 1.15, 0.0, 0.19], [-1.5, 0.1, -0.16, 0.14], [0.35, 1.5, -0.17, 0.12]] }
  ];
  function scrollCloud(i) {
    var M = new Merge(), d = SCROLLS[i % 3], flip = i % 2 ? -1 : 1, LINE = '#2c6288', TAIL = ['#ffffff', '#a9c8da', '#8fb5cb'];
    // 양 끝이 둥근 판. x0 = x1이면 원판
    function plate(x0, x1, y, r, z, color) {
      var h = new T.Shape(), b = 0.03; r -= b;
      h.absarc(x1, y, r, -Math.PI / 2, Math.PI / 2, false); h.absarc(x0, y, r, Math.PI / 2, Math.PI * 1.5, false);
      var g = new T.ExtrudeBufferGeometry(h, { depth: 0.1, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 9 });
      g.translate(0, 0, z); M.add(g, color);
    }
    // 가장자리에서 가운데로 말려 들어가는 선
    function curl(x, y, r, dir, z) {
      var n = 44, P = [], N = [], k, a = [];
      for (k = 0; k <= n; k++) {
        var t = k / n, th = Math.PI * (-0.42 + 3.5 * t), q = r * (0.8 - 0.66 * t), w = r * 0.05 * Math.min(1, t * 8 + 0.2), c = Math.cos(th) * dir, s = Math.sin(th);
        a.push([[x + c * (q - w), y + s * (q - w), z], [x + c * (q + w), y + s * (q + w), z]]);
      }
      for (k = 0; k < n; k++) {
        var o = a[k], e = a[k + 1];
        (dir > 0 ? [o[0], o[1], e[1], o[0], e[1], e[0]] : [o[0], e[1], o[1], o[0], e[0], e[1]]).forEach(function (v) { P.push(v[0], v[1], v[2]); N.push(0, 0, 1); });
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); M.add(g, LINE);
    }
    d.tail.forEach(function (b, k) {
      var x0 = Math.min(b[0] * flip, b[1] * flip) + b[3] / 2, x1 = Math.max(b[0] * flip, b[1] * flip) - b[3] / 2;
      plate(x0, x1, b[2], b[3] / 2 + 0.02, 0.1 - k * 0.05, TAIL[k]);
    });
    d.head.forEach(function (b, k) { var z = -0.12 + (k % 2) * 0.05; plate(b[0] * flip, b[0] * flip, b[1], b[2], z, k % 2 ? '#ffffff' : '#d3e3ec'); curl(b[0] * flip, b[1], b[2], b[3] * flip, z + 0.134); });
    return M.geometry();
  }

  function Clouds() {
    this.group = new T.Group(); this.items = []; this.east = false;
    this.material = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#8a94a0', vertexColors: true });
    for (var i = 0; i < 13; i++) {
      var puff = puffCloud(), m = new T.Mesh(puff, this.material);
      m.position.set(((i * 0.7549 + 0.3) % 1 - 0.5) * 9.5, 5.5 + (i % 4) * 0.42, ((i * 0.5698 + 0.15) % 1 - 0.5) * 9);
      m.userData = { size: 0.85 + rand() * 0.45, show: 0, speed: 0.8 + rand() * 0.4, puff: puff, scroll: scrollCloud(i) };
      this.group.add(m); this.items.push(m);
    }
  }
  // east: 한국 도시의 전통 구름
  Clouds.prototype.setStyle = function (east) {
    this.east = east;
    this.items.forEach(function (m) { m.geometry = east ? m.userData.scroll : m.userData.puff; m.rotation.y = 0; });
  };
  Clouds.prototype.update = function (dt, amount, wx, wz, yaw) {
    var L = 4.75, n = amount * this.items.length;
    for (var i = 0; i < this.items.length; i++) {
      var m = this.items[i], d = m.userData, p = m.position;
      d.show += (Kit.clamp01(n - i) - d.show) * Math.min(1, dt * 0.8);
      p.x += wx * d.speed * dt; p.z += wz * d.speed * dt;
      if (p.x > L) p.x = -L; if (p.x < -L) p.x = L; if (p.z > L) p.z = -L; if (p.z < -L) p.z = L;
      var edge = Math.min(L - Math.abs(p.x), L - Math.abs(p.z)), s = d.size * d.show * (0.02 + 0.98 * Kit.smooth(0, 1.3, edge));
      m.visible = s > 0.03; if (this.east) m.rotation.y = yaw; m.scale.set(s * (1 + 0.35 * amount), s, s * (1 + 0.35 * amount));
    }
  };

  /* 비: 선분 */
  function rain(count) {
    var P = [], E = [], i;
    for (i = 0; i < count; i++) { var x = rand(), y = rand(), z = rand(); P.push(x, y, z, x, y, z); E.push(0, 1); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(E, 1));
    var o = new T.LineSegments(g, shader(
      'attribute float aE; uniform float uTime,uRain; uniform vec2 uWind; varying float vA; void main(){' +
      ' float y = fract(position.y - uTime*.55*(.85+.3*fract(position.x*37.))); vec2 xz = (position.xz-.5)*11.6;' +
      ' vec3 p = vec3(xz.x, -.12 + y*5.9 + aE*.3, xz.y); p.xz -= uWind*(p.y-2.5)*1.2; p.xz = clamp(p.xz, -5.95, 5.95);' +
      ' vA = step(fract(position.z*91.7), uRain) * (.35+.65*aE); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      'varying float vA; uniform float uNight; void main(){ if (vA < .01) discard; gl_FragColor = vec4(mix(vec3(.93,.97,1.), vec3(.65,.76,.95), uNight), vA*.62); }',
      { uTime: U.uTime, uRain: U.uRain, uWind: U.uWind, uNight: U.uNight }, { transparent: true, depthWrite: false }));
    o.frustumCulled = false; return o;
  }

  /* 눈, 꽃잎, 낙엽: 점. uShift는 바람에 밀린 누적 거리 */
  function flakes(count, speed, top, size) {
    var P = [], i;
    for (i = 0; i < count; i++) P.push(rand(), rand(), rand());
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    var o = new T.Points(g, shader(
      'uniform float uTime,uAmount,uPx; uniform vec2 uShift; varying float vA; void main(){ float r = fract(position.x*57.3);' +
      ' float y = fract(position.y - uTime*' + speed.toFixed(3) + '*(.7+.6*r)); vec2 q = position.xz + uShift + .018*vec2(sin(uTime*.7+r*40.), cos(uTime*.6+r*70.));' +
      ' vec3 p = vec3((fract(q.x)-.5)*11.8, -.1 + y*' + top.toFixed(1) + ', (fract(q.y)-.5)*11.8);' +
      ' vA = step(fract(position.z*83.1), uAmount) * (1. - smoothstep(.92, 1., y)); vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;' +
      ' gl_PointSize = uPx*' + size.toFixed(3) + '*(.65+.7*r)/-mv.z; }',
      'uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord-.5); if (vA < .01 || d > .5) discard; gl_FragColor = vec4(uColor, vA*(1.-smoothstep(.3,.5,d))*.95); }',
      { uTime: U.uTime, uShift: { value: new T.Vector2() }, uAmount: { value: 0 }, uPx: { value: 1000 }, uColor: { value: new T.Color('#ffffff') } },
      { transparent: true, depthWrite: false }));
    o.frustumCulled = false; return o;
  }

  /* 바람결: 바람 방향으로 흐르다 소용돌이를 그리는 선. 밝은 구간이 선을 따라 지나간다.
     uAmount는 바람 세기(보이는 선의 수), uRun은 누적 이동량 */
  function windLines() {
    var P = [], D = [], A = [], O = [], i, k, COUNT = 14, N = 90;
    for (i = 0; i < COUNT; i++) {
      var y0 = 1.5 + rand() * 3.3, z0 = (((i * 0.618 + 0.2) % 1) - 0.5) * 9.5, ph = rand(), wave = rand() * 6, pts = [];
      var loop = i % 3 < 2 ? 0.45 + rand() * 0.25 : 0, at = 0.35 + rand() * 0.3, span = 0.2; // 셋 중 둘은 고리를 그린다
      for (k = 0; k <= N; k++) {
        var s = k / N, x = (s - 0.5) * 15, u = loop ? Kit.clamp01((s - at) / span) : 0, th = u * Math.PI * 2;
        // 고리 구간에서도 조금씩 앞으로 나아간다
        pts.push(new T.Vector3(x + loop * Math.sin(th) * 1.9, y0 + Math.sin(x * 0.7 + wave) * 0.2 + loop * (1 - Math.cos(th)), z0 + Math.sin(x * 0.45 + wave) * 0.4 + loop * 0.5 * Math.sin(th / 2)));
      }
      for (k = 0; k < N; k++) {
        [[k, -1], [k + 1, -1], [k + 1, 1], [k, -1], [k + 1, 1], [k, 1]].forEach(function (v) {
          var p = pts[v[0]], d = pts[Math.min(N, v[0] + 1)].clone().sub(pts[Math.max(0, v[0] - 1)]).normalize();
          P.push(p.x, p.y, p.z); D.push(d.x, d.y, d.z); A.push(v[0] / N, v[1], ph); O.push(i / COUNT);
        });
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aDir', new T.Float32BufferAttribute(D, 3));
    g.setAttribute('aS', new T.Float32BufferAttribute(A, 3)); g.setAttribute('aO', new T.Float32BufferAttribute(O, 1));
    var o = new T.Mesh(g, shader(
      'attribute vec3 aDir, aS; attribute float aO; uniform float uRun, uAmount; varying float vA, vS; varying vec3 vW; void main(){' +
      ' float d = fract(uRun + aS.z)*1.5 - aS.x, tail = smoothstep(.5, 0., d)*step(0., d);' +
      ' vA = tail * smoothstep(aO - .08, aO + .02, .12 + uAmount); vS = aS.y;' +
      ' vec4 w = modelMatrix*vec4(position, 1.), mv = viewMatrix*w; vW = w.xyz;' +
      ' vec2 t = (modelViewMatrix*vec4(aDir, 0.)).xy; t /= max(length(t), .001);' + // 폭은 항상 화면 쪽을 향한다
      ' mv.xy += vec2(-t.y, t.x)*aS.y*(.02 + .06*tail)*smoothstep(-.005, .09, d); gl_Position = projectionMatrix*mv; }',
      'varying float vA, vS; varying vec3 vW; uniform float uFade, uLight; void main(){ float e = max(abs(vW.x), abs(vW.z)), a = vA*uFade*(1. - smoothstep(5., 5.9, e)); if (a < .01) discard;' +
      ' vec3 c = mix(vec3(1.), vec3(.4,.6,.74), smoothstep(.55, .85, abs(vS))*uLight*.8); gl_FragColor = vec4(c, a); }',
      { uRun: { value: 0 }, uAmount: { value: 0 }, uFade: { value: 0 }, uLight: U.uLight }, { transparent: true, depthWrite: false, side: T.DoubleSide }));
    o.frustumCulled = false; return o;
  }

  /* 안개: 천천히 흐르는 반투명 층 */
  function fog() {
    var group = new T.Group(), i;
    group.amount = { value: 0 };
    for (i = 0; i < 5; i++) {
      var g = new T.PlaneBufferGeometry(2 * S, 2 * S); g.rotateX(-Math.PI / 2); g.translate(0, 0.25 + i * 0.42, 0);
      var m = new T.Mesh(g, shader(PASS,
        'varying vec3 vP; uniform float uTime,uAmount,uLight; uniform vec3 uSky;' + NOISE +
        'void main(){ vec2 p = vP.xz*.42 + vP.y*3.7; float n = ns(p + uTime*vec2(.035,.012))*.65 + ns(p*2.3 - uTime*vec2(.02,.03))*.35;' +
        ' gl_FragColor = vec4(mix(uSky, vec3(uLight), .5), uAmount*smoothstep(.2,.75,n)*.5); }',
        { uTime: U.uTime, uAmount: group.amount, uSky: U.uSky, uLight: U.uLight }, { transparent: true, depthWrite: false }));
      m.renderOrder = 2 + i; group.add(m);
    }
    return group;
  }

  /* 번개: 7~14초에 한 번 부드럽게 번쩍인다 */
  function Lightning() {
    this.mesh = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, side: T.DoubleSide, depthWrite: false }));
    this.mesh.visible = false; this.mesh.frustumCulled = false; this.next = 2; this.age = 9; this.flash = 0;
  }
  Lightning.prototype.update = function (dt, on) {
    this.next -= dt; this.age += dt;
    if (on && this.next < 0) {
      this.next = 7 + Math.random() * 7; this.age = 0;
      var x = (Math.random() - 0.5) * 8, z = -4.3 + Math.random() * 2, y = 5.7, P = [], w = 0.06;
      while (y > 2.2) {
        var nx = x + (Math.random() - 0.5) * 0.8, ny = y - 0.35 - Math.random() * 0.3, w2 = w * 0.86;
        P.push(x - w, y, z, x + w, y, z, nx + w2, ny, z, x - w, y, z, nx + w2, ny, z, nx - w2, ny, z);
        x = nx; y = ny; w = w2;
      }
      this.mesh.geometry.dispose(); this.mesh.geometry = new T.BufferGeometry();
      this.mesh.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    }
    this.flash = this.age < 1.4 ? Math.exp(-this.age * 3.2) : 0;
    this.mesh.visible = this.flash > 0.02; this.mesh.material.opacity = Math.min(1, this.flash * 1.6);
  };

  /* 투명한 유리 막대로 짠 큐브 테두리. 가운데는 비치고 모서리만 빛을 받는다 */
  function glassFrame() {
    var e = S + 0.05, t = 0.1, P = [], N = [], A = [];
    // axis 방향 막대. c: 중심, h: 길이의 절반
    function rod(axis, c, h, cap) {
      var u = (axis + 1) % 3, v = (axis + 2) % 3;
      function face(n, s, w, l, hl) { // n축 법선, w축 폭, l축 길이
        [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) {
          var p = c.slice(), m = [0, 0, 0]; m[n] = s; p[n] += s * t; p[w] += q[0] * t; p[l] += q[1] * hl;
          if (n === axis) p[n] = c[n] + s * h;
          P.push(p[0], p[1], p[2]); N.push(m[0], m[1], m[2]); A.push(q[0]);
        });
      }
      [-1, 1].forEach(function (s) { face(u, s, v, axis, h); face(v, s, u, axis, h); });
      if (cap) face(axis, 1, u, v, t);
    }
    [-e, e].forEach(function (a) {
      [-e, e].forEach(function (b) { rod(1, [a, (TOP + t + FLOOR) / 2, b], (TOP + t - FLOOR) / 2, true); });
      rod(2, [a, TOP, 0], e - t); rod(0, [0, TOP, a], e - t);
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aU', new T.Float32BufferAttribute(A, 1));
    var m = shader('attribute float aU; varying float vU; varying vec3 vN, vV; void main(){ vU = aU; vN = normal; vV = cameraPosition - position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      'varying float vU; varying vec3 vN, vV; uniform float uLight; uniform vec3 uSky;' +
      'void main(){ float d = dot(normalize(vN), normalize(vV)); if (d < 0.) discard; float f = pow(1.-d, 2.);' +
      ' float rim = smoothstep(.55, 1., abs(vU)), shine = 1. - smoothstep(.06, .2, abs(vU - .4));' +
      ' vec3 c = mix(uSky, vec3(.62,.8,.88), .5); c = mix(c, vU > 0. ? vec3(1.) : vec3(.42,.6,.7), rim); c = mix(c, vec3(1.), shine*.8);' +
      ' gl_FragColor = vec4(c * mix(.5, 1., uLight), .13 + .2*f + .36*rim + .3*shine); }',
      { uLight: U.uLight, uSky: U.uSky }, { transparent: true, depthWrite: false, side: T.DoubleSide });
    var mesh = new T.Mesh(g, m); mesh.renderOrder = 9; return mesh;
  }

  /* 갈매기. list: [중심 x, 중심 z, 가로 반지름, 세로 반지름, 높이, 속도(rad/s, 음수는 반대 방향), 크기] */
  function gulls(list) {
    var P = [], A = [], F = [], G = [], W = '#ffffff', N = '#a9b4bf', K = '#3a4048', O = '#f0a63a', col = new T.Color();
    // 머리는 +z. x는 날개 끝까지의 거리로도 쓴다
    var tris = [];
    function tri(a, b, c, color) { tris.push([a, b, c, color]); }
    [-1, 1].forEach(function (s) {
      tri([0, 0.03, 0.3], [s * 0.07, 0, 0.05], [0, 0.07, 0], W); tri([0, 0.03, 0.3], [s * 0.07, 0, 0.05], [0, -0.06, 0], W);
      tri([s * 0.07, 0, 0.05], [0, 0.07, 0], [0, 0.02, -0.3], W); tri([s * 0.07, 0, 0.05], [0, -0.06, 0], [0, 0.02, -0.3], W);
      tri([0, 0.02, -0.2], [s * 0.09, 0.02, -0.4], [0, 0.02, -0.38], W);
      tri([s * 0.03, 0.03, 0.14], [s * 0.42, 0.03, 0.16], [s * 0.03, 0.03, -0.1], N); tri([s * 0.42, 0.03, 0.16], [s * 0.4, 0.03, -0.03], [s * 0.03, 0.03, -0.1], N);
      tri([s * 0.42, 0.03, 0.16], [s * 0.68, 0.03, 0.04], [s * 0.4, 0.03, -0.03], N); tri([s * 0.68, 0.03, 0.04], [s * 0.86, 0.03, -0.12], [s * 0.6, 0.03, 0], K);
      tri([0, 0.04, 0.29], [s * 0.025, 0.02, 0.29], [0, 0.01, 0.39], O);
    });
    list.forEach(function (b, i) {
      tris.forEach(function (t) {
        col.set(t[3]);
        for (var k = 0; k < 3; k++) { P.push(t[k][0] * b[6], t[k][1] * b[6], t[k][2] * b[6]); A.push(b[0], b[1], b[2], b[3]); F.push(b[4], b[5], i * 2.4, b[6]); G.push(col.r, col.g, col.b); }
      });
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aPath', new T.Float32BufferAttribute(A, 4));
    g.setAttribute('aFly', new T.Float32BufferAttribute(F, 4)); g.setAttribute('aCol', new T.Float32BufferAttribute(G, 3));
    var o = new T.Mesh(g, shader(
      'attribute vec4 aPath, aFly; attribute vec3 aCol; uniform float uTime; varying vec3 vC; void main(){ vC = aCol; vec3 p = position; float t = uTime + aFly.z*3., a = aFly.z + uTime*aFly.y, d = sign(aFly.y);' +
      ' float r = abs(p.x), beat = mix(.12, .55, smoothstep(-.2, .5, sin(t*.6)));' + // 날갯짓과 활공을 번갈아 한다
      ' p.y += r*(.16 + beat*sin(t*6.)) - .35*max(0., r - .4*aFly.w)*(.5 + beat);' +
      ' p.y += p.x*d*.3;' + // 도는 쪽으로 기울인다
      ' vec2 f = normalize(vec2(-sin(a)*aPath.z, cos(a)*aPath.w)*d);' +
      ' vec3 w = vec3(aPath.x + cos(a)*aPath.z + p.x*f.y + p.z*f.x, aFly.x + sin(t*.5)*.14 + p.y, aPath.y + sin(a)*aPath.w - p.x*f.x + p.z*f.y);' +
      ' gl_Position = projectionMatrix*modelViewMatrix*vec4(w,1.); }',
      'varying vec3 vC; uniform float uLight; void main(){ gl_FragColor = vec4(vC*mix(.35, 1., uLight), 1.); }',
      { uTime: U.uTime, uLight: U.uLight }, { side: T.DoubleSide }));
    o.frustumCulled = false; return o;
  }

  /* 유리 테두리와 받침대 */
  function showcase() {
    var B = new Kit.Builder(), g = new T.Group();
    g.add(glassFrame());
    B.box(0, FLOOR - 0.87, 0, 2 * S + 0.7, 0.9, 2 * S + 0.7, '#ffffff');
    B.box(0, FLOOR - 0.95, 0, 2 * S + 0.95, 0.12, 2 * S + 0.95, '#d6d2d0');
    var base = new T.Mesh(B.geometry(), new T.MeshLambertMaterial({ vertexColors: true })); g.add(base); // 색은 도시별 base를 곱한다
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 128;
    var label = new T.Mesh(new T.PlaneBufferGeometry(12, 0.75), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true }));
    label.position.set(0, FLOOR - 0.4, S + 0.36); g.add(label); g.label = label;
    label.material.map.anisotropy = 4; // 비스듬히 봐도 덜 흐려진다
    g.setPlate = function (plate, color) {
      base.material.color.set(color || '#6f5140');
      x.clearRect(0, 0, 2048, 128);
      x.font = '700 112px "Avenir Next", "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = '#fff6df'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 8; x.shadowOffsetY = 4;
      x.fillText(plate.split('').join('\u2009\u2009'), 1024, 68, 2000);
      label.material.map.needsUpdate = true;
    };
    var sh = new T.Mesh(new T.PlaneBufferGeometry(20, 20), new T.MeshBasicMaterial({
      map: radial([[0, 'rgba(20,24,34,.4)'], [0.5, 'rgba(20,24,34,.26)'], [1, 'rgba(20,24,34,0)']], 128), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = FLOOR - 0.97; sh.renderOrder = -4; g.add(sh);
    return g;
  }

  window.Effects = { waterMaterial: waterMaterial, backdrop: backdrop, orb: orb, Clouds: Clouds, rain: rain, flakes: flakes,
    windLines: windLines, fog: fog, gulls: gulls, Lightning: Lightning, showcase: showcase };
})();
