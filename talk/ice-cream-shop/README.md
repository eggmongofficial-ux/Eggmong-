# EGGMONG · Ice Cream Shop — JSON-driven order-building preview

`https://eggmong.net/talk/ice-cream-shop/` · private preview (`noindex, nofollow`, `Free Interactive Preview` badge)

A customer-order ice cream shop mini-game for EGGMONG WORLD. The whole game lives in **`orders.json`**: the page (`index.html`), styles (`style.css`) and engine (`engine.js`) stay the same — edit the JSON to add or change orders.

- 100% English UI, warm parent-friendly `Grown-up Tip` tone (no threatening phrases).
- 9 EGGMONG buddies, 4 age bands, 3 or 5 customers per round, **120 orders** (30 per band).
- No timers, no game over, no harsh buzzer, no ads, no sign-up, no backend, no storage.
- No external images or APIs: custom inline SVG (scoops, cone, cup, toppings) + the existing local buddy images (`../../img/char-*.jpg`) + the local `JuaWeb` font (`../../fonts/jua-latin.woff`).
- Sounds are generated live with the Web Audio API; customer orders and hints are read aloud by the browser (`window.speechSynthesis`).

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, 9 buddy picker, 4 age-band cards, 3 / 5 customer picker, shop scene + order bubble, ice cream builder, `Ice Cream Chef!` finish modal |
| `style.css` | Warm EGGMONG palette, mobile-first 540px layout, sticky order recap bar, animations |
| `orders.json` | **Order pack** — flavors, containers, toppings, 4 age bands, 120 orders (edit this) |
| `engine.js` | Loads `orders.json`, runs the 3-step game, live scoop stacking, gentle exact hints, TTS + Web Audio chimes, optional "Say it!" mic |

## How to play

### Step 1 · Pick Buddy & Age Band

- **Choose a buddy** — 9 EGGMONG friends (`?buddy=` deep link). Your buddy stands beside the builder as your shop helper; each customer is another EGGMONG friend.
- **Choose your level (age band)** — 4 age bands (see the table below).
- **How many customers?** — **3 Customers** (default) or **5 Customers** (`?len=3|5`).
- Tap **`Open Shop!`** — the start button sublabel updates live (e.g. `Raramong · KIDS 4–6 · 3 customers`).

### Step 2 · Play the Ice Cream Shop!

- A smiling EGGMONG customer arrives with a **spoken + visual order bubble**: the order line, an order picture ticket (container, numbered scoops in order, topping) and a **`🔊 Hear Order`** button.
- Scroll down and a compact sticky order recap bar (order line + ticket) stays at the top of the screen so the child can always see the order while building.
- Build with big taps:
  1. **Container** — `Cone` / `Cup`
  2. **Scoops** — Strawberry Pink, Vanilla Cream, Chocolate Brown, Blueberry Blue, Lemon Yellow, Mint Green, Rainbow Swirl. Each tap **stacks a scoop live** onto the cone/cup (up to 3 scoops, bottom → top).
  3. **Topping** — Cherry, Sprinkles, Star, None
- **`Clear`** empties the ice cream. **`Serve!`** checks the order. **`🎤 Say it!`** is optional speaking practice.
- **Correct order** → the customer cheers (*"Yummy! Thank you so much!"*), confetti pops, a chime plays, and a happy-customer badge is earned.
- **Wrong item** → no timer pressure, no game over, no harsh buzzer. A gentle hint appears (and is read aloud) telling the child **exactly** which container / scoop / topping to check, and the matching button glows gold. After 3 tries the hint adds a step-by-step "Let's build it together" path. Nothing is ever marked wrong permanently.
- Sound toggle (`#muteBtn`) and **Change Level** live under the builder.

### Step 3 · `Ice Cream Chef!` Celebration Modal

- Confetti, waving helper buddy, one badge per happy customer, and **`3 / 3 happy customers!`** (or 5 / 5).
- **Play Again** (next fresh orders), **Try Next Level** (next band, wrapping EXPLORER 8–12 → BABY 2–4), **Free Worksheets** (`https://eggmong.net/#sample`), and one age-matched workbook card (`https://eggmong.net/#books`, honest status):
  - `BABY 2–4` → EGGMONG Theme 4 — Colors & Shapes — **Live on Etsy**
  - `KIDS 4–6` → EGGMONG Theme 4 — Colors & Shapes — **Live on Etsy**
  - `JUNIOR 6–8` → EGGMONG Theme 10 — Food & Daily Life — **Coming soon on Etsy**
  - `EXPLORER 8–12` → EGGMONG Theme 10 — Food & Daily Life — **Coming soon on Etsy**

## Age bands & order rules

| Band | id | Scoops | Container | Topping | Stack order | Example order |
| --- | --- | --- | --- | --- | --- | --- |
| `BABY 2–4` | `baby_2_4` | 1 | not ordered (any) | not ordered (any) | — | *"One pink scoop, please!"* |
| `KIDS 4–6` | `kids_4_6` | 2 | cone or cup | cherry / sprinkles / star | any order | *"Pink and vanilla in a cone with a cherry, please!"* |
| `JUNIOR 6–8` | `junior_6_8` | 2–3 | not ordered (any) | cherry / sprinkles / star / none | **exact order** (first … then … last) | *"First pink, then vanilla, with a cherry, please!"* |
| `EXPLORER 8–12` | `explorer_8_12` | 3 | cone or cup | cherry / sprinkles / star / none | **exact order** + polite, longer listening | *"Good afternoon! Could I please have three scoops: first vanilla, then lemon, and last chocolate, in a cone, with a cherry on top? Thank you!"* |

