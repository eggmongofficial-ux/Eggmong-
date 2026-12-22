# EGGMONG · My World (`/talk/my-world/`)

Phase 1 private preview (`noindex, nofollow`) of EGGMONG's 4 core learning features — 100% static, 100% English, mobile-first, **localStorage only** (no accounts, no server data collection, no billing, no external APIs).

## The 4 core features

| Tab | What it does |
|---|---|
| **🌟 Today's Mission** | Deterministic date-seeded daily set per age band: **5 English + 5 Math + 1 Creative Activity** (in-page drawing pad + link to Art Studio). Buddy picker (9 EGGMONG characters), optional nickname (no real name), age band switcher (`BABY 2–4` / `KIDS 4–6` default / `JUNIOR 6–8` / `EXPLORER 8–12`). Stars (+1 per correct, +2 per section, +3 creative, +5 full-mission bonus), cheerful completion banner, daily streak. |
| **🏆 My Rewards** | Free stars, **9 EGGMONG buddy badges** (unlock rules tied to missions / stars / accuracy / streaks / review / creative / bands), and a **printable & downloadable SVG Completion Certificate** built from the chosen buddy + optional nickname (never asks for a real name). The downloaded SVG embeds the buddy photo and the Jua webfont so it opens cleanly anywhere. |
| **🧠 Smart Learning** | Wrong answers enter a **Review Queue with spaced repetition (1 day → 3 days → 7 days → graduated)**. **Practice Missed Questions** launches exactly those questions. **Adaptive Level Adjustment** reads the last 10 answers: ≥85% suggests the next band up, <50% suggests a gentler band — always gentle, dismissible, never shaming. |
| **👨‍👩‍👧 Parent Dashboard** | Local-only summary: questions completed, accuracy by English / Math, estimated play time (counted only while the page is visible), streak, missions, review queue, strengths & practice-next, weekly activity bar chart (last 7 days). Privacy badge — **"Stored on this device only · No data sent to any server"** — and a working **Reset Progress** button with confirm dialog. |

## Data & boundaries

- All progress lives in `localStorage` under the single key `eggmong.myworld.v1`. Reset removes it.
- Question banks are **reused read-only** from the validated repo banks at runtime:
  - `../abc-race/questions.json` (English, 4 bands × 22–26 questions)
  - `../math-race/questions.json` (Math, 4 bands × 42–56 questions)
- Buddy images: `../../img/char-*.jpg` (9 characters). Font: `../../fonts/jua-latin.woff`.
- No edits to `index.html`, existing `/talk/*` pages, Stripe links, or prices. Only files under `talk/my-world/`.

## Files

- `index.html` — shell, inline SVG sprite, 4 tabs, quiz takeover, reset dialog, print area
- `style.css` — warm cream / amber / navy design system, ≥48px touch targets, no fixed or sticky overlays in normal flow, print stylesheet
- `app.js` — state, seeded daily mission, quiz engine, review queue, adaptive suggestion, badges, certificate SVG, parent dashboard, play-time clock
- `questions` are fetched at runtime from the sibling race previews (see above)

## Verification

Playwright acceptance suite covers desktop (1280×900) and mobile (390×844): console/page/404/overflow = 0, full mission completion, star & badge updates, wrong-answer → review queue → practice flow, adaptive suggestion → band switch, certificate render + SVG download + print media, parent stats + reset, touch targets, no fixed/sticky overlays, no Hangul in UI.
