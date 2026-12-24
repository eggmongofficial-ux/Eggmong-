# EGGMONG Theme Learning 12 — Smart Learning Time 연동 문서 (SMART_LEARNING_THEME_INTEGRATION)

- 작성: 하나팀장 · 2026-12-23 (America/New_York)
- 위치: `work/eggmong-theme-learning-12/` (독립 로컬 시제품 · 외부 요청 0 · 비용 $0 · 생성형 AI 아님)
- 대상: **김실장님** (Smart Learning Time · 월드/홈페이지 통합)
- 상태: **시제품 인터페이스 v1.0** — 실제 SLT 런타임에 버튼·라우팅을 연결하는 작업은 아직 하지 않았습니다. 이 문서는 **실제로 구현된 계약**(단일 `localStorage` 키 `eggmong_tl12_v1`, `window.TL12`, `tl12:event`)을 그대로 적은 것입니다.

---

## 1. 한눈에 보는 계약

| 계층 | 계약 | 비고 |
|---|---|---|
| **로컬 저장** | **단일 키 `eggmong_tl12_v1`** (JSON 문자열) | 이 시제품은 다른 `localStorage` 키를 만들지 않음. SLT 키 `eggmong_smart_learning_time_v1`에는 **쓰지 않음** |
| **진행 상태** | `state.band` + `state.themes[no]` | 테마별 방문·듣기·따라말하기·퀴즈·게임·노래·워크시트·교재 메타 |
| **연령 밴드** | `BABY` · `KIDS` · `JUNIOR` · `EXPLORER` (배타 4밴드) | 슬롯 매핑은 SLT와 1:1 (`baby_2_4` / `kids_4_6` / `junior_6_8` / `explorer_8_12`) |
| **공개 API** | `window.TL12` — 읽기 중심 + `setBand` | 허브·테마 페이지 스크립트 `assets/js/tl12.js`가 정의 |
| **이벤트 버스** | `document.addEventListener('tl12:event', e => e.detail)` | 각 이벤트 `{type, at(ISO), storageKey, ...payload}` |
| **금지 API** | `getUserMedia` · `MediaRecorder` · `SpeechRecognition` · `fetch`/XHR/WebSocket · 쿠키 | 코드·QA 실측 0회 |
| **음성** | 브라우저 내장 `speechSynthesis`로 **미션 문장 읽기**만 | 녹음 음원 아님 · 마이크 아님 |
| **Theme 09** | `EMO-GATE-01` — 데이터 0 · 문항 0 · 라우팅 대상 아님 | 어떤 연동도 Theme 09로 보내지 않음 |

---

## 2. 저장 상태 — 단일 키 `eggmong_tl12_v1`

키: **`eggmong_tl12_v1`** — `assets/js/tl12.js`의 `TL12.storageKey`와 동일합니다.

```json
{
  "schemaVersion": "1.0",
  "band": "KIDS",
  "themes": {
    "01": {
      "visited": { "theme": 1, "listen": 1, "speak": 1, "quiz": 1, "game": 1, "sing": 1, "worksheet": 1, "book": 1 },
      "listen": { "KIDS": 2 },
      "speak": { "KIDS": ["t01-kids-02", "t01-kids-04"] },
      "quiz": { "KIDS": { "attempts": 1, "best": 14, "last": 14, "total": 16 } },
      "games": { "abc-race": 1 },
      "sing": { "opened": ["Track 02"] },
      "worksheet": { "opened": 1, "done": true },
      "book": {}
    }
  },
  "lastActivity": { "theme": "01", "section": "quiz", "at": "2026-12-23T23:15:00.000Z" },
  "updatedAt": "2026-12-23T23:15:00.000Z"
}
```

### 2-1. 필드 설명

