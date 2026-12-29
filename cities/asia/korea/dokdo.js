/* 독도: 서도와 동도, 독도등대, 경비대, 접안시설, 주민숙소, 삼형제굴바위, 촛대바위 */
(function () {
  'use strict';
  var C = Scene, K = Kit, T = THREE;
  function seodo(x, z) { return C.islet(x * 1.0, z * 0.85, -2.5, -0.7, 2.15) + 0.2 * Math.sin(x * 3.1 + z * 2.2) + 0.12 * Math.cos(z * 5 - x * 2); }
  function dongdo(x, z) { return C.islet(x * 0.92, z, 2.5, 0.2, 2.05) + 0.18 * Math.sin(x * 2.7 - z * 2.9) + 0.12 * Math.cos(z * 4.4 + x * 2); }

  C.define({
    id: 'dokdo', name: '독도', plate: 'DOKDO', base: '#40506a', continent: '아시아', country: '한국', lat: 37.2426, lon: 131.8597, tz: 'Asia/Seoul', offset: 32400,
    mean: [4, 4, 7, 12, 16, 20, 23, 25, 21, 17, 12, 7], freeze: 0, sand: '#7d7264', beach: 0.1,
    shore: function (x, z) { return Math.max(seodo(x, z), dongdo(x, z)); },
    hills: function (x, z) {
      var a = Math.max(seodo(x, z), 0), b = Math.max(dongdo(x, z), 0), r = 1 + 0.13 * C.wob(x * 1.2, z * 1.2);
      var west = 3.7 * Math.pow(K.smooth(0, 2.2, a), 0.72) * r; // 뾰족한 서도
      var east = 2.15 * K.smooth(0, 0.8, b) * r - 1.0 * C.bump(x, z, 2.7, 0.1, 0.36); // 윗면이 평평하고 천장굴이 있는 동도
      return Math.max(west, east);
    },
    paint: function (c, x, y, z, n, d, month, flora) {
      if (d < 0.1) c.set('#746a5d');
      else if (n.y > 0.52 && y > 0.7) c.set(flora.grass).multiplyScalar(0.92);
      else c.set(Math.sin(y * 13 + x * 2) > 0.2 ? '#a89a86' : '#968874');
      c.multiplyScalar(1 + 0.07 * C.wob(x * 3, z * 3));
      return true;
    },
    forest: { n: 34, min: 0.9, max: 2.6, pine: 0.7 },
    landmarks: function (B, h) {
      var x, y, z, i;
      // 동도: 등대, 경비대, 헬기장
      x = 1.75; z = -0.25; y = h(x, z) - 0.05;
      C.move(B, [x, z], [x, z], 1.55, function () {
      C.lighthouse(B, x, y + 0.12, z, 0.82, '#f7f6f2'); B.box(x + 0.02, y - 0.1, z, 0.5, 0.3, 0.32, '#f1efe9', { win: { s: 1.3, nx: 5, nz: 3, ny: 2 } });
      }, [y, y]);
      x = 2.45; z = 1.05; y = h(x, z);
      C.move(B, [x, z], [x, z], 1.6, function () {
      B.box(x, y - 0.15, z, 0.62, 0.36, 0.28, '#e6e4dc', { win: { s: 1.2, nx: 6, nz: 3, ny: 2 } }); B.box(x, y + 0.21, z, 0.66, 0.03, 0.32, '#5b8f7a');
      B.cyl(x + 0.42, y - 0.1, z + 0.05, 0.012, 0.012, 0.75, 5, '#dfe3e5'); B.box(x + 0.55, y + 0.45, z + 0.05, 0.25, 0.17, 0.012, '#ffffff'); // 태극기
      [-1, 1].forEach(function (s) { B.box(x + 0.55, y + 0.535 + (s > 0 ? 0 : -0.034), z + 0.05, 0.075, 0.034, 0.018, s > 0 ? '#cd2e3a' : '#0047a0'); });
      }, [y, y]);
      x = 3.4; z = -0.3; y = h(x, z); B.cyl(x, y - 0.25, z, 0.27, 0.3, 0.3, 18, '#b9b6ae'); B.cyl(x, y + 0.05, z, 0.2, 0.2, 0.01, 18, '#e2b93c'); B.cyl(x, y + 0.055, z, 0.17, 0.17, 0.01, 18, '#b9b6ae');
      // 접안시설과 오르는 계단
      B.box(1.6, -0.6, 2.5, 1.7, 0.7, 0.6, '#c9c5bb'); B.box(1.6, 0.1, 2.25, 1.7, 0.06, 0.06, '#e6e3da');
      for (i = 0; i < 16; i++) { x = 1.8 + i * 0.04; z = 2.15 - i * 0.06; B.box(x, h(x, z) - 0.05, z, 0.2, 0.12, 0.075, '#d8d4c9'); }
      // 서도 주민숙소
      x = -0.95; z = 1.05; y = Math.max(h(x, z), -0.05); C.move(B, [x, z], [x, z], 1.5, function () {
      B.box(x, -0.5, z, 0.72, 0.56 + Math.max(y, 0) * 0.2, 0.5, '#c4bfb4'); B.box(x, 0.06, z, 0.5, 0.36, 0.26, '#f2efe8', { win: { s: 1.3, nx: 5, nz: 3, ny: 3 } }); B.box(x, 0.42, z, 0.55, 0.05, 0.31, '#3f7fb0');
      });
      // 부속 바위들
      C.rock(B, 0.05, -2.2, 0.65, 1.7, 1); C.rock(B, -0.15, 1.7, 0.3, 0.55, 2); C.rock(B, 0.25, -0.6, 0.3, 1.8, 3); // 삼형제굴바위, 촛대바위
      C.rock(B, -4.9, 2.6, 0.45, 0.6, 4); C.rock(B, -4.4, 3.2, 0.25, 0.3, 5); C.rock(B, 4.9, -2.7, 0.55, 0.95, 6); C.rock(B, 4.6, 3.6, 0.35, 0.4, 7); C.rock(B, -0.6, -4.3, 0.4, 0.45, 8); C.rock(B, 5.2, 0.9, 0.22, 0.35, 9);
      // 독립문바위: 구멍 뚫린 아치
      C.move(B, [4.3, 1.7], [4.75, 2.1], 1.4, function () {
      B.cyl(3.95, -0.6, 1.7, 0.2, 0.32, 1.3, 7, '#94886f'); B.cyl(4.68, -0.6, 1.75, 0.14, 0.24, 1.25, 7, '#8b7f70'); C.ball(B, 4.28, 0.72, 1.72, 1, '#9c9080', { sx: 0.62, sy: 0.23, sz: 0.27 }); C.ball(B, 4.0, 0.84, 1.7, 1, '#94886f', { sx: 0.3, sy: 0.24, sz: 0.25 });
      });
      
    }
  });
})();
