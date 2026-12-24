# EGGMONG Theme Learning 12 — 12주제 × 7섹션 전수 대조표 (THEME_12_MATRIX)

- 작성: 하나팀장 · 2026-12-23 (ET) · 근거: 대표 승인 업무지시 스레드 `1a2a552b744fa23f` (2026-12-23 18:53 ET)
- 위치: `work/eggmong-theme-learning-12/` (독립 시제품 · 기존 폴더·저장소·eggmong.net **수정 0**)
- 성격: **읽기 전용 대조 결과**. 모든 상태는 실제 파일·실측 기록 기준이며, 없는 것은 `Not Yet Available` / `Coming Soon (Audit Tracked)`로 표시.
- 재사용 원칙: 768미션·영어 20게임·110곡 음원 감사·무료 샘플 PDF·Etsy 실측 링크를 **그대로 재사용**, 신규 제작 0(화면·라우팅·상태 저장만 신규).

## 0. 한눈에 보기

| 구분 | 수 | 비고 |
|---|---:|---|
| 전체 Theme | **12** | Theme 01–12 |
| 활성 Theme (`LIVE · PARTIAL`) | **11** | 01–08, 10–12 |
| 안전 잠금 (`EMO-GATE-01`) | **1** | Theme 09 Feelings & Emotions — 활동·음성·게임·워크시트·샘플 PDF 0 |
| 재사용 미션(활성) | **704** | 11 themes × 4연령 × 16 |
| 재사용 퀴즈 문항(활성) | **704** | Smart Learning Time 정규화 768 중 Theme 09 64문항 제외 |
| 4연령 배타 밴드 | **4** | BABY 2–3 / KIDS 4–5 / JUNIOR 6–7 / EXPLORER 8–11 |
| 7섹션 | **7** | Listen & Learn · Speak & Repeat · Play a Game · Quiz Time · Sing Along · Worksheet · Explore the Book |
| 게임 링크 | **16** | 고유 게임 14개 · 라이브 링크 5 + 로컬 사본 11 (테마별 1–3개) |
| 무료 샘플 PDF | **11** | 각 2쪽 · Theme 09 샘플 0 |
| Etsy 부모 전용 링크 | **11** | 활성 11개만 · Theme 09 리스팅은 잠금 사유로 미연결 |
| 시제품에 포함된 음원 파일 | **0** | 110곡은 Drive 실파일 확인, 스트리밍 일부 확인 — 재생은 `Not Yet Available` |

### 상태 코드

| 코드 | 의미 |
|---|---|
| `AVAILABLE` | 실제 원본 데이터·게임으로 이 시제품에서 상호작용 가능 |
| `PARTIAL` | 실제 데이터 일부/대체 경로만 제공. 빠진 부분은 본문에 `Not Yet Available`로 표시 |
| `LOCKED` | `EMO-GATE-01` — 화면 자체를 제공하지 않음 |

## 1. 12주제 × 7섹션 매트릭스

| # | Theme | 상태 | Listen & Learn | Speak & Repeat | Play a Game | Quiz Time | Sing Along | Worksheet | Explore the Book | Etsy(부모) |
|---:|---|---|---|---|---|---|---|---|---|---|
| 01 | ABC Sing & Learn / 알파벳·첫소리 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4642004546 |
| 02 | ABC Phonics / 파닉스 첫소리 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643397233 |
| 03 | Numbers & Counting / 숫자 세기 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643398277 |
| 04 | Colors & Shapes / 색·도형 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643390172 |
| 05 | Family & Friends / 가족·친구 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643391022 |
| 06 | Animals / 동물 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643401323 |
| 07 | Transportation & Travel / 탈것·여행 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643401893 |
| 08 | Body & Movement / 몸·움직임 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4643393408 |
| 09 | Feelings & Emotions / 감정 | 🔒 `EMO-GATE-01` | LOCKED | LOCKED | LOCKED | LOCKED | LOCKED | LOCKED | LOCKED | 보류(미연결) |
| 10 | Food & Daily Life / 음식·하루 생활 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4645601661 |
| 11 | Seasons, Weather & Nature / 계절·날씨·자연 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4645604121 |
| 12 | Places & Community / 장소·공동체 | LIVE·PARTIAL | AVAILABLE | PARTIAL | AVAILABLE | AVAILABLE | PARTIAL | PARTIAL | PARTIAL | 링크 · 4645597952 |

