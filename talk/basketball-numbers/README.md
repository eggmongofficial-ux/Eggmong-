# EGGMONG · Basketball Numbers — Theme 03 (Numbers & Counting) interactive preview

`https://eggmong.net/talk/basketball-numbers/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A new interactive preview driven 100% by the Hana-team mission pack **`theme03_basketball_numbers.json`** (copied verbatim as `questions.json`): 4 age bands × 16 = **64 questions** (`count_shoot`, `add_shoot`, `take_away_shoot`, `compare_groups`, `next_number`, `before_number`, `compare_numbers`, `order_pick`, `skip_count`, `missing_number`, `add_word`, `take_away_word`, `sentence_build`).

- 100% English UI. No timers, no game over, no ads, no sign-up, no backend, no child data.
- No external images or APIs: inline SVG basketball court, hoop, numbered backboards and basketballs + the local buddy images (`../../img/char-*.jpg`) + the local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds: Web Audio API (soft `tick`, `chime`, `boop`, bounce, **swoosh** noise burst, fanfare) + `window.speechSynthesis` for questions, hints and the buddy demo line.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: simple entry (`▶ Play Now (KIDS · 5)` + `Change`), change panel, play screen (demo banner, question card, SVG court + numbered hoops / sentence buttons, actions, 4-step mic check chip, hint box), `Basketball Star!` celebration modal with Theme 03 workbook card |
| `style.css` | Shared EGGMONG design system in a basketball orange palette + court, balls, number tiles, hoops, flying ball animations; **zero sticky / floating overlays** |
| `questions.json` | **Question pack (verbatim Hana-team `theme03_basketball_numbers.json`)** — 4 bands × 16 questions, visuals, demos, touch paths, `common` contract |
| `engine.js` | v1 engine: entry + prefs, round rotation, visual renderer (13 visual types), hoop/sentence choices, arc shot + bounce-back, character demo, 4-step mic diagnostics, celebration |

## How to play

### Entry — `▶ Play Now (KIDS · 5)` + compact `Change`

- One big primary button **`▶ Play Now (KIDS · 5)`** (label always reflects the saved band + length, e.g. `▶ Play Now (JUNIOR · 10)`) and a small **`Change`** button.
- **`Change`** opens an in-flow panel: **age band** (BABY 2–4 / KIDS 4–6 / JUNIOR 6–8 / EXPLORER 8–12) and **length** (5 / 10 / 15 problems — Short / Medium / Long) chosen independently. Age is just a guide (no birthday entry).
- Prefs (`level`, `length`) are kept on this device only in `localStorage` (`eggmong.basketball.v1.prefs`). Deep links: `?level=explorer_8_12`, `?len=5|10|15` (legacy `len=3` maps to 5), `?buddy=rocco`.

### Play

- **Character demo first** — `demo.steps` glows the right balls/hoops in order (`count:6 → tap:hoop:6`, `count:8 → cross:2 → tap:hoop:6`, `show:12 → show:15 → tap:hoop:15`, `count:2 … → tap:sentence`). It auto-plays on the first mission of a round, on every BABY mission (no screen text — listen only, the question shows just 🔊) and the first time a new mission kind appears; `Watch again` replays it. Any tap takes over immediately.
- **Court stage** — an inline SVG half-court with hoop, net and a big visual area that renders every pack visual type:
  - `basketballs` (0–16; count 0 shows a dashed empty zone), `add` (two ball groups + `+`), `take_away` (crossed-out rolling-away balls), `compare` (two groups + `MORE/FEWER` ask tag), `sequence` (`next` / `before` / `between` with a blank `?` tile), `skip_count` (supports `null` in the middle, e.g. `50, 60, ?, 80`), `number_compare`, `order`, `rows`, `rows_plus`, `word_add`, `word_take_away`, `points` (balls with `2`-point badges).
- **Numbered hoops** — 2 or 3 big hoop buttons (≥90×110 CSS px; BABY's 2 hoops are wider) with the choice number on the backboard. Tapping a hoop **shoots** a basketball along an arc into it: correct → net swish + swoosh + gentle confetti + `Swish! Great shot!`; wrong → the ball **bounces back** off the rim, the hoop shakes, a soft hint appears (`mission.hint`), and after 2 misses the right hoop glows.
- **`sentence_build`** — 3 full-width sentence buttons instead of hoops; a correct sentence shoots the ball into the court hoop.
- **`🔊 Hear it`** replays `mission.speech`; **`💡 Hint`** shows the in-flow hint and glows the right hoop/sentence; **`🎤 Say it!`** is the optional mic helper; `Sound On` mutes; `Change` returns to the entry with the change panel open.
- **Extension badge** — every EXPLORER mission has `extension:true` (16 missions); the page shows an `Extension` badge (`common.extensionLabel` in the pack is Korean "확장"; the public page is 100% English per the brand rule).
- **Celebration modal** (`Basketball Star!`) — stars, `X / X baskets!`, `Play Again`, `Try Next Level`, `Try Easier Level` (in-flow easier path from `common.easierLevelPath`, hidden for BABY), `Free Worksheets` (`https://eggmong.net/#sample`) and the **Theme 03 workbook card** → `https://eggmong.net/#books` (verified anchor on the live homepage), `EGGMONG Theme 3 — Numbers & Counting`, `Live on Etsy`.

