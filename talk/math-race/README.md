# EGGMONG Math Race — reusable JSON game engine

`https://eggmong.net/talk/math-race/` · private preview (`noindex, nofollow`)

All game content lives in **`questions.json`**. The page (`index.html`), styles (`style.css`) and engine (`engine.js`) stay the same — swap the JSON to plug in new questions (or a future world pack).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, 4 age-band cards, SVG race track + car, finish modal |
| `style.css` | Warm EGGMONG palette, mobile-first 520px layout, animations |
| `questions.json` | **Question pack** — 4 age bands, 200 questions total (edit this) |
| `questions.schema.json` | Machine-readable JSON Schema (draft 2020-12) for validation |
| `engine.js` | Loads `questions.json`, runs the 5 / 10 / 15-question race, TTS/sound effects |

## Quick start for 하나팀장 (plug in questions)

Email the question set to `eggmong.official@gmail.com`, not a chat message. Put the questions in the JSON shape below or just send the questions in English. Each question supports:

| Field | Required | What it is | Example |
| --- | --- | --- | --- |
| `id` | yes | unique id in the pack | `kids-01` |
| `prompt` | yes | big text on screen | `3 + 4 = ?` |
| `speech` | yes | words read aloud (write numbers as words) | `Three plus four equals what number?` |
| `choices` | yes | 2–4 numbers (3 recommended); `answer` must be one of them | `[6, 7, 8]` |
| `answer` | yes | the correct number | `7` |
| `hint` | yes | gentle message on a wrong tap (no timer, no game over) | `Start at 3 and count up 4 more: 4, 5, 6, 7!` |
| `visual` | no | counting or number-recognition help, drawn with inline SVG | `{"type":"count","icon":"star","count":3}` or `{"type":"numeral","value":5}` |
| `audio` | no | path to a pre-recorded voice clip (Aoede MP3), relative to the page; `null` → browser speech (TTS) | `audio/q-kids-01.mp3` |

### Level (age band) shape

```json
{
  "id": "kids_4_6",
  "label": "KIDS 4–6",
  "blurb": "Add & subtract within 10",
  "questions": [ /* 42–56 questions per band */ ]
}
```

Current bands: `baby_2_4` (`BABY 2–4`) 42, `kids_4_6` (`KIDS 4–6`) 56, `junior_6_8` (`JUNIOR 6–8`) 51, `explorer_8_12` (`EXPLORER 8–12`) 51 — **200 questions total**, combining Team Lead Hana's numeric question bank with the original sample questions where unique. (Hana's 14 text-choice comparison/shape items that cannot be numeric choices are omitted; 6 shape items were cleanly reframed as count-the-sides/corners/points questions.) Each race plays **5, 10 or 15 questions** (`raceLengths: [5, 10, 15]`, `defaultRaceLength: 10` at the top of the JSON). The child picks the length in the **Choose race length** segmented row under the level cards (default **10 Questions**). The engine rotates through the pool: the next race starts on the next unused question, so every question gets a turn. `defaultLevel` is the card pre-selected on page load.

### Full question example

```json
{
  "id": "kids-01",
  "prompt": "3 + 4 = ?",
  "speech": "Three plus four equals what number?",
  "choices": [6, 7, 8],
  "answer": 7,
  "hint": "Start at 3 and count up 4 more: 4, 5, 6, 7!",
  "audio": null
}
```

### Audio hook

Sound effects (correct chime, gentle retry boop, victory fanfare) are generated live with the Web Audio API — no files needed. Questions are read aloud with the browser's `window.speechSynthesis` (guarded, English, US voice when available). If you later add Aoede voice clips, drop them in `talk/math-race/audio/` and set each question's `"audio": "audio/q-kids-01.mp3"`; the engine plays the clip first and falls back to TTS automatically.

## Deep links

- `?buddy=raramong` — pre-select one of the 9 buddies (`eggmong`, `bemong`, `qumong`, `raramong`, `shumong`, `jjamong`, `byeolsarang`, `tamong`, `rocco`).
- `?level=kids_4_6` — pre-select an age band (`baby_2_4`, `kids_4_6`, `junior_6_8`, `explorer_8_12`).
- `?len=15` — pre-select the race length (`5`, `10` or `15`; default `10`).

## How the engine works

1. **Step 1 · Pick Buddy & Level** — pick one of 9 EGGMONG buddies, one of the 4 age band cards, and a race length (5 / 10 / 15 Questions, default 10), then **Start Race!** The Start button sublabel updates live (e.g. `Raramong · KIDS 4–6 · 10 questions`).
2. **Step 2 · Race Track** — 5, 10 or 15 questions with matching milestone checkpoints (numbered circles for 5, compact dots for 10, slim ticks for 15 — zero overlap at 390px) and a checkered finish flag. A correct answer zooms the buddy's race car one stop forward (chime + star). A wrong answer never ends the game: the gentle `hint` pops in, is read aloud, and the child tries again (no red buzzer, no timer).
3. **Step 3 · Math Racer! Finish Modal** — confetti, waving buddy, stars earned (`5 / 5`, `10 / 10` or `15 / 15`), **Race Again**, **Try Next Level** (cycles to the next band, wrapping from EXPLORER 8–12 back to BABY 2–4), **Free Worksheets** (`https://eggmong.net/#sample`), and one **age-matched Recommended Workbook card** (`https://eggmong.net/#math`, `Coming soon on Etsy` — honest status, no live checkout):
   - `BABY 2–4` → My First Numbers & Shapes
   - `KIDS 4–6` → My First Math Adventure — Book 01 & 02
   - `JUNIOR 6–8` → My First Math Adventure — Addition, Subtraction & Practice
   - `EXPLORER 8–12` → EGGMONG Math Bundle & Printable Practice Packs

Sound toggle (`#muteBtn`, `aria-pressed`) and **Change Level** live under the answer choices.

## Reuse in a future world

Copy `engine.js` + `style.css` + the page shell, then swap in a new `questions.json` (levels, labels, blurbs, questions, visuals, hints). Missing level cards are generated automatically from `levels[]` (up to 4 colour themes), and the track checkpoints/score rebuild from the chosen race length (`raceLengths` / `defaultRaceLength`). Nine EGGMONG buddies stay shared via `../../img/char-*.jpg`.
