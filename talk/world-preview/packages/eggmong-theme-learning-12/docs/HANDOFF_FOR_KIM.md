# EGGMONG Theme Learning 12 — 김실장님 연동·인수 문서 (HANDOFF_FOR_KIM)

- 작성: 하나팀장 · 2026-12-23 (America/New_York)
- 위치: `work/eggmong-theme-learning-12/` — **독립 로컬 시제품** (기존 `eggmong-site/repo`·`eggmong.net`·다른 시제품 폴더 **수정 0**, 공개 배포 0, 비용 $0)
- 근거: 대표 승인 업무지시 스레드 `1a2a552b744fa23f` (2026-12-23 18:53 ET) — 신규 순서 `1a2a5555a7832d14`의 1단계 **Theme Learning**만 완결
- 상태: **시제품 완료(LIVE · PARTIAL 11 + LOCKED 1)** — 실제 서비스 배포 전 · 실기기·실제 청감·외부 링크 실클릭 미검증

---

## 1. 바로 실행하기

```bash
cd work/eggmong-theme-learning-12
python3 -m http.server 8870
# 브라우저: http://localhost:8870/index.html
```

- 정적 파일만 사용합니다. `file://index.html`로도 열립니다(`fetch` 없음, 테마 데이터는 각 HTML에 인라인).
- 외부 요청 0(폰트·이미지·스크립트 전부 로컬) · `localStorage` 키 1개(`eggmong_tl12_v1`) · 마이크 0.

## 2. 무엇이 들어 있나

```
index.html                     12테마 허브 (11 활성 카드 + Theme 09 잠금 카드 분리, 4연령 필터)
themes/theme-01.html … 12      테마별 7섹션 (theme-09.html은 EMO-GATE-01 잠금 안내만)
data/themes_12.json            12테마 × 7섹션 원천 데이터 (활성 704문항/704미션, Theme 09 데이터 0)
assets/css/tl12.css            EGGMONG Design System 1.0
assets/js/tl12.js              단일 키 상태 저장 · window.TL12 · tl12:event · 브라우저 TTS
assets/chars/                  공식 캐릭터 9종 JPG(+ originals PNG 9종) — 기존 자산 바이트 동일
assets/fonts/jua-latin.woff    Jua 폰트 (로컬)
assets/samples/                무료 샘플 2쪽 PDF 11종 + 미리보기 PNG 22장 (Theme 09 없음)
assets/engine/                 English World 20 게임 엔진 (new-games가 참조)
ready/games-13-16/             Phonics Pop · Shape Factory · Shape & Color Match · My Happy House (바이트 동일 사본)
ready/games-17-20/             Eggmong Says · Weather World · Community World (바이트 동일 사본)
new-games/                     Supermarket Adventure · English Conversation (바이트 동일 사본)
docs/                          THEME_12_MATRIX · INCOMPLETE_ITEMS · SMART_LEARNING_THEME_INTEGRATION · HANDOFF_FOR_KIM
qa/                            qa_test.py · qa_results.json · qa_summary.md
screenshots/                   대표 4장 (01_hub_desktop · 02_theme_detail_mobile · 03_quiz_or_listen_mobile · 04_theme9_locked_mobile)
email/                         회신 본문·draft/send 결과
```

## 3. 12테마 × 7섹션 — 무엇이 진짜로 동작하나

| 섹션 | 상태 | 실제 동작 | 없는 것 (표시) |
|---|---|---|---|
| **Listen & Learn** | AVAILABLE | 768미션의 실제 문장 16개(밴드별) + 브라우저 내장 TTS로 읽기 | 녹음 음원 재생 아님 |
| **Speak & Repeat** | PARTIAL | 듣기(TTS) → 따라 말하기 → 아이가 “I said it” 자기확인(저장) | **마이크·음성인식·녹음 미구현** |
| **Play a Game** | AVAILABLE | 실제 게임 링크 — 라이브 5개 테마(01·03·06·07·10)는 eggmong.net 새 창, 로컬 11개 링크는 바이트 동일 사본 | Theme 09 게임 0 |
| **Quiz Time** | AVAILABLE | 4연령 배타 16문항 · 2~3지선다 · 힌트 · 무벌점 · 첫 시도 정답률 저장 | Theme 09 64문항 제외 |
| **Sing Along** | PARTIAL | 감사된 10곡/챈트 목록·상태·매칭 미션 수 · Theme 02 챈트 4행 대본 + TTS · 확인된 Audiomack 링크(7앨범) | **음원 파일 0 · 재생 불가** · 공식 가사 0 · 01·11·12 스트리밍 미확인 · Theme 02 앨범 없음 |
| **Worksheet** | PARTIAL | 실제 무료 2쪽 샘플 미리보기 + PDF 열기 + 완료 표시 | 전체 교재 워크시트·정답 미포함 |
| **Explore the Book** | PARTIAL | 실제 검증 메타(쪽수·연령·단원·단어·표현·쪽 참조) | 전체 교재 PDF 미포함 · Theme 01 개별 쪽 검증 미실시 |

