# HeartOfTuxes Comment Browser Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fully static SPA to search, filter, sort, and browse 14,736 Reddit comments by u/TheHeartOfTuxes, with an aesthetic typography-first reading design.

**Architecture:** Python preprocess turns `heartoftuxes.csv` into one `app/public/data/posts.json`. A Vite + React + TypeScript + Tailwind SPA loads it once, builds a MiniSearch full-text index in-browser, and renders a virtualized, faceted feed. No backend.

**Tech Stack:** Python 3 (stdlib csv only), Node 24, Vite, React 18, TypeScript (strict), Tailwind CSS, MiniSearch, Vitest (lib logic), react-window (virtualization).

**Spec:** `docs/superpowers/specs/2025-12-22-heartoftuxes-browser-design.md`

## Global Constraints

- Static site only: no server, no env vars, no network calls except the user clicking an external Reddit link.
- Data is the CSV as-is; no fabricated fields (no dates/titles).
- TypeScript strict mode; no `any` in lib code.
- All UI logic that is pure (filtering, sorting, highlighting) lives in `app/src/lib/` and is unit-tested.
- Comment URL format: `https://www.reddit.com/comments/<id>` where `id` is `name` with any prefix stripped (e.g. `t1_c7ao8nq` → keep full id after prefix removal is NOT done; use full id `t1_c7ao8nq`? — resolved below in Task 1).
- Design pass uses the `design-taste-frontend` skill (Task 6); earlier tasks may use placeholder styling.

## Review Focus

- Empty-text rows (some exist, `post` can be `""`): must render gracefully, not crash search.
- Negative scores (min −35): sort and score-filter comparisons must treat them normally.
- Subreddit name casing/whitespace variations: facets group by exact string; display as-is.
- `archived` has three states (`TRUE`/`FALSE`/empty): empty must not be silently dropped or treated as TRUE.
- Very long texts (12k chars): card expansion must not hang the virtualized list.

---

### Task 1: Preprocess CSV → JSON

**Files:**
- Create: `tools/preprocess.py`
- Create: `tools/test_preprocess.py`
- Create: `app/public/data/posts.json` (generated)

**Interfaces:**
- Produces: `parse_row(row: dict) -> Post | None` and `preprocess(csv_path: str) -> list[Post]` in `tools/preprocess.py`; `Post` is a TypedDict `{id: str, url: str, subreddit: str, text: str, score: int, ups: int, downs: int, archived: str}`. CLI: `python3 tools/preprocess.py` writes `app/public/data/posts.json` (pretty-ish, one JSON object per line not needed — single array file).
- URL rule (decided): `url = "https://www.reddit.com/comments/" + name` using the raw `name` value (`t1_…`) — Reddit resolves both forms.

- [ ] **Step 1: Write failing tests** in `tools/test_preprocess.py` (stdlib unittest):
  - `parse_row` maps columns, coerces `score`/`ups`/`downs` to int (missing → 0), keeps `archived` raw string (`"TRUE"`, `"FALSE"`, `""` all preserved).
  - `parse_row` handles empty `text` (returns a Post with `text=""`, not None).
  - `preprocess` on a 3-row fake CSV file returns 3 Posts; ids unique.
- [ ] **Step 2: Run** `python3 -m pytest tools/test_preprocess.py -v` → FAIL (module missing).
- [ ] **Step 3: Implement** `tools/preprocess.py` per signatures. Use `csv.field_size_limit(10**9)`.
- [ ] **Step 4: Run tests** → PASS.
- [ ] **Step 5: Generate real data:** `python3 tools/preprocess.py`. Verify: file exists, `python3 -c "import json; d=json.load(open('app/public/data/posts.json')); print(len(d))"` prints `14736`.
- [ ] **Step 6: Commit** — `git init` first if needed; commit CSV, tools, generated JSON (or gitignore JSON + document regeneration — decision: commit the JSON so the app builds without Python).

### Task 2: App scaffold + data loading + search index

**Files:**
- Create: `app/` (Vite react-ts scaffold; `npm create vite@latest app -- --template react-ts` then add Tailwind)
- Create: `app/src/lib/types.ts`, `app/src/lib/data.ts`, `app/src/lib/search.ts`
- Create: `app/src/lib/search.test.ts`
- Create: `app/src/App.tsx`, `app/src/main.tsx`, `app/index.html`

**Interfaces:**
- `types.ts`: `export interface Post { id, url, subreddit, text, score, ups, downs, archived: string }` (mirrors Task 1 `Post`).
- `data.ts`: `export async function loadPosts(): Promise<Post[]>` — fetches `./data/posts.json` (relative base so it works from any static host path), throws on non-OK.
- `search.ts`: `export function buildIndex(posts: Post[]): MiniSearch` — fields `['text','subreddit']`, options `{ fuzzy: 0.2, prefix: true }`; `export function searchPosts(index, query: string): { id: string; score: number }[]` — returns `[]` for empty/whitespace query.

- [ ] **Step 1: Scaffold** Vite react-ts app in `app/`, install `minisearch vitest tailwindcss @tailwindcss/vite`; add Vitest config; `npm run dev` works with placeholder text.
- [ ] **Step 2: Write failing test** `search.test.ts`: build index from 2 fixture posts; `searchPosts(idx,"bodhisattva")` returns the matching id; `searchPosts(idx,"")` returns `[]`; fuzzy: `"meditashun"`-ish typo test optional.
- [ ] **Step 3: Run** `cd app && npx vitest run` → FAIL.
- [ ] **Step 4: Implement** `types.ts`, `data.ts`, `search.ts` per signatures.
- [ ] **Step 5: Wire App:** on mount, `loadPosts()` → show "loading" then post count; run tests → PASS; commit.

