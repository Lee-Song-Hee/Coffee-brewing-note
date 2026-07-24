# 코드 구조 (ARCHITECTURE.md)

v2.0부터 `coffee-log.html`은 마크업 뼈대만 담당하고, CSS·JS는 `css/`, `js/` 아래 기능별 파일로 분리되어 있습니다 (배경은 `MEMORY.md` 9차 요청 참고). 각 `js/*.js` 파일 맨 위 배너 주석 `/* ══════ 구역명 ══════ */`이 곧 파일의 이름/역할이며, 아래 "스크립트 구역별 함수 맵"의 각 소제목이 실제 파일 경로입니다.

**분리 방식의 제약**: 모든 스크립트는 classic `<script src="js/xxx.js">`로 로드됩니다(ES 모듈 아님). 이는 `file://`로 더블클릭해서 여는 오프라인 경험을 유지하기 위함이며, `js/init.js`가 항상 마지막에 로드되어 다른 모든 파일의 최상위 함수를 호출합니다(로드 순서 자체는 함수 선언 호이스팅 덕분에 `init.js` 이전이라면 크게 중요하지 않습니다).

## 파일 레이아웃

```
coffee-log.html          — <head> 메타 + <link css/style.css> + <body> 마크업 + <script src> 목록
css/
└─ style.css              — 전체 CSS (CSS 변수 :root, 컴포넌트별 클래스)
js/                        — 아래 순서대로 <script src>로 로드됨 (init.js가 항상 마지막)
├─ data.js                — 데이터 계층
├─ theme.js                — 다크 모드 + PWA
├─ ui-custom.js             — UI 꾸미기 (v1.3)
├─ nav.js                  — 네비게이션 / 모달 공통
├─ timer.js                — 추출 타이머
├─ photos.js                — 기록 사진 첨부
├─ log-form.js              — 기록 폼 (브루잉/에스프레소)
├─ feedback.js              — 다음 추출 개선 피드백
├─ log-list.js              — 기록 목록 & 상세
├─ beans.js                 — 원두 관리
├─ presets-guide.js          — 유명 레시피 프리셋 + 따라하기 가이드
├─ recipes.js                — 레시피
├─ dashboard.js              — 대시보드
├─ stats.js                  — 통계
├─ settings.js               — 설정 · 백업
└─ init.js                   — 초기화 (load(); applyTheme(); ... 진입점)
```

`<body>` 자체 구조:
```
<header>       — 앱 제목 + 탭 내비게이션(#nav, data-v 속성)
<main>         — 6개 <section class="view"> (view-dash/logs/beans/recipes/stats/settings)
                 ※ logs·stats만 정적 HTML 골격, 나머지는 JS가 innerHTML로 생성
#fab, #fabmenu — 플로팅 + 버튼 (기록/원두 바로가기)
#overlay > #modal — 공용 모달 (모든 폼·상세가 여기 렌더링됨)
#toast
```

## 스크립트 구역별 함수 맵

### 데이터 계층 (`js/data.js`)
| 항목 | 설명 |
|---|---|
| `LS_KEY` | `'coffeeLogApp.v1'` — 변경 금지 |
| `S` | 전역 상태 `{beans[], logs[], recipes[], settings}` |
| `load()` / `save()` | localStorage 읽기/쓰기. `load()` 끝에서 `migrate()` 호출 |
| `migrate()` | 구버전 데이터 보정: `settings.flavorTags` 초기화, `bean.purchases` 생성, `bean.noStock` 기본값, `settings.theme` 기본값(auto), `log.photos` 배열 보정 |
| `uid()`, `todayStr()`, `nowTime()`, `fmt1()`, `esc()` | 유틸. `esc()`는 HTML 이스케이프 — 모든 사용자 입력 출력에 필수 |
| 상수 | `BREW_METHODS`, `ESP_DRINKS`, `ROAST_LEVELS`, `PROCESSES`, `TASTE_KEYS`(6개 맛 항목), `FLAVOR_TAGS`(기본 태그 — 실제 사용 목록은 `S.settings.flavorTags`) |
| 파생값 | `beanById`, `beanName(id)`, `logBeanName(log)`(단발성 원두 포함 — 표시용은 항상 이걸 사용), `beanUsed`, `adjSum(b)`(v1.4 보정 합), `beanRemain`(소진 시 0, 보정 반영), `beanForecast(b)`(v1.4 남은 회분·소진 예상일), `restDays`, `ratioStr`, `extYield(log)` |

