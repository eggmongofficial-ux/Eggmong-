# EGGMONG · Animal World — interactive preview

`https://eggmong.net/talk/animal/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A gentle, kid-first sunny savanna & jungle park for ages 3–7: pick an EGGMONG buddy, explore Safari Park, tap 8 cute safari animals to hear their names and a fun fact, say an animal name out loud, and play 4 fun rounds of Safari Sound & Find.

- 100% English UI, 9 EGGMONG buddies (`?buddy=` deep link), 8 inline-SVG animals, 4 quiz rounds (`Safari Sound & Find`), `Safari Explorer!` celebration.
- No timers, no ads, no sign-up, no backend, no storage of any child data, no sticky bars, no bulky tip box (one tiny caption line only).
- No external images or APIs: inline SVG art + local buddy images (`../../img/char-*.jpg`) + local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API (gentle lion roar, elephant trumpet, giraffe breeze, monkey chirp, zebra trotting, hippo splash, parrot squawk, panda munch & yawn, chimes); names and facts are read aloud with `window.speechSynthesis`.
- Optional **🎤 Say it!**: `window.SpeechRecognition || window.webkitSpeechRecognition`. Saying `Lion`, `Elephant`, `Giraffe`, `Monkey`, `Zebra`, `Hippo`, `Parrot`, `Panda`, `Animal` or `Roar` spotlights that animal, plays its sound and cheers with confetti. Multi-word phrases are matched first (`hip oh`, `zeb ra`, `par rot`). Speech is matched in the browser only — nothing is recorded, stored or sent.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, Safari Park scene, 8 animal buttons, Hear it / Say it!, 4-round quiz, spotlight card, `Safari Explorer!` modal, inline SVG sprite (icons + 8 animal artworks) |
| `style.css` | Sunny savanna palette, mobile-first centered 540px layout, animations, modals |
| `app.js` | Discovery + spotlight, Web Audio animal voices, TTS, optional Say it! mic, 4-round quiz (8 questions in 2 rotating sets), celebration |

## QA hook

`window.AnimalWorld.getState()`, `window.AnimalWorld.getAnimals()`, `window.AnimalWorld.hasSpeechRecognition()` — read-only snapshots used by the Playwright checks.
