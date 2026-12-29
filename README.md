# 날씨 디오라마

유리 큐브 안의 작은 도시가 지금 날씨를 보여주는 웹앱입니다. iPad mini 2(iOS 12 Safari)에서 돌아가도록 만들었습니다.

건물과 다리는 고정되어 있고 구름, 비, 눈, 안개, 바람, 해와 달이 천천히 움직입니다. 나무는 월별로, 강과 바다는 날씨와 기온에 따라 바뀝니다.

## GitHub Pages로 켜기

빌드 과정이 없는 정적 파일이라 저장소에 올리면 바로 동작합니다.

```sh
git init -b main
git add .nojekyll README.md index.html css js cities
git commit -m "서울 날씨 디오라마"
git remote add origin https://github.com/<계정>/<저장소>.git
git push -u origin main
```

저장소의 **Settings → Pages**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/ (root)`로 지정합니다. 1~2분 뒤 `https://<계정>.github.io/<저장소>/`로 접속할 수 있습니다. 무료 계정은 저장소가 public이어야 합니다.

## iPad에서 보기

1. Safari로 위 주소를 엽니다.
2. 공유 버튼 → **홈 화면에 추가**로 실행하면 주소창 없이 전체 화면으로 보입니다.
3. 계속 켜 두려면 설정 → 디스플레이 및 밝기 → 자동 잠금을 **안 함**으로 바꿉니다.

날씨는 페이지를 새로고침할 때, 오른쪽 위 **새로고침**을 누를 때, 그리고 10분마다 자동으로 갱신됩니다. 연결이 끊기면 마지막으로 받은 날씨를 보여줍니다. 큐브는 좌우로 밀어 돌릴 수 있고, 큐브 아래 **자동 회전**을 켜면 약 90초에 한 바퀴씩 천천히 돕니다. 켜고 끈 상태는 기기에 저장됩니다.

창 크기를 바꾸면 큐브와 글자 크기가 함께 바뀝니다. 오른쪽에는 7일 예보(강수확률, 최고, 최저 기온)가 나옵니다. 폭이 좁은 휴대폰에서는 화면 아래에 가로로 나옵니다.

## 미세먼지

미세먼지(PM10)와 초미세먼지(PM2.5) 농도는 ㎍/㎥ 단위이며, 등급은 모든 도시에 국내 환경부 기준을 씁니다.

| | 좋음 | 보통 | 나쁨 | 매우 나쁨 |
| --- | --- | --- | --- | --- |
| 미세먼지 | 0~30 | 31~80 | 81~150 | 151 이상 |
| 초미세먼지 | 0~15 | 16~35 | 36~75 | 76 이상 |

측정소 실측값이 아니라 CAMS 대기 모델의 추정값이므로 에어코리아 수치와 다를 수 있습니다.

## 도시 바꾸기

왼쪽 위 **도시 이름**을 누르면 대륙 탭과 국가별 도시 목록이 펼쳐집니다. 고른 도시는 기기에 저장되어 다음에 열 때도 유지됩니다. 항상 같은 도시로 시작하려면 설정에서 기본 도시를 정합니다. 주소로 고정할 수도 있습니다.

`?city=busan`

| 대륙 | 국가 | id |
| --- | --- | --- |
| 아시아 | 한국 | `seoul` `busan` `daegu` `daejeon` `gwangju` `jeonju` `bucheon` `ansan` `dangjin` `chuncheon` `sokcho` `yangyang` `taebaek` `goseong` `namhae` `jeju` `ulleung` `dokdo` |
| 아시아 | 일본 | `tokyo` `osaka` |
| 미주 | 미국 | `newyork` `losangeles` `sanfrancisco` |
| 유럽 | 영국 | `london` |
| 유럽 | 프랑스 | `paris` `nice` |
| 유럽 | 체코 | `prague` |
| 유럽 | 헝가리 | `budapest` |
| 유럽 | 스위스 | `grindelwald` |
| 오세아니아 | 호주 | `melbourne` |
| 오세아니아 | 피지 | `nadi` |

