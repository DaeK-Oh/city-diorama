/* 허용하는 도시. id와 좌표는 cities/asia/korea/*.js와 같아야 하고, 어긋나면 테스트가 실패한다.
   stations: 앞에서부터 쓰는 에어코리아 측정소. 첫 측정소에 값이 없으면 다음 것을 쓰고 응답에 fallback으로 표시한다.
   nearby: 그 도시에 측정소가 없어 처음부터 인근 측정소를 쓴다. */
export const CITIES = {
  seoul: { lat: 37.5665, lon: 126.978, stations: ['중구', '종로구'] },
  busan: { lat: 35.1796, lon: 129.0756, stations: ['연산동', '수정동'] },
  daegu: { lat: 35.8714, lon: 128.6014, stations: ['수창동', '남산1동'] },
  daejeon: { lat: 36.3504, lon: 127.3845, stations: ['둔산동', '문창동'] },
  gwangju: { lat: 35.1595, lon: 126.8526, stations: ['농성동', '서석동'] },
  jeonju: { lat: 35.8242, lon: 127.148, stations: ['노송동', '삼천동'] },
  bucheon: { lat: 37.5034, lon: 126.766, stations: ['중2동', '소사본동'] },
  ansan: { lat: 37.3219, lon: 126.8309, stations: ['고잔동', '초지동'] },
  dangjin: { lat: 36.8897, lon: 126.6457, stations: ['당진시청사', '송산면'] },
  chuncheon: { lat: 37.8813, lon: 127.7298, stations: ['중앙로', '신사우동'] },
  sokcho: { lat: 38.207, lon: 128.5918, stations: ['금호동', '양양읍'] },
  yangyang: { lat: 38.0754, lon: 128.619, stations: ['양양읍', '금호동'] },
  taebaek: { lat: 37.1641, lon: 128.9856, stations: ['황지동'] },
  goseong: { lat: 34.973, lon: 128.3223, stations: ['고성읍'] },
  namhae: { lat: 34.8377, lon: 127.8924, stations: ['남해읍'] },
  jeju: { lat: 33.4996, lon: 126.5312, stations: ['이도동', '연동'] },
  ulleung: { lat: 37.4845, lon: 130.9057, stations: ['울릉읍'] },
  dokdo: { lat: 37.2426, lon: 131.8597, stations: ['울릉읍'], nearby: true }
};
