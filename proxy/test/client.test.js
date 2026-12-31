/* 브라우저용 js/weather.js를 가짜 XMLHttpRequest와 시계로 돌린다 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parse } from 'acorn';
import { latest, kst, addHours } from '../src/schedule.js';
import { at } from './helpers.js';

const root = new URL('../../', import.meta.url), MIN = 60000;
const SEOUL = { id: 'seoul', country: '한국', lat: 37.5, lon: 127, tz: 'Asia/Seoul' }, TOKYO = { id: 'tokyo', country: '일본', lat: 35.6, lon: 139.7, tz: 'Asia/Tokyo' };

function meteo(now) {
  const day = kst(now).slice(0, 10), list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  return {
    utc_offset_seconds: 32400,
    current: { time: kst(now), temperature_2m: 20, apparent_temperature: 19, relative_humidity_2m: 50, precipitation: 0, weather_code: 3, cloud_cover: 100, wind_speed_10m: 3, wind_direction_10m: 10 },
    hourly: { time: list(168, (i) => addHours(day + 'T00:00', i)), temperature_2m: list(168, () => 20), weather_code: list(168, () => 3), is_day: list(168, () => 1), snow_depth: list(168, () => 0.1), precipitation: list(168, () => 0), snowfall: list(168, () => 0), wind_speed_10m: list(168, () => 3), wind_gusts_10m: list(168, () => 5) },
    daily: { time: list(7, (i) => addHours(day + 'T00:00', i * 24).slice(0, 10)), apparent_temperature_max: list(7, () => 20), sunrise: list(7, () => day + 'T07:30'), sunset: list(7, () => day + 'T17:15'), temperature_2m_max: list(7, () => 21), temperature_2m_min: list(7, () => 10), weather_code: list(7, () => 3), precipitation_probability_max: list(7, () => 0) }
  };
}
function proxy(now, current = {}, extra = {}) {
  const base = Object.fromEntries(['ncst', 'fcst', 'vilage', 'air'].map((k) => [k, latest[k](now)])), h = kst(now).slice(0, 13) + ':00';
  return { city: 'seoul', source: 'kma', base, current: { temp: -3.1, humidity: 73, wind: 1.7, windDir: 90, precip1h: 0, pty: 0, sky: 1, fcstPty: 0, lgt: 0, ...current },
    hours: Array.from({ length: 28 }, (_, i) => ({ time: addHours(h, i), temp: i, sky: 3, pty: 0, pop: 0, lgt: 0 })), hi: 5, lo: -7,
    air: { pm10: 58, pm25: 41, station: '중구', dataTime: base.air, fallback: false }, stale: false, ...extra };
}

function setup(iso, url = 'https://p.example/') {
  const s = { now: at(iso), calls: [], fail: {}, hold: null, reply: proxy, meteo, saved: {} };
  class FakeDate extends Date { constructor(...a) { a.length ? super(...a) : super(s.now); } static now() { return s.now; } }
  class XHR {
    open(m, u) { this.kind = u.startsWith('https://p.example/api/') ? 'kma' : /air-quality/.test(u) ? 'cams' : 'meteo'; }
    send() {
      s.calls.push(this.kind);
      const run = () => {
        if (s.fail[this.kind]) return this.onerror();
        this.status = 200;
        this.responseText = JSON.stringify(this.kind === 'kma' ? s.reply(s.now) : this.kind === 'meteo' ? s.meteo(s.now) : { current: { pm10: 9, pm2_5: 8 } });
        this.onload();
      };
      s.hold ? s.hold.push(run) : run();
    }
  }
  const localStorage = { getItem: (k) => s.saved[k] ?? null, setItem: (k, v) => { s.saved[k] = v; } };
  const window = { DIORAMA_PROXY: url };
  vm.runInNewContext(fs.readFileSync(new URL('js/weather.js', root), 'utf8'), { window, localStorage, XMLHttpRequest: XHR, Date: FakeDate });
  s.W = window.Weather;
  s.load = (c, force = true) => { let r; s.W.loadAir(c, force, () => {}); s.W.load(c, force, (w, ok) => { r = { w, ok }; }); return r; };
  s.take = () => s.calls.splice(0).sort();
  return s;
}

test('브라우저 코드는 ES5 문법이다', () => {
  const walk = (d) => fs.readdirSync(new URL(d, root), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(d + e.name + '/')) : e.name.endsWith('.js') ? [d + e.name] : []);
  for (const f of ['js/', 'cities/', 'themes/'].flatMap(walk)) assert.doesNotThrow(() => parse(fs.readFileSync(new URL(f, root), 'utf8'), { ecmaVersion: 5 }), f);
});

test('기상청 현재 날씨에 Open-Meteo 주간 예보를 붙인다', () => {
  const s = setup('2026-12-30T09:20'), { w, ok } = s.load(SEOUL);
  assert.deepEqual(s.take(), ['kma', 'meteo']); // 날씨와 미세먼지가 요청 하나를 나눠 쓴다
  assert.ok(ok); assert.deepEqual([w.source, w.time, w.temp, w.kind, w.hi, w.lo, w.snowDepth, w.sunrise, w.days.length], ['kma', '2026-12-30T09:00', -3.1, 'clear', 5, -7, 0.1, 7.5, 7]);
  assert.deepEqual(JSON.parse(JSON.stringify(w.hours.map((h) => [h.hour, h.temp, h.day]))), [[12, 3, true], [15, 6, true], [18, 9, false], [21, 12, false], [0, 15, false], [3, 18, false], [6, 21, false], [9, 24, true]]);
  assert.equal(s.W.cachedAir(SEOUL).station, '중구');
  assert.ok(w.feels < -3.1 && w.feels > -8);
});

test('어제와의 기온 차이, 주간 예보의 오늘', () => {
  // 어제는 10도, 오늘은 시각마다 1도씩 오른다. past_days=1이면 어제부터 온다
  const past = (now) => {
    const j = meteo(now), d0 = addHours(kst(now).slice(0, 10) + 'T00:00', -24);
    for (const k in j.hourly) j.hourly[k] = [...j.hourly[k].slice(0, 24), ...j.hourly[k]];
    for (const k in j.daily) j.daily[k] = [j.daily[k][0], ...j.daily[k]];
    j.hourly.time = j.hourly.time.map((_, i) => addHours(d0, i)); j.daily.time = j.daily.time.map((_, i) => addHours(d0, i * 24).slice(0, 10));
    j.hourly.temperature_2m = j.hourly.time.map((_, i) => i < 24 ? 10 : i - 24); j.daily.temperature_2m_max[0] = 99;
    return j;
  };
  const s = setup('2026-12-30T09:20'); s.meteo = past;
  let { w } = s.load(SEOUL);
  assert.equal(w.diff, -1); // 09시 관측: 9도 - 10도
  assert.equal(w.days.length, 7); assert.deepEqual([w.days[0].date, w.days[0].kind, w.days[0].hi, w.days[0].lo, w.days[1].hi], ['2026-12-30', 'clear', 5, -7, 21]);
  w = s.load(TOKYO).w; assert.deepEqual([w.diff, w.hi, w.days.length, w.hours[0].hour, w.hours[0].temp], [-1, 21, 7, 12, 12]);
  const key = 'diorama-weather-seoul', t = setup('2026-12-30T09:20'), old = JSON.parse(s.saved[key]); delete old.diffs; delete old.diff; t.saved[key] = JSON.stringify(old); // 예전 버전이 저장한 값
  assert.equal(t.W.cached(SEOUL).diff, undefined); t.load(SEOUL); assert.ok(t.take().includes('meteo'));
});

test('새 발표분이 있는 것만 다시 부른다', () => {
  const s = setup('2026-12-30T09:20'); s.load(SEOUL); s.take();
  s.now = at('2026-12-30T09:44'); assert.equal(s.W.due(SEOUL), false);
  assert.ok(s.load(SEOUL).ok); assert.deepEqual(s.take(), []); // 수동 새로고침도 저장된 값
  s.now = at('2026-12-30T09:45'); assert.equal(s.W.due(SEOUL), true); s.load(SEOUL, false); assert.deepEqual(s.take(), ['kma']);
  s.now = at('2026-12-30T12:21'); s.load(SEOUL, false); assert.deepEqual(s.take(), ['kma', 'meteo']);
});

test('장면 종류', () => {
  const kind = (c) => { const s = setup('2026-12-30T09:20'); s.reply = (n) => proxy(n, c); const { w } = s.load(SEOUL); return w.kind + ' ' + w.label; };
  assert.equal(kind({ sky: 3 }), 'partly 구름 많음'); assert.equal(kind({ sky: 4 }), 'overcast 흐림');
  assert.equal(kind({ pty: 1, precip1h: 1 }), 'rain 약한 비'); assert.equal(kind({ pty: 1, precip1h: 20 }), 'rain 강한 비');
  assert.equal(kind({ fcstPty: 4, temp: 20 }), 'rain 비'); assert.equal(kind({ pty: 3, fcstPty: 1 }), 'snow 눈'); // 실황이 먼저
  assert.equal(kind({ pty: 5 }), 'drizzle 이슬비'); assert.equal(kind({ pty: 2, temp: 0 }), 'snow 비 또는 눈'); assert.equal(kind({ pty: 2, temp: 4 }), 'rain 비 또는 눈');
  assert.equal(kind({ pty: 1, lgt: 1, temp: 20 }), 'thunder 뇌우'); assert.equal(kind({ lgt: 1 }), 'clear 맑음');
});

test('프록시가 실패하면 캐시, 캐시가 없으면 Open-Meteo', () => {
  const s = setup('2026-12-30T09:20'); s.fail.kma = true;
  let r = s.load(SEOUL); assert.ok(r.ok); assert.equal(r.w.fallback, true); assert.equal(r.w.temp, 20); assert.equal(s.W.cachedAir(SEOUL), null);
  s.take(); s.now += MIN; assert.equal(s.W.due(SEOUL), false); // 1분마다 되풀이하지 않는다
  s.now += 2 * MIN; assert.equal(s.W.due(SEOUL), true);
  s.fail.kma = false; r = s.load(SEOUL); assert.equal(r.w.source, 'kma');
  s.fail.kma = true; s.now = at('2026-12-30T11:20'); r = s.load(SEOUL); assert.equal(r.ok, false); assert.equal(r.w.time, '2026-12-30T09:00');
  assert.ok(s.W.cachedAir(SEOUL)); s.now = at('2026-12-30T12:00'); assert.equal(s.W.cachedAir(SEOUL), null); // 측정 후 3시간
  s.now = at('2026-12-30T15:30'); r = s.load(SEOUL); assert.equal(r.w.fallback, true); assert.equal(r.w.at, s.now); // 오래된 실황 대신 새로 받은 Open-Meteo
});

test('Open-Meteo만 실패해도 기상청 값은 보인다', () => {
  const s = setup('2026-12-30T09:20'); s.fail.meteo = true;
  const { w, ok } = s.load(SEOUL); assert.ok(ok); assert.equal(w.temp, -3.1); assert.equal(w.days.length, 0); assert.equal(w.alerts, null);
});

test('같은 데이터의 동시 요청은 하나로 합친다', () => {
  const s = setup('2026-12-30T09:20'); s.hold = []; let n = 0;
  for (let i = 0; i < 3; i++) s.W.load(SEOUL, true, () => n++);
  assert.deepEqual(s.take(), ['kma', 'meteo']); n = 0; const [kma, meteo] = s.hold.splice(0);
  kma(); assert.equal(n, 3); assert.equal(s.W.cached(SEOUL).temp, -3.1); // 주간 예보보다 먼저 보여준다
  meteo(); assert.equal(n, 6); assert.equal(s.W.cached(SEOUL).days.length, 7);
});

test('해외 도시와 프록시를 설정하지 않은 한국 도시는 전처럼 동작한다', () => {
  for (const [city, url] of [[TOKYO, 'https://p.example'], [SEOUL, '']]) {
    const s = setup('2026-12-30T09:20', url), { w, ok } = s.load(city);
    assert.deepEqual(s.take(), ['cams', 'meteo']); assert.ok(ok); assert.deepEqual([w.temp, w.kind, w.source, w.fallback], [20, 'overcast', undefined, false]);
    assert.equal(s.W.cachedAir(city).pm10, 9);
    s.now += 9 * MIN; assert.equal(s.W.due(city), false); s.now += 2 * MIN; assert.equal(s.W.due(city), true);
    s.load(city, false); assert.deepEqual(s.take(), ['cams', 'meteo']); s.load(city); assert.deepEqual(s.take(), ['cams', 'meteo']); // 수동은 항상
  }
});
