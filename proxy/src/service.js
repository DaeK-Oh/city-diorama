/* 도시 하나의 날씨를 모은다. 저장소, fetch, 시계를 밖에서 받으므로 테스트에서 바꿔 끼울 수 있다.
   저장 키는 '도시:종류'이고 값에 발표 시각(base)을 함께 둔다. 새 발표분이 이전 것을 덮어써서 따로 지울 것이 없다. */
import { CITIES } from './cities.js';
import { grid } from './grid.js';
import { latest, STEP, kst, epoch, addHours } from './schedule.js';
import * as sources from './sources.js';

const MIN = 60000, HOUR = 60 * MIN;
const KEEP = { ncst: 6 * HOUR, fcst: 6 * HOUR, vilage: 24 * HOUR }; // 호출에 실패했을 때 지난 발표분을 쓰는 한도
const AIR_KEEP = 3 * HOUR;
export const DAILY = { kma: 9000, air: 450 }; // 개발계정 한도 10,000건과 500건보다 조금 낮게
const PER_MINUTE = 120;

export class Service {
  constructor({ store, fetcher, key, now = Date.now, log = console.warn }) {
    Object.assign(this, { store, fetcher, key, now, log });
    this.running = {}; // 같은 도시의 동시 요청은 하나로 합친다
    this.blocked = {}; // 실패한 호출을 잠시 되풀이하지 않는다
    this.minute = { at: 0, n: 0 };
  }

  weather(id) {
    if (!this.running[id]) {
      const done = () => { delete this.running[id]; };
      this.running[id] = this.collect(id);
      this.running[id].then(done, done);
    }
    return this.running[id];
  }

  async spend(group) {
    const now = this.now(), day = kst(now).slice(0, 10), m = Math.floor(now / MIN);
    if (!this.quota) this.quota = await this.store.get('quota') || {};
    if (this.quota.day !== day) this.quota = { day, kma: 0, air: 0 };
    if (this.minute.at !== m) this.minute = { at: m, n: 0 };
    if (this.quota[group] >= DAILY[group] || this.minute.n >= PER_MINUTE) throw new sources.SourceError('QUOTA');
    this.quota[group]++; this.minute.n++;
    await this.store.put('quota', this.quota);
  }

  // 실패하면 null. 이유는 this.blocked에 남는다
  async attempt(name, group, wait, run) {
    const b = this.blocked[name];
    if (b && b.until > this.now()) return null;
    for (let again = true; ; again = false) {
      try {
        await this.spend(group);
        const r = await run();
        delete this.blocked[name];
        return r;
      } catch (e) {
        const code = e.code || 'INTERNAL', network = code === 'NETWORK';
        this.log(name + ' ' + code);
        if (network && again) continue; // 포털 연결이 가끔 멈춘다. 새로 연결하면 대개 바로 된다
        this.blocked[name] = { until: this.now() + (network ? Math.min(wait, MIN) : wait), code };
        return null;
      }
    }
  }

  async kma(id, kind) {
    const now = this.now(), want = latest[kind](now), name = id + ':' + kind, at = grid(CITIES[id].lat, CITIES[id].lon);
    const usable = (r) => r && now - epoch(r.base) <= KEEP[kind] ? r : null;
    let rec = await this.store.get(name);
    if (rec && rec.base >= want) return rec;
    const call = async (key, base) => {
      const data = await this.attempt(key, 'kma', 2 * MIN, () => sources.kma(this.fetcher, this.key, kind, at, base));
      if (!data) return false;
      rec = { base, data };
      await this.store.put(name, rec);
      return true;
    };
    // 발표가 늦어지면 바로 앞 발표분을 쓴다
    if (!await call(name, want) && !usable(rec) && this.blocked[name].code === 'NO_DATA') await call(name + ':prev', addHours(want, -STEP[kind]));
    return usable(rec);
  }

