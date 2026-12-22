# EGGMONG · Ice Cream Shop — v3 (Theme 10 Food & Daily Life mission pack)

`https://eggmong.net/talk/ice-cream-shop/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

An order-building ice cream shop mini-game driven by **`theme10_icecream_missions.json`** — the Hana team mission pack for Theme 10 (4 age bands × 16 = **64 missions**: `order`, `sentence`, `tap_picture`).

- 100% English UI, warm, gentle kid-first wording (no scary `Grown-up Tip` box). A single tiny caption sits at the very bottom: `No timers · Turn sound on to play together!`
- No timers, no game over, no harsh buzzer, no ads, no sign-up, no backend, no child data.
- No external images or APIs: inline SVG (scoops, cone, cup, toppings) + the existing local buddy images (`../../img/char-*.jpg`) + the local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API; orders, hints and the buddy demo line are read aloud with `window.speechSynthesis`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: simple entry (`▶ Play Now (KIDS · 5)` + `Change`), change panel, play screen (showcase, mission pill, clue card, actions, 4-step mic check chip, builder / picture / sentence cards, hint box), celebration modal |
| `style.css` | Warm EGGMONG palette, mobile-first 540px layout, one clean centered column with **zero sticky / floating overlay layers**, animations |
| `theme10_icecream_missions.json` | **Mission pack (verbatim Hana-team file)** — 4 bands × 16 missions, `common` contract, demos, touch paths |
| `orders.json` | Flavor / container / topping art metadata (also the legacy v2 120-order pack; v3 reads only the palette from it, with an engine-side fallback) |
| `engine.js` | v3 mission engine: entry + prefs, mission rotation, order builder, picture/sentence cards, character demo, 4-step mic diagnostics, gentle hints, celebration |

## How to play

### Entry — `▶ Play Now (KIDS · 5)` + compact `Change`

- The very first screen shows one big primary button **`▶ Play Now (KIDS · 5)`** (the label always reflects the saved band + length, e.g. `▶ Play Now (JUNIOR · 10)`) and a small **`Change`** button.
- **`Change`** opens an in-flow panel (not an overlay) where **age band** (BABY 2–4 / KIDS 4–6 / JUNIOR 6–8 / EXPLORER 8–12) and **length** (5 / 10 / 15 orders — Short / Medium / Long) are chosen **independently**. Age is just a guide (no birthday entry).
- The two UI prefs (`level`, `length`) are stored **on this device only** in `localStorage` (`eggmong.icecream.v3.prefs`). No account, no child info, no transcript/audio is ever stored.
- Deep links: `?level=kids_4_6`, `?len=5|10|15` (legacy `len=3` maps to 5), `?buddy=raramong`.

### Play — one clean centered column, no sticky overlays

- **Character demo first** — `demo.steps` glows the right buttons in order (e.g. `Cone → Pink → Vanilla → Cherry → Serve!`) with the buddy's line. It auto-plays on the first mission of a round (and on every BABY mission; and the first time a new mission kind appears). `Watch again` replays it. Any tap takes over immediately (`oneTapResponse`).
- **Order missions** (KIDS / JUNIOR / EXPLORER): the big centered ice cream showcase stacks scoops live; the compact order pill shows the customer sentence + picture ticket (`Container`, numbered `Scoop 1 / 2 / 3`, `Topping`). Only the mission's `choicePool` buttons are shown (JUNIOR has no container step; EXPLORER shows a clue card). `Clear` empties the ice cream; `Serve!` checks the order with **gentle exact hints** and glows the matching button.
- **Sentence missions** (JUNIOR ×4 / EXPLORER ×6): 3 sentence choice buttons under the question.
- **`tap_picture` missions** (BABY ×16): no screen text — the buddy says the line, the demo taps the right picture, and the child taps one of **2 big picture cards** (scoop colour or cone/cup); the chosen scoop stacks on the showcase as a reward.
- **Extension missions** (`extension: true`: JUNIOR 3-scoop orders ×6 + EXPLORER ×16 = 22) show a small `Extension` badge (`common.extensionLabel` in the pack is Korean "확장"; the public page is 100% English per the brand rule).
- **`🔊 Hear it`** replays the mission speech; **`💡 Hint`** shows the in-flow hint and glows the next right control; **`🎤 Say it!`** is the optional mic helper. `Sound On` mutes/unmutes; `Change` returns to the entry with the change panel open.
- A wrong Serve / wrong choice never ends the game: soft `boop`, inline hint (and focus glow), after 3 tries a `Let's build it together: …` step list. Nothing is marked wrong permanently.
- The celebration modal (`Ice Cream Chef!`) shows score, stars, `Play Again`, `Try Next Level`, `Try Easier Level` (hidden for BABY), `Free Worksheets` (`https://eggmong.net/#sample`) and an age-matched workbook card (`https://eggmong.net/#books`, honest status: Theme 4 = Live on Etsy for BABY/KIDS; Theme 10 = Coming soon on Etsy for JUNIOR/EXPLORER).

