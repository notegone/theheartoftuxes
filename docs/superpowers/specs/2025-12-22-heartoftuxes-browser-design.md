# HeartOfTuxes Comment Browser — Design

Date: 2025-12-22 · Status: approved (approach A, chosen by Dave)

## Intent

A webapp to sift, search, explore, sort, and filter ~14.7k Reddit comments by
u/TheHeartOfTuxes (`heartoftuxes.csv`) to find insightful content. Design must
be aesthetic, typography-forward, calm reading experience (design-taste-frontend
skill governs the visual pass).

## Data facts (verified)

- 14,736 rows; columns: `post` (body text), `author`, `subreddit`, `score`,
  `downs`, `ups`, `name` (Reddit fullname id, `t1_*` ⇒ these are comments),
  `archived` (`TRUE` / `FALSE` / empty).
- Top subreddits: Buddhism (4.9k), Meditation (4.9k), malefashionadvice (3.2k),
  Taoism (696), plus long tail (Survival, cowboys, zen, ...).
- No dates, no titles. Body text: 0–12k chars, median ~540.
- Score range −35…869.

## Goals

- Instant full-text search with fuzzy matching and result highlighting.
- Facet filtering by subreddit; score filters; archived toggle.
- Sort by score (desc/asc), relevance (when searching), text length.
- Virtualized feed for performance; expandable cards; link each comment back
  to Reddit (`https://www.reddit.com/comments/<id>`).
- Dark/light themes; responsive; fully static, deployable anywhere.

## Non-goals / anti-goals

- No backend, no server-side anything, no accounts.
- No date features (data has none) — don't fake them.
- No login/RSS/API scraping; data is the CSV as-is.

## Approach

**A (chosen) — Static SPA.** Python preprocess turns CSV into a single
`posts.json`; Vite + React + TypeScript + Tailwind; MiniSearch for the
client-side full-text index (14.7k docs ≈ a few MB gzipped, indexes in <1s in
browser); virtualized list. Rejected: B (Next.js + server search — needless
server at this size), C (DuckDB-WASM — SQL UX overkill).

## Parts

1. `tools/ preprocess.py` — CSV → `public/data/posts.json`
   (`id`, `url`, `subreddit`, `text`, `score`, `ups`, `downs`, `archived`).
   Idempotent; validated (row count, no null text, id uniqueness).
2. SPA pages/states: search-first landing with stats; results feed; filters
   rail; theme toggle persisted in localStorage.
3. Build: `npm run build` emits static bundle; no env needed.

## Left to the builder

- Chunking not needed (single JSON fine); exact Tailwind/theme details per
  design-taste-frontend; virtualization implementation (react-window or
  minimal custom); search debounce/index worker if needed.