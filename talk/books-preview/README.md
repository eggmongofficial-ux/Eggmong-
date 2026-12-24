# talk/books-preview/ — EGGMONG Book Shop private preview (noindex)

- 2026-12-23 · additive private preview, `noindex, nofollow` · public `eggmong.net` is untouched.
- 2026-12-24 update · the 3 missing covers were found and added (page 1 of the final PDFs from the owner's Gmail attachments): `img/math/cover-book07.jpg`, `img/math/cover-book08.jpg`, `img/ai/cover-ai01.jpg`. US prices for Math 07 / Math 08 / AI 56p are no longer marked `est.` — the shop team's US-region Etsy screen check (Dec 22, 2026, `etsy_price_diff_analysis.md`) lists them at $4.99 / $5.99 / $5.99. Starter 4-Book Bundle stays unlinked (Etsy 4645603592 matches 326 pages / 4 books / 20 songs, but the listing description does not name the books — owner confirmation pending). See `work/marketing-plan-2026-12-23/06_BOOK_SHOP_PRELAUNCH_AUDIT_2026-12-24.md`.
- Layout: DS1 pastel tone (`/ds1.css` tokens), generous white space, **no thick dark borders / no hard shadows**. Cards: PC 4 columns · tablet 3 · mobile 2 · ≤360px 1.
- Cards show only **ages · pages · price · buy button** (title max 2 lines). Tapping a card opens a detail dialog (description, what's inside, look-inside pictures, buy links / honest status note).
- Tabs: `All` · `English (13)` · `Math (8)` · `Future Education` · `Bundles` + `🎁 Free Samples`. URL hash views: `#english` (also `#books`) · `#math` · `#ai` · `#bundles` · `#free` (also `#sample`).
- Data source: `work/marketing-plan-2026-12-23/04_SALES_LINK_MAPPING_AND_PATCH_PROPOSAL.md` (2026-12-23) and the live homepage copy for the 13 English + 6 Math books that are already live.
  - Live on Etsy (price + Buy button): English Theme 01–08, Math 01–06, Math 07–08, My First Steps with AI, Ultimate Math Bundle (`4645577664`).
  - Badge only, no buy button: Theme 09 (Locked · Safety review), Theme 10–12 (Coming Soon), Extra 108p (In Review · KDP), Starter 4-Book Bundle (Coming Soon — Etsy 4645603592 awaiting owner confirmation).
- Honest notes in the footer: US list price in USD (tax/VAT at checkout on Etsy); Etsy blocked automated re-checks on Dec 23, 2026 so Shop Manager prices could not be re-verified (prices follow the Dec 22, 2026 shop check, including the US-region screen); the Math bundle is Books 01–06 only (468 pages), Books 07–08 sold separately.
- Files: `index.html` (cards + free samples are static HTML), `style.css`, `app.js` (filter/hash views + detail dialog; `BOOK_DATA` is the single data object).
- Not linked from the public site. Promotion to `/books/` needs owner approval.
