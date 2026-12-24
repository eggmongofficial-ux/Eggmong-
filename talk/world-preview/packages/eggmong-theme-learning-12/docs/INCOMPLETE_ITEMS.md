# EGGMONG Theme Learning 12 — 미완료·미확보 항목 분리 목록 (INCOMPLETE_ITEMS)

- 작성: 하나팀장 · 2026-12-23 (America/New_York)
- 위치: `work/eggmong-theme-learning-12/` (독립 시제품 · 기존 폴더·저장소·eggmong.net **수정 0**)
- 근거: 대표 승인 업무지시 스레드 `1a2a552b744fa23f` (2026-12-23 18:53 ET)
- 원칙: **실제로 없는 음원·교재·기능은 있는 것처럼 표시하지 않는다.** 이 문서에 적힌 항목은 화면에서 `Not Yet Available` / `Coming Soon (Audit Tracked)` / `LOCKED`로 표시된다.

## 0. 한눈에 보기

| 구분 | 있는 것 (재사용) | 없는 것 (이 문서에서 분리) |
|---|---|---|
| 미션 | **768** (12테마×4연령×16, 실제 파일) | 활성 테마에 Theme 09 64미션 미사용(잠금) |
| 게임 | English World 20 로스터 **14개 고유 게임 / 16개 테마 링크** | Theme 09 게임 0 · 보너스 라이브 게임은 테마 섹션 밖 |
| 음원 | Drive 실파일 **110곡** 확인 · 곡 목록 감사 완료 | **시제품 번들 0 · 재생 불가** · Theme 02 앨범 없음 · 공식 가사 0 |
| 워크시트 | 무료 샘플 **2쪽 PDF × 11테마** | 전체 교재 워크시트·정답 미포함 · Theme 09 샘플 0 |
| 교재 탐색 | 실제 검증 메타데이터(쪽수·단원·단어·표현) | 전체 교재 PDF 미포함 · Theme 01 80쪽 PDF 개별 검증 미실시 |
| 마이크/AI | 브라우저 내장 음성 읽기(`speechSynthesis`)만 | **마이크·음성인식·녹음·생성형 AI 전부 미구현** |
| 구매 링크 | Etsy 실측 링크 **11개**(활성 테마, 부모 전용 섹션) | Theme 09 Etsy 리스팅 미연결 · Amazon 링크 없음 |
| 수학 219 | 기존 검수 목록 그대로 유지 | 난이도 설명 불일치·중복 문항 잔여 — 별도 목록 참조 |

---

## 1. Sing Along — 음원·노래 (가장 큰 미완료 영역)

### 1-1. 시제품에 포함되지 않은 음원 파일

- 기존 교육 음원 **110곡**(11개 앨범 × 10곡: Theme 01 · 03–12)은 Google Drive에 실물 파일(WAV 111 + MP3 10)이 존재하는 것으로 2026-12-23 감사에서 확인됐습니다(`work/eggmong-audit-future7-music110/music110_video24_audit.md`).
- 그러나 **이 시제품 폴더에는 음원 파일이 0개**입니다. 저작 용량·전달 경로 문제로 번들하지 않았고, 따라서 **Sing Along에서 어떤 곡도 재생되지 않습니다.** 화면에는 곡 목록·상태만 표시합니다.
- 로컬 WAV 사본은 Theme 05–08에만 41개 존재하지만(Drive 크기 일치 확인) **이 시제품에 넣지 않았습니다.**
- 테마별 트랙 목록·파일명·교재 쪽수는 실제 감사 자료를 그대로 사용했습니다.

### 1-2. Theme 02 — 앨범 없음 (오디오 미제작)

- Theme 02 ABC Phonics는 앨범이 없습니다. 교재에도 트랙·QR이 0개입니다.
- 자체 **챈트 대본 10종**(`work/eggmong-english12-wave3a/theme02_chant_scripts.md`)만 존재하며 **녹음·TTS 투입·원어민 감수 전**입니다. 이 시제품은 챈트 4행 대본을 보여 주고 브라우저 TTS로 읽는 것까지만 제공합니다(실제 노래 아님).

### 1-3. 스트리밍 상태 (2026-12-23 10:32–10:34 ET 실측)

