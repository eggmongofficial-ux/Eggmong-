# EGGMONG WORLD · `talk/home-v2/` (private preview)

Clean integrated homepage preview at **https://eggmong.net/talk/home-v2/**.
`<meta name="robots" content="noindex, nofollow">` — private preview only. The live main site
(`/index.html`) and every other `/talk/*` page are **not** touched by this folder.

## Files (all self-contained, no CDN / no external JS)

| File | Purpose |
|---|---|
| `index.html` | 6 worlds + My World banner + "Coming Soon · Next 8 Games" + footer |
| `style.css` | Mobile-first layout, 48px+ touch targets, `:active` press feedback |
| `app.js` | Single-open world accordion, hash deep links, mobile menu, tap toast |
| `music-bridge.js` | `window.EggmongWorldBridge` — local audio prefs + reward stub |
| `assets/` | favicon, Jua font, 3 character images (local only) |

## Content rules in this build (r2, 2026-12-23)

- **World 5 = `Music & Rhythm World`** — no individual YouTube video cards. Only **one**
  external link exists in the whole page: `↗ External · YouTube Channel`
  (`https://www.youtube.com/@Eggmongmusic`, new tab, `rel="noopener noreferrer"`) inside the
  "More listening" secondary area. `Audio Hub` links to `/#audio` and is labelled
  "audio only, not a game". No YouTube videos were deleted.
- **8 music games** (Hana's plan) appear as non-clickable `Coming Soon` slots — no fake Play
  buttons: Rhythm Challenge, Magic Piano, Drum Party, Sound Detective, Melody Memory,
  Music Math, My First Composer, AI Music Studio.
- **`Rocco AI Demo` (`/talk/rocco-ai/`) is removed** from the kids' menu (Talk & Sound keeps
  Talk & Sound + Rocco Talk).
- **Next 8 Games (13–20)** appear as non-clickable chips: Shape & Color Match, Phonics Pop,
  Shape Factory, My Happy House, Eggmong Says, Weather World, Community World → `Coming Soon`;
  **Emotion Detective → `🔒 Locked · Expert Review`** (no `href`).
- **Locked, no `href`**: AI Homework V2, Life Coach, Emotion Detective.
  `noindex` is **not** access control — the existing files on disk (`/talk/ai-homework/`,
  `/talk/life-coach/`, `/talk/future-wave1b/*`) still open if someone types the URL directly.
  A real auth gate / removal is required before public launch.
- **Language badges** are based on the actual `<html lang>` and visible copy of each page:

  | Badge | Pages |
  |---|---|
  | `EN` | all other linked games/pages (`<html lang="en">`, 0 Hangul visible) |
  | `EN + KR hints` | Art Studio (`lang="en"`, English UI with Korean sub-labels) |
  | `KR preview · EN pending` | Wave 1A Magic Drawing & Magic Camera (`<html lang="ko">`) |

- `AR World` → `/talk/ar-world/`. Every playable card is a whole-card `<a>` with
  `:active`/`.is-pressing` feedback, `touch-action: manipulation`, and ≥48px targets.
- Navigation helpers inside this page: floating **`↑ Top`** button, footer **`↑ Back to Top`**,
  and the brand logo links to `#top`.

## `window.EggmongWorldBridge` (integration contract for music games)

Loaded from `music-bridge.js` (before `app.js`). Zero dependencies, zero network, no PII.
State is kept in memory and — when available — `localStorage` key **`eggmong.homev2.prefs`**.
If storage is blocked (private mode) it falls back to memory for the session.

```js
// Audio preferences (shared by all future music games)
EggmongWorldBridge.audio.getPrefs()            // { sound: true, volume: 0.7, visualBeat: false }
EggmongWorldBridge.audio.setSoundEnabled(true) // -> prefs
EggmongWorldBridge.audio.setVolume(0.5)        // 0..1 (clamped, rounded to 2 decimals) -> prefs
EggmongWorldBridge.audio.setVisualBeatFallback(true) // visual beat pulse when sound is muted
const off = EggmongWorldBridge.audio.subscribe(prefs => { /* update UI */ })

// Local reward stub (stars / badges per gameId — no accounts, no upload)
EggmongWorldBridge.rewards.addStar('rhythm-challenge')        // -> { gameId, stars: 1 }
EggmongWorldBridge.rewards.addStar('rhythm-challenge', 2)     // -> { gameId, stars: 3 }
EggmongWorldBridge.rewards.addBadge('rhythm-challenge', 'beat-1') // -> { gameId, badges: [...] }
EggmongWorldBridge.rewards.get('rhythm-challenge')            // -> { stars, badges }
EggmongWorldBridge.rewards.summary()                          // -> { totalStars, totalBadges, games }
EggmongWorldBridge.rewards.reset()                            // clears stars + badges only
```

- `gameId` / `badgeId` must match `/^[a-z0-9][a-z0-9_-]{0,39}$/i` and are **game identifiers
  only** — never a child's name or any personal data.
- The bridge never calls `fetch` / `XMLHttpRequest` / `WebSocket` / `sendBeacon` and has no
  microphone, camera, or external URL access.
- Suggested `gameId`s: `rhythm-challenge`, `magic-piano`, `drum-party`, `sound-detective`,
  `melody-memory`, `music-math`, `my-first-composer`, `ai-music-studio`.

## Local preview

```bash
python3 -m http.server 8800 --directory <repo-root>
# http://127.0.0.1:8800/talk/home-v2/
```

## Deep links

`/talk/home-v2/#english-world`, `#math-world`, `#art-world`, `#talk-world`, `#music-world`,
`#future-world` open that world's accordion on load.
