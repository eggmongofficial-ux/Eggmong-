# talk/books-preview/ — EGGMONG Book Shop private preview (noindex)

- 2026-12-23 · additive private preview, `noindex, nofollow` · public `eggmong.net` is untouched.
- Layout: DS1 pastel tone (`/ds1.css` tokens), generous white space, **no thick dark borders / no hard shadows**. Cards: PC 4 columns · tablet 3 · mobile 2 · ≤360px 1.
- Cards show only **ages · pages · price · buy button** (title max 2 lines). Tapping a card opens a detail dialog (description, what's inside, look-inside pictures, buy links / honest status note).
- Tabs: `All` · `English (13)` · `Math (8)` · `Future Education` · `Bundles` + `🎁 Free Samples`. URL hash views: `#english` (also `#books`) · `#math` · `#ai` · `#bundles` · `#free` (also `#sample`).
- Data source: `work/marketing-plan-2026-12-23/04_SALES_LINK_MAPPING_AND_PATCH_PROPOSAL.md` (2026-12-23) and the live homepage copy for the 13 English + 6 Math books that are already live.
  - Live on Etsy (price + Buy button): English Theme 01–08, Math 01–06, Ultimate Math Bundle (`4645577664`).
  - Reported live on Etsy, US price **estimated** (`$x.xx est.`): Math 07 (`4645599736`, $4.99), Math 08 (`4645601322`, $5.99), My First Steps with AI (`4645585316`, $5.99). Covers not yet in the repo → pastel title placeholder + “Cover pending”.
  - Badge only, no buy button: Theme 09 (Locked · Safety review), Theme 10–12 (Coming Soon), Extra 108p (In Review · KDP), Starter 4-Book Bundle (Coming Soon).
- Honest notes in the footer: US list price in USD (tax/VAT at checkout on Etsy); estimated prices marked; Etsy blocked automated re-checks on Dec 23, 2026 so Shop Manager prices could not be re-verified (status follows the Dec 22, 2026 shop check); the Math bundle is Books 01–06 only (468 pages), Books 07–08 sold separately.
- Files: `index.html` (cards + free samples are static HTML), `style.css`, `app.js` (filter/hash views + detail dialog; `BOOK_DATA` is the single data object).
- Not linked from the public site. Promotion to `/books/` needs owner approval.