| 필드 | 타입 | 설명 |
|---|---|---|
| `schemaVersion` | string | 현재 `"1.0"` |
| `band` | enum | `BABY` `KIDS` `JUNIOR` `EXPLORER` — 허브 필터와 테마 페이지 밴드 선택이 공유하는 마지막 선택값(기본 `KIDS`) |
| `themes[no]` | object | 키는 2자리 테마 번호 문자열 `"01"`–`"12"` 중 **활성 11개만** 생성됨. Theme 09는 어떤 경로로도 생성되지 않음 |
| `themes[no].visited` | object | 섹션 방문 횟수. `theme`은 테마 페이지 진입 횟수 |
| `themes[no].listen[band]` | number | Listen & Learn에서 🔊 Listen을 누른 횟수 |
| `themes[no].speak[band]` | string[] | “I said it”으로 완료 표시한 미션 id 목록 (최대 16) |
| `themes[no].quiz[band]` | object | `attempts`(완료 판 수) · `best`(첫 시도 정답 최고) · `last`(마지막 판) · `total`(16) |
| `themes[no].games[gameId]` | number | 게임 링크를 누른 횟수 |
| `themes[no].sing.opened` | string[] | 펼쳐 본 트랙/챈트 코드 |
| `themes[no].worksheet` | object | `opened`(PDF 링크 클릭 수) · `done`(완료 표시 bool) |
| `themes[no].book` | object | 예약(현재 기록 없음) |
| `lastActivity` | object\|null | 마지막 상호작용 `{theme, section, at}` — “이어서 하기”에 사용 |
| `updatedAt` | string | 마지막 저장 시각 ISO |

### 2-2. 저장 규칙

1. 쓰기는 `assets/js/tl12.js` 안에서만 일어나며 키는 `eggmong_tl12_v1` 하나뿐입니다.
2. 같은 기기·브라우저의 로컬 저장만 사용합니다(계정 동기화 없음).
3. 아동 개인정보를 저장하지 않습니다: 이름·생년월일·음성·발화 전사·위치 없음. 퀴즈는 **숫자 점수만** 저장합니다.
4. 쿠키·네트워크 전송·`fetch`/XHR 없음. `localStorage`가 막힌 환경에서는 조용히 메모리 상태로 동작합니다.
5. SLT의 키 `eggmong_smart_learning_time_v1`은 읽지도 쓰지도 않습니다.

---

## 3. 공개 API — `window.TL12`

```js
window.TL12 = {
  storageKey: 'eggmong_tl12_v1',
  version: '1.0',
  getState(): State,                 // 현재 저장 상태 (없으면 기본값 반환, 쓰기 없음)
  getBand(): 'KIDS',                 // 현재 밴드
  setBand('BABY'|'KIDS'|'JUNIOR'|'EXPLORER'): boolean,  // 저장 + 'band_changed' 이벤트 발행
  getTheme('01'): ThemeState,        // 해당 테마 상태 (없으면 기본 구조로 생성해 반환; 저장은 다음 쓰기 때)
  getCurrentQuestion(): {id, band, choices, answer} | null,  // 테마 페이지 퀴즈의 현재 문항 (읽기 전용)
  speak(text): boolean               // 브라우저 내장 TTS로 읽기 (녹음·마이크 아님)
}
```

- `getState()`는 `eggmong_tl12_v1`의 파싱 결과를 돌려줍니다. 저장 전 기본값은 `{schemaVersion:'1.0', band:'KIDS', themes:{}, lastActivity:null, updatedAt:null}`.
- 허브(`index.html`)와 테마 페이지(`themes/theme-XX.html`) 모두에서 이 스크립트가 로드됩니다. 잠금 페이지(`themes/theme-09.html`)는 `tl12.js`를 **로드하지 않습니다**.

---

## 4. 이벤트 — `document.addEventListener('tl12:event', …)`

```js
document.addEventListener('tl12:event', function (e) {
  // e.detail = { type, at, storageKey, ... }
});
```

