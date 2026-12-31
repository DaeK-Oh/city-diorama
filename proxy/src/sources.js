/* 공공데이터포털 호출과 응답 해석. 오류에는 코드만 담고 인증키가 든 URL은 담지 않는다. */
import { addHours } from './schedule.js';

const KMA = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/';
const AIR = 'https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getMsrstnAcctoRltmMesureDnsty';
const OPERATION = { ncst: 'getUltraSrtNcst', fcst: 'getUltraSrtFcst', vilage: 'getVilageFcst' };

export class SourceError extends Error {
  constructor(code) { super(code); this.code = code; }
}

// 포털은 인코딩된 키와 디코딩된 키를 함께 준다. 어느 쪽을 넣어도 되게 한다
const encodeKey = (key) => /%[0-9a-f]{2}/i.test(key) ? key : encodeURIComponent(key);

async function items(fetcher, key, url, params) {
  const query = Object.keys(params).map((k) => k + '=' + encodeURIComponent(params[k])).join('&');
  let text, status;
  try {
    const r = await fetcher(url + '?serviceKey=' + encodeKey(key.trim()) + '&' + query, { signal: AbortSignal.timeout(4000) });
    status = r.status;
    text = await r.text();
  } catch (e) { throw new SourceError('NETWORK'); } // 원래 오류 문구에는 URL이 들어 있을 수 있다
  // 인증 오류는 JSON, XML, 평문 어느 것으로도 온다
  const m = /returnReasonCode\W+(\d+)/.exec(text);
  if (m) throw new SourceError('PORTAL_' + m[1]);
  let j;
  try { j = JSON.parse(text); } catch (e) { throw new SourceError('HTTP_' + status); }
  const head = j.response && j.response.header, body = j.response && j.response.body;
  if (!head) throw new SourceError('FORMAT');
  if (head.resultCode === '03') throw new SourceError('NO_DATA');
  if (head.resultCode !== '00') throw new SourceError('PORTAL_' + String(head.resultCode).slice(0, 8));
  const list = body && body.items && (Array.isArray(body.items) ? body.items : body.items.item);
  if (!Array.isArray(list) || !list.length) throw new SourceError('NO_DATA');
  return list;
}

// 기상청은 결측을 +900 이상, -900 이하로 준다. 강수는 '강수없음'처럼 글자로도 온다
function num(v) {
  const n = parseFloat(v);
  return isNaN(n) || Math.abs(n) >= 900 ? null : n;
}
const time = (d, t) => d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) + 'T' + t.slice(0, 2) + ':' + t.slice(2, 4);

export async function kma(fetcher, key, kind, at, base) {
  const list = await items(fetcher, key, KMA + OPERATION[kind], {
    dataType: 'JSON', pageNo: 1, numOfRows: kind === 'vilage' ? 1000 : 100,
    base_date: base.slice(0, 10).replace(/-/g, ''), base_time: base.slice(11).replace(':', ''), nx: at.nx, ny: at.ny
  });
  if (kind === 'ncst') {
    const v = {};
    list.forEach((i) => { v[i.category] = num(i.obsrValue); });
    if (typeof v.T1H !== 'number') throw new SourceError('NO_DATA');
    return { temp: v.T1H, humidity: v.REH ?? null, wind: v.WSD ?? null, windDir: v.VEC ?? null, precip1h: v.RN1 ?? 0, pty: v.PTY ?? 0 };
  }
  const hours = {}, days = {}, end = addHours(base, 40);
  list.forEach((i) => {
    const t = time(i.fcstDate, i.fcstTime), n = num(i.fcstValue), day = t.slice(0, 10);
    if (i.category === 'TMX' || i.category === 'TMN') { (days[day] = days[day] || {})[i.category === 'TMX' ? 'hi' : 'lo'] = n; return; }
    const name = { TMP: 'temp', T1H: 'temp', SKY: 'sky', PTY: 'pty', POP: 'pop', LGT: 'lgt' }[i.category];
    if (name && t <= end) (hours[t] = hours[t] || { time: t })[name] = n;
  });
  const out = Object.keys(hours).sort().map((t) => hours[t]).filter((h) => typeof h.temp === 'number');
  if (!out.length) throw new SourceError('NO_DATA');
  return { hours: out, days };
}

// 가장 최근의 유효한 측정값. 없으면 null
export async function air(fetcher, key, station) {
  const list = await items(fetcher, key, AIR, { returnType: 'json', pageNo: 1, numOfRows: 4, stationName: station, dataTerm: 'DAILY', ver: '1.3' });
  const read = (v) => { const n = parseFloat(v); return n >= 0 ? n : null; }; // 점검, 통신장애는 '-'
  return list.map((i) => {
    const t = /^(\d{4}-\d\d-\d\d) (\d\d):(\d\d)$/.exec(i.dataTime || '');
    // 에어코리아는 자정을 전날 24:00으로 적는다
    return { pm10: read(i.pm10Value), pm25: read(i.pm25Value), station, dataTime: t && (t[2] === '24' ? addHours(t[1] + 'T00:00', 24) : t[1] + 'T' + t[2] + ':' + t[3]) };
  }).filter((a) => a.dataTime && (a.pm10 !== null || a.pm25 !== null)).sort((a, b) => a.dataTime < b.dataTime ? 1 : -1)[0] || null;
}
