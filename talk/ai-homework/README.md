# EGGMONG · AI Homework — Step-by-Step Hint Buddy (Private Preview)

Live: `https://eggmong.net/talk/ai-homework/` (noindex, nofollow)

## What this is

A **scripted, on-device step-hint guide** preview. It is **not live AI** and does **not read photos (no OCR)**. Every sample problem, hint, helper, and explanation is hand-written and bundled in `app.js`. Zero external API calls, zero uploads, zero storage.

The buddy **never just gives the answer** and does not do homework for the child.

## Flow

1. Pick an age band — `BABY 2–4`, `KIDS 4–6` (default), `JUNIOR 6–8`, `EXPLORER 8–12`
2. Pick one of **6 sample problems** (Math, Reading, Science across the age bands) **or** type your own short problem **or** add a homework photo preview
3. **Step 1 · What do you think?** — the child shares a first idea before any hint (or taps "I'm not sure yet")
4. **Step 2 · Step-by-step hints** — unlock Hint 1 → unlock Hint 2 → hands-on helper
   - Counting blocks / apples (tap each block to count)
   - Number line hops
   - Fraction bars (tap to shade and compare)
   - Letter sound tiles (tap to hear each word)
   - Pick-the-plant-needs cards
   - Thinking checklist (for custom questions)
5. **Step 3 · Your solution & explain** — enter or pick an answer, tap a "How I solved it" chip, then check. A wrong answer gets a gentle try-again nudge, never the answer.
6. **Step 4 · Parent review preview** — a clean summary card (Problem / Hints used / Child's explanation). **Preview only — no send button, no email, no server call.**

## Own problem / own photo (on-device only)

- Typed number sentences like `4 + 3`, `9 − 2`, `3 × 4`, `8 ÷ 2` are parsed with a tiny safe local parser to build a matching hints + helper path.
- Any other typed question gets generic guided thinking steps (no correctness check).
- `<input type="file" accept="image/*" capture="environment">` shows a local `URL.createObjectURL` preview only. **Never uploaded, never read, never stored** (no `localStorage`, no `fetch`, no camera stream). Cleared by **Clear photo**, page unload, or reload.
- The preview honestly says it does not read photos yet; the child picks Math / Reading / Science to launch a matching sample helper.

## Honest labeling

- Calm badge: `Preview · On-Device Step-Hint Guide`
- No scary banners, no ads, no sign-in, no analytics, no external fonts/scripts/images
- 100% English UI, mobile-first, ≥48px touch targets, zero sticky/fixed overlays

## Files

- `index.html` — layout + inline SVG icons
- `style.css` — EGGMONG cream / amber / navy theme (`../../fonts/jua-latin.woff`, `../../img/char-*.jpg`)
- `app.js` — 6 sample problems, custom parser, helpers, review preview, device TTS

## Limitations

- Scripted demo only — not live AI or OCR
- TTS voice depends on the device/browser; a read-together fallback note is shown if unavailable
- A future live-AI version needs a separate approved API design, privacy review, and cost review
