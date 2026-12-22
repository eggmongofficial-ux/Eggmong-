# EGGMONG ABC Race — reusable JSON game engine

`https://eggmong.net/talk/abc-race/` · private preview (`noindex, nofollow`)

Sibling of the **Math Race** engine. All game content lives in **`questions.json`**. The page (`index.html`), styles (`style.css`) and engine (`engine.js`) stay the same — swap the JSON to plug in new questions (or a future world pack).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, 4 age-band cards, Alphabet Express SVG race track + car, optional mic button, finish modal |
| `style.css` | Warm EGGMONG palette, mobile-first 520px layout, animations |
| `questions.json` | **Question pack** — 4 age bands, 96 questions total (edit this) |
| `questions.schema.json` | Machine-readable JSON Schema (draft 2020-12) for validation |
| `engine.js` | Loads `questions.json`, runs the 5 / 10 / 15-question race, TTS/sound effects, optional "Say it!" mic |

## Quick start for 하나팀장 (plug in questions)

Email the question set to `eggmong.official@gmail.com`, not a chat message. Put the questions in the JSON shape below or just send the questions in English. Each question supports:

| Field | Required | What it is | Example |
| --- | --- | --- | --- |
| `id` | yes | unique id in the pack | `kids-01` |
| `prompt` | yes | big text on screen | `Which letter starts 🍎 Apple?` |
| `speech` | yes | plain-ASCII words read aloud (no digits/emoji/underscores) | `Which letter starts apple?` |
| `choices` | yes | 2–4 distinct strings (3 recommended); `answer` must be one of them | `["A", "B", "C"]` |
| `answer` | yes | the correct choice string | `"A"` |
| `hint` | yes | gentle message on a wrong tap (no timer, no game over) | `Apple starts with A! A says ah, like apple!` |
| `sayWord` | yes | word (or letter) the optional mic button listens for | `Apple` |
| `visual` | no | optional big letter tile | `{"type":"letter","value":"A"}` |
| `audio` | no | path to a pre-recorded voice clip (Aoede MP3), relative to the page; `null` → browser speech (TTS) | `audio/q-kids-01.mp3` |

### Level (age band) shape

```json
{
  "id": "kids_4_6",
  "label": "KIDS 4–6",
  "blurb": "Beginning sounds & 3-letter words",
  "icon": "Bb",
  "questions": [ /* 22–26 questions per band */ ]
}
```

Current bands: `baby_2_4` (`BABY 2–4`) 24, `kids_4_6` (`KIDS 4–6`) 22, `junior_6_8` (`JUNIOR 6–8`) 24, `explorer_8_12` (`EXPLORER 8–12`) 26 — **96 questions total**:

- `BABY 2–4` — big letter recognition, first-letter emoji match (`Which letter starts 🍎 Apple?`), alphabet order
- `KIDS 4–6` — beginning sounds & simple 3-letter words, short vowels, picture words
- `JUNIOR 6–8` — missing letter (`Fill in the blank: C _ K E`), rhyming words, sight-word sentences
- `EXPLORER 8–12` — spelling, vowel teams, opposites, synonyms, prefixes & suffixes

Each race plays **5, 10 or 15 questions** (`raceLengths: [5, 10, 15]`, `defaultRaceLength: 10` at the top of the JSON). The child picks the length in the **Choose race length** segmented row under the level cards (default **10 Questions**). The engine rotates through the pool: the next race starts on the next unused question, so every question gets a turn. `defaultLevel` is the card pre-selected on page load.

### Full question example

```json
{
  "id": "kids-01",
  "prompt": "Which word starts with the 'B' sound?",
  "speech": "Which word starts with the B sound?",
  "choices": ["Bat", "Sun", "Cat"],
  "answer": "Bat",
  "hint": "Bat starts with B. Listen: /b/ bat!",
  "sayWord": "Bat"
}
```

### Audio & the optional mic

Sound effects (correct chime, gentle retry boop, victory fanfare) are generated live with the Web Audio API — no files needed. Questions are read aloud with the browser's `window.speechSynthesis` (guarded, English, US voice when available). If you later add Aoede voice clips, drop them in `talk/abc-race/audio/` and set each question's `"audio": "audio/q-kids-01.mp3"`; the engine plays the clip first and falls back to TTS automatically.

The **`🎤 Say it!`** button on the question card is optional practice: it uses the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) only to listen for `sayWord` (or the answer). It never records, stores or sends any audio or transcript anywhere, and gameplay never depends on it — if the mic is missing, blocked or denied, the child sees a friendly note (`Tap a button below, or open in Chrome to try speaking!`) and keeps tapping the answer buttons. It works best in Chrome. The note is hidden until the button is tapped.

## Deep links

- `?buddy=raramong` — pre-select one of the 9 buddies (`eggmong`, `bemong`, `qumong`, `raramong`, `shumong`, `jjamong`, `byeolsarang`, `tamong`, `rocco`).
- `?level=kids_4_6` — pre-select an age band (`baby_2_4`, `kids_4_6`, `junior_6_8`, `explorer_8_12`).
- `?len=15` — pre-select the race length (`5`, `10` or `15`; default `10`).

## How the engine works

1. **Step 1 · Pick Buddy & Level** — pick one of 9 EGGMONG buddies, one of the 4 age band cards, and a race length (5 / 10 / 15 Questions, default 10), then **Start Race!** The Start button sublabel updates live (e.g. `Raramong · KIDS 4–6 · 10 questions`).
2. **Step 2 · Race Track** — 5, 10 or 15 questions with matching milestone checkpoints (numbered circles for 5, compact dots for 10, slim ticks for 15 — zero overlap at 390px) and a checkered finish flag. The buddy rides inside the bright **Alphabet Express Car**, which zooms one stop forward on each correct answer (chime + star). A wrong answer never ends the game: the gentle `hint` pops in, is read aloud, and the child tries again (no red buzzer, no timer).
3. **Step 3 · ABC Racer! Finish Modal** — confetti, waving buddy, stars earned (`5 / 5`, `10 / 10` or `15 / 15`), **Race Again**, **Try Next Level** (cycles to the next band, wrapping from EXPLORER 8–12 back to BABY 2–4), **Free Worksheets** (`https://eggmong.net/#sample`), and one **age-matched Recommended Workbook card** (`https://eggmong.net/#books`, honest status, no live checkout):
   - `BABY 2–4` → EGGMONG ABC Sing & Learn — Live on Etsy & Amazon
   - `KIDS 4–6` → ABC Phonics — Live on Etsy
   - `JUNIOR 6–8` → My First ABC & Pencil Skills — Coming soon on Etsy
   - `EXPLORER 8–12` → EGGMONG 13-Book English Series — Live on Etsy (Themes 1 to 8 live now)

Sound toggle (`#muteBtn`, `aria-pressed`) and **Change Level** live under the answer choices.

## Reuse in a future world

Copy `engine.js` + `style.css` + the page shell, then swap in a new `questions.json` (levels, labels, blurbs, icons, questions, visuals, hints, sayWords). Missing level cards are generated automatically from `levels[]` (up to 4 colour themes), and the track checkpoints/score rebuild from the chosen race length (`raceLengths` / `defaultRaceLength`). Nine EGGMONG buddies stay shared via `../../img/char-*.jpg`.

## QA API

`window.ABCRaceEngine` exposes read-only helpers for QA tools: `getState()`, `getLevels()`, `getWorkbook(levelId)`, `hasSpeechRecognition()` and `transcriptMatches(question, transcript)`.
