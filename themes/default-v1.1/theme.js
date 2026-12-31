/* 기본 v1.1: impeccable critique와 polish로 다듬은 기본 디자인. 유리 큐브가 주인공이고 UI는 조연이다 */
(function () {
  'use strict';
  // 현재 날씨의 큰 그림. 시간별·주간 아이콘과 같은 24칸 선 그림이고, 구름과 해만 옅게 채운다
  function svg(s) { return '<svg viewBox="0 0 24 24">' + s + '</svg>'; }
  var FILL = ' fill="currentColor" fill-opacity=".1"';
  var LOW = '<path' + FILL + ' d="M7 18h10a4 4 0 0 0 .5-7.9A5.5 5.5 0 0 0 7 9.6 4.2 4.2 0 0 0 7 18z"/>'; // 가운데 구름
  var TOP = '<path' + FILL + ' d="M7 14h10a3.6 3.6 0 0 0 .4-7.1A5 5 0 0 0 7.6 6.3 3.9 3.9 0 0 0 7 14z"/>'; // 아래에 비, 눈이 오는 구름
  var SMALL = '<path' + FILL + ' d="M9 19.5h8.5a3.25 3.25 0 0 0 .3-6.48A4.5 4.5 0 0 0 9.2 12.6 3.48 3.48 0 0 0 9 19.5z"/>'; // 해나 달을 가린 구름
  var PEEK = '<path d="M5.6 12.9A4 4 0 1 1 12.3 8.7M9 1.8v1.5M2.2 8.6h1.5M4.2 3.8l1.05 1.05M13.8 3.8l-1.05 1.05"/>';
  var SUN = '<circle' + FILL + ' cx="12" cy="12" r="4.3"/><path d="M12 2.7v2.1M12 19.2v2.1M2.7 12h2.1M19.2 12h2.1M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5"/>';
  var PARTLY = '<path d="M9 19.5h8.5a3.25 3.25 0 0 0 .3-6.48A4.5 4.5 0 0 0 9.2 12.6 3.48 3.48 0 0 0 9 19.5z"/>' + PEEK;
  Themes.define({
    id: 'default-v1.1', name: '기본 v1.1', nameEn: 'Default v1.1',
    page: Themes.get('default-v1.0').page, dawn: '#fbe8e2', dusk: '#f5e2ea',
    room: { top: 0.04, left: 47, card: 40 }, // 큐브가 비켜 줄 자리: 위 여백(화면 높이의 비율), 가로 화면에서 넓어진 카드, 세로 화면에서 길어진 카드(기준 크기의 px)
    weather: {
      clear: svg(SUN),
      night: svg('<path' + FILL + ' d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'),
      mostly: svg(SMALL.replace('".1"', '"0"') + PEEK.replace('<path', '<path' + FILL)),
      partly: svg(SMALL + PEEK),
      overcast: svg(LOW),
      drizzle: svg(TOP + '<path d="M9 17.5v1.5M15 17.5v1.5"/>'),
      rain: svg(TOP + '<path d="M8 17l-1 3.5M12 17l-1 3.5M16 17l-1 3.5"/>'),
      thunder: svg(TOP + '<path d="M13 15.5l-3 3.5h4l-2 3"/>'),
      snow: svg(TOP + '<path stroke-width="1.7" d="M8 17.5v.01M12 17.5v.01M16 17.5v.01M10 20.5v.01M14 20.5v.01"/>'),
      fog: svg(TOP + '<path d="M6 17.5h12M8 20.5h8"/>'),
      windy: svg('<path d="M3 9h11a2.7 2.7 0 1 0-2.6-3.5M3 13h15.5a2.7 2.7 0 1 1-2.6 3.5M3 17h7.5a2.1 2.1 0 1 1-2 2.8"/>')
    },
    // 시간별·주간의 작은 아이콘 중 바꿀 것: '구름 조금'을 '흐림'과 구별한다
    icons: { partly: PARTLY, partlyNight: '<path d="M9 19.5h8.5a3.25 3.25 0 0 0 .3-6.48A4.5 4.5 0 0 0 9.2 12.6 3.48 3.48 0 0 0 9 19.5z"/><path d="M5.2 12.3A5 5 0 0 1 8.6 3.2a5.2 5.2 0 0 0 4.7 5.7"/>' }
  });
})();