### Task 3: Filter + sort + highlight pure logic

**Files:**
- Create: `app/src/lib/filters.ts`, `app/src/lib/filters.test.ts`, `app/src/lib/highlight.ts`, `app/src/lib/highlight.test.ts`

**Interfaces:**
- `filters.ts`:
  - `export interface FilterState { query: string; subreddits: string[]; minScore: number; archived: 'any'|'yes'|'no'; sort: 'score-desc'|'score-asc'|'relevance'|'length-desc' }`
  - `export const DEFAULT_FILTERS: FilterState` (query `""`, `subreddits: []`, minScore `-Infinity`→ use `null`? decision: `minScore: number | null`, default `null`)
  - `export function applyFilters(posts: Post[], f: FilterState, relevance: Map<string, number> | null): Post[]` — subreddit filter = include if list empty or contains post.subreddit; minScore filters `score >= minScore`; archived: `'any'` keeps all, `'yes'` keeps `archived==='TRUE'`, `'no'` keeps everything else (incl. `""`); relevance sort uses map (missing id → 0) and requires map when `sort==='relevance'`.
  - `export function facetCounts(posts: Post[]): Map<string, number>` — subreddit → count, exact string grouping.
- `highlight.ts`: `export function highlightMatches(text: string, terms: string[]): { text: string; match: boolean }[]` — splits text into segments; case-insensitive whole-terms; never throws on empty terms; used to render `<mark>`.

- [ ] **Step 1: Failing tests** covering: each filter axis independently; archived `""` under `'no'` is kept; negative scores sort correctly; relevance ordering from a map; `highlightMatches` case-insensitivity + no-match returns single segment + empty terms safe.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**; run → PASS; commit.

### Task 4: Feed UI — virtualized list, cards, detail expansion

**Files:**
- Create: `app/src/components/PostCard.tsx`, `app/src/components/Feed.tsx`, `app/src/components/StatsBar.tsx`

**Interfaces:**
- Consumes: `Post`, `applyFilters`, `facetCounts`, `highlightMatches`, `searchPosts`.
- `Feed.tsx` props: `{ posts: Post[]; terms: string[] }`; react-window `FixedList` row height 160, `overscanCount: 5`; empty state message when `posts.length===0`.
- `PostCard.tsx` props: `{ post: Post; terms: string[] }`; collapsed shows first ~280 chars with highlighted terms; "Read more" expands inline (full text, highlighted; long text capped display with `max-h` scroll); subreddit badge; score; "View on Reddit ↗" link (`target="_blank" rel="noopener noreferrer"`).
- `StatsBar.tsx`: total comments, subreddits count, score range, search result count when active.

- [ ] **Step 1: Implement** components + wire into App with plain styling (system font, basic spacing — Task 6 restyles).
- [ ] **Step 2: Verify** `cd app && npx vite build` succeeds; `npx vite preview`, load page, confirm 14,736 items render and scrolling is smooth (manual check; note in commit).
- [ ] **Step 3: Commit.**

### Task 5: Search bar, facet rail, controls

**Files:**
- Create: `app/src/components/SearchBar.tsx`, `app/src/components/FacetRail.tsx`, `app/src/components/Controls.tsx`
- Modify: `app/src/App.tsx`

**Interfaces:**
- App owns `FilterState` + debounced query (250ms). Pipeline: `searchPosts` when query → relevance map; `applyFilters` → feed.
- `SearchBar`: controlled input, clear button, result count hint.
- `FacetRail`: list of subreddits from `facetCounts` sorted by count desc, checkbox multi-select, "All" reset; sticky.
- `Controls`: sort `<select>` (4 options from `FilterState['sort']`), min-score number input, archived 3-way toggle.

- [ ] **Step 1: Implement** + wire; verify search highlighting appears, facets filter correctly, sort works, combination search+facet works; build passes.
- [ ] **Step 2: Commit.**

### Task 6: Design pass (design-taste-frontend)

**Files:** modify all UI files.

- [ ] **Step 1: Load `design-taste-frontend` skill**, infer direction (calm, literary, typography-forward reading tool; dark/light themes via CSS vars + `prefers-color-scheme` + manual toggle persisted to localStorage), apply tokens, spacing, type scale.
- [ ] **Step 2: Responsive:** rail collapses above feed on <lg screens; verify 375px and 1440px.
- [ ] **Step 3: Verify** build + preview; commit.

### Task 7: Final verification + README

**Files:** Create `README.md`, `docs/superpowers/` already committed.

- [ ] **Step 1:** Run all: `python3 -m pytest tools/ -v`, `cd app && npx vitest run && npm run build && npx tsc --noEmit`. All green.
- [ ] **Step 2:** README: what it is, how to run (`cd app && npm install && npm run dev`), how to regenerate data, deploy note (any static host / `dist/`).
- [ ] **Step 3: Commit.**

---

## Self-review notes

- Spec coverage: search (T2,T5), facets (T3,T5), sorts (T3,T5), virtualization (T4), Reddit links (T4), themes (T6), static/deploy (T2 base `./`, T7 README), no-dates respected (no task adds dates). ✔
- Types consistent: `Post` defined once in Task 1 (Python) and mirrored in Task 2 (`types.ts`); `FilterState` used by T3→T5. ✔
- Proportion: plan ~1 page per task; acceptable for 7 tasks. ✔