import { useEffect, useMemo, useState } from 'react'
import { loadPosts } from './lib/data'
import { buildIndex, searchPosts } from './lib/search'
import {
  applyFilters,
  DEFAULT_FILTERS,
  facetCounts,
  type FilterState,
} from './lib/filters'
import { Feed } from './components/Feed'
import { StatsBar } from './components/StatsBar'
import { SearchBar } from './components/SearchBar'
import { FacetRail } from './components/FacetRail'
import { Controls } from './components/Controls'
import type { Post } from './lib/types'

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function App() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)

  useEffect(() => {
    loadPosts()
      .then(setPosts)
      .catch((e: Error) => setError(e.message))
  }, [])

  const debouncedQuery = useDebounced(filters.query, 250)

  const index = useMemo(() => (posts ? buildIndex(posts) : null), [posts])

  const relevance = useMemo(() => {
    if (!index || !debouncedQuery.trim()) return null
    const map = new Map<string, number>()
    for (const r of searchPosts(index, debouncedQuery)) map.set(r.id, r.score)
    return map
  }, [index, debouncedQuery])

  const effective: FilterState = useMemo(
    () => ({
      ...filters,
      query: debouncedQuery,
      sort: relevance ? 'relevance' : filters.sort === 'relevance' ? 'score-desc' : filters.sort,
    }),
    [filters, debouncedQuery, relevance],
  )

  const filtered = useMemo(
    () => (posts ? applyFilters(posts, effective, relevance) : []),
    [posts, effective, relevance],
  )

  const facetOptions = useMemo(() => {
    if (!posts) return { counts: new Map<string, number>(), all: [] as Post[] }
    // Facets show counts within the current non-subreddit filters.
    const base = applyFilters(
      posts,
      {
        ...DEFAULT_FILTERS,
        query: debouncedQuery,
        minScore: filters.minScore,
        archived: filters.archived,
        sort: 'score-desc',
      },
      relevance,
    )
    return { counts: facetCounts(base), all: base }
  }, [posts, debouncedQuery, filters.minScore, filters.archived, relevance])

  const terms = useMemo(
    () =>
      debouncedQuery
        .trim()
        .split(/\s+/)
        .filter((t) => t.length > 2),
    [debouncedQuery],
  )

  const patch = (p: Partial<FilterState>) =>
    setFilters((f) => ({ ...f, ...p }))

  const toggleSubreddit = (sub: string) =>
    setFilters((f) => ({
      ...f,
      subreddits: f.subreddits.includes(sub)
        ? f.subreddits.filter((s) => s !== sub)
        : [...f.subreddits, sub],
    }))

  if (error) return <p className="p-8 text-red-600">Error: {error}</p>
  if (!posts || !index)
    return <p className="p-8 text-stone-500">Loading 14,000+ comments…</p>

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-6">
          <FacetRail
            counts={facetOptions.counts}
            selected={filters.subreddits}
            onToggle={toggleSubreddit}
            onReset={() => patch({ subreddits: [] })}
          />
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="mb-4 space-y-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              TheHeartOfTuxes
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              A reader for {posts.length.toLocaleString()} Reddit comments on
              Buddhism, meditation, Taoism, and the rest of a life.
            </p>
          </div>
          <SearchBar
            value={filters.query}
            onChange={(query) => patch({ query })}
            resultCount={filtered.length}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Controls filters={filters} onChange={patch} />
            <StatsBar
              total={posts.length}
              posts={posts}
              resultCount={
                filters.query.trim() || filters.subreddits.length > 0
                  ? filtered.length
                  : null
              }
            />
          </div>
        </header>
        <Feed posts={filtered} terms={terms} />
      </main>
    </div>
  )
}

export default App