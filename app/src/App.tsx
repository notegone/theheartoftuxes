import { useEffect, useMemo, useState } from 'react'
import { loadPosts } from './lib/data'
import { buildIndex } from './lib/search'
import { applyFilters, DEFAULT_FILTERS } from './lib/filters'
import { Feed } from './components/Feed'
import { StatsBar } from './components/StatsBar'
import type { Post } from './lib/types'

function App() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPosts()
      .then(setPosts)
      .catch((e: Error) => setError(e.message))
  }, [])

  const index = useMemo(() => (posts ? buildIndex(posts) : null), [posts])
  const filtered = useMemo(
    () => (posts ? applyFilters(posts, DEFAULT_FILTERS, null) : []),
    [posts],
  )

  if (error) return <p className="p-8 text-red-600">Error: {error}</p>
  if (!posts || !index) return <p className="p-8">Loading…</p>

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
        TheHeartOfTuxes
      </h1>
      <StatsBar total={posts.length} posts={posts} resultCount={null} />
      <Feed posts={filtered} terms={[]} />
    </main>
  )
}

export default App