# EGGMONG · Space Race — reusable JSON game engine

`https://eggmong.net/talk/space-race/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

**#2 in Team Lead Hana's `EGGMONG_WORLD_Next_5Games_Plan_v1.pdf`.** Sibling of the **Math Race** and **ABC Race** engines: all game content lives in **`questions.json`**. The page (`index.html`), styles (`style.css`) and engine (`engine.js`) stay the same — swap the JSON to plug in new space, astronomy or mission-math questions.

- 100% English UI, warm parent-friendly tone (zero threatening phrases), no bulky tip boxes — a single tiny light caption line (`No timers · Turn sound on to hear the words`).
- Step 2 skin: a cute starry-night **Rocket Launch Track** — the chosen EGGMONG buddy rides a rocket ship up past planets and stars, checkpoint by checkpoint, toward the smiling Moon and Star Finish Flag.
- 9 EGGMONG buddies (`?buddy=`), 4 age bands, **5 / 10 / 15 Questions** (`?len=5|10|15`, default 10), **96 validated questions** (24 per band).
- No timers, no game over, no harsh buzzer, no ads, no sign-up, no backend, no storage, no sticky overlays.
- No external images or APIs: inline SVG scene + local buddy images (`../../img/char-*.jpg`) + local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API; questions and hints are read aloud by the browser (`window.speechSynthesis`).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, 4 age-band cards, 5/10/15 question picker, inline-SVG starry Rocket Launch Track + rocket, question card with `🎤 Say it!`, `Space Explorer!` finish modal |
| `style.css` | Starry-night EGGMONG palette, mobile-first 520px layout, rocket flight animations, big-tap choice cards |
| `questions.json` | **Question pack** — 4 age bands, 96 questions total (edit this) |
| `questions.schema.json` | Machine-readable JSON Schema (draft 2020-12) for validation |
| `engine.js` | Loads `questions.json`, runs the 5 / 10 / 15-question launch, TTS/sound effects, optional "Say it!" mic |

## How to play

### Step 1 · Pick Buddy & Age Band

- **Choose a buddy** — 9 EGGMONG friends (`?buddy=` deep link). The buddy rides inside the rocket window and waves in the finish modal.
- **Choose your age band** — 4 bands (see the table below).
- **Choose quiz length** — **5 / 10 / 15 Questions** (`?len=5|10|15`; default **10**).
- Tap **`Start Launch!`** — the start button sublabel updates live (e.g. `Raramong · KIDS 4–6 · 10 questions`).

### Step 2 · Launch Track

- 5, 10 or 15 checkpoints along a curved starry flight path: numbered badges for 5, compact dots for 10, slim ticks for 15 (zero overlap at 390px), ending at the Moon and Star Finish Flag.
- Each question shows the big prompt, an optional picture (a row of stars to count or a big emoji picture), and **3 large choice buttons**. Choices longer than 16 characters switch to one clean column.
- **`🎤 Say it!`** sits right under the prompt — prominent and optional. **`🔊 Hear it`** replays the question.
- **Correct answer** → the rocket blasts up one checkpoint (growing star count + chime + gentle whoosh + encouraging line like *"Blast off! That's right!"*).
- **Wrong answer** → no timer pressure, no game over, no harsh buzzer. A gentle hint appears (and is read aloud), the tapped choice glows soft amber, and the child tries again. Nothing is ever marked wrong permanently.
- Sound toggle (`#muteBtn`, `aria-pressed`) and **Change Level** live under the choices.

### Step 3 · `Space Explorer!` Celebration Modal

- Confetti, waving buddy, one star per question (`5 / 5`, `10 / 10` or `15 / 15 stars`), *"5, 4, 3, 2, 1 · Blast Off!"* kicker, **Play Again** (next fresh questions), **Try Next Level** (next band, wrapping EXPLORER 8–12 → BABY 2–4), **Free Worksheets** (`https://eggmong.net/#sample`), and one age-matched workbook card (`https://eggmong.net/#books`, honest status):
  - `BABY 2–4` → EGGMONG Theme 7 — Transportation & Travel — **Live on Etsy**
  - `KIDS 4–6` → EGGMONG Theme 7 — Transportation & Travel — **Live on Etsy**
  - `JUNIOR 6–8` → Multiplication Adventures · Math Book 06 — **Live on Etsy**
  - `EXPLORER 8–12` → Multiplication Adventures · Math Book 06 — **Live on Etsy**

## Age bands & question bank

| Band | id | Focus | Count |
| --- | --- | --- | --- |
| `BABY 2–4` | `baby_2_4` | Gentle visual/emoji questions: night sky, rocket, space suit, Sun, Moon, Earth, Saturn, comet, count the moons/stars/rockets | 24 |
| `KIDS 4–6` | `kids_4_6` | Basic space vocabulary, counting 1–10, simple facts (Sun = star, Earth has 1 moon, Mars is red, Saturn has rings, 8 planets) | 24 |
| `JUNIOR 6–8` | `junior_6_8` | Solar system facts (Mercury closest, Venus hottest, shooting star = meteor, day/night, orbit) + simple mission math (2×3, 4+3, 3−2, 2×4) | 24 |
| `EXPLORER 8–12` | `explorer_8_12` | Fun astronomy quiz (largest planet Jupiter, Milky Way, gravity, black hole, light-year, Apollo 11, Neil Armstrong) + mission math (4×21 = 84, 12×3 = 36, 100×15 = 1,500) | 24 |

