# EGGMONG · My World (`/talk/my-world/`)

Private preview (`noindex, nofollow`) of **EGGMONG Today's Mission v2** — 30 days × 4 age bands × 11 slots = **1,320 slots** (5 English + 5 Math + 1 Creative per band-day), with My World's 4 core tabs. 100% static, 100% English, mobile-first, **localStorage only** (no accounts, no server data collection, no billing, no external APIs).

## Today's Mission v2 (1,320 slots)

- **Age band** (`BABY 2–4` / `KIDS 4–6` default / `JUNIOR 6–8` / `EXPLORER 8–12`): the browser loads **only that band's JSON file** from `data/todays_mission_v2_<band>.json` (330 slots each).
- **Day 1–30**: defaults to the automatic date-derived day (`((day of year − 1) mod 30) + 1`), and can be switched freely (selector ◀ ▶) for testing.
- **100% free path — zero locks**: every slot runs on `slot.freeTrack.refId`. `tier == "world_pass"` is a **suggestion label only** — shown as a subtle `PASS Preview` chip/note, with no lock, paywall, login or scary wording. Free users can complete all 11 slots of every day (120/120 band-days).
- **Zero age mixing**: every English/Math question is drawn from the selected band's own pool (the repo banks `../abc-race/questions.json` and `../math-race/questions.json`), never another band.
- **Day header**: theme (12-theme rotation), book (8-book rotation), game name, ≈14 min, review slots marked in the quiz kicker.

### How v2 refs are resolved in this preview

The v2 JSON (`todays_mission_v2_*`) references the full 768-mission English master and the 800-question Math bank by id (`tNN-<band>-NN`, `mNN-<band>-NN`). Those source packs are not part of this repository, so the preview resolves every slot against the same-band banks that are live here:

| Slot kind | v2 freeTrack refs | Exact match in repo bank | Graceful fallback |
|---|---|---:|---|
| English (5/day, 600 slots) | 492 unique `tNN-<band>-NN` | 0 / 600 | deterministic same-band map into `abc-race` bank (hash of `freeTrack.refId`, collision-free within a day) |
| Math (5/day, 600 slots) | 600 unique primary / 296 freeTrack | 347 / 600 exact same-band prompt match | deterministic same-band map into `math-race` bank |
| Creative (1/day, 120 slots) | 54 unique art refs | 49 / 54 unique refs exist (31 coloring + 10 trace in `../art-studio/pages.js`, 8 Magic Background themes in `../art-studio/app.js` → 109 / 120 slots) | 5 Fun Activity prompts (`play-*`, 11 slots) run as an in-page drawing task |

No slot ever breaks: every slot resolves to a real, answerable same-band question or a clean creative prompt. Whatever the exact-match ratio, all 1,320 slots are answerable free.

## The 4 core features

| Tab | What it does |
|---|---|
| **🌟 Today's Mission** | Day selector (1–30) + age-band switcher, 5 English + 5 Math + 1 Creative Activity per band-day, buddy picker (9 EGGMONG characters), optional nickname (no real name), stars (+1 per correct, +2 per section, +3 creative, +5 full-day bonus), completion banner, daily streak. |
| **🏆 My Rewards** | Free stars, **9 EGGMONG buddy badges** (friendlier "✨ Next goal" state for badges not earned yet), and a **printable & downloadable SVG Completion Certificate** built from the chosen buddy + optional nickname (never asks for a real name). The downloaded SVG embeds the buddy photo and the Jua webfont. |
| **🧠 Smart Learning** | Wrong answers enter a **Review Queue with spaced repetition (1 day → 3 days → 7 days → graduated)**. **Practice Missed Questions** launches exactly those questions. **Just-Right Level** reads the last 10 answers: ≥85% suggests the next band up, <50% suggests a gentler band — always gentle, dismissible, never shaming. |
| **👨‍👩‍👧 Parent Dashboard** | Local-only summary: questions completed, accuracy by English / Math, estimated play time (counted only while the page is visible), streak, missions, review queue, strengths & practice-next, weekly activity bar chart (last 7 days). Privacy badge — **"Stored on this device only · No data sent to any server"** — and a working **Reset Progress** button with confirm dialog. |

## Data & boundaries

- All progress lives in `localStorage` under the single key `eggmong.myworld.v2` (v1 preview data resets cleanly into the fresh v2 key). Reset removes it.
- Band JSON files live in `data/todays_mission_v2_{baby_2_4,kids_4_6,junior_6_8,explorer_8_12}.json` (copied from the `eggmong.official@gmail.com` thread `1a2a030a8790cb82` attachments; one band file is fetched at a time).
- Question banks are **reused read-only** from the sibling validated banks at runtime:
  - `../abc-race/questions.json` (English, 4 bands × 22–26 questions)
  - `../math-race/questions.json` (Math, 4 bands × 42–56 questions)
- Buddy images: `../../img/char-*.jpg` (9 characters). Font: `../../fonts/jua-latin.woff`.
- No edits to `index.html`, existing `/talk/*` pages, Stripe links, or prices. Only files under `talk/my-world/`.

## Files

- `index.html` — shell, inline SVG sprite, 4 tabs, quiz takeover, reset dialog, print area
- `style.css` — warm cream / amber / navy design system, ≥48px touch targets, no fixed or sticky overlays in normal flow, print stylesheet
- `app.js` — state, v2 band-file loader, day resolver (freeTrack), quiz engine, review queue, adaptive suggestion, badges, certificate SVG, parent dashboard, play-time clock
- `data/` — the 4 per-band v2 mission files

## Verification

Playwright acceptance suite covers desktop (1280×900), tablet (768×1024) and mobile (390×844): console/page/404/overflow = 0, age-band switching against an independent Python resolution of the v2 JSON (zero age mixing), day switching (Day 01 / 15 / 30), full 11-slot free-path completion, PASS Preview chip visibility, star & badge updates, wrong-answer → review queue → practice flow, Just-Right Level + Try JUNIOR, certificate render + SVG download + print, parent stats + weekly chart + Reset Progress with confirm, touch targets, no fixed/sticky overlays, no Hangul in UI.
