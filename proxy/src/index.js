/* 한국 날씨 프록시. 인증키를 숨기고, 캐시와 호출 상한을 한곳에서 관리한다.
   GET /api/korea-weather?city=<cityId> */
import { CITIES } from './cities.js';
import { Service } from './service.js';

const PER_IP = 30, PER_ALL = 600; // 1분 동안 받는 요청 수

function json(status, body, headers) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return json(403, { error: 'origin_not_allowed' }, { Vary: 'Origin' });
    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    if (url.pathname !== '/api/korea-weather') return json(404, { error: 'not_found' }, cors);
    if (request.method !== 'GET') return json(405, { error: 'method_not_allowed' }, { ...cors, Allow: 'GET' });
    const id = url.searchParams.get('city') || '';
    if (!Object.hasOwn(CITIES, id)) return json(400, { error: 'unknown_city' }, cors);
    if (!env.DATA_GO_KR_KEY) return json(503, { error: 'not_configured' }, cors);
    try {
      // 전체가 객체 하나를 함께 써야 캐시와 하루 호출 수가 정확하다
      const hub = env.HUB.get(env.HUB.idFromName('hub'), { locationHint: 'apac' });
      const r = await hub.fetch('https://hub/?city=' + id, { headers: { 'X-Client': request.headers.get('CF-Connecting-IP') || '' } });
      return json(r.status, await r.json(), cors);
    } catch (e) { return json(500, { error: 'internal' }, cors); }
  }
};

export class Hub {
  constructor(state, env) {
    this.service = new Service({ store: state.storage, fetcher: (u, o) => fetch(u, o), key: env.DATA_GO_KR_KEY || '' });
    this.window = { at: 0, all: 0, ip: {} }; // 주소는 메모리에 1분만 두고 저장하지 않는다
  }

  limited(ip) {
    const at = Math.floor(Date.now() / 60000), w = this.window;
    if (w.at !== at) { w.at = at; w.all = 0; w.ip = {}; }
    w.ip[ip] = (w.ip[ip] || 0) + 1;
    return ++w.all > PER_ALL || w.ip[ip] > PER_IP;
  }

  async fetch(request) {
    if (this.limited(request.headers.get('X-Client'))) return json(429, { error: 'rate_limited' });
    try {
      return json(200, await this.service.weather(new URL(request.url).searchParams.get('city')));
    } catch (e) {
      return json(e.code === 'QUOTA' ? 503 : 502, { error: e.code === 'QUOTA' ? 'quota' : 'upstream', code: e.code || 'INTERNAL' });
    }
  }
}
