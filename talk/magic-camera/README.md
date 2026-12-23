# EGGMONG · Magic Camera (Why World) — Private Preview

Live: `https://eggmong.net/talk/magic-camera/` (noindex, nofollow)

## What this is

A **scripted, on-device demo guide** for the future "Why World" curiosity flow. It is **not live AI vision** and makes **zero external API calls**. Every sample picture and explanation is hand-written and bundled in `app.js` / inline SVG.

## Flow

1. Pick an age band — `BABY 2–4`, `KIDS 4–6` (default), `JUNIOR 6–8`, `EXPLORER 8–12`
2. Pick one of 6 sample pictures (Leaf, Apple, Toy Car, Rainbow, Raindrop, Ant) **or** use your own photo
3. **Observe** — 3 visual wonder points
4. **Think & Question** — the child guesses first; every guess gets a kind reply
5. **Age-Band Explanation** — band-specific science story + "Word power" vocabulary chip
6. **Hear it** — browser `speechSynthesis` reads the explanation (device voice; fallback note when unavailable)
7. **Quick Quiz** — 3 questions, stars, celebration modal, **Add another curiosity!**

## Own photo (on-device only)

- `<input type="file" accept="image/*" capture="environment">` renders a local `URL.createObjectURL` preview
- **Never uploaded, never sent anywhere, never stored** — no `localStorage`, no `fetch`, no camera stream
- Cleared by the **Clear photo** button, on page unload, or on reload
- Child picks the photo's category (Plant / Leaf, Food, Toy, Animal / Bug, Sky / Weather, Everyday Thing) to launch the matching scripted curiosity journey

## Privacy / safety

- Calm badge: `Preview · On-Device Demo Guide`
- No scary banners, no ads, no sign-in, no analytics, no external fonts/scripts/images
- 100% English UI, mobile-first, ≥48px touch targets, works offline once the page files are cached by the browser

## Files

- `index.html` — layout + inline SVG scene sprite (6 scenes)
- `style.css` — EGGMONG cream / amber / navy theme (`../../fonts/jua-latin.woff`, `../../img/char-*.jpg`)
- `app.js` — 12 scripted journeys (6 sample + 6 photo categories), age bands, quiz, TTS

## Limitations

- Photos are not recognized: the child tells the guide what kind of thing the photo shows
- TTS voice depends on the device/browser; a read-together fallback note is shown if unavailable
- Scripted content only — a future live-AI version needs a separate approved API design and cost review
