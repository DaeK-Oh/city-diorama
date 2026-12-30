/* 테마 등록과 선택. 화면이 그려지기 전에 정하도록 <head>에서 읽는다.
   테마 하나는 themes/이름/ 의 theme.js(배경색, 날씨 그림, 3D 장식)와 theme.css(글자, 카드, 시트)로 이루어진다.
   extends로 다른 테마를 이어받으면 html의 data-theme에 두 이름이 함께 들어가 CSS도 이어받는다 */
(function () {
  'use strict';
  var KEY = 'diorama-theme', DEFAULT = 'default-v1.1', all = {}, order = [];
  var Themes = window.Themes = {
    current: null,
    define: function (t) {
      var p = all[t.extends], k;
      if (p) for (k in p) if (!t.hasOwnProperty(k)) t[k] = p[k];
      t.chain = (p ? p.chain + ' ' : '') + t.id;
      all[t.id] = t; order.push(t);
    },
    get: function (id) { return all[id]; },
    list: function () { return order; },
    use: function (id) {
      var t = Themes.current = all.hasOwnProperty(id) ? all[id] : all[DEFAULT];
      document.documentElement.setAttribute('data-theme', t.chain);
      return t;
    },
    choose: function (id) {
      try { localStorage.setItem(KEY, id); } catch (e) { /* 사생활 보호 모드 */ }
      return Themes.use(id);
    },
    start: function () {
      var id = null;
      try { id = localStorage.getItem(KEY); } catch (e) { /* 사생활 보호 모드 */ }
      Themes.use(id);
    }
  };
})();