## 2. 섹션별 재사용 원본과 미완료 경계

| 섹션 | 재사용 실제 원본 | 이 시제품에서 되는 것 | 안 되는 것 / 표시 |
|---|---|---|---|
| **Listen & Learn** | 768미션의 `speech`/`prompt` (테마·연령 밴드별 16개) | 16개 미션 문장 카드 + 브라우저 내장 TTS(`speechSynthesis`)로 읽어 주기 | 녹음된 EGGMONG 음원 재생 아님 · 마이크 없음 |
| **Speak & Repeat** | 같은 768미션의 `speech`/`say`/`sayWords` | 듣기(브라우저 TTS) → 따라 말하기 → 아이가 직접 `I said it` 자기확인 (완료 저장) | **마이크·음성인식·녹음 미구현** (`Not Yet Available`) |
| **Play a Game** | English World 20 로스터의 실제 게임 14개 슬롯 | 라이브 게임은 `eggmong.net` 링크, 완료 게임은 바이트 동일 로컬 사본으로 열기 | 라이브 게임은 외부 사이트(새 창) · Theme 01·06·07 미션팩은 라이브 게임에 미연결 |
| **Quiz Time** | Smart Learning Time이 768미션에서 정규화한 문제은행(테마·밴드별 16문항) | 밴드 배타 16문항 퀴즈 · 2~3지선다 · 힌트 · 무벌점 · 첫 시도 정답률 저장 | Theme 09 문항 64개는 번들에서 완전 제외 |
| **Sing Along** | 110곡 감사(11앨범×10곡) 트랙명·페이지·파일명, Theme 02 챈트 대본 10종 | 10곡 트랙 목록·상태·매칭 미션 수·확인된 스트리밍 링크(Audiomack 7앨범) · Theme 02 챈트 4행 대본 | **음원 재생 불가(파일 미포함)** · 공식 가사 0건 · 01·11·12 스트리밍 미확인 · Theme 02 오디오 미제작 |
| **Worksheet** | 12종 무료 샘플 2쪽 PDF(실제 발췌)와 미리보기 PNG | 2쪽 미리보기 + PDF 열기 + 완료 표시 | 전체 교재 워크시트·정답 미포함(부모용 Etsy) · Theme 09 샘플 0 |
| **Explore the Book** | 교재별 `sourceBook` 메타(쪽수·연령·단원·단어·표현·쪽 참조) | 교재 정보·단원·핵심 단어/표현·쪽 참조 보기 | 전체 교재 PDF 미포함 · Theme 01 80쪽 PDF 개별 쪽 텍스트 추출 미실시 |

## 3. 테마별 상세 (원본 경로 · 게임 · 음원 · 샘플 · Etsy)