| Theme | 상태 | 표기 |
|---|---|---|
| 01 | 미확인 | `Not Yet Confirmed (Audit Tracked)` |
| 02 | 없음 | `Not Yet Available — no album` |
| 03 · 04 · 05 · 06 · 07 · 08 · 10 | Audiomack `@eggmong` 테마 앨범 7개 확인 | `Confirmed on Audiomack` (+ 앨범명·발매일) · 링크 `https://audiomack.com/eggmong` |
| 09 | 잠금 | 미표시 |
| 11 · 12 | 미확인 | `Not Yet Confirmed (Audit Tracked)` |

- `eggmong.net/#audio`에서 실제 재생되는 것은 **Theme 01 스니펫 2개**(Hello Eggmong Song 34초 · ABC Alphabet Song 34초)뿐입니다. Theme 01 Sing Along에 외부 링크로만 안내합니다(임베드 0).
- 사이트의 “Themes 9–12 live on streaming” 문구와 실제 Audiomack 확인(7앨범)이 부분 불일치 — **확인 필요**.

### 1-4. 가사

- **공식 가사 파일 0건** (전 테마).
- 기계 전사(faster-whisper)만 Theme 05–08에 존재, 사람 청취·가사 대조 미실시.
- 이 시제품은 Theme 02 자체 챈트 대본 외에는 가사를 표시하지 않습니다.

### 1-5. 교재 연계 미디어 24슬롯

- 기존 감사 기준 **5/24 슬롯**만 기존 라이브 쇼츠로 매핑 가능, **19/24 슬롯 미확보(제작 필요)**. 이번 작업에서 신규 제작 0편.

---

## 2. Worksheet · 교재 — 전체 교재는 미포함

- Worksheet 섹션에는 **실제 무료 샘플 2쪽 PDF**(테마당 1종, 총 11종)와 미리보기 PNG만 포함했습니다. Theme 09 샘플(`Theme09_EmotionDetective_FreeSample_2p.pdf`)은 원본에 존재하지만 **복사 0 · 링크 0**입니다.
- **전체 교재 워크시트·정답 페이지는 이 시제품에 없습니다.** (Theme 02 58쪽, 나머지 80쪽 — 유료 판매본. 부모용 Etsy 링크로만 안내)
- **전체 교재 PDF도 포함하지 않았습니다.** Explore the Book은 `sourceBook` 검증 메타데이터(쪽수·연령·단원·단어·표현·쪽 참조)만 보여 줍니다.
- **Theme 01**: 80쪽 PDF 원본이 로컬·Drive에 없어 **개별 쪽 텍스트 추출 미실시**. 메타데이터는 공개 Etsy 리스팅·무료 샘플·기존 기록 기준입니다.
- **QR 목적지**: 검수 대기 · 추측 금지 · 이 시제품에 QR 없음.
- 교재 자체 표기 차이(Theme 11·12 표지 “18 words” vs 실제 19단어)는 **원본 미수정**.
- **Theme 09** 교재 탐색·샘플·정답: 0 (EMO-GATE-01).

---

## 3. Play a Game — 없는 게임·미연결

- 활성 11테마 모두 실제 게임 링크 1–3개 보유:
  - 라이브 `eggmong.net` 링크(새 창, 외부): Theme 01 ABC Race · 03 Basketball Numbers · 06 Animal World · 07 City & Vehicles · 10 Ice Cream Shop — **5개**
  - 바이트 동일 로컬 사본: Phonics Pop(02) · Shape Factory·Shape & Color Match(04) · My Happy House·English Conversation(05) · Eggmong Says(08) · Supermarket Adventure·English Conversation(10) · Weather World(11) · Community World·English Conversation(12) — **11개 테마 링크**(고유 게임 14개)
- **Theme 01·06·07**: 라이브 게임이 자체 문항을 쓰고, 제출된 64미션 팩은 라이브 게임에 **미연결** 상태(기존 English World 20 감사와 동일).
- **Theme 09 Emotion Detective**: 게임 파일 복사 0 · 링크 0 · `EMO-GATE-01` 유지.
- 보너스 라이브 게임(Word Builder · Ocean World · Princess Room · Ice Cream & Color Land · Dinosaur World · Space Race)은 12테마 섹션 밖이라 이 시제품에서 링크하지 않았습니다(English World 20에 그대로 있음).
- 게임 자체의 음성·효과음은 게임 파일 내부의 Web Audio/speechSynthesis이며, 이번 작업에서 **사람 청취·실기기 검증은 하지 않았습니다.**