- **4연령 배타 밴드**: `BABY 2–3` / `KIDS 4–5` / `JUNIOR 6–7` / `EXPLORER 8–11` — 원본 `baby_2_4` / `kids_4_6` / `junior_6_8` / `explorer_8_12`에 1:1. 허브 필터와 테마 페이지 밴드 선택이 같은 `band` 값을 공유합니다.
- **부모 전용 구매 링크**: 각 테마 페이지 하단 `For Parents Only` 섹션에만 Etsy 실측 링크 1개(2026-12-22 실측 가격·listingId). 활동 탭 안에는 구매 링크 0.
- **Theme 09 Feelings & Emotions**: `EMO-GATE-01 · BLOCKED_PENDING_EXPERT_REVIEW · NOT Medical/Counseling Advice` — 잠금 안내만. 활동·음성·게임·워크시트·샘플 PDF·교재·Etsy 링크·스크립트 모두 0.

자세한 원본 대조는 `docs/THEME_12_MATRIX.md`, 빠진 것은 `docs/INCOMPLETE_ITEMS.md`.

## 4. 재사용 원본 vs 신규

**재사용 (수정 0, 바이트 동일 또는 원문 그대로)**
- 768미션 JSON(12테마×4연령×16) → 활성 704미션/704문항. 퀴즈는 Smart Learning Time이 768미션에서 정규화한 기존 문제은행에서 Theme 09 64문항만 제거.
- English World 20 로스터의 실제 게임 14개(고유) — 라이브 5개 링크 + 로컬 사본 11개 링크. 게임 파일은 바이트 동일(예외: `ready/games-17-20/assets/samples/Theme09_EmotionDetective_FreeSample_2p.pdf`는 **안전상 삭제**).
- 110곡 음원 감사(트랙명·쪽수·파일명·스트리밍 상태), Theme 02 챈트 대본 10종.
- 무료 샘플 PDF 11종·미리보기 PNG 22장, 공식 캐릭터 9종(JPG+원본 PNG), Jua 폰트, Etsy 실측 링크 11개.

**신규**
- 12테마 허브·테마 11개 페이지·Theme 09 잠금 페이지, `tl12.css`, `tl12.js`, `data/themes_12.json`, 문서·QA. (콘텐츠 신규 제작 0)

## 5. Smart Learning Time 연동

- 단일 `localStorage` 키 **`eggmong_tl12_v1`** · 공개 API `window.TL12` · 이벤트 `tl12:event` — 전체 명세는 `docs/SMART_LEARNING_THEME_INTEGRATION.md`.
- SLT 키(`eggmong_smart_learning_time_v1`)는 읽지도 쓰지도 않습니다. 밴드 매핑은 SLT `ageBand`와 1:1.
- **아직 미배선**: `eggmong.net`/SLT에서 이 폴더로 오는 버튼·라우팅은 김실장님 배포 몫입니다. 권장 링크: `themes/theme-XX.html?band=KIDS` (Theme 09는 잠금 페이지로만).
- 이 폴더를 `eggmong-site/repo`에 합칠 때는 `assets/engine`, `assets/chars`, `assets/fonts`, `ready/…`, `new-games/…`의 상대 경로 구조를 유지해 주세요(게임 파일이 `../../assets/engine/…`를 참조).

## 6. QA 결과 요약

- 자동 QA: `qa/qa_test.py` · 결과 `qa/qa_results.json` · 요약 `qa/qa_summary.md` · 보고 `QA_REPORT.md`
- 3뷰포트: desktop 1280×800 · mobile 390×844 · small 360×844 (headless Chromium)
- 검증 항목: HTTP 200 · 콘솔 에러 0 · pageerror 0 · **외부 네트워크 요청 0** · 가로 넘침 0 · 터치 타깃 ≥44px · DS 1.0(배경/글자/카드/라운드/검은 테두리·그림자 0) · 11테마 × 7탭 렌더 · Theme 01 전체 퀴즈 16문항(오답 무벌점·첫 시도 15/16 저장) · 밴드 배타 · Theme 02 챈트/로컬 게임 · Theme 10 게임 3개 · Theme 09 잠금(활동 0·스크립트 0·TTS 0) · 마이크 API 호출 0 · localStorage 키 1개.
- 최종 수치는 `QA_REPORT.md` §1 참조.

## 7. 남은 결정·작업 (김실장님/대표님)

1. **라이브 배포·홈페이지 연결** — 이 폴더는 아직 어디에도 배포하지 않았습니다. `eggmong.net` 연결 시 기존 Theme 09 잠금 규칙(EMO-GATE-01) 유지.
2. **마이크 기능** — Speak & Repeat는 자기확인만. 마이크 권한·음성 외부 처리 검증 전까지 도입 보류.
3. **음원 재생** — Sing Along은 목록만. 110곡을 실제 재생하려면 전달 경로·용량·저작 검토 필요. 01·11·12 스트리밍 미확인, Theme 02 오디오 미제작.
4. **Theme 09 Etsy 리스팅(4645592134)** — 실측 기록에는 있으나 잠금 사유로 연결하지 않음. 전문가 검수 후 결정.
5. **전체 워크시트/교재 PDF** — 2쪽 샘플 외에는 미포함. Theme 01 80쪽 PDF 쪽별 검증 미실시.
6. **수학 219 잔여 검수** — `work/eggmong-kim-handoff-2026-12-23/MATH_219_AUDIT_REPORT.md` 별도 유지(이번 작업 미수정).
7. **실기기·실제 청감·외부 링크 실클릭** — 미실시.

## 8. 연락·회신

- 회신 스레드: `eggmong.official@gmail.com` / thread `1a2a552b744fa23f` (대표 PNG 4장 첨부)
- 담당: 하나팀장 · 작성 2026-12-23