  /* 오늘 최고/최저. 낮에 나온 발표분에는 지나간 TMN, TMX가 빠지므로 하루 동안 모아 두고,
     처음 조회한 때가 낮이면 둘 다 들어 있는 02시 발표분을 한 번 더 읽는다. */
  async range(id, vilage) {
    const now = this.now(), today = kst(now).slice(0, 10), name = id + ':day', first = today + 'T02:00';
    let day = await this.store.get(name);
    if (!day || day.date !== today) day = { date: today, hi: null, lo: null };
    const before = JSON.stringify(day);
    const merge = (d) => { if (d) { day.hi = d.hi ?? day.hi; day.lo = d.lo ?? day.lo; } };
    merge(vilage && vilage.data.days[today]);
    if ((day.hi === null || day.lo === null) && latest.vilage(now) > first) {
      const at = grid(CITIES[id].lat, CITIES[id].lon);
      const old = await this.attempt(name, 'kma', 30 * MIN, () => sources.kma(this.fetcher, this.key, 'vilage', at, first));
      const d = old && old.days[today];
      if (d) merge({ hi: day.hi ?? d.hi, lo: day.lo ?? d.lo });
    }
    if (JSON.stringify(day) !== before) await this.store.put(name, day);
    return day;
  }

  async air(id) {
    const now = this.now(), name = id + ':air', want = latest.air(now), city = CITIES[id];
    let rec = await this.store.get(name);
    const fresh = (r) => r && now - epoch(r.dataTime) < AIR_KEEP;
    if (rec && rec.dataTime >= want) return rec;
    if (this.airTried && this.airTried[id] > now - 20 * MIN) return fresh(rec) ? rec : null;
    (this.airTried = this.airTried || {})[id] = now;
    for (let i = 0; i < city.stations.length; i++) {
      const a = await this.attempt(name + ':' + i, 'air', 20 * MIN, () => sources.air(this.fetcher, this.key, city.stations[i]));
      if (!a && (this.blocked[name + ':' + i] || {}).code === 'NETWORK') this.airTried[id] = now - 19 * MIN; // 연결만 실패했으면 1분 뒤에 다시
      if (!fresh(a)) continue;
      if (!rec || a.dataTime >= rec.dataTime) {
        rec = { ...a, fallback: i > 0 || !!city.nearby };
        await this.store.put(name, rec);
      }
      break;
    }
    return fresh(rec) ? rec : null;
  }

  async collect(id) {
    const now = this.now();
    const [ncst, fcst, [vilage, day], air] = await Promise.all([
      this.kma(id, 'ncst'), this.kma(id, 'fcst'),
      this.kma(id, 'vilage').then(async (v) => [v, await this.range(id, v)]),
      this.air(id)
    ]);
    if (!ncst || !(fcst || vilage)) {
      const b = this.blocked[id + (ncst ? ':fcst' : ':ncst')];
      throw new sources.SourceError(b ? b.code : 'NO_DATA');
    }
    // 단기예보 위에 초단기예보를 덮는다. 강수확률은 단기예보에만, 낙뢰는 초단기예보에만 있다
    const hour = kst(now).slice(0, 13) + ':00', end = addHours(hour, 27), at = {};
    (vilage ? vilage.data.hours : []).concat(fcst ? fcst.data.hours : []).forEach((h) => { at[h.time] = Object.assign(at[h.time] || {}, h); });
    const hours = Object.keys(at).sort().filter((t) => t >= hour && t <= end).map((t) => ({
      time: t, temp: at[t].temp, sky: at[t].sky ?? null, pty: at[t].pty ?? 0, pop: at[t].pop ?? null, lgt: at[t].lgt ?? 0
    }));
    if (!hours.length) throw new sources.SourceError('NO_DATA');
    const near = hours[0], temps = hours.filter((h) => h.time.slice(0, 10) === day.date).map((h) => h.temp).concat(ncst.data.temp);
    return {
      city: id, source: 'kma',
      base: { ncst: ncst.base, fcst: fcst && fcst.base, vilage: vilage && vilage.base, air: air && air.dataTime },
      current: { ...ncst.data, sky: near.sky, fcstPty: near.pty, lgt: near.lgt },
      hours,
      hi: day.hi ?? Math.max(...temps), lo: day.lo ?? Math.min(...temps),
      air,
      stale: [['ncst', ncst], ['fcst', fcst], ['vilage', vilage]].some(([k, r]) => !r || r.base < latest[k](now))
    };
  }
}
