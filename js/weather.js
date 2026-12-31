/* 날씨 조회와 캐시.
   한국 도시: 현재 날씨와 시간별 예보는 기상청, 미세먼지는 에어코리아(둘 다 proxy/를 거친다). 7일 예보, 일출·일몰, 적설, 특보 추정은 Open-Meteo.
   해외 도시: 모두 Open-Meteo. API 키가 필요 없고 CORS를 허용하므로 바로 호출한다.
   프록시 주소(index.html의 DIORAMA_PROXY)가 비어 있으면 한국 도시도 Open-Meteo를 쓴다. */
(function () {
  'use strict';
  var KEY = 'diorama-weather-', AIR = 'diorama-air-', KMA = 'diorama-kma-', AIRKOREA = 'diorama-airkorea-';
  var MIN = 60000, HOUR = 60 * MIN, KST = 9 * HOUR;
  var PROXY = (window.DIORAMA_PROXY || '').replace(/\/+$/, '');

  // WMO weather code -> 장면 종류
  function classify(code) {
    if (code <= 1) return ['clear', code === 0 ? '맑음' : '대체로 맑음'];
    if (code === 2) return ['partly', '구름 조금'];
    if (code === 3) return ['overcast', '흐림'];
    if (code === 45 || code === 48) return ['fog', '안개'];
    if (code === 56 || code === 57 || code === 66 || code === 67) return ['rain', '어는 비'];
    if (code >= 51 && code <= 55) return ['drizzle', '이슬비'];
    if (code === 61 || code === 80) return ['rain', '약한 비'];
    if (code === 65 || code === 82) return ['rain', '강한 비'];
    if (code === 63 || code === 81) return ['rain', '비'];
    if (code === 75 || code === 86) return ['snow', '많은 눈'];
    if ((code >= 71 && code <= 77) || code === 85) return ['snow', '눈'];
    if (code >= 95) return ['thunder', '뇌우'];
    return ['overcast', '흐림'];
  }

  function hourOf(iso) { return +iso.slice(11, 13) + (+iso.slice(14, 16)) / 60; }

  function days(d) {
    return d.time.map(function (t, i) {
      var k = classify(d.weather_code[i]);
      return { date: t, kind: k[0], label: k[1], hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i], pop: d.precipitation_probability_max[i] };
    });
  }

  /* 기상청 특보 발표 기준을 앞으로 24시간 예보에 적용한 추정. 공식 특보가 아니다.
     기준이 여러 지점의 실측이나 해상 관측에 달린 건조, 풍랑, 태풍, 황사는 다루지 않는다.
     반환: [{ type, level: 1 주의보 | 2 경보, time: 기준에 처음 닿는 예보 시각(ISO), 없으면 하루 단위 }] */
  function alerts(j, i0) {
    var h = j.hourly, d = j.daily, end = Math.min(i0 + 24, h.time.length - 1), month = +d.time[0].slice(5, 7), out = [];
    function sum(a, i, n) { for (var s = 0, k = Math.max(0, i - n + 1); k <= i; k++) s += a[k] || 0; return s; }
    function scan(type, test) { // test(i, 0 주의보 | 1 경보)
      for (var level = 2; level > 0; level--) for (var i = i0; i <= end; i++) if (test(i, level - 1)) { out.push({ type: type, level: level, time: h.time[i] }); return; }
    }
    function twoDays(type, a, limit, sign) { // 이틀 연속
      for (var level = 2; level > 0; level--) if ([0, 1].every(function (i) { return typeof a[i] === 'number' && a[i] * sign >= limit[level - 1] * sign; })) { out.push({ type: type, level: level }); return; }
    }
    scan('호우', function (i, k) { return sum(h.precipitation, i, 3) >= [60, 90][k] || sum(h.precipitation, i, 12) >= [110, 180][k]; });
    scan('대설', function (i, k) { return sum(h.snowfall, i, 24) >= [5, 20][k]; });
    scan('강풍', function (i, k) { return h.wind_speed_10m[i] >= [14, 21][k] || h.wind_gusts_10m[i] >= [20, 26][k]; });
    twoDays('폭염', d.apparent_temperature_max, [33, 35], 1);
    if (month > 9 || month < 5) twoDays('한파', d.temperature_2m_min, [-12, -15], -1);
    return out.sort(function (a, b) { return b.level - a.level; });
  }

  /* 어제(past_days=1)를 떼어 내고 시각별로 하루 전 같은 시각과의 기온 차이를 돌려준다. { 'YYYY-MM-DDTHH': 도 }
     기상청 실황과 Open-Meteo는 기준 지점이 달라 섞어서 빼지 않고, 양쪽 모두 Open-Meteo 값으로 계산한다 */
  function cutYesterday(j) {
    var today = j.current.time.slice(0, 10), t = j.hourly.time, v = j.hourly.temperature_2m, out = {}, i, now = t.indexOf(j.current.time.slice(0, 13) + ':00');
    for (i = Math.max(24, now - 6); i <= now + 12 && i < t.length; i++) if (typeof v[i] === 'number' && typeof v[i - 24] === 'number') out[t[i].slice(0, 13)] = v[i] - v[i - 24];
    [[j.hourly, today + 'T00:00'], [j.daily, today]].forEach(function (p) {
      var n = p[0].time.indexOf(p[1]), k;
      if (n > 0) for (k in p[0]) p[0][k] = p[0][k].slice(n);
    });
    return out;
  }

  function parse(j) {
    var diffs = cutYesterday(j), c = j.current, k = classify(c.weather_code), start = c.time.slice(0, 13), i0 = 0, hours = [], i;
    for (i = 0; i < j.hourly.time.length; i++) if (j.hourly.time[i].slice(0, 13) === start) i0 = i;
    for (i = 1; i <= 8; i++) {
      var n = i0 + i * 3;
      if (n >= j.hourly.time.length) break;
      hours.push({ hour: +j.hourly.time[n].slice(11, 13), temp: j.hourly.temperature_2m[n],
        kind: classify(j.hourly.weather_code[n])[0], day: j.hourly.is_day[n] === 1 });
    }
    return {
      diffs: diffs, diff: diffs[start],
      kind: k[0], label: k[1], temp: c.temperature_2m, feels: c.apparent_temperature,
      humidity: c.relative_humidity_2m, cloud: c.cloud_cover / 100, precip: c.precipitation,
      wind: c.wind_speed_10m, windDir: c.wind_direction_10m, snowDepth: j.hourly.snow_depth[i0] || 0,
      hi: j.daily.temperature_2m_max[0], lo: j.daily.temperature_2m_min[0],
      sunrise: hourOf(j.daily.sunrise[0]), sunset: hourOf(j.daily.sunset[0]),
      offset: j.utc_offset_seconds, hours: hours, days: days(j.daily), alerts: alerts(j, i0)
    };
  }

  /* ---- 신선도 ---- */
  // 발표 시각은 한국 시간 'YYYY-MM-DDTHH:mm' 문자열이라 그대로 비교한다. proxy/src/schedule.js와 같은 규칙이다
  function kst(ms) { return new Date(ms + KST).toISOString().slice(0, 16); }
  function epoch(iso) { return Date.parse(iso + ':00Z') - KST; }
  function latest(ms) {
    var v = kst(ms - 10 * MIN).slice(0, 14) + '00';
    return {
      ncst: v,
      fcst: kst(ms - 45 * MIN).slice(0, 14) + '30',
      vilage: kst(epoch(v) - (+v.slice(11, 13) + 1) % 3 * HOUR),
      air: kst(ms - 20 * MIN).slice(0, 14) + '00'
    };
  }

  function korean(city) { return !!PROXY && city.country === '한국'; }
  // 실황이 6시간 넘게 지났으면 '현재 날씨'로 쓰지 않고 Open-Meteo로 넘어간다
  function kma(city) { var k = korean(city) && read(KMA + city.id); return k && Date.now() - epoch(k.base.ncst) < 6 * HOUR ? k : null; }

  // 자동 업데이트가 실패한 호출을 1분마다 되풀이하지 않도록 마지막으로 시도한 때를 적어 둔다
  var tried = {}, failed = {};
  function waited(key, ms) { return !(Date.now() - tried[key] < ms); }

  function kmaDue(city, force) {
    var k = kma(city), a = read(AIRKOREA + city.id), want = latest(Date.now()), key = KMA + city.id;
    if (!k || ['ncst', 'fcst', 'vilage'].some(function (n) { return !k.base[n] || k.base[n] < want[n]; })) return force || waited(key, 3 * MIN);
    return (!a || a.dataTime < want.air) && waited(key, force ? MIN : cachedAir(city) ? 15 * MIN : 3 * MIN);
  }
  // 특보 추정은 3시간이 지나면 '정보 없음'이 되므로 그보다 조금 먼저 받는다
  function meteoDue(city, force) {
    var w = read(KEY + city.id), key = KEY + city.id;
    if (w && !w.diffs) w = null; // 어제 기온을 받지 않던 때에 저장한 값
    if (!korean(city)) return force || (!w || Date.now() - w.at > 10 * MIN) && waited(key, 10 * MIN);
    return (!w || Date.now() - w.at > (kma(city) ? 175 : 10) * MIN) && (force || waited(key, 10 * MIN));
  }
  function due(city) { return korean(city) && kmaDue(city) || meteoDue(city); }

  /* ---- 기상청 값을 화면이 쓰는 형태로 ---- */
  /* 장면 종류. PTY: 0 없음, 1 비, 2 비/눈, 3 눈, 4 소나기, 5 빗방울, 6 빗방울/눈날림, 7 눈날림. SKY: 1 맑음, 3 구름많음, 4 흐림
     뇌우: 초단기예보의 낙뢰(LGT)가 있고 비도 올 때만. 뇌우 장면에는 늘 비가 내리기 때문이다.
     안개: 이 API에는 시정이 없다. 습도나 하늘상태만으로는 안개와 그냥 습한 날을 가를 수 없어 fog로 판정하지 않는다. */
  function kmaKind(sky, pty, lgt, temp, rain) {
    if (pty === 3 || pty === 7) return ['snow', '눈'];
    if ((pty === 2 || pty === 6) && temp <= 1) return ['snow', '비 또는 눈'];
    if (pty && lgt > 0) return ['thunder', '뇌우'];
    if (pty === 2 || pty === 6) return ['rain', '비 또는 눈'];
    if (pty === 5) return ['drizzle', '이슬비'];
    if (pty) return ['rain', rain >= 15 ? '강한 비' : rain > 0 && rain < 3 ? '약한 비' : '비'];
    return sky === 1 ? ['clear', '맑음'] : sky === 3 ? ['partly', '구름 많음'] : ['overcast', '흐림'];
  }

  // 기상청 체감온도 공식. 여름(5~9월)은 습구온도, 겨울(10~4월)은 바람으로 계산한다
  function feels(t, rh, ms, month) {
    if (month > 4 && month < 10) {
      if (typeof rh !== 'number') return t;
      var w = t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) + Math.atan(t + rh) - Math.atan(rh - 1.67633) + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) - 4.686035;
      return -0.2442 + 0.55399 * w + 0.45535 * t - 0.0022 * w * w + 0.00278 * w * t + 3;
    }
    if (t > 10 || ms < 1.3) return t; // 공식이 적용되는 범위 밖
    var v = Math.pow(ms * 3.6, 0.16);
    return 13.12 + 0.6215 * t - 11.37 * v + 0.3965 * v * t;
  }

  // k: 프록시 응답, m: Open-Meteo 값(없을 수 있다)
  function merge(k, m) {
    var c = k.current, now = kst(Date.now()), wind = c.wind || 0, seen = c.pty > 0, at = {}, hours = [], i, h, t;
    // 비와 눈은 관측된 것이 있으면 예보보다 먼저 쓴다
    var kind = kmaKind(c.sky, seen ? c.pty : c.fcstPty, c.lgt, c.temp, seen ? c.precip1h : 0);
    var rise = m ? m.sunrise : 6.5, set = m ? m.sunset : 18.5;
    k.hours.forEach(function (x) { at[x.time] = x; });
    for (i = 1; i <= 8; i++) {
      t = kst(epoch(now.slice(0, 13) + ':00') + i * 3 * HOUR); h = at[t];
      if (h) hours.push({ hour: +t.slice(11, 13), temp: h.temp, kind: kmaKind(h.sky, h.pty, h.lgt, h.temp)[0], day: +t.slice(11, 13) >= rise && +t.slice(11, 13) < set });
    }
    // 주간 예보의 오늘도 왼쪽 카드와 같은 기상청 값으로 맞춘다. 강수확률은 오늘 남은 시간 중 가장 높은 값
    var today = now.slice(0, 10), pops = k.hours.filter(function (x) { return x.time.slice(0, 10) === today && x.time.slice(0, 13) >= now.slice(0, 13) && typeof x.pop === 'number'; }).map(function (x) { return x.pop; });
    var week = (m ? m.days : []).map(function (d) {
      return d.date === today ? { date: today, kind: kind[0], label: kind[1], hi: k.hi, lo: k.lo, pop: pops.length ? Math.max.apply(null, pops) : d.pop } : d;
    });
    return {
      diff: m && m.diffs ? m.diffs[k.base.ncst.slice(0, 13)] : undefined,
      source: 'kma', time: k.base.ncst, at: k.at, alertsAt: m ? m.at : 0,
      kind: kind[0], label: kind[1], temp: c.temp, feels: feels(c.temp, c.humidity, wind, +now.slice(5, 7)),
      humidity: c.humidity, cloud: c.sky === 1 ? 0.05 : c.sky === 3 ? 0.6 : 1, precip: c.precip1h || 0,
      wind: wind, windDir: c.windDir || 0, snowDepth: m ? m.snowDepth : 0,
      hi: k.hi, lo: k.lo, sunrise: rise, sunset: set, offset: KST / 1000,
      hours: hours, days: week, alerts: m ? m.alerts : null
    };
  }

  function cached(city) {
    var k = kma(city), m = read(KEY + city.id);
    if (k) return merge(k, m);
    if (m) { m.alertsAt = m.at; m.fallback = korean(city); }
    return m;
  }

  /* ---- 조회 ---- */
  // 새 발표분이 있는 것만 부른다. done(날씨, 최신 여부)는 기상청 값이 먼저 오면 두 번 불릴 수 있다
  function load(city, force, done) {
    var left = 1;
    function next() {
      if (--left) { if (kma(city) && !running[KMA + city.id]) done(cached(city), !failed[KMA + city.id]); return; } // 주간 예보를 기다리지 않는다
      // 기상청 값을 쓸 수 없으면 오래된 Open-Meteo 값으로는 현재 날씨를 대신할 수 없으므로 다시 받는다
      if (korean(city) && !kma(city) && meteoDue(city)) { left = 1; loadMeteo(city, next); return; }
      var k = kma(city);
      done(cached(city), !failed[(k ? KMA : KEY) + city.id]);
    }
    if (korean(city) && kmaDue(city, force)) { left++; loadKma(city, next); }
    if (meteoDue(city, force)) { left++; loadMeteo(city, next); }
    next();
  }

  function loadMeteo(city, done) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + city.lat + '&longitude=' + city.lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m' +
      '&hourly=temperature_2m,weather_code,is_day,snow_depth,precipitation,snowfall,wind_speed_10m,wind_gusts_10m&daily=apparent_temperature_max,sunrise,sunset,temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max' +
      '&timezone=' + encodeURIComponent(city.tz) + '&forecast_days=7&past_days=1&wind_speed_unit=ms';
    request(KEY + city.id, url, function (j) { store(KEY + city.id, parse(j)); }, done);
  }

  function loadKma(city, done) {
    request(KMA + city.id, PROXY + '/api/korea-weather?city=' + city.id, function (j) {
      if (j.source !== 'kma' || typeof j.current.temp !== 'number' || !j.hours.length) throw new Error('format');
      if (j.air) store(AIRKOREA + city.id, j.air); // 없으면 지난 측정값을 3시간까지 쓴다
      store(KMA + city.id, { base: j.base, current: j.current, hours: j.hours, hi: j.hi, lo: j.lo });
    }, done);
  }

  // 미세먼지는 실패해도 날씨 표시에는 영향을 주지 않는다. 한국 도시는 날씨 응답에 함께 온다.
  // 해외 도시는 날씨(10분)와 같은 때에 받도록 1분 짧게 본다
  function loadAir(city, force, done) {
    var key = AIR + city.id, a = read(key);
    if (korean(city)) { if (kmaDue(city, force)) loadKma(city, done); else done(); return; }
    if (!force && (a && Date.now() - a.at <= 9 * MIN || !waited(key, 9 * MIN))) { done(); return; }
    request(key, 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + city.lat + '&longitude=' + city.lon +
      '&current=pm10,pm2_5&timezone=' + encodeURIComponent(city.tz), function (j) {
      store(key, { pm10: j.current.pm10, pm25: j.current.pm2_5 });
    }, done);
  }

  // 응답을 save에 넘기고 끝나면 done을 부른다. 같은 데이터를 이미 받는 중이면 그 결과를 함께 기다린다
  var running = {};
  function request(key, url, save, done) {
    if (running[key]) { running[key].push(done); return; }
    running[key] = [done]; tried[key] = Date.now();
    function finish(ok) {
      var list = running[key];
      if (!list) return;
      delete running[key]; failed[key] = !ok;
      list.forEach(function (f) { f(); });
    }
    var x = new XMLHttpRequest();
    x.open('GET', url);
    x.timeout = 20000; // 프록시가 포털에 다시 시도하는 시간까지 기다린다
    x.onload = function () {
      var ok = false;
      try { if (x.status === 200) { save(JSON.parse(x.responseText)); ok = true; } } catch (e) { ok = false; }
      finish(ok);
    };
    x.onerror = x.ontimeout = function () { finish(false); };
    x.send();
  }

  // 사생활 보호 모드에서는 localStorage에 저장되지 않으므로 메모리에도 둔다
  var memory = {};
  function store(key, v) {
    v.at = Date.now(); memory[key] = JSON.stringify(v);
    try { localStorage.setItem(key, memory[key]); } catch (e) { /* 사생활 보호 모드 */ }
  }
  function read(key) {
    try { return JSON.parse(memory[key] || localStorage.getItem(key)); } catch (e) { return null; }
  }
  function cachedAir(city) { // 3시간이 지난 농도는 보여주지 않는다
    var k = korean(city), a = read((k ? AIRKOREA : AIR) + city.id);
    return a && Date.now() - (k ? epoch(a.dataTime) : a.at) < 3 * HOUR ? a : null;
  }

  window.Weather = { load: load, cached: cached, loadAir: loadAir, cachedAir: cachedAir, due: due, korean: korean };
})();