### Theme 01 — ABC Sing & Learn / 알파벳·첫소리

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG ABC Sing & Learn · 80쪽 · 3–7세 · 원본 `EGGMONG ABC Sing & Learn (운영 라이브본 80쪽 · 10곡)`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **ABC Race** `LIVE_PUBLIC` — 라이브 (외부 eggmong.net) — Live 96-question bank · Theme 01 64-mission pack submitted (not wired to the live game)
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Not Yet Confirmed (Audit Tracked) · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme01_ABCRace_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme01-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4642004546` · US $7.99 / KR $8.79 (VAT 포함) · https://www.etsy.com/listing/4642004546/eggmong-abc-sing-learn-80-page-alphabet
- 교재 메타: 단원 5개 · 페이지 참조 11개 · 2026-12-22 공개 Etsy 리스팅($8.79, 라이브)·eggmong.net #theme1 'What's Inside'(p.3 이미지)·사이트 무료 샘플 2p PDF·Amazon 30쪽 내지(downloads/eggmong-amazon-abc-30p.pdf, 이미지 PDF를 직접

### Theme 02 — ABC Phonics / 파닉스 첫소리

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 2 — ABC Phonics · 58쪽 · 4–7세 · 원본 `EGGMONG-Series02-58p.pdf (Theme 2 · ABC Phonics · VERSION 1.0)`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Phonics Pop** `READY_INTERNAL` — 로컬 사본 `ready/games-13-16/phonics-pop/index.html` — Theme 02 · 64 missions reused verbatim
- 음원: 오디오 미제작(자체 챈트 대본 10종만) · 스트리밍: Not Yet Available — 앨범 없음(챈트 대본만) · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme02_PhonicsPop_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme02-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643397233` · US $2.99 / KR $3.29 (VAT 포함) · https://www.etsy.com/listing/4643397233/eggmong-abc-phonics-workbook-58-page
- 교재 메타: 단원 6개 · 페이지 참조 40개 · 2026-12-22 pymupdf로 58쪽 전체 텍스트 추출 — 6 units · 26 letters · 19 word families, 각 쪽 음가·예시 단어·word family 확인. 교재 인쇄 번호(p.03–58)와 PDF 순서 일치.

### Theme 03 — Numbers & Counting / 숫자 세기

- 상태: **LIVE · PARTIAL** · 교재: My First Numbers · 80쪽 · 3–7세 · 원본 `Theme03_Numbers_and_Counting_80p_Final.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Basketball Numbers** `LIVE_PUBLIC` — 라이브 (외부 eggmong.net) — Theme 03 · 64 missions reused (live) · shared with Math World
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Audiomack 확인 · NUMBERS & COUNTING · 2026-09-16 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme03_BasketballNumbers_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme03-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643398277` · US $3.99 / KR $4.39 (VAT 포함) · https://www.etsy.com/listing/4643398277/eggmong-numbers-counting-workbook-80
- 교재 메타: 단원 9개 · 페이지 참조 23개 · 2026-12-22 직접 열어 80쪽 전체 텍스트 추출(pymupdf)로 쪽수·단원·수 범위·표현 확인. QA PASS(겹침 0·여백 0·최소 8pt).

### Theme 04 — Colors & Shapes / 색·도형

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 4 — Colors & Shapes · My First Colors & Shapes · 80쪽 · 3–7세 · 원본 `Theme04_Colors_and_Shapes_80p_Final.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Shape Factory** `READY_INTERNAL` — 로컬 사본 `ready/games-13-16/shape-factory/index.html` — Theme 04 · 64 missions reused verbatim
- 게임: **Shape & Color Match** `READY_INTERNAL` — 로컬 사본 `ready/games-13-16/shape-color-match/index.html` — Theme 04 colour/shape vocabulary only (32 new boards)
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Audiomack 확인 · COLORS & SHAPES · 2026-09-18 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme04_ShapeFactory_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme04-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643390172` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4643390172/eggmong-colors-shapes-workbook-80-page
- 교재 메타: 단원 9개 · 페이지 참조 31개 · 2026-12-22 pymupdf로 80쪽 전체 텍스트 추출 — 9 parts · 색 10종 · 도형 11종 · 10곡(A1–A10) 확인. audio_verification.txt의 Drive WAV 10곡 파일명·쪽 일치 확인(사람 청취 미실시).