| `detail.type` | 언제 | 추가 필드 |
|---|---|---|
| `band_changed` | 밴드 선택/변경 | `band` |
| `theme_opened` | 활성 테마 페이지 진입 | `theme`, `band` |
| `section_viewed` | 7섹션 탭 열림 | `theme`, `section`, `band` |
| `listen_played` | Listen 카드 🔊 클릭 | `theme`, `section:'listen'`, `band`, `itemId` |
| `speak_marked` | “I said it” 토글 | `theme`, `section:'speak'`, `band`, `itemId`, `done`, `count` |
| `quiz_answered` | 보기 선택(첫 오답 포함) | `theme`, `band`, `qid`, `firstTry`, `index` |
| `quiz_completed` | 16문항 완료 | `theme`, `band`, `score`, `total` |
| `game_opened` | 게임 링크 클릭 | `theme`, `band`, `game` |
| `song_opened` | 곡/챈트 행 펼침 | `theme`, `band`, `song` |
| `worksheet_opened` | 샘플 PDF 링크 클릭 | `theme`, `band` |
| `worksheet_done` | 워크시트 완료 토글 | `theme`, `band`, `done` |

모든 이벤트는 `detail.at`(ISO)과 `detail.storageKey`(`eggmong_tl12_v1`)를 포함합니다. 브라우저 `CustomEvent`가 없는 환경에서는 조용히 건너뜁니다.

---

## 5. SLT와의 연결 방법 (권장 · 아직 미배선)

### 5-1. 밴드 1:1 매핑

| Theme Learning 12 (`TL12`) | SLT `ageBand` | 원본 English `level` 코드 | 라벨 |
|---|---|---|---|
| `BABY` | `BABY` | `baby_2_4` | BABY 2–3 |
| `KIDS` | `KIDS` | `kids_4_6` | KIDS 4–5 |
| `JUNIOR` | `JUNIOR` | `junior_6_8` | JUNIOR 6–7 |
| `EXPLORER` | `EXPLORER` | `explorer_8_12` | EXPLORER 8–11 |

- SLT에서 과목 `English` 세션을 시작할 때 같은 밴드를 쓰고 싶다면 `window.TL12.setBand(sltConfig.ageBand)`를 호출하거나, `tl12:event`의 `band_changed`를 받아 SLT 쪽 기본값을 맞추면 됩니다(양방향 강제 동기화는 하지 않음).
- Theme Learning 12는 SLT의 문제은행을 대체하지 않습니다. SLT는 연속 세션, Theme Learning 12는 **테마별 7섹션 메뉴**입니다.

### 5-2. “이어서 하기” CTA (SLT 홈 → Theme Learning 12)

```js
var s = window.TL12.getState();
if (s.lastActivity && s.lastActivity.theme !== '09') {
  var url = 'themes/theme-' + s.lastActivity.theme + '.html?band=' + s.band;
  // 버튼/링크에 url 연결
}
```

- 테마 페이지는 `?band=` 쿼리를 우선 읽고, 없으면 `state.band`를 사용합니다.
- `?tab=`은 지원하지 않습니다(첫 탭은 항상 Listen & Learn).

### 5-3. 퀴즈 결과를 SLT 진행에 반영하려면 (선택 · 미구현)

```js
document.addEventListener('tl12:event', function (e) {
  if (e.detail.type === 'quiz_completed') {
    // e.detail = {theme:'01', band:'KIDS', score:14, total:16}
    // SLT 쪽 기록(예: English 연습 완료)에 원하는 형태로 적재 — 현재는 어댑터 없음
  }
});
```

- Theme Learning 12는 **자기 키(`eggmong_tl12_v1`)만** 씁니다. SLT 기록을 원하면 김실장님 쪽 어댑터가 위 이벤트를 받아 처리해야 합니다.

### 5-4. Theme 09 라우팅 금지

