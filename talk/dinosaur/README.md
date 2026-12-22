# EGGMONG · Dinosaur World — interactive preview (World #3)

`https://eggmong.net/talk/dinosaur/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A gentle, kid-first dinosaur island for ages 3–7: pick an EGGMONG buddy, explore Dino Island, tap 8 cute dinosaurs to hear their names and a fun fact, say a dinosaur name out loud, and hatch 4 dino eggs in a no-timer quiz.

- 100% English UI, 9 EGGMONG buddies (`?buddy=` deep link), 8 inline-SVG dinosaurs, 4 quiz rounds (`Dino Egg Find`), `Dino Explorer!` celebration.
- No timers, no ads, no sign-up, no backend, no storage of any child data, no sticky bars, no bulky tip box (one tiny caption line only).
- No external images or APIs: inline SVG art + local buddy images (`../../img/char-*.jpg`) + local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API (gentle roars, stomps, flaps, chimes); names and facts are read aloud with `window.speechSynthesis`.
- Optional **🎤 Say it!**: `window.SpeechRecognition || window.webkitSpeechRecognition`. Saying `T-Rex`, `Triceratops`, `Stegosaurus`, `Brachiosaurus`, `Pterodactyl`, `Ankylosaurus`, `Velociraptor`, `Baby Dino`, `dinosaur` or `roar` spotlights that dinosaur, plays its sound and cheers with confetti. Multi-word phrases are matched first (`baby dinosaur`, `tyrannosaurus rex`). Speech is matched in the browser only — nothing is recorded, stored or sent.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, Dino Island scene, 8 dinosaur buttons, Hear it / Say it!, 4-round quiz, spotlight card, `Dino Explorer!` modal, inline SVG sprite (icons + 8 dinosaur artworks) |
| `style.css` | Sunny Dino Island palette, mobile-first centered 540px layout, animations, modals |
| `app.js` | Discovery + spotlight, Web Audio dino voices, TTS, optional Say it! mic, 4-round quiz (8 questions in 2 rotating sets), celebration |

## QA hook

`window.DinoWorld.getState()`, `window.DinoWorld.getDinos()`, `window.DinoWorld.hasSpeechRecognition()` — read-only snapshots used by the Playwright checks.
