# EGGMONG Theme Learning 12 — 자동 QA·시각 검수 보고 (QA_REPORT)

- 작성: 하나팀장 · 2026-12-23 (America/New_York)
- 대상: `work/eggmong-theme-learning-12/` (독립 로컬 시제품 · 공개 배포 0 · 비용 $0)
- 근거: 대표 승인 업무지시 스레드 `1a2a552b744fa23f` (2026-12-23 18:53 ET)
- 스크립트: `qa/qa_test.py` · 원자료 `qa/qa_results.json` · 요약 `qa/qa_summary.md`

## 1. 결과 한눈에

| 구분 | 검사 | PASS | FAIL |
|---|---:|---:|---:|
| static (파일·데이터·금지 API·바이트 동일·Etsy 규칙) | 30 | 30 | 0 |
| desktop 1280×800 | 404 | 404 | 0 |
| mobile 390×844 @2x | 404 | 404 | 0 |
| small 360×844 @2x | 79 | 79 | 0 |
| **합계** | **917** | **917** | **0** |

분류별: theme 729 · hub 84 · lock 66 · static 30 · game 8.

실행 명령:

```bash
cd work/eggmong-theme-learning-12
LD_LIBRARY_PATH=/workspace/.tmp/chlibs/usr/lib/x86_64-linux-gnu python3 qa/qa_test.py
```

브라우저: headless Chromium (Playwright) · 2026-12-23 19:30–19:31 ET 실행.

## 2. 필수 지표

| 지표 | 결과 | 검증 방법 |
|---|---|---|
| HTTP 200 | 허브·11테마·Theme 09·샘플 PDF 11·게임 링크 전부 200 | `resp.status` / `urllib` |
| 콘솔 에러 | **0** (모든 페이지·모든 뷰포트) | `console` type=error 수집 |
| pageerror | **0** | `pageerror` 수집 |
| **외부 네트워크 요청** | **0** (모든 페이지·모든 뷰포트) | `request` 이벤트에서 `http://127.0.0.1` 외 URL 필터 |
| 가로 넘침 | **0** (모든 페이지) | `scrollWidth - innerWidth <= 1` |
| 터치 타깃 | **<44px 0개** (모든 페이지·뷰포트) | 보이는 `button, a[href], [role=tab]` 실측 |
| Design System 1.0 | body `#F8FBFF`·글자 `#34445C`·카드 `#FFFFFF` radius ≥20 · 토큰 `--bg/--text/--en-bg` · 두꺼운 어두운 테두리 0 · 하드 어두운 그림자 0 · 선택 밴드/주 버튼 `#FFD54F` | computed style 검사 |
| 마이크/음성인식 API | **호출 0회** (`getUserMedia`·`SpeechRecognition`·`MediaRecorder` 카운터 0) | init script 계측 + 소스 스캔 |
| `localStorage` 키 | 정확히 **`eggmong_tl12_v1` 하나** (테마 09 페이지에서는 쓰기 0) | `Object.keys(localStorage)` |
| 브라우저 TTS | Listen/Speak/Theme 02 챈트 버튼에서만 `speechSynthesis.speak` 호출(계측) | init script 계측 |

## 3. 기능 검증 내역

### 3-1. 허브 (`index.html`)
- 활성 테마 카드 **11장** (01–08, 10–12) + 별도 잠금 카드 **1장** (Theme 09, `EMO-GATE-01`).
- 4연령 필터 4버튼: 클릭 시 `aria-pressed`·카드 밴드 문구·카드 href `?band=`·저장 `band` 값이 모두 바뀜. 밴드별 16미션·16문항 안내.
- 허브에 구매 링크 0 · 활성 카드가 Theme 09를 가리키지 않음.

### 3-2. 활성 11테마 × 7섹션 (desktop·mobile 전 테마)
- **Listen & Learn**: 16개 실제 미션 카드, 첫 카드 원문이 해당 밴드 데이터와 일치, 브라우저 TTS 고지 표시.
- **Speak & Repeat**: 16개 카드 + “마이크 없음 / Not Yet Available” 고지.
- **Play a Game**: 테마별 실제 게임 카드(1–3개) · 로컬 링크 200 확인 · 라이브 링크는 `eggmong.net` + `target=_blank rel=noopener`.
- **Quiz Time**: KIDS 첫 문항 `tXX-kids-` 확인, 보기 수 2~3, “Question 1 / 16”, “KIDS only”.
- **Sing Along**: 10곡/챈트 행, `Not Yet Available` 재생 고지, 행 펼침 동작. Theme 02는 “No album” + 4행 챈트 대본.
- **Worksheet**: 미리보기 2장 로드 완료(`naturalWidth>0`) + 샘플 PDF 200 + 전체 워크시트 미포함 고지.
- **Explore the Book**: 쪽수·단원 수·단어 칩·쪽 참조 렌더 + 전체 PDF 미포함 고지.
- **Etsy**: 활성 테마마다 1개, `#parents` 섹션 안에만 존재(활동 패널 0). 링크가 실측 URL과 일치.
- 7섹션 방문이 `eggmong_tl12_v1`의 `themes[no].visited`에 기록됨.

### 3-3. Theme 01 심화 상호작용 (desktop·mobile)
- Listen 🔊 클릭 → `speechSynthesis.speak` +1, `listen.KIDS` 기록.
- Speak “Hear it” +1, “I said it” 토글 → `speak.KIDS`에 미션 id 저장/해제.
- **퀴즈 16문항 완주**: 1번 문항에서 일부러 오답 → “Try again — no penalty” 힌트, Next 없음 → 정답 → “Great!” + Next → 나머지 15문항 정답 → 완료 화면 **15 / 16**.
  - 저장 확인: `quiz.KIDS = {attempts:1, best:15, last:15, total:16}` (첫 시도 기준, 오답 벌점 없음).
  - 완료 후에도 `localStorage` 키는 `['eggmong_tl12_v1']` 하나.
