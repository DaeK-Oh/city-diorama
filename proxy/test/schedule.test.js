import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { latest, kst, epoch } from '../src/schedule.js';
import { grid } from '../src/grid.js';
import { CITIES } from '../src/cities.js';

const check = (kind, table) => { for (const [now, want] of table) assert.equal(latest[kind](epoch(now)), want, kind + ' ' + now); };

test('초단기실황: 매시 10분부터 새 발표분', () => check('ncst', [
  ['2026-12-30T09:09', '2026-12-30T08:00'], ['2026-12-30T09:10', '2026-12-30T09:00'],
  ['2027-01-01T00:09', '2026-12-31T23:00'], ['2027-01-01T00:10', '2027-01-01T00:00']]));
test('초단기예보: 매시 45분부터 새 발표분', () => check('fcst', [
  ['2026-12-30T09:44', '2026-12-30T08:30'], ['2026-12-30T09:45', '2026-12-30T09:30'],
  ['2027-01-01T00:00', '2026-12-31T23:30'], ['2027-01-01T00:44', '2026-12-31T23:30'], ['2027-01-01T00:45', '2027-01-01T00:30']]));
test('단기예보: 02시부터 3시간마다', () => check('vilage', [
  ['2026-03-01T00:00', '2026-02-28T23:00'], ['2026-03-01T02:09', '2026-02-28T23:00'], ['2026-03-01T02:10', '2026-03-01T02:00'],
  ['2026-03-01T05:09', '2026-03-01T02:00'], ['2026-03-01T13:30', '2026-03-01T11:00'], ['2026-03-01T23:09', '2026-03-01T20:00'], ['2026-03-01T23:10', '2026-03-01T23:00']]));
test('한국 시간 변환', () => assert.equal(kst(Date.UTC(2026, 11, 31, 15, 0)), '2027-01-01T00:00'));

test('격자 변환', () => {
  assert.deepEqual(grid(37.5665, 126.978), { nx: 60, ny: 127 });
  assert.deepEqual(grid(35.1796, 129.0756), { nx: 98, ny: 76 }); // 부산
  assert.deepEqual(grid(33.4996, 126.5312), { nx: 53, ny: 38 }); // 제주
});
test('도시 목록과 좌표가 화면 쪽 레지스트리와 같다', () => {
  const dir = new URL('../../cities/asia/korea/', import.meta.url), seen = {};
  for (const f of fs.readdirSync(dir)) {
    const s = fs.readFileSync(new URL(f, dir), 'utf8');
    seen[/id: '(\w+)'/.exec(s)[1]] = [+/lat: ([\d.]+)/.exec(s)[1], +/lon: ([\d.]+)/.exec(s)[1]];
  }
  assert.deepEqual(Object.fromEntries(Object.entries(CITIES).map(([k, c]) => [k, [c.lat, c.lon]])), Object.fromEntries(Object.keys(CITIES).map((k) => [k, seen[k]])));
  assert.equal(Object.keys(seen).length, Object.keys(CITIES).length);
});
