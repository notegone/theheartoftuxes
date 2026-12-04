# TheHeartOfTuxes Comment Browser

A fully static webapp for browsing, searching, filtering, and sorting the
14,252 Reddit comments by u/TheHeartOfTuxes (from `heartoftuxes.csv`).

## Password protection

The archive ships **encrypted** (PBKDF2-SHA256, 310k iterations, AES-256-GCM).
Visitors enter a password; the key is derived in their browser and the data
decrypted client-side. The plaintext dataset is never deployed, so direct
fetches of the data file return only ciphertext.

The password is **not** stored in the repo. To (re)build the encrypted bundle:

```bash
python3 tools/preprocess.py                          # CSV -> data/posts.json (plaintext, gitignored)
HOTUXES_PASSWORD=*** node tools/encrypt-data.mjs   # -> app/public/data/posts.enc.json (committed)
```

Note: this keeps casual scraping and public browsing out, but it is not a
secret from a determined attacker who obtains the password — the crypto only
hides the data, it does not authenticate users.

- **Instant full-text search** with fuzzy matching and result highlighting
  (MiniSearch, indexed in the browser)
- **Facets** by subreddit with live counts, min-score filter, archived toggle
- **Sort** by score (both directions), relevance, or text length
- **Virtualized feed** (react-window) so 14k comments scroll smoothly
- Links back to the original comment on Reddit
- Light/dark themes (system default, manual toggle, persisted)

## Run it

```bash
cd app
npm install
npm run dev        # http://localhost:5173
```

## Test & build

```bash
python3 -m pytest tools/ -q   # preprocess tests (9)
cd app && npx vitest run      # lib logic tests (22)
cd app && npm run build       # static bundle in app/dist/
```

## Deploy

`app/dist/` is a plain static bundle. Serve it from any static host
(nginx, GitHub Pages, S3, ...). The data file `data/posts.json` ships inside
the bundle; no server or environment configuration is needed.

## Regenerate the data

See "Password protection" above: `tools/preprocess.py` rebuilds the plaintext
file (gitignored), then `tools/encrypt-data.mjs` produces the deploy bundle.

Notes on the data: the CSV has no dates or titles, and 5,556 rows lack Reddit
ids (they receive stable synthetic `anon-<hash>` ids). Duplicate rows (by id
or by content) are removed, yielding 14,252 unique comments from the 14,736
raw rows.

## Stack

Python (preprocess) · Vite · React 18 · TypeScript (strict) · Tailwind CSS v4
· MiniSearch · react-window · Vitest