### Theme 05 — Family & Friends / 가족·친구

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 5 — Family & Friends · My First Family & Friends · 80쪽 · 3–7세 · 원본 `Theme05_Family_and_Friends_80p_v4.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **My Happy House** `READY_INTERNAL` — 로컬 사본 `ready/games-13-16/my-happy-house/index.html` — Theme 05 · 64 missions reused verbatim
- 게임: **English Conversation** `NEW_BUILT` — 로컬 사본 `new-games/english-conversation/index.html` — 768-derived · Theme 05/10/12 phrases (46 mission-linked + 1 book-word + 1 new phrase)
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 있음(미포함) · 시제품 번들 0 · 스트리밍: Audiomack 확인 · FAMILY & FRIENDS · 2026-09-19 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건 (기계 전사만 존재, 사람 청취·가사 대조 미실시)
- 무료 샘플: `assets/samples/Theme05_MyHappyHouse_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme05-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643391022` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4643391022/eggmong-family-friends-workbook-80-page
- 교재 메타: 단원 9개 · 페이지 참조 28개 · 2026-12-22 pymupdf로 80쪽 전체 텍스트 추출 — 9 parts · 가족 8단어 · 방 4종 · 식탁 단어 · 감정 6종 · 10곡(A1–A10) 확인. audio_verification_v4.txt의 Drive WAV 10곡 파일명·쪽 일치 확인(사람 청취·공식 가사 대

### Theme 06 — Animals / 동물

- 상태: **LIVE · PARTIAL** · 교재: My First Animals · 80쪽 · 3–7세 · 원본 `Theme06_Animals_80p_v4.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Animal World** `LIVE_PUBLIC` — 라이브 (외부 eggmong.net) — Live 8-animal safari (own) · Theme 06 64-mission pack not wired
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 있음(미포함) · 시제품 번들 0 · 스트리밍: Audiomack 확인 · ANIMALS AROUND US · 2026-09-23 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건 (기계 전사만 존재, 사람 청취·가사 대조 미실시)
- 무료 샘플: `assets/samples/Theme06_AnimalWorld_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme06-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643401323` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4643401323/eggmong-animals-workbook-80-page
- 교재 메타: 단원 9개 · 페이지 참조 27개 · 2026-12-22 직접 열어 80쪽 전체 텍스트 추출(pymupdf)로 쪽수·단원·동물 어휘·소리·문장 확인. audio_verification_v2.txt에서 10곡 파일·트랙명 확인(사람 청취 아님, 기계 전사).

### Theme 07 — Transportation & Travel / 탈것·여행

- 상태: **LIVE · PARTIAL** · 교재: My First Transportation Book · 80쪽 · 3–7세 · 원본 `Theme07_Transportation_80p_Final.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **City & Vehicles** `LIVE_PUBLIC` — 라이브 (외부 eggmong.net) — Live 6-vehicle preview (own) · Theme 07 64-mission pack not wired
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 있음(미포함) · 시제품 번들 0 · 스트리밍: Audiomack 확인 · TRANSPORTATION & TRAVEL · 2026-09-23 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건 (기계 전사만 존재, 사람 청취·가사 대조 미실시)
- 무료 샘플: `assets/samples/Theme07_CityVehicles_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme07-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643401893` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4643401893/eggmong-transportation-travel-workbook
- 교재 메타: 단원 9개 · 페이지 참조 31개 · 2026-12-22 직접 열어 80쪽 전체 텍스트 추출(pymupdf)로 쪽수·단원·탈것 어휘·소리·문장 확인. audio_verification_T07.txt에서 10곡 파일·트랙명 확인(사람 청취 아님, 기계 전사).

### Theme 08 — Body & Movement / 몸·움직임

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 8 — Body & Movement · My First Body & Movement · 80쪽 · 3–7세 · 원본 `Theme08_Body_and_Movement_80p_Final.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Eggmong Says** `READY_INTERNAL` — 로컬 사본 `ready/games-17-20/eggmong-says/index.html` — Theme 08 · 64 missions reused verbatim
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 있음(미포함) · 시제품 번들 0 · 스트리밍: Audiomack 확인 · MY BODY & MOVEMENT · 2026-09-26 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건 (기계 전사만 존재, 사람 청취·가사 대조 미실시)
- 무료 샘플: `assets/samples/Theme08_EggmongSays_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme08-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4643393408` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4643393408/eggmong-body-movement-workbook-80-page
- 교재 메타: 단원 9개 · 페이지 참조 33개 · 2026-12-22 pymupdf로 80쪽 전체 텍스트 추출 — 9 parts · 신체 어휘 25개(+보너스 4) · 동작 10개 · 10곡(A1–A10) 확인. p.56–57 Selected Body Words 15 core + 2 bonus(A–M) · 10 core + 2 bonu

