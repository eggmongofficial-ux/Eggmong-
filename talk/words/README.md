# EGGMONG · Word Builder — interactive preview

`https://eggmong.net/talk/words/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A joyful, kid-first **learn-first-then-memorize** word game for ages 3–7: pick an EGGMONG buddy and one of
4 colorful word decks (12 words each = **48 validated words**), learn each word on a big centered picture
flashcard with **🔊 Hear it** and **🎤 Say it!**, then play a gentle **6-round Memory Quiz** (Picture +
Listen modes mixed) to earn the **Word Master!** celebration.

## Decks (4 × 12 = 48 words, `words.json`)

| Deck | Title | Words |
| --- | --- | --- |
| `food` | 🍎 Fruit & Food | apple, banana, orange, strawberry, milk, bread, egg, pizza, cookie, cheese, rice, water |
| `colors` | 🎨 Colors & Shapes | red, blue, yellow, green, pink, purple, circle, square, triangle, star, heart, oval |
| `family` | 👨‍👩‍👧 Family & Home | mom, dad, baby, sister, brother, grandma, bed, chair, table, door, window, lamp |
| `feelings` | 😀 Feelings & Actions | happy, sad, angry, sleepy, excited, surprised, jump, run, clap, sing, read, sleep |

Each word has `id`, `word`, `emoji`, `phrase` (3–5 friendly words), `sayWord`, `quizHint` (gentle kid hint).

## Flow

1. **Step 1 · Pick Buddy & Deck** — 9 EGGMONG buddies (`?buddy=` deep link, local `../../img/char-*.jpg`) + 4 colorful deck cards (`?deck=food|colors|family|feelings`) + `Start Learning!`.
2. **Step 2 · Learn the Words First!** — centered flashcard `1 / 12 → 12 / 12` with big visual, giant bold word, friendly phrase; big side-by-side `🔊 Hear it` and `🎤 Say it!` (a correct spoken word plays a joyful chime + confetti sparkle + `Yay! You said Apple! ⭐`; gentle fallback when the browser has no speech recognition); `← Back` / `Next →` + `Skip to Quiz →` (turns pulsing `Play Memory Quiz! →` at `12 / 12`).
3. **Step 3 · Memory Quiz!** — 6 rounds per deck, **Picture** ("Which word means 🍎?") and **Listen** ("Listen & pick!" with auto `🔊 Hear Word`) mixed; 3 big shuffled answer buttons; `🎤 Say it!` voice answers too. No timers, no harsh buzzer: a wrong tap shows a gentle hint (`Good try! That starts with A — tap again!`).
4. **Step 4 · Word Master!** — confetti + buddy + `6 / 6 words remembered!` + `Play Again`, `Try Another Deck`, `Free Worksheets` (`https://eggmong.net/#sample`) and an honest workbook card (`EGGMONG 13-Book English Series · Themes 1–8 Live on Etsy`, links to `https://eggmong.net/#books`).

## Design & safety

- 100% English UI · `<meta name="robots" content="noindex, nofollow">` · `Free Interactive Preview` top badge.
- No sticky/floating overlay bars, no bulky `Grown-up Tip` box — only one tiny caption line: `No timers · Turn sound on to learn the words!`.
- No live billing, no secret keys, no external images or APIs: inline SVG art + emoji cards + local buddy images (`../../img/char-*.jpg`) + local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds: Web Audio chimes (tick, plop, chime, cheer, boop, sparkle, fanfare); words & phrases read with `window.speechSynthesis`.
- Optional **🎤 Say it!**: `window.SpeechRecognition || window.webkitSpeechRecognition`. Speech is matched in the browser only — nothing is recorded, stored or sent. No cookies, no localStorage, no child data.
- Colors & Shapes words and `table`/`lamp` use crisp inline SVG art (unambiguous pictures), while other words use emoji.

## Files

| File | Purpose |
| --- | --- |
| `words.json` | 4 decks × 12 words: `id`, `word`, `emoji`, `phrase`, `sayWord`, `quizHint` + deck colors/taglines/samples |
| `index.html` | Page shell, 9 buddy picker, deck grid, flashcard, quiz card, `Word Master!` modal, inline SVG sprite (icons + 14 art symbols) |
| `style.css` | Warm cream/sunshine palette, mobile-first centered 540px layout, deck theming vars, animations, modals |
| `app.js` | words.json loading, buddy/deck pick, flashcards, Web Audio chimes, TTS, optional Say it! mic, 6-round quiz (2 modes mixed), celebration |

## QA hook

`window.WordBuilder.getState()`, `window.WordBuilder.getDecks()`, `window.WordBuilder.getWords(deckId)`, `window.WordBuilder.hasSpeechRecognition()` — read-only snapshots used by the Playwright checks.