**96 questions total.** Question ids are globally unique (`baby-01` … `explorer-24`), answers are balanced evenly across choice positions (32/32/32), and every band has 24 questions so a 15-question launch never repeats. `defaultLevel` is `kids_4_6`, `defaultRaceLength` is `10`.

### Question shape

```json
{
  "id": "kids-12",
  "prompt": "How many stars do you see?",
  "speech": "How many stars do you see?",
  "choices": ["5", "6", "7"],
  "answer": "6",
  "hint": "Touch each star as you count: one, two, three, four, five, six.",
  "sayWord": "Six",
  "visual": { "type": "stars", "count": 6 }
}
```

| Field | Required | What it is |
| --- | --- | --- |
| `id` | yes | unique id in the pack (`kids-12`) |
| `prompt` | yes | big text on screen |
| `speech` | yes | plain-ASCII words read aloud (no digits/emoji/underscores — spell numbers as words) |
| `choices` | yes | 2–4 distinct strings (3 used); `answer` must appear exactly once |
| `answer` | yes | the correct choice string |
| `hint` | yes | gentle message on a wrong tap (no timer, no game over) |
| `sayWord` | yes | word or phrase the optional mic listens for (multi-word phrases matched first) |
| `visual` | no | `{"type":"stars","count":N}` (N gold stars to count) or `{"type":"emoji","value":"🌙🌙"}` (big emoji picture) |
| `audio` | no | path to a pre-recorded voice clip, relative to this page; `null` → browser speech (TTS) |

### Validation

The build workspace runs an independent Python validator (`validate_questions.py`) that checks: structure, 24 per band / 96 total, unique ids, 3 distinct choices with exactly 1 answer, balanced answer positions, ASCII speech with spelled-out numbers, gentle wording (no harsh words), counting-visual geometry (stars/emoji count vs answer), an independent fact key for all 96 answers, recomputed mission math (4×21, 12×3, 4+3, 3−2, 2×4, 2×3, 100×15), required `Say it!` phrases, and a curated spelling whitelist (0 errors).

## Deep links

- `?buddy=raramong` — pre-select one of the 9 buddies (`eggmong`, `bemong`, `qumong`, `raramong`, `shumong`, `jjamong`, `byeolsarang`, `tamong`, `rocco`).
- `?level=junior_6_8` — pre-select an age band (`baby_2_4`, `kids_4_6`, `junior_6_8`, `explorer_8_12`).
- `?len=15` — pre-select the quiz length (`5`, `10` or `15`; default `10`).

## Audio & the optional "Say it!" mic

- **Sound effects** — chime + gentle rocket whoosh on a correct answer, soft boop on a wrong tap, tick on taps, fanfare at the finish modal — all generated live with the Web Audio API (guarded; silent where `AudioContext` is unavailable or sound is muted).
- **Read-aloud** — each question and gentle hint uses `window.speechSynthesis` (guarded, `en-US`, slightly slowed). The `🔊 Hear it` button replays the question. If sound is muted, the button just plays a soft tick.
- **`🎤 Say it!`** — optional speaking practice using the clean `window.SpeechRecognition || window.webkitSpeechRecognition` pattern. It matches **multi-word phrases first** (`milky way`, `shooting star`, `space suit`, `black hole`, `launch pad`, `space helmet`, `light year`, `apollo 11`, `neil armstrong`, …), then single words (`rocket`, `moon`, `mars`, `saturn`, `jupiter`, `sun`, `star`, …), with number-word and plural tolerance (`Three` ↔ `3`, `star` ↔ `stars`). When heard, it plays a joyful chime + mini confetti burst, marks the answer correct and fuels the rocket one checkpoint (`Yay! You said “…”! ⭐`). If the browser has no Speech Recognition, or the mic is blocked / quiet / offline, it shows a clear gentle fallback note with the phrase to say out loud and gameplay continues normally by tapping answers. **It never records, stores or sends any audio or transcript anywhere**, and the quiz never depends on it.

## QA API

`window.SpaceRaceEngine` exposes read-only helpers for QA tools and future worlds:

- `getState()` — `{ phase, buddy, levelId, index, stars, raceLength, total, muted, micActive, locked }`
- `getLevels()` — `[{ id, label, icon, count }]`
- `getCurrentQuestion()` — `{ id, prompt, speech, choices, answer, hint, sayWord, visual }` (or `null`)
- `getWorkbook(levelId)` — `{ title, sub, href, status }`
- `hasSpeechRecognition()` — whether the browser exposes Speech Recognition
- `transcriptMatches(question, transcript)` — whether the transcript matches that question's `sayWord` / answer (multi-word first)
- `matchSayWord(transcript)` — pack-wide lookup `{ id, sayWord, phrase }` or `null` (multi-word phrases first)

## Reuse in a future world

Copy `engine.js` + `style.css` + the page shell, then swap in a new `questions.json` (levels, labels, blurbs, icons, questions, visuals, hints, sayWords). Missing level cards are generated automatically from `levels[]` (up to 4 colour themes), and the track checkpoints/rocket rebuild from the chosen quiz length (`raceLengths` / `defaultRaceLength`). Nine EGGMONG buddies stay shared via `../../img/char-*.jpg`.