### 테마 / PWA (v1.2) (`js/theme.js`)
| 함수 | 역할 |
|---|---|
| `applyTheme()` | `S.settings.theme`(light/dark/auto)에 따라 `<html data-theme>` 설정 + 헤더 버튼 아이콘·theme-color 메타 갱신. auto는 `prefers-color-scheme` 미디어쿼리 감시 |
| `setTheme(t)` / `cycleTheme()` | 저장 + 적용. 통계 탭이 열려 있으면 차트 재렌더(글자색 갱신). 헤더 🌗 버튼은 light→dark→auto 순환 |
| `setupPWA()` | data URI manifest `<link>` 동적 주입. 서비스 워커는 `file://`에서 등록되지 않으므로 없음 |

다크 모드 CSS는 `:root` 변수 + `html[data-theme=dark]` 오버라이드로 구현. 하드코딩 색은 v1.2에서 전부 변수화(`--field`, `--hover`, `--bar`, `--fset`, `--dialbg`, `--btng`, `--calc`).

### UI 꾸미기 (v1.3) (`js/ui-custom.js`)
| 함수 | 역할 |
|---|---|
| `UI_DEFAULTS` | 기본값 상수 `{brown,accent,bg,font,timer,radius}` |
| `applyUI()` | `S.settings.ui`를 `documentElement` 인라인 CSS 변수로 적용(테마 규칙보다 우선) + `<style id="custom-css">`에 사용자 CSS 주입 |
| `uiChanged(withCss)` | 설정 폼 → `S.settings.ui`. **기본값과 같으면 delete** (다크 테마 충돌 방지). `withCss===true`일 때만 CSS 반영 |
| `shade(hex,p)` | 색 밝기 조정 헬퍼 — 포인트 색에서 `--brown-d`(−30%), 강조 색에서 `--accent-l`(+72%) 파생 |
| `resetUI()` | `settings.ui={}` + 인라인 변수 제거 |

### 네비게이션 / 모달 공통 (`js/nav.js`)
`showView(v)` — 탭 전환 + 해당 뷰 render 호출. `openModal(html)` / `closeModal()`(타이머 `tmrHalt()` 호출 포함). `toggleFab()`.

### 추출 타이머 구역 (v1.2) (`js/timer.js`)
전역 `TMR={run,t0,acc,int,laps}`. `timerRow()`(폼 마크업), `tmrToggle()`(시작/정지 — 정지 시 `l-brewtime`에 자동 입력: 브루잉 `m:ss`, 에스프레소 `NN초`, input 이벤트 발생시켜 다이얼인 도우미 갱신), `tmrLap()`, `tmrReset()`, `tmrHalt()`(모달 닫힘 시).

### 사진 첨부 구역 (v1.2) (`js/photos.js`)
`photoFieldset()`(폼 마크업), `addPhotos(input)` → `shrinkImage(src,900,cb)`(canvas 리사이즈, JPEG 0.72) → `window._formPhotos`에 push(최대 3장) → `renderPhotoPreview()`. `removePhoto(i)`. 저장은 `collectForm()`이 `photos` 필드로 수집. `repeatLog()`는 사진 미복사.

### 기록 폼 구역 (`js/log-form.js`)
| 함수 | 역할 |
|---|---|
| `beanOptions(sel, customSel)` | 원두 select 옵션 (잔량·D+일 표기, `__custom` 직접입력 옵션 포함) |
| `onBeanSelChange(v)` | `__custom` 선택 시 이름 입력란 토글 |
| `grinderOptions`, `tasteSliders`, `flavorChips(selected)` | 폼 부품. `flavorChips`는 `S.settings.flavorTags` ∪ 선택된 태그 표시 + 즉석 추가 입력란 |
| `addTagInline()` | 폼에서 새 태그 추가(설정에 저장 + 자동 선택) |
| `openLogForm(type, editId, prefill)` | 기록 폼 모달. type: `'brew'`\|`'espresso'`. prefill은 레시피/재추출용 |
| `calcRatio()` | dose·water/yield → 비율 표시 |
| `attachDialWatcher()` | (에스프레소 폼) 입력 중 실시간 다이얼인 힌트 |
| `collectForm(type)` | 폼 → log 객체. `__custom`이면 `beanId:null, beanCustom:이름` |
| `saveLog(type, editId, alsoRecipe)` | 저장. alsoRecipe=true면 저장 후 레시피 폼 열기 |
| `delLog(id)`, `applyRecipeToForm(rid)`, `repeatLog(id)` | 삭제 / 레시피 프리필 / 같은 설정 재추출 |

