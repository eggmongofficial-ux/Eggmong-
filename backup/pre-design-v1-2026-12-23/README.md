# Backup — eggmong.net homepage before the Design System 1.0 promotion (2026-12-23)

Plain copies of the root files that made up the previous public homepage (commit
`7e3ca22`, the home-v2 homepage), taken before **EGGMONG Design System 1.0**
(from `/talk/home-v3-design/`) was promoted to `https://eggmong.net/`:

| File | Purpose |
|---|---|
| `index.html` | previous public homepage (142,502 chars) — **`noindex, nofollow` replaces the old `index, follow` robots meta** (plus `robots.txt` disallows `/backup/`) so search engines never index this copy |
| `home-v2.css` | previous top-of-page stylesheet (scoped to `.hv2`) |
| `home-v2-app.js` | previous top-of-page interaction script |
| `home-v2-bridge.js` | previous local music bridge (`window.EggmongWorldBridge`, localStorage only) |

These files are an archive only. Their relative asset paths (`img/`, `style.css`,
`ds1.css` …) are not copied here — the archive is not meant to be served as a
working page.

The live site now lives in the repo root:

- `/index.html` — Design System 1.0 top (`.ds1` wrapper, 6-world card hub) + the legacy
  `#parents` zone kept verbatim underneath
- `/ds1.css` — Design System 1.0 styles, every rule scoped to `.ds1`
- `/ds1-app.js` — Design System 1.0 interaction script
- `/style.css`, `/app.js`, `/world-hub.js` — unchanged legacy files that still power
  the `#parents` zone (books, math, audio, free club, book dialog, mini player)

To restore the home-v2 homepage: copy `index.html`, `home-v2.css`, `home-v2-app.js`
and `home-v2-bridge.js` back to the repo root, put `<link rel="stylesheet"
href="home-v2.css?v=1">` back in the head (instead of `ds1.css`), swap
`<script src="ds1-app.js?v=1">` back to the two home-v2 scripts, and remove the
`noindex, nofollow` line from the copy.
