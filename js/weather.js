/* Open-Meteo 조회. API 키가 필요 없고 CORS를 허용하므로 정적 호스팅에서 바로 호출한다. */
(function () {
  'use strict';
  var KEY = 'diorama-weather-', AIR = 'diorama-air-';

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

  function parse(j) {
    var c = j.current, k = classify(c.weather_code), start = c.time.slice(0, 13), i0 = 0, hours = [], i;
    for (i = 0; i < j.hourly.time.length; i++) if (j.hourly.time[i].slice(0, 13) === start) i0 = i;
    for (i = 1; i <= 8; i++) {
      var n = i0 + i * 3;
      if (n >= j.hourly.time.length) break;
      hours.push({ hour: +j.hourly.time[n].slice(11, 13), temp: j.hourly.temperature_2m[n],
        kind: classify(j.hourly.weather_code[n])[0], day: j.hourly.is_day[n] === 1 });
    }
    return {
      kind: k[0], label: k[1], temp: c.temperature_2m, feels: c.apparent_temperature,
      humidity: c.relative_humidity_2m, cloud: c.cloud_cover / 100, precip: c.precipitation,
      wind: c.wind_speed_10m, windDir: c.wind_direction_10m, snowDepth: j.hourly.snow_depth[i0] || 0,
      hi: j.daily.temperature_2m_max[0], lo: j.daily.temperature_2m_min[0],
      sunrise: hourOf(j.daily.sunrise[0]), sunset: hourOf(j.daily.sunset[0]),
      offset: j.utc_offset_seconds, hours: hours, days: days(j.daily), alerts: alerts(j, i0)
    };
  }

  function load(city, done) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + city.lat + '&longitude=' + city.lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m' +
      '&hourly=temperature_2m,weather_code,is_day,snow_depth,precipitation,snowfall,wind_speed_10m,wind_gusts_10m&daily=apparent_temperature_max,sunrise,sunset,temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max' +
      '&timezone=' + encodeURIComponent(city.tz) + '&forecast_days=7&wind_speed_unit=ms';
    request(url, function (j) {
      var w = parse(j);
      store(KEY + city.id, w);
      return w;
    }, function (w) { done(w || cached(city), !!w); });
  }

  // 미세먼지는 별도 API라서 실패해도 날씨 표시에는 영향을 주지 않는다
  function loadAir(city, done) {
    request('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + city.lat + '&longitude=' + city.lon +
      '&current=pm10,pm2_5&timezone=' + encodeURIComponent(city.tz), function (j) {
      var a = { pm10: j.current.pm10, pm25: j.current.pm2_5 };
      store(AIR + city.id, a);
      return a;
    }, done);
  }

  // 응답을 read로 해석해 done에 넘긴다. 실패하면 null
  function request(url, read, done) {
    var x = new XMLHttpRequest();
    x.open('GET', url);
    x.timeout = 15000;
    x.onload = function () {
      var r = null;
      try { if (x.status === 200) r = read(JSON.parse(x.responseText)); } catch (e) { r = null; }
      done(r);
    };
    x.onerror = x.ontimeout = function () { done(null); };
    x.send();
  }

  function store(key, v) {
    v.at = Date.now();
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* 사생활 보호 모드 */ }
  }
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function cachedAir(city) { // 3시간이 지난 농도는 보여주지 않는다
    var a = read(AIR + city.id);
    return a && Date.now() - a.at < 3 * 3600000 ? a : null;
  }

  function cached(city) { return read(KEY + city.id); }

  window.Weather = { load: load, cached: cached, loadAir: loadAir, cachedAir: cachedAir };
})();
