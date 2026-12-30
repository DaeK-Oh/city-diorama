/* 기본 v1.0: impeccable로 다듬기 전 디자인의 백업. 고치지 않는다 */
Themes.define({
  id: 'default-v1.0', name: '기본 v1.0', nameEn: 'Default v1.0',
  // 큐브 뒤의 단색 배경 [낮, 밤]. 큐브 속 하늘과 다른 계열로 골라 윤곽이 드러나게 한다
  page: {
    clear: ['#fdf5df', '#434874'], partly: ['#faf3e4', '#454d71'], overcast: ['#eeebe4', '#474c59'], fog: ['#f2f0eb', '#50535e'],
    drizzle: ['#dce8e9', '#3b5058'], rain: ['#d2e1e5', '#364c56'], thunder: ['#dcd8e8', '#423f5f'], snow: ['#edf4f9', '#4a5b7e']
  },
  dawn: '#fbe8e2', dusk: '#f5e2ea',
  // 현재 날씨 옆의 큰 그림(HTML)
  weather: {
    clear: '☀️', night: '🌙', mostly: '🌤️', partly: '⛅', overcast: '☁️', drizzle: '🌦️', rain: '🌧️', thunder: '⛈️', snow: '🌨️', fog: '🌫️', windy: '🌬️'
  }
});
