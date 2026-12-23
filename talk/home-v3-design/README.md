# EGGMONG WORLD · Design System 1.0 preview — `talk/home-v3-design/`

Private comparison preview at **https://eggmong.net/talk/home-v3-design/**
(`<meta name="robots" content="noindex, nofollow">`).

Additive folder only — the live homepage (`/index.html`, `home-v2.css`, `home-v2-app.js`),
other `/talk/*` pages and all pricing / Etsy / Amazon / KDP links are **not touched**.

## Files (self-contained — no CDN, no external fonts or APIs)

| File | Purpose |
|---|---|
| `index.html` | Hero, 6-world card hub + shared panel, Next 8 Games, My World banner, footer |
| `style.css` | Design System 1.0 tokens (brand colors, world backgrounds, soft shadows, 22px cards) |
| `app.js` | Single-open world panel, hash deep links, mobile menu, tap toast, back-to-top |
| `assets/` | Local copies of favicon, Jua Latin woff, and the 3 official character images |

## Design System 1.0 in this build

- **Brand colors**: Yellow `#FFD54F`, Happy Blue `#64B5F6`, Lovely Pink `#FF91B5`,
  Fresh Mint `#75DCC1`, Dream Purple `#B6A0F5`, Peach Orange `#FFB477`
- **UI**: page background `#F8FBFF`, body text `#34445C`, cards `#FFFFFF`, main button `#FFD54F`
- **World backgrounds**: English `#DDF0FF` · Math `#FFF2C5` · Art `#FFE1ED` ·
  Talk & Sound `#D9F6EB` · Music & Rhythm `#EEE5FF` · Future Lab `#FFE8D6`
- **No thick dark borders, no hard dark shadows** anywhere: cards use `border-radius: 22px`,
  a `1px solid rgba(52,68,92,.06)` hairline and soft tinted shadows (`0 10px 28px rgba(52,68,92,.08)`).
- **Hero**: light sky gradient (`#EAF5FF → #F8FBFF`), soft cloud shapes, the three official
  3D characters inside soft circular glows (no tilted bordered boxes).
  Buttons: `▶ Start Playing` (yellow), `★ My World` (white + blue), `Join World Pass`
  (soft sky/white pill) with `Monthly $4.99 · Annual $39.99 · Billing OFF`.
- **6-world hub**: 3-column card grid on desktop (≥900px), 2 columns on tablet,
  1 column on phones. Tapping a card opens that world's game panel below the grid
  (single open). On mobile every card is a large (≥48px) touch target.
- **Icons**: clean inline SVG symbols inside circular color badges (no emoji icons).
- **WORLD PASS**: honest wording only —
  `Monthly $4.99 / Annual $39.99 Planned · Billing OFF — no payment is taken`.
  No `$9.99` discount wording, no checkout, no payment is taken.
- **Not linked (kept locked, no `href`)**: AI Homework, Life Coach, Emotion Detective.
  Sensitive prototypes (`/talk/ai-homework/`, `/talk/life-coach/`, `/talk/rocco-ai/`) have
  zero public links.
- **All verified game links** from `home-v2` r2 are carried over: 9 English World games,
  2 Math World, 2 Art Studio, 2 Talk & Sound, 8 Music & Rhythm `Coming Soon` slots + Audio Hub
  + one YouTube channel button, Future Lab's 5 open + 2 locked previews, Next 8 Games (13–20),
  and the My World banner.

## Deep links

`#english-world`, `#math-world`, `#art-world`, `#talk-world`, `#music-world`,
`#future-world` open that world's panel on load.

## Local preview

```bash
python3 -m http.server 8800 --directory <repo-root>
# http://127.0.0.1:8800/talk/home-v3-design/
```
