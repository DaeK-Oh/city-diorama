/* 위경도 -> 기상청 5km 격자 (단기예보 활용가이드의 Lambert Conformal Conic 변환) */
const RAD = Math.PI / 180, RE = 6371.00877 / 5, S1 = 30 * RAD, S2 = 60 * RAD, LON0 = 126 * RAD, LAT0 = 38 * RAD, X0 = 43, Y0 = 136;
const tan = (a) => Math.tan(Math.PI / 4 + a / 2);
const sn = Math.log(Math.cos(S1) / Math.cos(S2)) / Math.log(tan(S2) / tan(S1));
const sf = Math.pow(tan(S1), sn) * Math.cos(S1) / sn;
const r0 = RE * sf / Math.pow(tan(LAT0), sn);

export function grid(lat, lon) {
  const r = RE * sf / Math.pow(tan(lat * RAD), sn), a = (lon * RAD - LON0) * sn;
  return { nx: Math.floor(r * Math.sin(a) + X0 + 0.5), ny: Math.floor(r0 - r * Math.cos(a) + Y0 + 0.5) };
}