---

## 4. 마이크 · 음성인식 · 생성형 AI — 미구현

- `getUserMedia`, `MediaRecorder`, `SpeechRecognition`(webkit 포함) **호출 0회**. QA가 브라우저에서 카운터로 실측합니다.
- Speak & Repeat는 “듣기(브라우저 TTS) → 아이가 따라 말하기 → **I said it** 자기확인”만 제공합니다. **아이의 음성을 듣거나 점수화·녹음하지 않습니다.**
- Listen & Learn의 음성은 브라우저 내장 `speechSynthesis`로 미션 문장을 읽는 것으로, **EGGMONG 녹음 음원이 아닙니다**.
- 생성형 AI 미사용(규칙 기반 · NOT Generative AI). 외부 API·CDN·원격 스크립트 0.

---

## 5. Theme 09 Feelings & Emotions — 안전 잠금 (EMO-GATE-01)

- 고정 문구: `EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice`
- 잠금 항목(모두 **0**):
  - 활동 화면 7섹션 (탭·패널 자체 없음)
  - 음성·오디오·노래
  - 게임 링크·게임 파일
  - 워크시트·샘플 PDF·교재 탐색
  - 구매 링크
  - 퀴즈 문항(기존 768 중 Theme 09 64문항을 번들에서 제외)
- 기존 Etsy 리스팅(4645592134)은 실측 기록에 존재하지만 **잠금 사유로 연결하지 않았습니다.**

---

## 6. Etsy 구매 링크 — 실제 확인분만

- 활성 11테마: 2026-12-22 17:03–17:05 ET 실측한 실제 Etsy URL·listingId·가격(US/KR VAT 포함)을 **부모 전용 섹션**에만 링크했습니다.
- 이번 작업에서 Etsy를 다시 열어 재확인하지는 않았습니다(기록 기준).
- **Amazon 링크 없음** — 억지로 넣지 않았습니다.
- 이 작업 범위 밖이라 넣지 않은 Etsy 리스팅: Extra 108쪽(4645598169) · AI 56쪽(4645585316) · 4-Book Bundle(4645603592) · Math 07(4645599736) · Math 08(4645601322).
- 홈페이지 `eggmong.net`의 Theme 09–12 미연결 상태는 **수정하지 않았습니다**(김실장님 배포 몫).

---

## 7. 수학 219문항 잔여 검수 목록 (유지)

- 수학 219문항 재검수에서 남은 **난이도 설명 불일치·중복 문항**은 별도 검수 목록으로 유지합니다. 이번 영어 Theme Learning 작업에서 수정하지 않았습니다.
- 원본: `work/eggmong-kim-handoff-2026-12-23/MATH_219_AUDIT_REPORT.md`
- 요약: `work/eggmong-kim-handoff-2026-12-23/PACKAGE_MANIFEST.md`

---

## 8. 검증 한계 (아직 하지 않은 것)

- **실기기 터치·모바일 브라우저 실측**: headless Chromium 3뷰포트(1280×800 · 390×844 · 360×844) 자동 QA만 수행. 실제 iPhone/Android 기기 터치·스크린리더 미검증.
- **실제 청감**: 음원·게임 효과음·TTS 목소리를 사람이 들어 평가하지 않았습니다. 브라우저 TTS는 기기·브라우저마다 음성이 다릅니다.
- **외부 링크 실클릭**: 라이브 게임·Audiomack·eggmong.net #audio·Etsy 링크는 QA에서 열지 않았습니다(외부 네트워크 요청 0 유지). 링크 유효성은 2026-12-22·12-23 실측 기록 기준입니다.
- **라이브 배포 전**: 이 폴더는 독립 로컬 시제품이며 `eggmong.net`·기존 저장소에 반영하지 않았습니다.
- **Smart Learning Time 실제 연동**: 단일 키 `eggmong_tl12_v1`과 `window.TL12` API·문서만 준비. SLT 런타임에 버튼/라우팅을 연결하는 작업은 아직 하지 않았습니다(`docs/SMART_LEARNING_THEME_INTEGRATION.md`).
- **교재 80쪽 전체 워크시트 뱅크**: 2쪽 샘플 외 미확보.
