import test from 'node:test';
import assert from 'node:assert/strict';
import { Service, DAILY } from '../src/service.js';
import worker, { Hub } from '../src/index.js';
import { Store, portal, ok, noData, at } from './helpers.js';

const MIN = 60000, KEY = 'se+cret/key==';
function setup(iso, override) {
  const clock = { now: at(iso) }, p = portal(clock, override), logs = [], store = new Store();
  const service = new Service({ store, fetcher: p.fetcher, key: KEY, now: () => clock.now, log: (s) => logs.push(s) });
  return { clock, p, logs, store, service };
}
const down = async () => { throw new Error('fail https://x/?serviceKey=' + KEY); };

test('네 가지 자료를 합친다', async () => {
  const { service, p } = setup('2026-12-30T09:20'), w = await service.weather('seoul');
  assert.deepEqual(w.base, { ncst: '2026-12-30T09:00', fcst: '2026-12-30T08:30', vilage: '2026-12-30T08:00', air: '2026-12-30T09:00' });
  assert.deepEqual(w.current, { temp: -3.1, humidity: 73, wind: 1.7, windDir: 90, precip1h: 0, pty: 0, sky: 3, fcstPty: 0, lgt: 0 });
  assert.deepEqual(w.hours[0], { time: '2026-12-30T09:00', temp: -2, sky: 3, pty: 0, pop: 10, lgt: 0 }); // 초단기예보 + 단기예보의 강수확률
  assert.equal(w.hours.find((h) => h.time === '2026-12-30T15:00').temp, 1); // 6시간 뒤부터 단기예보
  assert.equal(w.hours.length, 28);
  assert.deepEqual([w.hi, w.lo], [6, -5]); // 08시 발표분에 없는 최저는 02시 발표분에서
  assert.deepEqual(w.air, { pm10: 58, pm25: 41, station: '중구', dataTime: '2026-12-30T09:00', fallback: false });
  assert.equal(w.stale, false);
  assert.equal(p.calls[0].serviceKey, KEY);
  assert.deepEqual([p.calls[0].nx, p.calls[0].ny], ['60', '127']);
});

test('같은 발표 시각에는 다시 부르지 않고, 바뀐 종류만 부른다', async () => {
  const { service, p, clock } = setup('2026-12-30T09:20');
  await Promise.all([service.weather('seoul'), service.weather('seoul')]);
  const n = p.calls.length;
  assert.equal(n, 5); // 실황, 초단기, 단기, 02시 단기, 대기
  clock.now = at('2026-12-30T09:44'); await service.weather('seoul'); assert.equal(p.calls.length, n);
  clock.now = at('2026-12-30T09:45'); await service.weather('seoul');
  assert.deepEqual(p.calls.slice(n).map((c) => c.kind), ['fcst']);
});

test('하루 종일 켜 둔 한 도시의 호출 수', async () => {
  const { service, p, clock } = setup('2026-12-30T00:00');
  await service.weather('seoul'); p.calls.length = 0;
  for (let i = 1; i <= 1440; i++) { clock.now += MIN; await service.weather('seoul'); }
  assert.deepEqual([p.count('ncst'), p.count('fcst'), p.count('vilage'), p.count('air')], [24, 24, 8, 24]);
});

test('자정 직후의 24:00 측정값', async () => {
  const { service } = setup('2027-01-01T00:25'), w = await service.weather('seoul');
  assert.equal(w.air.dataTime, '2027-01-01T00:00'); assert.equal(w.base.vilage, '2026-12-31T23:00'); assert.deepEqual([w.hi, w.lo], [6, -5]);
});

test('호출이 실패하면 지난 발표분을 stale로, 6시간이 지나면 오류로', async () => {
  let broken = false;
  const { service, clock, logs } = setup('2026-12-30T09:20', () => broken ? down() : null);
  await service.weather('seoul'); broken = true;
  clock.now = at('2026-12-30T11:20');
  const w = await service.weather('seoul'); assert.equal(w.stale, true); assert.equal(w.base.ncst, '2026-12-30T09:00');
  clock.now = at('2026-12-30T15:30');
  await assert.rejects(service.weather('seoul'), { code: 'NETWORK' });
  assert.ok(logs.length); assert.ok(!logs.join().includes('se+cret') && !logs.join().includes('serviceKey'));
});

