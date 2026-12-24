# talk/world-pass-lock-preview/ — EGGMONG WORLD PASS · Lock UI preview (noindex)

- 2026-12-23 · additive private preview, `noindex, nofollow` · public `eggmong.net`, real billing, R2 and external channels are untouched.
- **Demo Preview Only — Not Live Auth, Billing OFF.** The page has no real auth, no session, no payment, no data and no storage. Nothing leaves the browser.
- Bright Design System 1.0 pastel tone (`/ds1.css` tokens), **no thick dark borders / no hard shadows** (1px hairlines + soft blur only).
- Top **demo state switch**:
  - **① Not subscribed — Logged out / Free** (default): 3 free cards (`Ocean World`, `City & Vehicles`, `ABC Race`) show **FREE · open lock · Play →**; 4 premium cards (`Princess Room`, `Dinosaur World`, `Space Race`, `Ice Cream Shop`) show **WORLD PASS · closed lock · pastel overlay · Unlock with World Pass →** (opens the review dialog: plans, review/test pricing note, "Billing is OFF"); 1 safety card (`Emotion Detective`) shows **SAFETY REVIEW · closed lock · locked for everyone**.
  - **② Subscribed — Simulated active**: the 4 premium cards animate to an **open lock + Play →** (mint state, overlay fades); the safety card **stays closed and is highlighted** ("Stays locked — a World Pass never unlocks a safety-review world").
- Deep link for review/screenshots: add `?state=active` to the URL (`app.js` keeps it in the query string via `history.replaceState`).
- The 3 safety locks (`Emotion Detective` · `Talk & Sound — Emotions` · `Theme 09 — Feelings & Emotions`) are excluded from entitlement; the page only shows `Emotion Detective` as the representative card and names the other two in the safety dialog and the note under "How the real lock will work".
- Free card `Play →` links only to the real live free worlds: `../ocean/`, `../vehicles/`, `../abc-race/`. Premium cards do **not** link to any premium page — in the simulated state `Play →` shows a toast ("Simulated… demo only") because real auth is not wired here.
- Files: `index.html` (static cards + dialogs), `style.css`, `app.js` (state switch, dialog/toast wiring).
- Pricing shown is **review/test pricing** (`$4.99 / month`, `$39.99 / year`) — the final live price needs owner confirmation. No discount badge is shown.
- Not linked from the public site. Promotion / real server-side gating needs owner approval — see `work/world-pass/LOCK_UI_TECH_REVIEW_2026-12-23.md`.
- 2026-12-24 mobile fix: the card meta row (`.wc-meta`) now wraps, so the long `SAFETY REVIEW` + `English World` pair drops to a second line at 390px instead of clipping (CSS only, no dark borders / hard shadows added).