## Optional mic — `🎤 Say it!` and the 4-step diagnostic chip

The mic is an **optional helper** (`common.mic.required=false`, `affectsProgress=false`, `noAudioStored=true`, `noTranscriptStored=true`). Taps alone finish every mission (`touchPath` in the pack).

`🎤 Say it!` builds the order live (container / flavor / topping / serve) and, for sentence / picture missions, matches the spoken answer against the choices. Multi-word phrases are matched first (`pink ice cream`, `vanilla cone`, …), then single flavor words, container, topping and serve words. Spoken items not in the current mission's `choicePool` are gently refused.

A compact **`🎤 Mic check`** chip sits under the actions (collapsed by default, in normal flow — never an overlay; tapping `Say it!` opens it). It reports 4 steps:

| Step | What it shows |
| --- | --- |
| 1 `Permission` | `granted` / `prompt — the browser will ask` / `denied — microphone is blocked` / `unsupported — this browser has no voice recognition` (queried via `navigator.permissions.query({name:'microphone'})`; falls back to "unknown — the browser will ask") |
| 2 `Listening` | `started (onstart fired)` / `started — hearing you…` (`onaudiostart`) / `failed — not-allowed`, `no-speech`, `network`, `aborted`, `audio-capture`, `timed out (9s)`, `could not start (busy?)` … |
| 3 `Heard` | the exact raw transcript returned (e.g. `“pink” (not saved)`), or `no-speech — I heard nothing`, `aborted`, the error code, `timeout — no result` |
| 4 `Matched` | whether the transcript matched a mission flavor/container/topping/action & was applied (e.g. `Matched “pink” → Yay! Added Pink scoop!`) or `I heard “…” → …` when it did not |

Guidance shown in the chip for blocked environments:

- **Android in-app browsers** (WebView `; wv)`, KakaoTalk, NAVER, Instagram, Facebook, etc.): "You are in an app's built-in browser, which usually blocks voice. Open eggmong.net in Chrome and allow the microphone — or just tap to play!"
- **Samsung Internet**: "Samsung Internet needs the Google app + microphone permission for voice. If it will not start, open this page in Chrome. Taps always work!"
- `not-allowed` / `service-not-allowed`: allow the mic in the address-bar lock settings (or just tap).
- `network`, `audio-capture`, iOS: specific, friendly guidance.

When the browser exposes no `SpeechRecognition` at all, the `Say it!` button is **hidden** (`common.mic.ifUnsupported`) and the chip still reports `unsupported` + the browser guidance. **No audio or transcript is ever recorded, stored, logged or sent** — the transcript only appears in the step-3 line until the next mission resets it.

## Age bands (same ids as v2 — backward compatible)

| Band | id | Missions (16) |
| --- | --- | --- |
| `BABY 2–4` | `baby_2_4` | `tap_picture` ×16 — listen & tap 1 of 2 pictures (no screen text) |
| `KIDS 4–6` | `kids_4_6` | `order` ×16 — 2 scoops + container + topping |
| `JUNIOR 6–8` | `junior_6_8` | `order` ×12 (2–3 scoops, exact order; 6 are Extension) + `sentence` ×4 |
| `EXPLORER 8–12` | `explorer_8_12` | `order` ×10 (clue card, 3 scoops exact order) + `sentence` ×6 — all Extension |

Round lengths are **5 / 10 / 15 orders** with no repeats (16 missions per band), rotating to the next mission on the following round. Legacy v2 deep link `?len=3` maps to 5.

## QA API

`window.ICECREAMShopEngine` exposes read-only helpers for QA tools:

- `getState()` — `{ phase:'entry'|'play'|'done', buddy, levelId, length, index, happy, total, muted, locked, attempts, missionKind, missionId, built:{container,scoops,topping}, micActive, demoActive }`
- `getPrefs()` — `{ level, length }`
- `getLevels()` — `[{ id, label, age, count }]`; `getMissionCount()` → 64
- `getCurrentMission()` — `{ id, level, kind, prompt, speech, choices, answer, order, choicePool, extension, clueCard, demo }`
- `getWorkbook(levelId)` — `{ title, sub, href, status }`
- `hasSpeechRecognition()`, `getMicSupport()`, `getMicDiag()` — the 4-step diagnostic state + guide + panelOpen
- `matchSayIt(transcript)`, `matchChoiceText(transcript)`, `getSayTarget()`, `checkOrder(order, built)`, `demoNodeFor(step)`