- **밴드 배타**: JUNIOR로 전환 → 퀴즈가 JUNIOR 전용 첫 문항(`t01-junior-…`)으로 초기화, Listen도 JUNIOR 16미션으로 교체. KIDS 문항 혼입 0.
- 게임 링크 클릭(새 탭) · Sing 행 펼침 저장 · Worksheet 완료 토글(true) · Book 메타 확인.
- 모든 상호작용 후에도 마이크 호출 0, 외부 요청 0, 콘솔 에러 0.

### 3-4. Theme 02 · Theme 10 특화
- Theme 02: “Read this chant” 버튼 → TTS +1. 로컬 Phonics Pop 링크 200 → 실제 게임 페이지 로드 200(외부 요청 0).
- Theme 10: 게임 카드 3개(라이브 1 Ice Cream Shop + 로컬 2 Supermarket Adventure·English Conversation), 로컬 링크 모두 200.

### 3-5. Theme 09 잠금 (`themes/theme-09.html`, desktop·mobile·small)
- `EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice` 정확 표시.
- 탭 0 · 패널 0 · 활동 아이템 0 · 보기 버튼 0 · 노래 행 0 · 게임 카드 0.
- 링크는 허브 복귀(`../index.html`)와 문서 링크뿐 — 샘플 PDF·게임·Etsy·활동 링크 0.
- `<script>` 0개 · `window.TL12` undefined · `speechSynthesis.speak` 호출 0 · 마이크 0 · `localStorage` 쓰기 0.
- 이미지는 공식 캐릭터 아트만.

## 4. 정적 검증 하이라이트
- 모든 작성 HTML: `noindex, nofollow` · 내부 테스트 배지 정확 문구 · 원격 스크립트/이미지/스타일 0.
- 작성 코드에서 `getUserMedia`·`SpeechRecognition`·`MediaRecorder`·`fetch(`·`XMLHttpRequest`·`WebSocket`·`sendBeacon`·`document.cookie`·`eval(` **0건**.
- `localStorage` 접근은 `assets/js/tl12.js` 2곳(getItem/setItem, 동일 KEY 상수)뿐.
- 데이터: 활성 704미션/704문항(11×4×16), 모든 문항 `answer ∈ choices`, 밴드 접두사 일치, Theme 09 데이터 0.
- 오디오/비디오 파일 0개(번들 음원 없음), Theme 09 샘플/게임 파일 0개(복사된 게임 자산에 있던 Theme 09 샘플 PDF도 **삭제**).
- 공식 캐릭터 JPG 9 + 원본 PNG 9 + Jua 폰트 + 무료 샘플 PDF 11 = 기존 원본과 SHA-256 동일.
- 복사 게임 파일 60+개 바이트 동일(Theme 09 샘플 1개 삭제 예외).
- Etsy 링크: 활성 11테마 각 1개, 실측 URL과 일치, 부모 섹션 밖 0.

## 5. 시각 검수 (대표 PNG 4장 직접 열어 확인)

| 파일 | 내용 | 확인 결과 |
|---|---|---|
| `screenshots/01_hub_desktop.png` | 허브 데스크톱 전체 | 카드 11+잠금 1 분리 · 밴드 필터 · DS 색상/라운드 양호 · 넘침 없음 |
| `screenshots/02_theme_detail_mobile.png` | Theme 01 모바일 탭·Listen | 7탭 2열 · 상태 칩 · Listen 카드 가독성 양호 |
| `screenshots/03_quiz_or_listen_mobile.png` | Theme 01 모바일 Quiz | 문항·보기 3개·진행바·KIDS only 칩 양호 |
| `screenshots/04_theme9_locked_mobile.png` | Theme 09 잠금 안내 | EMO-GATE-01 · 0 안내 · 복귀 버튼 · 활동 UI 없음 확인 |

검수 중 발견해 수정한 결함:
1. 허브 밴드 버튼에 나이(“BABY 2–3 2-3”)가 중복 표시 → 라벨만 표시하도록 수정.
2. Worksheet 미리보기 이미지에 `loading="lazy"`가 있어 숨긴 탭에서 열자 지연 로드 → 즉시 로드로 변경(QA도 로드 완료 대기).
3. 모바일 테마 히어로가 세로로 길어 첫 화면을 차지 → 폰트·캐릭터 크기 축소, 대표 캡처를 탭 영역 기준으로 조정.
4. 잠금 페이지 상단 브랜드 문구가 “Locked”만 줄바꿈 → 짧게 정리.
5. QA 스크립트의 키 정규식·Thread 02 챈트 행 셀렉터·잠금 페이지 링크/로컬스토리지 검사 보정(앱 문제 아님).

수정 후 QA 재실행: **917/917 PASS**.

## 6. 아직 검증하지 않은 것
- 실기기(스마트폰·태블릿) 실제 터치·스크린리더.
- 실제 청감(브라우저 TTS 목소리 품질, 게임 효과음).
- 외부 링크 실클릭(라이브 게임·Audiomack·eggmong.net #audio·Etsy) — QA에서 열지 않아 외부 요청 0 유지.
- 라이브 배포 후 동작·Smart Learning Time 런타임 실제 배선.

자세한 미완료 항목은 `docs/INCOMPLETE_ITEMS.md`, 원본 대조는 `docs/THEME_12_MATRIX.md`.
