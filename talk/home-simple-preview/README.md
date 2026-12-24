# talk/home-simple-preview/ — Simple Home private preview (noindex)

- 2026-12-23 · additive private preview, `noindex, nofollow` · the public `eggmong.net` (`index.html`, `ds1.css`, `ds1-app.js`, `#parents`, `#music`, prices, Etsy/Amazon links, SEO) is untouched.
- What it shows: the live DS1 top of `eggmong.net` exactly as it is today (header · hero · 6-world hub with all game links · Coming Soon · MY WORLD), followed by **four concise cards** instead of the long legacy bottom (`#parents`, `#pass`, `#sample`, `#club`, `#books`, `#math`, `#audio`, `#shop`, `#roadmap`, `#friends`, `#about`), then a simple footer.
- The four cards: 🛍️ Book Shop → `../books-preview/` · 🎁 Free Printables → `../books-preview/#free` (+ the real 12-page sampler PDF) · ✨ World Pass → `../pass/` (Preview only, Billing OFF) · 👨‍👩‍👧 Parents → short parent-note dialog (+ link to `https://eggmong.net/#parents`).
- Header: the only change vs live is `Book Shop` → `../books-preview/` (desktop subnav + mobile menu). World panel "After Play" links point to `../books-preview/#english` / `#math`; the music panel's Audio Hub points to `/#audio` on the live site.
- Files: `index.html` (DS1 top copied verbatim from the live `index.html`, paths rewritten to `../../img/…`), `style.css` (only the new `.hs-*` cards, footer helper and dialog; DS1 tokens from `/ds1.css`), `preview.js` (parent-note dialog only). Interactions for the top come from the shared `/ds1-app.js`.
- Not linked from the public site. Promotion to `/` needs owner approval.
