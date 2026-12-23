# EGGMONG · AI Life Coach (Happy Daily Habits) — Private Preview

Live: `https://eggmong.net/talk/life-coach/` (noindex, nofollow)

## What this is

A **scripted, on-device wellness story guide** with six cozy habit journeys led by the EGGMONG buddies. It is **not live AI**, makes **zero external API calls**, gives **zero medical diagnosis**, and never shames foods or children.

Visible note on every screen: `Wellness Story Guide · Not medical advice · Reviewed before public release`

## The 6 required habits

| Habit | Story name | Buddy |
|---|---|---|
| Brushing Teeth | Sparkle Smile | Qumong |
| Sleep & Bedtime | Cozy Starlight Sleep | Byeolsarang |
| Candy & Teeth | Sweet Treat Balance | Jjamong |
| Veggies | Rainbow Veggie Power | Bemong |
| Balanced Meal | Happy Plate Builder | Eggmong |
| Exercise & Movement | Energy Dance & Move | Raramong |

Candy and veggies are framed as balanced, no-pressure choices — never as "bad" or "good" foods, and never as a judgment on the child.

## Each habit flow

1. **Story** — buddy photo (`../../img/char-*.jpg`) + animated inline SVG scene + speech bubble + `Hear it` (browser `speechSynthesis`)
2. **Choose** — a kind choice gets a happy reply; playful other choices get a gentle "let's try again" (no shaming)
3. **Tip** — age-band gentle tip: `BABY 2–4`, `KIDS 4–6` (default), `JUNIOR 6–8`, `EXPLORER 8–12` + `Hear it`
4. **Mini mission** — animated action practice (8-second brush-along timer, 3 cozy breaths, Sweet → Rinse → Brush chain, rainbow veggie picker, 5-part happy plate, energy dance moves) → `⭐ I tried it!` → star + celebration modal

## Privacy

- Only `localStorage` key `eggmong.lifecoach.v1` stores earned habit star ids on this device
- Optional **Reset stars on this device** button clears them
- No names, no ages stored, no accounts, no analytics, no external scripts/fonts/images
- 100% English UI, mobile-first, ≥48px touch targets, no sticky/fixed overlays over content

## Files

- `index.html` — layout + inline SVG habit icon sprite (6 icons)
- `style.css` — EGGMONG cream / amber / navy theme + CSS keyframe animations
- `app.js` — 6 habits, age-band tips, interactive missions, TTS, on-device stars

## Limitations

- Scripted content only — not adaptive coaching and not a medical tool
- Needs review by a wellness/early-childhood expert before any public release (as noted in the footer)
- TTS voice depends on the device/browser; a read-together fallback note is shown if unavailable