- Theme 09는 `themes/theme-09.html` 잠금 안내 페이지만 존재하며, `window.TL12_THEME` 데이터도 `tl12.js` 동작도 없습니다.
- 허브·SLT 어디에서도 Theme 09를 “시작” 버튼이나 퀴즈/게임 링크로 연결하지 마세요. 링크가 필요하면 잠금 안내 페이지로만 보냅니다.
- `data/themes_12.json`의 Theme 09 항목은 `status: "locked"`, `bands: {}`, `games: []`, `songs: null`, `worksheet: null`, `book: null`, `etsy: null`입니다.

---

## 6. 데이터 — `data/themes_12.json`

| 키 | 내용 |
|---|---|
| `bands` | 4연령 밴드 정의 (`id`, `label`, `age`, `sourceCode`, `desc`) |
| `sections` | 7섹션 정의 (`listen`, `speak`, `game`, `quiz`, `sing`, `worksheet`, `book`) |
| `counts` | 활성 11 · 잠금 1 · 활성 미션/문항 704 · 번들 음원 0 · 샘플 11 등 |
| `themes[].sections` / `sectionSummary` | 섹션별 `available` / `partial` / `locked` 상태와 설명 |
| `themes[].bands.BABY.items` | 미션 16개: `id`, `kind`, `text`, `prompt`, `say`, `sayWord`, `bookRef`, `songMatch` |
| `themes[].bands.BABY.questions` | 퀴즈 16문항: `id`, `kind`, `prompt`, `speech`, `choices`, `answer`, `hint`, `hint2`, `sayWord`, `tier` |
| `themes[].games` | 실제 게임 링크(`external: true` = eggmong.net 라이브, `false` = 로컬 사본 경로) |
| `themes[].songs` | 10곡/챈트 목록, `albumStatus`, `streamingStatus`, 링크 |
| `themes[].worksheet` | 샘플 PDF·미리보기 경로, 2쪽 |
| `themes[].book` | `sourceBook` 메타(단원·단어·표현·쪽 참조) |
| `themes[].etsy` | 부모 전용 Etsy 실측 링크·가격·listingId |

- 정적 페이지(`themes/theme-XX.html`)는 자기 테마 데이터만 `<script>window.TL12_THEME = {…}</script>`로 인라인 포함합니다. **`fetch`를 쓰지 않으므로 `file://`에서도 열립니다.**
- Theme 09 항목에는 미션·곡·샘플·교재·Etsy가 **들어 있지 않습니다.**

---

## 7. 검증 (QA가 실측)

`qa/qa_test.py`가 headless Chromium에서 다음을 확인합니다:

- `localStorage` 키가 정확히 `eggmong_tl12_v1` 하나뿐인지
- 퀴즈 16문항 완료 후 `themes[n].quiz[band].best/last/attempts/total`이 기록되는지
- 밴드 필터 변경이 `band`에 저장되고, 다른 밴드의 문항이 섞이지 않는지
- `getUserMedia` / `MediaRecorder` / `SpeechRecognition` 호출 0회
- 테마 09 잠금 페이지에서 `tl12.js` 미로드 · 활동 0 · 음성 호출 0
- 외부 네트워크 요청 0 · 콘솔 에러 0 · pageerror 0

---

## 8. 한계와 다음 단계

- **미배선**: SLT 런타임·홈페이지에서 이 시제품으로 가는 버튼/라우팅은 아직 없습니다. 김실장님이 배포 시 `themes/theme-XX.html?band=…` 링크를 연결하면 됩니다.
- **로컬 전용**: 계정 동기화·기기 간 이어하기는 없습니다(`localStorage`만).
- **음원 재생 없음**: Sing Along은 트랙 목록만. 실제 재생을 붙이려면 별도 전달 경로·저작 검토가 필요합니다.
- **마이크 없음**: Speak & Repeat는 자기확인 방식. 마이크 권한·음성 외부 처리 검증 전까지 도입하지 않습니다.