### Theme 09 — Feelings & Emotions / 감정

- 상태: **LOCKED** · `EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice`
- 활동 화면·음성·게임·워크시트·샘플 PDF·교재 탐색·구매 링크: **0 (제공하지 않음)**
- 사유: 감정(Emotions) 주제는 전문가 안전 검수 전까지 공개하지 않음.

### Theme 10 — Food & Daily Life / 음식·하루 생활

- 상태: **LIVE · PARTIAL** · 교재: My First Food & Daily Life · 80쪽 · 3–7세 · 원본 `Theme10_Food_and_Daily_Life_80p_v2.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Ice Cream Shop** `LIVE_PUBLIC` — 라이브 (외부 eggmong.net) — Theme 10 · 64 missions reused (live v3)
- 게임: **Supermarket Adventure** `NEW_BUILT` — 로컬 사본 `new-games/supermarket-adventure/index.html` — 768-derived · Theme 10 vocabulary & phrases (44 mission-linked + 4 book-word)
- 게임: **English Conversation** `NEW_BUILT` — 로컬 사본 `new-games/english-conversation/index.html` — 768-derived · Theme 05/10/12 phrases (46 mission-linked + 1 book-word + 1 new phrase)
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Audiomack 확인 · FOOD & DAILY LIFE · 2026-09-30 · https://audiomack.com/eggmong · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme10_IceCream_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme10-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4645601661` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for
- 교재 메타: 단원 9개 · 페이지 참조 22개 · 2026-12-22 직접 열어 80쪽 전체 텍스트 추출(pymupdf)로 쪽수·단원·단어·표현 확인. QA 리포트(qa_report_theme10_v2.txt)와 대조: 자동 QA PASS, 73개 정답, A1–A10 10곡.

### Theme 11 — Seasons, Weather & Nature / 계절·날씨·자연

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 11 — Seasons, Weather & Nature · My First Seasons, Weather & Nature · 80쪽 · 3–7세 · 원본 `Theme11_Seasons_Weather_and_Nature_80p_v3.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Weather World** `READY_INTERNAL` — 로컬 사본 `ready/games-17-20/weather-world/index.html` — Theme 11 · 64 missions reused verbatim
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Not Yet Confirmed (Audit Tracked) · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme11_WeatherAdventure_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme11-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4645604121` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4645604121/eggmong-seasons-weather-and-nature
- 교재 메타: 단원 9개 · 페이지 참조 31개 · 2026-12-22 Drive 원본을 내려받아 pymupdf로 80쪽 전체 텍스트 추출 — 9 parts · 계절4·날씨4·하늘3·자연4·옷4 단어 페이지 확인 · 10곡(A1–A10) 확인. Drive MP3 ZIP 2개(A1–A5·A6–A10)의 파일명·SONG-LIST.txt 확인

### Theme 12 — Places & Community / 장소·공동체

