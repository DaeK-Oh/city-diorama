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
  function waterMaterial(flow, freeze) {
    var u = {}, k;
    for (k in U) u[k] = U[k];
    u.uFlow = { value: new T.Vector2(flow[0], flow[1]) }; u.uFreeze = { value: freeze };
    return shader('attribute float aShore; varying float vD; ' + PASS.replace('vP = position;', 'vP = position; vD = aShore;'),
      'varying vec3 vP; varying float vD; uniform vec2 uFlow; uniform float uFreeze; uniform float uTime,uNight,uRain,uIce,uSnow,uLight,uWet; uniform vec2 uWind; uniform vec3 uSky,uSkyTop;' + NOISE +
      'void main(){ vec2 p = vec2(dot(vP.xz, uFlow), dot(vP.xz, vec2(-uFlow.y, uFlow.x))); float ice0 = uIce*uFreeze; float chop = .5 + 4.*length(uWind);' +
      ' float bank = smoothstep(-.7, .05, vD);' +
      ' float a = ns(vec2(p.x*2.2 - uTime*.16, p.y*6.)), b = ns(vec2(p.x*5. - uTime*.27, p.y*13. + uTime*.06));' +
      ' float wave = a*.6 + b*.4;' +
      ' vec3 deep = mix(vec3(.13,.38,.5), vec3(.05,.1,.2), uNight), shal = mix(vec3(.36,.62,.64), vec3(.09,.17,.28), uNight);' +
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

  /* 화면 전체 배경 그라데이션 */
  function page() {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    var m = shader('varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }',
      'varying vec2 v; uniform vec3 a,b; void main(){ float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.98,78.23)))*43758.5)/200.; gl_FragColor = vec4(mix(b, a, v.y)+d, 1.); }',
      { a: { value: new T.Color() }, b: { value: new T.Color() } }, { depthTest: false, depthWrite: false });
    var mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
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
  function Clouds() {
    var ball = new T.IcosahedronBufferGeometry(1, 2), i, j, k;
    this.group = new T.Group(); this.items = [];
    this.material = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#8a94a0' });
    for (i = 0; i < 13; i++) {
      var P = [], N = [], n = 5 + Math.floor(rand() * 3);
      for (k = 0; k < n; k++) {
        var u = k / (n - 1) * 2 - 1, r = (0.3 + 0.3 * (1 - u * u)) * (0.85 + rand() * 0.3), g = ball.clone();
        g.scale(r, r * 0.8, r); g.translate(u * 0.95, r * 0.55, (rand() - 0.5) * 0.45);
        var gp = g.attributes.position, gn = g.attributes.normal;
        for (j = 0; j < gp.count; j++) { P.push(gp.getX(j), Math.max(gp.getY(j), 0.02), gp.getZ(j)); N.push(gn.getX(j), gn.getY(j), gn.getZ(j)); }
      }
      var G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      var m = new T.Mesh(G, this.material);
      m.position.set(((i * 0.7549 + 0.3) % 1 - 0.5) * 9.5, 5.5 + (i % 4) * 0.42, ((i * 0.5698 + 0.15) % 1 - 0.5) * 9);
      m.userData = { size: 0.85 + rand() * 0.45, show: 0, speed: 0.8 + rand() * 0.4 };
      this.group.add(m); this.items.push(m);
    }
  }
  Clouds.prototype.update = function (dt, amount, wx, wz) {
    var L = 4.75, n = amount * this.items.length;
    for (var i = 0; i < this.items.length; i++) {
      var m = this.items[i], d = m.userData, p = m.position;
      d.show += (Kit.clamp01(n - i) - d.show) * Math.min(1, dt * 0.8);
      p.x += wx * d.speed * dt; p.z += wz * d.speed * dt;
      if (p.x > L) p.x = -L; if (p.x < -L) p.x = L; if (p.z > L) p.z = -L; if (p.z < -L) p.z = L;
      var edge = Math.min(L - Math.abs(p.x), L - Math.abs(p.z)), s = d.size * d.show * (0.02 + 0.98 * Kit.smooth(0, 1.3, edge));
      m.visible = s > 0.03; m.scale.set(s * (1 + 0.35 * amount), s, s * (1 + 0.35 * amount));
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

  /* 바람결: 휘어진 띠를 따라 밝은 구간이 지나간다 */
  function windLines() {
    var P = [], A = [], i, k, N = 36;
    for (i = 0; i < 11; i++) {
      var y = 1.7 + rand() * 3.2, z = (i / 10 - 0.5) * 10, ph = rand();
      for (k = 0; k < N; k++) {
        var a = k / N, b = (k + 1) / N;
        [[a, -1], [b, -1], [b, 1], [a, -1], [b, 1], [a, 1]].forEach(function (v) { P.push((v[0] - 0.5) * 13, y, z); A.push(v[0], v[1], ph); });
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(A, 3));
    var o = new T.Mesh(g, shader(
      'attribute vec3 aS; uniform float uTime; varying float vA; varying vec3 vW; void main(){ vec3 p = position;' +
      ' p.y += sin(p.x*.8 + aS.z*20.)*.22 + aS.y*.022; p.z += sin(p.x*.5 + aS.z*30.)*.35;' +
      ' float h = fract(uTime*.075 + aS.z)*1.6 - .3; float d = h - aS.x; vA = (1. - smoothstep(0., .3, d))*smoothstep(-.012, .01, d);' +
      ' vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      'varying float vA; varying vec3 vW; uniform float uAmount; void main(){ if (max(abs(vW.x),abs(vW.z)) > 5.95) discard; gl_FragColor = vec4(1.,1.,1., vA*uAmount); }',
      { uTime: U.uTime, uAmount: { value: 0 } }, { transparent: true, depthWrite: false, side: T.DoubleSide }));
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

  /* 유리 테두리와 받침대 */
  function showcase() {
    var B = new Kit.Builder(), g = new T.Group();
    g.add(glassFrame());
    B.box(0, FLOOR - 0.62, 0, 2 * S + 0.7, 0.65, 2 * S + 0.7, '#6f5140');
    B.box(0, FLOOR - 0.7, 0, 2 * S + 0.95, 0.12, 2 * S + 0.95, '#5c4234');
    g.add(new T.Mesh(B.geometry(), new T.MeshLambertMaterial({ vertexColors: true })));
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 64;
    var label = new T.Mesh(new T.PlaneBufferGeometry(9.2, 0.575), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true }));
    label.position.set(0, FLOOR - 0.29, S + 0.36); g.add(label); g.label = label;
    g.setPlate = function (plate) {
      x.clearRect(0, 0, 1024, 64);
      x.fillStyle = '#d9b978'; x.font = '600 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(plate.split('').join('\u2009\u2009'), 512, 34);
      label.material.map.needsUpdate = true;
    };
    var sh = new T.Mesh(new T.PlaneBufferGeometry(22, 22), new T.MeshBasicMaterial({
      map: radial([[0, 'rgba(20,24,34,.4)'], [0.5, 'rgba(20,24,34,.26)'], [1, 'rgba(20,24,34,0)']], 128), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = FLOOR - 0.72; sh.renderOrder = -4; g.add(sh);
    return g;
  }

  window.Effects = { waterMaterial: waterMaterial, backdrop: backdrop, page: page, orb: orb, Clouds: Clouds, rain: rain, flakes: flakes,
    windLines: windLines, fog: fog, Lightning: Lightning, showcase: showcase };
})();
