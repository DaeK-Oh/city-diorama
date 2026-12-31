/* 장면 조립, 날씨 상태 -> 화면 변환, UI */
(function () {
  'use strict';
  var T = THREE, U = Kit.U, smooth = Kit.smooth, clamp01 = Kit.clamp01;
  var FRAME = 1000 / 30;
  var $ = function (id) { return document.getElementById(id); };

  // URL 옵션: ?weather=snow&month=1&hour=21  (hour: 0~24, sunrise, sunset)
  var query = {};
  location.search.slice(1).split('&').forEach(function (s) { var p = s.split('='); if (p[1]) query[p[0]] = p[1]; });
  // 도시: 주소의 ?city= 가 우선, 없으면 마지막에 고른 도시
  // 설정에서 기본 도시를 정했으면 마지막 도시보다 먼저 쓴다
  var CITY_KEY = 'diorama-city', HOME_KEY = 'diorama-home', LANG_KEY = 'diorama-lang', PREVIEW_KEY = 'diorama-preview', SIZE_KEY = 'diorama-size';
  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } } // 사생활 보호 모드에서는 저장되지 않는다
  function put(key, v) { try { localStorage.setItem(key, v); } catch (e) { /* 사생활 보호 모드 */ } }
  var city = Cities.seoul;
  [query.city, get(HOME_KEY), get(CITY_KEY)].some(function (id) { if (Cities.hasOwnProperty(id)) { city = Cities[id]; return true; } return false; });
  var canPreview = get(PREVIEW_KEY) === '1';
  var preview = canPreview ? { weather: query.weather, month: query.month, hour: query.hour } : {};

  /* ---- 언어: 한국어 문구를 그대로 키로 쓴다 ---- */
  var lang = get(LANG_KEY) === 'en' ? 'en' : 'ko';
  var EN = {
    '날씨 디오라마': 'Weather Diorama', '최고 / 최저': 'High / Low', '체감': 'Feels like', '바람': 'Wind', '습도': 'Humidity', '미세먼지': 'PM10', '초미세먼지': 'PM2.5',
    '맑음': 'Clear', '대체로 맑음': 'Mostly clear', '구름 조금': 'Partly cloudy', '구름': 'Cloudy', '흐림': 'Overcast', '안개': 'Fog', '어는 비': 'Freezing rain', '이슬비': 'Drizzle',
    '약한 비': 'Light rain', '비': 'Rain', '강한 비': 'Heavy rain', '눈': 'Snow', '많은 눈': 'Heavy snow', '뇌우': 'Thunderstorm', '강풍': 'Windy', '강한 바람': 'Strong wind',
    '기상특보': 'Weather alerts', '예보로 추정 · 공식 발표 아님': 'Estimate, not official', '해당 없음': 'None', '지금': 'now', '내일': 'tomorrow',
    '호우': 'Heavy rain', '대설': 'Heavy snow', '폭염': 'Heat', '한파': 'Cold', '주의보': 'advisory', '경보': 'warning',
    '좋음': 'Good', '보통': 'Moderate', '나쁨': 'Bad', '매우 나쁨': 'Very bad', '정보 없음': 'No data', '오늘': 'Today',
    '일': 'Sun', '월': 'Mon', '화': 'Tue', '수': 'Wed', '목': 'Thu', '금': 'Fri', '토': 'Sat',
    '북': 'N', '북동': 'NE', '동': 'E', '남동': 'SE', '남': 'S', '남서': 'SW', '서': 'W', '북서': 'NW',
    '아시아': 'Asia', '미주': 'Americas', '유럽': 'Europe', '오세아니아': 'Oceania',
    '한국': 'Korea', '일본': 'Japan', '미국': 'USA', '영국': 'UK', '프랑스': 'France', '체코': 'Czechia', '헝가리': 'Hungary', '스위스': 'Switzerland', '호주': 'Australia', '피지': 'Fiji',
    '날씨': 'Weather', '계절': 'Season', '시간': 'Time', '봄': 'Spring', '여름': 'Summer', '가을': 'Autumn', '겨울': 'Winter', '일출': 'Sunrise', '낮': 'Day', '일몰': 'Sunset', '밤': 'Night',
    '구름 많음': 'Mostly cloudy', '비 또는 눈': 'Rain or snow', '갱신 지연': 'Delayed', '측정소': 'Station', '인근': 'nearby',
    '날씨: 기상청 · 미세먼지: 한국환경공단 에어코리아 · 해외/주간: Open-Meteo (CC BY 4.0)': 'Weather: KMA · Air: AirKorea (K-eco) · Overseas/weekly: Open-Meteo (CC BY 4.0)',
    '날씨: Open-Meteo (CC BY 4.0) · 미세먼지: CAMS 추정': 'Weather: Open-Meteo (CC BY 4.0) · Air: CAMS estimate',
    '출처': 'Source', '기상청': 'KMA', '에어코리아': 'AirKorea', '어제와 비슷': 'Same as yesterday',
    '실제 날씨로 돌아가기': 'Back to live weather', '미리보기': 'Preview', '새로고침': 'Refresh', '자동 회전': 'Auto-rotate', '도시 선택': 'Choose a city', '주간 예보': '7-day forecast',
    '설정': 'Settings', '언어': 'Language', '기본 도시': 'Default city', '테마': 'Theme', '글자 크기': 'Text size', '작게': 'Small', '기본': 'Default', '크게': 'Large', '아주 크게': 'Extra large', '미리보기 기능': 'Preview feature', '마지막에 본 도시': 'Last viewed city',
    '미리보기 화면입니다': 'Showing a preview', '업데이트 중': 'Updating', '연결 안 됨': 'Offline', '날씨를 불러오는 중': 'Loading weather', '날씨를 불러오지 못했습니다': 'Could not load the weather',
    '이 브라우저에서 WebGL을 사용할 수 없어 디오라마를 표시하지 못합니다.': 'The diorama needs WebGL, which this browser does not support.'
  };
  function L(ko) { return lang === 'en' && EN[ko] || ko; }
  function english(c) { return c.plate.toLowerCase().replace(/(^| )[a-z]/g, function (m) { return m.toUpperCase(); }); }
  function cityName(c) { return lang === 'en' ? english(c) : c.name; }
  var weather = null, live = false, theme = Themes.current;

  /* ---- 렌더러 ---- */
  // 홈 화면에서 실행하면 상태 표시줄이 화면 위에 겹친다
  if (navigator.standalone) document.documentElement.className = 'standalone';
  var renderer;
  try { renderer = new T.WebGL1Renderer({ canvas: $('stage'), antialias: true, alpha: false }); }
  catch (e) { $('error').hidden = false; $('error').textContent = L('이 브라우저에서 WebGL을 사용할 수 없어 디오라마를 표시하지 못합니다.'); }
  if (renderer) start();

  function start() {
    var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // 건물은 고정이므로 해가 움직일 때만 다시 그린다
    $('stage').addEventListener('webglcontextlost', function (e) { e.preventDefault(); setTimeout(function () { location.reload(); }, 1500); });

    var scene = new T.Scene(), camera = new T.PerspectiveCamera(24, 1, 5, 120);
    var hemi = new T.HemisphereLight('#ffffff', '#8a8070', 0.7), sun = new T.DirectionalLight('#ffffff', 0.7);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    var sc = sun.shadow.camera; sc.left = sc.bottom = -9; sc.right = sc.top = 9; sc.near = 1; sc.far = 40;
    scene.add(hemi, sun, sun.target);

    var back = Effects.backdrop(), clouds = new Effects.Clouds(), bolt = new Effects.Lightning();
    var rain = Effects.rain(900), snow = Effects.flakes(900, 0.075, 6, 0.115), drift = Effects.flakes(70, 0.05, 3.2, 0.12);
    var wind = Effects.windLines(), fog = Effects.fog(), showcase = Effects.showcase();
    var sol = Effects.orb(0.5, '#ffd35c', 'rgba(255,214,120', 3.6), moon = Effects.orb(0.36, '#f4f0dd', 'rgba(200,215,255', 2.2);
    scene.background = new T.Color();
    scene.add(back, showcase, clouds.group, bolt.mesh, rain, snow, drift, wind, fog, sol, moon);

    var model = null, built = '', decor = null;
    // 테마의 3D 장식. { group, update(시간, 간격, 상태), city(도시 id) }
    function setTheme(t) {
      theme = t;
      if (decor) { scene.remove(decor.group); decor.group.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); }
      decor = t.decor ? t.decor() : null;
      if (decor) scene.add(decor.group);
      if (model) dress();
    }
    function dress() { showcase.setPlate(city.plate, theme.base || city.base); if (decor && decor.city) decor.city(city.id); }
    function buildCity(month) {
      if (city.id + month === built) return;
      if (model) {
        scene.remove(model.group);
        model.group.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      }
      model = city.build(month); built = city.id + month; scene.add(model.group);
      dress(); clouds.setStyle(city.country === '한국');
      drift.material.uniforms.uColor.value.set(model.flora.fall || model.flora.leaf[0]);
    }

    /* ---- 상태 ---- */
    var KINDS = {
      clear: { cloud: 0.15 }, partly: { cloud: 0.45 }, overcast: { cloud: 0.95, gray: 0.8 }, fog: { cloud: 0.3, gray: 0.75, fog: 1 },
      drizzle: { cloud: 0.85, gray: 0.8, rain: 0.3 }, rain: { cloud: 1, gray: 1, rain: 0.75 }, thunder: { cloud: 1, gray: 1.15, rain: 1 },
      snow: { cloud: 0.9, gray: 0.8, snow: 0.85 }
    };
    var LABEL = { clear: '맑음', partly: '구름 조금', overcast: '흐림', rain: '비', thunder: '뇌우', snow: '눈', fog: '안개', windy: '강한 바람' };
    var DEFAULT = { kind: 'partly', temp: 15, cloud: 0.4, precip: 0, wind: 2, windDir: 270, snowDepth: 0, sunrise: 6.5, sunset: 18.5 };
    var target = {}, now = null, pageTo = new T.Color(), windTo = [0.1, 0];

    function cityTime() { return new Date(Date.now() + (weather || city).offset * 1000); }
    function scenario() {
      var w = {}, k, base = weather || DEFAULT, d = cityTime(), month = Math.floor(+preview.month);
      for (k in base) w[k] = base[k];
      w.month = d.getUTCMonth() + 1;
      if (month >= 1 && month <= 12) { w.month = month; w.temp = city.mean[month - 1]; w.snowDepth = 0; }
      if (LABEL.hasOwnProperty(preview.weather)) {
        w.kind = preview.weather === 'windy' ? 'partly' : preview.weather; w.label = LABEL[preview.weather];
        w.cloud = KINDS[w.kind].cloud; w.precip = 2; w.wind = preview.weather === 'windy' ? 13 : 2.5; w.snowDepth = 0;
        if (w.kind === 'snow') w.temp = Math.min(w.temp, -2);
      }
      w.hour = d.getUTCHours() + d.getUTCMinutes() / 60;
      if (preview.hour === 'sunrise') w.hour = w.sunrise + 0.35;
      else if (preview.hour === 'sunset') w.hour = w.sunset - 0.35;
      else if (preview.hour && !isNaN(preview.hour)) w.hour = (+preview.hour % 24 + 24) % 24;
      return w;
    }

    function apply() {
      var w = scenario(), k = KINDS[w.kind], t = w.hour, r = w.sunrise, s = w.sunset, n;
      buildCity(w.month);
      target.day = smooth(r - 0.6, r + 0.5, t) * (1 - smooth(s - 0.5, s + 0.6, t));
      target.gold = Math.max(0, 1 - Math.abs(t - r - 0.2) / 1.1, 1 - Math.abs(t - s + 0.2) / 1.1);
      target.cloud = w.kind === 'clear' || w.kind === 'partly' ? Math.max(0.12, Math.min(0.6, w.cloud * 0.8)) : k.cloud;
      target.gray = k.gray || 0;
      target.rain = k.rain ? (w.kind === 'rain' ? clamp01(0.4 + w.precip * 0.12) : k.rain) : 0;
      target.snow = k.snow ? clamp01(0.6 + w.precip * 0.2) : 0;
      target.fog = k.fog || 0;
      target.thunder = w.kind === 'thunder' ? 1 : 0;
      target.cover = Math.max(w.kind === 'snow' ? 0.9 : 0, clamp01(w.snowDepth / 0.04) * 0.9);
      target.wet = target.rain > 0 ? 1 : 0;
      target.ice = 1 - smooth(-12, 0, w.temp); // 영하로 내려가면 강가부터 얼고, 영하 12도면 전체 결빙
      target.wind = clamp01((w.wind - 1) / 11); // 초속 1m부터 바람결이 보이고 12m면 최대
      // 꽃잎과 낙엽 철이 아니어도 바람이 세면 잎이 날린다
      target.petals = target.rain || target.snow ? 0 : model.flora.fall ? 0.35 + 0.65 * target.wind : smooth(0.3, 0.8, target.wind) * 0.6;
      // 풍향은 불어오는 방향이므로 불어가는 방향으로 뒤집는다
      var a = w.windDir * Math.PI / 180, mag = 0.05 + 0.025 * Math.min(w.wind, 14);
      windTo = [-Math.sin(a) * mag, Math.cos(a) * mag];
      wind.rotation.y = Math.atan2(-windTo[1], windTo[0]);

      var f = (t - r) / (s - r), ang = f * Math.PI, nf = ((t - s + 24) % 24) / (24 - s + r), noon = target.day > 0.5;
      sol.visible = f > -0.03 && f < 1.03;
      sol.position.set(Math.cos(ang) * 4.7, 0.9 + Math.sin(ang) * 5.4, -4.9);
      moon.visible = nf > 0.03 && nf < 0.97;
      moon.position.set(Math.cos(nf * Math.PI) * 4.4, 1.2 + Math.sin(nf * Math.PI) * 5, -4.9);
      // 조명은 앞면이 보이도록 남쪽에서 비춘다
      sun.position.set((noon ? Math.cos(ang) : -0.5) * 11, 7 + (noon ? Math.sin(ang) * 6 : 4), 9);
      renderer.shadowMap.needsUpdate = true;
      document.body.className = theme.dark || target.day < 0.45 ? 'dark' : ''; // theme.dark: 배경이 항상 어두운 테마
      pageTo.set(pageColor(w)); document.documentElement.style.setProperty('--void', pageColor(w)); // 캔버스가 닿지 않는 가장자리도 같은 색으로
      if (!now) { now = {}; scene.background.copy(pageTo); for (n in target) now[n] = target[n]; U.uWind.value.set(windTo[0], windTo[1]); }
      drawUI(w);
      if (String(gap()) !== fitted) resize(); // 특보가 늘거나 줄어 카드 높이가 바뀌었을 때
    }

    /* ---- 색 ---- */
    function pageColor(w) {
      var p = theme.page[w.kind];
      if (target.day < 0.45) return p[1]; // 글자색(body.dark)과 같은 기준으로 바꿔 항상 읽히게 한다
      return target.gold > 0.35 && !target.gray ? (w.hour < 12 ? theme.dawn : theme.dusk) : p[0];
    }
    function C(h) { return new T.Color(h); }
    // 순서: 낮, 흐림, 일출몰, 밤, 흐린 밤
    var SKY_TOP = [C('#5fabe0'), C('#8796a3'), C('#7486bb'), C('#0c1431'), C('#171d2c')];
    var SKY_LOW = [C('#cfe9f4'), C('#c3ccd2'), C('#ffb581'), C('#2c3c69'), C('#363e50')];
    var WHITE = C('#ffffff'), WARM = C('#ffc890'), MOONLIGHT = C('#8fa6e0'), HEMI_N = C('#6f82bb');
    var CLOUD_G = C('#7f8a96'), CLOUD_N = C('#56617f'), CLOUD_W = C('#ffd9bd');
    var t1 = new T.Color(), t2 = new T.Color();
    function blend(out, p) {
      var g = Math.min(1, now.gray);
      t2.copy(p[0]).lerp(p[1], g).lerp(p[2], now.gold * (1 - g * 0.8) * 0.85);
      out.copy(p[3]).lerp(p[4], g).lerp(t2, now.day);
    }

    /* ---- 카메라 ---- */
    var W = 1, H = 1, spin = 0, vel = 0, dragging = false, lastX = 0;
    var SPIN_KEY = 'diorama-spin', auto = get(SPIN_KEY) === '1', turn = 0; // turn: 자동 회전 속도(rad/s)
    var SIZES = { small: ['작게', 0.9], normal: ['기본', 1], large: ['크게', 1.1], xlarge: ['아주 크게', 1.2] }, textSize = SIZES.hasOwnProperty(get(SIZE_KEY)) ? get(SIZE_KEY) : 'normal';
    function limit(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    /* 홈 화면에서 실행한 최신 iPhone은 상태 표시줄 높이만큼 창 높이를 짧게 알려 줘 화면 아래가 빈다.
       화면 전체 높이와의 차이가 그 정도일 때만 채운다(분할 화면은 건드리지 않는다) */
    function fullHeight() {
      var w = window.innerWidth, h = window.innerHeight, sw = screen.width, sh = screen.height, full = w === sw ? sh : w === sh ? sw : h;
      return navigator.standalone && full > h && full - h < 100 ? full : h;
    }
    // 폰은 카드와 시간별 날씨 사이를 재서 큐브를 채운다. 내용이 없을 때는 0
    function gap() {
      if (W >= H || W > 600 || $('detail').hidden) return 0;
      return [Math.round($('card').getBoundingClientRect().bottom), Math.round($('hours').getBoundingClientRect().top)];
    }
    var fitted = '0';
    function resize() {
      W = window.innerWidth; H = fullHeight();
      var root = document.documentElement, short = H - window.innerHeight, safe = getComputedStyle($('safe')), room = theme.room; // 테마가 글자를 키우면 그만큼 큐브 자리를 옮긴다
      root.style.height = document.body.style.height = short ? H + 'px' : '';
      var wide = W >= H, phone = !wide && W <= 600, tan = Math.tan(camera.fov * Math.PI / 360);
      var bar = Math.max(navigator.standalone ? 20 : 0, parseFloat(safe.paddingTop) || 0), foot = Math.max(0, (parseFloat(safe.paddingBottom) || 0) - 14);
      // 노치가 있는 기기는 상태 표시줄 아래 36px까지 뿌옇게 번진다. 테마가 비운 위 여백으로 모자라는 만큼 더 내린다
      if (bar > 20) bar += Math.max(0, 36 - (room ? H * room.top : 0));
      root.style.setProperty('--top', bar + 'px'); root.style.setProperty('--foot', foot + 'px'); root.style.setProperty('--foot-fixed', foot - short + 'px');
      // 글자는 창 크기에 비례하고(css의 rem), 큐브는 글자를 뺀 나머지 영역을 채운다
      var s = wide ? limit(Math.min(W / 1024, H / 690), 0.8, 1.6) : phone ? limit(Math.min(W / 390, H / 760), 0.85, 1.2) : limit(Math.min(W / 768, H / 940), 0.8, 1.6);
      // 설정의 글자 크기. 폰은 폭이 모자라 키우지 않고, 낮은 창에서는 왼쪽 카드가 화면을 넘지 않는 만큼만 키운다
      var size = SIZES[textSize][1], stack;
      if (phone) size = Math.min(size, 1);
      if (wide) size = Math.min(size, Math.max(1, (H * 0.96 - bar - 8) / ((H <= 480 ? 470 : 620) * s)));
      s *= size; stack = !wide && !phone && size > 1;
      document.documentElement.classList.toggle('stack', stack);
      document.documentElement.style.fontSize = 16 * s + 'px';
      var x0 = wide ? 236 * s : 0, x1 = wide ? W - 215 * s : W, y0 = bar + (wide ? 28 : phone ? 280 : 258) * s, y1 = H - 12 - foot - (wide ? 92 : phone ? 232 : 112) * s;
      if (room) { y0 += H * room.top + (wide ? 0 : room.card * s); if (wide) x0 += room.left * s; }
      if (stack) y0 += 135 * s;
      var g = gap(); fitted = String(g);
      if (g) { y0 = g[0] + 14; y1 = g[1] - 10; }
      // 회전과 원근을 포함한 큐브의 폭은 19.4, 높이는 17
      var unit = Math.max(3, Math.min((x1 - x0) / 19.4, (y1 - y0) / 17)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, D = H / unit / 2 / tan + 2;
      renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
      camera.aspect = W / H; camera.userData.dist = D; camera.near = Math.max(1, D - 30); camera.far = D + 60;
      view.cx = cx; view.cy = cy; view.px = H * ratio / 2 / tan; frame();
    }
    // 두 손가락 확대: 손가락 사이 지점을 중심으로 커지고, 손을 떼면 원래 크기로 돌아온다
    var ZOOM_MAX = 3.5, view = { cx: 0, cy: 0, px: 1, zoom: 1, x: 0, y: 0 }, pinch = null, wheelAt = -9; // x, y: 확대 중 큐브 중심이 밀린 거리(px)
    function frame() {
      camera.zoom = view.zoom;
      camera.setViewOffset(W, H, W / 2 - view.cx - view.x, H / 2 - view.cy - view.y, W, H);
      snow.material.uniforms.uPx.value = drift.material.uniforms.uPx.value = view.px * view.zoom;
      var o = (1 - 0.9 * clamp01((view.zoom - 1) / 0.4)).toFixed(2); // 커진 큐브와 글자가 겹쳐 보이지 않게
      if (o !== view.o) { view.o = o; ['now', 'week', 'hours', 'credits'].forEach(function (id) { $(id).style.opacity = o; }); }
    }
    function zoomTo(z, x, y, ax, ay) { // 큐브 위의 점 a가 화면의 (x, y)에 오게 한다
      view.zoom = limit(z, 1, ZOOM_MAX); view.x = x - ax * view.zoom - view.cx; view.y = y - ay * view.zoom - view.cy; frame();
    }
    function anchor(x, y) { return [(x - view.cx - view.x) / view.zoom, (y - view.cy - view.y) / view.zoom]; }
    function fingers(e) {
      var a = e.targetTouches[0], b = e.targetTouches[1], dx = a.clientX - b.clientX, dy = a.clientY - b.clientY;
      return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.max(20, Math.sqrt(dx * dx + dy * dy)) };
    }
    function touch(e) { // 손가락 수가 바뀔 때마다
      var n = e.targetTouches.length, was = pinch, f;
      pinch = null;
      if (n > 1) { f = fingers(e); dragging = false; vel = 0; pinch = { k: view.zoom / f.d, a: anchor(f.x, f.y) }; }
      else if (n && (was || !dragging)) down(e.targetTouches[0].clientX);
      else if (!n) up();
    }
    function down(x) { dragging = true; lastX = x; vel = 0; }
    function move(x) { if (!dragging) return; vel = (x - lastX) * 0.006; spin -= vel; lastX = x; }
    function up() { dragging = false; }
    var cv = $('stage'); // iOS 12에는 Pointer Events가 없다
    cv.addEventListener('touchstart', touch); cv.addEventListener('touchend', touch); cv.addEventListener('touchcancel', touch);
    cv.addEventListener('touchmove', function (e) {
      e.preventDefault();
      if (!pinch) return move(e.targetTouches[0].clientX);
      if (e.targetTouches.length > 1) { var f = fingers(e); zoomTo(f.d * pinch.k, f.x, f.y, pinch.a[0], pinch.a[1]); }
    }, { passive: false });
    // iOS는 user-scalable=no를 무시하고 페이지를 확대하므로 직접 막는다
    ['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
    // PC에서는 휠로 확대하고, 휠을 멈추면 돌아온다
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      var a = anchor(e.clientX, e.clientY); wheelAt = time;
      zoomTo(view.zoom * Math.exp(-limit(e.deltaY * (e.deltaMode ? 30 : 1), -100, 100) * (e.ctrlKey ? 0.01 : 0.003)), e.clientX, e.clientY, a[0], a[1]);
    }, { passive: false });
    cv.addEventListener('mousedown', function (e) { down(e.clientX); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); }); window.addEventListener('mouseup', up);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 350); });

    /* ---- 매 프레임 ---- */
    var time = 0;
    function step(dt) {
      var k, e = 1 - Math.exp(-dt * 1.6), wv = U.uWind.value;
      time += dt; U.uTime.value = time;
      for (k in target) now[k] += (target[k] - now[k]) * e;
      wv.x += (windTo[0] - wv.x) * e; wv.y += (windTo[1] - wv.y) * e;
      bolt.update(dt, now.thunder > 0.5);
      var g = Math.min(1, now.gray), day = now.day, fl = bolt.flash;
      U.uNight.value = 1 - day; U.uSnow.value = now.cover; U.uWet.value = now.wet; U.uRain.value = now.rain; U.uIce.value = now.ice;
      U.uLight.value = 0.28 + 0.72 * day * (1 - 0.22 * g);
      blend(U.uSkyTop.value, SKY_TOP); blend(U.uSky.value, SKY_LOW);
      U.uSkyTop.value.lerp(WHITE, fl * 0.45);
      scene.background.lerp(pageTo, e);
      back.material.uniforms.uClear.value = 1 - g;

      hemi.color.copy(HEMI_N).lerp(WHITE, day); hemi.intensity = 0.42 + 0.28 * day + 0.06 * g * day + fl * 0.8;
      sun.color.copy(MOONLIGHT).lerp(t1.copy(WHITE).lerp(WARM, now.gold * (1 - g)), day);
      sun.intensity = (0.24 + 0.34 * day) * (1 - 0.62 * g);

      clouds.material.color.copy(CLOUD_N).lerp(t1.copy(WHITE).lerp(CLOUD_W, now.gold).lerp(CLOUD_G, g * (now.snow > 0.3 ? 0.5 : 0.95)), day);
      clouds.material.emissive.copy(clouds.material.color).multiplyScalar(0.3 + 0.1 * day * (1 - g) + fl * 0.4);
      var blow = 0.9 + now.wind; clouds.update(dt, now.cloud, wv.x * blow, wv.y * blow, spin - 0.46);
      var clear = clamp01(1 - g * 1.4);
      sol.ball.material.opacity = clear; sol.halo.material.opacity = clear * (0.82 + 0.1 * Math.sin(time * 0.5));
      moon.ball.material.opacity = clear * (1 - day); moon.halo.material.opacity = 0.55 * clear * (1 - day);

      rain.visible = now.rain > 0.02; snow.visible = now.snow > 0.02; drift.visible = now.petals > 0.02;
      wind.visible = now.wind > 0.03; fog.visible = now.fog > 0.02;
      var su = snow.material.uniforms, du = drift.material.uniforms;
      su.uAmount.value = now.snow; var sb = dt * (0.1 + 0.15 * now.wind), db = dt * (0.2 + 0.3 * now.wind);
      su.uShift.value.x = (su.uShift.value.x + wv.x * sb) % 1; su.uShift.value.y = (su.uShift.value.y + wv.y * sb) % 1;
      du.uAmount.value = now.petals; du.uShift.value.x = (du.uShift.value.x + wv.x * db) % 1; du.uShift.value.y = (du.uShift.value.y + wv.y * db) % 1;
      var wu = wind.material.uniforms; wu.uAmount.value = now.wind; wu.uFade.value = Math.min(1, now.wind * 8) * (0.55 + 0.35 * day);
      wu.uRun.value = (wu.uRun.value + dt * (0.06 + 0.16 * now.wind)) % 1;
      fog.amount.value = now.fog;
      showcase.label.material.opacity = 0.85 + 0.15 * day;

      if (decor) decor.update(time, dt, { day: day, px: view.px * view.zoom });

      turn += ((auto ? 0.07 : 0) - turn) * e; // 한 바퀴에 약 90초
      if (!pinch && view.zoom + Math.abs(view.x) + Math.abs(view.y) !== 1 && time - wheelAt > 0.6) {
        var ease = Math.exp(-dt * 7);
        view.zoom = 1 + (view.zoom - 1) * ease; view.x *= ease; view.y *= ease;
        if (view.zoom < 1.002 && Math.abs(view.x) + Math.abs(view.y) < 0.5) { view.zoom = 1; view.x = view.y = 0; }
        frame();
      }
      if (!dragging && !pinch) { spin += turn * dt - vel; vel *= Math.exp(-dt * 3); }
      var az = -0.46 + spin, el = 0.39, D = camera.userData.dist;
      camera.position.set(Math.sin(az) * Math.cos(el) * D, 3.05 + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D);
      camera.lookAt(0, 3.05, 0);
      renderer.render(scene, camera);
    }

    // 30fps로 제한하고, 기기가 따라오지 못하면 해상도를 단계적으로 낮춘다
    var last = 0, acc = 0, frames = 0;
    function loop(ts) {
      requestAnimationFrame(loop);
      var d = ts - last;
      if (d < FRAME - 4) return;
      last = ts;
      if (d < 500) {
        acc += d; frames++;
        if (frames === 90) {
          if (acc / frames > 44 && ratio > 0.75) { ratio = Math.max(0.75, ratio - 0.25); resize(); }
          acc = frames = 0;
        }
      }
      step(Math.min(d, 100) / 1000);
    }

    /* ---- UI ---- */
    var FULL = '<path d="M7 17h10a4 4 0 0 0 .5-7.9A5.5 5.5 0 0 0 7 8.6 4.2 4.2 0 0 0 7 17z"/>';
    var HIGH = '<path d="M7 14h10a3.6 3.6 0 0 0 .4-7.1A5 5 0 0 0 7.6 6.3 3.9 3.9 0 0 0 7 14z"/>';
    var ICON = {
      clear: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
      night: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
      partly: FULL, overcast: FULL,
      drizzle: HIGH + '<path d="M9 18v1M15 18v1"/>',
      rain: HIGH + '<path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
      thunder: HIGH + '<path d="M13 15l-3 4h4l-2 3"/>',
      snow: HIGH + '<path d="M8 18v.01M12 18v.01M16 18v.01M10 21v.01M14 21v.01"/>',
      fog: HIGH + '<path d="M6 18h12M8 21h8"/>'
    };
    ICON.partlyNight = FULL;
    function icon(k) { return theme.icons && theme.icons[k] || ICON[k]; }
    // 현재 날씨의 큰 그림은 테마가 정한다. 돌려주는 값은 theme.weather의 이름
    function picture(w) {
      var night = w.hour < w.sunrise - 0.3 || w.hour > w.sunset + 0.3; // 장면의 해가 사라지는 때와 맞춘다
      if (w.kind === 'clear') return night ? 'night' : w.label === '대체로 맑음' ? 'mostly' : 'clear';
      if (w.label === LABEL.windy) return 'windy';
      return night && w.kind === 'partly' ? 'overcast' : night && w.kind === 'drizzle' ? 'rain' : w.kind;
    }
    var DIRS = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
    function deg(v) { return (Math.round(v) || 0) + '°'; }
    function hm(d) { var m = d.getUTCMinutes(); return d.getUTCHours() + ':' + (m < 10 ? '0' : '') + m; }
    var DAYS = ['일', '월', '화', '수', '목', '금', '토'];
    // 환경부 예보 등급의 상한(㎍/㎥)
    var GRADE = ['좋음', '보통', '나쁨', '매우 나쁨'], DOT = ['#2f8fe0', '#3aa865', '#e8912d', '#d9483b'];
    function dust(v, top) {
      if (typeof v !== 'number') return L('정보 없음');
      v = Math.round(v); var g = v <= top[0] ? 0 : v <= top[1] ? 1 : v <= top[2] ? 2 : 3;
      return '<i style="background:' + DOT[g] + '"></i>' + L(GRADE[g]) + ' ' + v;
    }
    function drawAir() {
      var a = Weather.cachedAir(city) || {};
      $('pm10').innerHTML = dust(a.pm10, [30, 80, 150]); $('pm25').innerHTML = dust(a.pm25, [15, 35, 75]);
      // 출처와 측정소는 설정 창에 적는다
      $('source').textContent = L(window.DIORAMA_PROXY ? '날씨: 기상청 · 미세먼지: 한국환경공단 에어코리아 · 해외/주간: Open-Meteo (CC BY 4.0)' : '날씨: Open-Meteo (CC BY 4.0) · 미세먼지: CAMS 추정');
      $('station').textContent = a.station ? L('미세먼지') + ' ' + L('측정소') + ': ' + a.station + (a.fallback ? ' (' + L('인근') + ')' : '') + ' ' + a.dataTime.slice(11) : '';
    }
    // 특보 기준에 드는 예보. 3시간 넘게 갱신하지 못했으면 '해당 없음'으로 오해하지 않도록 정보 없음으로 둔다
    function alertRows() {
      if (!weather.alerts || Date.now() - weather.alertsAt > 3 * 3600000) return '<li>' + L('정보 없음') + '</li>';
      if (!weather.alerts.length) return '<li>' + L('해당 없음') + '</li>';
      var t = cityTime().toISOString();
      return weather.alerts.map(function (a) {
        var h = a.time && +a.time.slice(11, 13), when = '';
        if (a.time) when = a.time.slice(0, 13) <= t.slice(0, 13) ? L('지금') : (a.time.slice(0, 10) > t.slice(0, 10) ? L('내일') + ' ' : '') + (lang === 'en' ? h + ':00' : h + '시부터');
        // 영어로 강풍은 'Windy'라서 특보 이름은 따로 쓴다
        return '<li class="on"><i style="background:' + (a.level === 2 ? DOT[3] : DOT[2]) + '"></i>' + (lang === 'en' ? (a.type === '강풍' ? 'Strong wind' : L(a.type)) + ' ' : a.type) + L(a.level === 2 ? '경보' : '주의보') + (when ? '<span>' + when + '</span>' : '') + '</li>';
      }).join('');
    }
    function weekRow(d, today) {
      var p = d.date.split('-'), wd = new Date(Date.UTC(+p[0], p[1] - 1, +p[2])).getUTCDay();
      return '<li><span>' + L(d.date === today ? '오늘' : DAYS[wd]) + '</span><svg viewBox="0 0 24 24" role="img" aria-label="' + L(d.label) + '">' + icon(d.kind) + '</svg><em>' +
        (typeof d.pop === 'number' ? d.pop + '%' : '') + '</em><b>' + deg(d.hi) + '</b><small>/</small><u>' + deg(d.lo) + '</u></li>';
    }
    // 남반구에서는 같은 계절이 반년 뒤에 온다
    function halfYear(m) { return String((+m + 5) % 12 + 1); }
    function value(b) { var v = b.getAttribute('data-v'); return city.south && b.parentNode.getAttribute('data-key') === 'month' ? halfYear(v) : v; }
    function isPreview() { return !!(preview.weather || preview.month || preview.hour); }

    function drawUI(w) {
      var p = isPreview(), s = '';
      $('city').textContent = cityName(city); $('cityEn').textContent = lang === 'en' ? '' : english(city); document.title = L('날씨 디오라마') + ' · ' + cityName(city); $('clock').textContent = preview.hour ? hm(new Date(w.hour * 3600000)) : hm(cityTime());
      if (weather || p) { $('temp').textContent = deg(w.temp); $('emoji').innerHTML = theme.weather[picture(w)]; $('cond').textContent = L(w.label || LABEL[w.kind]); }
      $('detail').hidden = $('alert').hidden = !weather || p; $('card').className = !weather || p ? 'bare' : '';
      $('hours').style.visibility = $('week').style.visibility = weather && !p ? 'visible' : 'hidden';
      if (weather) {
        $('hilo').textContent = deg(w.hi) + ' / ' + deg(w.lo); $('feels').textContent = deg(w.feels);
        $('wind').textContent = L(DIRS[Math.round(w.windDir / 45) % 8]) + (lang === 'en' ? ' ' : '풍 ') + w.wind.toFixed(1) + ' m/s'; $('humid').textContent = typeof w.humidity === 'number' ? Math.round(w.humidity) + '%' : '–';
        var at = $('hours').scrollLeft; // 옆으로 밀어 둔 자리를 지킨다
        $('hours').innerHTML = w.hours.map(function (h) {
          return '<li><span>' + h.hour + (lang === 'en' ? ':00' : '시') + '</span><svg viewBox="0 0 24 24">' + icon(h.kind === 'clear' && !h.day ? 'night' : h.kind === 'partly' && !h.day ? 'partlyNight' : h.kind) + '</svg><b>' + deg(h.temp) + '</b></li>';
        }).join('');
        $('hours').scrollLeft = at;
        var today = cityTime().toISOString().slice(0, 10);
        $('week').innerHTML = (weather.days || []).filter(function (d) { return d.date >= today; }).map(function (d) { return weekRow(d, today); }).join('');
        $('alerts').innerHTML = alertRows();
        if (weather.source === 'kma') { // 받은 때가 아니라 관측한 때를 적는다. 정상이면 관측 뒤 1시간 10분 안에 바뀐다
          s = weather.time.slice(11); s = lang === 'en' ? 'Observed ' + s : s + ' 관측';
          if (live && Date.now() - Date.parse(weather.time + ':00+09:00') > 100 * 60000) s = L('갱신 지연') + ' · ' + s;
        } else {
          s = hm(new Date(weather.at + weather.offset * 1000)); s = (weather.fallback ? 'Open-Meteo · ' : '') + (lang === 'en' ? 'Updated ' + s : s + ' 업데이트');
        }
        s = (live ? '' : L('연결 안 됨') + ' · ') + s;
      }
      drawAir();
      var d = weather && typeof w.diff === 'number' ? Math.round(w.diff) || 0 : null;
      $('diff').hidden = p || d === null;
      if (d !== null) $('diff').textContent = !d ? L('어제와 비슷') : lang === 'en' ? Math.abs(d) + '° ' + (d > 0 ? 'warmer' : 'colder') + ' than yesterday' : '어제보다 ' + Math.abs(d) + '° ' + (d > 0 ? '높음' : '낮음');
      $('credits').hidden = p || !weather;
      if (weather) $('credits').textContent = L('출처') + ': ' + (weather.source === 'kma' ? [L('기상청'), L('에어코리아'), 'Open-Meteo'] : Weather.korean(city) ? ['Open-Meteo', L('에어코리아')] : ['Open-Meteo', 'CAMS']).join(' · ');
      $('status').textContent = p ? L('미리보기 화면입니다') : s;
      [].forEach.call(document.querySelectorAll('.row button[data-v]'), function (b) {
        b.className = String(preview[b.parentNode.getAttribute('data-key')]) === value(b) ? 'on' : '';
      });
    }

    // force: 사용자가 직접 누르거나 도시를 골랐을 때. 새 발표분이 없으면 이때도 저장된 값을 쓴다
    var asked = 0;
    function refresh(force) {
      var mine = ++asked; // 뒤에 다른 요청이 시작되면 이 응답은 버린다
      $('status').textContent = L('업데이트 중');
      Weather.loadAir(city, force, function () { if (mine === asked) drawAir(); });
      Weather.load(city, force, function (w, ok) {
        if (mine !== asked) return;
        live = ok; if (w) weather = w;
        apply();
        if (!w && !isPreview()) $('cond').textContent = L('날씨를 불러오지 못했습니다');
      });
    }
    function tick() { if (Weather.due(city)) refresh(false); }

    function choose(id) {
      if (+preview.month && !city.south !== !Cities[id].south) preview.month = halfYear(preview.month); // 고른 계절을 유지한다
      city = Cities[id]; tab = city.continent; weather = Weather.cached(city); live = true; now = null; // 전환 애니메이션 없이 바로 새 도시 날씨로
      put(CITY_KEY, id); $('hours').scrollLeft = 0;
      if (query.city) { // 새로고침했을 때 주소의 도시로 되돌아가지 않도록
        delete query.city;
        var rest = Object.keys(query).map(function (k) { return k + '=' + query[k]; }).join('&');
        history.replaceState(null, '', location.pathname + (rest ? '?' + rest : ''));
      }
      if (!weather) { $('temp').textContent = '–'; $('emoji').textContent = ''; $('cond').textContent = L('날씨를 불러오는 중'); }
      markCity(); apply(); refresh(true);
    }
    function markCity() {
      [].forEach.call($('cities').querySelectorAll('[data-id]'), function (b) {
        var on = b.getAttribute('data-id') === city.id;
        b.className = on ? 'on' : ''; b.setAttribute('aria-selected', on);
      });
    }
    var fillCities, tab = city.continent;
    // 도시 콤보박스: 위는 대륙, 세로는 국가, 가로는 도시
    (function () {
      var box = $('cities'), btn = $('btnCity');
      fillCities = function () {
        var region = '', seen = {}, html = '<nav>';
        Object.keys(Cities).forEach(function (id) {
          var c = Cities[id].continent;
          if (!seen[c]) { seen[c] = 1; html += '<button type="button" data-tab="' + c + '" aria-pressed="' + (c === tab) + '">' + L(c) + '</button>'; }
        });
        html += '</nav>';
        Object.keys(Cities).forEach(function (id) {
          var c = Cities[id];
          if (c.continent !== tab) return;
          if (c.country !== region) { html += (region ? '</p></div>' : '') + '<div role="group" aria-label="' + L(c.country) + '"><b>' + L(c.country) + '</b><p>'; region = c.country; }
          html += '<button type="button" role="option" data-id="' + id + '">' + cityName(c) + (lang === 'en' ? '' : '<small>' + english(c) + '</small>') + '</button>';
        });
        box.innerHTML = html + '</p></div>'; markCity();
      };
      function open(on) {
        box.hidden = !on; btn.setAttribute('aria-expanded', on);
        if (on) { $('panel').hidden = true; showSettings(false); if (tab !== city.continent) { tab = city.continent; fillCities(); } box.querySelector('.on').focus(); }
      }
      function outside(e) { if (!box.hidden && !box.contains(e.target) && !btn.contains(e.target)) open(false); }
      btn.onclick = function () { open(box.hidden); };
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'), id = b && b.getAttribute('data-id'), t = b && b.getAttribute('data-tab');
        if (t) { tab = t; fillCities(); box.scrollTop = 0; box.querySelector('[aria-pressed=true]').focus(); return; }
        if (!id) return;
        open(false); btn.focus();
        if (id !== city.id) choose(id);
      });
      document.addEventListener('touchstart', outside); document.addEventListener('mousedown', outside);
      document.addEventListener('keydown', function (e) { // 방향키로 격자 이동, Esc로 닫기
        if (box.hidden) return;
        if (e.key === 'Escape') { open(false); btn.focus(); return; }
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], a = document.activeElement, best = null, min = 1e9;
        if (!d || !box.contains(a)) return;
        e.preventDefault();
        var r = a.getBoundingClientRect();
        [].forEach.call(box.querySelectorAll('button'), function (b) {
          var q = b.getBoundingClientRect(), x = q.left - r.left, y = q.top - r.top, along = x * d[0] + y * d[1], off = Math.abs(x * d[1]) + Math.abs(y * d[0]);
          if (along > 1 && (d[1] || off < 1) && along * 4 + off < min) { min = along * 4 + off; best = b; }
        });
        if (best) best.focus();
      });
    })();

    function drawSpin() { $('btnSpin').setAttribute('aria-checked', auto); }
    $('btnSpin').onclick = function () {
      auto = !auto; drawSpin();
      put(SPIN_KEY, auto ? '1' : '0');
    };
    drawSpin();
    $('btnRefresh').onclick = function () { refresh(true); };
    $('hours').addEventListener('wheel', function (e) { if (!e.deltaX) this.scrollLeft += e.deltaY; }); // PC의 세로 휠로도 옆으로 민다
    $('btnPreview').onclick = function () { showSettings(false); $('panel').hidden = !$('panel').hidden; };

    /* ---- 설정 ---- */
    function showSettings(on) { $('settings').hidden = !on; $('btnSettings').setAttribute('aria-expanded', on); }
    function drawSettings() {
      var html = '<option value="">' + L('마지막에 본 도시') + '</option>', region = '';
      Object.keys(Cities).forEach(function (id) {
        var c = Cities[id];
        if (c.country !== region) { html += (region ? '</optgroup>' : '') + '<optgroup label="' + L(c.continent) + ' · ' + L(c.country) + '">'; region = c.country; }
        html += '<option value="' + id + '">' + cityName(c) + '</option>';
      });
      $('home').innerHTML = html + '</optgroup>'; $('home').value = Cities.hasOwnProperty(get(HOME_KEY)) ? get(HOME_KEY) : '';
      $('theme').innerHTML = Themes.list().map(function (t) { return '<option value="' + t.id + '">' + (lang === 'en' ? t.nameEn : t.name) + '</option>'; }).join(''); $('theme').value = theme.id;
      $('size').innerHTML = Object.keys(SIZES).map(function (k) { return '<option value="' + k + '">' + L(SIZES[k][0]) + '</option>'; }).join(''); $('size').value = textSize;
      $('swPreview').setAttribute('aria-checked', canPreview); $('btnPreview').hidden = !canPreview;
      [].forEach.call($('langs').children, function (b) {
        var on = b.getAttribute('data-lang') === lang; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on);
      });
    }
    function drawLanguage() {
      document.documentElement.lang = lang;
      [].forEach.call(document.querySelectorAll('[data-t]'), function (n) { n.textContent = L(n.getAttribute('data-t')); });
      [].forEach.call(document.querySelectorAll('[data-ta]'), function (n) { n.setAttribute('aria-label', L(n.getAttribute('data-ta'))); if (n.className === 'icon') n.title = L(n.getAttribute('data-ta')); });
      if (!weather) $('cond').textContent = L('날씨를 불러오는 중');
      fillCities(); drawSettings();
    }
    $('btnSettings').onclick = function () { $('panel').hidden = true; showSettings($('settings').hidden); };
    $('langs').addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-lang');
      if (!v || v === lang) return;
      lang = v; put(LANG_KEY, v); drawLanguage(); apply();
    });
    $('home').onchange = function () { put(HOME_KEY, this.value); };
    $('size').onchange = function () { textSize = this.value; put(SIZE_KEY, textSize); resize(); };
    $('theme').onchange = function () { setTheme(Themes.choose(this.value)); resize(); apply(); scene.background.copy(pageTo); };
    $('swPreview').onclick = function () {
      canPreview = !canPreview; put(PREVIEW_KEY, canPreview ? '1' : '0');
      if (!canPreview) { preview = {}; $('panel').hidden = true; apply(); }
      drawSettings();
    };
    function outsideSettings(e) { if (!$('settings').hidden && !$('settings').contains(e.target) && !$('btnSettings').contains(e.target)) showSettings(false); }
    document.addEventListener('touchstart', outsideSettings); document.addEventListener('mousedown', outsideSettings);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('settings').hidden) { showSettings(false); $('btnSettings').focus(); } });
    $('btnLive').onclick = function () { preview = {}; $('panel').hidden = true; apply(); };
    $('panel').addEventListener('click', function (e) {
      if (!e.target.getAttribute('data-v')) return;
      var v = value(e.target), key = e.target.parentNode.getAttribute('data-key');
      preview[key] = String(preview[key]) === v ? undefined : v; apply();
    });

    weather = Weather.cached(city); live = true;
    setTheme(theme); drawLanguage(); resize(); apply(); refresh(true);
    setInterval(function () { apply(); tick(); }, 60000); // 시계와 해 위치, 새 발표분 확인
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { apply(); tick(); }
    });
    requestAnimationFrame(loop);
    window.__diorama = { step: step, info: renderer.info }; // 콘솔 점검용
  }
})();