### 개선 피드백 구역 (`js/feedback.js`)
`improveTips(log)` → `[[제목, 본문], …]` 배열 반환. 판정 순서: ① 브루잉 TDS×수율 4분면 ② 에스프레소 시간·비율 ③ 맛 항목별(산미/단맛/쓴맛/바디/향/후미) ④ 총평. 기록 상세 모달의 "💡 다음 추출 개선 제안" 카드에서 사용.

### 기록 목록·상세 구역 (`js/log-list.js`)
`renderLogs()`(필터·검색·정렬), `logFilterBeanSel()`, `openLogDetail(id)`(스펙 테이블 + 맛 바 + 피드백 카드 + 액션 버튼).

### 원두 구역 (`js/beans.js`)
| 함수 | 역할 |
|---|---|
| `renderBeans()` | 카드 목록. 잔량 바, D+일 배지, 단발성 배지, 구매 이력 `<details>`, 보관 목록 |
| `openBeanForm(editId)` / `saveBean(editId)` | 등록·수정. 신규 등록 시 weight/price가 있으면 `purchases[0]` '최초 구매' 생성. `noStock` 체크박스 |
| `openRestockForm(id)` / `saveRestock(id)` | 재입고: purchases push + weight/price 누적 + 로스팅일 갱신(선택) + 보관 원두 자동 복원 + **소진 원두 재활성화(finishedDate 해제, v1.4)** |
| `delPurchase(id, idx)` | 구매 이력 삭제 + weight/price 롤백 |
| `finishBean(id)` | v1.4: 사용 완료 처리 — `finishedDate` 기록 + 자동 보관. 잔량 0 취급, 알림 제외 |
| `openAdjustForm(id)` / `saveAdjust(id)` | v1.4: 실측 잔량 입력 → 차이를 `adjustments`에 push (`adj-*` ID) |
| `delAdjust(id, idx)` | v1.4: 보정 이력 삭제 (잔량 재계산) |
| `toggleArchiveBean(id)`, `delBean(id)` | 보관/복원, 삭제(기록은 '(삭제된 원두)'로 표시됨) |

### 유명 레시피 + 따라하기 가이드 구역 (v1.4) (`js/presets-guide.js`)
| 항목 | 설명 |
|---|---|
| `PRESET_RECIPES` | 내장 유명 레시피 7종. `steps:[[초,안내문],…]` 포함. 수정은 자유지만 검증된 수치임 |
| `parseTimeSec(s)` / `recipeSteps(r)` | v1.5: 시간 문자열 파싱 / 레시피→단계 변환 (프리셋은 steps 그대로, 내 레시피는 뜸·푸어링·추출시간에서 생성) |
| `scaleTxt(txt,sc)` / `guideStepsHtml` | v1.5: 안내문 속 `Ng` 수치를 원두량 비율로 환산해 렌더 |
| `openGuide(key)` / `openGuideMy(id)` / `showGuide(r)` | 가이드 모달(프리셋/내 레시피 공용): `g-dose` 입력으로 사용할 원두량 지정 → `guideRescale()`이 단계 수치 실시간 환산. 타이머는 공용 `TMR`(`tmr-disp`/`tmr-btn`), 단계는 `gs-N` |
| `guideHighlight()` | `tmrTick()`이 `window._guide` 있으면 매 틱 호출 — `window._guideSteps` 기준 현재 단계 하이라이트 |
| `guideFinish()` | 타이머 정지 → 실측 시간+환산된 dose/물량으로 `openLogForm` 프리필 + `l-recipe` select 연결 |
| `copyPreset(key)` | 프리셋을 `S.recipes`로 복사 (steps는 pours 필드에 요약 문자열로) |
| `renderFormGuide()` / `formGuideHighlight()` / `applyScaledWater()` | v1.5: 기록 폼 내 가이드 패널(`#l-guide`, 단계 `lgs-N`). `applyRecipeToForm`이 `window._formRecipe` 설정, `calcRatio()`가 원두량 변경 시 재렌더(환산). [물량 칸에 적용]은 환산 총 물량을 `l-water`에 반영 |

### 레시피 구역 (`js/recipes.js`)
`renderRecipes()`(내 레시피 + 프리셋 섹션), `openRecipeForm(editId, fromLog)`(기록/신규 양쪽에서 진입), `saveRecipe()`, `delRecipe()`, `brewFromRecipe(id)`(기록 폼 프리필 + 가이드 연결).
v1.6 단계 편집기: `recipeStepRow(s)`(행 마크업 — "물 Ng까지 — 설명"을 시간/물량/설명 필드로 분해), `addStepRow()`, `collectRecipeSteps()`(행 → `[[초,안내문]]` 직렬화, 시간순 정렬). `saveRecipe`가 `data.steps`로 저장.

