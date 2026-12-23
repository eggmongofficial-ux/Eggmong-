# Backup — eggmong.net homepage before the home-v2 promotion (2026-12-23)

Plain copies of the root files that made up the previous public homepage, taken
before `home-v2` was promoted to `https://eggmong.net/`:

| File | Purpose |
|---|---|
| `index.html` | previous public homepage (147,158 bytes) — **`noindex, nofollow` added** (plus `robots.txt` disallow `/backup/`) so search engines never index this copy |
| `app.js` | previous site script (books grid, free club form, audio player, language switcher) |
| `style.css` | previous site stylesheet |
| `world-hub.js` | previous buddy picker for the old `#worlds` hub |

These files are an archive only. Their relative asset paths (`img/`, `audio/`,
`files/`, `downloads.js` …) are not copied here — the archive is not meant to be
served as a working page.

The live site now lives in the repo root (`/index.html`, `/home-v2.css`,
`/home-v2-app.js`, `/home-v2-bridge.js`) on top of the unchanged `style.css`,
`app.js`, `world-hub.js`. To restore the old homepage, copy the four files back
to the repo root and remove the `<meta name="robots" content="noindex, nofollow">` line.
