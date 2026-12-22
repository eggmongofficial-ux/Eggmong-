# EGGMONG · Robot Coding — interactive preview (World #5)

`https://eggmong.net/talk/robot-coding/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A gentle, kid-first first-coding playground for ages 2–12: pick an EGGMONG buddy and an age band, then build a visual **Command Queue** of direction arrows (`Up`, `Down`, `Left`, `Right`) to guide the **EGGMONG Helper Robot** to the **Goal Star** across 3 grid puzzles — or say it out loud with **🎤 Say it!**

- 4 age bands × 3 puzzles = 12 puzzles:
  - `BABY 2–4` — 4×4 grid, 2–3 step straight paths to the Star
  - `KIDS 4–6` — 4×4 grid, 3–4 step L-turns around 1 cute rock
  - `JUNIOR 6–8` — 4×4 grid, 4–6 step maze with 2 obstacles + bonus battery
  - `EXPLORER 8–12` — 5×5 grid, 5–8 step puzzles with 3 obstacles + bonus gem
- 9 EGGMONG buddies (`?buddy=` deep link; optional `?band=baby|kids|junior|explorer`)
- Command Queue strip + `Clear` / `Undo` + big `▶️ Run!`; the robot animates step by step with beeps, highlighting each active command pill.
- Reaching the Star → confetti + cheerful chime + `Goal Reached!` → next puzzle (`Puzzle 1 of 3` → `3 of 3`) → `Robot Coder!` celebration modal.
- Bumping a rock/cone or the edge, or stopping short → gentle encouraging message (no timer, no harsh buzzer), robot resets to start while the child's command pills are kept so they can tweak them.
- Optional **🎤 Say it!**: `window.SpeechRecognition || window.webkitSpeechRecognition`. Saying `up`, `down`, `left`, `right` adds that arrow; `run` / `go` runs the robot; `clear` clears the queue; `undo` removes the last arrow. Speech is matched in the browser only — nothing is recorded, stored or sent.
- No timers, no ads, no sign-up, no backend, no storage of any child data, no sticky bars, no bulky tip box (one tiny caption line only).
- No external images or APIs: inline SVG art (helper robot, star, rock, cone, battery, gem) + local buddy images (`../../img/char-*.jpg`) + local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API (playful robot beeps, boops, sparkles, chimes); prompts and hints are read aloud with `window.speechSynthesis`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, 4 age-band cards, `Start Coding!` button, centered maze stage, command queue, direction arrows, Clear / Undo / Run!, Say it!, celebration modal, inline SVG sprite |
| `style.css` | Robot-coding palette (cream paper + graph-paper sky), mobile-first centered 540px layout, robot hop/shake/cheer animations, modal |
| `app.js` | Puzzle data, grid renderer, command queue, step-by-step run engine, Web Audio robot sounds, TTS, optional Say it! voice coding, celebration |

## QA hook

`window.RobotCoding.getState()`, `window.RobotCoding.getBands()`, `window.RobotCoding.hasSpeechRecognition()` — read-only snapshots used by the Playwright checks.