- 상태: **LIVE · PARTIAL** · 교재: EGGMONG Theme 12 — Places & Community · My First Places & Community · 80쪽 · 3–7세 · 원본 `Theme12_Places_and_Community_80p_v3.pdf`
- 미션/퀴즈: 4연령 × 16 = **64** (BABY 16 · KIDS 16 · JUNIOR 16 · EXPLORER 16)
- 게임: **Community World** `READY_INTERNAL` — 로컬 사본 `ready/games-17-20/community-world/index.html` — Theme 12 · 64 missions reused verbatim
- 게임: **English Conversation** `NEW_BUILT` — 로컬 사본 `new-games/english-conversation/index.html` — 768-derived · Theme 05/10/12 phrases (46 mission-linked + 1 book-word + 1 new phrase)
- 음원: Drive 실파일 확인(110곡 중 이 테마 10곡) · 로컬 사본 없음 · 시제품 번들 0 · 스트리밍: Not Yet Confirmed (Audit Tracked) · 가사: 없음 — 공식 가사 파일 0건
- 무료 샘플: `assets/samples/Theme12_EggmongTown_FreeSample_2p.pdf` (2쪽) · 미리보기 `assets/samples/preview-theme12-p1.png`, `...p2.png`
- Etsy(부모 전용): listing `4645597952` · US $4.99 / KR $5.49 (VAT 포함) · https://www.etsy.com/listing/4645597952/eggmong-places-and-community-workbook
- 교재 메타: 단원 9개 · 페이지 참조 30개 · 2026-12-22 Drive 원본을 내려받아 pymupdf로 80쪽 전체 텍스트 추출 — 9 parts · 장소8·동네3·도우미4·행동4 단어 페이지 확인 · 10곡(A1–A10) 확인. Drive MP3 ZIP 2개(A1–A5·A6–A10)의 파일명·SONG-LIST.txt 확인(사

## 4. 4연령 배타 밴드 (원본 1:1)

| 시제품 밴드 | 나이 | 원본 `level` 코드 | 이 시제품의 문항 수(테마당) | 밴드 규칙 |
|---|---|---|---:|---|
| **BABY 2–3** | 2–3 | `baby_2_4` | 16 | 해당 밴드 문항만 출제 · 다른 밴드 문항 혼입 0 |
| **KIDS 4–5** | 4–5 | `kids_4_6` | 16 | 해당 밴드 문항만 출제 · 다른 밴드 문항 혼입 0 |
| **JUNIOR 6–7** | 6–7 | `junior_6_8` | 16 | 해당 밴드 문항만 출제 · 다른 밴드 문항 혼입 0 |
| **EXPLORER 8–11** | 8–11 | `explorer_8_12` | 16 | 해당 밴드 문항만 출제 · 다른 밴드 문항 혼입 0 |

- 밴드는 **배타**입니다. 허브의 연령 필터와 테마 페이지의 밴드 선택은 같은 값을 공유하며, 선택한 밴드의 16문항/16미션만 표시합니다.
- Theme 09 64문항(4밴드×16)은 어떤 밴드에도 포함하지 않았습니다.

## 5. 재사용·중복 0 근거

- 게임은 English World 20의 로스터에서 그대로 가져왔고 재제작 0(라이브 링크 5 · 바이트 동일 로컬 사본 11).
- 퀴즈 704문항은 Smart Learning Time이 768미션에서 정규화한 기존 문제은행에서 Theme 09 64문항만 제거해 재사용(문항 신규 작성 0).
- Listen/Speak 콘텐츠는 768미션의 원문 `speech`/`prompt`/`say`를 수정 없이 표시.
- 무료 샘플 PDF·미리보기 PNG는 기존 제작물을 바이트 동일 복사. Theme 09 샘플(Theme09_EmotionDetective_FreeSample_2p.pdf)은 **복사 0**.
- 공식 캐릭터 9종 JPG·원본 PNG, Jua 폰트는 기존 자산과 바이트 동일.

## 6. 함께 보는 문서

- `docs/INCOMPLETE_ITEMS.md` — 없는 음원/교재/워크시트/링크/마이크·AI 기능 분리 목록
- `docs/SMART_LEARNING_THEME_INTEGRATION.md` — 단일 `localStorage` 키 `eggmong_tl12_v1` 연동 명세
- `docs/HANDOFF_FOR_KIM.md` — 김실장님 연동·실행 문서
- `data/themes_12.json` — 위 표의 원천 데이터

