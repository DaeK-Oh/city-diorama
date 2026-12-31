import { latest, kst, addHours, epoch } from '../src/schedule.js';
export const at = (iso) => epoch(iso);

export class Store {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? structuredClone(this.m.get(k)) : undefined; }
  async put(k, v) { this.m.set(k, structuredClone(v)); }
}

const split = (iso) => [iso.slice(0, 10).replace(/-/g, ''), iso.slice(11).replace(':', '')];
export const ok = (item) => ({ status: 200, text: async () => JSON.stringify({ response: { header: { resultCode: '00' }, body: { items: Array.isArray(item) ? { item } : item } } }) });
export const noData = () => ({ status: 200, text: async () => JSON.stringify({ response: { header: { resultCode: '03' } } }) });

/* 실제 API처럼 요청한 발표 시각에 맞는 값을 만든다. override(kind, params)가 값을 돌려주면 그것을 쓴다 */
export function portal(clock, override = () => null) {
  const calls = [];
  const fetcher = async (u) => {
    const q = Object.fromEntries(new URL(u).searchParams);
    const kind = /UltraSrtNcst/.test(u) ? 'ncst' : /UltraSrtFcst/.test(u) ? 'fcst' : /VilageFcst\?/.test(u) ? 'vilage' : 'air';
    calls.push({ kind, ...q });
    const o = override(kind, q);
    if (o) return o;
    if (kind === 'air') {
      const t = latest.air(clock.now), z = t.slice(11) === '00:00' ? addHours(t, -1).slice(0, 10) + ' 24:00' : t.replace('T', ' ');
      return ok([{ dataTime: z, pm10Value: '58', pm25Value: '41' }]);
    }
    const base = q.base_date.replace(/(....)(..)(..)/, '$1-$2-$3') + 'T' + q.base_time.replace(/(..)/, '$1:');
    if (kind === 'ncst') return ok(Object.entries({ T1H: '-3.1', REH: '73', WSD: '1.7', VEC: '90', RN1: '0', PTY: '0' }).map(([category, obsrValue]) => ({ category, obsrValue })));
    const list = [], first = addHours(base.slice(0, 13) + ':00', 1);
    for (let i = 0; i < (kind === 'fcst' ? 6 : 48); i++) {
      const t = addHours(first, i), [fcstDate, fcstTime] = split(t);
      const v = kind === 'fcst' ? { T1H: '-2', SKY: '3', PTY: '0', LGT: '0' } : { TMP: '1', SKY: '1', PTY: '0', POP: '10', ...(fcstTime === '0600' && { TMN: '-5.0' }), ...(fcstTime === '1500' && { TMX: '6.0' }) };
      for (const [category, fcstValue] of Object.entries(v)) list.push({ category, fcstDate, fcstTime, fcstValue });
    }
    return ok(list);
  };
  return { fetcher, calls, count: (k) => calls.filter((c) => c.kind === k).length };
}
export { kst };