### 대시보드 구역 (`js/dashboard.js`)
`renderDash()` — 타일 4개(총기록/주간/평균/원두수), 알림(디게싱·잔량 15% 미만, noStock 제외), 최고의 한 잔, 최근 5건.

### 통계 구역 (`js/stats.js`)
`mkChart(id, cfg)`(기존 인스턴스 destroy 후 생성), `statBeanSel()`(원두 필터 옵션 채움, 현재 값 반환), `renderStats()` — 상단 필터(`st-period` 전체/30/90일, `st-bean`)를 로그에 적용 후 타일 + 차트 5종 렌더: `ch-score`(점수 추이 라인), `ch-method`(도넛), `ch-bean`(원두별 평균 가로바), `ch-ext`(TDS×수율 산점도 + 인라인 플러그인 `targetZone`으로 수율 18–22%×TDS 1.15–1.45% 목표 박스 그리기), `ch-taste`(브루잉vs에스프레소 맛 레이더). 렌더 시 `Chart.defaults.color/borderColor`를 CSS 변수에서 읽어 테마 대응.

### 설정 구역 (`js/settings.js`)
`renderSettings()` — 백업(JSON/CSV), 태그 관리, 그라인더·물 목록, 샘플 데이터, 초기화.
`addFlavorTagSetting()`, `removeFlavorTag()`, `resetFlavorTags()`, `saveSettings()`, `exportJSON()`, `importJSON()`(migrate 호출), `exportCSV()`(BOM 포함, 엑셀 호환), `dl()`, `wipeAll()`, `loadSample()`(migrate 호출).

### 초기화 (`js/init.js`)
`refreshAll()` → 헤더 카운트 갱신 + 현재 탭 재렌더. 마지막 줄: `load(); refreshAll();`

## 데이터 모델

```js
S = {
  beans: [{
    id, name, roaster, origin, variety, process, roastLevel, altitude,
    roastDate, buyDate,          // 'YYYY-MM-DD'
    price,                        // 총 구매액(원) — purchases 합계와 동기
    weight,                       // 총 구매량(g) — purchases 합계와 동기
    purchases: [{date, amount, price, memo}],  // 구매 이력 (재입고 누적)
    adjustments: [{date, delta, memo}],        // v1.4: 실측 보정 이력 (delta는 ±g)
    finishedDate: null | 'YYYY-MM-DD',         // v1.4: 소진(사용 완료) 처리일 — 있으면 잔량 0
    noStock,                      // true = 단발성(잔량 추적 안 함)
    notes, archived
  }],
  logs: [{
    id, type: 'brew'|'espresso', date, timeOfDay, method,
    beanId,                       // 등록 원두 id 또는 null
    beanCustom,                   // beanId 없을 때 직접 입력한 원두 이름
    dose, temp, grinder, grind, brewTime, waterType, tds,
    // brew 전용: water, bloomWater, bloomTime, pours, beverage
    // espresso 전용: yield, pressure, preInfusion, basket
    taste: {aroma, acidity, sweetness, body, bitterness, aftertaste},  // 1–10
    score,                        // 1–10 (0.5 단위)
    tags: [], memo,
    photos: []                    // v1.2: dataURL(JPEG, 긴 변 ≤900px), 최대 3장
  }],
  recipes: [{ id, type, name, method, dose, temp, grinder, grind, brewTime, memo,
              steps: [[초, 안내문], ...],   // v1.6: 프리셋과 동일 형식. 물량 포함 시 "물 Ng까지 — 설명"
              /* brew */ water, bloomWater, bloomTime, pours,
              /* espresso */ yield, pressure, preInfusion }],
  settings: { grinders: [], waters: [], flavorTags: [], theme: 'auto'|'light'|'dark',
              ui: { brown?, accent?, bg?, font?, timer?, radius?, css? } }  // v1.3: 기본값과 같은 키는 없음
}
```

## 렌더링 흐름

```
사용자 액션 → S 변경 → save() → renderX() 또는 refreshAll()
                                  └ 모달 작업 후에는 closeModal() → toast() → refreshAll()
```

파생 데이터(잔량·수율·D+일)는 저장하지 않으므로 렌더 함수가 항상 최신값을 계산합니다.