## Optional mic — `🎤 Say it!` and the 4-step diagnostic chip

Same compact `🎤 Mic check` chip as Ice Cream Shop v3 (collapsed by default, in-flow, opens when `Say it!` is tapped):

1. `Permission` — granted / prompt / denied / unsupported (+ Android in-app browser & Samsung Internet guidance)
2. `Listening` — `onstart` / `onaudiostart` fired or the failure reason (`not-allowed`, `service-not-allowed`, `no-speech`, `network`, `audio-capture`, `aborted`, timeout)
3. `Heard` — exact raw transcript returned (`“six” (not saved)`) or the error code
4. `Matched` — whether the spoken number/word or sentence matched an answer (`Matched “six” → hoop 6! Correct!`) or the gentle miss message

Matching: number words and digits are parsed (`"five"`, `"5"`, `"hoop five"`, `"twenty-one"`, `"fifty"`), and `sentence_build` matches spoken sentences against the 3 choices (word-overlap ≥ 55%). A matched answer fires the same shot animation and scores. A spoken wrong choice reports the hoop it heard but never scores or penalizes.

If the browser has no `SpeechRecognition`, `Say it!` is hidden and the chip shows `unsupported` plus the guidance (in-app → open in Chrome; Samsung Internet → Google app + mic permission or Chrome). **No audio or transcript is ever recorded, stored, logged or sent.**

## Age bands & question data

| Band | id | Mission kinds (16) |
| --- | --- | --- |
| `BABY 2–4` | `baby_2_4` | `count_shoot` ×16 (0–5, 2 hoops, no screen text) |
| `KIDS 4–6` | `kids_4_6` | `count_shoot` ×5, `add_shoot` ×3, `take_away_shoot` ×2, `compare_groups` ×2, `next_number`, `before_number`, `sentence_build` ×2 |
| `JUNIOR 6–8` | `junior_6_8` | `add_shoot` ×5, `take_away_shoot` ×3, `count_shoot` ×2 (11–20), `compare_numbers` ×2, `order_pick`, `skip_count`, `sentence_build` ×2 |
| `EXPLORER 8–12` | `explorer_8_12` | `skip_count` ×4, `add_word` ×4, `take_away_word` ×3, `compare_numbers` ×2, `sentence_build` ×2, `missing_number` — all Extension |

Round lengths are **5 / 10 / 15 problems** with no repeats (16 per band) and rotate to the next question on the following round.

### Pack notes / caveats (checked)

- `t03-junior-14` prompt uses an em dash (`8, 3, 5 — which number is SMALLEST?`); harmless in the UI.
- `t03-explorer-14` `visual.shown` contains a `null` placeholder in the middle (`[50, 60, null, 80]`) — the engine renders `null` as the blank `?` tile and does not append a second blank.
- `sentence_build` questions have a text `answer`/`answerShort` plus a numeric `answerValue` (the number inside the sentence); `sayWord` is the full sentence.
- `common.extensionLabel` / pack metadata descriptions are Korean; the public page renders English (`Extension`) and only uses the pack's English mission text.

## QA API

`window.BasketballNumbersEngine` exposes read-only helpers:

- `getState()` — `{ phase:'entry'|'play'|'done', coach, levelId, length, index, happy, total, muted, locked, shooting, attempts, missionKind, missionId, micActive, demoActive }`
- `getPrefs()`, `getLevels()`, `getMissionCount()` (64), `getCurrentMission()`, `getWorkbook()`
- `hasSpeechRecognition()`, `getMicSupport()`, `getMicDiag()`
- `parseNumbers(text)`, `matchSayIt(transcript)`, `getSayTarget()`
