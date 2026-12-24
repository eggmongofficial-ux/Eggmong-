# talk/pass-integration-preview/ — Sign-up + FREE / WORLD PASS integration preview (noindex)

- 2026-12-24 · additive private preview, `noindex, nofollow` · public home `/`, `/books/`, `/parents/`, live `/talk/*`, prices, shop links, `robots.txt` and `sitemap.xml` are untouched.
- Design System 1.0 pastel tone (bg `#F8FBFF`, ink `#34445C`, card `#FFFFFF`, radius 22px, soft shadows). No thick dark borders, no hard shadows.
- **Preview only** — no real sign-up, no email, no payment, no storage. `BILLING_LIVE = "false"` on prod and staging, no R2, $0 tier.

## What it shows

Three states of the same page:

| State | How it is decided (live) | FREE · 31 games | My World | WORLD PASS · 7 packages + 95 games | Safety locks · 3 |
|---|---|---|---|---|---|
| ① Guest | `GET /api/me` → `signedIn:false` | open | sign-in prompt | locked 🔒 | locked 🔒 |
| ② Free Member | `signedIn:true` · `entitled:false` | open | synced record | locked 🔒 | locked 🔒 |
| ③ WORLD PASS Active | `signedIn:true` · `entitled:true` | open | synced record | unlocked ✓ | **still locked 🔒** |

- **Real API client** (`app.js`): every call is `fetch(url, { credentials: 'include' })` against `https://api-staging.eggmong.net`, matching `work/world-pass/worker/src/index.ts`:
  - `GET /api/me` (detection probe + session/entitlement)
  - `POST /api/auth/magic-link { email }` (free parent sign-up / sign-in — the Worker route; the earlier note's `request-link` does not exist in the Worker)
  - `GET /api/my-world/profiles`, `GET /api/my-world/progress/:childId` (My World sync area)
  - `POST /api/subscribe { plan }`, `POST /api/portal`, `POST /api/logout`
- **Automatic preview fallback**: on load the page probes `GET /api/me`. Because `api-staging.eggmong.net` is not deployed yet (TLS/connection fails), it switches to the local simulator and shows the banner `Staging API 미연결 — UI 미리보기 모드 (실제 가입·결제 안 됨)`. When the staging Worker is deployed, reloading this page enters live mode with no code change.
- **Preview state simulator** (`① Guest` · `② Free Member` · `③ WORLD PASS Active`) is visible only in preview mode. Deep link for review/screenshots: `?state=guest|free|active`.
- **Magic-link modal**: email validation (inline error), send → "Check your inbox" step. In preview mode a "Simulate the email link → Free Member" button simulates tapping the emailed link. In live mode the Worker emails the one-time link (`GET /api/auth/verify` → 302 to `https://eggmong.net/talk/pass/?signed_in=1`, cookie `Domain=.eggmong.net`), then return here and press **Re-check connection**.
- **Safety locks — permanently locked**: `Emotion Detective`, `Talk & Sound — Emotions`, `Theme 09 — Feelings & Emotions` stay locked in every state (gate returns 403 before session/entitlement checks; never in `FREE_WORLDS` / `PASS_WORLDS`).
- **FREE links** go to the live public pages (26 games, unchanged) and the 2 English-ready new trial games. The 3 Korean-UI 1A trial games (Memory Card Flip · Solar System Orbit · Handwashing Steps Lab) show "English UI pending" and are not linked.
- **WORLD PASS links** (visible only when unlocked) open the private `/talk/world-preview/` hub for review; production target is `https://play.eggmong.net/<world>/` (gate not deployed yet).
- Classification source: `work/world-pass/PREMIUM_ASSETS_MANIFEST_2026-12-24.md`.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page shell, 3-state matrix, 26 + 5 FREE cards, 12 WORLD PASS cards, 3 safety-lock cards, API table, magic-link dialog |
| `style.css` | Design System 1.0 pastel styles (mobile-first, 44–48px touch targets) |
| `app.js` | Real API client + probe, preview simulator, state rendering, modal, actions |

Not linked from the public site. Promotion or real gating needs owner approval.