**30 orders per band, 120 orders total.** Order ids are globally unique (`baby-01` … `explorer-30`), and every spoken line is unique. Each round takes the next orders from the pool, so repeat plays rotate through all 30.

In the JSON, `container: null` and `topping: null` mean *not part of that band's order* (the child may pick anything or nothing). `topping: "none"` means the customer explicitly asks for *no topping* — the child must tap **None** (or leave the topping empty).

### Order shape

```json
{
  "id": "junior-01",
  "say": "First pink, then vanilla, with a cherry, please!",
  "container": null,
  "scoops": ["pink", "vanilla"],
  "topping": "cherry",
  "orderMatters": true
}
```

| Field | What it is |
| --- | --- |
| `id` | unique id in the pack |
| `say` | plain-ASCII English sentence read aloud by TTS and shown in the order bubble (no digits, no emoji, ends with `.` `!` or `?`) |
| `container` | `"cone"`, `"cup"` or `null` (any container accepted) |
| `scoops` | flavor ids, **bottom → top** (first mentioned scoop is the bottom scoop) |
| `topping` | `"cherry"`, `"sprinkles"`, `"star"`, `"none"` or `null` (not ordered) |
| `orderMatters` | `true` → the stack must match the exact order of `scoops`; `false` → the same set of scoops in any order is accepted |

Flavor ids: `pink` (Strawberry Pink), `vanilla` (Vanilla Cream), `chocolate` (Chocolate Brown), `blueberry` (Blueberry Blue), `lemon` (Lemon Yellow), `mint` (Mint Green), `rainbow` (Rainbow Swirl). Spoken orders use the short word (`pink`, `vanilla`, …); the buttons and tickets show the full name.

### Adding or changing orders

1. Edit `orders.json` (keep each band's rules: scoop count, container/topping, `orderMatters`).
2. Run the Python validator in the build workspace (structure, band rules, text ↔ data accuracy, unique ids, and a strict word whitelist for zero typos).
3. Reload the page — no other file changes needed.

## Deep links

- `?buddy=raramong` — pre-select one of the 9 buddies (`eggmong`, `bemong`, `qumong`, `raramong`, `shumong`, `jjamong`, `byeolsarang`, `tamong`, `rocco`).
- `?level=junior_6_8` — pre-select an age band (`baby_2_4`, `kids_4_6`, `junior_6_8`, `explorer_8_12`).
- `?len=5` — pre-select the customer count (`3` or `5`; default `3`).

## Audio & the optional "Say it!" mic

- **Sound effects** — chime on a correct order, gentle boop on a wrong tap, soft plop on each scoop, tick on taps, fanfare at the finish modal — all generated live with the Web Audio API (guarded; silent where `AudioContext` is unavailable or sound is muted).
- **Read-aloud** — the customer's order and gentle hints use `window.speechSynthesis` (guarded, `en-US`, slightly slowed). The `🔊 Hear Order` button replays the current order. If sound is muted, a friendly note asks the child to tap **Sound On**.
- **`🎤 Say it!`** — optional speaking practice using the clean `window.SpeechRecognition || window.webkitSpeechRecognition` pattern. It listens for the top scoop's flavor name and matches **multi-word phrases first** (`pink ice cream`, `vanilla cone`, `chocolate scoop`, `blueberry ice cream`, `strawberry pink`, …), then single flavor words (`blueberry`, `lemon`, `mint`, `rainbow`, `pink`, `vanilla`, `chocolate`, `strawberry`), then topping words (`cherry`, `sprinkles`, `star`). When heard, it plays a joyful chime + confetti, and shows an encouraging bubble response (`Yay! You said “pink ice cream”! ⭐`). If the browser has no Speech Recognition, or the mic is blocked / quiet / offline, it shows a clear gentle fallback note with the phrase to say out loud and gameplay continues normally. **It never records, stores or sends any audio or transcript anywhere**, and serving an order never depends on it.

## QA API

`window.ICECREAMShopEngine` exposes read-only helpers for QA tools and future worlds:

- `getState()` — `{ phase, buddy, levelId, index, happy, total, muted, locked, attempts, built, micActive }`
- `getLevels()` — `[{ id, label, blurb, count }]`
- `getCurrentOrder()` — current order copy `{ id, say, container, scoops, topping, orderMatters }`
- `getWorkbook(levelId)` — `{ title, sub, href, status }`
- `hasSpeechRecognition()` — whether the browser exposes Speech Recognition
- `matchSayIt(transcript)` — `{ type: 'flavor'|'topping', id, phrase }` or `null` (multi-word first)
- `getSayTarget()` — `{ id, name, phrase }` for the current "Say it!" target
- `checkOrder(order, built)` — `{ ok: true }` or `{ ok: false, focus, hint }` (pure gentle-hint checker)