test('연결이 한 번 멈추면 바로 다시 시도한다', async () => {
  let n = 0;
  const { service, p } = setup('2026-12-30T09:20', (k) => k === 'ncst' && n++ === 0 ? down() : null);
  assert.equal((await service.weather('seoul')).stale, false); assert.equal(p.count('ncst'), 2);
});

test('미세먼지 연결만 실패하면 1분 뒤에 다시 시도한다', async () => {
  let broken = true;
  const { service, clock } = setup('2026-12-30T09:20', (k) => k === 'air' && broken ? down() : null);
  assert.equal((await service.weather('goseong')).air, null);
  broken = false; clock.now += MIN + 1;
  assert.equal((await service.weather('goseong')).air.station, '고성읍');
});

test('발표가 늦으면 앞 발표분을 쓰고 2분 동안 되풀이하지 않는다', async () => {
  const { service, p } = setup('2026-12-30T09:10', (k, q) => k === 'ncst' && q.base_time === '0900' ? noData() : null);
  assert.equal((await service.weather('seoul')).base.ncst, '2026-12-30T08:00');
  const n = p.count('ncst'); await service.weather('seoul'); assert.equal(p.count('ncst'), n);
});

test('에어코리아만 실패하면 날씨는 그대로, 측정소가 점검 중이면 인근 측정소', async () => {
  const a = await setup('2026-12-30T09:20', (k) => k === 'air' ? down() : null).service.weather('seoul');
  assert.equal(a.air, null); assert.equal(a.current.temp, -3.1); assert.equal(a.stale, false);
  const row = (v) => ok([{ dataTime: '2026-12-30 09:00', pm10Value: v, pm25Value: v }]);
  const b = await setup('2026-12-30T09:20', (k, q) => k === 'air' ? row(q.stationName === '중구' ? '-' : '20') : null).service.weather('seoul');
  assert.deepEqual([b.air.station, b.air.fallback, b.air.pm10], ['종로구', true, 20]);
  const c = await setup('2026-12-30T09:20').service.weather('dokdo');
  assert.deepEqual([c.air.station, c.air.fallback], ['울릉읍', true]);
});

test('인증 오류(XML, JSON)는 코드만 남긴다', async () => {
  for (const body of ['<a><returnReasonCode>30</returnReasonCode></a>', '{"OpenAPI_ServiceResponse": {"cmmMsgHeader": {"returnReasonCode": "30"}}}']) {
    const { service } = setup('2026-12-30T09:20', () => ({ status: 403, text: async () => body }));
    await assert.rejects(service.weather('seoul'), { code: 'PORTAL_30' });
  }
});

test('하루 상한을 넘으면 부르지 않는다', async () => {
  const { service, p, store } = setup('2026-12-30T09:20');
  await store.put('quota', { day: '2026-12-30', kma: DAILY.kma, air: DAILY.air });
  await assert.rejects(service.weather('seoul'), { code: 'QUOTA' }); assert.equal(p.calls.length, 0);
});

test('Worker: 출처, 도시, 키를 확인하고 요청 수를 제한한다', async () => {
  const origin = 'https://site.example', real = globalThis.fetch;
  const env = { ALLOWED_ORIGINS: origin, DATA_GO_KR_KEY: KEY };
  const hub = new Hub({ storage: new Store() }, env);
  env.HUB = { idFromName: (n) => n, get: () => ({ fetch: (u, o) => hub.fetch(new Request(u, o)) }) };
  const go = (path, o = origin, e = env) => worker.fetch(new Request('https://p.example' + path, { headers: { Origin: o } }), e);
  globalThis.fetch = portal({ now: Date.now() }).fetcher;
  try {
    const path = '/api/korea-weather?city=';
    assert.equal((await go(path + 'seoul', 'https://evil.example')).status, 403);
    for (const id of ['tokyo', 'toString', '', 'seoul%26nx=1']) assert.equal((await go(path + id)).status, 400);
    assert.equal((await go('/')).status, 404);
    assert.equal((await go(path + 'seoul', origin, { ...env, DATA_GO_KR_KEY: '' })).status, 503);
    const r = await go(path + 'seoul');
    assert.equal(r.status, 200); assert.equal(r.headers.get('Access-Control-Allow-Origin'), origin);
    const body = await r.text(); assert.ok(!body.includes('se+cret'));
    let last; for (let i = 0; i < 30; i++) last = await go(path + 'seoul');
    assert.equal(last.status, 429);
  } finally { globalThis.fetch = real; }
});