`goseong`은 경상남도 고성군입니다. 멜버른처럼 남반구에 있는 도시는 계절이 반대로 표현됩니다.

시각과 일출·일몰은 각 도시의 현지 시간입니다.

## 설정

오른쪽 위 **톱니바퀴**를 누릅니다. 설정은 기기에 저장됩니다.

- **언어**: 한국어, English
- **기본 도시**: 페이지를 열 때 처음 보여줄 도시. `마지막에 본 도시`로 두면 직전에 보던 도시로 시작합니다. 주소의 `?city=`가 있으면 그 도시가 우선합니다.
- **미리보기 기능**: 끄면 미리보기 버튼이 사라지고 아래의 주소 옵션도 적용되지 않습니다.

## 다른 날씨 미리 보기

화면의 **미리보기** 버튼이나 주소 옵션을 사용합니다.

`?weather=snow&month=1&hour=21`

- `weather`: `clear` `partly` `overcast` `rain` `thunder` `snow` `fog` `windy`
- `month`: 1~12
- `hour`: 0~24, `sunrise`, `sunset`

## PC에서 실행

```sh
python3 -m http.server 8000
```

## 구조

| 파일 | 역할 |
| --- | --- |
| `js/weather.js` | Open-Meteo 날씨·대기질 조회와 캐시 (API 키 불필요) |
| `js/kit.js` | 지오메트리 병합, 눈과 창문 불빛 재질, 월별 식생, 나무, 기와지붕 |
| `js/effects.js` | 하늘, 구름, 비, 눈, 바람, 안개, 번개, 강물 |
| `js/scene.js` | 지형, 물, 시가지, 나무, 다리와 탑 등 도시 공용 틀 |
| `js/props.js` | 한옥, 불상, 성당, 배, 풍력발전기 등 여러 도시가 함께 쓰는 소품 |
| `js/main.js` | 날씨를 장면 상태로 변환, 배경색, 카메라, UI |
| `cities/대륙/국가/도시.js` | 도시별 지형과 랜드마크 |

```
cities/
├── asia/
│   ├── korea/        서울, 부산, 대구, 대전, 광주, 전주, 부천, 안산, 당진, 춘천, 속초, 양양, 태백, 고성, 남해, 제주, 울릉도, 독도
│   └── japan/        도쿄, 오사카
├── americas/
│   └── usa/          뉴욕, LA, 샌프란시스코
├── europe/
│   ├── uk/           런던
│   ├── france/       파리, 니스
│   ├── czechia/      프라하
│   ├── hungary/      부다페스트
│   └── switzerland/  그린델발트
└── oceania/
    ├── australia/    멜버른
    └── fiji/         나디
```

도시를 추가하려면 해당 폴더에 `Scene.define({...})`를 호출하는 파일을 만들고 `index.html`에 스크립트를 한 줄 추가합니다. `continent`와 `country` 값에 따라 도시 목록에 자동으로 나타납니다. 새 대륙이나 국가라면 `js/main.js`의 `EN`에 영어 이름도 넣습니다.

파일을 고친 뒤에는 `index.html`의 `?v=` 값을 새 값으로 바꿔서 올립니다. 그래야 브라우저에 저장된 이전 파일과 새 파일이 섞이지 않습니다.

```sh
sed -i "s/?v=[^\"]*/?v=$(date +%Y%m%d%H%M)/" index.html
```

큐브 뒤 배경색은 `js/main.js`의 `PAGE`에서 날씨별로 낮과 밤 색을 정합니다.

## 구형 기기 제약

- 코드는 ES5, 렌더링은 WebGL1만 사용합니다. three.js는 r124로 고정되어 있으며, 최신 버전은 iOS 12에서 동작하지 않으므로 올리지 마세요.
- 30fps로 제한하고, 프레임이 떨어지면 렌더링 해상도를 자동으로 낮춥니다.

날씨 데이터: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, 비상업적 이용 무료). 대기질: Open-Meteo를 통한 CAMS(Copernicus Atmosphere Monitoring Service) 자료. three.js: MIT.
