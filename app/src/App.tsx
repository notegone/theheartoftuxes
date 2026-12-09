import { useEffect, useMemo, useState } from 'react'
import { loadPosts } from './lib/data'
import { buildIndex, searchPosts } from './lib/search'
import {
  applyFilters,
  DEFAULT_FILTERS,
  facetCounts,
  type FilterState,
} from './lib/filters'
import { useTheme } from './lib/useTheme'
import { Feed } from './components/Feed'
import { StatsBar } from './components/StatsBar'
import { SearchBar } from './components/SearchBar'
import { FacetRail } from './components/FacetRail'
import { Controls } from './components/Controls'
import { ThemeToggle } from './components/ThemeToggle'
import { PasswordGate } from './components/PasswordGate'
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
  const [unlocking, setUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const { theme, toggle } = useTheme()

  const unlock = (password: string) => {
    setUnlocking(true)
    setUnlockError(null)
    loadPosts(password)
      .then((p) => {
        setPosts(p)
        setUnlocking(false)
      })
      .catch((e: Error) => {
        setUnlocking(false)
        setUnlockError(
          e.message.includes('Failed to load')
            ? e.message
            : 'That password did not unlock the archive.',
        )
      })
  }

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
      sort: relevance
        ? 'relevance'
        : filters.sort === 'relevance'
          ? 'score-desc'
          : filters.sort,
    }),
    [filters, debouncedQuery, relevance],
  )

  const filtered = useMemo(
    () => (posts ? applyFilters(posts, effective, relevance) : []),
    [posts, effective, relevance],
  )

  const facetCountsMap = useMemo(() => {
    if (!posts) return new Map<string, number>()
    // Facet counts reflect the current non-subreddit filters.
    const base = applyFilters(
      posts,
      {
        ...DEFAULT_FILTERS,
        query: debouncedQuery,
        minScore: filters.minScore,
        minWisdom: filters.minWisdom,
        archived: filters.archived,
      },
      relevance,
    )
    return facetCounts(base)
  }, [posts, debouncedQuery, filters.minScore, filters.minWisdom, filters.archived, relevance])

  const terms = useMemo(
    () =>
      debouncedQuery
        .trim()
        .split(/\s+/)
        .filter((t) => t.length > 2),
    [debouncedQuery],
  )

  const patch = (p: Partial<FilterState>) => setFilters((f) => ({ ...f, ...p }))

  const toggleSubreddit = (sub: string) =>
    setFilters((f) => ({
      ...f,
      subreddits: f.subreddits.includes(sub)
        ? f.subreddits.filter((s) => s !== sub)
        : [...f.subreddits, sub],
    }))

  if (!posts)
    return <PasswordGate onUnlock={unlock} error={unlockError} busy={unlocking} />

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 py-6 sm:px-6">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-6">
          <FacetRail
            counts={facetCountsMap}
            selected={filters.subreddits}
            onToggle={toggleSubreddit}
            onReset={() => patch({ subreddits: [] })}
          />
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="mb-5 space-y-3.5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl font-medium tracking-tight text-stone-900 dark:text-stone-100">
                TheHeartOfTuxes
              </h1>
              <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-stone-500 dark:text-stone-400">
                Fourteen thousand Reddit comments on Buddhism, meditation,
                Taoism, and the rest of a life. Search, filter, and read.
              </p>
            </div>
            <ThemeToggle theme={theme} onToggle={toggle} />
          </div>

          <SearchBar
            value={filters.query}
            onChange={(query) => patch({ query })}
            resultCount={filtered.length}
          />

          {/* Mobile facets: rail collapses above the feed below lg. */}
          <details className="group lg:hidden">
            <summary className="cursor-pointer list-none text-xs font-medium text-stone-500 underline-offset-2 hover:underline dark:text-stone-400">
              Filter by subreddit
              {filters.subreddits.length > 0 &&
                ` (${filters.subreddits.length} selected)`}
            </summary>
            <div className="mt-3 rounded-lg border border-stone-200 p-3 dark:border-stone-800">
              <FacetRail
                counts={facetCountsMap}
                selected={filters.subreddits}
                onToggle={toggleSubreddit}
                onReset={() => patch({ subreddits: [] })}
              />
            </div>
          </details>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Controls filters={filters} onChange={patch} />
            <StatsBar
              total={posts?.length ?? 0}
              posts={posts ?? []}
              resultCount={
                filters.query.trim() ||
                filters.subreddits.length > 0 ||
                filters.minWisdom !== null ||
                filters.minScore !== null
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