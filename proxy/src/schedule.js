/* 발표 시각 계산. 모든 시각은 한국 시간의 'YYYY-MM-DDTHH:mm' 문자열이라 그대로 비교할 수 있다. */
const MIN = 60000, HOUR = 60 * MIN, KST = 9 * HOUR;

export const kst = (ms) => new Date(ms + KST).toISOString().slice(0, 16);
export const epoch = (iso) => Date.parse(iso + ':00Z') - KST;
export const addHours = (iso, n) => kst(epoch(iso) + n * HOUR);
const hourly = (ms, delay, minute) => kst(ms - delay * MIN).slice(0, 14) + minute;

export const latest = {
  ncst: (ms) => hourly(ms, 10, '00'), // 매시 정각 발표, 10분 이후 제공
  fcst: (ms) => hourly(ms, 45, '30'), // 매시 30분 발표, 45분 이후 제공
  vilage: (ms) => { // 02시부터 3시간마다 발표, 10분 이후 제공. 02:10 전에는 전날 23시
    const t = hourly(ms, 10, '00');
    return addHours(t, -((+t.slice(11, 13) + 1) % 3));
  },
  air: (ms) => hourly(ms, 20, '00') // 공개 시각이 정해져 있지 않아 보통 값이 올라와 있는 20분부터 찾는다
};
export const STEP = { ncst: 1, fcst: 1, vilage: 3 };
